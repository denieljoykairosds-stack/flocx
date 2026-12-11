/* ============================================================
   FlocX – English / Filipino (Feature 7)

   HOW IT WORKS
   1. UI_TEXT holds every sentence of the app in both languages,
      side by side under the same key, e.g. checkBtn.
   2. In index.html, an element with data-i18n="checkBtn" gets the
      text of that key. (data-i18n-html = text with simple formatting,
      data-i18n-aria = a screen-reader label, data-eg = "e.g. ..." hint.)
   3. In the JavaScript files, t("key") gives the text in the chosen
      language. Words in {curly brackets} are filled in, e.g.
      t("daysAgo", { n: 3 }) -> "3 days ago" / "3 araw na ang nakalipas".
   4. The ranges, advice and suggestions live in data.js (in English).
      When Filipino is chosen, applyDataLanguage() swaps in the
      Filipino words from DATA_FIL, so the rest of the code doesn't change.
   5. The choice is remembered in localStorage.

   The CSV export always uses ENGLISH column headings, so a backup
   made in one language can be imported in the other.

   To fix a word: find its key below and change the text. The Filipino
   was written for fish farmers in everyday Tagalog (keeping common
   terms like aerator, molasses, pH and DO). Have a native speaker check it.
   ============================================================ */

const LANG_KEY = "flocx-lang";

const UI_TEXT = {

  /* ======================= ENGLISH ======================= */
  en: {
    // Header and language switch
    tagline: "Water quality checker for biofloc systems",
    help: "How to use",
    langGroup: "Language",

    // Guide
    guideTitle: "How to use FlocX",
    guideClose: "Close guide",
    g1h: "Test your water",
    g1p: "Use your test kits or meters. Test at about the same time each day. Dissolved oxygen is lowest at dawn, so test it early in the morning.",
    g2h: "Enter your values",
    g2p: `Type the tank name, then the numbers you measured. <strong>You can measure just one or a few parameters</strong>: type only what you tested and leave the other boxes empty. Fill in <strong>TAN, pH and temperature</strong> together to also get the toxic ammonia (NH₃) calculated.`,
    g3h: "Read the results",
    g3p: `Press <strong>Check water</strong>. <span class="chip chip-safe">Green = safe</span> <span class="chip chip-caution">Orange = caution</span> <span class="chip chip-danger">Red = danger</span> The biggest problems are shown first. Start with the <strong>What to do now</strong> list: actions marked <span class="urgent-tag">URGENT</span> come first.`,
    g4h: "Save the reading",
    g4p: `Press <strong>Save reading</strong> to keep it. Readings are saved only on this phone or computer, in this browser.`,
    g5h: "Record feed and work out molasses",
    g5p: `In the <strong>Feed log</strong>, save how many kg of feed each tank got today. The <strong>Molasses calculator</strong> then fills in the latest feed for you (or type your own); add the feed's protein %. Keep the C:N ratio at 15 unless your adviser says otherwise. FlocX shows how much molasses to add per day, and how it worked it out.`,
    g6h: "Check the dashboard, history and trends",
    g6p: `The <strong>Dashboard</strong> at the top shows each tank's latest status and how many days ago it was tested. <strong>History</strong> lists all saved readings (tap ✕ to delete one). In <strong>Trends</strong>, pick a parameter and a tank to see a chart. The green band is the safe range.`,
    g7h: "Back up and restore with CSV",
    g7p: `Press <strong>Export to CSV</strong> to download your readings as a file you can open in Excel. Do this often: clearing the browser's data also erases your history. To get them back (or move them to a new phone), press <strong>Import CSV backup</strong> and choose that file. Readings you already have are skipped, so nothing is doubled.`,
    g8h: "Install on your phone",
    g8p: `<strong>Android (Chrome):</strong> menu ⋮ → <em>Install app</em>.<br><strong>iPhone (Safari):</strong> Share button → <em>Add to Home Screen</em>.<br>Open it once with internet. After that it works without signal.`,
    g9h: "Change the language",
    g9p: `Tap <strong>EN</strong> or <strong>FIL</strong> at the top to switch between English and Filipino. FlocX remembers your choice.`,
    guideHide: "Don't show again",
    guideOk: "Got it",

    // Dashboard
    dashTitle: "Dashboard",
    dashEmpty: "No saved readings yet. Check and save your first reading below.",
    dashTank1: "{n} tank",
    dashTanks: "{n} tanks",
    dashDanger: "{n} in danger",
    dashCaution: "{n} to watch",
    dashSafe: "{n} safe",
    today: "Today",
    yesterday: "Yesterday",
    daysAgo: "{n} days ago",
    lastTest: "Last test: {when}, {time}",
    stale: "⏰ Test soon: no new reading for {n} days",

    // Intro
    introText: `Test your tank water with your kits or meters, then type the results below. FlocX will tell you if each value is <strong>safe</strong>, needs <strong>caution</strong>, or is in <strong>danger</strong>.`,
    keySafe: "Safe",
    keyCaution: "Caution",
    keyDanger: "Danger",

    // Form
    eg: "e.g.",
    legTank: "Tank",
    legBasic: "Basic water quality",
    legN: "Nitrogen",
    legFloc: "Biofloc",
    fTank: "Tank / pond name",
    fTime: "Date and time of test",
    fTemp: "Temperature",
    fPh: "pH",
    fDo: "Dissolved oxygen (DO)",
    fSal: "Salinity",
    fTan: "Total ammonia nitrogen (TAN)",
    fNitrite: "Nitrite (NO₂⁻-N)",
    fNitrate: "Nitrate (NO₃⁻-N)",
    fAlk: "Alkalinity",
    fFloc: "Floc volume (Imhoff cone)",
    checkBtn: "Check water",
    saveBtn: "Save reading",
    unnamedTank: "Unnamed tank",

    // Results
    resultsTitle: "Results",
    resultsEmpty: "Your results will appear here.",
    errMustBe: "{name} must be between {min} and {max}{unit}.",
    checkValues: "Please check these values:",
    typeOne: "Type at least one reading, then press Check water.",
    sumDanger: "🔴 {n} problem(s) need action now.",
    sumCaution: "🟠 {n} value(s) to watch.",
    sumSafe: "🟢 All checked values look good.",
    whatToDo: "What to do:",
    urgent: "URGENT",
    whatNow: "What to do now",
    forWhat: "For: {list}",
    moreSugg: "More suggestions are in each result below.",
    nh3Pct: "At this pH and temperature, {p}% of your TAN is in the toxic NH₃ form.",
    nh3Missing: "Toxic ammonia (NH₃) was not calculated: it needs TAN, pH and temperature together. Missing: {list}.",
    disclaimer: "FlocX gives general guidance. Always confirm with an aquaculture technician before major changes.",
    notSaved: "Not saved: please fix the values above first.",
    storageBlocked: "Could not save: this browser blocked storage.",
    savedOk: "✓ Saved to history.",

    // Feed log
    feedTitle: "Feed log",
    feedSub: "Record how much feed each tank got today. The molasses calculator uses it.",
    feedDate: "Date",
    feedKg: "Feed given",
    feedSave: "Save feed",
    feedNoDate: "Please choose a date.",
    feedBadKg: "Feed must be more than 0 kg.",
    feedSaved: "✓ Saved: {tank}, {date}, {kg} kg",
    feedUpdated: "✓ Updated: {tank}, {date}, {kg} kg",
    colDate: "Date",
    colFeed: "Feed (kg)",
    deleteFeedTitle: "Delete this feed entry",
    confirmDeleteFeed: "Delete this feed entry?",

    // Calculator
    calcTitle: "Molasses calculator (C:N ratio)",
    calcSub: "How much molasses to add each day so the floc bacteria have enough carbon.",
    cnSource: "Use feed from",
    cnFeed: "Daily feed",
    cnProtein: "Feed protein",
    cnTarget: "Target C:N ratio",
    calcNotes: "Assumptions: feed is about 50% carbon, molasses about 40% carbon, 1 litre of molasses ≈ 1.4 kg. Real molasses varies.",
    calcStart: "Type the daily feed and protein % to see the result.",
    calcErrFeed: "Daily feed must be more than 0 kg.",
    calcErrProtein: "Feed protein must be between 5 and 70%.",
    calcErrTarget: "Target C:N should be between 5 and 40 (15 is common).",
    calcNone: "No molasses needed: the feed already reaches C:N {cn}.",
    calcAddBefore: "Add ",
    calcAddAfter: " of molasses per day",
    calcAddSub: "about {l} litres · {r} kg per kg of feed",
    calcHow: "How it is calculated:",
    step1: "Nitrogen in feed = {feed} kg × {protein}% × 16% = {n} kg",
    step2: "Carbon needed = {n} kg × {cn} = {c} kg",
    step3: "Carbon already in feed = {feed} kg × 50% = {fc} kg",
    step4: "Extra carbon = {c} − {fc} = {x} kg",
    step5: "Molasses = {x} kg ÷ 40% = {m} kg",
    calcTip: "Tip: mix the molasses with some tank water and spread it over the tank. Split it into 2–3 doses a day, and keep aeration strong (bacteria use oxygen).",
    typeOwn: "Type my own",

    // History
    historyTitle: "History",
    historySub: "Saved on this device only (in this browser).",
    historyEmpty: "No saved readings yet.",
    colTime: "Date / time",
    colTank: "Tank",
    deleteOne: "Delete this reading",
    confirmDeleteOne: "Delete this reading?",
    confirmDeleteAll: "Delete ALL saved readings? This cannot be undone.",
    exportBtn: "Export to CSV (Excel)",
    clearBtn: "Delete all history",
    importBtn: "Import CSV backup",
    importHint: "Restores readings from a file made with Export to CSV. Readings you already have are skipped.",
    feedSubTitle: "Feed log",
    feedEmpty: "No feed recorded yet.",

    // Import messages
    impEmpty: "The file is empty or has no readings.",
    impNotFlocx: "This does not look like a FlocX backup (no \"Date time\" and \"Tank\" columns).",
    impBadDate: "row {r}: date not recognised (use e.g. 2026-12-10 07:00)",
    impBadValue: "row {r}: {name} must be between {min} and {max}",
    impNoValues: "row {r}: no values",
    impStorage: "Could not import: this browser blocked storage.",
    impReadErr: "Could not read the file.",
    impDone1: "Imported {n} reading.",
    impDoneN: "Imported {n} readings.",
    impSkipped: "Skipped {list}.",
    impDup1: "{n} duplicate",
    impDupN: "{n} duplicates",
    impErr1: "{n} row with errors",
    impErrN: "{n} rows with errors",
    impAnd: " and ",
    impMore: "… and {n} more",

    // Trends
    trendsTitle: "Trends",
    trendsSub: "Green band = safe range. Dots are coloured by status.",
    chartParam: "Parameter",
    chartTank: "Tank",
    chartNoData: "Save some readings to see trends here.",
    chartNoParam: "No {param} readings saved for {tank} yet.",
    phUnits: "pH units",

    // Footer
    footer1: `<strong>FlocX</strong> · Made for fishers and researchers`,
    footer2: "Guide values are general for biofloc systems. Always follow advice for your species.",
    offline: "✓ Ready to use offline"
  },

  /* ======================= FILIPINO ======================= */
  fil: {
    tagline: "Pansuri ng kalidad ng tubig para sa biofloc",
    help: "Paano gamitin",
    langGroup: "Wika",

    guideTitle: "Paano gamitin ang FlocX",
    guideClose: "Isara ang gabay",
    g1h: "Suriin ang tubig",
    g1p: "Gamitin ang inyong test kit o metro. Magsuri sa halos parehong oras araw-araw. Pinakamababa ang dissolved oxygen (DO) sa madaling-araw, kaya suriin ito nang maaga sa umaga.",
    g2h: "Ilagay ang mga sukat",
    g2p: `I-type ang pangalan ng tangke, pagkatapos ang mga numerong nasukat. <strong>Puwedeng sukatin ang isa o ilang parameter lang</strong>: i-type lang ang nasuri at iwanang blangko ang ibang kahon. Ilagay nang sabay ang <strong>TAN, pH at temperatura</strong> para makalkula rin ang nakalalasong ammonia (NH₃).`,
    g3h: "Basahin ang resulta",
    g3p: `Pindutin ang <strong>Suriin ang tubig</strong>. <span class="chip chip-safe">Berde = ligtas</span> <span class="chip chip-caution">Orange = mag-ingat</span> <span class="chip chip-danger">Pula = panganib</span> Nauuna ang pinakamalalaking problema. Simulan sa listahang <strong>Gawin ngayon</strong>: nauuna ang mga gawaing may markang <span class="urgent-tag">AGARAN</span>.`,
    g4h: "I-save ang sukat",
    g4p: `Pindutin ang <strong>I-save ang sukat</strong> para maitago ito. Sa teleponong ito o computer lang naka-save ang mga sukat, sa browser na ito.`,
    g5h: "Itala ang pakain at kalkulahin ang molasses",
    g5p: `Sa <strong>Talaan ng pakain</strong>, i-save kung ilang kg ng pakain ang naibigay sa bawat tangke ngayong araw. Ilalagay ng <strong>Calculator ng molasses</strong> ang pinakahuling pakain (o mag-type ng sarili); idagdag ang protein % ng pakain. Panatilihin ang C:N ratio sa 15 maliban kung iba ang sabi ng inyong tagapayo. Ipapakita ng FlocX kung ilang molasses ang idaragdag bawat araw, at kung paano ito kinalkula.`,
    g6h: "Tingnan ang dashboard, kasaysayan at trend",
    g6p: `Ipinapakita ng <strong>Dashboard</strong> sa itaas ang pinakahuling kalagayan ng bawat tangke at kung ilang araw na mula nang huling suriin. Nakalista sa <strong>Kasaysayan</strong> ang lahat ng naka-save na sukat (pindutin ang ✕ para burahin ang isa). Sa <strong>Trend</strong>, pumili ng parameter at tangke para makita ang tsart. Ang berdeng guhit ang ligtas na antas.`,
    g7h: "Mag-backup at mag-restore gamit ang CSV",
    g7p: `Pindutin ang <strong>I-export sa CSV</strong> para i-download ang mga sukat bilang file na mabubuksan sa Excel. Gawin ito nang madalas: kapag binura ang data ng browser, mabubura rin ang kasaysayan. Para maibalik ang mga ito (o ilipat sa bagong telepono), pindutin ang <strong>I-import ang CSV backup</strong> at piliin ang file. Nilalaktawan ang mga sukat na mayroon na, kaya walang madodoble.`,
    g8h: "I-install sa telepono",
    g8p: `<strong>Android (Chrome):</strong> menu ⋮ → <em>Install app</em>.<br><strong>iPhone (Safari):</strong> Share button → <em>Add to Home Screen</em>.<br>Buksan ito nang isang beses na may internet. Pagkatapos, gagana na ito kahit walang signal.`,
    g9h: "Palitan ang wika",
    g9p: `Pindutin ang <strong>EN</strong> o <strong>FIL</strong> sa itaas para lumipat sa Ingles o Filipino. Tatandaan ng FlocX ang inyong pinili.`,
    guideHide: "Huwag nang ipakita",
    guideOk: "Sige",

    dashTitle: "Dashboard",
    dashEmpty: "Wala pang naka-save na sukat. Suriin at i-save ang unang sukat sa ibaba.",
    dashTank1: "{n} tangke",
    dashTanks: "{n} tangke",
    dashDanger: "{n} nasa panganib",
    dashCaution: "{n} babantayan",
    dashSafe: "{n} ligtas",
    today: "Ngayon",
    yesterday: "Kahapon",
    daysAgo: "{n} araw na ang nakalipas",
    lastTest: "Huling suri: {when}, {time}",
    stale: "⏰ Magsuri na: walang bagong sukat sa loob ng {n} araw",

    introText: `Suriin ang tubig ng tangke gamit ang inyong kit o metro, pagkatapos ay i-type ang resulta sa ibaba. Sasabihin ng FlocX kung ang bawat sukat ay <strong>ligtas</strong>, kailangang <strong>mag-ingat</strong>, o nasa <strong>panganib</strong>.`,
    keySafe: "Ligtas",
    keyCaution: "Mag-ingat",
    keyDanger: "Panganib",

    eg: "hal.",
    legTank: "Tangke",
    legBasic: "Pangunahing kalidad ng tubig",
    legN: "Nitrogen",
    legFloc: "Biofloc",
    fTank: "Pangalan ng tangke / pond",
    fTime: "Petsa at oras ng pagsusuri",
    fTemp: "Temperatura",
    fPh: "pH",
    fDo: "Dissolved oxygen (DO)",
    fSal: "Alat (salinity)",
    fTan: "Kabuuang ammonia nitrogen (TAN)",
    fNitrite: "Nitrite (NO₂⁻-N)",
    fNitrate: "Nitrate (NO₃⁻-N)",
    fAlk: "Alkalinity",
    fFloc: "Dami ng floc (Imhoff cone)",
    checkBtn: "Suriin ang tubig",
    saveBtn: "I-save ang sukat",
    unnamedTank: "Tangkeng walang pangalan",

    resultsTitle: "Resulta",
    resultsEmpty: "Dito lalabas ang resulta.",
    errMustBe: "Ang {name} ay dapat nasa pagitan ng {min} at {max}{unit}.",
    checkValues: "Pakisuri ang mga sukat na ito:",
    typeOne: "Mag-type ng kahit isang sukat, pagkatapos pindutin ang Suriin ang tubig.",
    sumDanger: "🔴 {n} problema ang kailangang aksyunan ngayon.",
    sumCaution: "🟠 {n} sukat ang babantayan.",
    sumSafe: "🟢 Maayos ang lahat ng nasuring sukat.",
    whatToDo: "Ano ang gagawin:",
    urgent: "AGARAN",
    whatNow: "Gawin ngayon",
    forWhat: "Para sa: {list}",
    moreSugg: "May iba pang payo sa bawat resulta sa ibaba.",
    nh3Pct: "Sa pH at temperaturang ito, {p}% ng inyong TAN ay nasa nakalalasong anyong NH₃.",
    nh3Missing: "Hindi nakalkula ang nakalalasong ammonia (NH₃): kailangan ang TAN, pH at temperatura nang sabay. Kulang pa: {list}.",
    disclaimer: "Pangkalahatang gabay lang ang ibinibigay ng FlocX. Laging kumonsulta sa isang aquaculture technician bago gumawa ng malalaking pagbabago.",
    notSaved: "Hindi na-save: ayusin muna ang mga sukat sa itaas.",
    storageBlocked: "Hindi ma-save: hinarangan ng browser ang storage.",
    savedOk: "✓ Na-save sa kasaysayan.",

    feedTitle: "Talaan ng pakain",
    feedSub: "Itala kung ilang pakain ang naibigay sa bawat tangke ngayong araw. Ginagamit ito ng calculator ng molasses.",
    feedDate: "Petsa",
    feedKg: "Naibigay na pakain",
    feedSave: "I-save ang pakain",
    feedNoDate: "Pumili ng petsa.",
    feedBadKg: "Dapat higit sa 0 kg ang pakain.",
    feedSaved: "✓ Na-save: {tank}, {date}, {kg} kg",
    feedUpdated: "✓ Na-update: {tank}, {date}, {kg} kg",
    colDate: "Petsa",
    colFeed: "Pakain (kg)",
    deleteFeedTitle: "Burahin ang talang ito",
    confirmDeleteFeed: "Burahin ang talang ito ng pakain?",

    calcTitle: "Calculator ng molasses (C:N ratio)",
    calcSub: "Ilang molasses ang idaragdag araw-araw para may sapat na carbon ang bacteria ng floc.",
    cnSource: "Gamitin ang pakain ng",
    cnFeed: "Pakain bawat araw",
    cnProtein: "Protein ng pakain",
    cnTarget: "Target na C:N ratio",
    calcNotes: "Mga palagay: mga 50% carbon ang pakain, mga 40% carbon ang molasses, 1 litro ng molasses ≈ 1.4 kg. Nag-iiba-iba ang tunay na molasses.",
    calcStart: "I-type ang pakain bawat araw at protein % para makita ang resulta.",
    calcErrFeed: "Dapat higit sa 0 kg ang pakain bawat araw.",
    calcErrProtein: "Ang protein ng pakain ay dapat nasa pagitan ng 5 at 70%.",
    calcErrTarget: "Ang target na C:N ay dapat nasa pagitan ng 5 at 40 (karaniwan ang 15).",
    calcNone: "Hindi kailangan ng molasses: umaabot na sa C:N {cn} ang pakain.",
    calcAddBefore: "Magdagdag ng ",
    calcAddAfter: " na molasses bawat araw",
    calcAddSub: "mga {l} litro · {r} kg bawat kg ng pakain",
    calcHow: "Paano ito kinalkula:",
    step1: "Nitrogen sa pakain = {feed} kg × {protein}% × 16% = {n} kg",
    step2: "Kailangang carbon = {n} kg × {cn} = {c} kg",
    step3: "Carbon na nasa pakain = {feed} kg × 50% = {fc} kg",
    step4: "Dagdag na carbon = {c} − {fc} = {x} kg",
    step5: "Molasses = {x} kg ÷ 40% = {m} kg",
    calcTip: "Payo: ihalo ang molasses sa kaunting tubig ng tangke at ikalat sa buong tangke. Hatiin sa 2–3 beses bawat araw, at panatilihing malakas ang aeration (gumagamit ng oxygen ang bacteria).",
    typeOwn: "Sariling bilang",

    historyTitle: "Kasaysayan",
    historySub: "Naka-save lang sa device na ito (sa browser na ito).",
    historyEmpty: "Wala pang naka-save na sukat.",
    colTime: "Petsa / oras",
    colTank: "Tangke",
    deleteOne: "Burahin ang sukat na ito",
    confirmDeleteOne: "Burahin ang sukat na ito?",
    confirmDeleteAll: "Burahin ang LAHAT ng naka-save na sukat? Hindi na ito maibabalik.",
    exportBtn: "I-export sa CSV (Excel)",
    clearBtn: "Burahin ang buong kasaysayan",
    importBtn: "I-import ang CSV backup",
    importHint: "Ibinabalik ang mga sukat mula sa file na gawa ng I-export sa CSV. Nilalaktawan ang mga sukat na mayroon na.",
    feedSubTitle: "Talaan ng pakain",
    feedEmpty: "Wala pang naitalang pakain.",

    impEmpty: "Walang laman ang file o walang sukat.",
    impNotFlocx: "Mukhang hindi ito backup ng FlocX (walang column na \"Date time\" at \"Tank\").",
    impBadDate: "hanay {r}: hindi mabasa ang petsa (gamitin hal. 2026-12-10 07:00)",
    impBadValue: "hanay {r}: ang {name} ay dapat nasa pagitan ng {min} at {max}",
    impNoValues: "hanay {r}: walang sukat",
    impStorage: "Hindi ma-import: hinarangan ng browser ang storage.",
    impReadErr: "Hindi mabasa ang file.",
    impDone1: "Na-import ang {n} sukat.",
    impDoneN: "Na-import ang {n} sukat.",
    impSkipped: "Nilaktawan: {list}.",
    impDup1: "{n} doble",
    impDupN: "{n} doble",
    impErr1: "{n} hanay na may mali",
    impErrN: "{n} hanay na may mali",
    impAnd: " at ",
    impMore: "… at {n} pa",

    trendsTitle: "Trend",
    trendsSub: "Berdeng guhit = ligtas na antas. May kulay ang mga tuldok ayon sa kalagayan.",
    chartParam: "Parameter",
    chartTank: "Tangke",
    chartNoData: "Mag-save ng mga sukat para makita ang trend dito.",
    chartNoParam: "Wala pang naka-save na sukat ng {param} para sa {tank}.",
    phUnits: "pH",

    footer1: `<strong>FlocX</strong> · Para sa mga mangingisda at mananaliksik`,
    footer2: "Pangkalahatang gabay lang ang mga halaga para sa biofloc. Sundin palagi ang payo para sa inyong uri ng alaga.",
    offline: "✓ Magagamit kahit offline"
  }
};


/* ------------------------------------------------------------
   FILIPINO words for data.js: parameter names, the advice of each
   band (in the same order as the bands in data.js), the actions
   and the status labels.
   ------------------------------------------------------------ */
const DATA_FIL = {
  params: {
    temp: { name: "Temperatura", short: "Temperatura", advice: [
      "Masyadong malamig: kumakain nang kaunti ang mga alaga at bumabagal ang bacteria ng floc.",
      "Medyo malamig: bumabagal ang paglaki at pagkain.",
      "Maayos na temperatura para sa karamihan ng alaga sa biofloc.",
      "Umiinit na: mas kaunti ang oxygen na kayang hawakan ng mainit na tubig.",
      "Masyadong mainit: mataas ang stress at mababa ang oxygen."] },
    ph: { name: "pH", short: "pH", advice: [
      "Masyadong mababa ang pH: kadalasan ay ubos na ang alkalinity.",
      "Bumababa ang pH: maaaring kumakaunti na ang alkalinity.",
      "Maayos na pH para sa biofloc.",
      "Medyo mataas ang pH: mas nakalalason ang ammonia.",
      "Masyadong mataas ang pH: lubhang nakalalason ang ammonia."] },
    do: { name: "Dissolved oxygen", short: "DO", advice: [
      "Masyadong mababa ang oxygen: maaaring mamatay agad ang mga alaga.",
      "Mababa ang oxygen: kailangan ng oxygen ng mga alaga at ng bacteria ng floc.",
      "Maayos na antas ng oxygen."] },
    salinity: { name: "Alat (salinity)", short: "Alat", advice: [
      "Naitala. Nakadepende sa inyong alaga ang tamang alat."] },
    tan: { name: "Kabuuang ammonia nitrogen (TAN)", short: "TAN", advice: [
      "Kontrolado ang ammonia.",
      "Tumataas ang ammonia: kailangan ng bacteria ng mas maraming carbon para makuha ito.",
      "Mataas ang ammonia: maaari nitong lasunin ang mga alaga."] },
    nitrite: { name: "Nitrite", short: "Nitrite", advice: [
      "Mababa ang nitrite.",
      "Tumataas ang nitrite: maaaring hindi pa hinog ang floc.",
      "Mataas ang nitrite: pinipigilan nito ang dugo na magdala ng oxygen."] },
    nitrate: { name: "Nitrate", short: "Nitrate", advice: [
      "Maayos ang nitrate. Dahan-dahan itong naiipon sa biofloc; normal iyon.",
      "Naiipon ang nitrate sa paglipas ng panahon.",
      "Napakataas ng nitrate: nakaka-stress ito sa mga alaga sa katagalan."] },
    alkalinity: { name: "Alkalinity", short: "Alkalinity", advice: [
      "Masyadong mababa ang alkalinity: maaaring biglang bumagsak ang pH.",
      "Kumakaunti ang alkalinity: araw-araw itong nauubos ng bacteria ng floc.",
      "Maayos na alkalinity para sa biofloc.",
      "Napakataas ng alkalinity: hindi na kailangang magdagdag."] },
    floc: { name: "Dami ng floc", short: "Floc", advice: [
      "Halos walang floc: hindi pa gumagana ang biofloc.",
      "Kaunti pa ang floc: kailangan ng bacteria ng mas maraming carbon para dumami.",
      "Maayos na dami ng floc.",
      "Kumakapal ang floc: gumagamit ito ng oxygen at maaaring bumara sa hasang.",
      "Sobra ang floc: maaaring mabilis bumaba ang oxygen."] }
  },
  nh3: { name: "Un-ionized ammonia (NH₃-N, kinalkula)", short: "Nakalalasong NH₃", advice: [
    "Mababa ang nakalalasong ammonia.",
    "Tumataas ang nakalalasong ammonia.",
    "Mataas ang nakalalasong ammonia: sinisira nito ang hasang."] },
  actions: {
    aerateMax:     "Buksan agad ang LAHAT ng aerator",
    aerateMore:    "Dagdagan ang aeration",
    keepAerating:  "Panatilihing tuloy-tuloy ang aeration araw at gabi",
    checkAerators: "Tiyaking gumagana ang mga aerator at air pump; linisin ang air stone",
    checkDO:       "Suriin nang madalas ang dissolved oxygen",
    stopFeeding:   "Itigil muna ang pagpapakain hanggang gumanda ang tubig",
    reduceFeeding: "Bawasan ang pakain (mga kalahati) hanggang gumanda ang tubig",
    addMolasses:   "Magdagdag ng molasses (carbon) para matulungan ang bacteria na alisin ang ammonia",
    addBicarb:     "Magdagdag ng sodium bicarbonate (baking soda) o agricultural lime para tumaas ang alkalinity",
    checkAlk:      "Suriin ang alkalinity at panatilihin itong higit sa 100 mg/L",
    avoidLime:     "HUWAG munang maglagay ng lime: pinatataas nito ang pH at lalong nakalalason ang ammonia",
    stopLime:      "Itigil muna ang paglalagay ng lime o bicarbonate",
    checkTan:      "Suriin ang TAN: mas nakalalason ang ammonia kapag mataas ang pH",
    waterExchange: "Magpalit ng bahagi ng tubig (palitan ang 10–20%)",
    planExchange:  "Magplano ng pagpapalit ng bahagi ng tubig sa susunod na mga araw",
    addSalt:       "Sa tangkeng tabang: magdagdag ng kaunting asin (chloride); pinoprotektahan nito ang isda laban sa nitrite",
    removeSludge:  "Bawasan ang floc: alisin ang putik (sludge) o gumamit ng settling tank",
    shade:         "Lagyan ng lilim o takpan ang tangke para lumamig",
    warmUp:        "Takpan ang tangke o gumamit ng heater para manatiling mainit",
    watchAnimals:  "Bantayan ang mga alaga: kapag humihingal sa ibabaw o ayaw kumain, stressed sila",
    retestSoon:    "Magsuri muli pagkalipas ng ilang oras para makita kung gumaganda",
    retestDawn:    "Suriin muli ang DO sa madaling-araw (pinakamababang oras)",
    bePatient:     "Maghintay: ilang linggo bago mabuo ang bagong floc"
  },
  status: { safe: "Ligtas", caution: "Mag-ingat", danger: "Panganib", info: "Tala" },
  shortNames: { salinity: "Alat ppt" }
};


/* ------------------------------------------------------------
   A copy of the ENGLISH words from data.js, taken before anything
   is swapped, so we can switch back. Also used for CSV headings.
   ------------------------------------------------------------ */
function copyDataWords() {
  const copy = { params: {}, actions: Object.assign({}, ACTIONS), status: {},
                 shortNames: Object.assign({}, SHORT_NAMES) };
  for (const id in PARAMETERS) {
    const p = PARAMETERS[id];
    copy.params[id] = { name: p.name, short: p.short, advice: p.bands.map(b => b.advice) };
  }
  copy.nh3 = { name: AMMONIA_NH3.name, short: AMMONIA_NH3.short,
               advice: AMMONIA_NH3.bands.map(b => b.advice) };
  for (const s in STATUS_LABELS) copy.status[s] = STATUS_LABELS[s].text;
  return copy;
}
const DATA_EN = copyDataWords();


// ---------- The chosen language ----------
function savedLanguage() {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === "en" || saved === "fil") return saved;
  } catch (error) { /* storage blocked */ }
  // First visit: use Filipino if the phone is set to Filipino/Tagalog
  const browser = (navigator.language || "").toLowerCase();
  return (browser.startsWith("fil") || browser.startsWith("tl")) ? "fil" : "en";
}

let currentLang = savedLanguage();


// t("key", {n: 3}) -> the text in the chosen language, with {n} filled in.
// Falls back to English, then to the key itself, if a text is missing.
function t(key, vars) {
  let text = UI_TEXT[currentLang][key];
  if (text === undefined) text = UI_TEXT.en[key];
  if (text === undefined) return key;
  for (const name in (vars || {})) {
    text = text.split("{" + name + "}").join(vars[name]);
  }
  return text;
}

// Which language to use for dates ("Dec" or "Dis")
function dateLocale() {
  return currentLang === "fil" ? "fil-PH" : undefined;   // undefined = the phone's own setting
}


// ---------- Swap the words inside data.js ----------
function applyDataLanguage() {
  const words = currentLang === "fil" ? DATA_FIL : DATA_EN;
  for (const id in PARAMETERS) {
    const p = PARAMETERS[id];
    const w = words.params[id] || DATA_EN.params[id];
    p.name = w.name;
    p.short = w.short;
    p.bands.forEach((band, i) => { band.advice = w.advice[i] || DATA_EN.params[id].advice[i]; });
  }
  AMMONIA_NH3.name = words.nh3.name;
  AMMONIA_NH3.short = words.nh3.short;
  AMMONIA_NH3.bands.forEach((band, i) => { band.advice = words.nh3.advice[i]; });
  Object.assign(ACTIONS, DATA_EN.actions, words.actions);
  for (const s in STATUS_LABELS) STATUS_LABELS[s].text = words.status[s] || DATA_EN.status[s];
  Object.assign(SHORT_NAMES, DATA_EN.shortNames, words.shortNames);
}


// ---------- Put the texts into index.html ----------
function applyStaticTexts() {
  document.documentElement.lang = currentLang === "fil" ? "fil" : "en";
  for (const el of document.querySelectorAll("[data-i18n]")) {
    el.textContent = t(el.dataset.i18n);
  }
  for (const el of document.querySelectorAll("[data-i18n-html]")) {
    el.innerHTML = t(el.dataset.i18nHtml);      // only our own texts from this file
  }
  for (const el of document.querySelectorAll("[data-i18n-aria]")) {
    el.setAttribute("aria-label", t(el.dataset.i18nAria));
  }
  for (const el of document.querySelectorAll("[data-eg]")) {
    el.placeholder = t("eg") + " " + el.dataset.eg;   // "e.g. 28" / "hal. 28"
  }
  // Highlight the chosen button in the EN | FIL switch
  for (const button of document.querySelectorAll(".lang-switch button")) {
    button.setAttribute("aria-pressed", String(button.dataset.lang === currentLang));
  }
}


// ---------- Switching ----------
function setLanguage(lang) {
  if (lang === currentLang) return;
  currentLang = lang;
  try { localStorage.setItem(LANG_KEY, lang); } catch (error) { /* storage blocked */ }
  applyDataLanguage();
  applyStaticTexts();
  refreshAllTexts();
}

// Rebuild everything that JavaScript wrote, in the new language.
// (These functions are in the other files; they exist by the time anyone taps the switch.)
function refreshAllTexts() {
  fillChartParams();     // chart.js: parameter names in the dropdown
  showHistory();         // app.js: history table, chart, dashboard, tank list
  showFeedHistory();     // feedlog.js: feed table
  fillFeedSource();      // calculator.js: "Use feed from" dropdown
  updateCalculator();    // calculator.js: answer and working
  resetResults();        // app.js: results box back to its first message
  showOfflineStatus();   // app.js: "Ready to use offline"
  document.getElementById("feed-msg").textContent = "";
  document.getElementById("import-msg").innerHTML = "";
}

for (const button of document.querySelectorAll(".lang-switch button")) {
  button.addEventListener("click", () => setLanguage(button.dataset.lang));
}


// ---------- When the page opens (before the other files draw anything) ----------
applyDataLanguage();
applyStaticTexts();
