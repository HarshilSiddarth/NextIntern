# NextIntern - System Architecture & Data Flow

## 🏗️ System Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER                            │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│   ┌──────────────────────────────────────────────────────────┐ │
│   │              Browser (React App)                         │ │
│   │  ┌────────────────────────────────────────────────────┐  │ │
│   │  │  Components:                                       │  │ │
│   │  │  • Home.tsx                                        │  │ │
│   │  │  • Login.tsx                                       │  │ │
│   │  │  • Register.tsx                                    │  │ │
│   │  │  • StudentDashboard.tsx                            │  │ │
│   │  │  • CompanyDashboard.tsx                            │  │ │
│   │  │  • StudentProfile.tsx                              │  │ │
│   │  │  • ProtectedRoute.tsx                              │  │ │
│   │  └────────────────────────────────────────────────────┘  │ │
│   │                        ↓                                   │ │
│   │  ┌────────────────────────────────────────────────────┐  │ │
│   │  │  apiFetch() Utility - Auto adds headers:           │  │ │
│   │  │  • X-Student-Id: from localStorage                 │  │ │
│   │  │  • X-Company-Id: from localStorage                 │  │ │
│   │  └────────────────────────────────────────────────────┘  │ │
│   └──────────────────────────────────────────────────────────┘ │
│   Frontend (Vite Dev Server) - Port 5173                      │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
                              ↓ HTTP/JSON
┌─────────────────────────────────────────────────────────────────┐
│                    API GATEWAY / ROUTING                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  FastAPI Routes:                                              │
│  /api/v1/auth/* → Authentication endpoints                   │
│  /api/v1/students/* → Student endpoints                      │
│  /api/v1/companies/* → Company endpoints                     │
│  /api/v1/internships/* → Internship endpoints                │
│  /api/v1/applications/* → Application endpoints              │
│  /docs → Swagger UI documentation                            │
│                                                                 │
│  Backend (Uvicorn Server) - Port 8000                        │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
                              ↓ SQLAlchemy ORM
┌─────────────────────────────────────────────────────────────────┐
│                      SERVICE LAYER                              │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐ │
│  │  Authentication Service                                  │ │
│  │  • register_student()                                    │ │
│  │  • register_company()                                    │ │
│  │  • login()                                               │ │
│  │  • hash_password()                                       │ │
│  └──────────────────────────────────────────────────────────┘ │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐ │
│  │  Internship Service                                      │ │
│  │  • create_internship()                                   │ │
│  │  • get_all_internships()                                 │ │
│  │  • get_company_internships()                             │ │
│  │  • get_internship_details()                              │ │
│  └──────────────────────────────────────────────────────────┘ │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐ │
│  │  Application Service                                     │ │
│  │  • apply_to_internship()                                 │ │
│  │    ├─ Check CGPA >= min_cgpa                             │ │
│  │    ├─ Check no duplicate                                 │ │
│  │    └─ Create application                                 │ │
│  │  • get_student_applications()                            │ │
│  │  • get_applicants()                                      │ │
│  │  • update_application_status()                           │ │
│  │    ├─ Validate authorization                             │ │
│  │    └─ Update status                                      │ │
│  └──────────────────────────────────────────────────────────┘ │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
                              ↓ SQL
┌─────────────────────────────────────────────────────────────────┐
│                     DATA LAYER                                  │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  SQLite Database (dev.db)                                     │
│                                                                 │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │  students    │  │  companies   │  │ internships  │         │
│  ├──────────────┤  ├──────────────┤  ├──────────────┤         │
│  │ id           │  │ id           │  │ id           │         │
│  │ email        │  │ email        │  │ company_id(FK)         │
│  │ password     │  │ password     │  │ title        │         │
│  │ name         │  │ name         │  │ description  │         │
│  │ university   │  │ description  │  │ duration     │         │
│  │ cgpa         │  │              │  │ stipend      │         │
│  │ branch       │  │              │  │ min_cgpa     │         │
│  │ skills       │  │              │  │ created_at   │         │
│  │ linkedin_url │  │              │  │              │         │
│  │ github_url   │  │              │  │              │         │
│  │ created_at   │  │ created_at   │  │              │         │
│  └──────────────┘  └──────────────┘  └──────────────┘         │
│                            ↑                                   │
│                      ┌──────────────┐                          │
│                      │ applications │                          │
│                      ├──────────────┤                          │
│                      │ id           │                          │
│                      │ student_id(FK)                          │
│                      │ internship_id(FK)                       │
│                      │ status       │                          │
│                      │ applied_at   │                          │
│                      │ updated_at   │                          │
│                      └──────────────┘                          │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🔄 Complete Data Flow - Internship Posting & Application

### Scenario: Company posts internship, Student applies, Company accepts

```
COMPANY SIDE (Step 1-2: Post Internship)
─────────────────────────────────────────────────

Step 1: Company fills form in CompanyDashboard.tsx
┌──────────────────────────┐
│ Title: "Software Eng"    │
│ Description: "Build..."  │
│ Stipend: 50000          │
│ Duration: 3 months      │
│ Min CGPA: 3.5           │
└──────────────────────────┘
         ↓
Step 2: Submit (handlePostInternship)
         ↓
apiFetch('POST', '/api/v1/internships/', {data})
         ↓
Header added: X-Company-Id: 123
         ↓
Backend receives POST /api/v1/internships/
         ↓
Step 3: Validate & Create
  ├─ Extract company_id from header
  ├─ Create internship object
  ├─ Save to DB
  └─ Return internship_id: 456
         ↓
Frontend receives response {internship_id: 456, ...}
         ↓
Step 4: Success message
  └─ "Internship posted successfully!"


STUDENT SIDE (Step 3-5: Apply)
──────────────────────────────

Step 1: Student views Available Internships tab
         ↓
Frontend calls: apiFetch('GET', '/api/v1/internships/')
         ↓
Header added: X-Student-Id: 789
         ↓
Backend returns all internships with company details
         ↓
Step 2: Student sees company's internship (min_cgpa: 3.5)
         ↓
Step 3: Student clicks "Apply Now"
         ↓
Frontend validates:
  ├─ Check student.cgpa (3.6) >= internship.min_cgpa (3.5) ✓
  ├─ Check not already applied ✓
  └─ Proceed
         ↓
Step 4: Submit application
apiFetch('POST', '/api/v1/applications/', {internship_id: 456})
         ↓
Header added: X-Student-Id: 789
         ↓
Backend receives POST /api/v1/applications/
         ↓
Step 5: Validate & Create
  ├─ Extract student_id from header
  ├─ Get student record (verify exists)
  ├─ Get internship record (verify exists)
  ├─ Check CGPA: student.cgpa (3.6) >= internship.min_cgpa (3.5) ✓
  ├─ Check duplicate: No previous application ✓
  ├─ Create Application(
  │    student_id=789,
  │    internship_id=456,
  │    status="Applied",
  │    applied_at=now()
  │  )
  └─ Return application with status "Applied"
         ↓
Frontend receives response {status: "Applied", ...}
         ↓
Step 6: Success message
  └─ "Application submitted!"
         ↓
Step 7: User views "My Applications"
  └─ See internship with "⏳ Applied" badge


COMPANY SIDE (Step 6-8: Review & Accept)
─────────────────────────────────────────

Step 1: Company goes to Applicants tab
         ↓
Step 2: Select internship from "My Internships"
         ↓
Frontend calls: apiFetch('GET', '/api/v1/applications/internship/456/applicants')
         ↓
Header added: X-Company-Id: 123
         ↓
Backend validates:
  ├─ Company owns internship 456? ✓
  └─ Return all applicants with full student details
         ↓
Step 3: Frontend displays applicant list
  ├─ Student: John Doe
  ├─ CGPA: 3.6
  ├─ Skills: React, Python, ...
  └─ [✓ Accept] [✗ Reject] buttons
         ↓
Step 4: Company clicks "Accept"
         ↓
Frontend calls: apiFetch('PUT', '/api/v1/applications/{app_id}/status', 
                {status: "Selected"})
         ↓
Header added: X-Company-Id: 123
         ↓
Backend validates:
  ├─ Application exists ✓
  ├─ Company owns the internship ✓
  └─ Update Application.status = "Selected"
         ↓
Frontend receives {status: "Selected"}
         ↓
Success message: "Application accepted!"
         ↓
Buttons now disabled (already processed)


STUDENT SIDE (Step 9: See decision)
────────────────────────────────────

Step 1: Student refreshes page or views "My Applications"
         ↓
Frontend calls: apiFetch('GET', '/api/v1/applications/me')
         ↓
Header added: X-Student-Id: 789
         ↓
Backend returns updated applications
         ↓
Step 2: Frontend displays applications
  ├─ Application status is now "Selected"
  ├─ Badge changes from "⏳ Applied" to "✓ Selected" (green)
  └─ Student sees the change! 🎉
```

---

## 🔐 Authentication & Authorization Flow

### Registration Flow
```
User fills registration form
      ↓
POST /api/v1/auth/register
  {email, password, name, ...role-specific fields}
      ↓
Backend:
  ├─ Validate input (Pydantic schema)
  ├─ Check email not exists
  ├─ Hash password with bcrypt
  ├─ Create Student or Company record
  └─ Generate student_id or company_id
      ↓
Response: {user_id, user_type}
      ↓
Frontend saves to localStorage:
  ├─ localStorage.setItem('user_type', 'student')
  ├─ localStorage.setItem('user_id', <id>)
  └─ Auto-redirect to dashboard
```

### Login Flow
```
User enters credentials
      ↓
POST /api/v1/auth/login
  {email, password, user_type}
      ↓
Backend:
  ├─ Find user by email and user_type
  ├─ Verify password hash matches
  ├─ Return user_id
  └─ (No JWT token - stateless)
      ↓
Frontend saves to localStorage
      ↓
Auto-redirect to appropriate dashboard
```

### Protected Request Flow
```
Frontend makes API call
      ↓
apiFetch() utility:
  ├─ Read localStorage (user_type, user_id)
  ├─ If user_type === 'student':
  │    └─ Add header: X-Student-Id: <user_id>
  └─ If user_type === 'company':
       └─ Add header: X-Company-Id: <user_id>
      ↓
Send request with headers
      ↓
Backend:
  ├─ Extract header (X-Student-Id or X-Company-Id)
  ├─ Use ID to identify current user
  ├─ Check authorization (e.g., can only modify own internships)
  ├─ Execute request
  └─ Return response
      ↓
Frontend receives response
```

---

## 📊 State Management

### Frontend State (localStorage)
```json
{
  "user_type": "student" | "company",
  "user_id": "123",
  "email": "user@example.com"
}
```

### Component State (React)
```javascript
// StudentDashboard.tsx
const [activeTab, setActiveTab] = useState('available')
const [internships, setInternships] = useState([])
const [applications, setApplications] = useState([])
const [loading, setLoading] = useState(false)
const [error, setError] = useState(null)

// CompanyDashboard.tsx
const [activeTab, setActiveTab] = useState('internships')
const [internships, setInternships] = useState([])
const [applicants, setApplicants] = useState([])
const [selectedInternship, setSelectedInternship] = useState(null)
const [selectedApplicant, setSelectedApplicant] = useState(null)
```

---

## 🔄 Request/Response Cycle Example

### Apply to Internship Request

**Request**:
```
POST /api/v1/applications/
Host: localhost:8000
X-Student-Id: 789
Content-Type: application/json

{
  "internship_id": 456
}
```

**Backend Processing**:
```python
@router.post("/applications/")
def apply_to_internship(
    body: ApplicationCreate,
    student_id: str = Header(None, alias="X-Student-Id"),
    db: Session = Depends(get_db)
):
    # 1. Get student
    student = db.query(Student).filter(Student.student_id == student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    
    # 2. Get internship
    internship = db.query(Internship).filter(
        Internship.internship_id == body.internship_id
    ).first()
    if not internship:
        raise HTTPException(status_code=404, detail="Internship not found")
    
    # 3. Validate CGPA
    if student.cgpa < internship.min_cgpa:
        raise HTTPException(status_code=400, 
            detail=f"Your CGPA ({student.cgpa}) is below minimum ({internship.min_cgpa})")
    
    # 4. Check duplicate
    existing = db.query(Application).filter(
        Application.student_id == student_id,
        Application.internship_id == body.internship_id
    ).first()
    if existing:
        raise HTTPException(status_code=400, 
            detail="You already applied to this internship")
    
    # 5. Create application
    application = Application(
        student_id=student_id,
        internship_id=body.internship_id,
        status="Applied",
        applied_at=datetime.now()
    )
    db.add(application)
    db.commit()
    db.refresh(application)
    
    # 6. Return
    return ApplicationResponse.from_orm(application)
```

**Response**:
```json
{
  "application_id": 789,
  "student_id": "123",
  "internship_id": "456",
  "status": "Applied",
  "applied_at": "2026-04-20T15:30:00",
  "updated_at": "2026-04-20T15:30:00",
  "internship": {
    "internship_id": "456",
    "title": "Software Engineer Intern",
    "company_id": "789"
  },
  "student": {
    "student_id": "123",
    "full_name": "John Doe",
    "cgpa": 3.6
  }
}
```

**Frontend Response Handling**:
```javascript
try {
  const response = await apiFetch('POST', '/api/v1/applications/', {
    internship_id: 456
  })
  
  // Success
  setApplications([...applications, response])
  setMessage('Application submitted successfully!')
  
} catch (error) {
  // Error
  setError(error.message)  // "You already applied..." or "Your CGPA is below..."
}
```

---

## 🎯 Key Design Patterns

### 1. Separation of Concerns
- **Frontend**: UI rendering & user interaction
- **Backend**: Business logic & data management
- **Database**: Data persistence

### 2. Header-Based Authentication
- No JWT tokens stored
- Each request explicitly includes identity
- Stateless design
- Easy to test

### 3. Validation at Multiple Levels
- **Frontend**: Form validation before submission
- **Backend**: Schema validation + business logic validation
- **Database**: Constraints & relationships

### 4. Authorization Checks
- Company can only manage own internships
- Student can only view own applications
- Verified on every request

### 5. Error Handling
- Frontend shows user-friendly messages
- Backend returns appropriate HTTP status codes
- Detailed error descriptions provided

---

## 📦 Dependency Graph

```
App.tsx
  ├─ React Router (routing)
  ├─ Home.tsx
  ├─ Login.tsx
  ├─ Register.tsx
  ├─ StudentDashboard.tsx
  │   └─ apiFetch (API calls)
  ├─ CompanyDashboard.tsx
  │   └─ apiFetch (API calls)
  ├─ StudentProfile.tsx
  │   └─ apiFetch (API calls)
  └─ ProtectedRoute.tsx (auth guard)

Backend FastAPI
  ├─ auth.py (authentication)
  ├─ students.py (student endpoints)
  ├─ companies.py (company endpoints)
  ├─ internships.py (internship endpoints)
  │   └─ models.Internship
  ├─ applications.py (application endpoints)
  │   ├─ models.Application
  │   ├─ models.Student
  │   └─ models.Internship
  ├─ models.py (database models)
  │   ├─ Student
  │   ├─ Company
  │   ├─ Internship
  │   └─ Application
  ├─ schemas.py (validation schemas)
  │   ├─ StudentCreate
  │   ├─ CompanyCreate
  │   ├─ InternshipCreate
  │   └─ ApplicationCreate
  └─ db/session.py (database connection)
      └─ SQLite database
```

---

## ⚡ Performance Considerations

### Database Queries
- **Eager Loading**: Company details loaded with internships
- **Indexes**: On foreign keys and frequently queried fields
- **Pagination**: Not yet implemented (can add later)

### Frontend Optimizations
- **Lazy Loading**: Components loaded on demand
- **Memoization**: Prevent unnecessary re-renders
- **API Caching**: Applications cached locally until refresh

### Future Optimizations
- Add pagination to internship/applicant lists
- Implement caching strategy
- Add database connection pooling
- Optimize database queries with proper indexing
- Implement real-time updates with WebSockets

---

This completes the comprehensive system architecture documentation!
