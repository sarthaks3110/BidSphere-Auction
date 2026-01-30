import React from 'react';
import './About.css';

const About = () => {
  return (
    <div className="about-container">
      <h1>About BidSphere</h1>
      <p className="intro">
        Welcome to <strong>BidSphere</strong> — your trusted platform for real-time online auctions. Whether you're looking to bid, sell, or just explore exciting products, BidSphere is designed for seamless user experience and transparency.
      </p>

      <section className="section">
        <h2>🚀 Key Features</h2>
        <ul>
          <li>Live auction system with real-time bidding</li>
          <li>Secure user authentication and bidding process</li>
          <li>Detailed product listings with images</li>
          <li>Automatic winner declaration after end date</li>
          <li>My Bids section to track bidding history</li>
          <li>Payment system with Completed, Pending, Failed filters</li>
        </ul>
      </section>

      <section className="section">
        <h2>🛠️ Technologies Used</h2>
        <p>
          <strong>Frontend:</strong> ReactJS, Axios, CSS3<br />
          <strong>Backend:</strong> Spring Boot, REST APIs<br />
          <strong>Database:</strong> MySQL<br />
          <strong>Tools:</strong> Postman, VS Code, Spring Tool Suite
        </p>
      </section>

      <section className="section team">
        <h2>👥 Meet the Team</h2>
        <div className="team-grid">
          <div className="member-card">
            <h3>Sarthak Bhosale</h3>
            <p>Full Stack Developer</p>
            <p>From Ratnagiri, Maharashtra</p>
          </div>
          {/* Add more team members here if needed */}
        </div>
      </section>

      <section className="section">
        <h2>📞 Contact & Support</h2>
        <p>
          Need help or have feedback? Reach out to us at <strong>bidsphere.support@gmail.com</strong><br />
          We’ll get back to you within 24–48 hours.
        </p>
      </section>

      <footer>
        <p>© 2025 BidSphere. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default About;
