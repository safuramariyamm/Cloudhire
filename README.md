# 🚀 CloudHire — Enterprise Job Portal

A production-ready, full-stack job portal built to practice System Design, AWS, DevOps, and Backend Engineering concepts.

![CloudHire](https://via.placeholder.com/800x400?text=CloudHire+Enterprise+Job+Portal)

---

## ✨ Features

### For Candidates
- 🔍 Search & filter thousands of jobs
- 📄 Upload resume & manage profile
- ✉️ One-click apply with cover letter
- 📊 Track application status in real time
- 🔖 Save jobs for later
- 📈 Dashboard with application analytics

### For Employers
- 📝 Post & manage job listings
- 👥 Review & manage applicants
- 🎯 Shortlist, interview, and hire
- 📊 Hiring analytics dashboard
- 🏢 Company profile management

### For Admins
- 👤 Full user management (suspend/activate)
- ✅ Employer verification
- ⭐ Feature/unfeature jobs
- 📊 Platform-wide analytics

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|------------|
| **Frontend** | Next.js 15, TypeScript, Tailwind CSS, Framer Motion |
| **State** | TanStack Query, Zustand |
| **Backend** | Node.js, Express.js, TypeScript |
| **Database** | MongoDB 7, Mongoose |
| **Auth** | JWT + Refresh Token rotation, bcrypt |
| **Infra** | Docker, Docker Compose, Nginx |
| **CI/CD** | GitHub Actions |
| **Future** | Redis, BullMQ, AWS S3, CloudFront |

---

## 🚀 Quick Start

### Prerequisites
- Node.js 20+
- Docker & Docker Compose

### Option 1: Docker (Recommended)
```bash
git clone https://github.com/your-org/cloudhire.git
cd cloudhire
cp backend/.env.example backend/.env   # edit values
docker compose up -d
```

Open http://localhost:3000

### Option 2: Local Development
```bash
# Start only database + redis
docker compose up mongodb redis -d

# Backend
cd backend && cp .env.example .env && npm install && npm run dev

# Frontend (new terminal)
cd frontend && cp .env.local.example .env.local && npm install && npm run dev
```

---

## 📁 Project Structure

```
cloudhire/
├── backend/           # Express.js API
│   └── src/
│       ├── controllers/
│       ├── services/
│       ├── models/
│       ├── middleware/
│       ├── routes/
│       └── utils/
├── frontend/          # Next.js 15 App
│   └── src/
│       ├── app/       # App Router pages
│       ├── components/
│       ├── hooks/
│       └── store/
├── nginx/             # Reverse proxy config
├── docs/              # Documentation
│   ├── ARCHITECTURE.md
│   ├── API.md
│   ├── DATABASE_SCHEMA.md
│   ├── DEPLOYMENT.md
│   └── TROUBLESHOOTING.md
├── .github/workflows/ # CI/CD
└── docker-compose.yml
```

---

## 📚 Documentation

| Document | Description |
|----------|-------------|
| [Architecture](./docs/ARCHITECTURE.md) | System design, tech decisions, scalability roadmap |
| [API Reference](./docs/API.md) | All endpoints, request/response examples |
| [Database Schema](./docs/DATABASE_SCHEMA.md) | Collections, fields, indexes, relationships |
| [Deployment Guide](./docs/DEPLOYMENT.md) | Docker, AWS, SSL setup |
| [Troubleshooting](./docs/TROUBLESHOOTING.md) | Common issues, recovery procedures |

---

## 🗺️ Learning Roadmap

This project is designed to teach **production-grade** engineering concepts step by step:

### ✅ Phase 1 — Foundations (Current)
- [x] REST API with Express + TypeScript
- [x] MongoDB schema design & indexing
- [x] JWT auth with refresh token rotation
- [x] RBAC (candidate / employer / admin)
- [x] File uploads (Multer)
- [x] Docker + Docker Compose
- [x] Nginx reverse proxy
- [x] GitHub Actions CI/CD

### 🔜 Phase 2 — Caching
- [ ] Redis for job listing cache
- [ ] Cache invalidation strategy
- [ ] Session storage in Redis

### 🔜 Phase 3 — Queue Systems
- [ ] BullMQ for email queue
- [ ] Resume processing queue
- [ ] Notification queue

### 🔜 Phase 4 — AWS
- [ ] S3 for resume/logo storage (Multer-S3)
- [ ] CloudFront CDN for static assets
- [ ] Secrets Manager for env vars
- [ ] EC2 / ECS deployment

### 🔜 Phase 5 — Observability
- [ ] Prometheus metrics
- [ ] Grafana dashboards
- [ ] Centralized logging (ELK stack)
- [ ] Distributed tracing

---

## 🔒 Environment Variables

Copy `.env.example` files and fill in your values:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.local.example frontend/.env.local
```

**Critical variables:**
- `JWT_SECRET` — use `openssl rand -hex 64`
- `JWT_REFRESH_SECRET` — use `openssl rand -hex 64`  
- `MONGODB_URI` — your MongoDB connection string
- `SMTP_*` — for email verification and password reset

---

## 🤝 Contributing

1. Fork the repo
2. Create a feature branch: `git checkout -b feature/redis-caching`
3. Commit: `git commit -m "feat: add Redis job listing cache"`
4. Push and open a PR

---

## 📄 License

MIT — use freely for learning and projects.

---

> Built with ❤️ as a comprehensive learning project for System Design, AWS, DevOps, and Backend Engineering.
