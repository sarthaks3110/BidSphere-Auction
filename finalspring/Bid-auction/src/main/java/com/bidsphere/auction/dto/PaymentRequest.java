package com.bidsphere.auction.dto;

public class PaymentRequest {
    private Long userId;
    private Long auctionItemId;
    private Double amount;
    private String paymentMethod;

    // Getters and Setters
    public Long getUserId() {
        return userId;
    }
    public void setUserId(Long userId) {
        this.userId = userId;
    }
    public Long getAuctionItemId() {
        return auctionItemId;
    }
    public void setAuctionItemId(Long auctionItemId) {
        this.auctionItemId = auctionItemId;
    }
    public Double getAmount() {
        return amount;
    }
    public void setAmount(Double amount) {
        this.amount = amount;
    }
    public String getPaymentMethod() {
        return paymentMethod;
    }
    public void setPaymentMethod(String paymentMethod) {
        this.paymentMethod = paymentMethod;
    }
}
