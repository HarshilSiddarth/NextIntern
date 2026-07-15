from fastapi import APIRouter, Depends, HTTPException, Header
from sqlalchemy.orm import Session
from typing import Optional
from app.db.session import get_db
from app import models, schemas

router = APIRouter()


def get_company_id(x_company_id: Optional[str]) -> int:
    if not x_company_id:
        raise HTTPException(status_code=401, detail="Company ID required")
    try:
        return int(x_company_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid company ID")


@router.get("/me", response_model=schemas.CompanyProfileResponse)
def get_me(
    db: Session = Depends(get_db),
    x_company_id: Optional[str] = Header(None)
):
    company_id = get_company_id(x_company_id)
    company = db.query(models.Company).filter(models.Company.company_id == company_id).first()
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")

    return {
        "company_id": company.company_id,
        "email": company.email,
        "name": company.name,
        "description": company.description,
        "created_at": company.created_at,
    }


@router.put("/me", response_model=schemas.CompanyProfileResponse)
def update_me(
    payload: schemas.CompanyUpdate,
    db: Session = Depends(get_db),
    x_company_id: Optional[str] = Header(None)
):
    company_id = get_company_id(x_company_id)
    company = db.query(models.Company).filter(models.Company.company_id == company_id).first()
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")

    if payload.name is not None:
        company.name = payload.name
    if payload.description is not None:
        company.description = payload.description

    db.add(company)
    db.commit()
    db.refresh(company)

    return {
        "company_id": company.company_id,
        "email": company.email,
        "name": company.name,
        "description": company.description,
        "created_at": company.created_at,
    }


@router.get("/me/stats", response_model=schemas.CompanyStatsResponse)
def get_company_stats(
    db: Session = Depends(get_db),
    x_company_id: Optional[str] = Header(None)
):
    company_id = get_company_id(x_company_id)
    company = db.query(models.Company).filter(models.Company.company_id == company_id).first()
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")

    internships = db.query(models.Internship).filter(models.Internship.company_id == company_id).all()
    internship_ids = [i.internship_id for i in internships]
    applications = db.query(models.Application).filter(models.Application.internship_id.in_(internship_ids)).all()

    selected = sum(1 for app in applications if app.status == models.ApplicationStatus.selected)
    rejected = sum(1 for app in applications if app.status == models.ApplicationStatus.rejected)
    pending = sum(1 for app in applications if app.status == models.ApplicationStatus.applied)

    return {
        "total_internships": len(internships),
        "total_applications": len(applications),
        "selected": selected,
        "rejected": rejected,
        "pending": pending,
    }


@router.get("/me/applicants", response_model=list[schemas.ApplicantCard])
def list_company_applicants(
    db: Session = Depends(get_db),
    x_company_id: Optional[str] = Header(None)
):
    company_id = get_company_id(x_company_id)
    company = db.query(models.Company).filter(models.Company.company_id == company_id).first()
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")

    internships = db.query(models.Internship).filter(models.Internship.company_id == company_id).all()
    if not internships:
        return []

    internship_ids = [internship.internship_id for internship in internships]
    applications = db.query(models.Application).filter(models.Application.internship_id.in_(internship_ids)).all()

    results = []
    for app in applications:
        student = db.query(models.Student).filter(models.Student.student_id == app.student_id).first()
        if not student:
            continue
        results.append({
            "application_id": app.application_id,
            "student_id": student.student_id,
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
        })

    return results
