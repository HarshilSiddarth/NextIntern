# Quick Start Guide - Student Profile System

## Prerequisites
- Python 3.9+
- Node.js 16+
- PostgreSQL or SQLite
- Git

---

## Quick Setup (5 minutes)

### 1. Backend Setup

```bash
# Navigate to backend
cd backend

# Create and activate virtual environment (if not done)
python -m venv ..\.venv
..\..\.venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Apply database migrations
cd ..
python backend/run_migrations.py

# Start the FastAPI server
cd backend
python -m uvicorn app.main:app --reload --port 8000
```

FastAPI is now running at: **http://localhost:8000**
API Docs available at: **http://localhost:8000/docs**

### 2. Frontend Setup

```bash
# In a new terminal, navigate to frontend
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend is now running at: **http://localhost:5173**

---

## Complete Workflow - Test the System

### Step 1: Register as Student
1. Go to **http://localhost:5173**
2. Click "Sign Up"
3. Select **Student** tab
4. Fill in:
   - Email: `student1@test.com`
   - Password: `password123`
   - Name: `John Doe`
   - University: `MIT`
5. Click "Create Account"
6. You'll be redirected to Dashboard (note the student_id from console)

### Step 2: Go to Student Profile
1. Click "My Profile" in the navbar
2. You'll see the empty Student Profile page
3. Click "Edit Profile"
4. Fill in the form:
   - CGPA: `8.5`
   - Branch: `Computer Science`
   - Graduation Year: `2025`
   - Skills: `Python, React, SQL, Node.js`
   - Projects: `Built an e-commerce platform using MERN stack...`
   - LinkedIn: `https://linkedin.com/in/johndoe`
   - GitHub: `https://github.com/johndoe`
5. Click "Save Changes"
6. Profile updates successfully with success message

### Step 3: Test Applications & Stats
1. Dashboard shows internships list
2. Apply to internships (as student)
3. Go back to "My Profile"
4. Check "Applications" section in sidebar
5. Should show stats and recent applications

### Step 4: Test Recommendations
- Recommendations are shown based on CGPA matching
- Only internships with min_cgpa <= student.cgpa are shown

---

## API Testing with curl

### 1. Register
```bash
curl -X POST "http://localhost:8000/api/v1/auth/register/student" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@test.com",
    "password": "password123",
    "full_name": "John Doe",
    "university": "MIT"
  }'
```

Response:
```json
{
  "message": "Registration successful",
  "user_type": "student",
  "student_id": 1
}
```

### 2. Login
```bash
curl -X POST "http://localhost:8000/api/v1/auth/login/student" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@test.com",
    "password": "password123"
  }'
```

**Note:** Copy the `student_id` from response (e.g., 1)

### 3. Get Profile
```bash
curl -X GET "http://localhost:8000/api/v1/students/me" \
  -H "X-Student-Id: 1"
```

### 4. Update Profile
```bash
curl -X PUT "http://localhost:8000/api/v1/students/me" \
  -H "X-Student-Id: 1" \
  -H "Content-Type: application/json" \
  -d '{
    "cgpa": 8.5,
    "branch": "Computer Science",
    "graduation_year": 2025,
    "skills": "Python, React, SQL, Node.js",
    "projects": "E-commerce platform using MERN",
    "linkedin_url": "https://linkedin.com/in/johndoe",
    "github_url": "https://github.com/johndoe"
  }'
```

### 5. Get Applications
```bash
curl -X GET "http://localhost:8000/api/v1/students/applications" \
  -H "X-Student-Id: 1"
```

### 6. Get Application Stats
```bash
curl -X GET "http://localhost:8000/api/v1/students/applications/stats" \
  -H "X-Student-Id: 1"
```

### 7. Get Recommendations
```bash
curl -X GET "http://localhost:8000/api/v1/internships/recommendations/me" \
  -H "X-Student-Id: 1"
```

---

## Database Reset (Clean Start)

If you want to start fresh:

```bash
# Option 1: Delete SQLite database
rm backend/app.db

# Option 2: PostgreSQL
psql -U postgres -c "DROP DATABASE nextintern; CREATE DATABASE nextintern;"

# Then run init script
cd backend
python init_db.py
```

---

## Troubleshooting

### Port Already in Use
```bash
# Kill process on port 8000 (Backend)
lsof -ti:8000 | xargs kill -9

# Kill process on port 5173 (Frontend)
lsof -ti:5173 | xargs kill -9
```

### Database Connection Error
- Check if database URL is correct in `backend/app/core/config.py`
- Ensure PostgreSQL is running (if using PostgreSQL)
- Or ensure SQLite file has write permissions

### CORS Errors
- Check CORS configuration in `backend/app/main.py`
- Should allow `http://localhost:5173` for development

### Module Not Found
```bash
# Reinstall dependencies
cd backend
pip install -r requirements.txt

cd ../frontend
npm install
```

---

## Key Features Implemented

✅ Student registration with email validation
✅ Profile management (edit/update)
✅ CGPA validation (0-10)
✅ Skills management (comma-separated)
✅ Browse internships
✅ Apply to internships
✅ View application status
✅ Application statistics dashboard
✅ Recommendations based on CGPA
✅ Responsive UI with Tailwind CSS
✅ Error handling and validation
✅ Success/error notifications

---

## File Structure

```
DBMS/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   └── api_v1/
│   │   │       └── endpoints/
│   │   │           ├── auth.py (login/register)
│   │   │           ├── students.py (profile endpoints)
│   │   │           └── internships.py (internship & recommendations)
│   │   ├── models.py (Student, Company, Internship, Application)
│   │   └── schemas.py (Pydantic schemas)
│   ├── alembic/
│   │   └── versions/
│   │       ├── 0001_initial.py
│   │       └── 0002_add_student_profile.py (New profile fields)
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── StudentProfile.tsx (New profile page)
│   │   │   ├── StudentDashboard.tsx
│   │   │   ├── Login.tsx
│   │   │   ├── Register.tsx
│   │   │   └── CompanyDashboard.tsx
│   │   ├── App.tsx (Updated routing)
│   │   └── main.tsx
│   └── package.json
│
└── Documentation/
    ├── STUDENT_PROFILE_SYSTEM.md (Comprehensive docs)
    └── QUICK_START.md (This file)
```

---

## Next Steps

1. **Test the entire workflow** following the "Complete Workflow" section
2. **Review the comprehensive documentation** in `STUDENT_PROFILE_SYSTEM.md`
3. **Customize styles** in `frontend/src/styles/tailwind.css` as needed
4. **Add more test data** using the company dashboard to post internships
5. **Deploy** when ready following the deployment checklist in docs

---

## Demo Ready! 🚀

The Student Profile System is now complete and ready for demonstration in your DBMS project. All features requested have been implemented:

- ✅ Complete database schema with all fields
- ✅ Backend APIs for all operations
- ✅ Professional React UI with responsive design
- ✅ Business logic and validation
- ✅ Recommendation system based on CGPA
- ✅ Application tracking and statistics

Happy coding! 🎉
