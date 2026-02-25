# Identity Management - Tour & Event Management MVP

## Document Overview
This document provides a comprehensive analysis of identity management solutions for the Tour & Event Management platform, covering authentication, authorization, and user management strategies.

---

## 1. Identity Requirements Analysis

### 1.1 User Types

| User Type | Description | Authentication Needs |
|-----------|-------------|---------------------|
| **Customers** | Book tours, view bookings | Email/Password, Social Login |
| **Admin Users** | Manage tours, bookings, content | Email/Password, MFA required |
| **Super Admin** | Full system access, user management | Email/Password, MFA required |
| **API Clients** | External integrations | API Keys, OAuth 2.0 |

### 1.2 Feature Requirements

| Feature | Priority | Description |
|---------|----------|-------------|
| Email/Password Auth | **Required** | Basic authentication |
| Social Login | **Required** | Google, Facebook, Apple |
| Multi-Factor Auth (MFA) | **Required** | For admin users |
| Password Reset | **Required** | Self-service recovery |
| Email Verification | **Required** | Confirm customer emails |
| Role-Based Access | **Required** | Customer, Admin, Super Admin |
| Session Management | **Required** | Token-based, secure sessions |
| Remember Me | **Nice to Have** | Persistent login |
| Single Sign-On (SSO) | **Future** | Enterprise customers |
| API Authentication | **Required** | JWT tokens for API |

---

## 2. Identity Solutions Comparison

### 2.1 Overview Matrix

| Solution | Type | Cost | Complexity | Best For |
|----------|------|------|------------|----------|
| **ASP.NET Core Identity** | Self-hosted | Free | Low | Simple apps, full control |
| **Azure AD B2C** | Cloud (Azure) | Pay-per-use | Medium | Azure ecosystem, enterprise |
| **AWS Cognito** | Cloud (AWS) | Pay-per-use | Medium | AWS ecosystem |
| **Auth0** | Cloud (3rd party) | Freemium | Low | Quick setup, any platform |
| **Duende IdentityServer** | Self-hosted | Licensed | High | Enterprise, full control |
| **Keycloak** | Self-hosted | Free (OSS) | High | Enterprise, open-source |
| **Firebase Auth** | Cloud (Google) | Freemium | Low | Mobile-first, simple apps |

---

## 3. Option 1: ASP.NET Core Identity (Recommended for MVP)

### 3.1 Overview

ASP.NET Core Identity is Microsoft's built-in membership system for .NET applications.

```
┌─────────────────────────────────────────────────────────────┐
│                    ASP.NET Core Identity                     │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  │
│  │   Users     │  │   Roles     │  │   Claims            │  │
│  │   Table     │  │   Table     │  │   Table             │  │
│  └──────┬──────┘  └──────┬──────┘  └──────────┬──────────┘  │
│         │                │                     │              │
│         └────────────────┼─────────────────────┘              │
│                          │                                    │
│                    ┌─────▼─────┐                             │
│                    │  Identity │                             │
│                    │  Manager  │                             │
│                    └─────┬─────┘                             │
│                          │                                    │
│         ┌────────────────┼────────────────┐                  │
│         │                │                │                  │
│  ┌──────▼──────┐  ┌──────▼──────┐  ┌──────▼──────┐         │
│  │   Sign In   │  │  Register   │  │   Password  │         │
│  │   Manager   │  │   Service   │  │   Hasher    │         │
│  └─────────────┘  └─────────────┘  └─────────────┘         │
│                                                               │
└─────────────────────────────────────────────────────────────┘
```

### 3.2 Pros & Cons

| Pros | Cons |
|------|------|
| ✅ Free, no licensing costs | ❌ No built-in social login (needs packages) |
| ✅ Full control over data | ❌ Self-managed security updates |
| ✅ Native .NET integration | ❌ No admin UI out-of-box |
| ✅ Highly customizable | ❌ Manual MFA implementation |
| ✅ Works offline | ❌ More development effort |
| ✅ No vendor lock-in | |

### 3.3 Implementation

#### Database Tables (Auto-generated)
```sql
-- Core Identity Tables
AspNetUsers              -- User accounts
AspNetRoles              -- Role definitions
AspNetUserRoles          -- User-Role mappings
AspNetUserClaims         -- User claims
AspNetUserLogins         -- External login providers
AspNetUserTokens         -- Auth tokens
AspNetRoleClaims         -- Role-based claims
```

#### Extended User Model
```csharp
public class ApplicationUser : IdentityUser
{
    // Custom properties
    public string FullName { get; set; }
    public string? ProfileImageUrl { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? LastLoginAt { get; set; }
    public bool IsActive { get; set; } = true;

    // For customers
    public int? CustomerId { get; set; }
    public Customer? Customer { get; set; }
}
```

#### Configuration
```csharp
// Program.cs
builder.Services.AddIdentity<ApplicationUser, IdentityRole>(options =>
{
    // Password settings
    options.Password.RequireDigit = true;
    options.Password.RequireLowercase = true;
    options.Password.RequireUppercase = true;
    options.Password.RequireNonAlphanumeric = true;
    options.Password.RequiredLength = 8;

    // Lockout settings
    options.Lockout.DefaultLockoutTimeSpan = TimeSpan.FromMinutes(15);
    options.Lockout.MaxFailedAccessAttempts = 5;
    options.Lockout.AllowedForNewUsers = true;

    // User settings
    options.User.RequireUniqueEmail = true;
    options.SignIn.RequireConfirmedEmail = true;
})
.AddEntityFrameworkStores<ApplicationDbContext>()
.AddDefaultTokenProviders();

// JWT Configuration for API
builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidateAudience = true,
        ValidateLifetime = true,
        ValidateIssuerSigningKey = true,
        ValidIssuer = builder.Configuration["Jwt:Issuer"],
        ValidAudience = builder.Configuration["Jwt:Audience"],
        IssuerSigningKey = new SymmetricSecurityKey(
            Encoding.UTF8.GetBytes(builder.Configuration["Jwt:Key"]))
    };
});
```

#### Adding Social Login (Google)
```csharp
builder.Services.AddAuthentication()
    .AddGoogle(options =>
    {
        options.ClientId = builder.Configuration["Google:ClientId"];
        options.ClientSecret = builder.Configuration["Google:ClientSecret"];
    })
    .AddFacebook(options =>
    {
        options.AppId = builder.Configuration["Facebook:AppId"];
        options.AppSecret = builder.Configuration["Facebook:AppSecret"];
    })
    .AddMicrosoftAccount(options =>
    {
        options.ClientId = builder.Configuration["Microsoft:ClientId"];
        options.ClientSecret = builder.Configuration["Microsoft:ClientSecret"];
    });
```

#### Role-Based Authorization
```csharp
// Define roles
public static class UserRoles
{
    public const string SuperAdmin = "SuperAdmin";
    public const string Admin = "Admin";
    public const string Customer = "Customer";
}

// Seed roles
public static async Task SeedRolesAsync(RoleManager<IdentityRole> roleManager)
{
    await roleManager.CreateAsync(new IdentityRole(UserRoles.SuperAdmin));
    await roleManager.CreateAsync(new IdentityRole(UserRoles.Admin));
    await roleManager.CreateAsync(new IdentityRole(UserRoles.Customer));
}

// Use in controllers
[Authorize(Roles = "Admin,SuperAdmin")]
public class AdminController : Controller { }

[Authorize(Roles = "SuperAdmin")]
public class SystemController : Controller { }
```

### 3.4 Cost: **FREE**

---

## 4. Option 2: Azure AD B2C

### 4.1 Overview

Azure Active Directory B2C is a cloud identity service for customer-facing applications.

```
┌─────────────────────────────────────────────────────────────┐
│                      Azure AD B2C                            │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌──────────────────────────────────────────────────────┐   │
│  │                   User Flows                          │   │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐│   │
│  │  │ Sign Up  │ │ Sign In  │ │ Password │ │ Profile  ││   │
│  │  │          │ │          │ │  Reset   │ │  Edit    ││   │
│  │  └──────────┘ └──────────┘ └──────────┘ └──────────┘│   │
│  └──────────────────────────────────────────────────────┘   │
│                          │                                   │
│  ┌───────────────────────▼──────────────────────────────┐   │
│  │               Identity Providers                      │   │
│  │  ┌────────┐ ┌────────┐ ┌────────┐ ┌────────────────┐│   │
│  │  │ Local  │ │ Google │ │Facebook│ │ Microsoft      ││   │
│  │  │Account │ │        │ │        │ │ Account        ││   │
│  │  └────────┘ └────────┘ └────────┘ └────────────────┘│   │
│  └──────────────────────────────────────────────────────┘   │
│                          │                                   │
│                   ┌──────▼──────┐                           │
│                   │   Tokens    │                           │
│                   │  (JWT/OIDC) │                           │
│                   └──────┬──────┘                           │
│                          │                                   │
│              ┌───────────▼───────────┐                      │
│              │   Your Application    │                      │
│              └───────────────────────┘                      │
│                                                               │
└─────────────────────────────────────────────────────────────┘
```

### 4.2 Pros & Cons

| Pros | Cons |
|------|------|
| ✅ Managed service (no maintenance) | ❌ Azure lock-in |
| ✅ Built-in social providers | ❌ Complex custom policies |
| ✅ Enterprise-grade security | ❌ Learning curve |
| ✅ MFA included | ❌ Cost at scale |
| ✅ Customizable UI | ❌ Limited offline capability |
| ✅ Compliance (SOC2, ISO) | ❌ Latency for non-Azure apps |

### 4.3 Implementation

#### Azure Configuration
```json
// appsettings.json
{
  "AzureAdB2C": {
    "Instance": "https://{tenant}.b2clogin.com",
    "ClientId": "your-client-id",
    "Domain": "{tenant}.onmicrosoft.com",
    "SignUpSignInPolicyId": "B2C_1_SignUpSignIn",
    "ResetPasswordPolicyId": "B2C_1_PasswordReset",
    "EditProfilePolicyId": "B2C_1_ProfileEdit"
  }
}
```

#### .NET Integration
```csharp
// Program.cs
builder.Services.AddAuthentication(OpenIdConnectDefaults.AuthenticationScheme)
    .AddMicrosoftIdentityWebApp(builder.Configuration.GetSection("AzureAdB2C"));

builder.Services.AddAuthorization(options =>
{
    options.AddPolicy("Admin", policy =>
        policy.RequireClaim("extension_UserRole", "Admin"));
});
```

### 4.4 Cost

| Tier | MAU (Monthly Active Users) | Price |
|------|---------------------------|-------|
| Free | First 50,000 | $0 |
| P1 | 50,001 - 100,000 | $0.00325/MAU |
| P2 | 100,001+ | $0.00163/MAU |
| MFA | Per authentication | $0.03/auth |

**Example:** 10,000 MAU = **FREE**
**Example:** 100,000 MAU = ~$163/month

---

## 5. Option 3: AWS Cognito

### 5.1 Overview

Amazon Cognito provides authentication, authorization, and user management for web and mobile apps.

```
┌─────────────────────────────────────────────────────────────┐
│                      AWS Cognito                             │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌──────────────────────┐    ┌──────────────────────────┐   │
│  │     User Pools       │    │    Identity Pools        │   │
│  │   (Authentication)   │    │    (Authorization)       │   │
│  │                      │    │                          │   │
│  │  • Sign up/Sign in   │    │  • AWS credentials       │   │
│  │  • Social login      │    │  • Access AWS services   │   │
│  │  • MFA               │    │  • Fine-grained access   │   │
│  │  • Password policies │    │                          │   │
│  └──────────┬───────────┘    └────────────┬─────────────┘   │
│             │                              │                 │
│             └──────────────┬───────────────┘                 │
│                            │                                 │
│                     ┌──────▼──────┐                         │
│                     │    Your     │                         │
│                     │    App      │                         │
│                     └─────────────┘                         │
│                                                               │
└─────────────────────────────────────────────────────────────┘
```

### 5.2 Pros & Cons

| Pros | Cons |
|------|------|
| ✅ Generous free tier | ❌ AWS lock-in |
| ✅ Built-in social login | ❌ Complex for simple needs |
| ✅ Lambda triggers for customization | ❌ UI customization limited |
| ✅ Sync with other AWS services | ❌ Less .NET documentation |
| ✅ Adaptive authentication | ❌ Steeper learning curve |

### 5.3 Implementation

#### .NET Integration
```csharp
// Using Amazon.Extensions.CognitoAuthentication
builder.Services.AddCognitoIdentity();

builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = CookieAuthenticationDefaults.AuthenticationScheme;
    options.DefaultSignInScheme = CookieAuthenticationDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = OpenIdConnectDefaults.AuthenticationScheme;
})
.AddCookie()
.AddOpenIdConnect(options =>
{
    options.Authority = $"https://cognito-idp.{region}.amazonaws.com/{userPoolId}";
    options.ClientId = clientId;
    options.ResponseType = "code";
    options.SaveTokens = true;
});
```

### 5.4 Cost

| Feature | Free Tier | Paid |
|---------|-----------|------|
| MAU (User Pool) | 50,000/month | $0.0055/MAU |
| SAML/OIDC Federation | 50/month | $0.015/MAU |
| Advanced Security | - | $0.05/MAU |

**Example:** 10,000 MAU = **FREE**
**Example:** 100,000 MAU = ~$275/month

---

## 6. Option 4: Auth0

### 6.1 Overview

Auth0 is a flexible, drop-in identity solution with extensive features.

```
┌─────────────────────────────────────────────────────────────┐
│                         Auth0                                │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌────────────────────────────────────────────────────────┐ │
│  │                 Universal Login                         │ │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌───────────┐ │ │
│  │  │  Email/  │ │  Social  │ │Enterprise│ │Passwordless│ │ │
│  │  │ Password │ │  Login   │ │   SSO    │ │           │ │ │
│  │  └──────────┘ └──────────┘ └──────────┘ └───────────┘ │ │
│  └────────────────────────────────────────────────────────┘ │
│                            │                                 │
│  ┌─────────────────────────▼────────────────────────────┐   │
│  │                    Auth0 Platform                     │   │
│  │  ┌────────┐ ┌────────┐ ┌────────┐ ┌────────────────┐│   │
│  │  │ Rules  │ │ Hooks  │ │ Actions│ │   Management   ││   │
│  │  │        │ │        │ │        │ │      API       ││   │
│  │  └────────┘ └────────┘ └────────┘ └────────────────┘│   │
│  └──────────────────────────────────────────────────────┘   │
│                            │                                 │
│                     ┌──────▼──────┐                         │
│                     │    JWT      │                         │
│                     │   Tokens    │                         │
│                     └──────┬──────┘                         │
│                            │                                 │
│              ┌─────────────▼─────────────┐                  │
│              │    Your Application       │                  │
│              └───────────────────────────┘                  │
│                                                               │
└─────────────────────────────────────────────────────────────┘
```

### 6.2 Pros & Cons

| Pros | Cons |
|------|------|
| ✅ Fastest implementation | ❌ Expensive at scale |
| ✅ Excellent documentation | ❌ Vendor lock-in |
| ✅ Beautiful default UI | ❌ Data residency concerns |
| ✅ 30+ social providers | ❌ Limited free tier |
| ✅ Extensive SDKs | ❌ Some features need paid plans |
| ✅ Actions for customization | |

### 6.3 Implementation

#### .NET Integration
```csharp
// Program.cs
builder.Services.AddAuth0WebAppAuthentication(options =>
{
    options.Domain = builder.Configuration["Auth0:Domain"];
    options.ClientId = builder.Configuration["Auth0:ClientId"];
    options.ClientSecret = builder.Configuration["Auth0:ClientSecret"];
});

// For API
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.Authority = $"https://{builder.Configuration["Auth0:Domain"]}/";
        options.Audience = builder.Configuration["Auth0:Audience"];
    });
```

### 6.4 Cost

| Plan | MAU | Price/Month | Features |
|------|-----|-------------|----------|
| **Free** | 7,500 | $0 | 2 social providers, basic |
| **Essentials** | 7,500 | $35 | Unlimited social, MFA |
| **Professional** | 10,000 | $240 | Custom domains, roles |
| **Enterprise** | Custom | Custom | SLA, dedicated support |

**Example:** 7,500 MAU = $35/month (Essentials)
**Example:** 50,000 MAU = ~$800-1,200/month

---

## 7. Option 5: Duende IdentityServer

### 7.1 Overview

Enterprise-grade OpenID Connect and OAuth 2.0 framework for ASP.NET Core.

### 7.2 Pros & Cons

| Pros | Cons |
|------|------|
| ✅ Full OIDC/OAuth compliance | ❌ Commercial license required |
| ✅ Complete control | ❌ Complex implementation |
| ✅ Self-hosted (data ownership) | ❌ Requires maintenance |
| ✅ Highly extensible | ❌ Overkill for simple apps |
| ✅ Enterprise features | ❌ $1,500+/year license |

### 7.3 Cost

| Edition | Price/Year |
|---------|------------|
| Starter | $1,500 |
| Business | $6,000 |
| Enterprise | $12,000 |

**Best for:** Enterprise applications needing full OAuth/OIDC compliance.

---

## 8. Option 6: Keycloak

### 8.1 Overview

Open-source identity and access management solution.

### 8.2 Pros & Cons

| Pros | Cons |
|------|------|
| ✅ Completely free | ❌ Complex setup |
| ✅ Feature-rich | ❌ Java-based (not .NET native) |
| ✅ Enterprise features included | ❌ Requires infrastructure |
| ✅ No vendor lock-in | ❌ Maintenance burden |
| ✅ Active community | ❌ Steeper learning curve |

### 8.3 Cost: **FREE** (self-hosted infrastructure costs apply)

---

## 9. Comparison Summary

### 9.1 Feature Comparison

| Feature | ASP.NET Identity | Azure AD B2C | AWS Cognito | Auth0 |
|---------|------------------|--------------|-------------|-------|
| **Email/Password** | ✅ | ✅ | ✅ | ✅ |
| **Social Login** | ✅ (packages) | ✅ | ✅ | ✅ |
| **MFA** | ✅ (manual) | ✅ | ✅ | ✅ |
| **Passwordless** | ✅ (manual) | ✅ | ✅ | ✅ |
| **SSO/SAML** | ❌ | ✅ | ✅ | ✅ |
| **Custom UI** | ✅ Full | ✅ Limited | ✅ Limited | ✅ Good |
| **Admin Dashboard** | ❌ Build | ✅ | ✅ | ✅ |
| **Compliance** | Manual | ✅ | ✅ | ✅ |
| **.NET Integration** | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐⭐⭐ |

### 9.2 Cost Comparison (10,000 MAU)

| Solution | Monthly Cost | Notes |
|----------|--------------|-------|
| **ASP.NET Identity** | $0 | Self-hosted |
| **Azure AD B2C** | $0 | Free tier |
| **AWS Cognito** | $0 | Free tier |
| **Auth0** | $35-240 | Plan dependent |
| **Duende IdentityServer** | $125 | License/12 months |
| **Keycloak** | $0 | Infrastructure only |

### 9.3 Cost Comparison (100,000 MAU)

| Solution | Monthly Cost | Notes |
|----------|--------------|-------|
| **ASP.NET Identity** | $0 | Self-hosted |
| **Azure AD B2C** | ~$163 | P1 pricing |
| **AWS Cognito** | ~$275 | Standard pricing |
| **Auth0** | ~$1,000+ | Enterprise needed |
| **Duende IdentityServer** | $125 | License/12 months |
| **Keycloak** | $0 | Infrastructure only |

---

## 10. My Recommendation

### 10.1 For Your MVP: **ASP.NET Core Identity + Social Login Packages**

```
Recommended Stack:
┌─────────────────────────────────────────────────────────────┐
│                                                               │
│  ┌─────────────────────────────────────────────────────────┐│
│  │            ASP.NET Core Identity                         ││
│  │                                                          ││
│  │  + Microsoft.AspNetCore.Authentication.Google            ││
│  │  + Microsoft.AspNetCore.Authentication.Facebook          ││
│  │  + QRCoder (for TOTP MFA)                               ││
│  │                                                          ││
│  └─────────────────────────────────────────────────────────┘│
│                            │                                 │
│                     ┌──────▼──────┐                         │
│                     │  SQL Server │                         │
│                     │  (Identity  │                         │
│                     │   Tables)   │                         │
│                     └─────────────┘                         │
│                                                               │
└─────────────────────────────────────────────────────────────┘
```

### 10.2 Why ASP.NET Core Identity for MVP?

| Reason | Explanation |
|--------|-------------|
| **Cost** | Completely free |
| **Control** | Full ownership of user data |
| **Integration** | Native .NET, no external dependencies |
| **Simplicity** | Straightforward for your requirements |
| **Flexibility** | Easy to customize for your needs |
| **Future** | Can migrate to Azure AD B2C later if needed |

### 10.3 Recommended Implementation Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                        IDENTITY ARCHITECTURE                         │
├─────────────────────────────────────────────────────────────────────┤
│                                                                       │
│   CUSTOMER AUTHENTICATION              ADMIN AUTHENTICATION          │
│   ────────────────────────             ────────────────────          │
│                                                                       │
│   ┌─────────────────────┐              ┌─────────────────────┐      │
│   │   Public Website    │              │    Admin Panel      │      │
│   │                     │              │                     │      │
│   │  • Email/Password   │              │  • Email/Password   │      │
│   │  • Google Login     │              │  • MFA Required     │      │
│   │  • Facebook Login   │              │  • Role-based       │      │
│   │  • Guest Checkout   │              │                     │      │
│   └──────────┬──────────┘              └──────────┬──────────┘      │
│              │                                    │                  │
│              └────────────────┬───────────────────┘                  │
│                               │                                      │
│                        ┌──────▼──────┐                              │
│                        │  ASP.NET    │                              │
│                        │  Core       │                              │
│                        │  Identity   │                              │
│                        └──────┬──────┘                              │
│                               │                                      │
│         ┌─────────────────────┼─────────────────────┐               │
│         │                     │                     │               │
│   ┌─────▼─────┐        ┌─────▼─────┐        ┌─────▼─────┐          │
│   │ Sign In   │        │   User    │        │   Token   │          │
│   │ Manager   │        │  Manager  │        │  Service  │          │
│   └───────────┘        └───────────┘        └───────────┘          │
│                               │                                      │
│                        ┌──────▼──────┐                              │
│                        │  SQL Server │                              │
│                        │  AspNet*    │                              │
│                        │  Tables     │                              │
│                        └─────────────┘                              │
│                                                                       │
│   API AUTHENTICATION                                                 │
│   ──────────────────                                                 │
│                                                                       │
│   ┌─────────────────────┐         ┌─────────────────────┐           │
│   │   Mobile App        │         │   External APIs     │           │
│   │   (Future)          │         │   (Webhooks)        │           │
│   └──────────┬──────────┘         └──────────┬──────────┘           │
│              │                               │                       │
│              └───────────────┬───────────────┘                       │
│                              │                                       │
│                       ┌──────▼──────┐                               │
│                       │  JWT Bearer │                               │
│                       │  Tokens     │                               │
│                       └─────────────┘                               │
│                                                                       │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 11. Implementation Plan for ASP.NET Core Identity

### 11.1 Phase 1: Basic Setup (Week 1)

```csharp
// 1. Install packages
// Microsoft.AspNetCore.Identity.EntityFrameworkCore
// Microsoft.AspNetCore.Authentication.JwtBearer

// 2. Create ApplicationUser
public class ApplicationUser : IdentityUser
{
    public string FullName { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? LastLoginAt { get; set; }
    public bool IsActive { get; set; } = true;

    // Link to Customer entity
    public int? CustomerId { get; set; }
    public virtual Customer? Customer { get; set; }
}

// 3. Configure DbContext
public class ApplicationDbContext : IdentityDbContext<ApplicationUser>
{
    // ... existing DbSets
}

// 4. Add migration
// dotnet ef migrations add AddIdentity
// dotnet ef database update
```

### 11.2 Phase 2: Social Login (Week 2)

```csharp
// Install packages
// Microsoft.AspNetCore.Authentication.Google
// Microsoft.AspNetCore.Authentication.Facebook

// Configure in Program.cs
builder.Services.AddAuthentication()
    .AddGoogle(options =>
    {
        options.ClientId = builder.Configuration["Auth:Google:ClientId"]!;
        options.ClientSecret = builder.Configuration["Auth:Google:ClientSecret"]!;
        options.Events.OnCreatingTicket = async context =>
        {
            // Custom logic after Google login
            var email = context.Principal?.FindFirst(ClaimTypes.Email)?.Value;
            // Create/link customer record
        };
    })
    .AddFacebook(options =>
    {
        options.AppId = builder.Configuration["Auth:Facebook:AppId"]!;
        options.AppSecret = builder.Configuration["Auth:Facebook:AppSecret"]!;
    });
```

### 11.3 Phase 3: MFA for Admins (Week 3)

```csharp
// Install package
// QRCoder (for generating QR codes for authenticator apps)

// MFA Service
public class MfaService
{
    private readonly UserManager<ApplicationUser> _userManager;

    public async Task<string> GenerateQrCodeUri(ApplicationUser user)
    {
        var key = await _userManager.GetAuthenticatorKeyAsync(user);
        if (string.IsNullOrEmpty(key))
        {
            await _userManager.ResetAuthenticatorKeyAsync(user);
            key = await _userManager.GetAuthenticatorKeyAsync(user);
        }

        return $"otpauth://totp/TourManagement:{user.Email}?secret={key}&issuer=TourManagement";
    }

    public async Task<bool> VerifyCode(ApplicationUser user, string code)
    {
        return await _userManager.VerifyTwoFactorTokenAsync(
            user,
            _userManager.Options.Tokens.AuthenticatorTokenProvider,
            code);
    }
}
```

### 11.4 Phase 4: JWT for API (Week 4)

```csharp
// JWT Token Service
public class JwtTokenService
{
    private readonly IConfiguration _configuration;
    private readonly UserManager<ApplicationUser> _userManager;

    public async Task<string> GenerateTokenAsync(ApplicationUser user)
    {
        var roles = await _userManager.GetRolesAsync(user);
        var claims = new List<Claim>
        {
            new(ClaimTypes.NameIdentifier, user.Id),
            new(ClaimTypes.Email, user.Email!),
            new(ClaimTypes.Name, user.FullName),
            new("CustomerId", user.CustomerId?.ToString() ?? ""),
        };

        claims.AddRange(roles.Select(role => new Claim(ClaimTypes.Role, role)));

        var key = new SymmetricSecurityKey(
            Encoding.UTF8.GetBytes(_configuration["Jwt:Key"]!));
        var credentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var token = new JwtSecurityToken(
            issuer: _configuration["Jwt:Issuer"],
            audience: _configuration["Jwt:Audience"],
            claims: claims,
            expires: DateTime.UtcNow.AddHours(24),
            signingCredentials: credentials
        );

        return new JwtSecurityTokenHandler().WriteToken(token);
    }
}
```

---

## 12. Database Schema for Identity

### 12.1 Extended Identity Tables

```sql
-- Standard ASP.NET Identity tables (auto-generated)
-- AspNetUsers, AspNetRoles, AspNetUserRoles, etc.

-- Extended User Properties (added to AspNetUsers)
ALTER TABLE AspNetUsers ADD
    FullName NVARCHAR(200) NOT NULL DEFAULT '',
    ProfileImageUrl NVARCHAR(500) NULL,
    CustomerId INT NULL,
    IsActive BIT NOT NULL DEFAULT 1,
    CreatedAt DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    LastLoginAt DATETIME2 NULL;

-- Foreign key to Customers table
ALTER TABLE AspNetUsers
ADD CONSTRAINT FK_AspNetUsers_Customers
FOREIGN KEY (CustomerId) REFERENCES Customers(Id);

-- Admin-specific table
CREATE TABLE AdminProfiles (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    UserId NVARCHAR(450) NOT NULL,
    Department NVARCHAR(100) NULL,
    Position NVARCHAR(100) NULL,
    MfaEnabled BIT NOT NULL DEFAULT 0,
    LastPasswordChange DATETIME2 NULL,
    PasswordExpiresAt DATETIME2 NULL,

    CONSTRAINT FK_AdminProfiles_Users
    FOREIGN KEY (UserId) REFERENCES AspNetUsers(Id)
);

-- Login Audit Log
CREATE TABLE LoginAuditLogs (
    Id BIGINT IDENTITY(1,1) PRIMARY KEY,
    UserId NVARCHAR(450) NULL,
    Email NVARCHAR(256) NOT NULL,
    LoginTime DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    IPAddress NVARCHAR(45) NULL,
    UserAgent NVARCHAR(500) NULL,
    LoginResult NVARCHAR(50) NOT NULL, -- Success, Failed, Locked
    FailureReason NVARCHAR(200) NULL
);

CREATE INDEX IX_LoginAuditLogs_UserId ON LoginAuditLogs(UserId);
CREATE INDEX IX_LoginAuditLogs_LoginTime ON LoginAuditLogs(LoginTime DESC);
```

---

## 13. Security Best Practices

### 13.1 Password Policy

```csharp
options.Password.RequireDigit = true;
options.Password.RequireLowercase = true;
options.Password.RequireUppercase = true;
options.Password.RequireNonAlphanumeric = true;
options.Password.RequiredLength = 12;        // Strong minimum
options.Password.RequiredUniqueChars = 4;
```

### 13.2 Account Lockout

```csharp
options.Lockout.DefaultLockoutTimeSpan = TimeSpan.FromMinutes(30);
options.Lockout.MaxFailedAccessAttempts = 5;
options.Lockout.AllowedForNewUsers = true;
```

### 13.3 Token Security

```csharp
// Short-lived access tokens
options.Tokens.AuthenticatorTokenProvider = TokenOptions.DefaultAuthenticatorProvider;

// JWT Configuration
{
    "Jwt": {
        "Key": "your-256-bit-secret-key-here-minimum-32-chars",
        "Issuer": "https://yourdomain.com",
        "Audience": "https://yourdomain.com",
        "ExpiryInHours": 24,
        "RefreshTokenExpiryInDays": 7
    }
}
```

### 13.4 Security Headers

```csharp
// Add security headers middleware
app.Use(async (context, next) =>
{
    context.Response.Headers.Add("X-Content-Type-Options", "nosniff");
    context.Response.Headers.Add("X-Frame-Options", "DENY");
    context.Response.Headers.Add("X-XSS-Protection", "1; mode=block");
    context.Response.Headers.Add("Referrer-Policy", "strict-origin-when-cross-origin");
    context.Response.Headers.Add("Content-Security-Policy",
        "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline';");
    await next();
});
```

---

## 14. Migration Path

### 14.1 Future Migration to Azure AD B2C (If Needed)

```
When to consider migration:
├── > 50,000 active users
├── Enterprise SSO requirements
├── Compliance requirements (SOC2, ISO)
├── Need managed MFA service
└── Hiring dedicated identity team

Migration steps:
1. Export user data (excluding passwords)
2. Configure Azure AD B2C tenant
3. Set up user flows
4. Implement parallel authentication
5. Migrate users with password reset
6. Gradual rollout
7. Deprecate old system
```

---

## 15. Summary

### Final Recommendation

| Phase | Solution | Reason |
|-------|----------|--------|
| **MVP** | ASP.NET Core Identity | Free, full control, fastest for .NET |
| **Growth (10k+ users)** | Keep ASP.NET Identity | Still free, works well |
| **Enterprise (50k+)** | Consider Azure AD B2C | Managed service benefits |

### Implementation Priority

| Priority | Feature | Timeline |
|----------|---------|----------|
| 1 | Email/Password authentication | Week 1 |
| 2 | Role-based authorization | Week 1 |
| 3 | Password reset flow | Week 1 |
| 4 | Google social login | Week 2 |
| 5 | Facebook social login | Week 2 |
| 6 | Email verification | Week 2 |
| 7 | MFA for admins | Week 3 |
| 8 | JWT tokens for API | Week 3-4 |
| 9 | Audit logging | Week 4 |

### Cost Summary

| Solution | MVP Cost | Scale Cost (100k MAU) |
|----------|----------|----------------------|
| **ASP.NET Identity** | **$0** | **$0** |
| Azure AD B2C | $0 | ~$163/mo |
| AWS Cognito | $0 | ~$275/mo |
| Auth0 | $35/mo | ~$1,000+/mo |

**Recommended: ASP.NET Core Identity** - Zero cost, full control, perfect for .NET developers.
