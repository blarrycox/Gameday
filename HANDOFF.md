# Gameday — handoff guide for the next AI

Read this whole file before changing anything. It is the single source of truth for where the project stands, what the owner wants, and how to keep working on it.

Last updated: Dec 18, 2026 — v0.9.6 (smoother player motion: running stride with knee lift, lean into cuts, eased tackles with a slide, dive arcs, real throwing motion, catch-and-tuck, stances, linemen shoving; v0.9.5: TV broadcast package: down-and-distance banner, big-play and scoring-drive lower thirds, linescore and game leaders at halftime and final; v0.9.4: stadiums: tiered stands, press box, light towers, student section, signature looks, live video board, crowd bounce and wave; v0.9.3: audit fixes: bigger laptop field, save-full warning, automatic detail, more names, loudness; v0.9.2: full audit + fixes, see "Audit Dec 17"; v0.9.1: new stadium announcer voice; v0.9.0: physics and graphics upgrade: weight, real tackles, bouncing fumbles, wind, line push, shaded player sprites, weather on the turf, worn grass, light shadows, big-play camera; before that v0.8.1: version numbers, announcer fixes, real school records for 89 schools, conference records re-checked; earlier: TV camera, gameplay feel, recorded announcer, no pause at the snap). Live game: GitHub Pages from `main`. Realistic state: about v0.8 (late beta), see section 7.

---

## 1. What this is

**Gameday** is a personal college football video game that runs in a web browser. It's built and played on a phone (iPhone Duo foldable, folded and unfolded), iPad and laptop. It is **not for sale**. The owner plays it and may share it with a few friends.

North star: **EA College Football 27's world and presentation, with arcade-style play on the field** (Retro Bowl / Dimes). Three modes that must feel fundamentally different: **Exhibition**, **Road to Glory** (high school QB → college → Heisman) and **Dynasty** (head coach).

- Live game: https://blarrycox.github.io/Gameday/ (GitHub Pages, serves `main`). The old Claude artifact link no longer gets updates.
- It's a claude.ai **artifact** (a hosted web page). Artifact slug: `dbf48933-8519-445d-b3ab-7250a6243457`. Its sharing is set to **public** (anyone with the link).
- If you're a Claude session with the artifact tools, republish with `publish_files` (mode `patch`, `shared_live: "public"`, `artifact_title: "Gameday"`). Only the owner's account can publish to that artifact. If you can't, host the folder anywhere static (Vercel, Netlify, GitHub Pages). The owner already uses Vercel.

## 2. Files (everything is in this folder)

| File | What it does |
|---|---|
| `index.html` | All screens (menu, matchup setup, game) and all CSS. Loads fonts from Google Fonts (Barlow Condensed, Archivo Narrow). |
| `teams.js` | `window.FBS`: all 138 FBS programs in their 2026 conferences (school, mascot, abbreviation, color, made-up historical prestige 1–100), conference game counts, P4/G6 lists. Exhibition ratings come from prestige. |
| `season.js` | `window.Season`: league + season engine. Yearly ratings from current prestige plus variance (realism level 1–5), schedules (conference + non-conference, independents scheduled first), weekly sims (full play-by-play engine for every game), Elo-based Top 25, conference standings and title games, the 12-team CFP (2026 rules), ~32 named bowls, season stat leaders, history, prestige that moves with results. |
| `world.js` | `window.World`: real-world layer. School states + regions (recruiting distance), 55 rivalries with names/trophies (`RIV`, `protected` = scheduled every year), bowl conference tie-ins (`BOWLS`), the 32 NFL teams, and real history: every Heisman winner 1935–2025 with a stat line (from Sports Reference's Heisman page) and every national champion 1936–2025 (AP through 1997, then BCS/CFP; splits shown as "A / B"). |
| `awards.js` | `window.Awards`: the full awards slate (Heisman + finalists, Maxwell, Walter Camp, O'Brien, Unitas, Doak Walker, Biletnikoff, Mackey, Outland, Rimington, Bednarik, Nagurski, Butkus, Thorpe, Hendricks, Groza, Ray Guy, Burlsworth), All-American and All-Conference first teams, the weekly Heisman watch, and the record book (`L.rb`: program totals, single-season and single-game top 5s, rivalry series, draft counts). |
| `dynasty.js` | `window.Dyn`: Dynasty mode engine. 45-man rosters for all 138 programs, lineups and the depth chart, team ratings from starters, the weekly recruiting board (1,650 recruits a year, interest race against the leading school, your staff spending unused hours), Coach of the Year, trophies, job security, firings, job offers, the AI coaching carousel, the offseason (graduation, early draft, transfers, development), the transfer portal and signing day. |
| `lz.js` | lz-string 1.5.0 (MIT), bundled locally. Compresses saves (a dynasty is about 800 KB of data, about 170 KB packed). |
| `store.js` | `window.Store`: save slots (autosave, "before your last game" checkpoint, 6 manual slots). Always saved in the browser (localStorage). Also synced to the viewer's Claude account via the artifact `db` + `user` capabilities when signed in (docs at `data/users/<id>/save-<slot>`). |
| `hub.js` | Season and Dynasty UI: new season / new dynasty setup (team or "start small", coach name, realism slider, quarter length), the hub tabs (This week, Top 25, Standings, Schedule, Playoff + bowls, Leaders, History; Dynasty adds Recruiting, Roster, Depth chart, Trophy case), play/sim/redo, the Heisman ceremony and awards, the 4-step dynasty offseason, saves dialog. |
| `engine.js` | `window.CFB`: teams, generated rosters, game state, CPU-simulated plays, scoring, clock, overtime, drive tracker, defensive-call effects, and `userPlay()` which applies the result of a snap the player played. |
| `field.js` | `window.Field`: the playable top-down canvas field. Formations, routes, man/zone coverages (with disguises), pass rush and sacks, bullet/lob throws, catches, run blocking, YAC blocking, juke/spin, tackles, TD celebrations, particles, confetti, broadcast lower-third banners, the cached stadium field drawing. |
| `app.js` | Screen flow and UI: menu, tale-of-the-tape setup, play-calling sheet, defense calls, kick meters, scorebug, play-by-play, box score, game-notes panel, school-color wipes, final screen, sound toggle. |
| `sfx.js` | `window.SFX`: sounds made on the fly with Web Audio (whistle, crowd, hits, whoosh, kick, catch), plus the recorded announcer clips in `voice/`. |
| `voice/` | Recorded announcer MP3s (play-by-play and each school's stadium PA lines). See "Recorded broadcast announcer". |
| `PRODUCT.md` | Product truth: who it's for, purpose, constraints. |
| `DESIGN.md` + `.impeccable/design.json` | The visual system (broadcast look): colors, type, shapes, components, rules. **Follow it for every new screen.** |
| `.impeccable/surfaces/index-html.md` | The design direction contract. |
| `tests/engine-stress.js` | `node tests/engine-stress.js` sims 3,000+ games and checks invariants. |
| `tests/season-sim.js` | `node tests/season-sim.js 30 2` sims 30 seasons at realism 2: checks schedules, playoff rules, prints champions, playoff spots by conference, upset rates, prestige movement. |
| `tests/dynasty-sim.js` | `node tests/dynasty-sim.js 15 lsu staff` sims a 15-year dynasty (the `staff` option lets your staff recruit; without it a simple test bot recruits). Prints records, team ratings, firings, champions and the league's talent spread. |
| `tests/dynasty-50yr.js` | 50-year dynasty: stability, speed (~190 ms/season) and packed save size. |
| `tests/dynasty-browser-qa.py` | Plays through a dynasty in headless Chrome (setup, recruiting, depth chart, sim, the whole offseason, next season, reload) and saves screenshots. Edit the sizes list at the top. |
| `tests/browser-qa.py` | Playwright script that plays real games in headless Chrome with random inputs at many screen sizes and saves screenshots. Needs a local server (`python3 -m http.server 8765` in the project folder) and Chrome. Font helper: `tests/_fonts_helper.py` (the screenshots use locally served copies of the Google Fonts). |

No build step, no framework, no dependencies. Plain HTML/CSS/JS. Open with any static server.

## 3. How the code fits together

- **Coordinates (field.js):** x = 0..53.33 yards (sideline to sideline), y = yards from the **offense's** own goal line (0..100; end zones −10..0 and 100..110). The offense always moves **up** the screen. The camera follows the ball.
- **Game loop:** `app.js next()` decides what happens. If it's the user's snap (`CFB.userTurn()`), it calls `Field.setup(info)` and shows the play-call sheet. Otherwise it steps the CPU engine (`CFB.step()`) on a timer, and the field shows the formation (`Field.idle`).
- **A user snap:** pick play → `Field.setPlay` → Hike → `Field.snap()` → the player throws, runs, etc. → `Field` calls `hooks.done(result)` → `CFB.userPlay(result)` → `next()`.
- **Kicking:** FG and punt use a timing meter in `app.js kickMeter()`, then `CFB.userFG(made)` / `CFB.userPunt(distance)`.
- **Defense:** the player's team is never controlled on defense. While the CPU has the ball, the player picks a call (zone, man, blitz, stop the run, prevent) stored in `g.dcall`. `engine.js play()` reads it through the `DC` table and shifts completion, big-play, sack, INT and run odds.
- **Ratings:** each team has `o` (offense) and `d` (defense), roughly 70–91. **They are made up.** Player names and numbers are generated from a seeded random generator per team, so they're stable.
- **Quarter length:** 5, 8 or 15 minutes. The clock runs off realistically per play (about 18 seconds of runoff on in-bounds plays, less in hurry-up).
- **Hot reload snapshot:** the page saves only menu settings (`window.claude.hot`). There are no real saves yet.

## 4. What's done

- **Stage 1:** watch a simulated game.
- **Stage 2:** playable Exhibition.
  - **On the field:** every SEC team (16), home/away/watch, quarter length, 10 plays in 5 groups, coverage read hints, tap to fire / hold to lob, keys 1–5 (Shift = lob), scramble, throw away, drag/arrow-key steering, juke (space), spin (S), blocking, FG/punt meters, defense calls, OT (including 2-point shootouts from the 3rd OT).
  - **Presentation:** TD celebrations (spike, jump, spin, leap, mob), broadcast lower-thirds, school-color wipes, sounds, and a final screen with player of the game.
- **Layouts:** phone; Duo folded; Duo open / iPad landscape (field plus a side column, compact drive row on top); iPad portrait (stacked like a phone); laptop (three columns: game notes, field, play sheet). The breakpoints are 600px and 1100px, and both require an aspect ratio ≥ 4/5 for side-by-side.
- **Look:** "Full TV broadcast." The user **rejected a "coach's call sheet" look as cheap**. Do not bring back paper, marker or sheet styling. The user also dislikes anything that looks like a website template, cartoony, or dark and flat.
- **QA (Dec 11):** 3,000-game engine stress test passes. Full browser games at 7 screen sizes: no errors, no frozen plays, no broken player positions.

### Bugs fixed in the last pass (for context)
1. Blitzing defenders vanished on run plays and QB draws (their positions became NaN), so they never made tackles.
2. The kick meter could be triggered twice by tapping the play sheet while it was open.
3. Quitting mid-kick left the meter or the final card on screen in the next game.
4. A new game opened on the Box Score tab instead of Play-by-play.
5. The drive panel broke after "Sim to the end" (it showed 42 plays). Drive tracking now lives in the engine.
6. The scoring summary said "TOUCHDOWN LSU!" instead of the actual scoring play, credited safeties to the wrong team, and listed 2-point tries oddly.
7. A punt button appeared in overtime.
8. The defense-call panel rebuilt itself every CPU play, so taps could get lost.
9. In the 3rd+ OT, the player's own 2-point try was labeled as "defense".
10. On iPad portrait, the field showed big black empty areas above and below. It now stacks like a phone, and the camera centers when the whole field fits.
11. After picking a play low in the list on a phone, the selected-play header was scrolled out of view.
12. The final screen had a black, empty middle. It's now a full broadcast final graphic.
13. A route-number font that doesn't exist, a missing yellow header-chip style, dead leftover markup and a stale design-check exception were removed.

### Stage 3 (done, Dec 11)
- **Menu:** Season (lead), Exhibition, Road to Glory / Dynasty (coming soon). Exhibition can pick any of the 138 teams (grouped by conference).
- **Season:** pick a team, realism (1 Strict, 2 Realistic, 3 Balanced, 4 Wild, 5 Chaos) and the quarter length for games you play. Each week you **Play it** (launches the playable game with season ratings, home team gets +1), **Sim it**, or sim the whole week. There's also "Sim to postseason" / "Sim to season end."
- **Postseason:** after the regular season come the conference title games (top 2 in conference standings), then selection. Field rules: the 4 P4 champions, the top G6 champion, Notre Dame if top 12, then 7 at-large, straight-seeded by ranking, with 1–4 getting byes. Then the first round (campus) and bowls, quarterfinals (Rose/Fiesta/Cotton/Peach), semifinals (Orange/Sugar) and the title game. Then "Start next season" (unlimited seasons, history kept).
- **Redo:** playing a game first saves a checkpoint. "Redo your last game" and the final screen's "Replay game" load it.
- **Prestige** moves each offseason based on finish vs. expectation, playoff, titles and rankings, with a pull back toward the historical level. It's shown as 5 bars. Tuned so 25 years produce realistic rises and falls.
- **Realism checks (30 seasons, Realistic):** blue bloods win most titles, about 1–1.5 Group of 6 teams make the playoff each year, favorites with a 10+ prestige-point edge win about 87%. Chaos mode produces long-shot champions.
- **Note:** bowl names are a fixed list of real bowls, paired by ranking (no conference tie-ins yet). The title game is just "CFP National Championship."

### Stage 4 (done, Dec 11): Dynasty
- **Start:** menu → Dynasty. Pick any school, or "Start small" (a random low-prestige program, with "Different job" to reroll). Enter a coach name. The Dynasty button continues your newest dynasty save. "New dynasty" is in the menu footer.
- **Rosters:** every team has persistent made-up players (position, year, overall, potential, number). The team ratings used in games come from the starters. When you play a game, these are the real names on the field.
- **Depth chart:** pick a starter for every spot. Picking someone who starts elsewhere swaps them. Picks reset each offseason.
- **Recruiting (weekly board, like CFB 27):** 100 hours a week, max 40 per recruit, 25 on the board. Each week your hours add interest and the leading AI school's interest grows. A recruit commits when you hit 100 first. Pitch fit depends on prestige and position need. **Bottom-feeder schools almost never land 5-stars**: about 1 in 30 five-stars is open to small schools as "chaos." **Auto recruiting** (on/off on the Recruiting tab): your staff spends hours you leave open, but it's deliberately worse than the player. It never targets 5-stars or the top 100 prospects and its pitch counts 80% (`STAFF_EFF`, `STAFF_TOP` in dynasty.js). An all-auto Alabama settles around 80 overall vs about 85 for an AI-run Alabama. Uncommitted leftovers are split on signing day, and you get a share.
- **Offseason, 4 steps:** (1) Awards night: champion, the Heisman ceremony (finalists, then "Open the envelope"), the other awards, your season; (2) Coaching carousel: job security, offers (take one or stay; if fired, you must pick one); (3) Transfer portal: who left your program, the coaching moves, and 3 portal offers (+2 if you changed jobs); (4) Signing day: your new class and the new team overall. "Sim the whole offseason" skips straight to signing day.
- **Job rules (owner's request):** bigger jobs only call after at least 8 wins and .600. A .500 coach never gets a blue-blood job. AI openings at big programs poach proven winners from smaller schools (a 3–4 year record of .700+ is needed for 80+ prestige jobs). The school that loses its coach promotes a coordinator. If you take a new job, your commits stay with the old school.
- **Transfer portal (realistic):** about 300 players a year. Backups looking for playing time leave most (10–16%). Good Group of 6 starters move up (10%). Starters on losing teams leave more often. Starters on contenders rarely leave (about 0.6%), and a contender's starting QB almost never does (0.4%). That's `portalOdds()` in dynasty.js. You get 8 portal offers a year (+3 after a job change). Stars (82+) are pickier about the program.
- **Player history:** every player keeps his college stat lines (`p.cs`, one compact row per season) and awards (`p.aw`: Heisman, finalist, O'Brien, Doak Walker, Biletnikoff, Mackey) wherever he goes. These show on portal rows, the signing class, roster tags and a player card (tap a name on the Roster or Portal). Defensive players and linemen have no stat lines yet.
- **Simmed stat realism (Dec 11):** two running backs now share carries (RB2 was added to the engine roster, the depth chart and `SLOTS`). Rushing ypc and big-play odds were lowered, and clock runoff was trimmed so teams run about 70 plays. Typical national leaders: rushing 1,700–1,900 yards (2,000+ is rare), passing 4,200–4,700, receiving 1,300–1,550. Team average about 23 points with 15-minute quarters.
- **Trophy case tab:** coach card, counts (national titles, playoff trips, conference titles, bowl wins, Coach of the Year, Heisman winners), every trophy by year ("Won the Sugar Bowl", "Tyler Mayfield won the Biletnikoff Award"), job security, and a season-by-season career list.
- **Season mode** also got the Heisman ceremony and awards on the season-complete screen.
- **Heisman** scoring was rebalanced: QBs win most years, RBs sometimes.
- **Tested:** 50-year dynasty, no errors. League talent stays stable (top teams about 85, median about 73), blue bloods stay on top with turnover, champions vary. Without recruiting, a team slowly declines (LSU 84 → 74 in 3 years); with the staff it holds steady. Browser runs at phone, Duo open, iPad portrait and landscape, and laptop show no page errors.

### Stage 4.5 (done, Dec 11): the world, awards and a deeper Dynasty
- **Season mode now uses the same persistent world as Dynasty** (real rosters that age, develop and transfer; `Dyn.init` runs for both modes, and season.js checks `L.ros` instead of the mode). Old Season saves without rosters still load on the legacy path.
- **Eligibility setting** at setup (both modes): 2026 rule (5 seasons; some seniors leave after year 4) or Classic (4 seasons + redshirt; non-starting freshmen usually redshirt). `Dyn.yr()` labels FR/SO/JR/SR/5TH or RS FR…
- **Separate ratings:** every player has an archetype and 5 position attributes (speed, throw power, man coverage…), computed from his id and overall, so they cost no save space (`Dyn.attrs`). Shown on the player card.
- **Defense is simmed** (owner's call), but defenders get tackles, sacks and INTs, weighted by player quality. A team's best pass rusher and its coverage group change sack, completion and INT odds. Kickers and punters have stats, and their ratings change FG% and punt distance.
- **Engine:** accelerated clock for short quarters, scoring tuned to about 26 points per team in full games (about 22 with 5-minute quarters), weather (clear/heat/rain/snow/wind) by home state and week, with effects and rain/snow on the field, timeouts (yours plus CPU), choosing XP or 2 after your TDs, kick deep or onside on your kickoffs, CPU onside kicks, kick and punt returns (including return TDs), Audible (pre-snap play change), and **Sim the snap** (light coach mode: you call it, the sim runs it).
- **Simple injuries:** starters can miss 1 week to the whole season, and the lineup skips injured players. There's an injury report on the week tab.
- **Rivalries:** protected rivalries are built into the conference schedule (ring ordering keeps rivals adjacent) and into non-conference slots, and they mostly land late (rivalry week). The record book keeps rivalry series records.
- **Bowls** use conference tie-ins (Citrus = SEC vs B1G, etc.), filling with the best available teams.
- **Awards tab** (Heisman watch during the season; every award, All-Americans and All-Conference once the vote happens after championship week). The weekly Heisman watch is also on the week tab. **Record book tab:** league champions plus real 1936–2025 champions, league Heismans plus real 1935–2025 winners, program records, single-season and single-game records, rivalry series.
- **Coach of the Year** rewards overachievers (a G6 playoff team usually beats an undefeated blue blood), with some love for champions.
- **AD goals** (Dynasty): school- and prestige-specific (win target that rises with recent success, CFP/bowl, conference, beat your rival, 4★+ signings), an AD personality (Win now / Patient builder / Rivalry obsessed / Recruiting focused) and a long-term goal. Goals drive job security. Shown on the Trophy case tab and reviewed in the offseason.
- **Coordinators (light):** OC and DC with a trait (play caller = game rating, developer = faster development, recruiter = more hours) and a level from 1 to 5. They can be poached after big years. A "Your staff" offseason step hires replacements.
- **Recruiting:** dealbreakers (playing time, close to home, prestige, contender, Power 4) cut interest to 20% if not met. They also apply to portal offers. Soft commits stay open, so you can flip other schools' soft commits and lose yours on signing day. Scouting (8 hours) reveals the true rating (gems and busts exist); unscouted recruits show a range.
- **NFL Draft** (7 rounds × 32) after signing day, with an offseason step that shows your draftees and round 1.
- **Offseason steps now:** Awards night → Coaching carousel → Your staff → Transfer portal → Signing day → NFL Draft.
- **Menu:** the featured matchup is now a random real rivalry each visit. The mid-play "BROKEN TACKLE" banner is now a small chip at the top edge (owner said it blocked play).
- **Not done / known:** a full season sims in about 0.7 s (it was 0.2 s) because of awards and injuries. Save is about 1.1–1.2 MB raw (about 250 KB packed). Award sweeps by one QB are possible. Defensive player stats are simmed even in games you play.

### Stage 4.6 (done, Dec 11)
- **Archetypes affect play** (engine.js `arc()`, `TGB`). Dual-threat QBs run about twice as often and pocket passers rarely run. Pocket passers +1.5% completions; field generals take fewer sacks. Deep threats and vertical TEs get more big plays; possession and route WRs catch more. Elusive backs break long runs and power backs score more at the goal line. Speed rushers get more sacks, power rushers stop the run, man corners allow fewer completions and zone corners pick off more.
- **Defense everywhere:** Leaders tab (tackles, sacks, INTs, FGs), in-game box score (team sacks/INTs + tackle, sack, FG leaders), and defensive stat lines on portal rows and player cards.
- **Coach this drive** (app.js `coachDrive`): call plays and the sim runs them until the drive ends ("Play it myself" to take back over).
- **Weather changes** at quarter breaks (engine `wxShift`; snow only at cold-state schools), with wind streak and heat shimmer visuals.
- **Neutral-site rivalries:** Red River (Cotton Bowl, Dallas), Florida–Georgia (Jacksonville), Army–Navy.
- **Team stats page** (League → Team stats; `L.s.ts`): scoring, yards, pass and run offense/defense, turnover margin, sacks.
- **Record book additions:** career records (logged when a player's college career ends), coaches by career wins (AI coaches carry `cw`/`cl` between jobs), best team seasons, your seasons (the old History tab, now merged in).
- **Recruiting class rankings** (`Dyn.classRanks`; top 25 commits weighted). The AD recruiting goal is now "Sign a top-X class" (10/25/40/60 by prestige).
- **Keeping your players** (new offseason step between Staff and Portal): an at-risk list with % and reasons, 4 meetings (+1 with a developer coordinator), and the choices Promise playing time / Sell the program / Coordinator sit-down / Let him go. Promises are checked at season end (start half the games), and a roster trust meter (`L.trust`) moves up and down and scales everyone's risk. `Dyn.riskOf` is the same formula the portal uses for your team.
- **Tabs grouped:** This week / Team (roster, depth chart, recruiting) / League (Top 25, standings, schedule, playoff, leaders, team stats) / Awards & records / Trophy case; sub-tabs are chips. `Hub.go(tab)` jumps to any tab (used by the QA script).
- **Removed:** the History tab (merged into the Record book) and the legacy Season awards path. Saves made before Stage 4.5 can't be loaded (they show "Old version").
- **Speed:** the Heisman watch now reads stats directly. A full season is about 0.6 s in Node.

### Stage 4.7 (done, Dec 11)
- **Conference schedules match 2026:** SEC 9 games (`CONF_GAMES.SEC=9`; protected rivalries stay annual). ACC: 2026 is a transition year (Clemson, Georgia Tech, Florida State, North Carolina and Boston College play 8, the other 12 play 9); from 2027, one rotating school plays 8. SEC and ACC teams get at least one Power 4 non-conference game (two if they play 8 league games). Rare short schedules get a 13th game.
- **Scoring** tuned: full regular seasons average about 27 points per team (best offenses 44–49, best defenses about 11–12).
- **Difficulty** (Freshman/Varsity/All-American/Heisman): set in Exhibition setup and new Season/Dynasty (`L.diff`). The engine `DIFF` shifts the edge on simmed snaps in your games; field.js `setDiff` changes defender speed on your snaps.
- **Penalties:** about 5.5% of simmed snaps (false start, holding, offsides, pass interference), plus PI on some of your incompletions and holding on some of your long gains. Shown in the box score.
- **Playbook:** 18 plays (added RB screen, bubble, hot outs, slot fade, RPO glance, HB toss, power, QB sneak). Coach-mode biases cover every play.
- **Exhibition uses the real league:** your loaded save if there is one (`Hub.L`), otherwise a fresh league built on demand.
- **How to play** dialog on the menu.
- **Portal rows show dealbreakers.** Portal players carry `db` and `hs`.
- **Record book:** award winners by year (year chips).
- **Player development report** on signing day (biggest jumps), from `o.devRep`.
- **Save backups:** "Back up" downloads a JSON save, and "Load a backup file" restores it into the first empty slot (`Store.exportSlot`, `Store.importTo`).
- **Recruiting visits:** host up to 3 board recruits at a home game, with a bigger boost if you win and extra for ranked or rivalry opponents (`Dyn.invite`, `visitsResolve`).
- **Playoff committee rankings:** from 4 weeks before the end of the regular season, Top 25 toggles AP vs Committee. The committee adds strength of schedule (`Season.cfpRank`), which is also used for playoff selection.

### Stage 4.8 (done, Dec 11)
- **What Season mode is** (explained to the owner): the "just play football" mode in the same world as Dynasty, with no management. The sim runs recruiting and offseasons.
- **Clock management:** you get Kneel, Spike and a Hurry-up toggle late in each half (app.js `clockBtns`). The CPU kneels to end games and halves (engine `cpuKneel`, which accounts for the defense's timeouts and the accelerated clock).
- **Mid-game injuries** (engine `injuryCheck`, about 0.26% per snap): a starter goes down, the backup from `engineRoster().b` comes in, and it's logged. After the game `Dyn.injuries(L,g,G)` turns it into weeks missed. Each game copies its rosters (`rosterSrc`), so swaps don't leak.
- **Fake punts and fake field goals:** one tap, and the sim decides (`E.fake`); success odds depend on distance and team edge. The CPU fakes rarely (trailing, second half, short yardage).
- **Game-by-game stats** for your team's players this season (`L.s.gl`), shown on player cards.
- **Legacy scores** (awards.js): player = 100 per Heisman + other honors (capped at 45) + 20 per national title + best single season. Coach = wins + 40 per national title + win% bonus. **Legends:** 14 real coaches (records through 2025 from Wikipedia's coaching wins list; titles cross-checked with the champions list) and every real Heisman winner (scored on Heisman wins, a same-year title and the Heisman season only, which is why other honors are capped for league players).
- **Legacy (final version):** one formula for everyone: every honor at full value (`AWV`: Heisman 100, Maxwell/Camp 25, first-team All-American 15, all-conference 5…) + 20 per national title + career production (`prodC`). **21 legends** with full college careers from Wikipedia (`LEG_P` in awards.js): Burrow, Tebow, Lamar Jackson, Mayfield, Vince Young; Sanders, Walker, Henry, Ricky Williams, Jeanty; DeVonta Smith, Fitzgerald, Calvin Johnson, Crabtree, Desmond Howard, Jeremiah Smith (through 2026, still playing); Woodson, Suh, Kuechly, Chase Young, Travis Hunter.
- **Breakable real records (Stage 4.10):** `World.REC` in world.js holds real records through 2025 as `[value, holder, school, years]`: national (FBS) single-season, career and single-game for passing, rushing, receiving yards and TDs plus sacks, interceptions and tackles; each conference's single-season and career passing, rushing and receiving yards and TDs (null = not on file; most gaps are Sun Belt, American, C-USA and MAC). `Awards.rbook(L)` copies them into `L.rb.rec` on first use. `recCheck` runs after every game (season totals so far, career = `p.cs` + this season, single game), logs breaks to `L.rb.recLog` and `L.s.recs`, and stores them on the player as `p.rb`. Legacy: national season +30, career +40, single game +15; conference season +10, career +15 (`RPTS`). Real legends get the same points for records they still hold (`realRecPts`). UI: Record book "National and conference records" sheet with conference chips and "Record-breaking moments"; "Records broken this season" on This week; Records on the player card.
- Early NFL entry now scales with overall (3+ seasons used: 86+ 75%, 82+ 45%, 78+ 15%) so career totals stay closer to real ones. Sacks are spread a bit wider (`SKW`, gentler quality curve) so the 24-sack record is rare.
- **Hall of Fame (real rules, selective):** only first-team All-Americans, eligible 5 seasons after their last college season; each class takes at most 4 players with legacy 160+, best first. Coaches need 180+, 3 years after leaving, 1 per year. The rest wait on the ballot. The retiring user coach goes in immediately if 230+. Record book: Hall of Fame, coach legacy board, player legacy board. Trophy case: your coach legacy and rank, plus **Retire** (two taps). Retiring ends the career; everything stays browsable.

### Device layouts (done, Dec 11)
- Checked at 7 sizes with /tmp/devqa.py-style screenshots: phone/Duo folded 390×844, small phone 375×667, Duo open 860×900, iPad portrait 820×1180, iPad landscape 1180×820, laptop 1440×860, phone sideways 844×390.
- **Phone sideways** (`@media (orientation:landscape) and (max-height:520px)` in index.html): the menu becomes two columns (brand and featured game on the left, mode buttons on the right) with smaller type, so every mode is on screen. The hub matchup card, news lead and champion banner shrink.
- **Wide This week** (900px+): everything stays in the left column and the Top 25 games list fills the right, instead of the left going empty under the matchup.
- **Foldables that report a hinge** (`horizontal-viewport-segments:2`): the game, the dynasty columns and This week split at the fold using `env(viewport-segment-*)`. Browsers that don't report the fold ignore it, and the normal 600px+ two-column layout still applies when opened.
- **Field sharpness:** canvas resolution is capped at 2× on phone-size screens (2.5× elsewhere) to save battery and keep frame rate up.

### Saturday night TV look (done, Dec 11)
Owner picked "Saturday night TV" out of three directions (vs console menus, coach's war room). Only visuals changed.
- **Field (field.js `fieldCache`):** night grass, light pools from towers on both sidelines, darker edges, a padded home-color wall and student section behind each end zone. Players get two soft shadows (one per light bank), a dark outline and a helmet shine. A screen vignette (`vignette()`, cached at half size) and a glowing first-down line are drawn each frame. A small "GAMEDAY" network bug sits top right.
- **Pre-snap lower third:** offense chip, ball spot ("LSU 32") and down and distance, top left of the field.
- **Big moments:** touchdowns, interceptions, fumbles, safeties and pick sixes get a full-width team-color stinger with a light sweep behind the banner (`big` flag set in `end()`), lasting 2.3s. Crowd camera flashes during celebrations.
- **Panels (last `<style>` block in index.html, "Saturday night TV skin"):** every `.sheet` is black glass. It works by redefining `--ink`, `--sub`, `--line`, `--soft` and `--btn` inside sheets, so old rules turn light-on-dark automatically. Text on yellow is forced back to dark there. Your-team rows get a yellow fade and edge. Menu mode cards and buttons are dark glass with a yellow edge.
- `Field._st()` returns the live play state (testing only).

### Dynasty home and "You run" setting (Dec 11, after the owner's first real playthrough)
Owner played Dynasty and found it clunky, ugly and confusing ("I never know what I'm doing"). He also said the on-field games aren't fun yet; that is the next job.
- **You run** (`L.manage`: light / medium / deep, picked on the new-dynasty screen and switchable in the To-do card). Old saves count as deep. Light: staff recruits at near full strength (`staffWeek` uses eff .95 and chases top recruits when `L.manage==='light'`), handles the lineup, hires coordinators, keeps players, offers up to 4 portal players and runs signing day. Medium: you run recruiting, portal and depth chart; staff hires and player meetings run themselves. `autoSteps()` in hub.js skips the offseason steps you handed off; `staffDid()` lists what the staff did on the signing-day screen.
- **Home screen** (hub `week()`): matchup with Play it / Sim it (Sim it now sims the whole week), a "To do this week" checklist (`todoCard`: recruiting hours, injuries, your game), a season glance (record, AP rank, conference place, recruiting class rank), top stories, then 8 games from around the country. Tabs are now Home / Team / League / Legacy (trophy case moved under Legacy).

### Aimed passing and pacing (Dec 12)
Owner said the games weren't fun. First pass at making them a game of skill:
- **Aim it yourself (default):** in the pocket you press and drag; the throw goes to the spot (drawn 46px above your finger, `AIM_UP`), not to a receiver. While aiming, the game runs at 70% speed. It draws a dotted arc, a landing ring (green = a receiver will be there and open, yellow = he'll be there but covered, red = nobody), faint dots showing where each receiver will be when the ball lands, and a pocket-clock ring under the QB that drains as rushers close in. `throwSpot()`, `arcFor()` in field.js: short throws are bullets, longer ones get more arc. The nearest receiver within 4.2 yds goes up for the ball; nobody there = incomplete, or a 30% pick if a defender is within 1.2 yds.
- "Passing: tap a receiver (easier)" toggle at the bottom of the play sheet (`PREF.aim`) brings back the old auto-led throw.
- Tips are rarer (radius .62 yds for bullets) and a tipped ball is picked 13% (17% on lobs). With a stand-in player aiming with about 1 yd of error: 54% completions, ~5% INT, ~20 yds per completion.
- **Pacing:** 1.0s after the whistle (2.6s after a TD), CPU plays tick every .75s. **Phone portrait:** the field takes 80% of the screen while the ball is live (`body.inplay`), and the play sheet comes back between plays.
- **Players:** a bit bigger, and the helmet sits up off the shoulder pads with a small shadow so they read as standing players.

### Audit batch 1: game feel (Dec 14)
Owner asked for a 42-item audit, then said "do them all". Working in batches. Batch 1:
- **Zoom camera** (field.js draw): on screens under 700px wide the view pushes in to 1.32x on the ball carrier (1.25x on returns) and eases back out between plays. It's a canvas transform (`zf`, `zfx`, `zfy`); `toField` inverts it for touch input. Overlays draw after the transform is reset.
- **Midfield logo** is smaller and see-through.
- **Commentary captions** (`CALLS`, `say()`): one short line at the snap, throw, catch, broken tackle, open field, first down, TD, INT, sack, fumble or incomplete. Drawn top center.
- **Throw grades** for aimed throws: DIME / ON TARGET / CATCHABLE / OFF TARGET / OVERTHROWN, floating at the landing spot.
- **Replays:** every live play is recorded (positions every other frame, `snapF`/`applyF`). Plays of 20+ yards, TDs, INTs and fumbles offer "Watch the replay" at the top of the next play sheet; it plays at half speed with a REPLAY bug. Tap the field or hike to skip.
- **Crowd sound:** a low stadium bed during games (`SFX.ambient`) that swells on big plays (`SFX.roar`), louder when the home team does something good.
- **Day and night games** (`F.setTime`): rivalries are at night, other games are spread by a hash of the two teams. Day games drop the light towers and use a lighter vignette.
- **Weather tint:** rain darkens the field, snow whitens it.
- **Clutch moments:** a late, close TD or INT gets a longer banner and a stakes line (GO-AHEAD SCORE, CUTS THE LEAD, ICES THE GAME, HUGE TURNOVER). `info()` in app.js passes `clutch` and `trail`.
- **Uniform clash:** when the two team colors are close, the road team goes all white, helmets included (`kit`, `cdist`).
- **Play-by-play** shows 3 lines on phones.

### Audit batch 2: offense and defense (Dec 14)
- **Watch your defense** (on by default, toggle in the defense sheet, `PREF.wd`): the CPU's normal snaps (not kicks, tries, returns or fourth downs) play out on the field. `E.cpuScrimmage()` decides; app `next()` calls `F.setup(info+dcall)` then `F.cpuRun()` after .9s. The field result goes through `E.userPlay(r)` like your own plays. Your call sets the coverage (zone = C2/C3/C4, man = C1, blitz = C0, stop the run = C1/C0, prevent = C4). The CPU offense uses the QB read and runner logic that used to be test-only (`aiQB`, `lane`, `aiSteer`, now in field.js). CPU plays run at 1.35x. Difficulty speeds up the CPU side either way (defense when you have the ball, skill players when it has the ball). Touch and keys don't work during CPU plays; the open/covered rings and pocket clock are hidden.
- **Stars feel like stars:** dynasty rosters carry each player's rating (`o`). Speed scales with it, receivers catch more contested balls and drop fewer, ball carriers break more tackles, good tacklers miss less. 90+ players get a gold star over their head. Dual-threat and elusive QBs are faster.
- **Stiff arm** (button, or the D key): for .45s tackles are 40% less likely, and a defender who bounces off goes down. The carrier's arm is drawn out.
- **Playbook** went from 18 to 27 plays: Stick, Curl flat, Double posts, Sail and out, PA boot, PA shot, Counter, QB keep, QB power. `hole:-1` now means "straight up the middle"; other negative holes go left.
- **Play action:** linebackers bite for .75s and safeties sometimes for .4s.
- **Kicking:** each game has wind (calm to 24 mph, stronger in windy weather) that shifts the field goal green zone. Late and close, the needle moves 15% faster and says "Game on the line".

### Batch 1-2 check and batch 3: clarity (Dec 14)
Fixes from re-checking batches 1 and 2:
- A replay could still be running when you picked the next play, and the pick landed on the replayed play. `setPlay`, `setup` and `cpuRun` now end any replay first.
- The clutch line said "ICES THE GAME" for a tie-breaking TD. A tie now counts as GO-AHEAD SCORE.
- When the CPU should kneel out the clock, the engine runs the snap instead of the field (`cpuScrimmage` checks `cpuKneel`).

Batch 3:
- **Settings** (menu → Settings, `paintSet` in app.js): sound, passing (aim or tap), play returns, watch your defense, how fast the other team's plays run (normal 1x, fast 1.35x, faster 1.8x; `PREF.cpu`, `F.setCpuSpeed`), and a reset for the tips. The menu's Sound button is now inside Settings.
- **First-time tips** (`TIPS`, `tip()`): one card each for calling a play, aiming, running, defense and kicking, shown once (`PREF.tips`). The aiming and running cards pause the play (`F.pause`) until you tap Got it. This is lighter than the full practice drive the audit described.
- **Colorblind-safe rings:** open is a solid ring, tight is dashed, covered is dotted. The aim ring already says OPEN / TIGHT / NOBODY THERE.
- **Plain words:** the coverage look now says what it means and what beats it.
- **Home Screen app:** manifest.json, icons (icon-180/192/512.png), theme color, full-screen launch, no rubber-band bounce.
- Saves already had Back up and Load a backup file (Saves sheet).

### Batch 4: Dynasty and Season moments (Dec 14)
- **Pregame card** (`pregame(mg)` in hub.js, Home screen under the matchup): what kind of game it is (College Football Playoff, conference championship, bowl, rivalry week, Top 25 showdown, home or road game), what's riding on it (bowl eligibility, Top 25 entry, staying unbeaten, rivalry, how many wins the AD still needs), three keys to the game (their best non-lineman player, your offense vs their defense, their offense vs your defense), and the rating matchups.
- **Your stars** (`starsCard`): your passing, rushing, receiving and defensive leaders, with their Heisman race spot if they're in the top 10.
- **Big moments** (`moment()`, `moments()`): full-screen confetti cards, shown once each (`L.seen`): national champions, conference champions, made the Playoff (with seed), and signing day (class size, headliner, biggest offseason jump). After the season ends, the conference and Playoff cards are skipped so only the title card shows. The crowd roars.
- **Hot seat:** with job security under 35, the to-do list says so.
- Not done from this batch: easier-to-read stats tables (#32), and AD meetings or contract talks beyond what job security and the AD review already show.
- The browser tests now hide `.moment` cards (`setInterval` in dynqa.py) so clicks aren't blocked.

### Full audit fixes (Dec 14, afternoon)
- Returns now have the Stiff arm button too, and show the running tip the first time.
- The defense tip holds the CPU's snap until you tap Got it.
- A brand-new coach no longer shows "No. 15 all time" on the legacy board with 0 legacy.
- Pregame stat labels shortened so they don't wrap on phones.
- First-down line glow drawn with a wide faint stroke instead of canvas shadow blur (cheaper every frame). At 4x slowed CPU the field runs about 27 to 30 frames a second during plays.

### Toward 100% before Road to Glory (Dec 14)
- **Defense balance** (`/tmp/drive.js`-style test: the CPU offense drives from its 25 against each call in the real field code). Before: blitz caused 49% sacks and the CPU averaged about 1.1 points a drive. Now the CPU QB gets rid of the ball faster against pressure and blitzes (`aiQB` thresholds; `qbT` 1.35-1.7s vs C0, 1.5-2.0s vs C1), and CPU skill players get +.25 speed (+.2 more against man). Stop the run now uses C1 or C3 instead of C0. Points per drive by call: zone about 2.4, man 2.3 (boom or bust), blitz 1.6, stop the run 1.7, prevent 3.2 (gives up long drives, few big plays), mixed about 2.1. Real FBS is around 2 a drive. Sack rate 1-6%.
- **Halftime** (`halftime()` in app.js): the score, total, passing and rushing yards, turnovers and first downs, plus up to three plain-words notes on what's working, before the second half.
- **Phone tables:** roster and record-book tables scroll sideways with the name column pinned; rows are taller.
- **Record book:** checked the national records against current sources (Zappe 5,967 and 62; Keenum 19,217; Keenum and Gabriel tied at 155; Sanders 2,628; Flugence 193; Martial 577 is still the FBS record; Fordham's James Conway broke the all-Division I mark in 2025 but that's FCS). Conference records not yet checked one by one.

### Road to Glory, stage 1 (Dec 14)
Owner's choices: start at signing day, you call your own plays, earn the job at big schools, QB only.
- **Menu → Road to Glory** opens `#srtg`. You pick a name, a style (pocket passer or dual threat), a recruit rating (3-, 4- or 5-star = 69/74/79 overall), difficulty and quarter length. Signing day shows 6 offers from a prestige band that matches your stars (`rtgOffers`), each with how good the current QB1 is and your shot at starting. Commit creates a Season-mode league (`L.mode='season'`) with `L.rtg={name,num,style,stars,ovr,att:{acc,arm,spd,read},team,qb1,starter,trust,prac,yr,done,draft}`.
- **You are the QB:** `Season.team()` swaps your player into your team's roster (with your rating and style) whenever you're the starter, so your stats count in simmed and played games, show up in the leaders, and can win the Heisman. Your rating nudges the team's offense rating.
- **Home:** a career card (`rtgCard`): QB1 or QB2, your year, the coach's trust bar while you're the backup (70 = starter), your season line, Heisman spot, four attributes, and a weekly practice pick (accuracy, arm, film study, footwork; `rtgPractice`) that raises an attribute and, as a backup, trust. Backups can only sim; starters can play.
- **In your games** (`E.g.rtg`): you call and run the offense. Your defense's calls are made for you and its drives go by quickly, with no defense sheet. Kick returns are off.
- **Each offseason** (`rtgOffseason` on Start next season): attributes go up, the starter ahead of you may graduate, and a Sophomore/Junior/Senior year card shows. After year 4 comes a draft result by overall (first round at 90+, down to undrafted) and the career is complete.
- Moments: Day one starter, Welcome to campus, You're the starter, Heisman Trophy, Drafted.
- Next stages: high school games, recruiting visits, transfer portal, coach relationship and playing time as a backup, a Heisman ceremony for you, NFL draft night, a career trophy case.

### Road to Glory audit and your-guy avatar (Dec 14)
- **Bug fixed:** your QB was never on the awards ballot (awards are built from roster lineups, and your player isn't a roster player). `Awards.pool` now adds him for your team with his own stats (`p.rtgName`), so he can win the Heisman and other awards. Simmed seasons at Alabama: a 92-rated starter won about 3 in 8 and was a finalist 7 in 8; an 86 won about 1 in 8; at UNLV none, because team success weighs in.
- **QB1 rating:** offers show an estimate; after you commit, the real starter's rating from the roster is used to decide if you start.
- **Saves:** starting any new game (season, dynasty or Road to Glory) copies whatever was in the autosave into the first free slot first (`keepAuto`), so a dynasty isn't overwritten. Road to Glory saves are marked mode `rtg` (store.js), so the Season button won't open them. The Road to Glory menu button continues your current career, or starts a new one if you don't have one going or your career is complete ("Start a new career").
- **Avatar** (`avatar(a,c1,c2,num,size,extra)` in hub.js): an original head-and-shoulders drawing in SVG wearing your team's jersey and number. Choices: 6 skin tones, 8 hairstyles (short, fade, buzz, curls, twists, locs, flow, bald), 6 hair colors, 5 facial hair options, eye black, headband (`L.rtg.av`). Pick it on the setup screen with a live preview, change it from the career card ("Edit look"). It shows on the career card, on Heisman watch rows, and on every Road to Glory moment card; the Heisman card adds a trophy.
- Known gaps: backups never get playing time, and on 4th down you choose punt or field goal even though the coach should.

### Road to Glory, stage 2 and a double audit (Dec 14)
- **Backups play.** `Season.team()` puts your QB on the depth chart: as QB1 when you start, or as the starter's backup (`QB.b`) when you don't. The engine's mid-game injury swap brings you in automatically. `Season.rtgBench(G,side,r)` also puts you in for garbage time (4th quarter up or down 24+ late, 31+ any time, or 35+ late in the 3rd). `Season.rtgStarts(L)` is true when you're the starter or when the roster's top QB is injured (spot starts). After each game `rtgGame()` sets `L.rtg.last` and adds coach's trust: spot starts and injury relief can win the job; garbage time tops out at 65 trust.
- **Suit up.** As QB2 the Play button says "Suit up". The game sims from the sideline (`sideline()` in app.js) until you go in, then a "You're in" card hands you the offense. If you never get in, the final screen says so. The final screen shows "Your day" for Road to Glory games.
- **The coach makes the kicking calls** in Road to Glory: 4th down (`CFB.fourthCall()` / `CFB.doFourth()`, the same logic the CPU uses), extra points / two-point tries and kickoffs. When he goes for it, the call sheet shows no punt or field goal buttons.
- **Audit fixes:** coach-mode 4th-down plays used to be overridden by the CPU's punt/kick decision (now `play({go:true})`). Your QB rating now changes the team's offense by the real gap to the QB he replaces (was a fixed 80 baseline). Your QB can't be injured by the engine (`nohurt`). The offseason re-reads the real new roster for QB1 (seniors gone) instead of a guessed drop.
- **High school senior season:** a "High school" name on setup, then three games (rivalry night, state semifinal, state championship) you can play or sim. A strong season moves you up a star; a state title adds +1 overall and a trophy. Lose the semifinal and the season is over.
- **Signing day:** offers now read the real QB depth chart (a league is built before offers, `rtgLeague()`), showing QB1's overall and class. Up to 3 official visits: the coach's pitch, the gameday crowd, +15 starting trust at that school, and 2 "interested" reach schools that might offer on a visit.
- **Season end:** `rtgSeasonEnd()` saves your season line (`L.rtg.seasons`) and trophies (`L.rtg.trophies`: awards, Heisman finalist place, national/conference titles, Playoff, bowl wins, state title, draft). The career card shows a **trophy case** and a **season-by-season table**.
- **Heisman ceremony** when you're a finalist: four finalists on stage with faces (others get a face made from their name, `avFor`), then "Open the envelope".
- **Transfer portal** (once per career, after a season): 5 schools matched to your overall, with their returning QB. **Declare early** after your junior year if you're 84+. **Draft night** after your senior year (or when you declare): your pick from overall, awards and production (`rtgDraft`), with an NFL team and a reveal.
- **Tests:** /tmp/s2qa.py and /tmp/s2b.py (browser: high school, visits, suit up, 4th down, ceremony, portal, transfer, declare, draft), /tmp/bench.js and /tmp/fill.js (node: garbage time, spot starts). All repo tests and every older browser script pass (older scripts were updated for the new high school step and tips).

### Content and logic audit fixes (Dec 14, evening)
- **Road to Glory progression slowed.** Practice gains are smaller and taper near the top (`rtgPractice`); offseason growth tapers above 85 and gives a little extra for real snaps (`rtgOffseason`). A 5-star who starts ends around 92; a 4-star around 87; a 3-star around 82. Weeks you sim without picking a focus practice your weakest area automatically (`rtgAuto` in `step`).
- **The quarterback's own rating drives passing in sims** (engine `play()`: `qd` from the QB's overall, centered at 71, the league's median starter): completion rate, picks, sacks, yards per catch and big plays. A 95 at Alabama averages about 5,000 yds and 54 TD; at UL Monroe about 3,900 and 33 (a 75 there: about 3,200 and 22). League scoring is unchanged (engine-stress ~24.6 pts/team at 15-min quarters).
- **Trophy case timing:** `rtgCard` closes out the season (`rtgSeasonEnd`) before it draws, so the new row and trophies show right away. The Heisman ceremony also opens the season-end envelope (`L.s.heis`). Your season line shows on the card as a backup too.
- **Awards spread out:** best-at-position awards (O'Brien, Unitas, Doak Walker, Biletnikoff, Mackey) use `posv` (team success counts about a third as much as for the Heisman), linemen and defenders lean less on team record, and Power 4 / Notre Dame players get a small schedule bump on every ballot. The national champion now wins about 2-6 of 19, not 8+.
- **Recruiting:** each AI program now leads for about one class worth of recruits (its open spots), so blue bloods no longer show 150 commits. When the staff recruits for you, it only chases as many recruits as its hours can work (about 20 hours each); light mode uses its full 0.95 pitch. LSU/Alabama staff classes now rank about 2nd-12th; UL Monroe's about 30th-50th.
- **Schedule:** a team never gets a 13th regular-season game unless it's at Hawai'i (the real exemption).
- **Text:** counts read "1 sack", "1 tackle", "1 week" and so on; "an 81-rated"; How to Play covers Road to Glory and the stiff arm; the Road to Glory menu card matches the others; "New career" button in the menu footer.
- **Made-up names only:** `REAL` (dynasty.js) and `REAL_N` (engine.js) block well-known real player names (Bryce Young, Lamar Jackson and others); a match gets a different last name.

### Passing feel (Dec 14, night)
- **Momentum:** `moveTo` now accelerates toward the target instead of snapping (offense `ACC` 32, defense `ACC_D` 48 yd/s²; brakes smoothly as it arrives). Receivers run through each route break and plant on sharp cuts (`runRoute`: speed drops to 30–72% depending on the angle, then they drive out of it at 96% of top speed). The ball carrier you steer is unchanged (still instant).
- **The QB moves while you aim:** he slides toward the side you're aiming (up to about 3 yards) and steps up on throws 14+ yards downfield. On PA boot he really rolls out to the right after the fake. Throwing on the move costs a little accuracy.
- **Throw touch (aim mode):** flick as you let go (finger speed ≥ 0.75 px/ms) = **bullet**: about 22% faster, flat, slightly more accurate, can be tipped by underneath defenders. Hold still for 0.65 s (the ring label reads TOUCH) = **touch**: slower, high arc, sails over underneath defenders, a bit less accurate. Otherwise the game picks the arc from the distance like before (`arcFor(dist,kind)`, `aimKind()`, `TOUCH_MS`, `FLICK`).
- **Catches:** receivers and defenders put both arms up to catch or swat (`p.reach`). Lobs into tight coverage are 50-50 balls: the better player usually wins, with a CONTESTED CATCH grade. About 15% of deflections pop up as a live tipped ball either side can catch. Deep balls go to slow motion for a beat as they come down.
- **Balance check** (`/tmp/off5.js`, AI QB): completions are a little deeper (about 19 yds per catch vs 16), completion and interception rates are close to before, and runs gain a bit more (3.4 vs 2.8). CPU offense points per drive by defensive call: zone 2.5–2.9, man 2.2, run 2.0, blitz 1.4 (before: 2.4, 2.3, 1.7, 1.6).

### Deeper football (Dec 15)
Built in field.js / app.js / engine.js:
- **Flip** (`Field.setFlip`, `flipped`): mirrors the whole formation and the defense lined up on it; zone landmarks, the QB's drop, play-action fakes, boot rollouts and run holes all mirror (`sgn()`, `mx(k)` in field.js). Toggle on the call sheet ("Flip plays", which also mirrors the thumbnails with `#call.flipd`) and in the selected-play panel (F key). The CPU offense flips half its plays.
- **Routes are rebuilt from where each receiver stands** (`buildRoutes()`), at the snap and whenever the formation changes.
- **Hot routes** (`Field.hotRoute(pos,route)`, `HOT`, `receivers()`): pick a receiver, then slant / go / out / curl / flat. Changed routes draw in blue (`st.hot`).
- **Motion** (`Field.motion(cb)`, M key): the slot jogs across (`premotion`, runs in the loop while `phase==='pre'`). In man coverage (C0/C1) his defender runs with him; in zone the second level just bumps over. When he sets, the field shows a red MAN chip (and rings the defender who followed) or a blue ZONE chip, and the panel explains it. Snapping mid-motion keeps his running start. On runs, a blocker who motioned away from his man picks up the closest defender.
- **Return blocking**: kickoffs set a five-man wall across the field with a lane assignment each (`p.wall`, `p.mark`), three men pick up the first coverage players, two escorts run ahead of the returner (`p.esc`). Punts: the outside men jam the gunners and the rest wall off one sideline (`st.retDir`); the field draws a WALL arrow for the first 1.5 s and the panel says which side. Blockers aim at the defender's path to the ball, not at the defender. Harness `tests/sim/ret.js` (`WALL=1` follows the wall): kickoffs about 21 yds, punts about 9.5, return TDs about 0.5–1%.
- **Momentum** (engine `g.mo`, -100 away … +100 home; `swing`, `momOf`, `moTick`): TD 18, turnover 22, turnover on downs 18, fake stopped 16, safety 15, missed FG 10, three-and-out 10, 20+ yard play 8, FG 6, sack 5; fades 1.5% a snap, the home crowd adds +0.15 a snap. Effects: `edge()` +/-0.25 at the extremes (every simmed snap, all leagues), your QB's throw error x(1 - 0.12 x momentum) (`info().mom`), crowd bed volume (`SFX.level`). Shown as a thin bar under the scorebug (`#mom`), a "Momentum · TEAM" chip on big swings (`takeMoSwing`), and a Momentum row in the laptop stats panel.
- **Control a defender** (Settings, or the Control button on the defense sheet; **off by default**): LB1, S2, CB1 or DE2 (`Field.setCtl`, `PREF.dctl`). During watch-your-defense snaps you drag and he runs to your finger (arrow keys on a computer); let go and he plays his assignment. Blue ring and YOU label; first-time tip.
- Also fixed: the laptop Team stats bars were squeezed into three clipped columns by a hub CSS rule with the same class (`#info .bars`).
- Balance after the build (similar to before): off5 cmp ~50%, INT ~9%, 18–20 yds per completion; drive.js zone 2.3–2.5, man 2.4–2.6, blitz 1.8–1.9, run 2.2–2.5, prevent 3.5–3.6 pts/drive; engine-stress ~24 pts/team; season-sim issues 0.
- Tests: `tests/browser/deepqa.py` (flip, motion, hot route, punt wall, defender control). `wdqa.py` now hides the tips (it used to stall on the first tip card; same on the old code).

### Presentation (Dec 15)
- **Animated players** (`drawPlayer` in field.js, all canvas code): legs in team pants that stride with speed, arms that pump, reach for catches, punch on blocks, stiff-arm, carry the ball and wind up and throw (`p.throwT`), shoulder pads, the number on the back (kept upright), helmet with stripe, facemask cage and shine. Tackled carriers, sacked QBs and diving tacklers fall and lie out (`p.fall`, `p.dive` = {t, a}); a replay clears and restores them. Team kit adds `pant` and `glove` (`kit()`).
- **Stadiums** (world.js `STAD`: name, nickname, capacity, look for all 138 schools; `SITEV`: bowl, playoff and title-game venues). Looks: Boise State blue turf (`blue`), Coastal Carolina teal (`teal`), Eastern Michigan gray (`gray`), Tennessee orange-and-white checkerboard end zones (`check`), LSU yard numbers every 5 (`five`). `Field.setVenue(v)` at game start (app.js `venueFor`: home stadium, a named neutral site from the hub's `site`, or a generic one). The crowd is two cached layers (sitting / on its feet, the band sways in the student section behind the end zone); `Field.rockCrowd(sec)` switches between them on big home plays and home-defense third downs. The crowd shows wherever the stands are on screen (behind the end zones; along the sidelines on wide screens).
- **Welcome card**: "Welcome to Neyland Stadium · Capacity 101,915" over the field before the first play; the game starts after 2.6 s or a tap, so it never covers a live play.
- **Voices** (sfx.js `SFX.speak(text,'pbp'|'pa')`, `hush`, `voice` setting saved as `gd-voice`): the browser's built-in speech voice calls the on-field captions (Field `hooks.call`), and a deeper, slower PA voice says the welcome, home touchdowns and field goals, home first downs ("That's another Volunteer... first down!") and "Third down! Make some noise!" (app.js `paTick`). No voices in sim-to-end or replays. Settings: Voices On/Off (needs Sound on). iPhone needs a first tap before it will speak (`SFX.unlock` handles it).
- Test: `tests/browser/presqa.py [sizes] [home teams]` (welcome card text, live play screenshots, what was spoken, page errors).

### Deeper football audit 1 (Dec 15)
- **Blitz never got a sack** on the other team's QB (0 in hundreds of drop-backs; already true before this work): the CPU QB always threw before a Cover 0 blitz could arrive. His clock against Cover 0 is now 1.3–1.95 s (`cpuRun`, `st.qbT`), so a blitz gets home about 5% of the time; points per drive against the blitz stay about 2.0–2.3.
- **The other team's formation jumped sideways at the snap** when it flipped (the flip happened inside `cpuRun`). It now flips in `setup()` when you're watching your defense (`info.dcall`), so you see it lined up the way it will run.
- **The motion read disappeared** if you changed plays after motion; the panel now keeps it (`mreadTxt` in app.js).
- **Neutral sites** (bowls, playoff, title games, neutral rivalry sites) no longer give the "home" team the crowd's momentum push (`newGame({neutral})`, `moTick`), in your games and simmed ones.
- **Selected call hard to see** in dark team colors (Navy, Michigan...): selected play and defense buttons now get a yellow outline and underline (`.pb .on`).
- **Momentum chip** moved lower so it doesn't sit on the play-by-play caption.
- **Control a defender** now turns on "Watch your defense" when you pick a position (it did nothing without it).

### Deeper football audit 2 (Dec 15)
- **Motion path**: the motion man used to jog along the line and slide right through the tight end and tackle on his way across. He now crosses a step behind the line (`st.motion.ty = los - 2.6`), and motion always finishes within 4 s. Checked the man read flipped and unflipped: the defender who follows him ends up 0.6 yds away and the panel says MAN.
- **Keyboard shortcuts** (Enter = hike, F = flip, M = motion) no longer fire while Settings / How to Play, a tip card or the stadium card is open.
- Checked and fine: hot routes rebuild from the new spot after motion and flip; momentum swings fire on your own plays as well as simmed ones; the punt wall side and kickoff wall; balance (off5 cmp 51%, INT 8%; drive man 2.3, blitz ~2.1, zone ~2.5; returns ko 21 / punt 9).
- Test fix: `b1qa.py` mistook the defense sheet's setting buttons for the play sheet when the other team got the ball first.

### Presentation audit 1 (Dec 15)
- **The crowd and band were never on screen**: the field fills the screen's width on every device, and the camera stopped at the end lines, so the stands sat just outside the view. Now: the end-zone stands are deeper (12 yds of fans, band in front, field cache spans -24…124, drawn at `Y(124)`); the camera goes up to 5 yds past the end line near the goal lines (`camTarget` clamp -17…117); and each game opens on a **stadium shot** (`Field.standsShot(info,sec)`: empty field, camera on the student section and band, crowd on its feet, then it pans up the field) under the welcome card.
- **Behind the welcome card** the field was blank and the previous game's play sheet still showed. Fixed with the stadium shot and clearing the sheet.
- **Phone memory**: the two crowd layers are now drawn at 1.25x instead of full screen resolution (`cc.cd`), so an iPad/iPhone doesn't hold three full-size canvases.
- **The PA repeated "first down"** right after the play-by-play voice said it. The PA now only calls the home team's 3rd- and 4th-down conversions (`paPrev`).
- **Stadium on the hub's next-game card** ("Tiger Stadium · “Death Valley” · 102,321 seats", or the bowl/neutral site): `App.venueFor`, `.pgv`.
- `presqa.py` now also checks the landscape phone (`phL`).

### Presentation audit 2 (Dec 15)
- **Novelty voices**: on a Mac the PA could pick the joke voices ("Grandpa", "Rocko"); they're out of the list (`pickVoices` in sfx.js).
- **Stadium card** can be skipped with Enter/Space as well as a tap (focusable, `role=button`), and Enter on it no longer also snaps the ball.
- Checked and fine: goal-line plays show the stands behind the end zone; crowd rocks on home scores and home-defense third downs; no voices in sim-to-end, replays, or with Sound off; quitting mid-sentence stops the voice; frame time the same as the old code in the headless browser (median 67 ms there; real devices are much faster); every screen size (phone, Duo folded/open, iPad, laptop, phone landscape) with no page errors.

### Synced saves with Firebase (Dec 15, live: project gameday-f3aa4)
- The owner chose **Google sign-in**. Code is done and tested with a stand-in Firebase; `firebase-config.js` holds project gameday-f3aa4 (Firestore Standard, default database, production rules from `firestore.rules` published). Checked from here: the SDK connects and reads without sign-in are refused. Google sign-in itself can only be checked by a person (owner test on phone + laptop).
- `store.js`: `fbStart()` loads the Firebase compat SDK from `vendor/` (v10.14.1, copied from npm so the page doesn't depend on a CDN), signs in with Google (`signIn()`: pop-up, falls back to a redirect on phones that block pop-ups), and keeps each slot as one Firestore document `users/<uid>/saves/<slot>` ({label, at, mode, json} with json LZ-packed base64). `pull()` runs at sign-in and whenever the tab comes back into view: newer online saves come down, newer saves from this device go up. Deleting a slot leaves a `{deleted:true, at}` marker so another device doesn't upload it again. A save over 1 MB stays on the device with a message (measured: a 20-year dynasty uploads at ~590 KB, +~3 KB a year). The old Claude-artifact sync path is unchanged.
- UI: a sign-in box at the top of the save lists (Saves dialog and the new-game screen): "Sign in with Google" / "Synced · Signed in as … · Sign out" (`syncBox()` in hub.js, `.sync` CSS).
- `firestore.rules`: each signed-in person can read/write only `users/<their uid>/saves/*`.
- **Owner setup steps** (console.firebase.google.com): 1) Add project. 2) Build → Authentication → Get started → Sign-in method → Google → Enable. 3) Authentication → Settings → Authorized domains → add `blarrycox.github.io`. 4) Build → Firestore Database → Create database (production mode) → Rules tab → paste `firestore.rules` → Publish. 5) Project settings → Your apps → Web (</>) → register "Gameday" → copy the `firebaseConfig` values into `firebase-config.js` (they are not secret).
- Test: `tests/browser/syncqa.py` (two devices sharing a pretend database: upload on sign-in, download on the other device, delete reaches the other device, sign-in box).

### Scoring, replays, cleanup (Dec 16)
- **Scoring**: simmed games were ~25 points per team at 15-minute quarters; now ~28 (real college football). engine.js `play()`: a play takes 21–33 s instead of 23–36 (a few more snaps a game), runs average 3.55 yds base instead of 3.45, completions 7.3 instead of 7.0. season-sim issues 0, favorites still win 86% at a 10+ gap. Your own played snaps are unchanged (field.js).
- **Replays show the tackle**: each replay frame also records who is going down (`snapF` `fd`), the final frame is captured when the whistle blows, the fall animates in slow motion and the replay holds the last frame for a beat.
- Section 7 (known limitations) brought up to date.

### Deeper Dynasty (Dec 16): injuries, coordinators, morale, scouting. No NIL (owner's call)
- **Injuries** (dynasty.js `hurt`, `injuries`, `heal`, `rushBack`): each injury has a name (`INJT`: ankle sprain … torn ACL) and a length (1 wk 45%, 2–3 wk 30%, 4–6 wk 18%, season 7%). The play engine picks who gets hurt weighted by position (`IW` in engine.js `injuryCheck`: RBs and LBs most, QBs least) and injury-prone players (`fr`, two or more past injuries, `p.ih`) 1.6x as often and for longer. Offensive linemen aren't in the play engine, so each team rolls 7% a game for one. A season-ending injury costs 1–3 overall (`p.lost`). **Rush back** (injury report, 1–3 weeks left): he plays now; for his next two games there's a 25% chance a game he re-injures it for 3–6 weeks (`p.rush`). A backup who starts because a better player is hurt banks fill-in starts (`p.fi`), each +1% offseason growth (max 10). Injury report card on This week and Depth chart (`injCard`, it existed but was never shown before).
- **Coordinators** (`newCoord`, `fixC`, `staffOf`): three ratings 1–5 (Calling, Developing, Recruiting), a style (OC: Air raid / Spread / Balanced / Power run, `OSTY`; DC: Blitz heavy / Balanced / Bend don't break, `DSTY`), a salary (`pay`, $150K–$1.53M by ratings) and a contract (`yrs`, 2–4). The AD's staff budget is $600K + $25K per prestige point (`budget`); you can't hire or re-sign over it. Effects: Calling = +0.25 offense/defense per point above 2 (`staffBonus`); Developing = +4% growth per point above 1.5 (`devBonus`); Recruiting = 2.5 hours a week per point above 1 (`recBonus`), and a 4 or 5 adds a scouting trip. Style: the OC's lean changes the sim's run/pass mix (`team.lean` in season.js → engine `play()`), a blitz DC adds sacks and gives up big plays, bend-don't-break the opposite (`team.dsty`). Offseason (`afterSeason`): contracts tick down; after a top-25 year a coordinator may improve one rating; top-12 and level 4+ can be poached as a head coach (as before); a higher-prestige school may bid for him (+25%, match or lose him), and an expired deal asks for a 5–15% raise (`L.off.asks`, `staffAnswer`). You can't leave the staff step with a question unanswered. Light/medium mode and "sim the offseason" use `staffAuto` (keep whoever fits the budget, hire the best affordable). Old saves: `fixC` fills the new fields from the old level and specialty.
- **Morale** (your team, dynasty only; `p.mor` 0–100, default 70, `mood()` Fired up / Happy / Content / Frustrated / Unhappy): after each of your games (`moraleGame`) a win +1 / loss −1, starters +1, a 65+ backup within 4 of the starter −5 (other 65+ backups −1), a promise you're not keeping −4, then 15% back toward 70. Happy players grow a little faster (0.86 + morale × 0.002) and are less likely to transfer; unhappy ones more (`morale()` reasons). **Chemistry** = starters' average morale; (chem − 75)/25 on offense and defense, ±1 max (about +0.3 for a winning team, −0.2 for a losing one) (`chemBonus`), shown on the Roster tab with a Mood column. **Transfer requests** (weeks 3 to two before the end): a 65+ backup under 40 morale can ask to leave (30% a week, one at a time, `askCheck`). To-do card: Promise snaps (start him in half the games left, judged at season end like a promise: kept = trust +5, broken = trust −15) or Let him go (gone now). Ignored = he sulks and is twice as likely to leave after the season (`askLapse`). Light mode: the staff talks him into staying. Offseason morale drifts halfway back to 70.
- **Scouting** (`slv`, `scout`, `seen`, `shownOvr`, `shownPot`, `traitTxt`): 3 scouting trips a week (+1 per coordinator with Recruiting 4+), no longer recruiting hours. Unscouted, a recruit's rating is a ±7 guess from his stars; trip 1 ±4 and halfway to the truth, trip 2 ±2 and his potential range, trip 3 the true rating, potential and trait. **Hidden traits** at the pool's creation: 10% of 2- and 3-stars are gems (+5–8 overall, +4–8 potential), 12% of 4- and 5-stars are busts (−5–8, −6–10). Class rankings and your staff's targets go by what's seen, not the truth. Signing day lists the gems and busts you signed without fully scouting ("Surprises in your class", `o.reveal`). Old saves: a recruit scouted the old way counts as fully scouted.
- **Balance**: LSU titles over 6 runs × 6 seasons, before 5, after 6; issues 0; save size about +7% (~150 KB packed after 4 years).
- Tests: `tests/browser/dyn2qa.py` (rush back, transfer request, mood/chemistry, scouting trips, staff budget and contract ask; every size, no sideways scrolling). `dynqa.py` now answers a coordinator's contract question before leaving the staff step.

### Deeper Dynasty audit 1 (Dec 16)
- The to-do card showed an injury's original length while the injury report showed weeks left; both now show weeks left, a healed player drops off, and a season-ending injury says "out for the season" all year (`p.se`), not "out 19 weeks".
- A player hurt all season was listed as "Buried on the depth chart" in Keep your players. Not any more.
- A small school with an expensive coordinator could be left with every candidate over budget (stuck on the staff step). A minimum-salary ($150K) coach always fits, and the candidate list always has one. Starting staffs and candidates now scale with prestige (`1.5 + prestige/30`).
- Balance: the first version made small schools ~0.7 wins a season worse and losing teams' chemistry a drag. Retuned (numbers above) and checked against the old game: UMass 6.2 → 6.0–6.7 average wins, LSU 10.9 → 11.3 (a good staff is worth about a third of a win a season).
- News stories name the injury ("with a torn ACL"). Added a favicon (the console showed a 404 for it).

### Deeper Dynasty audit 2 (Dec 16)
- **Morale read every game as a home win**: injuries and morale run before the score is written to the schedule, so `Season.winner` always said the home team won. `moraleGame` now reads the score from the finished game. Balance rechecked after the fix (the chemistry number above is from that recheck).
- An offseason promise ("Promise playing time" in Keep your players) now also costs morale when he doesn't start, like a mid-season promise.
- An open transfer request at the end of the season counts as ignored (`askLapse(L,true)` in `afterSeason`).
- Fill-in starts only count when the hurt player would have started.
- Light and medium mode: "Your staff handled" lists the coordinator contracts the staff re-signed or lost.
- Checked and fine: old saves load (coordinators get ratings from their old level, old scouted recruits count as fully scouted) and play into the next season; a game you play yourself runs injuries and morale like a simmed one; light, medium and full-control offseasons all finish; every screen size has no sideways scrolling.

### Defense waits for your call (Dec 16)
- Owner: "Defense runs before I can pick a formation." The other team's snaps used to go after 0.75 s (0.9 s with Watch your defense), barely time to tap. Now their normal scrimmage snaps (`E.cpuScrimmage()`) wait: picking a call (Zone, Man, Blitz, …) snaps the ball, tapping the highlighted call keeps it, Enter/Space on a keyboard snaps with the current call (`dWait` in app.js). Kicks, punts, field goals, the Road to Glory sideline and "Skip to my ball" still run on their own. The first-time defense tip only shows while the game is waiting for your pick. A hint above the buttons says "Pick your defense to snap the ball".
- Tests: `wdqa.py` and `tipqa.py` now pick a defense; `rpqa.py` no longer mistakes the defense sheet (its setting buttons) for the play sheet.

### Stats leveled to real college football, and modern Heisman splits (Dec 16)
- Owner: "Level out stats to real life. Also look at Heisman positional splits in the modern era." Before: teams threw 39.5 times and ran 34.5 times a game (real ≈31/38), so Heisman QBs had 5,000–5,900 yards and up to 66 TD, and every simmed Heisman went to a QB.
- engine.js `play()`: base pass rate .52 → .43 (3rd-and-long .82 → .76, short yardage .30 → .28); completion .655 → .635, completion yards 7.3 → 8.4 mean (YPA ~7.3); INT .024 → .021; sacks .05 → .056; runs 3.55 → 3.2 mean (YPC ~4.5); red-zone pass TD .33 → .27, goal-line run TD from the 10 (was the 7) at .56; play length 22–33.5 s; backup RB share up a little (.48); sacks credited across more defenders (`SKW`).
- Season mode now (`node tests/sim/realstats.js 8`), per team per game: 27.9 pts, 20.8/33.3 passing (62.4%), 245 pass yds, 7.35 YPA, 1.7 pass TD, 0.73 INT, 38 carries, 173 rush yds, 4.5 YPC, 1.5 rush TD, 2.1 sacks. Season leaders (top / 10th): pass yds ~4,800 / 3,950, pass TD ~45 / 33, rush yds ~1,950 / 1,500, rush TD 25 / 17, rec yds ~1,600 / 1,300, sacks 15 / 11, INT 9 / 6. Real targets from memory of recent FBS seasons (Sports-Reference couldn't be reached from the session): ~28 pts, ~62% completions, ~7.2 YPA, ~0.7 INT, ~4.4 YPC; leaders ~4,600 pass yds, ~1,900 rush, ~1,550 rec, ~15 sacks, ~8 INT.
- Heisman (awards.js `heis`): real 2000–2025 winners were 21 QBs, 3 RBs (Bush, Ingram, Henry), 2 WRs (DeVonta Smith, Travis Hunter; 2025 winner Fernando Mendoza, QB). RB score now ry/13 + rush TD×6 + rec yds/13 + rec TD×6; WR/TE rec yds/5.8 + rec TD×6.5 (QB unchanged), and the vote has ±6% noise between close candidates. Calibrated on 24 simmed seasons of candidates with noise: QB 79%, RB 13%, WR 8%. A 12-season check gave 9 QB, 2 RB, 1 WR. Winning backs look like 1,850–2,200 yds and 24–34 TD; a winning receiver ~1,500 yds, 15 TD.
- (Fixed the same day, see the next section: the vote now happens before the playoff.)
- Your own played snaps (field.js) are unchanged. Balance: season-sim and dynasty-sim issues 0; Road to Glory Heisman odds about the same as before (`tests/sim/heis.js`).

### Awards voted before the bowls and the playoff (Dec 16)
- Owner: "I need the vote before the playoff." Like the real awards, the whole slate (Heisman and finalists, every position award, All-American and All-Conference teams) is now voted the moment championship week ends: `Season.adv0`, `ccg` branch, sets `s.awards=Awards.season(L)` and `s.vote=1` before `startPost`. Stat lines are frozen at that point (through the conference title games); bowl and playoff games still count in the leaders, records and career stats, just not in the vote. `endSeason` only builds the awards if `s.vote` is missing (a save made mid-postseason before this change). Coach of the Year is still added at season end (`Dyn.afterSeason`), and players' award tags (`p.aw`) are still written then.
- Screens: during the bowls and playoff the Heisman card (finalists, "Open the envelope") is on This week (`awardsBlock(1)`, below your game and the to-do list), and the Awards tab shows the full slate as soon as `s.aa` exists. Opening the envelope there also opens it on Awards night. News: "X wins the Heisman Trophy" and "Awards night" post with the conference-champions headline (`News.awardsNews`, once, `s.awNews`).
- Road to Glory: your Heisman ceremony (when you're a finalist) now pops up after championship week instead of after the title game (`rtgMoments`); the trophy case entry is still written at season end.
- Heisman retuned for vote-time stats: running back score is now rush yds/12 (+ rec yds/12), was /13. Tuned on 24 simulated seasons' candidates: QB 82%, RB 10%, WR 8% (real since 2000 ≈ 81/12/8). A separate check of 36 full seasons gave 32 QB, 3 RB, 1 WR; the sample is small and swings a lot from run to run. Winning QB lines are now about 3,600–4,300 yards (real winners at voting time ≈ 3,800–4,800).
- Tests: new `tests/browser/voteqa.py` (every screen size: no awards before championship week, Heisman card in bowl week, envelope opens, full Awards tab, same winner at season end). `b4qa.py` and `rtgqa.py` now press Next on a bye week (they failed whenever the random schedule gave a bye; not caused by this change).

### All-American and All-Conference: first, second and freshman teams, tuned (Dec 16)
- Owner asked whether these were tuned (they weren't: same scoring as the awards) and asked for second teams and freshman teams, nationally and per conference.
- `Awards.teams(xs,nat)` returns `[first, second, freshman]`: `s.aa / s.aa2 / s.aaf` and `s.aconf / s.aconf2 / s.aconff` (by conference). Freshman = true freshmen and redshirt freshmen (`p.y===1`, or `p.y===2` with `p.rs`). The line is now 2 DE + 2 DT (tackles judged against tackles, `tdl`), not 4 pass rushers. On the national teams a Group of 5 player's score is ×0.86 (`g5`): about 0.5 G5 players on the first team, 0.8 on the second, 1.8 on the freshman team (was ~4.5 of 25 on the first team).
- Player history tags (`p.aw`): `aa2` 2nd-team All-American, `aaf` Freshman All-American, `aconf2`, `aconff`. Legacy points (`AWV`): first team 15, second 8, freshman 4; all-conference 5 / 2 / 1.
- Awards tab: "1st team / 2nd team / Freshman" buttons switch both the All-American and the All-Conference list (`awTm`).
- Engine (realistic defensive lines): tackle shares moved from corners to linebackers and safeties (`TK_PASS` CB 20→14, LB 10/8→13/10, S 15→16; `TK_RUN` CB 4→3), and tackle and interception credit spreads a little wider by rating (`credit` dv 28 tackles, 34 picks; was 22) so one star doesn't hoard them. `INTW` CB 25→21, LB2 added. Per season now: corners top ~73 tackles (10th ~57, typical starter ~38; was 137 / 75 / 50), linebackers ~156 / 118 / 75, safeties ~130 / 93 / 63; interceptions top 8–9. Punts: `45+(P-75)*.25` (was 43+…*.15): league median ~42.5, best punters 47–50.
- Bug fixed: teammates could share a name, and stats are kept by name, so two players' numbers were added together (that's where 155–177-tackle defenders came from). `mk` re-rolls a clashing last name, and `Dyn.uniqNames` runs every new season (transfers and signees), renaming the newer player.
- Balance: about 27.4 points per team (was 27.9; longer punts), season-sim and dynasty-sim issues 0.

### Defensive formations, other schools' staffs and morale, small fixes (Dec 16)
- Owner: "Do all that" (after a list of next steps). **Friends league / online dynasty: the owner said scrap it. Don't build or suggest it.**
- **Defensive formations.** The defense sheet now shows the other team's personnel for the snap (`E.persNow()`: Heavy 2 TE 2 backs, Base 2 TE 1 back, Spread 3 WR, Empty 5 wide; picked from the down and distance and their OC's style, the same for the sheet and the snap) and a formation row: 4-3, 3-4, Nickel (default), Dime, Goal line (`E.DF`, `g.dform`). Tapping a formation doesn't snap; the call (Zone, Man...) still snaps. A line under the header rates the matchup ("Good match", "A linebacker is on one of their receivers", "Light box: watch the run"...). Engine (simmed snaps): each formation has its own modifiers plus `matchup(f,p)`: receivers minus cover men; more receivers than cover men helps their passing, more cover men than receivers helps their running. Measured: always Nickel ≈ 25.8 pts allowed per game, matching the personnel ≈ 24.4, the worst choices ≈ 32. Their pass/run choice shifts with personnel. Field (Watch your defense): the formation moves the same eleven spots (`FX`) and changes who stands there (`SPF`: a linebacker in the nickel spot is slower, a dime back faster); the offense lines up its personnel (tight ends in for receivers, or the back split wide; Empty always throws). On the field vs 5 wide: Dime ≈ 2.1 pts/drive, Nickel 2.6, Goal line 3.4; vs Heavy, Goal line is best. Road to Glory picks a sensible formation for you. On phones the formation buttons drop their one-line descriptions to fit. How to Play and the first-time tip explain it.
- **Other schools' coordinators (Dynasty only).** Every school gets an OC and DC with the same ratings and styles as yours (`L.ais`, made lazily by `Dyn.aiStaff`, level from prestige). They count in games (`ratings`: same call bonus as yours), development (`aiDev`, centered on an average staff so league ratings don't creep), recruiting pace (`aiRec`) and play style (`Season.team` passes their lean/dsty; their OC's style also tilts the personnel you see). Each offseason (`aiStaffOff`): good years improve them, some leave when deals end, and bigger programs hire the best away from smaller ones (shown on the carousel page as "Coordinator moves"). Schools hiring a head coach now promote a real coordinator from a smaller program (`promoteCoord`). Your pregame keys name their OC/DC when it matters ("Their DC blitzes a lot...").
- **Other schools' morale.** At season end each player at other schools gets a mood (`aiMood`, stored as `p.am`): starters and winners are happy, good backups past their first year aren't. It scales their transfer odds (`aiMoodF`, ×0.4 to ×2.2), so other schools lose unhappy backups and keep their starters.
- Balance after all of this (5-season dynasties): LSU 11.1 wins (was 11.3), Oregon 11.2, UMass 5.6 (was ~6.0–6.7; power-conference opponents now have good staffs too).
- **Small fixes:** DT sack share cut (`SKW` DT 16→12, DE 21→22) so All-American DTs aren't 12-sack pass rushers; scoring back to ~27.8 per team (pass yards mean 8.4→8.5, punts 45→44.5 base). **Falling during live play:** at the tackle, players right on top of it go down in a pile; a juke up close can put the defender on the ground (30%, short stun).
- Tests: new `tests/browser/formqa.py` (every size, with Watch your defense off and on: five formations, matchup line changes, the field alignment changes, a call snaps). Season-sim and dynasty-sim issues 0; the other browser tests pass.

### Announcer voice less robotic (Dec 17)
- Owner: "The voice is way too robotic." The voices are the device's built-in speech. The old picker preferred Fred and Ralph (Apple's old robot voices) and pitch-shifted them (.72), which made it worse. `sfx.js` now ranks voices (`vscore`): natural/neural/online/Enhanced/Premium voices first (Edge's "Microsoft … Online (Natural)", Android's network voices, iPhone/Mac downloaded Enhanced/Premium), then Google's; novelty and robot voices (Fred, Ralph, Zarvox, the Eloquence set…) are never picked; men's voices slightly preferred. Pitch stays near 1 (pbp 1.0, PA .96), rate 1.06 / .94.
- Settings → **Announcer voice**: a list of the device's English voices (★ = natural-sounding), saved in `gd-vname`; picking one plays a sample. If the device has no good voice, it explains how to add one on iPhone (Settings → Accessibility → Spoken Content → Voices → English, an Enhanced or Premium voice).
- Limit: quality still depends on the device. Real recorded announcer clips would need a voice-generation service; superseded the same day by recorded clips (below).

### Recorded broadcast announcer (Dec 17)
- Owner picked sample "Liam C" from free voice generators. All announcer lines are now real audio clips in `voice/` (about 7 MB, 470 MP3s, 24 kHz mono 40 kbps), made offline with **Kokoro** (open-source, Apache 2.0): play-by-play voice = 60% `am_liam` + 40% `am_michael`, speed 1.04; stadium PA = 70% `am_onyx` + 30% `am_liam`, speed .95, with a stadium echo (ffmpeg `aecho`).
- `voice/pbp/<call><n>.mp3`: every line of `CALLS` in field.js, index matches the array (`Field.callIds()` lists them). `voice/pa/<teamid>-w|-td|-fd.mp3`: each school's welcome ("Welcome to <stadium>, <nickname>! Here come the <mascot>!"), "Touchdown, <mascot>!" and "That's another <mascot>... first down!"; `pa/site-<slug>.mp3` for the neutral sites in `World.SITEV`; `pa/gen-3d` ("Third down! Make some noise!"), `pa/gen-fg` ("The kick is good!").
- `SFX.speak(text, who, clipId)`: in recorded mode (default, `gd-vmode`='rec') it plays the clip through Web Audio; play-by-play replaces play-by-play and waits for the PA; PA lines queue one deep. No clip or a failed load → the device voice says the text (it waits up to 1.5 s for the welcome, .25 s for a call). `SFX.preload` fetches a game's ~47 clips at kickoff (`voiceLoad` in app.js): only the home team's PA lines are loaded.
- Settings → Announcer voice: "★ Broadcast (recorded)" first, then the device's voices (picking one sets `gd-vmode`='dev').
- **Changing a line or adding a school**: the text in field.js `CALLS` / the PA lines must match a clip, or it falls back to the device voice. Regenerate with the Kokoro script (model files from github.com/thewh1teagle/kokoro-onnx releases `model-files-v1.0`); `tests/browser/voiceqa.py` lists any missing clip.
- Not voiced by clips: anything with a player's name (players are made up and change), the field-goal score (the clip says only "The kick is good!").
- Tested: voiceqa (every clip present; a game loads and plays clips, never the device voice; settings on every size), presqa (lists clips played), devqa, b1qa, tipqa, feelqa, rpqa, halfqa, engine-stress, season-sim, dynasty-sim. I can't hear audio here, so pronunciation of stadium names wasn't checked by ear.

### Player graphics: upright players (Dec 17)
- Players were round helmets seen from straight above. `drawPlayer` in field.js now draws each one as a small upright figure standing on his spot (feet at his position): helmet with stripe, shoulder pads and jersey with sleeve trim, number, belt, pants, socks, cleats, gloves.
- Which side you see comes from the direction he faces on screen: moving up the screen shows his back and number, moving down shows the facemask and number on the chest, moving across shows the side (facemask out front). Legs stride across when running sideways and pump when running at you or away; the body leans into the run.
- Poses carried over: blocking (crouched, hands out), linemen crouched before the snap, reaching for a catch (arms up), quarterback holding the ball up and throwing, stiff arm, ball tucked by the runner, juke/spin. Tackled, sacked and diving players lie on the ground along the way they fell.
- Players are drawn back to front (farther up the screen first) so nearer players stand in front. Carrier ring is now an oval at his feet; the star (90+ rating) floats over the helmet; receiver number labels sit just under the feet.
- Drawing only: positions, speeds, catch and tackle rules and every stat are unchanged. Frame time in the headless test browser: median the same as before (50 ms in that software-rendered browser; real phones run much faster).

### Graphics 1: field and stadium (Dec 17)
- Owner asked for all four graphics areas: field and stadium, players round 2, big moments, menus and screens (in that order).
- Field: faint cross-mowing (checkerboard with the 5-yard stripes; real grass only, not colored turf), direction arrows beside the yard numbers pointing to the nearer goal line, orange pylons at the eight end-zone corners.
- Wider screens pull the camera back to show the sidelines (`resize`: margin 12 yards from 700px wide, 6 from 560px, phones stay at 2 so players stay big). There: a padded home-color wall in front of the side stands, aisles in the side stands, and each team's bench area (dashed white box) with ~30 small standing players in their jerseys and three coaches. The old translucent team-area strips are gone.

### Graphics 2: players round 2 (Dec 17)
- Real helmet colors for 24 schools whose helmet isn't just the team color (`HEL` in field.js: shell, stripe or none, facemask color; colors only, no logos): e.g. LSU gold with a purple stripe, Ohio State silver with scarlet, Notre Dame gold, Texas white, Michigan navy with maize, Iowa black with gold. Other schools: helmet in the team color with a white (home) or team-color stripe.
- Body sizes by position: linemen (OL, DE, DT) about 22% wider with thicker legs and arms; tight ends and linebackers a little bigger; receivers and defensive backs leaner.
- Some skill players wear dark visors (number divisible by 3) and black arm sleeves (number ending in 1, 5, 9…), so they don't all look the same.

### Graphics 3: big moments (Dec 17)
- Hits: every tackle or sack throws out a white impact ring with the dust (`rings`, from `burst`); faster tackles make a bigger ring.
- Touchdowns: fireworks bursting over the stands in the scoring team's color, gold and white, and a quick flash of the team color, on top of the confetti (`fireworks`, `flash`, drawn by `bigFx` after the vignette). These use `Math.random`, not the game's dice, so they never change a play.
- Passes: the ball's shadow shrinks and fades as the ball climbs.
- Replays: letterbox bars slide in, a stripe in the offense's color wipes across, the REPLAY tag sits under the top bar.
- `Field.fxTest(color)` fires the touchdown effects without scoring (for tests and screenshots only).

### Graphics 4: menus and screens (Dec 17)
- `Field.helmet(id, dir, cls)` returns a small side-view helmet SVG in the school's real colors (same `HEL` table as the field; team color with a white stripe otherwise). No logos.
- Helmets appear: beside the chip in the hub header, every `tn()` row (schedules, scores), the Top 25, the playoff field and the team-stats lists (`hchip` in hub.js); facing each other on the This Week matchup card (`.mhm`); next to the big abbreviations on the main menu (`.hmx`, with a light outline so a navy helmet still shows on navy).
- Switching hub sections (Home / League / Legacy…) slides the new page up into place (`tabIn`; off with reduced motion). It doesn't animate on every refresh.
- Tested: devqa, dynqa, dyn2qa, voteqa plus screenshots of menu, new season, hub, Top 25 on phone and laptop.

### Gameplay feel: faster passes, steering, moves, receivers fight for the ball (Dec 17)
- **Faster ball** (field.js `arcFor`, `throwTo`): short throws 32 yd/s (was 25), deep floor 22.5 (was 17.5), bullets up to 40. Deep-ball slow motion as it comes down is lighter (.82 speed, was .62).
- **Defenders break on the ball a beat sooner** (.15 s after the throw, within 10 yds) so the faster ball doesn't make passing too easy; deflection reach .7/.8.
- **Receivers attack the ball**: the target is picked early (20% of the flight, within 5 yds of the spot), and from 30% of the flight he breaks off his route and works to the ball, then leaps for it (`p.leap` -> `hop`). Contested short throws are now a fight: breakup chance .55 minus hands and the receiver-vs-defender rating edge, and a win shows CONTESTED CATCH.
- **Steering** (`runCarrier`, `st.steerPt`): with a finger down the runner runs toward your finger in both directions (cut back, give ground, stop near it), turning fast but smoothly. Keyboard and the CPU still use the old sideways steering (`st.steer`).
- **Moves are reliable** (`moveMark`): juke, spin and stiff arm are aimed at the closest unblocked defender in front within about 3 yards. Timed right, that defender always misses; too early, the move is wasted. Juke goes the way you're steering. No dice for your moves; the CPU's own jukes keep the old odds.
- Balance: off5 cmp ~54-57%, INT ~7.5-9%; drive.js mix 2.48 pts/drive (was 2.30, within noise); returns unchanged (ko 21, punt 9.8). Scratch test: 187 of 187 timed jukes beat their man.

### Graphics 5: TV camera, bigger players, lighting, running bounce (Dec 17)
- **Broadcast (TV) camera** (field.js `proj`/`unproj`, `draw`): the ground (field, stands, lines, play art, aim marks, rings, dust) is drawn flat onto its own canvas (`gcv`, 24% wider than the screen each side, at most 1.5x resolution), then copied onto the screen in 4 px rows, each shrunk by its distance (tilt `pk`=.55, zoom `PG`=1+.4*pk keeps mid-screen the same size). Players, the ball and the TD ball are drawn after, standing up at their projected spot and scaled by distance. Touch input goes back through `unproj`, so aiming, steering and tapping all land where you touch.
- **Settings → Camera**: TV (default) or Top-down (the old view, `PREF.cam`, `Field.setCam`). Top-down is also the fallback if an old phone feels slow: in the headless test browser at 4x CPU slowdown the TV camera draws in about 75-85 ms a frame vs 45-55 top-down; real phones do this on the graphics chip.
- **Bigger players**: about 18% larger (`u = s*1.5`). Laptop camera margin 9 yds (was 12) so the field fills more of the screen.
- **Lighting** (`lightFx`, cached per size and day/night): haze toward the far end, soft light pools from the towers at night, darker corners.
- **Animation**: runners bounce in time with their stride; receivers leap for the ball (`p.leap`).
- Checked: screenshots on phone and laptop; formqa ALL OK, devqa no errors, voiceqa ALL OK, rpqa OK, feelqa OK (the dagger step is still occasionally slow to appear; passes on re-run).

### No pause at the snap on phones (Dec 17)
- **The problem:** on phones the field was resized at the snap (the play-calling layout gave the field 57% of the screen, the in-play layout 80%). Resizing re-centered the camera and redrew the stadium, so there was a visible beat between Hike and the play.
- **The fix** (index.html phone media query, app.js `onPhase`, field.js `setCover`/`uiCover`): on screens under 600 px wide the field is always 80% tall and never resizes. The playbook / play card panel slides up over the bottom of the field (43% of the game area) while you call a play and slides back down to 20% (play by play) the moment you hike, as one CSS height transition. The Hike/action buttons ride on top of the panel, first-time tips sit higher, and the pre-snap camera lifts the line of scrimmage so nothing is hidden behind the panel. Runs now count as in play from the snap (`handoff`), not from the handoff.
- Measured: stage height constant at 630 px through the snap, longest frame 17 ms (was a 67 ms hitch plus the jump). devqa, formqa ALL OK, feelqa, tipqa, rpqa, voiceqa OK; presqa no errors on the five sizes it reached.

### School records (Dec 17)
- Every school now has its own record book next to the national and conference ones (awards.js `sbook`, scope key `S:<team id>` inside `L.rb.rec`; created lazily, so old saves gain it on the next game). Single season and career for passing yards/TD, rushing yards/TD, receiving yards/TD, sacks, interceptions, tackles; single game for passing yards/TD, rushing and receiving yards.
- Seeded with real marks only where one of that school's players holds a national or conference record in `World.REC` (e.g. LSU passing: Joe Burrow 5,671 / 60; Alabama rushing: Derrick Henry 2,219). Every other school mark is empty until a player in your league sets it (quietly, not "broken"), then it's broken like any other record. Career school marks count only seasons at that school.
- Legacy points for breaking a school record: season +4, career +6, single game +2. Only your own school's breaks go into the record log and "Records broken this season" (otherwise the log floods).
- Record book (Legacy → Record book): a "your school" chip first, plus an "Another school…" picker for any school.
- **Real school records (Dec 17, later):** `World.SREC` in world.js holds real offensive school records (season and career passing/rushing/receiving yards and TD; no defense, by the owner's choice) for 89 schools: all 67 power-conference schools plus Notre Dame, and 22 Group of 5 schools that hold conference or national records. 792 numbers.
  - How each was checked: source 1 is the school's Wikipedia "<team> football statistical leaders" page (built from the school's official record book, current through the 2026 regular season); source 2 is the record holder's own Wikipedia article (stat tables usually from a different database). A number went in only if both show it. Scripts: `tests/records/srec.py <ids>` (needs a `teams.json` of id→{n,m,conf} beside it; writes `srec_out.json`) and `confcheck.py`. They fetch `https://en.wikipedia.org/wiki/Special:Export/<title>` slowly, about one page every 2 s, or Wikipedia answers 429).
  - 190 school numbers did not pass (mostly because the holder's article has no stat table, e.g. Andrew Luck 37 TD 2011, Will Rogers 94 career TD). Those slots stay empty until your league sets them; a later pass can confirm them with a web search each.
  - School books count bowl games the way each school does, so a few school marks are higher than the NCAA's national figure (Oklahoma State: Barry Sanders 2,850 and 42 vs NCAA 2,628 and 37; Wisconsin: Ron Dayne 7,125 vs 6,397). That's real and intended.
  - `sbook` re-merges when `SREC` changes (`r.sv`), and `rbook` resyncs the national/conference copy in old saves when `World.REC` changes (`B.recV`): real marks are refreshed or removed, marks set in your league stay.
- **Conference and national records re-checked (Dec 17):** all 106 offensive entries in `World.REC` were checked against two sources (holder's Wikipedia article plus the school leader page, or news/official-site search results).
  - Fixed: Derek Carr's MWC season passing record is 5,082 (Fresno State official site and Wikipedia agree; cfbstats says 5,083). The school name "Pitt" was changed to "Pittsburgh" (it never matched the game's school, so Pickett's and Conner's ACC marks were missing from Pittsburgh's school book).
  - Removed for now (only one source, or sources disagree), so your league sets them: MWC career pass TD (Max Hall 94), Pac-12 season rushing (Marcus Allen 2,342), Pac-12 career receiving yards (Troy Walters 3,986 vs Stanford's 4,047), Sun Belt career receiving yards (Sam Pinckney 3,691) and TD (Eric Thomas 29), MAC season receiving TD (Randy Moss 25), Big 12 career rushing TD (Benson / Ricky Williams 64).
  - Conference and national marks use the NCAA count (no bowl games before 2002); school marks use the school's own count.
  - sports-reference.com blocks automated reading (Cloudflare), so it can only show up through search results. The Gameday cloud environment now allows en.wikipedia.org and www.sports-reference.com.
- Save size: about +15% after 10 seasons (1.6 MB → 1.8 MB raw JSON; cloud saves are compressed).

### New announcer voice: play-by-play (Dec 17)
- The 42 play-by-play clips in `voice/pbp/` were re-recorded in the owner's pick (sample 1): Chatterbox TTS with a Kokoro am_eric reference, more excited on lines ending in "!" (exaggeration .85, else .55), trimmed and loudness-normalized, 24 kHz mono 40 kbps. Script: scratchpad `cb/genfull.py` (resumable; skips clips already made).
- The stadium announcer (`voice/pa/`, 428 lines) is being re-recorded the same way with a deeper reference voice plus the stadium echo; until it's in, the old stadium clips play.

## 5. What the owner wants next (roadmap, in order)

### NEXT UP (requested Dec 15, 2026): deeper football, then presentation
The owner's exact request: "start on deeper football, then automatically start on presentation. after, do an audit of deeper football and fix all problems. then a second audit and fix all problems. then an audit of presentation and fix all problems, then a second audit and fix all problems. only give me a report after deeper football and presentation has been built and audited twice and fixed twice."
Status: deeper football and presentation built Dec 15 (see section 4, "Deeper football" and "Presentation"). Done: both built, each audited twice and fixed (section 4: "Deeper football", "Presentation" and their audits).

**Deeper football (field.js / app.js / engine.js)**
1. **Pre-snap motion:** a Motion button between picking a play and the snap. The slot (or another receiver) jogs across the formation; if a defender runs with him it's man coverage, if nobody follows it's zone. Show the read on the field. His route starts from where the motion ends (routes are built in `setPlay` from each player's x, so shift them).
2. **Flip plays:** run any play to the other side (mirror x around `MID` for the formation, routes and the run hole). A Flip toggle on the call sheet.
3. **Hot routes:** before the snap, change one receiver's route (slant, go, out, curl, flat). Routes are the `RT` table; a receiver's route is `p.route` built in `setPlay`.
4. **Return blocking:** on kick and punt returns (`ret()` / `updRet`) the return team's blockers pick up coverage players and form a wall, instead of the returner running alone.
5. **Momentum:** a game meter that big plays, turnovers, 3-and-outs, 4th-down stops and the crowd move. It gives small edges (CPU sims through `edge()` in engine.js; your QB's accuracy through `throwSpot` error; a louder crowd with `SFX.ambient`). Show it near the scorebug.
6. **Optional defense control:** let the player take over one defender (choose LB, safety, corner or edge rusher) during "watch your defense" plays. **Make it a setting that is OFF by default:** earlier the owner said "I don't need playable defense. I just want to play call and the AI runs it", and a playable defense was built and removed at his request.
Re-run the balance harnesses after each piece (tests/sim/off5.js, drive.js) and keep the numbers near the ones recorded below.

**Presentation**
- Animated players instead of the drawn shapes: running legs/arms, helmets with facemasks, numbers, a throwing motion, tackles. (Drawn in code on the canvas; there's no artist art.)
- Stadiums that look like their real ones (no logos): real stadium names and nicknames, capacity, signature looks (for example Boise State's blue turf, Coastal Carolina's teal turf, Tennessee's checkerboard end zones), crowd colors, and crowd and band animation.
- Voices instead of text captions: the browser's built-in speech voice (speechSynthesis, works on iPhone) for play-by-play and a PA announcer, with a setting to turn it off. Real recorded clips aren't possible from inside this project without a voice tool.

**Stage 3: the league. (DONE — see above. Kept here for the original asks.)**
- Every FBS school (130+) in its real 2026 conference, with real names and colors. No official logos. Players stay made up.
- A full schedule. Results move a weekly **Top 25** up and down.
- Conference title games, a **12-team playoff** based on conferences (verify the current CFP format with a web search before building it), and bowl games by name (Sugar, Cotton, Rose, etc.).
- **Program realism:** each school gets a hidden long-term **prestige** plus yearly variance. Blue bloods and weak programs must not have equal odds. Rare surprise runs (a Big 12 or ACC team at #1, a Rutgers-type rise) can happen but should be rare. Include a **realism slider** in settings that controls how often chaos happens. The SEC should usually be stronger than Conference USA.
- Exhibition should then let you pick any two FBS teams.

**Stage 4: Dynasty (head coach). (DONE — see above.)**
- Recruiting, the transfer portal, the offseason (players graduate and develop), depth charts.
- Taking jobs at other schools, job offers, Coach of the Year.
- A **trophy case**: titles, bowls by name (e.g. "Won the Sugar Bowl 2029"), conference titles, and your players' awards (e.g. "your QB, name, won the Heisman in 2031").
- **No year limit.** Keep each season's history as compact summaries so 50+ year dynasties work.

**Stage 5: done (returns).** Playable kick and punt returns: `Field.ret(info)` builds a return scene (returner, 10 blockers, 11 coverage players; `updRet`, `finishRet`, `fairCatch`). The engine hands off non-touchback kickoffs and punts to you through `g.pendRet` (`setRetPlay`, `retInfo`, `finishRet`; `step()` auto-resolves a pending return when you skip ahead). Tested: kickoffs average about 20 yards, punts about 10. Toggle "Play returns" on the defense sheet (`gd-pref` in localStorage). **Playable defense was built and then removed at the owner's request: he only wants to call the defense and let the AI run it.** A copy of that field code is not kept in the project.

**Stage 6: done (news).** `news.js` (`window.News`) writes, from templates: game recaps for your games, upsets, ranked-vs-ranked games, close top-10 games, rivalries and every postseason game (`News.game`, called at the end of `Season.record`); weekly headlines for a new No. 1, big risers, the Heisman favorite, broken records, conference champions and the playoff field (`News.week`, called after `Season.advance`); end-of-season Heisman and awards-night stories (`News.season`). Stored in `L.s.news` (cap 160 per season, newest last). Social feed with made-up handles (`@LSUNation`, `@CFBTicker`, `@TheStatSheet`, `@RivalryWeekly`). Hub: "News" sub-tab under This week (lead story, filters, stories, social feed) and "Top stories" on This week. Big stories (your games and top games) keep `facts` so Claude can write the full story by itself through the artifact's `sample` capability (declared): `autoStory()` in hub.js writes at most one a week (your big game first, then a ranked-vs-ranked game), only for viewers who can use Claude, and stops for the session if Claude is refused or busy. No button. The Heisman envelope and awards night already existed. Not tested locally: the Claude story button (needs the live artifact).

**Stage 7: Road to Glory.** (moved last: it needs playable defense and returns from Stage 5, and the news from Stage 6)
- Start as a high school QB, get recruited, choose a college, progress, transfer, win awards.
- A trophy case of your own awards by year.
- Eligibility **setting**: the **2026 NCAA rule** (5 years to play 5 seasons, no redshirts; adopted June 23, 2026 for athletes enrolling fall 2026 and later) or the **classic rule** (4 seasons in 5 years, with the redshirt allowing up to 4 regular-season games).
- A **Heisman ceremony** screen. Text is fine, graphics if possible.

**Saves:** saves must sync between phone and laptop. With the artifact, use the `db` capability (per-person private data at `data/users/<id>/`). It needs a signed-in Claude user, so for signed-out friends, fall back to saves in their own browser. If the owner later wants full saves for friends without Claude accounts, host it on Vercel with a small database (the owner has used Firebase before).

### Version numbers (Dec 17) — v0.8.1
- The game shows its version on the menu (bottom line) and at the bottom of Settings: `const VERSION` near the top of app.js (also `window.GAMEDAY_VERSION`).
- Every script link in index.html carries `?v=<version>` so phones fetch the new files after an update instead of a cached copy.
- **Bump it with every push to main:** `sh tests/bump-version.sh 0.8.2` (patch number for fixes and small changes, minor number for a big feature). Add a line to the changelog below.
- Changelog:
  - 0.9.6 (Dec 18): smoother player motion, drawing only (field.js `drawPlayer`; no change to the sim, stats or timing except the QB's throw pose lasting .42s instead of .3s). Stride rate follows speed (4+1.3*speed rad/s); the swinging leg lifts its knee and foot; arms bend at the elbow and pump. Players lean into cuts (turn rate measured on screen) and dip on a hard plant. Falls ease in, and the tackled player slides a little in the direction he was hit; divers arc up and land with arms reaching past the helmet. The throw whips forward from behind the ear and follows through across the body; the off hand points then pulls in. Catches: hands up, then tucked. Pre-snap: linemen in a three-point stance (center has both hands on the ball), receivers with hands on knees, defenders in a ready crouch. Blockers shove and punch. Standing players breathe. Frame time unchanged in tipqa.
  - 0.9.5 (Dec 18): TV broadcast package (app.js `bcTick`, called from `render()`; styles `.bc`, `.lsc`, `.lead` in index.html). A down-and-distance banner slides in at the top of the field on 3rd down (with "3rd down today: X of Y" for that team), 4th down, goal to go, first snap in the red zone each drive, and the first snap inside 2:00 of the 2nd/4th quarter. After any 20+ yard run or catch, or a rushing/receiving TD, a lower third shows the player (#, name, position, team) and his line for the game; after a score, a "Scoring drive" lower third shows plays, yards and time (only when the scoring team had the drive and it ran 2+ plays). Lower thirds sit just above the field buttons and measure where the play panel covers the stage on phones. Halftime and the final screen now show a network-style linescore (quarters, OT, total) and game leaders (passing, rushing, receiving). Nothing shows while simming fast (watchFast). New test `tests/browser/bcqa.py`; halfqa, rpqa and bcqa now also pick a defensive call (the defense waits for one since the formation fix).
  - 0.9.4 (Dec 18): stadiums and crowd. Side stands are concrete tiers with row lines, aisles with steps, an upper-deck facade (home color, school name every 30 yds), a press box on the visitors' side, light towers (glow at night), a student section (home side, between the 16 and 46, team colors, first to stand). Signature looks: Georgia hedges, Oregon green/yellow seat blocks, Michigan maize, LSU gold, Tennessee white. End-zone stands get aisles. Live video scoreboard above both end zones (`setBoard`, fed from app.js render). Crowd has 3 frames (sitting, half up, all up with arms): small moments bounce half, big ones everyone; a wave rolls through the home stands now and then between plays (`waveT`); camera flashes at night when they're up. Honest note: during play the side stands mostly show in the top corners (wider screens show more); the opening stadium shot and red-zone views show the most.
  - 0.9.3 (Dec 17): owner-approved audit fixes 1–5. (1) Laptop field bigger: at 1100–1599 px wide the side panels are 220–250 / 300–330 px (were 250–310 / 330–390) and a wide stage pulls back 6 yards instead of 9; field ~860 px wide on a 1440 laptop (was ~740). (2) A save that doesn't fit in browser storage now shows a red "Couldn't save on this device" notice (store.js `saveWarn`, at most once a minute). (3) Automatic detail (field.js `quality()`): during play, every 120 frames, average frame > 38 ms lowers the drawing resolution 20% (down to half); under 19 ms steps back up 15%. Stored per device in `gd-q`. (4) Names: 175 first names, 253 surnames (were 94 / 105); new names are appended so old saves keep theirs (`lastOf` keeps `%105`). Star QBs score slightly fewer red-zone passing TDs (`-.03*max(0,qd-1)`): season leader ~46 TD (was ~48), 27.7 pts/team/game. Laptop "Coverage look" label no longer overlaps its text. (5) All 468 announcer clips leveled to about -17 LUFS (range -18.4 to -16.5, was -21.4 to -15.7) with a gentle limiter.
  - 0.9.2 (Dec 17): audit fixes. Player sprites were never reused because the team kits were rebuilt every frame (now cached in `kitC`); sprite sizes rounded to 2 px and the cache capped at 450 to save phone memory; worn grass is olive instead of reddish.
  - 0.9.1 (Dec 17): new stadium announcer clips in the free voice with pronunciation fixes; device-voice fallback says "the Rose Bowl".
  - 0.9.0 (Dec 17): physics and graphics upgrade (see "Physics and graphics v0.9" below). Tips no longer stack on top of each other.
  - 0.8.1 (Dec 17): first numbered version. Real school records (89 schools), conference/national records re-checked, new play-by-play voice clips, announcer no longer cuts itself off.

### Announcer voice fixes (Dec 17)
- Why it sounded robotic: the clips were made by a voice generator copying a sample voice that was itself computer-made (Kokoro). Lines that included a player's name had no clip and used the device's robot voice; a clip slow to load also fell back to the device voice.
- Why it cut off: any new play-by-play call stopped the line already playing; and checked by speech recognition, 12 of the 42 old clips didn't even say their words (e.g. "Caught!" came out as "Wha-", "Touchdown!" as "12").
- Fixes (sfx.js, field.js): a playing line now finishes; only touchdown / interception / fumble calls may cut in, other overlapping calls are skipped. In recorded mode a call with a name plays the recorded call (the name only shows on screen). A slow play-by-play clip is dropped instead of switching to the device voice (stadium lines still fall back after 1.5 s).
- New play-by-play clips (voice/pbp, 42): Chatterbox's own built-in voice (trained on real speakers, no copied sample), up to 5 takes per line, and a take is kept only if speech recognition (faster-whisper small.en) hears the exact words. Each clip keeps a little air at both ends with short fades. "Turnover!" never came out right, so that call is now "That's a turnover!".
- Generator: scratchpad `cb/genbest.py <pbp|pa> <outdir> [ref|-] [only,keys]` (not in the repo: it needs a 2 GB model). Stadium clips (voice/pa, 426) were re-recorded Dec 17 in the same free Chatterbox voice with a stadium echo (owner chose the free voice), same best-of-5 speech check. Hard names are spoken from a pronunciation list, `voice/phon.json` (e.g. Neyland → Knee-land, Utes → Yoots, Michie → My-key, CEFCU → Seff-coo, letter names spelled out); the game text keeps the real spelling. Lines flagged by the checker are almost all names the checker itself doesn't know. "Welcome to Rose Bowl" etc. now say "the".

### Physics and graphics v0.9 (Dec 17)
All in field.js (on-field play only; the sim engine, saves and stats are untouched).
- **Weight and momentum:** every position has a weight (`WT`: QB 220, RB 212, WR 195, OL ~315, DT 305, LB 238, CB 192…). `agi` = (205/weight)^0.85, clamped .68–1.08, scales acceleration in `moveTo`, so linemen can't cut like receivers.
- **Real tackles (`tackles()`):** closing speed and angle pick the type: *gang* (2+ helpers near), *big hit* (fast and head-on: banner, screen bump), *arm tackle* (from behind or slow: easier to break), *wrap-up*. Weight difference shifts break chance and forward progress (big hit can drive him back, arm tackle falls forward 0.6–1.6 yds).
- **Ball as an object:** fumbles (big hit 2.8%, gang 1%, else 0.65%; ×1.4 rain, ×1.6 snow) become a loose ball (`loose()`/`looseUpd()`) that bounces with random hops; players within 9 yds chase it; nearest one under .95 yd recovers after .35 s. Out of bounds = offense keeps it. Kick returns keep the old instant turnover. Passes can be tipped ("TIPPED!"), pop off a receiver's hands on contested balls (16%, "OFF HIS HANDS!") or bobble on drops (30%, "BOBBLED!") via `popUp()`.
- **Wind:** `setWind({mph,dir})` (app.js passes `E.g.wind`). Passes drift sideways in flight (`drift()`; lobs 1.45×), the QB aims into it a little (40%). User punts lose yards to wind.
- **Line play:** pass blockers stay between their man and the QB; a rusher's speed while blocked depends on rating and weight vs. the blocker; he sheds at a set point (`arrive-dist/6.5-.1`), then the beaten blocker chases. Run blocks push defenders back by rating/weight.
- **Player sprites:** jersey, number and helmet (now with shading, shoulder-pad highlight, helmet gloss, ear hole and chin strap on the side view) are painted once per kit/number/view/direction/size into a small canvas (`sprC`, cleared at 900 entries and on resize) and reused; arms and legs are still drawn live. Falling players draw live.
- **Weather:** `setWeather(kind, cold)` (app.js passes `g.cold`) repaints the field: rain darkens the turf and adds shine streaks plus splashes at running players' feet; snow covers the field with bare patches; breath puffs from players in cold or snowy games.
- **Field detail:** worn, browner patches between the hashes (heaviest at midfield and in front of the goal lines; seeded per stadium so it never flickers). Night games: four faint light-tower shadows under each player; day games: one longer sun shadow.
- **TV camera:** on a run 15+ yards downfield and still moving, the camera pushes in tight and leads the runner (1.42× phone, 1.2× laptop/tablet); a deep ball in the air pulls in a little toward the landing spot. The replay camera now eases between recorded positions instead of jumping.
- Checks (Dec 17): off5 800 — 66% cmp, 9.7% INT, 17.2 yds/catch, RAC 6.9; drive 150 zone 2.83 pts/drive (baseline 2.60–2.85); ret 300 normal; season-sim and dynasty-sim issues 0; devqa all sizes no errors; formqa, feelqa, rpqa OK.

### Audit (Dec 17, v0.9.2)
- Ran every test: all browser tests (deepqa, dynqa, dyn2qa, syncqa, b1/b3/b4, wdqa, tipqa, halfqa, keepqa, rtgqa, s2qa, voteqa, avqa, devqa, rpqa, presqa, voiceqa, formqa, feelqa), engine-stress, season-sim, dynasty-sim, dynasty-50yr (issues 0, packed save 491 KB after 50 years). No page errors anywhere.
- Performance (headless, no GPU, so pessimistic): phone at normal speed ~60 fps median; with the CPU slowed 4x ~10 fps. The profile is ~95% pixel copying (tilted field strips, crowd, lighting), not game logic; fewer strips did not help, so the real test is an older phone. Idea if it is slow there: automatic lower resolution when frames run long.
- Known test gaps: s2qa ends on the Road to Glory "You're in" card (it doesn't click it), b1qa's replay button only shows after replay-worthy plays.
- Fixed in 0.9.3: laptop field size, save-full warning, automatic detail, more names, star-QB TDs, announcer loudness. Still open: no offline mode (no service worker); stadium/crowd sounds are synthesized (no real band or crowd recordings).

## 6. The owner's preferences (important)
- **Records: never take one source as fact.** Every real record number must be checked in at least two independent places, and only used where they agree (Dec 17).

- **Name:** Blaise.
- Explain things in **plain, non-technical language**. He has asked for simpler wording more than once.
- Make **surgical edits** to existing files. Don't rebuild from scratch.
- Don't invent deliverables or deadlines he didn't ask for.
- He wants to be asked questions when something is genuinely his decision. Give honest pros and cons.
- He tests on his phone and sends screenshots. Fix what he points out, and check every screen size.
- He wants status reports when he asks, and an honest "can / can't" when scoping.
- Don't bring up his GTA 6 clipping page unless he does.
- He likes ambitious, "badass" depth (trophy cases, ceremonies, rankings), but realism matters.

## 7. Known limitations / honest notes
- **Two links:** the old Claude artifact (https://claude.ai/artifact/UALdcZ31cVY23adwXNPTav) no longer gets updates; GitHub Pages (https://blarrycox.github.io/Gameday/) is the live game. Saves sync between devices there through optional Google sign-in (Firebase project gameday-f3aa4); without signing in, saves stay in that browser. The owner hasn't yet tested sign-in on his phone and laptop.

- Graphics are 2D drawing with a tilted TV camera (Settings → Camera can switch back to top-down). Not EA-level 3D; the owner accepted this.
- Not yet played by real people since the Dec 17 feel changes (steering, moves that always beat a well-timed defender, faster passes, receivers fighting for the ball, TV camera). Tuned only with the AI stand-in quarterback; moves may prove too strong.
- The TV camera costs about 1.5x the drawing time of top-down in the headless test browser; not yet checked on a real older phone.
- Google sign-in for synced saves has not been tried on a real device.
- Ratings, players and coverage behavior are simplified and made up.
- You play offense. On defense you call the play; optionally you can steer one defender (Settings: Control a defender, off by default).
- Saves exist (8 slots, compressed). Signed in with Google, they sync between devices through Firebase; signed out, they stay in that browser.
- Dynasty has injuries (named, rush-back, injury-prone players), coordinators (three ratings, a style, contracts and a staff budget), player morale (all season, chemistry, transfer requests) and scouting (trips, hidden gems and busts). No NIL (the owner doesn't want it). Morale and coordinators only exist for your team; other programs don't have them.
- Phone landscape works, but the field is small. Portrait is the intended phone experience.
- Simmed games match real college football per game (about 27–28 pts, 62% completions, 4.5 YPC; tuned Dec 16). Awards are voted after championship week (stats through the conference title games, like the real vote). Heisman winners split about 80% QB / 10–12% RB / 8% WR. All-American and All-Conference have first, second and freshman teams.

## 8. How to verify after any change

1. `node tests/engine-stress.js`: there should be no invariant lines after the summary.
2. Serve the folder locally, then run `python3 tests/browser-qa.py sizes` (screenshots of every screen at 7 sizes) and `python3 tests/browser-qa.py full 2` (two full games with random inputs). Errors print at the end of each line. Edit the paths at the top of the scripts for your machine.
3. Look at the screenshots, especially the phone (390×844), the open Duo (about 860×900), iPad portrait (820×1180) and laptop (1440×860).
