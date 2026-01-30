import React from 'react';
import './DescriptionModal.css';

const DescriptionModal = ({ product, onClose }) => {
  if (!product) return null;
  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h2>{product.name} - Description</h2>
        <p>{product.description}</p>
        <button onClick={onClose}>Close</button>
      </div>
    </div>
  );
};

export default DescriptionModal; 