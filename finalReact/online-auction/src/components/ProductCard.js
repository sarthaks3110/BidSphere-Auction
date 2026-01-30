import React, { useEffect, useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import './ProductCard.css';

const ProductCard = ({ product }) => {
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [timeLeft, setTimeLeft] = useState('');
  const [isEnded, setIsEnded] = useState(false);
  const [isUrgent, setIsUrgent] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [bidCount, setBidCount] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      const end = new Date(product.endTime).getTime();
      const now = new Date().getTime();
      const diff = end - now;

      if (diff <= 0) {
        setTimeLeft('⏱ Auction Ended');
        setIsEnded(true);
        setIsUrgent(false);
        clearInterval(interval);
        return;
      }

      // Check if auction is ending soon (less than 1 hour)
      if (diff < 60 * 60 * 1000) {
        setIsUrgent(true);
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / (1000 * 60)) % 60);
      const seconds = Math.floor((diff / 1000) % 60);

      if (days > 0) {
        setTimeLeft(`⏳ ${days}d ${hours}h`);
      } else if (hours > 0) {
        setTimeLeft(`⏳ ${hours}h ${minutes}m`);
      } else if (minutes > 0) {
        setTimeLeft(`⏳ ${minutes}m ${seconds}s`);
      } else {
        setTimeLeft(`⏳ ${seconds}s`);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [product.endTime]);

  // Fetch bid count when component mounts
  useEffect(() => {
    const fetchBidCount = async () => {
      try {
        const response = await axios.get(`http://localhost:8080/api/bids/auction/${product.id}`);
        setBidCount(response.data.length);
      } catch (error) {
        console.error('Error fetching bid count:', error);
        setBidCount(0);
      }
    };

    fetchBidCount();

    // Refresh bid count when window gains focus (user returns from bid page)
    const handleFocus = () => {
      fetchBidCount();
    };

    window.addEventListener('focus', handleFocus);
    
    return () => {
      window.removeEventListener('focus', handleFocus);
    };
  }, [product.id]);

  const handleCardClick = () => {
    navigate(`/product/${product.id}`);
  };

  const handleBidClick = (e) => {
    e.stopPropagation();
    if (!user) {
      alert('Please log in to place a bid');
      navigate('/signin');
      return;
    }
    navigate(`/bid/${product.id}`);
  };

  const handleDescriptionClick = (e) => {
    e.stopPropagation();
    navigate(`/product/${product.id}`);
  };

  const getStatusBadge = () => {
    if (isEnded) {
      return <span className="status-badge ended">Ended</span>;
    }
    if (isUrgent) {
      return <span className="status-badge urgent">Ending Soon!</span>;
    }
    return <span className="status-badge active">Active</span>;
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
  };

  const getBidCount = () => {
    return bidCount;
  };

  return (
    <div 
      className={`product-card ${isEnded ? 'ended' : ''} ${isUrgent ? 'urgent' : ''}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={handleCardClick}
    >
      <div className="card-image-container">
        <img 
          src={product.imageUrl || '/placeholder.jpg'} 
          alt={product.name} 
          className="product-image"
          onError={(e) => {
            e.target.src = '/placeholder.jpg';
          }}
        />
        <div className="card-overlay">
          {getStatusBadge()}
          <div className="overlay-actions">
            <button 
              className="overlay-btn description-btn"
              onClick={handleDescriptionClick}
            >
              📖 Details
            </button>
            {!isEnded && (
              <button 
                className="overlay-btn bid-btn"
                onClick={handleBidClick}
              >
                💰 Bid Now
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="card-content">
        <h3 className="product-name">{product.name}</h3>
        
        <div className="product-stats">
          <div className="stat-item">
            <span className="stat-label">Current Bid</span>
            <span className="stat-value price">{formatPrice(product.currentBid)}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Bids</span>
            <span className="stat-value">{getBidCount()}</span>
          </div>
        </div>

        <div className="timer-container">
          <span className={`timer ${isUrgent ? 'urgent' : ''} ${isEnded ? 'ended' : ''}`}>
            {timeLeft}
          </span>
        </div>

        {product.winner && (
          <div className="winner-info">
            <span className="winner-label">🏆 Winner:</span>
            <span className="winner-name">{product.winner.username || product.winner}</span>
          </div>
        )}

        <div className="card-actions">
          <button 
            className="action-btn description-btn"
            onClick={handleDescriptionClick}
          >
            📖 View Details
          </button>
          {!isEnded && (
            <button 
              className="action-btn bid-btn"
              onClick={handleBidClick}
            >
              💰 Place Bid
            </button>
          )}
        </div>
      </div>

      {isHovered && (
        <div className="hover-info">
          <p>Click to view full details</p>
        </div>
      )}
    </div>
  );
};

export default ProductCard;
