# Steady 3.0

Decided with Léna on 29 December 2026. Status: approved the same day, being built. Web version on GitHub only.

> For agentic workers: use superpowers:subagent-driven-development, one task at a time, tests first. The first part is the spec, the second the build.

**Goal:** a more polished look, a week that can be rebuilt, and content deep enough to train with for a year.
**Tech:** plain HTML, CSS and JS modules. No framework, build step, server, account or paid service.

# Part 1. What changes

## Look
| Topic | Decision |
|---|---|
| Layout | Stays as in 2.1: home panels, landscape, tabs |
| Colours | "Morning mist": sage, deep green and butter by day; violet with mint buttons at night |
| Font | Hanken Grotesk everywhere, stored in the app so it works offline |
| Movement | "Living landscape": the sun rises on opening, hills drift, screens slide softly, cards answer the finger, bars and rings glide, the home card opens into the session. One switch in Settings, and off when the phone asks for less motion |
| Icon | Unchanged |

## Set-up time
- 3-2-1 with the next exercise shown, before every timed exercise and every change of side.
- Settings: 0, 3, 5 or 10 seconds for everything, and an own value for any discipline.
- After a rest, the last seconds of the rest are the countdown, so nothing is added twice.
- The minutes shown include it. Strength holds keep at least 5 seconds, because a handstand needs them.

## Change my week
- Tick the days you can train and the minutes for each. See the new week before saving it.
- The order follows the program: its own rest rules, hard sessions for the same muscles apart, shorter versions on short days. Sessions already done never move.
- When something does not fit, two results side by side, with the end date of each: **move on to next week** (nothing skipped) or **keep what matters most** (same end date). Never decided for you.
- Any workout, video or activity can be put on a day. If it tires the same muscles as its neighbour, the app suggests a better order, which you accept or refuse.
- It suggests and does not forbid: studies in young healthy adults found similar gains from consecutive and spaced strength days (Frontiers in Physiology 2018).

## Videos
- 31 growingannanas videos and 31 Charlie Follows ones, each checked on 29 December 2026. The list is in [VIDEOS-3.md](VIDEOS-3.md).
- Each video shows its small picture from YouTube, also the YouTube ones you add. The pictures are not stored in the app: they need the internet, YouTube sees that they are loaded, and offline the app's own figure takes their place.
- Filters on top, like Workouts: discipline and length. Lists reorder as you tap.
- Add your own videos, make your own sections, move a video, mark favourites, hide one. Put a video on a day, or log it.
- Neutral titles: nothing about burning, toning or body shape.

## Stats (built on 29 December 2026)
- At the end of a session and on every saved entry: time, calories, sets, repetitions, time held, or the number of moves for a flow.
- Progress: totals for this week, 30 days or everything. "Progression" shows time, calories or entries by week, as a curve over 12 months, or this year against an earlier one, always with the same number of days of the period before.
- Calories are an estimate: the activity's value in the 2024 Compendium of Physical Activities × weight × time. Weight is optional (70 kg when empty) and stays on the phone. One switch in Settings hides calories everywhere.

## Programs
Calisthenics is not touched. "Gentle start" stays too. Six detailed programs, each with three levels inside, phases, lighter weeks and progress checks:

| Program | Length | A week | Based on |
|---|---|---|---|
| Strength | 12 weeks | 3 | ACSM 2026: all major muscles twice a week, 2 to 3 sets, stopping short of failure. Weights, or a version without |
| Yoga | 10 weeks | 3 | Trials of 8 to 10 weeks that improved balance and flexibility |
| Pilates | 10 weeks | 3 | Reviews: 2 to 3 mat sessions a week for 5 to 12 weeks improve trunk endurance |
| Mobility and flexibility | 8 weeks | 4 | About 10 minutes a week per muscle, plus strength through the full range |
| Running | 9 weeks | 3 | Level 1 follows the public NHS Couch to 5K intervals; 2 builds to 45 minutes; 3 prepares 10 km |
| Cardio and core | 8 weeks | 3 | WHO 2020 activity ranges, with jumping always optional |

Sources are listed in the app with links. The programs apply them; no coach or physiotherapist has reviewed them, and the app says so.

## Workouts and mobility
- Every discipline goes from 2 themes to 5 or 6, at three levels and four lengths. "Another version" changes the exercises.
- Mobility by moment (morning, desk break, before training, after training, before bed) and by area (hips, hamstrings, shoulders, wrists, spine, ankles), 5 to 20 minutes.
- Goal paths: splits, deep squat, open shoulders, bridge. Three stages each, with a check before moving on.

## My programs
- Import a PDF in French or English. The app reads it on the phone, finds sessions, exercises, sets, repetitions, seconds and rest, then shows everything to correct before saving. Nothing is sent anywhere.
- It understands clear lists and tables. Scanned pages and complicated layouts will need corrections, or Léna sends the PDF here and it is coded by hand.
- Tested with her 45-page calisthenics PDF: the text, sessions, sets and rest times come out.

## Sound with music
- The beeps play over Spotify or any other player and never stop it. In 3.0 they stay made with Web Audio, which does not ask Android for the sound (developer.chrome.com, "Media Session"), and no audio or video file is ever played by the app itself.
- New in Settings: beep volume, with a button to hear it, so it can be heard over music.
- To check on Léna's phone, with Spotify playing.

## Never
No calorie, weight or body-shape goals: calories are shown as an estimate, never as a target. No streaks or shaming. No diagnosis. No lost data on updating. Nothing published without a yes.

# Part 2. How it is built

## Global constraints
- Tests: `sh tools/test.sh`. All 316 existing tests stay green unless this plan changes the behaviour they describe.
- After any change in `app/`: `python3 tools/pack.py`.
- `VERSION` in `store.js` stays 1; new fields come with defaults in `fresh()`, so 2.1 data and backups open as they are. Imported backups are checked for each new field.
- Existing ids never change: programs, workouts (`w-disc-theme-level-min`), flows, exercises. `CALISTHENICS` in `content/program.js` is not edited.
- Text contrast at least 4.5:1, controls 3:1, touch targets 44 px, usable at 320 px and at 150% text, `prefers-reduced-motion` respected.
- English, plain and short, contractions welcome. No invented source. Her email address and her backup never enter the repository.
- Everything printed goes through the escaping `html` helper. The page security policy stays `default-src 'self'`; only `img-src` gains `https://i.ytimg.com` for the video pictures.

## Review focus
1. A 2.1 profile with a session half done opens in 3.0 and the session carries on.
2. A week rebuilt twice, across a month end or a break, neither loses nor doubles a session.
3. The phone sleeps during the 3-2-1: the exercise has not run on without her.
4. A PDF that is empty, scanned, huge, protected or hostile gives a clear message and changes nothing.
5. A program whose sessions change by week still shows correctly in the year calendar and in old logs.

## Tasks

### 1. Colours and font
Files: `css/app.css`, `fonts/hanken-latin.woff2`, `fonts/hanken-latin-ext.woff2`, `fonts/OFL.txt`, `index.html`, `manifest.webmanifest`, `tools/pack.py`, new `tests/style.test.js`.
- Day: bg F3F5EA, card FFFFFB, ink 1F2E27, mut 55645A, acc 22664A, on FFFFFF, soft DCE9D6, sky FBE3B0, go 1E5A41, sun F4AE4E, hills B4CFB4 7DAE92 3E7C62.
- Night: bg 120F26, card 1F1A3A, ink F2EEFC, mut B6ADD4, acc 9FDCC0, on 0F2A20, soft 2A2450, sky 2B2560, go D8F3E6, sun F6E9C9, hills 443A84 33306E 234A55.
- Tests: every text and background pair reaches 4.5:1 in both themes; both fonts are in the packed file list.

### 2. Living landscape
Files: new `ui/motion-ui.js`; `app.js`, `ui/dom.js`, `ui/settings.js`, `css/app.css`.
- `goTo(draw, kind)` with kind `forward|back|open|none` uses `document.startViewTransition` when present, else draws at once. Focus, scroll and open details behave as in 2.1.
- `settings.motion: true`. Only `transform` and `opacity` move. Nothing loops while the page is hidden or during a set.
- Tests: kind chosen from old and new address; `none` when motion is off.

### 3. Set-up time
Files: `engine/player.js`, `engine/session.js`, `engine/compose.js`, `ui/play.js`, `ui/settings.js`, `store.js`.
- `settings.wait: {all:3, by:{}}`; `waitFor(settings, disc) -> 0|3|5|10`; the draft keeps `wait`.
- New phase `set` before `run` for timed items, with `endAt`; `tick` returns `['go']`; `pause`, `resume`, `back`, `skip` and `wake` handle it. Old drafts without `wait` behave as 0.
- `estimate(session, wait)` and the workout's shown minutes include it.
- Tests: left then right; after a rest nothing added; 0 skips the phase; sleeping during it; a value for one discipline only.

### 3b. Beep volume
Files: `ui/sound.js`, `ui/settings.js`, `store.js`.
- `settings.volume: 1|2|3`, default 2 (today's loudness), with a button to hear it.
- Tests: volume default and backup check; no `<audio>`, `<video>` or `new Audio` anywhere in `app/`, so the beeps never stop other music.

### 4. Rebuilding the week, engine
Files: new `engine/reschedule.js`, `engine/load.js`; `engine/schedule.js`, `engine/today.js`, `engine/clock.js`, `engine/calendar.js`, `store.js`.
- `loadOf(session|workout|activity) -> {legs,push,pull,core,wrists,cardio}`, each 0 to 2, from its moves and exercises.
- `rebuild({today, days:[{date,min}], left, planned, rules, mode:'carry'|'keep'}) -> {days, versions, carried, skipped, end, notes}`; `propose(...)` returns one result when all fits, else both.
- `s.week[monday] = {free:[{date,min}], carried:[ids], skipped:[ids]}` and `s.planned = [{id,date,kind,ref,title,min}]`. Carried sessions come first the next week and the rest move along in order; the end date follows.
- Sessions keep their own program week, so tests and lighter weeks stay attached to them.
- Tests: fewer days than sessions; no day left; one short day; done sessions fixed; two rebuilds; a break in between; 2.1 weeks unchanged when nothing was rebuilt; a hard leg workout next to a leg session gives a suggestion.

### 5. Rebuilding the week, screens
Files: new `ui/week.js`; `ui/home.js`, `ui/program.js`, `ui/workouts.js`, `ui/year.js`, `app.js`.
- "Change my week" from Home and Program: seven days to tick, minutes 10, 20 or 30 and more, preview, the choice when needed, save, undo.
- "Put it on a day" on every workout, flow, video and activity.

### 6. Videos
Files: new `content/videos.js`, `engine/videos.js`, `ui/videos.js`; `ui/workouts.js`, `store.js`.
- `VIDEOS = [{id,title,by,disc,min,url,level,needs}]`; `findVideos(s, {disc,len}) -> [{section, items}]`.
- `s.videos = {fav:[],hidden:[],sections:[{id,name}],place:{}}`. Existing `s.links` stay and appear under "Mine".
- Picture: `https://i.ytimg.com/vi/<id>/mqdefault.jpg`, 16:9 with fixed size, `loading="lazy"`, `referrerpolicy="no-referrer"`, loaded only on the Videos screen; the figure shows when it fails. The id comes from `videoId(url)`, which accepts youtube.com and youtu.be addresses and nothing else.
- Data: `docs/VIDEOS-3.md`, plus the 6 in `sports.js`.
- Tests: `videoId` on watch, short, live and hostile addresses; every address is https on youtube.com or youtu.be; ids unique; no title with a banned word; old links kept.

### 7. Programs with levels and weeks
Files: `engine/today.js`, `engine/session.js`, `engine/clock.js`, `content/programs.js`, `ui/program.js`, new `content/sources.js`.
- A session may hold `at(week, level) -> blocks`; `sessionAt(program, id, {week, level})` returns ordinary blocks, and older programs pass through it unchanged.
- Every program names its discipline in `disc`, and its log entries carry it, so `metOf` in `engine/stats.js` gives running or yoga programs their own calorie value.
- `active.level: 1|2|3`, changeable at any time; `program.checks: {week:[{id,name,unit,how}]}`.
- `strength12` and `supple6` keep their ids and become the new Strength and Mobility programs; someone in the middle of one keeps the old version until they finish or switch.

### 8. Strength, running, cardio and core
Files: new `content/programs/strength.js`, `running.js`, `cardio.js`.
### 9. Yoga, Pilates, mobility and flexibility
Files: new `content/programs/yoga.js`, `pilates.js`, `mobility.js`.
- For 8 and 9, tests over every week, level and session: known moves only, 10 to 45 minutes (running up to 70), a warm-up and a cool-down, left and right together, no hard session for the same muscles two days running, lighter weeks lighter, running level 1 equal to the NHS intervals.

### 10. More workouts
Files: `content/workouts.js` split into `content/workouts/<discipline>.js`; `content/moves.js`, `poses.js`, `motions.js`; `engine/compose.js`, `ui/workouts.js`.
- `compose(disc, theme, level, min, version=0)`; version 0 is exactly today's workout. Id gains `-v2` and so on only from the second version.
- Every new move has its drawing and its movement.
- Tests: 5 or 6 themes per discipline; every combination has the exact length; versions differ by at least a third of their moves.

### 11. Mobility
Files: `content/mobility.js`, `engine/mobility.js`, `ui/body.js`.
- `routine(kind, id, min, stage)`; `PATHS` with three stages and a check each; `s.paths = {id:{stage,checks:[]}}`. The morning flow, stages and 28-day check stay.

### 12. PDF import
Files: `vendor/pdfjs/` (4.10.38, Apache-2.0, with its licence), new `engine/pdfplan.js`, `ui/import.js`; `sw.js`, `tools/pack.py`.
- `readPlan(pages) -> {name, weeks, sessions:[{name, rows:[{text, ex, sets, reps, sec, rest, sure}]}], unknown}`, pure and tested without a PDF. French and English names lead to the app's exercises.
- The reader is fetched on first use, kept offline, and never part of the normal start. `isEvalSupported:false`. Limits: 20 MB, 80 pages, 30 seconds.
- Review screen: change a match, create an exercise, drop a row, choose days. It saves as an ordinary custom program through the existing checks.
- Tests: her session layout rewritten as a small fixture, an English list, a table, nonsense, an empty document.

### 13. Finish
- Every screen at 320 px, day and night, at 150% text; contrast, targets, keyboard, console.
- Update from 1.0, 2.0 and 2.1 with a session open. Whole-branch review.
- Guide, README, "New in 3.0", pack, a complete `Steady 3.0` folder, upload steps. Published by Léna only.

## Added while building (requests 42 to 48)

- Workouts: each theme is checked by tests against what the research and coaches agree on: large movements first, neighbouring exercises for different muscles, push/pull/squat/hinge/trunk in whole-body work, no redundant pairs, short rests that shrink with the level, 60 seconds at most per movement, a harder level changes movements, reps or seconds, and rest.
- Kettlebell: a hinge without speed first (deadlifts), swings from Medium, cleans and presses after that, snatches and get-ups only at Hard.
- Choice of equipment: any, bodyweight, weights, mixed.
- Living landscape: the sun by day and the moon by night drift slowly, the hills move in a light constant wave, the figure does its movement. Only on the Mobility card and the cards that have hills. Nothing moves with reduced motion.
- After the PDF import: wherever an input says "Other", a field to name the activity (any sport), with how intense it was, used in history, statistics and the calorie estimate.

- The coloured ring around the countdown glides continuously (request 49); the number still counts seconds.
- Request 50: on a step with reps, less and more buttons (built). When someone does more or fewer reps than planned, the end of the session suggests a change (reps, time, an easier or harder movement, or a harder workout) and they choose whether to keep it. When nothing harder exists, a Tabata, circuit or EMOM version is the next step. These three styles also become workouts of their own, kettlebell included, after looking them up.
- Request 51: kettlebell and weight movements carry a weight in kg, 2 to 18, suggested by movement and level, raised or lowered by the user at any time and remembered per level.
