from fastapi import APIRouter, Depends, HTTPException, Header, UploadFile, File
from sqlalchemy.orm import Session
from typing import Optional, List
import os
import shutil
from PyPDF2 import PdfReader
import re
from app.db.session import get_db
from app import models, schemas

router = APIRouter()


def get_student_id(x_student_id: Optional[str]) -> int:
    if not x_student_id:
        raise HTTPException(status_code=401, detail="Student ID required")
    try:
        return int(x_student_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid student ID")


@router.get("/me", response_model=schemas.StudentProfileResponse)
def get_student_profile(
    db: Session = Depends(get_db),
    x_student_id: Optional[str] = Header(None)
):
    student_id = get_student_id(x_student_id)
    student = db.query(models.Student).filter(models.Student.student_id == student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    return {
        "student_id": student.student_id,
        "email": student.email,
        "full_name": student.full_name,
        "university": student.university,
        "cgpa": student.cgpa,
        "branch": student.branch,
        "graduation_year": student.graduation_year,
        "skills": student.skills,
        "projects": student.projects,
        "linkedin_url": student.linkedin_url,
        "github_url": student.github_url,
        "resume_url": student.resume_url,
        "created_at": student.created_at,
    }


@router.put("/me", response_model=schemas.StudentProfileResponse)
def update_student_profile(
    payload: schemas.StudentProfileUpdate,
    db: Session = Depends(get_db),
    x_student_id: Optional[str] = Header(None)
):
    student_id = get_student_id(x_student_id)
    student = db.query(models.Student).filter(models.Student.student_id == student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    if payload.full_name is not None:
        student.full_name = payload.full_name
    if payload.university is not None:
        student.university = payload.university
    if payload.cgpa is not None:
        if not (0 <= payload.cgpa <= 10):
            raise HTTPException(status_code=400, detail="CGPA must be between 0 and 10")
        student.cgpa = payload.cgpa
    if payload.branch is not None:
        student.branch = payload.branch
    if payload.graduation_year is not None:
        student.graduation_year = payload.graduation_year
    if payload.skills is not None:
        student.skills = payload.skills
    if payload.projects is not None:
        student.projects = payload.projects
    if payload.linkedin_url is not None:
        student.linkedin_url = payload.linkedin_url
    if payload.github_url is not None:
        student.github_url = payload.github_url
    if payload.resume_url is not None:
        student.resume_url = payload.resume_url

    db.add(student)
    db.commit()
    db.refresh(student)

    return {
        "student_id": student.student_id,
        "email": student.email,
        "full_name": student.full_name,
        "university": student.university,
        "cgpa": student.cgpa,
        "branch": student.branch,
        "graduation_year": student.graduation_year,
        "skills": student.skills,
        "projects": student.projects,
        "linkedin_url": student.linkedin_url,
        "github_url": student.github_url,
        "resume_url": student.resume_url,
        "created_at": student.created_at,
    }


KNOWN_SKILLS = [
    "python",
    "java",
    "javascript",
    "typescript",
    "react",
    "nodejs",
    "fastapi",
    "django",
    "flask",
    "docker",
    "kubernetes",
    "sql",
    "postgresql",
    "mongodb",
    "html",
    "css",
    "tailwind",
    "git",
    "github",
    "machine learning",
    "tensorflow",
    "pandas",
    "numpy",
    "c++",
    "c",
    "aws",
]


def extract_skills_from_resume(pdf_path: str):
    text = ""

    try:
        reader = PdfReader(pdf_path)

        for page in reader.pages:
            page_text = page.extract_text()
            if page_text:
                text += page_text.lower()

    except Exception:
        return []

    detected_skills = []

    for skill in KNOWN_SKILLS:
        pattern = r"\b" + re.escape(skill.lower()) + r"\b"

        if re.search(pattern, text):
            detected_skills.append(skill)

    return list(set(detected_skills))


@router.post("/upload-resume")
async def upload_resume(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    x_student_id: Optional[str] = Header(None)
):
    student_id = get_student_id(x_student_id)

    student = db.query(models.Student).filter(
        models.Student.student_id == student_id
    ).first()

    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    if not file.filename.endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are allowed")

    upload_dir = "uploads/resumes"
    os.makedirs(upload_dir, exist_ok=True)

    filename = f"student_{student_id}.pdf"
    file_path = os.path.join(upload_dir, filename)

    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    # AI skill extraction
    detected_skills = extract_skills_from_resume(file_path)

    if detected_skills:
        student.skills = ",".join(detected_skills)

    student.resume_url = f"/uploads/resumes/{filename}"

    db.add(student)
    db.commit()
    db.refresh(student)

    return {
        "message": "Resume uploaded successfully",
        "resume_url": student.resume_url,
        "detected_skills": detected_skills
    }


@router.get("/me/applications", response_model=List[schemas.ApplicationResponse])
def get_student_applications(
    db: Session = Depends(get_db),
    x_student_id: Optional[str] = Header(None)
):
    student_id = get_student_id(x_student_id)
    student = db.query(models.Student).filter(models.Student.student_id == student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    applications = db.query(models.Application).filter(models.Application.student_id == student_id).all()
    return applications


@router.get("/me/applications/stats", response_model=schemas.ApplicationStatsResponse)
def get_application_stats(
    db: Session = Depends(get_db),
    x_student_id: Optional[str] = Header(None)
):
    student_id = get_student_id(x_student_id)
    student = db.query(models.Student).filter(models.Student.student_id == student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    applications = db.query(models.Application).filter(models.Application.student_id == student_id).all()

    total = len(applications)
    selected = sum(1 for a in applications if a.status == models.ApplicationStatus.selected)
    rejected = sum(1 for a in applications if a.status == models.ApplicationStatus.rejected)
    pending = sum(1 for a in applications if a.status == models.ApplicationStatus.applied)

    return {
        "total_applications": total,
        "selected": selected,
        "rejected": rejected,
        "pending": pending,
    }

