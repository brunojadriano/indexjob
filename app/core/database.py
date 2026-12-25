from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase

engine = create_engine("sqlite:///./indexjob.db")


class Base(DeclarativeBase):
    pass
