# Training app: spec and build plan

Approved in conversation on 27 December 2026. Built in one go in this session.

**Goal:** a phone-first training app (Android, Chrome) that runs a 12-week calisthenics program which adapts to what is logged.
**Architecture:** plain web files. Pure rules in `js/engine` (no screen code, fully tested), words and programs in `js/content`, screens in `js/ui`, saved data in `js/store.js`.
**Tech:** HTML, CSS and JavaScript modules. No framework, no install step.

## Fixed decisions
- English only. Calm cream and green by day, deep violet at night, following the phone.
- No account. Data stays in the browser on the phone. Export, import, clear, 30-day backup reminder.
- One program at launch: 12 weeks, sessions A to D, stretching E1 to E3. More can be added in the app.
- October test results are not in the code. A retest sets the starting steps.
- The app proposes, the person confirms. Nothing changes level by itself.
- Missed sessions and rest are never shown as failure. No streaks.

## Rules
| Rule | Value |
|---|---|
| Harder | every set (or the number the step asks for) at the top of the range, 2+ left, no pain, two sessions running |
| Easier | below the range, or down 2 reps / 20% of hold time, two sessions running |
| Not held against you | sessions done orange or red, on re-entry, or after under 6 h of sleep |
| Pain | easier version now; pain in 2 of the last 3 sessions: stop that exercise, see a professional |
| Lighter week | 3 exercises dropping, or 2 orange/red sessions, within 7 days |
| Red | strong joint pain, ill, under 5 h sleep, or 3 low signals |
| Orange | mild pain, very sore, under 6 h sleep, or a rating of 1 or 2 |
| Low mood alone | never changes the light: offers full, short or gentle |
| Break up to 7 days | carry on |
| Break 8 to 21 days | one re-entry week |
| Longer break | two re-entry weeks and a retest |
| Moving sessions | A and C never on consecutive days, two main sessions in a row at most, one a day |
| Mobility stage | check every 28 days; moves on after 10 flows with no measure worse |

## Review focus
- Closing the app in the middle of a workout: it must resume.
- Changing time zone or clocks: dates must not slip by a day.
- An old or damaged backup file: refuse it and keep current data.
- Names and notes with characters like < or &: shown as typed.
- A long gap nobody declared: offer to count it as a break.

## Build order
1. Engine: dates, levels, readiness, clock, schedule, session builder (tests first)
2. Content: exercises, program, mobility, stretching, yoga, Pilates, tests, advice
3. Screens: home, check-in, player, quick log
4. Screens: program, breaks, tests, progress, settings, program editor
5. Offline use, icons, phone-size check, review
