import os
import uuid
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.api.deps import get_current_user
from app.models.models import User
from app.schemas import schemas
from app.services import ocr_service

router = APIRouter()

# 確保圖片儲存的靜態路徑存在
UPLOAD_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), "static", "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)

@router.post("/upload", response_model=schemas.OCRResult)
async def upload_receipt(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user)
):
    """
    上傳收據收據圖片，使用 UUID 重命名存檔，並調用 OCR 服務提取日期與金額。
    """
    # 限制上傳副檔名
    filename = file.filename
    ext = os.path.splitext(filename)[1].lower()
    if ext not in [".jpg", ".jpeg", ".png", ".bmp", ".webp"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="不支援的檔案格式，請上傳圖片格式檔案 (jpg, png, bmp, webp)"
        )

    # 建立唯一檔名
    unique_filename = f"{uuid.uuid4().hex}{ext}"
    file_path = os.path.join(UPLOAD_DIR, unique_filename)

    # 寫入檔案
    try:
        content = await file.read()
        with open(file_path, "wb") as f:
            f.write(content)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"檔案儲存失敗: {str(e)}"
        )

    # 呼叫 OCR 服務解析
    ocr_res = ocr_service.perform_ocr(file_path)

    # 傳回辨識結果
    return schemas.OCRResult(
        amount=ocr_res.get("amount"),
        date=ocr_res.get("date"),
        raw_text=ocr_res.get("raw_text")
    )
