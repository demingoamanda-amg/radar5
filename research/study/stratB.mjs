import fs from "node:fs";
const arg=k=>{const a=process.argv.find(x=>x.startsWith(k+"="));return a?a.slice(k.length+1):null};
const IDEA=arg("idea"), PER=arg("per")||"design";
const FROM=PER==="design"?"2008-01-01":"2021-01-01", TO=PER==="design"?"2021-01-01":"2027-01-01";
const U=JSON.parse(fs.readFileSync("universe-all.json","utf8")); const mean=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:NaN;
let seed=61; const rnd=()=>{seed=(seed+0x6D2B79F5)|0;let t=Math.imul(seed^(seed>>>15),1|seed);t=(t+Math.imul(t^(t>>>7),61|t))^t;return ((t^(t>>>14))>>>0)/4294967296};
const TK=0.01, COST=6/5000;
const S={};
for(const r of U){ const s=r.c+".AX"; let b; try{b=JSON.parse(fs.readFileSync(`barsall/${s}.json`))}catch{continue} if(b.length<300) continue;
  let sp=[]; try{sp=JSON.parse(fs.readFileSync(`splits/${s}.json`))}catch{} const fmt=new Intl.DateTimeFormat("en-CA",{timeZone:"Australia/Sydney",year:"numeric",month:"2-digit",day:"2-digit"});
  const ev=sp.map(x=>({d:fmt.format(new Date(x.t*1000)),f:x.num/x.den})).filter(x=>x.f>0&&isFinite(x.f));
  const c=b.map(x=>x.close); const raw=b.map((x,i)=>{let f=1;for(const e of ev) if(e.d>x.date) f*=e.f; return x.close/f;});
  const sma=(n,i)=>mean(c.slice(i-n+1,i+1));
  const tv=b.map((x,i)=>i<29?0:mean(b.slice(i-29,i+1).map(y=>y.volume*y.close)));
  // tv uses adjusted close*adjusted volume (invariant to splits)
  const band=b.map((x,i)=>i>=260&&raw[i]>=2&&raw[i]<=4&&tv[i]>=2e6);
  S[s]={b,c,raw,band,idx:new Map(b.map((x,i)=>[x.date,i])),sma}; }
const byDate={}; for(const [s,o] of Object.entries(S)) o.b.forEach((x,i)=>{ if(o.band[i]&&x.date>=FROM&&x.date<TO) (byDate[x.date]||(byDate[x.date]=[])).push(s); });
const rsi2=(c,i)=>{let g=0,l=0;for(let k=i-1;k<=i;k++){const d=c[k]-c[k-1]; if(d>0)g+=d; else l-=d;} return l===0?100:100-100/(1+g/l)};
function exitRule(o,i,idea){ const {b,c,sma}=o, n=b.length; const en=i+1; if(en>=n) return null; const E=(b[en].open||c[en])+TK;
  if(idea==="A0"){ const k=en+20; if(k>=n) return null; return {en,ex:k,net:(c[k]-TK)/E-1-COST}; }
  if(idea==="B1"){ for(let k=en;k<Math.min(n-1,en+10);k++){ if(c[k]>sma(5,k)){ return {en,ex:k+1,net:((b[k+1].open||c[k+1])-TK)/E-1-COST}; } } const k=en+9; if(k>=n) return null; return {en,ex:k,net:(c[k]-TK)/E-1-COST}; }
  if(idea==="B2"){ for(let k=en;k<Math.min(n-1,en+63);k++){ if(c[k]<sma(50,k)){ return {en,ex:k+1,net:((b[k+1].open||c[k+1])-TK)/E-1-COST}; } } const k=en+62; if(k>=n) return null; return {en,ex:k,net:(c[k]-TK)/E-1-COST}; } }
function signal(o,i,idea){ const {b,c,sma}=o;
  if(idea==="A0"){ const tr=k=>Math.max(b[k].high-b[k].low,Math.abs(b[k].high-c[k-1]),Math.abs(b[k].low-c[k-1])); let a=0; for(let k=i-23;k<=i-10;k++) a+=tr(k); a/=14; const lo=Math.min(...b.slice(i-125,i+1).map(x=>x.low)); return (c[i-10]-c[i])>=4*a && c[i]<=lo*1.1; }
  if(idea==="B1") return c[i]>sma(200,i) && rsi2(c,i)<10;
  if(idea==="B2"){ const h252=Math.max(...c.slice(i-251,i+1)), h20=Math.max(...c.slice(i-20,i)); return c[i]>=h252*0.98 && c[i]>h20; } }
const pc=x=>(100*x).toFixed(2)+"%";
function ciMonths(T,key,q){ const ms=[...new Set(T.map(t=>t.d.slice(0,7)))]; const per=new Map(ms.map(m=>[m,[0,0]])); T.forEach(t=>{const p=per.get(t.d.slice(0,7));p[0]+=t[key];p[1]++}); const arr=[...per.values()]; const B=[]; for(let z=0;z<4000;z++){let s=0,n=0;for(let k=0;k<arr.length;k++){const p=arr[Math.floor(rnd()*arr.length)];s+=p[0];n+=p[1]}B.push(s/n)} B.sort((a,b)=>a-b); return [B[Math.floor(q*4000)],B[Math.ceil((1-q)*4000)-1]]; }
if(IDEA!=="B3"){ const T=[], R=[];
  for(const [s,o] of Object.entries(S)){ let i=260, last=-99;
    while(i<o.b.length-2){ const d=o.b[i].date; if(d<FROM||d>=TO||!o.band[i]){i++;continue}
      if(IDEA==="A0"&&i-last<20){i++;continue}
      if(!signal(o,i,IDEA)){i++;continue}
      const t=exitRule(o,i,IDEA); if(!t) break; t.d=d; t.sym=s; T.push(t); last=i;
      const pool=byDate[d].filter(x=>x!==s); if(pool.length){ const ro=S[pool[Math.floor(rnd()*pool.length)]]; const rt=exitRule(ro,ro.idx.get(d),IDEA); if(rt){rt.d=d;R.push(rt);} }
      i=t.ex; } }
  for(const t of T){} const q=PER==="design"?0.00625:0.025;
  console.log(JSON.stringify({idea:IDEA,per:PER,trades:T.length,stocks:new Set(T.map(t=>t.sym)).size,net:pc(mean(T.map(t=>t.net))),ci:ciMonths(T,"net",q).map(pc),random:pc(mean(R.map(t=>t.net)))+" ("+R.length+")",win:pc(T.filter(t=>t.net>0).length/T.length),avgWin:pc(mean(T.filter(t=>t.net>0).map(t=>t.net))),avgLoss:pc(mean(T.filter(t=>t.net<=0).map(t=>t.net))),dur:mean(T.map(t=>t.ex-t.en)).toFixed(1)}));
} else {
  const all=Object.keys(byDate).sort(); const me=[]; for(let i=0;i<all.length-1;i++) if(all[i].slice(0,7)!==all[i+1].slice(0,7)) me.push(all[i]);
  const rows=[]; for(let k=0;k<me.length-1;k++){ const d0=me[k], d1=me[k+1]; const cand=[];
    for(const s of byDate[d0]){ const o=S[s]; const i=o.idx.get(d0), j=o.idx.get(d1); if(j===undefined||i<70) continue; const en=i+1; if(en>j) continue;
      const E=(o.b[en].open||o.c[en])+TK; cand.push({mom:o.c[i-5]/o.c[i-68]-1,ret:(o.c[j]-TK)/E-1-COST,raw:o.c[j]/o.c[i]-1}); }
    if(cand.length<10) continue; cand.sort((a,b)=>b.mom-a.mom); const n=Math.max(2,Math.floor(cand.length/5));
    rows.push({d:d1,ex:mean(cand.slice(0,n).map(x=>x.ret))-mean(cand.map(x=>x.raw)),n:cand.length}); }
  const B=[]; for(let z=0;z<4000;z++){let s=0;for(let q=0;q<rows.length;q++)s+=rows[Math.floor(rnd()*rows.length)].ex;B.push(s/rows.length)} B.sort((a,b)=>a-b); const q=PER==="design"?0.00625:0.025;
  console.log(JSON.stringify({idea:"B3",per:PER,months:rows.length,avgStocks:mean(rows.map(r=>r.n)).toFixed(0),excessMonthly:pc(mean(rows.map(r=>r.ex))),ci:[pc(B[Math.floor(q*4000)]),pc(B[Math.ceil((1-q)*4000)-1])],monthsPositive:pc(rows.filter(r=>r.ex>0).length/rows.length)}));
}
