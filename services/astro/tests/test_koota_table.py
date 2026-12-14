import random

from app.engine.ashtakoota import score_pair
from app.engine.koota_table import lookup_pair, matches_live, placement_for_pada, table
from tests.test_golden import DIRECTED, SYMMETRIC, place


def test_table_covers_every_pada_pair_and_matches_live_scoring():
    assert len(table()) == 108 * 108
    for bride, bride_pada, groom, groom_pada, _scores, raw, adjusted, _cosmic in DIRECTED:
        assert matches_live(place(bride, bride_pada), place(groom, groom_pada), "bride", "groom")
        cached = lookup_pair(place(bride, bride_pada), place(groom, groom_pada), "bride", "groom")
        assert cached["adjusted"] == adjusted
        assert cached["raw"] == raw
    for left, left_pada, right, right_pada, _scores, raw, adjusted, _cosmic in SYMMETRIC:
        cached = lookup_pair(place(left, left_pada), place(right, right_pada), "neutral", "neutral")
        live = score_pair(place(left, left_pada), place(right, right_pada), "neutral", "neutral")
        assert cached["adjusted"] == live.total == adjusted
        assert cached["raw"] == live.raw_total == raw
    rng = random.Random(15)
    for _ in range(24):
        bride = placement_for_pada(rng.randrange(108))
        groom = placement_for_pada(rng.randrange(108))
        assert matches_live(bride, groom, "bride", "groom")
