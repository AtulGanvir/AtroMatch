"""Moon Mood, Star Duo stories, and first-date ideas. Template copy, no jargon."""

from __future__ import annotations

from datetime import datetime
from zoneinfo import ZoneInfo

from app.engine.ashtakoota import tara_auspicious, tara_remainder
from app.engine.ephemeris import moon_on
from app.engine.tables import NAKSHATRAS, nakshatra_index

MOODS = {
    1: ("A familiar day", "Stay close to what already feels like you. A short walk beats a big plan."),
    2: ("A generous day", "Good energy for reaching out. Send the message you have been saving."),
    3: ("A bumpy day", "Plans may snag. Keep promises small and leave a little slack."),
    4: ("An easy day", "Things settle. A good day to listen more than you talk."),
    5: ("A sideways day", "Don't force the outcome. Curiosity will do more than pressure."),
    6: ("A useful day", "You have the patience for a real conversation. Ask one honest question."),
    7: ("A tender day", "Protect your energy. Kind and brief is better than long and raw."),
    8: ("A friendly day", "Warmth comes easily. Say yes to a low-key plan."),
    0: ("A bright day", "You are on your own side today. Share something you actually care about."),
}

DATE_BY_KOOTA = {
    "gana": (
        "A long walk with nowhere to be",
        "You share a temperament, so a quiet walk gives the conversation room.",
    ),
    "nadi": (
        "Breakfast somewhere you can sit for a while",
        "Long-term harmony shows up in unhurried time, not a loud room.",
    ),
    "bhakoot": (
        "Cook something simple together",
        "An easy emotional bond likes a shared task more than a performance.",
    ),
    "maitri": (
        "A bookshop, then one coffee",
        "Your minds line up. Give them something to wander through.",
    ),
    "tara": (
        "A neighbourhood you both don't know",
        "You are good for each other in new settings. Keep the plan loose.",
    ),
    "yoni": (
        "A gallery, then somewhere you can sit close",
        "The chemistry is the point. Pick a place with something to look at.",
    ),
    "vashya": (
        "Live music, early set",
        "There is a pull. Music gives it a place to land without small talk doing all the work.",
    ),
    "varna": (
        "A market and a shared list",
        "You notice the same kinds of things. Let a market do the talking.",
    ),
}

VIBE_DATES = {
    "Quick Spark": "Somewhere you can arrive and leave easily. No three-hour booking.",
    "Bold Heart": "A place with a point of view. They will respect the choice.",
    "Fire Starter": "Something with a little heat: spicy food, a sharp film, a debate you both enjoy.",
    "Magnetic Muse": "Beauty matters. Pick the nicer room, even if the menu is simple.",
    "Curious Explorer": "A neighbourhood walk with one planned stop and room to detour.",
    "Storm Thinker": "A quiet table. They open up when the room is not competing.",
    "Comeback Optimist": "Something playful and low-stakes. Mini golf beats a tasting menu.",
    "Warm Anchor": "Home-style food and enough time. They do well when nobody is rushing.",
    "Mystic Mind": "Low light, one good question. Skip the group activity.",
    "Royal Spirit": "A place that feels considered. They notice the details.",
    "Fun Lover": "Early evening, a little dress-up, an easy laugh nearby.",
    "Loyal Partner": "A repeat-worthy spot. The second visit is the point.",
    "Clever Hands": "Make something: pottery, a sandwich, a terrible sketch.",
    "Stylish Creator": "A design shop or a well-lit cafe. Let them show you what they notice.",
    "Free Spirit": "Outdoors, an exit nearby, no fixed end time.",
    "Goal Chaser": "A plan with a shape. They relax once they know the outline.",
    "Devoted Friend": "A neighbourhood they already love. Ask them to choose the table.",
    "Protector": "Somewhere they can look after the small things. A picnic works.",
    "Deep Thinker": "Two hours, one subject you both care about, phones away.",
    "Unstoppable": "A little adventure. A ferry, a viewpoint, a new cuisine.",
    "Steady Achiever": "Punctual and calm. A reservation they can count on.",
    "Good Listener": "A booth, not a bar. They will actually hear you.",
    "Rhythm Maker": "Music, even quietly. A record shop counts.",
    "Quiet Rebel": "Off the obvious street. They like a place with a reason.",
    "Intense Idealist": "Somewhere the city is trying to be better. A talk, a cause, a garden.",
    "Calm Soul": "Water nearby if you can. Keep the volume down.",
    "Gentle Dreamer": "Soft light and no agenda past the first hour.",
}


def moon_mood(natal_moon_lon: float, on_date: str, timezone: str) -> dict[str, str]:
    zone = ZoneInfo(timezone)
    year, month, day = (int(part) for part in on_date.split("-"))
    moment = datetime(year, month, day, 12, 0, tzinfo=zone)
    transit = moon_on(moment)
    natal = nakshatra_index(natal_moon_lon)
    current = nakshatra_index(transit)
    remainder = tara_remainder(natal, current)
    title, body = MOODS[remainder]
    tone = "easy" if tara_auspicious(remainder) else "gentle"
    today = NAKSHATRAS[current]
    return {
        "title": title,
        "body": body,
        "tone": tone,
        "todayVibe": today.vibe,
        "todayBlurb": today.blurb,
        "date": on_date,
    }


def _beats(a_vibe: str, b_vibe: str, headline: str) -> list[dict[str, str]]:
    return [
        {
            "kicker": "Star Duo",
            "title": f"{a_vibe} × {b_vibe}",
            "body": "Two vibes, one conversation. This is a sketch, not a verdict.",
        },
        {
            "kicker": "Why it feels this way",
            "title": headline,
            "body": "The line comes from the parts of your charts that agree the most.",
        },
        {
            "kicker": "Try this",
            "title": "One true thing",
            "body": f"Ask what the {b_vibe.lower()} label gets wrong. Then offer your own.",
        },
    ]


def star_duo(a_vibe: str, b_vibe: str, headline: str) -> dict[str, object]:
    return {"cards": _beats(a_vibe, b_vibe, headline)}


def date_ideas(a_vibe: str, b_vibe: str, top_koota: str) -> dict[str, object]:
    title, why = DATE_BY_KOOTA[top_koota]
    ideas = [
        {"title": title, "why": why},
        {"title": "Follow their vibe", "why": VIBE_DATES[b_vibe]},
        {"title": "Bring yours", "why": VIBE_DATES[a_vibe]},
    ]
    return {"ideas": ideas}
