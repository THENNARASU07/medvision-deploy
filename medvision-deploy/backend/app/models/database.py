"""
MedVision AI Pro 2.0 — Database Layer (SQLAlchemy)
Defaults to SQLite for local dev; swap DATABASE_URL for Postgres in production.
"""
from sqlalchemy import create_engine, Column, String, Integer, DateTime, Text, JSON
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from datetime import datetime
import os

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./medvision.db")

# SQLite connect_args fix
connect_args = {"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}

engine = create_engine(DATABASE_URL, connect_args=connect_args)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


class AnalysisRecord(Base):
    __tablename__ = "analysis_records"

    id           = Column(String, primary_key=True, index=True)
    timestamp    = Column(DateTime, default=datetime.utcnow)
    type         = Column(String, index=True)        # "text" | "image"
    modality     = Column(String, default="")
    risk_level   = Column(String, default="Low")
    compliance   = Column(Integer, default=0)
    summary      = Column(Text, default="")
    full_result  = Column(JSON, nullable=True)


def init_db():
    Base.metadata.create_all(bind=engine)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
