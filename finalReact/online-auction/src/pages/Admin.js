import React, { useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import './Admin.css';

const Admin = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRole, setSelectedRole] = useState('ALL');
  const [editingUser, setEditingUser] = useState(null);

  useEffect(() => {
    if (user) {
      if (user.role !== 'ADMIN') {
        navigate('/dashboard');
        return;
      }
      fetchUsers();
    }
  }, [user, navigate]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await axios.get('http://localhost:8080/api/auth/admin/users');
      setUsers(response.data);
    } catch (error) {
      console.error('Error fetching users:', error);
      setError('Failed to load users. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleRoleUpdate = async (userId, newRole) => {
    try {
      await axios.put(`http://localhost:8080/api/auth/admin/users/${userId}/role`, newRole, {
        headers: { 'Content-Type': 'application/json' }
      });
      setUsers(users.map(u => 
        u.id === userId ? { ...u, role: newRole } : u
      ));
      setEditingUser(null);
    } catch (error) {
      console.error('Error updating user role:', error);
      alert('Failed to update user role. Please try again.');
    }
  };

  const handleDeleteUser = async (userId, username) => {
    if (window.confirm(`Are you sure you want to delete user "${username}"? This action cannot be undone.`)) {
      try {
        await axios.delete(`http://localhost:8080/api/auth/admin/users/${userId}`);
        setUsers(users.filter(u => u.id !== userId));
      } catch (error) {
        console.error('Error deleting user:', error);
        alert('Failed to delete user. Please try again.');
      }
    }
  };

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to log out?')) {
      logout();
      navigate('/');
    }
  };

  const filteredUsers = users.filter(u => {
    const matchesSearch =
      u.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (u.firstName && u.firstName.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (u.lastName && u.lastName.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesRole = selectedRole === 'ALL' || u.role === selectedRole;

    return matchesSearch && matchesRole;
  });

  if (!user) {
    return (
      <div className="admin-container">
        <div className="auth-required">
          <h2>🔒 Authentication Required</h2>
          <p>Please log in to access the admin panel.</p>
          <button onClick={() => navigate('/signin')} className="primary-button">
            Sign In
          </button>
        </div>
      </div>
    );
  }

  if (user.role !== 'ADMIN') {
    return (
      <div className="admin-container">
        <div className="access-denied">
          <h2>🚫 Access Denied</h2>
          <p>You don't have permission to access the admin panel.</p>
          <button onClick={() => navigate('/dashboard')} className="primary-button">
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="admin-container">
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>Loading admin panel...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-container">
      <div className="admin-header">
        <div className="header-content">
          <h1>Admin Panel 👨‍💼</h1>
          <p className="admin-subtitle">Manage users and system settings</p>
        </div>
        <div className="admin-actions">
          <button onClick={fetchUsers} className="refresh-btn" disabled={loading}>
            🔄 Refresh
          </button>
          <button onClick={() => navigate('/dashboard')} className="dashboard-btn">
            📊 Dashboard
          </button>
          <button onClick={handleLogout} className="logout-btn">
            🚪 Logout
          </button>
        </div>
      </div>

      {error && (
        <div className="error-message">
          <span>⚠️</span>
          {error}
          <button onClick={fetchUsers} className="retry-button">
            Retry
          </button>
        </div>
      )}

      <div className="admin-content">
        {/* Stats Cards */}
        <div className="stats-section">
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon">👥</div>
              <div className="stat-info">
                <h3>{users.length}</h3>
                <p>Total Users</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">👨‍💼</div>
              <div className="stat-info">
                <h3>{users.filter(u => u.role === 'ADMIN').length}</h3>
                <p>Admins</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">👤</div>
              <div className="stat-info">
                <h3>{users.filter(u => u.role === 'USER').length}</h3>
                <p>Regular Users</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">📅</div>
              <div className="stat-info">
                <h3>{new Date().toLocaleDateString()}</h3>
                <p>Today's Date</p>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="filters-section">
          <div className="search-filter">
            <input
              type="text"
              placeholder="Search users by name, email, or username..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>
          <div className="role-filter">
            <select
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              className="role-select"
            >
              <option value="ALL">All Roles</option>
              <option value="ADMIN">Admins</option>
              <option value="USER">Users</option>
            </select>
          </div>
        </div>

        {/* Users Table */}
        <div className="users-section">
          <div className="section-header">
            <h2>User Management</h2>
            <span className="user-count">{filteredUsers.length} users found</span>
          </div>

          <div className="users-table-container">
            <table className="users-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Username</th>
                  <th>Email</th>
                  <th>Name</th>
                  <th>Mobile</th>
                  <th>Role</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="no-users">
                      <div className="no-users-content">
                        <div className="no-users-icon">🔍</div>
                        <p>No users found matching your criteria.</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((userItem) => (
                    <tr key={userItem.id} className={userItem.role === 'ADMIN' ? 'admin-row' : ''}>
                      <td>{userItem.id}</td>
                      <td>
                        <div className="user-info">
                          {userItem.imageUrl && (
                            <img
                              src={userItem.imageUrl}
                              alt={userItem.username}
                              className="user-avatar"
                              onError={(e) => {
                                e.target.style.display = 'none';
                              }}
                            />
                          )}
                          <span className="username">{userItem.username}</span>
                        </div>
                      </td>
                      <td>{userItem.email}</td>
                      <td>
                        {userItem.firstName && userItem.lastName
                          ? `${userItem.firstName} ${userItem.lastName}`
                          : 'N/A'}
                      </td>
                      <td>{userItem.mobile || 'N/A'}</td>
                      <td>
                        {editingUser === userItem.id ? (
                          <select
                            value={userItem.role}
                            onChange={(e) => handleRoleUpdate(userItem.id, e.target.value)}
                            className="role-edit-select"
                          >
                            <option value="USER">USER</option>
                            <option value="ADMIN">ADMIN</option>
                          </select>
                        ) : (
                          <span className={`role-badge ${userItem.role.toLowerCase()}`}>
                            {userItem.role}
                          </span>
                        )}
                      </td>
                      <td>
                        <div className="action-buttons">
                          {editingUser === userItem.id ? (
                            <button
                              onClick={() => setEditingUser(null)}
                              className="cancel-btn"
                            >
                              ❌
                            </button>
                          ) : (
                            <button
                              onClick={() => setEditingUser(userItem.id)}
                              className="edit-btn"
                              disabled={userItem.id === user.id}
                            >
                              ✏️
                            </button>
                          )}
                          <button
                            onClick={() => handleDeleteUser(userItem.id, userItem.username)}
                            className="delete-btn"
                            disabled={userItem.id === user.id}
                          >
                            🗑️
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Admin;
