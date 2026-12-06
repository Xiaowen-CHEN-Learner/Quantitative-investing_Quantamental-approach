# Quantamental investing research

I came to investing through accounting, audit and FP&A. I used to think a high VIX was a good reason to buy. When I tried that idea against different periods, the answer depended on the dates I chose. The SPY notebook below shows the rule I tested, down to the daily exposure.

## Research map

| Component | Start here |
| --- | --- |
| SPY/VIX experiment | [Reviewed notebook](VIX_for_Index_Strengthen/Historical_Version/VIX%20strategy%20on%20SPY_Index%20enhancement.ipynb) · [Extracted calculation script](VIX_for_Index_Strengthen/Historical_Version/spy_experiment.py) |
| Other index experiments | [Research idea](VIX_for_Index_Strengthen/My_Ideas.md) · [QQQ and DIA notebooks](VIX_for_Index_Strengthen/) |
| Market sentiment | [Overview](Market_Sentiment_Monitor/Readme.md) · [Notebook](Market_Sentiment_Monitor/Market%20Sentiment%20monitor.ipynb) |
| Portfolio record | [Dated report folder](Chen%27s%20Portfolio%20Performance/) |

The Market Extremes dashboard compares ETF returns with their benchmarks over 1, 3, 5, 10 and 20 years. Regional funds use VT. Sector, style and size funds use SPY. Select a fund to see how often it has led or lagged its benchmark by as much as it did in the saved historical snapshot. [Open the dashboard](https://xiaowen-chen-learner.github.io/Quantitative-investing_Quantamental-approach/) · [Dashboard files and local setup instructions](market-extremes-dashboard/).

## What the SPY test does

The rule sets SPY exposure to 1.9x whenever the VIX closes below 15 and to 1.0x on every other day. The code resets exposure daily. Even the variable called `short_position` holds a positive long position. The script applies each day's position to the next close-to-close return.

The October 3, 2026 review corrected a QQQ reference in the introduction, the buy/sell labels, the explanation of daily exposure and the chart. It kept the original calculations and parameters and moved them into the linked Python script. The [original notebook and cached outputs](archive/vix-spy-original-2026-10-03.ipynb) are available for comparison. The reviewed notebook starts with cleared outputs.

The reviewed script passed a Python syntax check. The review did not rerun the historical market data or cover the QQQ and DIA notebooks. The separate fixed-income project's synthetic bond example has its own test.

## Run the SPY notebook

The notebooks use Python and Jupyter. The original research notes refer to Yahoo Finance for market data and to local models for company analysis.

```bash
git clone https://github.com/Xiaowen-CHEN-Learner/Quantitative-investing_Quantamental-approach.git
cd Quantitative-investing_Quantamental-approach
python -m venv .venv
```

Activate with `source .venv/bin/activate` on macOS/Linux or `.venv\Scripts\Activate.ps1` in PowerShell. For the SPY example:

```bash
python -m pip install jupyterlab yfinance pandas numpy matplotlib
python -m jupyterlab
```

These packages cover the SPY example. Versions have not been pinned or tested together. Other notebooks have their own imports and may refer to local files.

Open the SPY notebook with `VIX_for_Index_Strengthen/Historical_Version` as the kernel's working directory and run its cell. From the repository root, you can also run `python VIX_for_Index_Strengthen/Historical_Version/spy_experiment.py`.

## Reading the results

The signal uses the closing VIX. Using it to trade at that same close assumes a price that may already have passed by the time the signal is known. Shifting the series by a day in code does not settle that execution question. The simulation also omits financing costs, fees and slippage. Check cash returns, the provider's column order, benchmark alignment and the starting value for drawdown before interpreting the results.

The date window moves with each run, and the provider can revise its data. Record retrieval dates, observation dates, package versions and any failed requests. Reproduction still needs a permitted sample dataset and tested dependencies. Out-of-sample performance is an open question. The sentiment notebook also contains large cached outputs worth preserving before trimming the file.

The personal portfolio report is an unaudited record. Historical results here have no independent performance verification and do not establish a target return or Sharpe ratio.

## Feedback and credits

For a calculation or data issue, include the notebook name, reproduction steps and the change you suggest. The October 2026 review of the documentation and code structure used AI assistance. Please keep proprietary models, credentials and restricted datasets out of issues and contributions.

[Xavier Chen on LinkedIn](https://www.linkedin.com/in/xiaowen-chen/) · [GitHub portfolio](https://github.com/Xiaowen-CHEN-Learner)

There is no project-wide license. Third-party data and documents retain their applicable rights and restrictions. For education only. This material is not investment advice.
