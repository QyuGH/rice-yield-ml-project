import os
from pathlib import Path
from dotenv import load_dotenv

BASE_DIR: Path = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / ".env")


class Settings:
    def __init__(self) -> None:
        raw_origins: str = os.getenv("ALLOWED_ORIGINS", "http://localhost:5173")
        self.ALLOWED_ORIGINS: list[str] = [
            origin.strip() for origin in raw_origins.split(",") if origin.strip()
        ]
        raw_artifacts_dir: str = os.getenv("ARTIFACTS_DIR", "artifacts")
        artifacts_path: Path = Path(raw_artifacts_dir)
        if not artifacts_path.is_absolute():
            artifacts_path = BASE_DIR / artifacts_path
        self.ARTIFACTS_DIR: Path = artifacts_path
        self.GROQ_API_KEY: str = os.getenv("GROQ_API_KEY", "")
        self.GROQ_MODEL: str = os.getenv("GROQ_MODEL", "llama-3.1-8b-instant")


settings: Settings = Settings()