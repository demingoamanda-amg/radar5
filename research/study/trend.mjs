import fs from "node:fs";
const files=fs.readdirSync("bars").filter(f=>f.endsWith(".AX.json"));
const tick=p=>p<0.1?0.001:0.005; const mean=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:NaN;
let seed=5; const rnd=()=>{seed=(seed+0x6D2B79F5)|0;let t=Math.imul(seed^(seed>>>15),1|seed);t=(t+Math.imul(t^(t>>>7),61|t))^t;return ((t^(t>>>14))>>>0)/4294967296};
const S={};
for(const f of files){ const b=JSON.parse(fs.readFileSync("bars/"+f)); const c=b.map(x=>x.close);
  const e50=[c[0]],e20=[c[0]]; for(let i=1;i<c.length;i++){e50.push(2/51*c[i]+49/51*e50[i-1]); e20.push(2/21*c[i]+19/21*e20[i-1]);}
  const atr=b.map((x,i)=>i?Math.max(x.high-x.low,Math.abs(x.high-c[i-1]),Math.abs(x.low-c[i-1])):x.high-x.low);
  const elig=b.map((x,i)=>{ if(i<60) return false; const P=c[i]; const v=mean(b.slice(i-29,i+1).map(y=>y.volume)), mv=mean(b.slice(i-20,i+1).map(y=>(y.high-y.low)/y.low)); return P>=0.2&&P<=2&&v>=3e6&&mv>=0.04&&P>e50[i]; });
  S[f.replace(".json","")]={b,c,e20,atr,elig,idx:new Map(b.map((x,i)=>[x.date,i]))}; }
const dateElig={}; for(const [s,o] of Object.entries(S)) o.b.forEach((x,i)=>{ if(o.elig[i]) (dateElig[x.date]||(dateElig[x.date]=[])).push(s); });
function run(o,i,V){ // signal at close i; entry next open
  const {b,c,e20,atr}=o; const n=b.length; if(i+2>=n) return null; const en=i+1; const E=(b[en].open||b[en].close)+tick(b[en].close);
  const a14=mean(atr.slice(i-13,i+1)); let hc=c[en];
  for(let k=en;k<Math.min(n,en+63);k++){ hc=Math.max(hc,c[k]);
    const stop = V===1 ? hc-3*a14 : e20[k];
    if(c[k]<stop){ if(k+1>=n) return null; const X=(b[k+1].open||b[k+1].close)-tick(b[k+1].close); return {en,ex:k+1,net:X/E-1-6/5000}; } }
  const k=en+62; if(k>=n) return null; return {en,ex:k,net:(c[k]-tick(c[k]))/E-1-6/5000};
}
function hold(d0,d1){ const r=[]; for(const s of dateElig[d0]||[]){ const o=S[s]; const i0=o.idx.get(d0), i1=o.idx.get(d1); if(i0===undefined||i1===undefined||i1<=i0+1) continue; r.push(o.c[i1]/(o.b[i0+1].open||o.c[i0+1])-1-6/5000-2*tick(o.c[i0])/o.c[i0]); } return r.length?mean(r):0; }
const out={};
for(const V of [1,2]){ const T=[], R=[];
  for(const [s,o] of Object.entries(S)){ const {b,c}=o; let i=60;
    while(i<b.length-2){ if(b[i].date<"2018-01-01"||!o.elig[i]){i++;continue}
      const hi=Math.max(...c.slice(i-50,i)); if(c[i]<=hi){i++;continue}
      const t=run(o,i,V); if(!t){break}
      const d0=b[i].date, d1=b[t.ex].date; t.sym=s; t.d=b[t.en].date; t.dur=t.ex-t.en; t.ex_=hold(d0,d1); t.excess=t.net-t.ex_; T.push(t);
      // random benchmark same date
      const pool=dateElig[d0].filter(x=>x!==s); if(pool.length){ const rs=pool[Math.floor(rnd()*pool.length)]; const ro=S[rs]; const rt=run(ro,ro.idx.get(d0),V); if(rt){ rt.d=t.d; R.push(rt);} }
      i=t.ex; } }
  out[V]={T,R}; }
const months=x=>[...new Set(x.map(t=>t.d.slice(0,7)))];
function ci(x,key,q){ const ms=months(x); const per=new Map(ms.map(m=>[m,[0,0]])); x.forEach(t=>{const p=per.get(t.d.slice(0,7));p[0]+=t[key];p[1]++}); const arr=[...per.values()]; const B=[]; for(let z=0;z<4000;z++){let s=0,n=0;for(let k=0;k<arr.length;k++){const p=arr[Math.floor(rnd()*arr.length)];s+=p[0];n+=p[1]}B.push(s/n)} B.sort((a,b)=>a-b); return [B[Math.floor(q*4000)],B[Math.ceil((1-q)*4000)-1]]; }
const pc=x=>(100*x).toFixed(2)+"%";
for(const V of [1,2]){ const {T,R}=out[V]; const M=T.filter(t=>t.d<"2026"), H=T.filter(t=>t.d>="2026"), RM=R.filter(t=>t.d<"2026");
  const w=M.filter(t=>t.net>0), l=M.filter(t=>t.net<=0);
  let streak=0,worst=0,cum=0,peak=0,dd=0; for(const t of [...M].sort((a,b)=>a.d<b.d?-1:1)){ if(t.net<=0){streak++;worst=Math.max(worst,streak)}else streak=0; cum+=t.net; peak=Math.max(peak,cum); dd=Math.min(dd,cum-peak); }
  const sorted=[...M].sort((a,b)=>b.net-a.net); const tot=M.reduce((s,t)=>s+t.net,0); const top5=sorted.slice(0,5).reduce((s,t)=>s+t.net,0);
  console.log(JSON.stringify({version:V===1?"V1 chandelier":"V2 EMA20",trades:M.length,netMean:pc(mean(M.map(t=>t.net))),ci:ci(M,"net",0.0125).map(pc),excessMean:pc(mean(M.map(t=>t.excess))),excessCi:ci(M,"excess",0.0125).map(pc),holdSameDates:pc(mean(M.map(t=>t.ex_))),random:pc(mean(RM.map(t=>t.net)))+" ("+RM.length+")",win:pc(w.length/M.length),avgWin:pc(mean(w.map(t=>t.net))),avgLoss:pc(mean(l.map(t=>t.net))),durSessions:mean(M.map(t=>t.dur)).toFixed(1),worstLosingStreak:worst,maxDrawdownSumOfTrades:pc(dd),top5ShareOfProfit:pc(top5/tot),meanWithoutTop5:pc((tot-top5)/(M.length-5)),holdout2026:pc(mean(H.map(t=>t.net)))+" ("+H.length+")",holdoutExcess:pc(mean(H.map(t=>t.excess))),best:sorted.slice(0,5).map(t=>t.sym+" "+t.d+" "+pc(t.net))}));
  for(const s of ["MI6.AX","OBM.AX","CXO.AX","BOE.AX"]){const x=T.filter(t=>t.sym===s); if(x.length) console.log("  ",s,x.length,"trades, mean",pc(mean(x.map(t=>t.net))));}
}
