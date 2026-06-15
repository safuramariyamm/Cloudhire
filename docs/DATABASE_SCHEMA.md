# CloudHire — Database Schema Documentation

## Overview

CloudHire uses **MongoDB 7** with Mongoose ODM. All collections use the `timestamps: true` option, auto-adding `createdAt` and `updatedAt` fields.

---

## Collections

### 1. users
Primary authentication and identity collection.

```
{
  _id:                    ObjectId
  email:                  String (unique, indexed, lowercase)
  password:               String (bcrypt hashed, select:false)
  role:                   "candidate" | "employer" | "admin"  (indexed)
  firstName:              String
  lastName:               String
  phone:                  String?
  avatar:                 String? (URL)
  isEmailVerified:        Boolean (default: false)
  isActive:               Boolean (default: true)
  isSuspended:            Boolean (default: false)
  suspendReason:          String?
  emailVerificationToken: String? (SHA-256 hashed, select:false)
  emailVerificationExpire: Date?  (select:false)
  passwordResetToken:     String? (SHA-256 hashed, select:false)
  passwordResetExpire:    Date?   (select:false)
  refreshTokens:          [String] (select:false)
  lastLogin:              Date?
  createdAt:              Date
  updatedAt:              Date
}
```

**Indexes:** `email` (unique), `(email, role)`, `createdAt DESC`

---

### 2. candidates
Extended profile for candidate users. 1-to-1 with `users`.

```
{
  _id:               ObjectId
  userId:            ObjectId → users (unique, indexed)
  headline:          String? (max: 200)
  bio:               String? (max: 2000)
  skills:            [String] (indexed)
  experience: [{
    title:           String
    company:         String
    location:        String?
    startDate:       Date
    endDate:         Date?
    isCurrent:       Boolean
    description:     String?
  }]
  education: [{
    degree:          String
    institution:     String
    field:           String
    startDate:       Date
    endDate:         Date?
    grade:           String?
  }]
  resume: {
    url:             String
    filename:        String
    uploadedAt:      Date
    s3Key:           String?   // Future AWS S3
  }
  location: {
    city:            String?
    state:           String?
    country:         String?
    isRemote:        Boolean
  }
  socialLinks: {
    linkedin:        String?
    github:          String?
    portfolio:       String?
    twitter:         String?
  }
  expectedSalary: {
    min:             Number?
    max:             Number?
    currency:        String (default: "INR")
    period:          "yearly" | "monthly"
  }
  jobPreferences: {
    jobType:         ["full-time" | "part-time" | "contract" | "freelance" | "internship"]
    workMode:        ["remote" | "onsite" | "hybrid"]
    industries:      [String]
  }
  noticePeriod:      Number?  (days)
  totalExperience:   Number?  (years)
  profileCompleteness: Number (0-100)
  isOpenToWork:      Boolean (default: true)
  savedJobs:         [ObjectId → jobs]
  createdAt:         Date
  updatedAt:         Date
}
```

**Indexes:** `userId` (unique), `skills`, `(location.city, location.country)`, `isOpenToWork`

---

### 3. employers
Extended profile for employer users. 1-to-1 with `users`.

```
{
  _id:               ObjectId
  userId:            ObjectId → users (unique, indexed)
  companyName:       String (indexed, text)
  companySlug:       String (unique, indexed, auto-generated)
  logo:              String? (URL)
  coverImage:        String? (URL)
  description:       String? (max: 5000, text indexed)
  industry:          String (indexed)
  companySize:       "1-10" | "11-50" | "51-200" | "201-500" | "501-1000" | "1000+"
  founded:           Number?
  website:           String?
  location: {
    address:         String?
    city:            String?
    state:           String?
    country:         String (default: "India")
    pincode:         String?
  }
  socialLinks: {
    linkedin:        String?
    twitter:         String?
    facebook:        String?
  }
  contactEmail:      String?
  contactPhone:      String?
  isVerified:        Boolean (default: false)
  verificationDocuments: [String]
  rating:            Number? (0-5)
  totalReviews:      Number
  activeJobsCount:   Number (maintained via $inc)
  totalHires:        Number
  benefits:          [String]
  culture:           String?
  techStack:         [String]
  createdAt:         Date
  updatedAt:         Date
}
```

**Indexes:** `userId` (unique), `companySlug` (unique), text index on `(companyName, description)`, `(location.city, industry)`

---

### 4. jobs
Job listings posted by employers.

```
{
  _id:                  ObjectId
  employerId:           ObjectId → employers (indexed)
  title:                String (indexed, text)
  slug:                 String (unique, indexed, auto-generated)
  description:          String (text indexed)
  requirements:         [String]
  responsibilities:     [String]
  skills:               [String] (indexed, text)
  jobType:              "full-time" | "part-time" | "contract" | "freelance" | "internship" (indexed)
  workMode:             "remote" | "onsite" | "hybrid" (indexed)
  experienceLevel:      "fresher" | "junior" | "mid" | "senior" | "lead" | "manager" | "executive"
  experienceMin:        Number
  experienceMax:        Number
  salary: {
    min:                Number?
    max:                Number?
    currency:           String (default: "INR")
    period:             "yearly" | "monthly"
    isDisclosed:        Boolean
  }
  location: {
    city:               String?
    state:              String?
    country:            String
  }
  industry:             String (indexed)
  category:             String (indexed)
  tags:                 [String] (text indexed)
  status:               "draft" | "active" | "paused" | "closed" | "expired" (indexed)
  isFeatured:           Boolean (indexed)
  isTrending:           Boolean
  isUrgent:             Boolean
  applicationDeadline:  Date?
  maxApplications:      Number?
  totalApplications:    Number (maintained via $inc)
  views:                Number (maintained via $inc)
  postedAt:             Date
  closedAt:             Date?
  benefits:             [String]
  perks:                [String]
  screeningQuestions: [{
    question:           String
    isRequired:         Boolean
  }]
  createdAt:            Date
  updatedAt:            Date
}
```

**Indexes:** Full-text on `(title, description, skills, tags)`, `(location.city, status)`, `(industry, category)`, `postedAt DESC`, `(isFeatured, status)`

---

### 5. applications
Tracks all job applications with full status history.

```
{
  _id:               ObjectId
  candidateId:       ObjectId → candidates (indexed)
  jobId:             ObjectId → jobs (indexed)
  employerId:        ObjectId → employers (indexed)
  status:            ApplicationStatus (indexed)
                     // "pending" | "reviewed" | "shortlisted" |
                     // "interview_scheduled" | "interview_completed" |
                     // "selected" | "rejected" | "withdrawn" |
                     // "offer_made" | "offer_accepted" | "offer_declined"
  coverLetter:       String? (max: 5000)
  resumeUrl:         String?
  resumeFilename:    String?
  answers: [{
    question:        String
    answer:          String
  }]
  statusHistory: [{
    status:          ApplicationStatus
    changedAt:       Date
    changedBy:       ObjectId → users
    note:            String?
  }]
  employerNotes:     String?
  rating:            Number? (1-5)
  isViewed:          Boolean
  viewedAt:          Date?
  appliedAt:         Date
  createdAt:         Date
  updatedAt:         Date
}
```

**Indexes:** `(candidateId, jobId)` **UNIQUE** (prevents duplicate applications), `(employerId, status)`, `appliedAt DESC`

---

### 6. notifications

```
{
  _id:       ObjectId
  userId:    ObjectId → users (indexed)
  type:      "application_received" | "application_status" | "job_match" |
             "profile_view" | "job_expiring" | "system" | "welcome"
  title:     String
  message:   String
  link:      String?
  isRead:    Boolean (default: false)
  readAt:    Date?
  createdAt: Date
  updatedAt: Date
}
```

**Indexes:** `(userId, isRead)`, `createdAt DESC`

---

### 7. auditlogs
Capped collection (50MB / 10,000 docs) for platform activity tracking.

```
{
  _id:        ObjectId
  userId:     ObjectId? → users (indexed)
  action:     String  (e.g. "user.login", "job.create", "user.suspend")  (indexed)
  resource:   String  (e.g. "User", "Job")
  resourceId: String?
  details:    Mixed   (action-specific metadata)
  ipAddress:  String?
  userAgent:  String?
  status:     "success" | "failure"
  createdAt:  Date
}
```

**Indexes:** `(action, createdAt DESC)`, `userId`

---

## Relationships Diagram

```
users (1) ──────── (1) candidates
users (1) ──────── (1) employers
employers (1) ───── (N) jobs
candidates (N) ──── (N) jobs  [via applications]
applications (N) ── (1) candidates
applications (N) ── (1) jobs
applications (N) ── (1) employers
users (1) ──────── (N) notifications
users (1) ──────── (N) auditlogs
candidates (N) ──── (N) jobs  [savedJobs array, embedded]
```

---

## Query Patterns

### Job Search (Full-text + Filters)
```javascript
Job.find({
  $text: { $search: "react developer" },
  status: "active",
  jobType: "full-time",
  "location.city": /bangalore/i,
  skills: { $in: ["React", "TypeScript"] },
})
.sort({ score: { $meta: "textScore" }, postedAt: -1 })
```

### Application Pipeline Analytics
```javascript
Application.aggregate([
  { $match: { employerId: employerObjId } },
  { $group: { _id: "$status", count: { $sum: 1 } } },
])
```

### Candidate Dashboard Stats
```javascript
// Parallel queries for performance
Promise.all([
  Application.countDocuments({ candidateId }),
  Application.aggregate([...status breakdown]),
  Application.find({ candidateId }).sort({ appliedAt: -1 }).limit(5),
])
```
