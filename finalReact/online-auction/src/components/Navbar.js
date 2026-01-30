import React, { useContext, useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { SearchContext } from '../context/SearchContext';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const { query, setQuery } = useContext(SearchContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Debug: log user data
  console.log('User in Navbar:', user);

  const handleLogout = () => {
    logout();
    navigate('/welcome');
  };

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Check if we should show the Add Auction button
  const shouldShowAddAuction = ['/auctions', '/product', '/bid'].some(path => 
    location.pathname.startsWith(path)
  );

  return (
    <nav className="navbar">
      <div className="navbar-left">
        <Link to="/auctions" className="navbar-brand-link">
          <img src="/Bidsphere img.jpeg" alt="Logo" className="navbar-logo" />
          <span className="navbar-title">BidSphere</span>
        </Link>
      </div>
      <div className="navbar-center">
        {!['/welcome', '/'].includes(location.pathname) && (
          <input
            type="text"
            className="navbar-search"
            placeholder="Search products..."
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
        )}
      </div>
      <div className="navbar-right">
        <Link to="/about" className="navbar-link">About</Link>
        <Link to="/ended-auctions" className="navbar-link">Ended Auctions</Link>
        
        {/* Add Auction Button - Show on auctions pages */}
        {shouldShowAddAuction && (
          <Link to="/add-auction" className="navbar-link add-auction-btn">
            Add Auction
          </Link>
        )}
        
        {user ? (
          <div className="profile-dropdown" ref={dropdownRef}>
            <button className="navbar-link profile-btn" onClick={() => setDropdownOpen(v => !v)}>
              {user.username || user.email || 'User'} &#x25BC;
            </button>
            {dropdownOpen && (
              <div className="dropdown-menu">
                <Link to="/profile" className="dropdown-item" onClick={() => setDropdownOpen(false)}>Profile</Link>
                <Link to="/my-bids" className="dropdown-item" onClick={() => setDropdownOpen(false)}>My Bids</Link>
                <Link to="/my-wins" className="dropdown-item" onClick={() => setDropdownOpen(false)}>My Wins</Link>
                <Link to="/payments" className="dropdown-item" onClick={() => setDropdownOpen(false)}>Payments</Link>
                {user.role === 'ADMIN' && (
                  <Link to="/admin" className="dropdown-item admin-link" onClick={() => setDropdownOpen(false)}>
                    👨‍💼 Admin Panel
                  </Link>
                )}
                <button className="dropdown-item logout-btn" onClick={handleLogout}>Log Out</button>
              </div>
            )}
          </div>
        ) : (
          <>
            <Link to="/signup" className="navbar-link">Sign Up</Link>
            <Link to="/signin" className="navbar-link">Sign In</Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;