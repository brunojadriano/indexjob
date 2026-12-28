from collections.abc import Callable

from sqlalchemy import Engine

from app.providers.titles import ParsedTitle


def split_job_titles(engine: Engine, parse: Callable[[str], ParsedTitle]) -> None:
    """Upgrades databases created when jobs only had the title of the source."""
    with engine.connect() as connection:
        # The driver does not open a transaction for ALTER TABLE by itself.
        # Without it, a failure would leave the upgrade half done.
        connection.exec_driver_sql("BEGIN IMMEDIATE")

        columns = {
            row.name for row in connection.exec_driver_sql("PRAGMA table_info(jobs)")
        }
        if not columns or "original_title" in columns:
            return

        for column in (
            "original_title VARCHAR NOT NULL DEFAULT ''",
            "company VARCHAR",
            "location VARCHAR",
        ):
            connection.exec_driver_sql(f"ALTER TABLE jobs ADD COLUMN {column}")

        connection.exec_driver_sql("UPDATE jobs SET original_title = title")

        rows = connection.exec_driver_sql("SELECT id, title FROM jobs").all()
        if rows:
            connection.exec_driver_sql(
                "UPDATE jobs SET title = ?, company = ?, location = ? WHERE id = ?",
                [(*parse(row.title), row.id) for row in rows],
            )

        connection.commit()


def add_job_origin(engine: Engine) -> None:
    """Upgrades databases created when there was only one provider."""
    DEFAULT_ORIGIN = "velrino_jobs_github"

    with engine.connect() as connection:
        connection.exec_driver_sql("BEGIN IMMEDIATE")

        columns = {
            row.name for row in connection.exec_driver_sql("PRAGMA table_info(jobs)")
        }
        if not columns or "origin" in columns:
            return

        connection.exec_driver_sql(
            "ALTER TABLE jobs ADD COLUMN origin VARCHAR "
            f"NOT NULL DEFAULT '{DEFAULT_ORIGIN}'"
        )

        connection.commit()
