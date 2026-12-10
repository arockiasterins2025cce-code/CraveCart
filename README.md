# CraveCart — Smart & Budget-Friendly Food Ordering

**Cravings Made Smart.**

CraveCart is an existing MERN food-ordering application extended with customer, vendor and admin workflows; budget recommendations; student meal plans; group orders; a homemade-food marketplace; and INR checkout.

## Requirements

- Node.js 20+
- MongoDB Atlas

## Local setup

1. Install the root workspaces:

   ```sh
   npm install
   ```

2. Copy `server/.env.example` to `server/.env`. Set `MONGODB_URI` to your MongoDB Atlas connection URI and a randomly generated `JWT_SECRET` of at least 32 characters. Set `ADMIN_NAME`, `ADMIN_EMAIL` and a private `ADMIN_PASSWORD` of at least 12 characters with at least three of lowercase, uppercase, numbers and symbols (maximum 72 UTF-8 bytes). Configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER` and `SMTP_PASS` to enable password reset emails; `SMTP_FROM` is optional and defaults to `SMTP_USER`. Set `CLIENT_URL` to the frontend origin used in email links; it defaults to `CLIENT_ORIGIN`. Keep credentials private in `.env`, never in source control. The server also reads a root `.env` if present.
3. Add your current IP address to the MongoDB Atlas Network Access allowlist, then create the initial administrator account:

   ```sh
   npm run create-admin --workspace=server
   ```

   This creates the configured admin or promotes the existing account with that email, updates its password, and clears any login lockout. If creating a new account is blocked by the obsolete unique `phone_1` index (the User schema has no phone field), the command removes only that exact index and retries. Admins are provisioned only through this private command; public signup offers customer and vendor roles only. Sign in through the app with `ADMIN_EMAIL` and `ADMIN_PASSWORD` and confirm the admin dashboard is available.
4. Optionally add the starter categories and dishes, including Tamil and Indian meals:

   ```sh
   npm run seed:catalog
   ```

5. Start the API and Vite frontend together:

   ```sh
   npm run dev
   ```

   Open `http://localhost:5173`. The API listens on `http://localhost:5000`. Set `API_PROXY_TARGET` if the API runs on a different host.

## Features

- Customer registration, sign-in, profile/address management, saved dishes, order history and status tracking.
- Secure password reset by email with hashed, one-time tokens that expire after 30 minutes and rate-limited requests.
- Vendor registration with admin approval, vendor-owned food CRUD, image upload, availability controls, incoming orders and sales summary.
- Admin overview, user/vendor management, vendor approvals, food/category CRUD and order management.
- Searchable food menu, categories, homemade marketplace, and budget recommendations for ₹50, ₹100, ₹150, ₹200 or a custom limit.
- Daily, weekly and monthly subscription records with cancellation.
- Group orders with invite codes, separate member selections, individual totals and creator-only checkout.
- Server-priced checkout in INR: ₹40 delivery below ₹499, free delivery from ₹499, and a 5% discount from ₹1,000. Cash on delivery is available; card is a labelled mock option and never captures payment.
- Food photos can be uploaded by approved vendors/admins as JPG, PNG or WebP up to 5 MB. Files are stored under `server/uploads`; use persistent storage in production.
- Reviews are accepted only from customers with a delivered order for that dish.

Prices are numeric rupee amounts in MongoDB. Re-running the catalog seed corrects the eight known starter prices only when they still match their legacy values; vendor-created foods and other existing prices are left untouched. Review any other records that were originally entered in another currency before publishing them.

The starter Tamil and Indian dishes use dish-matched image URLs. Re-running the catalog seed updates only the known generic starter images; custom and vendor-uploaded images are not replaced. The Wikimedia Commons photos below are resized for display and otherwise unmodified:

- [Kuzhi Paniyaram](https://commons.wikimedia.org/wiki/File:Kuzhi_Paniyaram.jpg) — Ishwar, [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/).
- [Ven Pongal](https://commons.wikimedia.org/wiki/File:Aesthetic_Ven_Pongal.jpg) — Thamizhpparithi Maari, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- [Lemon Rice](https://commons.wikimedia.org/wiki/File:Chitranna_(Lemon_Rice)_prepared_by_an_indian_woman.jpg) — Dahivada, [GNU Free Documentation License](https://www.gnu.org/copyleft/fdl.html).
- [Tamil Nadu Veg Meals](https://commons.wikimedia.org/wiki/File:Lunch_Meals.jpg) — Dhivya Bharathi Official, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- [Chettinad Chicken Curry](https://commons.wikimedia.org/wiki/File:CHICKEN_CHETTINAD_-_Mini_Madras_2026-03-13.jpg) — Andy Li, [CC0](https://creativecommons.org/publicdomain/zero/1.0/).
- [Medu Vadai](https://commons.wikimedia.org/wiki/File:Aesthetic_Medu_Vadai.jpg) — Thamizhpparithi Maari, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- [Chicken 65](https://commons.wikimedia.org/wiki/File:Chicken_65-Aasife_Biryani.jpg) — Sunshinegal10, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- [Jigarthanda](https://commons.wikimedia.org/wiki/File:Jigarthanda.JPG) — KARTY JazZ, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

## Tests and build

```sh
npm run build
npm run test -w server
```

`npm run build` creates the Vite production bundle in `client/dist`. `npm run start` starts the API. In production, serve the frontend over HTTPS, restrict `CLIENT_ORIGIN`, keep `JWT_SECRET` private, and ensure the upload directory is persistent and backed up.

## API areas

- `/api/auth` — registration, login, current-user information and password reset
- `/api/foods`, `/api/categories`, `/api/cart`, `/api/orders`
- `/api/profile`, `/api/subscriptions`, `/api/groups`, `/api/reviews`
- `/api/vendor`, `/api/admin`, `/api/uploads`

## Reconstruction documentation

- [Architecture](docs/ARCHITECTURE.md)
- [ER diagram and data dictionary](docs/DATABASE.md)
- [API and role matrix](docs/API.md)
- [Security and WAPT](docs/SECURITY.md)
- [Local testing and Docker](docs/TESTING.md)
- [Demo guide](docs/DEMO.md)
- [Honest checklist status](CHECKLIST_STATUS.md)
- [Reconstruction progress](RECONSTRUCTION_LOG.md)

## Role permission matrix

| Capability | Customer | Approved vendor | Admin |
|---|---:|---:|---:|
| Browse and search catalogue | Yes | Yes | Yes |
| Cart, checkout and own orders | Yes | No | Read/monitor |
| Own profile and addresses | Yes | Yes | Yes |
| Add/edit/delete own foods | No | Yes | Yes |
| Update an order containing own foods | No | Yes | Yes |
| Approve vendors, manage users and categories | No | No | Yes |
| AI catalogue/recommendation APIs | Authenticated customer/vendor/admin | Authenticated | Authenticated |

## Architecture

React/Vite communicates with Express through a credentialed Axios API instance. Express uses Mongoose for MongoDB, JWT HttpOnly cookies for browser authentication, Multer and Cloudinary for images, Socket.io for live updates, and a MongoDB-backed catalogue retrieval layer for AI recommendations.

```text
Browser (React)
  -> /api (Axios withCredentials)
  -> Express routes -> Zod middleware -> controllers/models
  -> MongoDB Atlas / Community MongoDB
  -> Cloudinary image storage
  -> Socket.io order events
  -> Configurable AI proxy (MongoDB catalogue context)
```

## Authentication configuration

The browser receives a `cravecart_session` HttpOnly, SameSite cookie. `Authorization: Bearer` remains supported for API clients. Production uses a Secure cookie. Set `JWT_SECRET` to at least 32 random characters. Failed logins trigger a 15-minute account lockout after five attempts. Public registration supports customer/vendor only; admin accounts are seed-provisioned.

## New environment variables

Copy `.env.example` or `server/.env.example`. Add Cloudinary credentials to enable uploaded images. Add `AI_PROVIDER`, `AI_API_KEY`, `AI_MODEL` and optional Pinecone settings only when external providers are configured. The current AI assistant uses verified MongoDB catalogue data and does not claim a live external provider when credentials are absent.

## Docker

```sh
docker compose up --build
docker compose down
```

Set `JWT_SECRET` in the root `.env` before Compose starts. MongoDB is health-checked before the API starts.
