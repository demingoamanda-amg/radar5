import fs from "node:fs";
const arg=k=>{const a=process.argv.find(x=>x.startsWith(k+"="));return a?a.slice(k.length+1):null};
const SET=arg("set")||"confirm", V=arg("v")||"base", CTRL=process.argv.includes("control");
const U=JSON.parse(fs.readFileSync("universe-all.json","utf8")).filter(r=>r.set===SET||SET==="all");
const grp=new Map(JSON.parse(fs.readFileSync("universe-all.json","utf8")).map(r=>[r.c+".AX",r.g]));
const tick=p=>p<0.1?0.001:0.005; const r3=x=>Math.round(x*1000)/1000; const mean=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:NaN;
let seed=9; const rnd=()=>{seed=(seed+0x6D2B79F5)|0;let t=Math.imul(seed^(seed>>>15),1|seed);t=(t+Math.imul(t^(t>>>7),61|t))^t;return ((t^(t>>>14))>>>0)/4294967296};
const dists=JSON.parse(fs.readFileSync("dists.json"));
const load=s=>{try{const b=JSON.parse(fs.readFileSync(`barsall/${s}.json`));return b.length>300?b:null}catch{return null}};
// sector: per date per group sum of 21d returns over ALL stocks (both sets)
let SEC=null; if(V==="H3"){ SEC=new Map(); for(const r of JSON.parse(fs.readFileSync("universe-all.json","utf8"))){ const b=load(r.c+".AX"); if(!b) continue; for(let i=21;i<b.length;i++){ const k=b[i].date+"|"+r.g; const o=SEC.get(k)||[0,0]; o[0]+=b[i].close/b[i-21].close-1; o[1]++; SEC.set(k,o);} } }
const IX=load("^AXSO"); const ixm=new Map(); if(IX){ const c=IX.map(x=>x.close); IX.forEach((x,i)=>{ if(i>=49) ixm.set(x.date, c[i]>mean(c.slice(i-49,i+1))); }); }
const ixUp=d=>{ if(ixm.has(d)) return ixm.get(d); return true; };
function cs(b,from,to,E){ let n=0,k=0,last=-99; for(let j=Math.max(from,1);j<to;j++){ if(j-last<5) continue; if(b[j-1].close>E*1.01&&b[j].low<=E){ if(j+4>=to) continue; let res=0; for(let q=j;q<j+5;q++){ if(b[q].high>=E*1.05){res=1;break} if(b[q].close<E*0.97) break;} n++;k+=res;last=j; } } return [n,k]; }
const rsi=(c,i)=>{let g=0,l=0;for(let k=i-13;k<=i;k++){const d=c[k]-c[k-1]; if(d>0)g+=d; else l-=d;} return l===0?100:100-100/(1+g/l)};
const useConf = V==="H4"||V==="H5"||V==="C", stopOrder = V==="X1"||V==="X2"||V==="C";
const T=[];
for(const r of U){ const sym=r.c+".AX"; const b=load(sym); if(!b) continue; const c=b.map(x=>x.close);
  const e50=[c[0]],e20=[c[0]],e100=[c[0]]; for(let i=1;i<c.length;i++){ e50.push(2/51*c[i]+49/51*e50[i-1]); e20.push(2/21*c[i]+19/21*e20[i-1]); e100.push(2/101*c[i]+99/101*e100[i-1]); }
  const atr=b.map((x,i)=>i?Math.max(x.high-x.low,Math.abs(x.high-c[i-1]),Math.abs(x.low-c[i-1])):x.high-x.low);
  let i=260;
  while(i<b.length-8){ const d=b[i].date, P=c[i]; if(d<"2008-01-01"){i++;continue}
    const v30=mean(b.slice(i-29,i+1).map(x=>x.volume)), mv=mean(b.slice(i-20,i+1).map(x=>(x.high-x.low)/x.low));
    if(!(P>=0.2&&P<=2&&v30>=3e6&&mv>=0.04&&P>e50[i])){i++;continue}
    if((V==="H1"||V==="C") && rsi(c,i)>=75){i++;continue}
    if((V==="H2"||V==="C") && !ixUp(d)){i++;continue}
    if(V==="H3"){ const o=SEC.get(d+"|"+r.g); const own=c[i]/c[i-21]-1; if(!o||o[1]<2||(o[0]-own)/(o[1]-1)<=0){i++;continue} }
    let E=null; const t=tick(P);
    if(CTRL){ E=r3(Math.floor(P*(1-dists[Math.floor(rnd()*dists.length)])/t)*t); }
    else { let x=r3(Math.floor(P*0.99/t)*t); const q=[]; while(x>=P*0.8){const [n,k]=cs(b,i-249,i+1,x); q.push([x,n>=6&&k/n>=0.65]); x=r3(x-t);} 
      for(let a=0;a<q.length;a++){ if(!q[a][1]) continue; let s=a; while(s>0&&q[s-1][1]) s--; let e=a; while(e+1<q.length&&q[e+1][1]) e++; if(e-s+1>=3){E=q[a][0];break} } }
    if(E===null||E<=0){i++;continue}
    if(V==="H6" && ![e20[i],e50[i],e100[i]].some(m=>Math.abs(m/E-1)<=0.01)){i++;continue}
    const a14=mean(atr.slice(i-13,i+1));
    // entry
    let fill=-1, px=0, entryMkt=false;
    for(let k=i+1;k<=Math.min(i+10,b.length-2);k++){
      if(!useConf){ const o=b[k].open||b[k].close; if(o<=E){fill=k;px=o;entryMkt=false;break} if(b[k].low<E){fill=k;px=E;break} }
      else if(b[k].low<=E){ const j=k, k1=k+1; if(k1>=b.length) break;
        let okv=true; if(V==="H5"||V==="C"){ const vs=b.slice(j-20,j).map(x=>x.volume).sort((a,b)=>a-b); const med=vs[10]; const rng=b[j].high-b[j].low; okv = med>0 && b[j].volume>=1.5*med && rng>0 && (b[j].close-b[j].low)/rng>=0.5; }
        if(okv && c[k1]>c[j] && c[k1]>=E){ fill=k1; px=c[k1]+tick(c[k1]); entryMkt=true; }
        break; } }
    if(fill<0){ i+=10; continue; }
    if(fill+5>=b.length) break;
    const base = useConf ? px : E; const TG=base*1.05, ST=V==="X2"?E-1.5*a14:base*0.97, tk=tick(base); let ex=null, how="";
    for(let k=(useConf?fill+1:fill);k<fill+5+(useConf?1:0);k++){ if(k>=b.length) break;
      const o=b[k].open||b[k].close; const first = !useConf && k===fill;
      if(stopOrder){ if(o<=ST && !first){ ex=o-tk; how="stop"; break; } if(b[k].low<=ST){ ex= first&&o<=ST? o-tk : ST; how="stop"; break; } }
      const canT = !first || o<=E;
      if(canT && b[k].high>=TG){ ex=(!first&&o>TG)?o:TG; how="target"; break; }
      if(!stopOrder && c[k]<ST){ ex=c[k]-tk; how="stop"; break; } }
    if(ex===null){ const k=Math.min(b.length-1, fill+4+(useConf?1:0)); ex=c[k]-tk; how="time"; }
    const net=ex/px-1-6/5000; T.push({sym,d:b[fill].date,net,how}); i=fill+6;
  } }
const ms=[...new Set(T.map(t=>t.d.slice(0,7)))]; const per=new Map(ms.map(m=>[m,[0,0]])); T.forEach(t=>{const p=per.get(t.d.slice(0,7));p[0]+=t.net;p[1]++}); const arr=[...per.values()];
const B=[]; for(let z=0;z<4000;z++){let s=0,n=0;for(let k=0;k<arr.length;k++){const p=arr[Math.floor(rnd()*arr.length)];s+=p[0];n+=p[1]}B.push(s/n)} B.sort((a,b)=>a-b);
const pc=x=>(100*x).toFixed(2)+"%"; const by=k=>T.filter(t=>t.how===k);
const res={set:SET,v:V,control:CTRL,trades:T.length,stocks:new Set(T.map(t=>t.sym)).size,netMean:pc(mean(T.map(t=>t.net))),ci99_44:[pc(B[11]),pc(B[3988])],win:pc(by("target").length/T.length),stopN:by("stop").length,stopMean:pc(mean(by("stop").map(t=>t.net))),pre2018:T.filter(t=>t.d<"2018").length,since2018:pc(mean(T.filter(t=>t.d>="2018").map(t=>t.net)))};
console.log(JSON.stringify(res)); fs.writeFileSync(`F-${SET}-${V}${CTRL?"-ctrl":""}.json`,JSON.stringify(T));
