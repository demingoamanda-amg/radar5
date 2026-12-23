import fs from "node:fs";
const U=JSON.parse(fs.readFileSync("universe-all.json","utf8")); let ok=0,ev=0;
const list=U.map(r=>r.c+".AX").filter(s=>{try{return JSON.parse(fs.readFileSync(`barsall/${s}.json`)).length>300}catch{return false}});
const one=async s=>{ const f=`splits/${s}.json`; if(fs.existsSync(f)) return; try{ const r=await fetch(`https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(s)}?period1=1104537600&period2=1798070400&interval=1mo&events=split`,{headers:{"user-agent":"Mozilla/5.0"}}); const j=await r.json(); const e=j.chart.result[0].events?.splits||{}; const arr=Object.values(e).map(x=>({t:x.date,num:x.numerator,den:x.denominator})); fs.writeFileSync(f,JSON.stringify(arr)); ok++; ev+=arr.length; }catch{ fs.writeFileSync(f,"[]"); } };
for(let i=0;i<list.length;i+=6){ await Promise.all(list.slice(i,i+6).map(one)); await new Promise(r=>setTimeout(r,120)); }
console.log("stocks",list.length,"ok",ok,"split events",ev);
