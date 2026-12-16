
from pathlib import Path

from sqlalchemy import (
    create_engine,
    Column,
    Integer,
    String,
    Float,
    Boolean,
    DateTime
)
from sqlalchemy.orm import declarative_base, sessionmaker
from sqlalchemy.sql import func


# Database location
BASE_DIR = Path(__file__).resolve().parent.parent
DATABASE_PATH = BASE_DIR / "expenses.db"
DATABASE_URL = f"sqlite:///{DATABASE_PATH}"


# Database connection
engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False}
)

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)

Base = declarative_base()


# Expense table
class Expense(Base):
    __tablename__ = "expenses"

    id = Column(Integer, primary_key=True, index=True)

    description = Column(String, nullable=False)
    amount = Column(Float, nullable=True)
    currency = Column(String, nullable=True)

    predicted_category = Column(String, nullable=False)
    corrected_category = Column(String, nullable=True)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )


# Budget settings table
class Budget(Base):
    __tablename__ = "budget_settings"

    id = Column(Integer, primary_key=True, default=1)

    amount = Column(Float, nullable=False)
    currency = Column(String(3), nullable=False)
    period = Column(String(10), nullable=False)

    is_enabled = Column(
        Boolean,
        nullable=False,
        default=False
    )

    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now()
    )


# Create database tables
def create_tables():
    Base.metadata.create_all(bind=engine)


# Database session
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
