import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './AddAuction.css';

const AddAuction = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    description: '',
    currentBid: '',
    endTime: '',
    imageUrl: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const testBackendConnection = async () => {
    try {
      const response = await axios.get('http://localhost:8080/api/auctions');
      console.log('Backend connection test successful:', response.data);
      alert('Backend connection successful! Found ' + response.data.length + ' auctions.');
    } catch (error) {
      console.error('Backend connection test failed:', error);
      alert('Backend connection failed: ' + error.message);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    console.log('Submitting auction data:', form);

    try {
      const auctionData = {
        ...form,
        currentBid: parseFloat(form.currentBid),
        endTime: new Date(form.endTime).toISOString()
      };

      console.log('Processed auction data:', auctionData);

      const response = await axios.post('http://localhost:8080/api/auctions', auctionData);
      console.log('Auction created successfully:', response.data);
      alert('Auction item added successfully!');
      navigate('/auctions');
    } catch (error) {
      console.error('Error adding auction:', error);
      setError('Failed to add auction item. Please try again. Error: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="add-auction">
      <div className="add-auction-container">
        <h2>Add New Auction Item</h2>
        
       
        
        {error && <div className="error-message">{error}</div>}
        
        <form onSubmit={handleSubmit} className="add-auction-form">
          <div className="form-group">
            <label htmlFor="name">Item Name</label>
            <input
              type="text"
              id="name"
              name="name"
              value={form.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              name="description"
              value={form.description}
              onChange={handleChange}
              rows="4"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="currentBid">Starting Bid ($)</label>
            <input
              type="number"
              id="currentBid"
              name="currentBid"
              value={form.currentBid}
              onChange={handleChange}
              min="0"
              step="0.01"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="endTime">Auction End Date & Time</label>
            <input
              type="datetime-local"
              id="endTime"
              name="endTime"
              value={form.endTime}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="imageUrl">Image URL</label>
            <input
              type="url"
              id="imageUrl"
              name="imageUrl"
              value={form.imageUrl}
              onChange={handleChange}
              placeholder="https://example.com/image.jpg"
              required
            />
            <small>Enter a valid image URL (e.g., https://images.unsplash.com/photo-1523170335258-f5ed11844a49?w=400&h=300&fit=crop)</small>
          </div>

          <div className="form-actions">
            <button 
              type="submit" 
              className="btn btn-submit"
              disabled={loading}
            >
              {loading ? 'Adding...' : 'Add Auction Item'}
            </button>
            <button 
              type="button" 
              className="btn btn-cancel"
              onClick={() => navigate('/auctions')}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddAuction; 