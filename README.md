# Mock E-Com Cart — Full Stack Assignment

Simple full-stack shopping cart for Vibe Commerce screening:
- React frontend
- Node/Express backend with SQLite persistence
- REST APIs
- Mock checkout (no real payments)

## Repo structure
- `/backend` — Express + SQLite backend
- `/frontend` — React app (Create React App style)

## Setup

### Backend
1. Open a terminal:
```bash
cd backend
npm install
npm start
```
Server default: `http://localhost:5000`.

### Frontend
1. In another terminal:
```bash
cd frontend
npm install
npm start
```
Frontend runs on `http://localhost:3000` and calls `http://localhost:5000` by default.

If you run backend elsewhere, set `REACT_APP_API_BASE` env var before `npm start`.

## APIs
- `GET /api/products` — list products
- `GET /api/cart` — get cart + total
- `POST /api/cart` — add `{ productId, qty }`
- `PATCH /api/cart/:id` — update `{ qty }`
- `DELETE /api/cart/:id` — remove cart item
- `POST /api/checkout` — `{ name, email }` → returns `{ receipt }` and clears cart
