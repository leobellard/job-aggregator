import asyncio
import logging

from app.core.database import SessionLocal
from app.services.ingestion.geo_filter import filter_eu_offers
from app.services.ingestion.normaliser import normalise_offers
from app.services.ingestion.save import save_offers
from app.services.ingestion.state import ingestion_state
from app.services.ingestion.welovedevs import WeLoveDevsClient
from app.services.summarizer import summarize

logger = logging.getLogger(__name__)


async def run_ingestion_pipeline(max_pages: int = 10) -> dict:
    ingestion_state.start()

    try:
        ingestion_state.log("INFO", f"fetch.begin max_pages={max_pages} source=welovedevs")
        client = WeLoveDevsClient()
        raw_offers = await client.fetch_all_offers(max_pages=max_pages)
        ingestion_state.log("INFO", f"fetch.complete total={len(raw_offers)} offers retrieved")

        ingestion_state.log("INFO", "filter.begin applying EU country filter")
        eu_offers, rejected_count = filter_eu_offers(raw_offers)
        ingestion_state.log("INFO", f"filter.complete eu_kept={len(eu_offers)} rejected={rejected_count}")

        ingestion_state.log("INFO", "normalise.begin standardising fields and converting currencies")
        normalised = normalise_offers(eu_offers)
        ingestion_state.log("INFO", f"normalise.complete count={len(normalised)}")

        ingestion_state.log("INFO", "ai_summary.begin generating summaries")
        for offer in normalised:
            offer["ai_summary"] = await asyncio.to_thread(
                summarize,
                offer.get("description", "")
            )
        ingestion_state.log("INFO", "ai_summary.complete summaries generated")

        ingestion_state.log("INFO", "db.begin upserting offers")
        db = SessionLocal()
        try:
            save_summary = save_offers(normalised, db)
        finally:
            db.close()

        ingestion_state.log(
            "INFO",
            f"db.complete inserted={save_summary['inserted']} updated={save_summary['updated']}"
        )

        summary = {
            "raw_fetched": len(raw_offers),
            "eu_kept": len(eu_offers),
            "eu_rejected": rejected_count,
            "normalised": len(normalised),
            "db_inserted": save_summary["inserted"],
            "db_updated": save_summary["updated"],
        }

        ingestion_state.finish(summary)
        logger.info(f"Pipeline complete — {summary}")
        return summary

    except Exception as e:
        ingestion_state.fail(str(e))
        logger.error(f"Pipeline failed: {e}")
        raise