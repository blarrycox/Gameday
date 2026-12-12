---
name: Gameday
description: A personal browser college football game dressed as a Saturday network broadcast.
colors:
  ink: "#14181c"
  sub: "#4c555e"
  line: "#dfe3e7"
  soft: "#f1f3f5"
  card-white: "#ffffff"
  broadcast-yellow: "#ffd21f"
  graphite-top: "#2e363d"
  graphite-base: "#14191d"
  control-room: "#0b0e10"
  chip-green: "#2fbf5a"
  chip-blue: "#4d8dff"
  chip-red: "#ff4a3d"
  chip-orange: "#ff8a1f"
  chip-gray: "#aab3bb"
  turf-light: "#317f3f"
  turf-dark: "#2b7335"
  turf-apron: "#255a2f"
  stadium-dark: "#0f1418"
  read-open: "#35e06a"
  route-yellow: "#ffe066"
  turnover-red: "#b3261e"
  score-highlight: "#fff8d6"
typography:
  wordmark:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "clamp(58px, 15vw, 140px)"
    fontWeight: 800
    lineHeight: 0.86
    letterSpacing: "-0.01em"
  matchup-display:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "clamp(70px, 21vw, 210px)"
    fontWeight: 800
    lineHeight: 0.8
  headline:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "clamp(30px, 8vw, 52px)"
    fontWeight: 800
    lineHeight: 1
  title:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "24px"
    fontWeight: 800
  graphic-bar:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "16px"
    fontWeight: 800
    letterSpacing: "0.03em"
  score:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "27px"
    fontWeight: 700
    fontFeature: "tnum"
  stat-figure:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "32px"
    fontWeight: 700
    lineHeight: 1
    fontFeature: "tnum"
  body:
    fontFamily: "Archivo Narrow, Arial Narrow, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.45
  label:
    fontFamily: "Archivo Narrow, Arial Narrow, sans-serif"
    fontSize: "13px"
    fontWeight: 700
    letterSpacing: "0.05em"
rounded:
  none: "0px"
  sm: "2px"
spacing:
  xs: "6px"
  sm: "8px"
  md: "12px"
  lg: "18px"
components:
  button-kickoff:
    backgroundColor: "{colors.broadcast-yellow}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    height: "64px"
  button-kickoff-disabled:
    backgroundColor: "{colors.soft}"
    textColor: "{colors.sub}"
  mode-exhibition:
    backgroundColor: "{colors.card-white}"
    textColor: "{colors.ink}"
    typography: "{typography.title}"
    rounded: "{rounded.sm}"
  mode-planned:
    backgroundColor: "{colors.graphite-base}"
    textColor: "{colors.card-white}"
    typography: "{typography.title}"
    rounded: "{rounded.sm}"
    padding: "12px 14px"
  graphic-header:
    backgroundColor: "{colors.graphite-base}"
    textColor: "{colors.card-white}"
    typography: "{typography.graphic-bar}"
    padding: "7px 12px"
  stat-card:
    backgroundColor: "{colors.card-white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
  segment:
    backgroundColor: "{colors.soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    height: "48px"
  segment-selected:
    backgroundColor: "{colors.graphite-base}"
    textColor: "{colors.card-white}"
  tab:
    backgroundColor: "{colors.soft}"
    textColor: "{colors.sub}"
    rounded: "{rounded.none}"
    height: "44px"
  tab-selected:
    backgroundColor: "{colors.card-white}"
    textColor: "{colors.ink}"
  field-action:
    backgroundColor: "{colors.graphite-base}"
    textColor: "{colors.card-white}"
    rounded: "{rounded.sm}"
    padding: "0 20px"
    height: "50px"
  field-action-go:
    backgroundColor: "{colors.broadcast-yellow}"
    textColor: "{colors.ink}"
  scorebug-flag:
    backgroundColor: "{colors.broadcast-yellow}"
    textColor: "{colors.ink}"
    padding: "0 9px"
---

# Design System: Gameday

## Overview
**Creative North Star: "The Saturday Broadcast"**

Gameday looks like a network college football broadcast from the first frame: a pregame-show opener, a tale of the tape, stat graphics, a scorebug, lower-thirds and school-color wipes. The screen belongs to the two schools playing. Their colors fill whole angled fields edge to edge, cut by a diagonal broadcast-yellow stripe. Everything Gameday adds sits on top of those fields as a TV graphic: crisp white cards, graphite bars, and a yellow accent that means "live" or "your move".

Gameday has no house color of its own. Its fixed palette is graphite, white and one yellow. Team colors arrive at runtime and do the expressive work. Type is condensed and slanted forward the way broadcast graphics are: Barlow Condensed italic at weight 800, uppercase, for every graphic, with Archivo Narrow carrying sentences and small labels. Motion is broadcast motion: graphics slide in from the left on a long ease-out, and big moments get one skewed full-width wipe in the scoring team's color.

The world refuses two things by name. It is not paper, a call sheet or a printed form (that world was built, rejected and removed). It is not the dark, flat mobile-game template either. A screen that reads as a website or as cartoony has left the world.

**Key Characteristics:**
- Two school colors split the screen with angled `clip-path` panels and a yellow diagonal stripe.
- White cards and graphite gradient bars float over the team fields like TV graphics.
- Barlow Condensed italic 800 uppercase on every graphic; tabular numerals on every figure.
- Parallelogram cuts (-14deg skew, 14px clipped edge) and 2px corners at most.
- Slide-in entrances on a long ease-out, plus one school-color wipe for scores and changes of possession.

## Colors
Graphite, white and broadcast yellow make up Gameday's own palette. School colors supply the energy at runtime.

### Primary
- **Broadcast Yellow** (#ffd21f): The accent stripe and the "act now" color. Used on the menu's diagonal stripe, the wordmark's 5px underline, the Play and Kick off actions, the down-and-distance flag on the scorebug, the possession diamond, selected-state underlines, the focus outline and the lower-third "good" stripe.

### Team colors (runtime)
- **Away / Home / Your Team** (`--ca`, `--ch`, `--tm`, set from the team data on screen): fill the menu and setup halves, the game backdrop, the scorebug team cells, the end zones, the midfield disc, the feed tags, stat-bar fills, the final-score rows, the selected play and the wipe. These are school colors from the data and never a fixed token. The light-scheme fallback values are Alabama crimson (#9e1b32) and LSU purple (#461d7c).

### Neutral
- **Graphite** (gradient #2e363d to #14191d, top to bottom): The broadcast bar. Used for graphic headers, the wordmark plate, planned-mode bars, the chyron body, field action buttons, the scorebug body and the kick meter box.
- **Control Room** (#0b0e10): The strip behind the scorebug and the kick track.
- **Card White** (#ffffff): Stat cards, the Exhibition bar, the selected tab, play-card cells and the team pickers.
- **Ink** (#14181c): All text on white and yellow, and play-diagram strokes.
- **Sub** (#4c555e): Secondary text, small labels, the unselected tab label.
- **Line** (#dfe3e7): 1px row dividers inside cards, and the hairline gaps between play cells.
- **Soft** (#f1f3f5): Unselected segments and tabs, empty stat-bar tracks, play-cell hover.

### Graphic-header chips
- **Chip Green / Blue / Red / Orange / Gray** (#2fbf5a / #4d8dff / #ff4a3d / #ff8a1f / #aab3bb): The skewed 10×16px chip at the left of a graphic header, used to tell play groups and stat panels apart. Yellow is the default chip.

### Field
- **Turf Light / Turf Dark** (#317f3f / #2b7335): Alternating 5-yard mowing stripes.
- **Turf Apron** (#255a2f): The grass outside the sidelines.
- **Stadium Dark** (#0f1418): Behind the stands. The crowd is drawn as dots in team colors and off-white (#e9e6df).
- **Read Open** (#35e06a), with yellow and Chip Red: Receiver separation rings (open, tight, covered). Chip Blue also draws the line of scrimmage.
- **Route Yellow** (#ffe066): Drawn routes, arrowheads and route numbers.
- **Turnover Red** (#b3261e) and **Score Highlight** (#fff8d6): The turnover text and the touchdown row tint in the play-by-play feed.

### Named Rules
**The Two Schools Rule.** The two schools' colors own the big fields of the screen (angled halves, end zones, scorebug cells, wipes). Gameday's own palette never takes their place. If a full-bleed area is graphite or white instead of a team color, ask why.

**The One Yellow Rule.** There is one yellow (#ffd21f). It marks the stripe, the live state and the primary action. Never add a second accent hue to compete with it.

## Typography
**Graphic Font:** Barlow Condensed ("Arial Narrow", sans-serif fallback), loaded at 600, 700, 700 italic and 800 italic. It is the broadcast-graphics voice: condensed, heavy, slanted forward.
**Text Font:** Archivo Narrow ("Arial Narrow", sans-serif fallback), loaded at 400, 600 and 700. Narrow enough to sit next to the condensed graphics and still easy to read in sentences.

### Hierarchy
- **Wordmark** (italic 800, clamp(58px, 15vw, 140px), line-height 0.86, -0.01em): "Gameday" on its graphite plate. Used once.
- **Matchup Display** (italic 800, clamp(70px, 21vw, 210px), line-height 0.8): The huge team abbreviations on the menu. The setup team cards use the same treatment at clamp(58px, 17vw, 116px).
- **Headline** (italic 800 uppercase, clamp(30px, 8vw, 52px), line-height 1): Screen titles such as "Tale of the tape". The lower-thirds and wipes (clamp(34px, 9vw, 72px)) are in this voice too.
- **Title** (italic 800 uppercase, 24px): Mode names, the kick box title and the final-card verdict. The Exhibition bar grows to clamp(34px, 8vw, 48px) and the selected play to 34px.
- **Graphic Bar** (italic 800 uppercase, 16px, 0.03em): Graphic header labels. Buttons, segments, tabs and play names use the same voice at 17 to 20px.
- **Score / Stat Figure** (upright 700, tabular; 27px in the scorebug, 32px in the drive card, 40px on the final card): Scores and stats.
- **Body** (400, 16px, line-height 1.45; 15px in the feed and tables): Sentences, mode descriptions, the play-by-play.
- **Label** (700 uppercase, 12 to 13px, 0.04 to 0.06em): Option labels, table headers, stat captions, "Coming soon" tags.

### Named Rules
**The Graphic Voice Rule.** Anything that reads as a TV graphic (headers, buttons, team abbreviations, play names, banners) is set in Barlow Condensed italic 800 uppercase. Archivo Narrow is only for sentences and small labels.

**The Upright Figures Rule.** Scores, clocks and stat figures are Barlow Condensed 700 upright with tabular numerals (`font-variant-numeric: tabular-nums`), so the columns stay steady while numbers change.

## Layout
- **Menu:** full height, with the content column capped at 1040px and centered. Safe-area insets with a 16px minimum on the sides and 22px at the top. Blocks stack with 18px gaps. The mode bars use `margin-top: auto` to sit at the bottom: Exhibition spans the full width, and the two planned modes share a 2-column grid with a 10px gap.
- **Setup:** column capped at 820px. Two team cards in a 2-column grid with a 10px gap, above one stat card.
- **Game, phone (under 600px):** a scorebug strip on top, then the field (`minmax(250px, 57fr)`) above the play-call card (43fr).
- **Game, 600 to 1099px** (Duo open, iPad portrait): the field beside a play-call column (`minmax(300px, 1fr)`), with a compact game-notes card under the call column.
- **Game, 1100px and up:** three columns, notes (250 to 310px), field, and play call (330 to 390px).
- **Inside cards:** rows sit on a 12px horizontal inset with 7 to 10px vertical padding, divided by 1px Line rules. Play cells use `repeat(auto-fit, minmax(104px, 1fr))` with 1px gaps.
- **Small phones:** at 420px and below the scorebug type shrinks and the back label is hidden.
- **Touch:** controls are at least 44px tall. Segments and the kick button are 48 to 54px, field actions 50px, Kick off 64px.

## Elevation & Depth
Graphics float over the team-color fields on soft, dark ambient shadows. Graphite surfaces get a 1px inner highlight along the top edge so they read as lit bars rather than flat fills.

**Shadow Vocabulary**
- **Card float** (`0 12px 28px rgba(0,0,0,.28)`): White stat cards.
- **Hero float** (`0 14px 30px rgba(0,0,0,.32)` to `.35`): The wordmark plate and the Exhibition bar.
- **Bar float** (`0 10px 22px rgba(0,0,0,.3)` / `0 10px 24px rgba(0,0,0,.3)`): Planned-mode bars and the featured chyron.
- **Bar sheen** (`inset 0 1px 0 rgba(255,255,255,.14)` to `.2`): The top highlight on every graphite surface.
- **Overlay float** (`0 16px 40px rgba(0,0,0,.55)` / `0 20px 50px rgba(0,0,0,.6)`): The kick box and the final-score card, over a dimmed field (`rgba(0,0,0,.35)` / `rgba(5,8,10,.6)`).
- **Selected underline** (`inset 0 -3px 0 #ffd21f`): Selected segment and selected tab.

### Named Rules
**The Lit Bar Rule.** Graphite is always the top-to-bottom gradient with a 1px top highlight, never a flat dark fill. Flat dark is the template look this world rejects.

## Shapes
- **Corners:** 2px on buttons, cards, bars and the team pickers. 0 on cells that tile edge to edge (play cells, tabs, Kick off).
- **Parallelograms:** The angle is -14deg. Graphic header chips use `skewX(-14deg)`. The wipe panel is skewed -14deg, and its text is counter-skewed so it stays readable. The Play block on the Exhibition bar is cut with `clip-path: polygon(14px 0, 100% 0, 100% 100%, 0 100%)`. The canvas lower-thirds use the same parallelogram shape (`para`).
- **Diagonal fields:** The menu and setup split the screen with `clip-path` polygons (menu 64% to 30%, setup 54% to 46%). The game backdrop is a 115deg hard-stop gradient with a yellow band between the two team colors.
- **Markers:** Possession is a 7px yellow square rotated 45deg. The midfield disc is a filled circle in the home color with a white ring.
- **Icons:** Inline SVG chevrons only (stroke 2.5 to 3, round caps).

### Named Rules
**The Sharp Cut Rule.** Edges are square or cut on the -14deg diagonal. No radius beyond 2px and no pills.

## Components

### Exhibition bar (signature primary action)
*The dominant white bar on the menu, built like a broadcast "up next" graphic.* White, 2px corners, hero float. The left side holds the title (clamp 34 to 48px) and a Sub-colored description. A yellow Play block on the right is clipped on its left edge and carries the label in italic 800 24px with a chevron. On hover it lifts 2px (0.2s); hover only applies on devices that can hover.

### Planned-mode bars
*Smaller graphite bars below Exhibition.* Graphite gradient, bar sheen, 12px 14px padding, title 24px, body 14px, and a "Coming soon" tag (label type on `rgba(255,255,255,.16)`, 2px corners). They stay disabled until the mode ships.

### Featured chyron
*A lower-third strip.* A yellow "Featured" tab (italic 800 15px, ink) attached to a graphite body that holds the two abbreviations, each on its own team-color fill.

### Graphic header (`.sh`)
*The header bar on every stat card.* Graphite, bar sheen, 7px 12px padding, Graphic Bar type. It starts with a skewed color chip and can end with a right-aligned Archivo Narrow 600 14px note in #d5dbe0.

### Stat card
*A white broadcast panel.* White, 2px corners, card float, content clipped to the card. Inside: graphic headers, rows divided by 1px Line, and team-color stat bars (9px tracks on Soft, filled from each end in each team's color).

### Segments and tabs
Segments: Soft fill, 48px, italic 800 19px. Selected is graphite with a yellow 3px underline, marked with `aria-pressed`. Tabs: Soft fill with Sub text, 44px, no corners. The selected tab turns white with ink text and the yellow underline, marked with `aria-selected`.

### Play cards
*Play-diagram cells in a tiled grid.* White cells with 1px Line gaps, a 50px SVG diagram (ink routes at 1.5 stroke, blockers in #9aa3ab, line of scrimmage in Chip Blue), the play name (italic 800 17px) and a Sub caption. Hover turns the cell Soft. The selected play fills with your team's color and its text and strokes turn white.

### Scorebug (signature)
*A network scorebug.* It sits on the Control Room strip and is at most 640px wide. Each team cell is filled with its school color, holding the abbreviation (italic 800 20px) and a score cell (700 27px tabular on `rgba(0,0,0,.28)`). The center shows the quarter and clock (700 15px). A yellow flag shows down and distance. The possession diamond shows on the team with the ball. A score flashes the team cell (brightness 1.6, 0.9s, twice).

### Field actions
Graphite 50px buttons over a bottom fade on the field (italic 800 19px, bar sheen plus a `0 4px 10px` drop). The "go" action uses a yellow gradient (#ffe15a to #f2c200) with ink text.

### Kick meter
A graphite box with a 4px yellow top border, a 26px Control Room track with a 2px white border, a Chip Green target zone, a yellow needle outlined in ink, and a full-width yellow Kick button.

### Wipe and lower-third (signature motion)
The wipe is a full-width panel in the scoring or possessing team's color. It is skewed -14deg, carries a yellow trailing edge (5% wide) and a counter-skewed headline, and crosses the field in 1.05s. It is turned off under reduced motion. Lower-thirds are drawn on the canvas: a team-color parallelogram with the abbreviation, a graphite parallelogram with the text, and a 4px stripe under it in yellow (good), red (bad) or white.

### Final card
A yellow "Final" header, one team-color row per school (name italic 800 30px, score 700 40px tabular), then a graphite footer with the verdict and Play again (yellow) and Menu (white) buttons.

## Do's and Don'ts

### Do:
- **Do** fill big areas with the two schools' colors (`--ca`, `--ch`, `--tm`) and cut them on a diagonal with the yellow (#ffd21f) stripe between them.
- **Do** set every graphic in Barlow Condensed italic 800 uppercase, and scores and stats in upright 700 with tabular numerals.
- **Do** build graphite surfaces as the #2e363d to #14191d gradient with the `inset 0 1px 0` top highlight.
- **Do** mark selection with the 3px yellow underline (`inset 0 -3px 0 #ffd21f`) and focus with a 3px yellow outline offset 2px.
- **Do** bring graphics in with the slide-in (from -40px, 0.7s, `cubic-bezier(.16,1,.3,1)`), staggered in steps of about 0.1s.
- **Do** show schools only through their names, abbreviations and colors.

### Don't:
- **Don't** use paper, sheet, clipboard or printed-form styling. That world was rejected.
- **Don't** fall back to flat dark panels or the dark-and-flat mobile-game template.
- **Don't** round corners past 2px, use pills, or add cuts at angles other than -14deg.
- **Don't** add a second accent hue next to broadcast yellow.
- **Don't** use official logos, crests or marks.
- **Don't** use glyph or emoji icons. Use inline SVG chevrons.
