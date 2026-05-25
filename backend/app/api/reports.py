from collections import defaultdict
from decimal import Decimal
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import or_
from sqlalchemy.orm import Session
from app.database import get_db
from app.api.deps import get_current_user
from app.models.models import Transaction, User
from app.schemas import schemas

router = APIRouter()

@router.get("/summary", response_model=schemas.ReportSummary)
def get_expense_report_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    統計家庭內當前使用者有權限看到的所有支出交易 (amount < 0) 的分類彙整。
    將支出金額轉換為正數以利前端進行佔比與進度條繪製。
    """
    if not current_user.household_id:
        return schemas.ReportSummary(total_expense=Decimal("0.00"), categories=[])

    # 取得符合權限的交易 (同 Transactions 隱私邏輯)
    transactions = db.query(Transaction).filter(
        Transaction.household_id == current_user.household_id,
        or_(
            Transaction.is_public == True,
            Transaction.user_id == current_user.id
        ),
        Transaction.amount < 0 # 僅統計支出 (金額為負)
    ).all()

    # 依照類別分組統計
    category_totals = defaultdict(Decimal)
    total_expense = Decimal("0.00")

    for t in transactions:
        # 取絕對值
        abs_amount = abs(t.amount)
        category_totals[t.category] += abs_amount
        total_expense += abs_amount

    # 計算各分類百分比
    categories_list = []
    if total_expense > 0:
        for cat_name, cat_total in category_totals.items():
            percentage = float((cat_total / total_expense) * 100)
            categories_list.append(
                schemas.CategorySummary(
                    category=cat_name,
                    total=cat_total,
                    percentage=round(percentage, 2)
                )
            )
        # 依照金額由大到小排序
        categories_list.sort(key=lambda x: x.total, reverse=True)
    
    return schemas.ReportSummary(
        total_expense=total_expense,
        categories=categories_list
    )
