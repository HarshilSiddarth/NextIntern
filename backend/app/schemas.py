from datetime import datetime

from pydantic import BaseModel, EmailStr
from typing import Optional, List
from enum import Enum



class StudentRegister(BaseModel):
    email: EmailStr
    password: str
    full_name: Optional[str] = None
    university: Optional[str] = None
    cgpa: Optional[float] = None


class StudentProfileUpdate(BaseModel):
    full_name: Optional[str] = None
    university: Optional[str] = None
    cgpa: Optional[float] = None
    branch: Optional[str] = None
    graduation_year: Optional[int] = None
    skills: Optional[str] = None  # Comma-separated or will be joined from list
    projects: Optional[str] = None
    linkedin_url: Optional[str] = None
    github_url: Optional[str] = None
    resume_url: Optional[str] = None


class StudentProfileResponse(BaseModel):
    student_id: int
    email: str
    full_name: Optional[str]
    university: Optional[str]
    cgpa: Optional[float]
    branch: Optional[str]
    graduation_year: Optional[int]
    skills: Optional[str] = None  # Return as list
    projects: Optional[str]
    linkedin_url: Optional[str]
    github_url: Optional[str]
    resume_url: Optional[str]
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class StudentLogin(BaseModel):
    email: EmailStr
    password: str

class StudentLoginResponse(BaseModel):
    message: str
    user_type: str
    student_id: int
    access_token: str


class CompanyRegister(BaseModel):
    email: EmailStr
    password: str
    name: str
    description: Optional[str] = None


class CompanyUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None


class CompanyLogin(BaseModel):
    email: EmailStr
    password: str


class CompanyLoginResponse(BaseModel):
    message: str
    user_type: str
    company_id: int
    access_token: str


class InternshipCreate(BaseModel):
    title: str
    description: Optional[str] = None
    duration_months: Optional[int] = None
    stipend: Optional[float] = None
    min_cgpa: Optional[float] = None
    location: Optional[str] = None
    skills_required: Optional[str] = None
    vacancies: int = 1


class InternshipUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    duration_months: Optional[int] = None
    stipend: Optional[float] = None
    min_cgpa: Optional[float] = None
    location: Optional[str] = None
    skills_required: Optional[str] = None


class CompanySimple(BaseModel):
    company_id: int
    name: str
    email: str
    description: Optional[str]

    class Config:
        from_attributes = True


class InternshipOut(BaseModel):
    internship_id: int
    title: str
    description: Optional[str]
    duration_months: Optional[int]
    stipend: Optional[float]
    min_cgpa: Optional[float]
    location: Optional[str]
    skills_required: Optional[str]
    vacancies: int
    is_active: bool
    company_id: Optional[int] = None
    company: Optional[CompanySimple] = None
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class ApplicationStatusEnum(str, Enum):
    applied = "applied"
    selected = "selected"
    rejected = "rejected"


class ApplicationCreate(BaseModel):
    internship_id: int


class ApplicationUpdate(BaseModel):
    status: ApplicationStatusEnum


class ApplicationResponse(BaseModel):
    application_id: int
    student_id: int
    internship_id: int
    status: str
    applied_at: Optional[datetime] = None
    internship: Optional[InternshipOut] = None
    student: Optional[StudentProfileResponse] = None

    class Config:
        from_attributes = True


class ApplicantCard(BaseModel):
    """For company viewing applicants"""
    application_id: int
    student_id: int
    status: str
    applied_at: Optional[datetime] = None
    student_name: Optional[str] = None
    student_email: Optional[str] = None
    cgpa: Optional[float] = None
    skills: Optional[str] = None
    branch: Optional[str] = None
    university: Optional[str] = None
    linkedin_url: Optional[str] = None
    github_url: Optional[str] = None
    resume_url: Optional[str] = None

    class Config:
        from_attributes = True


class ApplicationOut(BaseModel):
    application_id: int
    internship_id: int
    student_id: int
    status: str

    class Config:
        from_attributes = True


class ApplicationStatsResponse(BaseModel):
    total_applications: int
    selected: int
    rejected: int
    pending: int


class CompanyProfileResponse(BaseModel):
    company_id: int
    email: EmailStr
    name: str
    description: Optional[str]
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class CompanyStatsResponse(BaseModel):
    total_internships: int
    total_applications: int
    selected: int
    rejected: int
    pending: int


class StudentOut(BaseModel):
    id: int
    user_id: int
    full_name: str
    university: Optional[str]
    cgpa: Optional[float]

    class Config:
        from_attributes = True


class CompanyOut(BaseModel):
    id: int
    user_id: int
    name: str
    description: Optional[str]

    class Config:
        from_attributes = True
