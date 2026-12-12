"""Data ingestion pipeline for biodiversity sources.

Sources
-------
* **GBIF** (Global Biodiversity Information Facility) - occurrence records
  via the REST API. Attribution required: "GBIF.org (YYYY) GBIF Occurrence
  Download https://doi.org/..." - we store the dataset DOI/citation with
  each batch.
* **IUCN Red List** - conservation assessments via the species API.
* **FishBase** - life-history traits (diet, reproduction, depth/temp
  tolerance) via the species API.

All fetchers are rate-limited (token bucket) to respect public API
fair-use policies, and every normalized record carries source attribution.
"""
import time
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional, Tuple

import httpx

from app.config import settings

GBIF_OCCURRENCE_URL = "https://api.gbif.org/v1/occurrence/search"
IUCN_API_URL = "https://apiview.dev/api.iucnredlist.org/api/species"
FISHBASE_API_URL = "https://www.fishbase.se/search.php"

USER_AGENT = "AquaPredict/1.0 (research platform; contact: aquapredict@example.org)"


class RateLimiter:
    """Simple token-bucket rate limiter for outbound API calls."""

    def __init__(self, requests_per_second: float) -> None:
        self.interval = 1.0 / max(requests_per_second, 0.01)
        self._last = 0.0

    def wait(self) -> None:
        """Block until a request slot is available."""
        elapsed = time.monotonic() - self._last
        if elapsed < self.interval:
            time.sleep(self.interval - elapsed)
        self._last = time.monotonic()


_gbif_limiter = RateLimiter(settings.INGESTION_RATE_LIMIT_RPS)
_iucn_limiter = RateLimiter(settings.INGESTION_RATE_LIMIT_RPS)
_fishbase_limiter = RateLimiter(settings.INGESTION_RATE_LIMIT_RPS)


# ---------------------------------------------------------------------------
# GBIF
# ---------------------------------------------------------------------------
async def fetch_from_gbif(
    taxon: str,
    bbox: Tuple[float, float, float, float],
    limit: int = 300,
) -> List[Dict[str, Any]]:
    """Fetch occurrence records for a taxon within a bounding box from GBIF.

    Args:
        taxon: scientific name or GBIF taxon key (as string).
        bbox: (west, south, east, north) in decimal degrees.
        limit: maximum records to return (GBIF page size cap is 300/page).

    Returns:
        List of raw GBIF occurrence dictionaries.
    """
    _gbif_limiter.wait()
    params: Dict[str, Any] = {
        "scientificName": taxon,
        "decimalLatitude": f"{bbox[1]},{bbox[3]}",
        "decimalLongitude": f"{bbox[0]},{bbox[2]}",
        "georeferenced": True,
        "limit": min(limit, 300),
    }
    headers = {"User-Agent": USER_AGENT}
    if settings.GBIF_API_KEY:
        headers["Authorization"] = f"OAuth {settings.GBIF_API_KEY}"

    async with httpx.AsyncClient(timeout=settings.INGESTION_TIMEOUT) as client:
        resp = await client.get(GBIF_OCCURRENCE_URL, params=params, headers=headers)
        resp.raise_for_status()
        payload = resp.json()

    results = payload.get("results", [])
    # Attach source attribution to every record (GBIF data policy).
    citation = (
        f"GBIF.org ({datetime.now(timezone.utc).year}) GBIF Occurrence Download "
        f"for taxon '{taxon}'"
    )
    for record in results:
        record["_source_attribution"] = citation
        record["_source"] = "gbif"
    return results


# ---------------------------------------------------------------------------
# IUCN
# ---------------------------------------------------------------------------
async def fetch_from_iucn(species_name: str) -> Optional[Dict[str, Any]]:
    """Fetch the IUCN Red List assessment summary for a species.

    Args:
        species_name: scientific name, e.g. "Thunnus thynnus".

    Returns:
        Assessment dictionary or None if the species is not found.
    """
    _iucn_limiter.wait()
    headers = {"User-Agent": USER_AGENT}
    if settings.IUCN_API_KEY:
        headers["Authorization"] = f"Bearer {settings.IUCN_API_KEY}"

    async with httpx.AsyncClient(timeout=settings.INGESTION_TIMEOUT) as client:
        resp = await client.get(
            IUCN_API_URL,
            params={"name": species_name, "fields": "results"},
            headers=headers,
        )
        if resp.status_code == 404:
            return None
        resp.raise_for_status()
        payload = resp.json()

    results = payload.get("results", [])
    if not results:
        return None
    assessment = results[0]
    assessment["_source"] = "iucn"
    assessment["_source_attribution"] = (
        "IUCN Red List of Threatened Species. Version 2024-1. "
        "www.iucnredlist.org. Downloaded on "
        f"{datetime.now(timezone.utc).strftime('%Y-%m-%d')}."
    )
    return assessment


# ---------------------------------------------------------------------------
# FishBase
# ---------------------------------------------------------------------------
async def fetch_from_fishbase(species_name: str) -> Optional[Dict[str, Any]]:
    """Fetch life-history traits for a species from FishBase.

    FishBase does not offer a JSON API; this uses the species summary page
    and extracts key trait fields. For production, prefer the FishBase
    CSV dumps or the FishBase R package exports.

    Args:
        species_name: scientific name, e.g. "Thunnus thynnus".

    Returns:
        Dictionary of traits or None if not found.
    """
    _fishbase_limiter.wait()
    genus, _, epithet = species_name.partition(" ")
    async with httpx.AsyncClient(timeout=settings.INGESTION_TIMEOUT) as client:
        resp = await client.get(
            FISHBASE_API_URL,
            params={"name": f"{genus} {epithet}", "mode": "species"},
            headers={"User-Agent": USER_AGENT},
        )
        if resp.status_code != 200:
            return None

    text = resp.text
    traits: Dict[str, Any] = {"_source": "fishbase", "_source_attribution": (
        "FishBase. www.fishbase.se. Accessed "
        f"{datetime.now(timezone.utc).strftime('%Y-%m-%d')}."
    )}

    # Lightweight extraction of common trait labels from the summary page.
    for label, key in [
        ("Diet", "diet"),
        ("Reproduction", "reproduction"),
        ("Depth depth range", "depth_range"),
        ("Temp range", "temp_range"),
    ]:
        idx = text.find(label)
        if idx != -1:
            snippet = text[idx : idx + 400]
            # Strip HTML tags crudely.
            import re

            clean = re.sub(r"<[^>]+>", " ", snippet)
            clean = re.sub(r"\s+", " ", clean).strip()
            traits[key] = clean[:300]
    return traits if len(traits) > 1 else None


# ---------------------------------------------------------------------------
# Normalization & validation
# ---------------------------------------------------------------------------
def normalize_record(raw: Dict[str, Any]) -> Dict[str, Any]:
    """Normalize a raw GBIF occurrence into the platform record schema.

    Args:
        raw: a record as returned by :func:`fetch_from_gbif`.

    Returns:
        Dictionary matching the FishOccurrence columns plus species fields.
    """
    return {
        "scientific_name": raw.get("scientificName"),
        "common_name": raw.get("vernacularName"),
        "latitude": raw.get("decimalLatitude"),
        "longitude": raw.get("decimalLongitude"),
        "event_date": raw.get("eventDate"),
        "organism_quantity": raw.get("organismQuantity")
        if isinstance(raw.get("organismQuantity"), int)
        else None,
        "recorded_by": raw.get("recordedBy"),
        "source": raw.get("_source", "unknown"),
        "source_attribution": raw.get("_source_attribution"),
        "family": raw.get("family"),
        "order_name": raw.get("order"),
        "class_name": raw.get("class"),
    }


def validate_record(record: Dict[str, Any]) -> Tuple[bool, List[str]]:
    """Validate a normalized record against platform constraints.

    Args:
        record: output of :func:`normalize_record`.

    Returns:
        Tuple of (is_valid, list_of_error_messages).
    """
    errors: List[str] = []

    if not record.get("scientific_name"):
        errors.append("scientific_name is required")
    lat = record.get("latitude")
    lon = record.get("longitude")
    if lat is None or not (-90 <= float(lat) <= 90):
        errors.append(f"latitude out of range: {lat}")
    if lon is None or not (-180 <= float(lon) <= 180):
        errors.append(f"longitude out of range: {lon}")
    if not record.get("source"):
        errors.append("source attribution is required")
    date_str = record.get("event_date")
    if date_str:
        try:
            datetime.fromisoformat(str(date_str)[:10])
        except ValueError:
            errors.append(f"event_date not ISO-parseable: {date_str}")

    return (len(errors) == 0, errors)