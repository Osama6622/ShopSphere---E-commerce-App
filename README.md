# ShopSphere — Modern Angular 22 E-Commerce Platform

[![Live Demo](https://img.shields.io/badge/Live_Preview-ShopSphere-F97316?style=for-the-badge&logo=vercel&logoColor=white)](https://shopsphere-neon-nu.vercel.app/)
[![Angular](https://img.shields.io/badge/Angular-22-DD0031?style=for-the-badge&logo=angular&logoColor=white)](https://angular.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vitest](https://img.shields.io/badge/Tested_with-Vitest-6E9F18?style=for-the-badge&logo=vitest&logoColor=white)](https://vitest.dev/)
[![ESLint](https://img.shields.io/badge/Lint-ESLint-4B32C3?style=for-the-badge&logo=eslint&logoColor=white)](https://eslint.org/)

> **Live Preview:** [https://shopsphere-neon-nu.vercel.app/](https://shopsphere-neon-nu.vercel.app/)

---

## 1. Project Overview

**ShopSphere** is a production-oriented, responsive e-commerce frontend engineered with **Angular 22**, **Angular Signals**, **RxJS**, and **strict TypeScript**. Built with enterprise frontend architecture in mind, it demonstrates clean separation of concerns, feature-based lazy loading, centralized HTTP communication, accessible UI patterns, and an API-ready data layer that can transition from offline mock mode to a real REST backend with a single environment flag.

---

## 2. Main Features

### Implemented Storefront & Customer Experience
- **Landing Page (`/`)**: Hero banner with flagship spotlight, trust guarantee strip, featured categories, best sellers, trending products, promotional offer banner, `@defer (on viewport)` new arrivals, special offers, and a validated newsletter signup.
- **Product Catalog (`/products`)**:
  - URL-synchronized query parameters for shareable filtered views.
  - Debounced search (`300ms`) powered by RxJS (`debounceTime`, `distinctUntilChanged`).
  - Category, brand, price range, and minimum rating filters with a collapsible mobile filter drawer.
  - Sorting by popularity, newest, price (ascending/descending), and highest rating, plus pagination.
- **Product Details (`/products/:slug`)**: Interactive multi-image gallery, color swatches and size selectors, stock availability indicators (including out-of-stock protection), clamped quantity selector, verified customer reviews, related products, and unavailable-item handling.
- **Shopping Cart (`/cart`)**: Free-shipping progress indicator, variant-aware line items, quantity controls, promo code validation (`WELCOME10`, `SPHERE25`, `VIP20`), centralized pure-function totals calculation (subtotal, discount, shipping, tax, total), and persistence via `StorageService`.
- **Wishlist (`/wishlist`)**: Persistent saved items, instant toggle from product cards or detail pages, and one-click move to cart.
- **Authentication & RBAC (`/auth/*`)**: Login, Registration, Forgot Password, and Reset Password flows with Reactive Forms validation, password visibility toggles, custom password strength/match validators, and functional route guards (`authGuard`, `guestGuard`, `adminGuard`).
- **5-Step Checkout (`/checkout`)**: Shipping information (with saved-address quick fill), delivery method selection with live shipping recalculation, simulated payment authorization (Demo Card, PayPal, Apple Pay, Cash on Delivery), order review with coupon support, and order confirmation.
- **Customer Profile & Orders (`/profile`, `/orders`, `/orders/:id`)**: Personal details editor, saved addresses CRUD with default selection, order history list, and detailed order breakdown views.
- **Admin Dashboard (`/admin/*`)**: Role-protected (`adminGuard`) console with KPI cards, responsive SVG monthly revenue chart, order status distribution, low-stock alerts, products & categories CRUD modals (`cdkTrapFocus`), live order status management, and searchable customer directory.

---

## 3. Technology Stack

| Layer | Technology |
| :--- | :--- |
| **Framework** | Angular 22 (Standalone Components, `OnPush`, Control Flow, `@defer`) |
| **Language** | TypeScript (Strict Mode + `strictTemplates`) |
| **State Management** | Angular Signals (`signal`, `computed`) + Domain Stores |
| **Async & Streams** | RxJS (debounced search, HTTP pipelines, interceptors) |
| **Forms** | Angular Reactive Forms + custom validators |
| **UI & Icons** | SCSS Design Tokens, `@angular/cdk`, `lucide-angular` |
| **Testing** | Vitest (`@angular/build:unit-test`) + JSDOM |
| **Code Quality** | ESLint (`angular-eslint`, `typescript-eslint`, `no-explicit-any`), Prettier |
| **Deployment** | Vercel (SPA rewrite configuration via `vercel.json`) |

---

## 4. Screenshots & Live Preview

Explore the live deployed application directly at **[https://shopsphere-neon-nu.vercel.app/](https://shopsphere-neon-nu.vercel.app/)**.

| View | Route | Highlights |
| :--- | :--- | :--- |
| **Storefront Home** | `/` | Hero spotlight, featured categories, curated collections, newsletter |
| **Product Catalog** | `/products` | Debounced search, multi-facet filters, sorting, pagination |
| **Product Details** | `/products/aether-pro-anc-wireless-headphones` | Image gallery, color/size variants, reviews, related products |
| **Shopping Cart** | `/cart` | Free-shipping tracker, coupon engine, live totals |
| **Multi-Step Checkout** | `/checkout` | 5-step guided checkout with simulated payment & confirmation |
| **Customer Profile** | `/profile` | Profile editor, saved addresses, order history |
| **Admin Dashboard** | `/admin` | KPI overview, SVG revenue chart, products/categories CRUD, order status & customers |

*(Tip: Add captured screenshots into `docs/screenshots/` and link them here for your GitHub portfolio.)*

---

## 5. Application Architecture

ShopSphere follows a **feature-oriented, layered architecture** with strict separation between presentation components, signal-based domain state, and HTTP transport:

```mermaid
flowchart LR
    UI["Feature & Shared UI Components (OnPush)"] --> Stores["Signal Domain Stores (Products, Cart, Wishlist, Auth, Profile, Orders)"]
    Stores --> API["Domain API Services (CatalogApi, AuthApi, OrdersApi)"]
    Stores --> Storage["StorageService (Prefixed Persistence)"]
    API --> HttpClient["ApiClientService (HttpClient)"]
    HttpClient --> Interceptors["HTTP Interceptors: Loading → Auth → Error → MockAPI"]
    Interceptors --> Backend["Mock Seed Data (useMockApi: true) OR Real REST Backend"]
```

### Key Architectural Highlights
- **Signal Stores over NgRx**: Domain stores expose `readonly` signals and `computed()` derivations, keeping state predictable without boilerplate.
- **API-Ready Mock Interceptor**: When `environment.useMockApi` is `true`, `mockApiInterceptor` intercepts requests at the `HttpClient` boundary so real interceptors (`loadingInterceptor`, `authInterceptor`, `errorInterceptor`) and typed responses are always exercised. Switching to a real backend requires only setting `useMockApi: false` and configuring `apiUrl`.
- **Centralized Pricing Math**: All cart subtotal, coupon discount, free-shipping threshold, tax, and grand total logic resides in pure, unit-tested functions (`cart-calculations.util.ts`).
- **SEO & Accessibility**: Custom `ShopSphereTitleStrategy` + `SeoService` manage dynamic page titles, meta descriptions, Open Graph tags, and canonical URLs; semantic landmarks, skip-links, ARIA states, and keyboard-accessible controls are built throughout.

---

## 6. Folder Structure

```text
ShopSphere/
├── vercel.json                     # Vercel SPA rewrite & build output config
├── .npmrc                          # Peer-dependency compatibility for CI/Vercel
├── eslint.config.js                # ESLint + Angular template accessibility rules
├── angular.json                    # Build budgets, SCSS includePaths, Vitest runner
└── src/
    ├── environments/               # environment.ts, .development.ts, .example.ts, .model.ts
    ├── styles/                     # _tokens.scss, _mixins.scss, _base.scss, _utilities.scss
    └── app/
        ├── app.config.ts           # Router, HttpClient interceptors, TitleStrategy
        ├── app.routes.ts           # Lazy-loaded feature routes & guards
        ├── core/
        │   ├── auth/               # AuthApiService
        │   ├── guards/             # authGuard, guestGuard, adminGuard
        │   ├── interceptors/       # loading, auth, error, mock-api interceptors
        │   ├── mock-data/          # Seed products, categories, coupons, orders, users
        │   ├── models/             # Strongly typed domain interfaces
        │   └── services/           # ApiClient, CatalogApi, OrdersApi, Storage, Notification, Loading, Seo
        ├── state/                  # ProductsStore, CartStore, WishlistStore, AuthStore, ProfileStore, OrdersStore, AdminStore
        ├── shared/
        │   ├── components/         # ProductCard, RatingStars, Pagination, QuantitySelector, Breadcrumbs, Toast, Empty/Error/Skeleton
        │   ├── directives/         # ImageFallbackDirective
        │   ├── pipes/              # CurrencyFormatPipe, TruncatePipe
        │   └── utils/              # cart-calculations.util.ts, validators.util.ts
        ├── layout/                 # HeaderComponent, FooterComponent, MainLayoutComponent, AdminLayoutComponent
        └── features/
            ├── home/
            ├── products/
            ├── product-details/
            ├── cart/
            ├── wishlist/
            ├── checkout/
            ├── authentication/
            ├── profile/
            ├── orders/
            └── admin/              # Dashboard, Products CRUD, Categories CRUD, Orders, Customers
```

---

## 7. Installation Instructions

### Prerequisites
- **Node.js** `v20+` (developed on `v24.18.0`)
- **npm** `v10+`

### Setup
```bash
# 1. Clone the repository
git clone https://github.com/<your-username>/ShopSphere.git
cd ShopSphere

# 2. Install dependencies
npm install

# 3. Start the local development server
npm start
```

Open `http://localhost:4200/` in your browser.

---

## 8. Development Commands

| Command | Description |
| :--- | :--- |
| `npm start` | Runs the Angular dev server at `http://localhost:4200` |
| `npm run build` | Builds an optimized production bundle to `dist/shop-sphere/browser` |
| `npm run watch` | Rebuilds in development mode on file changes |
| `npm test` | Runs Vitest unit tests in watch mode |
| `npx ng test --watch=false` | Runs the full Vitest test suite once (CI mode) |
| `npm run lint` | Runs ESLint across TypeScript and Angular HTML templates |
| `npm run format` | Formats source files with Prettier |

### Deploying to Vercel
This repository includes [vercel.json](vercel.json) with SPA fallback rewrites (`/(.*) → /index.html`) and [.npmrc](.npmrc) for smooth dependency installation. Import the repository into Vercel and deploy with default settings — no manual dashboard overrides required.

---

## 9. Environment Configuration

Environment files live in `src/environments/`:
- `environment.development.ts` — Local development configuration (`useMockApi: true`)
- `environment.ts` — Production build configuration
- `environment.example.ts` — Template for connecting to a live REST API

To connect a real backend, copy `src/environments/environment.example.ts`, set `useMockApi: false`, and update `apiUrl`:

```ts
export const environment: AppEnvironment = {
  production: true,
  appName: 'ShopSphere',
  apiUrl: 'https://api.your-domain.com/v1',
  useMockApi: false,
  mockLatencyMs: 0,
  currency: 'USD',
  locale: 'en-US',
  freeShippingThreshold: 120,
  standardShippingFee: 9.99,
  expressShippingFee: 19.99,
  taxRate: 0.08,
};
```

> **Security Note:** Never commit secrets, API keys, or real user credentials to environment files or source control.

---

## 10. Testing Instructions

Unit tests are written with **Vitest** and focus on business logic, state mutations, route guards, pipes, and form validators:

```bash
# Run all unit tests once
npx ng test --watch=false

# Run tests interactively
npm test
```

Current test coverage includes:
- `cart-calculations.util.spec.ts` — Effective pricing, discounts, coupon thresholds, shipping rules, tax, and grand totals.
- `shopping-stores.spec.ts` — `CartStore` and `WishlistStore` variant grouping, stock clamping, coupon validation, and move-to-cart flows.
- `auth.guards.spec.ts` — `authGuard`, `guestGuard`, and `adminGuard` RBAC redirects.
- `validators.util.spec.ts` — Strong password and password match validators.
- `storage.service.spec.ts` & `pipes.spec.ts` — Storage isolation and formatting pipes.

---

## 11. Demo Credentials & Promo Codes

> **Disclaimer:** Authentication and checkout payments in ShopSphere are **simulated for demonstration purposes only**. No real passwords or payment card details are ever collected or stored.

### Demo Accounts (also available as one-click fill buttons on `/auth/login`)

| Role | Email | Demo Password |
| :--- | :--- | :--- |
| **Customer** | `customer@shopsphere.demo` | `Customer123!` |
| **Administrator** | `admin@shopsphere.demo` | `Admin123!` |

### Promo Codes (try in `/cart` or `/checkout`)
- `WELCOME10` — 10% off orders of \$50+
- `SPHERE25` — \$25 off orders of \$150+
- `VIP20` — 20% off orders of \$200+

---

## 12. Future Improvements

- **Backend Integration**: Connect to a Node.js/NestJS or .NET REST API with HTTP-only cookie authentication and Stripe PaymentIntents.
- **Product Reviews Submission**: Allow verified buyers to submit new ratings and written reviews.
- **Internationalization (i18n) & Multi-Currency**: Dynamic locale switching and currency conversion.
- **End-to-End Testing**: Playwright E2E suite covering browse → cart → checkout → order history journeys.

### Suggested Conventional Commit Structure
```text
feat(foundation): scaffold Angular 22 app, SCSS design tokens, and HTTP interceptors
feat(catalog): implement home page, debounced search, filters, PDP, cart, and wishlist
feat(customer): add auth flows, RBAC guards, 5-step checkout, profile, and orders
chore(deploy): configure Vercel SPA rewrites and peer-dep resolution
docs(readme): add architecture overview, live preview, and developer guide
```
