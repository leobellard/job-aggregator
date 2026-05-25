import logging

import pycountry

from app.core.config import settings

logger = logging.getLogger(__name__)

EU_COUNTRIES = set(settings.eu_countries_list)

# WeLoveDevs API returns country names in French — pycountry only handles English
FRENCH_COUNTRY_MAP: dict[str, str] = {
    "Allemagne": "DE",
    "Autriche": "AT",
    "Belgique": "BE",
    "Bulgarie": "BG",
    "Chypre": "CY",
    "Croatie": "HR",
    "Danemark": "DK",
    "Espagne": "ES",
    "Estonie": "EE",
    "Finlande": "FI",
    "France": "FR",
    "Grèce": "GR",
    "Hongrie": "HU",
    "Irlande": "IE",
    "Italie": "IT",
    "Lettonie": "LV",
    "Lituanie": "LT",
    "Luxembourg": "LU",
    "Malte": "MT",
    "Norvège": "NO",
    "Pays-Bas": "NL",
    "Pologne": "PL",
    "Portugal": "PT",
    "République tchèque": "CZ",
    "Roumanie": "RO",
    "Royaume-Uni": "GB",
    "Slovaquie": "SK",
    "Slovénie": "SI",
    "Suède": "SE",
    "Suisse": "CH",
    "Tchéquie": "CZ",
}


def extract_country_code(formatted_places: list) -> str | None:
    """
    Extract ISO country code from formattedPlaces.
    e.g. ["Paris, France"] → "FR"
         ["Remote"]        → None
         []                → None
    """
    if not formatted_places:
        return None

    location = formatted_places[0]  # "Paris, France"
    parts = [p.strip() for p in location.split(",")]

    if len(parts) < 2:
        return None

    country_name = parts[-1].strip()

    if country_name in FRENCH_COUNTRY_MAP:
        return FRENCH_COUNTRY_MAP[country_name]

    try:
        matches = pycountry.countries.search_fuzzy(country_name)
        if matches:
            return matches[0].alpha_2
    except LookupError:
        pass

    return None


def is_eu_offer(offer: dict) -> bool:
    """
    Returns True if the offer is located in one of the 18 EU countries.
    Uses formattedPlaces from the WeLoveDevs API response.
    """
    formatted_places = offer.get("formattedPlaces") or []
    country_code = extract_country_code(formatted_places)

    if country_code and country_code in EU_COUNTRIES:
        return True

    logger.debug(f"Rejected '{offer.get('title', '?')}' " f"— location: {formatted_places}")
    return False


def filter_eu_offers(offers: list[dict]) -> tuple[list[dict], int]:
    """
    Filter a list of raw offers to EU only.
    Returns (eu_offers, rejected_count).
    """
    eu_offers = [o for o in offers if is_eu_offer(o)]
    rejected = len(offers) - len(eu_offers)

    logger.info(f"Geo-filter: {len(eu_offers)} EU offers kept, " f"{rejected} rejected")
    return eu_offers, rejected
