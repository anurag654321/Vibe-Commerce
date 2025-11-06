import React from 'react';

export default function ProductsGrid({ products = [], onAdd }) {
  return (
    <div className="products-grid">
      {products.map(p => (
        <div className="card" key={p.id}>
          <div className="card-body">
            <h3>{p.name}</h3>
            <p>₹{p.price.toFixed(2)}</p>
            <button onClick={() => onAdd(p.id)}>Add to Cart</button>
          </div>
        </div>
      ))}
    </div>
  );
}
