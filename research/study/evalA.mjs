import fs from "node:fs";
const SET=process.argv[2]||"core"; const out=JSON.parse(fs.readFileSync(`scored-${SET}.json`,"utf8"));
const SIG=["trend","rev5","mom63","volume","market","relstr","commodity","zone","combo"];
const NT=30, Z=3.14; // two-sided 99.83% ~ z 3.14 ; use percentile bootstrap
const auc=(p,y)=>{const a=p.map((x,i)=>[x,y[i]]).sort((u,v)=>u[0]-v[0]);let r=0,n1=0,rank=1;for(let i=0;i<a.length;){let j=i;while(j<a.length&&a[j][0]===a[i][0])j++;const avg=(i+1+j)/2;for(let k=i;k<j;k++)if(a[k][1]){r+=avg;n1++}i=j}const n0=a.length-n1;return (r-n1*(n1+1)/2)/(n1*n0)};
let seed=7; const rnd=()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648};
const res=[];
for (const h of [5,21,63]){
  const R=out.filter(r=>r.h===h); const dates=[...new Set(R.map(r=>r.d))].sort();
  const block=Math.max(4,Math.ceil(h/5)); // in origin steps (5 sessions each)
  const byD=new Map(dates.map(d=>[d,[]])); R.forEach(r=>byD.get(r.d).push(r));
  const up=R.reduce((s,r)=>s+r.y,0)/R.length;
  for (const s of SIG){
    // per-date sums of squared error for s, base
    const ds=dates.map(d=>{let a=0,b=0,c=0;for(const r of byD.get(d)){a+=(r.pr[s]-r.y)**2;b+=(r.pr.base-r.y)**2;c+=0.25}return [a,b,c,byD.get(d).length]});
    const bss=(idx)=>{let a=0,b=0;for(const i of idx){a+=ds[i][0];b+=ds[i][1]}return 1-a/b};
    const all=[...dates.keys()]; const point=bss(all);
    const boots=[]; for(let k=0;k<2000;k++){const idx=[];while(idx.length<dates.length){const st=Math.floor(rnd()*(dates.length-block+1));for(let q=0;q<block;q++)idx.push(st+q)}boots.push(bss(idx))} boots.sort((a,b)=>a-b);
    const lo=boots[Math.floor(0.0008*2000)], hi=boots[Math.ceil(0.9992*2000)-1];
    const sub=(a,b)=>bss(all.filter(i=>dates[i]>=a&&dates[i]<b));
    const p=R.map(r=>r.pr[s]),y=R.map(r=>r.y);
    const br=R.reduce((t,r)=>t+(r.pr[s]-r.y)**2,0)/R.length, bb=R.reduce((t,r)=>t+(r.pr.base-r.y)**2,0)/R.length;
    const ll=-R.reduce((t,r)=>t+(r.y?Math.log(r.pr[s]):Math.log(1-r.pr[s])),0)/R.length;
    const A=auc(p,y), s1=sub("2021","2024"), s2=sub("2024","2027");
    const pass = lo>0 && s1>0 && s2>0 && A>=0.52;
    res.push({h,s,n:R.length,dates:dates.length,up:+up.toFixed(3),brier:+br.toFixed(4),brierBase:+bb.toFixed(4),coin:0.25,bss:+(100*point).toFixed(2),lo:+(100*lo).toFixed(2),hi:+(100*hi).toFixed(2),bss2123:+(100*s1).toFixed(2),bss2426:+(100*s2).toFixed(2),auc:+A.toFixed(3),logloss:+ll.toFixed(4),pass});
  }
}
console.table(res); fs.writeFileSync(`A-${SET}.json`,JSON.stringify(res));
