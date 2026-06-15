# CloudHire — Deployment Guide

## Prerequisites

- Docker 24+ and Docker Compose 2.20+
- Node.js 20 LTS (local development)
- Git

---

## Quick Start (Development)

```bash
# 1. Clone and setup
git clone https://github.com/your-org/cloudhire.git
cd cloudhire

# 2. Backend env
cp backend/.env.example backend/.env
# Edit backend/.env with your values

# 3. Frontend env
cp frontend/.env.local.example frontend/.env.local

# 4. Start services (DB + Redis only via Docker, code runs locally)
docker compose up mongodb redis -d

# 5. Install & run backend
cd backend && npm install && npm run dev

# 6. Install & run frontend (new terminal)
cd frontend && npm install && npm run dev
```

Access: http://localhost:3000

---

## Docker Deployment (Recommended)

### Production

```bash
# 1. Configure environment
cp backend/.env.example backend/.env
# Required: JWT_SECRET, JWT_REFRESH_SECRET, SMTP credentials
vim backend/.env

# 2. Set production variables
export JWT_SECRET="$(openssl rand -hex 64)"
export JWT_REFRESH_SECRET="$(openssl rand -hex 64)"
export MONGO_ROOT_PASSWORD="$(openssl rand -hex 32)"

# 3. Build and start
docker compose build
docker compose up -d

# 4. Check status
docker compose ps
docker compose logs -f backend
```

### Useful Commands

```bash
# View logs
docker compose logs -f [service_name]

# Restart a service
docker compose restart backend

# Scale backend (with load balancer)
docker compose up -d --scale backend=3

# Access MongoDB shell
docker compose exec mongodb mongosh -u admin -p $MONGO_ROOT_PASSWORD

# Access Redis CLI
docker compose exec redis redis-cli -a $REDIS_PASSWORD

# Backup MongoDB
docker compose exec mongodb mongodump --out=/data/backup

# Update to latest
docker compose pull && docker compose up -d
```

---

## AWS Deployment

### Option 1: EC2 with Docker Compose (Simple)

```bash
# On your EC2 instance (Amazon Linux 2 / Ubuntu 22.04)
sudo yum install -y docker git
sudo systemctl enable docker
sudo usermod -aG docker ec2-user

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Clone and deploy
git clone https://github.com/your-org/cloudhire.git /opt/cloudhire
cd /opt/cloudhire
# Set env vars, then:
docker compose up -d
```

### Option 2: ECS Fargate (Production-grade)

1. Push images to ECR (automated via GitHub Actions)
2. Create ECS cluster
3. Define task definitions for backend + frontend
4. Create ALB (Application Load Balancer)
5. Set up Route53 for domain
6. Use RDS for MongoDB (or MongoDB Atlas)
7. Use ElastiCache for Redis

### Required AWS Services
| Service | Use |
|---------|-----|
| ECR | Container registry |
| ECS Fargate | Container orchestration |
| ALB | Load balancing |
| RDS / Atlas | Database |
| ElastiCache | Redis |
| S3 + CloudFront | File storage + CDN |
| ACM | SSL certificates |
| Secrets Manager | Environment secrets |
| CloudWatch | Logs + monitoring |

---

## SSL / HTTPS Setup

### Using Let's Encrypt (Certbot)

```bash
# Install certbot
sudo apt install certbot python3-certbot-nginx

# Get certificate
sudo certbot --nginx -d cloudhire.com -d www.cloudhire.com

# Auto-renew
sudo certbot renew --dry-run
```

Then uncomment the HTTPS server block in `nginx/conf.d/cloudhire.conf`.

---

## Environment Variables Reference

### Backend (Required for Production)

| Variable | Description |
|----------|-------------|
| `NODE_ENV` | `production` |
| `PORT` | `5000` |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Min 64-char random string |
| `JWT_REFRESH_SECRET` | Min 64-char random string (different) |
| `CLIENT_URL` | Frontend URL (for CORS) |
| `SMTP_HOST` | SMTP server host |
| `SMTP_USER` | SMTP username |
| `SMTP_PASS` | SMTP password |

### Frontend (Required for Build)

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_API_URL` | Backend API URL |

---

## Monitoring & Health Checks

```bash
# Backend health
curl http://localhost:5000/health

# All services health
docker compose ps

# Resource usage
docker stats

# Nginx access logs
docker compose logs nginx

# Application logs
docker compose exec backend tail -f /app/logs/app.log
```

---

## Creating Admin User

```bash
# Connect to MongoDB and create admin
docker compose exec mongodb mongosh -u admin -p $MONGO_ROOT_PASSWORD cloudhire

# In mongosh:
db.users.updateOne(
  { email: "admin@cloudhire.com" },
  { $set: { role: "admin" } }
)
```

Or seed via script:
```bash
docker compose exec backend node -e "
const mongoose = require('mongoose');
// run seed script
"
```
