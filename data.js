/* ============================================================
   FlocX – safe ranges for BIOFLOC systems (general, no species)

   HOW IT WORKS
   Each parameter has a list of "bands", from the lowest values to the
   highest. FlocX goes down the list and uses the FIRST band where
   the reading is LESS THAN "below".

   Example (DO):
     below 4   -> danger
     below 5   -> caution
     anything higher -> safe
   So DO = 3.2 is danger, DO = 4.5 is caution, DO = 6 is safe.

   Each band has:
     advice  – one sentence: WHY this matters
     urgent  – actions to do RIGHT NOW (only for danger)
     steps   – other helpful actions
   "urgent" and "steps" use the short names (keys) from ACTIONS below.

   "limits" = numbers that are physically impossible or almost certainly
   typing mistakes (e.g. pH 20). FlocX will refuse them.

   These are GENERAL guide values for warm-water biofloc culture.
   Your species, your supervisor or your local guidelines may differ:
   edit the numbers here and the whole app follows.
   ============================================================ */


/* ------------------------------------------------------------
   ACTIONS – every suggestion, written ONCE in simple words.
   The bands below point to these by their key (e.g. "aerateMax").
   Writing each action once means two problems that need the same
   action (like "stop feeding") show it only once in "What to do now".
   ------------------------------------------------------------ */
const ACTIONS = {
  aerateMax:      "Turn on ALL aerators now",
  aerateMore:     "Increase aeration",
  keepAerating:   "Keep aeration running day and night",
  checkAerators:  "Check that aerators and air pumps work; clean the air stones",
  checkDO:        "Check dissolved oxygen often",
  stopFeeding:    "Stop feeding until the water improves",
  reduceFeeding:  "Feed less (about half) until the water improves",
  addMolasses:    "Add molasses (carbon source) to help bacteria remove ammonia",
  addBicarb:      "Add sodium bicarbonate (baking soda) or agricultural lime to raise alkalinity",
  checkAlk:       "Check alkalinity and keep it above 100 mg/L",
  avoidLime:      "Do NOT add lime now: it raises pH and makes ammonia more toxic",
  stopLime:       "Stop adding lime or bicarbonate for now",
  checkTan:       "Test TAN: ammonia is more toxic when pH is high",
  waterExchange:  "Do a partial water exchange (replace 10–20% of the water)",
  planExchange:   "Plan a partial water exchange in the next few days",
  addSalt:        "Freshwater tanks: add some salt (chloride); it protects fish from nitrite",
  removeSludge:   "Remove some floc: drain sludge or use a settling tank",
  shade:          "Shade or cover the tank to cool it down",
  warmUp:         "Cover the tank or use a heater to keep it warm",
  watchAnimals:   "Watch the animals: gasping at the surface or not eating means stress",
  retestSoon:     "Test again in a few hours to check it is improving",
  retestDawn:     "Test DO again at dawn (the lowest time of day)",
  bePatient:      "Be patient: new floc takes a few weeks to build up"
};


const PARAMETERS = {

  temp: {
    name: "Temperature",
    short: "Temperature",
    unit: "°C",
    limits: { min: 0, max: 45 },
    bands: [
      { below: 22, status: "danger", advice: "Too cold: animals eat less and floc bacteria slow down.",
        urgent: ["warmUp"], steps: ["reduceFeeding", "watchAnimals"] },
      { below: 26, status: "caution", advice: "A bit cool: growth and feeding slow down.",
        steps: ["warmUp", "reduceFeeding"] },
      { below: 32, status: "safe", advice: "Good temperature for most warm-water biofloc species." },
      { below: 34, status: "caution", advice: "Getting warm: warm water holds less oxygen.",
        steps: ["shade", "aerateMore", "checkDO"] },
      { below: Infinity, status: "danger", advice: "Too hot: high stress and low oxygen.",
        urgent: ["shade", "aerateMax"], steps: ["reduceFeeding", "watchAnimals"] }
    ]
  },

  ph: {
    name: "pH",
    short: "pH",
    unit: "",
    limits: { min: 0, max: 14 },
    bands: [
      { below: 6.5, status: "danger", advice: "pH too low: usually the alkalinity is used up.",
        urgent: ["addBicarb"], steps: ["checkAlk", "reduceFeeding", "retestSoon"] },
      { below: 6.8, status: "caution", advice: "pH dropping: alkalinity may be getting low.",
        steps: ["addBicarb", "checkAlk"] },
      { below: 8.0, status: "safe", advice: "Good pH for biofloc." },
      { below: 8.5, status: "caution", advice: "pH a little high: ammonia becomes more toxic.",
        steps: ["checkTan", "avoidLime"] },
      { below: Infinity, status: "danger", advice: "pH too high: ammonia becomes very toxic.",
        urgent: ["avoidLime", "waterExchange"], steps: ["checkTan", "reduceFeeding"] }
    ]
  },

  do: {
    name: "Dissolved oxygen",
    short: "DO",
    unit: "mg/L",
    limits: { min: 0, max: 25 },
    bands: [
      { below: 4, status: "danger", advice: "Oxygen too low: animals can die quickly.",
        urgent: ["aerateMax", "stopFeeding"], steps: ["checkAerators", "watchAnimals", "retestSoon"] },
      { below: 5, status: "caution", advice: "Oxygen is low: animals and floc bacteria both need oxygen.",
        steps: ["aerateMore", "checkAerators", "retestDawn", "reduceFeeding"] },
      { below: Infinity, status: "safe", advice: "Good oxygen level." }
    ]
  },

  // Salinity depends completely on the species (freshwater tilapia vs. marine shrimp),
  // so without a species we only record it.
  salinity: {
    name: "Salinity",
    short: "Salinity",
    unit: "ppt",
    limits: { min: 0, max: 60 },
    bands: [
      { below: Infinity, status: "info", advice: "Recorded. The right salinity depends on your species." }
    ]
  },

  tan: {
    name: "Total ammonia nitrogen (TAN)",
    short: "TAN",
    unit: "mg/L",
    limits: { min: 0, max: 100 },
    bands: [
      { below: 1, status: "safe", advice: "Ammonia is under control." },
      { below: 2, status: "caution", advice: "Ammonia rising: bacteria need more carbon to take it up.",
        steps: ["addMolasses", "reduceFeeding", "checkAlk"] },
      { below: Infinity, status: "danger", advice: "Ammonia high: it can poison the animals.",
        urgent: ["stopFeeding", "addMolasses"], steps: ["aerateMore", "waterExchange", "avoidLime"] }
    ]
  },

  nitrite: {
    name: "Nitrite",
    short: "Nitrite",
    unit: "mg/L",
    limits: { min: 0, max: 100 },
    bands: [
      { below: 0.5, status: "safe", advice: "Nitrite is low." },
      { below: 1, status: "caution", advice: "Nitrite rising: the floc may still be maturing.",
        steps: ["reduceFeeding", "checkAlk", "retestSoon"] },
      { below: Infinity, status: "danger", advice: "Nitrite high: it stops blood from carrying oxygen.",
        urgent: ["stopFeeding"], steps: ["addSalt", "checkAlk", "waterExchange"] }
    ]
  },

  nitrate: {
    name: "Nitrate",
    short: "Nitrate",
    unit: "mg/L",
    limits: { min: 0, max: 1000 },
    bands: [
      { below: 100, status: "safe", advice: "Nitrate is fine. It slowly builds up in biofloc; that is normal." },
      { below: 200, status: "caution", advice: "Nitrate building up over time.",
        steps: ["planExchange"] },
      { below: Infinity, status: "danger", advice: "Nitrate very high: it stresses the animals over time.",
        urgent: ["waterExchange"], steps: ["reduceFeeding"] }
    ]
  },

  alkalinity: {
    name: "Alkalinity",
    short: "Alkalinity",
    unit: "mg/L CaCO₃",
    limits: { min: 0, max: 1000 },
    bands: [
      { below: 75, status: "danger", advice: "Alkalinity too low: pH can suddenly crash.",
        urgent: ["addBicarb"], steps: ["retestSoon", "reduceFeeding"] },
      { below: 100, status: "caution", advice: "Alkalinity getting low: floc bacteria use it up every day.",
        steps: ["addBicarb"] },
      { below: 300, status: "safe", advice: "Good alkalinity for biofloc." },
      { below: Infinity, status: "caution", advice: "Alkalinity very high: no need to add more.",
        steps: ["stopLime"] }
    ]
  },

  floc: {
    name: "Floc volume",
    short: "Floc",
    unit: "mL/L",
    limits: { min: 0, max: 1000 },
    bands: [
      { below: 2, status: "danger", advice: "Almost no floc: the biofloc system is not working yet.",
        urgent: ["addMolasses"], steps: ["keepAerating", "reduceFeeding", "bePatient"] },
      { below: 5, status: "caution", advice: "Floc still low: bacteria need more carbon to grow.",
        steps: ["addMolasses", "keepAerating"] },
      { below: 20, status: "safe", advice: "Good floc level." },
      { below: 50, status: "caution", advice: "Floc getting thick: it uses oxygen and can clog gills.",
        steps: ["removeSludge", "checkDO"] },
      { below: Infinity, status: "danger", advice: "Too much floc: oxygen can drop fast.",
        urgent: ["removeSludge", "aerateMax"], steps: ["reduceFeeding", "checkDO"] }
    ]
  }
};

/* ------------------------------------------------------------
   UN-IONIZED (TOXIC) AMMONIA – calculated, not typed in.
   Your TAN test measures two forms together:
     NH₄⁺ (ionized)   – fairly harmless
     NH₃  (un-ionized) – the toxic one
   The higher the pH and temperature, the more of the TAN is toxic NH₃.
   FlocX calculates NH₃-N when TAN, pH and temperature are all filled in.
   ------------------------------------------------------------ */
const AMMONIA_NH3 = {
  name: "Un-ionized ammonia (NH₃-N, calculated)",
  short: "Toxic NH₃",
  unit: "mg/L",
  bands: [
    { below: 0.05, status: "safe", advice: "Toxic ammonia is low." },
    { below: 0.1, status: "caution", advice: "Toxic ammonia rising.",
      steps: ["reduceFeeding", "addMolasses", "avoidLime"] },
    { below: Infinity, status: "danger", advice: "Toxic ammonia high: it damages gills.",
      urgent: ["stopFeeding", "addMolasses"], steps: ["avoidLime", "waterExchange"] }
  ]
};

// Short names used as column headings in the History table
// (the full names are too long to fit on a phone)
const SHORT_NAMES = {
  temp: "Temp °C",
  ph: "pH",
  do: "DO",
  salinity: "Sal ppt",
  tan: "TAN",
  nitrite: "NO₂",
  nitrate: "NO₃",
  alkalinity: "Alk",
  floc: "Floc mL/L"
};

// Words and icons shown for each status
const STATUS_LABELS = {
  safe:    { icon: "🟢", text: "Safe" },
  caution: { icon: "🟠", text: "Caution" },
  danger:  { icon: "🔴", text: "Danger" },
  info:    { icon: "🔵", text: "Info" }
};
