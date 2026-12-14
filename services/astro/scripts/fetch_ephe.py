"""Download the Swiss Ephemeris moon and planet files used by the chart engine.

The files are part of the Swiss Ephemeris (AGPL). They are not committed.
See docs/adr/0002-swiss-ephemeris-licence.md before distributing this service.
"""

from __future__ import annotations

import sys
import urllib.request
from pathlib import Path

FILES = {
    "semo_18.se1": "https://raw.githubusercontent.com/aloistr/swisseph/master/ephe/semo_18.se1",
    "sepl_18.se1": "https://raw.githubusercontent.com/aloistr/swisseph/master/ephe/sepl_18.se1",
}

ROOT = Path(__file__).resolve().parents[1]
DEST = ROOT / "ephe"


def main() -> None:
    DEST.mkdir(parents=True, exist_ok=True)
    for name, url in FILES.items():
        path = DEST / name
        if path.exists() and path.stat().st_size > 100_000:
            print(f"ok {name}")
            continue
        print(f"fetch {name}")
        urllib.request.urlretrieve(url, path)
        if path.stat().st_size < 100_000:
            sys.exit(f"{name} looks truncated")
    print(DEST)


if __name__ == "__main__":
    main()
