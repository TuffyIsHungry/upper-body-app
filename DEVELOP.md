# Working on the app

The page that GitHub Pages serves, `index.html`, is **built**. Never edit it by hand.
The readable source is in `src/`:

| File | What it is |
| --- | --- |
| `src/index.html` | The page shell: head, icons, loading screen, update banner. It loads `style.css` and `app.js`. |
| `src/style.css` | All the styles (about 18 000 lines, one rule per block). |
| `src/app.js` | All the logic (about 22 000 lines). The comment at the top maps where things are. |
| `vs/*.webp` | The 2D pictures of the Versus games (transparent, except the `bg-*` stages). They load only when Versus is opened; `sw.js` then keeps them for offline. In `src/` they are written `../vs/…`, the build turns that into `vs/…`. |

## Change something

1. Edit `src/app.js`, `src/style.css` or `src/index.html`.
2. `npm install` (once), then `npm run build`. This minifies the CSS and JS and puts them inline in `index.html`.
3. Commit `src/` **and** `index.html` together.

`npm run check` tells you if `index.html` is out of date. GitHub runs it on every pull request
(`.github/workflows/build-check.yml`), so a forgotten build shows up as a red check.

To try a change without building, serve the folder (`python3 -m http.server`) and open `/src/index.html`:
it loads the readable files directly. Icons and the offline cache only work on the built page.

## Rules that stay

- Personal numbers (height, weight, age) never go into the code: the build refuses a page that contains them.
- Sleep, weight, food and pain never reach friends.
- The Garmin key and the push server address live only in the phone's storage, never in the code.
- `sw.js` notices a new `index.html` by its content, so a new build shows "New version ready" in the app.

## Where this source comes from (Dec 2026)

Until 14 Dec 2026 only the minified build was kept, so the readable source was rebuilt from it:
names came back from the last saved source (28 Nov 2026) by matching the code, unchanged blocks got their
original text and comments back, and about 85 newer functions were named by hand. Short names like `t`, `e`, `s`
remain inside some newer functions. The rebuilt source was checked to be the same program as the build it
replaced (same code once minified, and the same screens and saved data in a side-by-side browser test).
