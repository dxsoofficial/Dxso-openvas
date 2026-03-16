import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    OPENVAS_HOST: str = os.getenv("OPENVAS_HOST", "openvas")
    OPENVAS_PORT: int = int(os.getenv("OPENVAS_PORT", 9390))
    OPENVAS_USERNAME: str = os.getenv("OPENVAS_USERNAME", "admin")
    OPENVAS_PASSWORD: str = os.getenv("OPENVAS_PASSWORD", "admin")

    FRONTEND_URL: str = os.getenv("FRONTEND_URL", "http://localhost:3000")

    class Config:
        env_file = ".env"

settings = Settings()
