from fastapi import APIRouter
from app.api.api_v1.endpoints import auth, internships, applications, students, companies

api_router = APIRouter()
api_router.include_router(auth.router, prefix="/auth", tags=["auth"])
api_router.include_router(internships.router, prefix="/internships", tags=["internships"])
api_router.include_router(applications.router, prefix="/applications", tags=["applications"])
api_router.include_router(students.router, prefix="/students", tags=["students"])
api_router.include_router(companies.router, prefix="/companies", tags=["companies"])
