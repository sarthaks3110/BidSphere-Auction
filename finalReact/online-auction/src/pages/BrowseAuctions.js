import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { SearchContext } from '../context/SearchContext';
import ProductCard from '../components/ProductCard';
import './BrowseAuctions.css';

const BrowseAuctions = () => {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sortBy, setSortBy] = useState('endTime');
  const [priceRange, setPriceRange] = useState({ min: '', max: '' });
  const [showFilters, setShowFilters] = useState(false);
  const { query } = useContext(SearchContext);

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [products, query, sortBy, priceRange]);

  // Refresh products when window gains focus (user returns from bid page)
  useEffect(() => {
    const handleFocus = () => {
      fetchProducts();
    };

    window.addEventListener('focus', handleFocus);
    
    return () => {
      window.removeEventListener('focus', handleFocus);
    };
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await axios.get('http://localhost:8080/api/auctions/active');
      console.log('Products received from backend:', response.data);
      setProducts(response.data);
    } catch (error) {
      console.error('Error fetching products:', error);
      setError('Failed to load auctions. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...products];

    // Apply search filter
    if (query) {
      filtered = filtered.filter(product =>
        product.name.toLowerCase().includes(query.toLowerCase()) ||
        product.description.toLowerCase().includes(query.toLowerCase())
      );
    }

    // Apply price range filter
    if (priceRange.min !== '') {
      filtered = filtered.filter(product => product.currentBid >= parseFloat(priceRange.min));
    }
    if (priceRange.max !== '') {
      filtered = filtered.filter(product => product.currentBid <= parseFloat(priceRange.max));
    }

    // Apply sorting
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'endTime':
          return new Date(a.endTime) - new Date(b.endTime);
        case 'priceLow':
          return a.currentBid - b.currentBid;
        case 'priceHigh':
          return b.currentBid - a.currentBid;
        case 'name':
          return a.name.localeCompare(b.name);
        default:
          return 0;
      }
    });

    setFilteredProducts(filtered);
  };

  const clearFilters = () => {
    setPriceRange({ min: '', max: '' });
    setSortBy('endTime');
  };

  const formatTimeRemaining = (endTime) => {
    const now = new Date();
    const end = new Date(endTime);
    const diff = end - now;

    if (diff <= 0) return 'Ended';

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    if (days > 0) return `${days}d ${hours}h`;
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  };

  const getPriceStats = () => {
    if (products.length === 0) return { min: 0, max: 0 };
    const prices = products.map(p => p.currentBid);
    return {
      min: Math.min(...prices),
      max: Math.max(...prices)
    };
  };

  const priceStats = getPriceStats();

  if (loading) {
    return (
      <div className="browse-auctions">
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>Loading auctions...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="browse-auctions">
        <div className="error-state">
          <div className="error-icon">⚠️</div>
          <h3>Oops! Something went wrong</h3>
          <p>{error}</p>
          <button onClick={fetchProducts} className="retry-button">
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="browse-auctions">
      <div className="browse-header">
        <div className="header-content">
          <h1>🎯 Browse Auctions</h1>
          <p>Discover amazing items up for auction</p>
        </div>
        <div className="header-stats">
          <div className="stat-item">
            <span className="stat-number">{filteredProducts.length}</span>
            <span className="stat-label">Available</span>
          </div>
          <div className="stat-item">
            <span className="stat-number">{products.length}</span>
            <span className="stat-label">Total</span>
          </div>
        </div>
      </div>

      <div className="browse-controls">
        <div className="controls-left">
          <button 
            className={`filter-toggle ${showFilters ? 'active' : ''}`}
            onClick={() => setShowFilters(!showFilters)}
          >
            🔍 Filters {showFilters ? '▼' : '▶'}
          </button>
          <select 
            value={sortBy} 
            onChange={(e) => setSortBy(e.target.value)}
            className="sort-select"
          >
            <option value="endTime">Ending Soon</option>
            <option value="priceLow">Price: Low to High</option>
            <option value="priceHigh">Price: High to Low</option>
            <option value="name">Name: A to Z</option>
          </select>
        </div>
        <div className="controls-right">
          <button onClick={clearFilters} className="clear-filters">
            Clear Filters
          </button>
          <button onClick={fetchProducts} className="refresh-button">
            🔄 Refresh
          </button>
        </div>
      </div>

      {showFilters && (
        <div className="filters-panel">
          <div className="filter-group">
            <label>Price Range ($)</label>
            <div className="price-inputs">
              <input
                type="number"
                placeholder="Min"
                value={priceRange.min}
                onChange={(e) => setPriceRange(prev => ({ ...prev, min: e.target.value }))}
                min={priceStats.min}
                max={priceStats.max}
              />
              <span>to</span>
              <input
                type="number"
                placeholder="Max"
                value={priceRange.max}
                onChange={(e) => setPriceRange(prev => ({ ...prev, max: e.target.value }))}
                min={priceStats.min}
                max={priceStats.max}
              />
            </div>
            <div className="price-range-info">
              Range: ₹{priceStats.min.toLocaleString()} - ${priceStats.max.toLocaleString()}
            </div>
          </div>
        </div>
      )}

      {query && (
        <div className="search-results-info">
          <p>Search results for: <strong>"{query}"</strong></p>
          <span>{filteredProducts.length} items found</span>
        </div>
      )}

      {filteredProducts.length === 0 ? (
        <div className="no-results">
          <div className="no-results-icon">🔍</div>
          <h3>No auctions found</h3>
          <p>
            {query 
              ? `No auctions match your search for "${query}"`
              : 'No auctions are currently available'
            }
          </p>
          {query && (
            <button onClick={clearFilters} className="clear-search-button">
              Clear Search
            </button>
          )}
        </div>
      ) : (
        <div className="products-grid">
          {filteredProducts.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}

      {filteredProducts.length > 0 && (
        <div className="results-footer">
          <p>Showing {filteredProducts.length} of {products.length} auctions</p>
        </div>
      )}
    </div>
  );
};

export default BrowseAuctions; 