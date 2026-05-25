from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import or_
from sqlalchemy.orm import Session, joinedload
from app.database import get_db
from app.api.deps import get_current_user
from app.models.models import Transaction, User
from app.schemas import schemas

router = APIRouter()

@router.post("", response_model=schemas.Transaction, status_code=status.HTTP_201_CREATED)
def create_transaction(
    transaction_in: schemas.TransactionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """新增交易帳務 (支援正數為收入，負數為支出)"""
    if not current_user.household_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="您必須先建立或加入一個家庭群組才能開始記帳",
        )

    db_transaction = Transaction(
        amount=transaction_in.amount,
        description=transaction_in.description,
        category=transaction_in.category,
        date=transaction_in.date,
        is_public=transaction_in.is_public,
        user_id=current_user.id,
        household_id=current_user.household_id
    )
    db.add(db_transaction)
    db.commit()
    db.refresh(db_transaction)

    # 包裝回傳 Schema
    res = schemas.Transaction.from_orm(db_transaction)
    res.username = current_user.username
    return res

@router.get("", response_model=List[schemas.Transaction])
def get_transactions(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    獲取目前家庭的所有交易，並進行隱私隔離：
    1. 顯示該家庭中所有的公帳交易 (is_public = True)
    2. 顯示該家庭中僅屬於當前使用者自己的私帳交易 (is_public = False)
    """
    if not current_user.household_id:
        return []

    # 隱私過濾邏輯：
    # 必須是當前家庭的交易，且 (是公帳 OR 建立者是當前使用者)
    transactions = db.query(Transaction)\
        .options(joinedload(Transaction.user))\
        .filter(Transaction.household_id == current_user.household_id)\
        .filter(or_(
            Transaction.is_public == True,
            Transaction.user_id == current_user.id
        ))\
        .order_by(Transaction.date.desc(), Transaction.id.desc())\
        .all()

    # 填充 username 欄位
    result = []
    for t in transactions:
        t_schema = schemas.Transaction.from_orm(t)
        t_schema.username = t.user.username if t.user else "未知"
        result.append(t_schema)
        
    return result
