import fs from "node:fs";
const U=JSON.parse(fs.readFileSync("universe-all.json","utf8")); const mean=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:NaN;
const tick=p=>p<0.1?0.001:p<2?0.005:0.01;
let seed=51; const rnd=()=>{seed=(seed+0x6D2B79F5)|0;let t=Math.imul(seed^(seed>>>15),1|seed);t=(t+Math.imul(t^(t>>>7),61|t))^t;return ((t^(t>>>14))>>>0)/4294967296};
const S=[]; for(const r of U){ try{const b=JSON.parse(fs.readFileSync(`barsall/${r.c}.AX.json`)); if(b.length>300) S.push({b,m:new Map(b.map((x,i)=>[x.date,i]))});}catch{} }
const ix=JSON.parse(fs.readFileSync("barsall/^AXSO.json")); // calendar of month ends from any long series
const all=[...new Set(S.flatMap(s=>s.b.map(x=>x.date)))].sort(); const me=[]; for(let i=0;i<all.length-1;i++) if(all[i].slice(0,7)!==all[i+1].slice(0,7)&&all[i]>="2008-01") me.push(all[i]);
const rows=[];
for(let k=0;k<me.length-1;k++){ const d0=me[k], d1=me[k+1]; const cand=[];
  for(const s of S){ const i=s.m.get(d0), j=s.m.get(d1); if(i===undefined||j===undefined||i<70) continue; const b=s.b; const P=b[i].close;
    const tv=mean(b.slice(i-29,i+1).map(x=>x.volume*x.close)); if(!(P>=2&&tv>=5e6)) continue;
    const mom=b[i-5].close/b[i-68].close-1; const en=i+1; if(en>j) continue; const E=(b[en].open||b[en].close)+tick(b[en].close); const X=b[j].close-tick(b[j].close);
    cand.push({mom,ret:X/E-1-6/5000,raw:b[j].close/b[i].close-1}); }
  if(cand.length<30) continue; cand.sort((a,b)=>b.mom-a.mom); const n=Math.max(3,Math.floor(cand.length/10));
  const top=mean(cand.slice(0,n).map(x=>x.ret)), bot=mean(cand.slice(-n).map(x=>x.ret)), allr=mean(cand.map(x=>x.raw));
  rows.push({m:d1.slice(0,7),n:cand.length,top,bot,all:allr,ex:top-allr}); }
const ci=(R,key)=>{const B=[];for(let z=0;z<4000;z++){let s=0;for(let q=0;q<R.length;q++)s+=R[Math.floor(rnd()*R.length)][key];B.push(s/R.length)}B.sort((a,b)=>a-b);return [B[100],B[3899]]};
const pc=x=>(100*x).toFixed(2)+"%"; const M=rows.filter(r=>r.m<"2025"), Ho=rows.filter(r=>r.m>="2025");
const ann=x=>pc(Math.pow(1+x,12)-1);
console.log(JSON.stringify({months:M.length,avgStocks:mean(M.map(r=>r.n)).toFixed(0),topMonthly:pc(mean(M.map(r=>r.top))),allMonthly:pc(mean(M.map(r=>r.all))),bottomMonthly:pc(mean(M.map(r=>r.bot))),excessMonthly:pc(mean(M.map(r=>r.ex))),excessCi95:ci(M,"ex").map(pc),excessAnnual:ann(mean(M.map(r=>r.ex))),ex2008_16:pc(mean(M.filter(r=>r.m<"2017").map(r=>r.ex))),ex2017_24:pc(mean(M.filter(r=>r.m>="2017").map(r=>r.ex))),holdoutMonths:Ho.length,holdoutExcess:pc(mean(Ho.map(r=>r.ex))),monthsTopBeatsAll:pc(M.filter(r=>r.ex>0).length/M.length)}));
