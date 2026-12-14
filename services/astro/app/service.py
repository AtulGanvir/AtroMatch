"""Compatibility assembly shared by the HTTP layer and tests."""

from __future__ import annotations

from app.engine.ashtakoota import Placement, is_manglik, score_pair
from app.engine.content import date_ideas, moon_mood, star_duo
from app.engine.reasons import explain
from app.engine.tables import NAKSHATRAS, RASHI_NAMES


def identity(moon_lon: float) -> dict[str, object]:
    placement = Placement.from_longitude(moon_lon)
    star = NAKSHATRAS[placement.nakshatra]
    return {
        "vibeTag": star.vibe,
        "vibeBlurb": star.blurb,
        "nakshatra": star.name,
        "nakshatraIndex": placement.nakshatra,
        "pada": placement.pada,
        "rashi": RASHI_NAMES[placement.rashi],
        "rashiIndex": placement.rashi,
        "moonLon": placement.moon_lon,
    }


def manglik_line(a_status: str, b_status: str, a_estimated: bool, b_estimated: bool) -> str:
    a_yes = is_manglik(a_status)
    b_yes = is_manglik(b_status)
    estimated = a_estimated or b_estimated
    suffix = " This reading is estimated, because a birth time is missing." if estimated else ""
    if a_yes and b_yes:
        return "You share the same Mars pattern, which traditionally balances." + suffix
    if a_yes or b_yes:
        return "One of you has a Mars pattern the other does not. You both asked to see this." + suffix
    return "Neither of you has the Mars pattern some families worry about." + suffix


def compatibility(
    a_moon: float,
    b_moon: float,
    a_role: str,
    b_role: str,
    a_manglik: str,
    b_manglik: str,
    a_estimated: bool,
    b_estimated: bool,
) -> dict[str, object]:
    a = Placement.from_longitude(a_moon)
    b = Placement.from_longitude(b_moon)
    score = score_pair(a, b, a_role, b_role)
    report = explain(score)
    report["you"] = identity(a_moon)
    report["them"] = identity(b_moon)
    report["nadiDosha"] = score.nadi_dosha
    report["manglikMismatch"] = is_manglik(a_manglik) != is_manglik(b_manglik)
    report["manglikLine"] = manglik_line(a_manglik, b_manglik, a_estimated, b_estimated)
    top = max(report["kootas"], key=lambda row: (row["points"] / row["max"], -["gana", "nadi", "bhakoot", "maitri", "tara", "yoni", "vashya", "varna"].index(row["key"])))
    report["topKoota"] = top["key"]
    you = report["you"]
    them = report["them"]
    report["story"] = star_duo(str(you["vibeTag"]), str(them["vibeTag"]), str(report["headline"]))
    report["dateIdeas"] = date_ideas(str(you["vibeTag"]), str(them["vibeTag"]), str(report["topKoota"]))
    return report
