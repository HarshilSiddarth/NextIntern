import enum
from sqlalchemy import Column, Integer, String, Enum, ForeignKey, Text, DateTime, Float, UniqueConstraint, Boolean
from sqlalchemy.orm import relationship
from app.db.base_class import Base
from datetime import datetime

class Student(Base):
    __tablename__ = "students"
    student_id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    full_name = Column(String, nullable=True)
    university = Column(String, nullable=True)
    cgpa = Column(Float, nullable=True)
    branch = Column(String, nullable=True)
    graduation_year = Column(Integer, nullable=True)
    skills = Column(String, nullable=True)  # Comma-separated values
    projects = Column(Text, nullable=True)
    linkedin_url = Column(String, nullable=True)
    github_url = Column(String, nullable=True)
    resume_url = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    applications = relationship("Application", back_populates="student", cascade="all, delete-orphan")

class Company(Base):
    __tablename__ = "companies"
    company_id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    name = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    internships = relationship("Internship", back_populates="company", cascade="all, delete-orphan")

class Internship(Base):
    __tablename__ = "internships"
    internship_id = Column(Integer, primary_key=True, index=True)
    company_id = Column(Integer, ForeignKey("companies.company_id"), nullable=False)
    title = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    duration_months = Column(Integer, nullable=True)
    stipend = Column(Float, nullable=True)
    min_cgpa = Column(Float, nullable=True)
    location = Column(String, nullable=True)
    skills_required = Column(Text, nullable=True)
    vacancies = Column(Integer, nullable=False, default=1)
    is_active = Column(Boolean, nullable=False, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    company = relationship("Company", back_populates="internships")
    applications = relationship("Application", back_populates="internship", cascade="all, delete-orphan")

class ApplicationStatus(enum.Enum):
    applied = "applied"
    selected = "selected"
    rejected = "rejected"

class Application(Base):
    __tablename__ = "applications"
    __table_args__ = (
        UniqueConstraint('internship_id', 'student_id', name='uq_internship_student'),
    )
    application_id = Column(Integer, primary_key=True, index=True)
    internship_id = Column(Integer, ForeignKey("internships.internship_id"), nullable=False)
    student_id = Column(Integer, ForeignKey("students.student_id"), nullable=False)
    applied_at = Column(DateTime, default=datetime.utcnow)
    status = Column(Enum(ApplicationStatus), default=ApplicationStatus.applied, nullable=False)

    internship = relationship("Internship", back_populates="applications")
    student = relationship("Student", back_populates="applications")
print("MODELS LOADED SUCCESSFULLY")