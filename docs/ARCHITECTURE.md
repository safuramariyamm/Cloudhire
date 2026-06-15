# CloudHire — Architecture Document

## Overview

CloudHire is a production-ready, enterprise-grade job portal built with a modern full-stack architecture designed for scalability, maintainability, and future cloud-native evolution.

---

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        Internet                             │
└─────────────────────────┬───────────────────────────────────┘
                          │
                ┌─────────▼────────┐
                │  Nginx (Reverse  │  Port 80/443
                │     Proxy)       │  Rate limiting, SSL
                └────┬──────┬──────┘
                     │      │
          ┌──────────▼──┐ ┌─▼──────────┐
          │  Frontend   │ │  Backend   │
          │  Next.js 15 │ │  Express   │
          │  Port 3000  │ │  Port 5000 │
          └─────────────┘ └─────┬──────┘
                                │
                    ┌───────────┼───────────┐
                    │           │           │
             ┌──────▼──┐  ┌────▼────┐  ┌───▼───┐
             │ MongoDB │  │  Redis  │  │  S3   │
             │  (DB)   │  │(Cache)* │  │(Files)*│
             └─────────┘  └─────────┘  └───────┘
                                * = future integration
```

---

## Technology Stack

### Frontend
| Technology | Version | Purpose |
|------------|---------|---------|
| Next.js | 15+ | React framework, SSR/SSG |
| TypeScript | 5.3+ | Type safety |
| Tailwind CSS | 3.4+ | Styling |
| Framer Motion | 11 | Animations |
| TanStack Query | 5 | Server state, caching |
| Zustand | 4 | Client state |
| React Hook Form + Zod | 7/3 | Forms & validation |
| Axios | 1.6 | HTTP client |

### Backend
| Technology | Version | Purpose |
|------------|---------|---------|
| Node.js | 20 LTS | Runtime |
| Express.js | 4.18 | HTTP framework |
| TypeScript | 5.3 | Type safety |
| Mongoose | 8 | ODM for MongoDB |
| JWT + bcrypt | — | Auth & password hashing |
| Winston | 3 | Structured logging |
| Multer | 1.4 | File uploads |
| Nodemailer | 6 | Email |

### Infrastructure
| Technology | Purpose |
|------------|---------|
| MongoDB 7 | Primary database |
| Redis 7 | Caching, sessions (ready) |
| Docker + Compose | Containerization |
| Nginx 1.25 | Reverse proxy, SSL termination |
| GitHub Actions | CI/CD pipeline |

---

## Project Structure

```
cloudhire/
├── backend/
│   └── src/
│       ├── config/         # DB, env config
│       ├── controllers/    # Route handlers (thin layer)
│       ├── services/       # Business logic
│       ├── repositories/   # DB queries (future)
│       ├── models/         # Mongoose schemas
│       ├── middleware/      # Auth, error, validation, upload
│       ├── routes/         # Express router definitions
│       ├── utils/          # JWT, logger, email, AppError
│       ├── validators/     # express-validator rules
│       ├── jobs/           # BullMQ workers (future)
│       ├── docs/           # API docs
│       ├── app.ts          # Express app setup
│       └── server.ts       # Entry point
├── frontend/
│   └── src/
│       ├── app/            # Next.js App Router pages
│       ├── components/     # Reusable UI components
│       ├── hooks/          # Custom React hooks (useApi)
│       ├── lib/            # API client, utilities
│       ├── store/          # Zustand stores
│       └── types/          # TypeScript interfaces
├── nginx/
│   ├── nginx.conf
│   └── conf.d/cloudhire.conf
├── .github/workflows/
│   └── ci-cd.yml
├── docker-compose.yml
└── docker-compose.dev.yml
```

---

## Authentication Flow

```
Client → POST /auth/login
       ← { accessToken (15min), refreshToken (httpOnly cookie, 7d) }

Client → API request with Authorization: Bearer <accessToken>
       ← Resource

When accessToken expires:
Client → POST /auth/refresh-token (sends refreshToken cookie)
       ← { new accessToken }

Refresh token rotation: old token deleted, new one issued on every refresh.
All tokens invalidated on logout/password reset.
```

### RBAC (Role-Based Access Control)
- **candidate** — Job browsing, applications, profile
- **employer** — Job CRUD, applicant management, analytics
- **admin** — Full platform management, user/job moderation

---

## Database Design

### Collections & Key Indexes
| Collection | Key Indexes |
|------------|-------------|
| Users | email (unique), role |
| Candidates | userId (unique), skills, location |
| Employers | userId (unique), companyName (text), companySlug |
| Jobs | title (text), skills, status, isFeatured, location, industry |
| Applications | candidateId + jobId (unique composite), employerId + status |
| Notifications | userId + isRead |
| AuditLogs | action + createdAt (capped collection) |

---

## API Design

REST API following Controller → Service → Repository pattern.

Base URL: `/api/v1`

| Module | Endpoints |
|--------|-----------|
| Auth | `/auth/register`, `/auth/login`, `/auth/logout`, `/auth/refresh-token`, `/auth/forgot-password`, `/auth/reset-password`, `/auth/verify-email/:token` |
| Jobs | `GET /jobs`, `GET /jobs/:id`, `POST /jobs`, `PUT /jobs/:id`, `DELETE /jobs/:id`, `PATCH /jobs/:id/close`, `GET /jobs/featured`, `GET /jobs/trending` |
| Applications | `POST /applications/jobs/:jobId/apply`, `PATCH /applications/:id/withdraw`, `PATCH /applications/:id/status`, `GET /applications/my`, `GET /applications/employer` |
| Candidate | `GET/PUT /candidate/profile`, `POST /candidate/resume`, `GET/POST/DELETE /candidate/saved-jobs/:jobId`, `GET /candidate/dashboard` |
| Employer | `GET/PUT /employer/profile`, `POST /employer/logo`, `GET /employer/dashboard`, `GET /employer/analytics` |
| Admin | `GET /admin/dashboard`, `GET /admin/users`, `PATCH /admin/users/:id/suspend`, `PATCH /admin/employers/:id/verify`, `GET /admin/analytics` |

---

## Scalability Roadmap

### Phase 1 (Current) — Monolithic
- Single backend process
- Local file uploads
- Direct DB queries

### Phase 2 — Caching Layer
```typescript
// Ready to plug in — just uncomment in services
import { redis } from '../config/redis';
const cached = await redis.get(`jobs:${id}`);
if (cached) return JSON.parse(cached);
```

### Phase 3 — Queue System (BullMQ)
```
Email sending → Email Queue → Worker
Resume processing → Processing Queue → Worker
Notifications → Notification Queue → Worker
```

### Phase 4 — AWS Integration
```
File uploads:   Local Multer → Multer-S3 (one config change)
CDN:            Direct URLs → CloudFront URLs
Secrets:        .env → AWS Secrets Manager
Containers:     docker-compose → ECS Fargate
DB:             Self-hosted MongoDB → MongoDB Atlas
```

### Phase 5 — Microservices (if needed)
- Notification Service
- Search Service (Elasticsearch)
- Analytics Service
- Resume Parser Service

---

## Security Measures

- **Helmet.js** — HTTP security headers
- **CORS** — Strict origin whitelist
- **Rate limiting** — Per-IP, stricter on auth routes
- **MongoDB sanitization** — Prevent NoSQL injection
- **HPP** — HTTP parameter pollution prevention
- **Bcrypt** — Password hashing (salt rounds: 12)
- **JWT rotation** — Refresh tokens rotated on each use
- **Capped audit logs** — Tamper-resistant activity log
- **Input validation** — express-validator on all routes
- **File type validation** — Multer MIME + extension check
