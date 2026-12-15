
from pathlib import Path

import joblib
from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sqlalchemy.orm import Session

from .database import Expense, create_tables, get_db


# -----------------------------
# 1. Load ML model
# -----------------------------

BASE_DIR = Path(__file__).resolve().parent.parent
MODEL_PATH = BASE_DIR / "models" / "expense_classifier_svm.joblib"

if not MODEL_PATH.exists():
    raise FileNotFoundError(f"Model not found: {MODEL_PATH}")

model = joblib.load(MODEL_PATH)


# -----------------------------
# 2. Create FastAPI application
# -----------------------------

app = FastAPI(
    title="Personal Expense Classification API",
    description="API for predicting personal expense categories.",
    version="1.0.0"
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


# Create database table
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


# -----------------------------
# 4. Home and health endpoints
# -----------------------------

@app.get("/")
def home():
    return {
        "message": "Personal Expense Classification API is running!"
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
