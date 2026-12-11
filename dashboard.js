/* ============================================================
   FlocX – dashboard (Feature 3)

   Shows one tile per tank with:
     - the tank's OVERALL status = the worst value in its latest reading
     - how many days since that reading
     - the latest values as small coloured chips

   Like chart.js, this file only DEFINES functions.
   app.js calls updateDashboard() whenever the history changes.
   It uses: loadReadings, findBand, getNH3, roundTo (app.js)
            PARAMETERS, AMMONIA_NH3, STATUS_LABELS (data.js)
   ============================================================ */

const dashSummary = document.getElementById("dash-summary");
const dashTiles = document.getElementById("dash-tiles");

// After this many days without a test, show a "Test soon" reminder
const STALE_DAYS = 3;

// Which status is worse? Higher number = worse.
const STATUS_RANK = { info: 0, safe: 1, caution: 2, danger: 3 };


// ---------- Small helpers ----------

// Whole calendar days between a reading and today (0 = today, 1 = yesterday ...)
function daysSince(timeText) {
  const then = new Date(timeText);
  const now = new Date();
  // Compare dates at midnight, so 23:00 yesterday counts as 1 day ago
  const thenDay = new Date(then.getFullYear(), then.getMonth(), then.getDate());
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const days = Math.round((today - thenDay) / 86400000);   // 86 400 000 ms in a day
  return Math.max(days, 0);   // a time typed in the future counts as today
}

function daysText(days) {
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  return days + " days ago";
}

// Gives back a list of { short, value, unit, status } for one reading,
// including the calculated toxic ammonia when it can be worked out.
function readingChips(reading) {
  const chips = [];
  for (const id in PARAMETERS) {
    const value = reading.values[id];
    if (value === undefined) continue;   // not tested
    const param = PARAMETERS[id];
    chips.push({ short: param.short, value: value, unit: param.unit,
                 status: findBand(value, param.bands).status });
  }
  const nh3 = getNH3(reading.values);
  if (nh3 !== null) {
    chips.push({ short: AMMONIA_NH3.short, value: roundTo(nh3.nh3n, 3), unit: AMMONIA_NH3.unit,
                 status: findBand(nh3.nh3n, AMMONIA_NH3.bands).status });
  }
  return chips;
}

// The worst status among the chips ("info" if nothing could be judged)
function worstStatus(chips) {
  let worst = "info";
  for (const chip of chips) {
    if (STATUS_RANK[chip.status] > STATUS_RANK[worst]) {
      worst = chip.status;
    }
  }
  return worst;
}


// ---------- Main function: called by app.js ----------
function updateDashboard() {
  const readings = loadReadings();
  dashTiles.innerHTML = "";

  if (readings.length === 0) {
    dashSummary.textContent = "No saved readings yet. Check and save your first reading below.";
    return;
  }

  // 1. Find the LATEST reading of each tank
  const latest = {};   // tank name -> reading
  for (const reading of readings) {
    const current = latest[reading.tank];
    if (!current || reading.time > current.time) {   // times like "2026-12-10T07:00" sort as text
      latest[reading.tank] = reading;
    }
  }

  // 2. Work out each tank's status and age
  const tanks = Object.keys(latest).map(name => {
    const reading = latest[name];
    const chips = readingChips(reading);
    return { name: name, reading: reading, chips: chips,
             status: worstStatus(chips), days: daysSince(reading.time) };
  });

  // 3. Worst tanks first, then by name
  tanks.sort((a, b) => STATUS_RANK[b.status] - STATUS_RANK[a.status] || a.name.localeCompare(b.name));

  // 4. Summary line, e.g. "2 tanks · 🔴 1 in danger · 🟢 1 safe"
  const counts = { danger: 0, caution: 0, safe: 0, info: 0 };
  for (const tank of tanks) counts[tank.status]++;
  const parts = [tanks.length + (tanks.length === 1 ? " tank" : " tanks")];
  if (counts.danger)  parts.push("🔴 " + counts.danger + " in danger");
  if (counts.caution) parts.push("🟠 " + counts.caution + " to watch");
  if (counts.safe)    parts.push("🟢 " + counts.safe + " safe");
  dashSummary.textContent = parts.join(" · ");

  // 5. One tile per tank
  for (const tank of tanks) {
    dashTiles.appendChild(makeTankTile(tank));
  }
}


// ---------- One tile ----------
function makeTankTile(tank) {
  const label = STATUS_LABELS[tank.status];

  const tile = document.createElement("article");
  tile.className = "tank-tile tile-" + tank.status;

  // Top row: tank name + status pill
  const top = document.createElement("div");
  top.className = "tile-top";
  const name = document.createElement("h3");
  name.textContent = tank.name;
  const pill = document.createElement("span");
  pill.className = "status-pill pill-" + tank.status;
  pill.textContent = label.icon + " " + label.text;
  top.appendChild(name);
  top.appendChild(pill);
  tile.appendChild(top);

  // When: "Yesterday, 07:00"
  const when = document.createElement("p");
  when.className = "tile-when";
  const time = new Date(tank.reading.time).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
  when.textContent = "Last test: " + daysText(tank.days) + ", " + time;
  tile.appendChild(when);

  // Reminder if the last test is old
  if (tank.days >= STALE_DAYS) {
    const stale = document.createElement("p");
    stale.className = "tile-stale";
    stale.textContent = "⏰ Test soon: no new reading for " + tank.days + " days";
    tile.appendChild(stale);
  }

  // Value chips, e.g. "DO 3.6 mg/L" coloured by status
  const chipBox = document.createElement("div");
  chipBox.className = "tile-chips";
  for (const chip of tank.chips) {
    const c = document.createElement("span");
    c.className = "vchip vchip-" + chip.status;
    c.textContent = chip.short + " " + chip.value + (chip.unit ? " " + chip.unit : "");
    chipBox.appendChild(c);
  }
  tile.appendChild(chipBox);

  return tile;
}
