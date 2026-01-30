package com.bidsphere.auction.controller;
import com.bidsphere.auction.entity.AuctionItem;
import com.bidsphere.auction.service.AuctionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/auctions")
@CrossOrigin(origins = "http://localhost:3000")
public class AuctionController {
    @Autowired
    private AuctionService auctionService;

    // Get all auctions
    @GetMapping
    public List<AuctionItem> getAllAuctions() {
        return auctionService.getAllAuctions();
    }

    // Get active auctions
    @GetMapping("/active")
    public List<AuctionItem> getActiveAuctions() {
        return auctionService.getActiveAuctions();
    }

    // Get ended auctions
    @GetMapping("/ended")
    public List<AuctionItem> getEndedAuctions() {
        return auctionService.getEndedAuctions();
    }

    // Get auction by ID
    @GetMapping("/{id}")
    public ResponseEntity<AuctionItem> getAuctionById(@PathVariable Long id) {
        return auctionService.getAuctionById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // Create new auction
    @PostMapping
    public AuctionItem createAuction(@RequestBody AuctionItem auctionItem) {
        return auctionService.createAuction(auctionItem);
    }

    // Update auction
    @PutMapping("/{id}")
    public ResponseEntity<AuctionItem> updateAuction(@PathVariable Long id, @RequestBody AuctionItem auctionItem) {
        AuctionItem updatedAuction = auctionService.updateAuction(id, auctionItem);
        if (updatedAuction != null) {
            return ResponseEntity.ok(updatedAuction);
        }
        return ResponseEntity.notFound().build();
    }

    // Delete auction
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteAuction(@PathVariable Long id) {
        if (auctionService.deleteAuction(id)) {
            return ResponseEntity.ok().build();
        }
        return ResponseEntity.notFound().build();
    }

    // Update current bid
    @PutMapping("/{id}/bid")
    public ResponseEntity<?> updateCurrentBid(@PathVariable Long id, @RequestBody Double newBid) {
        if (auctionService.updateCurrentBid(id, newBid)) {
            return ResponseEntity.ok().build();
        }
        return ResponseEntity.notFound().build();
    }
    
    @GetMapping("/my-wins/{username}")
    public List<AuctionItem> getMyWins(@PathVariable String username) {
        return auctionService.getWinningAuctionsByUser(username);
    }
}