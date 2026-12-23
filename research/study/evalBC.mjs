import fs from "node:fs";
const stocks=JSON.parse(fs.readFileSync("../universe.json","utf8")).symbols;
const L=s=>JSON.parse(fs.readFileSync(`bars/${s}.json`,"utf8"));
const COST=0.01, HB=21, FROM="2021-01-01";
const mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
let seed=11; const rnd=()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648};
const trades={}; const add=(k,d,r)=>(trades[k]||(trades[k]=[])).push([d,r]);
const qrows=[];
for(const sym of stocks){ const b=L(sym), c=b.map(x=>x.close);
  for(let i=260;i<b.length-HB-1;i+=5){ const d=b[i].date; const P=c[i];
    const lo60=Math.min(...b.slice(i-59,i+1).map(x=>x.low));
    const zone=P<=lo60*1.05?(P>c[i-1]?"bounce":"support"):"other";
    let atr=0; for(let k=i-13;k<=i;k++) atr+=Math.max(b[k].high-b[k].low,Math.abs(b[k].high-c[k-1]),Math.abs(b[k].low-c[k-1])); atr=atr/14/P;
    // C: quantiles (5y empirical window, register-52 style) vs naive normal 60d vol, for h in 5,21,63
    if(d>=FROM) for(const h of [5,21,63]){ if(i+h>=b.length) continue; const st=Math.max(0,i-1260); const lr=[]; for(let k=st;k+h<=i;k++) lr.push(Math.log(c[k+h]/c[k])); if(lr.length<250) continue; lr.sort((a,b)=>a-b);
      const q=p=>lr[Math.floor(p*(lr.length-1))]; const r1=[];for(let k=i-59;k<=i;k++) r1.push(Math.log(c[k]/c[k-1])); const m=mean(r1), sd=Math.sqrt(mean(r1.map(x=>(x-m)**2)));
      const y=Math.log(c[i+h]/P); qrows.push({h,d,y,e:[q(0.1),q(0.9)],n:[-1.2816*sd*Math.sqrt(h),1.2816*sd*Math.sqrt(h)]}); }
    if(d<FROM) continue;
    const E=b[i+1].open||b[i+1].close; // entry next open
    for(const [name,tp,sl] of [["fixed",0.05,0.03],["atr",2*atr,1.2*atr]]){
      let r=null; const T=E*(1+tp), S=E*(1-sl);
      for(let k=i+1;k<=i+HB;k++){ const hitS=b[k].low<=S, hitT=b[k].high>=T;
        if(hitS){ r=(k===i+1&&b[k].open<S? b[k].open:S)/E-1; break; } // conservative: stop first; gap below stop fills at open
        if(hitT){ r=(k===i+1&&b[k].open>T? b[k].open:T)/E-1; break; } }
      if(r===null) r=c[i+HB]/E-1;
      r-=COST; add(name+"|all",d,r); if(zone!=="other") add(name+"|support",d,r); if(zone==="bounce") add(name+"|bounce",d,r);
    }
  }
}
const res=[];
for(const [k,t] of Object.entries(trades)){ const dates=[...new Set(t.map(x=>x[0]))].sort(); const di=new Map(dates.map((d,i)=>[d,i])); const per=dates.map(()=>[0,0]); t.forEach(([d,r])=>{const p=per[di.get(d)];p[0]+=r;p[1]++});
  const mu=idx=>{let s=0,n=0;for(const i of idx){s+=per[i][0];n+=per[i][1]}return s/n}; const all=[...dates.keys()];
  const B=[]; for(let z=0;z<2000;z++){const idx=[];while(idx.length<dates.length){const st=Math.floor(rnd()*(dates.length-5));for(let q=0;q<6;q++)idx.push(st+q)}B.push(mu(idx))} B.sort((a,b)=>a-b);
  const win=t.filter(x=>x[1]>0).length/t.length;
  res.push({k,trades:t.length,dates:dates.length,win:+(100*win).toFixed(1),netMean:+(100*mu(all)).toFixed(2),lo:+(100*B[Math.floor(0.0042*2000)]).toFixed(2),hi:+(100*B[Math.ceil(0.9958*2000)-1]).toFixed(2),p2123:+(100*mu(all.filter(i=>dates[i]<"2024"))).toFixed(2),p2426:+(100*mu(all.filter(i=>dates[i]>="2024"))).toFixed(2)}); }
console.table(res);
const C=[]; for(const h of [5,21,63]){ const R=qrows.filter(r=>r.h===h); for(const m of ["e","n"]){ let cov=0,w=0,is=0; for(const r of R){const [l,u]=r[m]; cov+=r.y>=l&&r.y<=u; w+=u-l; is+=(u-l)+(2/0.2)*(Math.max(0,l-r.y)+Math.max(0,r.y-u));} C.push({h,method:m==="e"?"empirical 5y (reg52)":"naive normal 60d",n:R.length,coverage:+(100*cov/R.length).toFixed(1),width:+(w/R.length).toFixed(3),intervalScore:+(is/R.length).toFixed(3)}); } }
console.table(C); fs.writeFileSync("BC.json",JSON.stringify({res,C}));
