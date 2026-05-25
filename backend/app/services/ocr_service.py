import re
import os
from datetime import date, datetime
from decimal import Decimal
from PIL import Image
import pytesseract
from app.core.config import settings

# 配置 Windows 系統下的 Tesseract 執行路徑
if os.path.exists(settings.TESSERACT_CMD):
    pytesseract.pytesseract.tesseract_cmd = settings.TESSERACT_CMD

def perform_ocr(image_path: str) -> dict:
    """
    對指定路徑的圖片執行 OCR 辨識，並提取其中的日期與金額。
    """
    raw_text = ""
    parsed_amount = None
    parsed_date = None

    # 1. 執行 OCR 文字辨識 (防禦性處理，防範 Tesseract 未安裝)
    try:
        if not os.path.exists(image_path):
            return {"amount": None, "date": None, "raw_text": f"圖片不存在: {image_path}"}
            
        img = Image.open(image_path)
        # 同時支援英文與繁體中文辨識 (如果本地有裝 chi_tra，預設先以 eng+chi_tra 嘗試，若無則降級為 eng)
        try:
            raw_text = pytesseract.image_to_string(img, lang="eng+chi_tra")
        except Exception:
            raw_text = pytesseract.image_to_string(img, lang="eng")
    except Exception as e:
        raw_text = f"[OCR 引擎未正常配置，無法辨識。錯誤訊息: {str(e)}]"
        return {"amount": None, "date": None, "raw_text": raw_text}

    # 2. 正則表達式解析日期 (格式: YYYY/MM/DD, YYYY-MM-DD, YYYY年MM月DD日)
    date_patterns = [
        r"(\d{4})[-/](\d{1,2})[-/](\d{1,2})",
        r"(\d{4})年(\d{1,2})月(\d{1,2})日"
    ]
    for pattern in date_patterns:
        match = re.search(pattern, raw_text)
        if match:
            try:
                year, month, day = map(int, match.groups())
                parsed_date = date(year, month, day)
                break
            except ValueError:
                continue

    # 3. 正則表達式解析金額
    # 收據常見關鍵字：Total, Amount, Sum, 總計, 金額, 實付, 合計
    # 我們搜尋關鍵字後面的浮點數或整數
    amount_keywords = r"(?:total|amount|sum|grand\s*total|總計|合計|實付|金額|應付|小計|subtotal)"
    # 匹配可能帶有貨幣符號、空格的數字，如 $120.00, NT$ 500, : 450
    amount_pattern = rf"{amount_keywords}\s*[:：\-\$]*\s*(?:nt\$|twd|\$)?\s*(\d+(?:\.\d{{1,2}})?)"
    
    # 不區分大小寫搜尋
    match = re.search(amount_pattern, raw_text, re.IGNORECASE)
    if match:
        try:
            parsed_amount = Decimal(match.group(1))
        except Exception:
            pass
            
    # 如果透過關鍵字找不到金額，則在全文中搜尋所有浮點數，並抓出最大的數值當作 Total (收據常見特徵)
    if parsed_amount is None:
        all_numbers = re.findall(r"\b\d+\.\d{2}\b", raw_text) # 尋找帶有兩位小數的數字
        if not all_numbers:
            all_numbers = re.findall(r"\b\d+\b", raw_text) # 尋找所有整數
            
        decimals = []
        for num in all_numbers:
            try:
                val = Decimal(num)
                # 排除一些可能是日期的數字（如 2026）以及過小的金額
                if val < 100000 and val > 0:
                    decimals.append(val)
            except Exception:
                continue
                
        if decimals:
            # 取得最大值，通常是收據的總金額 (排除大於10萬的異常數字)
            parsed_amount = max(decimals)

    return {
        "amount": parsed_amount,
        "date": parsed_date,
        "raw_text": raw_text
    }
