from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker
from app.core.config import settings

# 建立 SQLAlchemy 引擎
# check_same_thread: False 用於 SQLite 以允許多個執行緒共用同一個連線
engine = create_engine(
    settings.DATABASE_URL, 
    connect_args={"check_same_thread": False} if settings.DATABASE_URL.startswith("sqlite") else {}
)

# 建立 Session 類別
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# 宣告 ORM 模型基底
Base = declarative_base()

# 取得資料庫連線 Session 的 Dependency
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
