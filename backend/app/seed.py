from app.db.session import init_db, SessionLocal
from app import models
from app.core.security import get_password_hash


def seed():
    init_db()
    db = SessionLocal()
    try:
        # create users only if they don't already exist
        existing_student = db.query(models.User).filter(models.User.email == "student1@example.com").first()
        if not existing_student:
            user1 = models.User(email="student1@example.com", hashed_password=get_password_hash("password"), role=models.UserRole.student)
            db.add(user1)
            db.commit()
            db.refresh(user1)
        else:
            user1 = existing_student

        existing_company = db.query(models.User).filter(models.User.email == "company1@example.com").first()
        if not existing_company:
            user2 = models.User(email="company1@example.com", hashed_password=get_password_hash("password"), role=models.UserRole.company)
            db.add(user2)
            db.commit()
            db.refresh(user2)
        else:
            user2 = existing_company

        # create profiles if missing
        student = db.query(models.StudentProfile).filter(models.StudentProfile.user_id == user1.id).first()
        if not student:
            student = models.StudentProfile(user_id=user1.id, full_name="Student One", university="State University", cgpa=3.8)
            db.add(student)
            db.commit()
            db.refresh(student)

        company = db.query(models.CompanyProfile).filter(models.CompanyProfile.user_id == user2.id).first()
        if not company:
            company = models.CompanyProfile(user_id=user2.id, name="Acme Corp", description="Acme corporation")
            db.add(company)
            db.commit()
            db.refresh(company)

        # create a sample internship if none exists for this company
        existing_intern = db.query(models.Internship).filter(models.Internship.company_id == company.id, models.Internship.title == "Backend Engineering Intern").first()
        if not existing_intern:
            internship = models.Internship(company_id=company.id, title="Backend Engineering Intern", description="Work on APIs", duration_months=3, stipend=1000, min_cgpa=3.0)
            db.add(internship)
            db.commit()
    finally:
        db.close()


if __name__ == "__main__":
    seed()
    print("Seeded database.")
