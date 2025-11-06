import React, { useEffect, useState } from 'react';
import { fetchProducts, fetchCart, addToCart, removeCartItem, updateCartItem, checkout } from './api';
import ProductsGrid from './components/ProductsGrid';
import CartView from './components/CartView';
import CheckoutModal from './components/CheckoutModal';

function App() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState({ items: [], total: 0 });
  const [loading, setLoading] = useState(true);
  const [receipt, setReceipt] = useState(null);
  const [showCheckout, setShowCheckout] = useState(false);
  const [error, setError] = useState('');

  async function loadAll() {
    setLoading(true);
    try {
      const [p, c] = await Promise.all([fetchProducts(), fetchCart()]);
      setProducts(p);
      setCart(c);
    } catch (err) {
      setError('Failed to load data');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function handleAdd(productId) {
    await addToCart(productId, 1);
    const c = await fetchCart();
    setCart(c);
  }

  async function handleRemove(cartId) {
    await removeCartItem(cartId);
    const c = await fetchCart();
    setCart(c);
  }

  async function handleUpdate(cartId, qty) {
    await updateCartItem(cartId, qty);
    const c = await fetchCart();
    setCart(c);
  }

  async function handleCheckout_submission(name, email) {
    try {
      const res = await checkout(name, email);
      if (res.receipt) {
        setReceipt(res.receipt);
        setShowCheckout(false);
        setCart({ items: [], total: 0 });
      } else {
        setError(res.error || 'Checkout failed');
      }
    } catch (err) {
      setError('Checkout error');
    }
  }

  return (
    <div className="container">
      <header className="header">
        <h1>Vibe Commerce </h1>
        <div className="cart-summary">
          <button onClick={() => setShowCheckout(true)}>Checkout</button>
        </div>
      </header>

      {error && <div className="error">{error}</div>}

      <main className="main">
        <section className="left">
          <h2>Products</h2>
          {loading ? <div>Loading...</div> : <ProductsGrid products={products} onAdd={handleAdd} />}
        </section>

        <aside className="right">
          <h2>Cart</h2>
          <CartView cart={cart} onRemove={handleRemove} onUpdate={handleUpdate} />
        </aside>
      </main>

      {showCheckout && <CheckoutModal onClose={() => setShowCheckout(false)} onSubmit={handleCheckout_submission} />}

      {receipt && (
        <div className="receipt-modal">
          <div className="receipt-card">
            <h3>Receipt #{receipt.receiptId}</h3>
            <p>Customer: {receipt.customer.name} ({receipt.customer.email})</p>
            <p>Time: {new Date(receipt.timestamp).toLocaleString()}</p>
            <ul>
              {receipt.items.map(it => <li key={it.cartId}>{it.name} x{it.qty} — ₹{(it.price * it.qty).toFixed(2)}</li>)}
            </ul>
            <h4>Total: ₹{receipt.total.toFixed(2)}</h4>
            <button onClick={() => setReceipt(null)}>Close</button>
          </div>
        </div>
      )}

      <footer className="footer" >
        <p >Mock e-com cart — no real payments.</p>
      </footer>
    </div>
  );
}

export default App;
