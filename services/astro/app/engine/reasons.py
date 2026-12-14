"""Plain-language reasons. Sanskrit names stay in the vedic fields."""

from __future__ import annotations

import math

from app.engine.ashtakoota import MatchScore
from app.engine.tables import COSMIC_CURVE, HEADLINE_PRIORITY, KOOTA_META, WATCHOUT


def cosmic_percent(guna: float) -> int:
    if guna <= 0:
        return 35
    if guna >= 36:
        return 99
    for index in range(1, len(COSMIC_CURVE)):
        left_g, left_c = COSMIC_CURVE[index - 1]
        right_g, right_c = COSMIC_CURVE[index]
        if guna <= right_g:
            span = (guna - left_g) / (right_g - left_g)
            value = left_c + span * (right_c - left_c)
            return int(math.floor(value + 0.5))
    return 99


def _meta(key: str) -> tuple[str, str, int]:
    for item_key, label, vedic, maximum in KOOTA_META:
        if item_key == key:
            return label, vedic, maximum
    raise KeyError(key)


def strong_phrase(key: str, points: float) -> str:
    if key == "gana" and points >= 6:
        return "Same temperament"
    if key == "gana":
        return "Compatible temperaments"
    return {
        "varna": "Shared values",
        "vashya": "Natural mutual pull",
        "tara": "Good for each other",
        "yoni": "Strong physical chemistry",
        "maitri": "Mindsets in sync",
        "bhakoot": "Deep emotional bond",
        "nadi": "Strong long-term harmony",
    }[key]


def explain(score: MatchScore) -> dict[str, object]:
    by_key = {item.key: item for item in score.kootas}
    ordered = sorted(
        score.kootas,
        key=lambda item: (
            -(item.points / item.maximum),
            -item.maximum,
            HEADLINE_PRIORITY.index(item.key),
        ),
    )
    pool = [item for item in ordered if item.maximum and item.points / item.maximum >= 0.75]
    chosen = pool[:2]
    headline = " · ".join(strong_phrase(item.key, item.points) for item in chosen)

    watchout = None
    if by_key["nadi"].points == 0:
        watchout = WATCHOUT["nadi"]
    elif by_key["bhakoot"].points == 0:
        watchout = WATCHOUT["bhakoot"]
    elif by_key["gana"].points <= 1:
        watchout = WATCHOUT["gana"]
    elif by_key["maitri"].points <= 1:
        watchout = WATCHOUT["maitri"]
    elif by_key["yoni"].points <= 1:
        watchout = WATCHOUT["yoni"]

    rows = []
    for item in ordered:
        label, vedic, _maximum = _meta(item.key)
        rows.append(
            {
                "key": item.key,
                "label": label,
                "vedic": vedic,
                "points": item.points,
                "pointsLabel": format_points(item.points),
                "max": item.maximum,
                "cancelled": item.cancelled,
                "full": item.points == item.maximum,
            }
        )

    cancellations = []
    if by_key["bhakoot"].cancelled:
        cancellations.append("A traditional caution about emotional pace is eased, because your outlooks already agree.")
    if by_key["nadi"].cancelled:
        cancellations.append("A traditional caution about long-term rhythm is eased.")

    return {
        "headline": headline,
        "watchout": watchout,
        "kootas": rows,
        "cancellations": cancellations,
        "rawTotal": score.raw_total,
        "total": score.total,
        "max": 36,
        "cosmic": cosmic_percent(score.total),
    }


def format_points(value: float) -> str:
    if float(value).is_integer():
        return str(int(value))
    return f"{value:.1f}"
