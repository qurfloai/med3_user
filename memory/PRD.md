# MedClone AI - Product Requirements Document v3

## Overview
Advanced medical clone app combining features from Netmeds, PharmEasy, and Practo with Flipkart-style InstaMed and WhatsApp-style doctor chat. Full-stack Expo React Native app with FastAPI backend, MongoDB, and Claude AI.

## Tech Stack
- **Frontend**: React Native (Expo SDK 54), Expo Router, TypeScript
- **Backend**: FastAPI, Motor (async MongoDB)
- **Database**: MongoDB
- **AI**: Claude Sonnet 4.5 via Emergent LLM Key

## Navigation (Bottom Tabs)
1. **Home** - Dashboard with profile, address, quick access
2. **Appointments** - Calendar view with booking management
3. **InstaMed** - Flipkart-style medicine store (center tab, highlighted)
4. **Chat** - WhatsApp-style doctor conversations
5. **Category** - Health categories and browse

## Features

### Auth Flow
- Animated splash screen with "Get Started" / "Sign In"
- Role selection: Patient, Doctor, Vendor
- Registration with Google/Apple ID + manual form
- OTP phone verification (4-digit)
- Login screen with social auth

### Home Dashboard
- Profile avatar + greeting at top
- Address bar (shows selected address, tappable)
- Wallet & notification icons
- Search bar with voice search
- InstaMed Express Delivery banner
- Quick Access cards (Medicine, Doctors, Lab Tests, Health Records)
- Upcoming appointments preview
- Health tips carousel

### InstaMed (Flipkart-style)
- Search with voice search
- Auto-rotating banner carousel (3 deals)
- Shop by Category (horizontal scroll)
- Flash Deals with discount badges
- Top Selling products
- Add to cart from any card

### Chat (WhatsApp-style)
- Conversation list with doctor avatars, last message, time ago
- Unread message badges
- Search conversations
- Filter by date (Today/Week/Month)
- Feature chips (Photos, Files, Video Call, Voice)
- Individual chat with:
  - Text messaging
  - File attachments (Photo, Document, Camera, Location)
  - Call/Video call buttons
  - AskNursy AI mode (when no conversation selected)

### Appointments
- Modern calendar widget
- Date-based appointment filtering
- Book/Cancel appointments
- Status badges

### Categories
- Main health categories grid (8 types)
- Medicine categories with product counts
- Quick links (Upload Rx, Health Packages, etc.)

### Wallet
- Balance card with top-up
- Quick amounts ($50, $100, $200, $500)
- Payment methods (Card, UPI, Bank)
- Saved payment methods
- Transaction history

### Order History
- Two tabs: Minto Med / Normal Orders
- Date filters: All, Today, This Week, This Month
- Order details with status, items, delivery type

### Address Management
- Auto-fetch location
- Up to 5 addresses
- Labels (Home, Office, Hospital, Pharmacy, Other)
- Set default / delete
- Address shown on home screen

### Profile
- User avatar + stats (Orders, Records, Reminders)
- Menu: Order History, Wallet, Addresses, Health Records, Prescriptions, Help, Logout
- All buttons active with navigation

## Design
- **Background**: Light purple (#F3F0F8)
- **Brand**: Purple (#7C3AED)
- **Nav Bar**: White with purple accents
- **Cards**: White, 16-20px rounded corners, subtle shadows
- **InstaMed Tab**: Highlighted center tab with purple circle

## API Endpoints (35+)
All prefixed with `/api`
- Auth: register, login, send-otp, verify-otp, user
- Medicines: list, categories, detail
- Doctors: list, specialties, detail
- Appointments: CRUD
- Cart: get, update
- Orders: list with source/period filters, create
- Wallet: balance, topup, transactions
- Payment Methods: CRUD
- Addresses: CRUD, set default
- Conversations: list, messages, send, create
- InstaMed: deals, bestsellers, categories
- Chat (AI): send, history
- Health Records: CRUD

## Future Enhancements
- Real payment integration (Stripe)
- Push notifications
- Video consultation (WebRTC)
- Prescription photo OCR
- Medicine reminders with notifications
- Subscription plans for regular deliveries
