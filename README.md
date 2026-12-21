# Gharvanta — Ghar Ka Bana Shuddh Samaan

Mobile-first MERN e-commerce platform for homemade **Achar, Papad, Masale, and Mithai**, built for rural & semi-urban customers with **Cash on Delivery (COD)** first and **UPI-ready** architecture.

## Tech Stack
- **Frontend:** React (Vite), React Router, Tailwind CSS
- **Backend:** Node.js, Express.js, Mongoose (MongoDB Atlas), JWT Auth

## Quick Start

### 1. Backend (`server`)
```bash
cd server
npm install
copy .env.example .env   # Add your MongoDB Atlas MONGO_URI and JWT_SECRET
npm run seed             # Optional: seed sample Achar, Papad, Masale, Mithai & admin user
npm run dev
```

### 2. Frontend (`client`)
```bash
cd client
npm install
npm run dev
```

## Production safety

- Set `NODE_ENV=production`, `MONGO_URI`, and a unique `JWT_SECRET` of at least 32 characters. The API fails at startup if production secrets or MongoDB configuration are missing.
- Keep `TRUST_PROXY_HOPS=0` unless the API is behind a reverse proxy; then set it to the exact number of trusted proxy hops.
- `/api/health` is a liveness check; `/api/ready` returns `503` until MongoDB is connected.
- Authentication and order-tracking endpoints are rate-limited per server process. Use a shared rate-limit store before deploying multiple API instances.
- Seller, restaurant, and delivery accounts are not self-service until verification is implemented. Review any existing privileged accounts before deployment. The sample seed command is disabled in production.

## Design reference

Selected operational principles were adapted from [System Design Journey](https://github.com/xDAnkit/system-design-journey): validated configuration, readiness checks, and endpoint rate limits. No source code was copied.
