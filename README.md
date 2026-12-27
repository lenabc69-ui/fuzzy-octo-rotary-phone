# Steady, your training app

"Steady" is a working name. To change it, search for it in `index.html`, `manifest.webmanifest` and `js/app.js`.

## Open it on your Mac

1. Open the Terminal app.
2. Type `cd ` (with a space after it), drag the `training-app` folder into the window, and press Enter.
3. Paste this and press Enter:

```bash
python3 -m http.server 8123
```

4. In Chrome, go to `http://localhost:8123`.

Keep the Terminal window open while you use the app. Double-clicking `index.html` does not work: browsers block this kind of app when it is opened as a file.

To look at another day, add a date to the address: `http://localhost:8123/?day=2027-01-20`. Anything you log there is saved under that date.

## Put it on your Android phone

The app needs a secure web address (https) to install, work offline and keep the screen on. GitHub Pages gives you one for free, but you need a GitHub account and the app's code is public. Your log is never part of the code: it stays on your phone.

Once it is online, open the address in Chrome on your phone, tap the three dots, then **Add to Home screen** or **Install app**.

## Use it

- **Home**: today's session, sleep, mobility and your week.
- **Start a session**: a short check-in, then a green, orange or red light. Green is the full session, orange is lighter, red means go gently or rest. Low mood alone never cuts a session: you choose.
- **During a session**: correct a set with + and −. The menu lets you swap an exercise, change the version or weight, add a set, or stop because something hurts. If you close the app, the session waits for you.
- **Levels**: the app suggests a harder or easier step. Nothing changes until you accept.
- **Program**: move a session, make a week lighter, or take a break. Breaks freeze the 12 weeks.
- **Mobility**: a morning flow that evolves, with a check every 28 days.
- **Sports**: yoga and Pilates flows, video links, and a log for anything else.
- **Progress**: minutes, steps, tests and history. Tap an entry to correct or delete it.

## Your data

Everything is saved in the browser you use, on that device. The Mac and the phone do not share data.

- **Back up**: Settings, Save a backup. Do it about once a month. Clearing Chrome's site data or uninstalling the app deletes your log.
- **Restore**: Settings, Bring back a backup.
- **Delete**: Settings, Delete all my data.

## Change it later

In the app, with no code: create or copy a program, edit its sessions, sets, rest and days, create an exercise, add a video link.

In the code:

| To change | Look in |
|---|---|
| Built-in exercises and their steps | `js/content/exercises.js` |
| The 12-week program | `js/content/program.js` |
| Mobility, stretching, yoga and Pilates | `js/content/mobility.js`, `js/content/sports.js` |
| Advice and sources | `js/content/advice.js` |
| Colours | `css/app.css` |
| A new section | `js/app.js`, where a comment shows the two places |

If you add a file, also add it to the list in `sw.js`, or it will be missing offline.

After a change, run the tests from the `training-app` folder:

```bash
/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc -m tests/run.js
```

The last line should say `0 failed`.

## Limits

- It cannot see your form or judge pain. This is general information, not medical advice. Stop if you have pain, dizziness or anything unusual, and ask a professional about an injury, pregnancy or a medical condition.
- It sends no notifications.
- The rules for moving up, moving down and lighter days are sensible starting points, not proven for you. You can always refuse a suggestion.
- Session lengths are estimates.
- YouTube links need internet.
- It has not been tested on a real Android phone yet. Check sound, vibration, the screen staying on and installing first.
