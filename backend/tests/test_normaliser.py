import pytest

from app.services.ingestion.geo_filter import filter_eu_offers, is_eu_offer
from app.services.ingestion.normaliser import normalise_offer, normalise_offers


# sample raw offer from France (EU)
RAW_OFFER_FR = {
    "id": "fr-001",
    "title": "Backend Developer",
    "formattedPlaces": ["Paris, France"],
    "contractTypes": ["permanent"],
    "details": {
        "remotePolicy": {"frequency": "hybrid"},
        "salary": {"min": 45, "max": 60, "currency": "EUR"},
        "requiredExperience": 3.0,
    },
    "skillsList": [{"name": "Python"}, {"name": "FastAPI"}],
    "smallCompany": {"companyName": "Acme Corp"},
    "descriptionPreview": "Great job in **Paris**.",
    "publishDate": 1776068654530000,
    "lastUpdate": 1776068654530000,
    "status": "JOB_PUBLISHED",
}

# sample offer from the UK (still in EU_COUNTRIES list → GB)
RAW_OFFER_UK = {
    "id": "uk-001",
    "title": "Data Engineer",
    "formattedPlaces": ["London, United Kingdom"],
    "contractTypes": ["permanent"],
    "details": {
        "remotePolicy": {"frequency": "no"},
        "salary": {"min": 50, "max": 70, "currency": "GBP"},
        "requiredExperience": 2.0,
    },
    "skillsList": [{"name": "Spark"}, {"name": "Kafka"}],
    "smallCompany": {"companyName": "UK Tech Ltd"},
    "descriptionPreview": "London office role.",
    "publishDate": None,
    "lastUpdate": None,
    "status": "JOB_PUBLISHED",
}

# offer from outside EU (USA)
RAW_OFFER_NON_EU = {
    "id": "us-001",
    "title": "SRE",
    "formattedPlaces": ["New York, United States"],
    "contractTypes": ["permanent"],
    "details": {},
    "skillsList": [],
    "smallCompany": {"companyName": "Big Corp"},
    "descriptionPreview": "",
    "publishDate": None,
    "lastUpdate": None,
    "status": "JOB_PUBLISHED",
}

# fully remote offer with no country
RAW_OFFER_REMOTE = {
    "id": "remote-001",
    "title": "Remote Dev",
    "formattedPlaces": ["Remote"],
    "contractTypes": ["freelance"],
    "details": {
        "remotePolicy": {"frequency": "full"},
        "salary": {},
        "requiredExperience": None,
    },
    "skillsList": [{"name": "Go"}],
    "smallCompany": {"companyName": "Remote Co"},
    "descriptionPreview": "Fully remote.",
    "publishDate": None,
    "lastUpdate": None,
    "status": "JOB_PUBLISHED",
}


# geo_filter tests

def test_is_eu_offer_france():
    assert is_eu_offer(RAW_OFFER_FR) is True


def test_is_eu_offer_uk():
    assert is_eu_offer(RAW_OFFER_UK) is True


def test_is_eu_offer_non_eu():
    assert is_eu_offer(RAW_OFFER_NON_EU) is False


def test_is_eu_offer_remote_no_country():
    assert is_eu_offer(RAW_OFFER_REMOTE) is False


def test_is_eu_offer_empty_places():
    offer = {"id": "x", "title": "Dev", "formattedPlaces": []}
    assert is_eu_offer(offer) is False


def test_filter_eu_offers_counts():
    offers = [RAW_OFFER_FR, RAW_OFFER_UK, RAW_OFFER_NON_EU, RAW_OFFER_REMOTE]
    eu, rejected = filter_eu_offers(offers)
    assert len(eu) == 2
    assert rejected == 2


def test_filter_eu_offers_returns_correct_ids():
    offers = [RAW_OFFER_FR, RAW_OFFER_NON_EU]
    eu, _ = filter_eu_offers(offers)
    assert eu[0]["id"] == "fr-001"


def test_filter_eu_offers_empty_list():
    eu, rejected = filter_eu_offers([])
    assert eu == []
    assert rejected == 0


# normaliser tests

def test_normalise_offer_basic_fields():
    result = normalise_offer(RAW_OFFER_FR)
    assert result is not None
    assert result["title"] == "Backend Developer"
    assert result["external_id"] == "fr-001"
    assert result["source"] == "welovedevs"
    assert result["company_name"] == "Acme Corp"


def test_normalise_offer_location():
    result = normalise_offer(RAW_OFFER_FR)
    assert result["city"] == "Paris"
    assert result["country"] == "FR"


def test_normalise_offer_contract_type():
    result = normalise_offer(RAW_OFFER_FR)
    assert result["contract_type_unified"] == "PERMANENT"
    assert result["contract_type_raw"] == "permanent"


def test_normalise_offer_remote_type():
    result = normalise_offer(RAW_OFFER_FR)
    assert result["remote_type"] == "PARTIAL"


def test_normalise_offer_salary_eur():
    result = normalise_offer(RAW_OFFER_FR)
    assert result["salary_min_eur"] == 45000
    assert result["salary_max_eur"] == 60000
    assert result["original_currency"] == "EUR"


def test_normalise_offer_salary_gbp_converted():
    result = normalise_offer(RAW_OFFER_UK)
    assert result["original_currency"] == "GBP"
    assert result["salary_min_original"] == 50000
    # 50 * 1.17 = 58.5, round() uses banker's rounding → 58, then * 1000
    assert result["salary_min_eur"] == 58000


def test_normalise_offer_tech_stack():
    result = normalise_offer(RAW_OFFER_FR)
    assert "Python" in result["tech_stack"]
    assert "FastAPI" in result["tech_stack"]


def test_normalise_offer_is_active():
    result = normalise_offer(RAW_OFFER_FR)
    assert result["is_active"] is True


def test_normalise_offer_is_active_false():
    offer = {**RAW_OFFER_FR, "status": "CLOSED"}
    result = normalise_offer(offer)
    assert result["is_active"] is False


def test_normalise_offer_description_strips_markdown():
    result = normalise_offer(RAW_OFFER_FR)
    assert "**" not in result["description"]
    assert "Paris" in result["description"]


def test_normalise_offer_experience_years():
    result = normalise_offer(RAW_OFFER_FR)
    assert result["experience_years"] == 3


def test_normalise_offer_posted_at_parsed():
    result = normalise_offer(RAW_OFFER_FR)
    assert result["posted_at"] is not None


def test_normalise_offer_posted_at_none_when_missing():
    result = normalise_offer(RAW_OFFER_UK)
    assert result["posted_at"] is None


def test_normalise_offer_missing_title_returns_none():
    bad = {**RAW_OFFER_FR, "title": ""}
    assert normalise_offer(bad) is None


def test_normalise_offer_missing_id_returns_none():
    bad = {k: v for k, v in RAW_OFFER_FR.items() if k != "id"}
    assert normalise_offer(bad) is None


def test_normalise_offer_freelance_contract():
    result = normalise_offer(RAW_OFFER_REMOTE)
    assert result["contract_type_unified"] == "FREELANCE"


def test_normalise_offer_full_remote():
    result = normalise_offer(RAW_OFFER_REMOTE)
    assert result["remote_type"] == "FULL"


def test_normalise_offer_no_salary():
    result = normalise_offer(RAW_OFFER_REMOTE)
    assert result["salary_min_eur"] is None
    assert result["salary_max_eur"] is None


def test_normalise_offers_filters_invalid():
    bad = {**RAW_OFFER_FR, "title": ""}
    results = normalise_offers([RAW_OFFER_FR, bad])
    assert len(results) == 1


def test_normalise_offers_empty_list():
    assert normalise_offers([]) == []


def test_normalise_offers_all_valid():
    results = normalise_offers([RAW_OFFER_FR, RAW_OFFER_UK])
    assert len(results) == 2
