package com.bidsphere.auction.controller;

import com.bidsphere.auction.dto.PaymentRequest;
import com.bidsphere.auction.entity.Payment;
import com.bidsphere.auction.service.PaymentService;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/payments")
@CrossOrigin(origins = "http://localhost:3000")
public class PaymentController {

    @Autowired
    private PaymentService paymentService;

    // Create a new payment from request DTO
    @PostMapping("/create")
    public ResponseEntity<Payment> createPayment(@RequestBody PaymentRequest request) {
        Payment payment = paymentService.createPayment(
                request.getUserId(),
                request.getAuctionItemId(),
                request.getAmount(),
                request.getPaymentMethod()
        );
        return ResponseEntity.ok(payment);
    }
    
    @GetMapping("/user/{userId}")
    public List<Payment> getPaymentsByUser(@PathVariable Long userId) {
        return paymentService.getPaymentsByUser(userId);
    }

    // Simulate processing payment (update status and save transactionId)
    @PostMapping("/{paymentId}/process")
    public ResponseEntity<Payment> processPayment(
            @PathVariable Long paymentId,
            @RequestBody ProcessRequest body
    ) {
        Payment payment = paymentService.updatePaymentStatus(paymentId, "COMPLETED");
        payment.setTransactionId(body.getTransactionId());
        return ResponseEntity.ok(payment);
    }
    @GetMapping("/user/{userId}/total-spent")
    public BigDecimal getTotalSpent(@PathVariable Long userId) {
        return paymentService.getPaymentsByUser(userId).stream()
            .filter(p -> "COMPLETED".equalsIgnoreCase(p.getStatus()))
            .map(Payment::getAmount)
            .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    @GetMapping("/status/{status}")
    public ResponseEntity<List<Payment>> getPaymentsByStatus(@PathVariable String status) {
        List<Payment> payments = paymentService.getPaymentsByStatus(status.toUpperCase());
        return ResponseEntity.ok(payments);
    }


    // DTO for processing
    static class ProcessRequest {
        private String transactionId;

        public String getTransactionId() {
            return transactionId;
        }

        public void setTransactionId(String transactionId) {
            this.transactionId = transactionId;
        }
    }
}
