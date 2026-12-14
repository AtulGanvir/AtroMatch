"""HTTP surface for the chart engine. Birth data is computed and not stored."""

from __future__ import annotations

from typing import Literal

from fastapi import FastAPI, Header, HTTPException, Query
from pydantic import BaseModel, Field

from app.engine.chart import BirthInputError, build_chart
from app.engine.koota_table import table as koota_table
from app.engine.content import moon_mood
from app.engine.places import search_places
from app.service import compatibility
from app.settings import api_key

app = FastAPI(title="Astro Match chart engine", version="0.1.0")

Role = Literal["groom", "bride", "neutral"]
Precision = Literal["exact", "morning", "afternoon", "evening", "night", "unknown"]
Manglik = Literal["none", "partial", "full", "cancelled"]


class BirthIn(BaseModel):
    date: str = Field(pattern=r"^\d{4}-\d{2}-\d{2}$")
    time: str | None = Field(default=None, pattern=r"^\d{2}:\d{2}$")
    timePrecision: Precision
    latitude: float
    longitude: float
    timezone: str
    followup: Literal["morning", "evening", "skip"] | None = None


class PersonIn(BaseModel):
    moonLon: float
    role: Role = "neutral"
    manglikStatus: Manglik = "none"
    manglikEstimated: bool = False


class PairIn(BaseModel):
    a: PersonIn
    b: PersonIn


class BatchPerson(PersonIn):
    id: str


class BatchIn(BaseModel):
    self: PersonIn
    others: list[BatchPerson] = Field(max_length=500)


class MoodIn(BaseModel):
    moonLon: float
    on: str = Field(pattern=r"^\d{4}-\d{2}-\d{2}$")
    timezone: str


def _auth(header: str | None) -> None:
    if header != api_key():
        raise HTTPException(status_code=401, detail={"code": "unauthorized", "message": "Missing engine key."})


def _pair(body: PairIn) -> dict[str, object]:
    roles = {body.a.role, body.b.role}
    if roles not in ({"groom", "bride"}, {"neutral"}):
        raise HTTPException(
            status_code=422,
            detail={"code": "invalid_roles", "message": "Roles must be groom and bride, or both neutral."},
        )
    return compatibility(
        body.a.moonLon,
        body.b.moonLon,
        body.a.role,
        body.b.role,
        body.a.manglikStatus,
        body.b.manglikStatus,
        body.a.manglikEstimated,
        body.b.manglikEstimated,
    )


@app.get("/v1/koota-table")
def koota(x_astro_key: str | None = Header(default=None)) -> dict[str, object]:
    _auth(x_astro_key)
    rows = [{"b": bride, "g": groom, **row} for (bride, groom), row in koota_table().items()]
    return {"count": len(rows), "rows": rows}


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/v1/charts")
def charts(body: BirthIn, x_astro_key: str | None = Header(default=None)) -> dict[str, object]:
    _auth(x_astro_key)
    try:
        return build_chart(
            body.date,
            body.time,
            body.timePrecision,
            body.latitude,
            body.longitude,
            body.timezone,
            body.followup,
        )
    except BirthInputError as exc:
        raise HTTPException(status_code=422, detail={"code": exc.code, "message": exc.message}) from exc


@app.post("/v1/compatibility")
def pair(body: PairIn, x_astro_key: str | None = Header(default=None)) -> dict[str, object]:
    _auth(x_astro_key)
    return _pair(body)


@app.post("/v1/compatibility/batch")
def batch(body: BatchIn, x_astro_key: str | None = Header(default=None)) -> dict[str, object]:
    _auth(x_astro_key)
    results = []
    for other in body.others:
        report = _pair(PairIn(a=body.self, b=other))
        results.append({"id": other.id, "total": report["total"], "cosmic": report["cosmic"], "headline": report["headline"], "nadiDosha": report["nadiDosha"], "manglikMismatch": report["manglikMismatch"], "topKoota": report["topKoota"]})
    return {"results": results}


@app.post("/v1/mood")
def mood(body: MoodIn, x_astro_key: str | None = Header(default=None)) -> dict[str, str]:
    _auth(x_astro_key)
    try:
        return moon_mood(body.moonLon, body.on, body.timezone)
    except Exception as exc:
        raise HTTPException(status_code=422, detail={"code": "invalid_mood", "message": "Could not read that day."}) from exc


@app.get("/v1/places")
def places(q: str = Query(min_length=0, max_length=80), x_astro_key: str | None = Header(default=None)) -> dict[str, object]:
    _auth(x_astro_key)
    return {"places": search_places(q)}
