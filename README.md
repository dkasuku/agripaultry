# DopeDuka Storefront

A Next.js storefront and admin panel for **DopeDuka**, a livestock supplier in Juja, Kenya: server-rendered catalog, product pages, persistent cart, one-page checkout, distance-priced delivery, VAT, Cash on Delivery, Paystack, order tracking, a point of sale, and a stock-aware customer agent.

The catalog is livestock only — poultry and small stock, plus the feeds and equipment that go with them.

## What DopeDuka sells

| Category | Examples |
| --- | --- |
| Chicks | Improved kienyeji, Isa Brown layer and broiler day-old chicks, one-month chicks, growers |
| Chicken | Point-of-lay pullets, kienyeji hens, cockerels, live broilers, dressed chicken, wholesale lots |
| Ducks & Turkeys | Pekin ducklings, mature and Muscovy ducks, turkey poults, mature turkeys, laying quail |
| Eggs | Kienyeji and Grade A trays, wholesale crates, fertilised hatching eggs, duck and quail eggs |
| Goats | Galla breeding does, Toggenburg dairy does, breeding bucks, weaned kids, meat goats, dressed carcass |
| Sheep | Dorper ewes and rams, weaned lambs, mature sheep, dressed mutton |
| Rabbits | New Zealand White does, California bucks, table rabbits |
| Animal Feeds | Chick, growers and layers mash, broiler finisher, dairy meal, hay, lucerne, mineral licks |
| Farm Inputs | Poultry drinkers and tube feeders |

### Ready today vs pre-order

Stock comes in two forms, and the whole site keys off one field:

- **Ready today** (`product_type: "sale"`) — in the runs or the cold room now. Ships same day when ordered before 2pm.
- **Pre-order** (`product_type: "rental"`) — hatched, selected or slaughtered to order and collected on a confirmed date. Day-old chicks and ducklings, turkey poults, hatching eggs, wholesale crates and lots, breeding goats and sheep, and dressed carcasses. The `rental_terms` field carries the batch terms shown on the product page (for example *"Booked per batch of 50 · collect on the hatch date"*).

The `"rental"` value is historical — it is the second product track in the TopDuka schema and the admin, POS and backend all filter on it. The UI calls it **Pre-order** everywhere.

## What is included

- Product and category catalog loaded on the server, with a built-in fallback catalog in `lib/catalog.ts` when the API is unreachable
- Product detail pages with per-category order sizes (head, batch, tray, bag) and husbandry notes
- Server-backed cart session and a single-page checkout requiring name, email and phone
- Delivery priced from a map pin at checkout, measured from Juja Square — KSh 100 within Juja town up to KSh 700 beyond 25 km, never outside that band
- Cash on Delivery and Paystack initialization, callback verification, and cart completion
- Order tracking by order number plus the phone number used to order
- Admin panel: catalog, categories, inventory, orders, deliveries, pre-orders, discounts, shipping, users, POS and sales history
- Stock-aware AI chat for customers and a separate admin assistant
- Farm Journal (`/blog`) with husbandry guides

## Product artwork

Product images are **original SVG illustrations**, not photographs, drawn by a script and committed to the repo:

```bash
node scripts/generate-agri-images.mjs
```

This writes one drawing per stock type to `public/products/agri/<key>.svg`, which `lib/catalog.ts` and `lib/blog.ts` reference. Nothing is fetched from an external image host, so the site renders correctly offline and on a fresh clone. Replace these with photographs of real stock when you have them — the catalog only needs the `images` array pointed somewhere else.

## 1. Deploy TopDuka on ScaleNodes

Sign in at [scalenodes.com](https://scalenodes.com), then:

1. Open **ScaleNodes Suite** and choose **Launch a ScaleApp**.
2. Enter an application name and select the **TopDuka** original app.
3. Choose the managed node that will run it and deploy.
4. Wait until the application and attached PostgreSQL service are running.
5. Under **Service endpoints**, copy the public endpoint for **port 8080**. That is the backend URL used by this storefront. Port 3000 is the bundled TopDuka dashboard.

In TopDuka, add products and categories, configure delivery zones and methods, set VAT, enable payment methods, create a public API key, and optionally configure a customer agent.

## 2. Connect this storefront

```bash
cp .env.example .env.local
```

Edit `.env.local`:

```env
TOPDUKA_API_URL=https://your-app-port-8080.go.scalenodes.app
TOPDUKA_API_KEY=ak_your_store_api_key
TOPDUKA_AGENT_ID=optional_agent_uuid
DEEPSEEK_API_KEY=optional_key_for_the_ai_assistants
ADMIN_PASSWORD=set_this_before_deploying
```

You may paste either the ScaleNodes endpoint or the full endpoint ending in `/pb/v1`; the client normalizes both forms.

The project also accepts the legacy names `NEXT_TOPDUKA_API_URL`, `NEXT_TOPDUKA_API_KEY`, and `NEXT_TOPDUKA_AGENT_ID`. Do not use `NEXT_PUBLIC_` for the API key: browsers never need this secret.

> **Set `ADMIN_PASSWORD`.** Without it the admin login falls back to a well-known default in `app/api/admin/login/route.ts`, which is fine locally and unacceptable in production.

## 3. Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The storefront works without a backend — it falls back to the catalog in `lib/catalog.ts`.

An optional Flask backend lives in `backend/`, with the same livestock catalog in its seed data:

```bash
cd backend && pip install -r requirements.txt && python app.py
```

## Commerce flow

The browser only calls same-origin Next.js routes and Server Actions. The TopDuka API key remains on the server.

1. Adding a product creates a TopDuka cart and saves its session ID in an HTTP-only cookie (`dopeduka_cart`).
2. Checkout loads the zones configured for the store.
3. Selecting a zone requests current delivery methods and prices from TopDuka.
4. The summary adds the selected delivery price and configured VAT.
5. Cash orders complete immediately. Paystack orders redirect to Paystack, verify the callback server-side, and then complete the same cart.
6. Successful completion clears the cart cookie.

## Project map

```text
app/
  (storefront)/page.tsx        server-rendered storefront
  (storefront)/products/[id]/  product detail route
  (storefront)/checkout/       checkout page and secure Server Actions
  admin/                       admin panel routes
  api/cart/route.ts            HTTP-only cart-session bridge
  api/agent/route.ts           server-only customer-agent bridge
  api/admin-agent/route.ts     admin assistant with live store context
components/
  storefront.tsx               homepage: hero, categories, poultry line
  farm-showcase.tsx            poultry / goats & sheep / feeds showcase
  catalog-page.tsx             shared category and search listing
  product-detail.tsx           order sizes, husbandry notes, related stock
  site-header.tsx              search, cart and the category mega-menu
  cart-provider.tsx            shared cart state
  checkout.tsx                 delivery, VAT and payment flow
  agent-panel.tsx              markdown chat and product links
lib/
  catalog.ts                   livestock catalog used when the API is down
  nav.ts                       category menu shared by both nav components
  blog.ts                      Farm Journal posts
  site-content.ts              admin-editable homepage copy
  delivery.ts                  distance tiers measured from Juja Square
  whatsapp.ts                  order hand-off message
  topduka/                     typed, server-only SDK for the TopDuka API
scripts/
  generate-agri-images.mjs     draws every product illustration
backend/                       optional Flask API with matching seed data
```

## Public API coverage

All paths are relative to `/pb/v1`.

| Area | Routes |
| --- | --- |
| Products | `GET /products`, `/products/popular`, `/products/discounted`, `/products/new-arrivals`, `/products/most-sold`, `/products/best-selling` |
| Categories | `GET /categories`, `/categories/:id/products` |
| Bookings | `GET /products/:id/availability`, `POST /bookings` |
| Cart | `GET/POST/DELETE /cart`, `POST /cart/update`, `/cart/clear`, `/cart/complete` |
| Shipping | `GET /shipping/zones`, `POST /shipping/rates` |
| Orders | `GET /orders`, `/orders/:id`, `/orders/track` |
| Payments | `GET /payments/config`, `POST /payments/initialize`, `/payments/verify` |
| Store | `GET /config`, `/store-info` |
| AI | `POST /agent/chat`, `/agent/chat/:agent_id`, `/ai/discover` |

## Customize and deploy

Homepage copy — banner, hero, promo cards, motion banner, footer and section headings — is editable from **Admin → Banners & Content**, which writes to `lib/site-content.json`. Code changes are only needed for the catalog, navigation and layout.

Before deploying:

```bash
npm run lint
npm run build
npm start
```

On ScaleNodes or another Node.js host, expose port `3000` and add the environment variables as secrets. Use `npm ci && npm run build` as the build command and `npm start` as the start command.
