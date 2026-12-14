"""Published North-Indian matching tables.

Rules follow the product definition: eight kootas out of 36, Lahiri sidereal
positions, and the classical nakshatra attributes (gana, nadi, yoni). Varna,
vashya and graha maitri are read from the Moon's rashi. Half-sign vashya
divisions are the Parasari ones.
"""

from __future__ import annotations

from dataclasses import dataclass

RASHI_NAMES = (
    "Aries",
    "Taurus",
    "Gemini",
    "Cancer",
    "Leo",
    "Virgo",
    "Libra",
    "Scorpio",
    "Sagittarius",
    "Capricorn",
    "Aquarius",
    "Pisces",
)

RASHI_LORDS = (
    "mars",
    "venus",
    "mercury",
    "moon",
    "sun",
    "mercury",
    "venus",
    "mars",
    "jupiter",
    "saturn",
    "saturn",
    "jupiter",
)

# Higher rank is the traditional "higher" varna. Water brahmin, fire kshatriya,
# earth vaishya, air shudra.
VARNA_BY_RASHI = (
    "kshatriya",
    "vaishya",
    "shudra",
    "brahmin",
    "kshatriya",
    "vaishya",
    "shudra",
    "brahmin",
    "kshatriya",
    "vaishya",
    "shudra",
    "brahmin",
)
VARNA_RANK = {"brahmin": 4, "kshatriya": 3, "vaishya": 2, "shudra": 1}

# Natural friendships (Parashari). Missing planets are neutral.
FRIENDS = {
    "sun": {"moon", "mars", "jupiter"},
    "moon": {"sun", "mercury"},
    "mars": {"sun", "moon", "jupiter"},
    "mercury": {"sun", "venus"},
    "jupiter": {"sun", "moon", "mars"},
    "venus": {"mercury", "saturn"},
    "saturn": {"mercury", "venus"},
}
ENEMIES = {
    "sun": {"venus", "saturn"},
    "moon": set(),
    "mars": {"mercury"},
    "mercury": {"moon"},
    "jupiter": {"mercury", "venus"},
    "venus": {"sun", "moon"},
    "saturn": {"sun", "moon", "mars"},
}

# Yoni points, rows and columns in ANIMAL_ORDER. Diagonal is 4. The seven
# classical sworn-enemy pairs are 0. The matrix is symmetric.
ANIMAL_ORDER = (
    "horse",
    "elephant",
    "sheep",
    "serpent",
    "dog",
    "cat",
    "rat",
    "cow",
    "buffalo",
    "tiger",
    "deer",
    "monkey",
    "mongoose",
    "lion",
)

# Standard symmetric Yoni table from docs/matching/vedic-engine.md §5.4.
YONI_MATRIX = (
    (4, 2, 2, 3, 2, 2, 2, 1, 0, 1, 1, 3, 2, 1),
    (2, 4, 3, 3, 2, 2, 2, 2, 3, 1, 2, 3, 2, 0),
    (2, 3, 4, 2, 1, 2, 1, 3, 3, 1, 2, 0, 3, 1),
    (3, 3, 2, 4, 2, 1, 1, 1, 1, 2, 2, 2, 0, 2),
    (2, 2, 1, 2, 4, 2, 1, 2, 2, 1, 0, 2, 1, 1),
    (2, 2, 2, 1, 2, 4, 0, 2, 2, 1, 3, 3, 2, 1),
    (2, 2, 1, 1, 1, 0, 4, 2, 2, 2, 2, 2, 1, 2),
    (1, 2, 3, 1, 2, 2, 2, 4, 3, 0, 3, 2, 2, 1),
    (0, 3, 3, 1, 2, 2, 2, 3, 4, 1, 2, 2, 2, 1),
    (1, 1, 1, 2, 1, 1, 2, 0, 1, 4, 1, 1, 2, 1),
    (1, 2, 2, 2, 0, 3, 2, 3, 2, 1, 4, 2, 2, 1),
    (3, 3, 0, 2, 2, 3, 2, 2, 2, 1, 2, 4, 3, 2),
    (2, 2, 3, 0, 1, 2, 1, 2, 2, 2, 2, 3, 4, 2),
    (1, 0, 1, 2, 1, 1, 2, 1, 1, 1, 1, 2, 2, 4),
)

# Whole-sign vashya. Rows are the groom, columns the bride.
# Order: chatushpada, manava, jalachara, vanachara, keeta.
VASHYA_ORDER = ("chatushpada", "manava", "jalachara", "vanachara", "keeta")
VASHYA_MATRIX = (
    (2.0, 1.0, 1.0, 0.0, 1.0),
    (1.0, 2.0, 0.5, 0.0, 1.0),
    (1.0, 0.5, 2.0, 1.0, 1.0),
    (0.0, 0.0, 0.0, 2.0, 0.0),
    (1.0, 1.0, 1.0, 0.0, 2.0),
)
GANA_ORDER = ("deva", "manushya", "rakshasa")
# Rows groom, columns bride.
GANA_MATRIX = (
    (6.0, 5.0, 1.0),
    (6.0, 6.0, 0.0),
    (1.0, 0.0, 6.0),
)

KOOTA_META = (
    ("varna", "Shared values", "Varna", 1),
    ("vashya", "Mutual pull", "Vashya", 2),
    ("tara", "Good for each other", "Tara", 3),
    ("yoni", "Physical chemistry", "Yoni", 4),
    ("maitri", "Mindset", "Graha Maitri", 5),
    ("gana", "Temperament", "Gana", 6),
    ("bhakoot", "Emotional bond", "Bhakoot", 7),
    ("nadi", "Long-term harmony", "Nadi", 8),
)

# Heavier kootas win ties after ratio. See cosmic-match-score.md.
HEADLINE_PRIORITY = ("nadi", "bhakoot", "gana", "maitri", "yoni", "tara", "vashya", "varna")

WATCHOUT = {
    "nadi": "Different rhythms long-term — talk about routines early.",
    "bhakoot": "Your emotional styles differ — say what you need out loud.",
    "gana": "Different temperaments — patience goes a long way.",
    "maitri": "You see the world differently — expect great debates.",
    "yoni": "Chemistry may take a little time to build.",
}


@dataclass(frozen=True)
class Nakshatra:
    index: int
    name: str
    gana: str
    nadi: str
    animal: str
    vibe: str
    blurb: str


def _n(index: int, name: str, gana: str, nadi: str, animal: str, vibe: str, blurb: str) -> Nakshatra:
    return Nakshatra(index, name, gana, nadi, animal, vibe, blurb)


# Gana, nadi and yoni animal are the standard 27-fold tables. Vibe tags and
# blurbs are the product voice: flattering, non-predictive, no jargon.
NAKSHATRAS: tuple[Nakshatra, ...] = (
    _n(0, "Ashwini", "deva", "adi", "horse", "Quick Spark", "Fast, fresh, first to act"),
    _n(1, "Bharani", "manushya", "madhya", "elephant", "Bold Heart", "Intense, honest, all in"),
    _n(2, "Krittika", "rakshasa", "antya", "sheep", "Fire Starter", "Sharp, driven, lights up rooms"),
    _n(3, "Rohini", "manushya", "antya", "serpent", "Magnetic Muse", "Charming, creative, loves beauty"),
    _n(4, "Mrigashira", "deva", "madhya", "serpent", "Curious Explorer", "Always seeking the next story"),
    _n(5, "Ardra", "manushya", "adi", "dog", "Storm Thinker", "Deep feeler, transforms through change"),
    _n(6, "Punarvasu", "deva", "adi", "cat", "Comeback Optimist", "Bounces back, generous spirit"),
    _n(7, "Pushya", "deva", "madhya", "sheep", "Warm Anchor", "Nurturing, steady, dependable"),
    _n(8, "Ashlesha", "rakshasa", "antya", "cat", "Mystic Mind", "Perceptive, private, magnetic"),
    _n(9, "Magha", "rakshasa", "antya", "rat", "Royal Spirit", "Proud, loyal, natural leader"),
    _n(10, "Purva Phalguni", "manushya", "madhya", "rat", "Fun Lover", "Playful, romantic, social"),
    _n(11, "Uttara Phalguni", "manushya", "adi", "cow", "Loyal Partner", "Commitment-minded, kind"),
    _n(12, "Hasta", "deva", "adi", "buffalo", "Clever Hands", "Skilful, witty, practical"),
    _n(13, "Chitra", "rakshasa", "madhya", "tiger", "Stylish Creator", "Aesthetic, original, makes things"),
    _n(14, "Swati", "deva", "antya", "buffalo", "Free Spirit", "Independent, adaptable, easygoing"),
    _n(15, "Vishakha", "rakshasa", "antya", "tiger", "Goal Chaser", "Ambitious, focused, determined"),
    _n(16, "Anuradha", "deva", "madhya", "deer", "Devoted Friend", "Loyal, warm, builds bonds"),
    _n(17, "Jyeshtha", "rakshasa", "adi", "deer", "Protector", "Responsible, fierce for their people"),
    _n(18, "Mula", "rakshasa", "adi", "dog", "Deep Thinker", "Gets to the root of everything"),
    _n(19, "Purva Ashadha", "manushya", "madhya", "monkey", "Unstoppable", "Confident, persuasive, energetic"),
    _n(20, "Uttara Ashadha", "manushya", "antya", "mongoose", "Steady Achiever", "Principled, patient, wins long games"),
    _n(21, "Shravana", "deva", "antya", "monkey", "Good Listener", "Attentive, wise, connected"),
    _n(22, "Dhanishta", "rakshasa", "madhya", "lion", "Rhythm Maker", "Musical, lively, generous"),
    _n(23, "Shatabhisha", "rakshasa", "adi", "horse", "Quiet Rebel", "Independent mind, healer energy"),
    _n(24, "Purva Bhadrapada", "manushya", "adi", "lion", "Intense Idealist", "Passionate about big ideas"),
    _n(25, "Uttara Bhadrapada", "manushya", "madhya", "cow", "Calm Soul", "Wise, serene, emotionally deep"),
    _n(26, "Revati", "deva", "antya", "elephant", "Gentle Dreamer", "Kind, imaginative, soft-hearted"),
)

NAKSHATRA_ARC = 360.0 / 27.0
PADA_ARC = NAKSHATRA_ARC / 4.0

MARS_OWN = {0, 7}  # Aries, Scorpio
MARS_EXALTED = {9}  # Capricorn
MANGLIK_HOUSES = {1, 2, 4, 7, 8, 12}

COSMIC_CURVE = ((0.0, 35.0), (18.0, 60.0), (25.0, 78.0), (32.0, 92.0), (36.0, 99.0))


def rashi_index(longitude: float) -> int:
    return int(_wrap(longitude) // 30.0) % 12


def nakshatra_index(longitude: float) -> int:
    return int(_wrap(longitude) // NAKSHATRA_ARC) % 27


def pada_number(longitude: float) -> int:
    offset = _wrap(longitude) % NAKSHATRA_ARC
    return int(offset // PADA_ARC) + 1


def _wrap(longitude: float) -> float:
    value = longitude % 360.0
    if value < 0:
        value += 360.0
    return value


def vashya_of(longitude: float) -> str:
    """Whole-sign groups. Sagittarius is manava and Capricorn is jalachara."""
    sign = rashi_index(longitude)
    if sign in (0, 1):
        return "chatushpada"
    if sign in (2, 5, 6, 8, 10):
        return "manava"
    if sign in (3, 9, 11):
        return "jalachara"
    if sign == 4:
        return "vanachara"
    return "keeta"


def relation(lord_a: str, lord_b: str) -> str:
    if lord_a == lord_b or lord_b in FRIENDS[lord_a]:
        return "friend"
    if lord_b in ENEMIES[lord_a]:
        return "enemy"
    return "neutral"


def yoni_points(animal_a: str, animal_b: str) -> int:
    i = ANIMAL_ORDER.index(animal_a)
    j = ANIMAL_ORDER.index(animal_b)
    return YONI_MATRIX[i][j]


def vashya_points(groom_group: str, bride_group: str) -> float:
    row = VASHYA_ORDER.index(groom_group)
    column = VASHYA_ORDER.index(bride_group)
    return VASHYA_MATRIX[row][column]


def gana_points(groom_gana: str, bride_gana: str) -> float:
    row = GANA_ORDER.index(groom_gana)
    column = GANA_ORDER.index(bride_gana)
    return GANA_MATRIX[row][column]
