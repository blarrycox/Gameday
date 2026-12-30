# Gameday — notes for Claude Code

Read HANDOFF.md first: it explains every file, what's done, the balance numbers, and the owner's preferences.

**Owner:** Blaise. Personal browser college football game for him and a few friends (not for sale). Real 2026 schools and conferences, made-up players, no logos.

**How he wants you to work**
- Surgical edits to the existing files. Don't rebuild from scratch.
- Explain in plain, non-technical language. Give honest status reports.
- Ask about real decisions; don't invent requirements.
- After every change: run the tests (tests/README.md), update HANDOFF.md, and keep the game working on phone, iPhone Duo (folded and open), iPad and laptop.

**Live link:** GitHub Pages serves the `main` branch at https://blarrycox.github.io/Gameday/ — a change is live only once it's on `main`.

**Stack:** plain HTML + JS, canvas field, no build step. Script order: teams, world, engine, sfx, field, kick, season, dynasty, awards, news, book, lz, store, app, quick, chal, create, hub, drive, phone, pad.
