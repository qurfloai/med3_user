# MedClone AI - Product Requirements Document

## Overview
Advanced medical clone app combining features from Netmeds, PharmEasy, and Practo. Full-stack Expo React Native app with FastAPI backend and MongoDB database.

## Tech Stack
- **Frontend**: React Native (Expo SDK 54), Expo Router, TypeScript
- **Backend**: FastAPI, Motor (async MongoDB)
- **Database**: MongoDB
- **AI**: Claude Sonnet 4.5 via Emergent LLM Key (emergentintegrations)

## Features

### 1. Home Dashboard
- Personalized greeting (time-based)
- Global search bar with voice search icon
- InstaMed Express Delivery banner
- Quick Access cards: Order Medicine, Find Doctors, Lab Tests, Health Records
- Upcoming appointments preview
- Health tips carousel
- Pull-to-refresh

### 2. Pharmacy (Medicine Ordering)
- Browse medicines with search
- Category filters (Pain Relief, Antibiotics, Allergy, Vitamins, etc.)
- Voice search (simulated)
- Medicine cards with price, discount, prescription requirement
- Add to cart functionality
- 12 seeded medicines

### 3. Find Doctors
- Browse doctors with search
- Specialty filters (General Physician, Cardiologist, Dermatologist, etc.)
- Doctor cards with rating, experience, consultation fee
- Direct book button
- 8 seeded doctors

### 4. Appointments (Calendar View)
- Modern calendar widget with month navigation
- Date selection with appointment dots
- Appointment list filtered by selected date
- Status badges (confirmed/cancelled)
- Cancel appointment functionality

### 5. Book Appointment Flow
- Doctor info summary
- Date picker (prevents past dates)
- Time slot selection
- Reason for visit input
- Confirm booking

### 6. Cart & Orders
- Cart management (add, remove, quantity update)
- Order summary with subtotal, delivery fee
- Standard delivery vs InstaMed Express (+$3.99)
- Order history in profile

### 7. AskNursy AI Chatbot
- Floating action button (bottom right, all screens)
- AI-powered health assistant using Claude Sonnet 4.5
- Quick prompt suggestions
- Real-time typing indicators
- Chat history persistence

### 8. Profile
- User info with avatar
- Stats (Orders, Records, Reminders)
- Expandable menu: My Orders, Health Records, Prescriptions, Addresses, Payment Methods, Help

## Design System
- **Background**: Light purple (#F3F0F8)
- **Brand**: Purple (#7C3AED)
- **Nav Bar**: Dark (#18181B)
- **Cards**: White with 16px border radius, subtle shadows
- **Icons**: Ionicons from @expo/vector-icons

## API Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/medicines | List/search medicines |
| GET | /api/medicines/categories | Get categories |
| GET | /api/doctors | List/search doctors |
| GET | /api/doctors/specialties | Get specialties |
| POST | /api/appointments | Create appointment |
| GET | /api/appointments | List appointments |
| DELETE | /api/appointments/:id | Cancel appointment |
| GET/POST | /api/cart | Cart CRUD |
| POST | /api/orders | Place order |
| GET | /api/orders | Order history |
| POST | /api/chat | AskNursy AI chat |
| GET | /api/chat/history | Chat history |
| POST | /api/health-records | Create record |
| GET | /api/health-records | List records |

## Future Enhancements
- Real payment integration (Stripe)
- User authentication (JWT)
- Push notifications for order tracking
- Prescription upload (camera)
- Doctor video consultation
- Medicine reminders
- Subscription plans for regular orders
