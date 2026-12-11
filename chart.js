/* ============================================================
   FlocX – trend chart (Level 4)

   Draws a line chart of ONE parameter for ONE tank over time,
   using the HTML <canvas> element (a blank drawing area).
   - The light green band shows the SAFE range from data.js.
   - Each dot is coloured green / yellow / red by its status.

   This file only DEFINES functions. app.js calls updateChart()
   whenever the history changes (and when the page opens).
   ============================================================ */

const chartCanvas = document.getElementById("chart");
const chartBox = document.getElementById("chart-box");
const chartEmpty = document.getElementById("chart-empty");
const chartParamSelect = document.getElementById("chart-param");
const chartTankSelect = document.getElementById("chart-tank");

// Colours for the dots (same as the result boxes)
const DOT_COLORS = { safe: "#1e8f50", caution: "#e07800", danger: "#d33a3a", info: "#2f6fd0" };

// Colours for the rest of the chart (match the yellow theme in style.css)
const CHART_COLORS = {
  line: "#1f1a10",                    // dark line
  grid: "#f0e7cf",                    // soft warm grid lines
  text: "#6e6552",                    // axis numbers and dates
  safeBand: "rgba(30, 143, 80, 0.12)" // light green safe band
};

// Fill the "Parameter" dropdown: every parameter + the calculated NH₃.
// Feature 7: lang.js calls this again when the language changes (keeps the choice).
function fillChartParams() {
  const chosen = chartParamSelect.value;
  chartParamSelect.innerHTML = "";
  for (const id in PARAMETERS) {
    chartParamSelect.add(new Option(PARAMETERS[id].name, id));
  }
  chartParamSelect.add(new Option(AMMONIA_NH3.name, "nh3"));
  if (chosen) chartParamSelect.value = chosen;
}
fillChartParams();

// Redraw when the user picks something else, or resizes the window
chartParamSelect.addEventListener("change", updateChart);
chartTankSelect.addEventListener("change", updateChart);
window.addEventListener("resize", updateChart);


// Gives the parameter info for an id ("nh3" is the calculated one)
function chartParamInfo(id) {
  return id === "nh3" ? AMMONIA_NH3 : PARAMETERS[id];
}

// Gives the value of one parameter from one saved reading (or undefined)
function chartValue(reading, id) {
  if (id === "nh3") {
    const nh3 = getNH3(reading.values);   // from app.js
    return nh3 === null ? undefined : roundTo(nh3.nh3n, 3);
  }
  return reading.values[id];
}

// Finds the safe range of a parameter, e.g. pH -> { low: 6.8, high: 8.0 }
function safeRange(bands) {
  let previous = -Infinity;
  for (const band of bands) {
    if (band.status === "safe") {
      return { low: previous, high: band.below };
    }
    previous = band.below;
  }
  return null;   // e.g. salinity has no safe band
}


// ---------- Main function: called by app.js ----------
function updateChart() {
  const readings = loadReadings();   // from app.js

  // 1. Refresh the tank list (keep the user's choice if it still exists)
  const tanks = [...new Set(readings.map(r => r.tank))].sort();
  const chosenTank = tanks.includes(chartTankSelect.value) ? chartTankSelect.value : tanks[0];
  chartTankSelect.innerHTML = "";
  for (const tank of tanks) {
    chartTankSelect.add(new Option(tank, tank));
  }
  chartTankSelect.value = chosenTank || "";

  // 2. Collect the points for this tank + parameter, oldest first
  const id = chartParamSelect.value;
  const param = chartParamInfo(id);
  const points = readings
    .filter(r => r.tank === chosenTank && chartValue(r, id) !== undefined)
    .map(r => ({ time: new Date(r.time).getTime(), value: chartValue(r, id) }))
    .sort((a, b) => a.time - b.time);

  // 3. Nothing to draw? Show a message instead
  if (points.length === 0) {
    chartBox.style.display = "none";
    chartEmpty.style.display = "block";
    chartEmpty.textContent = tanks.length === 0
      ? t("chartNoData")
      : t("chartNoParam", { param: param.name, tank: chosenTank });
    return;
  }
  chartBox.style.display = "block";
  chartEmpty.style.display = "none";

  drawChart(points, param);
}


// ---------- The drawing ----------
function drawChart(points, param) {
  // Make the canvas sharp on phone screens (which have more pixels per point)
  const width = chartBox.clientWidth;
  const height = chartBox.clientHeight;
  const ratio = window.devicePixelRatio || 1;
  chartCanvas.width = width * ratio;
  chartCanvas.height = height * ratio;
  const ctx = chartCanvas.getContext("2d");   // ctx = our "pen"
  ctx.scale(ratio, ratio);
  ctx.clearRect(0, 0, width, height);

  // Space around the plot for the labels
  const pad = { left: 48, right: 16, top: 32, bottom: 32 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  // --- Work out the range of the axes ---
  const values = points.map(p => p.value);
  let yMin = Math.min(...values);
  let yMax = Math.max(...values);

  // Also show the edges of the safe band, so you can see how far off you are
  const safe = safeRange(param.bands);
  if (safe) {
    if (isFinite(safe.low)) { yMin = Math.min(yMin, safe.low); yMax = Math.max(yMax, safe.low); }
    if (isFinite(safe.high)) { yMin = Math.min(yMin, safe.high); yMax = Math.max(yMax, safe.high); }
  }
  if (yMin === yMax) { yMin -= 1; yMax += 1; }
  // If the values are close to zero (like TAN), start the axis at 0
  if (yMin >= 0 && yMin <= (yMax - yMin)) yMin = 0;
  const extra = (yMax - yMin) * 0.1;          // 10% breathing room
  yMax += extra;
  if (yMin !== 0) yMin -= extra;

  let tMin = points[0].time;
  let tMax = points[points.length - 1].time;
  if (tMin === tMax) { tMin -= 12 * 3600000; tMax += 12 * 3600000; }   // one point: ±12 hours

  // Turn a value/time into a pixel position
  const yPix = v => pad.top + plotH - (v - yMin) / (yMax - yMin) * plotH;
  const xPix = t => pad.left + (t - tMin) / (tMax - tMin) * plotW;

  // --- Safe band (light green) ---
  if (safe) {
    const top = yPix(Math.min(safe.high, yMax));
    const bottom = yPix(Math.max(safe.low, yMin));
    ctx.fillStyle = CHART_COLORS.safeBand;
    ctx.fillRect(pad.left, top, plotW, bottom - top);
  }

  // --- Horizontal grid lines + numbers on the left ---
  ctx.font = "12px system-ui, sans-serif";
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  const steps = 4;
  const decimals = yMax - yMin < 1 ? 3 : yMax - yMin < 10 ? 1 : 0;
  for (let i = 0; i <= steps; i++) {
    const v = yMin + (yMax - yMin) * i / steps;
    const y = yPix(v);
    ctx.strokeStyle = CHART_COLORS.grid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pad.left, y);
    ctx.lineTo(width - pad.right, y);
    ctx.stroke();
    ctx.fillStyle = CHART_COLORS.text;
    ctx.fillText(v.toFixed(decimals), pad.left - 8, y);
  }

  // --- Unit at the top left ---
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillText(param.unit || t("phUnits"), 4, 14);

  // --- Dates along the bottom (first, middle and last) ---
  ctx.textBaseline = "top";
  const dateText = t => new Date(t).toLocaleDateString(dateLocale(), { day: "numeric", month: "short" });
  const datesToShow = points.length > 2
    ? [points[0], points[Math.floor(points.length / 2)], points[points.length - 1]]
    : points;
  datesToShow.forEach((p, i) => {
    ctx.textAlign = i === 0 ? "left" : i === datesToShow.length - 1 ? "right" : "center";
    if (datesToShow.length === 1) ctx.textAlign = "center";
    ctx.fillText(dateText(p.time), xPix(p.time), height - pad.bottom + 10);
  });

  // --- The line joining the points ---
  ctx.strokeStyle = CHART_COLORS.line;
  ctx.lineWidth = 2;
  ctx.beginPath();
  points.forEach((p, i) => {
    if (i === 0) ctx.moveTo(xPix(p.time), yPix(p.value));
    else ctx.lineTo(xPix(p.time), yPix(p.value));
  });
  ctx.stroke();

  // --- The dots, coloured by status ---
  for (const p of points) {
    const status = findBand(p.value, param.bands).status;   // findBand is in app.js
    ctx.fillStyle = DOT_COLORS[status];
    ctx.strokeStyle = "white";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(xPix(p.time), yPix(p.value), 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}
