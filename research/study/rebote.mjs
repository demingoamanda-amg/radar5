import fs from "node:fs";
const files=fs.readdirSync("bars").filter(f=>f.endsWith(".AX.json"));
const HOLD=+((process.argv.find(a=>a.startsWith("hold="))||"hold=5").slice(5));
const FILL_LE=process.argv.includes("fillLE"), OPT=process.argv.includes("opt"), CTRL=process.argv.includes("control");
const tick=p=>p<0.1?0.001:0.005; const r3=x=>Math.round(x*1000)/1000;
const mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
let seed=3; const rnd=()=>{seed=(seed+0x6D2B79F5)|0;let t=Math.imul(seed^(seed>>>15),1|seed);t=(t+Math.imul(t^(t>>>7),61|t))^t;return ((t^(t>>>14))>>>0)/4294967296};
const dists = CTRL ? JSON.parse(fs.readFileSync("dists.json")) : [];
const trades=[], myd=[];
function caseStats(b,from,to,E){ // cases with touch day j in [from,to), outcome window must end < to
  let n=0,k=0,last=-99;
  for(let j=Math.max(from,1);j<to;j++){ if(j-last<5) continue;
    if(b[j-1].close>E*1.01 && b[j].low<=E){ if(j+4>=to){ continue;} let res=0;
      for(let q=j;q<j+5;q++){ if(b[q].high>=E*1.05){res=1;break} if(b[q].close<E*0.97) break; }
      n++;k+=res;last=j; } }
  return [n,k];
}
for(const f of files){ const sym=f.replace(".json",""); const b=JSON.parse(fs.readFileSync("bars/"+f)); const c=b.map(x=>x.close);
  const ema=[c[0]]; for(let i=1;i<c.length;i++) ema.push(2/51*c[i]+(1-2/51)*ema[i-1]);
  let i=260;
  while(i<b.length-HOLD-1){
    const d=b[i].date, P=c[i];
    if(d<"2018-01-01"){ i++; continue; }
    const vol30=mean(b.slice(i-29,i+1).map(x=>x.volume)), mv=mean(b.slice(i-20,i+1).map(x=>(x.high-x.low)/x.low));
    if(!(P>=0.2&&P<=2&&vol30>=3e6&&mv>=0.04&&P>ema[i])){ i++; continue; }
    let E=null;
    if(CTRL){ const dd=dists[Math.floor(rnd()*dists.length)]; const t=tick(P); E=r3(Math.floor(P*(1-dd)/t)*t); }
    else { const t=tick(P); let x=r3(Math.floor(P*0.99/t)*t); const q=[]; while(x>=P*0.8){ const [n,k]=caseStats(b,i-249,i+1,x); q.push([x,n>=6&&k/n>=0.65]); x=r3(x-t); }
      for(let a=0;a+2<q.length;a++) if(q[a][1]&&q[a+1][1]&&q[a+2][1]){E=q[a][0];break}
      // highest E in a run of >=3: the first qualifying tick whose run (going down) has length>=3, or that is inside such a run
      for(let a=0;a<q.length;a++){ if(!q[a][1]) continue; let s=a; while(s>0&&q[s-1][1]) s--; let e=a; while(e+1<q.length&&q[e+1][1]) e++; if(e-s+1>=3){E=q[a][0];break} }
    }
    if(E===null){ i++; continue; }
    myd.push(1-E/P);
    // order alive sessions i+1..i+10
    let fill=-1, px=0;
    for(let k=i+1;k<=Math.min(i+10,b.length-1);k++){ const o=b[k].open||b[k].close; if(o<=E){fill=k;px=o;break} if(FILL_LE?b[k].low<=E:b[k].low<E){fill=k;px=E;break} }
    if(fill<0){ i+=10; continue; }
    if(fill+HOLD-1>=b.length){ break; }
    const T=E*1.05, S=E*0.97, t=tick(E); let ex=null, how="";
    for(let k=fill;k<fill+HOLD;k++){
      const canT = k>fill || OPT || (b[k].open||b[k].close)<=E;
      if(canT && b[k].high>=T){ const o=b[k].open||b[k].close; ex = (k>fill&&o>T)?o:T; how="target"; break; }
      if(b[k].close<S){ ex=b[k].close-t; how="stop"; break; }
    }
    if(ex===null){ ex=b[fill+HOLD-1].close-t; how="time"; }
    const gross=ex/px-1, net=gross-6/5000;
    trades.push({sym,d:b[fill].date,E,px,ex,how,gross,net});
    i=fill+HOLD;
  }
}
if(!CTRL && !FILL_LE && !OPT) fs.writeFileSync("dists.json",JSON.stringify(myd));
const months=[...new Set(trades.map(t=>t.d.slice(0,7)))].sort(); const mi=new Map(months.map((m,i)=>[m,i])); const per=months.map(()=>[0,0]); trades.forEach(t=>{const p=per[mi.get(t.d.slice(0,7))];p[0]+=t.net;p[1]++});
const mu=idx=>{let s=0,n=0;for(const i of idx){s+=per[i][0];n+=per[i][1]}return s/n};
const B=[];for(let z=0;z<4000;z++){const idx=[];for(let q=0;q<months.length;q++)idx.push(Math.floor(rnd()*months.length));B.push(mu(idx))}B.sort((a,b)=>a-b);
const pc=x=>(100*x).toFixed(2)+"%"; const h1=trades.filter(t=>t.d<"2022"), h2=trades.filter(t=>t.d>="2022");
const by=k=>trades.filter(t=>t.how===k).length;
console.log(JSON.stringify({hold:HOLD,variant:CTRL?"control":FILL_LE?"fill low<=E":OPT?"optimistic fill-day target":"main",trades:trades.length,months:months.length,win:pc(trades.filter(t=>t.net>0).length/trades.length),target:by("target"),stop:by("stop"),time:by("time"),netMean:pc(mean(trades.map(t=>t.net))),ci95:[pc(B[25]),pc(B[3974])],h2018_21:pc(mean(h1.map(t=>t.net)))+" ("+h1.length+")",h2022_26:pc(mean(h2.map(t=>t.net)))+" ("+h2.length+")",grossMean:pc(mean(trades.map(t=>t.gross)))}));
for(const s of ["MI6.AX","OBM.AX","CXO.AX"]){ const T=trades.filter(t=>t.sym===s); if(T.length) console.log(" ",s,T.length,"trades, net mean",pc(mean(T.map(t=>t.net))),"win",pc(T.filter(t=>t.net>0).length/T.length)); }
fs.writeFileSync(`reb-${HOLD}-${CTRL?"control":FILL_LE?"fillLE":OPT?"opt":"main"}.json`,JSON.stringify(trades));
