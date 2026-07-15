from pathlib import Path
from typing import Optional
from pydantic import Field, validator
from pydantic_settings import BaseSettings

BASE_DIR = Path(__file__).resolve().parent.parent.parent

class Settings(BaseSettings):
    APP_NAME: str = Field("NextIntern API", env="APP_NAME")
    ENVIRONMENT: str = Field("development", env="ENVIRONMENT")

    DATABASE_URL: Optional[str] = Field(None, env="DATABASE_URL")
    POSTGRES_USER: Optional[str] = Field(None, env="POSTGRES_USER")
    POSTGRES_PASSWORD: Optional[str] = Field(None, env="POSTGRES_PASSWORD")
    # Default host for Docker Compose service name
    POSTGRES_HOST: Optional[str] = Field("db", env="POSTGRES_HOST")
    POSTGRES_PORT: Optional[int] = Field(None, env="POSTGRES_PORT")
    POSTGRES_DB: Optional[str] = Field(None, env="POSTGRES_DB")
    SQLITE_FALLBACK: bool = Field(True, env="SQLITE_FALLBACK")

    JWT_SECRET: str = Field("change-me", env="JWT_SECRET")
    ACCESS_TOKEN_EXPIRE_MINUTES: int = Field(60 * 24 * 7, env="ACCESS_TOKEN_EXPIRE_MINUTES")

    DB_POOL_SIZE: int = Field(10, env="DB_POOL_SIZE")
    DB_MAX_OVERFLOW: int = Field(20, env="DB_MAX_OVERFLOW")
    DB_CONNECT_RETRIES: int = Field(10, env="DB_CONNECT_RETRIES")
    DB_CONNECT_SLEEP: float = Field(2.0, env="DB_CONNECT_SLEEP")

    @validator("DATABASE_URL", pre=True)
    def normalize_database_url(cls, value: Optional[str]) -> Optional[str]:
        if isinstance(value, str) and not value.strip():
            return None
        return value

    @validator("DATABASE_URL", always=True)
    def ensure_database_url(cls, value: Optional[str], values: dict) -> str:
        if value:
            return value

        postgres_user = values.get("POSTGRES_USER")
        postgres_password = values.get("POSTGRES_PASSWORD")
        postgres_host = values.get("POSTGRES_HOST")
        postgres_port = values.get("POSTGRES_PORT")
        postgres_db = values.get("POSTGRES_DB")
        sqlite_fallback = values.get("SQLITE_FALLBACK", True)
        env = values.get("ENVIRONMENT", "development")

        # In Docker environment prefer a real Postgres and fail fast if missing
        if env == "docker":
            if postgres_user and postgres_password and postgres_host and postgres_db:
                port = postgres_port or 5432
                return f"postgresql://{postgres_user}:{postgres_password}@{postgres_host}:{port}/{postgres_db}"
            raise ValueError(
                "In Docker environment DATABASE_URL or POSTGRES_USER/POSTGRES_PASSWORD/POSTGRES_DB must be set."
            )

        # Non-docker behavior: prefer explicit DATABASE_URL, then POSTGRES_*, then optional SQLite fallback
        if postgres_user and postgres_password and postgres_host and postgres_db:
            port = postgres_port or 5432
            return f"postgresql://{postgres_user}:{postgres_password}@{postgres_host}:{port}/{postgres_db}"

        if sqlite_fallback:
            return f"sqlite:///{BASE_DIR / 'nextintern.db'}"

        raise ValueError(
            "DATABASE_URL is not configured. Set DATABASE_URL or enable SQLITE_FALLBACK=true."
        )

    model_config = {
        "env_file": ".env",
        "env_file_encoding": "utf-8",
    }


settings = Settings()
