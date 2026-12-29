# Clout playable sample: plan

**Goal:** a playable sample with free typing, 8 characters, 15 topics, followers, day recap and saving.
**Spec:** `docs/superpowers/specs/2026-12-29-social-feed-game-design.md`. Approved to plan and build in one go.
**Where:** `clout/`, self-contained so it can move to its own project. Nothing in Gameday loads it.

## Constraints
- Plain HTML and JS, no build step, no AI, no network calls. Original name, cast, writing and look.
- Every input gets a reaction. What the player types is always shown as text, never run as code.

## Files
| File | Job | Provides |
|---|---|---|
| `writing.js` | words only | `Writing.{cast,lines,tones,mention,fallback,memory,strangers,topics}` |
| `reader.js` | text to meaning | `Reader.read(text) -> {topics,tone,mood,mentions,quote,flag}` |
| `replies.js` | meaning to reply | `Replies.build(state,id,reading)`, `Replies.count()` |
| `rules.js` | the game | `Rules.{create,post,reply,message,endDay}` |
| `app.js`, `index.html` | screens and saving | |

## Tasks (test first, `node clout/tests/run.js`)
- [x] Writing: 5 lines for all 4 voices x 15 topics x 4 stances, no duplicates.
- [x] Reader: 150 labelled posts, 85% topic match; negation, typos, safety flags.
- [x] Replies: no blanks, no repeats over 1,000 posts, real count reported.
- [x] Rules: 10,000 random inputs all get reactions; careful play beats careless play.
- [x] Screens: start, feed, messages, people, recap at phone, Duo, iPad and laptop sizes.

## Review focus
- Only emoji, only spaces, or a huge paste.
- HTML typed into a post.
- Harmless phrases that look alarming ("killed it at the gym").
- Reloading mid-day; a damaged save.
- The same post sent again and again.
