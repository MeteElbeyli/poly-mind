# PolyMind — Polymarket AI Portfolio

Built this during my time in finance after realizing the truth is where the money is — not in journalism. This tool pulls live Polymarket prediction market bets and uses AI to generate a customized stock portfolio based on where people are actually putting their money on the line. The best kind of hedge is knowing what the crowd is willing to bet, not just what they're willing to say.

 
Polymarket bets reflect real capital at risk on real outcomes, a higher-quality signal than news headlines. This app ingests those probability signals and uses Claude (Anthropic) to generate investment theses for your portfolio.
"Money is more honest than headlines" 
- as you can see i enjoyed my one-liners more than the project 
![PolyMind Screenshot](screenshot.png)

---

## How it works

1. **Fetches live Polymarket odds** — pulls real-time probabilities from Polymarket's public API across macro, geopolitical, political, and market categories
2. **You select your signals** — toggle which prediction markets to include in your thesis
3. **Claude generates the thesis** — sends your selected signals to the Anthropic API, which returns 3 high-conviction portfolio positions, each with allocation %, confidence rating, and a 2-sentence investment rationale

---

## Getting started

### 1. Clone the repo
```bash
git clone https://github.com/yourusername/polymind.git
cd polymind
```

### 2. Open in browser
This is a pure frontend app — no build step, no server required.

```bash
open index.html
# or just double-click index.html
```

### 3. Connect your Anthropic API key
Get a key at [console.anthropic.com](https://console.anthropic.com). Paste it into the input at the top of the app. It's stored only in your browser's localStorage — never sent anywhere except `api.anthropic.com`.

### 4. Select markets and generate
Toggle the prediction markets you want to include, then hit **Generate AI Portfolio Thesis**.

---

## Files

```
polymind/
├── index.html   # App shell and structure
├── style.css    # Dark terminal aesthetic
├── app.js       # Polymarket API + Anthropic API + portfolio logic
└── README.md
```

---

## Notes on the Polymarket API

Polymarket exposes a public REST API (no auth required). The app attempts to fetch live odds for each market by slug. Due to browser CORS restrictions, this may fall back to curated static data. In a production version, route the Polymarket fetch through a lightweight backend proxy (e.g. a Vercel edge function).

---

## Tech stack

- Vanilla HTML / CSS / JS — no framework, no build step
- [Polymarket Gamma API](https://gamma-api.polymarket.com) — public prediction market data
- [Anthropic Claude API](https://docs.anthropic.com) — investment thesis generation

---

## Roadmap ideas

- [ ] Backend proxy to get real live Polymarket odds in the browser
- [ ] Historical backtest: how would these theses have performed?
- [ ] Portfolio tracker: mark positions and track P&L over time
- [ ] More markets: earnings, sports, weather derivatives

---

## Disclaimer

This is a personal project for educational and interview purposes. Nothing here is financial advice.
