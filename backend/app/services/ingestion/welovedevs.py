import asyncio
import logging

import httpx

from app.core.config import settings

logger = logging.getLogger(__name__)


class WeLoveDevsClient:
    """
    Async HTTP Client for the WeLoveDevs API.
    Respects the 1 request/second/student rate limit
    """

    BASE_URL = settings.welovedevs_api_base_url
    SLEEP = settings.ingestion_rate_limit_sleep

    def __init__(self):
        self.headers = {
            "X-API-Key": settings.welovedevs_api_key,
            "Content-Type": "application/json",
        }

    async def fetch_offers(self, page: int = 0, limit: int = 10) -> list[dict]:
        """
        Fetch one page of job offers from WeLoveDevs.
        Returns a list of raw offer dicts
        """
        url = f"{self.BASE_URL}/v1"
        params = {"page": page, "size": limit}

        async with httpx.AsyncClient(headers=self.headers, timeout=30) as client:
            try:
                logger.info(f"Fetching page {page} from WeLoveDevs...")
                response = await client.get(url, params=params)

                if response.status_code == 429:
                    retry_after = int(response.headers.get("Retry-After", 5))
                    logger.warning(f"Rate limited. Waiting {retry_after}s...")
                    await asyncio.sleep(retry_after)
                    return await self.fetch_offers(page, limit)

                response.raise_for_status()
                data = response.json()
                logger.info(f"Got {len(data.get('values', []))} offer from page {page}")
                return data.get("values", [])

            except httpx.HTTPStatusError as e:
                logger.error(f"HTTP error fetching page {page}: {e}")
                return []
            except httpx.RequestError as e:
                logger.error(f"Network error fetching page {page}: {e}")
                return []

    async def fetch_all_offers(self, max_pages: int = 10, page_size: int = 50) -> list[dict]:
        """
        Fetch multiple pages of offers with 1 second sleep between each.
        max_pages=10, page_size=50 means up to 500 offers per ingestion run.
        A larger page_size is required to reach non-French EU offers in the API ordering.
        """
        all_offers = []

        for page in range(0, max_pages):
            offers = await self.fetch_offers(page=page, limit=page_size)

            if not offers:
                logger.info(f"No more offers at page {page}. Stopping.")
                break

            all_offers.extend(offers)
            logger.info(f"Total fetched so far: {len(all_offers)}")

            await asyncio.sleep(self.SLEEP)

        logger.info(f"Fetch complete. Total raw offers: {len(all_offers)}")
        return all_offers


if __name__ == "__main__":

    async def test():
        client = WeLoveDevsClient()
        offers = await client.fetch_offers(page=0, limit=10)
        print(f"Fetched {len(offers)} offers")
        if offers:
            print("First offers keys:", list(offers[0].keys()))
        # else:
        #     print("Raw response:", await client._debug_response())

    asyncio.run(test())
