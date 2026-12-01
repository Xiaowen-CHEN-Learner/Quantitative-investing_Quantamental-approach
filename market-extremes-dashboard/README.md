# Market Extremes Dashboard

A standalone browser dashboard within the **Quantitative-investing_Quantamental-approach** repository. It complements (and does not replace) `Market_Sentiment_Monitor`.

## What it shows
- **1, 3, 5, 10, and 20-year** trailing ETF return, benchmark-relative return (percentage-point spread), and historical percentile of *rolling trailing* relative returns.
- **Sectors vs SPY**: 11 SPDR sector ETFs (some have shorter histories).
- **Regions vs VT**: U.S., developed, emerging, Europe, Pacific, Japan, China, India, Brazil.
- **Style vs SPY**: value, growth, momentum and low-volatility ETFs.
- **Size vs SPY**: small-cap, mid-cap and large-cap ETF proxies.
- **VIX**: last observation and percentile against *daily VIX levels* over the selected lookback.

**Important:** Relative return is a simple active-return spread; it is **not** regression alpha or risk-adjusted alpha. The dashboard intentionally does not call a long/short portfolio's spread an investable strategy return. Different betas, sector mixes, currencies, dividends, fees and risk levels can matter.

## Calculation

For an asset A and its benchmark B, using **adjusted closes**:

`R_A(t,k) = P_A(t) / P_A(t-k) - 1`

`Active(t,k) = 100 × [R_A(t,k) - R_B(t,k)]` (percentage points).

For each selected window k, recompute this metric at every historical month where *both* ETFs have complete endpoint prices for k years. Current percentile = `100 × count(Active(historical) ≤ Active(latest)) / number of valid windows`. Ties are counted at or below. Rolling windows overlap, so this percentile is descriptive, **not a statistical p-value**. 10th/90th percentiles are flagged as unusual, not as trading recommendations.

**VIX percentile** uses daily closing levels and is computed separately for the selected lookback. A high reading represents unusual implied volatility, not abnormal alpha.

## Data & limitations

- Prices from Yahoo Finance through `yfinance`. Adjusted ETF closing prices are a *total-return proxy*, not exact fund NAV or a guaranteed reinvested dividend index.
- Monthly sampling uses the **last daily observation of each calendar month**. The 20-year comparison applies only if the ETF and its benchmark have at least 20 years of common, usable records, plus sufficient rolling historical windows. Shorter history is explicitly excluded.
- **VT inception 2008**, so 20-year rolling region/VT comparisons will be unavailable until enough data exists. Other ETFs have varying launch dates.
- Survivorship, fund inception, overlapping observations, tracking error, currency exposure, changes in sector definitions and provider corrections affect interpretation.
- VIX is spot index data, not an ETF; no VIX investment return is calculated.
- Missing observations never silently become zero; the dashboard does not substitute fabricated market readings.
- Data refresh is daily on weekdays; market data may lag or be revised. The UTC snapshot timestamp is shown.

## Refresh / run locally

```bash
python -m pip install -r market-extremes-dashboard/requirements.txt
python market-extremes-dashboard/build_data.py
python -m http.server 8000
```

Open `http://localhost:8000/market-extremes-dashboard/` to view the site. Open `Actions → Refresh market extremes data → Run workflow` to refresh in GitHub.

## GitHub Pages

The workflow packages **market-extremes-dashboard/** as the Pages artifact and attempts to deploy it. In repository **Settings → Pages**, select **GitHub Actions** as the Build and deployment source if not already configured. After a successful deployment, the site is expected at:

`https://xiaowen-chen-learner.github.io/Quantitative-investing_Quantamental-approach/`

The source and data remain at `market-extremes-dashboard/` in the existing repository. Deploying to the repository's root Pages URL may supersede another Pages site on the same repo; check Pages configuration before enabling.

## Author

Quantamental research / market monitoring project. Educational analytics; not financial advice.
