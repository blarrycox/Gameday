# Tests

## Simulation tests (Node, no browser)
Run from the repo root:
- `node tests/engine-stress.js` — scoring balance of the sim engine (about 27 points per team at 15-minute quarters with the generic teams; full seasons with rosters average ~28).
- `node tests/season-sim.js` — 30 seasons: schedules, standings, playoff, issues list (should end with `issues 0`).
- `node tests/dynasty-sim.js [years] [team] [staff]` — dynasty years: rosters, recruiting, coach, issues list.

- `node tests/words.js [games]` — no broken words ("undefined", "NaN") in any play-by-play line, simmed or on the field.
- `node tests/save-integrity.js` — damaged save list, two tabs, two signed-in devices, old saves, bad backup files.
- `node tests/endzone-turnovers.js` — fumbles and interceptions in the end zones, on the field code and in the sim.
- `node tests/gameplay-awards-fixes.js [seasons]` — late-game banners, kneeling, free plays, hurt stars on the ballots, 4th-year players, Coach of the Year split.
- `node tests/rtg-battle.js` — Road to Glory practice limit and where a transfer lands. These four end with `issues 0`; `SRC=folder` runs them on another copy of the game.

- `node tests/catch-bug.js` — aimed passes: a ball that comes down in a receiver's reach is never called overthrown, breakups have a defender on them, loose balls bounce. Ends with `issues 0`.

### Balance harnesses (`tests/sim/`)
- `node tests/sim/realplay.js [plays] [pass|run|cpu|game|all] diff=0,1,2,3` — the on-field football next to real football: completion by distance, pressure, sacks, yards after the catch, runs, and whole games by level. `src=path` runs another field.js, `o:WR1=95` or `d:DE1=60` sets one player's rating, `jobs=2` limits how many run at once.
- `node tests/sim/ratings.js [plays]` — does a rating matter? Each position group at 65, 80 and 95 in the same matchup, and what changes. About a minute.
- `node tests/sim/simratings.js [games]` — the same question for simmed games, computer against computer. `src=path` runs another engine.js.
- `node tests/sim/off5.js 1200 [path/to/field.js]` — an AI quarterback plays your offense on the real field code: completion %, INT %, sacks, yards per catch, runs. Compare against the numbers in HANDOFF.md.
- `node tests/sim/drive.js 150 zone|man|blitz|run|prevent` — CPU offense points per drive against each defensive call.
- `node tests/sim/flags.js [games]` — every penalty rule one case at a time, then whole games on the field checking every spot and down; must end `issues 0`
- `node tests/sim/quickgame.js [seconds] [quarter length]` — whole Quick Call games: win rate by difficulty, each defense called every down, how often an 80+ yard play happens. `quick.js [seconds]` — yards, turnovers and points for every call, mixed and spammed.
- `node tests/book-sim.js [seasons]` — yearbook pages against the real schedule and stats; ends `issues 0`.
- `node tests/create-sim.js [seasons]` — created players and schools through whole seasons, and the real schools restored exactly; ends `issues 0`.
- `node tests/sim/battle.js [games]` — does calling one kind of play over and over get punished, are halftime adjustments worth something but not too much, win rates by level.
- `node tests/sim/choices.js [games]` — accept or decline: every flag case, the default answer, nothing left hanging; ends `bad 0`.
- `node tests/sim/kicks.js` — played kicks against simmed odds by distance and wind, punts, corner kicks, blocks; ends `issues 0`.
- `node tests/sim/books.js [seconds] [engine|field]` — the five kinds of offense against each other in sims, the computer running each on the field, and option plays kept or pitched (`PK=2` pitches later).
- `node tests/sim/plans.js [seconds] [plan|chal]` — what a weekly game plan is worth, and how often each quick challenge is won by level.
- `node tests/sim/feel.js [plays] [0..3]` — button mashing against human timing for each runner move. Mashing one button should never beat "no moves".
- `node tests/sim/moves.js [plays] [part of a name]` — what each skill move is worth in the hands of a test player (pocket, pump fake, going up, runner moves, controlled defender). DIFF=0..3.
- `node tests/sim/ret.js 400` — kickoff and punt returns on the real field code (avg gain, TDs, blocks). `WALL=1` makes the returner follow the wall.
- `node tests/sim/heis.js` — Heisman odds for a Road to Glory QB.  `aw.js` — rating vs stats and awards.  `hw.js` — Heisman winners over 12 seasons.  `sweep.js` — how many awards one school wins.
- `node tests/sim/realstats.js 8` — per-game team stats, season leaders (top and 10th) and Heisman winners by position, to compare with real college football (numbers in HANDOFF.md).
- `bench.js`, `fill.js` — Road to Glory backup snaps and spot starts.  `staff3.js` — staff recruiting class rank by school.  `qbdist.js`, `qbgrow.js` — QB rating spread and offseason growth.

## Browser tests (`tests/browser/`, Python + Playwright)
Setup once: `pip install playwright && python -m playwright install chromium`
Then start a server from the repo root: `python3 -m http.server 8765` and run, for example:
- `python3 tests/browser/devqa.py` — every screen size (phone, iPhone Duo folded/open, iPad, laptop, phone landscape): menu, call sheet, live play, hub.
- `driveqa.py [sizes]` — The Drive look: field home, tickets (flip, pull to tear, starts the game), stubs, postseason field, switching to Classic and back, every hub page fits.
- `ticketqa.py [sizes]` — Halftime, playoff, awards and draft tickets: fit, tear, and Classic keeps the old screens.
- `rtgphone.py [sizes] [dump]` — The Road to Glory phone: a career of texts, practice picks, every answer, reload, Classic. `dump` writes all the texts to tests/out/rtgphone.txt.
- `phoneqa.py [sizes]` — Coach's Phone: texts arrive once, replies do the real thing, unread counts, a full season and the next one, off in Season mode and Classic.
- `lookqa.py [sizes]` — the new look outside the season screens: menu, settings, new dynasty, exhibition ticket (all school names fit, pull to tear), call sheets, box score, final. Fails on cut-off words, faint text and sideways scroll, and checks Classic. About a minute per size; give each size its own run at the same time.
- `progqa.py [sizes]` — rivalry trophies (holder, streak, series), Program history page, team storylines and the rivalry/pregame-show lines in the pregame card.
- `trickqa.py [rounds]` — trick plays (flea flicker, HB pass, hook and lateral, reverse): ball path and result on real snaps; the HB pass must credit the RB's passing line.
- `seatqa.py [sizes]` — coach career: the Your seat card (job security trend, contract, Coach of the Year race, schools watching you) and signing a contract extension.
- `dynqa.py` — dynasty flows.  `dyn2qa.py [sizes]` — deeper dynasty: injury report and rush back, transfer request, mood and chemistry, scouting trips, coordinator budget and contracts.  `formqa.py [sizes]` — defensive formations: personnel line, five formations, matchup text, field alignment, the call snaps.  `voteqa.py [sizes]` — awards voted after championship week: Heisman card during the bowls, envelope, full Awards tab (1st, 2nd and freshman teams) before the title game.  `rtgqa.py`, `rtg2.py`, `avqa.py`, `keepqa.py`, `s2qa.py`, `s2b.py` — Road to Glory (setup, high school, visits, suit up, 4th down, ceremony, portal, draft, save protection).
- `deepqa.py` — flip, motion, hot routes, return wall, defender control.
- `airqa.py [games] [show]` — the announcer between plays: plays whole games and checks that every line is true when he says it. `show` prints the script.
- `voiceqa.py [sizes]` — recorded announcer: every clip exists, a game plays clips (not the device voice), Settings voice picker.
- `syncqa.py` — synced saves with a stand-in Firebase (two devices share a pretend database).
- `presqa.py [sizes] [teams]` — stadium welcome card, stadium looks, animated players, voices (spoken lines are listed).
- `b1qa.py`, `b3qa.py`, `b4qa.py`, `rpqa.py`, `wdqa.py`, `tipqa.py`, `halfqa.py`, `bcqa.py` (TV banner, lower thirds, halftime/final linescore on 4 sizes), `offqa.py` (loads online, cuts the connection, reloads and plays offline), `feelqa.py` — game screens: grades, settings, pregame/moments, replay, watch-your-defense, tips + frame time, halftime, bullet/touch throws.
- `saveqa.py [sizes]`: background saving (quick taps, leaving mid-save), the backup reminder, star and bar colors, roster tables, potential never below overall
- `padqa.py [sizes] [drive|classic] [game|extra|full|hub|rtg]`: plays with a pretend controller and nothing else: menu, lists, names, a whole short game, kicks, returns, defense, halftime, Dynasty pages, the phone, Road to Glory; checks every button on each page can be reached. All sizes takes a while, so split it by size
- `quickqa.py [sizes] [drive|classic] [ex|season|dynasty|rtg|hs]`: Quick Call: whole games by taps only, fit on the screen, switching to the field and back. Default is an exhibition on every size.
- `ballqa.py [sizes] [film] [edge]`: throws incompletions in a real game and checks the ball hops, stops and stays in the picture before the next play comes up (the node test can't see any of that).
- `visqa.py [sizes] [drive|classic]`: leader rows, trophies, roster cards, sections on one line, the field beside the cards, the split ticket, ball position on challenge tickets.
- `planqa.py [sizes] [drive|classic]`: playbook sheet, option pitch by touch, game plan picks reaching the game, Exhibition players to watch, all ten challenges, and the final screen's buttons.
- `bookqa.py`: the yearbook on seven sizes and both looks.  `createqa.py`: making a player and a school on seven sizes and both looks, then Exhibition, Dynasty and another device; both end `problems 0`.
- `coachqa.py [sizes] [drive|classic]`: halftime adjustments, playing kicks and going for a block, accept or decline, on the field and in Quick Call; ends `problems 0`.
- `flagqa.py [sizes] [drive|classic]`: penalties on screen: false start, free play with a pick that comes back, roughing, the yellow chip, the Settings switch.
- `tearqa.py [sizes]`: every ticket pulled with real touch events (not a mouse): full pull starts the game once, a small one springs back, a tap works.
- `movesqa.py [sizes] [drive|classic] [off|def|back]`: practice field, pocket arrows with two fingers, pump fake, going up for a deep ball, runner moves, the slide, playing defense, tired backs; buttons must fit, not overlap and be big enough
- `famqa.py [sizes]`: the defense remembers repeated plays and the card warns you; no blank boxes in the play sheet; the menu fills the page
- `node tests/sim/plays.js [plays]`: yards, interceptions and big gains for every play (DIFF=0..3 level, ROT=slants REP=1 to call one play over and over)
- `rtgaudit.py top 4` / `rtgaudit.py low 3` — a whole 4-year career with every screen's text printed (content audit). `dynaudit.py lsu light` — the same for dynasty. `textdump.py` — menu, How to Play, settings, exhibition and season text.
- `polishqa.py [sizes, comma separated] [drive|classic]`: start buttons on screen, wrapped sub-tabs, button sizes, the field and sound stopping when they should, Reduce Motion, the save warnings.
Screenshots go to `tests/out/` (ignored by git). Every script prints page errors at the end: `[]` means none.
Optional env vars: `GAMEDAY_URL`, `CHROME_PATH`, `GAMEDAY_OUT`, `FONTS_DIR` (see `tests/browser/common.py`).
Some tests remove pop-up "moments" before clicking; if one fails waiting for `#hSim`, rerun it once — a new moment card can cover the button.

- `python3 tests/records/srec.py ala,lsu,...` — re-reads real school records from Wikipedia (school leader page + holder's article must agree). Slow on purpose (Wikipedia rate limit). See HANDOFF, School records.

**Three false alarms fixed Dec 29 (the game was right each time):** `padqa.py` pressed ✕ once inside the half second a new tip ignores buttons, and sometimes picked the same school for both sides (Kick off is off on purpose then). `movesqa.py` looked for the defense buttons just after the tackle had cleared them.

## Read what a check prints, not only pass or fail
Some browser checks print what they found and still end as a pass (they never return a failure). Read the last line of each one. `quickqa, ballqa, planqa, visqa, bookqa, createqa, polishqa, coachqa, voiceqa, voteqa, formqa, lookqa` do fail properly since 0.24.0. When a new question or screen is added to a game (a flag choice, halftime picks, a first-time tip), teach the scripts to press its real button: a tip pauses play until "Got it" is pressed, so deleting it from the page freezes the game.
