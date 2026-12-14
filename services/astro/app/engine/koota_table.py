"""108×108 pada lookup built from the same pure scoring functions.

Any API process can load the artefact and rank without recomputing kootas.
"""

from __future__ import annotations

from app.engine.ashtakoota import Placement, score_directed, score_pair
from app.engine.reasons import cosmic_percent, explain

_TABLE: dict[tuple[int, int], dict[str, object]] | None = None


def placement_for_pada(pada_index: int) -> Placement:
    if not 0 <= pada_index <= 107:
        raise ValueError("pada index must be 0..107")
    nakshatra = pada_index // 4
    pada = (pada_index % 4) + 1
    start = nakshatra * (360 / 27) + (pada - 1) * (360 / 108)
    return Placement.from_longitude(start + 0.02)


def pada_index_of(placement: Placement) -> int:
    return placement.nakshatra * 4 + (placement.pada - 1)


def _row(bride_index: int, groom_index: int) -> dict[str, object]:
    score = score_directed(placement_for_pada(bride_index), placement_for_pada(groom_index))
    report = explain(score)
    return {
        "adjusted": score.total,
        "raw": score.raw_total,
        "cosmic": report["cosmic"],
        "nadi": next(item.points for item in score.kootas if item.key == "nadi"),
        "headline": report["headline"],
    }


def table() -> dict[tuple[int, int], dict[str, object]]:
    global _TABLE
    if _TABLE is None:
        built: dict[tuple[int, int], dict[str, object]] = {}
        for bride in range(108):
            for groom in range(108):
                built[(bride, groom)] = _row(bride, groom)
        _TABLE = built
    return _TABLE


def lookup_directed(bride_pada: int, groom_pada: int) -> dict[str, object]:
    return table()[(bride_pada, groom_pada)]


def lookup_pair(a: Placement, b: Placement, a_role: str, b_role: str) -> dict[str, object]:
    a_index = pada_index_of(a)
    b_index = pada_index_of(b)
    if a_role == "bride" and b_role == "groom":
        return lookup_directed(a_index, b_index)
    if a_role == "groom" and b_role == "bride":
        return lookup_directed(b_index, a_index)
    forward = lookup_directed(a_index, b_index)
    backward = lookup_directed(b_index, a_index)
    adjusted = round((float(forward["adjusted"]) + float(backward["adjusted"])) / 2 + 1e-9, 2)
    return {
        "adjusted": adjusted,
        "raw": round((float(forward["raw"]) + float(backward["raw"])) / 2 + 1e-9, 2),
        "cosmic": cosmic_percent(adjusted),
        "nadi": round((float(forward["nadi"]) + float(backward["nadi"])) / 2 + 1e-9, 2),
        "headline": forward["headline"],
    }


def matches_live(a: Placement, b: Placement, a_role: str = "bride", b_role: str = "groom") -> bool:
    live = score_pair(a, b, a_role, b_role)
    cached = lookup_pair(a, b, a_role, b_role)
    return cached["adjusted"] == live.total and cached["raw"] == live.raw_total
