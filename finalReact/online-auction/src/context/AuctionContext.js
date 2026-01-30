import { useEffect, useState, createContext } from 'react';
import axios from 'axios';

export const AuctionContext = createContext();

export const AuctionProvider = ({ children }) => {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    axios.get('http://localhost:8080/api/auctions/active')
      .then(res => setProducts(res.data))
      .catch(err => console.error("Failed to fetch products:", err));
  }, []);

  const placeBid = (productId, bidAmount) => {
    setProducts(prevProducts =>
      prevProducts.map(product =>
        product.id === productId && bidAmount > product.currentBid
          ? { ...product, currentBid: bidAmount }
          : product
      )
    );
  };

  return (
    <AuctionContext.Provider value={{ products, placeBid }}>
      {children}
    </AuctionContext.Provider>
  );
};
