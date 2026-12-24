# OmniNova — MERN E-Commerce Platform

A medium-scope, portfolio-ready e-commerce application built with MongoDB, Express, React and Node.js.
The admin dashboard is a React page backed by protected Express admin APIs (the business logic and authorization stay on the backend).

## Requirements
- Node.js 20.19+ or 22.12+
- MongoDB Community Server running locally, or a MongoDB Atlas connection string
- npm

## Quick start (Windows PowerShell)

### 1. Configure the backend
```powershell
cd backend
Copy-Item .env.example .env
npm install
```
Edit `backend/.env` and set a long random `JWT_SECRET`. Set `MONGODB_URI` if your MongoDB connection differs.

### 2. Create the first admin
Set a unique `SEED_ADMIN_PASSWORD` in `backend/.env` before running the seed command. The script does not use a built-in password.

Start the backend once:
```powershell
npm run dev
```
In a second terminal, from `backend`:
```powershell
npm run seed:admin
```
The default seed email is `admin@omninova.local`; set `SEED_ADMIN_EMAIL` to customize it. The seed script only creates the account if it does not already exist.

### 3. Start the frontend
```powershell
cd ..\frontend
npm install
npm run dev
```
Open http://localhost:5173

## macOS / Linux
Use `cp .env.example .env`, then run the same npm commands from the relevant folders.

## Useful commands

Backend (from `backend/`):
```bash
npm run dev       # development server
npm start         # production server
npm test          # basic API health test
npm run seed:admin
npm run seed:products  # upsert the 36 stable demo products
```

Frontend (from `frontend/`):
```bash
npm run dev       # Vite development server
npm run build     # production build
npm run preview   # preview production build
```

## Vercel deployment
- Set the Vercel project Root Directory to `frontend`, Framework Preset to Vite, and Output Directory to `dist`.
- Set the Vercel environment variable `VITE_API_URL` to `https://omninova-e-commerce.onrender.com/api`.
- `frontend/vercel.json` rewrites the app's client-side routes to the Vite entry point while leaving static assets untouched.
- Sign-in and registration are available at `/login` and `/register`; `/account` remains available for the combined account page.
- Keep `MONGODB_URI` and `JWT_SECRET` configured only in the backend hosting environment. Set the backend `CLIENT_URL` to the exact deployed Vercel origin.

## Included features
- Responsive storefront, product search, category filtering and sorting
- Six-category demo catalogue, promotional homepage sections and responsive product cards
- Persistent browser wishlist, product ratings and sale pricing
- Product details, cart, quantity updates and checkout
- JWT registration/login and customer/admin roles
- Admin product create/update/delete and publish controls using protected admin APIs
- Admin order listing/status update APIs and admin order UI
- Admin dashboard summary API (sales, orders, customers, products)
- Stock decrement during order creation; stock restored on cancellation by admin
- MongoDB models, validation, centralized errors and seed products

The demo product seed uses each product's stable slug as its upsert key. Re-running `npm run seed:products` adds any missing demo products without creating duplicates or overwriting existing product data. Existing product documents without a `published` value remain visible in the storefront.

## API overview
- `GET /api/health`
- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- `GET /api/products`, `GET /api/products/:id`
- `POST /api/orders` (authenticated), `GET /api/orders/my` (authenticated)
- `GET /api/admin/dashboard` (admin)
- `GET/POST/PUT/DELETE /api/admin/products...` (admin)
- `GET /api/admin/orders`, `PATCH /api/admin/orders/:id/status` (admin)
- `GET /api/admin/customers` (admin)

## Notes
- Payments are Cash on Delivery only; no real payment provider is connected.
- Product images use remote Unsplash source URLs for demo content. Replace with your own licensed assets for production.
- This is a learning/portfolio starter, not a production-certified commerce system. Add rate limiting, email verification, audit logging, stronger operational monitoring and payment-provider integration before handling real customers.
