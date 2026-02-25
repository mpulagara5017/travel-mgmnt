# Docker & Kubernetes Deployment Guide
## Travel Management Platform - Complete Implementation

---

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Prerequisites](#prerequisites)
3. [Docker Implementation](#docker-implementation)
4. [Kubernetes Deployment](#kubernetes-deployment)
5. [CI/CD Pipeline with GitHub Actions](#cicd-pipeline-with-github-actions)
6. [Environment Configuration](#environment-configuration)
7. [Monitoring & Logging](#monitoring--logging)
8. [Security Best Practices](#security-best-practices)
9. [Troubleshooting](#troubleshooting)

---

## 1. Architecture Overview

### Containerized Services

```
┌─────────────────────────────────────────────────────────────┐
│                         Load Balancer                        │
│                    (Kubernetes Ingress)                      │
└──────────────────┬──────────────────┬──────────────────────┘
                   │                  │
        ┌──────────▼─────────┐   ┌───▼──────────────────┐
        │  Frontend (Next.js) │   │  Frontend (React)    │
        │  Port: 3000         │   │  Port: 3001          │
        └──────────┬─────────┘   └───┬──────────────────┘
                   │                  │
                   └──────────┬───────┘
                              │
                    ┌─────────▼──────────┐
                    │   API Gateway      │
                    │   (ASP.NET Core)   │
                    │   Port: 5000       │
                    └─────────┬──────────┘
                              │
                ┌─────────────┼─────────────┐
                │             │             │
         ┌──────▼─────┐  ┌───▼────┐  ┌────▼─────┐
         │ SQL Server │  │ Redis  │  │  Blob    │
         │ Port: 1433 │  │ 6379   │  │ Storage  │
         └────────────┘  └────────┘  └──────────┘
```

### Technology Stack

| Component | Technology | Container Image |
|-----------|------------|-----------------|
| Frontend (Next.js) | TypeScript, Next.js 14 | node:18-alpine |
| Frontend (React) | JavaScript, React 18 | node:18-alpine |
| Backend API | C#, ASP.NET Core 8.0 | mcr.microsoft.com/dotnet/aspnet:8.0 |
| Database | SQL Server 2022 | mcr.microsoft.com/mssql/server:2022-latest |
| Cache | Redis 7 | redis:7-alpine |
| Reverse Proxy | Nginx | nginx:alpine |

---

## 2. Prerequisites

### Local Development

```bash
# Required software
- Docker Desktop 24.0+ (or Docker Engine + Docker Compose)
- Kubernetes (Docker Desktop includes it, or use Minikube/Kind)
- kubectl CLI
- Git
- Node.js 18+ (for local development)
- .NET 8.0 SDK (for backend development)
```

### Cloud Infrastructure (Azure)

```bash
# Required Azure resources
- Azure Kubernetes Service (AKS)
- Azure Container Registry (ACR)
- Azure SQL Database (or use containerized SQL Server)
- Azure Redis Cache (or use containerized Redis)
- Azure Blob Storage
- Azure Key Vault
```

### GitHub Setup

```bash
# Required GitHub configurations
- GitHub repository access
- GitHub Actions enabled
- GitHub Secrets configured:
  - AZURE_CREDENTIALS
  - ACR_USERNAME
  - ACR_PASSWORD
  - SQL_SERVER_PASSWORD
  - STRIPE_SECRET_KEY
  - SENDGRID_API_KEY
```

---

## 3. Docker Implementation

### 3.1 Directory Structure

```
travel-mgmnt/
├── .github/
│   └── workflows/
│       ├── ci-cd-pipeline.yml
│       └── deploy-to-k8s.yml
├── frontend/
│   ├── Dockerfile
│   ├── .dockerignore
│   └── nginx.conf
├── nextjs-frontend/
│   ├── Dockerfile
│   ├── .dockerignore
│   └── next.config.js
├── backend/                      # To be created
│   ├── Dockerfile
│   ├── .dockerignore
│   └── TravelMgmt.API/
├── k8s/
│   ├── namespace.yaml
│   ├── configmap.yaml
│   ├── secrets.yaml
│   ├── deployments/
│   │   ├── frontend-nextjs-deployment.yaml
│   │   ├── frontend-react-deployment.yaml
│   │   ├── backend-api-deployment.yaml
│   │   ├── sql-server-deployment.yaml
│   │   └── redis-deployment.yaml
│   ├── services/
│   │   ├── frontend-service.yaml
│   │   ├── backend-service.yaml
│   │   ├── sql-server-service.yaml
│   │   └── redis-service.yaml
│   ├── ingress.yaml
│   ├── hpa.yaml                 # Horizontal Pod Autoscaler
│   └── persistent-volumes.yaml
├── docker-compose.yml
├── docker-compose.prod.yml
└── .env.example
```

### 3.2 Dockerfile for Next.js Frontend

**File: `nextjs-frontend/Dockerfile`**

```dockerfile
# Multi-stage build for Next.js
FROM node:18-alpine AS dependencies
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
# Build Next.js app with production optimizations
RUN npm run build

FROM node:18-alpine AS runner
WORKDIR /app

# Set environment to production
ENV NODE_ENV production
ENV NEXT_TELEMETRY_DISABLED 1

# Create non-root user for security
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Copy built application
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

ENV PORT 3000
ENV HOSTNAME "0.0.0.0"

CMD ["node", "server.js"]
```

**File: `nextjs-frontend/.dockerignore`**

```
node_modules
.next
.git
.env.local
.env*.local
npm-debug.log
README.md
.DS_Store
coverage
.vscode
.idea
```

### 3.3 Dockerfile for React Frontend

**File: `frontend/Dockerfile`**

```dockerfile
# Build stage
FROM node:18-alpine AS builder
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

# Production stage with Nginx
FROM nginx:alpine AS production
WORKDIR /usr/share/nginx/html

# Remove default nginx static assets
RUN rm -rf ./*

# Copy built app from builder
COPY --from=builder /app/dist .

# Copy custom nginx configuration
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

**File: `frontend/nginx.conf`**

```nginx
server {
    listen 80;
    server_name _;
    root /usr/share/nginx/html;
    index index.html;

    # Enable gzip compression
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript
               application/x-javascript application/xml+rss
               application/javascript application/json;

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;

    # SPA routing - serve index.html for all routes
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Cache static assets
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # API proxy (forward to backend)
    location /api {
        proxy_pass http://backend-api-service:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### 3.4 Dockerfile for ASP.NET Core Backend

**File: `backend/Dockerfile`**

```dockerfile
# Build stage
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src

# Copy csproj and restore dependencies
COPY ["TravelMgmt.API/TravelMgmt.API.csproj", "TravelMgmt.API/"]
COPY ["TravelMgmt.Core/TravelMgmt.Core.csproj", "TravelMgmt.Core/"]
COPY ["TravelMgmt.Infrastructure/TravelMgmt.Infrastructure.csproj", "TravelMgmt.Infrastructure/"]
RUN dotnet restore "TravelMgmt.API/TravelMgmt.API.csproj"

# Copy everything else and build
COPY . .
WORKDIR "/src/TravelMgmt.API"
RUN dotnet build "TravelMgmt.API.csproj" -c Release -o /app/build

# Publish stage
FROM build AS publish
RUN dotnet publish "TravelMgmt.API.csproj" -c Release -o /app/publish /p:UseAppHost=false

# Runtime stage
FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS final
WORKDIR /app

# Create non-root user
RUN useradd -m -u 1001 appuser
USER appuser

COPY --from=publish /app/publish .

EXPOSE 5000

ENV ASPNETCORE_URLS=http://+:5000
ENV ASPNETCORE_ENVIRONMENT=Production

ENTRYPOINT ["dotnet", "TravelMgmt.API.dll"]
```

**File: `backend/.dockerignore`**

```
**/bin/
**/obj/
**/.vs/
**/.vscode/
**/*.user
**/*.suo
**/appsettings.Development.json
**/appsettings.Local.json
**/.git/
**/node_modules/
**/coverage/
**/.env.local
```

### 3.5 Docker Compose for Local Development

**File: `docker-compose.yml`**

```yaml
version: '3.8'

services:
  # Next.js Frontend
  frontend-nextjs:
    build:
      context: ./nextjs-frontend
      dockerfile: Dockerfile
    container_name: travel-frontend-nextjs
    ports:
      - "3000:3000"
    environment:
      - NEXT_PUBLIC_API_URL=http://localhost:5000
      - NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=${STRIPE_PUBLISHABLE_KEY}
    depends_on:
      - backend-api
    networks:
      - travel-network
    restart: unless-stopped

  # React Frontend
  frontend-react:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    container_name: travel-frontend-react
    ports:
      - "3001:80"
    depends_on:
      - backend-api
    networks:
      - travel-network
    restart: unless-stopped

  # Backend API
  backend-api:
    build:
      context: ./backend
      dockerfile: Dockerfile
    container_name: travel-backend-api
    ports:
      - "5000:5000"
    environment:
      - ASPNETCORE_ENVIRONMENT=Development
      - ConnectionStrings__DefaultConnection=Server=sql-server;Database=TravelMgmt;User Id=sa;Password=${SQL_SERVER_PASSWORD};TrustServerCertificate=True;
      - ConnectionStrings__RedisConnection=redis:6379
      - Stripe__SecretKey=${STRIPE_SECRET_KEY}
      - Stripe__WebhookSecret=${STRIPE_WEBHOOK_SECRET}
      - SendGrid__ApiKey=${SENDGRID_API_KEY}
      - SendGrid__FromEmail=noreply@travelapp.com
      - Twilio__AccountSid=${TWILIO_ACCOUNT_SID}
      - Twilio__AuthToken=${TWILIO_AUTH_TOKEN}
      - Twilio__WhatsAppNumber=${TWILIO_WHATSAPP_NUMBER}
      - Azure__BlobStorage__ConnectionString=${AZURE_STORAGE_CONNECTION_STRING}
      - JWT__Secret=${JWT_SECRET}
      - JWT__Issuer=TravelMgmtAPI
      - JWT__Audience=TravelMgmtClient
    depends_on:
      - sql-server
      - redis
    networks:
      - travel-network
    restart: unless-stopped
    volumes:
      - ./logs:/app/logs

  # SQL Server Database
  sql-server:
    image: mcr.microsoft.com/mssql/server:2022-latest
    container_name: travel-sql-server
    ports:
      - "1433:1433"
    environment:
      - ACCEPT_EULA=Y
      - SA_PASSWORD=${SQL_SERVER_PASSWORD}
      - MSSQL_PID=Developer
    volumes:
      - sqlserver_data:/var/opt/mssql
    networks:
      - travel-network
    restart: unless-stopped
    healthcheck:
      test: /opt/mssql-tools/bin/sqlcmd -S localhost -U sa -P "${SQL_SERVER_PASSWORD}" -Q "SELECT 1" || exit 1
      interval: 10s
      timeout: 3s
      retries: 10
      start_period: 10s

  # Redis Cache
  redis:
    image: redis:7-alpine
    container_name: travel-redis
    ports:
      - "6379:6379"
    command: redis-server --appendonly yes --requirepass ${REDIS_PASSWORD}
    volumes:
      - redis_data:/data
    networks:
      - travel-network
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "redis-cli", "--raw", "incr", "ping"]
      interval: 10s
      timeout: 3s
      retries: 5

networks:
  travel-network:
    driver: bridge

volumes:
  sqlserver_data:
    driver: local
  redis_data:
    driver: local
```

### 3.6 Docker Compose for Production

**File: `docker-compose.prod.yml`**

```yaml
version: '3.8'

services:
  frontend-nextjs:
    build:
      context: ./nextjs-frontend
      dockerfile: Dockerfile
      target: runner
    environment:
      - NODE_ENV=production
      - NEXT_PUBLIC_API_URL=${API_URL}
    deploy:
      replicas: 2
      resources:
        limits:
          cpus: '1'
          memory: 1G
        reservations:
          cpus: '0.5'
          memory: 512M

  frontend-react:
    build:
      context: ./frontend
      dockerfile: Dockerfile
      target: production
    deploy:
      replicas: 2
      resources:
        limits:
          cpus: '0.5'
          memory: 512M

  backend-api:
    build:
      context: ./backend
      dockerfile: Dockerfile
      target: final
    environment:
      - ASPNETCORE_ENVIRONMENT=Production
    deploy:
      replicas: 3
      resources:
        limits:
          cpus: '2'
          memory: 2G
        reservations:
          cpus: '1'
          memory: 1G

  # Use Azure SQL instead of containerized SQL Server in production
  # sql-server service removed - use Azure SQL Database

  redis:
    # Use Azure Redis Cache in production or keep this for self-hosted
    deploy:
      replicas: 1
      resources:
        limits:
          cpus: '1'
          memory: 1G
```

---

## 4. Kubernetes Deployment

### 4.1 Namespace

**File: `k8s/namespace.yaml`**

```yaml
apiVersion: v1
kind: Namespace
metadata:
  name: travel-mgmt
  labels:
    name: travel-mgmt
    environment: production
```

### 4.2 ConfigMap

**File: `k8s/configmap.yaml`**

```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: travel-mgmt-config
  namespace: travel-mgmt
data:
  # API Configuration
  ASPNETCORE_ENVIRONMENT: "Production"
  JWT__Issuer: "TravelMgmtAPI"
  JWT__Audience: "TravelMgmtClient"

  # Frontend Configuration
  NEXT_PUBLIC_API_URL: "https://api.travelapp.com"

  # Database Configuration
  SQL_SERVER_HOST: "sql-server-service"
  SQL_SERVER_PORT: "1433"
  SQL_SERVER_DATABASE: "TravelMgmt"

  # Redis Configuration
  REDIS_HOST: "redis-service"
  REDIS_PORT: "6379"

  # Email Configuration
  SENDGRID_FROM_EMAIL: "noreply@travelapp.com"
```

### 4.3 Secrets

**File: `k8s/secrets.yaml`**

```yaml
apiVersion: v1
kind: Secret
metadata:
  name: travel-mgmt-secrets
  namespace: travel-mgmt
type: Opaque
data:
  # Base64 encoded secrets
  # Generate with: echo -n 'your-secret' | base64
  SQL_SERVER_PASSWORD: <base64-encoded-password>
  REDIS_PASSWORD: <base64-encoded-password>
  JWT_SECRET: <base64-encoded-secret>
  STRIPE_SECRET_KEY: <base64-encoded-key>
  STRIPE_WEBHOOK_SECRET: <base64-encoded-secret>
  SENDGRID_API_KEY: <base64-encoded-key>
  TWILIO_ACCOUNT_SID: <base64-encoded-sid>
  TWILIO_AUTH_TOKEN: <base64-encoded-token>
  TWILIO_WHATSAPP_NUMBER: <base64-encoded-number>
  AZURE_STORAGE_CONNECTION_STRING: <base64-encoded-connection-string>
```

**Note:** In production, use Azure Key Vault with CSI driver instead:

```yaml
apiVersion: secrets-store.csi.x-k8s.io/v1
kind: SecretProviderClass
metadata:
  name: azure-keyvault-secrets
  namespace: travel-mgmt
spec:
  provider: azure
  parameters:
    usePodIdentity: "false"
    useVMManagedIdentity: "true"
    userAssignedIdentityID: <your-managed-identity-client-id>
    keyvaultName: <your-keyvault-name>
    objects: |
      array:
        - |
          objectName: SQLServerPassword
          objectType: secret
        - |
          objectName: StripeSecretKey
          objectType: secret
        - |
          objectName: SendGridAPIKey
          objectType: secret
    tenantId: <your-tenant-id>
```

### 4.4 Persistent Volumes

**File: `k8s/persistent-volumes.yaml`**

```yaml
# Persistent Volume for SQL Server
apiVersion: v1
kind: PersistentVolume
metadata:
  name: sql-server-pv
  namespace: travel-mgmt
spec:
  capacity:
    storage: 50Gi
  accessModes:
    - ReadWriteOnce
  persistentVolumeReclaimPolicy: Retain
  storageClassName: managed-premium
  azureDisk:
    diskName: sql-server-disk
    diskURI: /subscriptions/<subscription-id>/resourceGroups/<rg-name>/providers/Microsoft.Compute/disks/sql-server-disk
---
# Persistent Volume Claim for SQL Server
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: sql-server-pvc
  namespace: travel-mgmt
spec:
  accessModes:
    - ReadWriteOnce
  resources:
    requests:
      storage: 50Gi
  storageClassName: managed-premium
---
# Persistent Volume Claim for Redis
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: redis-pvc
  namespace: travel-mgmt
spec:
  accessModes:
    - ReadWriteOnce
  resources:
    requests:
      storage: 10Gi
  storageClassName: managed-premium
```

### 4.5 Deployments

**File: `k8s/deployments/backend-api-deployment.yaml`**

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: backend-api
  namespace: travel-mgmt
  labels:
    app: backend-api
    tier: backend
spec:
  replicas: 3
  selector:
    matchLabels:
      app: backend-api
  template:
    metadata:
      labels:
        app: backend-api
        tier: backend
    spec:
      containers:
      - name: api
        image: <your-acr>.azurecr.io/travel-backend-api:latest
        ports:
        - containerPort: 5000
          name: http
        env:
        - name: ASPNETCORE_ENVIRONMENT
          valueFrom:
            configMapKeyRef:
              name: travel-mgmt-config
              key: ASPNETCORE_ENVIRONMENT
        - name: ConnectionStrings__DefaultConnection
          value: "Server=$(SQL_SERVER_HOST),$(SQL_SERVER_PORT);Database=$(SQL_SERVER_DATABASE);User Id=sa;Password=$(SQL_SERVER_PASSWORD);TrustServerCertificate=True;"
        - name: SQL_SERVER_HOST
          valueFrom:
            configMapKeyRef:
              name: travel-mgmt-config
              key: SQL_SERVER_HOST
        - name: SQL_SERVER_PORT
          valueFrom:
            configMapKeyRef:
              name: travel-mgmt-config
              key: SQL_SERVER_PORT
        - name: SQL_SERVER_DATABASE
          valueFrom:
            configMapKeyRef:
              name: travel-mgmt-config
              key: SQL_SERVER_DATABASE
        - name: SQL_SERVER_PASSWORD
          valueFrom:
            secretKeyRef:
              name: travel-mgmt-secrets
              key: SQL_SERVER_PASSWORD
        - name: ConnectionStrings__RedisConnection
          value: "$(REDIS_HOST):$(REDIS_PORT),password=$(REDIS_PASSWORD)"
        - name: REDIS_HOST
          valueFrom:
            configMapKeyRef:
              name: travel-mgmt-config
              key: REDIS_HOST
        - name: REDIS_PORT
          valueFrom:
            configMapKeyRef:
              name: travel-mgmt-config
              key: REDIS_PORT
        - name: REDIS_PASSWORD
          valueFrom:
            secretKeyRef:
              name: travel-mgmt-secrets
              key: REDIS_PASSWORD
        - name: Stripe__SecretKey
          valueFrom:
            secretKeyRef:
              name: travel-mgmt-secrets
              key: STRIPE_SECRET_KEY
        - name: Stripe__WebhookSecret
          valueFrom:
            secretKeyRef:
              name: travel-mgmt-secrets
              key: STRIPE_WEBHOOK_SECRET
        - name: SendGrid__ApiKey
          valueFrom:
            secretKeyRef:
              name: travel-mgmt-secrets
              key: SENDGRID_API_KEY
        - name: JWT__Secret
          valueFrom:
            secretKeyRef:
              name: travel-mgmt-secrets
              key: JWT_SECRET
        - name: JWT__Issuer
          valueFrom:
            configMapKeyRef:
              name: travel-mgmt-config
              key: JWT__Issuer
        - name: JWT__Audience
          valueFrom:
            configMapKeyRef:
              name: travel-mgmt-config
              key: JWT__Audience
        resources:
          requests:
            memory: "512Mi"
            cpu: "500m"
          limits:
            memory: "2Gi"
            cpu: "2000m"
        livenessProbe:
          httpGet:
            path: /health
            port: 5000
          initialDelaySeconds: 30
          periodSeconds: 10
          timeoutSeconds: 5
          failureThreshold: 3
        readinessProbe:
          httpGet:
            path: /health/ready
            port: 5000
          initialDelaySeconds: 15
          periodSeconds: 5
          timeoutSeconds: 3
          failureThreshold: 3
        volumeMounts:
        - name: logs
          mountPath: /app/logs
      volumes:
      - name: logs
        emptyDir: {}
      imagePullSecrets:
      - name: acr-secret
---
apiVersion: v1
kind: Service
metadata:
  name: backend-api-service
  namespace: travel-mgmt
spec:
  selector:
    app: backend-api
  ports:
  - protocol: TCP
    port: 5000
    targetPort: 5000
  type: ClusterIP
```

**File: `k8s/deployments/frontend-nextjs-deployment.yaml`**

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: frontend-nextjs
  namespace: travel-mgmt
  labels:
    app: frontend-nextjs
    tier: frontend
spec:
  replicas: 2
  selector:
    matchLabels:
      app: frontend-nextjs
  template:
    metadata:
      labels:
        app: frontend-nextjs
        tier: frontend
    spec:
      containers:
      - name: nextjs
        image: <your-acr>.azurecr.io/travel-frontend-nextjs:latest
        ports:
        - containerPort: 3000
          name: http
        env:
        - name: NODE_ENV
          value: "production"
        - name: NEXT_PUBLIC_API_URL
          valueFrom:
            configMapKeyRef:
              name: travel-mgmt-config
              key: NEXT_PUBLIC_API_URL
        - name: NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
          value: <your-stripe-publishable-key>
        resources:
          requests:
            memory: "256Mi"
            cpu: "250m"
          limits:
            memory: "1Gi"
            cpu: "1000m"
        livenessProbe:
          httpGet:
            path: /
            port: 3000
          initialDelaySeconds: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /
            port: 3000
          initialDelaySeconds: 10
          periodSeconds: 5
      imagePullSecrets:
      - name: acr-secret
---
apiVersion: v1
kind: Service
metadata:
  name: frontend-nextjs-service
  namespace: travel-mgmt
spec:
  selector:
    app: frontend-nextjs
  ports:
  - protocol: TCP
    port: 3000
    targetPort: 3000
  type: ClusterIP
```

**File: `k8s/deployments/sql-server-deployment.yaml`**

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: sql-server
  namespace: travel-mgmt
  labels:
    app: sql-server
    tier: database
spec:
  replicas: 1
  selector:
    matchLabels:
      app: sql-server
  template:
    metadata:
      labels:
        app: sql-server
        tier: database
    spec:
      containers:
      - name: mssql
        image: mcr.microsoft.com/mssql/server:2022-latest
        ports:
        - containerPort: 1433
          name: mssql
        env:
        - name: ACCEPT_EULA
          value: "Y"
        - name: SA_PASSWORD
          valueFrom:
            secretKeyRef:
              name: travel-mgmt-secrets
              key: SQL_SERVER_PASSWORD
        - name: MSSQL_PID
          value: "Developer"
        resources:
          requests:
            memory: "2Gi"
            cpu: "1000m"
          limits:
            memory: "4Gi"
            cpu: "2000m"
        volumeMounts:
        - name: mssql-data
          mountPath: /var/opt/mssql
      volumes:
      - name: mssql-data
        persistentVolumeClaim:
          claimName: sql-server-pvc
---
apiVersion: v1
kind: Service
metadata:
  name: sql-server-service
  namespace: travel-mgmt
spec:
  selector:
    app: sql-server
  ports:
  - protocol: TCP
    port: 1433
    targetPort: 1433
  type: ClusterIP
```

**File: `k8s/deployments/redis-deployment.yaml`**

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: redis
  namespace: travel-mgmt
  labels:
    app: redis
    tier: cache
spec:
  replicas: 1
  selector:
    matchLabels:
      app: redis
  template:
    metadata:
      labels:
        app: redis
        tier: cache
    spec:
      containers:
      - name: redis
        image: redis:7-alpine
        ports:
        - containerPort: 6379
          name: redis
        command:
        - redis-server
        - --appendonly
        - "yes"
        - --requirepass
        - $(REDIS_PASSWORD)
        env:
        - name: REDIS_PASSWORD
          valueFrom:
            secretKeyRef:
              name: travel-mgmt-secrets
              key: REDIS_PASSWORD
        resources:
          requests:
            memory: "256Mi"
            cpu: "250m"
          limits:
            memory: "1Gi"
            cpu: "500m"
        volumeMounts:
        - name: redis-data
          mountPath: /data
      volumes:
      - name: redis-data
        persistentVolumeClaim:
          claimName: redis-pvc
---
apiVersion: v1
kind: Service
metadata:
  name: redis-service
  namespace: travel-mgmt
spec:
  selector:
    app: redis
  ports:
  - protocol: TCP
    port: 6379
    targetPort: 6379
  type: ClusterIP
```

### 4.6 Ingress

**File: `k8s/ingress.yaml`**

```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: travel-mgmt-ingress
  namespace: travel-mgmt
  annotations:
    kubernetes.io/ingress.class: nginx
    cert-manager.io/cluster-issuer: letsencrypt-prod
    nginx.ingress.kubernetes.io/ssl-redirect: "true"
    nginx.ingress.kubernetes.io/proxy-body-size: "10m"
    nginx.ingress.kubernetes.io/rate-limit: "100"
spec:
  tls:
  - hosts:
    - travelapp.com
    - www.travelapp.com
    - api.travelapp.com
    secretName: travelapp-tls
  rules:
  # Main application (Next.js)
  - host: travelapp.com
    http:
      paths:
      - path: /
        pathType: Prefix
        backend:
          service:
            name: frontend-nextjs-service
            port:
              number: 3000
  - host: www.travelapp.com
    http:
      paths:
      - path: /
        pathType: Prefix
        backend:
          service:
            name: frontend-nextjs-service
            port:
              number: 3000
  # API endpoints
  - host: api.travelapp.com
    http:
      paths:
      - path: /
        pathType: Prefix
        backend:
          service:
            name: backend-api-service
            port:
              number: 5000
```

### 4.7 Horizontal Pod Autoscaler

**File: `k8s/hpa.yaml`**

```yaml
# HPA for Backend API
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: backend-api-hpa
  namespace: travel-mgmt
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: backend-api
  minReplicas: 3
  maxReplicas: 10
  metrics:
  - type: Resource
    resource:
      name: cpu
      target:
        type: Utilization
        averageUtilization: 70
  - type: Resource
    resource:
      name: memory
      target:
        type: Utilization
        averageUtilization: 80
  behavior:
    scaleDown:
      stabilizationWindowSeconds: 300
      policies:
      - type: Percent
        value: 50
        periodSeconds: 60
    scaleUp:
      stabilizationWindowSeconds: 60
      policies:
      - type: Percent
        value: 100
        periodSeconds: 30
---
# HPA for Frontend
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: frontend-nextjs-hpa
  namespace: travel-mgmt
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: frontend-nextjs
  minReplicas: 2
  maxReplicas: 8
  metrics:
  - type: Resource
    resource:
      name: cpu
      target:
        type: Utilization
        averageUtilization: 75
```

---

## 5. CI/CD Pipeline with GitHub Actions

### 5.1 Main CI/CD Pipeline

**File: `.github/workflows/ci-cd-pipeline.yml`**

```yaml
name: CI/CD Pipeline - Build, Test & Deploy

on:
  push:
    branches:
      - main
      - develop
  pull_request:
    branches:
      - main
      - develop

env:
  ACR_NAME: youracrname
  ACR_LOGIN_SERVER: youracrname.azurecr.io
  AKS_CLUSTER_NAME: travel-mgmt-aks
  AKS_RESOURCE_GROUP: travel-mgmt-rg
  NAMESPACE: travel-mgmt

jobs:
  # Job 1: Build and Test Frontend (Next.js)
  build-frontend-nextjs:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '18'
          cache: 'npm'
          cache-dependency-path: nextjs-frontend/package-lock.json

      - name: Install dependencies
        working-directory: ./nextjs-frontend
        run: npm ci

      - name: Run linter
        working-directory: ./nextjs-frontend
        run: npm run lint

      - name: Build Next.js application
        working-directory: ./nextjs-frontend
        run: npm run build

      - name: Run tests
        working-directory: ./nextjs-frontend
        run: npm test -- --passWithNoTests

  # Job 2: Build and Test Backend API
  build-backend-api:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Setup .NET
        uses: actions/setup-dotnet@v4
        with:
          dotnet-version: '8.0.x'

      - name: Restore dependencies
        working-directory: ./backend
        run: dotnet restore

      - name: Build
        working-directory: ./backend
        run: dotnet build --configuration Release --no-restore

      - name: Run unit tests
        working-directory: ./backend
        run: dotnet test --no-build --configuration Release --verbosity normal

  # Job 3: Build and Push Docker Images
  build-and-push-images:
    needs: [build-frontend-nextjs, build-backend-api]
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main' || github.ref == 'refs/heads/develop'
    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Login to Azure Container Registry
        uses: azure/docker-login@v1
        with:
          login-server: ${{ env.ACR_LOGIN_SERVER }}
          username: ${{ secrets.ACR_USERNAME }}
          password: ${{ secrets.ACR_PASSWORD }}

      - name: Build and push Next.js frontend image
        run: |
          docker build -t ${{ env.ACR_LOGIN_SERVER }}/travel-frontend-nextjs:${{ github.sha }} \
            -t ${{ env.ACR_LOGIN_SERVER }}/travel-frontend-nextjs:latest \
            ./nextjs-frontend
          docker push ${{ env.ACR_LOGIN_SERVER }}/travel-frontend-nextjs:${{ github.sha }}
          docker push ${{ env.ACR_LOGIN_SERVER }}/travel-frontend-nextjs:latest

      - name: Build and push React frontend image
        run: |
          docker build -t ${{ env.ACR_LOGIN_SERVER }}/travel-frontend-react:${{ github.sha }} \
            -t ${{ env.ACR_LOGIN_SERVER }}/travel-frontend-react:latest \
            ./frontend
          docker push ${{ env.ACR_LOGIN_SERVER }}/travel-frontend-react:${{ github.sha }}
          docker push ${{ env.ACR_LOGIN_SERVER }}/travel-frontend-react:latest

      - name: Build and push backend API image
        run: |
          docker build -t ${{ env.ACR_LOGIN_SERVER }}/travel-backend-api:${{ github.sha }} \
            -t ${{ env.ACR_LOGIN_SERVER }}/travel-backend-api:latest \
            ./backend
          docker push ${{ env.ACR_LOGIN_SERVER }}/travel-backend-api:${{ github.sha }}
          docker push ${{ env.ACR_LOGIN_SERVER }}/travel-backend-api:latest

  # Job 4: Deploy to Kubernetes (Staging)
  deploy-staging:
    needs: build-and-push-images
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/develop'
    environment:
      name: staging
      url: https://staging.travelapp.com
    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Azure Login
        uses: azure/login@v1
        with:
          creds: ${{ secrets.AZURE_CREDENTIALS }}

      - name: Set AKS context
        uses: azure/aks-set-context@v3
        with:
          cluster-name: ${{ env.AKS_CLUSTER_NAME }}
          resource-group: ${{ env.AKS_RESOURCE_GROUP }}

      - name: Create namespace if not exists
        run: |
          kubectl create namespace ${{ env.NAMESPACE }}-staging --dry-run=client -o yaml | kubectl apply -f -

      - name: Create ACR secret
        run: |
          kubectl create secret docker-registry acr-secret \
            --docker-server=${{ env.ACR_LOGIN_SERVER }} \
            --docker-username=${{ secrets.ACR_USERNAME }} \
            --docker-password=${{ secrets.ACR_PASSWORD }} \
            --namespace=${{ env.NAMESPACE }}-staging \
            --dry-run=client -o yaml | kubectl apply -f -

      - name: Deploy to AKS staging
        run: |
          # Update image tags in deployment files
          sed -i "s|<your-acr>|${{ env.ACR_NAME }}|g" k8s/deployments/*.yaml
          sed -i "s|:latest|:${{ github.sha }}|g" k8s/deployments/*.yaml

          # Apply Kubernetes manifests
          kubectl apply -f k8s/namespace.yaml
          kubectl apply -f k8s/configmap.yaml
          kubectl apply -f k8s/secrets.yaml
          kubectl apply -f k8s/persistent-volumes.yaml
          kubectl apply -f k8s/deployments/
          kubectl apply -f k8s/services/
          kubectl apply -f k8s/ingress.yaml
          kubectl apply -f k8s/hpa.yaml

      - name: Verify deployment
        run: |
          kubectl rollout status deployment/backend-api -n ${{ env.NAMESPACE }}-staging
          kubectl rollout status deployment/frontend-nextjs -n ${{ env.NAMESPACE }}-staging
          kubectl get pods -n ${{ env.NAMESPACE }}-staging

  # Job 5: Deploy to Kubernetes (Production)
  deploy-production:
    needs: build-and-push-images
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    environment:
      name: production
      url: https://travelapp.com
    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Azure Login
        uses: azure/login@v1
        with:
          creds: ${{ secrets.AZURE_CREDENTIALS }}

      - name: Set AKS context
        uses: azure/aks-set-context@v3
        with:
          cluster-name: ${{ env.AKS_CLUSTER_NAME }}
          resource-group: ${{ env.AKS_RESOURCE_GROUP }}

      - name: Create namespace if not exists
        run: |
          kubectl create namespace ${{ env.NAMESPACE }} --dry-run=client -o yaml | kubectl apply -f -

      - name: Create ACR secret
        run: |
          kubectl create secret docker-registry acr-secret \
            --docker-server=${{ env.ACR_LOGIN_SERVER }} \
            --docker-username=${{ secrets.ACR_USERNAME }} \
            --docker-password=${{ secrets.ACR_PASSWORD }} \
            --namespace=${{ env.NAMESPACE }} \
            --dry-run=client -o yaml | kubectl apply -f -

      - name: Deploy to AKS production
        run: |
          # Update image tags
          sed -i "s|<your-acr>|${{ env.ACR_NAME }}|g" k8s/deployments/*.yaml
          sed -i "s|:latest|:${{ github.sha }}|g" k8s/deployments/*.yaml

          # Apply manifests
          kubectl apply -f k8s/ -R

      - name: Verify deployment
        run: |
          kubectl rollout status deployment/backend-api -n ${{ env.NAMESPACE }}
          kubectl rollout status deployment/frontend-nextjs -n ${{ env.NAMESPACE }}
          kubectl get pods -n ${{ env.NAMESPACE }}

      - name: Run smoke tests
        run: |
          # Wait for services to be ready
          sleep 30

          # Test API health endpoint
          kubectl run curl-test --image=curlimages/curl:latest --rm -i --restart=Never \
            -- curl -f http://backend-api-service.travel-mgmt.svc.cluster.local:5000/health

  # Job 6: Security Scanning
  security-scan:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Run Trivy vulnerability scanner
        uses: aquasecurity/trivy-action@master
        with:
          scan-type: 'fs'
          scan-ref: '.'
          format: 'sarif'
          output: 'trivy-results.sarif'

      - name: Upload Trivy results to GitHub Security
        uses: github/codeql-action/upload-sarif@v2
        with:
          sarif_file: 'trivy-results.sarif'
```

### 5.2 Database Migration Pipeline

**File: `.github/workflows/db-migration.yml`**

```yaml
name: Database Migration

on:
  workflow_dispatch:
    inputs:
      environment:
        description: 'Target environment'
        required: true
        type: choice
        options:
          - staging
          - production

jobs:
  migrate-database:
    runs-on: ubuntu-latest
    environment: ${{ github.event.inputs.environment }}
    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Setup .NET
        uses: actions/setup-dotnet@v4
        with:
          dotnet-version: '8.0.x'

      - name: Install EF Core tools
        run: dotnet tool install --global dotnet-ef

      - name: Run migrations
        working-directory: ./backend
        env:
          CONNECTION_STRING: ${{ secrets.SQL_CONNECTION_STRING }}
        run: |
          dotnet ef database update --connection "$CONNECTION_STRING"

      - name: Verify migration
        run: |
          echo "Migration completed successfully for ${{ github.event.inputs.environment }}"
```

---

## 6. Environment Configuration

### 6.1 Local Development Environment

**File: `.env.example`**

```bash
# Database Configuration
SQL_SERVER_PASSWORD=YourStrongPassword123!
SQL_SERVER_HOST=localhost
SQL_SERVER_PORT=1433
SQL_SERVER_DATABASE=TravelMgmt

# Redis Configuration
REDIS_PASSWORD=YourRedisPassword123!
REDIS_HOST=localhost
REDIS_PORT=6379

# JWT Configuration
JWT_SECRET=your-256-bit-secret-key-change-this-in-production
JWT_ISSUER=TravelMgmtAPI
JWT_AUDIENCE=TravelMgmtClient

# Stripe Configuration
STRIPE_SECRET_KEY=sk_test_your_test_key
STRIPE_PUBLISHABLE_KEY=pk_test_your_test_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret

# SendGrid Configuration
SENDGRID_API_KEY=SG.your_sendgrid_api_key
SENDGRID_FROM_EMAIL=noreply@travelapp.com

# Twilio Configuration
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_WHATSAPP_NUMBER=whatsapp:+14155238886

# Azure Storage Configuration
AZURE_STORAGE_CONNECTION_STRING=DefaultEndpointsProtocol=https;AccountName=youraccount;AccountKey=yourkey;EndpointSuffix=core.windows.net

# Frontend Configuration
NEXT_PUBLIC_API_URL=http://localhost:5000
REACT_APP_API_URL=http://localhost:5000
```

### 6.2 GitHub Secrets Setup

Create the following secrets in your GitHub repository:

```bash
# Azure Credentials
AZURE_CREDENTIALS='{"clientId":"xxx","clientSecret":"xxx","subscriptionId":"xxx","tenantId":"xxx"}'

# Azure Container Registry
ACR_USERNAME=youracrname
ACR_PASSWORD=your_acr_password

# Database
SQL_CONNECTION_STRING='Server=your-server.database.windows.net;Database=TravelMgmt;User Id=admin;Password=xxx;'
SQL_SERVER_PASSWORD=YourStrongPassword123!

# Redis
REDIS_PASSWORD=YourRedisPassword123!

# Application Secrets
JWT_SECRET=your-production-jwt-secret
STRIPE_SECRET_KEY=sk_live_your_live_key
STRIPE_WEBHOOK_SECRET=whsec_your_production_webhook_secret
SENDGRID_API_KEY=SG.your_production_key
TWILIO_ACCOUNT_SID=your_production_sid
TWILIO_AUTH_TOKEN=your_production_token
AZURE_STORAGE_CONNECTION_STRING=your_production_storage_connection
```

---

## 7. Monitoring & Logging

### 7.1 Application Insights Integration

Add to `appsettings.json`:

```json
{
  "ApplicationInsights": {
    "ConnectionString": "InstrumentationKey=xxx;IngestionEndpoint=xxx"
  },
  "Logging": {
    "LogLevel": {
      "Default": "Information",
      "Microsoft.AspNetCore": "Warning"
    },
    "ApplicationInsights": {
      "LogLevel": {
        "Default": "Information"
      }
    }
  }
}
```

### 7.2 Prometheus Monitoring

**File: `k8s/monitoring/prometheus-config.yaml`**

```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: prometheus-config
  namespace: travel-mgmt
data:
  prometheus.yml: |
    global:
      scrape_interval: 15s
    scrape_configs:
      - job_name: 'kubernetes-pods'
        kubernetes_sd_configs:
          - role: pod
        relabel_configs:
          - source_labels: [__meta_kubernetes_pod_annotation_prometheus_io_scrape]
            action: keep
            regex: true
```

### 7.3 Logging with Fluentd

**File: `k8s/monitoring/fluentd-config.yaml`**

```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: fluentd-config
  namespace: travel-mgmt
data:
  fluent.conf: |
    <source>
      @type tail
      path /var/log/containers/*.log
      pos_file /var/log/fluentd-containers.log.pos
      tag kubernetes.*
      read_from_head true
      <parse>
        @type json
        time_format %Y-%m-%dT%H:%M:%S.%NZ
      </parse>
    </source>

    <match kubernetes.**>
      @type azure-loganalytics
      customer_id "#{ENV['WORKSPACE_ID']}"
      shared_key "#{ENV['WORKSPACE_KEY']}"
      log_type ContainerLogs
    </match>
```

---

## 8. Security Best Practices

### 8.1 Network Policies

**File: `k8s/network-policy.yaml`**

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: backend-api-network-policy
  namespace: travel-mgmt
spec:
  podSelector:
    matchLabels:
      app: backend-api
  policyTypes:
  - Ingress
  - Egress
  ingress:
  - from:
    - podSelector:
        matchLabels:
          app: frontend-nextjs
    - podSelector:
        matchLabels:
          app: frontend-react
    ports:
    - protocol: TCP
      port: 5000
  egress:
  - to:
    - podSelector:
        matchLabels:
          app: sql-server
    ports:
    - protocol: TCP
      port: 1433
  - to:
    - podSelector:
        matchLabels:
          app: redis
    ports:
    - protocol: TCP
      port: 6379
  - to:
    - namespaceSelector: {}
    ports:
    - protocol: TCP
      port: 443  # Allow HTTPS for external APIs
```

### 8.2 Pod Security Standards

**File: `k8s/pod-security.yaml`**

```yaml
apiVersion: v1
kind: Namespace
metadata:
  name: travel-mgmt
  labels:
    pod-security.kubernetes.io/enforce: restricted
    pod-security.kubernetes.io/audit: restricted
    pod-security.kubernetes.io/warn: restricted
```

---

## 9. Troubleshooting

### Common Issues and Solutions

#### Issue 1: Pods not starting

```bash
# Check pod status
kubectl get pods -n travel-mgmt

# Get detailed pod information
kubectl describe pod <pod-name> -n travel-mgmt

# Check pod logs
kubectl logs <pod-name> -n travel-mgmt

# Check previous container logs if pod crashed
kubectl logs <pod-name> -n travel-mgmt --previous
```

#### Issue 2: Database connection failures

```bash
# Test SQL Server connectivity
kubectl run -it --rm debug --image=mcr.microsoft.com/mssql-tools --restart=Never -- \
  /opt/mssql-tools/bin/sqlcmd -S sql-server-service -U sa -P 'YourPassword'

# Check SQL Server logs
kubectl logs deployment/sql-server -n travel-mgmt
```

#### Issue 3: Image pull errors

```bash
# Verify ACR secret exists
kubectl get secret acr-secret -n travel-mgmt

# Recreate ACR secret
kubectl delete secret acr-secret -n travel-mgmt
kubectl create secret docker-registry acr-secret \
  --docker-server=youracr.azurecr.io \
  --docker-username=<username> \
  --docker-password=<password> \
  --namespace=travel-mgmt
```

#### Issue 4: Service not accessible

```bash
# Check service endpoints
kubectl get endpoints -n travel-mgmt

# Test service connectivity from within cluster
kubectl run -it --rm debug --image=curlimages/curl --restart=Never -- \
  curl http://backend-api-service.travel-mgmt.svc.cluster.local:5000/health

# Check ingress configuration
kubectl describe ingress travel-mgmt-ingress -n travel-mgmt
```

### Useful Commands

```bash
# Scale deployment
kubectl scale deployment backend-api --replicas=5 -n travel-mgmt

# Rolling restart
kubectl rollout restart deployment/backend-api -n travel-mgmt

# View deployment history
kubectl rollout history deployment/backend-api -n travel-mgmt

# Rollback to previous version
kubectl rollout undo deployment/backend-api -n travel-mgmt

# Port forward for local testing
kubectl port-forward service/backend-api-service 5000:5000 -n travel-mgmt

# Execute command in pod
kubectl exec -it <pod-name> -n travel-mgmt -- /bin/bash

# View resource usage
kubectl top pods -n travel-mgmt
kubectl top nodes
```

---

## Next Steps

1. **Set up Azure infrastructure** using Azure CLI or Terraform
2. **Create Azure Container Registry** and configure authentication
3. **Deploy AKS cluster** with required node pools
4. **Configure GitHub secrets** for CI/CD pipeline
5. **Create and apply Kubernetes manifests** in order:
   - Namespace
   - ConfigMap and Secrets
   - Persistent Volumes
   - Deployments
   - Services
   - Ingress
   - HPA
6. **Set up monitoring** with Application Insights and Prometheus
7. **Configure DNS** to point domains to ingress IP
8. **Run first deployment** through GitHub Actions
9. **Perform load testing** and adjust resource limits
10. **Set up backup strategy** for databases and persistent volumes

---

## Additional Resources

- [Kubernetes Documentation](https://kubernetes.io/docs/)
- [Azure Kubernetes Service Documentation](https://docs.microsoft.com/en-us/azure/aks/)
- [Docker Documentation](https://docs.docker.com/)
- [GitHub Actions Documentation](https://docs.github.com/en/actions)
- [ASP.NET Core Deployment](https://docs.microsoft.com/en-us/aspnet/core/host-and-deploy/)
- [Next.js Deployment](https://nextjs.org/docs/deployment)
