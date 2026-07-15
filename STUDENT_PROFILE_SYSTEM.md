# Student Profile System - NextIntern

## Overview

This document describes the complete Student Profile System implementation for the NextIntern application. The system allows students to create and manage their profiles, view applications, and receive personalized internship recommendations.

---

## Database Schema

### Students Table

| Field | Type | Constraints | Description |
|-------|------|-----------|-------------|
| `student_id` | Integer | Primary Key, AutoIncrement | Unique identifier |
| `email` | String | Unique, Not Null | Student email address |
| `hashed_password` | String | Not Null | Securely hashed password |
| `full_name` | String | Nullable | Student's full name |
| `university` | String | Nullable | University name |
| `cgpa` | Float | Nullable | Cumulative GPA (0-10) |
| `branch` | String | Nullable | Academic branch/major |
| `graduation_year` | Integer | Nullable | Expected graduation year |
| `skills` | String | Nullable | Comma-separated skills |
| `projects` | Text | Nullable | Project descriptions |
| `linkedin_url` | String | Nullable | LinkedIn profile URL |
| `github_url` | String | Nullable | GitHub profile URL |
| `created_at` | DateTime | Default=Now | Account creation timestamp |

**Relationships:**
- One Student → Many Applications
- Each student can apply to multiple internships

---

## Backend API Endpoints

### Base URL
```
http://localhost:8000/api/v1
```

### Authentication Header
All endpoints (except login/register) require the student ID in the header:
```
X-Student-Id: <student_id>
```

---

### 1. Authentication Endpoints

#### POST `/auth/register/student`
Register a new student account.

**Request Body:**
```json
{
  "email": "student@example.com",
  "password": "securePassword123",
  "full_name": "John Doe",
  "university": "MIT",
  "cgpa": 8.5
}
```

**Response (201):**
```json
{
  "message": "Registration successful",
  "user_type": "student",
  "student_id": 1
}
```

**Errors:**
- 400: Email already registered

---

#### POST `/auth/login/student`
Authenticate student and get student ID.

**Request Body:**
```json
{
  "email": "student@example.com",
  "password": "securePassword123"
}
```

**Response (200):**
```json
{
  "message": "Login successful",
  "user_type": "student",
  "student_id": 1
}
```

**Errors:**
- 401: Invalid email or password

---

### 2. Student Profile Endpoints

#### GET `/students/me`
Fetch the logged-in student's complete profile.

**Headers:**
```
X-Student-Id: 1
```

**Response (200):**
```json
{
  "student_id": 1,
  "email": "student@example.com",
  "full_name": "John Doe",
  "university": "MIT",
  "cgpa": 8.5,
  "branch": "Computer Science",
  "graduation_year": 2025,
  "skills": ["Python", "React", "SQL"],
  "projects": "Built an e-commerce platform using MERN stack...",
  "linkedin_url": "https://linkedin.com/in/johndoe",
  "github_url": "https://github.com/johndoe",
  "created_at": "2026-04-19T10:30:00"
}
```

**Errors:**
- 401: Student ID required
- 404: Student not found

---

#### PUT `/students/me`
Update student profile information.

**Headers:**
```
X-Student-Id: 1
Content-Type: application/json
```

**Request Body:** (All fields optional)
```json
{
  "cgpa": 9.0,
  "branch": "Computer Science",
  "graduation_year": 2025,
  "skills": "Python, React, SQL, Node.js",
  "projects": "Updated project description...",
  "linkedin_url": "https://linkedin.com/in/johndoe",
  "github_url": "https://github.com/johndoe"
}
```

**Response (200):**
Returns updated profile (same format as GET `/students/me`)

**Validation:**
- CGPA must be between 0 and 10
- Skills are stored as comma-separated string, returned as array
- All fields are optional

**Errors:**
- 400: Invalid CGPA value
- 401: Student ID required
- 404: Student not found

---

### 3. Applications Endpoints

#### GET `/students/applications`
Get all applications submitted by the student with internship details.

**Headers:**
```
X-Student-Id: 1
```

**Response (200):**
```json
[
  {
    "application_id": 5,
    "student_id": 1,
    "internship_id": 10,
    "status": "Applied",
    "internship": {
      "internship_id": 10,
      "title": "Backend Developer Intern",
      "description": "Work on microservices...",
      "duration_months": 6,
      "stipend": 50000,
      "min_cgpa": 7.5,
      "company": {
        "name": "Tech Company Inc."
      }
    }
  }
]
```

**Errors:**
- 401: Student ID required
- 404: Student not found

---

#### GET `/students/applications/stats`
Get application statistics for the student.

**Headers:**
```
X-Student-Id: 1
```

**Response (200):**
```json
{
  "total_applications": 5,
  "selected": 1,
  "rejected": 1,
  "pending": 3
}
```

---

### 4. Internship Recommendation Endpoints

#### GET `/internships/recommendations/me`
Get recommended internships based on student's CGPA.

**Logic:**
- Returns internships where `internship.min_cgpa <= student.cgpa`
- Or internships with no CGPA requirement (min_cgpa is NULL)

**Headers:**
```
X-Student-Id: 1
```

**Response (200):**
```json
[
  {
    "internship_id": 10,
    "title": "Backend Developer Intern",
    "description": "Work on microservices...",
    "duration_months": 6,
    "stipend": 50000,
    "min_cgpa": 7.5,
    "company": {
      "name": "Tech Company Inc."
    }
  }
]
```

**Advanced Feature:** Future skill matching
- Can be enhanced to match student skills with internship requirements

---

## Frontend Components

### Student Profile Page (`/student/profile`)

#### Features:

1. **Profile Header**
   - Avatar placeholder with first letter of name
   - Student name and email
   - Edit button

2. **Academic Details Section**
   - CGPA display/input (0-10 validation)
   - Branch dropdown selection
   - Graduation year dropdown
   - University field

3. **Skills Section**
   - Display skills as colored tags
   - Add/remove skills in edit mode
   - Comma-separated input format

4. **Projects Section**
   - Display project descriptions
   - Multi-line text editing support

5. **Links Section**
   - LinkedIn URL
   - GitHub URL
   - Working hyperlinks in view mode

6. **Application Stats Dashboard**
   - Total applications count (blue)
   - Selected applications (green)
   - Pending applications (yellow)
   - Rejected applications (red)

7. **Application History**
   - Recent applications list (last 4 shown)
   - Internship title, company name
   - Application status with color coding
   - Internship details (duration, stipend)

8. **Edit/Save Controls**
   - Edit Profile button (transforms form to edit mode)
   - Save Changes button (submits updates)
   - Cancel button (discards changes)

#### Design:
- **Color Scheme:** Blue/White with gradient background
- **Layout:** Responsive, grid-based
- **Styling:** Tailwind CSS with card-based sections
- **Loading States:** Spinner during data fetch
- **Error Handling:** Error messages with retry option
- **Messages:** Success/error toast notifications

---

## Implementation Steps

### 1. Database Setup

Run migrations to create tables with new fields:

```bash
cd backend
# Apply initial migration
alembic upgrade 0001_initial

# Apply student profile migration
alembic upgrade 0002_add_student_profile
```

Or initialize fresh database:

```bash
python init_db.py
```

### 2. Backend Setup

Install dependencies:

```bash
cd backend
pip install -r requirements.txt
```

Start FastAPI server:

```bash
python -m uvicorn app.main:app --reload --port 8000
```

### 3. Frontend Setup

Install dependencies:

```bash
cd frontend
npm install
```

Start development server:

```bash
npm run dev
```

---

## Testing the System

### 1. Register Student

```bash
curl -X POST "http://localhost:8000/api/v1/auth/register/student" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123",
    "full_name": "John Doe",
    "university": "MIT",
    "cgpa": 8.5
  }'
```

### 2. Login Student

```bash
curl -X POST "http://localhost:8000/api/v1/auth/login/student" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

Response will include `student_id`. Use it in subsequent requests.

### 3. Update Profile

```bash
curl -X PUT "http://localhost:8000/api/v1/students/me" \
  -H "X-Student-Id: 1" \
  -H "Content-Type: application/json" \
  -d '{
    "cgpa": 9.0,
    "branch": "Computer Science",
    "graduation_year": 2025,
    "skills": "Python, React, SQL",
    "linkedin_url": "https://linkedin.com/in/johndoe",
    "github_url": "https://github.com/johndoe"
  }'
```

### 4. Get Applications

```bash
curl -X GET "http://localhost:8000/api/v1/students/applications" \
  -H "X-Student-Id: 1"
```

### 5. Get Recommendations

```bash
curl -X GET "http://localhost:8000/api/v1/internships/recommendations/me" \
  -H "X-Student-Id: 1"
```

---

## Business Logic

### CGPA Validation
- CGPA must be a float between 0 and 10
- Frontend validation prevents invalid input
- Backend validates and returns 400 error if invalid

### Skills Management
- Stored as comma-separated string in database
- Converted to array when returned in API response
- Supports adding/removing skills dynamically in UI
- Spaces are trimmed from each skill

### Application Status Flow
- **Applied:** Initial status when student applies
- **Selected:** Company accepts the application
- **Rejected:** Company rejects the application

### Recommendations Logic
- Match based on CGPA: `student.cgpa >= internship.min_cgpa`
- Can be extended to include skill matching
- Returns all matching internships in relevant order

---

## Key Files

### Backend
- `app/models.py` - Database models
- `app/schemas.py` - Pydantic validation schemas
- `app/api/api_v1/endpoints/auth.py` - Authentication endpoints
- `app/api/api_v1/endpoints/students.py` - Student profile endpoints
- `app/api/api_v1/endpoints/internships.py` - Internship endpoints

### Frontend
- `src/pages/StudentProfile.tsx` - Main profile page component
- `src/pages/Login.tsx` - Login page with student/company selection
- `src/pages/Register.tsx` - Registration page
- `src/pages/StudentDashboard.tsx` - Browse internships
- `src/App.tsx` - Routing configuration

### Database
- `alembic/versions/0001_initial.py` - Initial schema
- `alembic/versions/0002_add_student_profile.py` - Profile fields migration

---

## Future Enhancements

1. **Skill Matching Algorithm**
   - Match student skills with internship requirements
   - Scoring/ranking based on skill relevance

2. **Advanced Filtering**
   - Filter recommendations by location, duration, stipend
   - Save favorite internships

3. **Resume Management**
   - Upload and manage multiple resumes
   - Attach specific resume to applications

4. **Interview Scheduling**
   - Schedule and manage interviews
   - Video interview integration

5. **Notifications**
   - Email/SMS notifications for application status
   - Internship recommendations alerts

6. **Analytics Dashboard**
   - Profile completion percentage
   - Application conversion rates
   - Success statistics

---

## Error Handling

### Common Error Responses

**Missing Student ID:**
```json
{
  "detail": "Student ID required"
}
```

**Invalid CGPA:**
```json
{
  "detail": "CGPA must be between 0 and 10"
}
```

**Student Not Found:**
```json
{
  "detail": "Student not found"
}
```

**Email Already Exists:**
```json
{
  "detail": "Email already registered"
}
```

---

## Performance Optimization

- Database indexes on frequently queried fields (email, student_id)
- Lazy loading of relationships to reduce queries
- Frontend caching of profile data
- Debounced profile updates in edit mode

---

## Security Considerations

1. **Password Security**
   - Passwords are hashed using bcrypt
   - Never stored in plaintext

2. **Authentication**
   - Student ID passed in headers (can be upgraded to JWT tokens)
   - Protected routes validate student ownership

3. **Database Security**
   - SQL injection prevention through SQLAlchemy ORM
   - Proper parameter binding for all queries

4. **Input Validation**
   - Pydantic schemas validate all inputs
   - Email validation using EmailStr
   - CGPA range validation

---

## Deployment Checklist

- [ ] Run database migrations (`alembic upgrade head`)
- [ ] Set up environment variables for database connection
- [ ] Configure CORS for frontend domain
- [ ] Test all endpoints with API client (Postman/Thunder Client)
- [ ] Deploy backend to production server
- [ ] Build React frontend (`npm run build`)
- [ ] Deploy frontend to static hosting or server
- [ ] Configure reverse proxy/load balancer
- [ ] Set up SSL/TLS certificates
- [ ] Monitor logs and application health

---

## Support & Documentation

For issues or questions, refer to:
- Backend API docs: http://localhost:8000/docs (Swagger UI)
- FastAPI documentation: https://fastapi.tiangolo.com
- React documentation: https://react.dev
- Tailwind CSS: https://tailwindcss.com

---

**System Ready for DBMS Project Demo! 🚀**
