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
