# Steady 2.0, your training app

## Use it

- **Home**: today's session, mobility, sleep, a quick log and your week.
- **Start a session**: a short check-in, then a green, orange or red light. Green is the full session, orange is lighter, red means go gently or rest. Low mood alone never cuts a session: you choose.
- **During a session**: the figure shows you the movement; for holds it only breathes (Settings can keep it still). correct a set with + and −. The three dots let you swap an exercise, change the version or weight, add a set, or stop because something hurts. If you close the app, the session waits for you.
- **Program**: move a session, choose how many a week (up to 7: days beyond the program's own sessions are easy ones), make a week lighter, or take a break. Breaks freeze the program.
- **Programs** (in Program, All programs): four ready-made ones and your own. Copy one to change it.
- **Workouts**: choose the minutes, the difficulty and a discipline. The dice picks one for you. "Copy and change it" turns any workout into your own.
- **My workouts**: build one, start it alone, or make a program with it.
- **Share**: a workout or a program of yours becomes a file. Your log is never in it. To open one, go to Workouts, then "Open a shared file".
- **Mobility**: a morning flow that evolves, with a check every 28 days.
- **Calendar**: Home, This week, Year. The whole year, today marked, sessions done and planned. Tap a month, then a day.
- **Progress**: minutes, steps, tests and history. Tap an entry to correct or delete it. The app suggests a harder or easier step, and nothing changes until you accept.

## Profiles and data

Everything is saved in the browser you use, on that device. The Mac and the phone do not share data.

- **Profiles**: Settings, Profiles. Tap a name to switch, tap the pencil to rename or delete. The app opens on the last one used.
- **Back up**: Settings, Save a backup. Do it about once a month, for each profile. Clearing Chrome's site data or uninstalling the app deletes the log.
- **Bring back a backup**: Settings. It becomes a new profile, or replaces the one in use.
- Never put a backup on GitHub: it holds your training log.

## Versions and updates

The version is at the bottom of Settings. A new version downloads quietly and waits. Tap **Update now** on the home screen, or close the app and open it again. Your data stays.

## Change it later

In the app, with no code: programs, sessions, sets, rest, days, exercises, workouts, video links.

In the project folder `Downloads/steady`:

| To change | Look in |
|---|---|
| Movements of the workouts | `app/js/content/moves.js` |
| Disciplines and their workouts | `app/js/content/workouts.js` |
| Exercises with steps | `app/js/content/exercises.js`, `app/js/content/basics.js` |
| The 12-week program | `app/js/content/program.js` |
| The other three programs | `app/js/content/programs.js` |
| Mobility and stretching | `app/js/content/mobility.js` |
| Advice and sources | `app/js/content/advice.js` |
| Colours | the first lines of `app/css/app.css` |
| Version number and news | `app/js/version.js` |

Before publishing a new version:

1. Change the number and the news in `app/js/version.js`.
2. Run the tests. The last line must say `0 failed`.
3. Run the packing step. Without it, phones do not see the new version.

```bash
sh tools/test.sh
```

```bash
python3 tools/pack.py
```

To see the app on the Mac, copy the folder out of Downloads first if the Mac refuses to read it, start a small server in it with `python3 -m http.server 8123`, then open `http://localhost:8123/app/`. Add `?day=2027-01-20` to look at another day.

## Limits

- It cannot see your form or judge pain. This is general information, not medical advice. Stop if you have pain, dizziness or anything unusual, and ask a professional about an injury, pregnancy or a medical condition.
- The new programs and workouts have not been checked by a coach or a physiotherapist.
- It sends no notifications.
- The rules for moving up, moving down and lighter days are sensible starting points, not proven for you. You can always refuse a suggestion.
- Session lengths are estimates.
- YouTube links need internet.
- Not tested: iPhone, and screen readers.
