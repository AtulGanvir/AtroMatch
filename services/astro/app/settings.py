"""Runtime settings. Production refuses the documented development key."""

from __future__ import annotations

import os

DEV_KEY = "dev-astro-key"


def environment() -> str:
    return os.environ.get("ASTRO_ENV", "development")


def api_key() -> str:
    configured = os.environ.get("ASTRO_API_KEY", "")
    if environment() == "production":
        if not configured or configured == DEV_KEY:
            raise RuntimeError("ASTRO_API_KEY must be set to a private value in production")
        return configured
    return configured or DEV_KEY
