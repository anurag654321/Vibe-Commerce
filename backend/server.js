

const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const morgan = require("morgan");
const { db, init } = require("./db"); 
const path = require("path");

init(); 

const app = express();
const PORT = process.env.PORT || 5000;


app.use(cors()); 
app.use(bodyParser.json());
app.use(morgan("dev"));


app.get("/api/products", (req, res) => {
  console.log("✅ /api/products called");
  db.all("SELECT id, name, price, image FROM products", (err, rows) => {
    if (err) {
      console.error(" DB error (products):", err);
      return res.status(500).json({ error: "Database error" });
    }
    console.log(" Products fetched:", rows.length);
    res.json(rows);
  });
});


app.get("/api/cart", (req, res) => {
  db.all(
    `SELECT c.id as cartId, p.id as productId, p.name, p.price, p.image, c.qty
     FROM cart c
     JOIN products p ON p.id = c.productId`,
    (err, rows) => {
      if (err) {
        console.error(" DB error (cart):", err);
        return res.status(500).json({ error: "Database error" });
      }
      const total = rows.reduce((sum, it) => sum + it.price * it.qty, 0);
      res.json({ items: rows, total });
    }
  );
});


app.post("/api/cart", (req, res) => {
  const { productId, qty } = req.body;
  if (!productId || !qty || qty <= 0) {
    return res.status(400).json({ error: "productId and qty > 0 required" });
  }

  db.get("SELECT id, qty FROM cart WHERE productId = ?", [productId], (err, row) => {
    if (err) {
      console.error("DB error (add cart):", err);
      return res.status(500).json({ error: "Database error" });
    }

    if (row) {
      const newQty = row.qty + qty;
      db.run("UPDATE cart SET qty = ? WHERE id = ?", [newQty, row.id], (err2) => {
        if (err2) return res.status(500).json({ error: "Update failed" });
        res.json({ message: "updated", cartId: row.id, qty: newQty });
      });
    } else {
      db.run("INSERT INTO cart (productId, qty) VALUES (?, ?)", [productId, qty], function (err3) {
        if (err3) return res.status(500).json({ error: "Insert failed" });
        res.json({ message: "added", cartId: this.lastID });
      });
    }
  });
});


app.patch("/api/cart/:id", (req, res) => {
  const id = Number(req.params.id);
  const { qty } = req.body;
  if (!qty || qty < 1) return res.status(400).json({ error: "qty >= 1 required" });

  db.run("UPDATE cart SET qty = ? WHERE id = ?", [qty, id], (err) => {
    if (err) {
      console.error(" DB error (update cart):", err);
      return res.status(500).json({ error: "Database error" });
    }
    res.json({ message: "updated" });
  });
});

app.delete("/api/cart/:id", (req, res) => {
  const id = Number(req.params.id);
  db.run("DELETE FROM cart WHERE id = ?", [id], (err) => {
    if (err) {
      console.error(" DB error (delete cart):", err);
      return res.status(500).json({ error: "Database error" });
    }
    res.json({ message: "deleted" });
  });
});

app.post("/api/checkout", (req, res) => {
  const { name, email } = req.body;
  if (!name || !email)
    return res.status(400).json({ error: "name and email required" });

  db.all(
    `SELECT c.id as cartId, p.id as productId, p.name, p.price, c.qty
     FROM cart c JOIN products p ON p.id = c.productId`,
    (err, items) => {
      if (err) {
        console.error(" DB error (checkout):", err);
        return res.status(500).json({ error: "Database error" });
      }
      if (items.length === 0) return res.status(400).json({ error: "cart empty" });

      const total = items.reduce((sum, it) => sum + it.price * it.qty, 0);
      const timestamp = new Date().toISOString();

      const receipt = {
        customer: { name, email },
        items,
        total,
        timestamp,
        receiptId: Math.floor(Math.random() * 1e9),
      };

 
      db.run("DELETE FROM cart", (err2) => {
        if (err2) console.error(" Failed to clear cart after checkout:", err2);
      });

      res.json({ receipt });
    }
  );
});

app.listen(PORT, () => {
  console.log(`✅ Backend server running on http://localhost:${PORT}`);
});
