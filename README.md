# FlocX – Biofloc Water Quality Checker

**Live app:** https://denieljoykairosds-stack.github.io/flocx/

**Author:** Deniel Joy Cuerdo Cruzada

FlocX is a free, simple web app that helps fish farmers and fisheries students check the
water quality of **biofloc** tanks. You type in the results of your water tests, and FlocX
tells you whether each value is 🟢 **Safe**, 🟠 **Caution** or 🔴 **Danger**. It also tells you
**what to do** in plain words: for example aerate more, add molasses, feed less, or add sodium
bicarbonate.

It works on any phone or computer, keeps working **without internet** once it has been opened,
and is available in **English and Filipino**.

<p>
  <img src="docs/screenshot-dashboard.jpg" alt="FlocX dashboard showing two tanks, one Caution and one Safe" width="300">
  &nbsp;
  <img src="docs/screenshot-results.jpg" alt="FlocX results with the What to do now list and URGENT actions" width="300">
</p>

*Left: the dashboard, with the latest status of each tank. Right: the results of a check, with
the "What to do now" list (urgent actions first).*

---

## Why I made it

In biofloc systems, water quality can change fast: a drop in dissolved oxygen or a rise in
ammonia can kill the stock in a few hours. Farmers often have test kits but are unsure what a
number means, or what to do about it. FlocX turns the numbers into a clear status and practical
next steps, and keeps a record of every tank over time.

## Features

| Feature | What it does |
|---|---|
| **Water quality check** | Checks temperature, pH, dissolved oxygen (DO), salinity, total ammonia nitrogen (TAN), nitrite, nitrate, alkalinity and floc volume. You can fill in **just one** parameter or all of them; empty boxes are skipped. Impossible values (like pH 20) are refused. |
| **Toxic ammonia (NH₃) calculator** | When TAN, pH and temperature are all filled in, FlocX calculates the un-ionized (toxic) ammonia, with a correction for salinity. If one of the three is missing, it says which. |
| **Suggestions** | Every Caution or Danger result comes with practical actions. A **"What to do now"** list at the top shows the most important actions first, and urgent ones are marked **URGENT**. |
| **Dashboard** | Shows the latest reading of each tank, its overall status (the worst value), and how many days since the last test, with a reminder after 3 days. |
| **History and trends** | Readings are saved on the device. The history table colours each value by status, and the trend chart shows one parameter for one tank over time, with the safe range as a green band. |
| **Molasses calculator (C:N ratio)** | From the daily feed (kg), feed protein (%) and target C:N ratio (default 15), it calculates how much molasses to add per day and shows the calculation step by step. |
| **Feed log** | Records the daily feed per tank. The molasses calculator fills in the latest feed automatically. |
| **CSV export and import** | Export all readings to a CSV file (opens in Excel) as a backup, and import that file again, for example on a new phone. Duplicate readings are skipped. |
| **How-to-use guide** | A step-by-step guide that opens the first time the app is used (with "Don't show again"). |
| **English / Filipino** | Everything, including the guide and the suggestions, can be switched between English and Filipino. The choice is remembered. |
| **Works offline, installable** | It is a Progressive Web App (PWA): it can be added to the phone's home screen and works without signal after the first visit. |

> **Note:** FlocX gives general guidance. Always confirm with an aquaculture technician before
> major changes.

## How to use

1. **Open the app:** https://denieljoykairosds-stack.github.io/flocx/
2. **Test your water** with your test kits or meters (test DO early in the morning, when it is lowest).
3. **Type the tank name and the values** you measured. Leave the other boxes empty.
4. Press **Check water** to see the status of each value and the "What to do now" list.
5. Press **Save reading** to keep it. It then appears on the **Dashboard**, in the **History** and in the **Trends** chart.
6. Optional: record the day's feed in the **Feed log**. The **Molasses calculator** then shows how much molasses to add.
7. Use **Export to CSV** regularly as a backup. **Import CSV backup** restores it.
8. Tap **EN / FIL** at the top to change the language. **How to use** opens the guide again.

**Install it on a phone:**
- **Android (Chrome):** open the link → menu ⋮ → **Install app** (or **Add to Home screen**).
- **iPhone (Safari):** open the link → Share button → **Add to Home Screen**.

Open it once with internet; after that it works without signal.

**Where is the data?** Readings are saved only in the browser of the device that is used
(localStorage). They are not sent to any server, and nobody else can see them.

## Water quality ranges used

These are **general guide values for warm-water biofloc culture**, not for one particular
species. They are stored in [`data.js`](data.js) and can be edited there. Values are in mg/L
unless stated otherwise.

| Parameter | 🔴 Danger | 🟠 Caution | 🟢 Safe | 🟠 Caution | 🔴 Danger |
|---|---|---|---|---|---|
| Temperature (°C) | below 22 | 22 – 26 | 26 – 32 | 32 – 34 | 34 and above |
| pH | below 6.5 | 6.5 – 6.8 | 6.8 – 8.0 | 8.0 – 8.5 | 8.5 and above |
| Dissolved oxygen | below 4 | 4 – 5 | 5 and above | | |
| TAN | | | below 1 | 1 – 2 | 2 and above |
| Toxic ammonia (NH₃-N, calculated) | | | below 0.05 | 0.05 – 0.1 | 0.1 and above |
| Nitrite (NO₂⁻-N) | | | below 0.5 | 0.5 – 1 | 1 and above |
| Nitrate (NO₃⁻-N) | | | below 100 | 100 – 200 | 200 and above |
| Alkalinity (as CaCO₃) | below 75 | 75 – 100 | 100 – 300 | 300 and above | |
| Floc volume (mL/L, Imhoff cone) | below 2 | 2 – 5 | 5 – 20 | 20 – 50 | 50 and above |
| Salinity (ppt) | recorded only: the right salinity depends on the species | | | | |

## Sources

The ranges above are simplified from commonly cited biofloc and pond water-quality references.
They were rounded into easy Safe / Caution / Danger bands for farmers, so they are guidance,
not exact limits from one source.

**Water quality ranges and biofloc management**
- Avnimelech, Y. (2015). *Biofloc Technology – A Practical Guide Book* (3rd ed.). World Aquaculture Society, Baton Rouge, Louisiana.
- Hargreaves, J. A. (2013). *Biofloc Production Systems for Aquaculture.* Southern Regional Aquaculture Center (SRAC), Publication No. 4503.
- Boyd, C. E., & Tucker, C. S. (1998). *Pond Aquaculture Water Quality Management.* Kluwer Academic Publishers, Boston.

**Toxic (un-ionized) ammonia calculation**
- Emerson, K., Russo, R. C., Lund, R. E., & Thurston, R. V. (1975). Aqueous ammonia equilibrium calculations: effect of pH and temperature. *Journal of the Fisheries Research Board of Canada*, 32(12), 2379–2383.
- Khoo, K. H., Culberson, C. H., & Bates, R. G. (1977). Thermodynamics of the dissociation of ammonium ion in seawater from 5 to 40 °C. *Journal of Solution Chemistry*, 6(4), 281–290. (salinity correction)

**C:N ratio and molasses calculation**
- Avnimelech, Y. (1999). Carbon/nitrogen ratio as a control element in aquaculture systems. *Aquaculture*, 176(3–4), 227–235.
- Ebeling, J. M., Timmons, M. B., & Bisogni, J. J. (2006). Engineering analysis of the stoichiometry of photoautotrophic, autotrophic, and heterotrophic removal of ammonia–nitrogen in aquaculture systems. *Aquaculture*, 257(1–4), 346–358.

The molasses calculator assumes that protein is about 16% nitrogen, feed is about 50% carbon,
molasses is about 40% carbon, and 1 litre of molasses weighs about 1.4 kg. Real molasses varies.

## How it is built

FlocX is written in plain **HTML, CSS and JavaScript**, with no frameworks and no server. It is
hosted for free on **GitHub Pages**.

| File | What it does |
|---|---|
| `index.html` | Page structure: the form, results, dashboard, calculator, history, guide |
| `style.css` | The yellow design and the phone layout |
| `data.js` | Water quality ranges, advice and suggestions for every parameter |
| `lang.js` | All texts in English and Filipino, and the language switch |
| `app.js` | Checking water, saving, history, toxic ammonia calculation, CSV export |
| `dashboard.js` | Dashboard tiles for each tank |
| `chart.js` | Trend chart (drawn on an HTML canvas) |
| `calculator.js` | C:N ratio and molasses calculator |
| `feedlog.js` | Daily feed log |
| `importcsv.js` | Importing a CSV backup |
| `tutorial.js` | The how-to-use guide |
| `sw.js` | Service worker: makes the app work offline |
| `manifest.json`, `icons/` | App name, colours and icons for installing on a phone |

To run it on a computer, download the files and open `index.html` in a browser. Offline mode
only works when the app is served from a website, like the GitHub Pages link above.

## Author

**Deniel Joy Cuerdo Cruzada**, fisheries student

Made as a learning project to help biofloc farmers check their water quality more easily.
