# Auction End Date Feature

## Overview
This feature implements automatic auction ending with winner assignment when the auction end time is reached.

## Features Implemented

### Backend Changes

1. **Scheduled Task**: Added `@Scheduled` annotation to check for ended auctions every minute
2. **Auction Ending Logic**: Automatically assigns the highest bidder as the winner when auction ends
3. **API Endpoints**: 
   - `/api/auctions/active` - Returns only active auctions
   - `/api/auctions/ended` - Returns only ended auctions
4. **Bid Validation**: Prevents bidding on ended auctions
5. **Winner Tracking**: Stores winner information in the database

### Frontend Changes

1. **ProductCard Component**: 
   - Shows countdown timer for active auctions
   - Displays winner information for ended auctions
   - Hides bid button for ended auctions
   - Visual styling for ended auctions

2. **BidPage Component**:
   - Prevents bidding on ended auctions
   - Shows auction ended message
   - Displays winner information

3. **New Pages**:
   - **EndedAuctions Page**: Shows all ended auctions with winners
   - **Navigation**: Added "Ended Auctions" link in navbar

4. **BrowseAuctions Page**:
   - Now shows only active auctions by default
   - Uses ProductCard component for consistency

## How It Works

1. **Auction Creation**: Each auction has an `endTime` field set when created
2. **Countdown Timer**: Frontend shows real-time countdown for each auction
3. **Automatic Ending**: Backend scheduled task checks every minute for ended auctions
4. **Winner Assignment**: When auction ends, the highest bidder is automatically assigned as winner
5. **UI Updates**: Frontend immediately reflects auction status changes

## Testing

- Two test auctions are created with short end times (1-2 minutes) for testing
- You can observe the countdown timer and see auctions transition to "ended" state
- Check the "Ended Auctions" page to see completed auctions with winners

## Database Schema

The `AuctionItem` model includes:
- `endTime`: LocalDateTime when auction ends
- `winner`: String containing the username of the winner (null if no bids)

## API Endpoints

- `GET /api/auctions/active` - Get active auctions
- `GET /api/auctions/ended` - Get ended auctions
- `POST /api/bids` - Place bid (validates auction is still active)

## Future Enhancements

- Email notifications to winners
- Payment processing integration
- Auction extension functionality
- Reserve price implementation 