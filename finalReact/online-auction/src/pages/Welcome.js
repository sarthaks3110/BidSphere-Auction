import React from 'react';
import { useNavigate } from 'react-router-dom';
import './Welcome.css';

const Welcome = () => {
  const navigate = useNavigate();
  return (
    <div className="welcome-container">
      <h1>Welcome to BidSphere!</h1>
      <p>
        Discover unique items, place your bids, and win your favorite products in real time.<br/>
        Sign up to start bidding or browse our auctions as a guest.
      </p>
      <button className="welcome-btn" onClick={() => navigate('/auctions')}>Browse Auctions</button>
    </div>
  );
};

export default Welcome; 