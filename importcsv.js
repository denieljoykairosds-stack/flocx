/* ============================================================
   FlocX – import a CSV backup (Feature 6)

   Reads a file made with "Export to CSV" and adds the readings back.
   - Columns are found by their HEADINGS (csvHeadings() in app.js),
     so it reads exactly what the export writes.
   - DUPLICATES are skipped: same tank + same date and time as a
     reading you already have (or one earlier in the same file).
   - Rows with mistakes (impossible values, unreadable dates) are skipped.
   - Also copes with files re-saved by Excel: ";" instead of ",",
     decimal commas (7,5) and times with seconds (07:00:00).

   Uses loadReadings, storeReadings, showHistory, csvHeadings (app.js)
   and PARAMETERS (data.js).
   ============================================================ */

const importButton = document.getElementById("import-btn");
const importFile = document.getElementById("import-file");
const importMsg = document.getElementById("import-msg");


// ---------- Step 1: split the CSV text into rows and cells ----------
// Handles quoted cells like "Pond 2, north" and "" (a quote inside quotes).
function parseCSV(text, delimiter) {
  const rows = [];
  let row = [];
  let cell = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; }   // "" -> "
      else if (ch === '"') { inQuotes = false; }                      // end of quoted cell
      else { cell += ch; }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(cell); cell = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;   // Windows line end = \r\n
      row.push(cell); rows.push(row);
      row = []; cell = "";
    } else {
      cell += ch;
    }
  }
  // the last cell / row (files often don't end with a new line)
  if (cell !== "" || row.length > 0) { row.push(cell); rows.push(row); }

  // drop completely empty lines
  return rows.filter(r => r.some(c => c.trim() !== ""));
}

// Lower-case and tidy a heading so small differences don't matter
function tidyHeading(text) {
  return text.replace(/^﻿/, "").trim().replace(/\s+/g, " ").toLowerCase();
}

// "2026-12-10 07:00" (or with T, or with :00 seconds) -> "2026-12-10T07:00"
// Gives back null if the date can't be read.
function readDateTime(text) {
  const m = text.trim().match(/^(\d{4})-(\d{1,2})-(\d{1,2})[ T](\d{1,2}):(\d{2})(:\d{2})?$/);
  if (!m) return null;
  const pad = s => s.padStart(2, "0");
  const result = m[1] + "-" + pad(m[2]) + "-" + pad(m[3]) + "T" + pad(m[4]) + ":" + m[5];
  return isNaN(new Date(result).getTime()) ? null : result;
}


// ---------- Step 2: turn the CSV text into readings ----------
// Does NOT change the page; gives back what happened, so it is easy to test.
function importReadingsFromText(text) {
  const summary = { added: 0, duplicates: 0, errors: [], badFile: null };

  // Excel in some countries saves with ";" instead of ","
  const firstLine = text.split(/\r?\n/)[0] || "";
  const delimiter = (firstLine.split(";").length > firstLine.split(",").length) ? ";" : ",";
  const rows = parseCSV(text, delimiter);
  if (rows.length < 2) {
    summary.badFile = "The file is empty or has no readings.";
    return summary;
  }

  // Find which column holds what, using the headings
  const wanted = csvHeadings();            // id -> heading
  const columnOf = {};                     // id -> column number
  rows[0].forEach((heading, column) => {
    for (const id in wanted) {
      if (tidyHeading(heading) === tidyHeading(wanted[id])) columnOf[id] = column;
    }
  });
  if (columnOf.time === undefined || columnOf.tank === undefined) {
    summary.badFile = "This does not look like a FlocX backup (no \"Date time\" and \"Tank\" columns).";
    return summary;
  }

  // Readings we already have, as "tank|time" keys, to spot duplicates
  const readings = loadReadings();
  const known = new Set(readings.map(r => r.tank + "|" + r.time));

  // Go through every data row (row 0 is the headings)
  for (let i = 1; i < rows.length; i++) {
    const cells = rows[i];
    const rowNumber = i + 1;               // as Excel numbers it
    const time = readDateTime(cells[columnOf.time] || "");
    const tank = (cells[columnOf.tank] || "").trim() || "Unnamed tank";

    if (!time) {
      summary.errors.push("row " + rowNumber + ": date not recognised (use e.g. 2026-12-10 07:00)");
      continue;
    }

    // Read every parameter column that exists in the file
    const values = {};
    let problem = null;
    for (const id in PARAMETERS) {
      if (columnOf[id] === undefined) continue;
      let cellText = (cells[columnOf[id]] || "").trim();
      if (cellText === "") continue;                          // not tested
      if (delimiter === ";") cellText = cellText.replace(",", ".");   // 7,5 -> 7.5
      const value = Number(cellText);
      const limits = PARAMETERS[id].limits;
      if (isNaN(value) || value < limits.min || value > limits.max) {
        problem = "row " + rowNumber + ": " + PARAMETERS[id].name +
                  " must be between " + limits.min + " and " + limits.max;
        break;
      }
      values[id] = value;
    }
    if (problem) { summary.errors.push(problem); continue; }
    if (Object.keys(values).length === 0) {
      summary.errors.push("row " + rowNumber + ": no values");
      continue;
    }

    // Skip duplicates
    const key = tank + "|" + time;
    if (known.has(key)) { summary.duplicates++; continue; }
    known.add(key);

    readings.push({ id: Date.now() + i, tank: tank, time: time, values: values });
    summary.added++;
  }

  if (summary.added > 0) storeReadings(readings);
  return summary;
}


// ---------- Step 3: the button, the file and the message ----------
importButton.addEventListener("click", () => importFile.click());   // open the file picker

importFile.addEventListener("change", () => {
  const file = importFile.files[0];
  if (!file) return;

  const reader = new FileReader();          // FileReader reads a file chosen by the user
  reader.onload = () => {
    let summary;
    try {
      summary = importReadingsFromText(reader.result);
    } catch (error) {
      summary = { badFile: "Could not import: this browser blocked storage." };
    }
    showImportMessage(summary);
    showHistory();                          // redraws history, dashboard and chart
  };
  reader.onerror = () => showImportMessage({ badFile: "Could not read the file." });
  reader.readAsText(file);

  importFile.value = "";                    // so the same file can be chosen again
});

function showImportMessage(summary) {
  importMsg.innerHTML = "";
  const main = document.createElement("p");
  importMsg.appendChild(main);

  if (summary.badFile) {
    main.className = "error-text";
    main.textContent = summary.badFile;
    return;
  }

  // e.g. "✓ Imported 12 readings. Skipped 3 duplicates and 1 row with errors."
  let text = (summary.added > 0 ? "✓ " : "") + "Imported " + summary.added +
             (summary.added === 1 ? " reading." : " readings.");
  const skipped = [];
  if (summary.duplicates) skipped.push(summary.duplicates + (summary.duplicates === 1 ? " duplicate" : " duplicates"));
  if (summary.errors.length) skipped.push(summary.errors.length + (summary.errors.length === 1 ? " row with errors" : " rows with errors"));
  if (skipped.length) text += " Skipped " + skipped.join(" and ") + ".";
  main.textContent = text;
  main.className = summary.added > 0 ? "import-ok" : "";

  // Show the first few problems, so the user can fix the file
  if (summary.errors.length) {
    const list = document.createElement("ul");
    for (const error of summary.errors.slice(0, 3)) {
      const li = document.createElement("li");
      li.textContent = error;
      list.appendChild(li);
    }
    if (summary.errors.length > 3) {
      const li = document.createElement("li");
      li.textContent = "… and " + (summary.errors.length - 3) + " more";
      list.appendChild(li);
    }
    importMsg.appendChild(list);
  }
}
