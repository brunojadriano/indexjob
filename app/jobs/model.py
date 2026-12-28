from datetime import UTC, datetime

from sqlalchemy import ForeignKey, Text, exists
from sqlalchemy.orm import Mapped, column_property, mapped_column

from app.core.database import Base


class SavedJob(Base):
    __tablename__ = "saved_jobs"

    job_id: Mapped[int] = mapped_column(ForeignKey("jobs.id"), primary_key=True)
    saved_at: Mapped[datetime] = mapped_column(default=lambda: datetime.now(UTC))


class Job(Base):
    __tablename__ = "jobs"

    id: Mapped[int] = mapped_column(primary_key=True)
    external_id: Mapped[str]
    title: Mapped[str]
    original_title: Mapped[str]
    company: Mapped[str | None]
    location: Mapped[str | None]
    description: Mapped[str | None] = mapped_column(Text)
    url: Mapped[str] = mapped_column(unique=True)
    origin: Mapped[str]
    saved: Mapped[bool] = column_property(
        exists().where(SavedJob.job_id == id).correlate_except(SavedJob)
    )
