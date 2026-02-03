# AWS Deployment Guide for CineTunes

This guide covers deploying CineTunes to AWS using EC2 with Docker.

## Prerequisites

- AWS Account
- AWS CLI configured locally
- SSH key pair for EC2

---

## Option 1: EC2 with Docker (Recommended)

### Step 1: Launch EC2 Instance

1. Go to **AWS Console → EC2 → Launch Instance**

2. Configure:
   - **Name**: `cinetunes-server`
   - **AMI**: Ubuntu Server 22.04 LTS
   - **Instance type**: `t3.small` (2 vCPU, 2GB RAM) or larger
   - **Key pair**: Select or create one
   - **Security Group**: Create new with:
     - SSH (22) from your IP
     - HTTP (80) from anywhere
     - HTTPS (443) from anywhere

3. Launch and wait for instance to be running

### Step 2: Connect to EC2

```bash
ssh -i your-key.pem ubuntu@<EC2-PUBLIC-IP>
```

### Step 3: Install Docker

```bash
# Update packages
sudo apt-get update && sudo apt-get upgrade -y

# Install Docker
sudo apt-get install -y docker.io docker-compose

# Add user to docker group
sudo usermod -aG docker ubuntu

# Log out and back in for group changes
exit
```

### Step 4: Deploy Application

**Option A: Copy from local machine**

On your local machine:
```bash
# Create a zip of the project
cd "Music Video Player"
zip -r cinetunes.zip . -x "node_modules/*" -x "*.db"

# Copy to EC2
scp -i your-key.pem cinetunes.zip ubuntu@<EC2-PUBLIC-IP>:~/
```

On EC2:
```bash
# SSH back in
ssh -i your-key.pem ubuntu@<EC2-PUBLIC-IP>

# Unzip and deploy
mkdir -p /opt/cinetunes
cd /opt/cinetunes
unzip ~/cinetunes.zip

# Build and start
docker-compose up -d --build
```

**Option B: Clone from Git**

```bash
cd /opt/cinetunes
git clone <your-repo-url> .
docker-compose up -d --build
```

### Step 5: Verify Deployment

```bash
# Check containers are running
docker-compose ps

# Check logs
docker-compose logs -f

# Test API
curl http://localhost:3001/api/health
```

### Step 6: Access Your App

Open in browser: `http://<EC2-PUBLIC-IP>`

---

## Option 2: AWS Elastic Beanstalk

For managed deployments with auto-scaling:

### Step 1: Install EB CLI

```bash
pip install awsebcli
```

### Step 2: Initialize Elastic Beanstalk

```bash
cd "Music Video Player"
eb init -p docker cinetunes-app
```

### Step 3: Create Environment

```bash
eb create cinetunes-production
```

### Step 4: Deploy Updates

```bash
eb deploy
```

---

## Option 3: AWS ECS (Container Service)

For production-grade container orchestration:

1. **Create ECR Repositories**
   ```bash
   aws ecr create-repository --repository-name cinetunes-backend
   aws ecr create-repository --repository-name cinetunes-frontend
   ```

2. **Push Images**
   ```bash
   # Login to ECR
   aws ecr get-login-password | docker login --username AWS --password-stdin <account-id>.dkr.ecr.<region>.amazonaws.com
   
   # Build and push backend
   cd backend
   docker build -t cinetunes-backend .
   docker tag cinetunes-backend:latest <account-id>.dkr.ecr.<region>.amazonaws.com/cinetunes-backend:latest
   docker push <account-id>.dkr.ecr.<region>.amazonaws.com/cinetunes-backend:latest
   
   # Build and push frontend
   cd ../frontend
   docker build -t cinetunes-frontend .
   docker tag cinetunes-frontend:latest <account-id>.dkr.ecr.<region>.amazonaws.com/cinetunes-frontend:latest
   docker push <account-id>.dkr.ecr.<region>.amazonaws.com/cinetunes-frontend:latest
   ```

3. **Create ECS Cluster and Service** via AWS Console or Terraform

---

## SSL/HTTPS Setup

For production, add SSL:

### Using Let's Encrypt (Free)

```bash
# Install Certbot
sudo apt-get install certbot

# Get certificate
sudo certbot certonly --standalone -d your-domain.com

# Update nginx.conf to use SSL
```

### Using AWS Certificate Manager

1. Request certificate in ACM
2. Add Application Load Balancer
3. Configure HTTPS listener with ACM cert

---

## Environment Variables

For production, set these environment variables:

```bash
# In docker-compose.yml or .env file
NODE_ENV=production
PORT=3001
```

---

## Costs Estimate

| Service | Monthly Cost |
|---------|-------------|
| EC2 t3.small | ~$15 |
| EBS Storage (20GB) | ~$2 |
| Data Transfer | ~$1-5 |
| **Total** | **~$20/month** |

---

## Monitoring

```bash
# View logs
docker-compose logs -f

# Check resource usage
docker stats

# Health check
curl http://localhost:3001/api/health
```

---

## Troubleshooting

**Container won't start:**
```bash
docker-compose logs backend
docker-compose logs frontend
```

**Database issues:**
```bash
# Reset database
docker-compose down -v
docker-compose up -d --build
```

**Port conflicts:**
```bash
# Check what's using port 80
sudo lsof -i :80
```
