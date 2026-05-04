# 💰 Dual Wallet Simulator (Bitcoin + USD)

![Status](https://img.shields.io/badge/status-functional-brightgreen)
![Backend](https://img.shields.io/badge/backend-Node.js%20%2B%20TypeScript-blue)
![Frontend](https://img.shields.io/badge/frontend-React%20%2B%20Vite-yellow)

A full-stack dual-currency wallet simulator that lets users manage **USD (Fiat)** and **Bitcoin** with real-time conversion via WebSockets.

## ✨ Features

- 💵 Deposit and withdraw USD
- ₿ Buy and sell Bitcoin
- 🔄 Automatic USD ↔ BTC conversion
- 📜 Complete transaction history
- 🛡️ Balance validation (prevents overspending)
- ⚡ Live Bitcoin price updates every 5 seconds via WebSockets
- 📚 Swagger API documentation at `/api-docs`

## 🛠️ Tech Stack

| Layer | Technologies |
|-------|--------------|
| **Backend** | Node.js, Express, TypeScript, WebSockets, Prisma, Jest |
| **Frontend** | React, Vite, TypeScript, TailwindCSS |
| **Security** | Rate limiting, CORS, JWT Authentication |
| **Documentation** | Swagger / OpenAPI |
| **Testing** | Jest |

## 📦 How to Run Locally

```bash
# Clone the repository
git clone https://github.com/BrianFranco2607/wallet-dual-simulator.git
cd wallet-dual-simulator

# Install backend dependencies
cd backend
npm install
npm run dev
# (Runs on http://localhost:3000)

# In a new terminal, install and run frontend
cd ../wallet-frontend
npm install
npm run dev
# (Runs on http://localhost:5173)
