"""Birth input to a stored chart. Exact, windowed, and unknown times."""

from __future__ import annotations

from datetime import datetime, timedelta
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

from app.engine.ashtakoota import Placement
from app.engine.ephemeris import chart_bodies, moon_on
from app.engine.tables import NAKSHATRAS, RASHI_NAMES

WINDOWS = {
    "morning": (6, 0, 12, 0),
    "afternoon": (12, 0, 17, 0),
    "evening": (17, 0, 21, 0),
    "night": (21, 0, 6, 0),
}


class BirthInputError(ValueError):
    def __init__(self, code: str, message: str) -> None:
        super().__init__(message)
        self.code = code
        self.message = message


def _zone(name: str) -> ZoneInfo:
    try:
        return ZoneInfo(name)
    except ZoneInfoNotFoundError as exc:
        raise BirthInputError("invalid_timezone", "That timezone is not recognised.") from exc


def _on(date_text: str, hour: int, minute: int, zone: ZoneInfo) -> datetime:
    year, month, day = (int(part) for part in date_text.split("-"))
    if year < 1920 or year > datetime.now(zone).year:
        raise BirthInputError("invalid_date", "Birth year must be between 1920 and this year.")
    try:
        return datetime(year, month, day, hour, minute, tzinfo=zone)
    except ValueError as exc:
        raise BirthInputError("invalid_date", "That date does not exist.") from exc


def _dominant_moment(start: datetime, end: datetime) -> datetime:
    counts: dict[int, int] = {}
    cursor = start
    while cursor <= end:
        counts[Placement.from_longitude(moon_on(cursor)).nakshatra] = counts.get(
            Placement.from_longitude(moon_on(cursor)).nakshatra, 0
        ) + 1
        cursor += timedelta(hours=1)
    winner = max(counts, key=lambda key: counts[key])
    cursor = start
    while cursor <= end:
        if Placement.from_longitude(moon_on(cursor)).nakshatra == winner:
            return cursor
        cursor += timedelta(hours=1)
    return start


def _span_changes(start: datetime, end: datetime) -> bool:
    if end <= start:
        end = end + timedelta(days=1)
    first = Placement.from_longitude(moon_on(start)).nakshatra
    last = Placement.from_longitude(moon_on(end)).nakshatra
    return first != last


def build_chart(
    date_text: str,
    time_text: str | None,
    precision: str,
    latitude: float,
    longitude: float,
    timezone: str,
    followup: str | None = None,
) -> dict[str, object]:
    if not -90 <= latitude <= 90 or not -180 <= longitude <= 180:
        raise BirthInputError("invalid_place", "Latitude or longitude is out of range.")
    zone = _zone(timezone)
    want_lagna = precision == "exact"
    approximate = False

    if precision == "exact":
        if not time_text or ":" not in time_text:
            raise BirthInputError("invalid_time", "An exact birth needs a time like 14:30.")
        hour_text, minute_text = time_text.split(":", 1)
        moment = _on(date_text, int(hour_text), int(minute_text), zone)
    elif precision in WINDOWS:
        start_h, start_m, end_h, end_m = WINDOWS[precision]
        start = _on(date_text, start_h, start_m, zone)
        end = _on(date_text, end_h, end_m, zone)
        if precision == "night":
            end = end + timedelta(days=1)
        approximate = _span_changes(start, end)
        moment = start + (end - start) / 2
    elif precision == "unknown":
        start = _on(date_text, 0, 0, zone)
        end = start + timedelta(days=1) - timedelta(minutes=1)
        changed = _span_changes(start, end)
        if changed and followup is None:
            return {
                "needsFollowup": True,
                "question": "Were you born closer to morning or evening?",
                "options": ["morning", "evening"],
            }
        if followup == "morning":
            moment = _on(date_text, 9, 0, zone)
        elif followup == "evening":
            moment = _on(date_text, 19, 0, zone)
        else:
            moment = _dominant_moment(start, end)
        approximate = changed or followup is not None
        want_lagna = False
    else:
        raise BirthInputError("invalid_precision", "Time precision must be exact, a part of day, or unknown.")

    bodies = chart_bodies(moment, latitude, longitude, want_lagna)
    placement = Placement.from_longitude(float(bodies["moonLon"]))
    star = NAKSHATRAS[placement.nakshatra]
    return {
        **bodies,
        "nakshatraIndex": placement.nakshatra,
        "nakshatra": star.name,
        "pada": placement.pada,
        "rashiIndex": placement.rashi,
        "rashi": RASHI_NAMES[placement.rashi],
        "vibeTag": star.vibe,
        "vibeBlurb": star.blurb,
        "timePrecision": precision,
        "approximate": approximate,
        "computedAt": moment.astimezone(ZoneInfo("UTC")).isoformat(),
    }
