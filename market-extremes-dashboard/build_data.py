#!/usr/bin/env python3
"""Generate the Market Extremes dashboard data snapshot from adjusted ETF prices."""
from __future__ import annotations
import json
import os
from datetime import datetime, timezone
from pathlib import Path
import pandas as pd
import yfinance as yf

HERE = Path(__file__).resolve().parent
ASSETS = [
    # Sector ETFs versus S&P 500 proxy
    ("XLB","Materials","Sectors","SPY"),("XLC","Communication Services","Sectors","SPY"),
    ("XLE","Energy","Sectors","SPY"),("XLF","Financials","Sectors","SPY"),
    ("XLI","Industrials","Sectors","SPY"),("XLK","Technology","Sectors","SPY"),
    ("XLP","Consumer Staples","Sectors","SPY"),("XLRE","Real Estate","Sectors","SPY"),
    ("XLU","Utilities","Sectors","SPY"),("XLV","Health Care","Sectors","SPY"),
    ("XLY","Consumer Discretionary","Sectors","SPY"),
    # Single-country and regional ETFs versus global equities
    ("VTI","United States","Regions","VT"),("VEA","Developed ex-US","Regions","VT"),
    ("VWO","Emerging Markets","Regions","VT"),("VGK","Europe","Regions","VT"),
    ("VPL","Pacific","Regions","VT"),("EWJ","Japan","Regions","VT"),
    ("FXI","China large-cap","Regions","VT"),("INDA","India","Regions","VT"),
    ("EWZ","Brazil","Regions","VT"),
    # Style ETFs; compare both with S&P 500 benchmark
    ("IWD","Russell 1000 Value","Style","SPY"),("IWF","Russell 1000 Growth","Style","SPY"),
    ("IVE","S&P 500 Value","Style","SPY"),("IVW","S&P 500 Growth","Style","SPY"),
    ("VTV","Vanguard Value","Style","SPY"),("VUG","Vanguard Growth","Style","SPY"),
    ("MTUM","Momentum Factor","Style","SPY"),("USMV","Minimum Volatility","Style","SPY"),
    # Size cohort; S&P 500 is large-cap reference
    ("IWM","Russell 2000 Small Cap","Size","SPY"),
    ("IJH","S&P MidCap 400","Size","SPY"),("IJR","S&P SmallCap 600","Size","SPY"),
    ("IWB","Russell 1000 Large Cap","Size","SPY"),("SPY","S&P 500","Size","SPY"),
]
TICKERS=sorted(set([a[0] for a in ASSETS]+[a[3] for a in ASSETS]+["^VIX"]))
def download(ticker: str) -> pd.Series:
    frame=yf.download(ticker,period="max",interval="1d",auto_adjust=True,progress=False,threads=False,timeout=30)
    if frame is None or frame.empty: raise ValueError("No prices returned")
    c=frame["Close"]
    if isinstance(c,pd.DataFrame):c=c.iloc[:,0]
    c=pd.to_numeric(c,errors="coerce").dropna()
    c.index=pd.to_datetime(c.index).tz_localize(None).normalize()
    c=c[~c.index.duplicated(keep="last")]
    return c[c>0]

def main():
    prices={};vix=[];errors={}
    for ticker in TICKERS:
        try:
            s=download(ticker)
            if ticker=="^VIX":
                vix=[[date.strftime("%Y-%m-%d"),round(float(value),3)] for date,value in s.items() if date>=pd.Timestamp.now().normalize()-pd.DateOffset(years=21)]
            else:
                monthly=s.resample("MS").last().dropna()
                monthly=monthly[monthly.index>=pd.Timestamp.now().normalize()-pd.DateOffset(years=42)]
                prices[ticker]=[[d.strftime("%Y-%m-%d"),round(float(v),5)] for d,v in monthly.items()]
            print(f"{ticker}: {len(s)} daily observations")
        except Exception as exc:
            errors[ticker]=str(exc)
            print(f"WARNING {ticker}: {exc}",flush=True)
    if not prices or not vix or "SPY" not in prices or "VT" not in prices:
        raise RuntimeError("Missing benchmark or VIX history: refusing to publish incomplete dataset")
    assets=[dict(ticker=t,name=n,category=c,benchmark=b) for t,n,c,b in ASSETS if t in prices and b in prices]
    payload={"updated":datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC"),"assets":assets,"prices":prices,"vix":vix,"errors":errors,"source":"Yahoo Finance via yfinance; ETFs adjusted close, VIX raw index close"}
    temporary=HERE/"data.json.tmp"
    temporary.write_text(json.dumps(payload,separators=(",",":")),encoding="utf-8")
    os.replace(temporary,HERE/"data.json")
    print(f"Wrote {len(assets)} assets; {len(vix)} VIX records; {len(errors)} download warnings")
if __name__=="__main__":main()
