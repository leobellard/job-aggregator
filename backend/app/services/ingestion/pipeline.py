import asyncio
import logging

from app.services.ingestion.geo_filter import filter_eu_offers
from app.services.ingestion.normaliser import normalise_offers
from app.services.ingestion.welovedevs import WeLoveDevsClient
from app.services.summarizer import summarize

logger = logging.getLogger(__name__)


async def run_ingestion_pipeline(max_pages: int = 10) -> dict:
    """
    Full ingestion pipeline:
    1 Fetch raw offers from WeLoveDevs
    2 Filter to EU only
    3 Normalise all fields
    4 Summarize descriptions with local AI model
    5 Return results
    """

    logger.info("Starting ingestion pipeline...")

    client = WeLoveDevsClient()
    raw_offers = await client.fetch_all_offers(max_pages=max_pages)
    logger.info(f"Step 1 complete - fetched {len(raw_offers)} raw offers")

    eu_offers, rejected_count = filter_eu_offers(raw_offers)
    logger.info(f"Step 2 complete - len {len(eu_offers)} EU offers, {rejected_count} rejected")

    normalised = normalise_offers(eu_offers)
    logger.info(f"Step 3 complete - {len(normalised)} offer normalised")

    # NOTE: It will add ai summary to each offer. Remove # when summarization is ready.
    # for offer in normalised:
    #     offer["ai_summary"] = await asyncio.to_thread(summarize, offer.get("description", ""))
    # logger.info(f"Step 4 complete - summaries generated")

    summary = {
        "raw_fetched": len(raw_offers),
        "eu_kept": len(eu_offers),
        "eu_rejected": rejected_count,
        "normalised": len(normalised),
        "offers": normalised,
    }

    logger.info(
        "Pipeline complete"
        f"{summary['normalised']} offers ready to store"
        f"{summary['eu_rejected']} non eu rejected"
    )
    return summary


if __name__ == "__main__":
    import asyncio

    async def test():
        summary = await run_ingestion_pipeline(max_pages=2)
        print(f"\n{'='*50}")
        print("Pipeline Summary")
        print(f"{'='*50}")
        print(f"  Raw fetched:   {summary['raw_fetched']}")
        print(f"  EU kept:       {summary['eu_kept']}")
        print(f"  EU rejected:   {summary['eu_rejected']}")
        print(f"  Normalised:    {summary['normalised']}")
        print(f"{'='*50}")

        if summary["offers"]:
            print("\nFirst offer ready to store:")
            o = summary["offers"][0]
            print(f"  {o['title']} @ {o['company_name']}")
            print(f"  {o['city']}, {o['country']} — {o['contract_type_unified']}")
            print(f"  Stack: {o['tech_stack'][:3]}")

    asyncio.run(test())
