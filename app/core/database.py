from pathlib import Path

from sqlalchemy import URL, create_engine
from sqlalchemy.orm import DeclarativeBase

DB_PATH = Path(__file__).resolve().parents[2] / "indexjob.db"

engine = create_engine(URL.create("sqlite", database=str(DB_PATH)))


class Base(DeclarativeBase):
    pass
