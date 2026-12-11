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
let offlineReady = false;
if ("serviceWorker" in navigator && location.protocol !== "file:") {
  navigator.serviceWorker.register("sw.js")
    .then(() => navigator.serviceWorker.ready)
    .then(() => { offlineReady = true; showOfflineStatus(); })
    .catch(() => { offlineStatus.textContent = ""; });
}

// Feature 7: also called by lang.js when the language changes
function showOfflineStatus() {
  offlineStatus.textContent = offlineReady ? t("offline") : "";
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
      errors.push(t("errMustBe", { name: param.name, min: param.limits.min,
                                   max: param.limits.max, unit: unitText }));
      input.classList.add("input-error");
      continue;
    }

    values[id] = value;
    results.push({ param: param, value: value, band: findBand(value, param.bands) });
  }

  // Level 4: if TAN, pH and temperature are all there, calculate toxic ammonia
  const nh3 = getNH3(values);

  // TAN typed but pH or temperature missing? Remember which ones, for a note.
  const nh3Missing = [];
  if (values.tan !== undefined && nh3 === null) {
    if (values.ph === undefined) nh3Missing.push(PARAMETERS.ph.name);
    if (values.temp === undefined) nh3Missing.push(PARAMETERS.temp.name);
  }
  if (nh3 !== null) {
    const band = findBand(nh3.nh3n, AMMONIA_NH3.bands);
    const percent = (nh3.fraction * 100).toFixed(1);
    results.push({
      param: AMMONIA_NH3,
      value: roundTo(nh3.nh3n, 3),
      band: {
        status: band.status,
        advice: band.advice + " " + t("nh3Pct", { p: percent }),
        urgent: band.urgent,     // keep the suggestions from data.js
        steps: band.steps
      }
    });
  }

  return { values: values, results: results, errors: errors, nh3Missing: nh3Missing };
}

// Runs when you press "Check water"
function checkWater() {
  const form = readForm();
  showResults(form.results, form.errors, form.nh3Missing);
}

// Builds the results on the page.
// Empty boxes were already skipped in readForm, so ONE value is enough.
// nh3Missing = names of what is missing for toxic ammonia (may be empty)
function showResults(results, errors, nh3Missing) {
  resultsBox.innerHTML = "";
  const heading = document.createElement("h2");
  heading.textContent = t("resultsTitle");
  resultsBox.appendChild(heading);

  // Typing mistakes first
  if (errors.length > 0) {
    const errorBox = document.createElement("div");
    errorBox.className = "error-box";
    const strong = document.createElement("strong");
    strong.textContent = t("checkValues");
    errorBox.appendChild(strong);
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
      addMessage(t("typeOne"), "muted");
    }
    resultsBox.scrollIntoView({ behavior: "smooth" });
    return;
  }

  // Worst problems at the top
  const order = { danger: 0, caution: 1, safe: 2, info: 3 };
  results.sort((a, b) => order[a.band.status] - order[b.band.status]);

  resultsBox.appendChild(makeSummary(results));

  // Feature 2: the combined "What to do now" list (only if something is wrong)
  const todoBox = makeTodoBox(results);
  if (todoBox) {
    resultsBox.appendChild(todoBox);
  }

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

    // Feature 2: "What to do" list for caution and danger
    const actions = makeActionList(r.band);
    if (actions) {
      row.appendChild(actions);
    }

    resultsBox.appendChild(row);
  }

  // TAN without pH or temperature: explain why toxic ammonia is not shown
  if (nh3Missing && nh3Missing.length > 0) {
    addMessage(t("nh3Missing", { list: nh3Missing.join(", ") }), "nh3-note");
  }

  // Always remind that this is general guidance
  addMessage(t("disclaimer"), "disclaimer");

  resultsBox.scrollIntoView({ behavior: "smooth" });
}

// Feature 7: when the language changes, redo the check in the new language
// (if values are still typed in), otherwise show the first message again.
function resetResults() {
  const anyTyped = Object.keys(PARAMETERS).some(id => document.getElementById(id).value.trim() !== "");
  const resultsShown = resultsBox.querySelector(".result-row, .error-box");
  if (anyTyped && resultsShown) {
    const form = readForm();
    showResults(form.results, form.errors, form.nh3Missing);
    return;
  }
  resultsBox.innerHTML = "";
  const heading = document.createElement("h2");
  heading.textContent = t("resultsTitle");
  resultsBox.appendChild(heading);
  addMessage(t("resultsEmpty"), "muted");
}


/* ---------- Feature 2: suggestions ---------- */

// Makes one list item: the action text, with a red URGENT label in front if needed
function makeActionItem(actionKey, isUrgent) {
  const item = document.createElement("li");
  if (isUrgent) {
    item.className = "is-urgent";
    const tag = document.createElement("span");
    tag.className = "urgent-tag";
    tag.textContent = t("urgent");
    item.appendChild(tag);
  }
  item.appendChild(document.createTextNode(ACTIONS[actionKey]));
  return item;
}

// The "What to do" list inside one result box.
// Urgent actions first, then the other steps. Returns null if there are none.
function makeActionList(band) {
  const urgent = band.urgent || [];   // "|| []" = use an empty list if missing
  const steps = band.steps || [];
  if (urgent.length === 0 && steps.length === 0) {
    return null;
  }

  const box = document.createElement("div");
  box.className = "actions";

  const title = document.createElement("p");
  title.className = "actions-title";
  title.textContent = t("whatToDo");
  box.appendChild(title);

  const list = document.createElement("ul");
  for (const key of urgent) list.appendChild(makeActionItem(key, true));
  for (const key of steps) list.appendChild(makeActionItem(key, false));
  box.appendChild(list);
  return box;
}

// The "What to do now" box at the top: ALL actions from all results,
// most important first, each action only once.
//   priority 0 = urgent (danger)
//   priority 1 = other steps for danger
//   priority 2 = steps for caution
function makeTodoBox(results) {
  const todo = {};   // key -> { priority, forWhat: ["DO", "TAN"] }

  function addAction(key, priority, paramShort) {
    if (!todo[key]) {
      todo[key] = { priority: priority, forWhat: [] };
    }
    // keep the MOST important priority if the same action appears twice
    todo[key].priority = Math.min(todo[key].priority, priority);
    if (!todo[key].forWhat.includes(paramShort)) {
      todo[key].forWhat.push(paramShort);
    }
  }

  for (const r of results) {
    const isDanger = r.band.status === "danger";
    for (const key of r.band.urgent || []) addAction(key, 0, r.param.short);
    for (const key of r.band.steps || []) addAction(key, isDanger ? 1 : 2, r.param.short);
  }

  // Turn the object into a list and sort it: most important first
  const keys = Object.keys(todo);
  if (keys.length === 0) {
    return null;   // everything is safe: no box
  }
  keys.sort((a, b) => todo[a].priority - todo[b].priority);

  const box = document.createElement("div");
  box.className = "todo";

  const title = document.createElement("h3");
  title.textContent = t("whatNow");
  box.appendChild(title);

  // Show at most 6, so the list stays short and clear
  const list = document.createElement("ol");
  for (const key of keys.slice(0, 6)) {
    const item = makeActionItem(key, todo[key].priority === 0);
    const forWhat = document.createElement("span");
    forWhat.className = "for-what";
    forWhat.textContent = t("forWhat", { list: todo[key].forWhat.join(", ") });
    item.appendChild(forWhat);
    list.appendChild(item);
  }
  box.appendChild(list);

  if (keys.length > 6) {
    const more = document.createElement("p");
    more.className = "todo-more";
    more.textContent = t("moreSugg");
    box.appendChild(more);
  }
  return box;
}

// Adds a small line of text to the results box
function addMessage(text, className) {
  const p = document.createElement("p");
  p.className = className;
  p.textContent = text;
  // Keep the general-guidance note as the very last line
  const disclaimer = resultsBox.querySelector(".disclaimer");
  resultsBox.insertBefore(p, disclaimer);   // (no note yet = add at the end)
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
    summary.textContent = prefix + t("sumDanger", { n: dangerCount });
  } else if (cautionCount > 0) {
    summary.classList.add("caution");
    summary.textContent = prefix + t("sumCaution", { n: cautionCount });
  } else {
    summary.classList.add("safe");
    summary.textContent = prefix + t("sumSafe");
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
  showResults(form.results, form.errors, form.nh3Missing);   // also show the check, so you see what you save

  // Don't save if there are mistakes or nothing was typed
  if (form.errors.length > 0) {
    addMessage(t("notSaved"), "save-msg error-text");
    return;
  }
  if (form.results.length === 0) {
    return;
  }

  const reading = {
    id: Date.now(),                           // a unique number for this reading
    tank: document.getElementById("tank").value.trim() || t("unnamedTank"),
    time: timeInput.value || nowForInput(),   // e.g. "2026-12-11T07:30"
    values: form.values                       // e.g. { ph: 7.5, do: 5.2 }
  };

  const readings = loadReadings();
  readings.push(reading);

  try {
    storeReadings(readings);
  } catch (error) {
    addMessage(t("storageBlocked"), "save-msg error-text");
    return;
  }

  addMessage(t("savedOk"), "save-msg");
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

  // The chart (chart.js) and dashboard (dashboard.js) use the same
  // saved readings, so redraw them too
  updateChart();
  updateDashboard();
  // Feature 5: new tank names become suggestions. feedlog.js loads after
  // app.js, so the first time the page opens this function doesn't exist yet.
  if (typeof updateTankList === "function") updateTankList();

  if (readings.length === 0) {
    historyEmpty.style.display = "block";
    historyButtons.style.display = "none";
    return;
  }
  historyEmpty.style.display = "none";
  historyButtons.style.display = "flex";

  // --- Heading row ---
  const head = historyTable.createTHead().insertRow();
  addHeaderCell(head, t("colTime"));
  addHeaderCell(head, t("colTank"));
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
        cell.textContent = "—";          // not tested that day (empty box)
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
    deleteBtn.title = t("deleteOne");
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
  if (!confirm(t("confirmDeleteOne"))) {
    return;
  }
  // Keep every reading EXCEPT the one with this id
  const readings = loadReadings().filter(r => r.id !== id);
  storeReadings(readings);
  showHistory();
}

// Deletes everything (asks first)
function clearHistory() {
  if (!confirm(t("confirmDeleteAll"))) {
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

// The CSV column headings, shared by export (here) and import (importcsv.js),
// so the importer always understands what the exporter writes.
// Gives back e.g. { time: "Date time", tank: "Tank", ph: "pH", do: "Dissolved oxygen (mg/L)", ... }
// Feature 7: always the ENGLISH names (DATA_EN in lang.js), so a backup made
// in Filipino can be imported in English and the other way round.
const CSV_NH3_HEADING = "NH3-N calculated (mg/L)";

function csvHeadings() {
  const headings = { time: "Date time", tank: "Tank" };
  for (const id in PARAMETERS) {
    const p = PARAMETERS[id];
    const englishName = DATA_EN.params[id].name;
    headings[id] = p.unit ? englishName + " (" + p.unit + ")" : englishName;
  }
  return headings;
}

function exportCSV() {
  const readings = loadReadings();
  // Oldest first: the usual order for data analysis
  readings.sort((a, b) => a.time.localeCompare(b.time));

  // Heading row
  const header = Object.values(csvHeadings());
  header.push(CSV_NH3_HEADING);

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
  return d.toLocaleDateString(dateLocale(), { day: "numeric", month: "short", year: "numeric" }) +
         ", " + d.toLocaleTimeString(dateLocale(), { hour: "2-digit", minute: "2-digit" });
}
