import logging
import time
from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker
from sqlalchemy.exc import SQLAlchemyError
from app.core.config import settings
from app.db.base_class import Base
from app import models

logger = logging.getLogger("nextintern.db")

DATABASE_URL = settings.DATABASE_URL

engine_kwargs = {
    "future": True,
    "pool_pre_ping": True,
    "echo": False,
    "pool_size": settings.DB_POOL_SIZE,
    "max_overflow": settings.DB_MAX_OVERFLOW,
}

engine = create_engine(DATABASE_URL, **engine_kwargs)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine, future=True)


def init_db():
    print("Creating tables...")
    print(Base.metadata.tables.keys())

    Base.metadata.create_all(bind=engine)

    print("Tables created successfully!")
    
def validate_database_connection(retries: int | None = None, delay: float | None = None) -> None:
    retries = retries if retries is not None else settings.DB_CONNECT_RETRIES
    delay = delay if delay is not None else settings.DB_CONNECT_SLEEP
    last_error = None

    for attempt in range(1, retries + 1):
        try:
            with engine.connect() as connection:
                connection.execute(text("SELECT 1"))
                logger.info("Database connection validated on attempt %s", attempt)
                return
        except SQLAlchemyError as exc:
            last_error = exc
            logger.warning(
                "Database connection attempt %s/%s failed: %s",
                attempt,
                retries,
                exc,
            )
            time.sleep(delay)

    message = (
        "Unable to connect to the database after %s attempts. "
        "Check DATABASE_URL and PostgreSQL connection." % retries
    )
    logger.error(message)
    raise RuntimeError(message) from last_error


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
