# Steady 3.0, your training app

## Use it

- **Home**: today's session, mobility, sleep, a quick log and your week.
- **Start a session**: a short check-in, then a green, orange or red light. Green is the full session, orange is lighter, red means go gently or rest. Low mood alone never cuts a session: you choose.
- **During a session**: the figure shows you the movement; for holds it only breathes (Settings can keep it still). Correct a set with + and −, and the weight too. Before each exercise you get a few seconds to get into position (Settings, or for one discipline only). The three dots let you swap an exercise, change the version or weight, add a set, or stop because something hurts. If you close the app, the session waits for you.
- **Program**: move a session, choose how many a week (up to 7: days beyond the program's own sessions are easy ones), make a week lighter, or take a break. Breaks freeze the program.
- **Change my week** (Home, This week, Change): tap the days you can train. The app puts the sessions back in order and shows you the result before anything changes.
- **Programs** (in Program, All programs): eight ready-made ones and your own. Most have three levels. Copy one to change it.
- **Import a PDF** (in All programs): choose the file, look through what was found, correct the lines marked “Check”, save. Everything is read on your phone. A scan or a photo cannot be read, because it holds no text.
- **Workouts**: choose the minutes, the difficulty, the equipment and a discipline. The dice picks one for you. "Copy and change it" turns any workout into your own.
- **My workouts**: build one, start it alone, or make a program with it.
- **Share**: a workout or a program of yours becomes a file. Your log is never in it. To open one, go to Workouts, then "Open a shared file".
- **After a session**: time, reps and calories. If you did more or less than planned, a suggestion for next time. Nothing changes until you accept.
- **Log**: anything else you did. Under Other, write the name of the activity: many sports have their own calorie estimate, the rest use a general one.
- **Mobility**: a morning flow that evolves, with a check every 28 days, short routines by moment or body part, and four goals in three stages.
- **Videos** (in Workouts): filter by discipline and length, keep favourites, make your own sections, add your own links.
- **Calendar**: Home, This week, Year. The whole year, today marked, sessions done and planned. Tap a month, then a day.
- **Progress**: time, calories, curves by week, month and year, steps, tests and history. Tap an entry to correct or delete it. The app suggests a harder or easier step, and nothing changes until you accept.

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

In the folder `Steady 3.0`:

| To change | Look in |
|---|---|
| Movements of the workouts | `app/js/content/moves.js` |
| Disciplines and their workouts | `app/js/content/workouts.js`, `app/js/content/formats.js` (Tabata, circuits, every minute) |
| Exercises with steps | `app/js/content/exercises.js`, `app/js/content/basics.js` |
| The 12-week program | `app/js/content/program.js` |
| The other programs | `app/js/content/programs.js` and the folder `app/js/content/programs/` |
| Mobility and stretching | `app/js/content/mobility.js`, `app/js/content/routines.js` |
| Videos | `app/js/content/videos.js` |
| Calorie values | `app/js/content/energy.js` |
| Words the PDF import knows | `app/js/content/names.js` |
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
- YouTube links need internet. So does the first PDF import; after that it works offline.
- Calories are an estimate. Two people doing the same session can differ a lot.
- Not tested: iPhone, and screen readers.
