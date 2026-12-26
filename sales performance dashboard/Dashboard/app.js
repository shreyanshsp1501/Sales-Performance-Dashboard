// Interactive Sales Performance Dashboard (uses window.SUPERSTORE_DATA from dashboard_data.js)

(function () {
  const data = window.SUPERSTORE_DATA || [];
  const BLUE_PALETTE = ["#1d4ed8", "#3b82f6", "#93c5fd", "#60a5fa"];

  const filterYear = document.getElementById("filterYear");
  const filterRegion = document.getElementById("filterRegion");
  const filterCategory = document.getElementById("filterCategory");
  const filterSegment = document.getElementById("filterSegment");
  const resetBtn = document.getElementById("resetBtn");
  const tooltip = document.getElementById("tooltip");

  function fmtCurrency(val) {
    return "$" + Number(val).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }

  function fmtShort(val) {
    if (val >= 1000000) return "$" + (val / 1000000).toFixed(2) + "M";
    if (val >= 1000) return "$" + (val / 1000).toFixed(1) + "K";
    return "$" + val.toFixed(0);
  }

  function showTip(e, text) {
    tooltip.textContent = text;
    tooltip.hidden = false;
    tooltip.style.left = `${e.clientX + 12}px`;
    tooltip.style.top = `${e.clientY - 28}px`;
  }

  function hideTip() {
    tooltip.hidden = true;
  }

  function fillDropdown(selectEl, items, allLabel) {
    selectEl.innerHTML = `<option value="ALL">${allLabel}</option>`;
    items.forEach((item) => {
      const opt = document.createElement("option");
      opt.value = String(item);
      opt.textContent = String(item);
      selectEl.appendChild(opt);
    });
  }

  function setupFilters() {
    fillDropdown(filterYear, [...new Set(data.map((r) => r.y))].sort((a, b) => a - b), "All Years");
    fillDropdown(filterRegion, [...new Set(data.map((r) => r.reg))].sort(), "All Regions");
    fillDropdown(filterCategory, [...new Set(data.map((r) => r.cat))].sort(), "All Categories");
    fillDropdown(filterSegment, [...new Set(data.map((r) => r.seg))].sort(), "All Segments");

    [filterYear, filterRegion, filterCategory, filterSegment].forEach((el) => {
      el.addEventListener("change", updateDashboard);
    });

    resetBtn.addEventListener("click", () => {
      filterYear.value = "ALL";
      filterRegion.value = "ALL";
      filterCategory.value = "ALL";
      filterSegment.value = "ALL";
      updateDashboard();
    });
  }

  function getFilteredRows() {
    const y = filterYear.value;
    const reg = filterRegion.value;
    const cat = filterCategory.value;
    const seg = filterSegment.value;

    return data.filter((r) =>
      (y === "ALL" || String(r.y) === y) &&
      (reg === "ALL" || r.reg === reg) &&
      (cat === "ALL" || r.cat === cat) &&
      (seg === "ALL" || r.seg === seg)
    );
  }

  function groupByKey(rows, key) {
    const map = new Map();
    rows.forEach((r) => {
      const k = r[key];
      const cur = map.get(k) || { sales: 0, profit: 0, qty: 0 };
      cur.sales += r.sales;
      cur.profit += r.profit;
      cur.qty += r.qty;
      map.set(k, cur);
    });
    return [...map.entries()]
      .map(([name, stats]) => ({ name, ...stats }))
      .sort((a, b) => b.sales - a.sales);
  }

  function drawMonthlyTrend(rows) {
    const svg = document.getElementById("monthlyTrendChart");
    const subtitle = document.getElementById("trendSubtitle");

    if (!rows.length) {
      svg.innerHTML = `<text x="460" y="130" text-anchor="middle" fill="#64748b" font-size="14">No records match the selected filters</text>`;
      subtitle.textContent = "0 months";
      return;
    }

    const monthMap = new Map();
    rows.forEach((r) => {
      const cur = monthMap.get(r.ym) || { sales: 0, profit: 0 };
      cur.sales += r.sales;
      cur.profit += r.profit;
      monthMap.set(r.ym, cur);
    });

    const points = [...monthMap.entries()]
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([ym, stats]) => ({ ym, ...stats }));

    subtitle.textContent = `${points[0].ym} to ${points[points.length - 1].ym} (${points.length} months)`;

    const padL = 68, padR = 24, padT = 20, padB = 34;
    const width = 920 - padL - padR;
    const height = 260 - padT - padB;
    const maxVal = Math.max(...points.map((p) => p.sales), 1);

    let grid = "";
    for (let i = 0; i <= 4; i++) {
      const y = padT + (height * i) / 4;
      const val = maxVal * (1 - i / 4);
      grid += `<line x1="${padL}" y1="${y}" x2="${padL + width}" y2="${y}" stroke="#e2e8f0" />`;
      grid += `<text x="${padL - 8}" y="${y + 4}" text-anchor="end" fill="#64748b" font-size="11">${fmtShort(val)}</text>`;
    }

    const coords = points.map((p, i) => ({
      ...p,
      x: padL + (points.length === 1 ? width / 2 : (i / (points.length - 1)) * width),
      y: padT + height - (p.sales / maxVal) * height,
    }));

    const linePts = coords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(" ");
    const areaPts = `${coords[0].x.toFixed(1)},${padT + height} ${linePts} ${coords[coords.length - 1].x.toFixed(1)},${padT + height}`;

    const step = Math.max(1, Math.ceil(coords.length / 12));
    let xLabels = "";
    coords.forEach((c, i) => {
      if (i % step === 0 || i === coords.length - 1) {
        xLabels += `<text x="${c.x.toFixed(1)}" y="${padT + height + 20}" text-anchor="middle" fill="#64748b" font-size="11">${c.ym}</text>`;
      }
    });

    const dots = coords
      .map((c, i) => `<circle class="tip-pt" data-i="${i}" cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="4" fill="#1d4ed8" stroke="#ffffff" stroke-width="1.5" style="cursor:pointer" />`)
      .join("");

    svg.innerHTML = `
      ${grid}
      <polygon points="${areaPts}" fill="#dbeafe" fill-opacity="0.55" />
      <polyline points="${linePts}" fill="none" stroke="#2563eb" stroke-width="2.5" />
      ${xLabels}
      ${dots}
    `;

    svg.querySelectorAll(".tip-pt").forEach((el) => {
      const p = coords[Number(el.dataset.i)];
      const msg = `${p.ym} | Sales: ${fmtCurrency(p.sales)} | Profit: ${fmtCurrency(p.profit)}`;
      el.addEventListener("mouseenter", (e) => showTip(e, msg));
      el.addEventListener("mousemove", (e) => showTip(e, msg));
      el.addEventListener("mouseleave", hideTip);
    });
  }

  function drawColumnChart(svgId, items, barColor) {
    const svg = document.getElementById(svgId);
    if (!items.length) {
      svg.innerHTML = `<text x="230" y="130" text-anchor="middle" fill="#64748b" font-size="13">No matching records</text>`;
      return;
    }

    const padL = 62, padR = 18, padT = 26, padB = 38;
    const width = 460 - padL - padR;
    const height = 260 - padT - padB;
    const maxVal = Math.max(...items.map((d) => d.sales), 1);

    let grid = "";
    for (let i = 0; i <= 4; i++) {
      const y = padT + (height * i) / 4;
      const val = maxVal * (1 - i / 4);
      grid += `<line x1="${padL}" y1="${y}" x2="${padL + width}" y2="${y}" stroke="#e2e8f0" />`;
      grid += `<text x="${padL - 8}" y="${y + 4}" text-anchor="end" fill="#64748b" font-size="11">${fmtShort(val)}</text>`;
    }

    const slotW = width / items.length;
    const barW = Math.min(62, slotW * 0.56);

    let bars = "";
    items.forEach((item, idx) => {
      const barH = (item.sales / maxVal) * height;
      const x = padL + idx * slotW + (slotW - barW) / 2;
      const y = padT + height - barH;
      const cx = x + barW / 2;
      bars += `
        <rect class="tip-bar" data-i="${idx}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${barH.toFixed(1)}" rx="4" fill="${barColor}" style="cursor:pointer" />
        <text x="${cx.toFixed(1)}" y="${(y - 6).toFixed(1)}" text-anchor="middle" fill="#1e3a8a" font-size="11" font-weight="600">${fmtShort(item.sales)}</text>
        <text x="${cx.toFixed(1)}" y="${padT + height + 20}" text-anchor="middle" fill="#334155" font-size="12" font-weight="600">${item.name}</text>
      `;
    });

    svg.innerHTML = `${grid}${bars}`;
    svg.querySelectorAll(".tip-bar").forEach((el) => {
      const item = items[Number(el.dataset.i)];
      const margin = item.sales > 0 ? ((item.profit / item.sales) * 100).toFixed(1) : "0.0";
      const msg = `${item.name} | Sales: ${fmtCurrency(item.sales)} | Profit: ${fmtCurrency(item.profit)} (${margin}%)`;
      el.addEventListener("mouseenter", (e) => showTip(e, msg));
      el.addEventListener("mousemove", (e) => showTip(e, msg));
      el.addEventListener("mouseleave", hideTip);
    });
  }

  function drawTopProducts(items) {
    const container = document.getElementById("topProductsChart");
    if (!items.length) {
      container.innerHTML = `<div class="empty-msg">No matching records for the selected filters.</div>`;
      return;
    }

    const maxSales = items[0].sales || 1;
    container.innerHTML = items
      .map((item, idx) => {
        const w = Math.max(3, (item.sales / maxSales) * 100);
        return `
          <div class="top-item" title="${item.name} — Sales: ${fmtCurrency(item.sales)} | Profit: ${fmtCurrency(item.profit)}">
            <span class="top-rank">#${idx + 1}</span>
            <span class="top-label">${item.name}</span>
            <div class="bar-track"><div class="bar-fill" style="width:${w.toFixed(1)}%"></div></div>
            <span class="top-value">${fmtCurrency(item.sales)}</span>
          </div>
        `;
      })
      .join("");
  }

  function drawSegmentDonut(items) {
    const container = document.getElementById("segmentChart");
    if (!items.length) {
      container.innerHTML = `<div class="empty-msg">No matching records for the selected filters.</div>`;
      return;
    }

    const total = items.reduce((s, d) => s + d.sales, 0) || 1;
    const cx = 105, cy = 105, r = 76;
    const circumference = 2 * Math.PI * r;
    let offset = 0;

    const slices = items.map((item, idx) => {
      const pct = item.sales / total;
      const len = pct * circumference;
      const color = BLUE_PALETTE[idx % BLUE_PALETTE.length];
      const slice = `<circle class="tip-seg" data-i="${idx}" cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${color}" stroke-width="32" stroke-dasharray="${len.toFixed(2)} ${(circumference - len).toFixed(2)}" stroke-dashoffset="${(-offset).toFixed(2)}" transform="rotate(-90 ${cx} ${cy})" style="cursor:pointer" />`;
      offset += len;
      return slice;
    }).join("");

    const legend = items.map((item, idx) => {
      const share = ((item.sales / total) * 100).toFixed(1);
      const color = BLUE_PALETTE[idx % BLUE_PALETTE.length];
      return `
        <div class="legend-item">
          <span class="legend-left"><span class="legend-dot" style="background:${color}"></span>${item.name}</span>
          <span class="legend-right"><strong>${fmtCurrency(item.sales)}</strong><small>${share}% share</small></span>
        </div>
      `;
    }).join("");

    container.innerHTML = `
      <svg class="donut-svg" viewBox="0 0 210 210" role="img" aria-label="Segment-wise Sales">
        ${slices}
        <text x="${cx}" y="${cy - 4}" text-anchor="middle" fill="#64748b" font-size="11" font-weight="600">TOTAL SALES</text>
        <text x="${cx}" y="${cy + 16}" text-anchor="middle" fill="#0f172a" font-size="15" font-weight="700">${fmtShort(total)}</text>
      </svg>
      <div class="legend-list">${legend}</div>
    `;

    container.querySelectorAll(".tip-seg").forEach((el) => {
      const item = items[Number(el.dataset.i)];
      const share = ((item.sales / total) * 100).toFixed(1);
      const msg = `${item.name} | Sales: ${fmtCurrency(item.sales)} (${share}%) | Profit: ${fmtCurrency(item.profit)}`;
      el.addEventListener("mouseenter", (e) => showTip(e, msg));
      el.addEventListener("mousemove", (e) => showTip(e, msg));
      el.addEventListener("mouseleave", hideTip);
    });
  }

  function updateDashboard() {
    const rows = getFilteredRows();

    let totalSales = 0, totalProfit = 0, totalQty = 0;
    const orders = new Set(), customers = new Set();

    rows.forEach((r) => {
      totalSales += r.sales;
      totalProfit += r.profit;
      totalQty += r.qty;
      orders.add(r.o);
      customers.add(r.cid);
    });

    const margin = totalSales > 0 ? (totalProfit / totalSales) * 100 : 0;

    document.getElementById("recordCount").textContent = `Showing ${rows.length.toLocaleString()} records`;
    document.getElementById("kpiSales").textContent = fmtCurrency(totalSales);
    document.getElementById("kpiProfit").textContent = fmtCurrency(totalProfit);
    document.getElementById("kpiMargin").textContent = `Profit Margin: ${margin.toFixed(2)}%`;
    document.getElementById("kpiOrders").textContent = orders.size.toLocaleString();
    document.getElementById("kpiQuantity").textContent = totalQty.toLocaleString();
    document.getElementById("kpiCustomers").textContent = customers.size.toLocaleString();

    drawMonthlyTrend(rows);
    drawColumnChart("regionChart", groupByKey(rows, "reg"), "#2563eb");
    drawColumnChart("categoryChart", groupByKey(rows, "cat"), "#1d4ed8");
    drawTopProducts(groupByKey(rows, "prod").slice(0, 10));
    drawSegmentDonut(groupByKey(rows, "seg"));
  }

  setupFilters();
  updateDashboard();
})();
