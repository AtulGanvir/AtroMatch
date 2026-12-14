"""Verbatim vectors from docs/matching/golden-test-cases.md."""

from app.engine.ashtakoota import Placement, manglik_status, score_pair
from app.engine.reasons import cosmic_percent

NAKSHATRA = {
    "Ashwini": 0,
    "Bharani": 1,
    "Krittika": 2,
    "Rohini": 3,
    "Mrigashira": 4,
    "Ardra": 5,
    "Punarvasu": 6,
    "Pushya": 7,
    "Ashlesha": 8,
    "Magha": 9,
    "Purva Phalguni": 10,
    "Uttara Phalguni": 11,
    "Hasta": 12,
    "Chitra": 13,
    "Swati": 14,
    "Vishakha": 15,
    "Anuradha": 16,
    "Jyeshtha": 17,
    "Mula": 18,
    "Purva Ashadha": 19,
    "Uttara Ashadha": 20,
    "Shravana": 21,
    "Dhanishta": 22,
    "Shatabhisha": 23,
    "Purva Bhadrapada": 24,
    "Uttara Bhadrapada": 25,
    "Revati": 26,
}
SIGNS = {
    "Aries": 10.0,
    "Taurus": 40.0,
    "Gemini": 70.0,
    "Cancer": 100.0,
    "Leo": 130.0,
    "Virgo": 160.0,
    "Libra": 190.0,
    "Scorpio": 220.0,
    "Sagittarius": 250.0,
    "Capricorn": 280.0,
    "Aquarius": 310.0,
    "Pisces": 340.0,
}

DIRECTED = [
    ("Mrigashira", 1, "Chitra", 1, [1, 1, 3.0, 2, 5, 1, 0, 0], 13.0, 20.0, 65),
    ("Rohini", 2, "Hasta", 2, [1, 1, 3.0, 1, 5, 5, 0, 8], 24.0, 31.0, 90),
    ("Ashwini", 1, "Ashwini", 1, [1, 2, 3.0, 4, 5, 6, 7, 0], 28.0, 28.0, 84),
    ("Uttara Bhadrapada", 1, "Shravana", 1, [0, 2, 1.5, 2, 3, 5, 7, 8], 28.5, 28.5, 85),
    ("Magha", 1, "Krittika", 2, [0, 0, 1.5, 1, 0, 6, 7, 0], 15.5, 15.5, 57),
    ("Anuradha", 1, "Jyeshtha", 2, [1, 2, 3.0, 4, 5, 1, 7, 8], 31.0, 31.0, 90),
    ("Ardra", 1, "Mula", 1, [1, 2, 1.5, 4, 0.5, 0, 7, 0], 16.0, 16.0, 57),
    ("Revati", 4, "Uttara Ashadha", 3, [0, 2, 1.5, 2, 3, 6, 7, 0], 21.5, 21.5, 69),
    ("Krittika", 1, "Krittika", 2, [0, 2, 3.0, 4, 3, 6, 0, 0], 18.0, 26.0, 80),
    ("Chitra", 2, "Chitra", 3, [0, 2, 3.0, 4, 5, 6, 0, 0], 20.0, 35.0, 97),
    ("Pushya", 1, "Ashlesha", 1, [1, 2, 3.0, 2, 5, 1, 7, 8], 29.0, 29.0, 86),
]
SYMMETRIC = [
    ("Uttara Bhadrapada", 1, "Shravana", 1, [0.5, 2, 1.5, 2, 3, 5.5, 7, 8], 29.5, 29.5, 87),
    ("Anuradha", 1, "Jyeshtha", 2, [1, 2, 3, 4, 5, 1, 7, 8], 31, 31, 90),
    ("Mrigashira", 1, "Chitra", 1, [1, 1, 3, 2, 5, 1, 0, 0], 13, 20, 65),
]
CURVE = [35, 38, 41, 43, 46, 49, 52, 54, 57, 60, 65, 70, 75, 80, 84, 88, 92, 96, 99]
KEYS = ["varna", "vashya", "tara", "yoni", "maitri", "gana", "bhakoot", "nadi"]


def place(name: str, pada: int) -> Placement:
    start = NAKSHATRA[name] * (360 / 27) + (pada - 1) * (360 / 108)
    return Placement.from_longitude(start + 0.05)


def test_directed_golden_cases():
    for bride, bride_pada, groom, groom_pada, scores, raw, adjusted, cosmic in DIRECTED:
        result = score_pair(place(bride, bride_pada), place(groom, groom_pada), "bride", "groom")
        actual = [next(item.raw_points for item in result.kootas if item.key == key) for key in KEYS]
        assert actual == scores, (bride, groom, actual, scores)
        assert result.raw_total == raw
        assert result.total == adjusted
        assert cosmic_percent(result.total) == cosmic


def test_symmetric_golden_cases():
    for left, left_pada, right, right_pada, scores, raw, adjusted, cosmic in SYMMETRIC:
        result = score_pair(place(left, left_pada), place(right, right_pada), "neutral", "neutral")
        actual = [next(item.raw_points for item in result.kootas if item.key == key) for key in KEYS]
        assert actual == scores, (left, right, actual, scores)
        assert result.raw_total == raw
        assert result.total == adjusted
        assert cosmic_percent(result.total) == cosmic


def test_cosmic_curve_spot_checks():
    for total, expected in zip(range(0, 37, 2), CURVE):
        assert cosmic_percent(total) == expected


def test_manglik_golden_cases():
    assert manglik_status(SIGNS["Cancer"], SIGNS["Leo"], SIGNS["Aries"]) == ("full", False)
    assert manglik_status(SIGNS["Gemini"], SIGNS["Cancer"], SIGNS["Aries"]) == ("partial", False)
    assert manglik_status(SIGNS["Libra"], SIGNS["Taurus"], None) == ("none", True)
    assert manglik_status(SIGNS["Aries"], SIGNS["Virgo"], SIGNS["Libra"]) == ("full", False)
    assert manglik_status(SIGNS["Taurus"], SIGNS["Gemini"], SIGNS["Taurus"]) == ("full", False)
    assert manglik_status(SIGNS["Virgo"], SIGNS["Aries"], SIGNS["Leo"]) == ("partial", False)
