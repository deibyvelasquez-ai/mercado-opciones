window.OA = window.OA || {};

(function (OA) {
  function normPDF(x) {
    return Math.exp(-0.5 * x * x) / Math.sqrt(2 * Math.PI);
  }

  // Abramowitz & Stegun approximation for standard normal CDF
  function normCDF(x) {
    const t = 1 / (1 + 0.2316419 * Math.abs(x));
    const d = 0.3989422804014327 * Math.exp((-x * x) / 2);
    const p =
      d *
      t *
      (0.31938153 +
        t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
    return x > 0 ? 1 - p : p;
  }

  /**
   * Educational Black-Scholes pricing (European, r=0.04 default)
   * Used strictly to distinguish pre-expiration estimated value vs expiration payoff.
   */
  function bsPrice({ spot, strike, dte, iv, type = "CALL", r = 0.04 }) {
    const T = Math.max(dte, 0) / 365;
    const sigma = Math.max(iv, 0.01);
    if (T <= 0.0001) {
      return type === "CALL" ? Math.max(0, spot - strike) : Math.max(0, strike - spot);
    }
    const sqrtT = Math.sqrt(T);
    const d1 = (Math.log(spot / strike) + (r + 0.5 * sigma * sigma) * T) / (sigma * sqrtT);
    const d2 = d1 - sigma * sqrtT;
    if (type === "CALL") {
      return spot * normCDF(d1) - strike * Math.exp(-r * T) * normCDF(d2);
    }
    return strike * Math.exp(-r * T) * normCDF(-d2) - spot * normCDF(-d1);
  }

  function bsGreeks({ spot, strike, dte, iv, type = "CALL", r = 0.04 }) {
    const T = Math.max(dte, 1) / 365;
    const sigma = Math.max(iv, 0.01);
    const sqrtT = Math.sqrt(T);
    const d1 = (Math.log(spot / strike) + (r + 0.5 * sigma * sigma) * T) / (sigma * sqrtT);
    const d2 = d1 - sigma * sqrtT;
    const pdf = normPDF(d1);

    const delta = type === "CALL" ? normCDF(d1) : normCDF(d1) - 1;
    const gamma = pdf / (spot * sigma * sqrtT);
    const vega = (spot * pdf * sqrtT) / 100; // per 1% IV move
    const thetaAnnual =
      type === "CALL"
        ? -(spot * pdf * sigma) / (2 * sqrtT) - r * strike * Math.exp(-r * T) * normCDF(d2)
        : -(spot * pdf * sigma) / (2 * sqrtT) + r * strike * Math.exp(-r * T) * normCDF(-d2);
    const theta = thetaAnnual / 365;

    return { delta, gamma, theta, vega };
  }

  function singleLegExpirationPnl({ type, side, strike, premium, contracts = 1, spotAtExpiry }) {
    const mult = 100 * contracts;
    const intrinsic =
      type === "CALL" ? Math.max(0, spotAtExpiry - strike) : Math.max(0, strike - spotAtExpiry);
    const perShare = side === "BUY" ? intrinsic - premium : premium - intrinsic;
    return perShare * mult;
  }

  function singleLegPreExpiryPnl({ type, side, strike, entryPremium, contracts = 1, spot, dte, iv }) {
    const mult = 100 * contracts;
    const theo = bsPrice({ spot, strike, dte, iv, type });
    const perShare = side === "BUY" ? theo - entryPremium : entryPremium - theo;
    return perShare * mult;
  }

  // Strategy Presets for Strategy Lab
  const STRATEGY_PRESETS = {
    long_call: {
      id: "long_call",
      name_es: "Compra de Call (Long Call)",
      name_en: "Long Call",
      desc_es: "Visión alcista con pérdida máxima limitada a la prima pagada y beneficio potencial ilimitado.",
      desc_en: "Bullish directional view with risk capped at the premium paid and uncapped upside.",
      buildLegs: (spot) => {
        const k = Math.round(spot);
        return [{ kind: "OPTION", type: "CALL", side: "BUY", strike: k, premium: +(spot * 0.032).toFixed(2), contracts: 1 }];
      }
    },
    long_put: {
      id: "long_put",
      name_es: "Compra de Put (Long Put)",
      name_en: "Long Put",
      desc_es: "Visión bajista o cobertura; ganancia si el subyacente cae por debajo del punto de equilibrio.",
      desc_en: "Bearish or protective position; profits when the underlying drops below break-even.",
      buildLegs: (spot) => {
        const k = Math.round(spot);
        return [{ kind: "OPTION", type: "PUT", side: "BUY", strike: k, premium: +(spot * 0.03).toFixed(2), contracts: 1 }];
      }
    },
    covered_call: {
      id: "covered_call",
      name_es: "Call Cubierta (Covered Call)",
      name_en: "Covered Call",
      desc_es: "100 acciones en cartera + venta de 1 Call OTM para generar ingreso por prima con techo de subida.",
      desc_en: "100 underlying shares + 1 short OTM Call to earn premium income with capped upside.",
      buildLegs: (spot) => {
        const k = Math.round(spot * 1.05);
        return [
          { kind: "STOCK", side: "BUY", entryPrice: spot, shares: 100 },
          { kind: "OPTION", type: "CALL", side: "SELL", strike: k, premium: +(spot * 0.022).toFixed(2), contracts: 1 }
        ];
      }
    },
    cash_secured_put: {
      id: "cash_secured_put",
      name_es: "Put Asegurada con Efectivo (Cash-Secured Put)",
      name_en: "Cash-Secured Put",
      desc_es: "Venta de Put respaldada por efectivo para cobrar prima o adquirir el activo con descuento.",
      desc_en: "Short Put backed by cash to collect premium or potentially acquire shares at a discount.",
      buildLegs: (spot) => {
        const k = Math.round(spot * 0.95);
        return [{ kind: "OPTION", type: "PUT", side: "SELL", strike: k, premium: +(spot * 0.021).toFixed(2), contracts: 1 }];
      }
    },
    bull_call_spread: {
      id: "bull_call_spread",
      name_es: "Bull Call Spread",
      name_en: "Bull Call Spread",
      desc_es: "Compra Call strike bajo + venta Call strike alto. Reduce el coste de la prima con beneficio acotado.",
      desc_en: "Long lower-strike Call + short higher-strike Call. Reduces net cost with defined max reward.",
      buildLegs: (spot) => {
        const k1 = Math.round(spot * 0.98);
        const k2 = Math.round(spot * 1.05);
        return [
          { kind: "OPTION", type: "CALL", side: "BUY", strike: k1, premium: +(spot * 0.042).toFixed(2), contracts: 1 },
          { kind: "OPTION", type: "CALL", side: "SELL", strike: k2, premium: +(spot * 0.017).toFixed(2), contracts: 1 }
        ];
      }
    },
    bear_put_spread: {
      id: "bear_put_spread",
      name_es: "Bear Put Spread",
      name_en: "Bear Put Spread",
      desc_es: "Compra Put strike alto + venta Put strike bajo. Estrategia bajista de riesgo y beneficio definidos.",
      desc_en: "Long higher-strike Put + short lower-strike Put. Defined-risk bearish vertical spread.",
      buildLegs: (spot) => {
        const kHigh = Math.round(spot * 1.02);
        const kLow = Math.round(spot * 0.95);
        return [
          { kind: "OPTION", type: "PUT", side: "BUY", strike: kHigh, premium: +(spot * 0.04).toFixed(2), contracts: 1 },
          { kind: "OPTION", type: "PUT", side: "SELL", strike: kLow, premium: +(spot * 0.016).toFixed(2), contracts: 1 }
        ];
      }
    },
    long_straddle: {
      id: "long_straddle",
      name_es: "Cono Comprado (Long Straddle)",
      name_en: "Long Straddle",
      desc_es: "Compra Call + Put mismo strike. Busca un movimiento fuerte del precio en cualquier dirección.",
      desc_en: "Long ATM Call + Long ATM Put. Profits from a large price move in either direction.",
      buildLegs: (spot) => {
        const k = Math.round(spot);
        return [
          { kind: "OPTION", type: "CALL", side: "BUY", strike: k, premium: +(spot * 0.032).toFixed(2), contracts: 1 },
          { kind: "OPTION", type: "PUT", side: "BUY", strike: k, premium: +(spot * 0.03).toFixed(2), contracts: 1 }
        ];
      }
    },
    iron_condor: {
      id: "iron_condor",
      name_es: "Iron Condor",
      name_en: "Iron Condor",
      desc_es: "Bull Put Spread + Bear Call Spread. Gana si el activo permanece en un rango lateral.",
      desc_en: "Short Put Spread + Short Call Spread. Profits when the underlying stays within a range.",
      buildLegs: (spot) => {
        const pLong = Math.round(spot * 0.9);
        const pShort = Math.round(spot * 0.95);
        const cShort = Math.round(spot * 1.05);
        const cLong = Math.round(spot * 1.1);
        return [
          { kind: "OPTION", type: "PUT", side: "BUY", strike: pLong, premium: +(spot * 0.008).toFixed(2), contracts: 1 },
          { kind: "OPTION", type: "PUT", side: "SELL", strike: pShort, premium: +(spot * 0.02).toFixed(2), contracts: 1 },
          { kind: "OPTION", type: "CALL", side: "SELL", strike: cShort, premium: +(spot * 0.021).toFixed(2), contracts: 1 },
          { kind: "OPTION", type: "CALL", side: "BUY", strike: cLong, premium: +(spot * 0.009).toFixed(2), contracts: 1 }
        ];
      }
    }
  };

  function evaluateStrategyAtSpot(legs, price, { dte = 30, iv = 0.28, atExpiry = true } = {}) {
    let total = 0;
    for (const leg of legs) {
      if (leg.kind === "STOCK") {
        const mult = leg.side === "BUY" ? 1 : -1;
        total += mult * (price - leg.entryPrice) * (leg.shares || 100);
      } else if (atExpiry) {
        total += singleLegExpirationPnl({
          type: leg.type,
          side: leg.side,
          strike: leg.strike,
          premium: leg.premium,
          contracts: leg.contracts || 1,
          spotAtExpiry: price
        });
      } else {
        total += singleLegPreExpiryPnl({
          type: leg.type,
          side: leg.side,
          strike: leg.strike,
          entryPremium: leg.premium,
          contracts: leg.contracts || 1,
          spot: price,
          dte,
          iv
        });
      }
    }
    return total;
  }

  function analyzeStrategy(legs, spot, { dte = 30, iv = 0.28 } = {}) {
    const minP = Math.max(1, Math.floor(spot * 0.72));
    const maxP = Math.ceil(spot * 1.28);
    const steps = 140;
    const step = (maxP - minP) / steps;

    const points = [];
    for (let i = 0; i <= steps; i++) {
      const p = +(minP + i * step).toFixed(2);
      const expPnl = evaluateStrategyAtSpot(legs, p, { atExpiry: true });
      const prePnl = evaluateStrategyAtSpot(legs, p, { atExpiry: false, dte, iv });
      points.push({ price: p, expiry: expPnl, preExpiry: prePnl });
    }

    // Net option cashflow (positive = credit, negative = debit)
    let netCashflow = 0;
    for (const leg of legs) {
      if (leg.kind === "OPTION") {
        const sign = leg.side === "SELL" ? 1 : -1;
        netCashflow += sign * leg.premium * 100 * (leg.contracts || 1);
      }
    }

    // Break-evens where expiry curve crosses 0
    const breakevens = [];
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1];
      const b = points[i];
      if ((a.expiry <= 0 && b.expiry > 0) || (a.expiry >= 0 && b.expiry < 0)) {
        const t = Math.abs(a.expiry) / (Math.abs(a.expiry) + Math.abs(b.expiry) || 1);
        breakevens.push(+(a.price + t * (b.price - a.price)).toFixed(2));
      }
    }

    const expiryVals = points.map((p) => p.expiry);
    const maxSample = Math.max(...expiryVals);
    const minSample = Math.min(...expiryVals);

    // Check far upside slope (e.g., Long Call or Covered Call vs Naked Call)
    const farHigh1 = evaluateStrategyAtSpot(legs, spot * 3, { atExpiry: true });
    const farHigh2 = evaluateStrategyAtSpot(legs, spot * 4, { atExpiry: true });
    const upsideUnlimited = farHigh2 - farHigh1 > 1;
    const upsideUncappedLoss = farHigh2 - farHigh1 < -1;

    return {
      points,
      netCashflow: +netCashflow.toFixed(2),
      breakevens,
      maxProfit: upsideUnlimited ? Infinity : +maxSample.toFixed(2),
      maxLoss: upsideUncappedLoss ? -Infinity : +minSample.toFixed(2)
    };
  }

  function computeStrategyGreeks(legs, spot, { dte = 30, iv = 0.28 } = {}) {
    let delta = 0;
    let gamma = 0;
    let theta = 0;
    let vega = 0;

    for (const leg of legs) {
      if (leg.kind === "STOCK") {
        const sign = leg.side === "BUY" ? 1 : -1;
        delta += sign * (leg.shares || 100);
        continue;
      }
      const qty = (leg.contracts || 1) * 100 * (leg.side === "BUY" ? 1 : -1);
      const g = bsGreeks({ spot, strike: leg.strike, dte, iv, type: leg.type });
      delta += g.delta * qty;
      gamma += g.gamma * qty;
      theta += g.theta * qty;
      vega += g.vega * qty;
    }

    return {
      delta: +delta.toFixed(2),
      gamma: +gamma.toFixed(3),
      theta: +theta.toFixed(2),
      vega: +vega.toFixed(2)
    };
  }

  function generateDemoChain({ spot, dte = 30, iv = 0.28 }) {
    const step = spot >= 300 ? 10 : spot >= 120 ? 5 : 2.5;
    const center = Math.round(spot / step) * step;
    const rows = [];
    for (let i = -3; i <= 3; i++) {
      const strike = +(center + i * step).toFixed(2);
      const callTheo = +bsPrice({ spot, strike, dte, iv, type: "CALL" }).toFixed(2);
      const putTheo = +bsPrice({ spot, strike, dte, iv, type: "PUT" }).toFixed(2);
      const callG = bsGreeks({ spot, strike, dte, iv, type: "CALL" });
      const putG = bsGreeks({ spot, strike, dte, iv, type: "PUT" });
      const callMoneyness = spot > strike + 0.01 ? "ITM" : Math.abs(spot - strike) < step * 0.4 ? "ATM" : "OTM";
      const putMoneyness = spot < strike - 0.01 ? "ITM" : Math.abs(spot - strike) < step * 0.4 ? "ATM" : "OTM";

      rows.push({
        strike,
        call: {
          premium: Math.max(0.05, callTheo),
          delta: +callG.delta.toFixed(2),
          theta: +callG.theta.toFixed(2),
          vega: +callG.vega.toFixed(2),
          moneyness: callMoneyness
        },
        put: {
          premium: Math.max(0.05, putTheo),
          delta: +putG.delta.toFixed(2),
          theta: +putG.theta.toFixed(2),
          vega: +putG.vega.toFixed(2),
          moneyness: putMoneyness
        }
      });
    }
    return rows;
  }

  OA.Math = {
    bsPrice,
    bsGreeks,
    singleLegExpirationPnl,
    singleLegPreExpiryPnl,
    STRATEGY_PRESETS,
    evaluateStrategyAtSpot,
    analyzeStrategy,
    computeStrategyGreeks,
    generateDemoChain
  };
})(window.OA);
