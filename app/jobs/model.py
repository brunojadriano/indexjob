from sqlalchemy import Text
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class Job(Base):
    __tablename__ = "jobs"

    id: Mapped[int] = mapped_column(primary_key=True)
    external_id: Mapped[str]
    title: Mapped[str]
    description: Mapped[str | None] = mapped_column(Text)
    url: Mapped[str] = mapped_column(unique=True)
