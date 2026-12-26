/* Elite Fitness app: progress module. Loaded in order by index.html; all modules share one global scope. */
/* ---------- PROGRESS ---------- */
const PM={vol:['Volume',' kg'],dur:['Duration',' min'],sets:['Sets',''],reps:['Reps',''],n:['Workouts','']};
let pMetric='vol',pMode='w';
const monthStart=t=>{const d=new Date(t);return new Date(d.getFullYear(),d.getMonth(),1).getTime()};
const prevMonth=k=>{const d=new Date(k);return new Date(d.getFullYear(),d.getMonth()-1,1).getTime()};
const prevWeek=k=>weekStart(k-DAY);
function periodAgg(ws,keyf){const m={};for(const w of ws){const k=keyf(w.start);const a=m[k]||(m[k]={k,ws:[],vol:0,dur:0,sets:0,reps:0,n:0});const s=wStats(w);a.ws.push(w);a.vol+=s.vol;a.dur+=s.dur/6e4;a.sets+=s.sets;a.reps+=s.reps;a.n++}return m}
const weekAgg=ws=>periodAgg(ws,weekStart);
const pct=(a,b)=>b?Math.round((a-b)/b*100):null;
const dl=(a,b)=>{const p=pct(a,b);return p===null?'<span class="delta mut">–</span>':`<span class="delta ${p>=0?'up':'dn2'}">${p>=0?'▲':'▼'} ${Math.abs(p)}%</span>`};
const pLabel=(k,m)=>m==='w'?'Week of '+new Date(k).toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'}):new Date(k).toLocaleDateString(undefined,{month:'long',year:'numeric'});
function viewProgress(v){if(admin&&!S.progOne)return viewTeamProgress(v);viewProgressOne(v);if(admin){v.insertAdjacentHTML('afterbegin','<button class="backl" id="pback">‹ All members</button>');$('#pback').onclick=()=>{S.progOne=false;render();window.scrollTo(0,0)}}}
function viewProgressOne(v){const c=curClient();const ws=wList(c.id);const isW=pMode==='w';const keyf=isW?weekStart:monthStart,prev=isW?prevWeek:prevMonth;const agg=periodAgg(ws,keyf);const cur=keyf(Date.now());const last=prev(cur);
 const z={vol:0,dur:0,sets:0,reps:0,n:0,ws:[]};const A=agg[cur]||z,B=agg[last]||z;
 const ks=[cur];for(let i=0;i<11;i++)ks.unshift(prev(ks[0]));const bars=ks.map(k=>agg[k]||{...z,k});
 const mx=Math.max(1,...bars.map(w=>w[pMetric]));
 const sc={};A.ws.forEach(w=>{const m=musclesOf(w);for(const k in m)sc[k]=(sc[k]||0)+m[k]});
 const tw=weekStart(Date.now());const wagg=weekAgg(ws);
 const days=new Set(ws.map(w=>new Date(w.start).setHours(0,0,0,0)));const cs=tw-28*DAY;let cal='';for(let i=0;i<35;i++){const dd=new Date(cs+i*DAY+DAY/2);dd.setHours(0,0,0,0);const t=dd.getTime();cal+=`<span class="${days.has(t)?'on':''} ${t===new Date().setHours(0,0,0,0)?'td':''} ${t>Date.now()?'o':''}">${dd.getDate()}</span>`}
 let streak=0;for(let k=tw,g=0;g<520;g++,k=prevWeek(k)){if(wagg[k])streak++;else if(k!==tw)break}
 const all=Object.values(agg).sort((a,b)=>b.k-a.k);const per=isW?'week':'month';
 v.innerHTML=`<h2 style="margin:14px 0 4px">Progress · ${esc(c.name)}</h2>
 <div class="seg"><button class="${isW?'on':''}" data-pmo="w">Weekly</button><button class="${!isW?'on':''}" data-pmo="m">Monthly</button></div>
 <p class="mut sm" style="margin:0">This ${per} compared with last ${per}</p>
 <div class="kp" style="margin-top:10px"><div><span>Workouts</span><div class="big">${A.n}</div>${dl(A.n,B.n)}</div><div><span>Volume</span><div class="big">${fmtN(A.vol)}<small style="font-size:16px"> kg</small></div>${dl(A.vol,B.vol)}</div><div><span>Sets</span><div class="big">${A.sets}</div>${dl(A.sets,B.sets)}</div><div><span>Reps</span><div class="big">${fmtN(A.reps)}</div>${dl(A.reps,B.reps)}</div></div>
 <div class="card"><div class="row"><h3 class="sp">Last 12 ${per}s</h3><span class="mut xs">${streak} week streak</span></div>
 <div class="seg">${Object.entries(PM).map(([k,[l]])=>`<button class="${pMetric===k?'on':''}" data-pm="${k}">${l}</button>`).join('')}</div>
 <div class="bars">${bars.map(w=>`<div><i class="${w.k===cur?'cur':''}" style="height:${(w[pMetric]/mx*100).toFixed(1)}%">${w[pMetric]?`<em>${fmtN(w[pMetric])}</em>`:''}</i><small>${esc(isW?new Date(w.k).toLocaleDateString(undefined,{day:'numeric',month:'numeric'}):new Date(w.k).toLocaleDateString(undefined,{month:'short'}))}</small></div>`).join('')}</div></div>
 <div class="card"><h3>Muscles trained this ${per}</h3><p class="mut xs" style="margin:2px 0 8px">Sets per muscle (secondary muscles count half)</p>${Object.keys(sc).length?heatBody(sc)+muscleBars(sc):`<p class="mut">No sets logged this ${per} yet.</p>`}</div>
 <div class="card"><h3 style="margin-bottom:8px">Training days</h3><div class="cal">${['M','T','W','T','F','S','S'].map(d=>`<b>${d}</b>`).join('')}${cal}</div></div>
 <h2 style="margin-top:18px">${isW?'Weekly':'Monthly'} history</h2>
 ${all.length?all.map(w=>{const pv=agg[prev(w.k)];return `<button class="card wk" data-wk="${w.k}"><div class="row"><b class="sp">${esc(pLabel(w.k,pMode))}</b><span class="mut">›</span></div><div class="stats"><div><b>${w.n}</b><span>Workouts</span></div><div><b>${fmtN(w.vol)} kg</b><span>Volume ${pv?dl(w.vol,pv.vol):''}</span></div><div><b>${w.sets}</b><span>Sets · ${fmtN(w.reps)} reps</span></div></div></button>`}).join(''):'<div class="card empty">History builds up as workouts are logged.</div>'}`;
 v.querySelectorAll('[data-pm]').forEach(b=>b.onclick=()=>{pMetric=b.dataset.pm;render()});
 v.querySelectorAll('[data-pmo]').forEach(b=>b.onclick=()=>{pMode=b.dataset.pmo;render()});
 v.querySelectorAll('[data-wk]').forEach(b=>b.onclick=()=>openSheet({k:'wk',id:+b.dataset.wk,m:pMode}));
}
function sheetWeek(sh,o){const c=curClient();const keyf=o.m==='m'?monthStart:weekStart;const ws=wList(c.id).filter(w=>keyf(w.start)===o.id);const agg=periodAgg(ws,keyf)[o.id]||{vol:0,sets:0,reps:0,n:0,dur:0};const sc={};ws.forEach(w=>{const m=musclesOf(w);for(const k in m)sc[k]=(sc[k]||0)+m[k]});
 const exs={};ws.forEach(w=>w.ex.forEach(e=>{const a=exs[e.id]||(exs[e.id]={sets:0,reps:0,vol:0,best:null});e.sets.forEach(s=>{a.sets++;a.reps+=+s.r||0;a.vol+=setVol(s);if(!a.best||(+s.kg||0)>(+a.best.kg||0))a.best=s})}));
 sh.innerHTML=`<div class="shhd"><button class="x" data-close aria-label="Back">‹</button><h2>${esc(pLabel(o.id,o.m||'w'))}</h2></div>
 <div class="kp" style="margin-top:12px"><div><span>Workouts</span><div class="big">${agg.n}</div></div><div><span>Volume</span><div class="big">${fmtN(agg.vol)} kg</div></div><div><span>Sets</span><div class="big">${agg.sets}</div></div><div><span>Time</span><div class="big">${fmtDur(agg.dur*6e4)}</div></div></div>
 ${Object.keys(sc).length?`<div class="card"><h3>Muscles</h3>${heatBody(sc)}${muscleBars(sc)}</div>`:''}
 <div class="card"><h3>Exercises</h3><div class="scroll"><table class="hist"><tr><th>Exercise</th><th>Sets</th><th>Reps</th><th>Volume</th><th>Top set</th></tr>${Object.entries(exs).map(([id,a])=>{const ex=S.exMap[id];return `<tr><td>${esc(ex?ex.n:id)}</td><td>${a.sets}</td><td>${a.reps}</td><td>${fmtN(a.vol)}</td><td>${esc(setText(ex,a.best))}</td></tr>`}).join('')}</table></div></div>
 <h3 style="margin-top:14px">Workouts</h3>${ws.map(workoutCard).join('')}`;
 sh.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>openSheet({k:'w',id:b.dataset.w}));
}
