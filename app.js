/* ============================================================
   FlocX – app logic (Levels 2–4)
   (Charts are in chart.js; this file calls updateChart().)

   PART A – Checking water (from Level 2)
     Read the boxes -> skip empty ones -> refuse impossible numbers
     -> find safe/caution/danger -> show results.

   PART B – Saving and history (new in Level 3)
     Readings are saved in "localStorage": a small storage space
     inside the browser. It stays after you close the page, but only
     on THIS device and THIS browser.

   PART C – Toxic ammonia calculator (Level 4)
   PART D – Export to CSV (Level 4)

   The safe ranges come from data.js (PARAMETERS, SHORT_NAMES, STATUS_LABELS).
   ============================================================ */

// The name of our storage "drawer" inside localStorage
const STORAGE_KEY = "flocx-readings";

// Grab the HTML elements we need, using their id="..." names
const checkButton = document.getElementById("check-btn");
const saveButton = document.getElementById("save-btn");
const clearButton = document.getElementById("clear-btn");
const resultsBox = document.getElementById("results");
const timeInput = document.getElementById("time");
const historyTable = document.getElementById("history-table");
const historyEmpty = document.getElementById("history-empty");
const historyButtons = document.getElementById("history-buttons");
const exportButton = document.getElementById("export-btn");

// Tell each button which function to run when clicked
checkButton.addEventListener("click", checkWater);
saveButton.addEventListener("click", saveReading);
clearButton.addEventListener("click", clearHistory);
exportButton.addEventListener("click", exportCSV);

// When the page first opens: fill in the time and show saved history
timeInput.value = nowForInput();
showHistory();

// Level 5: turn on offline mode (sw.js).
// Service workers only work on a real website (http/https), not when
// you double-click index.html, so we skip it for "file:" pages.
const offlineStatus = document.getElementById("offline-status");
if ("serviceWorker" in navigator && location.protocol !== "file:") {
  navigator.serviceWorker.register("sw.js")
    .then(() => navigator.serviceWorker.ready)
    .then(() => { offlineStatus.textContent = "✓ Ready to use offline"; })
    .catch(() => { offlineStatus.textContent = ""; });
}


/* ============================================================
   PART A – CHECKING WATER
   ============================================================ */

// Finds the band (safe / caution / danger) for one value.
function findBand(value, bands) {
  for (const band of bands) {
    if (value < band.below) {
      return band;
    }
  }
}

// Reads every box and checks it. Does NOT change the page.
// Gives back: values (the numbers), results (with bands) and errors.
function readForm() {
  const values = {};
  const results = [];
  const errors = [];

  for (const id in PARAMETERS) {
    const param = PARAMETERS[id];
    const input = document.getElementById(id);
    const text = input.value.trim();

    input.classList.remove("input-error");

    // Empty box -> not tested, skip it
    if (text === "") {
      continue;
    }

    const value = Number(text);

    // Refuse impossible values
    if (isNaN(value) || value < param.limits.min || value > param.limits.max) {
      // (pH has no unit, so we only add a space + unit when there is one)
      const unitText = param.unit ? " " + param.unit : "";
      errors.push(param.name + " must be between " + param.limits.min +
                  " and " + param.limits.max + unitText + ".");
      input.classList.add("input-error");
      continue;
    }

    values[id] = value;
    results.push({ param: param, value: value, band: findBand(value, param.bands) });
  }

  // Level 4: if TAN, pH and temperature are all there, calculate toxic ammonia
  const nh3 = getNH3(values);
  if (nh3 !== null) {
    const band = findBand(nh3.nh3n, AMMONIA_NH3.bands);
    const percent = (nh3.fraction * 100).toFixed(1);
    results.push({
      param: AMMONIA_NH3,
      value: roundTo(nh3.nh3n, 3),
      band: {
        status: band.status,
        advice: band.advice + " At this pH and temperature, " + percent +
                "% of your TAN is in the toxic NH₃ form."
      }
    });
  }

  return { values: values, results: results, errors: errors };
}

// Runs when you press "Check water"
function checkWater() {
  const form = readForm();
  showResults(form.results, form.errors);
}

// Builds the results on the page
function showResults(results, errors) {
  resultsBox.innerHTML = "<h2>Results</h2>";

  // Typing mistakes first
  if (errors.length > 0) {
    const errorBox = document.createElement("div");
    errorBox.className = "error-box";
    errorBox.innerHTML = "<strong>Please check these values:</strong>";
    const list = document.createElement("ul");
    for (const message of errors) {
      const item = document.createElement("li");
      item.textContent = message;
      list.appendChild(item);
    }
    errorBox.appendChild(list);
    resultsBox.appendChild(errorBox);
  }

  if (results.length === 0) {
    if (errors.length === 0) {
      addMessage("Type at least one reading, then press Check water.", "muted");
    }
    resultsBox.scrollIntoView({ behavior: "smooth" });
    return;
  }

  // Worst problems at the top
  const order = { danger: 0, caution: 1, safe: 2, info: 3 };
  results.sort((a, b) => order[a.band.status] - order[b.band.status]);

  resultsBox.appendChild(makeSummary(results));

  for (const r of results) {
    const label = STATUS_LABELS[r.band.status];

    const row = document.createElement("div");
    row.className = "result-row " + r.band.status;

    const top = document.createElement("div");
    top.className = "result-top";

    const name = document.createElement("span");
    name.className = "result-name";
    name.textContent = r.param.name + ": " + r.value + " " + r.param.unit;

    const badge = document.createElement("span");
    badge.className = "badge";
    badge.textContent = label.icon + " " + label.text;

    top.appendChild(name);
    top.appendChild(badge);

    const advice = document.createElement("p");
    advice.className = "advice";
    advice.textContent = r.band.advice;

    row.appendChild(top);
    row.appendChild(advice);
    resultsBox.appendChild(row);
  }

  resultsBox.scrollIntoView({ behavior: "smooth" });
}

// Adds a small line of text to the results box
function addMessage(text, className) {
  const p = document.createElement("p");
  p.className = className;
  p.textContent = text;
  resultsBox.appendChild(p);
}

// The coloured summary line, e.g. "Tank 1: 🔴 2 problem(s) need action now."
function makeSummary(results) {
  let dangerCount = 0;
  let cautionCount = 0;
  for (const r of results) {
    if (r.band.status === "danger") dangerCount++;
    if (r.band.status === "caution") cautionCount++;
  }

  const tankName = document.getElementById("tank").value.trim();
  const prefix = tankName ? tankName + ": " : "";

  const summary = document.createElement("div");
  summary.className = "summary";

  if (dangerCount > 0) {
    summary.classList.add("danger");
    summary.textContent = prefix + "🔴 " + dangerCount + " problem(s) need action now.";
  } else if (cautionCount > 0) {
    summary.classList.add("caution");
    summary.textContent = prefix + "🟡 " + cautionCount + " value(s) to watch.";
  } else {
    summary.classList.add("safe");
    summary.textContent = prefix + "🟢 All checked values look good.";
  }
  return summary;
}


/* ============================================================
   PART B – SAVING AND HISTORY
   ============================================================ */

// Gets the list of saved readings from localStorage.
// localStorage can only store TEXT, so we use JSON to turn text back into a list.
function loadReadings() {
  try {
    const text = localStorage.getItem(STORAGE_KEY);
    return text ? JSON.parse(text) : [];
  } catch (error) {
    return [];   // if storage is broken or blocked, start with an empty list
  }
}

// Saves the whole list back (JSON.stringify turns the list into text)
function storeReadings(readings) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(readings));
}

// Runs when you press "Save reading"
function saveReading() {
  const form = readForm();
  showResults(form.results, form.errors);   // also show the check, so you see what you save

  // Don't save if there are mistakes or nothing was typed
  if (form.errors.length > 0) {
    addMessage("Not saved: please fix the values above first.", "save-msg error-text");
    return;
  }
  if (form.results.length === 0) {
    return;
  }

  const reading = {
    id: Date.now(),                           // a unique number for this reading
    tank: document.getElementById("tank").value.trim() || "Unnamed tank",
    time: timeInput.value || nowForInput(),   // e.g. "2026-12-11T07:30"
    values: form.values                       // e.g. { ph: 7.5, do: 5.2 }
  };

  const readings = loadReadings();
  readings.push(reading);

  try {
    storeReadings(readings);
  } catch (error) {
    addMessage("Could not save: this browser blocked storage.", "save-msg error-text");
    return;
  }

  addMessage("✓ Saved to history.", "save-msg");
  clearValues();
  showHistory();
}

// Empties the number boxes after saving (keeps the tank name for the next test)
function clearValues() {
  for (const id in PARAMETERS) {
    document.getElementById(id).value = "";
  }
  timeInput.value = nowForInput();
}

// Builds the History table from the saved readings
function showHistory() {
  const readings = loadReadings();

  // Newest first: sort by time, latest at the top
  readings.sort((a, b) => b.time.localeCompare(a.time));

  historyTable.innerHTML = "";

  // The chart (chart.js) uses the same saved readings, so redraw it too
  updateChart();

  if (readings.length === 0) {
    historyEmpty.style.display = "block";
    historyButtons.style.display = "none";
    return;
  }
  historyEmpty.style.display = "none";
  historyButtons.style.display = "flex";

  // --- Heading row ---
  const head = historyTable.createTHead().insertRow();
  addHeaderCell(head, "Date / time");
  addHeaderCell(head, "Tank");
  for (const id in PARAMETERS) {
    addHeaderCell(head, SHORT_NAMES[id]);
  }
  addHeaderCell(head, "");   // empty heading above the delete buttons

  // --- One row per saved reading ---
  const body = historyTable.createTBody();
  for (const reading of readings) {
    const row = body.insertRow();

    row.insertCell().textContent = formatTime(reading.time);
    row.insertCell().textContent = reading.tank;

    for (const id in PARAMETERS) {
      const cell = row.insertCell();
      const value = reading.values[id];
      if (value === undefined) {
        cell.textContent = "–";          // not tested that day
        cell.className = "num muted";
      } else {
        // Colour the cell using TODAY's ranges in data.js
        const band = findBand(value, PARAMETERS[id].bands);
        cell.textContent = value;
        cell.className = "num cell-" + band.status;
        cell.title = STATUS_LABELS[band.status].text;   // tooltip on hover
      }
    }

    // Delete button for this row
    const deleteCell = row.insertCell();
    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "delete-btn";
    deleteBtn.textContent = "✕";
    deleteBtn.title = "Delete this reading";
    deleteBtn.addEventListener("click", () => deleteReading(reading.id));
    deleteCell.appendChild(deleteBtn);
  }
}

function addHeaderCell(row, text) {
  const th = document.createElement("th");
  th.textContent = text;
  row.appendChild(th);
}

// Deletes one reading (asks first)
function deleteReading(id) {
  if (!confirm("Delete this reading?")) {
    return;
  }
  // Keep every reading EXCEPT the one with this id
  const readings = loadReadings().filter(r => r.id !== id);
  storeReadings(readings);
  showHistory();
}

// Deletes everything (asks first)
function clearHistory() {
  if (!confirm("Delete ALL saved readings? This cannot be undone.")) {
    return;
  }
  storeReadings([]);
  showHistory();
}


/* ============================================================
   PART C – TOXIC AMMONIA CALCULATOR (Level 4)

   Formula: Emerson et al. (1975), with a salinity correction
   (Khoo et al. 1977). Steps:
     1. pKa depends on temperature (in Kelvin).
     2. Salt water raises pKa a little (less NH₃).
     3. Fraction of NH₃ = 1 / (1 + 10^(pKa − pH))
     4. NH₃-N = TAN × fraction
   ============================================================ */

function unionizedAmmonia(tan, ph, temp, salinity) {
  const tempKelvin = temp + 273.15;
  let pKa = 0.09018 + 2729.92 / tempKelvin;

  if (salinity > 0) {
    const ionicStrength = 19.9273 * salinity / (1000 - 1.005109 * salinity);
    pKa = pKa + (0.1552 - 0.0003142 * temp) * ionicStrength;
  }

  const fraction = 1 / (1 + Math.pow(10, pKa - ph));
  return { fraction: fraction, nh3n: tan * fraction };
}

// Calculates NH₃ from a set of values, or gives back null if
// TAN, pH or temperature is missing. Salinity is optional (0 = freshwater).
function getNH3(values) {
  if (values.tan === undefined || values.ph === undefined || values.temp === undefined) {
    return null;
  }
  return unionizedAmmonia(values.tan, values.ph, values.temp, values.salinity || 0);
}

// Rounds a number: roundTo(0.123456, 3) -> 0.123
function roundTo(number, decimals) {
  const factor = Math.pow(10, decimals);
  return Math.round(number * factor) / factor;
}


/* ============================================================
   PART D – EXPORT TO CSV (Level 4)
   CSV = "comma-separated values": a simple text table that
   Excel, Google Sheets, R and SPSS can all open.
   ============================================================ */

function exportCSV() {
  const readings = loadReadings();
  // Oldest first: the usual order for data analysis
  readings.sort((a, b) => a.time.localeCompare(b.time));

  // Heading row
  const header = ["Date time", "Tank"];
  for (const id in PARAMETERS) {
    const p = PARAMETERS[id];
    header.push(p.unit ? p.name + " (" + p.unit + ")" : p.name);
  }
  header.push("NH3-N calculated (mg/L)");

  const lines = [header.map(csvCell).join(",")];

  // One line per reading
  for (const reading of readings) {
    const row = [reading.time.replace("T", " "), reading.tank];
    for (const id in PARAMETERS) {
      const value = reading.values[id];
      row.push(value === undefined ? "" : value);   // empty cell if not tested
    }
    const nh3 = getNH3(reading.values);
    row.push(nh3 === null ? "" : roundTo(nh3.nh3n, 4));
    lines.push(row.map(csvCell).join(","));
  }

  // "﻿" at the start tells Excel the file is UTF-8 (so ° and ₃ show correctly)
  const text = "﻿" + lines.join("\r\n");

  // Make a file in memory and "click" a hidden download link
  const file = new Blob([text], { type: "text/csv;charset=utf-8" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = "flocx-readings-" + nowForInput().slice(0, 10) + ".csv";
  link.click();
  URL.revokeObjectURL(link.href);
}

// Puts quotes around a cell if it has a comma, quote or new line in it
// (e.g. a tank named "Pond 2, north" would otherwise split into two columns)
function csvCell(value) {
  const text = String(value);
  if (/[",\r\n]/.test(text)) {
    return '"' + text.replace(/"/g, '""') + '"';
  }
  return text;
}


/* ============================================================
   SMALL HELPERS FOR DATES
   ============================================================ */

// The current local time in the format the date/time box needs: "2026-12-11T07:30"
function nowForInput() {
  const d = new Date();
  const pad = n => String(n).padStart(2, "0");   // 7 -> "07"
  return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()) +
         "T" + pad(d.getHours()) + ":" + pad(d.getMinutes());
}

// Turns "2026-12-11T07:30" into something friendly like "11 Dec 2026, 07:30"
function formatTime(text) {
  const d = new Date(text);
  return d.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" }) +
         ", " + d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
}
