"use strict";
const PERIODS=[1,3,5,10,20], CATEGORIES=["All","Sectors","Regions","Style","Size"];
let DATA=null,windowYears=1,category="All",focus=null,ranking="extreme";
const $=id=>document.getElementById(id), pct=(v,d=1)=>v==null?"N/A":(v>=0?"+":"")+v.toFixed(d)+"%", num=(v,d=1)=>v==null?"N/A":v.toFixed(d);
function addMonths(date,months){let d=new Date(date+"T00:00:00Z");let y=d.getUTCFullYear(),m=d.getUTCMonth()+months;return new Date(Date.UTC(y+Math.floor(m/12),(m%12+12)%12,1)).toISOString().slice(0,7)}
function compute(asset,yrs){
 const a=DATA.prices[asset.ticker]||[],b=DATA.prices[asset.benchmark]||[];
 const map=new Map(b.map(p=>[p[0].slice(0,7),p[1]]));
 const paired=a.filter(p=>map.has(p[0].slice(0,7))).map(p=>({date:p[0],month:p[0].slice(0,7),price:p[1],base:map.get(p[0].slice(0,7))})).filter(p=>p.price>0&&p.base>0);
 const index=new Map(paired.map(p=>[p.month,p]));
 const rows=[];for(const p of paired){
   const prev=index.get(addMonths(p.date,-12*yrs));if(!prev)continue;
   const assetReturn=100*(p.price/prev.price-1),benchReturn=100*(p.base/prev.base-1);
   rows.push({date:p.date,active:assetReturn-benchReturn,assetReturn,benchReturn});
 }
 if(rows.length<12)return null;
 const latest=rows[rows.length-1],sorted=rows.map(p=>p.active).sort((a,b)=>a-b);
 const percentile=100*sorted.filter(x=>x<=latest.active+1e-9).length/sorted.length;
 return {...latest,percentile,samples:sorted.length,rows};
}
function vixStats(){if(!DATA)return null;const v=DATA.vix||[];if(!v.length)return null;const end=v[v.length-1],cut=new Date(end[0]+"T00:00:00Z");cut.setUTCFullYear(cut.getUTCFullYear()-windowYears);const hist=v.filter(p=>new Date(p[0]+"T00:00:00Z")>=cut);if(hist.length<30)return null;return {level:end[1],percentile:100*hist.filter(p=>p[1]<=end[1]).length/hist.length,count:hist.length,date:end[0]};}
function getRows(){if(!DATA)return[];return DATA.assets.filter(x=>category==="All"||x.category===category).map(a=>({...a,stats:compute(a,windowYears)})).filter(x=>x.stats);}
function sortedRows(){const r=getRows();r.sort((a,b)=>{let x=a.stats,y=b.stats;if(ranking==="high")return y.percentile-x.percentile;if(ranking==="low")return x.percentile-y.percentile;if(ranking==="return")return y.active-x.active;return Math.abs(y.percentile-50)-Math.abs(x.percentile-50)});return r}
function buildControls(){$("windows").innerHTML=PERIODS.map(y=>'<button data-year="'+y+'" class="'+(y===windowYears?"active":"")+'">'+y+'Y</button>').join("");document.querySelectorAll("#windows button").forEach(el=>el.addEventListener("click",()=>{windowYears=+el.dataset.year;render()}));$("categories").innerHTML=CATEGORIES.map(c=>'<button data-cat="'+c+'" class="'+(c===category?"active":"")+'">'+c+'</button>').join("");document.querySelectorAll("#categories button").forEach(el=>el.addEventListener("click",()=>{category=el.dataset.cat;focus=null;render()}));}
function render(){buildControls();if(!DATA)return;const all=getRows(),rows=sortedRows(),strong=all.filter(x=>x.stats.percentile>=90),weak=all.filter(x=>x.stats.percentile<=10);
 const leader=strong.sort((a,b)=>b.stats.percentile-a.stats.percentile||b.stats.active-a.stats.active)[0]||all.slice().sort((a,b)=>b.stats.percentile-a.stats.percentile)[0];
 const lag=weak.sort((a,b)=>a.stats.percentile-b.stats.percentile||a.stats.active-b.stats.active)[0]||all.slice().sort((a,b)=>a.stats.percentile-b.stats.percentile)[0];
 $("leader").textContent=leader?leader.ticker:"N/A";$("leader-note").textContent=leader?pct(leader.stats.active)+" vs "+leader.benchmark+" · "+num(leader.stats.percentile,0)+"th percentile":"Insufficient history";
 $("laggard").textContent=lag?lag.ticker:"N/A";$("laggard-note").textContent=lag?pct(lag.stats.active)+" vs "+lag.benchmark+" · "+num(lag.stats.percentile,0)+"th percentile":"Insufficient history";
 $("extreme-count").textContent=all.filter(x=>x.stats.percentile>=90||x.stats.percentile<=10).length+" / "+all.length;
 const v=vixStats();$("vix-value").textContent=v?num(v.level,2):"N/A";$("vix-note").textContent=v?num(v.percentile,0)+"th percentile · as of "+v.date:"Data unavailable";$("vix-percentile").textContent=v?num(v.percentile,0)+"th percentile":"N/A";$("vix-marker").style.left=v?Math.max(0,Math.min(99,v.percentile))+"%":"0%";$("vix-period").textContent=windowYears+"-year reference window";$("vix-interpretation").textContent=v?"Higher than or equal to "+num(v.percentile,1)+"% of the past "+v.count+" daily observations.":"No verified VIX data.";
 $("heat").replaceChildren();rows.slice(0,8).forEach(x=>{const s=x.stats,bt=document.createElement("button");bt.className="heat-cell";bt.innerHTML='<span class="ticker"></span><span class="pct"></span><small></small>';bt.querySelector(".ticker").textContent=x.ticker+" · "+x.category;bt.querySelector(".pct").textContent=num(s.percentile,0)+"th %ile";bt.querySelector(".pct").className="pct "+(s.percentile>=90?"positive":s.percentile<=10?"negative":"");bt.querySelector("small").textContent=pct(s.active)+" vs "+x.benchmark;bt.onclick=()=>{focus=x.ticker;renderChart(all);};$("heat").append(bt)});
 const choices=all.sort((a,b)=>a.ticker.localeCompare(b.ticker));if(!choices.some(x=>x.ticker===focus))focus=choices[0]?.ticker||null;$("ticker").replaceChildren();choices.forEach(x=>{const option=document.createElement("option");option.value=x.ticker;option.textContent=x.ticker+" — "+x.name;$("ticker").append(option)});$("ticker").value=focus||"";renderChart(choices);
 fillTable(rows);
}
function fillTable(rows){const q=$("search").value.trim().toLowerCase(),list=rows.filter(x=>(x.ticker+" "+x.name+" "+x.category+" "+x.benchmark).toLowerCase().includes(q));$("table").replaceChildren();if(!list.length){const tr=document.createElement("tr");tr.innerHTML='<td colspan="6" class="empty">No supported assets for this selection. Try a shorter lookback or a different filter.</td>';$("table").append(tr);return;}
 for(const x of list){const s=x.stats,tr=document.createElement("tr");tr.innerHTML='<td></td><td></td><td></td><td></td><td></td><td></td>';const t=tr.children;t[0].textContent=x.ticker+" · "+x.name;t[1].textContent=x.benchmark;t[2].textContent=pct(s.active);t[2].className=s.active>=0?"positive":"negative";t[3].textContent=num(s.percentile,0)+"th";t[3].className=s.percentile>=90?"positive":s.percentile<=10?"negative":"";t[4].textContent=pct(s.assetReturn);t[5].textContent=s.samples;tr.addEventListener("click",()=>{focus=x.ticker;renderChart(getRows());window.scrollTo({top:380,behavior:"smooth"})});tr.style.cursor="pointer";$("table").append(tr)}}
function renderChart(items){const x=items.find(x=>x.ticker===focus)||items[0];const svg=$("chart");svg.replaceChildren();if(!x){$("chart-title").textContent="No historical observations";$("chart-subtitle").textContent="";$("chart-hover").textContent="";return;}const r=x.stats.rows,w=720,h=330,left=54,right=18,top=20,bottom=40,low=Math.min(0,...r.map(p=>p.active)),high=Math.max(0,...r.map(p=>p.active));let range=high-low;if(range<1)range=1;const yVal=v=>top+(high-v)/range*(h-top-bottom),xVal=i=>left+i/Math.max(1,r.length-1)*(w-left-right);
 const add=(tag,attrs,text)=>{let el=document.createElementNS("http://www.w3.org/2000/svg",tag);Object.entries(attrs).forEach(([k,v])=>el.setAttribute(k,String(v)));if(text!=null)el.textContent=text;svg.appendChild(el);return el};
 for(let i=0;i<=4;i++){const val=low+(high-low)*i/4,y=yVal(val);add("line",{x1:left,y1:y,x2:w-right,y2:y,stroke:"#314057","stroke-dasharray":"3 5"});add("text",{x:left-10,y:y+4,fill:"#92a4bb","font-size":12,"text-anchor":"end"},val.toFixed(0)+"%")}
 add("line",{x1:left,y1:yVal(0),x2:w-right,y2:yVal(0),stroke:"#80adf0","stroke-width":1.5});
 for(let i=0;i<5;i++){const k=Math.round(i*(r.length-1)/4);add("text",{x:xVal(k),y:h-12,fill:"#92a4bb","font-size":12,"text-anchor":i===0?"start":i===4?"end":"middle"},r[k].date.slice(0,7))}
 const points=r.map((p,i)=>xVal(i)+","+yVal(p.active)).join(" ");add("polyline",{points,fill:"none",stroke:"#65e0b6","stroke-width":3,"stroke-linecap":"round","stroke-linejoin":"round"});
 const cursor=add("circle",{cx:xVal(r.length-1),cy:yVal(r[r.length-1].active),r:5,fill:"#65e0b6",stroke:"#12202d","stroke-width":2});
 add("rect",{x:left,y:top,width:w-left-right,height:h-top-bottom,fill:"transparent",tabindex:0}).addEventListener("mousemove",e=>{const box=svg.getBoundingClientRect(),px=(e.clientX-box.left)/box.width*w,k=Math.max(0,Math.min(r.length-1,Math.round((px-left)/(w-left-right)*(r.length-1))));cursor.setAttribute("cx",xVal(k));cursor.setAttribute("cy",yVal(r[k].active));$("chart-hover").textContent=r[k].date.slice(0,7)+" · "+x.ticker+" "+pct(r[k].active)+" vs "+x.benchmark+" · asset return "+pct(r[k].assetReturn)});
 const last=r[r.length-1];$("chart-title").textContent=x.name+" ("+x.ticker+")";$("chart-subtitle").textContent=windowYears+"Y trailing active return vs "+x.benchmark+" · "+last.date.slice(0,7)+" · "+pct(last.active)+" · "+num(x.stats.percentile,0)+"th percentile";$("chart-hover").textContent=last.date.slice(0,7)+" · "+pct(last.active)+" relative to "+x.benchmark;
}
$("ticker").addEventListener("change",e=>{focus=e.target.value;renderChart(getRows())});$("ranking").addEventListener("change",e=>{ranking=e.target.value;render()});$("search").addEventListener("input",()=>{if(DATA)fillTable(sortedRows())});
async function loadSnapshot() {
  try {
    const response = await fetch("./data.json");
    if (!response.ok) throw new Error("Snapshot request failed");
    const snapshot = await response.json();
    if (!snapshot.prices || !Array.isArray(snapshot.assets)) throw new Error("Invalid snapshot");
    DATA = snapshot;
    $("status").textContent = "Snapshot saved " + snapshot.updated;
    render();
  } catch {
    $("status").textContent = "Snapshot unavailable";
    $("table").innerHTML = '<tr><td colspan="6" class="empty">The saved market data could not be loaded.</td></tr>';
    $("chart-hover").textContent = "";
    buildControls();
  }
}
loadSnapshot();
