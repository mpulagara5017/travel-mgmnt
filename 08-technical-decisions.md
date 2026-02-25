# Technical Decisions - Tour & Event Management Platform

## Document Purpose
This document outlines detailed technical decisions across all major technology areas for the Travel Management platform, providing justification, alternatives considered, and implementation guidelines.

---

## 1. Version Control & Collaboration - GitHub

### Decision
**GitHub** as the primary version control and collaboration platform.

### Justification
| Criteria | Decision Rationale |
|----------|---------------------|
| **Integration** | Native integration with Azure DevOps, Azure Pipelines, and GitHub Actions |
| **Code Review** | Pull Request workflow with required reviewers and branch protection |
| **Security** | Dependabot for dependency scanning, Secret scanning, Code scanning (CodeQL) |
| **Collaboration** | Issues, Projects (Kanban), Discussions, Wiki for documentation |
| **CI/CD** | GitHub Actions for automated workflows |

### Repository Structure
```
travel-mgmnt/
├── .github/
│   ├── workflows/           # GitHub Actions CI/CD
│   ├── CODEOWNERS          # Code ownership rules
│   └── pull_request_template.md
├── src/
│   ├── TravelMgmt.API/     # .NET Web API
│   ├── TravelMgmt.Core/    # Domain/Business Logic
│   ├── TravelMgmt.Infrastructure/
│   └── TravelMgmt.Web/     # Frontend (React/Blazor)
├── tests/
│   ├── TravelMgmt.UnitTests/
│   ├── TravelMgmt.IntegrationTests/
│   └── TravelMgmt.E2ETests/
├── docs/
└── infra/                  # IaC (Terraform/Bicep)
```

### Branching Strategy
**Git Flow (Simplified)**
- `main` - Production-ready code
- `develop` - Integration branch
- `feature/*` - Feature branches
- `release/*` - Release preparation
- `hotfix/*` - Production hotfixes

### Branch Protection Rules
- Require pull request reviews (minimum 1 reviewer)
- Require status checks (build, test, lint)
- Require signed commits (recommended)
- No direct pushes to `main` or `develop`

---

## 2. AI Integration - Claude + GLM-5

### Decision
**Hybrid AI approach** using Claude (Anthropic) as primary LLM and GLM-5 as secondary/fallback.

### Use Cases
| Feature | AI Provider | Purpose |
|---------|-------------|---------|
| **Travel Recommendations** | Claude | Personalized tour suggestions based on preferences |
| **Itinerary Generation** | Claude | AI-generated travel itineraries |
| **Customer Support Chatbot** | Claude/GLM-5 | 24/7 automated customer assistance |
| **Content Generation** | Claude | Tour descriptions, SEO content |
| **Translation** | GLM-5 | Multi-language support (especially Asian languages) |
| **Sentiment Analysis** | Claude | Review analysis and feedback processing |

### Architecture Pattern - RAG (Retrieval-Augmented Generation)
```
┌─────────────────────────────────────────────────────────────────┐
│                      AI ORCHESTRATION LAYER                      │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │                    AI Gateway Service                        ││
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐  ││
│  │  │   Claude     │  │    GLM-5     │  │  Model Router    │  ││
│  │  │   Adapter    │  │   Adapter    │  │  (Cost/Latency)  │  ││
│  │  └──────────────┘  └──────────────┘  └──────────────────┘  ││
│  └─────────────────────────────────────────────────────────────┘│
│                              │                                   │
│  ┌───────────────────────────▼─────────────────────────────────┐│
│  │                    KNOWLEDGE BASE                            ││
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐  ││
│  │  │ Tour Data    │  │ FAQ/Policies │  │ Destination Info │  ││
│  │  │ (Vector DB)  │  │  (Embeddings)│  │   (Real-time)    │  ││
│  │  └──────────────┘  └──────────────┘  └──────────────────┘  ││
│  └─────────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────┘
```

### Implementation Strategy
```csharp
// AI Gateway Pattern
public interface IAIProvider
{
    Task<string> GenerateResponseAsync(string prompt, AIContext context);
    Task<float[]> GetEmbeddingsAsync(string text);
}

public class AIGatewayService
{
    private readonly IAIProvider _primaryProvider;   // Claude
    private readonly IAIProvider _fallbackProvider;  // GLM-5

    public async Task<AIResponse> ProcessAsync(AIRequest request)
    {
        // Route based on use case, cost, latency requirements
        var provider = SelectProvider(request);
        return await provider.GenerateResponseAsync(request);
    }
}
```

### Vector Database Choice
**Azure AI Search** (formerly Cognitive Search) or **Qdrant** for embeddings storage.

### Cost Optimization
- Use Claude for complex reasoning tasks
- Use GLM-5 for high-volume, simpler tasks
- Implement response caching for common queries
- Batch processing for non-real-time operations

---

## 3. Code Quality & Security - CodeRabbit + Snyk

### Decision
**CodeRabbit** for AI-powered code review + **Snyk** for security scanning.

### CodeRabbit Configuration
```yaml
# .coderabbit.yaml
reviews:
  request_changes_workflow: true
  high_level_summary: true
  poem: false
  review_status: true
  collapse_walkthrough: false
  path_instructions:
    - path: "src/**/*.cs"
      instructions: |
        - Follow .NET coding conventions
        - Check for async/await best practices
        - Validate Entity Framework query efficiency
        - Ensure proper exception handling
    - path: "src/**/*.tsx"
      instructions: |
        - Follow React hooks best practices
        - Check for proper TypeScript typing
        - Validate component performance (memo, useMemo, useCallback)
```

### Snyk Integration
```yaml
# .github/workflows/security.yml
name: Security Scan
on: [push, pull_request]
jobs:
  snyk:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Run Snyk to check for vulnerabilities
        uses: snyk/actions/dotnet@master
        env:
          SNYK_TOKEN: ${{ secrets.SNYK_TOKEN }}
        with:
          args: --severity-threshold=high
```

### Security Scanning Coverage
| Tool | Scope | Frequency |
|------|-------|-----------|
| **Snyk Open Source** | Dependency vulnerabilities | Every PR |
| **Snyk Code (SAST)** | Static code analysis | Every PR |
| **Snyk Container** | Docker image vulnerabilities | On build |
| **Snyk IaC** | Infrastructure misconfigurations | Every PR |
| **GitHub Dependabot** | Automated dependency updates | Daily |
| **CodeQL** | Advanced code scanning | Weekly |

### Quality Gates
```yaml
# PR Merge Requirements
- CodeRabbit approval or manual override
- Snyk: No high/critical vulnerabilities
- Code coverage: Minimum 80%
- All tests passing
- No ESLint/StyleCop errors
```

---

## 4. Containerization & Orchestration - Kubernetes + Docker

### Decision
**Docker** for containerization + **Azure Kubernetes Service (AKS)** for orchestration.

### Container Strategy
```dockerfile
# Multi-stage Dockerfile for .NET API
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src
COPY ["TravelMgmt.API/TravelMgmt.API.csproj", "TravelMgmt.API/"]
RUN dotnet restore "TravelMgmt.API/TravelMgmt.API.csproj"
COPY . .
RUN dotnet publish -c Release -o /app/publish

FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS final
WORKDIR /app
EXPOSE 80
EXPOSE 443
COPY --from=build /app/publish .
ENTRYPOINT ["dotnet", "TravelMgmt.API.dll"]
```

### Kubernetes Architecture
```
┌─────────────────────────────────────────────────────────────────┐
│                    AZURE KUBERNETES SERVICE                      │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │                    INGRESS CONTROLLER                        ││
│  │              (NGINX / Azure Application Gateway)             ││
│  └──────────────────────────┬──────────────────────────────────┘│
│                             │                                    │
│  ┌──────────────────────────▼──────────────────────────────────┐│
│  │                      NAMESPACES                              ││
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  ││
│  │  │ production  │  │   staging   │  │     development     │  ││
│  │  └─────────────┘  └─────────────┘  └─────────────────────┘  ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                  │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │                    WORKLOADS (Production)                    ││
│  │  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌───────────────┐  ││
│  │  │  API    │  │ Frontend│  │  Worker │  │  AI Service   │  ││
│  │  │ (3 pods)│  │ (2 pods)│  │ (2 pods)│  │   (2 pods)    │  ││
│  │  └─────────┘  └─────────┘  └─────────┘  └───────────────┘  ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                  │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │                   SUPPORTING SERVICES                        ││
│  │  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌───────────────┐  ││
│  │  │  Redis  │  │ RabbitMQ│  │Prometheus│  │    Grafana    │  ││
│  │  └─────────┘  └─────────┘  └─────────┘  └───────────────┘  ││
│  └─────────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────┘
```

### Helm Chart Structure
```
helm/
├── travel-mgmt/
│   ├── Chart.yaml
│   ├── values.yaml
│   ├── values-dev.yaml
│   ├── values-staging.yaml
│   ├── values-prod.yaml
│   └── templates/
│       ├── deployment.yaml
│       ├── service.yaml
│       ├── ingress.yaml
│       ├── configmap.yaml
│       ├── secrets.yaml
│       └── hpa.yaml
```

### Resource Configuration
```yaml
# values-prod.yaml
api:
  replicas: 3
  resources:
    requests:
      memory: "256Mi"
      cpu: "250m"
    limits:
      memory: "512Mi"
      cpu: "500m"
  autoscaling:
    enabled: true
    minReplicas: 3
    maxReplicas: 10
    targetCPUUtilization: 70
```

### Why AKS over Azure Container Apps?
| Criteria | AKS | Container Apps |
|----------|-----|----------------|
| **Control** | Full Kubernetes control | Simplified, abstracted |
| **Scaling** | Custom HPA/VPA | Built-in scaling |
| **Complexity** | Higher | Lower |
| **Cost** | Control plane free | Pay-per-use |
| **Use Case** | Complex microservices | Simple containerized apps |

**Recommendation**: Start with **Azure Container Apps** for MVP, migrate to **AKS** when complexity increases.

---

## 5. Test-Driven Development (TDD) - Tools & Packages

### Decision
Comprehensive TDD approach with layered testing strategy.

### Testing Stack
| Layer | Tool | Purpose |
|-------|------|---------|
| **Unit Tests** | xUnit + Moq + FluentAssertions | Business logic testing |
| **Integration Tests** | WebApplicationFactory + Testcontainers | API & DB testing |
| **E2E Tests** | Playwright | Full user journey testing |
| **Performance Tests** | k6 + NBomber | Load & stress testing |
| **Contract Tests** | Pact | API contract verification |
| **Mutation Tests** | Stryker.NET | Test quality validation |

### Project Structure
```
tests/
├── TravelMgmt.UnitTests/
│   ├── Services/
│   │   ├── BookingServiceTests.cs
│   │   └── TourServiceTests.cs
│   ├── Validators/
│   └── Mappers/
├── TravelMgmt.IntegrationTests/
│   ├── Api/
│   │   ├── ToursControllerTests.cs
│   │   └── BookingsControllerTests.cs
│   ├── Fixtures/
│   │   └── DatabaseFixture.cs
│   └── appsettings.Testing.json
├── TravelMgmt.E2ETests/
│   ├── Tests/
│   │   ├── BookingFlowTests.cs
│   │   └── SearchTests.cs
│   └── playwright.config.ts
└── TravelMgmt.PerformanceTests/
    └── load-test.js
```

### NuGet Packages
```xml
<!-- Unit & Integration Testing -->
<PackageReference Include="xunit" Version="2.7.0" />
<PackageReference Include="xunit.runner.visualstudio" Version="2.5.7" />
<PackageReference Include="Moq" Version="4.20.70" />
<PackageReference Include="FluentAssertions" Version="6.12.0" />
<PackageReference Include="Bogus" Version="35.4.0" />
<PackageReference Include="AutoFixture" Version="4.18.1" />
<PackageReference Include="Microsoft.AspNetCore.Mvc.Testing" Version="8.0.0" />
<PackageReference Include="Testcontainers" Version="3.7.0" />
<PackageReference Include="Testcontainers.PostgreSql" Version="3.7.0" />
<PackageReference Include="Respawn" Version="6.2.1" />

<!-- Code Coverage -->
<PackageReference Include="coverlet.collector" Version="6.0.1" />
<PackageReference Include="ReportGenerator" Version="5.2.2" />

<!-- Mutation Testing -->
<PackageReference Include="Stryker.NET" Version="3.13.0" />
```

### Frontend Testing (React)
```json
{
  "devDependencies": {
    "@testing-library/react": "^14.2.0",
    "@testing-library/jest-dom": "^6.4.0",
    "@testing-library/user-event": "^14.5.0",
    "vitest": "^1.3.0",
    "@vitest/coverage-v8": "^1.3.0",
    "msw": "^2.2.0",
    "@playwright/test": "^1.41.0"
  }
}
```

### Test Naming Convention
```csharp
// Pattern: MethodName_StateUnderTest_ExpectedBehavior
[Fact]
public async Task CreateBooking_WhenTourHasAvailability_ReturnsBookingConfirmation()
{
    // Arrange
    var tour = _fixture.Create<Tour>().With(t => t.AvailableSlots, 5);
    // Act
    var result = await _sut.CreateBookingAsync(tour.Id, _validRequest);
    // Assert
    result.Should().BeOfType<BookingConfirmation>();
}
```

### Code Coverage Requirements
| Metric | Minimum | Target |
|--------|---------|--------|
| Line Coverage | 80% | 90% |
| Branch Coverage | 75% | 85% |
| Mutation Score | 70% | 80% |

---

## 6. Cloud Platform - Microsoft Azure

### Decision
**Microsoft Azure** as the primary cloud provider.

### Justification
| Criteria | Azure Advantage |
|----------|-----------------|
| **.NET Integration** | Native support for ASP.NET Core, Blazor |
| **Enterprise Features** | Azure AD, Compliance, Governance |
| **AI Services** | Azure OpenAI, Cognitive Services |
| **Hybrid Support** | Azure Arc, Azure Stack |
| **Cost Management** | Azure Cost Management, Reserved Instances |

### Azure Services Architecture
```
┌─────────────────────────────────────────────────────────────────┐
│                      AZURE SUBSCRIPTION                          │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │                    RESOURCE GROUPS                           ││
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  ││
│  │  │  rg-prod    │  │  rg-staging │  │     rg-shared       │  ││
│  │  └─────────────┘  └─────────────┘  └─────────────────────┘  ││
│  └─────────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                      COMPUTE & NETWORKING                        │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐ │
│  │  AKS / ACA      │  │ App Service     │  │  Azure Front    │ │
│  │  (Containers)   │  │  (Web Apps)     │  │   Door + WAF    │ │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘ │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                      DATA & STORAGE                              │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐ │
│  │  Azure SQL /    │  │  Azure Cache    │  │  Blob Storage   │ │
│  │  PostgreSQL     │  │  for Redis      │  │  + CDN          │ │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘ │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                      AI & INTEGRATION                            │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐ │
│  │  Azure OpenAI   │  │  Service Bus    │  │  Event Grid     │ │
│  │  / AI Search    │  │  (Messaging)    │  │  (Events)       │ │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘ │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                      SECURITY & MONITORING                       │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐ │
│  │  Entra ID       │  │  Key Vault      │  │  Application    │ │
│  │  (Identity)     │  │  (Secrets)      │  │  Insights       │ │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

### Azure Landing Zone
Following Microsoft's Cloud Adoption Framework:
- **Management Group Hierarchy** for governance
- **Hub-Spoke Network Topology** for connectivity
- **Azure Policy** for compliance enforcement
- **Microsoft Defender for Cloud** for security posture

### Cost Optimization Strategies
| Strategy | Implementation |
|----------|----------------|
| **Reserved Instances** | 1-3 year reservations for predictable workloads |
| **Spot VMs** | For batch processing, non-critical workloads |
| **Auto-scaling** | Scale down during off-peak hours |
| **Right-sizing** | Regular review of resource utilization |
| **Azure Hybrid Benefit** | Use existing Windows/SQL licenses |

---

## 7. Database - PostgreSQL

### Decision
**Azure Database for PostgreSQL - Flexible Server** as primary database.

### Justification (PostgreSQL vs SQL Server)
| Criteria | PostgreSQL | SQL Server |
|----------|------------|------------|
| **Licensing Cost** | Open source (free) | Per-core licensing |
| **JSON Support** | Native JSONB (superior) | JSON support (good) |
| **Full-Text Search** | Built-in + extensions | Built-in |
| **Geospatial** | PostGIS (excellent) | Spatial types (good) |
| **Extensions** | Rich ecosystem (pg_trgm, uuid-ossp) | Limited |
| **EF Core Support** | Excellent (Npgsql) | Excellent |

### Database Architecture
```
┌─────────────────────────────────────────────────────────────────┐
│                   POSTGRESQL FLEXIBLE SERVER                     │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │                    PRIMARY (Read/Write)                      ││
│  │                      Zone 1 - West US                        ││
│  └──────────────────────────┬──────────────────────────────────┘│
│                             │ Streaming Replication             │
│  ┌──────────────────────────▼──────────────────────────────────┐│
│  │                    REPLICA (Read-Only)                       ││
│  │                      Zone 2 - West US                        ││
│  └─────────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────┘
```

### Schema Design Principles
```sql
-- Example: Tours table with JSONB for flexible attributes
CREATE TABLE tours (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    description TEXT,
    highlights JSONB DEFAULT '[]',
    pricing JSONB NOT NULL,
    location GEOGRAPHY(POINT, 4326),
    search_vector TSVECTOR,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    deleted_at TIMESTAMPTZ -- Soft delete
);

-- Full-text search index
CREATE INDEX idx_tours_search ON tours USING GIN(search_vector);

-- Geospatial index
CREATE INDEX idx_tours_location ON tours USING GIST(location);
```

### Entity Framework Core Configuration
```csharp
// DbContext configuration
protected override void OnConfiguring(DbContextOptionsBuilder optionsBuilder)
{
    optionsBuilder.UseNpgsql(connectionString, options =>
    {
        options.EnableRetryOnFailure(3);
        options.UseNetTopologySuite(); // Geospatial
        options.UseQuerySplittingBehavior(QuerySplittingBehavior.SplitQuery);
    });
}
```

### Connection Pooling
Using **PgBouncer** (built into Azure PostgreSQL Flexible Server):
- Transaction pooling mode
- 100 max connections
- Connection timeout: 30 seconds

### Backup & Recovery
| Type | Frequency | Retention |
|------|-----------|-----------|
| **Point-in-Time** | Continuous | 7-35 days |
| **Full Backup** | Daily | 35 days |
| **Geo-Redundant** | Async replication | Cross-region |

---

## 8. UI Technology - React + TypeScript

### Decision
**React 18** with **TypeScript** and **Tailwind CSS** for the frontend.

### Justification
| Criteria | React | Blazor |
|----------|-------|--------|
| **Ecosystem** | Massive (npm packages) | Growing |
| **Talent Pool** | Abundant | Limited |
| **Performance** | Excellent (Virtual DOM) | Good (WebAssembly) |
| **Mobile Reuse** | React Native | MAUI |
| **SEO** | Next.js/SSR support | Blazor Server |

### Frontend Architecture
```
frontend/
├── src/
│   ├── app/                    # App configuration
│   │   ├── store.ts           # Redux/Zustand store
│   │   └── router.tsx         # React Router config
│   ├── components/
│   │   ├── ui/                # Reusable UI components
│   │   │   ├── Button/
│   │   │   ├── Input/
│   │   │   └── Modal/
│   │   ├── layout/            # Layout components
│   │   │   ├── Header.tsx
│   │   │   └── Footer.tsx
│   │   └── features/          # Feature-specific components
│   │       ├── tours/
│   │       ├── bookings/
│   │       └── auth/
│   ├── hooks/                 # Custom React hooks
│   │   ├── useAuth.ts
│   │   ├── useTours.ts
│   │   └── useBooking.ts
│   ├── services/              # API services
│   │   ├── api.ts
│   │   ├── tourService.ts
│   │   └── bookingService.ts
│   ├── types/                 # TypeScript types
│   │   ├── tour.ts
│   │   └── booking.ts
│   ├── utils/                 # Utility functions
│   └── styles/                # Global styles
├── public/
├── tests/
├── package.json
├── tsconfig.json
├── tailwind.config.js
└── vite.config.ts
```

### Tech Stack Details
```json
{
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.21.0",
    "@tanstack/react-query": "^5.17.0",
    "zustand": "^4.5.0",
    "react-hook-form": "^7.50.0",
    "zod": "^3.22.0",
    "@radix-ui/react-dialog": "^1.0.5",
    "date-fns": "^3.3.0",
    "lucide-react": "^0.316.0",
    "clsx": "^2.1.0",
    "tailwind-merge": "^2.2.0"
  },
  "devDependencies": {
    "typescript": "^5.3.0",
    "vite": "^5.1.0",
    "@vitejs/plugin-react-swc": "^3.6.0",
    "tailwindcss": "^3.4.0",
    "postcss": "^8.4.35",
    "autoprefixer": "^10.4.17"
  }
}
```

### State Management Strategy
| State Type | Solution |
|------------|----------|
| **Server State** | TanStack Query (React Query) |
| **Client State** | Zustand (simple) or Redux Toolkit (complex) |
| **Form State** | React Hook Form + Zod |
| **URL State** | React Router |

### Component Design System
Using **Radix UI** primitives + **Tailwind CSS** for accessible, customizable components:
```tsx
// Example: Button component
import { cva, type VariantProps } from "class-variance-authority";

const buttonVariants = cva(
  "inline-flex items-center justify-center rounded-md font-medium transition-colors",
  {
    variants: {
      variant: {
        default: "bg-primary text-white hover:bg-primary/90",
        outline: "border border-input bg-background hover:bg-accent",
        ghost: "hover:bg-accent hover:text-accent-foreground",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-md px-3",
        lg: "h-11 rounded-md px-8",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);
```

---

## 9. Backend - .NET 8 Server

### Decision
**ASP.NET Core 8.0** with **Clean Architecture** pattern.

### Architecture Layers
```
┌─────────────────────────────────────────────────────────────────┐
│                      PRESENTATION LAYER                          │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │  Controllers / Minimal APIs / SignalR Hubs / gRPC Services  ││
│  └─────────────────────────────────────────────────────────────┘│
└───────────────────────────────┬─────────────────────────────────┘
                                │
┌───────────────────────────────▼─────────────────────────────────┐
│                      APPLICATION LAYER                           │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────┐   │
│  │   Commands   │  │   Queries    │  │    Validators        │   │
│  │   (CQRS)     │  │   (CQRS)     │  │   (FluentValidation) │   │
│  └──────────────┘  └──────────────┘  └──────────────────────┘   │
│  ┌──────────────┐  ┌──────────────┐                             │
│  │    DTOs      │  │   Mappers    │                             │
│  └──────────────┘  └──────────────┘                             │
└───────────────────────────────┬─────────────────────────────────┘
                                │
┌───────────────────────────────▼─────────────────────────────────┐
│                      DOMAIN LAYER                                │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────┐   │
│  │   Entities   │  │    Value     │  │    Domain Events     │   │
│  │              │  │   Objects    │  │                      │   │
│  └──────────────┘  └──────────────┘  └──────────────────────┘   │
│  ┌──────────────┐  ┌──────────────┐                             │
│  │  Aggregates  │  │ Specifications│                            │
│  └──────────────┘  └──────────────┘                             │
└───────────────────────────────┬─────────────────────────────────┘
                                │
┌───────────────────────────────▼─────────────────────────────────┐
│                    INFRASTRUCTURE LAYER                          │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────┐   │
│  │ Repositories │  │   EF Core    │  │  External Services   │   │
│  │              │  │   DbContext  │  │  (Stripe, SendGrid)  │   │
│  └──────────────┘  └──────────────┘  └──────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

### NuGet Packages
```xml
<!-- Core -->
<PackageReference Include="MediatR" Version="12.2.0" />
<PackageReference Include="FluentValidation.DependencyInjectionExtensions" Version="11.9.0" />
<PackageReference Include="AutoMapper" Version="13.0.1" />
<PackageReference Include="Mapster" Version="7.4.0" /> <!-- Alternative to AutoMapper -->

<!-- Data Access -->
<PackageReference Include="Npgsql.EntityFrameworkCore.PostgreSQL" Version="8.0.0" />
<PackageReference Include="EFCore.NamingConventions" Version="8.0.3" />

<!-- API -->
<PackageReference Include="Swashbuckle.AspNetCore" Version="6.5.0" />
<PackageReference Include="Asp.Versioning.Mvc.ApiExplorer" Version="8.0.0" />

<!-- Security -->
<PackageReference Include="Microsoft.AspNetCore.Authentication.JwtBearer" Version="8.0.0" />

<!-- Resilience -->
<PackageReference Include="Polly" Version="8.3.0" />
<PackageReference Include="Microsoft.Extensions.Http.Resilience" Version="8.2.0" />

<!-- Observability -->
<PackageReference Include="Serilog.AspNetCore" Version="8.0.1" />
<PackageReference Include="OpenTelemetry.Extensions.Hosting" Version="1.7.0" />
```

### API Design (Minimal APIs + Carter)
```csharp
// Tours module using Carter
public class ToursModule : ICarterModule
{
    public void AddRoutes(IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/v1/tours")
            .WithTags("Tours")
            .RequireAuthorization();

        group.MapGet("/", GetTours);
        group.MapGet("/{id:guid}", GetTourById);
        group.MapPost("/", CreateTour).RequireAuthorization("Admin");
        group.MapPut("/{id:guid}", UpdateTour).RequireAuthorization("Admin");
        group.MapDelete("/{id:guid}", DeleteTour).RequireAuthorization("Admin");
    }
}
```

### Error Handling Pattern
```csharp
// Result pattern for domain operations
public class Result<T>
{
    public bool IsSuccess { get; }
    public T? Value { get; }
    public Error? Error { get; }

    public static Result<T> Success(T value) => new(true, value, null);
    public static Result<T> Failure(Error error) => new(false, default, error);
}
```

---

## 10. Architecture Pattern - Modular Monolith

### Decision
**Modular Monolith** architecture with clear module boundaries, enabling future microservices migration.

### Justification
| Criteria | Modular Monolith | Microservices |
|----------|------------------|---------------|
| **Initial Complexity** | Lower | Higher |
| **Deployment** | Single unit | Multiple units |
| **Team Size** | Small-medium | Large |
| **Network Overhead** | None (in-process) | High (inter-service) |
| **Refactoring** | Easier | Harder |
| **Migration Path** | To microservices | From monolith |

### Module Structure
```
src/
├── TravelMgmt.API/                    # Host Application
│   ├── Program.cs
│   └── appsettings.json
├── Modules/
│   ├── Tours/                         # Tours Module
│   │   ├── TravelMgmt.Tours.Api/
│   │   ├── TravelMgmt.Tours.Application/
│   │   ├── TravelMgmt.Tours.Domain/
│   │   ├── TravelMgmt.Tours.Infrastructure/
│   │   └── TravelMgmt.Tours.Contracts/  # Public contracts
│   ├── Bookings/                      # Bookings Module
│   │   ├── TravelMgmt.Bookings.Api/
│   │   ├── TravelMgmt.Bookings.Application/
│   │   ├── TravelMgmt.Bookings.Domain/
│   │   ├── TravelMgmt.Bookings.Infrastructure/
│   │   └── TravelMgmt.Bookings.Contracts/
│   ├── Payments/                      # Payments Module
│   │   └── ...
│   ├── Notifications/                 # Notifications Module
│   │   └── ...
│   └── Identity/                      # Identity Module
│       └── ...
└── Shared/
    ├── TravelMgmt.Shared.Kernel/      # Shared domain primitives
    ├── TravelMgmt.Shared.Infrastructure/
    └── TravelMgmt.Shared.Contracts/   # Cross-module contracts
```

### Module Communication
```
┌─────────────────────────────────────────────────────────────────┐
│                      MODULE COMMUNICATION                        │
│                                                                  │
│  ┌─────────────┐    In-Process     ┌─────────────────────────┐ │
│  │   Tours     │◄──────────────────►│      Bookings          │ │
│  │   Module    │    (MediatR)       │       Module           │ │
│  └─────────────┘                    └─────────────────────────┘ │
│         │                                      │                 │
│         │  Integration Events                  │                 │
│         │  (via MassTransit/In-Memory)         │                 │
│         ▼                                      ▼                 │
│  ┌─────────────┐                    ┌─────────────────────────┐ │
│  │  Payments   │                    │    Notifications        │ │
│  │   Module    │                    │       Module            │ │
│  └─────────────┘                    └─────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

### Module Registration
```csharp
// Each module exposes an extension method
public static class ToursModuleExtensions
{
    public static IServiceCollection AddToursModule(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        services.AddScoped<ITourService, TourService>();
        services.AddDbContext<ToursDbContext>(options =>
            options.UseNpgsql(configuration.GetConnectionString("ToursDb")));

        return services;
    }

    public static IEndpointRouteBuilder MapToursEndpoints(
        this IEndpointRouteBuilder app)
    {
        // Module-specific routes
        return app;
    }
}

// Program.cs - Host application
builder.Services
    .AddToursModule(configuration)
    .AddBookingsModule(configuration)
    .AddPaymentsModule(configuration)
    .AddNotificationsModule(configuration);

app.MapToursEndpoints()
   .MapBookingsEndpoints()
   .MapPaymentsEndpoints();
```

### Database Strategy
**Logical Separation with Schemas:**
```sql
-- Each module has its own schema
CREATE SCHEMA tours;
CREATE SCHEMA bookings;
CREATE SCHEMA payments;
CREATE SCHEMA notifications;

-- Module tables are schema-scoped
CREATE TABLE tours.tours (...);
CREATE TABLE bookings.bookings (...);
```

### Azure Architecture Reference
Following [Microsoft Azure Architecture patterns](https://learn.microsoft.com/en-us/azure/architecture/):
- **RAG Pattern** for AI-enhanced search
- **CQRS** for read/write separation
- **Event-Driven** for module communication
- **API Gateway** for external access

---

## 11. Specification & API Design - Spec Kit

### Decision
**OpenAPI 3.1** with **Swagger/Swashbuckle** for API documentation, **AsyncAPI** for event-driven specs.

### API Documentation Stack
| Tool | Purpose |
|------|---------|
| **Swashbuckle.AspNetCore** | OpenAPI spec generation |
| **Scalar** | Modern API documentation UI |
| **NSwag** | Client code generation |
| **AsyncAPI** | Event/message documentation |
| **Spectral** | API linting |

### OpenAPI Configuration
```csharp
// Program.cs
builder.Services.AddOpenApi(options =>
{
    options.AddDocumentTransformer((document, context, ct) =>
    {
        document.Info = new OpenApiInfo
        {
            Title = "Travel Management API",
            Version = "v1",
            Description = "API for Tour & Event Management Platform",
            Contact = new OpenApiContact
            {
                Name = "API Support",
                Email = "api@travelmgmt.com"
            }
        };
        return Task.CompletedTask;
    });
});

// Use Scalar for documentation UI
app.MapScalarApiReference(options =>
{
    options.Title = "Travel Management API";
    options.Theme = ScalarTheme.Purple;
});
```

### API Versioning
```csharp
builder.Services.AddApiVersioning(options =>
{
    options.DefaultApiVersion = new ApiVersion(1, 0);
    options.AssumeDefaultVersionWhenUnspecified = true;
    options.ReportApiVersions = true;
    options.ApiVersionReader = ApiVersionReader.Combine(
        new UrlSegmentApiVersionReader(),
        new HeaderApiVersionReader("X-Api-Version")
    );
});
```

### Contract-First Development
```yaml
# openapi/tours.yaml
openapi: 3.1.0
info:
  title: Tours API
  version: 1.0.0
paths:
  /api/v1/tours:
    get:
      operationId: getTours
      parameters:
        - name: page
          in: query
          schema:
            type: integer
            default: 1
        - name: pageSize
          in: query
          schema:
            type: integer
            default: 20
            maximum: 100
      responses:
        '200':
          description: List of tours
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/PagedToursResponse'
```

### AsyncAPI for Events
```yaml
# asyncapi/bookings.yaml
asyncapi: 2.6.0
info:
  title: Booking Events
  version: 1.0.0
channels:
  booking.created:
    publish:
      message:
        $ref: '#/components/messages/BookingCreated'
  booking.confirmed:
    publish:
      message:
        $ref: '#/components/messages/BookingConfirmed'
components:
  messages:
    BookingCreated:
      payload:
        type: object
        properties:
          bookingId:
            type: string
            format: uuid
          tourId:
            type: string
            format: uuid
          customerId:
            type: string
            format: uuid
          createdAt:
            type: string
            format: date-time
```

---

## 12. CI/CD Pipeline

### Decision
**GitHub Actions** for CI/CD with Azure deployment.

### Pipeline Architecture
```
┌─────────────────────────────────────────────────────────────────┐
│                      CI/CD PIPELINE                              │
│                                                                  │
│  ┌─────────┐    ┌─────────┐    ┌─────────┐    ┌─────────────┐  │
│  │  Build  │───►│  Test   │───►│  Scan   │───►│   Package   │  │
│  └─────────┘    └─────────┘    └─────────┘    └─────────────┘  │
│                                                      │          │
│                                                      ▼          │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │                    DEPLOYMENT STAGES                         ││
│  │  ┌─────────┐    ┌─────────┐    ┌─────────┐    ┌─────────┐  ││
│  │  │   Dev   │───►│ Staging │───►│   QA    │───►│  Prod   │  ││
│  │  │  (Auto) │    │ (Auto)  │    │(Manual) │    │(Manual) │  ││
│  │  └─────────┘    └─────────┘    └─────────┘    └─────────┘  ││
│  └─────────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────┘
```

### GitHub Actions Workflow
```yaml
# .github/workflows/ci-cd.yml
name: CI/CD Pipeline

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main, develop]

env:
  DOTNET_VERSION: '8.0.x'
  NODE_VERSION: '20.x'
  AZURE_WEBAPP_NAME: 'travel-mgmt-api'

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Setup .NET
        uses: actions/setup-dotnet@v4
        with:
          dotnet-version: ${{ env.DOTNET_VERSION }}

      - name: Restore dependencies
        run: dotnet restore

      - name: Build
        run: dotnet build --no-restore --configuration Release

      - name: Upload build artifacts
        uses: actions/upload-artifact@v4
        with:
          name: build
          path: src/**/bin/Release

  test:
    needs: build
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:16
        env:
          POSTGRES_PASSWORD: testpassword
          POSTGRES_DB: testdb
        ports:
          - 5432:5432
    steps:
      - uses: actions/checkout@v4

      - name: Setup .NET
        uses: actions/setup-dotnet@v4
        with:
          dotnet-version: ${{ env.DOTNET_VERSION }}

      - name: Run Unit Tests
        run: dotnet test tests/TravelMgmt.UnitTests --configuration Release --collect:"XPlat Code Coverage"

      - name: Run Integration Tests
        run: dotnet test tests/TravelMgmt.IntegrationTests --configuration Release
        env:
          ConnectionStrings__DefaultConnection: "Host=localhost;Database=testdb;Username=postgres;Password=testpassword"

      - name: Upload coverage to Codecov
        uses: codecov/codecov-action@v4
        with:
          token: ${{ secrets.CODECOV_TOKEN }}

  security-scan:
    needs: build
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Run Snyk Security Scan
        uses: snyk/actions/dotnet@master
        env:
          SNYK_TOKEN: ${{ secrets.SNYK_TOKEN }}
        with:
          args: --severity-threshold=high

      - name: Run CodeQL Analysis
        uses: github/codeql-action/analyze@v3

  build-docker:
    needs: [test, security-scan]
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v3

      - name: Login to Azure Container Registry
        uses: docker/login-action@v3
        with:
          registry: ${{ secrets.ACR_LOGIN_SERVER }}
          username: ${{ secrets.ACR_USERNAME }}
          password: ${{ secrets.ACR_PASSWORD }}

      - name: Build and push Docker image
        uses: docker/build-push-action@v5
        with:
          context: .
          push: true
          tags: |
            ${{ secrets.ACR_LOGIN_SERVER }}/travel-mgmt-api:${{ github.sha }}
            ${{ secrets.ACR_LOGIN_SERVER }}/travel-mgmt-api:latest

  deploy-staging:
    needs: build-docker
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/develop'
    environment: staging
    steps:
      - name: Deploy to Azure Container Apps
        uses: azure/container-apps-deploy-action@v1
        with:
          azcliversion: latest
          containerAppName: travel-mgmt-api-staging
          resourceGroup: rg-travel-mgmt-staging
          imageToDeploy: ${{ secrets.ACR_LOGIN_SERVER }}/travel-mgmt-api:${{ github.sha }}

  deploy-production:
    needs: build-docker
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    environment: production
    steps:
      - name: Deploy to Azure Container Apps
        uses: azure/container-apps-deploy-action@v1
        with:
          azcliversion: latest
          containerAppName: travel-mgmt-api-prod
          resourceGroup: rg-travel-mgmt-prod
          imageToDeploy: ${{ secrets.ACR_LOGIN_SERVER }}/travel-mgmt-api:${{ github.sha }}
```

### Infrastructure as Code (Bicep)
```bicep
// infra/main.bicep
param location string = resourceGroup().location
param environment string = 'prod'

module containerApp 'modules/container-app.bicep' = {
  name: 'containerApp'
  params: {
    name: 'travel-mgmt-api-${environment}'
    location: location
    containerImage: 'travelmgmt.azurecr.io/travel-mgmt-api:latest'
  }
}

module database 'modules/postgresql.bicep' = {
  name: 'database'
  params: {
    name: 'travel-mgmt-db-${environment}'
    location: location
    skuName: environment == 'prod' ? 'GP_Gen5_2' : 'B_Gen5_1'
  }
}
```

---

## 13. Observability & Monitoring

### Decision
**Azure Monitor** + **Application Insights** + **OpenTelemetry** for full observability.

### Observability Stack
```
┌─────────────────────────────────────────────────────────────────┐
│                    OBSERVABILITY PLATFORM                        │
│                                                                  │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │                    DATA COLLECTION                           ││
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  ││
│  │  │   Metrics   │  │   Traces    │  │       Logs          │  ││
│  │  │ (Prometheus)│  │(OpenTelemetry) │  │    (Serilog)      │  ││
│  │  └─────────────┘  └─────────────┘  └─────────────────────┘  ││
│  └─────────────────────────────────────────────────────────────┘│
│                              │                                   │
│  ┌───────────────────────────▼─────────────────────────────────┐│
│  │                    AZURE MONITOR                             ││
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  ││
│  │  │ Application │  │  Log        │  │   Azure Monitor     │  ││
│  │  │  Insights   │  │  Analytics  │  │   Workbooks         │  ││
│  │  └─────────────┘  └─────────────┘  └─────────────────────┘  ││
│  └─────────────────────────────────────────────────────────────┘│
│                              │                                   │
│  ┌───────────────────────────▼─────────────────────────────────┐│
│  │                    VISUALIZATION                             ││
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  ││
│  │  │   Grafana   │  │   Azure     │  │   Custom            │  ││
│  │  │ Dashboards  │  │  Dashboards │  │   Dashboards        │  ││
│  │  └─────────────┘  └─────────────┘  └─────────────────────┘  ││
│  └─────────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────┘
```

### OpenTelemetry Configuration
```csharp
// Program.cs
builder.Services.AddOpenTelemetry()
    .ConfigureResource(resource => resource
        .AddService("TravelMgmt.API"))
    .WithTracing(tracing => tracing
        .AddAspNetCoreInstrumentation()
        .AddHttpClientInstrumentation()
        .AddEntityFrameworkCoreInstrumentation()
        .AddAzureMonitorTraceExporter())
    .WithMetrics(metrics => metrics
        .AddAspNetCoreInstrumentation()
        .AddHttpClientInstrumentation()
        .AddRuntimeInstrumentation()
        .AddAzureMonitorMetricExporter());
```

### Structured Logging with Serilog
```csharp
// Program.cs
builder.Host.UseSerilog((context, configuration) =>
{
    configuration
        .ReadFrom.Configuration(context.Configuration)
        .Enrich.FromLogContext()
        .Enrich.WithMachineName()
        .Enrich.WithProperty("Application", "TravelMgmt.API")
        .WriteTo.Console()
        .WriteTo.AzureApplicationInsights(
            TelemetryConfiguration.Active,
            TelemetryConverter.Traces);
});
```

### Key Performance Indicators (KPIs)
| Metric | SLO Target | Alert Threshold |
|--------|------------|-----------------|
| **API Latency (p99)** | < 500ms | > 1000ms |
| **Error Rate** | < 0.1% | > 1% |
| **Availability** | 99.9% | < 99.5% |
| **Booking Success Rate** | > 98% | < 95% |
| **Database Connection Pool** | < 80% | > 90% |

### Alert Configuration
```yaml
# Azure Monitor Alert Rules
alerts:
  - name: High Error Rate
    condition: exceptions/count > 10 in 5 minutes
    severity: 1
    action: PagerDuty + Teams

  - name: High Latency
    condition: requests/duration > 1000ms for 10 minutes
    severity: 2
    action: Teams

  - name: Database Connection Issues
    condition: dependencies/failed > 5 in 5 minutes
    severity: 1
    action: PagerDuty + Teams
```

---

## Summary Matrix

| Area | Decision | Key Technology |
|------|----------|----------------|
| **Version Control** | GitHub | Git Flow, Branch Protection |
| **AI** | Claude + GLM-5 | RAG, AI Gateway Pattern |
| **Code Quality** | CodeRabbit + Snyk | SAST, Dependency Scanning |
| **Containers** | AKS / Container Apps | Docker, Helm |
| **Testing** | xUnit + Playwright | TDD, 80%+ Coverage |
| **Cloud** | Azure | Landing Zones, Well-Architected |
| **Database** | PostgreSQL | Flexible Server, JSONB |
| **Frontend** | React + TypeScript | Vite, Tailwind, TanStack Query |
| **Backend** | .NET 8 | Clean Architecture, MediatR |
| **Architecture** | Modular Monolith | CQRS, Event-Driven |
| **API Spec** | OpenAPI 3.1 | Scalar, AsyncAPI |
| **CI/CD** | GitHub Actions | Azure Container Apps |
| **Observability** | Azure Monitor | OpenTelemetry, Serilog |

---

## Next Steps
1. Set up GitHub repository with branch protection
2. Configure CI/CD pipeline with GitHub Actions
3. Provision Azure infrastructure using Bicep/Terraform
4. Implement core API modules (Tours, Bookings)
5. Set up monitoring and alerting
6. Integrate AI services for recommendations

---

*Document Version: 1.0*
*Last Updated: 2026-02-24*
*Author: Technical Architecture Team*
