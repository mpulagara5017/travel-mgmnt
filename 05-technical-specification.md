# Technical Specification - Tour & Event Management MVP

## Document Overview
This document provides complete technical specifications separated into three core sections:
- **Part A: Frontend Development**
- **Part B: Backend Development**
- **Part C: Database Design**

---

# PART A: FRONTEND DEVELOPMENT

## A.1 Technology Stack

| Technology | Version | Purpose |
|------------|---------|---------|
| **Blazor Server** | .NET 8 | UI Framework |
| **Razor Pages** | .NET 8 | Server-rendered pages |
| **Bootstrap 5** | 5.3.x | CSS Framework |
| **Alpine.js** | 3.x | Lightweight interactivity |
| **Chart.js** | 4.x | Admin dashboard charts |

### Alternative Stack (SPA - Future)
| Technology | Version | Purpose |
|------------|---------|---------|
| **Angular** | 17+ | SPA Framework |
| **TypeScript** | 5.x | Type-safe JavaScript |
| **Tailwind CSS** | 3.x | Utility-first CSS |
| **NgRx** | 17+ | State management |

---

## A.2 Project Structure

```
src/
└── TourManagement.Web/
    ├── wwwroot/
    │   ├── css/
    │   │   ├── site.css
    │   │   ├── booking.css
    │   │   └── admin.css
    │   ├── js/
    │   │   ├── site.js
    │   │   ├── booking-flow.js
    │   │   ├── image-gallery.js
    │   │   └── calendar-picker.js
    │   ├── images/
    │   └── lib/
    │       ├── bootstrap/
    │       └── alpine/
    │
    ├── Pages/                          # Public Pages
    │   ├── Index.cshtml                # Home page
    │   ├── Tours/
    │   │   ├── Index.cshtml            # Tour listing
    │   │   └── Details.cshtml          # Tour details
    │   ├── Booking/
    │   │   ├── Create.cshtml           # Booking flow
    │   │   ├── Payment.cshtml          # Payment page
    │   │   └── Confirmation.cshtml     # Confirmation
    │   ├── Contact.cshtml              # Contact form
    │   └── Shared/
    │       ├── _Layout.cshtml          # Main layout
    │       ├── _Header.cshtml          # Header partial
    │       ├── _Footer.cshtml          # Footer partial
    │       └── _TourCard.cshtml        # Reusable tour card
    │
    ├── Areas/
    │   └── Admin/                      # Admin Panel
    │       ├── Pages/
    │       │   ├── Index.cshtml        # Dashboard
    │       │   ├── Tours/
    │       │   │   ├── Index.cshtml    # Tour list
    │       │   │   ├── Create.cshtml   # Create tour
    │       │   │   └── Edit.cshtml     # Edit tour
    │       │   ├── Bookings/
    │       │   │   ├── Index.cshtml    # Booking list
    │       │   │   └── Details.cshtml  # Booking details
    │       │   ├── Schedules/
    │       │   │   └── Index.cshtml    # Calendar view
    │       │   ├── Content/
    │       │   │   ├── Banners.cshtml  # Banner management
    │       │   │   └── Pages.cshtml    # Static pages
    │       │   └── Inquiries/
    │       │       └── Index.cshtml    # Contact inquiries
    │       └── Shared/
    │           └── _AdminLayout.cshtml
    │
    └── Components/                     # Blazor Components
        ├── TourCard.razor
        ├── TourGrid.razor
        ├── FilterSidebar.razor
        ├── DatePicker.razor
        ├── PriceRangeSlider.razor
        ├── ImageGallery.razor
        ├── AvailabilityCalendar.razor
        ├── BookingForm.razor
        ├── GuestSelector.razor
        ├── PaymentForm.razor
        └── SearchAutocomplete.razor
```

---

## A.3 Page Specifications

### A.3.1 Home Page (Index.cshtml)

```
┌─────────────────────────────────────────────────────────────────┐
│                         HEADER                                   │
│  [Logo]              [Tours] [About] [Contact]        [Book Now] │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│                     HERO BANNER CAROUSEL                         │
│     ┌───────────────────────────────────────────────────────┐   │
│     │                                                         │   │
│     │           [Background Image with Overlay]              │   │
│     │                                                         │   │
│     │              "Explore Amazing Tours"                   │   │
│     │           "Discover your next adventure"               │   │
│     │                                                         │   │
│     │         [Book Now]     [View Tours]                    │   │
│     │                                                         │   │
│     │                    • ○ ○ ○ ○                            │   │
│     └───────────────────────────────────────────────────────┘   │
│                                                                   │
├─────────────────────────────────────────────────────────────────┤
│                     SEARCH BAR SECTION                           │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ [Where to?    ▼] [Date Range    ] [Guests ▼] [🔍 Search]   ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                   │
├─────────────────────────────────────────────────────────────────┤
│                     FEATURED TOURS                               │
│                  "Popular Experiences"                           │
│                                                                   │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐        │
│  │  [IMG]   │  │  [IMG]   │  │  [IMG]   │  │  [IMG]   │        │
│  │ Tour 1   │  │ Tour 2   │  │ Tour 3   │  │ Tour 4   │        │
│  │ ★★★★☆   │  │ ★★★★★   │  │ ★★★★☆   │  │ ★★★★★   │        │
│  │ From $99 │  │ From $149│  │ From $79 │  │ From $199│        │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘        │
│                                                                   │
│                      [View All Tours →]                          │
│                                                                   │
├─────────────────────────────────────────────────────────────────┤
│                    WHY CHOOSE US                                 │
│                                                                   │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │     🏆       │  │     💰       │  │     ✓        │          │
│  │ Best Price   │  │ Easy Booking │  │ 24/7 Support │          │
│  │ Guarantee    │  │ Process      │  │ Available    │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
│                                                                   │
├─────────────────────────────────────────────────────────────────┤
│                    TESTIMONIALS                                  │
│                                                                   │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │  "Amazing experience! Highly recommended."                   ││
│  │                    - John D., USA    ★★★★★                 ││
│  └─────────────────────────────────────────────────────────────┘│
│                        ← ○ ○ ○ →                                 │
│                                                                   │
├─────────────────────────────────────────────────────────────────┤
│                       NEWSLETTER                                 │
│         "Subscribe for exclusive deals and updates"             │
│  ┌─────────────────────────────────────┐ ┌───────────────┐      │
│  │ Enter your email...                  │ │  Subscribe    │      │
│  └─────────────────────────────────────┘ └───────────────┘      │
│                                                                   │
├─────────────────────────────────────────────────────────────────┤
│                         FOOTER                                   │
│  [Logo]   Quick Links    Contact Us     Follow Us               │
│           Tours          email@...      [FB] [IG] [TW]          │
│           About          +1 234 567     © 2024 Company          │
│           Contact                                                │
└─────────────────────────────────────────────────────────────────┘
```

**Components Used:**
- `HeroBannerCarousel.razor`
- `SearchBar.razor`
- `FeaturedTours.razor` → `TourCard.razor`
- `WhyChooseUs.razor`
- `TestimonialCarousel.razor`
- `NewsletterSignup.razor`

---

### A.3.2 Tour Listing Page (Tours/Index.cshtml)

```
┌─────────────────────────────────────────────────────────────────┐
│                         HEADER                                   │
├─────────────────────────────────────────────────────────────────┤
│                      BREADCRUMB                                  │
│  Home > Tours                                                    │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  FILTER SIDEBAR              TOUR LISTINGS                       │
│  ┌──────────────┐           ┌─────────────────────────────────┐ │
│  │              │           │ Showing 24 tours                 │ │
│  │ SEARCH       │           │ Sort: [Recommended ▼] [Grid][List]│ │
│  │ [_________]  │           └─────────────────────────────────┘ │
│  │              │                                                │
│  │ CATEGORIES   │           ┌─────────┐ ┌─────────┐ ┌─────────┐│
│  │ ☑ Tours     │           │  [IMG]  │ │  [IMG]  │ │  [IMG]  ││
│  │ ☐ Events    │           │ Tour 1  │ │ Tour 2  │ │ Tour 3  ││
│  │ ☐ Activities│           │ ★★★★☆  │ │ ★★★★★  │ │ ★★★★☆  ││
│  │              │           │ 3 hours │ │ Full day│ │ 2 days  ││
│  │ PRICE RANGE  │           │ $99     │ │ $149    │ │ $299    ││
│  │ $0 ═══●═══ $500│         │[Details]│ │[Details]│ │[Details]││
│  │ Min: $0      │           └─────────┘ └─────────┘ └─────────┘│
│  │ Max: $500    │                                                │
│  │              │           ┌─────────┐ ┌─────────┐ ┌─────────┐│
│  │ DATE RANGE   │           │  [IMG]  │ │  [IMG]  │ │  [IMG]  ││
│  │ [From Date]  │           │ Tour 4  │ │ Tour 5  │ │ Tour 6  ││
│  │ [To Date]    │           │ ★★★★★  │ │ ★★★☆☆  │ │ ★★★★☆  ││
│  │              │           │ Half day│ │ 5 hours │ │ 3 days  ││
│  │ DURATION     │           │ $79     │ │ $129    │ │ $449    ││
│  │ ○ Half-day   │           │[Details]│ │[Details]│ │[Details]││
│  │ ○ Full-day   │           └─────────┘ └─────────┘ └─────────┘│
│  │ ○ Multi-day  │                                                │
│  │              │           ┌─────────────────────────────────┐ │
│  │ RATING       │           │       PAGINATION                 │ │
│  │ ★★★★★ (45)   │           │   ← 1 2 3 4 5 ... 10 →         │ │
│  │ ★★★★☆ (32)   │           └─────────────────────────────────┘ │
│  │ ★★★☆☆ (12)   │                                                │
│  │              │                                                │
│  │ [Clear All]  │                                                │
│  └──────────────┘                                                │
│                                                                   │
├─────────────────────────────────────────────────────────────────┤
│                         FOOTER                                   │
└─────────────────────────────────────────────────────────────────┘
```

**Components Used:**
- `FilterSidebar.razor`
  - `SearchInput.razor`
  - `CategoryFilter.razor`
  - `PriceRangeSlider.razor`
  - `DateRangePicker.razor`
  - `DurationFilter.razor`
  - `RatingFilter.razor`
- `TourGrid.razor` → `TourCard.razor`
- `Pagination.razor`
- `SortDropdown.razor`

---

### A.3.3 Tour Details Page (Tours/Details.cshtml)

```
┌─────────────────────────────────────────────────────────────────┐
│                         HEADER                                   │
├─────────────────────────────────────────────────────────────────┤
│  Home > Tours > Paris City Walking Tour                         │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │                                                               ││
│  │                    MAIN IMAGE                                ││
│  │                                                               ││
│  │                                                               ││
│  └─────────────────────────────────────────────────────────────┘│
│  ┌─────┐ ┌─────┐ ┌─────┐ ┌─────┐ ┌─────┐ ┌─────┐              │
│  │thumb│ │thumb│ │thumb│ │thumb│ │thumb│ │thumb│              │
│  └─────┘ └─────┘ └─────┘ └─────┘ └─────┘ └─────┘              │
│                                                                   │
├───────────────────────────────────┬─────────────────────────────┤
│                                   │                               │
│  Paris City Walking Tour          │    BOOKING WIDGET            │
│  ★★★★☆ (128 reviews)             │  ┌───────────────────────┐   │
│  📍 Paris, France                 │  │ From $99 per person   │   │
│                                   │  │                       │   │
│  ┌─────────────────────────────┐ │  │ Select Date:          │   │
│  │ 🕐 3 hours   👥 Max 15     │ │  │ ┌───────────────────┐ │   │
│  │ 🗣️ English   ⭐ Bestseller │ │  │ │ [Calendar]        │ │   │
│  └─────────────────────────────┘ │  │ └───────────────────┘ │   │
│                                   │  │                       │   │
│  DESCRIPTION                      │  │ Guests:               │   │
│  ─────────────                    │  │ Adults:    [- 2 +]    │   │
│  Discover the magic of Paris on   │  │ Children:  [- 0 +]    │   │
│  this intimate walking tour...    │  │                       │   │
│                                   │  │ Total: $198           │   │
│  [Read More]                      │  │                       │   │
│                                   │  │ [Check Availability]  │   │
│  ITINERARY                        │  │                       │   │
│  ─────────                        │  │ ✓ Free cancellation   │   │
│  ● 09:00 - Meet at Eiffel Tower  │  │ ✓ Instant confirmation│   │
│  ● 10:00 - Walk to Trocadéro     │  └───────────────────────┘   │
│  ● 11:00 - Visit Arc de Triomphe │                               │
│  ● 12:00 - End at Champs-Élysées │                               │
│                                   │                               │
│  WHAT'S INCLUDED                  │                               │
│  ────────────────                 │                               │
│  ✓ Professional guide            │                               │
│  ✓ Small group experience        │                               │
│  ✗ Food and drinks               │                               │
│  ✗ Hotel pickup                  │                               │
│                                   │                               │
│  REVIEWS                          │                               │
│  ───────                          │                               │
│  ┌─────────────────────────────┐ │                               │
│  │ ★★★★★  "Amazing tour!"      │ │                               │
│  │ John D. - Jan 2024          │ │                               │
│  │ The guide was fantastic...  │ │                               │
│  └─────────────────────────────┘ │                               │
│  [Load More Reviews]              │                               │
│                                   │                               │
├───────────────────────────────────┴─────────────────────────────┤
│                      RELATED TOURS                               │
│  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐              │
│  │ Tour 1  │ │ Tour 2  │ │ Tour 3  │ │ Tour 4  │              │
│  └─────────┘ └─────────┘ └─────────┘ └─────────┘              │
│                                                                   │
├─────────────────────────────────────────────────────────────────┤
│                         FOOTER                                   │
└─────────────────────────────────────────────────────────────────┘
```

**Components Used:**
- `ImageGallery.razor`
- `TourQuickFacts.razor`
- `ItineraryTimeline.razor`
- `InclusionsList.razor`
- `BookingWidget.razor`
  - `AvailabilityCalendar.razor`
  - `GuestSelector.razor`
  - `PriceCalculator.razor`
- `ReviewsList.razor`
- `RelatedTours.razor`

---

### A.3.4 Booking Flow (Booking/Create.cshtml)

```
STEP INDICATOR
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
[1. Select Date ✓] → [2. Guest Details ●] → [3. Your Info] → [4. Payment]
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

┌─────────────────────────────────────────────────────────────────┐
│                                                                   │
│   STEP 1: SELECT DATE & TIME                                     │
│   ┌─────────────────────────────────────────────────────────┐   │
│   │         << January 2024 >>                               │   │
│   │   Mon  Tue  Wed  Thu  Fri  Sat  Sun                     │   │
│   │    1    2    3    4    5   [6]   7                      │   │
│   │    8    9   10   11   12   13   14                      │   │
│   │   15   16   17   18   19   20   21                      │   │
│   │   22   23   24   25   26   27   28                      │   │
│   │   29   30   31                                          │   │
│   │                                                          │   │
│   │   [6] = Selected    Gray = Unavailable                  │   │
│   └─────────────────────────────────────────────────────────┘   │
│                                                                   │
│   Available Times for Jan 6, 2024:                              │
│   ○ 09:00 AM - 12:00 PM (15 spots left)                        │
│   ● 02:00 PM - 05:00 PM (8 spots left)  ← Selected             │
│                                                                   │
│                                      [Continue →]               │
│                                                                   │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│   STEP 2: GUEST DETAILS                                         │
│   ┌─────────────────────────────────────────────────────────┐   │
│   │                                                          │   │
│   │   Adults (18+)        [-]  2  [+]      $99 x 2 = $198   │   │
│   │   Children (3-17)     [-]  1  [+]      $49 x 1 = $49    │   │
│   │   Infants (0-2)       [-]  0  [+]      Free             │   │
│   │                                                          │   │
│   │   ─────────────────────────────────                     │   │
│   │   Subtotal:                              $247           │   │
│   │   Group Discount (10%):                  -$24.70        │   │
│   │   ─────────────────────────────────                     │   │
│   │   Total:                                 $222.30        │   │
│   │                                                          │   │
│   └─────────────────────────────────────────────────────────┘   │
│                                                                   │
│                         [← Back]  [Continue →]                  │
│                                                                   │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│   STEP 3: YOUR INFORMATION                                      │
│   ┌─────────────────────────────────────────────────────────┐   │
│   │                                                          │   │
│   │   Lead Guest Details                                    │   │
│   │   Full Name *         [________________________]        │   │
│   │   Email *             [________________________]        │   │
│   │   Phone *             [+1 ▼] [__________________]       │   │
│   │   Country *           [Select Country        ▼]        │   │
│   │                                                          │   │
│   │   Additional Guest Names (Optional)                     │   │
│   │   Guest 2             [________________________]        │   │
│   │   Guest 3             [________________________]        │   │
│   │                                                          │   │
│   │   Special Requests                                      │   │
│   │   ┌────────────────────────────────────────────────┐   │   │
│   │   │                                                  │   │   │
│   │   └────────────────────────────────────────────────┘   │   │
│   │                                                          │   │
│   │   ☑ I agree to the Terms and Conditions                │   │
│   │   ☑ Send me booking updates via WhatsApp               │   │
│   │                                                          │   │
│   └─────────────────────────────────────────────────────────┘   │
│                                                                   │
│                         [← Back]  [Proceed to Payment →]        │
│                                                                   │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│   STEP 4: PAYMENT                                               │
│   ┌───────────────────────────┬─────────────────────────────┐   │
│   │                           │                               │   │
│   │   Payment Method          │   Order Summary              │   │
│   │                           │   ─────────────              │   │
│   │   ○ Credit/Debit Card     │   Paris Walking Tour        │   │
│   │   ○ Apple Pay             │   Jan 6, 2024 - 2:00 PM     │   │
│   │   ○ Google Pay            │   2 Adults, 1 Child         │   │
│   │                           │                               │   │
│   │   Card Details            │   Subtotal:      $247.00    │   │
│   │   ┌───────────────────┐   │   Discount:      -$24.70    │   │
│   │   │ [Stripe Elements] │   │   ───────────────────────   │   │
│   │   │                   │   │   Total:         $222.30    │   │
│   │   │ Card Number       │   │                               │   │
│   │   │ MM/YY   CVC       │   │   ✓ Secure payment          │   │
│   │   │                   │   │   ✓ Free cancellation       │   │
│   │   └───────────────────┘   │                               │   │
│   │                           │                               │   │
│   │   [← Back]  [Pay $222.30] │                               │   │
│   │                           │                               │   │
│   └───────────────────────────┴─────────────────────────────┘   │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘
```

**Components Used:**
- `BookingStepIndicator.razor`
- `AvailabilityCalendar.razor`
- `TimeSlotPicker.razor`
- `GuestSelector.razor`
- `PriceBreakdown.razor`
- `CustomerDetailsForm.razor`
- `StripePaymentForm.razor`
- `OrderSummary.razor`

---

### A.3.5 Confirmation Page (Booking/Confirmation.cshtml)

```
┌─────────────────────────────────────────────────────────────────┐
│                         HEADER                                   │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│                          ✓                                       │
│                    Booking Confirmed!                            │
│                                                                   │
│              Booking Reference: TRV-2024-001234                 │
│                                                                   │
│   ┌─────────────────────────────────────────────────────────┐   │
│   │                                                          │   │
│   │   Paris City Walking Tour                               │   │
│   │   ─────────────────────────                             │   │
│   │   📅  Saturday, January 6, 2024                         │   │
│   │   🕐  2:00 PM - 5:00 PM                                 │   │
│   │   👥  2 Adults, 1 Child                                 │   │
│   │   💰  Total Paid: $222.30                               │   │
│   │                                                          │   │
│   │   Meeting Point:                                        │   │
│   │   Eiffel Tower - South Entrance                        │   │
│   │   [View on Map]                                         │   │
│   │                                                          │   │
│   └─────────────────────────────────────────────────────────┘   │
│                                                                   │
│   What's Next?                                                   │
│   ─────────────                                                  │
│   ✓ Confirmation email sent to john@example.com                 │
│   ✓ WhatsApp notification sent to +1 234 567 8900              │
│   • You'll receive a reminder 24 hours before                   │
│   • Bring comfortable walking shoes                             │
│                                                                   │
│   ┌────────────────┐  ┌────────────────┐  ┌────────────────┐   │
│   │ 📄 Download    │  │ 📅 Add to      │  │ 📤 Share       │   │
│   │    PDF Ticket  │  │    Calendar    │  │    Booking     │   │
│   └────────────────┘  └────────────────┘  └────────────────┘   │
│                                                                   │
│                      [Browse More Tours]                        │
│                                                                   │
├─────────────────────────────────────────────────────────────────┤
│                      YOU MIGHT ALSO LIKE                        │
│  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐              │
│  │ Tour 1  │ │ Tour 2  │ │ Tour 3  │ │ Tour 4  │              │
│  └─────────┘ └─────────┘ └─────────┘ └─────────┘              │
│                                                                   │
├─────────────────────────────────────────────────────────────────┤
│                         FOOTER                                   │
└─────────────────────────────────────────────────────────────────┘
```

---

### A.3.6 Admin Dashboard (Admin/Index.cshtml)

```
┌─────────────────────────────────────────────────────────────────┐
│  [Logo] Tour Management Admin              [John] [Logout]      │
├───────────────┬─────────────────────────────────────────────────┤
│               │                                                   │
│  NAVIGATION   │   DASHBOARD                                      │
│               │   ─────────                                       │
│  📊 Dashboard │                                                   │
│  🗺️ Tours    │   ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐│
│  📅 Schedules │   │ Today's │ │ This    │ │ Total   │ │ Pending ││
│  📋 Bookings  │   │Bookings │ │ Week's  │ │ Revenue │ │ Inquiries│
│  💰 Pricing   │   │         │ │ Revenue │ │ (Month) │ │         ││
│  📝 Content   │   │   12    │ │ $4,580  │ │ $18,420 │ │   5     ││
│  📨 Inquiries │   │  ↑ 20%  │ │  ↑ 15%  │ │  ↑ 8%   │ │         ││
│  ⚙️ Settings  │   └─────────┘ └─────────┘ └─────────┘ └─────────┘│
│               │                                                   │
│               │   TODAY'S DEPARTURES                             │
│               │   ┌───────────────────────────────────────────┐ │
│               │   │ Time   │ Tour          │ Guests │ Status  │ │
│               │   ├────────┼───────────────┼────────┼─────────┤ │
│               │   │ 09:00  │ Paris Walk    │ 8      │ ● Ready │ │
│               │   │ 10:30  │ Museum Tour   │ 12     │ ● Ready │ │
│               │   │ 14:00  │ City Tour     │ 6      │ ○ Pending│ │
│               │   │ 15:00  │ Wine Tasting  │ 10     │ ● Ready │ │
│               │   └───────────────────────────────────────────┘ │
│               │                                                   │
│               │   REVENUE CHART                                  │
│               │   ┌───────────────────────────────────────────┐ │
│               │   │     📈                                     │ │
│               │   │   ╱  ╲    ╱╲                              │ │
│               │   │  ╱    ╲  ╱  ╲                             │ │
│               │   │ ╱      ╲╱    ╲                            │ │
│               │   │╱               ╲                          │ │
│               │   │ Jan Feb Mar Apr May Jun                   │ │
│               │   └───────────────────────────────────────────┘ │
│               │                                                   │
│               │   RECENT BOOKINGS                                │
│               │   ┌───────────────────────────────────────────┐ │
│               │   │ TRV-001234 │ Paris Tour │ $222 │ Confirmed│ │
│               │   │ TRV-001233 │ Wine Tour  │ $340 │ Confirmed│ │
│               │   │ TRV-001232 │ City Walk  │ $156 │ Pending  │ │
│               │   └───────────────────────────────────────────┘ │
│               │   [View All Bookings →]                         │
│               │                                                   │
└───────────────┴─────────────────────────────────────────────────┘
```

---

## A.4 Component Specifications

### A.4.1 TourCard.razor
```csharp
@* Parameters *@
[Parameter] public TourDto Tour { get; set; }
[Parameter] public bool ShowQuickBook { get; set; } = false;

@* Rendered Output *@
<div class="tour-card">
    <div class="tour-image">
        <img src="@Tour.PrimaryImageUrl" alt="@Tour.Title" loading="lazy" />
        @if (Tour.IsFeatured)
        {
            <span class="badge-featured">Featured</span>
        }
    </div>
    <div class="tour-content">
        <h3 class="tour-title">@Tour.Title</h3>
        <div class="tour-rating">
            <StarRating Value="@Tour.AverageRating" />
            <span>(@Tour.TotalReviews reviews)</span>
        </div>
        <div class="tour-meta">
            <span><i class="bi bi-clock"></i> @Tour.Duration</span>
            <span><i class="bi bi-geo-alt"></i> @Tour.Location</span>
        </div>
        <div class="tour-price">
            <span class="from-label">From</span>
            <span class="price">$@Tour.BasePrice</span>
            <span class="per-person">per person</span>
        </div>
        <a href="/tours/@Tour.Slug" class="btn btn-primary">View Details</a>
    </div>
</div>
```

### A.4.2 AvailabilityCalendar.razor
```csharp
@* Parameters *@
[Parameter] public int TourId { get; set; }
[Parameter] public EventCallback<DateTime> OnDateSelected { get; set; }
[Parameter] public DateTime? SelectedDate { get; set; }

@* State *@
private DateTime CurrentMonth = DateTime.Today;
private List<TourScheduleDto> Schedules = new();
private bool IsLoading = true;

@* Methods *@
private async Task LoadMonth(DateTime month);
private string GetDayClass(DateTime date);
private async Task SelectDate(DateTime date);
private void PreviousMonth();
private void NextMonth();
```

### A.4.3 GuestSelector.razor
```csharp
@* Parameters *@
[Parameter] public GuestSelection Value { get; set; }
[Parameter] public EventCallback<GuestSelection> ValueChanged { get; set; }
[Parameter] public TourPricingDto Pricing { get; set; }
[Parameter] public int MaxCapacity { get; set; }

@* Model *@
public class GuestSelection
{
    public int Adults { get; set; } = 2;
    public int Children { get; set; } = 0;
    public int Infants { get; set; } = 0;
    public List<int> ChildAges { get; set; } = new();
    public int TotalGuests => Adults + Children + Infants;
}
```

### A.4.4 PriceBreakdown.razor
```csharp
@* Parameters *@
[Parameter] public BookingCalculationDto Calculation { get; set; }

@* Display *@
- Adult price × quantity
- Child price × quantity
- Infant (free)
- Subtotal
- Group discount (if applicable)
- Seasonal adjustment (if applicable)
- Total
```

---

## A.5 JavaScript Modules

### A.5.1 booking-flow.js
```javascript
// Booking Flow State Management
const BookingFlow = {
    state: {
        step: 1,
        tourId: null,
        scheduleId: null,
        selectedDate: null,
        selectedTime: null,
        guests: { adults: 2, children: 0, infants: 0 },
        customerInfo: {},
        pricing: null
    },

    init(tourId) { /* Initialize booking */ },
    nextStep() { /* Move to next step */ },
    prevStep() { /* Move to previous step */ },
    updateGuests(type, delta) { /* Update guest count */ },
    calculatePrice() { /* Call API to calculate price */ },
    validateStep(step) { /* Validate current step */ },
    submitBooking() { /* Submit booking to API */ }
};
```

### A.5.2 image-gallery.js
```javascript
// Image Gallery with Lightbox
const ImageGallery = {
    init(containerId) { /* Initialize gallery */ },
    openLightbox(index) { /* Open fullscreen view */ },
    closeLightbox() { /* Close fullscreen view */ },
    navigate(direction) { /* Next/Previous image */ },
    handleKeyboard(event) { /* Keyboard navigation */ }
};
```

### A.5.3 calendar-picker.js
```javascript
// Availability Calendar
const CalendarPicker = {
    init(elementId, options) { /* Initialize calendar */ },
    loadMonth(year, month) { /* Load availability data */ },
    selectDate(date) { /* Handle date selection */ },
    renderCalendar() { /* Render calendar UI */ },
    updateAvailability(data) { /* Update availability display */ }
};
```

---

## A.6 CSS Architecture

### File Structure
```
css/
├── site.css                    # Main stylesheet
│   ├── Variables & Tokens
│   ├── Base Styles
│   ├── Typography
│   ├── Layout
│   └── Utilities
│
├── components/
│   ├── _tour-card.css
│   ├── _calendar.css
│   ├── _gallery.css
│   ├── _booking-form.css
│   └── _filters.css
│
├── pages/
│   ├── _home.css
│   ├── _tour-listing.css
│   ├── _tour-details.css
│   └── _booking.css
│
└── admin/
    ├── admin.css
    ├── _dashboard.css
    └── _forms.css
```

### CSS Variables
```css
:root {
    /* Colors */
    --color-primary: #2563eb;
    --color-primary-dark: #1d4ed8;
    --color-secondary: #64748b;
    --color-success: #22c55e;
    --color-warning: #f59e0b;
    --color-danger: #ef4444;

    /* Typography */
    --font-family: 'Inter', sans-serif;
    --font-size-base: 1rem;
    --font-size-lg: 1.125rem;
    --font-size-xl: 1.25rem;
    --font-size-2xl: 1.5rem;

    /* Spacing */
    --spacing-xs: 0.25rem;
    --spacing-sm: 0.5rem;
    --spacing-md: 1rem;
    --spacing-lg: 1.5rem;
    --spacing-xl: 2rem;

    /* Border Radius */
    --radius-sm: 0.25rem;
    --radius-md: 0.5rem;
    --radius-lg: 1rem;

    /* Shadows */
    --shadow-sm: 0 1px 2px rgba(0,0,0,0.05);
    --shadow-md: 0 4px 6px rgba(0,0,0,0.1);
    --shadow-lg: 0 10px 15px rgba(0,0,0,0.1);
}
```

---

## A.7 Responsive Breakpoints

```css
/* Mobile First Approach */

/* Small devices (phones, 576px and up) */
@media (min-width: 576px) { }

/* Medium devices (tablets, 768px and up) */
@media (min-width: 768px) { }

/* Large devices (desktops, 992px and up) */
@media (min-width: 992px) { }

/* Extra large devices (large desktops, 1200px and up) */
@media (min-width: 1200px) { }
```

### Mobile-Specific Adaptations
| Component | Mobile Behavior |
|-----------|----------------|
| Navigation | Hamburger menu |
| Tour Grid | Single column |
| Filter Sidebar | Bottom sheet / Modal |
| Booking Widget | Full-width sticky bottom |
| Calendar | Touch-friendly, swipe navigation |
| Gallery | Swipe gestures |

---

# PART B: BACKEND DEVELOPMENT

## B.1 Technology Stack

| Technology | Version | Purpose |
|------------|---------|---------|
| **ASP.NET Core** | 8.0 LTS | Web API Framework |
| **C#** | 12 | Primary Language |
| **Entity Framework Core** | 8.0 | ORM |
| **ASP.NET Core Identity** | 8.0 | Authentication |
| **FluentValidation** | 11.x | Input Validation |
| **AutoMapper** | 13.x | Object Mapping |
| **Serilog** | 3.x | Logging |
| **MediatR** | 12.x | CQRS Pattern |

---

## B.2 Solution Structure

```
src/
├── TourManagement.Domain/              # Domain Layer
│   ├── Entities/
│   │   ├── Tour.cs
│   │   ├── TourSchedule.cs
│   │   ├── TourImage.cs
│   │   ├── TourItinerary.cs
│   │   ├── TourPricing.cs
│   │   ├── Booking.cs
│   │   ├── BookingGuest.cs
│   │   ├── Customer.cs
│   │   ├── Payment.cs
│   │   ├── Category.cs
│   │   ├── Location.cs
│   │   ├── HeroBanner.cs
│   │   └── Inquiry.cs
│   ├── Enums/
│   │   ├── BookingStatus.cs
│   │   ├── PaymentStatus.cs
│   │   ├── DifficultyLevel.cs
│   │   └── ScheduleStatus.cs
│   ├── ValueObjects/
│   │   ├── Money.cs
│   │   └── DateRange.cs
│   └── Interfaces/
│       ├── IRepository.cs
│       └── IUnitOfWork.cs
│
├── TourManagement.Application/          # Application Layer
│   ├── Common/
│   │   ├── Interfaces/
│   │   │   ├── IEmailService.cs
│   │   │   ├── IWhatsAppService.cs
│   │   │   ├── IPaymentService.cs
│   │   │   ├── IFileStorageService.cs
│   │   │   └── ICacheService.cs
│   │   ├── Mappings/
│   │   │   └── MappingProfile.cs
│   │   ├── Behaviors/
│   │   │   ├── ValidationBehavior.cs
│   │   │   └── LoggingBehavior.cs
│   │   └── Exceptions/
│   │       ├── ValidationException.cs
│   │       └── NotFoundException.cs
│   │
│   ├── Tours/
│   │   ├── Queries/
│   │   │   ├── GetToursList/
│   │   │   │   ├── GetToursListQuery.cs
│   │   │   │   ├── GetToursListQueryHandler.cs
│   │   │   │   └── TourListDto.cs
│   │   │   ├── GetTourDetails/
│   │   │   ├── GetFeaturedTours/
│   │   │   ├── GetTourAvailability/
│   │   │   └── SearchTours/
│   │   └── Commands/
│   │       ├── CreateTour/
│   │       ├── UpdateTour/
│   │       ├── DeleteTour/
│   │       └── UpdateTourSchedule/
│   │
│   ├── Bookings/
│   │   ├── Queries/
│   │   │   ├── GetBookingDetails/
│   │   │   ├── GetBookingsByDate/
│   │   │   └── CalculateBookingPrice/
│   │   └── Commands/
│   │       ├── CreateBooking/
│   │       ├── ConfirmBooking/
│   │       ├── CancelBooking/
│   │       └── RefundBooking/
│   │
│   ├── Payments/
│   │   ├── Commands/
│   │   │   ├── CreatePaymentIntent/
│   │   │   └── ProcessWebhook/
│   │   └── Events/
│   │       ├── PaymentSucceeded/
│   │       └── PaymentFailed/
│   │
│   ├── Notifications/
│   │   └── Commands/
│   │       ├── SendBookingConfirmation/
│   │       ├── SendPaymentReceipt/
│   │       └── SendBookingReminder/
│   │
│   └── Content/
│       ├── Queries/
│       │   ├── GetHomepageContent/
│       │   └── GetHeroBanners/
│       └── Commands/
│           ├── UpdateHeroBanner/
│           └── UpdateFeaturedTours/
│
├── TourManagement.Infrastructure/       # Infrastructure Layer
│   ├── Persistence/
│   │   ├── ApplicationDbContext.cs
│   │   ├── Configurations/
│   │   │   ├── TourConfiguration.cs
│   │   │   ├── BookingConfiguration.cs
│   │   │   └── ... (other configurations)
│   │   ├── Repositories/
│   │   │   ├── TourRepository.cs
│   │   │   ├── BookingRepository.cs
│   │   │   └── GenericRepository.cs
│   │   ├── Migrations/
│   │   └── Seed/
│   │       └── DataSeeder.cs
│   │
│   ├── Services/
│   │   ├── EmailService.cs
│   │   ├── WhatsAppService.cs
│   │   ├── StripePaymentService.cs
│   │   ├── AzureBlobStorageService.cs
│   │   └── RedisCacheService.cs
│   │
│   ├── Identity/
│   │   └── IdentityService.cs
│   │
│   └── DependencyInjection.cs
│
├── TourManagement.API/                  # API Layer
│   ├── Controllers/
│   │   ├── ToursController.cs
│   │   ├── BookingsController.cs
│   │   ├── PaymentsController.cs
│   │   ├── ContentController.cs
│   │   ├── InquiriesController.cs
│   │   └── WebhooksController.cs
│   │
│   ├── Middleware/
│   │   ├── ExceptionHandlingMiddleware.cs
│   │   └── RequestLoggingMiddleware.cs
│   │
│   ├── Filters/
│   │   └── ApiExceptionFilterAttribute.cs
│   │
│   └── Program.cs
│
└── TourManagement.Web/                  # Web Layer (Razor/Blazor)
    ├── Pages/
    ├── Areas/Admin/
    ├── Components/
    └── Program.cs

tests/
├── TourManagement.UnitTests/
├── TourManagement.IntegrationTests/
└── TourManagement.FunctionalTests/
```

---

## B.3 API Endpoints

### B.3.1 Tours API

```
GET    /api/tours                    # Get tours list (with filters)
GET    /api/tours/featured           # Get featured tours
GET    /api/tours/search?q={query}   # Search tours
GET    /api/tours/{id}               # Get tour details
GET    /api/tours/{slug}             # Get tour by slug
GET    /api/tours/{id}/availability  # Get availability calendar
GET    /api/tours/{id}/reviews       # Get tour reviews

# Admin endpoints
POST   /api/admin/tours              # Create tour
PUT    /api/admin/tours/{id}         # Update tour
DELETE /api/admin/tours/{id}         # Delete tour
POST   /api/admin/tours/{id}/images  # Upload images
DELETE /api/admin/tours/{id}/images/{imageId}  # Delete image
```

### B.3.2 Bookings API

```
POST   /api/bookings/calculate       # Calculate booking price
POST   /api/bookings                 # Create booking
GET    /api/bookings/{reference}     # Get booking by reference
POST   /api/bookings/{id}/confirm    # Confirm booking (after payment)
POST   /api/bookings/{id}/cancel     # Cancel booking

# Admin endpoints
GET    /api/admin/bookings           # Get all bookings (paginated)
GET    /api/admin/bookings/{id}      # Get booking details
PUT    /api/admin/bookings/{id}      # Update booking
POST   /api/admin/bookings/{id}/refund  # Process refund
```

### B.3.3 Payments API

```
POST   /api/payments/create-intent   # Create Stripe PaymentIntent
POST   /api/webhooks/stripe          # Stripe webhook handler
```

### B.3.4 Content API

```
GET    /api/content/homepage         # Get homepage content
GET    /api/content/banners          # Get hero banners

# Admin endpoints
PUT    /api/admin/content/banners/{id}     # Update banner
POST   /api/admin/content/banners          # Create banner
DELETE /api/admin/content/banners/{id}     # Delete banner
PUT    /api/admin/content/featured-tours   # Update featured tours
```

### B.3.5 Inquiries API

```
POST   /api/inquiries                # Submit contact form

# Admin endpoints
GET    /api/admin/inquiries          # Get all inquiries
GET    /api/admin/inquiries/{id}     # Get inquiry details
PUT    /api/admin/inquiries/{id}     # Update inquiry status
POST   /api/admin/inquiries/{id}/reply  # Reply to inquiry
```

---

## B.4 Service Implementations

### B.4.1 TourService
```csharp
public interface ITourService
{
    Task<PagedResult<TourListDto>> GetToursAsync(TourFilterRequest filter);
    Task<TourDetailsDto> GetTourByIdAsync(int id);
    Task<TourDetailsDto> GetTourBySlugAsync(string slug);
    Task<List<TourListDto>> GetFeaturedToursAsync(int count = 6);
    Task<List<TourScheduleDto>> GetAvailabilityAsync(int tourId, int year, int month);
    Task<TourDetailsDto> CreateTourAsync(CreateTourRequest request);
    Task<TourDetailsDto> UpdateTourAsync(int id, UpdateTourRequest request);
    Task DeleteTourAsync(int id);
}
```

### B.4.2 BookingService
```csharp
public interface IBookingService
{
    Task<BookingCalculationDto> CalculatePriceAsync(CalculatePriceRequest request);
    Task<BookingDto> CreateBookingAsync(CreateBookingRequest request);
    Task<BookingDto> GetBookingByReferenceAsync(string reference);
    Task<BookingDto> ConfirmBookingAsync(int bookingId);
    Task<BookingDto> CancelBookingAsync(int bookingId, string reason);
    Task<PagedResult<BookingListDto>> GetBookingsAsync(BookingFilterRequest filter);
}
```

### B.4.3 PaymentService (Stripe)
```csharp
public interface IPaymentService
{
    Task<PaymentIntentResult> CreatePaymentIntentAsync(CreatePaymentRequest request);
    Task<PaymentResult> ProcessWebhookAsync(string payload, string signature);
    Task<RefundResult> ProcessRefundAsync(int bookingId, decimal amount);
}

public class StripePaymentService : IPaymentService
{
    private readonly IStripeClient _stripeClient;
    private readonly IBookingRepository _bookingRepository;

    public async Task<PaymentIntentResult> CreatePaymentIntentAsync(CreatePaymentRequest request)
    {
        var options = new PaymentIntentCreateOptions
        {
            Amount = (long)(request.Amount * 100), // Convert to cents
            Currency = request.Currency.ToLower(),
            Metadata = new Dictionary<string, string>
            {
                { "booking_id", request.BookingId.ToString() },
                { "booking_reference", request.BookingReference }
            },
            AutomaticPaymentMethods = new PaymentIntentAutomaticPaymentMethodsOptions
            {
                Enabled = true,
            }
        };

        var service = new PaymentIntentService(_stripeClient);
        var intent = await service.CreateAsync(options);

        return new PaymentIntentResult
        {
            ClientSecret = intent.ClientSecret,
            PaymentIntentId = intent.Id
        };
    }
}
```

### B.4.4 NotificationService
```csharp
public interface INotificationService
{
    Task SendBookingConfirmationAsync(Booking booking);
    Task SendPaymentReceiptAsync(Booking booking);
    Task SendBookingReminderAsync(Booking booking);
    Task SendCancellationConfirmationAsync(Booking booking);
}

public class NotificationService : INotificationService
{
    private readonly IEmailService _emailService;
    private readonly IWhatsAppService _whatsAppService;

    public async Task SendBookingConfirmationAsync(Booking booking)
    {
        // Send email
        await _emailService.SendTemplateEmailAsync(
            to: booking.Customer.Email,
            templateId: EmailTemplates.BookingConfirmation,
            data: new { booking }
        );

        // Send WhatsApp if opted in
        if (booking.Customer.WhatsAppOptIn)
        {
            await _whatsAppService.SendTemplateMessageAsync(
                to: booking.Customer.Phone,
                templateName: "booking_confirmation",
                parameters: new[] { booking.Reference, booking.Tour.Title }
            );
        }
    }
}
```

---

## B.5 Request/Response DTOs

### B.5.1 Tour DTOs
```csharp
public record TourListDto
{
    public int Id { get; init; }
    public string Title { get; init; }
    public string Slug { get; init; }
    public string ShortDescription { get; init; }
    public string PrimaryImageUrl { get; init; }
    public string Duration { get; init; }
    public string Location { get; init; }
    public decimal BasePrice { get; init; }
    public decimal AverageRating { get; init; }
    public int TotalReviews { get; init; }
    public bool IsFeatured { get; init; }
}

public record TourDetailsDto : TourListDto
{
    public string FullDescription { get; init; }
    public int MaxGroupSize { get; init; }
    public int MinGroupSize { get; init; }
    public string DifficultyLevel { get; init; }
    public List<string> Languages { get; init; }
    public List<TourImageDto> Images { get; init; }
    public List<TourItineraryDto> Itinerary { get; init; }
    public List<TourInclusionDto> Inclusions { get; init; }
    public List<TourPricingDto> Pricing { get; init; }
    public string MetaTitle { get; init; }
    public string MetaDescription { get; init; }
}

public record TourFilterRequest
{
    public string SearchQuery { get; init; }
    public DateTime? DateFrom { get; init; }
    public DateTime? DateTo { get; init; }
    public decimal? PriceMin { get; init; }
    public decimal? PriceMax { get; init; }
    public List<int> CategoryIds { get; init; }
    public string Duration { get; init; }
    public int? LocationId { get; init; }
    public int? MinRating { get; init; }
    public int Page { get; init; } = 1;
    public int PageSize { get; init; } = 12;
    public string SortBy { get; init; } = "recommended";
}
```

### B.5.2 Booking DTOs
```csharp
public record CreateBookingRequest
{
    public int TourScheduleId { get; init; }
    public int Adults { get; init; }
    public int Children { get; init; }
    public int Infants { get; init; }
    public List<int> ChildAges { get; init; }
    public CustomerInfoRequest Customer { get; init; }
    public List<GuestInfoRequest> AdditionalGuests { get; init; }
    public string SpecialRequests { get; init; }
    public string PickupLocation { get; init; }
    public bool WhatsAppOptIn { get; init; }
}

public record CustomerInfoRequest
{
    public string FullName { get; init; }
    public string Email { get; init; }
    public string Phone { get; init; }
    public string CountryCode { get; init; }
}

public record BookingCalculationDto
{
    public decimal AdultPrice { get; init; }
    public decimal ChildPrice { get; init; }
    public int Adults { get; init; }
    public int Children { get; init; }
    public int Infants { get; init; }
    public decimal Subtotal { get; init; }
    public decimal? GroupDiscount { get; init; }
    public decimal? SeasonalAdjustment { get; init; }
    public decimal Total { get; init; }
    public string Currency { get; init; }
    public List<PriceLineItem> LineItems { get; init; }
}

public record BookingDto
{
    public int Id { get; init; }
    public string Reference { get; init; }
    public TourSummaryDto Tour { get; init; }
    public DateTime BookingDate { get; init; }
    public DateTime TourDate { get; init; }
    public TimeSpan TourTime { get; init; }
    public int TotalGuests { get; init; }
    public decimal TotalAmount { get; init; }
    public string Status { get; init; }
    public string PaymentStatus { get; init; }
    public CustomerDto Customer { get; init; }
}
```

---

## B.6 Validation Rules

### B.6.1 CreateBookingValidator
```csharp
public class CreateBookingRequestValidator : AbstractValidator<CreateBookingRequest>
{
    public CreateBookingRequestValidator()
    {
        RuleFor(x => x.TourScheduleId)
            .GreaterThan(0)
            .WithMessage("Invalid tour schedule");

        RuleFor(x => x.Adults)
            .GreaterThanOrEqualTo(1)
            .WithMessage("At least one adult is required");

        RuleFor(x => x.Adults + x.Children + x.Infants)
            .LessThanOrEqualTo(20)
            .WithMessage("Maximum 20 guests per booking");

        RuleFor(x => x.Customer)
            .NotNull()
            .SetValidator(new CustomerInfoValidator());

        RuleFor(x => x.ChildAges)
            .Must((request, ages) => ages == null || ages.Count == request.Children)
            .WithMessage("Age must be provided for each child");
    }
}

public class CustomerInfoValidator : AbstractValidator<CustomerInfoRequest>
{
    public CustomerInfoValidator()
    {
        RuleFor(x => x.FullName)
            .NotEmpty()
            .MinimumLength(2)
            .MaximumLength(100);

        RuleFor(x => x.Email)
            .NotEmpty()
            .EmailAddress();

        RuleFor(x => x.Phone)
            .NotEmpty()
            .Matches(@"^\+?[\d\s-]{8,20}$")
            .WithMessage("Invalid phone number format");

        RuleFor(x => x.CountryCode)
            .NotEmpty()
            .Length(2)
            .WithMessage("Invalid country code");
    }
}
```

---

## B.7 Background Jobs

```csharp
// Booking Reminder Job - Runs daily at 9 AM
public class BookingReminderJob : IJob
{
    public async Task Execute(IJobExecutionContext context)
    {
        var tomorrow = DateTime.Today.AddDays(1);
        var bookings = await _bookingRepository.GetBookingsForDateAsync(tomorrow);

        foreach (var booking in bookings)
        {
            await _notificationService.SendBookingReminderAsync(booking);
        }
    }
}

// Schedule Availability Update - Runs hourly
public class UpdateAvailabilityJob : IJob
{
    public async Task Execute(IJobExecutionContext context)
    {
        await _scheduleService.UpdateAllScheduleStatusesAsync();
    }
}

// Abandoned Booking Cleanup - Runs every 30 minutes
public class CleanupAbandonedBookingsJob : IJob
{
    public async Task Execute(IJobExecutionContext context)
    {
        var threshold = DateTime.UtcNow.AddMinutes(-30);
        await _bookingRepository.DeletePendingBookingsBeforeAsync(threshold);
    }
}
```

---

# PART C: DATABASE DESIGN

## C.1 Technology Stack

| Technology | Purpose |
|------------|---------|
| **SQL Server 2022** | Primary database |
| **Azure SQL** | Production hosting |
| **Entity Framework Core 8** | ORM |

---

## C.2 Entity Relationship Diagram

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                              DATABASE SCHEMA                                     │
└─────────────────────────────────────────────────────────────────────────────────┘

┌──────────────┐     ┌──────────────┐     ┌──────────────────┐
│  Categories  │     │  Locations   │     │   HeroBanners    │
├──────────────┤     ├──────────────┤     ├──────────────────┤
│ Id (PK)      │     │ Id (PK)      │     │ Id (PK)          │
│ Name         │     │ Name         │     │ ImageUrl         │
│ Slug         │     │ Country      │     │ MobileImageUrl   │
│ Description  │     │ Region       │     │ Headline         │
│ IconClass    │     │ Latitude     │     │ Subheadline      │
│ DisplayOrder │     │ Longitude    │     │ PrimaryCTAText   │
│ IsActive     │     │ IsActive     │     │ PrimaryCTALink   │
└──────┬───────┘     └──────┬───────┘     │ DisplayOrder     │
       │                    │              │ IsActive         │
       │                    │              │ StartDate        │
       ▼                    ▼              │ EndDate          │
┌─────────────────────────────────────┐    └──────────────────┘
│               Tours                  │
├─────────────────────────────────────┤
│ Id (PK)                              │
│ Title                                │    ┌──────────────────┐
│ Slug (Unique)                        │    │   TourImages     │
│ ShortDescription                     │    ├──────────────────┤
│ FullDescription                      │    │ Id (PK)          │
│ CategoryId (FK) ─────────────────────┼───►│ TourId (FK)      │
│ LocationId (FK) ─────────────────────┤    │ ImageUrl         │
│ Duration                             │    │ ThumbnailUrl     │
│ DurationMinutes                      │    │ AltText          │
│ MaxGroupSize                         │    │ IsPrimary        │
│ MinGroupSize                         │    │ DisplayOrder     │
│ DifficultyLevel                      │    └──────────────────┘
│ Languages                            │
│ BasePrice                            │    ┌──────────────────────┐
│ IsActive                             │    │  TourItineraryItems  │
│ IsFeatured                           │    ├──────────────────────┤
│ AverageRating                        │    │ Id (PK)              │
│ TotalReviews                         │    │ TourId (FK)          │
│ MetaTitle                            │    │ DayNumber            │
│ MetaDescription                      │    │ Title                │
│ CreatedAt                            │    │ Description          │
│ UpdatedAt                            │    │ StartTime            │
└─────────────────────────────────────┘    │ EndTime              │
       │                                    │ Location             │
       │                                    │ DisplayOrder         │
       ▼                                    └──────────────────────┘
┌─────────────────────────────────────┐
│            TourSchedules             │    ┌──────────────────┐
├─────────────────────────────────────┤    │  TourInclusions  │
│ Id (PK)                              │    ├──────────────────┤
│ TourId (FK)                          │    │ Id (PK)          │
│ Date                                 │    │ TourId (FK)      │
│ StartTime                            │    │ Description      │
│ EndTime                              │    │ IconClass        │
│ TotalCapacity                        │    │ IsInclusion      │
│ BookedCapacity                       │    │ DisplayOrder     │
│ Status                               │    └──────────────────┘
│ SpecialPrice                         │
│ Notes                                │    ┌──────────────────┐
└──────────────────────────────────────┘    │   TourPricing    │
       │                                    ├──────────────────┤
       │                                    │ Id (PK)          │
       ▼                                    │ TourId (FK)      │
┌─────────────────────────────────────┐    │ PricingType      │
│             Bookings                 │    │ MinAge           │
├─────────────────────────────────────┤    │ MaxAge           │
│ Id (PK)                              │    │ Price            │
│ BookingReference (Unique)            │    │ IsActive         │
│ TourScheduleId (FK)                  │    └──────────────────┘
│ CustomerId (FK)                      │
│ BookingDate                          │    ┌────────────────────────┐
│ Status                               │    │  TourSeasonalPricing   │
│ Adults                               │    ├────────────────────────┤
│ Children                             │    │ Id (PK)                │
│ Infants                              │    │ TourId (FK)            │
│ TotalGuests                          │    │ SeasonName             │
│ SubTotal                             │    │ StartDate              │
│ DiscountAmount                       │    │ EndDate                │
│ TaxAmount                            │    │ PriceMultiplier        │
│ TotalAmount                          │    │ IsActive               │
│ Currency                             │    └────────────────────────┘
│ SpecialRequests                      │
│ PickupLocation                       │    ┌────────────────────────┐
│ PaymentStatus                        │    │   TourGroupDiscounts   │
│ PaymentIntentId                      │    ├────────────────────────┤
│ PaidAt                               │    │ Id (PK)                │
│ CancelledAt                          │    │ TourId (FK)            │
│ CancellationReason                   │    │ MinGuests              │
│ CreatedAt                            │    │ MaxGuests              │
│ UpdatedAt                            │    │ DiscountPercent        │
└─────────────────────────────────────┘    │ IsActive               │
       │                                    └────────────────────────┘
       │
       ▼
┌─────────────────────────────────────┐    ┌──────────────────┐
│           BookingGuests              │    │    Customers     │
├─────────────────────────────────────┤    ├──────────────────┤
│ Id (PK)                              │    │ Id (PK)          │
│ BookingId (FK)                       │◄───│ Email (Unique)   │
│ GuestType                            │    │ FullName         │
│ FullName                             │    │ Phone            │
│ Age                                  │    │ CountryCode      │
│ IsLeadGuest                          │    │ WhatsAppOptIn    │
└─────────────────────────────────────┘    │ TotalBookings    │
                                           │ TotalSpent       │
                                           │ CreatedAt        │
┌─────────────────────────────────────┐    │ LastBookingAt    │
│            Payments                  │    └──────────────────┘
├─────────────────────────────────────┤
│ Id (PK)                              │
│ BookingId (FK)                       │    ┌──────────────────┐
│ PaymentIntentId                      │    │    Inquiries     │
│ Amount                               │    ├──────────────────┤
│ Currency                             │    │ Id (PK)          │
│ Status                               │    │ FullName         │
│ PaymentMethod                        │    │ Email            │
│ StripeCustomerId                     │    │ Phone            │
│ ReceiptUrl                           │    │ Subject          │
│ FailureReason                        │    │ TourId (FK)      │
│ CreatedAt                            │    │ Message          │
│ CompletedAt                          │    │ Status           │
└─────────────────────────────────────┘    │ AdminNotes       │
                                           │ RepliedAt        │
                                           │ CreatedAt        │
                                           │ IPAddress        │
                                           └──────────────────┘
```

---

## C.3 Complete Table Definitions

### C.3.1 Categories Table
```sql
CREATE TABLE Categories (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    Name NVARCHAR(100) NOT NULL,
    Slug NVARCHAR(100) NOT NULL UNIQUE,
    Description NVARCHAR(500) NULL,
    IconClass NVARCHAR(50) NULL,
    DisplayOrder INT NOT NULL DEFAULT 0,
    IsActive BIT NOT NULL DEFAULT 1,
    CreatedAt DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    UpdatedAt DATETIME2 NULL
);

CREATE INDEX IX_Categories_Slug ON Categories(Slug);
CREATE INDEX IX_Categories_IsActive ON Categories(IsActive);
```

### C.3.2 Locations Table
```sql
CREATE TABLE Locations (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    Name NVARCHAR(200) NOT NULL,
    Country NVARCHAR(100) NOT NULL,
    Region NVARCHAR(100) NULL,
    Latitude DECIMAL(9,6) NULL,
    Longitude DECIMAL(9,6) NULL,
    IsActive BIT NOT NULL DEFAULT 1,
    CreatedAt DATETIME2 NOT NULL DEFAULT GETUTCDATE()
);

CREATE INDEX IX_Locations_Country ON Locations(Country);
CREATE INDEX IX_Locations_IsActive ON Locations(IsActive);
```

### C.3.3 Tours Table
```sql
CREATE TABLE Tours (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    Title NVARCHAR(200) NOT NULL,
    Slug NVARCHAR(250) NOT NULL UNIQUE,
    ShortDescription NVARCHAR(500) NOT NULL,
    FullDescription NVARCHAR(MAX) NOT NULL,
    CategoryId INT NOT NULL FOREIGN KEY REFERENCES Categories(Id),
    LocationId INT NOT NULL FOREIGN KEY REFERENCES Locations(Id),
    Duration NVARCHAR(50) NOT NULL,
    DurationMinutes INT NOT NULL,
    MaxGroupSize INT NOT NULL DEFAULT 20,
    MinGroupSize INT NOT NULL DEFAULT 1,
    DifficultyLevel TINYINT NOT NULL DEFAULT 1, -- 1=Easy, 2=Moderate, 3=Challenging
    Languages NVARCHAR(200) NOT NULL DEFAULT 'English',
    BasePrice DECIMAL(10,2) NOT NULL,
    IsActive BIT NOT NULL DEFAULT 1,
    IsFeatured BIT NOT NULL DEFAULT 0,
    AverageRating DECIMAL(3,2) NOT NULL DEFAULT 0,
    TotalReviews INT NOT NULL DEFAULT 0,
    MetaTitle NVARCHAR(70) NULL,
    MetaDescription NVARCHAR(160) NULL,
    CreatedAt DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    UpdatedAt DATETIME2 NULL
);

CREATE INDEX IX_Tours_Slug ON Tours(Slug);
CREATE INDEX IX_Tours_CategoryId ON Tours(CategoryId);
CREATE INDEX IX_Tours_LocationId ON Tours(LocationId);
CREATE INDEX IX_Tours_IsActive ON Tours(IsActive);
CREATE INDEX IX_Tours_IsFeatured ON Tours(IsFeatured);
CREATE INDEX IX_Tours_BasePrice ON Tours(BasePrice);
CREATE INDEX IX_Tours_AverageRating ON Tours(AverageRating);

-- Full-text index for search
CREATE FULLTEXT CATALOG ToursCatalog AS DEFAULT;
CREATE FULLTEXT INDEX ON Tours(Title, ShortDescription, FullDescription)
    KEY INDEX PK_Tours ON ToursCatalog;
```

### C.3.4 TourImages Table
```sql
CREATE TABLE TourImages (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    TourId INT NOT NULL FOREIGN KEY REFERENCES Tours(Id) ON DELETE CASCADE,
    ImageUrl NVARCHAR(500) NOT NULL,
    ThumbnailUrl NVARCHAR(500) NOT NULL,
    AltText NVARCHAR(200) NULL,
    IsPrimary BIT NOT NULL DEFAULT 0,
    DisplayOrder INT NOT NULL DEFAULT 0,
    CreatedAt DATETIME2 NOT NULL DEFAULT GETUTCDATE()
);

CREATE INDEX IX_TourImages_TourId ON TourImages(TourId);
```

### C.3.5 TourItineraryItems Table
```sql
CREATE TABLE TourItineraryItems (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    TourId INT NOT NULL FOREIGN KEY REFERENCES Tours(Id) ON DELETE CASCADE,
    DayNumber INT NOT NULL DEFAULT 1,
    Title NVARCHAR(200) NOT NULL,
    Description NVARCHAR(MAX) NULL,
    StartTime TIME NULL,
    EndTime TIME NULL,
    Location NVARCHAR(200) NULL,
    DisplayOrder INT NOT NULL DEFAULT 0
);

CREATE INDEX IX_TourItineraryItems_TourId ON TourItineraryItems(TourId);
```

### C.3.6 TourInclusions Table
```sql
CREATE TABLE TourInclusions (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    TourId INT NOT NULL FOREIGN KEY REFERENCES Tours(Id) ON DELETE CASCADE,
    Description NVARCHAR(300) NOT NULL,
    IconClass NVARCHAR(50) NULL,
    IsInclusion BIT NOT NULL DEFAULT 1, -- 1=Included, 0=Excluded
    DisplayOrder INT NOT NULL DEFAULT 0
);

CREATE INDEX IX_TourInclusions_TourId ON TourInclusions(TourId);
```

### C.3.7 TourPricing Table
```sql
CREATE TABLE TourPricing (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    TourId INT NOT NULL FOREIGN KEY REFERENCES Tours(Id) ON DELETE CASCADE,
    PricingType TINYINT NOT NULL, -- 1=Adult, 2=Child, 3=Infant
    MinAge INT NULL,
    MaxAge INT NULL,
    Price DECIMAL(10,2) NOT NULL,
    IsActive BIT NOT NULL DEFAULT 1
);

CREATE INDEX IX_TourPricing_TourId ON TourPricing(TourId);
```

### C.3.8 TourSeasonalPricing Table
```sql
CREATE TABLE TourSeasonalPricing (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    TourId INT NOT NULL FOREIGN KEY REFERENCES Tours(Id) ON DELETE CASCADE,
    SeasonName NVARCHAR(100) NOT NULL,
    StartDate DATE NOT NULL,
    EndDate DATE NOT NULL,
    PriceMultiplier DECIMAL(4,2) NOT NULL DEFAULT 1.0, -- e.g., 1.2 = 20% increase
    IsActive BIT NOT NULL DEFAULT 1
);

CREATE INDEX IX_TourSeasonalPricing_TourId ON TourSeasonalPricing(TourId);
CREATE INDEX IX_TourSeasonalPricing_Dates ON TourSeasonalPricing(StartDate, EndDate);
```

### C.3.9 TourGroupDiscounts Table
```sql
CREATE TABLE TourGroupDiscounts (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    TourId INT NOT NULL FOREIGN KEY REFERENCES Tours(Id) ON DELETE CASCADE,
    MinGuests INT NOT NULL,
    MaxGuests INT NOT NULL,
    DiscountPercent DECIMAL(5,2) NOT NULL,
    IsActive BIT NOT NULL DEFAULT 1
);

CREATE INDEX IX_TourGroupDiscounts_TourId ON TourGroupDiscounts(TourId);
```

### C.3.10 TourSchedules Table
```sql
CREATE TABLE TourSchedules (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    TourId INT NOT NULL FOREIGN KEY REFERENCES Tours(Id) ON DELETE CASCADE,
    Date DATE NOT NULL,
    StartTime TIME NOT NULL,
    EndTime TIME NOT NULL,
    TotalCapacity INT NOT NULL,
    BookedCapacity INT NOT NULL DEFAULT 0,
    Status TINYINT NOT NULL DEFAULT 1, -- 1=Available, 2=Limited, 3=SoldOut, 4=Cancelled
    SpecialPrice DECIMAL(10,2) NULL,
    Notes NVARCHAR(500) NULL,
    CreatedAt DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    UpdatedAt DATETIME2 NULL
);

CREATE INDEX IX_TourSchedules_TourId ON TourSchedules(TourId);
CREATE INDEX IX_TourSchedules_Date ON TourSchedules(Date);
CREATE INDEX IX_TourSchedules_Status ON TourSchedules(Status);
CREATE UNIQUE INDEX IX_TourSchedules_TourDateTime ON TourSchedules(TourId, Date, StartTime);
```

### C.3.11 Customers Table
```sql
CREATE TABLE Customers (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    Email NVARCHAR(256) NOT NULL UNIQUE,
    FullName NVARCHAR(200) NOT NULL,
    Phone NVARCHAR(30) NOT NULL,
    CountryCode CHAR(2) NOT NULL,
    WhatsAppOptIn BIT NOT NULL DEFAULT 0,
    TotalBookings INT NOT NULL DEFAULT 0,
    TotalSpent DECIMAL(12,2) NOT NULL DEFAULT 0,
    CreatedAt DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    LastBookingAt DATETIME2 NULL
);

CREATE INDEX IX_Customers_Email ON Customers(Email);
CREATE INDEX IX_Customers_Phone ON Customers(Phone);
```

### C.3.12 Bookings Table
```sql
CREATE TABLE Bookings (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    BookingReference NVARCHAR(20) NOT NULL UNIQUE,
    TourScheduleId INT NOT NULL FOREIGN KEY REFERENCES TourSchedules(Id),
    CustomerId INT NOT NULL FOREIGN KEY REFERENCES Customers(Id),
    BookingDate DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    Status TINYINT NOT NULL DEFAULT 1, -- 1=Pending, 2=Confirmed, 3=Cancelled, 4=Completed, 5=Refunded
    Adults INT NOT NULL,
    Children INT NOT NULL DEFAULT 0,
    Infants INT NOT NULL DEFAULT 0,
    TotalGuests AS (Adults + Children + Infants) PERSISTED,
    SubTotal DECIMAL(10,2) NOT NULL,
    DiscountAmount DECIMAL(10,2) NOT NULL DEFAULT 0,
    TaxAmount DECIMAL(10,2) NOT NULL DEFAULT 0,
    TotalAmount DECIMAL(10,2) NOT NULL,
    Currency CHAR(3) NOT NULL DEFAULT 'USD',
    SpecialRequests NVARCHAR(MAX) NULL,
    PickupLocation NVARCHAR(300) NULL,
    PaymentStatus TINYINT NOT NULL DEFAULT 1, -- 1=Pending, 2=Paid, 3=Failed, 4=Refunded
    PaymentIntentId NVARCHAR(100) NULL,
    PaidAt DATETIME2 NULL,
    CancelledAt DATETIME2 NULL,
    CancellationReason NVARCHAR(500) NULL,
    CreatedAt DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    UpdatedAt DATETIME2 NULL
);

CREATE INDEX IX_Bookings_BookingReference ON Bookings(BookingReference);
CREATE INDEX IX_Bookings_TourScheduleId ON Bookings(TourScheduleId);
CREATE INDEX IX_Bookings_CustomerId ON Bookings(CustomerId);
CREATE INDEX IX_Bookings_Status ON Bookings(Status);
CREATE INDEX IX_Bookings_PaymentStatus ON Bookings(PaymentStatus);
CREATE INDEX IX_Bookings_BookingDate ON Bookings(BookingDate);
```

### C.3.13 BookingGuests Table
```sql
CREATE TABLE BookingGuests (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    BookingId INT NOT NULL FOREIGN KEY REFERENCES Bookings(Id) ON DELETE CASCADE,
    GuestType TINYINT NOT NULL, -- 1=Adult, 2=Child, 3=Infant
    FullName NVARCHAR(200) NOT NULL,
    Age INT NULL,
    IsLeadGuest BIT NOT NULL DEFAULT 0
);

CREATE INDEX IX_BookingGuests_BookingId ON BookingGuests(BookingId);
```

### C.3.14 Payments Table
```sql
CREATE TABLE Payments (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    BookingId INT NOT NULL FOREIGN KEY REFERENCES Bookings(Id),
    PaymentIntentId NVARCHAR(100) NOT NULL,
    Amount DECIMAL(10,2) NOT NULL,
    Currency CHAR(3) NOT NULL DEFAULT 'USD',
    Status NVARCHAR(50) NOT NULL,
    PaymentMethod NVARCHAR(50) NULL,
    StripeCustomerId NVARCHAR(100) NULL,
    ReceiptUrl NVARCHAR(500) NULL,
    FailureReason NVARCHAR(500) NULL,
    RefundId NVARCHAR(100) NULL,
    RefundAmount DECIMAL(10,2) NULL,
    RefundedAt DATETIME2 NULL,
    CreatedAt DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    CompletedAt DATETIME2 NULL
);

CREATE INDEX IX_Payments_BookingId ON Payments(BookingId);
CREATE INDEX IX_Payments_PaymentIntentId ON Payments(PaymentIntentId);
CREATE INDEX IX_Payments_Status ON Payments(Status);
```

### C.3.15 HeroBanners Table
```sql
CREATE TABLE HeroBanners (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    ImageUrl NVARCHAR(500) NOT NULL,
    MobileImageUrl NVARCHAR(500) NULL,
    Headline NVARCHAR(100) NOT NULL,
    Subheadline NVARCHAR(200) NULL,
    PrimaryCTAText NVARCHAR(50) NOT NULL,
    PrimaryCTALink NVARCHAR(300) NOT NULL,
    SecondaryCTAText NVARCHAR(50) NULL,
    SecondaryCTALink NVARCHAR(300) NULL,
    DisplayOrder INT NOT NULL DEFAULT 0,
    IsActive BIT NOT NULL DEFAULT 1,
    StartDate DATETIME2 NULL,
    EndDate DATETIME2 NULL,
    CreatedAt DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    UpdatedAt DATETIME2 NULL
);

CREATE INDEX IX_HeroBanners_IsActive ON HeroBanners(IsActive);
CREATE INDEX IX_HeroBanners_DisplayOrder ON HeroBanners(DisplayOrder);
```

### C.3.16 Inquiries Table
```sql
CREATE TABLE Inquiries (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    FullName NVARCHAR(200) NOT NULL,
    Email NVARCHAR(256) NOT NULL,
    Phone NVARCHAR(30) NULL,
    Subject NVARCHAR(200) NOT NULL,
    TourId INT NULL FOREIGN KEY REFERENCES Tours(Id),
    Message NVARCHAR(MAX) NOT NULL,
    Status TINYINT NOT NULL DEFAULT 1, -- 1=New, 2=Read, 3=Replied, 4=Closed
    AdminNotes NVARCHAR(MAX) NULL,
    RepliedAt DATETIME2 NULL,
    CreatedAt DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    IPAddress NVARCHAR(45) NULL
);

CREATE INDEX IX_Inquiries_Status ON Inquiries(Status);
CREATE INDEX IX_Inquiries_CreatedAt ON Inquiries(CreatedAt DESC);
CREATE INDEX IX_Inquiries_Email ON Inquiries(Email);
```

---

## C.4 Stored Procedures

### C.4.1 Generate Booking Reference
```sql
CREATE PROCEDURE sp_GenerateBookingReference
    @Reference NVARCHAR(20) OUTPUT
AS
BEGIN
    DECLARE @Year CHAR(4) = CAST(YEAR(GETUTCDATE()) AS CHAR(4));
    DECLARE @Sequence INT;

    SELECT @Sequence = ISNULL(MAX(CAST(RIGHT(BookingReference, 6) AS INT)), 0) + 1
    FROM Bookings
    WHERE BookingReference LIKE 'TRV-' + @Year + '-%';

    SET @Reference = 'TRV-' + @Year + '-' + RIGHT('000000' + CAST(@Sequence AS VARCHAR(6)), 6);
END
```

### C.4.2 Update Schedule Availability
```sql
CREATE PROCEDURE sp_UpdateScheduleAvailability
    @ScheduleId INT
AS
BEGIN
    DECLARE @BookedCount INT;
    DECLARE @TotalCapacity INT;

    SELECT @TotalCapacity = TotalCapacity
    FROM TourSchedules WHERE Id = @ScheduleId;

    SELECT @BookedCount = SUM(TotalGuests)
    FROM Bookings
    WHERE TourScheduleId = @ScheduleId
    AND Status IN (1, 2, 4); -- Pending, Confirmed, Completed

    UPDATE TourSchedules
    SET BookedCapacity = ISNULL(@BookedCount, 0),
        Status = CASE
            WHEN ISNULL(@BookedCount, 0) >= @TotalCapacity THEN 3 -- SoldOut
            WHEN ISNULL(@BookedCount, 0) >= (@TotalCapacity * 0.8) THEN 2 -- Limited
            ELSE 1 -- Available
        END,
        UpdatedAt = GETUTCDATE()
    WHERE Id = @ScheduleId;
END
```

### C.4.3 Calculate Booking Price
```sql
CREATE PROCEDURE sp_CalculateBookingPrice
    @TourId INT,
    @ScheduleId INT,
    @Adults INT,
    @Children INT,
    @Infants INT,
    @SubTotal DECIMAL(10,2) OUTPUT,
    @DiscountAmount DECIMAL(10,2) OUTPUT,
    @TotalAmount DECIMAL(10,2) OUTPUT
AS
BEGIN
    DECLARE @AdultPrice DECIMAL(10,2);
    DECLARE @ChildPrice DECIMAL(10,2);
    DECLARE @ScheduleDate DATE;
    DECLARE @SeasonMultiplier DECIMAL(4,2) = 1.0;
    DECLARE @SpecialPrice DECIMAL(10,2);
    DECLARE @TotalGuests INT = @Adults + @Children;
    DECLARE @DiscountPercent DECIMAL(5,2) = 0;

    -- Get base prices
    SELECT @AdultPrice = Price FROM TourPricing
    WHERE TourId = @TourId AND PricingType = 1 AND IsActive = 1;

    SELECT @ChildPrice = ISNULL(Price, @AdultPrice * 0.5) FROM TourPricing
    WHERE TourId = @TourId AND PricingType = 2 AND IsActive = 1;

    -- Get schedule date and special price
    SELECT @ScheduleDate = Date, @SpecialPrice = SpecialPrice
    FROM TourSchedules WHERE Id = @ScheduleId;

    -- Check seasonal pricing
    SELECT @SeasonMultiplier = PriceMultiplier
    FROM TourSeasonalPricing
    WHERE TourId = @TourId
    AND @ScheduleDate BETWEEN StartDate AND EndDate
    AND IsActive = 1;

    -- Apply special price if set
    IF @SpecialPrice IS NOT NULL
    BEGIN
        SET @AdultPrice = @SpecialPrice;
        SET @ChildPrice = @SpecialPrice * 0.5;
    END
    ELSE
    BEGIN
        SET @AdultPrice = @AdultPrice * @SeasonMultiplier;
        SET @ChildPrice = @ChildPrice * @SeasonMultiplier;
    END

    -- Calculate subtotal
    SET @SubTotal = (@AdultPrice * @Adults) + (@ChildPrice * @Children);

    -- Check group discount
    SELECT @DiscountPercent = DiscountPercent
    FROM TourGroupDiscounts
    WHERE TourId = @TourId
    AND @TotalGuests BETWEEN MinGuests AND MaxGuests
    AND IsActive = 1;

    SET @DiscountAmount = @SubTotal * (@DiscountPercent / 100);
    SET @TotalAmount = @SubTotal - @DiscountAmount;
END
```

---

## C.5 Entity Framework Configurations

### C.5.1 TourConfiguration.cs
```csharp
public class TourConfiguration : IEntityTypeConfiguration<Tour>
{
    public void Configure(EntityTypeBuilder<Tour> builder)
    {
        builder.ToTable("Tours");

        builder.HasKey(t => t.Id);

        builder.Property(t => t.Title)
            .IsRequired()
            .HasMaxLength(200);

        builder.Property(t => t.Slug)
            .IsRequired()
            .HasMaxLength(250);

        builder.HasIndex(t => t.Slug)
            .IsUnique();

        builder.Property(t => t.ShortDescription)
            .IsRequired()
            .HasMaxLength(500);

        builder.Property(t => t.BasePrice)
            .HasPrecision(10, 2);

        builder.Property(t => t.AverageRating)
            .HasPrecision(3, 2);

        // Relationships
        builder.HasOne(t => t.Category)
            .WithMany(c => c.Tours)
            .HasForeignKey(t => t.CategoryId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(t => t.Location)
            .WithMany(l => l.Tours)
            .HasForeignKey(t => t.LocationId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasMany(t => t.Images)
            .WithOne(i => i.Tour)
            .HasForeignKey(i => i.TourId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasMany(t => t.Schedules)
            .WithOne(s => s.Tour)
            .HasForeignKey(s => s.TourId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
```

### C.5.2 BookingConfiguration.cs
```csharp
public class BookingConfiguration : IEntityTypeConfiguration<Booking>
{
    public void Configure(EntityTypeBuilder<Booking> builder)
    {
        builder.ToTable("Bookings");

        builder.HasKey(b => b.Id);

        builder.Property(b => b.BookingReference)
            .IsRequired()
            .HasMaxLength(20);

        builder.HasIndex(b => b.BookingReference)
            .IsUnique();

        builder.Property(b => b.SubTotal)
            .HasPrecision(10, 2);

        builder.Property(b => b.DiscountAmount)
            .HasPrecision(10, 2);

        builder.Property(b => b.TaxAmount)
            .HasPrecision(10, 2);

        builder.Property(b => b.TotalAmount)
            .HasPrecision(10, 2);

        builder.Property(b => b.Currency)
            .IsRequired()
            .HasMaxLength(3)
            .HasDefaultValue("USD");

        // Computed column
        builder.Property(b => b.TotalGuests)
            .HasComputedColumnSql("[Adults] + [Children] + [Infants]", stored: true);

        // Relationships
        builder.HasOne(b => b.TourSchedule)
            .WithMany(s => s.Bookings)
            .HasForeignKey(b => b.TourScheduleId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(b => b.Customer)
            .WithMany(c => c.Bookings)
            .HasForeignKey(b => b.CustomerId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasMany(b => b.Guests)
            .WithOne(g => g.Booking)
            .HasForeignKey(g => g.BookingId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
```

---

## C.6 Sample Seed Data

```sql
-- Categories
INSERT INTO Categories (Name, Slug, Description, IconClass, DisplayOrder) VALUES
('City Tours', 'city-tours', 'Explore the best of urban destinations', 'bi-buildings', 1),
('Adventure', 'adventure', 'Thrilling outdoor experiences', 'bi-compass', 2),
('Cultural', 'cultural', 'Immerse in local traditions', 'bi-palette', 3),
('Food & Wine', 'food-wine', 'Culinary experiences', 'bi-cup-hot', 4),
('Day Trips', 'day-trips', 'Perfect one-day excursions', 'bi-sun', 5);

-- Locations
INSERT INTO Locations (Name, Country, Region) VALUES
('Paris', 'France', 'Ile-de-France'),
('London', 'United Kingdom', 'England'),
('New York', 'United States', 'New York'),
('Rome', 'Italy', 'Lazio'),
('Barcelona', 'Spain', 'Catalonia');

-- Sample Tour
INSERT INTO Tours (Title, Slug, ShortDescription, FullDescription, CategoryId, LocationId, Duration, DurationMinutes, MaxGroupSize, BasePrice, Languages)
VALUES (
    'Paris Walking Tour: Eiffel Tower to Champs-Élysées',
    'paris-walking-tour-eiffel-champs-elysees',
    'Discover iconic Parisian landmarks on this 3-hour guided walking tour.',
    '<p>Join us for an unforgettable journey through the heart of Paris...</p>',
    1, 1, '3 hours', 180, 15, 99.00, 'English, French, Spanish'
);
```

---

## Summary

This technical specification provides:

| Section | Coverage |
|---------|----------|
| **Part A: Frontend** | 7 main sections covering UI components, page layouts, JavaScript modules, CSS architecture |
| **Part B: Backend** | 7 main sections covering solution structure, API endpoints, services, validation, background jobs |
| **Part C: Database** | 6 main sections covering 16 tables, stored procedures, EF configurations, sample data |

All three parts are designed to work together as an integrated system for the Tour & Event Management MVP.
