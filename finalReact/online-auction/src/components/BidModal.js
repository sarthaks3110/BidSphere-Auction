import React, { useState } from 'react';
import './BidModal.css';

const BidModal = ({ product, onClose, onBid }) => {
  const [bid, setBid] = useState(product ? product.currentBid + 1 : 1);
  if (!product) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onBid(product.id, bid);
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h2>Bid on {product.name}</h2>
        <form onSubmit={handleSubmit}>
          <input
            type="number"
            min={product.currentBid + 1}
            value={bid}
            onChange={e => setBid(Number(e.target.value))}
            required
          />
          <button type="submit">Place Bid</button>
        </form>
        <button onClick={onClose}>Cancel</button>
      </div>
    </div>
  );
};

export default BidModal; 