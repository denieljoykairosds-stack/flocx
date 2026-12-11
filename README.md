# FlocX – Biofloc Water Quality

A simple web app for fishers, students and researchers working with **biofloc** systems.

- Type in your water test results (pH, DO, TAN, nitrite, nitrate, alkalinity, floc volume, and more)
- See 🟢 Safe / 🟡 Caution / 🔴 Danger with practical advice
- Automatic **toxic ammonia (NH₃)** calculation from TAN, pH, temperature and salinity
- Save readings, see history and trend charts per tank
- Export to CSV (Excel)
- Works **offline** and can be installed on a phone like an app

Built with plain HTML, CSS and JavaScript (no frameworks).

> Guide values are general for warm-water biofloc systems. Always check them against
> recommendations for your species. Ranges can be edited in `data.js`.

## Files

| File | What it does |
|---|---|
| `index.html` | Page structure |
| `style.css` | Look and layout |
| `data.js` | Safe ranges and advice for every parameter |
| `app.js` | Checking, saving, history, ammonia calculator, CSV export |
| `chart.js` | Trend chart |
| `sw.js` | Service worker: makes the app work offline |
| `manifest.json` | App name, icon and colours for installing on a phone |
| `icons/` | App icons |

## How to put FlocX online (GitHub Pages, free)

1. Create a free account at https://github.com (if you don't have one).
2. Click **+** (top right) → **New repository**.
   - Name: `flocx`
   - Choose **Public** (free GitHub Pages needs a public repository)
   - Click **Create repository**.
3. On the new page, click **uploading an existing file**.
4. Drag in these files: `index.html`, `style.css`, `data.js`, `app.js`, `chart.js`,
   `sw.js`, `manifest.json`, `README.md` **and the whole `icons` folder**.
   Then click **Commit changes**.
5. Go to **Settings** → **Pages** (left menu).
   - Source: **Deploy from a branch**
   - Branch: **main**, folder **/ (root)** → **Save**.
6. Wait 1–2 minutes and refresh. GitHub shows your link, like:
   `https://YOUR-USERNAME.github.io/flocx/`

## Installing on a phone

- **Android (Chrome):** open the link → menu ⋮ → **Install app** (or **Add to Home screen**).
- **iPhone (Safari):** open the link → Share button → **Add to Home Screen**.

Open it once with internet; after that it works without signal.

## Updating the app later

1. In your repository, click the file → pencil icon (edit), or upload the new version.
2. Commit. The site updates in about a minute.
3. Phones get the new version the **second** time they open the app
   (the first time, they still show the saved copy while downloading the new one).

## Important: where the data is

Readings are saved **in the browser of each device** (localStorage), not on GitHub.
Nobody else can see them, and they are not shared between your phone and laptop.
Use **Export to CSV** regularly as a backup.
