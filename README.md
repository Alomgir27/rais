# RAIS — Modern Menswear

A full-stack Next.js 15 (App Router) storefront for RAIS, a premium men's
fashion brand. Built with TypeScript, Tailwind v4, Prisma/Postgres, NextAuth
v5, Stripe, Zustand, and Framer Motion.

## Architecture

```
app/
  (shop)/            Public storefront routes — /, /collections, /products/[slug],
                      /cart, /checkout, /checkout/success, /lookbook, /about
  (account)/account/  Authenticated customer area — /account, /account/orders,
                      /account/wishlist, /account/login, /account/register
  (admin)/admin/      Admin-only dashboard — /admin, /admin/products, /admin/orders
  actions/            Server actions (cart, checkout, newsletter, auth, wishlist, admin)
  api/auth/[...nextauth]/  NextAuth route handler
  api/stripe/webhook/      Stripe webhook (checkout.session.completed → markOrderPaid)
  api/cloudinary/sign/     Admin-only: signed upload params for the `rais` preset
  api/cloudinary/upload/   Admin-only: server-side image upload proxy to Cloudinary
  api/payments/sslcommerz/ success/fail/cancel/ipn — SSLCommerz Bangladesh gateway callbacks

components/
  ui/          shadcn-style primitives (button, input, label, badge, separator)
  layout/      site header/footer, mobile nav, cart button, newsletter form
  cart/        cart drawer, clear-cart-on-mount
  product/     product card/grid/purchase/filters/accordion/wishlist button
  home/        hero, section-reveal (Framer Motion)
  account/     sign-out button
  admin/       product/order admin forms, image-upload.tsx (Cloudinary)
  providers/   NextAuth SessionProvider, cart hydration wrapper

lib/
  commerce/    Domain layer over Prisma — products, collections, categories,
               cart, orders, wishlist, lookbook. Pages should only import
               product/commerce data from `@/lib/commerce`, never Prisma
               directly (admin, auth, newsletter, and seed code are the
               exceptions, since they need direct writes).
  auth.ts / auth.config.ts   NextAuth v5 config (split so middleware stays
                              Edge-safe — no Prisma/bcrypt in the Edge bundle)
  db.ts        Prisma client singleton
  stripe.ts    Lazy Stripe client (returns null if no real key is configured)
  cloudinary.ts  Signed Cloudinary uploads (preset `rais`) — signing +
                 server-side buffer upload helpers
  sslcommerz.ts  SSLCommerz (Bangladesh) payment gateway client — init +
                 server-to-server validation helpers
  format.ts    Money/date formatting helpers (BDT via `en-BD`, USD via `en-US`)

store/cart.ts  Zustand cart store, persisted to localStorage. This is the
               source of truth for the cart UI; server actions in
               `app/actions/cart.ts` sync a parallel guest/user cart in
               Postgres on a best-effort basis, so the cart keeps working
               even if the server sync fails.

prisma/        Schema, migration, and seed script
```

## Getting Started

### 1. Start Postgres & Redis

```bash
docker compose up -d
```

Postgres is mapped to **localhost:5433** (container's internal 5432), Redis
to 6379. See `docker-compose.yml`.

### 2. Configure environment variables

Copy `.env.example` to `.env` (already present in this repo) and adjust as
needed:

```bash
# App
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Database (matches docker-compose port mapping)
DATABASE_URL=postgresql://rais:rais@localhost:5433/rais?schema=public

# Redis (optional — falls back to an in-memory cache if unset/unreachable)
REDIS_URL=redis://localhost:6379

# Auth.js / NextAuth — replace in production
AUTH_SECRET=dev-secret-change-me-in-production
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=dev-secret-change-me-in-production

# Stripe — leave as placeholders to run checkout in demo mode
STRIPE_SECRET_KEY=sk_test_replace_me
STRIPE_PUBLISHABLE_KEY=pk_test_replace_me
STRIPE_WEBHOOK_SECRET=whsec_replace_me
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_replace_me

# Cloudinary — signed "rais" upload preset, used by the admin image uploader
CLOUDINARY_CLOUD_NAME=replace_me
CLOUDINARY_API_KEY=replace_me
CLOUDINARY_API_SECRET=replace_me
CLOUDINARY_UPLOAD_PRESET=rais
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=replace_me
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=rais

# SSLCommerz — Bangladesh payments (bKash, Nagad, Rocket, cards). Leave as
# placeholders to run the Bangladesh checkout path in demo mode.
SSLCOMMERZ_STORE_ID=replace_me
SSLCOMMERZ_STORE_PASSWORD=replace_me
SSLCOMMERZ_IS_LIVE=false

# Storefront currency/locale defaults
NEXT_PUBLIC_CURRENCY=BDT
NEXT_PUBLIC_DEFAULT_COUNTRY=Bangladesh
```

### Cloudinary setup (signed `rais` preset)

1. Create a free account at [cloudinary.com](https://cloudinary.com) and grab
   your **Cloud Name**, **API Key**, and **API Secret** from the dashboard.
2. Under **Settings → Upload → Upload presets**, create a new preset named
   exactly `rais` with:
   - **Signing Mode**: Signed
   - **Overwrite**: enabled
   - **Unique filename**: enabled
   - **Delivery type**: `upload`
   - **Access mode**: `public`
3. Fill in `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and
   `CLOUDINARY_API_SECRET` in `.env`. `CLOUDINARY_UPLOAD_PRESET` already
   defaults to `rais`.
4. All uploads happen server-side: the admin product form's image picker
   (`components/admin/image-upload.tsx`) POSTs the file to
   `/api/cloudinary/upload` (admin-only, checked via `auth()`), which
   uploads the buffer to Cloudinary using the `rais` preset and returns the
   secure URL. `/api/cloudinary/sign` is also available if you need to sign
   an upload for a direct browser→Cloudinary flow instead.

### SSLCommerz setup (Bangladesh — bKash, Nagad, Rocket, cards)

1. Register for a free **sandbox** account at
   [developer.sslcommerz.com](https://developer.sslcommerz.com) to get a
   test **Store ID** and **Store Password** (no real money moves in
   sandbox mode).
2. Set `SSLCOMMERZ_STORE_ID` and `SSLCOMMERZ_STORE_PASSWORD` in `.env`, and
   leave `SSLCOMMERZ_IS_LIVE=false` for sandbox testing (set to `true` only
   with real, approved merchant credentials in production).
3. Choosing **Bangladesh** as the payment method at `/checkout` creates a
   `PENDING` order with a unique `sslTranId`, then redirects to
   SSLCommerz's hosted gateway page where the customer can pay via bKash,
   Nagad, Rocket, or Visa/Mastercard.
4. SSLCommerz redirects back to `/api/payments/sslcommerz/success` (or
   `/fail`, `/cancel`) and also fires a server-to-server IPN to
   `/api/payments/sslcommerz/ipn` — both paths call
   `validateSslcommerzPayment` before marking the order `PAID` and
   decrementing stock, and both are idempotent
   (`markOrderPaidBySslTranId` no-ops if the order is already paid).
5. If `SSLCOMMERZ_STORE_ID`/`SSLCOMMERZ_STORE_PASSWORD` are left as
   placeholders, the Bangladesh checkout path falls back to a demo order
   (created immediately, redirecting to
   `/checkout/success?demo=1&bd=1&order=<id>`), mirroring the existing
   Stripe demo-mode fallback.

### 3. Install dependencies, migrate, and seed

```bash
npm install
npm run db:migrate   # applies prisma/migrations
npm run db:seed       # seeds categories, collections, products, users, reviews
```

### 4. Run the dev server

```bash
npm run dev
```

Visit http://localhost:3000.

### 5. Build for production

```bash
npx tsc --noEmit   # type-check
npm run build      # production build
npm run start
```

## Demo Logins

Seeded by `prisma/seed.ts`:

| Role     | Email              | Password      |
| -------- | ------------------- | ------------- |
| Admin    | admin@rais.com      | raisadmin     |
| Customer | customer@rais.com   | raiscustomer  |

Admin users can access `/admin`; any signed-in user can access `/account`.

## Checkout Modes

`/checkout` offers two payment methods, chosen via a radio card group:

**Bangladesh (SSLCommerz — bKash, Nagad, Rocket, Visa/Mastercard)** — the
default/preferred method, with BDT pricing (free shipping over ৳5,000, flat
৳120 otherwise, phone number required):

- **SSLCommerz configured** (real `SSLCOMMERZ_STORE_ID`/`SSLCOMMERZ_STORE_PASSWORD`):
  an order is created immediately as `PENDING` with a unique `sslTranId` and
  `decrementStock: false` (stock is **not** touched yet), then the browser
  is redirected to SSLCommerz's hosted gateway. On success, SSLCommerz
  redirects to `/api/payments/sslcommerz/success` (and/or fires an IPN to
  `/api/payments/sslcommerz/ipn`), which validates the transaction
  server-to-server via `validateSslcommerzPayment` and, only once valid,
  calls `commerce.markOrderPaidBySslTranId` to mark the order `PAID` and
  decrement stock.
- **No SSLCommerz keys / placeholder keys** (default for this environment):
  a demo Bangladesh order is created immediately (stock decremented as
  usual) and the browser redirects straight to
  `/checkout/success?demo=1&bd=1&order=<id>` — no external network calls.

**International (Stripe — cards)** — USD pricing (free shipping over $200,
flat $12 otherwise, 8.25% tax):

- **Stripe configured** (a real `STRIPE_SECRET_KEY`, not the `sk_test_replace_me`
  placeholder): creates a real Stripe Checkout Session and redirects the
  browser to Stripe. The order itself is created by the webhook
  (`app/api/stripe/webhook/route.ts`) on `checkout.session.completed`, which
  calls `commerce.createOrderFromItems` followed by `commerce.markOrderPaid`.
- **No Stripe keys / placeholder keys** (default for this environment): the
  order is created immediately as `PENDING` via `commerce.createOrderFromItems`
  and the browser is redirected straight to
  `/checkout/success?demo=1&order=<id>` — no external network calls.

## Cart Behavior

The cart (`store/cart.ts`) is a Zustand store persisted to `localStorage`,
so it survives reloads and works even if the database or server actions are
unavailable. `app/actions/cart.ts` additionally maintains a parallel
Postgres `Cart`/`CartItem` (keyed by a `rais_guest_token` cookie for guests,
or the signed-in user id) — this is best-effort and failures there never
block the client-side cart from working.

## Key Routes

| Route                          | Description                                   |
| ------------------------------- | ---------------------------------------------- |
| `/`                              | Homepage — hero, new arrivals, bestsellers, categories, lookbook teaser, story, newsletter |
| `/collections`                  | All collections                                |
| `/collections/[slug]`           | Collection **or** category product grid + size/color filters |
| `/products/[slug]`              | Product detail — gallery, purchase, reviews, complete the look |
| `/cart`                          | Cart page                                      |
| `/checkout`                     | Checkout form                                  |
| `/checkout/success`             | Order confirmation                             |
| `/lookbook`                     | Editorial lookbook                             |
| `/about`                        | Brand story                                    |
| `/account`                      | Customer dashboard (auth required)             |
| `/account/login` / `/register`  | Auth pages                                     |
| `/account/orders`                | Order history                                  |
| `/account/wishlist`              | Saved products                                 |
| `/admin`                         | Admin dashboard (ADMIN role required)          |
| `/admin/products`, `/admin/products/[id]` | Product & stock management            |
| `/admin/orders`                  | Order management                               |

## Virtual Try-On & Find My Size

Product pages include:

- **Try It On** — upload a selfie/full-body photo; with `FAL_KEY` set, fal.ai
  FASHN v1.6 generates a real AI try-on. Without a key, a branded demo
  preview is shown so the flow still works.
- **Find My Size** — height/weight (+ optional chest/waist) → size recommendation
  against the product’s available sizes; persists a `SizeProfile` when signed in.
- **Save Look** — signed-in customers can save try-on results under
  `/account/looks`.

```bash
# Optional — https://fal.ai/dashboard/keys
FAL_KEY=your_fal_key
```

Customer photos upload via `/api/try-on/upload` (Cloudinary folder `rais/try-on`
when configured; otherwise an inline data URL for the session).

## Design System

- **Typography**: `Oswald` (display/brand, via `next/font/google`) + `DM Sans`
  (body). Configured in `app/layout.tsx`, exposed as CSS variables
  (`--font-oswald`, `--font-dm-sans`) and mapped to Tailwind's `font-display`
  / `font-body` utilities in `app/globals.css`.
- **Palette**: monochrome/neutral tokens (`--color-ink`, `--color-paper`,
  `--color-bone`, `--color-stone`, `--color-line`) defined in `app/globals.css`
  — light theme only, no dark-mode media query.
- **Motion**: Framer Motion is used intentionally in a few places — the
  homepage hero fade/slide-in, scroll-triggered `SectionReveal` wrapping on
  the homepage, and the cart drawer / mobile nav slide-in panels.
