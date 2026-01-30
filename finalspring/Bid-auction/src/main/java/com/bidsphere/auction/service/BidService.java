package com.bidsphere.auction.service;

import com.bidsphere.auction.dto.BidRequest;
import com.bidsphere.auction.entity.AppUser;
import com.bidsphere.auction.entity.AuctionItem;
import com.bidsphere.auction.entity.Bid;
import com.bidsphere.auction.repository.AppUserRepository;
import com.bidsphere.auction.repository.AuctionItemRepository;
import com.bidsphere.auction.repository.BidRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class BidService {

    @Autowired
    private BidRepository bidRepository;

    @Autowired
    private AuctionItemRepository auctionItemRepository;

    @Autowired
    private AppUserRepository appUserRepository;

    // Corrected method to handle DTO and validate bid logic
    public Bid placeBid(BidRequest bidRequest) {
        Optional<AuctionItem> optionalAuction = auctionItemRepository.findById(bidRequest.getAuctionId());
        Optional<AppUser> optionalUser = appUserRepository.findById(bidRequest.getBidderId());

        // Validate if auction and user exist
        if (optionalAuction.isEmpty() || optionalUser.isEmpty()) {
            throw new IllegalArgumentException("Auction or user not found.");
        }

        AuctionItem auctionItem = optionalAuction.get();
        AppUser appUser = optionalUser.get();
        Double newBidAmount = bidRequest.getBidAmount();
        Double currentBidAmount = auctionItem.getCurrentBid();

        // Validate if new bid is higher than the current bid
        if (newBidAmount <= currentBidAmount) {
            throw new IllegalArgumentException("New bid must be higher than the current bid.");
        }

        // Check if the auction has ended
        if (LocalDateTime.now().isAfter(auctionItem.getEndTime())) {
            throw new IllegalStateException("Cannot place a bid on an ended auction.");
        }

        // Update the auction item's current bid
        auctionItem.setCurrentBid(newBidAmount);
        auctionItemRepository.save(auctionItem);

        // Create and save the new bid
        Bid newBid = new Bid();
        newBid.setAuctionItem(auctionItem);
        newBid.setUser(appUser);
        newBid.setAmount(newBidAmount);
        newBid.setTimestamp(LocalDateTime.now());
        
        return bidRepository.save(newBid);
    }

    // Corrected repository method names
    public List<Bid> getBidsByUserId(Long userId) {
        return bidRepository.findByUserId(userId);
    }

    // Corrected repository method names
    public List<Bid> getBidsByAuctionId(Long auctionId) {
        return bidRepository.findByAuctionItem_Id(auctionId);
    }

    // Corrected repository method names
    public Optional<Bid> getHighestBidForAuction(Long auctionId) {
        return bidRepository.findTopByAuctionItem_IdOrderByAmountDesc(auctionId);
    }
}