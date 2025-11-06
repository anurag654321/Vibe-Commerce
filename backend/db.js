const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const dbPath = path.join(__dirname, 'data.db');
const db = new sqlite3.Database(dbPath);

function init() {
  db.serialize(() => {
    db.run(`
      CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY,
        name TEXT NOT NULL,
        price REAL NOT NULL,
        image TEXT
      )
    `);

    db.run(`
      CREATE TABLE IF NOT EXISTS cart (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        productId INTEGER NOT NULL,
        qty INTEGER NOT NULL DEFAULT 1,
        FOREIGN KEY(productId) REFERENCES products(id)
      )
    `);

    db.get('SELECT COUNT(*) as c FROM products', (err, row) => {
      if (row && row.c === 0) {
        const stmt = db.prepare('INSERT INTO products (id, name, price, image) VALUES (?, ?, ?, ?)');
        const items = [
          [1, 'Wireless Headphones', 59.99, ''],
          [2, 'Smart Watch', 149.50, ''],
          [3, 'Bluetooth Speaker', 39.99, ''],
          [4, 'Portable Charger', 24.00, ''],
          [5, 'Laptop Stand', 29.95, ''],
          [6, 'Gaming Mouse', 49.99, '']
        ];
        items.forEach(i => stmt.run(...i));
        stmt.finalize();
      }
    });
  });
}

module.exports = { db, init };
