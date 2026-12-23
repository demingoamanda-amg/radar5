import fs from "node:fs";
const syms = JSON.parse(fs.readFileSync("../universe.json","utf8")).symbols
  .concat(JSON.parse(fs.readFileSync("../universe-uranium-asx.json","utf8")).symbols, ["CXL.AX"],
  ["^AXJO","^AXSO","^AXMJ","GC=F","SI=F","HG=F","CL=F","URA","LIT","TIO=F","ALI=F","PL=F"]);
const bad=[];
for (const s of syms) {
  const f = `bars/${s}.json`; if (fs.existsSync(f)) continue;
  try {
    const r = await fetch(`https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(s)}?range=10y&interval=1d`, {headers:{"user-agent":"Mozilla/5.0"}});
    const j = await r.json(); const x = j.chart.result[0], q = x.indicators.quote[0];
    const fmt = new Intl.DateTimeFormat("en-CA",{timeZone:x.meta.exchangeTimezoneName,year:"numeric",month:"2-digit",day:"2-digit"});
    const b=[]; x.timestamp.forEach((t,i)=>{ const c=q.close[i]; if(!(c>0)||!Number.isFinite(q.high[i])) return; const d=fmt.format(new Date(t*1000)); const o={date:d,open:q.open[i],high:q.high[i],low:q.low[i],close:c,volume:q.volume[i]||0}; if(b.length&&b.at(-1).date===d) b[b.length-1]=o; else b.push(o);});
    fs.writeFileSync(f, JSON.stringify(b)); console.log(s, b.length, b[0].date);
  } catch(e){ bad.push(s+" "+e.message); }
  await new Promise(r=>setTimeout(r,250));
}
console.log("bad", bad);
