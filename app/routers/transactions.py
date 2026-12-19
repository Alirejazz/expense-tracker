from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Transaction
from app.schemas.transaction import TransactionCreate, TransactionType


router = APIRouter(
    prefix="/transactions",
    tags=["Transactions"]
)


@router.get("/")
def get_transactions(
    transaction_type: Optional[TransactionType] = None,
    category: Optional[str] = None,
    db: Session = Depends(get_db)
):
    query = db.query(Transaction)

    if transaction_type:
        query = query.filter(Transaction.type == transaction_type)

    if category:
        query = query.filter(Transaction.category == category)

    return query.all()


@router.post("/")
def create_transaction(
    transaction: TransactionCreate,
    db: Session = Depends(get_db)
):
    new_transaction = Transaction(
        title=transaction.title,
        amount=transaction.amount,
        type=transaction.type,
        category=transaction.category
    )

    db.add(new_transaction)
    db.commit()
    db.refresh(new_transaction)

    return new_transaction


@router.get("/summary")
def get_summary(db: Session = Depends(get_db)):
    transactions = db.query(Transaction).all()

    total_income = sum(
        item.amount for item in transactions
        if item.type == "income"
    )

    total_expense = sum(
        item.amount for item in transactions
        if item.type == "expense"
    )

    balance = total_income - total_expense

    return {
        "total_income": total_income,
        "total_expense": total_expense,
        "balance": balance
    }


@router.get("/summary/categories")
def get_expense_by_category(db: Session = Depends(get_db)):
    transactions = db.query(Transaction).filter(
        Transaction.type == "expense"
    ).all()

    category_totals = {}

    for item in transactions:
        category = item.category

        if category not in category_totals:
            category_totals[category] = {
                "total": 0,
                "count": 0
            }

        category_totals[category]["total"] += item.amount
        category_totals[category]["count"] += 1

    for category, data in category_totals.items():
        data["average"] = data["total"] / data["count"]

    return category_totals


@router.delete("/{transaction_id}")
def delete_transaction(
    transaction_id: int,
    db: Session = Depends(get_db)
):
    transaction = db.query(Transaction).filter(
        Transaction.id == transaction_id
    ).first()

    if transaction is None:
        raise HTTPException(
            status_code=404,
            detail="Transaction not found"
        )

    db.delete(transaction)
    db.commit()

    return {"message": "Transaction deleted successfully"}


@router.put("/{transaction_id}")
def update_transaction(
    transaction_id: int,
    transaction: TransactionCreate,
    db: Session = Depends(get_db)
):
    existing_transaction = db.query(Transaction).filter(
        Transaction.id == transaction_id
    ).first()

    if existing_transaction is None:
        raise HTTPException(
            status_code=404,
            detail="Transaction not found"
        )

    existing_transaction.title = transaction.title
    existing_transaction.amount = transaction.amount
    existing_transaction.type = transaction.type
    existing_transaction.category = transaction.category

    db.commit()
    db.refresh(existing_transaction)

    return existing_transaction
