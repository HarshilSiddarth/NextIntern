from fastapi import APIRouter, Depends, HTTPException, Header
from sqlalchemy.orm import Session
from sqlalchemy import or_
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


def get_student_id(x_student_id: Optional[str]) -> int:
    if not x_student_id:
        raise HTTPException(status_code=401, detail="Student ID required")
    try:
        return int(x_student_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid student ID")


# Routes ordered for FastAPI priority:
# 1. POST / (Create)
# 2. GET /company/my (Specific - company internships)
# 3. GET /recommendations/me (Specific - student recommendations)
# 4. GET / (General - list all)
# 5. GET /{internship_id} (Parameterized - single item)
# 6. PUT /{internship_id} (Update)
# 7. DELETE /{internship_id} (Delete)


# CREATE INTERNSHIP (COMPANY)
@router.post("/", response_model=schemas.InternshipOut)
def create_internship(
    in_data: schemas.InternshipCreate,
    db: Session = Depends(get_db),
    x_company_id: Optional[str] = Header(None)
):
    company_id = get_company_id(x_company_id)
    company = db.query(models.Company).filter(models.Company.company_id == company_id).first()
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")

    internship = models.Internship(
        company_id=company_id,
        title=in_data.title,
        description=in_data.description,
        duration_months=in_data.duration_months,
        stipend=in_data.stipend,
        min_cgpa=in_data.min_cgpa,
        location=in_data.location,
        skills_required=in_data.skills_required,
        vacancies=in_data.vacancies,
    )

    db.add(internship)
    db.commit()
    db.refresh(internship)
    return internship


# COMPANY INTERNSHIPS
@router.get("/company/my", response_model=list[schemas.InternshipOut])
def get_company_internships(
    db: Session = Depends(get_db),
    x_company_id: Optional[str] = Header(None)
):
    company_id = get_company_id(x_company_id)
    internships = db.query(models.Internship).filter(models.Internship.company_id == company_id).all()
    return internships


# RECOMMEND INTERNSHIPS FOR STUDENT
@router.get("/recommendations/me", response_model=list[schemas.InternshipOut])
def recommend_internships(
    db: Session = Depends(get_db),
    x_student_id: Optional[str] = Header(None)
):
    student_id = get_student_id(x_student_id)
    student = db.query(models.Student).filter(models.Student.student_id == student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    student_cgpa = student.cgpa or 0.0
    internships = db.query(models.Internship).filter(
        (models.Internship.is_active == True) &
        (or_(models.Internship.min_cgpa == None, models.Internship.min_cgpa <= student_cgpa))
    ).all()
    return internships


# LIST ALL INTERNSHIPS (STUDENT VIEW)
@router.get("/", response_model=list[schemas.InternshipOut])
def list_internships(
    title: Optional[str] = None,
    company_name: Optional[str] = None,
    min_cgpa: Optional[float] = None,
    db: Session = Depends(get_db),
):
    query = db.query(models.Internship).filter(models.Internship.is_active == True)

    if title:
        query = query.filter(models.Internship.title.ilike(f"%{title}%"))
    if company_name:
        query = query.join(models.Company).filter(models.Company.name.ilike(f"%{company_name}%"))
    if min_cgpa is not None:
        query = query.filter(or_(models.Internship.min_cgpa == None, models.Internship.min_cgpa <= min_cgpa))

    return query.all()


# GET SINGLE INTERNSHIP
@router.get("/{internship_id}", response_model=schemas.InternshipOut)
def get_internship(internship_id: int, db: Session = Depends(get_db)):
    """Get a specific internship"""

    internship = db.query(models.Internship).filter(
        models.Internship.internship_id == internship_id
    ).first()

    if not internship:
        raise HTTPException(status_code=404, detail="Internship not found")

    db.refresh(internship)
    return internship


# UPDATE INTERNSHIP
@router.put("/{internship_id}", response_model=schemas.InternshipOut)
def update_internship(
    internship_id: int,
    payload: schemas.InternshipUpdate,
    db: Session = Depends(get_db),
    x_company_id: Optional[str] = Header(None)
):
    company_id = get_company_id(x_company_id)
    internship = db.query(models.Internship).filter(models.Internship.internship_id == internship_id).first()
    if not internship:
        raise HTTPException(status_code=404, detail="Internship not found")
    if internship.company_id != company_id:
        raise HTTPException(status_code=403, detail="Not authorized to update this internship")

    if payload.title is not None:
        internship.title = payload.title
    if payload.description is not None:
        internship.description = payload.description
    if payload.duration_months is not None:
        internship.duration_months = payload.duration_months
    if payload.stipend is not None:
        internship.stipend = payload.stipend
    if payload.min_cgpa is not None:
        internship.min_cgpa = payload.min_cgpa
    if payload.location is not None:
        internship.location = payload.location
    if payload.skills_required is not None:
        internship.skills_required = payload.skills_required

    db.add(internship)
    db.commit()
    db.refresh(internship)
    return internship


# DELETE INTERNSHIP
@router.delete("/{internship_id}", response_model=dict)
def delete_internship(
    internship_id: int,
    db: Session = Depends(get_db),
    x_company_id: Optional[str] = Header(None)
):
    company_id = get_company_id(x_company_id)
    internship = db.query(models.Internship).filter(models.Internship.internship_id == internship_id).first()
    if not internship:
        raise HTTPException(status_code=404, detail="Internship not found")
    if internship.company_id != company_id:
        raise HTTPException(status_code=403, detail="Not authorized to delete this internship")

    db.delete(internship)
    db.commit()
    return {"message": "Internship deleted successfully"}
