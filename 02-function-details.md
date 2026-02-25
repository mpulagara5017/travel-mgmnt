# Function Details - Tour & Event Management MVP

## Overview
This document provides detailed functional specifications for each feature mentioned in the requirements.

---

## 1. Home Page

### 1.1 Hero Banner Section
| Feature | Description |
|---------|-------------|
| **Banner Carousel** | Rotating hero images with overlay text |
| **CMS Managed** | Admin can upload images, edit headlines, subtext |
| **CTA Buttons** | "Book Now", "Explore Tours" with configurable links |
| **Responsive** | Different image crops for mobile/tablet/desktop |

#### Technical Implementation
```
Components:
├── HeroBanner.razor
│   ├── Image carousel (3-5 slides)
│   ├── Headline text overlay
│   ├── Subheadline text
│   ├── Primary CTA button
│   └── Secondary CTA button (optional)

Database Tables:
├── HeroBanners
│   ├── Id (int, PK)
│   ├── ImageUrl (string)
│   ├── MobileImageUrl (string)
│   ├── Headline (string, 100 chars)
│   ├── Subheadline (string, 200 chars)
│   ├── PrimaryCTAText (string)
│   ├── PrimaryCTALink (string)
│   ├── SecondaryCTAText (string, nullable)
│   ├── SecondaryCTALink (string, nullable)
│   ├── DisplayOrder (int)
│   ├── IsActive (bool)
│   ├── StartDate (datetime, nullable)
│   └── EndDate (datetime, nullable)
```

### 1.2 Featured Tours/Events Section
| Feature | Description |
|---------|-------------|
| **Grid Display** | 4-6 featured items in responsive grid |
| **Quick Info** | Image, title, price from, rating, duration |
| **Admin Selectable** | Mark tours as "featured" in CMS |
| **Auto-Rotation** | Option to auto-feature based on popularity |

#### Technical Implementation
```
Components:
├── FeaturedTours.razor
│   ├── TourCard.razor (reusable)
│   │   ├── Tour image with lazy loading
│   │   ├── Title
│   │   ├── Price badge ("From $XX")
│   │   ├── Duration
│   │   ├── Rating stars
│   │   └── "View Details" link

API Endpoints:
├── GET /api/tours/featured
│   └── Returns top 6 featured tours
```

### 1.3 Strong CTA Sections
| Feature | Description |
|---------|-------------|
| **Newsletter Signup** | Email capture with validation |
| **Why Choose Us** | 3-4 value proposition cards |
| **Testimonials** | Customer reviews carousel |
| **Contact Prompt** | Quick inquiry section |

---

## 2. Tour & Event Listing Page

### 2.1 Search Functionality
| Feature | Description |
|---------|-------------|
| **Text Search** | Search by tour name, description, location |
| **Autocomplete** | Suggest tours as user types |
| **Search History** | Store recent searches (local storage) |

#### Technical Implementation
```
API Endpoints:
├── GET /api/tours/search?q={query}
│   ├── Full-text search on Title, Description, Location
│   ├── Returns paginated results
│   └── Supports fuzzy matching

Database:
├── Full-text index on Tours table
└── Search ranking by relevance
```

### 2.2 Filter System
| Filter Type | Options |
|-------------|---------|
| **Date Range** | From date - To date picker |
| **Price Range** | Min-Max slider ($0 - $5000) |
| **Category** | Tours, Events, Activities, Day Trips, Multi-Day |
| **Duration** | Half-day, Full-day, 2-3 days, 4-7 days, 7+ days |
| **Location** | Dropdown/search of destinations |
| **Rating** | 3+ stars, 4+ stars, 5 stars |
| **Availability** | Show only available dates |

#### Technical Implementation
```
API Endpoints:
├── GET /api/tours
│   ├── Query Parameters:
│   │   ├── dateFrom (datetime)
│   │   ├── dateTo (datetime)
│   │   ├── priceMin (decimal)
│   │   ├── priceMax (decimal)
│   │   ├── categories (comma-separated ids)
│   │   ├── duration (enum)
│   │   ├── location (string)
│   │   ├── minRating (int)
│   │   ├── page (int)
│   │   ├── pageSize (int)
│   │   └── sortBy (price_asc, price_desc, rating, newest)

Components:
├── TourListPage.razor
│   ├── FilterSidebar.razor
│   │   ├── DateRangePicker
│   │   ├── PriceRangeSlider
│   │   ├── CategoryCheckboxes
│   │   ├── DurationDropdown
│   │   └── ClearFiltersButton
│   ├── TourGrid.razor
│   │   └── TourCard.razor (multiple)
│   └── Pagination.razor
```

### 2.3 Listing Display Options
| Feature | Description |
|---------|-------------|
| **Grid View** | Card-based layout (default) |
| **List View** | Horizontal list with more details |
| **Map View** | (Future) Show tours on map |
| **Sorting** | Price, Rating, Popularity, Date |

---

## 3. Detailed Tour/Event Pages

### 3.1 Tour Information Display
| Section | Details |
|---------|---------|
| **Header** | Title, location, duration, rating |
| **Image Gallery** | Main image + thumbnail gallery (lightbox) |
| **Price Display** | Starting price, group discounts |
| **Quick Facts** | Duration, group size, difficulty, language |
| **Description** | Rich text description with HTML support |

#### Technical Implementation
```
Database Tables:
├── Tours
│   ├── Id (int, PK)
│   ├── Title (string, 200 chars)
│   ├── Slug (string, unique, URL-friendly)
│   ├── ShortDescription (string, 300 chars)
│   ├── FullDescription (text, HTML)
│   ├── CategoryId (FK)
│   ├── LocationId (FK)
│   ├── Duration (string, "3 hours", "2 days")
│   ├── DurationMinutes (int, for filtering)
│   ├── MaxGroupSize (int)
│   ├── MinGroupSize (int)
│   ├── DifficultyLevel (enum)
│   ├── Languages (string, comma-separated)
│   ├── BasePrice (decimal)
│   ├── IsActive (bool)
│   ├── IsFeatured (bool)
│   ├── AverageRating (decimal)
│   ├── TotalReviews (int)
│   ├── MetaTitle (string, SEO)
│   ├── MetaDescription (string, SEO)
│   ├── CreatedAt (datetime)
│   └── UpdatedAt (datetime)
```

### 3.2 Itinerary Section
| Feature | Description |
|---------|-------------|
| **Day-by-Day** | Multi-day tours show daily breakdown |
| **Timeline View** | Visual timeline with icons |
| **Inclusions** | What's included (meals, transport, etc.) |
| **Exclusions** | What's not included |
| **Requirements** | What to bring, physical requirements |

#### Technical Implementation
```
Database Tables:
├── TourItineraryItems
│   ├── Id (int, PK)
│   ├── TourId (FK)
│   ├── DayNumber (int)
│   ├── Title (string)
│   ├── Description (text)
│   ├── StartTime (time, nullable)
│   ├── EndTime (time, nullable)
│   ├── Location (string)
│   └── DisplayOrder (int)

├── TourInclusions
│   ├── Id (int, PK)
│   ├── TourId (FK)
│   ├── Description (string)
│   ├── IconClass (string)
│   └── IsInclusion (bool) // true=included, false=excluded
```

### 3.3 Photo Gallery
| Feature | Description |
|---------|-------------|
| **Main Image** | Large hero image |
| **Thumbnails** | 5-20 additional images |
| **Lightbox** | Full-screen gallery view |
| **Lazy Loading** | Performance optimization |

#### Technical Implementation
```
Database Tables:
├── TourImages
│   ├── Id (int, PK)
│   ├── TourId (FK)
│   ├── ImageUrl (string)
│   ├── ThumbnailUrl (string)
│   ├── AltText (string)
│   ├── IsPrimary (bool)
│   └── DisplayOrder (int)

Image Processing:
├── On upload, generate:
│   ├── Original (max 2000px)
│   ├── Large (1200px)
│   ├── Medium (600px)
│   └── Thumbnail (300px)
```

### 3.4 Pricing Display
| Feature | Description |
|---------|-------------|
| **Base Price** | Adult price per person |
| **Age-Based Pricing** | Adult, Child, Infant rates |
| **Group Discounts** | Tiered pricing for groups |
| **Seasonal Pricing** | Different rates by season |
| **Dynamic Display** | Price updates based on selection |

#### Technical Implementation
```
Database Tables:
├── TourPricing
│   ├── Id (int, PK)
│   ├── TourId (FK)
│   ├── PricingType (enum: Adult, Child, Infant)
│   ├── MinAge (int, nullable)
│   ├── MaxAge (int, nullable)
│   ├── Price (decimal)
│   └── IsActive (bool)

├── TourSeasonalPricing
│   ├── Id (int, PK)
│   ├── TourId (FK)
│   ├── SeasonName (string)
│   ├── StartDate (date)
│   ├── EndDate (date)
│   ├── PriceMultiplier (decimal) // e.g., 1.2 for 20% increase
│   └── IsActive (bool)

├── TourGroupDiscounts
│   ├── Id (int, PK)
│   ├── TourId (FK)
│   ├── MinGuests (int)
│   ├── MaxGuests (int)
│   ├── DiscountPercent (decimal)
│   └── IsActive (bool)
```

### 3.5 Available Dates Calendar
| Feature | Description |
|---------|-------------|
| **Calendar View** | Month view with available dates |
| **Availability Status** | Available, Limited, Sold Out |
| **Real-time Update** | Availability updates on selection |
| **Multiple Time Slots** | Support for multiple departures per day |

#### Technical Implementation
```
Database Tables:
├── TourSchedules
│   ├── Id (int, PK)
│   ├── TourId (FK)
│   ├── Date (date)
│   ├── StartTime (time)
│   ├── EndTime (time)
│   ├── TotalCapacity (int)
│   ├── BookedCapacity (int)
│   ├── Status (enum: Available, Limited, SoldOut, Cancelled)
│   ├── SpecialPrice (decimal, nullable) // Override default price
│   └── Notes (string, nullable)

API Endpoints:
├── GET /api/tours/{id}/availability?month={YYYY-MM}
│   └── Returns calendar data with availability status
```

---

## 4. Online Booking System

### 4.1 Booking Flow
```
Step 1: Date Selection
├── Select available date from calendar
├── Select time slot (if multiple)
└── Show price for selected date

Step 2: Guest Details
├── Number of adults
├── Number of children (with ages)
├── Number of infants
├── Calculate total price dynamically
└── Show group discount if applicable

Step 3: Customer Information
├── Lead guest details
│   ├── Full Name (required)
│   ├── Email (required, validated)
│   ├── Phone (required, with country code)
│   └── Country (dropdown)
├── Additional guests (names only)
├── Special requests (text area)
└── Pickup location (if applicable)

Step 4: Review & Payment
├── Booking summary
├── Terms & conditions checkbox
├── Cancellation policy display
└── Proceed to payment
```

### 4.2 Booking Data Model
```
Database Tables:
├── Bookings
│   ├── Id (int, PK)
│   ├── BookingReference (string, unique, e.g., "TRV-2024-001234")
│   ├── TourScheduleId (FK)
│   ├── CustomerId (FK)
│   ├── BookingDate (datetime)
│   ├── Status (enum: Pending, Confirmed, Cancelled, Completed, Refunded)
│   ├── Adults (int)
│   ├── Children (int)
│   ├── Infants (int)
│   ├── TotalGuests (int)
│   ├── SubTotal (decimal)
│   ├── DiscountAmount (decimal)
│   ├── TaxAmount (decimal)
│   ├── TotalAmount (decimal)
│   ├── Currency (string, "USD")
│   ├── SpecialRequests (text)
│   ├── PickupLocation (string, nullable)
│   ├── PaymentStatus (enum: Pending, Paid, Failed, Refunded)
│   ├── PaymentIntentId (string, Stripe)
│   ├── PaidAt (datetime, nullable)
│   ├── CancelledAt (datetime, nullable)
│   ├── CancellationReason (string, nullable)
│   ├── CreatedAt (datetime)
│   └── UpdatedAt (datetime)

├── BookingGuests
│   ├── Id (int, PK)
│   ├── BookingId (FK)
│   ├── GuestType (enum: Adult, Child, Infant)
│   ├── FullName (string)
│   ├── Age (int, nullable)
│   └── IsLeadGuest (bool)

├── Customers
│   ├── Id (int, PK)
│   ├── Email (string, unique)
│   ├── FullName (string)
│   ├── Phone (string)
│   ├── CountryCode (string)
│   ├── TotalBookings (int)
│   ├── TotalSpent (decimal)
│   ├── CreatedAt (datetime)
│   └── LastBookingAt (datetime)
```

### 4.3 Booking API Endpoints
```
POST /api/bookings/calculate
├── Input: TourScheduleId, Adults, Children, Infants
└── Output: Pricing breakdown with discounts

POST /api/bookings/create
├── Input: Full booking details
├── Validates availability
├── Creates pending booking
└── Output: Booking ID, Stripe Payment Intent

POST /api/bookings/{id}/confirm
├── Called after successful payment
└── Updates status to Confirmed

GET /api/bookings/{reference}
├── Retrieve booking by reference
└── Used for confirmation page

POST /api/bookings/{id}/cancel
├── Admin or customer cancellation
└── Triggers refund if applicable
```

---

## 5. Stripe Payment Integration

### 5.1 Payment Flow
```
1. Customer submits booking form
2. Backend creates Stripe PaymentIntent
3. Frontend loads Stripe Elements
4. Customer enters card details
5. Stripe processes payment
6. Webhook confirms payment
7. Booking status updated to Confirmed
8. Confirmation email/WhatsApp sent
```

### 5.2 Stripe Integration Components
| Component | Purpose |
|-----------|---------|
| **PaymentIntent API** | Create payment on backend |
| **Stripe Elements** | Secure card input UI |
| **Webhooks** | Payment status notifications |
| **Customer Portal** | Saved cards, receipts |

### 5.3 Supported Payment Methods
```
Card Payments:
├── Visa
├── Mastercard
├── American Express
├── Discover

Digital Wallets:
├── Apple Pay
├── Google Pay
├── Microsoft Pay

Regional (Future):
├── SEPA Direct Debit
├── iDEAL
├── Klarna
└── Afterpay
```

### 5.4 Payment Security
| Feature | Implementation |
|---------|----------------|
| **PCI Compliance** | Stripe Checkout/Elements (no card data on server) |
| **3D Secure** | Automatic SCA handling |
| **Fraud Detection** | Stripe Radar |
| **Idempotency** | Prevent duplicate charges |

### 5.5 Webhook Handlers
```
Webhook Events:
├── payment_intent.succeeded
│   └── Confirm booking, send notifications
├── payment_intent.payment_failed
│   └── Update booking status, notify customer
├── charge.refunded
│   └── Update booking to refunded status
└── charge.dispute.created
    └── Alert admin, hold booking
```

---

## 6. Booking Confirmation & Notifications

### 6.1 Confirmation Page
| Element | Description |
|---------|-------------|
| **Success Message** | "Booking Confirmed!" |
| **Booking Reference** | Prominent display |
| **Booking Summary** | Tour, date, guests, amount |
| **What's Next** | Instructions, what to expect |
| **Download Options** | PDF ticket, calendar invite |
| **Social Sharing** | Share on social media |
| **Related Tours** | Cross-sell recommendations |

### 6.2 Email Notifications
```
Transactional Emails:
├── Booking Confirmation
│   ├── Booking details
│   ├── Tour information
│   ├── Meeting point/instructions
│   ├── QR code for check-in
│   └── Cancellation policy
├── Payment Receipt
│   ├── Transaction details
│   └── Invoice/receipt PDF
├── Reminder (24h before)
│   ├── Tour reminder
│   └── What to bring
├── Post-Tour
│   ├── Thank you message
│   └── Review request
└── Cancellation Confirmation
    └── Refund details

Email Templates:
├── Responsive HTML design
├── Brand consistent
├── Mobile-friendly
└── Plain text fallback
```

### 6.3 WhatsApp Notifications
```
WhatsApp Messages:
├── Booking Confirmation
│   ├── "Your booking is confirmed!"
│   ├── Reference number
│   ├── Tour name & date
│   └── Link to full details
├── Reminder (24h before)
│   ├── Tour reminder
│   └── Meeting point
└── Custom Messages (Admin)
    └── Schedule changes, special info

Implementation:
├── Twilio WhatsApp Business API
├── Pre-approved message templates
├── Opt-in consent required
└── Fallback to SMS if WhatsApp unavailable
```

---

## 7. Admin Panel / CMS

### 7.1 Dashboard
| Widget | Information |
|--------|-------------|
| **Today's Bookings** | List of today's departures |
| **Revenue Summary** | Daily/Weekly/Monthly |
| **Pending Actions** | Unread inquiries, pending bookings |
| **Quick Stats** | Total bookings, revenue, customers |
| **Charts** | Booking trends, popular tours |

### 7.2 Tour Management
```
Tour CRUD Operations:
├── Create Tour
│   ├── Basic info form
│   ├── Rich text editor for description
│   ├── Image upload (drag & drop)
│   ├── Itinerary builder
│   ├── Pricing configuration
│   └── SEO settings
├── Edit Tour
│   └── Same as create with existing data
├── Delete/Archive Tour
│   └── Soft delete with confirmation
└── Duplicate Tour
    └── Clone existing tour

Schedule Management:
├── Calendar view of all schedules
├── Bulk schedule creation
│   ├── Date range selection
│   ├── Days of week
│   └── Time slots
├── Individual schedule editing
└── Capacity management
```

### 7.3 Booking Management
```
Booking List:
├── Filters: Status, Date range, Tour
├── Search: Reference, Customer name, Email
├── Bulk actions: Export, Send reminder
└── Quick view: Booking details popup

Booking Details:
├── Full booking information
├── Customer details
├── Payment history
├── Activity log
├── Actions: Confirm, Cancel, Refund, Resend email
└── Add notes
```

### 7.4 Pricing Management
```
Pricing Features:
├── Base price per tour
├── Age-based pricing tiers
├── Seasonal pricing rules
├── Group discounts
├── Promo codes (Future)
└── Dynamic pricing (Future)
```

### 7.5 Homepage Content Management
```
CMS Sections:
├── Hero Banners
│   ├── Image upload
│   ├── Text overlays
│   ├── CTA buttons
│   └── Scheduling
├── Featured Tours
│   ├── Manual selection
│   └── Auto-rotate option
├── Content Sections
│   ├── About section
│   ├── Why choose us
│   └── Testimonials
└── Footer content
```

### 7.6 Inquiry Management
```
Inquiry Features:
├── List all inquiries
├── Status: New, Read, Replied, Closed
├── Reply via email directly
├── Convert to booking
└── Assign to team member (Future)
```

---

## 8. Contact Form

### 8.1 Contact Form Fields
| Field | Type | Validation |
|-------|------|------------|
| Full Name | Text | Required, min 2 chars |
| Email | Email | Required, valid email |
| Phone | Tel | Optional, valid format |
| Subject | Dropdown | Predefined options |
| Tour Interest | Dropdown | Optional, tour selection |
| Message | Textarea | Required, min 20 chars |
| CAPTCHA | reCAPTCHA v3 | Spam prevention |

### 8.2 Contact Form Processing
```
On Submit:
├── Validate all fields
├── Check CAPTCHA score
├── Store in database
├── Send notification email to admin
├── Send confirmation email to user
└── Display success message

Database Table:
├── Inquiries
│   ├── Id (int, PK)
│   ├── FullName (string)
│   ├── Email (string)
│   ├── Phone (string, nullable)
│   ├── Subject (string)
│   ├── TourId (FK, nullable)
│   ├── Message (text)
│   ├── Status (enum)
│   ├── AdminNotes (text, nullable)
│   ├── RepliedAt (datetime, nullable)
│   ├── CreatedAt (datetime)
│   └── IPAddress (string)
```

---

## 9. SEO & Analytics

### 9.1 SEO Implementation
```
On-Page SEO:
├── Dynamic meta titles
│   └── "{Tour Name} | Company Name"
├── Meta descriptions
│   └── From tour short description
├── Canonical URLs
├── Open Graph tags
├── Twitter Card tags
├── Structured Data (Schema.org)
│   ├── TouristTrip
│   ├── Event
│   ├── AggregateRating
│   └── Organization
└── XML Sitemap
    └── Auto-generated, updated daily

Technical SEO:
├── Clean URL structure
│   └── /tours/paris-city-tour
├── Proper heading hierarchy
├── Image alt tags
├── Mobile-first indexing ready
├── Page speed optimization
└── robots.txt configuration
```

### 9.2 Google Analytics 4 Integration
```
Tracking Implementation:
├── Page views
├── Custom events
│   ├── tour_view
│   ├── booking_started
│   ├── booking_completed
│   ├── search_performed
│   └── filter_applied
├── E-commerce tracking
│   ├── view_item
│   ├── add_to_cart (booking)
│   └── purchase
└── User properties
    └── Customer type, country

Google Tag Manager:
├── Central tag management
├── Easy event tracking updates
└── Third-party integrations
```

---

## 10. Mobile Responsiveness & Performance

### 10.1 Responsive Design
```
Breakpoints:
├── Mobile: < 576px
├── Tablet: 576px - 992px
├── Desktop: > 992px

Mobile Optimizations:
├── Touch-friendly buttons (min 44px)
├── Simplified navigation (hamburger menu)
├── Optimized image sizes
├── Reduced content density
├── Bottom navigation for key actions
└── Swipe gestures for gallery
```

### 10.2 Performance Optimization
```
Page Speed:
├── Target: Lighthouse score > 90
├── Image optimization
│   ├── WebP format
│   ├── Lazy loading
│   └── Responsive images
├── Code optimization
│   ├── Minification
│   ├── Bundling
│   └── Tree shaking
├── Caching
│   ├── Browser caching
│   ├── CDN caching
│   └── Server-side caching
└── Core Web Vitals
    ├── LCP < 2.5s
    ├── FID < 100ms
    └── CLS < 0.1
```

---

## Summary Matrix

| Feature | Priority | Complexity | Dependencies |
|---------|----------|------------|--------------|
| Home Page | High | Medium | CMS |
| Tour Listing | High | Medium | Database |
| Tour Details | High | High | Images, Itinerary |
| Booking System | Critical | High | Payments, Notifications |
| Stripe Integration | Critical | Medium | Booking System |
| Notifications | High | Medium | Booking System |
| Admin Panel | Critical | High | All modules |
| Contact Form | Medium | Low | None |
| SEO Setup | Medium | Low | All pages |
| Responsive Design | High | Medium | All pages |
