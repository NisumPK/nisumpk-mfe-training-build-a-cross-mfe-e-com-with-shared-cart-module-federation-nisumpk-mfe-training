# ShopHub — Cross-MFE E-Commerce with Shared Cart

A React + TypeScript e-commerce shell that loads a **Catalog MFE** and a **Cart MFE** through Webpack Module Federation. The apps share a single Redux cart store and also demonstrate `localStorage`, `sessionStorage`, cookies, query parameters, and Custom Events.

## Overview

ShopHub is a small commerce UI whose purpose is to show *how independently built Micro Frontends can share data*.

The Host (shell) owns layout, routing, and the Redux `Provider`. Catalog and Cart are separate Webpack builds. They are not copied into the Host. The Host loads them at runtime from `remoteEntry.js`.

Each data-sharing mechanism has a **specific job**:

| Mechanism | Job in this app |
|---|---|
| Shared Redux | Source of truth for cart items, quantities, and totals |
| Custom Events | Loose “item added” notification across MFEs in the same window |
| localStorage | Persist the cart across refresh and sync extra tabs |
| sessionStorage | Remember the product the user just viewed |
| Cookies | Store currency and a cart session id |
| Query parameters | Bookmarkable product id and coupon code |

## Architecture

```text
                    ┌─────────────────────┐
                    │       Host App      │
                    │   ShopHub shell     │
                    │  Redux Provider     │
                    └──────────┬──────────┘
                               │ Module Federation
                ┌──────────────┴──────────────┐
                │                             │
       ┌────────▼────────┐          ┌────────▼────────┐
       │  Catalog MFE    │          │    Cart MFE     │
       │  :3001          │          │    :3002        │
       │ Product listing │          │ Cart items      │
       │ Product details │          │ Qty / totals    │
       │ Add to Cart     │          │ Clear / coupon  │
       └────────┬────────┘          └────────┬────────┘
                │                             │
                └──────────┬──────────────────┘
                           │
                 ┌─────────▼─────────┐
                 │  @mfe/shared      │
                 │  cartSlice/store  │
                 │  storage helpers  │
                 └───────────────────┘
```

Runtime flow:

1. User opens the Host at `http://localhost:3000`.
2. Host lazy-loads `catalog/CatalogApp` and `cart/CartApp`.
3. Catalog `dispatch(addToCart(product))` updates the **same** Redux store the Cart reads with `useSelector`.
4. Catalog also emits `cart:item-added` on `window`.
5. A store subscriber writes the cart to `localStorage` (`cart` key).
6. Opening product details writes `recentProduct` to `sessionStorage`.
7. Currency buttons write a `currency` cookie that Catalog and Cart both read.

Catalog and Cart can also start on their own ports. Standalone mode mounts its own `Provider` so each MFE remains independently runnable.

## Technologies Used

- React 18 and TypeScript
- Webpack 5 Module Federation
- Redux Toolkit and React Redux
- React Router 6
- HTML5 Web APIs (`localStorage`, `sessionStorage`, `document.cookie`, `CustomEvent`, `URLSearchParams`, `storage` events)
- Vitest and React Testing Library

## Project Structure

```text
mfe-ecommerce/
├── host/                 # Shell: layout, routing, remote loading
├── catalog-mfe/          # Product listing and details remote
├── cart-mfe/             # Cart remote
├── shared/               # Cart slice, store, storage/cookie helpers
├── screenshots/          # UI and DevTools demonstration captures
├── package.json          # npm workspaces
└── README.md
```

## Running the Application

Start remotes **before** the Host. Use three terminals from the repository root.

```bash
npm install

# Terminal 1 — Catalog MFE (http://localhost:3001)
npm run dev:catalog

# Terminal 2 — Cart MFE (http://localhost:3002)
npm run dev:cart

# Terminal 3 — Host shell (http://localhost:3000)
npm run dev:host
```

Open `http://localhost:3000` for the integrated app.

Independent remotes:

- Catalog only: `http://localhost:3001`
- Cart only: `http://localhost:3002`

If a remote is stopped, the Host error boundary shows that that MFE is unavailable. The other remote and the shell keep running.

```bash
# Tests (optional)
npm test
```

## Module Federation Configuration

Remotes expose UI; the Host consumes those remotes. Shared libraries are marked `singleton` so React, Redux, and Router are not duplicated.

**Catalog** (`catalog-mfe/webpack.config.js`)

- `name: "catalog"`
- `filename: "remoteEntry.js"`
- `exposes: { "./CatalogApp": "./src/CatalogApp.tsx" }`
- `publicPath: "http://localhost:3001/"`

**Cart** (`cart-mfe/webpack.config.js`)

- `name: "cart"`
- `exposes: { "./CartApp": "./src/CartApp.tsx" }`
- `publicPath: "http://localhost:3002/"`

**Host** (`host/webpack.config.js`)

```javascript
remotes: {
  catalog: "catalog@http://localhost:3001/remoteEntry.js",
  cart: "cart@http://localhost:3002/remoteEntry.js",
}
```

Shared dependencies (all three apps):

```text
react
react-dom
react-redux
@reduxjs/toolkit
react-router-dom
@mfe/shared
```

Why they are shared:

- **react / react-dom**: two Reacts break hooks and `useContext`.
- **react-redux**: the Host `Provider` context must be the same object Catalog and Cart call `useSelector` / `useDispatch` on. That is how Redux is *actually shared*, not copied.
- **@reduxjs/toolkit**: one copy of action type helpers and Immer.
- **react-router-dom**: one router context so MFE routes see Host navigation.
- **@mfe/shared**: one `cartSlice` and one store module, so `addToCart` and the cart reducer agree.

The Host wraps the tree in `<Provider store={store}>`. Federated screens do **not** create a second store when they run inside the Host. They only create a store in their standalone `bootstrap.tsx`.

## Catalog MFE

Port `3001`. Eight local products (name, price, image, description, category).

- Listing at `/` and `/catalog`
- Details at `/catalog/product/:id?productId=:id`
- **Add to Cart** dispatches `addToCart` and `window.dispatchEvent(new CustomEvent("cart:item-added", { detail: product }))`
- Viewing details writes the product to `sessionStorage` (`recentProduct`)
- Prices use the `currency` cookie (`USD` or `EUR`)

## Cart MFE

Port `3002`. Reads `state.cart` from the shared store.

- Line items with quantity
- Increase / decrease / remove
- Clear cart (also removes the `localStorage` key)
- `totalItems` and `totalPrice` are **calculated in the reducer**, not hardcoded
- Empty cart message when `items.length === 0`
- Listens for `cart:item-added` and shows the last event
- Reads `?coupon=SAVE10` and applies 10% off
- Ensures a `cartSessionId` cookie exists

## Data-Sharing Toolbox

### localStorage

**Where:** `shared/src/store.ts` persists `state.cart` after every change. `clearCart` calls `removeCartFromLocalStorage()`.

**Why:** The cart should survive a full page refresh. Catalog and Cart on the Host share origin `localhost:3000`, so both see the same `localStorage`.

**Refresh:** Data is still there. The store hydrates from the `cart` key on startup.

**Shared between MFEs?** Yes, if they share the same origin. Different ports (`:3001` vs `:3000`) do **not** share `localStorage`. That is why persistence is demonstrated in the Host.

**Security:** Any script on the origin can read it. Do not store tokens or payment data. It is not encrypted.

**Limits:** ~5MB, string-only, synchronous, browser-only, no server access.

**Bonus:** `storage` events hydrate the store when another tab updates `cart`.

### sessionStorage

**Where:** Catalog writes `recentProduct` when the user opens details.

**Why:** “Last viewed product” is tab-scoped browsing context, not a business-critical cart.

**Vs localStorage:** `sessionStorage` dies when the tab closes. `localStorage` does not. Same-origin, same-tab (sessionStorage is per tab).

**When it is better:** wizards, unsaved filters, “you were looking at X”.

**For the cart?** No. Users expect the cart to survive closing a tab; sessionStorage would drop it.

### Cookies

**Where:** Host currency toggle sets `currency=USD|EUR; path=/; max-age=…; SameSite=Lax`. Cart sets `cartSessionId`.

**What they are:** Small name/value pairs the browser stores and, for normal cookies, JavaScript can read. They can also be sent to a server on requests (this demo only uses them on the client).

**When they are appropriate:** tiny preferences, session ids, values a backend might need later.

**Size:** about 4KB per cookie. Do not put a full cart here.

**HttpOnly:** JS cannot read it. Good for auth cookies; this demo cannot use HttpOnly because MFEs must read currency in the browser.

**Secure:** sent only on HTTPS. Use it in production.

**SameSite:** `Lax` reduces CSRF by not sending the cookie on most cross-site POSTs.

**Sensitive data:** a normal cookie is visible to XSS. Never put passwords, card numbers, or access tokens in a client-readable cookie.

Catalog reads the same `currency` cookie the Host wrote — that is the cross-MFE cookie demo.

### Query Parameters

**Where:**

- `/catalog/product/1?productId=1` — shareable product link
- `/cart?coupon=SAVE10` — coupon the Cart MFE parses with `URLSearchParams`

**Why:** The value is visible, copyable, and bookmarkable. Refresh keeps it. It is the right tool for “open this product” or “apply this campaign code”, not for secrets.

**Security:** URLs leak via history, logs, Referer, screenshots. Do not put tokens or personal data in the query string.

### Custom Events

**Where:** Catalog dispatches `cart:item-added`. Cart listens on `window`.

**Why:** The two MFEs do not import each other. They only agree on an event name. That is loose coupling for “something happened”.

**If Cart is not mounted:** the event is lost. There is no queue. That is why the cart itself is stored in Redux + localStorage, not only in events.

**Naming:** use a prefix (`cart:`) so Host and future MFEs do not collide.

**Limits:** same window only; no cross-tab; no persistence; payload should stay small and serializable.

### Shared Redux State

Shape:

```javascript
{
  cart: {
    items: [{ id, name, price, quantity, ... }],
    totalItems: 3,
    totalPrice: 247,
    coupon: "SAVE10" | null,
    lastAddedName: "Wireless Headphones"
  }
}
```

Catalog: `dispatch(addToCart(product))`  
Cart: `useSelector(state => state.cart)`

One store instance lives in `@mfe/shared` and is provided by the Host. Totals are derived in `withTotals()` whenever items or the coupon change.

## Data-Sharing Mechanism Comparison

| Mechanism | Persistence | Communication | Coupling | Best use case in this app | Limitations |
|---|---|---|---|---|---|
| localStorage | Until cleared | Indirect, same origin | Low | Cart snapshot after refresh / extra tabs | XSS-readable, no server, origin-scoped |
| sessionStorage | Tab session | Indirect, same tab | Low | Recently viewed product | Gone when the tab closes; not for cart |
| Cookies | `max-age` / session | Browser; optional server | Low | Currency + session id | ~4KB, CSRF/XSS concerns |
| Query params | URL / history | Navigation | Low | `productId`, `coupon=SAVE10` | Public in the URL |
| Custom Events | None (runtime) | Direct `window` events | Low | Notify Cart that an item was added | Needs a listener; not cross-tab |
| Shared Redux | Runtime (+ we persist via localStorage) | Direct store | Higher | Quantities, totals, coupon math | Shared contract; all MFEs depend on the slice |

Redux is the working cart. The other five tools cover persistence, tab memory, tiny preferences, shareable links, and decoupled notifications. None of them replaces all of the others.

## Architecture Decisions

### Question 1 — Why Custom Events instead of Redux between independent MFEs?

Use events when the teams must not share a store contract: Catalog should not know Cart’s reducer. An event is a one-way “item added” ping. This assignment still uses Redux for the actual cart because quantities and totals need a single writer. Events alone cannot compute a consistent total if two MFEs miss messages.

### Question 2 — When is localStorage better than Redux?

When you need data **after a reload** or in **another tab**, and you do not want a server. Redux is memory. We write Redux → localStorage so refresh does not empty the cart. localStorage alone is a poor live UI store (no subscriptions unless you add them).

### Question 3 — When should sessionStorage be used instead of localStorage?

When the data should not follow the user to the next visit: a details page they just opened, a checkout step in this tab, a temporary banner flag. Cart persistence is the opposite — use localStorage (or a backend).

### Question 4 — Why not put sensitive data in query parameters?

They appear in the address bar, history, analytics, server logs, and Referer headers. They are also easy to copy and share by accident. Use them for product ids and campaign codes, not sessions or PII.

### Question 5 — Advantages and disadvantages of a shared Redux store across MFEs?

**Advantages:** one cart, instant badge updates, one place to calculate totals, DevTools, predictable actions.  
**Disadvantages:** MFEs must agree on action names and state shape; deploy cadence gets coupled; a breaking slice change can take down every consumer; independency is weaker than events or URL params.

### Question 6 — Does sharing Redux increase coupling?

Yes. Catalog imports `addToCart` from `@mfe/shared`. Cart depends on `state.cart`. That is an intentional, tighter contract than `cart:item-added`. We accept it because the cart is a cross-cutting feature, and we keep React/Redux as Module Federation singletons so the coupling is at least *one* store, not two silent copies.

### Question 7 — Independent deploys: which mechanisms keep MFEs more independent?

Most independent: **query parameters**, **Custom Events** (same page only), **cookies / web storage** with a documented key (no shared npm types required).  
Least independent: **shared Redux** and a shared package version.  
If Catalog and Cart are deployed on different hosts and never share a window, events and an in-memory Redux store will not connect them. You would persist via storage/backend or pass ids on the URL.

### Question 8 — What survives a browser refresh?

- **localStorage:** yes (`cart` key).
- **sessionStorage:** yes for refresh in the **same tab**; no if the tab is closed.
- **cookies:** yes, until `max-age` expires (currency, cartSessionId).
- **query parameters:** yes, they are part of the URL.
- **Custom Events:** no. They are not stored.
- **Redux:** no by itself. This app rehydrates Redux from localStorage after reload.

## Testing

Vitest + React Testing Library.

```bash
npm test -w shared
npm test -w catalog-mfe
npm test -w cart-mfe
```

Covered:

- **Catalog:** products render; Add to Cart; Redux `addToCart`; `cart:item-added` is dispatched
- **Cart:** items render; increment; decrement; remove; totals (`2 × 99 + 49 = 247`); clear
- **Shared:** localStorage save/read/remove; sessionStorage recent product; query parsing; custom event detail; coupon math

## Screenshots / Demo

Illustrative captures of the implemented UI and storage keys live in [`screenshots/`](./screenshots/).

1. **Catalog** — product listing and Add to Cart  
   ![Catalog](./screenshots/01-catalog.svg)
2. **Cart** — quantities and total  
   ![Cart](./screenshots/02-cart.svg)
3. **localStorage** — `cart` key  
   ![localStorage](./screenshots/03-localstorage.svg)
4. **sessionStorage** — `recentProduct`  
   ![sessionStorage](./screenshots/04-sessionstorage.svg)
5. **Cookies** — `currency` and `cartSessionId`  
   ![Cookies](./screenshots/05-cookies.svg)
6. **Query parameters** — product and coupon URLs  
   ![Query params](./screenshots/06-query-params.svg)
7. **Custom Events** — `cart:item-added` flow  
   ![Custom Events](./screenshots/07-custom-events.svg)
8. **Shared Redux** — cart slice in the inspector / DevTools shape  
   ![Redux](./screenshots/08-redux.svg)

With the app running, confirm the same keys in Chrome DevTools → Application, and the cart slice in Redux DevTools.

## Challenges & Solutions

- **Two Redux copies:** solved by federating `react-redux` and `@mfe/shared` as singletons and providing the store only in the Host.
- **Events vs cart integrity:** events notify; Redux + localStorage own the data so a missed listener cannot delete the cart.
- **Different ports, different origins:** storage is demonstrated on the Host origin. Documented so it is not mistaken for magic cross-port storage.
- **Remote down:** `React.lazy` + `Suspense` + error boundary so the shell still explains the failure.
- **Hardcoded totals:** `withTotals()` always recomputes `totalItems` and `totalPrice` from line items and the coupon.

## Conclusion

Independent MFEs can share data along a spectrum: URLs and events stay loosely coupled; cookies and web storage persist small or large client state; a shared Redux store is the right tool when many screens must edit the same cart in real time. ShopHub uses all six so the trade-off is visible in one running product, not only in a slide.

The question this repo answers:

> If I have two independent Micro Frontends, how should they share data, and which mechanism should I choose for a particular use case?

Choose by **persistence, coupling, security, and whether both MFEs are on screen in the same window**.
