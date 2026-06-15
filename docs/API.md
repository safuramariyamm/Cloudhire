# CloudHire — API Documentation

Base URL: `http://localhost:5000/api/v1`

All responses follow this format:
```json
{
  "success": true,
  "message": "Human-readable message",
  "data": { ... },
  "meta": { "page": 1, "limit": 20, "total": 100, "totalPages": 5 }
}
```

---

## Authentication

### Register
`POST /auth/register`

```json
// Request
{
  "email": "john@example.com",
  "password": "SecurePass1",
  "firstName": "John",
  "lastName": "Doe",
  "role": "candidate",         // "candidate" | "employer"
  "companyName": "Acme Corp"  // required if role=employer
}

// Response 201
{
  "success": true,
  "message": "Registration successful. Please verify your email.",
  "data": {
    "user": { "_id": "...", "email": "...", "role": "candidate", ... },
    "accessToken": "eyJhbGci..."
  }
}
```

### Login
`POST /auth/login`

```json
// Request
{ "email": "john@example.com", "password": "SecurePass1" }

// Response 200 + sets refreshToken cookie
{
  "data": { "user": {...}, "accessToken": "..." }
}
```

### Refresh Token
`POST /auth/refresh-token`
- Sends `refreshToken` cookie automatically
- Returns new `accessToken`

### Logout
`POST /auth/logout` *(authenticated)*

### Forgot Password
`POST /auth/forgot-password`
```json
{ "email": "john@example.com" }
```

### Reset Password
`POST /auth/reset-password`
```json
{ "token": "reset_token_from_email", "password": "NewSecurePass1" }
```

### Verify Email
`GET /auth/verify-email/:token`

---

## Jobs

### List Jobs (Public)
`GET /jobs`

Query params:
| Param | Type | Description |
|-------|------|-------------|
| `search` | string | Full-text search |
| `jobType` | string | full-time, part-time, contract, freelance, internship |
| `workMode` | string | remote, onsite, hybrid |
| `experienceLevel` | string | fresher, junior, mid, senior, lead, manager, executive |
| `industry` | string | Industry name |
| `category` | string | Job category |
| `city` | string | City filter |
| `salaryMin` | number | Minimum salary |
| `salaryMax` | number | Maximum salary |
| `skills` | string | Comma-separated skills |
| `isFeatured` | boolean | Only featured jobs |
| `page` | number | Default: 1 |
| `limit` | number | Default: 20, max: 100 |
| `sortBy` | string | postedAt, views, totalApplications |
| `sortOrder` | string | asc, desc |

### Get Job by ID (Public)
`GET /jobs/:id`

Returns job details + employer info + `hasApplied` boolean (if authenticated)

### Featured Jobs
`GET /jobs/featured`

### Trending Jobs
`GET /jobs/trending`

### Create Job *(employer)*
`POST /jobs`
```json
{
  "title": "Senior React Developer",
  "description": "...",
  "skills": ["React", "TypeScript", "Node.js"],
  "jobType": "full-time",
  "workMode": "hybrid",
  "experienceLevel": "senior",
  "experienceMin": 4,
  "experienceMax": 8,
  "industry": "Technology",
  "category": "Engineering",
  "location": { "city": "Bangalore", "country": "India" },
  "salary": { "min": 1500000, "max": 2500000, "isDisclosed": true, "currency": "INR", "period": "yearly" },
  "requirements": ["4+ years React experience"],
  "responsibilities": ["Build scalable frontend apps"],
  "applicationDeadline": "2025-03-01",
  "isUrgent": false
}
```

### Update Job *(employer)*
`PUT /jobs/:id`

### Close Job *(employer)*
`PATCH /jobs/:id/close`

### Delete Job *(employer / admin)*
`DELETE /jobs/:id`

### My Jobs *(employer)*
`GET /jobs/employer/my-jobs?status=active`

---

## Applications

### Apply to Job *(candidate)*
`POST /applications/jobs/:jobId/apply`
```json
{
  "coverLetter": "I am excited to apply...",
  "answers": [
    { "question": "Years of React experience?", "answer": "5 years" }
  ]
}
```

### Withdraw Application *(candidate)*
`PATCH /applications/:id/withdraw`

### My Applications *(candidate)*
`GET /applications/my?status=shortlisted`

### Employer Applications *(employer)*
`GET /applications/employer?jobId=...&status=pending&page=1&limit=20`

### Update Application Status *(employer)*
`PATCH /applications/:id/status`
```json
{
  "status": "shortlisted",
  "note": "Strong profile, schedule interview"
}
```

Status flow: `pending` → `reviewed` → `shortlisted` → `interview_scheduled` → `interview_completed` → `selected` | `rejected` → `offer_made` → `offer_accepted` | `offer_declined`

---

## Candidate

### Get Profile *(candidate)*
`GET /candidate/profile`

### Update Profile *(candidate)*
`PUT /candidate/profile`
```json
{
  "headline": "Full Stack Developer",
  "bio": "Passionate about building...",
  "skills": ["React", "Node.js", "MongoDB"],
  "location": { "city": "Mumbai", "country": "India", "isRemote": true },
  "totalExperience": 5,
  "isOpenToWork": true,
  "experience": [...],
  "education": [...]
}
```

### Upload Resume *(candidate)*
`POST /candidate/resume` — multipart/form-data, field: `resume`

### Save / Unsave Job *(candidate)*
`POST /candidate/saved-jobs/:jobId`
`DELETE /candidate/saved-jobs/:jobId`

### Dashboard *(candidate)*
`GET /candidate/dashboard`

---

## Employer

### Get / Update Profile *(employer)*
`GET /employer/profile`
`PUT /employer/profile`

### Upload Logo *(employer)*
`POST /employer/logo` — multipart/form-data, field: `logo`

### Dashboard *(employer)*
`GET /employer/dashboard`

### Analytics *(employer)*
`GET /employer/analytics`

---

## Admin

### Dashboard *(admin)*
`GET /admin/dashboard`

### List Users *(admin)*
`GET /admin/users?role=candidate&search=john&isActive=true&page=1`

### Suspend / Activate User *(admin)*
`PATCH /admin/users/:id/suspend` `{ "reason": "Spam activity" }`
`PATCH /admin/users/:id/activate`

### Verify Employer *(admin)*
`PATCH /admin/employers/:id/verify`

### Feature / Unfeature Job *(admin)*
`PATCH /admin/jobs/:id/feature` `{ "isFeatured": true }`

### Delete Job *(admin)*
`DELETE /admin/jobs/:id`

### Platform Analytics *(admin)*
`GET /admin/analytics`

---

## Error Codes

| HTTP Status | Code | Description |
|-------------|------|-------------|
| 400 | `VALIDATION_ERROR` | Invalid request data |
| 401 | `AUTHENTICATION_ERROR` | No/invalid token |
| 401 | `TOKEN_EXPIRED` | Access token expired |
| 403 | `AUTHORIZATION_ERROR` | Insufficient permissions |
| 404 | `NOT_FOUND` | Resource not found |
| 409 | `CONFLICT` | Duplicate resource |
| 429 | `RATE_LIMIT` | Too many requests |
| 500 | — | Internal server error |
