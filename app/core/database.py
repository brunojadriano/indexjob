from sqlalchemy import Engine, create_engine, event
from sqlalchemy.engine.interfaces import DBAPIConnection
from sqlalchemy.orm import DeclarativeBase

engine = create_engine("sqlite:///./indexjob.db")


@event.listens_for(Engine, "connect")
def enable_foreign_keys(connection: DBAPIConnection, _: object) -> None:
    """SQLite ignores foreign keys unless each connection turns them on."""
    cursor = connection.cursor()
    cursor.execute("PRAGMA foreign_keys=ON")
    cursor.close()


class Base(DeclarativeBase):
    pass
