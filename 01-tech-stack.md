# Tech Stack Proposal - Tour & Event Management MVP

## Overview
This document outlines the recommended technology stack for the Tour & Event Management MVP, optimized for .NET full-stack development, fast launch, cost-efficiency, and future scalability.

---

## 1. Backend Stack

### Primary Framework
| Technology | Version | Purpose |
|------------|---------|---------|
| **ASP.NET Core** | 8.0 LTS | Web API & Backend Services |
| **C#** | 12 | Primary programming language |
| **Entity Framework Core** | 8.0 | ORM for database operations |

### Why ASP.NET Core 8.0?
- Long-term support (LTS) until November 2026
- Excellent performance benchmarks
- Native dependency injection
- Built-in authentication/authorization
- Cross-platform deployment options
- Strong ecosystem for enterprise applications

---

## 2. Frontend Stack

### Option A: Server-Side Rendering (Recommended for MVP)
| Technology | Purpose |
|------------|---------|
| **Blazor Server** or **Razor Pages** | Server-rendered UI with minimal JS |
| **Bootstrap 5** | Responsive CSS framework |
| **Alpine.js** | Lightweight interactivity |

### Option B: SPA Architecture (Future-Ready)
| Technology | Purpose |
|------------|---------|
| **Angular 17+** or **React 18** | Single Page Application |
| **Tailwind CSS** | Utility-first CSS |
| **TypeScript** | Type-safe JavaScript |

### Recommendation
**Option A (Blazor/Razor Pages)** for MVP - faster development, single codebase, reduced complexity. Can migrate to SPA later if needed.

---

## 3. Database

### Primary Database
| Technology | Purpose |
|------------|---------|
| **SQL Server** | Primary relational database |
| **Azure SQL** (Production) | Managed cloud database |
| **SQL Server Express** (Dev) | Local development |

### Caching Layer
| Technology | Purpose |
|------------|---------|
| **Redis** | Session management, caching |
| **In-Memory Cache** | Application-level caching |

### Database Schema Highlights
- Tours/Events tables with flexible pricing
- Booking management with status tracking
- Customer information (GDPR compliant)
- Payment transaction logs
- CMS content tables

---

## 4. Payment Integration

| Service | Purpose |
|---------|---------|
| **Stripe.NET SDK** | Payment processing |
| **Stripe Checkout** | Hosted payment page (PCI compliant) |
| **Stripe Webhooks** | Payment status updates |

### Supported Payment Methods
- Credit/Debit Cards (Visa, Mastercard, Amex)
- Apple Pay
- Google Pay
- SEPA Direct Debit (Europe)
- Klarna/Afterpay (Buy Now Pay Later)

---

## 5. Notifications

| Service | Purpose | Cost |
|---------|---------|------|
| **SendGrid** or **Mailgun** | Transactional emails | Free tier available |
| **Twilio WhatsApp API** | WhatsApp notifications | Pay per message |
| **Azure Communication Services** | Alternative for notifications | Pay per use |

---

## 6. CMS / Admin Panel

### Approach: Custom Admin Panel
| Technology | Purpose |
|------------|---------|
| **Blazor Server** | Admin UI framework |
| **MudBlazor** or **Radzen** | UI Component library |
| **ASP.NET Core Identity** | Admin authentication |

### Admin Features
- Dashboard with booking statistics
- Tour/Event CRUD operations
- Booking management
- Customer inquiries
- Content management (banners, featured items)
- Pricing & availability management

---

## 7. File Storage

| Service | Purpose |
|---------|---------|
| **Azure Blob Storage** | Image/document storage |
| **Azure CDN** | Content delivery |
| **ImageSharp** | Image processing/resizing |

---

## 8. SEO & Analytics

| Tool | Purpose |
|------|---------|
| **Google Analytics 4** | User analytics |
| **Google Tag Manager** | Tag management |
| **Sitemap.xml** | Auto-generated sitemaps |
| **Schema.org markup** | Structured data for tours |

---

## 9. Development Tools

| Tool | Purpose |
|------|---------|
| **Visual Studio 2022** | Primary IDE |
| **Git + GitHub/Azure DevOps** | Version control |
| **Swagger/OpenAPI** | API documentation |
| **xUnit + Moq** | Unit testing |
| **Playwright** | E2E testing |

---

## 10. Architecture Pattern

```
┌─────────────────────────────────────────────────────────────┐
│                      PRESENTATION LAYER                      │
│  ┌─────────────────┐    ┌─────────────────────────────────┐ │
│  │  Public Website │    │         Admin Panel             │ │
│  │  (Razor/Blazor) │    │      (Blazor Server)            │ │
│  └────────┬────────┘    └────────────┬────────────────────┘ │
└───────────┼──────────────────────────┼──────────────────────┘
            │                          │
┌───────────▼──────────────────────────▼──────────────────────┐
│                      APPLICATION LAYER                       │
│  ┌─────────────────────────────────────────────────────────┐│
│  │              ASP.NET Core Web API                       ││
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌────────────┐ ││
│  │  │ Tours    │ │ Bookings │ │ Payments │ │ Notifications│ ││
│  │  │ Service  │ │ Service  │ │ Service  │ │ Service    │ ││
│  │  └──────────┘ └──────────┘ └──────────┘ └────────────┘ ││
│  └─────────────────────────────────────────────────────────┘│
└─────────────────────────────┬───────────────────────────────┘
                              │
┌─────────────────────────────▼───────────────────────────────┐
│                      DATA LAYER                              │
│  ┌──────────────┐  ┌──────────────┐  ┌───────────────────┐  │
│  │  SQL Server  │  │    Redis     │  │  Azure Blob       │  │
│  │  (EF Core)   │  │   (Cache)    │  │  Storage          │  │
│  └──────────────┘  └──────────────┘  └───────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                              │
┌─────────────────────────────▼───────────────────────────────┐
│                    EXTERNAL SERVICES                         │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌─────────────┐  │
│  │  Stripe  │  │ SendGrid │  │  Twilio  │  │   Google    │  │
│  │          │  │          │  │ WhatsApp │  │  Analytics  │  │
│  └──────────┘  └──────────┘  └──────────┘  └─────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

---

## 11. Future Scalability Considerations

| Future Feature | Technology Ready |
|----------------|------------------|
| Mobile App | API-first architecture supports React Native/Flutter |
| CRM Integration | Modular service layer for easy integration |
| AI Recommendations | ML.NET or Azure Cognitive Services |
| Dynamic Pricing | Event-driven architecture with background jobs |
| Multi-tenant | Database schema supports tenant isolation |

---

## 12. Cost Summary (Monthly Estimates)

### Development Phase
| Service | Cost |
|---------|------|
| Azure App Service (Dev) | $15-50/month |
| Azure SQL Basic | $5-15/month |
| Stripe | 2.9% + $0.30 per transaction |
| SendGrid Free | $0 (up to 100 emails/day) |
| Twilio WhatsApp | ~$0.005-0.05 per message |

### Production Phase (Post-Launch)
| Service | Cost |
|---------|------|
| Azure App Service (Standard) | $70-150/month |
| Azure SQL (S1) | $30-50/month |
| Azure Blob Storage | $5-20/month |
| Redis Cache | $15-55/month |
| **Total Infrastructure** | **~$120-275/month** |

---

## Summary

This tech stack provides:
- **Fast Launch**: Familiar .NET stack, rapid development
- **Cost Efficiency**: Azure pay-as-you-go, free tiers during development
- **Clean CMS**: Custom admin panel tailored to your needs
- **Scalable Structure**: API-first, modular architecture ready for mobile app, CRM, AI features
