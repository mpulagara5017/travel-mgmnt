# Travel Management Platform - Deployment Guide

## Quick Start Guide

This guide will help you deploy the Travel Management Platform using Docker and Kubernetes.

---

## Prerequisites

### Required Software
- Docker Desktop 24.0+ (includes Kubernetes)
- kubectl CLI
- Azure CLI (for Azure deployment)
- Git
- Node.js 18+ (for local development)
- .NET 8.0 SDK (for backend development)

### Required Accounts
- Azure subscription (for production deployment)
- Azure Container Registry
- GitHub account (for CI/CD)
- Stripe account (for payments)
- SendGrid account (for emails)

---

## Local Development with Docker Compose

### Step 1: Clone the Repository

```bash
git clone <your-repo-url>
cd travel-mgmnt
```

### Step 2: Configure Environment Variables

```bash
# Copy the example environment file
cp .env.example .env

# Edit .env with your actual values
nano .env
```

### Step 3: Start All Services

```bash
# Start all services in detached mode
docker-compose up -d

# View logs
docker-compose logs -f

# Check service status
docker-compose ps
```

### Step 4: Access the Application

- **Next.js Frontend**: http://localhost:3000
- **React Frontend**: http://localhost:3001
- **Backend API**: http://localhost:5000
- **SQL Server**: localhost:1433
- **Redis**: localhost:6379

### Step 5: Stop Services

```bash
# Stop all services
docker-compose down

# Stop and remove volumes (WARNING: deletes data)
docker-compose down -v
```

---

## Kubernetes Deployment

### Step 1: Set Up Azure Kubernetes Service (AKS)

```bash
# Login to Azure
az login

# Create resource group
az group create --name travel-mgmt-rg --location eastus

# Create AKS cluster
az aks create \
  --resource-group travel-mgmt-rg \
  --name travel-mgmt-aks \
  --node-count 3 \
  --node-vm-size Standard_D4s_v3 \
  --enable-addons monitoring \
  --generate-ssh-keys

# Get AKS credentials
az aks get-credentials --resource-group travel-mgmt-rg --name travel-mgmt-aks

# Verify connection
kubectl get nodes
```

### Step 2: Create Azure Container Registry (ACR)

```bash
# Create ACR
az acr create \
  --resource-group travel-mgmt-rg \
  --name travelappacr \
  --sku Standard

# Login to ACR
az acr login --name travelappacr

# Attach ACR to AKS
az aks update \
  --resource-group travel-mgmt-rg \
  --name travel-mgmt-aks \
  --attach-acr travelappacr
```

### Step 3: Build and Push Docker Images

```bash
# Build images
docker build -t travelappacr.azurecr.io/travel-frontend-nextjs:latest ./nextjs-frontend
docker build -t travelappacr.azurecr.io/travel-frontend-react:latest ./frontend
docker build -t travelappacr.azurecr.io/travel-backend-api:latest ./backend

# Push images
docker push travelappacr.azurecr.io/travel-frontend-nextjs:latest
docker push travelappacr.azurecr.io/travel-frontend-react:latest
docker push travelappacr.azurecr.io/travel-backend-api:latest
```

### Step 4: Configure Kubernetes Secrets

```bash
# Create namespace
kubectl apply -f k8s/namespace.yaml

# Create secrets (replace with your base64 encoded values)
# Generate base64: echo -n 'your-secret' | base64

# Edit secrets file with your values
nano k8s/secrets.yaml

# Apply secrets
kubectl apply -f k8s/secrets.yaml

# Create ACR secret for pulling images
kubectl create secret docker-registry acr-secret \
  --docker-server=travelappacr.azurecr.io \
  --docker-username=<your-acr-username> \
  --docker-password=<your-acr-password> \
  --namespace=travel-mgmt
```

### Step 5: Update Configuration

```bash
# Edit ConfigMap with your values
nano k8s/configmap.yaml

# Update image references in deployment files
sed -i 's/<your-acr>/travelappacr/g' k8s/deployments/*.yaml
```

### Step 6: Deploy to Kubernetes

```bash
# Apply all manifests in order
kubectl apply -f k8s/namespace.yaml
kubectl apply -f k8s/configmap.yaml
kubectl apply -f k8s/secrets.yaml
kubectl apply -f k8s/persistent-volumes.yaml
kubectl apply -f k8s/deployments/
kubectl apply -f k8s/services/
kubectl apply -f k8s/ingress.yaml
kubectl apply -f k8s/hpa.yaml

# Check deployment status
kubectl get pods -n travel-mgmt
kubectl get services -n travel-mgmt
kubectl get ingress -n travel-mgmt
```

### Step 7: Install Ingress Controller

```bash
# Add Nginx Ingress Helm repo
helm repo add ingress-nginx https://kubernetes.github.io/ingress-nginx
helm repo update

# Install Nginx Ingress Controller
helm install nginx-ingress ingress-nginx/ingress-nginx \
  --namespace ingress-nginx \
  --create-namespace \
  --set controller.service.annotations."service\.beta\.kubernetes\.io/azure-load-balancer-health-probe-request-path"=/healthz

# Get external IP
kubectl get service nginx-ingress-ingress-nginx-controller -n ingress-nginx
```

### Step 8: Configure DNS

```bash
# Get the external IP from the ingress controller
EXTERNAL_IP=$(kubectl get service nginx-ingress-ingress-nginx-controller -n ingress-nginx -o jsonpath='{.status.loadBalancer.ingress[0].ip}')

echo "Configure your DNS to point to: $EXTERNAL_IP"
```

Update your DNS records:
- `travelapp.com` → A record → `EXTERNAL_IP`
- `www.travelapp.com` → A record → `EXTERNAL_IP`
- `api.travelapp.com` → A record → `EXTERNAL_IP`

---

## GitHub Actions CI/CD Setup

### Step 1: Configure GitHub Secrets

Go to your GitHub repository → Settings → Secrets and variables → Actions → New repository secret

Add the following secrets:

```
AZURE_CREDENTIALS = {
  "clientId": "<your-client-id>",
  "clientSecret": "<your-client-secret>",
  "subscriptionId": "<your-subscription-id>",
  "tenantId": "<your-tenant-id>"
}

ACR_USERNAME = <your-acr-username>
ACR_PASSWORD = <your-acr-password>
SQL_CONNECTION_STRING = Server=<your-server>;Database=TravelMgmt;User Id=<user>;Password=<password>;
SQL_SERVER_PASSWORD = <your-sql-password>
REDIS_PASSWORD = <your-redis-password>
JWT_SECRET = <your-jwt-secret>
STRIPE_SECRET_KEY = <your-stripe-secret>
STRIPE_WEBHOOK_SECRET = <your-webhook-secret>
SENDGRID_API_KEY = <your-sendgrid-key>
TWILIO_ACCOUNT_SID = <your-twilio-sid>
TWILIO_AUTH_TOKEN = <your-twilio-token>
AZURE_STORAGE_CONNECTION_STRING = <your-storage-connection>
```

### Step 2: Create Azure Service Principal

```bash
# Create service principal
az ad sp create-for-rbac \
  --name "travel-mgmt-github-actions" \
  --role contributor \
  --scopes /subscriptions/<subscription-id>/resourceGroups/travel-mgmt-rg \
  --sdk-auth

# Copy the JSON output and add it as AZURE_CREDENTIALS secret in GitHub
```

### Step 3: Update Workflow Variables

Edit `.github/workflows/ci-cd-pipeline.yml`:

```yaml
env:
  ACR_NAME: travelappacr  # Change this
  ACR_LOGIN_SERVER: travelappacr.azurecr.io  # Change this
  AKS_CLUSTER_NAME: travel-mgmt-aks  # Change this
  AKS_RESOURCE_GROUP: travel-mgmt-rg  # Change this
```

### Step 4: Test the Pipeline

```bash
# Push to develop branch (triggers staging deployment)
git checkout develop
git add .
git commit -m "Initial deployment setup"
git push origin develop

# Push to main branch (triggers production deployment)
git checkout main
git merge develop
git push origin main
```

---

## Monitoring and Maintenance

### View Logs

```bash
# View pod logs
kubectl logs -f deployment/backend-api -n travel-mgmt

# View logs from all pods
kubectl logs -l app=backend-api -n travel-mgmt --all-containers=true

# View previous logs if pod crashed
kubectl logs deployment/backend-api -n travel-mgmt --previous
```

### Scale Services

```bash
# Manual scaling
kubectl scale deployment backend-api --replicas=5 -n travel-mgmt

# Check HPA status
kubectl get hpa -n travel-mgmt

# View HPA details
kubectl describe hpa backend-api-hpa -n travel-mgmt
```

### Update Application

```bash
# Update image
kubectl set image deployment/backend-api \
  api=travelappacr.azurecr.io/travel-backend-api:v2.0 \
  -n travel-mgmt

# Check rollout status
kubectl rollout status deployment/backend-api -n travel-mgmt

# View rollout history
kubectl rollout history deployment/backend-api -n travel-mgmt

# Rollback to previous version
kubectl rollout undo deployment/backend-api -n travel-mgmt
```

### Database Operations

```bash
# Port forward to SQL Server
kubectl port-forward service/sql-server-service 1433:1433 -n travel-mgmt

# Connect using local SQL client
sqlcmd -S localhost -U sa -P <your-password>

# Run migrations (from local machine)
cd backend
dotnet ef database update
```

---

## Troubleshooting

### Common Issues

**1. Pods not starting**
```bash
kubectl describe pod <pod-name> -n travel-mgmt
kubectl logs <pod-name> -n travel-mgmt
```

**2. Image pull errors**
```bash
# Recreate ACR secret
kubectl delete secret acr-secret -n travel-mgmt
kubectl create secret docker-registry acr-secret \
  --docker-server=travelappacr.azurecr.io \
  --docker-username=<username> \
  --docker-password=<password> \
  --namespace=travel-mgmt
```

**3. Database connection issues**
```bash
# Test SQL Server connectivity
kubectl run -it --rm debug --image=mcr.microsoft.com/mssql-tools --restart=Never -- \
  /opt/mssql-tools/bin/sqlcmd -S sql-server-service -U sa -P '<password>'
```

**4. Service not accessible**
```bash
# Check service endpoints
kubectl get endpoints -n travel-mgmt

# Test from within cluster
kubectl run -it --rm curl --image=curlimages/curl --restart=Never -- \
  curl http://backend-api-service.travel-mgmt.svc.cluster.local:5000/health
```

---

## Production Best Practices

1. **Use Azure SQL Database** instead of containerized SQL Server
2. **Use Azure Redis Cache** instead of containerized Redis
3. **Enable Azure Key Vault** for secrets management
4. **Set up Azure Monitor** and Application Insights
5. **Configure backup strategy** for databases
6. **Implement Blue-Green deployment** for zero-downtime updates
7. **Set up alerts** for critical metrics
8. **Enable HTTPS** with Let's Encrypt certificates
9. **Configure rate limiting** on the API
10. **Implement logging** with Azure Log Analytics

---

## Additional Resources

- [Full Documentation](Documentation/09-docker-kubernetes-deployment.md)
- [Kubernetes Documentation](https://kubernetes.io/docs/)
- [Azure Kubernetes Service](https://docs.microsoft.com/en-us/azure/aks/)
- [Docker Documentation](https://docs.docker.com/)
- [GitHub Actions](https://docs.github.com/en/actions)

---

## Support

For issues or questions:
- Check the [Full Documentation](Documentation/09-docker-kubernetes-deployment.md)
- Review logs using `kubectl logs`
- Check pod status using `kubectl describe pod`
- Review GitHub Actions workflow runs
