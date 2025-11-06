# Backend - Mock Ecom Cart

Install:
  cd backend
  npm install

Run:
  npm start   # or npm run dev (nodemon)

Server runs on port 5000 by default.
APIs:
  GET /api/products
  GET /api/cart
  POST /api/cart  { productId, qty }
  PATCH /api/cart/:id { qty }
  DELETE /api/cart/:id
  POST /api/checkout { name, email }
