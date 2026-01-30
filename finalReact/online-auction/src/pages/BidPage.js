import React, { useState, useEffect, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import './BidPage.css';

const BidPage = () => {
  const { id } = useParams();
  const { user } = useContext(AuthContext);
  const [auction, setAuction] = useState(null);
  const [bidAmount, setBidAmount] = useState('');
  const [message, setMessage] = useState('');
  const [timeLeft, setTimeLeft] = useState('');
  const [auctionEnded, setAuctionEnded] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchAuction = async () => {
      try {
        const response = await axios.get(`http://localhost:8080/api/auctions/${id}`);
        setAuction(response.data);
      } catch (error) {
        console.error('Error fetching auction:', error);
        setError('Failed to fetch auction data.');
      }
    };

    fetchAuction();
  }, [id]);

  useEffect(() => {
    if (!auction) return;

    const interval = setInterval(() => {
      const now = new Date().getTime();
      const end = new Date(auction.endTime).getTime();
      const distance = end - now;

      if (distance <= 0) {
        clearInterval(interval);
        setTimeLeft('Auction ended');
        setAuctionEnded(true);
      } else {
        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);

        setTimeLeft(`${days}d ${hours}h ${minutes}m ${seconds}s`);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [auction]);

  const handleBidSubmit = async (e) => {
    e.preventDefault();
    if (!bidAmount || bidAmount <= auction.currentBid) {
      setMessage('');
      setError(`Bid must be higher than current bid of $${auction.currentBid}`);
      return;
    }
    if (!user) {
        setError('You must be logged in to place a bid.');
        return;
    }
    try {
      const bidPayload = {
        auctionId: auction.id,
        bidderId: user.id,
        bidAmount: parseFloat(bidAmount),
      };

      // CORRECTED: Changed endpoint to /api/bids/place
      await axios.post('http://localhost:8080/api/bids/place', bidPayload);
      setMessage('Bid placed successfully!');
      setError('');
      
      // Refresh auction data to get updated bid count
      const updatedAuctionResponse = await axios.get(`http://localhost:8080/api/auctions/${id}`);
      setAuction(updatedAuctionResponse.data);
      
      setBidAmount('');
    } catch (err) {
      console.error('Error placing bid:', err);
      setMessage('');
      setError('Failed to place bid. Please try again.');
    }
  };

  if (!auction) {
    return <div className="bid-page">Loading...</div>;
  }

  return (
    <div className="bid-page">
      <h1>{auction.name}</h1>
      <p>{auction.description}</p>
      <p><strong>Starting Price:</strong> ${auction.startingPrice}</p>
      <p><strong>Current Bid:</strong> ${auction.currentBid}</p>
      <p className="countdown-timer">Time left: {timeLeft}</p>

      {auctionEnded ? (
        <p className="auction-ended">Auction has ended.</p>
      ) : (
        <form className="bid-form" onSubmit={handleBidSubmit}>
          <input
            type="number"
            value={bidAmount}
            onChange={(e) => setBidAmount(e.target.value)}
            placeholder="Enter your bid"
            min={auction.currentBid + 1}
            required
          />
          <button type="submit">Place Bid</button>
        </form>
      )}

      {message && <p className="success">{message}</p>}
      {error && <p className="error">{error}</p>}

      <Link to="/auctions" className="back-link">Back to Auctions</Link>
    </div>
  );
};

export default BidPage;