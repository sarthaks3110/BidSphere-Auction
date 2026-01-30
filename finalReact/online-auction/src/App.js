import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Welcome from './pages/Welcome';
import BrowseAuctions from './pages/BrowseAuctions';
import SignUp from './pages/SignUp';
import SignIn from './pages/SignIn';
import About from './pages/About';
import ProductDescription from './pages/ProductDescription';
import BidPage from './pages/BidPage';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import MyBids from './pages/MyBids';
import MyWins from './pages/MyWins';
import Payments from './pages/Payments';
import AddAuction from './pages/AddAuction';
import EndedAuctions from './pages/EndedAuctions';
import Admin from './pages/Admin';
import { AuthProvider } from './context/AuthContext';
import { AuctionProvider } from './context/AuctionContext';
import { SearchProvider } from './context/SearchContext';
import './App.css';

function App() {
  return (
    <AuthProvider>
      <AuctionProvider>
        <SearchProvider>
          <Router>
            <div className="App">
              <Navbar />
              <Routes>
                <Route path="/" element={<Welcome />} />
                <Route path="/welcome" element={<Welcome />} />
                <Route path="/auctions" element={<BrowseAuctions />} />
                <Route path="/signup" element={<SignUp />} />
                <Route path="/signin" element={<SignIn />} />
                <Route path="/about" element={<About />} />
                <Route path="/product/:id" element={<ProductDescription />} />
                <Route path="/bid/:id" element={<BidPage />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/my-bids" element={<MyBids />} />
                <Route path="/my-wins" element={<MyWins />} />
                <Route path="/payments" element={<Payments />} />
                <Route path="/add-auction" element={<AddAuction />} />
                <Route path="/ended-auctions" element={<EndedAuctions />} />
                <Route path="/admin" element={<Admin />} />
              </Routes>
            </div>
          </Router>
        </SearchProvider>
      </AuctionProvider>
    </AuthProvider>
  );
}

export default App;