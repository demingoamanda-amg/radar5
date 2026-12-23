import fs from "node:fs";
const L = s => JSON.parse(fs.readFileSync(`bars/${s}.json`,"utf8"));
const SET = process.argv[2]||"core";
const stocks = SET==="core" ? JSON.parse(fs.readFileSync("../universe.json","utf8")).symbols
  : JSON.parse(fs.readFileSync("../universe-uranium-asx.json","utf8")).symbols.concat(["CXL.AX"]);
const COM = ["GC=F","SI=F","HG=F","CL=F","URA","LIT","TIO=F","ALI=F","PL=F"];
const H=[5,21,63], STEP=5, EVAL_FROM="2021-01-01", PRIOR=30;
// aligned series by date map
const ser = s => { const b=L(s); const m=new Map(b.map((x,i)=>[x.date,i])); return {b,m}; };
const IDX = ser("^AXSO"); const coms = Object.fromEntries(COM.map(c=>[c,ser(c)]));
// value of series s at or before date d
const at = (S,d) => { let i=S.m.get(d); if(i!==undefined) return i; let lo=0,hi=S.b.length-1,r=-1; while(lo<=hi){const k=(lo+hi)>>1; if(S.b[k].date<=d){r=k;lo=k+1}else hi=k-1;} return r; };
const ret = (S,d,n) => { const i=at(S,d); if(i<n) return null; return S.b[i].close/S.b[i-n].close-1; };
const mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
const corr=(a,b)=>{const ma=mean(a),mb=mean(b);let s=0,sa=0,sb=0;for(let i=0;i<a.length;i++){s+=(a[i]-ma)*(b[i]-mb);sa+=(a[i]-ma)**2;sb+=(b[i]-mb)**2}return s/Math.sqrt(sa*sb)};
// ---- build rows: origin x stock x horizon with features
const rows=[];
for (const sym of stocks){
  const S=ser(sym), b=S.b, c=b.map(x=>x.close), v=b.map(x=>x.volume);
  let driver=null, lastDriverYear=null;
  for (let i=260;i<b.length;i+=STEP){
    const d=b[i].date, P=c[i];
    const r5=P/c[i-5]-1, r21=P/c[i-21]-1, r63=P/c[i-63]-1;
    const sma50=mean(c.slice(i-49,i+1));
    const trend = r21>0&&P>sma50?"up":r21<0&&P<sma50?"down":"mixed";
    const rev5 = r5<-0.05?"dn":r5>0.05?"up":"flat";
    const mom63 = r63<-0.2?"dn":r63>0.2?"up":"flat";
    const v5=mean(v.slice(i-4,i+1)), v60=mean(v.slice(i-59,i+1));
    const rv = v60>0? v5/v60 : 1; const vb = rv>1.5?"high":rv<0.7?"low":"norm";
    const volume = vb+"/"+(r5>=0?"up":"dn");
    const ii=at(IDX,d); const ic=IDX.b.map(x=>x.close);
    const isma=mean(ic.slice(ii-49,ii+1)), ir21=ic[ii]/ic[ii-21]-1;
    const market = ic[ii]>isma&&ir21>0?"up":ic[ii]<isma&&ir21<0?"down":"mixed";
    const ir63=ic[ii]/ic[ii-63]-1, rs=r63-ir63;
    const relstr = rs<-0.2?"weak":rs>0.2?"strong":"mid";
    // commodity driver: re-pick at most once a quarter using trailing 2y weekly returns (past only)
    const q=d.slice(0,7); if(q!==lastDriverYear && /-(01|04|07|10)$/.test(q) || driver===null){ lastDriverYear=q;
      let best=null,bc=0; const wk=[]; for(let k=i-500;k<=i-5;k+=5){ if(k<5) continue; wk.push(k);} 
      if(wk.length>40) for(const cn of COM){ const C=coms[cn]; const xs=[],ys=[]; for(const k of wk){ const a=c[k+5]/c[k]-1; const i0=at(C,b[k].date), i1=at(C,b[k+5].date); if(i0<1||i1<1) continue; xs.push(a); ys.push(C.b[i1].close/C.b[i0].close-1);} if(xs.length>40){const r=corr(xs,ys); if(r>bc){bc=r;best=cn}} }
      driver = bc>0.2?best:"none"; }
    let commodity="none"; if(driver!=="none"){ const cr=ret(coms[driver],d,21); commodity = cr===null?"none":cr>0.05?"up":cr<-0.05?"dn":"flat"; }
    const lo60=Math.min(...b.slice(i-59,i+1).map(x=>x.low)), hi60=Math.max(...b.slice(i-59,i+1).map(x=>x.high));
    const zone = P<=lo60*1.05 ? (P>c[i-1]?"support-bounce":"support") : P>=hi60*0.95 ? "resistance":"middle";
    const feat={trend,rev5,mom63,volume,market,relstr,commodity,zone};
    const num=[r5,r21,r63,Math.log(rv||1),ir21,rs,P/lo60-1,1-P/hi60, P/sma50-1];
    for (const h of H){ if(i+h>=b.length) continue; rows.push({sym,d,h,res:b[i+h].date,y:c[i+h]>P?1:0,ret:c[i+h]/P-1,feat,num}); }
  }
}
const SIG=["base","trend","rev5","mom63","volume","market","relstr","commodity","zone","combo"];
// ---- prospective scoring: chronological, counts from rows whose outcome date < origin date
const out=[];
for (const h of H){
  const R=rows.filter(r=>r.h===h).sort((a,b)=>a.d<b.d?-1:1);
  const byRes=[...R].sort((a,b)=>a.res<b.res?-1:1); let p=0;
  const cnt={}; let N=0,K=0; const train=[]; let w=null, lastFit="";
  const dates=[...new Set(R.map(r=>r.d))];
  let j=0;
  for (const d of dates){
    while(p<byRes.length && byRes[p].res<d){ const r=byRes[p++]; N++;K+=r.y; train.push(r); for(const s of SIG.slice(1,9)){const k=s+"|"+r.feat[s]; const o=cnt[k]||(cnt[k]=[0,0]); o[0]++;o[1]+=r.y;} }
    // combo: ridge logistic refit every ~quarter
    if(train.length>2000 && d.slice(0,7)!==lastFit && /-(01|04|07|10)$/.test(d.slice(0,7))){ lastFit=d.slice(0,7); w=fitLogit(train); }
    while(j<R.length && R[j].d===d){ const r=R[j++]; if(d<EVAL_FROM||N<500) continue;
      const base=(K+1)/(N+2); const pr={base};
      for(const s of SIG.slice(1,9)){ const o=cnt[s+"|"+r.feat[s]]||[0,0]; pr[s]=(o[1]+PRIOR*base)/(o[0]+PRIOR); }
      pr.combo = w? sigm(dot(w,xv(r))) : base;
      out.push({...r,pr}); }
  }
}
function xv(r){ return [1,...r.num.map(x=>Math.max(-3,Math.min(3,x)))]; }
function dot(w,x){let s=0;for(let i=0;i<w.length;i++)s+=w[i]*x[i];return s}
function sigm(z){return 1/(1+Math.exp(-z))}
function fitLogit(T){ const X=T.map(xv),Y=T.map(r=>r.y); let w=new Array(X[0].length).fill(0); const lam=50;
  for(let it=0;it<200;it++){ const g=w.map((wi,k)=>k?lam*wi:0); for(let i=0;i<X.length;i++){const e=sigm(dot(w,X[i]))-Y[i]; for(let k=0;k<w.length;k++) g[k]+=e*X[i][k];} for(let k=0;k<w.length;k++) w[k]-=0.5*g[k]/X.length; } return w; }
fs.writeFileSync(`scored-${SET}.json`, JSON.stringify(out));
console.log("rows",rows.length,"scored",out.length);
