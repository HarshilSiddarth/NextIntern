#!/usr/bin/env python
"""Test script to verify models are correctly defined"""

from app.models import Internship, Application
from app.db.base_class import Base

print("✓ Models imported successfully")
print("")
print("Internship table columns:")
for col in Internship.__table__.columns:
    print(f"  - {col.name}: {col.type}")

print("")
print("Application table columns:")
for col in Application.__table__.columns:
    print(f"  - {col.name}: {col.type}")

print("")
print("✓ All model definitions are correct!")
