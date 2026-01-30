package com.bidsphere.auction.repository;

import com.bidsphere.auction.entity.Bid;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface BidRepository extends JpaRepository<Bid, Long> {
    List<Bid> findByUserId(Long userId);

    List<Bid> findByAuctionItem_Id(Long auctionItemId);

    Optional<Bid> findTopByAuctionItem_IdOrderByAmountDesc(Long auctionItemId);
}
