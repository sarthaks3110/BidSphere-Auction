import React, { useContext, useEffect, useState } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import PayNowButton from '../components/PayNowButton';
import './MyBids.css';

const MyBids = () => {
    const { user } = useContext(AuthContext);
    const [bids, setBids] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchBids = async () => {
            if (!user) return;
            try {
                const response = await axios.get(`http://localhost:8080/api/bids/user/${user.id}`);
                console.log('MyBids: Fetched bids:', response.data);
                setBids(response.data);
            } catch (error) {
                console.error('Error fetching bids:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchBids();
    }, [user]);

    const hasAuctionEnded = (endTime) => new Date(endTime) < new Date();

    const getBidStatus = (bid) => {
        const isEnded = hasAuctionEnded(bid.auctionItem.endTime);
        
        if (!isEnded) {
            return {
                status: 'ongoing',
                message: 'Auction is still live',
                className: 'ongoing'
            };
        }

        // Check if this user won the auction
        const isWinning = bid.auctionItem.winner && bid.auctionItem.winner.id === user.id;
        
        if (isWinning) {
            return {
                status: 'won',
                message: 'You won this auction!',
                className: 'won'
            };
        } else {
            return {
                status: 'lost',
                message: 'You did not win.',
                className: 'lost'
            };
        }
    };

    const handlePaymentComplete = () => {
        console.log('MyBids: Payment completed, refreshing bids');
        // Refresh the bids to update payment status
        window.location.reload();
    };

    return (
        <div className="my-bids-page">
            <h2>My Bids</h2>
            {loading ? (
                <p>Loading bids...</p>
            ) : bids.length === 0 ? (
                <p>No bids found.</p>
            ) : (
                <div className="bids-container">
                    {bids.map((bid) => {
                        const bidStatus = getBidStatus(bid);
                        
                        return (
                            <div key={bid.id} className={`bid-card ${bidStatus.className}`}>
                                <h3>{bid.auctionItem.name}</h3>
                                <img src={bid.auctionItem.imageUrl} alt={bid.auctionItem.name} />
                                <p><strong>Bid Amount:</strong> ${bid.amount}</p>
                                <p><strong>Auction End Date:</strong> {new Date(bid.auctionItem.endTime).toLocaleString()}</p>
                                <p className={`status ${bidStatus.className}`}>
                                    {bidStatus.message}
                                </p>
                                
                                {/* Show Pay Now button if user won and auction ended */}
                                {bidStatus.status === 'won' && (
                                    <div className="winner-section">
                                        <p style={{ color: '#28a745', fontWeight: 'bold', marginBottom: '10px' }}>
                                            🎉 Congratulations! You won this auction!
                                        </p>
                                        <p style={{ fontSize: '0.9em', color: '#666', marginBottom: '15px' }}>
                                            Please complete your payment to claim your item.
                                        </p>
                                        <PayNowButton
                                            auction={{
                                                id: bid.auctionItem.id,
                                                amount: bid.amount,
                                                name: bid.auctionItem.name,
                                                endTime: bid.auctionItem.endTime
                                            }}
                                            onPaymentComplete={handlePaymentComplete}
                                        />
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default MyBids;