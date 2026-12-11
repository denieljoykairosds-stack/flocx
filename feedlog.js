/* ============================================================
   FlocX – feed log (Feature 5)

   Saves how much feed each tank got each day:
     { id, tank: "Tank 1", date: "2026-12-11", kg: 12 }
   - ONE entry per tank per day: saving the same tank + date again
     replaces the old amount (no duplicates).
   - Stored in localStorage under its own name, separate from readings.
   - The molasses calculator (calculator.js) uses the latest amounts.
   - Also fills the list of tank-name suggestions for all "Tank" boxes.

   Uses nowForInput() and loadReadings() from app.js.
   ============================================================ */

const FEED_KEY = "flocx-feed";

const feedTank = document.getElementById("feed-tank");
const feedDate = document.getElementById("feed-date");
const feedKg = document.getElementById("feed-kg");
const feedMsg = document.getElementById("feed-msg");
const feedTable = document.getElementById("feed-table");
const feedEmpty = document.getElementById("feed-empty");
const tankList = document.getElementById("tank-list");


// ---------- Saving and loading (same idea as readings in app.js) ----------
function loadFeed() {
  try {
    const text = localStorage.getItem(FEED_KEY);
    return text ? JSON.parse(text) : [];
  } catch (error) {
    return [];
  }
}

function storeFeed(entries) {
  localStorage.setItem(FEED_KEY, JSON.stringify(entries));
}

// "2026-12-11" -> "11 Dec 2026".
// (We build the date from its parts: new Date("2026-12-11") would be read
//  as UTC midnight and could show the wrong day in some time zones.)
function formatDay(dateText) {
  const [year, month, day] = dateText.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString(undefined,
    { day: "numeric", month: "short", year: "numeric" });
}

// The latest feed entry of each tank: { "Tank 1": {date, kg, ...}, ... }
function latestFeedByTank() {
  const latest = {};
  for (const entry of loadFeed()) {
    const current = latest[entry.tank];
    if (!current || entry.date > current.date) {   // "2026-12-11" sorts as text
      latest[entry.tank] = entry;
    }
  }
  return latest;
}


// ---------- Save button ----------
function saveFeed() {
  const tank = feedTank.value.trim() || "Unnamed tank";
  const date = feedDate.value;
  const kg = Number(feedKg.value);

  // Check the boxes
  feedKg.classList.remove("input-error");
  if (!date) {
    showFeedMessage("Please choose a date.", true);
    return;
  }
  if (feedKg.value === "" || !(kg > 0 && kg <= 10000)) {
    feedKg.classList.add("input-error");
    showFeedMessage("Feed must be more than 0 kg.", true);
    return;
  }

  // Remove an older entry for the same tank and day, then add the new one
  const entries = loadFeed();
  const sameDay = entries.find(e => e.tank === tank && e.date === date);
  const others = entries.filter(e => e !== sameDay);
  others.push({ id: Date.now(), tank: tank, date: date, kg: kg });

  try {
    storeFeed(others);
  } catch (error) {
    showFeedMessage("Could not save: this browser blocked storage.", true);
    return;
  }

  showFeedMessage((sameDay ? "✓ Updated: " : "✓ Saved: ") + tank + ", " +
                  formatDay(date) + ", " + kg + " kg", false);
  feedKg.value = "";
  refreshFeed(tank);
}

function showFeedMessage(text, isError) {
  feedMsg.textContent = text;
  feedMsg.className = "feed-msg" + (isError ? " error-text" : "");
}


// ---------- Feed table in the History card ----------
function showFeedHistory() {
  const entries = loadFeed();
  // Newest day first; same day -> by tank name
  entries.sort((a, b) => b.date.localeCompare(a.date) || a.tank.localeCompare(b.tank));

  feedTable.innerHTML = "";
  feedEmpty.style.display = entries.length === 0 ? "block" : "none";
  if (entries.length === 0) return;

  const head = feedTable.createTHead().insertRow();
  for (const text of ["Date", "Tank", "Feed (kg)", ""]) {
    const th = document.createElement("th");
    th.textContent = text;
    head.appendChild(th);
  }

  const body = feedTable.createTBody();
  for (const entry of entries) {
    const row = body.insertRow();
    row.insertCell().textContent = formatDay(entry.date);
    row.insertCell().textContent = entry.tank;
    const kgCell = row.insertCell();
    kgCell.textContent = entry.kg;
    kgCell.className = "num";

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "delete-btn";
    deleteBtn.textContent = "✕";
    deleteBtn.title = "Delete this feed entry";
    deleteBtn.addEventListener("click", () => deleteFeed(entry.id));
    row.insertCell().appendChild(deleteBtn);
  }
}

function deleteFeed(id) {
  if (!confirm("Delete this feed entry?")) return;
  storeFeed(loadFeed().filter(e => e.id !== id));
  refreshFeed();
}


// ---------- Tank-name suggestions ----------
// Every tank name used in readings or feed, so "Tank 1" is typed the same way each time
function updateTankList() {
  const names = new Set();
  for (const r of loadReadings()) names.add(r.tank);
  for (const f of loadFeed()) names.add(f.tank);
  tankList.innerHTML = "";
  for (const name of [...names].sort()) {
    const option = document.createElement("option");
    option.value = name;
    tankList.appendChild(option);
  }
}


// Redraw everything that uses the feed log.
// savedTank = the tank just saved, so the calculator can switch to it.
function refreshFeed(savedTank) {
  showFeedHistory();
  updateTankList();
  // calculator.js is loaded after this file; it exists by the time anyone clicks
  if (typeof fillFeedSource === "function") fillFeedSource(savedTank);
}


// ---------- When the page opens ----------
feedDate.value = nowForInput().slice(0, 10);   // today, e.g. "2026-12-11"
document.getElementById("feed-save-btn").addEventListener("click", saveFeed);
showFeedHistory();
updateTankList();
