package com.bidsphere.auction.service;

import com.bidsphere.auction.entity.AuctionItem;
import com.bidsphere.auction.entity.Bid;
import com.bidsphere.auction.repository.AuctionItemRepository;
import com.bidsphere.auction.repository.BidRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import jakarta.annotation.PostConstruct;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class AuctionService {

    @Autowired
    private AuctionItemRepository auctionItemRepository;

    @Autowired
    private BidRepository bidRepository;

    @PostConstruct
    public void initializeSampleData() {
        if (auctionItemRepository.count() == 0) {
            AuctionItem item1 = new AuctionItem();
            item1.setName("Vintage Rolex Watch");
            item1.setDescription("A beautiful vintage Rolex Submariner from 1965. Excellent condition with original parts.");
            item1.setImageUrl("https://images.unsplash.com/photo-1523170335258-f5ed11844a49?w=400&h=300&fit=crop");
            item1.setCurrentBid(2500.00);
            item1.setEndTime(LocalDateTime.now().plusDays(7));

            AuctionItem item2 = new AuctionItem();
            item2.setName("Antique Persian Rug");
            item2.setDescription("Hand-woven Persian rug from the 19th century. 8x10 feet, excellent condition.");
            item2.setImageUrl("https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400&h=300&fit=crop");
            item2.setCurrentBid(1800.00);
            item2.setEndTime(LocalDateTime.now().plusMinutes(2));

            AuctionItem item3 = new AuctionItem();
            item3.setName("Diamond Engagement Ring");
            item3.setDescription("2-carat diamond ring in 18k white gold setting. GIA certified.");
            item3.setImageUrl("https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400&h=300&fit=crop");
            item3.setCurrentBid(8500.00);
            item3.setEndTime(LocalDateTime.now().plusDays(10));

            AuctionItem item4 = new AuctionItem();
            item4.setName("Vintage Gibson Guitar");
            item4.setDescription("1959 Gibson Les Paul Standard. All original parts, excellent tone.");
            item4.setImageUrl("https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=300&fit=crop");
            item4.setCurrentBid(12000.00);
            item4.setEndTime(LocalDateTime.now().plusDays(14));

            AuctionItem item5 = new AuctionItem();
            item5.setName("Original Picasso Print");
            item5.setDescription("Limited edition Picasso lithograph from 1950. Numbered 15/100.");
            item5.setImageUrl("https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=300&fit=crop");
            item5.setCurrentBid(3500.00);
            item5.setEndTime(LocalDateTime.now().plusMinutes(1));

            AuctionItem item6 = new AuctionItem();
            item6.setName("Luxury Wine Collection");
            item6.setDescription("Collection of 12 rare vintage wines from 1982-1990. Includes Chateau Margaux and Lafite.");
            item6.setImageUrl("https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=400&h=300&fit=crop");
            item6.setCurrentBid(4200.00);
            item6.setEndTime(LocalDateTime.now().plusDays(6));

            auctionItemRepository.saveAll(List.of(item1, item2, item3, item4, item5, item6));
        }
    }

    @Scheduled(fixedRate = 60000) // every minute
    public void checkAndEndAuctions() {
        LocalDateTime now = LocalDateTime.now();
        List<AuctionItem> endedAuctions = auctionItemRepository.findAll().stream()
                .filter(item -> item.getEndTime().isBefore(now) && item.getWinner() == null)
                .toList();
        System.out.println("Scheduler: Checking for ended auctions. Found " + endedAuctions.size() + ".");

        for (AuctionItem auction : endedAuctions) {
            endAuction(auction);
        }
    }

    private void endAuction(AuctionItem auction) {
        try {
            Optional<Bid> highestBidOpt = bidRepository.findTopByAuctionItem_IdOrderByAmountDesc(auction.getId());
            if (highestBidOpt.isPresent()) {
                Bid highestBid = highestBidOpt.get();
                auction.setWinner(highestBid.getUser());
                auction.setCurrentBid(highestBid.getAmount());
                auctionItemRepository.save(auction);
                System.out.println("Auction ID " + auction.getId() + " ended. Winner: " + highestBid.getUser().getUsername());
            } else {
                System.out.println("Auction ID " + auction.getId() + " ended. No bids placed.");
            }
        } catch (Exception e) {
            System.err.println("CRITICAL ERROR: Failed to end auction for item ID " + auction.getId());
            e.printStackTrace();
        }
    }

    public List<AuctionItem> getAllAuctions() {
        return auctionItemRepository.findAll();
    }

    public List<AuctionItem> getActiveAuctions() {
        return auctionItemRepository.findAll().stream()
                .filter(item -> item.getEndTime().isAfter(LocalDateTime.now()))
                .toList();
    }

    public List<AuctionItem> getEndedAuctions() {
        return auctionItemRepository.findAll().stream()
                .filter(item -> item.getEndTime().isBefore(LocalDateTime.now()))
                .toList();
    }

    public Optional<AuctionItem> getAuctionById(Long id) {
        return auctionItemRepository.findById(id);
    }

    public AuctionItem createAuction(AuctionItem auctionItem) {
        return auctionItemRepository.save(auctionItem);
    }

    public AuctionItem updateAuction(Long id, AuctionItem auctionItem) {
        auctionItem.setId(id);
        return auctionItemRepository.save(auctionItem);
    }

    public boolean deleteAuction(Long id) {
        auctionItemRepository.deleteById(id);
        return true;
    }

    public boolean updateCurrentBid(Long auctionId, Double newBid) {
        Optional<AuctionItem> auction = auctionItemRepository.findById(auctionId);
        if (auction.isPresent()) {
            AuctionItem item = auction.get();
            item.setCurrentBid(newBid);
            auctionItemRepository.save(item);
            return true;
        }
        return false;
    }

    public List<AuctionItem> getWinningAuctionsByUser(String username) {
        return auctionItemRepository.findByWinner_UsernameIgnoreCase(username);
    }
}
