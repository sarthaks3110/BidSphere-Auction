package com.bidsphere.auction.service;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.bidsphere.auction.entity.AppUser;
import com.bidsphere.auction.repository.AppUserRepository;

import java.util.List;
import java.util.Optional;

@Service
public class AppUserService {
    @Autowired
    private AppUserRepository userRepository;

    // Get all users
    public List<AppUser> getAllUsers() {
        return userRepository.findAll();
    }

    // Get user by ID
    public Optional<AppUser> getUserById(Long id) {
        return userRepository.findById(id);
    }

    // Get user by username
    public AppUser getUserByUsername(String username) {
        return userRepository.findByUsername(username);
    }

    // Create new user
    public AppUser createUser(AppUser user) {
        return userRepository.save(user);
    }

    // Update user
    public AppUser updateUser(Long id, AppUser user) {
        if (userRepository.existsById(id)) {
            user.setId(id);
            return userRepository.save(user);
        }
        return null;
    }

    // Delete user
    public boolean deleteUser(Long id) {
        if (userRepository.existsById(id)) {
            userRepository.deleteById(id);
            return true;
        }
        return false;
    }

    // Check if username exists
    public boolean isUsernameExists(String username) {
        return userRepository.findByUsername(username) != null;
    }

    // Validate login
    public AppUser validateLogin(String username, String password) {
        AppUser user = userRepository.findByUsername(username);
        if (user != null && user.getPassword().equals(password)) {
            return user;
        }
        return null;
    }
    
    // Update user role
    public AppUser updateUserRole(Long id, String role) {
        Optional<AppUser> userOpt = userRepository.findById(id);
        if (userOpt.isPresent()) {
            AppUser user = userOpt.get();
            user.setRole(role);
            return userRepository.save(user);
        }
        return null;
    }
}