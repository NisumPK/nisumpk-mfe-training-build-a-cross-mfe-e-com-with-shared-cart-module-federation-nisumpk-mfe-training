# Cross-MFE E-Commerce App with Shared Cart (Module Federation)

## Overview

This project is a small **E-Commerce application** built with **Micro Frontends (MFEs)** and **Vite Module Federation**.

It demonstrates the **Data-Sharing Toolbox** from Lecture 2:

| Mechanism | Use in this app |
|---|---|
| `localStorage` | Persist cart across browser refreshes |
| `sessionStorage` | Recently viewed product + checkout step (tab session) |
| Cookies | Currency preference + cart session id |
| Query Parameters | `?productId=` product details, `?coupon=` cart discount |
| Custom Events | `cart:item-added` from Catalog → Cart/Host |
| Shared Redux | Single cart store shared across Host, Catalog, and Cart |

The goal is not only a working cart — it is to show **when, why, and where** each mechanism should be used.

---

## Architecture

```text
                    ┌─────────────────────┐
                    │       Host App      │  :5000
                    │   E-Commerce Shell  │
                    │  Shared Redux Store │
                    └──────────┬──────────┘
                               │ Module Federation
                ┌──────────────┴──────────────┐
                │                             │
       ┌────────▼────────┐          ┌────────▼────────┐
       │  Catalog MFE    │          │    Cart MFE     │
       │     :5001       │          │     :5002       │
       │ Product Listing │          │ Cart Items      │
       │ Product Details │          │ Quantity/Total  │
       │ Add to Cart     │          │ Coupons/Events  │
       └─────────────────┘          └─────────────────┘
                               │
                    ┌──────────▼──────────┐
                    │  @mfe-ecommerce/    │
                    │  shared             │
                    │  cartSlice, utils   │
                    └─────────────────────┘
```

**Shared Redux flow**

```text
                 ┌─────────────────────┐
                 │   Shared Redux Store │  (window.__MFE_SHARED_STORE__)
                 │   cartSlice          │
                 └──────────┬──────────┘
                            │
                 ┌──────────┴──────────┐
                 │                     │
          ┌──────▼──────┐       ┌──────▼──────┐
          │ Catalog MFE │       │   Cart MFE   │
          │ dispatch()  │       │ useSelector()│
          └─────────────┘       └──────────────┘
```

Host creates the store once, exposes it on `window`, and wraps the app in `<Provider>`. Federated remotes reuse the same store and the same singleton `react-redux` instance (Module Federation `shared` config).

---

## Technologies Used

- React 18 + TypeScript
- Vite 5 + `@originjs/vite-plugin-federation`
- Redux Toolkit + React Redux
- React Router DOM
- Vitest + React Testing Library
- HTML5 Web APIs (`localStorage`, `sessionStorage`, cookies, CustomEvent, URLSearchParams)

---

## Project Structure

```text
mfe-ecommerce/
├── host/                 # Shell app (consumes remotes)
├── catalog-mfe/          # Product catalog remote
├── cart-mfe/             # Shopping cart remote
├── shared/               # Shared types, Redux slice, storage helpers
├── screenshots/          # Demo screenshots placeholders
├── package.json          # npm workspaces root
└── README.md
```

---

## Running the Application

> **Important:** With Vite Module Federation (`@originjs/vite-plugin-federation`), remotes must be **built and previewed** so `remoteEntry.js` is available. Start remotes before (or with) the Host.

### 1. Install dependencies

```bash
npm install
```

### 2. Start everything (recommended)

```bash
npm run dev
```

This builds Catalog + Cart, previews them on ports **5001** / **5002**, and starts the Host on **5000**.

### 3. Or start apps individually (three terminals)

```bash
# Terminal 1 — Catalog remote
npm run build:catalog && npm run preview:catalog

# Terminal 2 — Cart remote
npm run build:cart && npm run preview:cart

# Terminal 3 — Host shell
npm run dev:host
```

### URLs

| App | URL |
|---|---|
| Host (shell) | http://localhost:5000 |
| Catalog MFE (standalone) | http://localhost:5001 |
| Cart MFE (standalone) | http://localhost:5002 |

### Tests

```bash
npm test
# or
npm run test:shared
npm run test:catalog
npm run test:cart
```

---

## Module Federation Configuration

### Catalog remote (`catalog-mfe/vite.config.ts`)

- **Name:** `catalog`
- **Exposes:** `./CatalogApp`, `./ProductList`
- **Port:** 5001
- **Shared (singleton):** `react`, `react-dom`, `react-redux`, `@reduxjs/toolkit`

### Cart remote (`cart-mfe/vite.config.ts`)

- **Name:** `cart`
- **Exposes:** `./CartApp`, `./CartView`
- **Port:** 5002
- **Shared (singleton):** same as Catalog

### Host (`host/vite.config.ts`)

- **Remotes:**
  - `catalog` → `http://localhost:5001/assets/remoteEntry.js`
  - `cart` → `http://localhost:5002/assets/remoteEntry.js`
- **Shared (singleton):** same libraries

### Why share these dependencies?

If each MFE bundled its own React / React-Redux, you would get **multiple React instances** and **broken Context** (Redux Provider from Host would be invisible to remotes). Marking them as `singleton: true` ensures one copy at runtime so Shared Redux works across MFEs.

---

## Catalog MFE

- Displays **8 products** (name, price, image, description, category)
- **Add to Cart** → Shared Redux `dispatch(addToCart)` + Custom Event + `sessionStorage`
- **Product details** via query param `?productId=1`
- Independently runnable on port 5001

---

## Cart MFE

- Lists cart items with quantity controls (+ / −)
- Remove item, clear cart
- Shows **total items** and **total price** (computed, never hardcoded)
- Reads coupon from `?coupon=SAVE10`
- Listens for `cart:item-added` Custom Events
- Shows currency + cart session cookies
- Checkout step stored in `sessionStorage`
- Independently runnable on port 5002

---

## Data-Sharing Toolbox

### localStorage

**Where:** `shared/src/utils/storage.ts` + `cartSlice` persistence hooks  
**What:** Full cart JSON under key `mfe-ecommerce-cart`

```text
Catalog MFE  →  dispatch(addToCart)  →  saveCartToLocalStorage
                                            ↓
                                      localStorage
                                            ↓
Cart MFE / refresh  →  loadCartFromLocalStorage / initial state
```

**Why useful:** Survives refresh and browser restarts; shared across all MFEs on the same origin.  
**Security:** Readable by any JS on the page (XSS risk); never store secrets/tokens here.  
**Limits:** ~5MB; synchronous API; same-origin only; not sent to servers.

### sessionStorage

**Where:** recently viewed product (`recentProduct`) and checkout step (`checkoutStep`)  
**What:** Tab-scoped temporary UI context

**Difference vs localStorage:** Cleared when the tab/window closes; not shared across tabs.  
**When appropriate:** Wizard steps, temporary filters, “just viewed” hints — not the durable cart.  
**Should it hold the cart?** No — users expect cart to survive refresh/new tab.

### Cookies

**Where:** `currency=USD|EUR|GBP`, `cartSessionId=...`  
**What:** Small preferences readable by Host, Catalog, and Cart on the same site

**When appropriate:** Tiny prefs that may also need to go to a server later.  
**Limits:** ~4KB per cookie.  
**Flags:** `HttpOnly` (not readable by JS — good for auth tokens), `Secure` (HTTPS only), `SameSite` (CSRF mitigation). This demo uses client-readable cookies with `SameSite=Lax` for teaching purposes — **do not store passwords/tokens in normal JS-readable cookies**.

### Query Parameters

**Where:** `/catalog?productId=10`, `/cart?coupon=SAVE10`  
**What:** Bookmarkable navigation / shareable promo state

**Advantages:** Shareable, visible, works across independently deployed MFEs via URL.  
**Security:** Visible in history, logs, and Referer — never put secrets, tokens, or PII in query strings.

### Custom Events

**Where:** Catalog dispatches `cart:item-added`; Cart listens and logs  

```text
Catalog MFE ──CustomEvent──▶ window ──▶ Cart MFE
```

**Why useful:** Very loose coupling; no shared store required.  
**Limits:** If the listener MFE is not mounted, the event is lost (unless you also persist elsewhere). Naming should be namespaced (`cart:item-added`).

### Shared Redux State

**Where:** `shared/src/store` — singleton on `window.__MFE_SHARED_STORE__`  
**Shape:**

```js
{
  cart: {
    items: [{ id, name, price, quantity, image }],
    totalItems: number,
    totalPrice: number
  }
}
```

Catalog: `dispatch(addToCart(product))`  
Cart: `useSelector(state => state.cart)`  

This is the **primary** cross-MFE cart source of truth when both remotes run inside the Host.

---

## Data-Sharing Mechanism Comparison

| Mechanism | Persistence | Communication | Coupling | Best Use Case | Limitations |
|---|---|---|---|---|---|
| localStorage | Long-term (until cleared) | Indirect (same origin) | Low | Durable client cart/prefs | Browser-only; XSS-readable; sync API |
| sessionStorage | Tab session | Indirect | Low | Temporary UI/session steps | Lost on tab close; not cross-tab |
| Cookies | Configurable (`max-age`) | Browser ↔ optional server | Low | Small prefs / session ids | Size ~4KB; security flags matter |
| Query Params | URL lifetime | Navigation | Low | Shareable product/coupon links | Visible; not for secrets |
| Custom Events | Runtime only | Direct `window` events | Very low | Fire-and-forget MFE signals | Needs active listener; no history |
| Shared Redux | Runtime (+ we mirror to localStorage) | Direct state | Higher | Complex shared UI state | Stronger contract between MFEs |

**In this implementation:** Redux is the live UI source of truth; localStorage is the durability layer; Custom Events demonstrate loose coupling; cookies/query/sessionStorage cover prefs and navigation.

---

## Architecture Decisions

### Question 1 — Why Custom Events instead of Redux?

Choose Custom Events when MFEs must stay **independently deployable** with **no shared library contract**, you only need one-way notifications, and losing an event if a remote is down is acceptable. Redux is better when many components need consistent derived state (totals, badges) immediately.

### Question 2 — When is localStorage better than Redux?

When you need data to **survive refresh** or be read by apps that do not mount a Redux Provider (or run in another tab). Redux alone is in-memory; we combine both: Redux for UI, localStorage for persistence.

### Question 3 — sessionStorage vs localStorage?

Use **sessionStorage** for ephemeral, tab-private data (checkout wizard step, unsaved form draft). Use **localStorage** for cart-like data the user expects after closing the browser.

### Question 4 — Why not put secrets in query parameters?

URLs appear in browser history, server logs, analytics, screenshots, and the `Referer` header. Tokens or personal data in query strings are easily leaked.

### Question 5 — Pros/cons of a shared Redux store across MFEs?

**Pros:** Single source of truth; predictable updates; easy derived values (badge counts).  
**Cons:** Stronger coupling to a shared schema; versioning/deploy coordination; need singleton React-Redux via Module Federation.

### Question 6 — Does shared Redux increase coupling?

**Yes.** MFEs must agree on action types, state shape, and shared dependency versions. That is tighter than Custom Events or URL-based communication, but appropriate for a cohesive e-commerce shell.

### Question 7 — Independent Catalog vs Cart deployments — which mechanisms keep MFEs more independent?

**Most independent:** Query params, Custom Events, localStorage/sessionStorage/cookies (browser platform contracts).  
**More coupled:** Shared Redux (shared package + singleton runtime).  
For fully separate deployments with minimal contracts, prefer events + storage + URL; use shared Redux when the shell owns composition and UX consistency matters more than isolation.

### Question 8 — What survives a browser refresh?

| Mechanism | After refresh |
|---|---|
| localStorage | **Retained** |
| sessionStorage | **Retained** (same tab) |
| cookies | **Retained** (until expiry) |
| query parameters | **Retained** if still in the URL |
| Custom Events | **Lost** (runtime only) |
| Redux (in-memory) | **Lost**, then **rehydrated** from localStorage in this app |

---

## Testing

Tests use **Vitest** + **React Testing Library**.

### Catalog MFE

- Products render (8+)
- Add to Cart updates Redux
- Custom event `cart:item-added` is dispatched
- `sessionStorage` recent product is written

### Cart MFE

- Items render; qty +/−; remove; clear; totals
- Custom event log updates

### Shared package

- localStorage save/load/clear
- sessionStorage behavior
- Query param parsing + coupon discount
- Cookie currency
- Custom event dispatch
- Redux totals/quantity math

```bash
npm test
```

---

## Screenshots / Demo

Capture these while the app is running and place them in `screenshots/`:

1. **Catalog** — product grid + Add to Cart (`screenshots/01-catalog.png`)
2. **Cart** — quantities and totals (`screenshots/02-cart.png`)
3. **localStorage** — DevTools → Application → Local Storage → `mfe-ecommerce-cart`
4. **sessionStorage** — `recentProduct` / `checkoutStep`
5. **Cookies** — `currency`, `cartSessionId`
6. **Query params** — URL bar showing `/catalog?productId=1` or `/cart?coupon=SAVE10`
7. **Custom Events** — Cart page event log after Add to Cart
8. **Shared Redux** — Redux DevTools or Host **Data Toolbox** page showing live `cart` state

Open **Data Toolbox** at http://localhost:5000/toolbox for a live view of all six mechanisms.

A short walkthrough:

1. Open http://localhost:5000 → Catalog  
2. Add “Wireless Headphones”  
3. Badge updates (Shared Redux)  
4. Open Cart — item + totals visible  
5. Change quantity / clear cart  
6. Refresh — cart still there (localStorage)  
7. Visit `/cart?coupon=SAVE10` — discount applied  
8. Change currency in header — cookie updated  

---

## Challenges & Solutions

| Challenge | Solution |
|---|---|
| Multiple React/Redux copies break Context | MF `shared` singletons for react, react-dom, react-redux, RTK |
| Shared package duplicated per bundle → multiple stores | Store singleton on `window.__MFE_SHARED_STORE__` |
| Vite remotes need `remoteEntry.js` | Build + `vite preview` remotes; Host loads preview URLs |
| Custom Event + Redux both adding items | Catalog owns `dispatch`; Cart only **logs** events (no double add) |
| Remote load failures | Host `ErrorBoundary` + Suspense fallbacks with clear instructions |

---

## Conclusion

This assignment shows that Micro Frontends can communicate in many ways. There is no single “best” tool:

- Prefer **Shared Redux** for rich, synchronous UI state inside a composed shell  
- Prefer **localStorage** for durability  
- Prefer **sessionStorage** for tab-private temporary state  
- Prefer **cookies** for tiny prefs / session identifiers  
- Prefer **query params** for shareable navigation  
- Prefer **Custom Events** for loose, decoupled signals  

> If I have two independent Micro Frontends, how should they share data?  
> Choose based on **persistence, coupling, security, and whether both MFEs are mounted**.

---

## Submission Checklist

- [x] Host application works
- [x] Catalog MFE works independently
- [x] Cart MFE works independently
- [x] Module Federation configured
- [x] Add / update qty / remove / clear cart
- [x] Totals calculated (not hardcoded)
- [x] localStorage, sessionStorage, cookies, query params, Custom Events, Shared Redux
- [x] Redux state actually shared across MFEs
- [x] Tests included
- [x] README with architecture, comparison, and justification answers

---

## License

See [LICENSE](./LICENSE).
