"""Ashtakoota scoring.

Tara uses both directions for every match: 3 when both are auspicious, 1.5 when
one is, 0 when neither. That is the published rule, and it is also what
averaging the two gendered directions produces, so same-gender matches do not
need a second Tara formula.

Varna is directional. A man matched with a woman uses the traditional
groom-versus-bride comparison. Every other pairing averages both directions.
"""

from __future__ import annotations

from dataclasses import dataclass

from app.engine.tables import (
    MANGLIK_HOUSES,
    NAKSHATRAS,
    RASHI_LORDS,
    VARNA_BY_RASHI,
    VARNA_RANK,
    gana_points,
    nakshatra_index,
    pada_number,
    rashi_index,
    relation,
    vashya_of,
    vashya_points,
    yoni_points,
)


@dataclass(frozen=True)
class Placement:
    moon_lon: float
    nakshatra: int
    pada: int
    rashi: int

    @staticmethod
    def from_longitude(moon_lon: float) -> Placement:
        return Placement(
            moon_lon=moon_lon % 360.0,
            nakshatra=nakshatra_index(moon_lon),
            pada=pada_number(moon_lon),
            rashi=rashi_index(moon_lon),
        )


@dataclass(frozen=True)
class KootaScore:
    key: str
    points: float
    maximum: float
    cancelled: bool = False
    raw: float | None = None

    @property
    def raw_points(self) -> float:
        return self.points if self.raw is None else self.raw


def tara_remainder(from_index: int, to_index: int) -> int:
    count = ((to_index - from_index) % 27) + 1
    return count % 9


def tara_auspicious(remainder: int) -> bool:
    return remainder not in (3, 5, 7)


def score_tara(a: Placement, b: Placement) -> float:
    forward = tara_auspicious(tara_remainder(a.nakshatra, b.nakshatra))
    backward = tara_auspicious(tara_remainder(b.nakshatra, a.nakshatra))
    if forward and backward:
        return 3.0
    if forward or backward:
        return 1.5
    return 0.0


def score_varna(bride: Placement, groom: Placement) -> float:
    rank_bride = VARNA_RANK[VARNA_BY_RASHI[bride.rashi]]
    rank_groom = VARNA_RANK[VARNA_BY_RASHI[groom.rashi]]
    return 1.0 if rank_groom >= rank_bride else 0.0


def score_vashya(bride: Placement, groom: Placement) -> float:
    return vashya_points(vashya_of(groom.moon_lon), vashya_of(bride.moon_lon))


def score_yoni(a: Placement, b: Placement) -> float:
    return float(yoni_points(NAKSHATRAS[a.nakshatra].animal, NAKSHATRAS[b.nakshatra].animal))


def score_maitri(a: Placement, b: Placement) -> float:
    lord_a = RASHI_LORDS[a.rashi]
    lord_b = RASHI_LORDS[b.rashi]
    if lord_a == lord_b:
        return 5.0
    left = relation(lord_a, lord_b)
    right = relation(lord_b, lord_a)
    pair = tuple(sorted((left, right)))
    table = {
        ("friend", "friend"): 5.0,
        ("friend", "neutral"): 4.0,
        ("neutral", "neutral"): 3.0,
        ("enemy", "friend"): 1.0,
        ("enemy", "neutral"): 0.5,
        ("enemy", "enemy"): 0.0,
    }
    return table[pair]


def score_gana(bride: Placement, groom: Placement) -> float:
    return gana_points(NAKSHATRAS[groom.nakshatra].gana, NAKSHATRAS[bride.nakshatra].gana)


def bhakoot_distance(bride: Placement, groom: Placement) -> int:
    return ((groom.rashi - bride.rashi) % 12) + 1


def bhakoot_has_dosha(distance: int) -> bool:
    return distance in {2, 5, 6, 8, 9, 12}


def score_bhakoot(bride: Placement, groom: Placement, maitri: float) -> KootaScore:
    dosha = bhakoot_has_dosha(bhakoot_distance(bride, groom))
    if not dosha:
        return KootaScore("bhakoot", 7.0, 7.0, False, 7.0)
    if maitri == 5.0:
        return KootaScore("bhakoot", 7.0, 7.0, True, 0.0)
    return KootaScore("bhakoot", 0.0, 7.0, False, 0.0)


def score_nadi(bride: Placement, groom: Placement) -> KootaScore:
    same_nadi = NAKSHATRAS[bride.nakshatra].nadi == NAKSHATRAS[groom.nakshatra].nadi
    if not same_nadi:
        return KootaScore("nadi", 8.0, 8.0, False, 8.0)
    same_nakshatra = bride.nakshatra == groom.nakshatra
    same_rashi = bride.rashi == groom.rashi
    if (same_rashi and not same_nakshatra) or (same_nakshatra and not same_rashi):
        return KootaScore("nadi", 8.0, 8.0, True, 0.0)
    return KootaScore("nadi", 0.0, 8.0, False, 0.0)


def whole_sign_house(body_lon: float, reference_lon: float) -> int:
    return ((rashi_index(body_lon) - rashi_index(reference_lon)) % 12) + 1


def manglik_status(mars_lon: float | None, moon_lon: float, lagna_lon: float | None) -> tuple[str, bool]:
    """Return (status, estimated). Own-sign and exaltation exceptions are not in the MVP ruleset."""

    if mars_lon is None:
        return "none", lagna_lon is None
    moon_hit = whole_sign_house(mars_lon, moon_lon) in MANGLIK_HOUSES
    if lagna_lon is None:
        return ("partial" if moon_hit else "none"), True
    lagna_hit = whole_sign_house(mars_lon, lagna_lon) in MANGLIK_HOUSES
    hits = int(moon_hit) + int(lagna_hit)
    if hits == 2:
        return "full", False
    if hits == 1:
        return "partial", False
    return "none", False


def is_manglik(status: str) -> bool:
    return status in {"partial", "full"}


@dataclass(frozen=True)
class MatchScore:
    kootas: tuple[KootaScore, ...]
    total: float
    maximum: float = 36.0
    raw_total: float = 0.0

    @property
    def nadi_dosha(self) -> bool:
        nadi = next(item for item in self.kootas if item.key == "nadi")
        return nadi.points == 0.0


def _round(value: float) -> float:
    return round(value + 1e-9, 2)


def score_directed(bride: Placement, groom: Placement) -> MatchScore:
    maitri = score_maitri(bride, groom)
    tara = score_tara(bride, groom)
    yoni = score_yoni(bride, groom)
    kootas = (
        KootaScore("varna", score_varna(bride, groom), 1.0, False, score_varna(bride, groom)),
        KootaScore("vashya", score_vashya(bride, groom), 2.0, False, score_vashya(bride, groom)),
        KootaScore("tara", tara, 3.0, False, tara),
        KootaScore("yoni", yoni, 4.0, False, yoni),
        KootaScore("maitri", maitri, 5.0, False, maitri),
        KootaScore("gana", score_gana(bride, groom), 6.0, False, score_gana(bride, groom)),
        score_bhakoot(bride, groom, maitri),
        score_nadi(bride, groom),
    )
    return MatchScore(kootas, _round(sum(item.points for item in kootas)), raw_total=_round(sum(item.raw_points for item in kootas)))


def _average(left: MatchScore, right: MatchScore) -> MatchScore:
    merged: list[KootaScore] = []
    right_by_key = {item.key: item for item in right.kootas}
    for item in left.kootas:
        other = right_by_key[item.key]
        points = _round((item.points + other.points) / 2)
        raw = _round((item.raw_points + other.raw_points) / 2)
        merged.append(
            KootaScore(
                item.key,
                points,
                item.maximum,
                item.cancelled or other.cancelled,
                raw,
            )
        )
    return MatchScore(tuple(merged), _round(sum(item.points for item in merged)), raw_total=_round(sum(item.raw_points for item in merged)))


def score_pair(a: Placement, b: Placement, a_role: str = "neutral", b_role: str = "neutral") -> MatchScore:
    """Bride is role A and groom is role B. Neutral roles use the symmetric average."""
    if a_role == "bride" and b_role == "groom":
        return score_directed(a, b)
    if a_role == "groom" and b_role == "bride":
        return score_directed(b, a)
    return _average(score_directed(a, b), score_directed(b, a))

