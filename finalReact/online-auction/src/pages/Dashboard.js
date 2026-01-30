import React, { useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import './Dashboard.css';

const Dashboard = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalBids: 0,
    totalWins: 0,
    activeBids: 0,
    totalSpent: 0
  });
  const [recentAuctions, setRecentAuctions] = useState([]);
  const [auctionBidCounts, setAuctionBidCounts] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (user) {
      fetchDashboardData();
    }
  }, [user]);

  useEffect(() => {
    const handleFocus = () => {
      if (user) {
        fetchDashboardData();
      }
    };
    window.addEventListener('focus', handleFocus);
    return () => {
      window.removeEventListener('focus', handleFocus);
    };
  }, [user]);

  useEffect(() => {
    const fetchAllBidCounts = async () => {
      const counts = {};
      await Promise.all(
        recentAuctions.map(async (auction) => {
          try {
            const response = await axios.get(`http://localhost:8080/api/bids/auction/${auction.id}`);
            counts[auction.id] = response.data.length;
          } catch (error) {
            counts[auction.id] = 0;
          }
        })
      );
      setAuctionBidCounts(counts);
    };
    if (recentAuctions.length > 0) {
      fetchAllBidCounts();
    }
  }, [recentAuctions]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      console.log('Dashboard: Fetching data for user:', user.id);

      const [bidsResponse, auctionsResponse] = await Promise.all([
        axios.get(`http://localhost:8080/api/bids/user/${user.id}`),
        axios.get('http://localhost:8080/api/auctions/active')
      ]);

      const userBids = bidsResponse.data;
      const activeAuctions = auctionsResponse.data;

      console.log('Dashboard: User bids received:', userBids);
      console.log('Dashboard: Active auctions received:', activeAuctions);

      const winningBids = userBids.filter(bid => {
        try {
          const now = new Date();
          const endTime = new Date(bid.auctionItem?.endTime);
          const isEnded = endTime < now;
          const isWinning = bid.auctionItem?.winner && bid.auctionItem.winner.id === user.id;
          return isEnded && isWinning;
        } catch (error) {
          console.error('Dashboard: Error processing bid:', bid, error);
          return false;
        }
      });

      const uniqueWinAuctionIds = new Set(winningBids.map(bid => bid.auctionItem?.id));
      const totalWins = uniqueWinAuctionIds.size;

      const activeBids = userBids.filter(bid => {
        try {
          const now = new Date();
          const endTime = new Date(bid.auctionItem?.endTime);
          return endTime > now;
        } catch (error) {
          console.error('Dashboard: Error processing active bid:', bid, error);
          return false;
        }
      });

      const totalSpent = winningBids.reduce((sum, bid) => {
        return sum + (bid.amount || 0);
      }, 0);

      const newStats = {
        totalBids: userBids.length,
        totalWins: totalWins,
        activeBids: activeBids.length,
        totalSpent: totalSpent
      };

      console.log('Dashboard: Calculated stats:', newStats);
      console.log('Dashboard: Winning bids:', winningBids);

      setStats(newStats);

      const recentAuctionsData = activeAuctions
        .filter(auction => {
          try {
            const now = new Date();
            const endTime = new Date(auction.endTime);
            return endTime > now;
          } catch (error) {
            console.error('Dashboard: Error processing auction:', auction, error);
            return false;
          }
        })
        .sort((a, b) => {
          try {
            return new Date(a.endTime) - new Date(b.endTime);
          } catch (error) {
            return 0;
          }
        })
        .slice(0, 6);

      console.log('Dashboard: Recent auctions:', recentAuctionsData);
      setRecentAuctions(recentAuctionsData);

    } catch (error) {
      console.error('Dashboard: Error fetching dashboard data:', error);
      console.error('Dashboard: Error response:', error.response?.data);

      let errorMessage = 'Failed to load dashboard data. Please try again.';

      if (error.response?.status === 404) {
        errorMessage = 'User data not found. Please check your account.';
      } else if (error.response?.status === 500) {
        errorMessage = 'Server error. Please try again later.';
      } else if (error.code === 'NETWORK_ERROR') {
        errorMessage = 'Network error. Please check your connection.';
      }

      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to log out?')) {
      logout();
      navigate('/');
    }
  };

  const formatTimeRemaining = (endTime) => {
    try {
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
    } catch (error) {
      console.error('Dashboard: Error formatting time:', error);
      return 'Invalid time';
    }
  };

  if (!user) {
    return (
      <div className="dashboard-container">
        <div className="auth-required">
          <h2>🔒 Authentication Required</h2>
          <p>Please log in to view your dashboard.</p>
          <button onClick={() => navigate('/signin')} className="primary-button">
            Sign In
          </button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="dashboard-container">
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <div className="header-content">
          <h1>Welcome back, {user?.username}! 👋</h1>
          <p className="dashboard-subtitle">Here's what's happening with your auctions</p>
        </div>
        <button 
          onClick={fetchDashboardData} 
          className="refresh-dashboard-btn"
          disabled={loading}
        >
          🔄 Refresh
        </button>
      </div>

      {error && (
        <div className="error-message">
          <span>⚠️</span>
          {error}
          <button onClick={fetchDashboardData} className="retry-button">
            Retry
          </button>
        </div>
      )}

      <div className="dashboard-content">
        <div className="stats-section">
          <h2>Your Statistics</h2>
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon">💰</div>
              <div className="stat-info">
                <h3>{stats.totalBids}</h3>
                <p>Total Bids</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">🏆</div>
              <div className="stat-info">
                <h3>{stats.totalWins}</h3>
                <p>Auctions Won</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">⏰</div>
              <div className="stat-info">
                <h3>{stats.activeBids}</h3>
                <p>Active Bids</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">💳</div>
              <div className="stat-info">
                <h3>${stats.totalSpent.toLocaleString()}</h3>
                <p>Total Spent</p>
              </div>
            </div>
          </div>
        </div>

        <div className="quick-actions-section">
          <h2>Quick Actions</h2>
          <div className="actions-grid">
            <button onClick={() => navigate('/auctions')} className="action-button primary">
              <span className="action-icon">🔍</span>
              <span>Browse Auctions</span>
            </button>
            <button onClick={() => navigate('/my-bids')} className="action-button secondary">
              <span className="action-icon">📋</span>
              <span>My Bids</span>
            </button>
            <button onClick={() => navigate('/my-wins')} className="action-button success">
              <span className="action-icon">🏆</span>
              <span>My Wins</span>
            </button>
            <button onClick={() => navigate('/payments')} className="action-button info">
              <span className="action-icon">💳</span>
              <span>Payments</span>
            </button>
            <button onClick={() => navigate('/profile')} className="action-button warning">
              <span className="action-icon">👤</span>
              <span>Profile</span>
            </button>
            {user.role === 'ADMIN' && (
              <button onClick={() => navigate('/admin')} className="action-button admin">
                <span className="action-icon">👨‍💼</span>
                <span>Admin Panel</span>
              </button>
            )}
            <button onClick={handleLogout} className="action-button danger">
              <span className="action-icon">🚪</span>
              <span>Log Out</span>
            </button>
          </div>
        </div>

        <div className="recent-auctions-section">
          <div className="section-header">
            <h2>Recent Active Auctions</h2>
            <button onClick={() => navigate('/auctions')} className="view-all-button">
              View All
            </button>
          </div>
          <div className="auctions-grid">
            {recentAuctions.length === 0 ? (
              <div className="no-auctions">
                <div className="no-auctions-icon">🎯</div>
                <p>No active auctions at the moment.</p>
                <button onClick={() => navigate('/auctions')} className="primary-button">
                  Browse Auctions
                </button>
              </div>
            ) : (
              recentAuctions.map((auction) => (
                <div 
                  key={auction.id} 
                  className="auction-card" 
                  onClick={() => navigate(`/product/${auction.id}`)}
                >
                  <div className="auction-image">
                    <img 
                      src={auction.imageUrl || '/placeholder.jpg'} 
                      alt={auction.name}
                      onError={(e) => {
                        e.target.src = '/placeholder.jpg';
                      }}
                    />
                    <div className="auction-time">
                      {formatTimeRemaining(auction.endTime)}
                    </div>
                  </div>
                  <div className="auction-info">
                    <h3>{auction.name}</h3>
                    <p className="auction-price">${auction.currentBid?.toLocaleString() || '0'}</p>
                    <p className="auction-bids">{auctionBidCounts[auction.id] ?? 0} bids</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
