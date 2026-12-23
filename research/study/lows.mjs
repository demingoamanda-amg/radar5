import fs from "node:fs";
const arg=k=>{const a=process.argv.find(x=>x.startsWith(k+"="));return a?a.slice(k.length+1):null};
const SET=arg("set")||"confirm", LB=+(arg("lb")||126), CTRL=process.argv.includes("control");
const U=JSON.parse(fs.readFileSync("universe-all.json","utf8")).filter(r=>r.set===SET);
const tick=p=>p<0.1?0.001:0.005; const r3=x=>Math.round(x*1000)/1000; const mean=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:NaN;
let seed=21; const rnd=()=>{seed=(seed+0x6D2B79F5)|0;let t=Math.imul(seed^(seed>>>15),1|seed);t=(t+Math.imul(t^(t>>>7),61|t))^t;return ((t^(t>>>14))>>>0)/4294967296};
const load=s=>{try{const b=JSON.parse(fs.readFileSync(`barsall/${s}.json`));return b.length>300?b:null}catch{return null}};
const T=[]; const D=[];
for(const r of U){ const sym=r.c+".AX"; const b=load(sym); if(!b) continue; const c=b.map(x=>x.close); let i=LB+30;
  while(i<b.length-30){ const d=b[i].date,P=c[i]; if(d<"2008-01-01"){i++;continue}
    const v30=mean(b.slice(i-29,i+1).map(x=>x.volume)), mv=mean(b.slice(i-20,i+1).map(x=>(x.high-x.low)/x.low));
    if(!(P>=0.2&&P<=2&&v30>=3e6&&mv>=0.04)){i++;continue}
    let L=Math.min(...b.slice(i-21-LB,i-21).map(x=>x.low)); const dist=P/L-1;
    if(!(dist>=0.01&&dist<=0.20)){i++;continue}
    if(CTRL){ const dd=0.01+rnd()*0.19; L=P/(1+dd); }
    const t=tick(L); L=r3(Math.floor(L/t)*t); if(L<=0){i++;continue}
    let fill=-1,px=0; for(let k=i+1;k<=i+10;k++){ const o=b[k].open||b[k].close; if(o<=L){fill=k;px=o;break} if(b[k].low<L){fill=k;px=L;break} }
    if(fill<0){i+=10;continue}
    const TG=L*1.05, ST=L*0.97; let ex=null,how="";
    for(let k=fill;k<fill+5;k++){ const o=b[k].open||b[k].close; const first=k===fill; const canT=!first||o<=L;
      if(canT&&b[k].high>=TG){ex=(!first&&o>TG)?o:TG;how="target";break} if(c[k]<ST){ex=c[k]-t;how="stop";break} }
    if(ex===null){ex=c[fill+4]-t;how="time"}
    // lost the low? any close < 0.97L within 5 sessions; further fall: min close over next 21 sessions vs L
    let lost=false; for(let k=fill;k<fill+5;k++) if(c[k]<ST){lost=true;break}
    const further = Math.min(...c.slice(fill,fill+21))/L-1;
    T.push({sym,d:b[fill].date,net:ex/px-1-6/5000,how,lost,further}); i=fill+6; } }
const ms=[...new Set(T.map(t=>t.d.slice(0,7)))]; const per=new Map(ms.map(m=>[m,[0,0]])); T.forEach(t=>{const p=per.get(t.d.slice(0,7));p[0]+=t.net;p[1]++}); const arr=[...per.values()];
const B=[]; for(let z=0;z<4000;z++){let s=0,n=0;for(let k=0;k<arr.length;k++){const p=arr[Math.floor(rnd()*arr.length)];s+=p[0];n+=p[1]}B.push(s/n)} B.sort((a,b)=>a-b);
const pc=x=>(100*x).toFixed(1)+"%"; const lost=T.filter(t=>t.lost);
console.log(JSON.stringify({set:SET,lb:LB,control:CTRL,trades:T.length,stocks:new Set(T.map(t=>t.sym)).size,netMean:(100*mean(T.map(t=>t.net))).toFixed(2)+"%",ci99_55:[pc(B[9]),pc(B[3990])],reached5:pc(T.filter(t=>t.how==="target").length/T.length),lostLow:pc(lost.length/T.length),fallAfterLost21:pc(mean(lost.map(t=>t.further))),stopMean:pc(mean(T.filter(t=>t.how==="stop").map(t=>t.net)))}));
