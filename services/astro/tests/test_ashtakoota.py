from app.engine.ashtakoota import Placement, manglik_status, score_pair, whole_sign_house
from app.engine.reasons import cosmic_percent, explain
from app.engine.tables import ANIMAL_ORDER, NAKSHATRAS, YONI_MATRIX, yoni_points


def place(longitude: float) -> Placement:
    return Placement.from_longitude(longitude)


def total(a: float, b: float, a_role: str = "neutral", b_role: str = "neutral") -> float:
    return score_pair(place(a), place(b), a_role, b_role).total


def test_yoni_matrix_is_symmetric_and_sworn_enemies_are_zero():
    size = len(ANIMAL_ORDER)
    for row in range(size):
        assert YONI_MATRIX[row][row] == 4
        for col in range(size):
            assert YONI_MATRIX[row][col] == YONI_MATRIX[col][row]
    sworn = (
        ("horse", "buffalo"),
        ("elephant", "lion"),
        ("sheep", "monkey"),
        ("serpent", "mongoose"),
        ("dog", "deer"),
        ("cat", "rat"),
        ("cow", "tiger"),
    )
    for left, right in sworn:
        assert yoni_points(left, right) == 0


def test_identical_ashwini_keeps_nadi_at_zero():
    score = score_pair(place(5), place(6), "bride", "groom")
    assert score.total == 28
    nadi = next(item for item in score.kootas if item.key == "nadi")
    assert nadi.cancelled is False
    assert nadi.points == 0


def test_tara_one_direction_is_one_and_a_half():
    # Ashwini to Krittika (still in Aries) is Vipat one way only.
    score = score_pair(place(5), place(28))
    tara = next(item for item in score.kootas if item.key == "tara")
    assert tara.points == 1.5


def test_bhakoot_cancels_when_lords_are_the_same():
    # Aries to Scorpio is a 6/8 pair, and both lords are Mars.
    score = score_pair(place(10), place(220))
    bhakoot = next(item for item in score.kootas if item.key == "bhakoot")
    maitri = next(item for item in score.kootas if item.key == "maitri")
    assert maitri.points == 5
    assert bhakoot.cancelled is True
    assert bhakoot.points == 7


def test_bhakoot_stands_when_friendship_is_not_full():
    score = score_pair(place(10), place(40))
    bhakoot = next(item for item in score.kootas if item.key == "bhakoot")
    assert bhakoot.points == 0
    assert bhakoot.cancelled is False


def test_varna_is_directional_for_a_woman_and_a_man():
    cancer = 100.0
    aries = 10.0
    groom_higher = score_pair(place(cancer), place(aries), "groom", "bride")
    groom_lower = score_pair(place(aries), place(cancer), "groom", "bride")
    averaged = score_pair(place(cancer), place(aries), "neutral", "neutral")
    assert next(item.points for item in groom_higher.kootas if item.key == "varna") == 1
    assert next(item.points for item in groom_lower.kootas if item.key == "varna") == 0
    assert next(item.points for item in averaged.kootas if item.key == "varna") == 0.5


def test_gana_table_is_directional():
    ashwini = 5.0  # deva bride or groom
    bharani = 20.0  # manushya
    # Deva groom x manushya bride = 5; manushya groom x deva bride = 6.
    assert next(item.points for item in score_pair(place(bharani), place(ashwini), "bride", "groom").kootas if item.key == "gana") == 5
    assert next(item.points for item in score_pair(place(ashwini), place(bharani), "bride", "groom").kootas if item.key == "gana") == 6


def test_yoni_sworn_enemy_pair_of_nakshatras():
    # Ashwini horse, Hasta buffalo.
    score = score_pair(place(5), place(165))
    assert next(item.points for item in score.kootas if item.key == "yoni") == 0
    nadi = next(item for item in score.kootas if item.key == "nadi")
    assert nadi.points == 0
    assert nadi.cancelled is False


def test_cosmic_curve_matches_the_published_knots():
    assert cosmic_percent(0) == 35
    assert cosmic_percent(18) == 60
    assert cosmic_percent(25) == 78
    assert cosmic_percent(32) == 92
    assert cosmic_percent(36) == 99
    assert cosmic_percent(18.5) == 61
    assert cosmic_percent(29.5) == 87


def test_headline_uses_the_heaviest_strong_kootas():
    report = explain(score_pair(place(5), place(6), "bride", "groom"))
    assert report["headline"] == "Deep emotional bond · Same temperament"
    assert report["cosmic"] == 84


def test_watchout_names_a_zero_nadi_gently():
    report = explain(score_pair(place(5), place(165), "bride", "groom"))
    assert report["watchout"] == "Different rhythms long-term — talk about routines early."


def test_manglik_from_houses_and_cancellation():
    assert whole_sign_house(180, 0) == 7
    assert manglik_status(180, 0, 0) == ("full", False)
    assert manglik_status(180, 0, None) == ("partial", True)
    # Gemini is the 3rd whole-sign house from Aries, which is not a Mars-pattern house.
    assert manglik_status(70, 0, 10) == ("none", False)


def test_every_nakshatra_is_represented_once():
    assert len(NAKSHATRAS) == 27
    assert len({item.gana for item in NAKSHATRAS}) == 3
    assert len({item.nadi for item in NAKSHATRAS}) == 3
    assert [item.index for item in NAKSHATRAS] == list(range(27))
