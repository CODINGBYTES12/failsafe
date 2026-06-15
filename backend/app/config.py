from pydantic_settings import BaseSettings
import os

class Settings(BaseSettings):
    PROJECT_NAME: str = "Failsafe"
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./failsafe.db")
    SECRET_KEY: str = os.getenv("SECRET_KEY", "7d4a2bc14a93a4b0870932c589b2db9d2b27429df342129a0b127ff4d46ef581")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440  # 24 hours

    class Config:
        case_sensitive = True

settings = Settings()
