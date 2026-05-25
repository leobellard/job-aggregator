from datetime import datetime, timezone
from typing import List, Optional


class IngestionState:
    def __init__(self):
        self.running: bool = False
        self.logs: List[dict] = []
        self.last_run_at: Optional[str] = None
        self.last_duration_s: Optional[float] = None
        self.last_summary: Optional[dict] = None

    def start(self):
        self.running = True
        self.logs = []
        self._start_time = datetime.now(timezone.utc)
        self.log("INFO", "ingestion.start source=welovedevs trigger=manual")

    def log(self, level: str, msg: str):
        self.logs.append({
            "ts": datetime.now(timezone.utc).strftime("%H:%M:%S"),
            "lvl": level,
            "msg": msg,
        })

    def finish(self, summary: dict):
        self.running = False
        now = datetime.now(timezone.utc)
        self.last_run_at = now.isoformat()
        self.last_duration_s = round((now - self._start_time).total_seconds(), 1)
        self.last_summary = summary
        self.log(
            "INFO",
            f"ingestion.complete fetched={summary['raw_fetched']} "
            f"eu_kept={summary['eu_kept']} rejected={summary['eu_rejected']} "
            f"inserted={summary['db_inserted']} updated={summary['db_updated']} "
            f"duration={self.last_duration_s}s"
        )

    def fail(self, error: str):
        self.running = False
        if hasattr(self, "_start_time"):
            self.last_duration_s = round(
                (datetime.now(timezone.utc) - self._start_time).total_seconds(), 1
            )
        self.log("ERROR", f"ingestion.failed error={error}")

    def to_status(self) -> dict:
        return {
            "running": self.running,
            "logs": self.logs,
            "last_run_at": self.last_run_at,
            "last_duration_s": self.last_duration_s,
            "last_summary": self.last_summary,
        }


ingestion_state = IngestionState()
