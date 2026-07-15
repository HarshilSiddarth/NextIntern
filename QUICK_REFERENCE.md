# NextIntern - Quick Reference Card

## 🔑 Key URLs
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:8000
- **API Docs**: http://localhost:8000/docs
- **Student Dashboard**: http://localhost:5173/student/dashboard
- **Company Dashboard**: http://localhost:5173/company/dashboard

## 👥 User Types

### Student
- **Login Route**: `/login` → Select "Student" tab
- **Dashboard**: `/student/dashboard`
- **Profile Page**: `/student/profile`
- **Capabilities**: View internships, apply, track applications

### Company
- **Login Route**: `/login` → Select "Company" tab
- **Dashboard**: `/company/dashboard`
- **Post Internship Route**: Via dashboard (post-internship page exists but dashboard is primary)
- **Capabilities**: Post internships, review applicants, accept/reject

## 📊 API Endpoints Summary

| Method | Endpoint | User | Description |
|--------|----------|------|-------------|
| GET | `/api/v1/internships/` | Student | List all internships |
| POST | `/api/v1/internships/` | Company | Create internship |
| GET | `/api/v1/internships/company/my` | Company | Get my internships |
| GET | `/api/v1/internships/{id}` | Any | Get single internship |
| POST | `/api/v1/applications/` | Student | Apply to internship |
| GET | `/api/v1/applications/me` | Student | Get my applications |
| GET | `/api/v1/applications/internship/{id}/applicants` | Company | Get applicants for internship |
| PUT | `/api/v1/applications/{id}/status` | Company | Update application status |
| GET | `/api/v1/students/me` | Student | Get my profile |
| PUT | `/api/v1/students/me` | Student | Update my profile |

## 🔑 Request Headers

All API requests (except public ones) need:

**For Students**:
```
X-Student-Id: <student_id>
```

**For Companies**:
```
X-Company-Id: <company_id>
```

Frontend auto-adds these from localStorage via `apiFetch()`.

## 📱 Frontend Component Structure

```
/src
├── pages/
│   ├── StudentDashboard.tsx (2 tabs: Available, My Applications)
│   ├── CompanyDashboard.tsx (3 tabs: My Internships, Applicants, Post New)
│   ├── StudentProfile.tsx
│   ├── Home.tsx
│   ├── Login.tsx
│   └── Register.tsx
├── components/
│   └── ProtectedRoute.tsx (Role-based access control)
├── utils/
│   └── api.ts (API helper with auto headers)
└── App.tsx (Router config with auto-redirects)
```

## 🗄️ Database Tables

| Table | Key Fields | Purpose |
|-------|-----------|---------|
| students | student_id, email, cgpa, skills, ... | User accounts & profiles |
| companies | company_id, email, name, description | Company accounts |
| internships | internship_id, company_id (FK), title, stipend, min_cgpa | Job postings |
| applications | application_id, student_id (FK), internship_id (FK), status | Application tracking |

## 🧪 Test Data

### Test Company
- Email: `company@example.com`
- Password: `password123`

### Test Student
- Email: `student@example.com`
- Password: `password123`
- CGPA: `3.5`

## 🎨 Status Colors

| Status | Color | Badge |
|--------|-------|-------|
| Applied | Yellow | ⏳ Applied |
| Selected | Green | ✓ Selected |
| Rejected | Red | ✗ Rejected |

## 🔄 Complete Flow

```
1. Company Registration
   └─> Login
       └─> Company Dashboard
           └─> Post Internship
               └─> Internship Added to DB

2. Student Registration
   └─> Login
       └─> Student Dashboard
           └─> Browse Available Internships
               └─> Click Apply
                   └─> Backend Validates:
                       ├─> CGPA >= min_cgpa?
                       └─> No duplicate application?
                       └─> Application Created

3. Company Reviews
   └─> Dashboard (Applicants Tab)
       └─> Select Internship
           └─> View Applicants
               └─> Click Applicant
                   └─> See Full Profile
                       └─> Accept/Reject
                           └─> Status Updated

4. Student Sees Result
   └─> Dashboard (My Applications Tab)
       └─> Refresh Page
           └─> See Updated Status Badge
```

## 🚨 Common Validation Rules

| Rule | Enforced By | Error |
|------|------------|-------|
| CGPA Check | Backend | "Your CGPA (X) is below minimum (Y)" |
| Duplicate App | Backend | "You already applied to this internship" |
| Only Own Internships | Backend | "Not authorized to view applicants" |
| Required Fields | Frontend | Form validation |

## 🎯 Button States

### Apply Button
- **[Apply Now]** - Not applied, eligible
- **[Applying...]** - Request in progress
- **[✓ Applied]** - Already applied (disabled)
- **Disabled** - CGPA insufficient

### Accept/Reject Buttons
- **[✓ Accept] [✗ Reject]** - Status is "Applied"
- **Buttons hidden** - Status is "Selected" or "Rejected"

## 📦 Dependencies

**Backend**:
- FastAPI, SQLAlchemy, Pydantic, Alembic
- Python 3.9+

**Frontend**:
- React, TypeScript, Vite
- Tailwind CSS
- React Router

## 🔧 Development Commands

```bash
# Backend
cd backend
python -m uvicorn app.main:app --reload --port 8000

# Frontend
cd frontend
npm run dev

# Run migrations
cd backend
python run_migrations.py

# Reset database
cd backend
rm dev.db && python run_migrations.py
```

## 🐛 Quick Debug Tips

1. **Check localStorage** (Student/Company ID): 
   ```javascript
   // In browser console
   localStorage.getItem('user_type')
   localStorage.getItem('user_id')
   ```

2. **Check API responses**: 
   Open http://localhost:8000/docs

3. **Check backend logs**:
   Look for request/response in terminal

4. **Clear cache & refresh**:
   Ctrl+Shift+Delete (Chrome) or Cmd+Shift+Delete (Mac)

## ✨ Key Features Implemented

- ✅ Two-role system (Student/Company)
- ✅ Internship posting & browsing
- ✅ Application system with status tracking
- ✅ CGPA validation
- ✅ Duplicate prevention
- ✅ Student profile viewing
- ✅ Accept/reject workflow
- ✅ Authorization checks
- ✅ Responsive UI
- ✅ Error handling

## 📞 File Locations

- Database: `/backend/dev.db`
- Frontend Config: `/frontend/vite.config.ts`
- Backend Config: `/backend/app/core/config.py`
- Routes: `/backend/app/api/api_v1/api.py`
- Models: `/backend/app/models.py`
- Schemas: `/backend/app/schemas.py`

---

**Version**: 2.0 | **Status**: Production Ready | **Last Updated**: April 20, 2026
