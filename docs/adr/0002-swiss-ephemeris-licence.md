# ADR 0002 — Swiss Ephemeris licence

The chart engine uses pyswisseph (Swiss Ephemeris 2.10) with the Lahiri ayanamsa. Swiss Ephemeris is dual licensed:

- AGPL, if you comply with its source-distribution terms, or
- a paid professional licence from Astrodienst for closed-source use.

This repository does not include the professional licence and does not grant one. The ephemeris data files (`semo_18.se1`, `sepl_18.se1`) are downloaded at build and test time and are not committed. They are part of the same Swiss Ephemeris distribution.

Before shipping a closed-source binary or a hosted service you do not want under the AGPL, buy the professional licence (Astrodienst lists it at about CHF 700 for the relevant edition; confirm the current price) and keep the proof with the company. The mobile apps do not embed the library. Only the chart service does.

If the data files are missing, the engine falls back to the Moshier ephemeris inside the same library and reports `ephemeris: "moshier"`. Production images download the Swiss files and tests assert `swiss`.
