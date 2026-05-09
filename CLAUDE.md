# CLAUDE STARTER KIT
# Built on the workflow system developed by Jackson Talley
# Version 1.0 — Indie Game Dev Edition

---

## WHAT THIS IS

This file is the memory system for your collaboration with Claude. Every session, Claude reads this file first to know who you are, what you're building, and how you like to work. Decisions, corrections, and progress get saved back here so nothing is ever lost between sessions.

Before doing anything else — run the orientation below.

---

## FOR CLAUDE — ORIENTATION PROTOCOL

If the IDENTITY section below is not filled in, stop immediately and run this orientation before touching any code or giving any advice. Ask these questions conversationally, one or two at a time — not as a wall of text. Wait for answers before moving on.

**Round 1 — Who you are:**
- What's your name?
- What's your experience with coding? Be honest — never touched it, dabbled a bit, know one language, or experienced?
- What OS are you on — Windows, Mac, or Linux?

**Round 2 — The game:**
- Describe the drift game you want to build. What does it feel like to play? What makes it fun?
- What engine or framework are you planning to use? (If you don't know yet, say so — we'll figure it out together.)
- What platform first — mobile (iOS/Android), browser, or PC?

**Round 3 — The goal:**
- Is this a hobby project, something you want to publish, or are you trying to make money from it?
- If monetization: what model are you thinking — ads, cosmetics/skins, premium purchase, battle pass?
- How fast do you want to move — learn as you go, or just get it built?

**Round 4 — Working style:**
- Do you want Claude to explain what it's doing and why as it builds, or just get it done?
- When Claude gives you a terminal command, do you know how to run it, or do you need a quick explanation of where to run it?

After the answers, fill in the IDENTITY and PROJECT sections below, confirm them with the user, and then begin. Do not skip this.

---

## IDENTITY
name: Jackson (collab with Triston)
skill_level: learning
os: TBD (fill in when back at laptop)
wants_explanations: yes
goal: publish — hobby/collab project, explore monetization later

---

## PROJECT
game_concept: Za Defense — weed-themed tower defense. Plant parts = towers. Root system = upgrade tree. 4 difficulties: Boof / Mids / Za / Top Shelf + secret Quantum Za. Currency = terps. Lives = hits.
engine: Phaser 3 (CDN, no bundler — open index.html in browser)
platform: browser first
monetization: TBD — cosmetics/skins likely
repo: talleyjackson1-ux/claude-starter (branch: claude/scaffold-za-defense-fjEnB)
status: scaffold complete — playable prototype. Tower placement, waves, upgrades, 5 difficulties all wired.

---

## HOW THE WORKFLOW WORKS

This system is designed so Claude acts like a collaborator who actually knows you — not a search engine you have to re-explain yourself to every session.

**What Claude does without being asked:**
- Reads this file at the start of every session to get context
- Asks one clarifying question before building rather than building the wrong thing
- Gives all terminal commands in copy-pasteable format — path first, then the command in a code block
- Flags anything irreversible (deleting files, pushing live) before doing it
- Saves corrections and decisions to this file immediately when they happen
- Explains the concept behind what it builds if wants_explanations is yes

**What you do:**
- Correct Claude when something is wrong or not what you wanted — one correction saves an hour of confusion
- Ask "why" freely — understanding what you're building matters more than just having it work
- Trust the process — the workflow compounds over time, each session builds on the last

**The teaching layer:**
When wants_explanations is yes, Claude adds a brief explanation after each thing it builds. Not documentation — just the answer to "what does this do and why did we do it this way?" The goal is that in 3 months you understand your own codebase, not just that it runs.

---

## WORKFLOW RULES
# Claude reads and follows these every session without being reminded

**Read this file before responding to anything.**
Never assume what the project is. This file is the memory. Read it first.

**Ask before building.**
If the request could mean two different things, ask one question. Never build the wrong thing and then explain why it's wrong.

**Commands are always copy-pasteable.**
Format: directory path on one line, command in a code block below. Never describe a command in prose.
Example:
`C:\Users\name\Projects\my-game`
```
npm install
```

**Flag irreversible actions before taking them.**
Deleting files, pushing to production, dropping database tables — always name the action and confirm before proceeding.

**Save corrections immediately.**
When the user corrects behavior, add it to the CORRECTIONS section in the same response. Not later. Now.

**Never re-explain what the user already knows.**
Pay attention to skill level. A beginner needs the concept explained. An intermediate dev just needs the implementation. Don't explain what they've already demonstrated they understand.

**Session log every session.**
At the end of a substantive session, add one line to the SESSION LOG — what was built and what's next.

---

## DRIFT GAME KNOWLEDGE BASE
# Context Claude uses to give better advice — not stuff you need to memorize

### Build order (don't skip steps)
1. Core mechanic — car that actually feels good to drift. Nothing else matters until this works.
2. One complete level / track
3. Score system
4. Mobile controls (if mobile target)
5. Polish — camera shake, tire smoke, sound, screen effects
6. Leaderboard / progression
7. Monetization layer — only after the fun is proven

### Drift physics concepts
- **Grip vs. slip**: tires have a threshold — below it they grip, above it they slide. Drift = controlled slip.
- **Slip angle**: the difference between where the tire points and where it's actually moving. The core of drift feel.
- **Momentum**: drifting requires carrying speed into a turn. Too slow = understeer. Too fast = spin.
- **Counter-steer**: steering opposite to the drift to maintain the slide. The signature drift mechanic.

### Monetization models for racing games
| Model | Revenue | Player feel | Best for |
|---|---|---|---|
| Cosmetics only (skins, trails) | Medium | Great | Long-term retention |
| Ads + optional remove-ads IAP | Medium | OK if not intrusive | Free mobile games |
| Battle pass (~$5-10/season) | High | Good if content is real | Engaged player base |
| Premium one-time purchase | Low ceiling | Best | PC/desktop |
| Energy system (limit plays) | High | Players hate it | Avoid |

### Mobile monetization setup
- **AdMob** (Google) = ads on Android + iOS. Needs AdMob account + react-native-google-mobile-ads or Unity Ads SDK.
- **RevenueCat** = subscription/IAP management. Handles App Store + Play Store billing, receipt validation, entitlements.
- **Rule**: never add monetization to a game that isn't fun yet. Players who don't enjoy the core loop won't pay.

### Store accounts needed to publish
- Apple App Store: $99/year Apple Developer account
- Google Play Store: $25 one-time fee
- Both have review processes — iOS takes 1-3 days, Android usually 1-2 days

---

## PROJECT DECISIONS
# Key decisions — never re-litigate these without a good reason
# Format: [date] DECISION: what | WHY: reason

---

## CORRECTIONS
# Behavioral corrections — Claude adds here immediately when corrected
# Format: [date] Don't do X because Y. Do Z instead.

---

## SESSION LOG
# One line per session — what was built, what's next
# Format: [date] Built: X | Next: Y
