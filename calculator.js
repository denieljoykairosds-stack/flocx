/* ============================================================
   FlocX – C:N ratio and molasses calculator (Feature 4)

   WHY: floc bacteria eat ammonia, but they also need carbon.
   Fish feed has a lot of nitrogen (from protein) and not enough
   carbon, so biofloc farmers add a carbon source like molasses
   to reach a C:N ratio of about 12–20 (15 is common).

   THE FORMULA (step by step):
     1. Nitrogen in feed  = feed × protein% × 16%   (protein is ~16% nitrogen)
     2. Carbon needed     = nitrogen × target C:N
     3. Carbon in feed    = feed × FEED_CARBON
     4. Extra carbon      = carbon needed − carbon in feed
     5. Molasses (kg)     = extra carbon ÷ MOLASSES_CARBON
        Molasses (litres) = kg ÷ MOLASSES_KG_PER_LITRE

   The numbers below are common textbook values. Change them
   if you know your own feed or molasses better.
   ============================================================ */

const PROTEIN_TO_N = 0.16;           // protein is about 16% nitrogen
const FEED_CARBON = 0.50;            // feed is about 50% carbon
const MOLASSES_CARBON = 0.40;        // molasses is about 40% carbon
const MOLASSES_KG_PER_LITRE = 1.4;   // 1 litre of molasses weighs about 1.4 kg

// Remember protein % and C:N between visits (feed changes daily, so not that)
const CN_SETTINGS_KEY = "flocx-cn-settings";

const cnFeed = document.getElementById("cn-feed");
const cnProtein = document.getElementById("cn-protein");
const cnTarget = document.getElementById("cn-target");
const cnOutput = document.getElementById("cn-output");


// ---------- The maths (no page changes here) ----------
function molassesNeeded(feedKg, proteinPercent, targetCN) {
  const nitrogen = feedKg * (proteinPercent / 100) * PROTEIN_TO_N;   // step 1
  const carbonNeeded = nitrogen * targetCN;                          // step 2
  const carbonInFeed = feedKg * FEED_CARBON;                         // step 3
  const extraCarbon = carbonNeeded - carbonInFeed;                   // step 4
  const molassesKg = Math.max(extraCarbon, 0) / MOLASSES_CARBON;     // step 5
  return {
    nitrogen: nitrogen,
    carbonNeeded: carbonNeeded,
    carbonInFeed: carbonInFeed,
    extraCarbon: extraCarbon,
    molassesKg: molassesKg,
    molassesLitres: molassesKg / MOLASSES_KG_PER_LITRE
  };
}

// Show a number with 2 decimals, but drop useless zeros: 8.50 -> "8.5", 5.00 -> "5"
function nice(number) {
  return String(Math.round(number * 100) / 100);
}


// ---------- Showing the result ----------

// Adds a <p> with text to the output box
function addLine(text, className) {
  const p = document.createElement("p");
  if (className) p.className = className;
  p.textContent = text;
  cnOutput.appendChild(p);
  return p;
}

function updateCalculator() {
  const feed = Number(cnFeed.value);
  const protein = Number(cnProtein.value);
  const target = Number(cnTarget.value);
  cnOutput.innerHTML = "";

  // Not enough typed yet
  if (cnFeed.value === "" || cnProtein.value === "" || cnTarget.value === "") {
    addLine(t("calcStart"), "muted");
    return;
  }

  // Check for typing mistakes
  const problems = [];
  if (!(feed > 0 && feed <= 10000)) problems.push(t("calcErrFeed"));
  if (!(protein >= 5 && protein <= 70)) problems.push(t("calcErrProtein"));
  if (!(target >= 5 && target <= 40)) problems.push(t("calcErrTarget"));
  if (problems.length > 0) {
    for (const problem of problems) addLine(problem, "error-text");
    return;
  }

  saveCalculatorSettings();
  const r = molassesNeeded(feed, protein, target);

  // 1. The big answer
  const answer = document.createElement("div");
  answer.className = "calc-answer";
  if (r.extraCarbon <= 0) {
    answer.textContent = t("calcNone", { cn: target });
  } else {
    const big = document.createElement("strong");
    big.textContent = nice(r.molassesKg) + " kg";
    answer.append(t("calcAddBefore"), big, t("calcAddAfter"));
    const sub = document.createElement("span");
    sub.className = "calc-sub";
    sub.textContent = t("calcAddSub", { l: nice(r.molassesLitres), r: nice(r.molassesKg / feed) });
    answer.appendChild(sub);
  }
  cnOutput.appendChild(answer);

  // 2. The working, step by step, with the user's own numbers
  const steps = document.createElement("ol");
  steps.className = "calc-steps";
  const lines = [
    t("step1", { feed: nice(feed), protein: nice(protein), n: nice(r.nitrogen) }),
    t("step2", { n: nice(r.nitrogen), cn: nice(target), c: nice(r.carbonNeeded) }),
    t("step3", { feed: nice(feed), fc: nice(r.carbonInFeed) }),
    t("step4", { c: nice(r.carbonNeeded), fc: nice(r.carbonInFeed), x: nice(r.extraCarbon) }),
    t("step5", { x: nice(Math.max(r.extraCarbon, 0)), m: nice(r.molassesKg) })
  ];
  for (const line of lines) {
    const li = document.createElement("li");
    li.textContent = line;
    steps.appendChild(li);
  }
  addLine(t("calcHow"), "calc-steps-title");
  cnOutput.appendChild(steps);

  // 3. A practical tip
  if (r.extraCarbon > 0) {
    addLine(t("calcTip"), "calc-tip");
  }
}


// ---------- Remember protein % and C:N ----------
function saveCalculatorSettings() {
  try {
    localStorage.setItem(CN_SETTINGS_KEY,
      JSON.stringify({ protein: cnProtein.value, target: cnTarget.value }));
  } catch (error) {
    // storage blocked: the calculator still works, it just won't remember
  }
}

function loadCalculatorSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem(CN_SETTINGS_KEY));
    if (saved) {
      if (saved.protein) cnProtein.value = saved.protein;
      if (saved.target) cnTarget.value = saved.target;
    }
  } catch (error) {
    // nothing saved, or storage blocked: keep the defaults
  }
}


/* ---------- Feature 5: use the latest feed from the feed log ----------
   The "Use feed from" dropdown lists each tank's latest feed entry.
   Picking a tank fills "Daily feed". Typing your own number switches
   the dropdown to "Type my own". (loadFeed etc. are in feedlog.js) */

const cnSource = document.getElementById("cn-source");
const cnSourceRow = document.getElementById("cn-source-row");

// Fill the dropdown. preferTank = a tank to select (e.g. the one just saved).
function fillFeedSource(preferTank) {
  const latest = latestFeedByTank();
  // Most recently fed tank first
  const tanks = Object.keys(latest).sort((a, b) => latest[b].date.localeCompare(latest[a].date));

  cnSourceRow.hidden = tanks.length === 0;   // no feed saved yet: hide the row
  const previous = cnSource.value;
  const firstTime = cnSource.options.length === 0;

  cnSource.innerHTML = "";
  cnSource.add(new Option(t("typeOwn"), ""));
  for (const tank of tanks) {
    const entry = latest[tank];
    cnSource.add(new Option(tank + ": " + entry.kg + " kg (" + formatDay(entry.date) + ")", tank));
  }

  // Which one to select?
  if (preferTank && tanks.includes(preferTank)) {
    cnSource.value = preferTank;            // the tank just saved
  } else if (firstTime && tanks.length > 0 && cnFeed.value === "") {
    cnSource.value = tanks[0];              // page just opened: newest feed
  } else if (tanks.includes(previous)) {
    cnSource.value = previous;              // keep the user's choice
  } else {
    cnSource.value = "";
  }
  useFeedSource();
}

// Copy the chosen tank's latest feed into "Daily feed"
function useFeedSource() {
  const tank = cnSource.value;
  if (tank === "") return;                  // "Type my own": leave the box alone
  cnFeed.value = latestFeedByTank()[tank].kg;
  updateCalculator();
}

cnSource.addEventListener("change", useFeedSource);


// Recalculate every time a box changes ("input" fires on every key press)
cnFeed.addEventListener("input", () => {
  cnSource.value = "";                      // the user typed their own number
  updateCalculator();
});
cnProtein.addEventListener("input", updateCalculator);
cnTarget.addEventListener("input", updateCalculator);

// When the page opens
loadCalculatorSettings();
updateCalculator();
fillFeedSource();
