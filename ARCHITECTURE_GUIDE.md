# System Architecture & Data Flow - NextIntern Student Profile System

## 🏗️ High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        USER (Student)                           │
│                                                                   │
│  Interacts through browser or mobile app                        │
└──────────────────────────┬──────────────────────────────────────┘
                           │
                           ▼ HTTP/HTTPS
┌──────────────────────────────────────────────────────────────────┐
│            FRONTEND (React/Vite + Tailwind CSS)                 │
├──────────────────────────────────────────────────────────────────┤
│                                                                   │
│  Pages:                                                          │
│  ├─ Login.tsx          (Authentication)                         │
│  ├─ Register.tsx       (Create Account)                         │
│  ├─ StudentDashboard.tsx (Browse Internships)                   │
│  └─ StudentProfile.tsx ⭐ (Profile Management)                  │
│                                                                   │
│  Components:                                                     │
│  ├─ ProtectedRoute.tsx (Auth guard)                             │
│  └─ App.tsx            (Routing)                                │
│                                                                   │
│  Utilities:                                                      │
│  └─ api.ts             (HTTP calls with X-Student-Id header)   │
│                                                                   │
│  Styling:                                                        │
│  └─ Tailwind CSS       (Blue/white theme, responsive)          │
│                                                                   │
└──────────────────────────┬──────────────────────────────────────┘
                           │
                    X-Student-Id Header
                    Content-Type: application/json
                           │
                           ▼
┌──────────────────────────────────────────────────────────────────┐
│          BACKEND API (FastAPI + Python 3.9+)                    │
├──────────────────────────────────────────────────────────────────┤
│                                                                   │
│  Endpoints organized by feature:                                │
│                                                                   │
│  /api/v1/auth/                                                  │
│  ├─ POST   register/student  [Create Account]                  │
│  └─ POST   login/student     [Authenticate & Get ID]           │
│                                                                   │
│  /api/v1/students/                                              │
│  ├─ GET    me                [Fetch Profile]                   │
│  ├─ PUT    me                [Update Profile] ⭐                │
│  ├─ GET    applications      [List Applications]                │
│  └─ GET    applications/stats [Get Statistics]                  │
│                                                                   │
│  /api/v1/internships/                                           │
│  └─ GET    recommendations/me [Get Recommendations] ⭐          │
│                                                                   │
│  Business Logic:                                                 │
│  ├─ models.py          (SQLAlchemy ORM)                         │
│  ├─ schemas.py         (Pydantic Validation)                    │
│  ├─ security.py        (Password Hashing)                       │
│  └─ deps.py            (Dependencies/Auth)                      │
│                                                                   │
│  Middleware:                                                     │
│  ├─ CORS                (Cross-Origin Support)                  │
│  └─ Error Handling      (HTTPException with Status Codes)       │
│                                                                   │
└──────────────────────────┬──────────────────────────────────────┘
                           │
                   SQL Queries (ORM)
                           │
                           ▼
┌──────────────────────────────────────────────────────────────────┐
│          DATABASE (PostgreSQL / SQLite)                         │
├──────────────────────────────────────────────────────────────────┤
│                                                                   │
│  Tables:                                                         │
│  ├─ students ⭐                                                 │
│  │  ├─ student_id (PK)                                         │
│  │  ├─ email, hashed_password                                  │
│  │  ├─ full_name, university, cgpa                             │
│  │  ├─ branch, graduation_year ✨ NEW                          │
│  │  ├─ skills, projects ✨ NEW                                 │
│  │  ├─ linkedin_url, github_url ✨ NEW                         │
│  │  └─ created_at                                              │
│  │                                                              │
│  ├─ companies                                                   │
│  │  ├─ company_id (PK)                                         │
│  │  └─ email, name, description, created_at                   │
│  │                                                              │
│  ├─ internships                                                │
│  │  ├─ internship_id (PK)                                      │
│  │  ├─ company_id (FK)                                         │
│  │  └─ title, description, duration, stipend, min_cgpa        │
│  │                                                              │
│  └─ applications                                               │
│     ├─ application_id (PK)                                     │
│     ├─ student_id (FK)                                         │
│     ├─ internship_id (FK)                                      │
│     └─ status (enum), applied_at                               │
│                                                                  │
│  Relationships:                                                  │
│  Student (1) ───→ (Many) Application ←─── Internship           │
│  Company (1) ───→ (Many) Internship                            │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘
```

---

## 📊 Data Flow Diagrams

### 1. Student Registration & Login Flow

```
┌──────────────┐
│   Student    │
│   Browser    │
└──────┬───────┘
       │
       │ Fill registration form
       ▼
┌──────────────────────────────┐
│ Register Page (Register.tsx) │
└──────────┬───────────────────┘
           │
           │ Submit {email, password, name, university}
           ▼
┌──────────────────────────────────────┐
│ Backend: /auth/register/student      │
│ 1. Check if email exists             │
│ 2. Hash password (bcrypt)            │
│ 3. Create Student record             │
│ 4. Return student_id                 │
└──────────┬──────────────────────────┘
           │
           │ Response: {student_id: 1, user_type: "student"}
           ▼
┌──────────────────────────────────────┐
│ localStorage:                        │
│ - user_type: "student"               │
│ - student_id: "1"                    │
│ - user_id: "1"                       │
└──────────┬──────────────────────────┘
           │
           │ Redirect to Dashboard
           ▼
┌──────────────────────────────────────┐
│ StudentDashboard.tsx                 │
└──────────────────────────────────────┘
```

### 2. Profile Management Flow

```
┌─────────────────────────┐
│ StudentProfile Page     │
│ renders                 │
└──────────┬──────────────┘
           │
           │ useEffect: GET /students/me (with X-Student-Id header)
           ▼
┌──────────────────────────────────────┐
│ Backend: GET /api/v1/students/me     │
│ 1. Get student_id from header        │
│ 2. Query Student from database       │
│ 3. Convert skills string to array    │
│ 4. Return StudentProfileResponse     │
└──────────┬──────────────────────────┘
           │
           │ Response: {student_id, email, cgpa, skills: [], ...}
           ▼
┌──────────────────────────────────────┐
│ Display Profile in View Mode         │
└──────────┬──────────────────────────┘
           │
           │ User clicks "Edit Profile"
           ▼
┌──────────────────────────────────────┐
│ Enter Edit Mode                      │
│ - Load form with current values      │
│ - Enable all input fields            │
│ - Show Save & Cancel buttons         │
└──────────┬──────────────────────────┘
           │
           │ User modifies fields
           │ (cgpa, branch, skills, projects, urls)
           ▼
┌──────────────────────────────────────┐
│ User clicks "Save Changes"           │
└──────────┬──────────────────────────┘
           │
           │ Frontend Validation
           │ - CGPA: 0-10 range
           │ - Skills: split by comma
           │ - URLs: basic format check
           ▼
┌──────────────────────────────────────────────────┐
│ Backend: PUT /api/v1/students/me                 │
│ 1. Get student_id from header                    │
│ 2. Validate all inputs                           │
│ 3. Validate CGPA range (0-10)                    │
│ 4. Convert skills array → comma-separated string │
│ 5. Update Student record                         │
│ 6. Return updated profile                        │
└──────────┬──────────────────────────────────────┘
           │
           │ Response: {updated profile data}
           ▼
┌──────────────────────────────────────┐
│ Frontend:                            │
│ - Update state with new data         │
│ - Show success notification          │
│ - Exit edit mode                     │
│ - Display updated profile            │
└──────────────────────────────────────┘
```

### 3. Applications & Recommendations Flow

```
StudentProfile Component Loads
│
├─→ GET /students/applications
│   │
│   ├─→ Backend queries Application table
│   │   └─→ Joins with Internship & Company
│   │
│   └─→ Return list of applications with details
│
│   Display in "Recent Applications" section
│
└─→ GET /students/applications/stats
    │
    ├─→ Backend calculates:
    │   ├─ Total count
    │   ├─ Selected count (status == "Selected")
    │   ├─ Rejected count (status == "Rejected")
    │   └─ Pending count (status == "Applied")
    │
    └─→ Display in Application Stats Dashboard (sidebar)
        ├─ Total (blue card)
        ├─ Selected (green card)
        ├─ Pending (yellow card)
        └─ Rejected (red card)

Internship Recommendations:
│
└─→ GET /internships/recommendations/me
    │
    ├─→ Backend:
    │   1. Get student.cgpa
    │   2. Query Internships where:
    │      min_cgpa IS NULL OR min_cgpa <= student.cgpa
    │   3. Return matching internships
    │
    └─→ Show recommendations in StudentDashboard
```

---

## 🔐 Authentication & Authorization Flow

```
┌─────────────────────────────────────────┐
│ Request to Protected Endpoint           │
│ (GET /students/me)                      │
└─────────────┬───────────────────────────┘
              │
              ├─→ Extract X-Student-Id header
              │
              ├─→ Validate header exists
              │   └─→ If missing: 401 error
              │
              ├─→ Convert to integer
              │   └─→ If invalid: 400 error
              │
              ├─→ Query database for student
              │   └─→ If not found: 404 error
              │
              └─→ Return student data
                  └─→ 200 success
```

---

## 🎨 Frontend Component Hierarchy

```
App.tsx (Routes)
│
├─ Home.tsx
│  └─ Public landing page
│
├─ Login.tsx
│  └─ Student & Company login
│      └─ Store student_id in localStorage
│
├─ Register.tsx
│  └─ Student & Company registration
│      └─ Store student_id in localStorage
│
├─ ProtectedRoute (wrapper)
│  ├─ StudentDashboard.tsx
│  │  └─ Browse internships
│  │      └─ Apply to internships
│  │
│  ├─ StudentProfile.tsx ⭐ NEW
│  │  ├─ Profile Header
│  │  ├─ Academic Details
│  │  ├─ Skills Section
│  │  ├─ Projects Section
│  │  ├─ Links Section
│  │  ├─ Application Stats (sidebar)
│  │  ├─ Recent Applications
│  │  └─ Edit/Save/Cancel buttons
│  │
│  ├─ CompanyDashboard.tsx
│  │  └─ Company dashboard
│  │
│  └─ PostInternship.tsx
│     └─ Create new internship
```

---

## 📦 Database Schema Diagram

```
┌─────────────────────────────┐
│      STUDENTS TABLE         │
├──────────────┬──────────────┤
│ PK student_id│ AUTO INCREMENT│
├──────────────┴──────────────┤
│ email        │ VARCHAR UNIQUE│
│ hashed_password│ VARCHAR     │
│ full_name    │ VARCHAR      │
│ university   │ VARCHAR      │
│ cgpa         │ FLOAT (0-10) │
│ branch       │ VARCHAR ✨    │
│ graduation_year│ INTEGER ✨  │
│ skills       │ VARCHAR ✨    │ Comma-separated
│ projects     │ TEXT ✨       │
│ linkedin_url │ VARCHAR ✨    │
│ github_url   │ VARCHAR ✨    │
│ created_at   │ DATETIME     │
└─────────────────────────────┘
          │ (1)
          │ (foreign key)
          │
          ▼ (Many)
┌─────────────────────────────┐
│    APPLICATIONS TABLE       │
├──────────────┬──────────────┤
│ PK application_id│ AUTO    │
├──────────────┴──────────────┤
│ FK student_id│ INTEGER      │
│ FK internship_id│ INTEGER   │
│ status       │ ENUM         │
│              │ (Applied,    │
│              │  Selected,   │
│              │  Rejected)   │
│ applied_at   │ DATETIME     │
└─────────────────────────────┘
          ▲ (Many)
          │
          │ (foreign key)
          │ (1)
┌─────────────────────────────┐
│   INTERNSHIPS TABLE         │
├──────────────┬──────────────┤
│ PK internship_id│ AUTO      │
├──────────────┴──────────────┤
│ FK company_id│ INTEGER      │
│ title        │ VARCHAR      │
│ description  │ TEXT         │
│ duration_months│ INTEGER    │
│ stipend      │ FLOAT        │
│ min_cgpa     │ FLOAT (0-10) │
└─────────────────────────────┘
          ▲ (Many)
          │
          │ (foreign key)
          │ (1)
┌─────────────────────────────┐
│     COMPANIES TABLE         │
├──────────────┬──────────────┤
│ PK company_id│ AUTO INCREMENT│
├──────────────┴──────────────┤
│ email        │ VARCHAR UNIQUE│
│ hashed_password│ VARCHAR     │
│ name         │ VARCHAR      │
│ description  │ TEXT         │
│ created_at   │ DATETIME     │
└─────────────────────────────┘
```

---

## 🔄 Request/Response Cycle

```
1. CLIENT REQUEST
   ┌──────────────────────────────────┐
   │ GET /api/v1/students/me          │
   │ Headers:                         │
   │   X-Student-Id: 1                │
   │   Content-Type: application/json │
   │                                  │
   │ No body needed                   │
   └──────────────────────────────────┘

2. BACKEND PROCESSING
   ┌──────────────────────────────────┐
   │ FastAPI receives request         │
   │ 1. Extract header                │
   │ 2. Validate student exists       │
   │ 3. Query database                │
   │ 4. Transform response            │
   │    - skills: str → array         │
   │ 5. Return 200 response           │
   └──────────────────────────────────┘

3. SERVER RESPONSE
   ┌──────────────────────────────────┐
   │ HTTP/1.1 200 OK                  │
   │ Content-Type: application/json   │
   │                                  │
   │ {                                │
   │   "student_id": 1,               │
   │   "email": "john@test.com",      │
   │   "full_name": "John Doe",       │
   │   "cgpa": 8.5,                   │
   │   "skills": ["Python", "React"], │
   │   ...                            │
   │ }                                │
   └──────────────────────────────────┘

4. FRONTEND HANDLING
   ┌──────────────────────────────────┐
   │ React receives response          │
   │ 1. Parse JSON                    │
   │ 2. Update state                  │
   │ 3. Re-render component           │
   │ 4. Show UI to user               │
   └──────────────────────────────────┘
```

---

## 🚀 Deployment Architecture

```
┌──────────────────────────────────────────────────┐
│          Client's Device (Browser)               │
│                                                  │
│  - Loads React app (static HTML/CSS/JS)          │
│  - Caches assets                                 │
│  - Sends CORS-enabled requests                   │
└──────────────────────────┬───────────────────────┘
                           │ HTTPS
                           ▼
┌──────────────────────────────────────────────────┐
│        Web Server / CDN (Frontend)               │
│                                                  │
│  - Serves built React app (dist/ folder)         │
│  - Caches static assets                          │
│  - Handles SSL/TLS                               │
└──────────────────────────┬───────────────────────┘
                           │ Reverse Proxy
                           ▼
┌──────────────────────────────────────────────────┐
│        FastAPI Backend Server                    │
│        (Gunicorn/Uvicorn)                        │
│                                                  │
│  - Running on port 8000 (internal)               │
│  - Processes requests                            │
│  - Database ORM (SQLAlchemy)                     │
└──────────────────────────┬───────────────────────┘
                           │
                           ▼
┌──────────────────────────────────────────────────┐
│        Database Server                           │
│                                                  │
│  - PostgreSQL (production)                       │
│  - Stores all data                               │
│  - Backups configured                            │
└──────────────────────────────────────────────────┘
```

---

## 📊 State Management & Data Flow

```
LocalStorage (Client)
│
├─ user_type: "student"
├─ student_id: "1"
├─ user_id: "1"
│
└─ Used for:
   - Page redirects
   - API authentication (header)
   - Protected route checks

React Component State (StudentProfile.tsx)
│
├─ profile: StudentProfile object
├─ stats: ApplicationStats object
├─ applications: Application[] array
├─ loading: boolean
├─ error: string | null
├─ editMode: boolean
├─ formData: object
│  ├─ cgpa
│  ├─ skills
│  ├─ projects
│  ├─ linkedin_url
│  ├─ github_url
│  ├─ branch
│  └─ graduation_year
│
└─ Updated by:
   - useEffect hooks (fetch data)
   - handleInputChange (form updates)
   - handleSaveProfile (submit)

API Response Data
│
├─ GET /students/me → StudentProfileResponse
├─ PUT /students/me → StudentProfileResponse
├─ GET /applications → ApplicationResponse[]
├─ GET /applications/stats → ApplicationStatsResponse
└─ GET /internships/recommendations/me → InternshipOut[]
```

---

## 🔗 Integration Points

```
Frontend Integration Points:
├─ Login.tsx → stores student_id in localStorage
├─ Register.tsx → stores student_id in localStorage
├─ App.tsx → routes requests with ProtectedRoute
├─ api.ts → adds X-Student-Id header automatically
└─ StudentProfile.tsx → uses all endpoints

Backend Integration Points:
├─ FastAPI app/main.py → includes all routers
├─ auth.py → authentication endpoints
├─ students.py → profile endpoints ⭐
├─ internships.py → recommendation endpoint ⭐
├─ models.py → database models
├─ schemas.py → validation schemas
├─ security.py → password hashing
└─ db/session.py → database connection

Database Integration Points:
├─ students table ← all operations
├─ applications table ← read operations
├─ internships table ← read operations
├─ companies table ← read from relationships
└─ Migrations applied via alembic
```

---

This architecture provides:
- ✅ Clear separation of concerns
- ✅ Scalable design
- ✅ Security (encryption, validation, auth)
- ✅ Performance (efficient queries, caching)
- ✅ Maintainability (clean code structure)
- ✅ Extensibility (easy to add features)

---

**For detailed information, see:**
- STUDENT_PROFILE_SYSTEM.md - API Reference
- QUICK_START.md - Setup Instructions
- IMPLEMENTATION_SUMMARY.md - Project Overview
