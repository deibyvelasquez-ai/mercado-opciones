window.OA = window.OA || {};

(function (OA) {
  function renderPayoffChart({
    points,
    comparePoints = null,
    spot,
    breakevens = [],
    lang = "es",
    height = 300
  }) {
    if (!points || points.length === 0) return "";
    const width = 760;
    const padL = 62;
    const padR = 24;
    const padT = 22;
    const padB = 38;
    const plotW = width - padL - padR;
    const plotH = height - padT - padB;

    const minX = points[0].price;
    const maxX = points[points.length - 1].price;

    const allY = [];
    for (const p of points) {
      allY.push(p.expiry);
      if (typeof p.preExpiry === "number") allY.push(p.preExpiry);
    }
    if (comparePoints) {
      for (const p of comparePoints) allY.push(p.expiry);
    }
    allY.push(0);

    let minY = Math.min(...allY);
    let maxY = Math.max(...allY);
    const spanY = Math.max(50, maxY - minY);
    minY -= spanY * 0.1;
    maxY += spanY * 0.1;

    const sx = (x) => padL + ((x - minX) / (maxX - minX || 1)) * plotW;
    const sy = (y) => padT + ((maxY - y) / (maxY - minY || 1)) * plotH;
    const zeroY = sy(0);

    const buildPath = (arr, key) =>
      arr
        .map((pt, idx) => `${idx === 0 ? "M" : "L"} ${sx(pt.price).toFixed(1)} ${sy(pt[key]).toFixed(1)}`)
        .join(" ");

    const expiryPath = buildPath(points, "expiry");
    const hasPre = typeof points[0].preExpiry === "number";
    const prePath = hasPre ? buildPath(points, "preExpiry") : "";
    const comparePath = comparePoints ? buildPath(comparePoints, "expiry") : "";

    // Profit fill polygon above zero line
    const areaPoints = [
      `M ${sx(minX).toFixed(1)} ${zeroY.toFixed(1)}`,
      ...points.map((pt) => `L ${sx(pt.price).toFixed(1)} ${Math.min(zeroY, sy(pt.expiry)).toFixed(1)}`),
      `L ${sx(maxX).toFixed(1)} ${zeroY.toFixed(1)} Z`
    ].join(" ");

    const lossAreaPoints = [
      `M ${sx(minX).toFixed(1)} ${zeroY.toFixed(1)}`,
      ...points.map((pt) => `L ${sx(pt.price).toFixed(1)} ${Math.max(zeroY, sy(pt.expiry)).toFixed(1)}`),
      `L ${sx(maxX).toFixed(1)} ${zeroY.toFixed(1)} Z`
    ].join(" ");

    // Y axis ticks
    const yTicks = 5;
    let yTickSvg = "";
    for (let i = 0; i <= yTicks; i++) {
      const val = minY + ((maxY - minY) * i) / yTicks;
      const yPos = sy(val);
      yTickSvg += `
        <line x1="${padL}" y1="${yPos.toFixed(1)}" x2="${width - padR}" y2="${yPos.toFixed(1)}" stroke="rgba(148,163,184,0.12)" />
        <text x="${padL - 8}" y="${(yPos + 4).toFixed(1)}" text-anchor="end" fill="#94a3b8" font-size="11" font-family="JetBrains Mono, monospace">$${Math.round(val)}</text>
      `;
    }

    // X axis ticks
    const xTicks = 6;
    let xTickSvg = "";
    for (let i = 0; i <= xTicks; i++) {
      const val = minX + ((maxX - minX) * i) / xTicks;
      const xPos = sx(val);
      xTickSvg += `
        <line x1="${xPos.toFixed(1)}" y1="${padT}" x2="${xPos.toFixed(1)}" y2="${height - padB}" stroke="rgba(148,163,184,0.08)" />
        <text x="${xPos.toFixed(1)}" y="${height - 14}" text-anchor="middle" fill="#94a3b8" font-size="11" font-family="JetBrains Mono, monospace">$${Math.round(val)}</text>
      `;
    }

    const spotX = sx(spot);
    const beSvg = breakevens
      .map((be) => {
        const bx = sx(be);
        return `
          <circle cx="${bx.toFixed(1)}" cy="${zeroY.toFixed(1)}" r="5" fill="#F8FAFC" stroke="#06B6D4" stroke-width="2.5" />
          <text x="${bx.toFixed(1)}" y="${(zeroY - 10).toFixed(1)}" text-anchor="middle" fill="#22D3EE" font-size="11" font-weight="700">BE $${be}</text>
        `;
      })
      .join("");

    const spotLabel = lang === "es" ? "Actual" : "Spot";

    return `
      <div class="chart-interactive-wrap" style="position:relative;">
        <svg viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Options Payoff Chart" data-minx="${minX}" data-maxx="${maxX}" data-miny="${minY}" data-maxy="${maxY}" data-padl="${padL}" data-padr="${padR}" data-padt="${padT}" data-padb="${padB}" data-w="${width}" data-h="${height}">
          <defs>
            <linearGradient id="profitGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#10B981" stop-opacity="0.28" />
              <stop offset="100%" stop-color="#10B981" stop-opacity="0.02" />
            </linearGradient>
            <linearGradient id="lossGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#EF4444" stop-opacity="0.02" />
              <stop offset="100%" stop-color="#EF4444" stop-opacity="0.25" />
            </linearGradient>
          </defs>
          ${yTickSvg}
          ${xTickSvg}
          <path d="${areaPoints}" fill="url(#profitGrad)" />
          <path d="${lossAreaPoints}" fill="url(#lossGrad)" />
          <line x1="${padL}" y1="${zeroY.toFixed(1)}" x2="${width - padR}" y2="${zeroY.toFixed(1)}" stroke="rgba(248,250,252,0.45)" stroke-width="1.2" />
          <line x1="${spotX.toFixed(1)}" y1="${padT}" x2="${spotX.toFixed(1)}" y2="${height - padB}" stroke="#94a3b8" stroke-dasharray="4 4" stroke-width="1.2" />
          <text x="${(spotX + 5).toFixed(1)}" y="${padT + 14}" fill="#cbd5e1" font-size="11" font-weight="600">${spotLabel}: $${spot}</text>
          ${comparePath ? `<path d="${comparePath}" fill="none" stroke="#3B82F6" stroke-width="2.2" stroke-dasharray="6 4" />` : ""}
          ${hasPre ? `<path d="${prePath}" fill="none" stroke="#FBBF24" stroke-width="2.4" stroke-dasharray="6 4" />` : ""}
          <path d="${expiryPath}" fill="none" stroke="#22D3EE" stroke-width="3" stroke-linecap="round" />
          ${beSvg}
          <g class="chart-crosshair" style="display:none;pointer-events:none;">
            <line class="ch-vline" x1="0" y1="${padT}" x2="0" y2="${height - padB}" stroke="#f8fafc" stroke-opacity="0.55" stroke-dasharray="3 3" stroke-width="1.2" />
            <circle class="ch-dot-exp" cx="0" cy="0" r="5" fill="#22D3EE" stroke="#0B1221" stroke-width="2" />
            ${hasPre ? `<circle class="ch-dot-pre" cx="0" cy="0" r="4.5" fill="#FBBF24" stroke="#0B1221" stroke-width="2" />` : ""}
            ${comparePath ? `<circle class="ch-dot-cmp" cx="0" cy="0" r="4.5" fill="#3B82F6" stroke="#0B1221" stroke-width="2" />` : ""}
          </g>
          <rect class="chart-hover-zone" x="${padL}" y="${padT}" width="${plotW}" height="${plotH}" fill="transparent" style="cursor:crosshair;" />
        </svg>
        <div class="chart-tooltip" style="display:none;"></div>
      </div>
    `;
  }

  function attachInteractivity(container, { points, comparePoints = null, lang = "es" }) {
    if (!container || !points || !points.length) return;
    const svg = container.querySelector("svg");
    const hoverZone = container.querySelector(".chart-hover-zone");
    const crosshair = container.querySelector(".chart-crosshair");
    const tooltip = container.querySelector(".chart-tooltip");
    if (!svg || !hoverZone || !crosshair || !tooltip) return;

    const minX = Number(svg.getAttribute("data-minx"));
    const maxX = Number(svg.getAttribute("data-maxx"));
    const minY = Number(svg.getAttribute("data-miny"));
    const maxY = Number(svg.getAttribute("data-maxy"));
    const padL = Number(svg.getAttribute("data-padl"));
    const padR = Number(svg.getAttribute("data-padr"));
    const padT = Number(svg.getAttribute("data-padt"));
    const padB = Number(svg.getAttribute("data-padb"));
    const width = Number(svg.getAttribute("data-w"));
    const height = Number(svg.getAttribute("data-h"));
    const plotW = width - padL - padR;
    const plotH = height - padT - padB;

    const sx = (x) => padL + ((x - minX) / (maxX - minX || 1)) * plotW;
    const sy = (y) => padT + ((maxY - y) / (maxY - minY || 1)) * plotH;

    const isEs = lang === "es";

    function updateAtClientX(clientX) {
      const rect = svg.getBoundingClientRect();
      const svgX = ((clientX - rect.left) / rect.width) * width;
      const clampedX = Math.max(padL, Math.min(width - padR, svgX));
      const targetPrice = minX + ((clampedX - padL) / plotW) * (maxX - minX);

      let bestIdx = 0;
      let bestDist = Infinity;
      for (let i = 0; i < points.length; i++) {
        const d = Math.abs(points[i].price - targetPrice);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = i;
        }
      }
      const pt = points[bestIdx];
      const cx = sx(pt.price);
      const cyExp = sy(pt.expiry);

      crosshair.style.display = "block";
      const vline = crosshair.querySelector(".ch-vline");
      vline.setAttribute("x1", cx.toFixed(1));
      vline.setAttribute("x2", cx.toFixed(1));

      const dotExp = crosshair.querySelector(".ch-dot-exp");
      dotExp.setAttribute("cx", cx.toFixed(1));
      dotExp.setAttribute("cy", cyExp.toFixed(1));

      const dotPre = crosshair.querySelector(".ch-dot-pre");
      if (dotPre && typeof pt.preExpiry === "number") {
        dotPre.setAttribute("cx", cx.toFixed(1));
        dotPre.setAttribute("cy", sy(pt.preExpiry).toFixed(1));
      }

      const dotCmp = crosshair.querySelector(".ch-dot-cmp");
      const cmpPt = comparePoints && comparePoints[bestIdx];
      if (dotCmp && cmpPt) {
        dotCmp.setAttribute("cx", cx.toFixed(1));
        dotCmp.setAttribute("cy", sy(cmpPt.expiry).toFixed(1));
      }

      const fmt = (v) => `${v >= 0 ? "+" : "-"}$${Math.abs(v).toFixed(2)}`;
      tooltip.style.display = "block";
      tooltip.innerHTML = `
        <div class="mono" style="font-weight:700;color:#f8fafc;margin-bottom:3px;">${isEs ? "Subyacente" : "Spot"}: $${pt.price.toFixed(2)}</div>
        <div style="color:#22D3EE;">${isEs ? "Al vencimiento" : "At expiry"}: <strong class="mono">${fmt(pt.expiry)}</strong></div>
        ${typeof pt.preExpiry === "number" ? `<div style="color:#FBBF24;">${isEs ? "Pre-vencimiento" : "Pre-expiry"}: <strong class="mono">${fmt(pt.preExpiry)}</strong></div>` : ""}
        ${cmpPt ? `<div style="color:#60A5FA;">${isEs ? "Comparada" : "Compared"}: <strong class="mono">${fmt(cmpPt.expiry)}</strong></div>` : ""}
      `;

      const pctLeft = (cx / width) * 100;
      tooltip.style.left = pctLeft > 62 ? "auto" : `calc(${pctLeft.toFixed(1)}% + 12px)`;
      tooltip.style.right = pctLeft > 62 ? `calc(${(100 - pctLeft).toFixed(1)}% + 12px)` : "auto";
      tooltip.style.top = "10px";
    }

    hoverZone.addEventListener("mousemove", (e) => updateAtClientX(e.clientX));
    hoverZone.addEventListener("touchmove", (e) => {
      if (e.touches && e.touches[0]) updateAtClientX(e.touches[0].clientX);
    }, { passive: true });
    hoverZone.addEventListener("mouseleave", () => {
      crosshair.style.display = "none";
      tooltip.style.display = "none";
    });
  }

  function renderLessonDiagram(type, lang = "es") {
    const isEs = lang === "es";
    if (type === "call_put") {
      return `
        <svg viewBox="0 0 640 180" xmlns="http://www.w3.org/2000/svg">
          <rect x="8" y="8" width="300" height="164" rx="12" fill="rgba(16,185,129,0.08)" stroke="rgba(34,211,238,0.35)"/>
          <text x="24" y="34" fill="#22D3EE" font-size="14" font-weight="700">LONG CALL (${isEs ? "Alcista" : "Bullish"})</text>
          <line x1="28" y1="120" x2="288" y2="120" stroke="#475569" stroke-dasharray="3 3"/>
          <path d="M 32 142 L 150 142 L 270 50" fill="none" stroke="#22D3EE" stroke-width="3"/>
          <text x="150" y="160" fill="#94a3b8" font-size="11" text-anchor="middle">Strike ($200) → BE ($205)</text>
          <rect x="332" y="8" width="300" height="164" rx="12" fill="rgba(245,158,11,0.08)" stroke="rgba(251,191,36,0.35)"/>
          <text x="348" y="34" fill="#FBBF24" font-size="14" font-weight="700">LONG PUT (${isEs ? "Bajista" : "Bearish"})</text>
          <line x1="352" y1="120" x2="612" y2="120" stroke="#475569" stroke-dasharray="3 3"/>
          <path d="M 356 50 L 476 142 L 596 142" fill="none" stroke="#FBBF24" stroke-width="3"/>
          <text x="476" y="160" fill="#94a3b8" font-size="11" text-anchor="middle">Strike ($200) → BE ($195)</text>
        </svg>
      `;
    }
    if (type === "iron_condor") {
      return `
        <svg viewBox="0 0 640 160" xmlns="http://www.w3.org/2000/svg">
          <line x1="30" y1="95" x2="610" y2="95" stroke="#475569" stroke-dasharray="4 4"/>
          <path d="M 40 135 L 150 135 L 220 42 L 420 42 L 490 135 L 600 135" fill="none" stroke="#22D3EE" stroke-width="3.2"/>
          <text x="320" y="30" fill="#10B981" font-size="12" font-weight="700" text-anchor="middle">${isEs ? "Zona de beneficio máximo (rango lateral)" : "Max Profit Range (Neutral Zone)"}</text>
          <text x="140" y="152" fill="#94a3b8" font-size="11" text-anchor="middle">Long Put / Short Put</text>
          <text x="500" y="152" fill="#94a3b8" font-size="11" text-anchor="middle">Short Call / Long Call</text>
        </svg>
      `;
    }
    if (type === "pre_expiry" || type === "time_decay") {
      return `
        <svg viewBox="0 0 640 160" xmlns="http://www.w3.org/2000/svg">
          <line x1="30" y1="100" x2="610" y2="100" stroke="#475569" stroke-dasharray="4 4"/>
          <path d="M 40 136 L 320 136 L 580 28" fill="none" stroke="#22D3EE" stroke-width="3"/>
          <path d="M 40 128 Q 270 112 580 22" fill="none" stroke="#FBBF24" stroke-width="2.5" stroke-dasharray="6 4"/>
          <text x="150" y="34" fill="#22D3EE" font-size="12" font-weight="700">━━ ${isEs ? "Al vencimiento (T = 0)" : "At Expiration (T = 0)"}</text>
          <text x="150" y="54" fill="#FBBF24" font-size="12" font-weight="700">- - ${isEs ? "Antes del vencimiento (Valor temporal + IV)" : "Pre-Expiration (Time Value + IV)"}</text>
        </svg>
      `;
    }
    return `
      <svg viewBox="0 0 640 120" xmlns="http://www.w3.org/2000/svg">
        <rect x="20" y="20" width="180" height="80" rx="10" fill="rgba(37,99,235,0.18)" stroke="#3B82F6"/>
        <text x="110" y="54" fill="#F8FAFC" font-size="13" font-weight="700" text-anchor="middle">${isEs ? "Valor Intrínseco" : "Intrinsic Value"}</text>
        <text x="110" y="74" fill="#22D3EE" font-size="11" text-anchor="middle">max(0, Spot - Strike)</text>
        <text x="220" y="65" fill="#FBBF24" font-size="22" font-weight="800" text-anchor="middle">+</text>
        <rect x="240" y="20" width="180" height="80" rx="10" fill="rgba(6,182,212,0.16)" stroke="#06B6D4"/>
        <text x="330" y="54" fill="#F8FAFC" font-size="13" font-weight="700" text-anchor="middle">${isEs ? "Valor Temporal" : "Time Value"}</text>
        <text x="330" y="74" fill="#94A3B8" font-size="11" text-anchor="middle">${isEs ? "DTE + Volatilidad" : "DTE + Volatility"}</text>
        <text x="440" y="65" fill="#FBBF24" font-size="22" font-weight="800" text-anchor="middle">=</text>
        <rect x="460" y="20" width="160" height="80" rx="10" fill="rgba(245,158,11,0.16)" stroke="#F59E0B"/>
        <text x="540" y="54" fill="#FBBF24" font-size="13" font-weight="700" text-anchor="middle">${isEs ? "Prima Total" : "Total Premium"}</text>
        <text x="540" y="74" fill="#F8FAFC" font-size="11" text-anchor="middle">× 100 / ${isEs ? "contrato" : "contract"}</text>
      </svg>
    `;
  }

  OA.Charts = { renderPayoffChart, renderLessonDiagram, attachInteractivity };
})(window.OA);
