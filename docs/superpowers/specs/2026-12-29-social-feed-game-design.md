# "Clout" (placeholder name): design

Status: approved by Blaise, Dec 29, 2026. Stage 1 (playable sample) in progress.
This is a separate game from Gameday. The document sits here only until the new game has its own project.

## What it is and why

A life sim played entirely through a made-up social app. You type anything, a cast of invented people reacts, and you grow a following from 12 to millions.

Blaise asked for two things: **typing anything and getting reactions**, and **building a following**. He does not need AI, and wants as many possible reactions as we can make. Everything else here is a proposal.

## Goals

- Every post, reply or message gets a reaction. Never silence, never an error.
- Reactions fit the topic, the tone, the person speaking and your history with them.
- Growing a following feels earned, with setbacks.
- Free to run and playable offline, on phone, iPhone Duo (folded and open), iPad and laptop.

## Not in this version

- AI-written replies, real accounts, online play or real money.
- Photo or video posts.

## What would make it a failure

- Replies feel random, or repeat within a session.
- All the characters sound the same.
- It comes across as a copy of another app. The name, cast, writing, look and icons are all original. No real people or brands appear in the cast.

## Approaches considered

1. **Finished replies matched by keyword.** Simple, but repeats quickly and often misses the point.
2. **Reaction engine that assembles replies (picked by Blaise).** More work up front, far more variety, and replies can use memory and mood.
3. **AI characters.** Best understanding, but costs money per message and needs a server. Blaise said it is not needed.

## How a reaction is made

1. **Read the text.** Lowercase it, handle slang, emoji and common typos. Find:
   - topics (up to 2 of 60)
   - tone: brag, joke, hot take, complaint, apology, insult, flirt, sincere, question, announcement
   - who is mentioned
   - a short phrase worth quoting back
   - negation, so "I don't hate it" is not read as hate
2. **Choose who reacts.** 3 to 8 characters per post, based on closeness, their interest in the topic, grudges and mentions. Someone you mention nearly always answers.
3. **Choose a stance:** support, disagree, tease or curious. This comes from personality, mood and relationship.
4. **Build the reply:** opener + topic line + closer. Any part except the topic line can be left out, so replies vary in length. Pieces carry tags so clashing ones never join.
5. **Add memory.** Sometimes a character brings up something you said earlier, including contradictions.
6. **Block repeats.** A topic line is not reused until that character has run through their others for that topic and stance. The same finished reply never appears twice in one life.
7. **Fall back when unsure.** If no topic is recognized, characters quote your words back, ask about them, act confused or joke. These lines are also written per voice.

## How many reactions

Full game, counting only handwritten pieces, not names or quoted words:

| Piece | Amount |
|---|---|
| Voice families (5 characters share each) | 6 |
| Topic lines: 6 voices x 60 topics x 4 stances x 5 lines | 7,200 |
| Openers and closers: 30 characters x 20 of each | 1,200 |
| **Pieces to write** | **8,400** |

Each character: 20 openers x 1,200 topic lines x 20 closers = 480,000 replies.
**All 30 characters: 14.4 million.**

This is an upper figure: the clash tags remove some combinations. Many combinations also share a topic line, so they are variations, not 14 million separate ideas. What players notice is the number of handwritten lines, so effort goes there first. Event, memory and fallback lines come on top.

First playable version: 8 characters across 4 voices, 15 topics. That is 1,200 topic lines plus 320 openers and closers, or up to 960,000 replies.

## The game around it

- **Start:** choose a name, handle, personality and goal. You have 12 followers.
- **A day:** 5 actions, each a post, reply, private message or event choice. Then a day recap.
- **What you manage:** followers, reputation, money, energy, and a relationship with each character.
- **Post results:** flop, normal, good, viral or backfire. Topic fit, tone, current trends, reputation, freshness and some luck decide it. The recap says why in plain words.
- **Repetition:** posting the same thing or the same topic over and over earns less each time.
- **Growth stages:** 12, 1K, 10K, 100K, 1M and 10M followers. Each opens new events and strangers.
- **Events:** trends, feuds, brand deals, leaks and scandals. Characters also fight and make up with each other.
- **Endings:** legend, cancelled, sold out or logged off happy. Then start a new life.

## Sensitive typing

- Slurs, sexual content and threats get no playful reaction. The post is "removed by moderators" and costs reputation.
- If someone types about hurting themselves, the game steps out of character with a short, kind message and points to real help (988 in the US). No followers or scores change.
- What you type stays on your device.

## How it is made (my calls)

- Plain HTML and JavaScript with no build step, like Gameday, in its own project.
- Separate parts: text reader, reply builder, game rules, writing (data only), screens, saves.
- The reader, builder and rules run without a screen, so they can be tested directly.
- Saves automatically in the browser.
- One seeded random source, so any result can be replayed when fixing a bug.

## How we know it works

- A set of 300 typed posts with the topic and tone a person would expect. Target: 85% read correctly.
- 10,000 random and nonsense inputs: every one gets a reaction, with no errors or unfilled blanks.
- 1,000 simulated posts per character: no repeated finished reply.
- Simulated lives: careful play can reach 1M followers, careless play usually does not.
- Screens checked at phone, Duo folded and open, iPad and laptop sizes.

## Order of work

1. **Playable sample:** typing, 8 characters, 15 topics, followers, day recap, saving.
2. **Blaise plays it** and says whether the replies feel right. Voices and the reader are adjusted before more writing.
3. **Full writing:** 30 characters, 60 topics.
4. **Full life:** events, growth stages and endings.

## Left to the builder

Character names and personalities, the topic list, exact follower numbers, and visual style (shown to Blaise in the sample).
