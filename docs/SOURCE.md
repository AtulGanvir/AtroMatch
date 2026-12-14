# Spec source

`docs/` is the Astro Match spec v0.1, extracted from `astromatch-spec-v0.1.tgz` (77 files). Root and package `AGENTS.md` files are the ones from that archive. `config/app.json` is the name source.

Two decisions were already made before the archive arrived, and they still stand:

- `docs/adr/0001-m0-decisions.md` records the choices the spec left open (Prisma, match expiry, prices, OTP and liveness vendors). The spec's own stack note is `docs/engineering/adr/0001-stack.md`.
- `docs/adr/0002-swiss-ephemeris-licence.md` matches the spec: buy the professional licence or publish the chart service under AGPL before production.
- `docs/adr/0003-spec-reconciliation.md` lists where the running code does not yet match a spec file, and why.
