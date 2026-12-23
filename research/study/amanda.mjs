import fs from "node:fs";
const arg=k=>{const a=process.argv.find(x=>x.startsWith(k+"="));return a?a.slice(k.length+1):null};
const PER=arg("per")||"design"; const FROM=PER==="design"?"2008-01-01":"2021-01-01", TO=PER==="design"?"2021-01-01":"2027-01-01";
const U=JSON.parse(fs.readFileSync("universe-all.json","utf8")); const mean=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:NaN;
let seed=71; const rnd=()=>{seed=(seed+0x6D2B79F5)|0;let t=Math.imul(seed^(seed>>>15),1|seed);t=(t+Math.imul(t^(t>>>7),61|t))^t;return ((t^(t>>>14))>>>0)/4294967296};
const tickOf=p=>p<0.1?0.001:p<2?0.005:0.01; const COST=6/5000;
const bandOf=p=>p>=0.2&&p<2?"<2":p>=2&&p<=4?"2-4":p>4?">4":null;
const S={}, byDate={};
for(const r of U){ const s=r.c+".AX"; let b; try{b=JSON.parse(fs.readFileSync(`barsall/${s}.json`))}catch{continue} if(b.length<300) continue;
  let sp=[]; try{sp=JSON.parse(fs.readFileSync(`splits/${s}.json`))}catch{}
  const fmt=new Intl.DateTimeFormat("en-CA",{timeZone:"Australia/Sydney",year:"numeric",month:"2-digit",day:"2-digit"});
  const ev=sp.map(x=>({d:fmt.format(new Date(x.t*1000)),f:x.num/x.den})).filter(x=>x.f>0&&isFinite(x.f));
  const c=b.map(x=>x.close), v=b.map(x=>x.volume), n=b.length;
  const raw=b.map(x=>{let f=1;for(const e of ev) if(e.d>x.date) f*=e.f; return x.close/f;});
  const tv=new Array(n).fill(0); let acc=0; for(let i=0;i<n;i++){acc+=v[i]*c[i]; if(i>=30) acc-=v[i-30]*c[i-30]; tv[i]=acc/30;}
  const ema=(src,k)=>{const o=[src[0]];for(let i=1;i<src.length;i++)o.push(2/(k+1)*src[i]+(1-2/(k+1))*o[i-1]);return o};
  const e12=ema(c,12),e26=ema(c,26); const macd=c.map((_,i)=>e12[i]-e26[i]); const sig=ema(macd,9); const hist=macd.map((m,i)=>m-sig[i]);
  const obv=[0]; for(let i=1;i<n;i++) obv.push(obv[i-1]+(c[i]>c[i-1]?v[i]:c[i]<c[i-1]?-v[i]:0));
  const sma50=new Array(n).fill(NaN); acc=0; for(let i=0;i<n;i++){acc+=c[i]; if(i>=50) acc-=c[i-50]; if(i>=49) sma50[i]=acc/50;}
  const band=b.map((x,i)=>i>=260&&tv[i]>=1e6?bandOf(raw[i]):null);
  S[s]={b,c,v,raw,band,hist,macd,sig,obv,sma50,idx:new Map(b.map((x,i)=>[x.date,i]))};
  b.forEach((x,i)=>{ if(band[i]&&x.date>=FROM&&x.date<TO){ const k=x.date+"|"+band[i]; (byDate[k]||(byDate[k]=[])).push(s);} }); }
const rsi=(c,i)=>{let g=0,l=0;for(let k=i-13;k<=i;k++){const d=c[k]-c[k-1];if(d>0)g+=d;else l-=d}return l===0?100:100-100/(1+g/l)};
function conds(o,j){ const {b,c,v,hist,macd,sig,obv,sma50}=o;
  let lv=0; for(let k=j-250;k<j-5;k++){ if(Math.abs(b[k].low/b[j].low-1)<=0.02){ let h=0; for(let q=k;q<k+5;q++) h=Math.max(h,b[q].high); if(h>=b[k].low*1.05){lv++; k+=4;} } }
  const c1=lv>=2; if(!c1) return null;
  const vs=v.slice(j-20,j).slice().sort((a,b)=>a-b), med=vs[10]; const rg=b[j].high-b[j].low;
  const c2= med>0 && v[j]>=1.5*med && rg>0 && (c[j]-b[j].low)/rg>=0.5;
  const R=rsi(c,j); const up=c[j]>sma50[j]&&sma50[j]>sma50[j-10]; const c3= R<=35 || (up&&R>=40&&R<=60);
  let cross=false; for(let q=j-2;q<=j;q++) if(macd[q]>sig[q]&&macd[q-1]<=sig[q-1]) cross=true; const c4=(hist[j]<0&&hist[j]>hist[j-1])||cross;
  const c5= mean(v.slice(j-5,j)) <= 0.8*mean(v.slice(j-25,j-5));
  const c6= obv[j]>obv[j-10];
  return {c2,c3,c4,c5,c6};
}
function trade(o,j,X){ const {b,c}=o,n=b.length; const en=j+1; if(en>=n) return null; const tk=tickOf(c[en]); const E=(b[en].open||c[en])+tk;
  if(X==="XH"){ const k=en+20; if(k>=n) return null; return {en,ex:k,net:(c[k]-tk)/E-1-COST}; }
  const TG=E*1.05, ST=E*0.97; for(let k=en;k<en+5;k++){ if(k>=n) return null; if(b[k].high>=TG) return {en,ex:k,net:((k>en&&b[k].open>TG)?b[k].open:TG)/E-1-COST}; if(c[k]<ST) return {en,ex:k,net:(c[k]-tk)/E-1-COST}; }
  const k=en+4; return {en,ex:k,net:(c[k]-tk)/E-1-COST}; }
const out={}; const scoreRows=[];
for(const [s,o] of Object.entries(S)){ let i=261, busy={XA:-1,XH:-1,V2XA:-1,V2XH:-1}, lastC1=-99;
  for(;i<o.b.length-2;i++){ const d=o.b[i].date; const bd=o.band[i]; if(!bd||d<FROM||d>=TO) continue;
    const C=conds(o,i); if(!C) continue;
    const sc=[C.c2,C.c3,C.c4,C.c5,C.c6].filter(Boolean).length;
    if(i-lastC1>=5){ lastC1=i; for(const X of ["XA","XH"]){ const t=trade(o,i,X); if(t) scoreRows.push({band:bd,X,sc,d,net:t.net}); } }
    for(const [ver,ok] of [["V1",C.c2&&C.c3],["V2",C.c2&&C.c3&&C.c4&&C.c5&&C.c6]]){ if(!ok) continue;
      for(const X of ["XA","XH"]){ const key=ver+X; if(busy[key]!==undefined&&i<=busy[key]) continue; const t=trade(o,i,X); if(!t) continue; busy[key]=t.ex;
        const pool=(byDate[d+"|"+bd]||[]).filter(x=>x!==s); let rn=null; if(pool.length){ const ro=S[pool[Math.floor(rnd()*pool.length)]]; const rt=trade(ro,ro.idx.get(d),X); if(rt) rn=rt.net; }
        (out[ver+"|"+bd+"|"+X]||(out[ver+"|"+bd+"|"+X]=[])).push({d,net:t.net,rn,sym:s}); } } } }
const pc=x=>Number.isFinite(x)?(100*x).toFixed(2)+"%":"—"; const Q=0.0014;
function ci(T){ const ms=[...new Set(T.map(t=>t.d.slice(0,7)))]; if(!ms.length) return ["—","—"]; const per=new Map(ms.map(m=>[m,[0,0]])); T.forEach(t=>{const p=per.get(t.d.slice(0,7));p[0]+=t.net;p[1]++}); const arr=[...per.values()]; const B=[]; for(let z=0;z<4000;z++){let s=0,n=0;for(let k=0;k<arr.length;k++){const p=arr[Math.floor(rnd()*arr.length)];s+=p[0];n+=p[1]}B.push(s/n)} B.sort((a,b)=>a-b); return [pc(B[Math.floor(Q*4000)]),pc(B[Math.ceil((1-Q)*4000)-1])]; }
for(const ver of ["V1","V2"]) for(const bd of ["<2","2-4",">4"]) for(const X of ["XA","XH"]){ const T=out[ver+"|"+bd+"|"+X]||[]; const w=T.filter(t=>t.net>0), l=T.filter(t=>t.net<=0);
  console.log(JSON.stringify({per:PER,ver,band:bd,exit:X,trades:T.length,net:pc(mean(T.map(t=>t.net))),ci:ci(T),random:pc(mean(T.filter(t=>t.rn!==null).map(t=>t.rn))),hit:pc(w.length/T.length),avgWin:pc(mean(w.map(t=>t.net))),avgLoss:pc(mean(l.map(t=>t.net)))})); }
// score slope
for(const bd of ["<2","2-4",">4"]) for(const X of ["XA","XH"]){ const R=scoreRows.filter(r=>r.band===bd&&r.X===X); const by=[0,1,2,3,4,5].map(k=>R.filter(r=>r.sc===k));
  const slope=rows=>{ const xs=rows.map(r=>r.sc), ys=rows.map(r=>r.net); const mx=mean(xs), my=mean(ys); let a=0,b2=0; for(let i=0;i<xs.length;i++){a+=(xs[i]-mx)*(ys[i]-my); b2+=(xs[i]-mx)**2;} return a/b2; };
  const ms=[...new Set(R.map(r=>r.d.slice(0,7)))]; const g=new Map(ms.map(m=>[m,[]])); R.forEach(r=>g.get(r.d.slice(0,7)).push(r)); const arr=[...g.values()]; const B=[]; for(let z=0;z<1500;z++){const rr=[];for(let k=0;k<arr.length;k++) rr.push(...arr[Math.floor(rnd()*arr.length)]); B.push(slope(rr));} B.sort((a,b)=>a-b);
  console.log(JSON.stringify({per:PER,score:true,band:bd,exit:X,n:R.length,byScore:by.map((x,k)=>k+":"+x.length+" "+pc(mean(x.map(r=>r.net)))+" hit "+pc(x.filter(r=>r.net>0).length/x.length)).join(" | "),slopePerCondition:pc(slope(R)),ci:[pc(B[Math.floor(Q*1500)]),pc(B[Math.ceil((1-Q)*1500)-1])]})); }
