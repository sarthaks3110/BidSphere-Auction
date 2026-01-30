package com.bidsphere.auction.repository;

import com.bidsphere.auction.entity.AuctionItem;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AuctionItemRepository extends JpaRepository<AuctionItem, Long> {

    // Custom query to fetch auctions won by a user (case-insensitive username match)
    List<AuctionItem> findByWinner_UsernameIgnoreCase(String username);
}
