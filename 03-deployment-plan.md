# Deployment Plan - Tour & Event Management MVP

## Overview
This document outlines the deployment strategy, infrastructure setup, and DevOps practices for the Tour & Event Management platform.

---

## 1. Environment Strategy

### Environment Overview
```
┌─────────────────────────────────────────────────────────────────┐
│                     ENVIRONMENT PIPELINE                         │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│   LOCAL DEV          STAGING              PRODUCTION             │
│   ─────────          ───────              ──────────             │
│   Developer          Testing &            Live Site              │
│   Machines           UAT                                         │
│                                                                   │
│   SQL Express        Azure SQL            Azure SQL              │
│   LocalHost          (Basic)              (Standard S1)          │
│   Debug Mode         Staging Slot         Production Slot        │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘
```

### Environment Details

| Environment | Purpose | URL Pattern | Database |
|-------------|---------|-------------|----------|
| **Local** | Development | localhost:5001 | SQL Server Express |
| **Staging** | Testing/UAT | staging.yourdomain.com | Azure SQL Basic |
| **Production** | Live | www.yourdomain.com | Azure SQL S1 |

---

## 2. Azure Infrastructure

### 2.1 Resource Group Structure
```
Resource Group: rg-tourmanagement-{env}
├── App Service Plan: asp-tourmanagement-{env}
├── App Service: app-tourmanagement-{env}
├── SQL Server: sql-tourmanagement-{env}
├── SQL Database: sqldb-tourmanagement-{env}
├── Storage Account: sttourmanagement{env}
├── Redis Cache: redis-tourmanagement-{env}
├── Application Insights: appi-tourmanagement-{env}
├── Key Vault: kv-tourmanagement-{env}
└── CDN Profile: cdn-tourmanagement-{env}
```

### 2.2 Recommended Azure Services

#### App Service (Web Hosting)
| Tier | Environment | Specs | Cost/Month |
|------|-------------|-------|------------|
| B1 | Staging | 1 core, 1.75 GB RAM | ~$13 |
| S1 | Production | 1 core, 1.75 GB RAM, Auto-scale | ~$70 |
| P1v2 | Production (Scale) | 1 core, 3.5 GB RAM | ~$146 |

#### Azure SQL Database
| Tier | Environment | Specs | Cost/Month |
|------|-------------|-------|------------|
| Basic | Staging | 5 DTU, 2 GB | ~$5 |
| S1 | Production | 20 DTU, 250 GB | ~$30 |
| S2 | Production (Scale) | 50 DTU, 250 GB | ~$75 |

#### Supporting Services
| Service | Tier | Cost/Month |
|---------|------|------------|
| Azure Blob Storage | Standard LRS | ~$5-20 |
| Azure CDN | Standard | ~$10-30 |
| Redis Cache | Basic C0 | ~$16 |
| Application Insights | Free tier | $0 (5GB/month) |
| Key Vault | Standard | ~$0.03/operation |

---

## 3. CI/CD Pipeline

### 3.1 Git Branching Strategy
```
main (production)
│
├── develop (staging)
│   │
│   ├── feature/tour-listing
│   ├── feature/booking-system
│   ├── feature/payment-integration
│   └── bugfix/calendar-fix
│
└── hotfix/critical-payment-bug
```

### 3.2 Azure DevOps Pipeline

#### Build Pipeline (azure-pipelines-build.yml)
```yaml
trigger:
  branches:
    include:
      - main
      - develop
      - feature/*

pool:
  vmImage: 'ubuntu-latest'

variables:
  buildConfiguration: 'Release'
  dotnetVersion: '8.0.x'

stages:
- stage: Build
  jobs:
  - job: BuildJob
    steps:
    - task: UseDotNet@2
      inputs:
        version: '$(dotnetVersion)'

    - task: DotNetCoreCLI@2
      displayName: 'Restore packages'
      inputs:
        command: 'restore'
        projects: '**/*.csproj'

    - task: DotNetCoreCLI@2
      displayName: 'Build solution'
      inputs:
        command: 'build'
        projects: '**/*.csproj'
        arguments: '--configuration $(buildConfiguration)'

    - task: DotNetCoreCLI@2
      displayName: 'Run tests'
      inputs:
        command: 'test'
        projects: '**/*Tests.csproj'
        arguments: '--configuration $(buildConfiguration) --collect:"XPlat Code Coverage"'

    - task: DotNetCoreCLI@2
      displayName: 'Publish'
      inputs:
        command: 'publish'
        publishWebProjects: true
        arguments: '--configuration $(buildConfiguration) --output $(Build.ArtifactStagingDirectory)'

    - task: PublishBuildArtifacts@1
      inputs:
        pathToPublish: '$(Build.ArtifactStagingDirectory)'
        artifactName: 'webapp'
```

#### Release Pipeline
```yaml
stages:
- stage: DeployStaging
  condition: eq(variables['Build.SourceBranch'], 'refs/heads/develop')
  jobs:
  - deployment: DeployToStaging
    environment: 'Staging'
    strategy:
      runOnce:
        deploy:
          steps:
          - task: AzureWebApp@1
            inputs:
              azureSubscription: 'Azure-Subscription'
              appType: 'webApp'
              appName: 'app-tourmanagement-staging'
              package: '$(Pipeline.Workspace)/webapp/**/*.zip'

- stage: DeployProduction
  condition: eq(variables['Build.SourceBranch'], 'refs/heads/main')
  jobs:
  - deployment: DeployToProduction
    environment: 'Production'
    strategy:
      runOnce:
        deploy:
          steps:
          - task: AzureWebApp@1
            inputs:
              azureSubscription: 'Azure-Subscription'
              appType: 'webApp'
              appName: 'app-tourmanagement-prod'
              deployToSlotOrASE: true
              slotName: 'staging'
              package: '$(Pipeline.Workspace)/webapp/**/*.zip'

          # Swap staging slot to production
          - task: AzureAppServiceManage@0
            inputs:
              azureSubscription: 'Azure-Subscription'
              action: 'Swap Slots'
              webAppName: 'app-tourmanagement-prod'
              sourceSlot: 'staging'
              targetSlot: 'production'
```

### 3.3 Alternative: GitHub Actions
```yaml
name: Build and Deploy

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v4

    - name: Setup .NET
      uses: actions/setup-dotnet@v4
      with:
        dotnet-version: '8.0.x'

    - name: Restore dependencies
      run: dotnet restore

    - name: Build
      run: dotnet build --no-restore --configuration Release

    - name: Test
      run: dotnet test --no-build --configuration Release

    - name: Publish
      run: dotnet publish -c Release -o ./publish

    - name: Deploy to Azure
      uses: azure/webapps-deploy@v2
      with:
        app-name: 'app-tourmanagement-prod'
        publish-profile: ${{ secrets.AZURE_WEBAPP_PUBLISH_PROFILE }}
        package: ./publish
```

---

## 4. Database Deployment

### 4.1 Entity Framework Migrations Strategy
```
Migration Approach:
├── Code-First with EF Core
├── Migrations stored in /Migrations folder
├── Automatic migration on startup (Development only)
└── Manual migration script for Production

Commands:
├── dotnet ef migrations add InitialCreate
├── dotnet ef migrations add AddBookingStatus
├── dotnet ef database update (Dev/Staging)
└── dotnet ef migrations script (Production)
```

### 4.2 Database Deployment Process
```
Development:
├── Auto-apply migrations on app startup
└── Seed data for testing

Staging:
├── Apply migrations via pipeline task
├── Run integration tests
└── Verify data integrity

Production:
├── Generate migration script
├── Review script manually
├── Apply via Azure SQL Query Editor or SSMS
├── Backup before migration
└── Rollback plan ready
```

### 4.3 Migration Pipeline Task
```yaml
- task: DotNetCoreCLI@2
  displayName: 'Apply EF Migrations'
  inputs:
    command: 'custom'
    custom: 'ef'
    arguments: 'database update --project src/TourManagement.Data --startup-project src/TourManagement.Web'
  env:
    ConnectionStrings__DefaultConnection: $(DatabaseConnectionString)
```

---

## 5. Configuration Management

### 5.1 App Settings Structure
```json
// appsettings.json (base)
{
  "Logging": { ... },
  "AllowedHosts": "*"
}

// appsettings.Development.json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost;Database=TourManagement;..."
  }
}

// appsettings.Production.json
{
  "ConnectionStrings": {
    "DefaultConnection": "#{DatabaseConnectionString}#"
  }
}
```

### 5.2 Azure Key Vault Integration
```
Secrets to Store:
├── DatabaseConnectionString
├── Stripe-SecretKey
├── Stripe-WebhookSecret
├── SendGrid-ApiKey
├── Twilio-AccountSid
├── Twilio-AuthToken
├── Google-AnalyticsId
└── JWT-SecretKey

Access Pattern:
├── App Service Managed Identity enabled
├── Key Vault access policy for App Service
└── Configuration provider loads secrets at startup
```

### 5.3 Environment Variables (Azure App Service)
```
Application Settings:
├── ASPNETCORE_ENVIRONMENT = Production
├── ApplicationInsights__InstrumentationKey = xxx
├── Stripe__Mode = Live
└── Features__WhatsAppEnabled = true

Connection Strings:
├── DefaultConnection (SQLAzure)
├── RedisConnection (Custom)
└── BlobStorage (Custom)
```

---

## 6. Deployment Checklist

### 6.1 Pre-Deployment Checklist
```
Code Quality:
☐ All unit tests passing
☐ Integration tests passing
☐ Code review completed
☐ No critical/high security issues
☐ Performance testing passed

Configuration:
☐ Environment variables set
☐ Connection strings configured
☐ API keys in Key Vault
☐ CORS settings correct
☐ SSL certificate valid

Database:
☐ Migration scripts reviewed
☐ Database backup taken
☐ Rollback script prepared
☐ Data validation queries ready

External Services:
☐ Stripe webhook URL updated
☐ SendGrid domain verified
☐ Twilio WhatsApp approved
☐ Google Analytics property created
```

### 6.2 Deployment Steps
```
Phase 1: Pre-Deployment
1. Notify team of deployment window
2. Take database backup
3. Verify all configuration
4. Run smoke tests on staging

Phase 2: Deployment
1. Deploy to staging slot
2. Run health checks
3. Verify critical paths
4. Swap to production

Phase 3: Post-Deployment
1. Monitor Application Insights
2. Check error rates
3. Verify webhook connectivity
4. Test booking flow end-to-end
5. Confirm email/WhatsApp notifications
```

### 6.3 Rollback Procedure
```
Immediate Rollback (< 5 minutes):
1. Swap slots back (staging <-> production)
2. Verify rollback successful
3. Investigate issue

Database Rollback:
1. Restore from pre-deployment backup
2. Apply reverse migration if available
3. Verify data integrity
```

---

## 7. Monitoring & Observability

### 7.1 Application Insights Setup
```
Monitoring Configured:
├── Request tracking
├── Dependency tracking (SQL, HTTP, Redis)
├── Exception logging
├── Custom events (bookings, payments)
├── Performance metrics
└── Availability tests

Alerts Configured:
├── Error rate > 5% (Critical)
├── Response time > 3s (Warning)
├── Failed dependencies (Critical)
├── Availability < 99% (Critical)
└── High CPU/Memory (Warning)
```

### 7.2 Log Management
```
Log Levels:
├── Error: Exceptions, failed payments
├── Warning: Validation failures, rate limits
├── Information: Booking created, email sent
└── Debug: Detailed flow (Development only)

Log Storage:
├── Application Insights (30 days)
├── Azure Log Analytics (90 days)
└── Blob Storage archive (1 year for compliance)
```

### 7.3 Health Checks
```csharp
// Health check endpoints
/health          - Overall health status
/health/ready    - Readiness probe
/health/live     - Liveness probe

Checks Include:
├── Database connectivity
├── Redis connectivity
├── Stripe API reachable
├── SendGrid API reachable
└── Blob Storage accessible
```

---

## 8. Security Measures

### 8.1 Infrastructure Security
```
Network Security:
├── HTTPS only (redirect HTTP)
├── TLS 1.2+ required
├── Azure Firewall rules
├── SQL Server firewall (App Service IPs only)
└── CORS configured for domain only

Application Security:
├── ASP.NET Core Identity
├── JWT token authentication (admin)
├── CSRF protection enabled
├── Input validation
├── SQL injection prevention (EF Core)
├── XSS prevention
└── Rate limiting
```

### 8.2 Secrets Management
```
Never Store in Code:
├── Connection strings
├── API keys
├── Certificates
└── Passwords

Storage Locations:
├── Azure Key Vault (Production)
├── User Secrets (Development)
└── Environment variables (CI/CD)
```

### 8.3 Compliance
```
GDPR Compliance:
├── Customer consent tracking
├── Data export capability
├── Data deletion (right to be forgotten)
├── Privacy policy implementation
└── Cookie consent banner

PCI DSS:
├── Stripe handles card data
├── No card numbers stored
├── Tokenized payments only
└── Audit logging enabled
```

---

## 9. Disaster Recovery

### 9.1 Backup Strategy
```
Database Backups:
├── Azure SQL automatic backups (7-35 days)
├── Point-in-time restore available
├── Geo-redundant backup storage
└── Monthly backup export to blob storage

Application:
├── Git repository (full history)
├── Infrastructure as Code (ARM/Bicep)
└── Configuration in Key Vault

File Storage:
├── Azure Blob geo-replication
└── Weekly backup to secondary region
```

### 9.2 Recovery Time Objectives
| Component | RTO | RPO |
|-----------|-----|-----|
| Web Application | 15 min | 0 (stateless) |
| Database | 1 hour | 5 min |
| File Storage | 30 min | 1 hour |
| Full System | 2 hours | 5 min |

---

## 10. Go-Live Plan

### Week Before Launch
```
Day -7:
☐ Final security audit
☐ Performance testing complete
☐ Load testing (100+ concurrent users)

Day -5:
☐ Staging environment mirrors production
☐ Full end-to-end testing
☐ Payment testing with real Stripe

Day -3:
☐ DNS configuration prepared
☐ SSL certificates ready
☐ CDN configured

Day -1:
☐ Final deployment to production
☐ Database seeded with initial content
☐ All integrations verified
☐ Team briefed on monitoring
```

### Launch Day
```
T-2 hours:
☐ Final smoke tests
☐ Monitoring dashboards ready
☐ Support team on standby

T-0 (Go Live):
☐ DNS switch / Go live
☐ Verify site accessible
☐ Test critical paths
☐ Monitor metrics closely

T+1 hour:
☐ First booking test
☐ Payment verification
☐ Notification delivery check

T+24 hours:
☐ Review error logs
☐ Check performance metrics
☐ Gather initial feedback
```

---

## Summary

| Phase | Duration | Key Activities |
|-------|----------|----------------|
| Infrastructure Setup | Week 1 | Azure resources, CI/CD pipeline |
| Staging Deployment | Ongoing | Continuous deployments |
| Production Prep | Week 10-11 | Security, performance, testing |
| Go-Live | Week 12 | DNS switch, monitoring |
| Hypercare | Week 12-14 | Close monitoring, quick fixes |
