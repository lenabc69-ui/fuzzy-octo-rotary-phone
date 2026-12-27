# Steady 2.0: one app for its owner and for others

Decided in conversation on 27 December 2026. Status: built, tested and approved for publishing on 27 December 2026.

## Decisions
| Topic | Decision |
|---|---|
| Starting point | The app as built (1.0). There is no other list of improvements |
| Audience | Anyone who finds it through GitHub. Free, no account, no server |
| Profiles | Several per phone, switched in Settings. Opens on the last one used. The existing log becomes the first profile |
| Ready-made programs | Four: the 12-week calisthenics one, a gentle start without equipment, full-body strength at home, mobility and core |
| Workout finder | Replaces the Sports tab. Filters on top: time (10, 20, 30, 45), level (easy, medium, hard), discipline. Remembers the last choice. "Surprise me" |
| Disciplines | Yoga, Pilates, calisthenics, stretching, mobility, weights (kettlebell and dumbbells), cardio at home, core, running and walking |
| Builder | Make single workouts, save them, place them on days to make a program. Edit, copy, delete |
| Sharing | One workout or program as a file. Never the training log |
| New people | Short setup that can be skipped: goal, level, days a week, equipment, disciplines |
| Publishing | Claude tests, says what changed, and publishes only after a yes. One-time GitHub sign-in by the owner |
| Versions | One version for everyone, no test app. Each release is tagged on GitHub so the previous one can come back |
| Folders | `Downloads/steady` is the project. Old copies move to `Downloads/steady-old`. The 1.0 zip stays |
| Release | Everything in one update |
| Calendar | The whole year, sessions done and planned, today written in full. Days without a session are never marked as missed |
| Icon | Handstand in front of the sun, over the green hills |
| Credits | Léna Boni Collomb, in the README, the LICENSE and Settings |
| Design | New look in the same mood, home panels on the Fibonacci spiral. Chosen: C, Landscape. A sun over green hills by day, a moon over violet hills at night |

## Kept from 1.0
No calorie, weight-loss or body-shape goals. No streaks or shaming. No pain tracker. English only. Sports stay separate from the program but count for wrist and shoulder load. October results stay out of the code.

## Architecture
- Still plain web files. No framework, no install step, no server.
- Storage: a small profile list, plus one entry per profile. On the first start of 2.0, `training.v1` is copied into the first profile and left in place as a safety copy.
- Content: one file per discipline and per program, so adding one does not touch the screens. A test checks that every filter combination gives at least one workout.
- Updates: the service worker fetches a whole version before switching to it, so old and new files never mix. The app offers "Update now", never during a session. Settings shows the version and what is new.
- The address must stay `/fuzzy-octo-rotary-phone/app/`. The page above it forwards there.

## Build order (published once, at the end)
1. Project folder, git link, first sign-in.
2. Profiles and moving the 1.0 data, tests first.
3. Safer updates and version number.
4. Disciplines, new exercises and drawings, workout finder.
5. Three programs and the setup for new people.
6. Builder and sharing.
7. Full review, 1.0 to 2.0 upgrade test with a copy of real-looking data, publish after a yes.

## Risks to test
- Upgrading from 1.0 keeps every log, level, program and an unfinished session.
- A shared file from a stranger with odd or harmful content is refused.
- Deleting one profile leaves the others untouched.
- An update that stops half way leaves the old version working.
- Profile storage full: warn, keep the data.
