# Production deployment checklist — DeepaHerbal

## Backend (`backend/`)

| Variable | Purpose |
|----------|---------|
| `DB_URL` | MongoDB connection string |
| `DB_NAME` | Database name |
| `PORT` | API port (default `4605`) |
| `STRIPE_SECRET_KEY` | Live Stripe secret |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook signing secret |
| SMTP / email vars | Forgot password, contact, order emails (see your email util config) |
| `CORS_ORIGINS` | Comma-separated allowed origins, e.g. `https://www.deepaherbal.com,https://admin.deepaherbal.com` |
| `SITE_URL` | Public site origin for dynamic sitemap, e.g. `https://www.deepaherbal.com` |

- Webhook URL: `https://<api-host>/api/v1/payments/stripe/webhook`
- Dynamic sitemap: `https://<api-host>/sitemap.xml` (includes all published blogs and active products)
- Do **not** commit `.env` files.

## Website build (`website/`)

| Variable | Purpose |
|----------|---------|
| `VITE_API_BASE_URL` | `https://<api-host>/api/v1` |
| `VITE_SITE_URL` | `https://www.deepaherbal.com` (no trailing slash) |
| `VITE_SHIPPING_FEE_DEFAULT` | Match backend shipping default |
| `VITE_PROJECT_NAME` | Brand name (optional) |

Do **not** set `VITE_DEV_LOGIN_EMAIL` / `VITE_DEV_LOGIN_PASSWORD` in production.

Deploy the `dist/` folder behind HTTPS. Point `robots.txt` sitemap to your API or proxy `/sitemap.xml` to the backend.

## Admin build (`admin/`)

| Variable | Purpose |
|----------|---------|
| `VITE_API_BASE_URL` | `https://<api-host>` (origin only, no `/api/v1`) |

Deploy `dist/` behind HTTPS; restrict access if possible.

## Smoke tests after deploy

1. Home, products (scroll load), product detail, cart, checkout (test mode).
2. Login, register (terms checkbox), profile, orders.
3. Blog list, blog detail, share modal, comment submit (pending → admin approves).
4. Admin: login, products/blogs/orders, approve a pending comment.
5. Stripe webhook delivery in dashboard.
6. `GET /sitemap.xml` returns XML with product and blog URLs.
