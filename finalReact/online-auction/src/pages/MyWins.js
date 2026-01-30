import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import PayNowButton from '../components/PayNowButton';
import './MyWins.css'; // 🔥 New custom styles

const MyWins = () => {
    const { user } = useContext(AuthContext);
    const [myWins, setMyWins] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchMyWins = async () => {
        if (!user || !user.username) {
            console.log('MyWins: No user or username available');
            setLoading(false);
            return;
        }
        try {
            console.log('MyWins: Fetching wins for user:', user.username);
            const response = await axios.get(`http://localhost:8080/api/auctions/my-wins/${user.username}`);
            console.log('MyWins: Received wins data:', response.data);
            setMyWins(response.data);
        } catch (error) {
            console.error('MyWins: Error fetching wins:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMyWins();
    }, [user]);

    const handlePaymentComplete = () => {
        console.log('MyWins: Payment completed, refreshing wins');
        fetchMyWins(); // Refresh after payment
    };

    if (!user) {
        return <p className="msg">🔒 Please log in to view your wins.</p>;
    }

    if (loading) return <p className="msg">⏳ Loading your wins...</p>;

    return (
        <div className="my-wins-container">
            <h2 className="heading">🎉 My Winning Auctions</h2>
            {myWins.length === 0 ? (
                <p className="msg">😢 You haven't won any auctions yet.</p>
            ) : (
                <div className="wins-list">
                    {myWins.map((win) => {
                        console.log('MyWins: Rendering win item:', win);
                        return (
                            <div key={win.id} className="win-card">
                                <img
                                    src={win.imageUrl || '/placeholder.jpg'}
                                    alt={win.name}
                                    className="win-image"
                                />
                                <div className="win-info">
                                    <h3>{win.name}</h3>
                                    <p><strong>Amount:</strong> ${win.currentBid}</p>
                                    <p><strong>Ends:</strong> {new Date(win.endTime).toLocaleString()}</p>
                                    <PayNowButton
                                        auction={{
                                            id: win.id,
                                            amount: win.currentBid,
                                            name: win.name,
                                            endTime: win.endTime
                                        }}
                                        onPaymentComplete={handlePaymentComplete}
                                    />
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default MyWins;
