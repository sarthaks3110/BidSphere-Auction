package com.bidsphere.auction.service;

import com.bidsphere.auction.entity.AppUser;
import com.bidsphere.auction.entity.AuctionItem;
import com.bidsphere.auction.entity.Payment;
import com.bidsphere.auction.repository.AppUserRepository;
import com.bidsphere.auction.repository.AuctionItemRepository;
import com.bidsphere.auction.repository.PaymentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class PaymentService {

    @Autowired
    private PaymentRepository paymentRepository;

    @Autowired
    private AppUserRepository userRepository;

    @Autowired
    private AuctionItemRepository auctionItemRepository;

    // Create payment from DTO data
    public Payment createPayment(Long userId, Long auctionItemId, Double amount, String paymentMethod) {
        AppUser user = userRepository.findById(userId).orElse(null);
        AuctionItem auctionItem = auctionItemRepository.findById(auctionItemId).orElse(null);

        if (user == null || auctionItem == null || amount == null || paymentMethod == null) {
            throw new IllegalArgumentException("Invalid payment data.");
        }

        Payment payment = new Payment();
        payment.setUser(user);
        payment.setAuctionItem(auctionItem);
        payment.setAmount(BigDecimal.valueOf(amount));
        payment.setPaymentMethod(paymentMethod);
        payment.setStatus("PENDING");
        payment.setTimestamp(LocalDateTime.now());

        return paymentRepository.save(payment);
    }

    public List<Payment> getAllPayments() {
        return paymentRepository.findAll();
    }

    public Optional<Payment> getPaymentById(Long id) {
        return paymentRepository.findById(id);
    }

    public List<Payment> getPaymentsByUser(Long userId) {
        AppUser user = userRepository.findById(userId).orElse(null);
        if (user != null) {
            return paymentRepository.findByUser(user);
        }
        return List.of();
    }


    public List<Payment> getPaymentsByAuction(Long auctionId) {
        AuctionItem auctionItem = auctionItemRepository.findById(auctionId).orElse(null);
        if (auctionItem != null) {
            return paymentRepository.findByAuctionItem(auctionItem);
        }
        return List.of();
    }
    public List<Payment> getPaymentsByStatus(String status) {
        return paymentRepository.findByStatus(status);
    }

    public Payment updatePaymentStatus(Long paymentId, String status) {
        Optional<Payment> optionalPayment = paymentRepository.findById(paymentId);
        if (optionalPayment.isPresent()) {
            Payment payment = optionalPayment.get();
            payment.setStatus(status);
            return paymentRepository.save(payment);
        }
        return null;
    }

    
}
