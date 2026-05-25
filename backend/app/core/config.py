import os
from pydantic_settings import BaseSettings

# 確保加載 .env 檔案
env_path = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), ".env")
if os.path.exists(env_path):
    # 使用標準方法載入
    from dotenv import load_dotenv
    load_dotenv(env_path)

class Settings(BaseSettings):
    SECRET_KEY: str = "9a6d0c754d9b4b0e8c257d0b8fcd4b1a457ee8c1874da8d68ef5c8eb675039e1"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440
    DATABASE_URL: str = "sqlite:///./family_finance.db"
    TESSERACT_CMD: str = r"C:\Program Files\Tesseract-OCR\tesseract.exe"

    class Config:
        env_file = ".env"
        extra = "ignore"

settings = Settings()
