// PolyMind — Polymarket AI Portfolio
// Uses real Polymarket data where available, falls back to curated signals

// ─── Polymarket market data ───────────────────────────────────────────────────
// These slugs map to real Polymarket markets.
// The app fetches live odds via the Polymarket public API (no key required).
// If the fetch fails (CORS, network), it falls back to the static fallback odds.

const MARKETS = [
  {
    id: 1,
    slug: "will-the-fed-cut-rates-in-2025",
    name: "Fed cuts rates in 2025",
    category: "macro",
    catLabel: "MACRO",
    fallbackOdds: 72,
    fallbackChange: +8,
    volume: "$4.2M",
    signals: ["TLT", "IEF", "XLU"],
    assets: [
      { name: "iShares 20+ Yr Treasury", ticker: "TLT", action: "BUY", alloc: 18 },
      { name: "Utilities Select SPDR",   ticker: "XLU", action: "BUY", alloc: 12 },
      { name: "ARK Innovation ETF",      ticker: "ARKK",action: "BUY", alloc: 8  }
    ]
  },
  {
    id: 2,
    slug: "us-recession-in-2025",
    name: "US recession in 2025",
    category: "macro",
    catLabel: "MACRO",
    fallbackOdds: 38,
    fallbackChange: -5,
    volume: "$8.1M",
    signals: ["GLD", "XLP", "cash"],
    assets: [
      { name: "SPDR Gold Shares",       ticker: "GLD", action: "BUY",  alloc: 10 },
      { name: "Consumer Staples ETF",   ticker: "XLP", action: "BUY",  alloc: 8  },
      { name: "S&P 500 ETF",            ticker: "SPY", action: "SELL", alloc: 5  }
    ]
  },
  {
    id: 3,
    slug: "will-brent-oil-exceed-90-in-2025",
    name: "Brent oil above $90 by Q3",
    category: "geo",
    catLabel: "GEOPOLITICAL",
    fallbackOdds: 55,
    fallbackChange: +12,
    volume: "$2.7M",
    signals: ["XLE", "XOM", "LMT"],
    assets: [
      { name: "Energy Select SPDR",  ticker: "XLE", action: "BUY",  alloc: 9 },
      { name: "Exxon Mobil",         ticker: "XOM", action: "BUY",  alloc: 6 },
      { name: "Lockheed Martin",     ticker: "LMT", action: "BUY",  alloc: 5 }
    ]
  },
  {
    id: 4,
    slug: "will-donald-trump-win-the-2024-presidential-election",
    name: "Trump wins 2024 election",
    category: "political",
    catLabel: "POLITICAL",
    fallbackOdds: 61,
    fallbackChange: +3,
    volume: "$22M",
    signals: ["XLF", "deregulation", "MCHI"],
    assets: [
      { name: "Financial Select SPDR", ticker: "XLF",  action: "BUY",  alloc: 11 },
      { name: "Arch Resources",        ticker: "ARCH", action: "HOLD", alloc: 4  },
      { name: "iShares MSCI China",    ticker: "MCHI", action: "SELL", alloc: 3  }
    ]
  },
  {
    id: 5,
    slug: "will-nvidia-remain-the-top-ai-chip-company-in-2025",
    name: "Nvidia stays #1 AI chip maker",
    category: "market",
    catLabel: "MARKETS",
    fallbackOdds: 83,
    fallbackChange: +2,
    volume: "$6.4M",
    signals: ["NVDA", "TSM", "SMH"],
    assets: [
      { name: "Nvidia",                  ticker: "NVDA", action: "BUY", alloc: 14 },
      { name: "TSMC",                    ticker: "TSM",  action: "BUY", alloc: 7  },
      { name: "VanEck Semiconductor",    ticker: "SMH",  action: "BUY", alloc: 6  }
    ]
  },
  {
    id: 6,
    slug: "will-bitcoin-reach-100000-in-2025",
    name: "Bitcoin above $100k by EOY",
    category: "market",
    catLabel: "MARKETS",
    fallbackOdds: 44,
    fallbackChange: +9,
    volume: "$11M",
    signals: ["IBIT", "MSTR", "COIN"],
    assets: [
      { name: "iShares Bitcoin Trust", ticker: "IBIT", action: "BUY",  alloc: 7 },
      { name: "MicroStrategy",         ticker: "MSTR", action: "HOLD", alloc: 4 },
      { name: "Coinbase",              ticker: "COIN", action: "HOLD", alloc: 3 }
    ]
  },
  {
    id: 7,
    slug: "will-china-invade-taiwan-in-2025",
    name: "China invades Taiwan in 2025",
    category: "geo",
    catLabel: "GEOPOLITICAL",
    fallbackOdds: 8,
    fallbackChange: -1,
    volume: "$3.3M",
    signals: ["RTX", "TSM risk", "RSHO"],
    assets: [
      { name: "Raytheon Technologies", ticker: "RTX",  action: "BUY",  alloc: 5 },
      { name: "TSMC",                  ticker: "TSM",  action: "SELL", alloc: 4 },
      { name: "iShares MSCI USA",      ticker: "IUSA", action: "BUY",  alloc: 3 }
    ]
  },
  {
    id: 8,
    slug: "will-sp-500-hit-all-time-high-in-q1-2025",
    name: "S&P 500 hits all-time high Q1",
    category: "market",
    catLabel: "MARKETS",
    fallbackOdds: 67,
    fallbackChange: +6,
    volume: "$5.8M",
    signals: ["SPY", "QQQ", "IWN"],
    assets: [
      { name: "S&P 500 ETF",      ticker: "SPY", action: "BUY",  alloc: 15 },
      { name: "Nasdaq 100 ETF",   ticker: "QQQ", action: "BUY",  alloc: 10 },
      { name: "Small Cap Value",  ticker: "IWN", action: "HOLD", alloc: 5  }
    ]
  }
];

// ─── State ────────────────────────────────────────────────────────────────────
let selectedMarkets = new Set([1, 3, 5, 8]);
let apiKey = localStorage.getItem("polymind_api_key") || "";
let liveOdds = {}; // populated from Polymarket API

// ─── Boot ─────────────────────────────────────────────────────────────────────
(async function init() {
  renderApiSection();
  await fetchLiveOdds();
  renderMarkets();
})();

// ─── API Key ──────────────────────────────────────────────────────────────────
function renderApiSection() {
  const section = document.getElementById("api-section");
  if (apiKey) {
    section.innerHTML = `
      <div class="api-card">
        <div class="api-connected">API key connected · sk-ant-...${apiKey.slice(-4)}</div>
        <div class="api-hint" style="margin-top:6px;cursor:pointer;color:var(--text-dim);" onclick="clearKey()">
          ✕ disconnect
        </div>
      </div>`;
  }
}

function saveKey() {
  const val = document.getElementById("api-key-input").value.trim();
  if (!val.startsWith("sk-ant-")) {
    alert("That doesn't look like an Anthropic API key. It should start with sk-ant-");
    return;
  }
  apiKey = val;
  localStorage.setItem("polymind_api_key", apiKey);
  renderApiSection();
}

function clearKey() {
  apiKey = "";
  localStorage.removeItem("polymind_api_key");
  location.reload();
}

// ─── Polymarket API ───────────────────────────────────────────────────────────
// Polymarket exposes a public REST API — no auth required.
// We try to fetch real probabilities for each market by slug.
// CORS Note: Polymarket's API does not allow browser-side CORS from arbitrary origins,
// so this will typically fall back to our curated static data.
// In a production version, you'd route this through a lightweight backend proxy (e.g. a Vercel edge function).

async function fetchLiveOdds() {
  const fetchPromises = MARKETS.map(async (market) => {
    try {
      const url = `https://gamma-api.polymarket.com/markets?slug=${market.slug}`;
      const res = await fetch(url, { signal: AbortSignal.timeout(4000) });
      if (!res.ok) return;
      const data = await res.json();
      if (data && data[0] && data[0].outcomePrices) {
        const prices = JSON.parse(data[0].outcomePrices);
        const yesPct = Math.round(parseFloat(prices[0]) * 100);
        liveOdds[market.id] = yesPct;
      }
    } catch (_) {
      // Silently fall back to static data
    }
  });
  await Promise.allSettled(fetchPromises);
}

function getOdds(market) {
  return liveOdds[market.id] !== undefined ? liveOdds[market.id] : market.fallbackOdds;
}

// ─── Render Markets ───────────────────────────────────────────────────────────
function renderMarkets() {
  const grid = document.getElementById("markets-grid");
  const catColors = { macro: "cat-macro", geo: "cat-geo", political: "cat-political", market: "cat-market" };
  const oddsColors = { macro: "#4da6ff", geo: "#ff4d4d", political: "#ffaa00", market: "#00cc88" };

  grid.innerHTML = MARKETS.map(m => {
    const odds = getOdds(m);
    const sel = selectedMarkets.has(m.id);
    const change = m.fallbackChange;
    const changeClass = change >= 0 ? "change-up" : "change-down";
    const changeStr = (change >= 0 ? "▲" : "▼") + " " + Math.abs(change) + "%";
    const barColor = oddsColors[m.category];
    const isLive = liveOdds[m.id] !== undefined;

    return `
      <div class="market-card${sel ? " selected" : ""}" onclick="toggleMarket(${m.id})">
        <div class="market-top">
          <div class="market-name">${m.name}${isLive ? ' <span style="font-size:9px;color:var(--green);font-family:var(--font-display)">LIVE</span>' : ""}</div>
          <span class="market-cat ${catColors[m.category]}">${m.catLabel}</span>
        </div>
        <div class="market-odds-row">
          <span class="market-odds" style="color:${barColor}">${odds}%</span>
          <span class="market-change ${changeClass}">${changeStr}</span>
        </div>
        <div class="market-bar-wrap">
          <div class="market-bar-fill" style="width:${odds}%;background:${barColor}"></div>
        </div>
        <div class="market-meta">
          <span class="market-vol">vol ${m.volume}</span>
          <div class="market-signals">
            ${m.signals.map(s => `<span class="signal-pill">${s}</span>`).join("")}
          </div>
        </div>
      </div>`;
  }).join("");

  document.getElementById("selected-count").textContent = selectedMarkets.size + " selected";
}

function toggleMarket(id) {
  if (selectedMarkets.has(id)) selectedMarkets.delete(id);
  else selectedMarkets.add(id);
  renderMarkets();
}

// ─── Generate Portfolio ───────────────────────────────────────────────────────
async function generatePortfolio() {
  if (!apiKey) {
    alert("Connect your Anthropic API key first.");
    return;
  }
  if (selectedMarkets.size === 0) {
    alert("Select at least one market signal.");
    return;
  }

  const btn = document.getElementById("gen-btn");
  const btnText = document.getElementById("gen-btn-text");
  btn.disabled = true;
  btnText.textContent = "Analyzing signals...";

  const portfolioSection = document.getElementById("portfolio-section");
  const output = document.getElementById("portfolio-output");
  portfolioSection.style.display = "block";
  portfolioSection.scrollIntoView({ behavior: "smooth", block: "start" });

  output.innerHTML = `
    <div class="loading-wrap">
      <div class="loading-line">PROCESSING ${selectedMarkets.size} MARKET SIGNALS</div>
      <div class="loading-bar-wrap"><div class="loading-bar"></div></div>
    </div>`;

  const selectedData = MARKETS.filter(m => selectedMarkets.has(m.id));

  const prompt = buildPrompt(selectedData);

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
        "anthropic-dangerous-direct-browser-access": "true"
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1200,
        messages: [{ role: "user", content: prompt }]
      })
    });

    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.error?.message || `API error ${response.status}`);
    }

    const data = await response.json();
    const text = data.content.map(b => b.text || "").join("");
    const clean = text.replace(/```json|```/g, "").trim();
    const parsed = JSON.parse(clean);

    renderPortfolio(parsed.positions, selectedData);
  } catch (e) {
    output.innerHTML = `<div class="error-card">ERROR · ${e.message}</div>`;
  }

  btn.disabled = false;
  btnText.textContent = "Regenerate Portfolio Thesis";
}

// ─── Prompt Builder ───────────────────────────────────────────────────────────
function buildPrompt(markets) {
  const signals = markets.map(m => {
    const odds = getOdds(m);
    return `- "${m.name}": ${odds}% probability (${m.fallbackChange >= 0 ? "+" : ""}${m.fallbackChange}% 24h), volume ${m.volume}. Exposed assets: ${m.assets.map(a => a.ticker).join(", ")}`;
  }).join("\n");

  return `You are a quantitative portfolio analyst. Your edge is using prediction market probabilities as forward-looking signals — where money is placed is more honest than news.

Based on these Polymarket signals, generate exactly 3 high-conviction portfolio positions. For each, write a 2-sentence investment thesis: sentence 1 connects the market signal to the trade rationale, sentence 2 names the key risk.

POLYMARKET SIGNALS:
${signals}

Respond ONLY in this JSON format (no markdown, no explanation, no preamble):
{
  "positions": [
    {
      "asset": "Full asset name",
      "ticker": "XXX",
      "action": "BUY",
      "allocation": 20,
      "confidence": 4,
      "thesis": "Two sentence thesis here.",
      "driven_by": "Exact market name from the signals above"
    }
  ]
}

Rules:
- action must be BUY, SELL, or HOLD
- allocations must sum to 100
- confidence is 1 to 5
- Return exactly 3 positions
- No text outside the JSON object`;
}

// ─── Render Portfolio ─────────────────────────────────────────────────────────
function renderPortfolio(positions, sourceMarkets) {
  const actionClass = { BUY: "action-buy", SELL: "action-sell", HOLD: "action-hold" };
  const total = positions.reduce((s, p) => s + p.allocation, 0);
  const avgConf = (positions.reduce((s, p) => s + p.confidence, 0) / positions.length).toFixed(1);
  const now = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  document.getElementById("portfolio-meta").textContent =
    `Generated ${now} · ${sourceMarkets.length} signals · avg confidence ${avgConf}/5`;

  document.getElementById("portfolio-output").innerHTML = positions.map(p => {
    const allocPct = Math.round((p.allocation / total) * 100);
    const stars = "★".repeat(p.confidence) + "☆".repeat(5 - p.confidence);

    return `
      <div class="portfolio-card">
        <div class="portfolio-top">
          <div class="asset-info">
            <div class="asset-name">${p.asset}</div>
            <div class="asset-ticker">${p.ticker}</div>
          </div>
          <div class="portfolio-right">
            <div class="conf-display">${stars}</div>
            <span class="action-pill ${actionClass[p.action] || "action-hold"}">${p.action}</span>
          </div>
        </div>

        <div class="portfolio-stats">
          <div class="stat">
            <div class="stat-label">ALLOCATION</div>
            <div class="stat-value">${allocPct}%</div>
            <div class="alloc-bar-wrap">
              <div class="alloc-bar" style="width:${allocPct}%"></div>
            </div>
          </div>
          <div class="stat">
            <div class="stat-label">CONFIDENCE</div>
            <div class="stat-value">${p.confidence}/5</div>
          </div>
          <div class="stat">
            <div class="stat-label">ACTION</div>
            <div class="stat-value">${p.action}</div>
          </div>
        </div>

        <div class="driven-by">SIGNAL → <span>${p.driven_by}</span></div>
        <div class="thesis">${p.thesis}</div>
      </div>`;
  }).join("");
}
