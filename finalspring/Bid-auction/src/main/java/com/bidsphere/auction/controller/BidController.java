package com.bidsphere.auction.controller;

import com.bidsphere.auction.dto.BidRequest;
import com.bidsphere.auction.entity.Bid;
import com.bidsphere.auction.service.BidService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/bids")
@CrossOrigin(origins = "http://localhost:3000")
public class BidController {

    @Autowired
    private BidService bidService;

    // to accept a BidRequest DTO
    @PostMapping("/place")
    public ResponseEntity<?> placeBid(@RequestBody BidRequest bidRequest) {
        try {
            Bid bid = bidService.placeBid(bidRequest);
            return ResponseEntity.ok(bid);
        } catch (IllegalArgumentException | IllegalStateException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/user/{userId}")
    public List<Bid> getBidsByUserId(@PathVariable Long userId) {
        return bidService.getBidsByUserId(userId);
    }

    @GetMapping("/auction/{auctionId}")
    public List<Bid> getBidsByAuctionId(@PathVariable Long auctionId) {
        return bidService.getBidsByAuctionId(auctionId);
    }

    @GetMapping("/auction/{auctionId}/highest")
    public Optional<Bid> getHighestBid(@PathVariable Long auctionId) {
        return bidService.getHighestBidForAuction(auctionId);
    }
}