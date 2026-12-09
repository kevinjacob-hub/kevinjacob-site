# Kevin Jacob personal site

A static site: a terminal-style landing page plus a drivable 3D map (three.js from a CDN). No build step and no backend.

## Where things live
- `js/content.js` holds almost all the text: intro, experience, projects, bakes, city and landmark boxes, pins, Kevin's Korner, puns and verses.
- `css/site.css` holds the styles. `js/game.js` is the 3D map, `js/terminal.js` the terminal commands, `js/home.js` and `js/korner.js` render the page sections, and `js/ide.js` the window controls.
- `images/` holds photos. They load by file name (see `images/README.txt`), and a missing photo hides itself.
- `resume.pdf` is the resume (`RESUME` in `js/content.js` points to it).

## Run locally
Open `index.html` in a browser, or run `python3 -m http.server` in this folder.

## The road-trip map: Washington, and things that are solid
Driving onto Washington opens a big zoom lens (10x), like South Korea's, so the whole state is drivable: `fly washington` (or `wa`) drops you on the welcome pad, `fly seattle` puts you in the Seattle inset, and `cd <landmark>` (for example `cd rainier` or `cd space-needle`) goes straight to one; `pins` lists them.
- `js/washington.js` holds the state outline (US Census data via us-atlas, Puget Sound is water), 18 landmark models, cities, roads, the Cascade and Olympic mountains and the trees. Add a landmark with a row in `WAL` and a model in `MODEL`, then a box in `WAP` in `js/content.js`.
- Seattle is far too small at that scale, so it is a schematic inset (not to scale) and the real geography around it is pushed outward with a fisheye warp (`waWarp`). Home, the Upper Room (Belltown), the bakery and the print shelf sit in the inset. Their positions are the `o:[x,z]` values in `Z` (`js/content.js`), measured from downtown.
- Mountains and buildings are solid. `INS[lens].sol` holds boxes and circles in lens coordinates, and the car is pushed out of them every frame (see "solid things" in `js/game.js`). Landmark footprints are measured from the models themselves (`foot()`), so a new model is solid automatically. Passes and roads stay open: ridge cones are dropped where a road crosses, and landmarks move to the nearest clear spot.
- The same collisions apply in South Korea and Texas. The plane flies over everything.

## The road-trip map: South Korea
The car lands (turns from plane to car) over the US, China, India and South Korea. Driving onto South Korea opens a big zoom lens, 16x magnified, so the whole country is drivable. `fly korea` or the `korea` button jumps there, and `cd <landmark>` goes straight to one (type `pins` for the list).
- `js/korea.js` holds the country outline (Natural Earth 50m), the 15 landmark models, the Hangul signs, roads, mountains and trees. Add a landmark by adding a row to `KRL` and a model to `MODEL`, then a box for it in `KRP` in `js/content.js`.
- The text in `KRP` and `REG['south-korea']` (in `js/content.js`) is what shows in the info box. Edit it freely, Hangul included.
- Terminal extras: `안녕` / `annyeong` (hello) and `hangul` (the alphabet cheat sheet).

## Kevin's Korner RSVPs
Sign-ups are emailed through FormSubmit (`KK.endpoint` in `js/content.js`). After the site is live, submit one test RSVP and click the activation link FormSubmit emails you. This is a one-time step. Afterward you can swap the endpoint to the private ID FormSubmit gives you, so your email address stays out of the page.

## Deploy
Any static host works (GitHub Pages, Cloudflare Pages, Netlify). Publish the repo root with no build command.

## Party games

`games/` holds browser party games (no server). `games/imposter.html` is Guess the Imposter (after the vote the imposters are named and get one guess at the word, said out loud or typed, before the host reveals it; a spoken guess is judged with two buttons): the host sets players, imposters and topic, and each player scans a QR code that carries their own card in the link. Topics live in `games/imposter.js` (the `T` object). `games/wavelength.html` is Wavelength (live), played as one team: the clue-giver sees a secret number on their phone, everyone else guesses on theirs, and every guesser's points (3/2/1) go into one shared team score. Scales are grouped into packs in `games/packs.js`. The no-internet version is `wavelength-offline.html`. The home page shows the top team score in a banner (tap it for the top 20), and the games hub card shows it too. Scores are team accuracy for games of 3+ rounds, stored under `leaderboard/wavelength` in the database; the rules in `database.rules.json` must include it. All game pages share the site theme through `games/theme.js` (same `kj-theme` setting as the terminal's `theme` command). Open the terminal and type `games`.

`games/guess.html` is Guess the Thing (live): each player types a secret word on their own phone, then the group takes turns asking yes/no questions or guessing, and the word's owner answers on their phone. Categories are in `games/guess-live.js` (`CATS`). The pass-the-phone version is `guess-offline.html`. Wavelength and Guess the Thing share the room code in `games/roomkit.js`.
Wavelength (`games/wavelength.html`) has optional timers (set when hosting) for the clue and the guessing step, shown on every phone. A clue the giver has typed is sent automatically when time is nearly up (no clue counts as said out loud), and when the guessing timer ends the number reveals itself. Its sounds come from `games/sfx.js` (the `sound:` button mutes), its look from `games/wavelength.css`, and the timer, confetti and count-up helpers from `games/fun.js` and `games/fun.css`, which Clapback shares.

Terminal completion lives in `js/terminal.js` (`wire`, `cands`, `ARGP`). Add a command to `CMD` and it completes automatically. Commands that take arguments (`cd`, `theme`, `fly`) get their argument lists from `ARGP`.

## Multiplayer (Firebase)

Live games use Firebase Realtime Database with anonymous sign-in (free Spark plan). Config is in `games/firebase-config.js`, the shared layer is `games/net.js`, and the security rules are `database.rules.json`. Paste the rules into Firebase console > Realtime Database > Rules and publish. Then open `games/net-check.html` and run the check: it tests the rules with three fake players and should report all checks passed.

Offline versions of the games (no database) are the `*-offline.html` pages.

`games/clapback.html` is Clapback, an original head-to-head comedy game (live, needs the database): each player gets two private prompts, every prompt is answered by two players, the matchups go on the host's screen and the other players vote on their phones, with an optional everyone-answers "last word" round. It reuses the room code in `games/roomkit.js` and needs no extra database rules. Prompt packs (Classic is the default, 50 original prompts) are in `games/clapback-live.js` (the `PACKS` and `FINALS` objects). Hosts can also paste their own prompts (one per line, `BLANK` for fill-in-the-blank) in the setup screen; those stay on the host device and in that room.
  - Timers show on the host screen and on every phone. Whatever is typed in an answer box is sent automatically just before the answer timer ends (the host waits about 3 seconds after its own timer so slow phones still get theirs in), and when the host presses skip.
  - Sound effects are synthesized in `games/sfx.js` (no audio files) and the `sound:` button in the top bar mutes them. The look is in `games/clapback.css`.
