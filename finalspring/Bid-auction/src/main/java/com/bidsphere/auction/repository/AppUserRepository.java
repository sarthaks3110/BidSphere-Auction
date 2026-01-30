package com.bidsphere.auction.repository;


import org.springframework.data.jpa.repository.JpaRepository;

import com.bidsphere.auction.entity.AppUser;

public interface AppUserRepository extends JpaRepository<AppUser, Long> {
    AppUser findByUsername(String username);
}