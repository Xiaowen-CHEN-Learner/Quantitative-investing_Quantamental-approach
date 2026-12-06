# Market Extremes dashboard

The dashboard reads a saved historical snapshot from `data.json`. Pick a fund and a horizon. If a regional ETF has trailed VT over three years, the dashboard shows the size of the gap and how it ranks against earlier three-year gaps for that pair. The separate `Market_Sentiment_Monitor` notebook covers stock and portfolio sentiment.

## What you can compare

| Group | Benchmark | Coverage |
| --- | --- | --- |
| Sectors | SPY | 11 SPDR sector ETFs |
| Regions | VT | US, developed ex-US, emerging markets, Europe, Pacific, Japan, China, India and Brazil |
| Styles | SPY | Value, growth, momentum and low volatility |
| Company sizes | SPY | Small-, mid- and large-cap funds |

Choose 1, 3, 5, 10 or 20 years. Each row shows the fund's trailing return, the difference from its benchmark in percentage points, and the percentile of that difference. The spread is a simple subtraction. It does not adjust for beta, sector mix, currency, dividends, fees or other differences in risk. It does not measure the return on a funded long/short strategy.

## How the percentile works

For an asset A and its benchmark B, using **adjusted closes**:

`R_A(t,k) = P_A(t) / P_A(t-k) - 1`

`Active(t,k) = 100 × [R_A(t,k) - R_B(t,k)]` (percentage points).

For a three-year window, for example, take the last price observation in each calendar month and compare it with the observation 36 months earlier for both ETFs. Repeat for every month with prices at both ends for both funds. The percentile is `100 × count(Active(historical) ≤ Active(latest)) / number of valid windows`. Ties count. The app needs at least 12 valid windows to rank an ETF.

A reading at or below the 10th percentile or at or above the 90th flags a historically unusual spread. The rolling windows overlap, so the percentile is descriptive. It supplies neither a statistical p-value nor a buy or sell signal.

VIX uses a different comparison. Its percentile ranks the latest daily closing level against daily VIX closes during the chosen period. It measures how unusual the volatility level is and does not calculate an investment return.

## Prices and coverage

Yahoo Finance supplies the prices through `yfinance`. Adjusted ETF closes approximate total returns and can differ from fund NAV or a dividend-reinvestment index. The header shows when the snapshot was saved in UTC. ETF chart labels identify the observation month, which can include a partial final month. The VIX card shows the date of the closing observation.

Both funds need usable prices across the full horizon and enough overlapping windows to rank. VT launched in 2008, so its regional comparisons need more time to build a 20-year history. Missing prices stay missing. Fund inception, survivorship, tracking error, currency exposure and changes in sector definitions also affect comparisons.

## View the saved snapshot locally

```bash
python -m http.server 8000
```

Run the command from the repository root, then open `http://localhost:8000/market-extremes-dashboard/`. The filters and rankings use the bundled data. The optional `build_data.py` script and its `requirements.txt` are available for manually preparing a replacement snapshot.

## Published dashboard

[Open the Market Extremes dashboard](https://xiaowen-chen-learner.github.io/Quantitative-investing_Quantamental-approach/).

When the site files or publishing workflow change on `main`, GitHub Pages publishes the committed HTML, JavaScript and JSON. You can also publish the same files manually from [the publishing workflow](https://github.com/Xiaowen-CHEN-Learner/Quantitative-investing_Quantamental-approach/actions/workflows/market-extremes.yml).

For educational use. This dashboard is not financial advice.
