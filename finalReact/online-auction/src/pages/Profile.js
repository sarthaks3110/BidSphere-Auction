import React, { useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import './Profile.css';

const Profile = () => {
  const { user, login } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState('profile');
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [userStats, setUserStats] = useState({
    totalBids: 0,
    totalWins: 0,
    totalSpent: 0,
    activeBids: 0
  });
  const [recentActivity, setRecentActivity] = useState([]);
  const [formData, setFormData] = useState({
    username: user?.username || '',
    email: user?.email || '',
    mobile: user?.mobile || ''
  });

  useEffect(() => {
    if (user?.id) {
      fetchUserStats();
      fetchRecentActivity();
    }
  }, [user]);

  const fetchUserStats = async () => {
    try {
      const [bidsResponse, winsResponse] = await Promise.all([
        axios.get(`http://localhost:8080/api/bids/user/${user.id}`),
        axios.get(`http://localhost:8080/api/bids/user/${user.id}`)
      ]);

      const userBids = bidsResponse.data;
      const winningBids = userBids.filter(bid => {
        const now = new Date();
        const endTime = new Date(bid.auctionItem?.endTime);
        const isEnded = endTime < now;
        const isWinning = bid.auctionItem?.currentBid === bid.amount;
        return isEnded && isWinning;
      });

      const activeBids = userBids.filter(bid => {
        const now = new Date();
        const endTime = new Date(bid.auctionItem?.endTime);
        return endTime > now;
      });

      setUserStats({
        totalBids: userBids.length,
        totalWins: winningBids.length,
        totalSpent: winningBids.reduce((sum, bid) => sum + (bid.amount || 0), 0),
        activeBids: activeBids.length
      });
    } catch (error) {
      console.error('Error fetching user stats:', error);
    }
  };

  const fetchRecentActivity = async () => {
    try {
      const bidsResponse = await axios.get(`http://localhost:8080/api/bids/user/${user.id}`);
      const recentBids = bidsResponse.data
        .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
        .slice(0, 5);

      setRecentActivity(recentBids);
    } catch (error) {
      console.error('Error fetching recent activity:', error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSaveProfile = async () => {
    try {
      setLoading(true);
      setError(null);
      setSuccess(null);

      const response = await axios.put(`http://localhost:8080/api/auth/users/${user.id}`, formData);
      
      // Update the user context with new data
      const updatedUser = { ...user, ...response.data };
      login(updatedUser);
      
      setSuccess('Profile updated successfully!');
      setIsEditing(false);
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(null), 3000);
    } catch (error) {
      console.error('Error updating profile:', error);
      setError('Failed to update profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelEdit = () => {
    setFormData({
      username: user?.username || '',
      email: user?.email || '',
      mobile: user?.mobile || ''
    });
    setIsEditing(false);
    setError(null);
  };

  const getActivityIcon = (activity) => {
    const now = new Date();
    const endTime = new Date(activity.auctionItem?.endTime);
    const isEnded = endTime < now;
    const isWinning = activity.auctionItem?.currentBid === activity.amount;

    if (isEnded && isWinning) return '🏆';
    if (isEnded && !isWinning) return '❌';
    if (!isEnded && isWinning) return '👑';
    return '💰';
  };

  const getActivityStatus = (activity) => {
    const now = new Date();
    const endTime = new Date(activity.auctionItem?.endTime);
    const isEnded = endTime < now;
    const isWinning = activity.auctionItem?.currentBid === activity.amount;

    if (isEnded && isWinning) return 'Won';
    if (isEnded && !isWinning) return 'Lost';
    if (!isEnded && isWinning) return 'Leading';
    return 'Outbid';
  };

  const getActivityStatusColor = (status) => {
    switch (status) {
      case 'Won': return '#28a745';
      case 'Leading': return '#007bff';
      case 'Lost': return '#dc3545';
      case 'Outbid': return '#ffc107';
      default: return '#6c757d';
    }
  };

  return (
    <div className="profile-page">
      <div className="profile-header">
        <h1 className="profile-title">My Profile</h1>
        <p className="profile-subtitle">Manage your account and view your activity</p>
      </div>

      <div className="profile-content">
        <div className="profile-sidebar">
          <div className="profile-card">
            <div className="profile-avatar">
              <div className="avatar-placeholder">
                {user?.username?.charAt(0) || 'U'}
              </div>
            </div>
            <div className="profile-basic-info">
              <h3 className="user-name">
                {user?.username || 'User'}
              </h3>
              <p className="user-email">{user?.email}</p>
              <p className="user-join-date">
                Member since {user?.createdAt 
                  ? new Date(user.createdAt).toLocaleDateString()
                  : 'Recently'
                }
              </p>
            </div>
          </div>

          <div className="stats-card">
            <h4 className="stats-title">Your Stats</h4>
            <div className="stats-grid">
              <div className="stat-item">
                <span className="stat-icon">💰</span>
                <div className="stat-info">
                  <span className="stat-value">{userStats.totalBids}</span>
                  <span className="stat-label">Total Bids</span>
                </div>
              </div>
              <div className="stat-item">
                <span className="stat-icon">🏆</span>
                <div className="stat-info">
                  <span className="stat-value">{userStats.totalWins}</span>
                  <span className="stat-label">Wins</span>
                </div>
              </div>
              <div className="stat-item">
                <span className="stat-icon">💳</span>
                <div className="stat-info">
                  <span className="stat-value">${userStats.totalSpent.toLocaleString()}</span>
                  <span className="stat-label">Total Spent</span>
                </div>
              </div>
              <div className="stat-item">
                <span className="stat-icon">⏰</span>
                <div className="stat-info">
                  <span className="stat-value">{userStats.activeBids}</span>
                  <span className="stat-label">Active Bids</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="profile-main">
          <div className="tab-navigation">
            <button 
              className={`tab-button ${activeTab === 'profile' ? 'active' : ''}`}
              onClick={() => setActiveTab('profile')}
            >
              Profile Info
            </button>
            <button 
              className={`tab-button ${activeTab === 'activity' ? 'active' : ''}`}
              onClick={() => setActiveTab('activity')}
            >
              Recent Activity
            </button>
          </div>

          {error && (
            <div className="alert alert-error">
              <span className="alert-icon">⚠️</span>
              {error}
            </div>
          )}

          {success && (
            <div className="alert alert-success">
              <span className="alert-icon">✅</span>
              {success}
            </div>
          )}

          <div className="tab-content">
            {activeTab === 'profile' && (
              <div className="profile-tab">
                <div className="tab-header">
                  <h3>Profile Information</h3>
                  {!isEditing && (
                    <button 
                      className="edit-button"
                      onClick={() => setIsEditing(true)}
                    >
                      Edit Profile
                    </button>
                  )}
                </div>

                <form className="profile-form">
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="username">Username</label>
                      <input
                        type="text"
                        id="username"
                        name="username"
                        value={formData.username}
                        onChange={handleInputChange}
                        disabled={!isEditing}
                        className="form-input"
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="email">Email</label>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        disabled={!isEditing}
                        className="form-input"
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label htmlFor="mobile">Mobile</label>
                    <input
                      type="tel"
                      id="mobile"
                      name="mobile"
                      value={formData.mobile}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                      className="form-input"
                    />
                  </div>

                  {isEditing && (
                    <div className="form-actions">
                      <button
                        type="button"
                        className="cancel-button"
                        onClick={handleCancelEdit}
                        disabled={loading}
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        className="save-button"
                        onClick={handleSaveProfile}
                        disabled={loading}
                      >
                        {loading ? 'Saving...' : 'Save Changes'}
                      </button>
                    </div>
                  )}
                </form>
              </div>
            )}

            {activeTab === 'activity' && (
              <div className="activity-tab">
                <div className="tab-header">
                  <h3>Recent Activity</h3>
                  <button 
                    className="refresh-button"
                    onClick={fetchRecentActivity}
                  >
                    Refresh
                  </button>
                </div>

                <div className="activity-list">
                  {recentActivity.length === 0 ? (
                    <div className="no-activity">
                      <div className="no-activity-icon">📊</div>
                      <p>No recent activity found.</p>
                    </div>
                  ) : (
                    recentActivity.map((activity, index) => (
                      <div key={activity.id || index} className="activity-item">
                        <div className="activity-icon">
                          {getActivityIcon(activity)}
                        </div>
                        <div className="activity-details">
                          <h5 className="activity-title">
                            {activity.auctionItem?.name || 'Unknown Item'}
                          </h5>
                          <p className="activity-info">
                            Bid: ${activity.amount?.toLocaleString()} • 
                            {new Date(activity.timestamp).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="activity-status">
                          <span 
                            className="status-badge"
                            style={{ backgroundColor: getActivityStatusColor(getActivityStatus(activity)) }}
                          >
                            {getActivityStatus(activity)}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile; 