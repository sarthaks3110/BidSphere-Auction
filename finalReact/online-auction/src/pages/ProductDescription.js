import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import './ProductDescription.css';

const ProductDescription = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [timeRemaining, setTimeRemaining] = useState('');

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await axios.get(`http://localhost:8080/api/auctions/${id}`);
        setProduct(response.data);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching product:', error);
        setError('Failed to load product details');
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  useEffect(() => {
    let interval;
    if (product?.endTime) {
      interval = setInterval(() => {
        const now = new Date();
        const endTime = new Date(product.endTime);
        const diff = endTime - now;

        if (diff <= 0) {
          setTimeRemaining('Auction ended');
          clearInterval(interval);
        } else {
          const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
          const minutes = Math.floor((diff / (1000 * 60)) % 60);
          const seconds = Math.floor((diff / 1000) % 60);
          setTimeRemaining(`${hours}h ${minutes}m ${seconds}s`);
        }
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [product]);

  if (loading) return <div className="loading">Loading product details...</div>;
  if (error) return <div className="error">{error}</div>;
  if (!product) return <div className="error">Product not found</div>;

  return (
    <div className="product-description">
      <div className="product-container">
        <div className="product-image-section">
          <img 
            src={product.imageUrl} 
            alt={product.name}
            onError={(e) => {
              e.target.src = 'https://via.placeholder.com/500x400?text=No+Image';
            }}
          />
        </div>
        <div className="product-details">
          <h1>{product.name}</h1>
          <div className="bid-info">
            <h2>Current Bid: ₹{product.currentBid}</h2>
            <p className="end-time">Ends on: {new Date(product.endTime).toLocaleString()}</p>
            <p className="countdown">⏳ Time left: <strong>{timeRemaining}</strong></p>
          </div>
          <div className="description">
            <h3>Description</h3>
            <p>{product.description}</p>
          </div>
          <div className="actions">
            <Link to={`/bid/${id}`} className="btn btn-bid">
              Place Bid
            </Link>
            <Link to="/auctions" className="btn btn-back">
              Back to Auctions
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDescription;
