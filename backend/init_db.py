#!/usr/bin/env python
"""Initialize the database - creates all tables"""

from app.db.session import init_db

if __name__ == "__main__":
    print("Creating database tables...")
    try:
        init_db()
        print("✓ Database initialized successfully!")
        print("✓ All tables created")
    except Exception as e:
        print(f"✗ Error initializing database: {e}")
        raise
