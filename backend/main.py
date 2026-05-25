import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from app.database import engine, Base
from app.api import auth, households, transactions, ocr, reports

# 自動建立資料庫結構 (如果不存在的話)
Base.metadata.create_all(bind=engine)

# 確保靜態上傳目錄存在
os.makedirs(os.path.join("static", "uploads"), exist_ok=True)

app = FastAPI(
    title="家庭透明化記帳系統 API",
    description="家庭透明化記帳系統 MVP API 服務文件",
    version="1.0.0"
)

# 設定 CORS 跨域請求 (SDD 規範)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 註冊 API 路由 (嚴格遵循無尾端斜線規格)
app.include_router(auth.router, prefix="/api/v1/auth", tags=["身分驗證"])
app.include_router(households.router, prefix="/api/v1/households", tags=["家庭群組"])
app.include_router(transactions.router, prefix="/api/v1/transactions", tags=["交易帳務"])
app.include_router(ocr.router, prefix="/api/v1/ocr", tags=["AI OCR"])
app.include_router(reports.router, prefix="/api/v1/reports", tags=["統計報表"])

# 掛載收據圖片靜態目錄
app.mount("/static", StaticFiles(directory="static"), name="static")

@app.get("/")
def read_root():
    return {"message": "家庭透明化記帳系統 API 運作中。請訪問 /docs 查看 API 文件。"}
