import React from 'react';

export default function CartView({ cart = { items: [], total: 0 }, onRemove, onUpdate }) {
  if (!cart.items || cart.items.length === 0) return <div>No items in cart</div>;

  return (
    <div className="cart">
      {cart.items.map(item => (
        <div className="cart-item" key={item.cartId}>
          <div className="ci-left">
            <div className="ci-name">{item.name}</div>
            <div className="ci-price">₹{(item.price).toFixed(2)}</div>
          </div>
          <div className="ci-right">
            <input
              type="number"
              min="1"
              value={item.qty}
              onChange={(e) => onUpdate(item.cartId, Number(e.target.value))}
            />
            <button onClick={() => onRemove(item.cartId)}>Remove</button>
          </div>
        </div>
      ))}
      <div className="cart-total">Total: ₹{(cart.total || 0).toFixed(2)}</div>
    </div>
  );
}
