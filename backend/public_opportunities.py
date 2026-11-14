import html
import json
import logging
import re
import threading
import time
from html.parser import HTMLParser
from urllib.request import Request, urlopen


CACHE_SECONDS = 1800
REMOTE_OK_TIMEOUT_SECONDS = 10
ARBEITNOW_TIMEOUT_SECONDS = 60
THE_MUSE_TIMEOUT_SECONDS = 10
_remote_ok_lock = threading.Lock()
_remote_ok_cache = None
_remote_ok_error = None
_remote_ok_expires_at = 0.0
_the_muse_lock = threading.Lock()
_the_muse_cache = {}
_the_muse_errors = {}
_the_muse_expires_at = {}
_arbeitnow_lock = threading.Lock()
_arbeitnow_cache = None
_arbeitnow_error = None
_arbeitnow_expires_at = 0.0
_arbeitnow_refreshing = False
logger = logging.getLogger(__name__)


class PublicFeedError(RuntimeError):
    pass


class _TextExtractor(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.parts = []

    def handle_data(self, data):
        text = data.strip()
        if text:
            self.parts.append(text)


def _plain_text(value):
    parser = _TextExtractor()
    parser.feed(html.unescape(str(value or "")))
    parser.close()
    return re.sub(r"\s+", " ", " ".join(parser.parts)).strip()


def _passing_years(text):
    patterns = (
        r"\b(?:class|batch)\s*(?:of\s*)?(2025|2026|2027)\b",
        r"\b(?:graduat(?:e|ing|ion)(?:\s+(?:class|year))?"
        r"|pass(?:ing)?[- ]?out(?:\s+year)?|pass(?:ing)?\s+year)"
        r"\s*(?:in|of|year)?\s*(2025|2026|2027)\b",
        r"\b(2025|2026|2027)\s*(?:batch|graduates?|pass(?:ing)?[- ]?outs?)\b",
    )
    years = set()
    for pattern in patterns:
        years.update(re.findall(pattern, text, flags=re.IGNORECASE))
    return sorted(years)


def _fetch_json(url, timeout):
    request = Request(
        url,
        headers={
            "Accept": "application/json",
            "User-Agent": "CareerMate/1.0 opportunity-feed",
        },
    )
    with urlopen(request, timeout=timeout) as response:
        return json.loads(response.read().decode("utf-8"))


def _remote_ok_opportunities():
    response = _fetch_json(
        "https://remoteok.com/api",
        timeout=REMOTE_OK_TIMEOUT_SECONDS,
    )
    if not isinstance(response, list):
        raise ValueError("Remote OK returned an unexpected response.")
    opportunities = []

    for job in response:
        if not isinstance(job, dict) or not job.get("position"):
            continue

        title = str(job.get("position", ""))
        description = _plain_text(job.get("description"))
        tags = job.get("tags") if isinstance(job.get("tags"), list) else []
        is_internship = bool(
            re.search(
                r"\b(?:intern(?:s|ships?)?|co[- ]?op(?:erative)?)\b",
                f"{title} {' '.join(map(str, tags))}",
                flags=re.IGNORECASE,
            )
        )
        source_url = job.get("url")
        if not source_url and job.get("slug"):
            source_url = f"https://remoteok.com/remote-jobs/{job['slug']}"
        if not source_url:
            continue

        years = _passing_years(f"{title} {description}")
        salary_min = job.get("salary_min")
        salary_max = job.get("salary_max")
        salary = None
        if salary_min or salary_max:
            salary = " - ".join(
                f"${int(value):,}" for value in (salary_min, salary_max) if value
            )

        opportunities.append({
            "id": f"remoteok-{job.get('id', source_url)}",
            "company": job.get("company") or "Company not listed",
            "role": title,
            "type": "internship" if is_internship else "job",
            "qualification": "See the original listing for requirements.",
            "passing_year": years,
            "location": job.get("location") or "Remote",
            "salary": salary,
            "skills": [str(tag) for tag in tags if tag],
            "description": description[:4000],
            "apply_url": source_url,
            "source": "Remote OK",
            "external": True,
            "created_at": job.get("date"),
        })

    return opportunities


def _arbeitnow_opportunities():
    response = _fetch_json(
        "https://www.arbeitnow.com/api/job-board-api?search=internship",
        timeout=ARBEITNOW_TIMEOUT_SECONDS,
    )
    if not isinstance(response, dict) or not isinstance(response.get("data"), list):
        raise ValueError("Arbeitnow returned an unexpected response.")
    jobs = response["data"]
    opportunities = []

    for job in jobs:
        if not isinstance(job, dict):
            continue

        title = str(job.get("title", ""))
        tags = job.get("tags") if isinstance(job.get("tags"), list) else []
        job_types = job.get("job_types") if isinstance(job.get("job_types"), list) else []
        description = _plain_text(job.get("description"))
        is_internship = bool(
            re.search(
                r"\b(?:intern(?:s|ships?)?|working student|co[- ]?op(?:erative)?)\b",
                f"{title} {' '.join(map(str, tags))} "
                f"{' '.join(map(str, job_types))}",
                flags=re.IGNORECASE,
            )
        )
        if not is_internship:
            continue

        source_url = job.get("url")
        if not source_url:
            continue

        years = _passing_years(f"{title} {description}")
        location = job.get("location") or "Location not listed"
        if job.get("remote"):
            location = f"Remote - {location}"

        opportunities.append({
            "id": f"arbeitnow-{job.get('slug', source_url)}",
            "company": job.get("company_name") or "Company not listed",
            "role": title,
            "type": "internship" if is_internship else "job",
            "qualification": "See the original listing for requirements.",
            "passing_year": years,
            "location": location,
            "salary": None,
            "skills": [str(tag) for tag in tags if tag],
            "description": description[:4000],
            "apply_url": source_url,
            "source": "Arbeitnow",
            "external": True,
            "created_at": job.get("created_at"),
        })

    return opportunities


def _the_muse_opportunities(opportunity_type):
    level = "Internship" if opportunity_type == "internship" else "Entry%20Level"
    response = _fetch_json(
        f"https://www.themuse.com/api/public/jobs?level={level}&page=0",
        timeout=THE_MUSE_TIMEOUT_SECONDS,
    )
    if not isinstance(response, dict) or not isinstance(response.get("results"), list):
        raise ValueError("The Muse returned an unexpected response.")

    opportunities = []
    for job in response["results"]:
        if not isinstance(job, dict):
            continue

        levels = job.get("levels") if isinstance(job.get("levels"), list) else []
        level_names = [
            str(level.get("name", "")) if isinstance(level, dict) else str(level)
            for level in levels
        ]
        is_internship = any(name.lower() == "internship" for name in level_names)
        if (opportunity_type == "internship") != is_internship:
            continue

        refs = job.get("refs") if isinstance(job.get("refs"), dict) else {}
        source_url = refs.get("landing_page")
        if not source_url:
            continue

        company = job.get("company") if isinstance(job.get("company"), dict) else {}
        locations = job.get("locations") if isinstance(job.get("locations"), list) else []
        location_names = [
            str(location.get("name", "")) if isinstance(location, dict) else str(location)
            for location in locations
        ]
        categories = job.get("categories") if isinstance(job.get("categories"), list) else []
        tags = job.get("tags") if isinstance(job.get("tags"), list) else []
        skills = []
        for item in categories + tags:
            label = item.get("name", "") if isinstance(item, dict) else item
            if label:
                skills.append(str(label))

        title = str(job.get("name", ""))
        description = _plain_text(job.get("contents"))
        opportunities.append({
            "id": f"themuse-{job.get('id', source_url)}",
            "company": company.get("name") or "Company not listed",
            "role": title,
            "type": opportunity_type,
            "qualification": "See the original listing for requirements.",
            "passing_year": _passing_years(f"{title} {description}"),
            "location": ", ".join(filter(None, location_names)) or "Location not listed",
            "salary": None,
            "skills": skills,
            "description": description[:4000],
            "apply_url": source_url,
            "source": "The Muse",
            "external": True,
            "created_at": job.get("publication_date"),
        })

    return opportunities


def _get_remote_ok_feed():
    global _remote_ok_cache, _remote_ok_error, _remote_ok_expires_at

    with _remote_ok_lock:
        if time.monotonic() < _remote_ok_expires_at:
            return _remote_ok_cache or [], _remote_ok_error

        try:
            _remote_ok_cache = _remote_ok_opportunities()
            _remote_ok_error = None
            _remote_ok_expires_at = time.monotonic() + CACHE_SECONDS
        except Exception as exc:
            logger.exception("Could not load Remote OK listings")
            _remote_ok_error = str(exc)
            _remote_ok_expires_at = time.monotonic() + 60

        return _remote_ok_cache or [], _remote_ok_error


def _get_the_muse_feed(opportunity_type):
    with _the_muse_lock:
        now = time.monotonic()
        if now < _the_muse_expires_at.get(opportunity_type, 0):
            return (
                _the_muse_cache.get(opportunity_type, []),
                _the_muse_errors.get(opportunity_type),
            )

        try:
            _the_muse_cache[opportunity_type] = _the_muse_opportunities(opportunity_type)
            _the_muse_errors[opportunity_type] = None
            _the_muse_expires_at[opportunity_type] = time.monotonic() + CACHE_SECONDS
        except Exception as exc:
            logger.exception("Could not load The Muse %s listings", opportunity_type)
            _the_muse_errors[opportunity_type] = str(exc)
            _the_muse_expires_at[opportunity_type] = time.monotonic() + 60

        return (
            _the_muse_cache.get(opportunity_type, []),
            _the_muse_errors.get(opportunity_type),
        )


def _refresh_arbeitnow_feed():
    global _arbeitnow_cache, _arbeitnow_error
    global _arbeitnow_expires_at, _arbeitnow_refreshing

    opportunities = None
    error = None
    try:
        opportunities = _arbeitnow_opportunities()
    except Exception as exc:
        logger.exception("Could not load Arbeitnow listings")
        error = str(exc)
    finally:
        with _arbeitnow_lock:
            if opportunities is not None:
                _arbeitnow_cache = opportunities
            _arbeitnow_error = error
            refresh_after = CACHE_SECONDS if error is None else 60
            _arbeitnow_expires_at = time.monotonic() + refresh_after
            _arbeitnow_refreshing = False


def _start_arbeitnow_refresh():
    global _arbeitnow_error, _arbeitnow_expires_at, _arbeitnow_refreshing

    with _arbeitnow_lock:
        if _arbeitnow_refreshing or time.monotonic() < _arbeitnow_expires_at:
            return
        _arbeitnow_refreshing = True

    thread = threading.Thread(target=_refresh_arbeitnow_feed, daemon=True)
    try:
        thread.start()
    except RuntimeError as exc:
        with _arbeitnow_lock:
            _arbeitnow_error = str(exc)
            _arbeitnow_expires_at = time.monotonic() + 60
            _arbeitnow_refreshing = False


def _unique_opportunities(opportunities):
    unique_opportunities = []
    seen_urls = set()
    for opportunity in opportunities:
        url = opportunity["apply_url"]
        if url not in seen_urls:
            seen_urls.add(url)
            unique_opportunities.append(opportunity)
    return unique_opportunities


def get_public_opportunities(opportunity_type):
    if opportunity_type not in {"job", "internship"}:
        raise ValueError("Opportunity type must be 'job' or 'internship'.")

    remote_ok, remote_ok_error = _get_remote_ok_feed()
    the_muse, the_muse_error = _get_the_muse_feed(opportunity_type)
    _start_arbeitnow_refresh()

    with _arbeitnow_lock:
        arbeitnow = list(_arbeitnow_cache or [])
        arbeitnow_error = _arbeitnow_error
        arbeitnow_refreshing = _arbeitnow_refreshing

    source_errors = []
    if remote_ok_error:
        source_errors.append(f"Remote OK: {remote_ok_error}")
    if the_muse_error:
        source_errors.append(f"The Muse: {the_muse_error}")
    if arbeitnow_error:
        source_errors.append(f"Arbeitnow: {arbeitnow_error}")
    elif arbeitnow_refreshing:
        source_errors.append("Arbeitnow: Feed is loading.")

    if not remote_ok and not the_muse and not arbeitnow and not arbeitnow_refreshing and source_errors:
        raise PublicFeedError("; ".join(source_errors))

    feed = _unique_opportunities(remote_ok + the_muse + arbeitnow)
    opportunities = [
        opportunity.copy()
        for opportunity in feed
        if opportunity["type"] == opportunity_type
    ]
    return {
        "opportunities": opportunities,
        "source_errors": source_errors,
    }
