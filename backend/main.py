
from pathlib import Path
from typing import Literal

import joblib

from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

try:
    from .database import (
        Expense,
        Budget,
        create_tables,
        get_db
    )
except ImportError:
    from database import (
        Expense,
        Budget,
        create_tables,
        get_db
    )


# -----------------------------
# 1. Load ML model
# -----------------------------

BACKEND_DIR = Path(__file__).resolve().parent
MODEL_PATH = BACKEND_DIR / "models" / "expense_classifier_svm.joblib"

if not MODEL_PATH.exists():
    raise FileNotFoundError(f"Model not found: {MODEL_PATH}")

model = joblib.load(MODEL_PATH)


# -----------------------------
# 2. Create FastAPI application
# -----------------------------

app = FastAPI(
    title="Spendly API",
    description="ML-powered personal expense tracking API.",
    version="1.1.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Create database tables
create_tables()


# -----------------------------
# 3. Request schemas
# -----------------------------

class ExpenseRequest(BaseModel):
    description: str
    amount: float | None = None
    currency: str | None = None


class CorrectionRequest(BaseModel):
    corrected_category: str


class BudgetRequest(BaseModel):
    amount: float = Field(gt=0)
    currency: Literal["USD", "KHR"]
    period: Literal["weekly", "monthly"]
    is_enabled: bool = False


# Categories supported by our model
CATEGORIES = [
    "Bills & Utilities",
    "Education",
    "Entertainment",
    "Food & Beverages",
    "Health & Personal Care",
    "Shopping",
    "Transportation"
]

# Vercel may forward the path with the /api prefix, so remove it
@app.middleware("http")
async def strip_api_prefix(request, call_next):
    path = request.scope["path"]
    if path.startswith("/api/"):
        request.scope["path"] = path[4:]
    return await call_next(request)


# -----------------------------
# 4. Home and health endpoints
# -----------------------------

@app.get("/")
def home():
    return {
        "message": "Spendly API is running!"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "model_loaded": model is not None
    }


# -----------------------------
# 5. Predict and save expense
# -----------------------------

@app.post("/predict")
def predict_expense(
    request: ExpenseRequest,
    db: Session = Depends(get_db)
):

    description = request.description.strip()

    if not description:
        raise HTTPException(
            status_code=400,
            detail="Expense description cannot be empty."
        )

    if request.amount is not None and request.amount < 0:
        raise HTTPException(
            status_code=400,
            detail="Amount cannot be negative."
        )

    prediction = str(model.predict([description])[0])

    new_expense = Expense(
        description=description,
        amount=request.amount,
        currency=request.currency,
        predicted_category=prediction
    )

    db.add(new_expense)
    db.commit()
    db.refresh(new_expense)

    return {
        "id": new_expense.id,
        "description": new_expense.description,
        "amount": new_expense.amount,
        "currency": new_expense.currency,
        "predicted_category": new_expense.predicted_category,
        "corrected_category": new_expense.corrected_category
    }


# -----------------------------
# 6. Get expense history
# -----------------------------

@app.get("/expenses")
def get_expenses(db: Session = Depends(get_db)):

    expenses = (
        db.query(Expense)
        .order_by(Expense.id.desc())
        .all()
    )

    return [
        {
            "id": expense.id,
            "description": expense.description,
            "amount": expense.amount,
            "currency": expense.currency,
            "predicted_category": expense.predicted_category,
            "corrected_category": expense.corrected_category,
            "created_at": (
                expense.created_at.isoformat()
                if expense.created_at else None
            )
        }
        for expense in expenses
    ]


# -----------------------------
# 7. Correct predicted category
# -----------------------------

@app.patch("/expenses/{expense_id}/correct")
def correct_expense(
    expense_id: int,
    request: CorrectionRequest,
    db: Session = Depends(get_db)
):

    corrected_category = request.corrected_category.strip()

    if corrected_category not in CATEGORIES:
        raise HTTPException(
            status_code=400,
            detail="Invalid expense category."
        )

    expense = db.query(Expense).filter(
        Expense.id == expense_id
    ).first()

    if expense is None:
        raise HTTPException(
            status_code=404,
            detail="Expense not found."
        )

    expense.corrected_category = corrected_category

    db.commit()
    db.refresh(expense)

    return {
        "message": "Expense category corrected successfully.",
        "id": expense.id,
        "predicted_category": expense.predicted_category,
        "corrected_category": expense.corrected_category
    }


# -----------------------------
# 8. Get budget settings
# -----------------------------

@app.get("/budget")
def get_budget(db: Session = Depends(get_db)):

    budget = db.query(Budget).filter(
        Budget.id == 1
    ).first()

    if budget is None:
        return None

    return {
        "id": budget.id,
        "amount": budget.amount,
        "currency": budget.currency,
        "period": budget.period,
        "is_enabled": budget.is_enabled,
        "updated_at": (
            budget.updated_at.isoformat()
            if budget.updated_at else None
        )
    }


# -----------------------------
# 9. Create or update budget
# -----------------------------

@app.put("/budget")
def save_budget(
    request: BudgetRequest,
    db: Session = Depends(get_db)
):

    budget = db.query(Budget).filter(
        Budget.id == 1
    ).first()

    if budget is None:
        budget = Budget(
            id=1,
            amount=request.amount,
            currency=request.currency,
            period=request.period,
            is_enabled=request.is_enabled
        )

        db.add(budget)

    else:
        budget.amount = request.amount
        budget.currency = request.currency
        budget.period = request.period
        budget.is_enabled = request.is_enabled

    db.commit()
    db.refresh(budget)

    return {
        "message": "Budget settings saved successfully.",
        "id": budget.id,
        "amount": budget.amount,
        "currency": budget.currency,
        "period": budget.period,
        "is_enabled": budget.is_enabled,
        "updated_at": (
            budget.updated_at.isoformat()
            if budget.updated_at else None
        )
    }
