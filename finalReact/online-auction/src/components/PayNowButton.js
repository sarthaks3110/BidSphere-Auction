import React, { useState, useContext, useEffect } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import './PayNowButton.css';

const PayNowButton = ({ auction, onPaymentComplete }) => {
  const { user } = useContext(AuthContext);
  const [showModal, setShowModal] = useState(false);
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [message, setMessage] = useState('');
  const [existingPayment, setExistingPayment] = useState(null);
  const [paymentStatus, setPaymentStatus] = useState('none'); // none, pending, completed, failed

  // Check for existing payment when component mounts
  useEffect(() => {
    if (auction && user) {
      checkExistingPayment();
    }
  }, [auction, user]);

  const checkExistingPayment = async () => {
    try {
      const response = await axios.get(`http://localhost:8080/api/payments/user/${user.id}`);
      const userPayments = response.data;
      const auctionPayment = userPayments.find(payment => 
        payment.auctionItem && payment.auctionItem.id === auction.id
      );
      
      if (auctionPayment) {
        setExistingPayment(auctionPayment);
        setPaymentStatus(auctionPayment.status.toLowerCase());
        console.log('PayNowButton: Found existing payment:', auctionPayment);
      }
    } catch (error) {
      console.error('PayNowButton: Error checking existing payment:', error);
    }
  };

  if (!auction) {
    console.log('PayNowButton: No auction provided');
    return null;
  }

  if (!auction.id || !auction.amount) {
    console.log('PayNowButton: Invalid auction data:', auction);
    return <button className="pay-now-button" disabled>Invalid Auction Data</button>;
  }

  const handlePayNow = () => {
    console.log('PayNowButton: Opening payment modal for auction:', auction);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setCardNumber('');
    setExpiry('');
    setCvv('');
    setMessage('');
  };

  const validateCardNumber = (number) => {
    return /^\d{16}$/.test(number.replace(/\s/g, ''));
  };

  const validateExpiry = (exp) => {
    return /^\d{2}\/\d{2}$/.test(exp);
  };

  const validateCVV = (cvv) => {
    return /^\d{3,4}$/.test(cvv);
  };

  const retryPayment = async () => {
    if (!existingPayment) return;
    
    setIsProcessing(true);
    setMessage('Retrying payment...');

    try {
      const processData = {
        transactionId: `TXN_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
      };
      
      console.log('PayNowButton: Retrying payment with data:', processData);
      
      await axios.post(`http://localhost:8080/api/payments/${existingPayment.id}/process`, processData);
      console.log('PayNowButton: Payment retry successful');

      setMessage('Payment successful! ✅');
      setPaymentStatus('completed');
      
      setTimeout(() => {
        handleCloseModal();
        if (onPaymentComplete) {
          onPaymentComplete();
        }
      }, 2000);
      
    } catch (error) {
      console.error('PayNowButton: Payment retry error:', error);
      setMessage('Payment retry failed. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePayment = async () => {
    console.log('PayNowButton: Starting payment process');
    console.log('PayNowButton: User:', user);
    console.log('PayNowButton: Auction:', auction);
    
    if (!user) {
      setMessage("User not logged in.");
      return;
    }

    if (!user.id) {
      setMessage("Invalid user data.");
      return;
    }

    if (!cardNumber || !expiry || !cvv) {
      setMessage("Please fill in all payment details.");
      return;
    }

    // Validate card details
    if (!validateCardNumber(cardNumber)) {
      setMessage("Please enter a valid 16-digit card number.");
      return;
    }

    if (!validateExpiry(expiry)) {
      setMessage("Please enter expiry date in MM/YY format.");
      return;
    }

    if (!validateCVV(cvv)) {
      setMessage("Please enter a valid CVV (3-4 digits).");
      return;
    }

    setIsProcessing(true);
    setMessage('Processing payment...');

    try {
      const paymentData = {
        amount: auction.amount,
        userId: user.id,
        auctionItemId: auction.id,
        paymentMethod: 'CREDIT_CARD'
      };
      
      console.log('PayNowButton: Creating payment with data:', paymentData);
      
      // Step 1: Create payment
      const createResponse = await axios.post('http://localhost:8080/api/payments/create', paymentData);
      console.log('PayNowButton: Payment created:', createResponse.data);

      const paymentId = createResponse.data.id;

      // Step 2: Process payment
      const processData = {
        transactionId: `TXN_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
      };
      
      console.log('PayNowButton: Processing payment with data:', processData);
      
      await axios.post(`http://localhost:8080/api/payments/${paymentId}/process`, processData);
      console.log('PayNowButton: Payment processed successfully');

      setMessage('Payment successful! ✅');
      setPaymentStatus('completed');
      
      // Close modal after successful payment
      setTimeout(() => {
        handleCloseModal();
        if (onPaymentComplete) {
          console.log('PayNowButton: Calling onPaymentComplete callback');
          onPaymentComplete();
        }
      }, 2000);
      
    } catch (error) {
      console.error('PayNowButton: Payment error:', error);
      console.error('PayNowButton: Error response:', error.response?.data);
      
      if (error.response?.status === 404) {
        setMessage('Auction not found. Please refresh the page.');
      } else if (error.response?.status === 400) {
        setMessage('Invalid payment data. Please check your details.');
      } else if (error.response?.status === 500) {
        setMessage('Server error. Please try again later.');
      } else {
        setMessage('Payment failed. Please try again.');
      }
      
      setPaymentStatus('failed');
    } finally {
      setIsProcessing(false);
    }
  };

  // Render different button states based on payment status
  const renderButton = () => {
    switch (paymentStatus) {
      case 'completed':
        return (
          <button className="pay-now-button completed" disabled>
            ✅ Payment Completed
          </button>
        );
      case 'pending':
        return (
          <button className="pay-now-button pending" onClick={handlePayNow}>
            ⏳ Payment Pending
          </button>
        );
      case 'failed':
        return (
          <button className="pay-now-button failed" onClick={handlePayNow}>
            ❌ Payment Failed - Retry
          </button>
        );
      default:
        return (
          <button className="pay-now-button" onClick={handlePayNow}>
            Pay Now
          </button>
        );
    }
  };

  return (
    <>
      {renderButton()}

      {showModal && (
        <div className="payment-modal-overlay">
          <div className="payment-modal">
            <h2>Enter Payment Details</h2>
            <p style={{ textAlign: 'center', marginBottom: '20px', color: '#666' }}>
              Amount: ${auction.amount}
            </p>

            {paymentStatus === 'pending' && (
              <div style={{ 
                backgroundColor: '#fff3cd', 
                border: '1px solid #ffeaa7', 
                padding: '10px', 
                borderRadius: '5px', 
                marginBottom: '15px' 
              }}>
                <p style={{ margin: 0, color: '#856404' }}>
                  ⏳ You have a pending payment for this auction. You can retry the payment.
                </p>
              </div>
            )}

            {paymentStatus === 'failed' && (
              <div style={{ 
                backgroundColor: '#f8d7da', 
                border: '1px solid #f5c6cb', 
                padding: '10px', 
                borderRadius: '5px', 
                marginBottom: '15px' 
              }}>
                <p style={{ margin: 0, color: '#721c24' }}>
                  ❌ Your previous payment failed. Please try again with different card details.
                </p>
              </div>
            )}

            <input
              type="text"
              placeholder="Card Number (16 digits)"
              value={cardNumber}
              onChange={(e) => setCardNumber(e.target.value)}
              maxLength="19"
              required
            />
            <input
              type="text"
              placeholder="Expiry (MM/YY)"
              value={expiry}
              onChange={(e) => setExpiry(e.target.value)}
              maxLength="5"
              required
            />
            <input
              type="text"
              placeholder="CVV (3-4 digits)"
              value={cvv}
              onChange={(e) => setCvv(e.target.value)}
              maxLength="4"
              required
            />

            <div className="payment-modal-buttons">
              {paymentStatus === 'pending' || paymentStatus === 'failed' ? (
                <button onClick={retryPayment} disabled={isProcessing}>
                  {isProcessing ? 'Processing...' : 'Retry Payment'}
                </button>
              ) : (
                <button onClick={handlePayment} disabled={isProcessing}>
                  {isProcessing ? 'Processing...' : 'Submit Payment'}
                </button>
              )}
              <button onClick={handleCloseModal} disabled={isProcessing}>
                Cancel
              </button>
            </div>

            {message && (
              <p className="payment-message" style={{
                backgroundColor: message.includes('successful') ? '#d4edda' : '#f8d7da',
                color: message.includes('successful') ? '#155724' : '#721c24',
                border: `1px solid ${message.includes('successful') ? '#c3e6cb' : '#f5c6cb'}`
              }}>
                {message}
              </p>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default PayNowButton;
