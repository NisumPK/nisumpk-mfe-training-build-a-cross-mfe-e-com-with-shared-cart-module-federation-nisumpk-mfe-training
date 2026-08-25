# Cross-MFE E-Commerce Platform with Shared Cart State

An enterprise-grade Micro Frontend (MFE) architecture built using **Vite**, **React 19**, **Redux Toolkit**, **React Router**, and **Module Federation**.

This project demonstrates a production-grade multi-app setup consisting of a **Host Container Application** and two remote micro-frontends (**Catalog MFE** and **Cart MFE**), alongside a comprehensive **6-part Data-Sharing Toolbox** and a live developer **MFE Inspector Bar**.

---

## 🏛️ Architecture Overview

```
+-----------------------------------------------------------------------------------+
|                                  HOST SHELL                                       |
|               (Port 5000 | Client-side Router | Animated Nav Header)              |
|                                                                                   |
|   +---------------------------------------------------------------------------+   |
|   |                       Central Redux Provider                              |   |
|   |         (Hydrated from & Synchronously Persisted to localStorage)         |   |
|   +---------------------------------------------------------------------------+   |
|                                         |                                         |
|                 +-----------------------+-----------------------+                 |
|                 |                                               |                 |
|          React.Suspense +                                React.Suspense +         |
|           ErrorBoundary                                   ErrorBoundary           |
|                 |                                               |                 |
|                 v                                               v                 |
|        +------------------+                            +------------------+       |
|        |   CATALOG MFE    |                            |     CART MFE     |       |
|        |   (Port 5001)    |                            |   (Port 5002)    |       |
|        +------------------+                            +------------------+       |
|                                                                                   |
|   =============================================================================   |
|                   LIVE MFE DATA-SHARING INSPECTOR DRAWER                          |
|   [ 1. localStorage | 2. sessionStorage | 3. Cookies | 4. URL | 5. Events | 6. Redux ]  |
+-----------------------------------------------------------------------------------+
```

---

## 🚀 Technologies Used

- **Frontend Core:** React 19, JavaScript (ESNext), HTML5, Vanilla CSS3 (Glassmorphism design system)
- **Bundler & Federation:** Vite 8, `@originjs/vite-plugin-federation`
- **State Management:** Redux Toolkit (`@reduxjs/toolkit`), `react-redux`
- **Routing:** `react-router-dom` (v7)
- **Testing:** Vitest, React Testing Library (`@testing-library/react`), `jsdom`
- **Orchestration:** `concurrently`

---

## 📁 Project Structure

```
build-a-cross-mfe-e-com-with-shared-cart-module-federation-mhkhan-spec/
├── host/                         # Shell Container Application (Port 5000)
│   ├── src/
│   │   ├── components/           # ErrorBoundary, InspectorBar
│   │   ├── store/                # Central Redux store & cartSlice
│   │   ├── utils/                # Cookie & Currency utilities
│   │   ├── App.jsx               # Navigation bar & Client-side router
│   │   └── main.jsx              # Redux Provider root wrapper
│   └── vite.config.js            # Module Federation host configuration
│
├── catalog-mfe/                  # Product Catalog Remote (Port 5001)
│   ├── src/
│   │   ├── components/           # InspectorBar
│   │   ├── data/                 # 8 E-commerce products dataset
│   │   ├── store/                # Standalone Redux fallback store
│   │   ├── App.jsx               # Product Grid, Modal, & Event Dispatcher
│   │   └── main.jsx              # Standalone entrypoint
│   └── vite.config.js            # Module Federation catalog_mfe configuration
│
├── cart-mfe/                     # Shopping Cart Remote (Port 5002)
│   ├── src/
│   │   ├── components/           # InspectorBar
│   │   ├── store/                # Standalone Redux fallback store
│   │   ├── App.jsx               # Cart Item List, Summary, & Coupon Parser
│   │   └── main.jsx              # Standalone entrypoint
│   └── vite.config.js            # Module Federation cart_mfe configuration
│
├── package.json                  # Root orchestration & scripts
├── vitest.config.js              # Vitest test runner configuration
└── README.md                     # Comprehensive architecture documentation
```

---

## ⚙️ Getting Started & Running the Application

### 1. Install Dependencies Across All Applications
From the root repository directory:
```bash
npm install
npm run install:all
```

### 2. Run Individual Applications (Independent / Standalone Execution)
You can start any micro-frontend independently:
```bash
# Host Application (Port 5000)
npm run dev:host

# Catalog MFE (Port 5001)
npm run dev:catalog

# Cart MFE (Port 5002)
npm run dev:cart
```

### 3. Run Production Build for All MFEs
```bash
npm run build:all
```

### 4. Run Automated Test Suite
```bash
npm test
```

---

## 🔌 Module Federation Configuration

Both remotes (`catalog_mfe` and `cart_mfe`) expose their root entrypoints via `@originjs/vite-plugin-federation` while marking core libraries as shared singletons.

### Catalog Remote (`catalog-mfe/vite.config.js`):
```javascript
federation({
  name: 'catalog_mfe',
  filename: 'remoteEntry.js',
  exposes: {
    './CatalogApp': './src/App.jsx',
  },
  shared: ['react', 'react-dom', 'react-redux', '@reduxjs/toolkit'],
})
```

### Cart Remote (`cart-mfe/vite.config.js`):
```javascript
federation({
  name: 'cart_mfe',
  filename: 'remoteEntry.js',
  exposes: {
    './CartApp': './src/App.jsx',
  },
  shared: ['react', 'react-dom', 'react-redux', '@reduxjs/toolkit'],
})
```

### Host Container (`host/vite.config.js`):
```javascript
federation({
  name: 'host',
  remotes: {
    catalog_mfe: 'http://localhost:5001/assets/remoteEntry.js',
    cart_mfe: 'http://localhost:5002/assets/remoteEntry.js',
  },
  shared: ['react', 'react-dom', 'react-redux', '@reduxjs/toolkit'],
})
```

> **Why Shared Singletons?**  
> Specifying `['react', 'react-dom', 'react-redux', '@reduxjs/toolkit']` in the `shared` array ensures that all micro-frontends execute on the exact same React runtime instance and share the Redux context tree without duplication or hook mismatch runtime errors.

---

## 🧰 The Data-Sharing Toolbox (6 Mechanisms)

This application explicitly demonstrates **all 6 fundamental web data-sharing mechanisms**:

1. **`localStorage` (Persistent Cart State):**
   - Stores cart state in `mfe_cart_data`.
   - Hydrated at startup by Redux store `preloadedState` and updated synchronously on every store subscription trigger.
2. **`sessionStorage` (Recently Viewed Products):**
   - Automatically stores `mfe_recent_product` when inspecting a product in Catalog MFE.
   - Rendered in a "Recently Viewed" banner across active session tabs.
3. **`Cookies` (Shared Preferences & Session ID):**
   - Stores `currency` (`USD`, `EUR`, `GBP`) and unique `cartSessionId` (`SESSION_XXXX`).
   - Changing the currency updates the cookie and dynamically converts price formatting in all MFEs.
4. **`Query Parameters` (Shareable State & Coupons):**
   - Catalog MFE auto-opens product details modal when `?productId=prod-X` is present in the URL.
   - Cart MFE automatically applies 10% or 20% order discounts when `?coupon=SAVE10` or `?coupon=DISCOUNT20` is present.
5. **`Custom Events` (Decoupled Browser Events):**
   - Catalog MFE dispatches `window.dispatchEvent(new CustomEvent('cart:item-added', { detail: { product } }))` on Add to Cart.
   - Host and Cart MFE listen to the event and trigger live toast notifications & event log feeds.
6. **`Shared Redux State via Module Federation`:**
   - Centralized Redux store provided at Host root via `<Provider store={store}>`.
   - Micro-frontends read and dispatch directly to the shared store instance synchronously.

---

## 📊 Data-Sharing Mechanism Comparison Table

| Mechanism | Persistence | Communication Style | Coupling Level | Best Use Case | Limitations |
|---|---|---|---|---|---|
| **`localStorage`** | Persistent (Survives browser restart) | Asynchronous via `storage` event | Low | Storing persistent cart items, user settings, auth tokens | 5MB quota, synchronous disk I/O, domain-bound |
| **`sessionStorage`** | Session-only (Clears on tab close) | Isolated to single tab | Low | Temporary session data (Recently Viewed items, form drafts) | Not shared across browser tabs or windows |
| **`Cookies`** | Configurable (Expiration date / Session) | Shared HTTP Headers & JS API | Low | Global user preferences (Currency, Theme), Session IDs | 4KB limit per cookie, included in HTTP requests |
| **`Query Parameters`** | Bookmarkable / Linkable | URL-based state | Low | Deep-linking (`?productId=prod-2`), Promotional coupons (`?coupon=SAVE10`) | Visible in address bar, unsuited for sensitive data |
| **`Custom Events`** | Transient (In-memory) | Event-Driven / Pub-Sub | Very Low | Loose cross-MFE notifications (`cart:item-added`) | Requires window event listener, no state history |
| **`Shared Redux State`** | In-memory (Reset on refresh unless persisted) | Synchronous React Context | Medium-High | Centralized synchronous cart updates & shared state tree | Requires shared singleton library dependency runtime |

---

## 📐 Architecture Decisions & Justifications (Q1–Q8)

### Q1: Why choose Custom Events over Redux for communication between two independent MFEs?
**Answer:** Custom Events provide **complete decoupling**. When two micro-frontends communicate via Custom Events, neither application needs to share a common Redux store, import shared slice actions, or agree on a common state tree schema. This allows team teams to deploy remotes independently without risking runtime dependencies or version mismatch breakages.

### Q2: When is `localStorage` a better choice than Redux?
**Answer:** `localStorage` is superior when data must **persist across browser sessions, reloads, or tab closures**. Redux state is stored strictly in JavaScript heap memory and is completely wiped upon page refresh. `localStorage` ensures critical data (like a user's shopping cart or offline draft) survives reloads.

### Q3: When should `sessionStorage` be used instead of `localStorage`?
**Answer:** `sessionStorage` should be used when data is **tab-specific and transient**. For example, tracking "Recently Viewed Products" or active wizard step progress should not contaminate other open tabs or persist after closing the browser. `sessionStorage` automatically cleans up after itself when the tab closes.

### Q4: Why should sensitive information generally not be stored in query parameters?
**Answer:** Query parameters appear in plain text in:
1. The browser address bar and user bookmarks.
2. Web server access logs and proxy server logs.
3. The `Referer` request header sent to third-party domains.  
Storing sensitive data (such as passwords, JWT tokens, or PII) in URL params exposes users to shoulder-surfing, credential leakage, and security exploits.

### Q5: What are the main advantages and disadvantages of using a shared Redux store across MFEs?
**Answer:**
- **Advantages:** Instant synchronous reactivity across all components, single source of truth, elimination of duplicate calculations, and familiar Redux Toolkit developer tools.
- **Disadvantages:** Creates coupling between MFEs, requires all remotes to share a single React & Redux runtime singleton via Module Federation, and introduces risk of slice name collisions if not governed strictly.

### Q6: Does sharing Redux state increase coupling between MFEs? (Explain trade-offs).
**Answer:** Yes, sharing Redux state increases coupling. Remotes become dependent on specific Redux state paths (e.g. `state.cart.items`) and specific action creators (`addToCart`). However, in e-commerce applications, the trade-off is often justified because the shopping cart represents core business logic requiring strict synchronous accuracy across headers, catalogs, and cart views.

### Q7: If Cart MFE is deployed independently from Catalog MFE, which communication mechanisms make them most decoupled?
**Answer:** **Custom Events**, **Cookies**, and **Query Parameters**. These mechanisms leverage standard browser primitives available in any browser environment without needing shared npm packages, shared bundle runtimes, or common Redux schemas.

### Q8: Behavior of all 6 mechanisms on browser refresh (What persists vs what resets):
**Answer:**
- `localStorage`: **Persists** (Data remains intact in disk storage).
- `sessionStorage`: **Persists in current tab** (Resets only when tab/window closes).
- `Cookies`: **Persists** (Until the set expiration date).
- `Query Parameters`: **Persists** (As long as the browser URL remains unchanged).
- `Custom Events`: **Resets** (In-memory event listeners and logs clear on reload).
- `Shared Redux State`: **Resets** (JavaScript heap resets, but in this application it immediately re-hydrates from `localStorage`).

---

## 🛡️ Fault-Tolerance & Error Boundary Demonstration

Each remote application route in the Host Container is wrapped in a dedicated `<ErrorBoundary>` component alongside `React.Suspense`:

```jsx
<ErrorBoundary>
  <React.Suspense fallback={<LoadingFallback name="Catalog MFE" />}>
    <CatalogApp />
  </React.Suspense>
</ErrorBoundary>
```

If a remote server (e.g., `catalog-mfe` on port 5001) is offline or fails to load, the Error Boundary catches the network failure cleanly and renders a fallback UI:
- **Title:** *"This micro-frontend is currently unavailable."*
- **Subtitle:** *"The remote application could not be loaded. Please check if the service is running."*
- **Recovery:** Includes a *"Retry Loading"* button so users can re-attempt loading without crashing the Host shell.

---

## 🧪 Testing & Verification

The project includes an automated test suite using **Vitest** and **React Testing Library**:

- **Catalog MFE Tests:** Verifies grid rendering of 8+ products, dispatching `addToCart`, firing `cart:item-added` Custom Events, and setting `sessionStorage`.
- **Cart MFE Tests:** Verifies item rendering, quantity increment/decrement controls, item removal, and resetting state on Clear Cart.
- **Storage & Cookie Utilities Tests:** Verifies `setCookie`, `getCookie`, currency conversion formatting (`USD`, `EUR`, `GBP`), and `localStorage` hydration.

Run all tests:
```bash
npm test
```

---

## 📌 Conclusion & Key Takeaways

1. **Micro Frontend Architecture:** Module Federation with Vite provides rapid HMR and lightweight bundle sizes while supporting independent deployment.
2. **Hybrid Data-Sharing Strategy:** Combining Redux for core synchronous state with Browser APIs (Custom Events, Web Storage, Cookies, URL Params) offers the ideal balance of performance and architectural decoupling.
3. **Resilient User Experience:** Isolated Error Boundaries and localStorage hydration guarantee that network hiccups or browser reloads never compromise user data or application stability.
