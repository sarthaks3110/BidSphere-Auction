import React, { useState, useEffect } from 'react';
import axios from 'axios';
import ProductCard from '../components/ProductCard';
import './EndedAuctions.css';

const EndedAuctions = () => {
  const [endedAuctions, setEndedAuctions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEndedAuctions = async () => {
      try {
        const response = await axios.get('http://localhost:8080/api/auctions/ended');
        setEndedAuctions(response.data);
        setLoading(false);
      } catch (error) {
        console.error('Failed to fetch ended auctions:', error);
        setLoading(false);
      }
    };

    fetchEndedAuctions();
  }, []);

  if (loading) {
    return (
      <div className="ended-auctions-page">
        <h2>Loading ended auctions...</h2>
      </div>
    );
  }

  return (
    <div className="ended-auctions-page">
      <h2>Ended Auctions</h2>
      {endedAuctions.length === 0 ? (
        <p className="no-auctions">No ended auctions found.</p>
      ) : (
        <div className="auctions-grid">
          {endedAuctions.map((auction) => (
            <ProductCard key={auction.id} product={auction} />
          ))}
        </div>
      )}
    </div>
  );
};

export default EndedAuctions; 