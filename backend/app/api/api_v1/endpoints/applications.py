from fastapi import APIRouter, Depends, HTTPException, Header
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from app.db.session import get_db
from app import models, schemas
from typing import Optional

router = APIRouter()


def get_student_id(x_student_id: Optional[str]) -> int:
    if not x_student_id:
        raise HTTPException(status_code=401, detail="Student ID required")
    try:
        return int(x_student_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid student ID")


def get_company_id(x_company_id: Optional[str]) -> int:
    if not x_company_id:
        raise HTTPException(status_code=401, detail="Company ID required")
    try:
        return int(x_company_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid company ID")


@router.post("/", response_model=schemas.ApplicationResponse)
def apply(
    app_in: schemas.ApplicationCreate,
    db: Session = Depends(get_db),
    x_student_id: Optional[str] = Header(None)
):
    student_id = get_student_id(x_student_id)
    student = db.query(models.Student).filter(models.Student.student_id == student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    internship = db.query(models.Internship).filter(models.Internship.internship_id == app_in.internship_id).first()
    if not internship:
        raise HTTPException(status_code=404, detail="Internship not found")

    if not internship.is_active:
        raise HTTPException(
            status_code=400,
            detail="Internship is no longer accepting applications"
        )

    if internship.vacancies <= 0:
        internship.is_active = False
        db.commit()
        raise HTTPException(
            status_code=400,
            detail="No vacancies remaining"
        )

    if internship.min_cgpa and student.cgpa is not None and student.cgpa < internship.min_cgpa:
        raise HTTPException(
            status_code=400,
            detail=f"Your CGPA ({student.cgpa}) is below the minimum required ({internship.min_cgpa})"
        )

    application = models.Application(
        internship_id=app_in.internship_id,
        student_id=student_id,
        status=models.ApplicationStatus.applied,
    )
    db.add(application)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=400, detail="You already applied to this internship")

    # Decrement vacancies after successful application
    internship.vacancies -= 1

    if internship.vacancies <= 0:
        internship.is_active = False

    db.commit()

    db.refresh(application)
    return application


@router.get("/", response_model=list[schemas.ApplicationResponse])
def list_applications(db: Session = Depends(get_db)):
    return db.query(models.Application).all()


@router.get("/me", response_model=list[schemas.ApplicationResponse])
def my_applications(
    db: Session = Depends(get_db),
    x_student_id: Optional[str] = Header(None)
):
    student_id = get_student_id(x_student_id)
    return db.query(models.Application).filter(models.Application.student_id == student_id).all()


@router.get("/internship/{internship_id}/applicants", response_model=list[schemas.ApplicantCard])
def get_applicants(
    internship_id: int,
    db: Session = Depends(get_db),
    x_company_id: Optional[str] = Header(None)
):
    company_id = get_company_id(x_company_id)
    internship = db.query(models.Internship).filter(models.Internship.internship_id == internship_id).first()
    if not internship:
        raise HTTPException(status_code=404, detail="Internship not found")
    if internship.company_id != company_id:
        raise HTTPException(status_code=403, detail="Not authorized to view applicants for this internship")

    applications = db.query(models.Application).filter(models.Application.internship_id == internship_id).all()
    applicants = []
    for app in applications:
        student = db.query(models.Student).filter(models.Student.student_id == app.student_id).first()
        if not student:
            continue
        applicants.append({
            "application_id": app.application_id,
            "student_id": app.student_id,
            "status": app.status.value,
            "applied_at": app.applied_at,
            "student_name": student.full_name,
            "student_email": student.email,
            "cgpa": student.cgpa,
            "skills": student.skills,
            "branch": student.branch,
            "university": student.university,
            "linkedin_url": student.linkedin_url,
            "github_url": student.github_url,
            "resume_url": student.resume_url,
        })

    return applicants


@router.put("/{application_id}/status", response_model=schemas.ApplicationResponse)
def update_status(
    application_id: int,
    status_in: schemas.ApplicationUpdate,
    db: Session = Depends(get_db),
    x_company_id: Optional[str] = Header(None)
):
    company_id = get_company_id(x_company_id)
    application = db.query(models.Application).filter(models.Application.application_id == application_id).first()
    if not application:
        raise HTTPException(status_code=404, detail="Application not found")

    internship = db.query(models.Internship).filter(models.Internship.internship_id == application.internship_id).first()
    if not internship:
        raise HTTPException(status_code=404, detail="Internship not found")
    if internship.company_id != company_id:
        raise HTTPException(status_code=403, detail="Not authorized to update this application")

    application.status = models.ApplicationStatus(status_in.status)
    db.add(application)
    db.commit()
    db.refresh(application)
    return application
