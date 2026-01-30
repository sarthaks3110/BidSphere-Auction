import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import './Payments.css';

const Payments = () => {
    const { user } = useContext(AuthContext);
    const [payments, setPayments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all'); // all, completed, pending, failed

    useEffect(() => {
        if (user) {
            fetchPayments();
        }
    }, [user]);

    const fetchPayments = async () => {
        if (!user || !user.id) {
            setLoading(false);
            return;
        }
        try {
            const response = await axios.get(`http://localhost:8080/api/payments/user/${user.id}`);
            console.log('Payments: Fetched payments:', response.data);
            setPayments(response.data);
        } catch (error) {
            console.error('Error fetching payments:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleRetryPayment = async (paymentId) => {
        try {
            const processData = {
                transactionId: `TXN_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
            };
            
            await axios.post(`http://localhost:8080/api/payments/${paymentId}/process`, processData);
            alert('Payment retry successful!');
            fetchPayments(); // Refresh the list
        } catch (error) {
            console.error('Error retrying payment:', error);
            alert('Payment retry failed. Please try again.');
        }
    };

    const getStatusBadge = (status) => {
        const statusLower = status.toLowerCase();
        switch (statusLower) {
            case 'completed':
                return <span className="status-badge completed">✅ Completed</span>;
            case 'pending':
                return <span className="status-badge pending">⏳ Pending</span>;
            case 'failed':
                return <span className="status-badge failed">❌ Failed</span>;
            default:
                return <span className="status-badge unknown">❓ Unknown</span>;
        }
    };

    const getStatusColor = (status) => {
        const statusLower = status.toLowerCase();
        switch (statusLower) {
            case 'completed':
                return '#28a745';
            case 'pending':
                return '#ffc107';
            case 'failed':
                return '#dc3545';
            default:
                return '#6c757d';
        }
    };

    const filteredPayments = payments.filter(payment => {
        if (filter === 'all') return true;
        return payment.status.toLowerCase() === filter;
    });

    if (!user) {
        return <p className="msg">🔒 Please log in to view your payments.</p>;
    }

    if (loading) return <p className="msg">⏳ Loading your payments...</p>;

    return (
        <div className="payments-container">
            <h2 className="heading">💰 Payment History</h2>
            
            {/* Filter buttons */}
            <div className="filter-buttons">
                <button 
                    className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
                    onClick={() => setFilter('all')}
                >
                    All ({payments.length})
                </button>
                <button 
                    className={`filter-btn ${filter === 'completed' ? 'active' : ''}`}
                    onClick={() => setFilter('completed')}
                >
                    Completed ({payments.filter(p => p.status.toLowerCase() === 'completed').length})
                </button>
                <button 
                    className={`filter-btn ${filter === 'pending' ? 'active' : ''}`}
                    onClick={() => setFilter('pending')}
                >
                    Pending ({payments.filter(p => p.status.toLowerCase() === 'pending').length})
                </button>
                <button 
                    className={`filter-btn ${filter === 'failed' ? 'active' : ''}`}
                    onClick={() => setFilter('failed')}
                >
                    Failed ({payments.filter(p => p.status.toLowerCase() === 'failed').length})
                </button>
            </div>

            {filteredPayments.length === 0 ? (
                <p className="msg">😢 No payments found.</p>
            ) : (
                <div className="payments-list">
                    {filteredPayments.map((payment) => (
                        <div key={payment.id} className="payment-card">
                            <div className="payment-header">
                                <h3>{payment.auctionItem?.name || 'Unknown Item'}</h3>
                                {getStatusBadge(payment.status)}
                            </div>
                            
                            <div className="payment-details">
                                <div className="payment-info">
                                    <p><strong>Amount:</strong> ₹{payment.amount}</p>
                                    <p><strong>Payment Method:</strong> {payment.paymentMethod}</p>
                                    <p><strong>Date:</strong> {new Date(payment.timestamp).toLocaleString()}</p>
                                    {payment.transactionId && (
                                        <p><strong>Transaction ID:</strong> {payment.transactionId}</p>
                                    )}
                                </div>
                                
                                <div className="payment-actions">
                                    {payment.status.toLowerCase() === 'pending' && (
                                        <button 
                                            className="retry-btn"
                                            onClick={() => handleRetryPayment(payment.id)}
                                        >
                                            Retry Payment
                                        </button>
                                    )}
                                    
                                    {payment.status.toLowerCase() === 'failed' && (
                                        <button 
                                            className="retry-btn"
                                            onClick={() => handleRetryPayment(payment.id)}
                                        >
                                            Retry Payment
                                        </button>
                                    )}
                                    
                                    {payment.status.toLowerCase() === 'completed' && (
                                        <div className="completed-info">
                                            <p>✅ Payment completed successfully</p>
                                            {payment.processedAt && (
                                                <p><small>Processed: {new Date(payment.processedAt).toLocaleString()}</small></p>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Payments; 