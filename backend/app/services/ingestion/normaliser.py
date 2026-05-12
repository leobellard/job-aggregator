import logging
import re
from datetime import datetime, timezone
import pycountry
from app.core.config import settings

logger = logging.getLogger(__name__)

# ── Contract type mapping ────────────────────────────────────────────
CONTRACT_MAP = {
    "permanent":   "PERMANENT",
    "fixedTerm":   "FIXED_TERM",
    "internship":  "INTERNSHIP",
    "apprentice":  "APPRENTICESHIP",
    "freelance":   "FREELANCE",
    "volunteer":   "FIXED_TERM",
}

# ── Remote type mapping ──────────────────────────────────────────────
REMOTE_MAP = {
    "full":    "FULL",
    "hybrid":  "PARTIAL",
    "no":      "ON_SITE",
    "never":   "ON_SITE",
    "NEVER":   "ON_SITE",
    "REGULARLY": "PARTIAL",
}

# ── Currency symbol → ISO code ───────────────────────────────────────
CURRENCY_SYMBOL_MAP = {
    "€": "EUR",
    "$": "USD",
    "£": "GBP",
    "zł": "PLN",
    "kr": "SEK",   # also NOK/DKK — not perfect but usable
    "Fr": "CHF",
    "Kč": "CZK",
    "lei": "RON",
}


def strip_markdown(text: str) -> str:
    """Remove basic markdown formatting from description text."""
    if not text:
        return ""
    text = re.sub(r'\*\*(.*?)\*\*', r'\1', text)   # **bold**
    text = re.sub(r'\*(.*?)\*', r'\1', text)         # *italic*
    text = re.sub(r'#{1,6}\s*', '', text)            # ### headings
    text = re.sub(r'\[(.*?)\]\(.*?\)', r'\1', text)  # [link](url)
    text = re.sub(r'`{1,3}.*?`{1,3}', '', text)      # `code`
    text = re.sub(r'\n{3,}', '\n\n', text)           # excess newlines
    return text.strip()


def parse_location(formatted_places: list) -> tuple[str, str]:
    """
    Extract city and ISO country code from formattedPlaces.
    e.g. ["Paris, France"] → ("Paris", "FR")
         ["Remote"]        → ("Remote", None)
         []                → ("Unknown", None)
    """
    if not formatted_places:
        return "Unknown", None

    location = formatted_places[0]  # "Paris, France"
    parts = [p.strip() for p in location.split(",")]

    if len(parts) < 2:
        # Only one part — could be "Remote" or a single word
        return parts[0], None

    city = parts[0]
    country_name = parts[-1].strip()  # Last part is the country

    # Look up ISO code using pycountry
    try:
        country = pycountry.countries.search_fuzzy(country_name)
        if country:
            return city, country[0].alpha_2
    except LookupError:
        pass

    logger.debug(f"Could not resolve country: '{country_name}'")
    return city, None


def parse_salary(details: dict) -> dict:
    """
    Extract and normalise salary from the details object.
    Returns dict with min/max in original currency and EUR.
    """
    salary_data = details.get("salary", {}) or {}

    salary_min = salary_data.get("min")
    salary_max = salary_data.get("max") or salary_data.get("maxPerYear")

    # Get currency — can be in details.salary.currency or details.currency
    raw_currency = (
        salary_data.get("currency")
        or details.get("currency")
        or "EUR"
    )

    # Normalise currency symbol → ISO code
    iso_currency = CURRENCY_SYMBOL_MAP.get(raw_currency, raw_currency)
    if len(iso_currency) != 3:
        iso_currency = "EUR"  # fallback

    # Convert to EUR if needed
    exchange_rates = settings.exchange_rates  # {'GBP': 1.17, 'PLN': 0.23, ...}
    rate = exchange_rates.get(iso_currency, 1.0)  # EUR rate = 1.0

    salary_min_eur = round(salary_min * rate) if salary_min else None
    salary_max_eur = round(salary_max * rate) if salary_max else None

    # WeLoveDevs salary is in thousands (50 = 50k/year)
    # Multiply by 1000 to store as actual amount
    return {
        "salary_min_original": int(salary_min * 1000) if salary_min else None,
        "salary_max_original": int(salary_max * 1000) if salary_max else None,
        "original_currency":   iso_currency,
        "salary_min_eur":      int(salary_min_eur * 1000) if salary_min_eur else None,
        "salary_max_eur":      int(salary_max_eur * 1000) if salary_max_eur else None,
    }


def parse_timestamp(microseconds: int | None) -> datetime | None:
    """
    WeLoveDevs timestamps are in MICROseconds (16 digits).
    Convert to a proper UTC datetime.
    e.g. 1776068654530000 → datetime(2026, 4, 11, ...)
    """
    if not microseconds:
        return None
    try:
        seconds = microseconds / 1_000_000
        return datetime.fromtimestamp(seconds, tz=timezone.utc)
    except (ValueError, OSError):
        return None


def normalise_offer(raw: dict) -> dict | None:
    """
    Transform one raw WeLoveDevs offer dict into our clean normalised format.
    Returns None if the offer should be skipped (missing critical fields).
    """
    # ── Required fields — skip offer if missing ──────────────────────
    title = (raw.get("title") or "").strip()
    offer_id = raw.get("id") or raw.get("objectID")

    if not title or not offer_id:
        logger.warning(f"Skipping offer — missing title or id: {raw.get('id')}")
        return None

    details = raw.get("details") or {}

    # ── Location ─────────────────────────────────────────────────────
    formatted_places = raw.get("formattedPlaces") or []
    city, country_code = parse_location(formatted_places)
    location_display = formatted_places[0] if formatted_places else "Unknown"

    # ── Contract type ─────────────────────────────────────────────────
    contract_types_raw = raw.get("contractTypes") or []
    contract_raw = contract_types_raw[0] if contract_types_raw else "unknown"
    contract_unified = CONTRACT_MAP.get(contract_raw, "PERMANENT")

    # ── Remote type ──────────────────────────────────────────────────
    remote_policy = details.get("remotePolicy") or {}
    remote_freq = (
        remote_policy.get("frequency")
        or details.get("acceptRemote")
        or "no"
    )
    remote_type = REMOTE_MAP.get(remote_freq, "ON_SITE")

    # ── Salary ───────────────────────────────────────────────────────
    salary = parse_salary(details)

    # ── Tech stack ───────────────────────────────────────────────────
    skills_list = raw.get("skillsList") or []
    tech_stack = [s["name"] for s in skills_list if s.get("name")]

    # ── Company ──────────────────────────────────────────────────────
    small_company = raw.get("smallCompany") or {}
    company_name = small_company.get("companyName", "Unknown")

    # ── Dates ────────────────────────────────────────────────────────
    posted_at = parse_timestamp(raw.get("publishDate"))
    updated_at = parse_timestamp(raw.get("lastUpdate"))

    # ── Description ──────────────────────────────────────────────────
    description = strip_markdown(
        raw.get("descriptionPreview") or raw.get("description") or ""
    )

    # ── Experience ───────────────────────────────────────────────────
    experience = details.get("requiredExperience")
    if isinstance(experience, float):
        experience = int(experience)

    return {
        # Identity
        "external_id":            offer_id,
        "source":                 "welovedevs",

        # Core fields
        "title":                  title,
        "description":            description,
        "company_name":           company_name,

        # Location
        "city":                   city,
        "country":                country_code,
        "location_display":       location_display,

        # Contract & remote
        "contract_type_raw":      contract_raw,
        "contract_type_unified":  contract_unified,
        "remote_type":            remote_type,

        # Salary
        **salary,

        # Experience & skills
        "experience_years":       experience,
        "tech_stack":             tech_stack,

        # Dates
        "posted_at":              posted_at,
        "updated_at":             updated_at,

        # AI fields — filled later by Leo's pipeline
        "ai_summary":             None,

        # Status
        "is_active":              raw.get("status") == "JOB_PUBLISHED",
        "is_duplicate":           False,
        "eu_work_permit_required": None,
    }


def normalise_offers(raw_offers: list[dict]) -> list[dict]:
    """
    Normalise a list of raw offers. Skips None results (invalid offers).
    Returns only valid normalised offers.
    """
    results = []
    for raw in raw_offers:
        normalised = normalise_offer(raw)
        if normalised:
            results.append(normalised)

    logger.info(f"Normalised {len(results)}/{len(raw_offers)} offers successfully")
    return results


# ── Quick test ───────────────────────────────────────────────────────
if __name__ == "__main__":
    import asyncio
    from app.services.ingestion.welovedevs import WeLoveDevsClient
    from app.services.ingestion.geo_filter import filter_eu_offers

    async def test():
        client = WeLoveDevsClient()
        raw_offers = await client.fetch_offers(page=0, limit=5)
        print(f"\n--- Raw: {len(raw_offers)} offers ---")

        eu_offers, rejected = filter_eu_offers(raw_offers)
        print(f"--- After EU filter: {len(eu_offers)} kept, {rejected} rejected ---")

        normalised = normalise_offers(eu_offers)
        print(f"--- After normalisation: {len(normalised)} valid ---\n")

        if normalised:
            first = normalised[0]
            print("Sample normalised offer:")
            print(f"  title:        {first['title']}")
            print(f"  company:      {first['company_name']}")
            print(f"  location:     {first['city']}, {first['country']}")
            print(f"  contract:     {first['contract_type_unified']}")
            print(f"  remote:       {first['remote_type']}")
            print(f"  salary:       {first['salary_min_eur']}–{first['salary_max_eur']} EUR/year")
            print(f"  tech_stack:   {first['tech_stack']}")
            print(f"  posted_at:    {first['posted_at']}")

    asyncio.run(test())