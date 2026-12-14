from datetime import datetime
from zoneinfo import ZoneInfo

import pytest
from fastapi.testclient import TestClient

from app.engine.ashtakoota import Placement, score_pair
from app.engine.chart import build_chart
from app.engine.content import date_ideas, moon_mood
from app.engine.copyguard import jargon_hits
from app.engine.ephemeris import moon_on
from app.engine.places import search_places
from app.engine.reasons import explain
from app.engine.tables import NAKSHATRAS
from app.main import app
from app.service import compatibility

def test_primary_copy_has_no_astrology_jargon():
    texts: list[str] = []
    for left in range(27):
        for right in range(27):
            report = explain(score_pair(Placement.from_longitude(left * (360 / 27) + 0.2), Placement.from_longitude(right * (360 / 27) + 0.2)))
            texts.append(str(report["headline"]))
            if report["watchout"]:
                texts.append(str(report["watchout"]))
            for row in report["kootas"]:
                texts.append(str(row["label"]))
            for line in report["cancellations"]:
                texts.append(line)
    for star in NAKSHATRAS:
        texts.append(star.vibe)
        texts.append(star.blurb)
        mood = moon_mood(star.index * (360 / 27) + 0.2, "2026-11-15", "Asia/Kolkata")
        texts.extend([mood["title"], mood["body"], mood["todayVibe"], mood["todayBlurb"]])
    sample = compatibility(10, 220, "groom", "bride", "none", "none", False, False)
    for card in sample["story"]["cards"]:
        texts.extend([card["kicker"], card["title"], card["body"]])
    for idea in sample["dateIdeas"]["ideas"]:
        texts.extend([idea["title"], idea["why"]])
    for vibe in {item.vibe for item in NAKSHATRAS}:
        ideas = date_ideas(vibe, "Calm Soul", "gana")
        for idea in ideas["ideas"]:
            texts.extend([idea["title"], idea["why"]])
    hits = [(text, jargon_hits(text)) for text in texts if jargon_hits(text)]
    assert hits == []


def test_vedic_names_stay_off_the_headline_and_on_the_detail_fields():
    report = compatibility(10, 220, "neutral", "neutral", "none", "partial", True, False)
    assert "Varna" not in report["headline"]
    assert any(row["vedic"] == "Nadi" for row in report["kootas"])
    assert "Mars pattern" in report["manglikLine"]
    assert jargon_hits(report["headline"]) == []


def test_lahiri_moon_on_j2000():
    moment = datetime(2000, 1, 1, tzinfo=ZoneInfo("UTC"))
    moon = moon_on(moment)
    assert moon == pytest.approx(193.440082, abs=0.001)


def test_chart_uses_swiss_files_and_hides_nothing_required():
    chart = build_chart("1996-03-21", "09:15", "exact", 12.9716, 77.5946, "Asia/Kolkata")
    assert chart["ephemeris"] == "swiss"
    assert chart["ayanamsa"] == "lahiri"
    assert chart["vibeTag"]
    assert chart["approximate"] is False
    assert 0 <= chart["nakshatraIndex"] <= 26


def test_unknown_time_does_not_invent_a_rising_sign():
    pending = build_chart("1996-03-21", None, "unknown", 12.9716, 77.5946, "Asia/Kolkata")
    assert pending["needsFollowup"] is True
    assert "lagnaLon" not in pending
    chart = build_chart("1996-03-21", None, "unknown", 12.9716, 77.5946, "Asia/Kolkata", followup="morning")
    assert chart["lagnaLon"] is None
    assert chart["manglikEstimated"] is True
    assert chart["approximate"] is True


def test_place_search_prefers_a_prefix():
    found = search_places("ben")
    assert found[0]["city"] == "Bengaluru"
    assert found[0]["timezone"] == "Asia/Kolkata"


def test_http_requires_the_engine_key_and_returns_a_chart():
    client = TestClient(app)
    denied = client.post(
        "/v1/charts",
        json={
            "date": "1996-03-21",
            "time": "09:15",
            "timePrecision": "exact",
            "latitude": 12.97,
            "longitude": 77.59,
            "timezone": "Asia/Kolkata",
        },
    )
    assert denied.status_code == 401
    allowed = client.post(
        "/v1/charts",
        headers={"X-Astro-Key": "dev-astro-key"},
        json={
            "date": "1996-03-21",
            "time": "09:15",
            "timePrecision": "exact",
            "latitude": 12.97,
            "longitude": 77.59,
            "timezone": "Asia/Kolkata",
        },
    )
    assert allowed.status_code == 200
    assert allowed.json()["ephemeris"] == "swiss"
    health = client.get("/health")
    assert health.json()["status"] == "ok"
