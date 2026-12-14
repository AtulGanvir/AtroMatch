"""Swiss Ephemeris access. Sidereal Lahiri, whole-sign houses from the ascendant."""

from __future__ import annotations

import os
import threading
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo

import swisseph as swe

# The Swiss Ephemeris library keeps process-global file state and is not thread-safe.
_LOCK = threading.RLock()

from app.engine.ashtakoota import manglik_status

_ROOT = Path(__file__).resolve().parents[2]
_DEFAULT_EPHE = _ROOT / "ephe"


def ephemeris_path() -> str:
    return os.environ.get("EPHE_PATH", str(_DEFAULT_EPHE))


def _prepare() -> None:
    swe.set_ephe_path(ephemeris_path())
    swe.set_sid_mode(swe.SIDM_LAHIRI)


def _flags() -> int:
    return swe.FLG_SWIEPH | swe.FLG_SIDEREAL | swe.FLG_SPEED


def julian_day(moment: datetime) -> float:
    utc = moment.astimezone(ZoneInfo("UTC"))
    hour = utc.hour + utc.minute / 60.0 + utc.second / 3600.0 + utc.microsecond / 3_600_000_000.0
    return swe.julday(utc.year, utc.month, utc.day, hour)


def planet_longitude(jd: float, planet: int) -> tuple[float, int]:
    with _LOCK:
        _prepare()
        position, flag = swe.calc_ut(jd, planet, _flags())
        if not (int(flag) & swe.FLG_SWIEPH):
            swe.close()
            _prepare()
            position, flag = swe.calc_ut(jd, planet, _flags())
    if int(flag) < 0:
        raise RuntimeError(f"ephemeris failed for planet {planet}")
    return float(position[0]) % 360.0, int(flag)


def ascendant_longitude(jd: float, latitude: float, longitude: float) -> float | None:
    if not -90.0 <= latitude <= 90.0:
        return None
    try:
        with _LOCK:
            _prepare()
            _cusps, ascmc = swe.houses_ex(jd, latitude, longitude, b"P", swe.FLG_SIDEREAL)
    except swe.Error:
        return None
    value = float(ascmc[0]) % 360.0
    if value != value:  # NaN near the poles
        return None
    return value


def moon_on(moment: datetime) -> float:
    with _LOCK:
        longitude, _flag = planet_longitude(julian_day(moment), swe.MOON)
    return longitude


def chart_bodies(moment: datetime, latitude: float, longitude: float, want_lagna: bool) -> dict[str, float | int | bool | str | None]:
    with _LOCK:
        return _chart_bodies(moment, latitude, longitude, want_lagna)


def _chart_bodies(moment: datetime, latitude: float, longitude: float, want_lagna: bool) -> dict[str, float | int | bool | str | None]:
    jd = julian_day(moment)
    moon, moon_flag = planet_longitude(jd, swe.MOON)
    mars, _mars_flag = planet_longitude(jd, swe.MARS)
    lagna = ascendant_longitude(jd, latitude, longitude) if want_lagna else None
    status, estimated = manglik_status(mars, moon, lagna)
    used_swiss = bool(moon_flag & swe.FLG_SWIEPH)
    return {
        "moonLon": moon,
        "marsLon": mars,
        "lagnaLon": lagna,
        "manglikStatus": status,
        "manglikEstimated": estimated,
        "ephemeris": "swiss" if used_swiss else "moshier",
        "ayanamsa": "lahiri",
    }
