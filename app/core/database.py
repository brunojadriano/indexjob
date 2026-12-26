from sqlalchemy import Engine, create_engine, event
from sqlalchemy.engine.interfaces import DBAPIConnection
from sqlalchemy.orm import DeclarativeBase

from app.core.search import matches_search

engine = create_engine("sqlite:///./indexjob.db")


@event.listens_for(Engine, "connect")
def configure_connection(connection: DBAPIConnection, _: object) -> None:
    # SQLite ignores foreign keys unless each connection turns them on.
    cursor = connection.cursor()
    cursor.execute("PRAGMA foreign_keys=ON")
    cursor.close()

    connection.create_function("matches_search", 2, matches_search, deterministic=True)


class Base(DeclarativeBase):
    pass
