import React, { useContext } from 'react';
import { AuctionContext } from '../context/AuctionContext';
import ProductList from '../components/ProductList';

const AuctionPage = () => {
  const { products } = useContext(AuctionContext);

  return (
    <div style={{ padding: '2rem' }}>
      <h2 style={{ textAlign: 'center', marginBottom: '2rem' }}>Live Auctions</h2>
      <ProductList products={products} />
    </div>
  );
};

export default AuctionPage;
