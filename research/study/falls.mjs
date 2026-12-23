import fs from "node:fs";
const arg=k=>{const a=process.argv.find(x=>x.startsWith(k+"="));return a?a.slice(k.length+1):null};
const SET=arg("set")||"confirm", MODE=arg("mode")||"E1", H=+(arg("h")||5), CTRL=process.argv.includes("control"), GONE=arg("gone");
let U=JSON.parse(fs.readFileSync("universe-all.json","utf8")).filter(r=>r.set===SET); if(GONE) U=U.filter(r=>String(r.gone)===GONE);
const tick=p=>p<0.1?0.001:0.005; const mean=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:NaN;
let seed=33; const rnd=()=>{seed=(seed+0x6D2B79F5)|0;let t=Math.imul(seed^(seed>>>15),1|seed);t=(t+Math.imul(t^(t>>>7),61|t))^t;return ((t^(t>>>14))>>>0)/4294967296};
const load=s=>{try{const b=JSON.parse(fs.readFileSync(`barsall/${s}.json`));return b.length>300?b:null}catch{return null}};
const T=[];
for(const r of U){ const b=load(r.c+".AX"); if(!b) continue; const c=b.map(x=>x.close);
  const tr=b.map((x,i)=>i?Math.max(x.high-x.low,Math.abs(x.high-c[i-1]),Math.abs(x.low-c[i-1])):x.high-x.low);
  let i=160;
  while(i<b.length-H-13){ const d=b[i].date,P=c[i]; if(d<"2008-01-01"){i++;continue}
    const v30=mean(b.slice(i-29,i+1).map(x=>x.volume)), mv=mean(b.slice(i-20,i+1).map(x=>(x.high-x.low)/x.low));
    if(!(P>=0.2&&P<=2&&v30>=3e6&&mv>=0.04)){i++;continue}
    let ev, gap=false;
    if(CTRL) ev = rnd()<0.02;
    else { const atr=mean(tr.slice(i-23,i-9)); const lo=Math.min(...b.slice(i-125,i+1).map(x=>x.low)); ev = (c[i-10]-P)>=4*atr && P<=lo*1.10;
      if(ev) for(let k=i-9;k<=i;k++) if(b[k].open<=c[k-1]*0.92) gap=true; }
    if(!ev){i++;continue}
    let en=-1;
    if(MODE==="E1") en=i+1; else { for(let k=i+1;k<=i+10;k++) if(c[k]>b[k-1].high){en=k+1;break} }
    if(en<0||en+H>=b.length){i+=20;continue}
    const E=(b[en].open||c[en])+tick(c[en]); const X=c[en+H-1]-tick(c[en+H-1]);
    const hi=Math.max(...b.slice(en,en+H).map(x=>x.high)), mn=Math.min(...c.slice(en,en+H));
    T.push({sym:r.c,d:b[en].date,net:X/E-1-6/5000,up:X>E,reb:hi>=E*1.10,fall:mn<=E*0.90,mn:mn/E-1,gap});
    i+=20; } }
const ms=[...new Set(T.map(t=>t.d.slice(0,7)))]; const per=new Map(ms.map(m=>[m,[0,0]])); T.forEach(t=>{const p=per.get(t.d.slice(0,7));p[0]+=t.net;p[1]++}); const arr=[...per.values()];
const B=[]; for(let z=0;z<4000;z++){let s=0,n=0;for(let k=0;k<arr.length;k++){const p=arr[Math.floor(rnd()*arr.length)];s+=p[0];n+=p[1]}B.push(s/n)} B.sort((a,b)=>a-b);
const pc=x=>(100*x).toFixed(1)+"%"; const f=T.filter(t=>t.fall); const g=T.filter(t=>t.gap), ng=T.filter(t=>!t.gap);
console.log(JSON.stringify({set:SET,gone:GONE,mode:MODE,h:H,control:CTRL,trades:T.length,net:pc(mean(T.map(t=>t.net))),ci:[pc(B[16]),pc(B[3983])],closeHigher:pc(T.filter(t=>t.up).length/T.length),rebound10:pc(T.filter(t=>t.reb).length/T.length),keepFalling10:pc(f.length/T.length),lowestWhenFalling:pc(mean(f.map(t=>t.mn))),gapNews:g.length+" "+pc(mean(g.map(t=>t.net))),noGap:ng.length+" "+pc(mean(ng.map(t=>t.net)))}));
