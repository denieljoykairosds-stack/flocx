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

   "limits" = numbers that are physically impossible or almost certainly
   typing mistakes (e.g. pH 20). FlocX will refuse them.

   These are GENERAL guide values for warm-water biofloc culture.
   Your species, your supervisor or your local guidelines may differ:
   edit the numbers here and the whole app follows.
   ============================================================ */

const PARAMETERS = {

  temp: {
    name: "Temperature",
    unit: "°C",
    limits: { min: 0, max: 45 },
    bands: [
      { below: 22, status: "danger", advice: "Too cold: animals eat less and floc bacteria slow down. Use heaters or cover the tank." },
      { below: 26, status: "caution", advice: "A bit cool. Watch feeding and growth." },
      { below: 32, status: "safe", advice: "Good temperature for most warm-water biofloc species." },
      { below: 34, status: "caution", advice: "Getting warm: warm water holds less oxygen. Add shade and check DO often." },
      { below: Infinity, status: "danger", advice: "Too hot: high stress and low oxygen. Shade the tank, increase aeration, reduce feeding." }
    ]
  },

  ph: {
    name: "pH",
    unit: "",
    limits: { min: 0, max: 14 },
    bands: [
      { below: 6.5, status: "danger", advice: "pH too low. Usually means alkalinity is used up: add sodium bicarbonate or lime." },
      { below: 6.8, status: "caution", advice: "pH dropping. Check alkalinity and add bicarbonate if it is low." },
      { below: 8.0, status: "safe", advice: "Good pH for biofloc." },
      { below: 8.5, status: "caution", advice: "pH a little high: ammonia becomes more toxic at high pH. Check TAN." },
      { below: Infinity, status: "danger", advice: "pH too high: ammonia becomes very toxic. Stop liming, check TAN, consider a water exchange." }
    ]
  },

  do: {
    name: "Dissolved oxygen",
    unit: "mg/L",
    limits: { min: 0, max: 25 },
    bands: [
      { below: 4, status: "danger", advice: "Oxygen too low! Increase aeration now and stop feeding until it recovers." },
      { below: 5, status: "caution", advice: "Oxygen is low. Check aerators, and test again at dawn (lowest DO time)." },
      { below: Infinity, status: "safe", advice: "Good oxygen level." }
    ]
  },

  // Salinity depends completely on the species (freshwater tilapia vs. marine shrimp),
  // so without a species we only record it.
  salinity: {
    name: "Salinity",
    unit: "ppt",
    limits: { min: 0, max: 60 },
    bands: [
      { below: Infinity, status: "info", advice: "Recorded. The right salinity depends on your species." }
    ]
  },

  tan: {
    name: "Total ammonia nitrogen (TAN)",
    unit: "mg/L",
    limits: { min: 0, max: 100 },
    bands: [
      { below: 1, status: "safe", advice: "Ammonia is under control." },
      { below: 2, status: "caution", advice: "Ammonia rising. Add a carbon source (e.g. molasses) to raise the C:N ratio, and reduce feeding a little." },
      { below: Infinity, status: "danger", advice: "Ammonia high! Reduce or stop feeding, add carbon source, check aeration. A partial water exchange may be needed." }
    ]
  },

  nitrite: {
    name: "Nitrite",
    unit: "mg/L",
    limits: { min: 0, max: 100 },
    bands: [
      { below: 0.5, status: "safe", advice: "Nitrite is low." },
      { below: 1, status: "caution", advice: "Nitrite rising: the floc may still be maturing. Keep alkalinity up and watch closely." },
      { below: Infinity, status: "danger", advice: "Nitrite high! Reduce feeding and check alkalinity. In freshwater, a little salt (chloride) protects fish from nitrite." }
    ]
  },

  nitrate: {
    name: "Nitrate",
    unit: "mg/L",
    limits: { min: 0, max: 1000 },
    bands: [
      { below: 100, status: "safe", advice: "Nitrate is fine. It slowly builds up in biofloc; that is normal." },
      { below: 200, status: "caution", advice: "Nitrate building up. Plan a partial water exchange." },
      { below: Infinity, status: "danger", advice: "Nitrate very high. Do a partial water exchange." }
    ]
  },

  alkalinity: {
    name: "Alkalinity",
    unit: "mg/L CaCO₃",
    limits: { min: 0, max: 1000 },
    bands: [
      { below: 75, status: "danger", advice: "Alkalinity too low: pH can crash. Add sodium bicarbonate now." },
      { below: 100, status: "caution", advice: "Alkalinity getting low. Floc bacteria use it up: add sodium bicarbonate soon." },
      { below: 300, status: "safe", advice: "Good alkalinity for biofloc." },
      { below: Infinity, status: "caution", advice: "Alkalinity very high. Stop adding bicarbonate or lime for now." }
    ]
  },

  floc: {
    name: "Floc volume",
    unit: "mL/L",
    limits: { min: 0, max: 1000 },
    bands: [
      { below: 2, status: "danger", advice: "Almost no floc: the system is not working yet. Add carbon source and be patient (floc takes weeks to build)." },
      { below: 5, status: "caution", advice: "Floc still low. Keep adding carbon source." },
      { below: 20, status: "safe", advice: "Good floc level." },
      { below: 50, status: "caution", advice: "Floc getting thick: it uses oxygen and can clog gills. Watch DO; consider removing some solids." },
      { below: Infinity, status: "danger", advice: "Too much floc! Remove solids (settling tank or drain sludge) and check DO." }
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
  unit: "mg/L",
  bands: [
    { below: 0.05, status: "safe", advice: "Toxic ammonia is low." },
    { below: 0.1, status: "caution", advice: "Toxic ammonia rising. Reduce feeding, add carbon source, and avoid raising pH." },
    { below: Infinity, status: "danger", advice: "Toxic ammonia high! Stop feeding, add carbon source, do NOT add lime (it raises pH). Consider a water exchange." }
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
  caution: { icon: "🟡", text: "Caution" },
  danger:  { icon: "🔴", text: "Danger" },
  info:    { icon: "🔵", text: "Info" }
};
