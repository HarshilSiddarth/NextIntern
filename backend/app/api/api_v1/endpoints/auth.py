from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app import models, schemas
from app.db.session import get_db
from app.core.security import get_password_hash, verify_password, create_access_token

router = APIRouter()


@router.post("/register/student", response_model=schemas.StudentLoginResponse)
def register_student(user_in: schemas.StudentRegister, db: Session = Depends(get_db)):
    existing = db.query(models.Student).filter(models.Student.email == user_in.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    student = models.Student(
        email=user_in.email,
        hashed_password=get_password_hash(user_in.password),
        full_name=user_in.full_name or "Student",
        university=user_in.university,
        cgpa=user_in.cgpa
    )
    db.add(student)
    db.commit()
    db.refresh(student)
    
    access_token = create_access_token({"sub": f"student_{student.student_id}"})
    
    return {
        "message": "Registration successful",
        "user_type": "student",
        "student_id": student.student_id,
        "access_token": access_token
    }


@router.post("/login/student", response_model=schemas.StudentLoginResponse)
def login_student(user_in: schemas.StudentLogin, db: Session = Depends(get_db)):
    student = db.query(models.Student).filter(models.Student.email == user_in.email).first()
    
    if not student or not verify_password(user_in.password, student.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    access_token = create_access_token({"sub": f"student_{student.student_id}"})
    
    return {
        "message": "Login successful",
        "user_type": "student",
        "student_id": student.student_id,
        "access_token": access_token
    }


@router.post("/register/company", response_model=schemas.CompanyLoginResponse)
def register_company(user_in: schemas.CompanyRegister, db: Session = Depends(get_db)):
    existing = db.query(models.Company).filter(models.Company.email == user_in.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    company = models.Company(
        email=user_in.email,
        hashed_password=get_password_hash(user_in.password),
        name=user_in.name,
        description=user_in.description
    )
    db.add(company)
    db.commit()
    db.refresh(company)
    
    access_token = create_access_token({"sub": f"company_{company.company_id}"})
    
    return {
        "message": "Registration successful",
        "user_type": "company",
        "company_id": company.company_id,
        "access_token": access_token
    }


@router.post("/login/company", response_model=schemas.CompanyLoginResponse)
def login_company(user_in: schemas.CompanyLogin, db: Session = Depends(get_db)):
    company = db.query(models.Company).filter(models.Company.email == user_in.email).first()
    
    if not company or not verify_password(user_in.password, company.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    access_token = create_access_token({"sub": f"company_{company.company_id}"})
    
    return {
        "message": "Login successful",
        "user_type": "company",
        "company_id": company.company_id,
        "access_token": access_token
    }

