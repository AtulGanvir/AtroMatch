"""Words that must not appear on primary surfaces."""

from __future__ import annotations

import re

BANNED = (
    "kundli",
    "kundali",
    "guna",
    "gunas",
    "koota",
    "kootas",
    "nakshatra",
    "rashi",
    "rashis",
    "manglik",
    "mangal",
    "dosha",
    "lagna",
    "ayanamsa",
    "varna",
    "vashya",
    "tara",
    "yoni",
    "graha",
    "maitri",
    "gana",
    "bhakoot",
    "nadi",
    "dasha",
    "navamsa",
    "ashtakoot",
    "ashtakoota",
)

PATTERN = re.compile(r"\b(" + "|".join(BANNED) + r")\b", re.IGNORECASE)


def jargon_hits(text: str) -> list[str]:
    return [match.group(0) for match in PATTERN.finditer(text)]
