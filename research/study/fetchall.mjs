import fs from "node:fs";
const U=JSON.parse(fs.readFileSync("universe-all.json","utf8"));
const list=[...U.map(r=>r.c+".AX"),"^AXSO"]; let ok=0,bad=0;
const one=async s=>{ const f=`barsall/${s}.json`; if(fs.existsSync(f)) return;
  try{ const r=await fetch(`https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(s)}?period1=1104537600&period2=1798070400&interval=1d`,{headers:{"user-agent":"Mozilla/5.0"}}); const j=await r.json(); const x=j.chart.result[0], q=x.indicators.quote[0];
    const fmt=new Intl.DateTimeFormat("en-CA",{timeZone:"Australia/Sydney",year:"numeric",month:"2-digit",day:"2-digit"});
    const b=[]; (x.timestamp||[]).forEach((t,i)=>{const c=q.close[i]; if(!(c>0)||!Number.isFinite(q.high[i])||!Number.isFinite(q.low[i])) return; const d=fmt.format(new Date(t*1000)); const o={date:d,open:q.open[i],high:q.high[i],low:q.low[i],close:c,volume:q.volume[i]||0}; if(b.length&&b.at(-1).date===d) b[b.length-1]=o; else b.push(o);});
    fs.writeFileSync(f,JSON.stringify(b)); ok++; }catch(e){ bad++; fs.writeFileSync(f,"[]"); } };
for(let i=0;i<list.length;i+=6){ await Promise.all(list.slice(i,i+6).map(one)); await new Promise(r=>setTimeout(r,150)); if(i%300===0) console.log(i,ok,bad); }
console.log("done",ok,bad);
