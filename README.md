# Mughal Store — Full-Stack E-Commerce System

A complete full-stack e-commerce platform built for **Mughal Store**, organized into three independent apps: a **Next.js storefront**, a **React admin dashboard**, and a **Node.js / Express / MongoDB backend API** with serverless deployment support.

---

## Project Architecture

```text
1st-client-project-full-stack-ecommerce-system/
├── eccommerce-app/           # Customer storefront (Next.js 16 + React 19 + Tailwind CSS v4)
├── eccommerce-admin-panel/   # Admin dashboard (React 18 + Vite 5 + Tailwind CSS v4)
└── eccommerce-backend/       # REST API (Express 4 + MongoDB/Mongoose + JWT + Google OAuth)
```

---

## Tech Stack

### Customer Storefront (`eccommerce-app`)
- **Framework:** Next.js 16 (App Router) & React 19
- **Styling:** Tailwind CSS v4
- **Auth:** Google OAuth (`@react-oauth/google`) & JWT
- **Icons:** `lucide-react`, `react-icons`

### Admin Dashboard (`eccommerce-admin-panel`)
- **Framework:** React 18 & Vite 5
- **Routing & State:** `react-router-dom` v6, Context API
- **Data & UI:** `axios`, `recharts` (analytics charts), `react-hot-toast`, `lucide-react`
- **Styling:** Tailwind CSS v4

### Backend API (`eccommerce-backend`)
- **Runtime:** Node.js (`>=18`, ES Modules) & Express 4
- **Database:** MongoDB with Mongoose 8
- **Authentication & Security:** JWT (`jsonwebtoken`), `bcryptjs`, `google-auth-library`, `cors`
- **Email:** Nodemailer
- **Deployment:** Vercel / Netlify (`serverless-http`)

---

## Key Features

- **Customer Storefront:** Browse products, shop filtering, wishlist, cart, order placement, and Google Sign-In / email authentication.
- **Admin Dashboard:** Manage products, orders, users, store settings, and view analytics/metrics with Recharts.
- **REST API:** Clean MVC architecture (`config`, `controllers`, `middleware`, `models`, `routes`, `scripts`, `utils`) with admin and product seed scripts.
- **Serverless Ready:** Pre-configured with `vercel.json` and Netlify Functions handler (`serverless-http`).

---

## API Overview

Base URL (local): `http://localhost:4000`

| Route | Description |
| :--- | :--- |
| `GET /` | API root check |
| `GET /api/health` | Health check endpoint |
| `/api/auth` | Authentication (login, register, Google OAuth) |
| `/api/products` | Product CRUD operations |
| `/api/orders` | Order creation & management |
| `/api/users` | User management |
| `/api/dashboard` | Admin dashboard analytics & stats |
| `/api/shop` | Storefront catalog & shopping endpoints |
| `/api/store` | Store settings & configuration |

---

## Getting Started (Local Setup)

### 1. Prerequisites
- **Node.js** `>= 18`
- **MongoDB** (local or MongoDB Atlas)

### 2. Backend Setup (`eccommerce-backend`)
```bash
cd eccommerce-backend
npm install
```

Create a `.env` file in `eccommerce-backend/` with your environment variables (e.g., `PORT`, `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL`, Google OAuth & SMTP credentials), then optionally seed the admin account:

```bash
npm run seed:admin
npm run dev
```

The API will run at `http://localhost:4000`.

### 3. Admin Panel Setup (`eccommerce-admin-panel`)
```bash
cd eccommerce-admin-panel
npm install
```

Configure `.env` (see `.env.example`):
```env
VITE_API_URL=http://localhost:4000/api
```

Start the dev server:
```bash
npm run dev
```

### 4. Customer Storefront Setup (`eccommerce-app`)
```bash
cd eccommerce-app
npm install
npm run dev
```

---

## Available Scripts

| App | Command | Description |
| :--- | :--- | :--- |
| `eccommerce-backend` | `npm run dev` | Start API with `node --watch` |
| `eccommerce-backend` | `npm start` | Start API in production mode |
| `eccommerce-backend` | `npm run seed:admin` | Seed initial admin user |
| `eccommerce-admin-panel` | `npm run dev` | Start Vite dev server |
| `eccommerce-admin-panel` | `npm run build` | Build production bundle |
| `eccommerce-app` | `npm run dev` | Start Next.js dev server |
| `eccommerce-app` | `npm run build` | Build Next.js production app |

---

## Deployment

- **Frontend apps (`eccommerce-app`, `eccommerce-admin-panel`):** Configured for **Vercel** (`vercel.json`).
- **Backend (`eccommerce-backend`):** Ready for **Vercel** (`vercel.json`) and **Netlify Functions** (`netlify/functions/` via `serverless-http`).
- Remember to set `CLIENT_URL` (comma-separated allowed origins) and all required database/auth environment variables in your hosting dashboard.

---

## Author

Built by **Muhammad Hashir**
