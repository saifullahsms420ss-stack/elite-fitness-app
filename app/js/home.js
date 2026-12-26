/* Elite Fitness app: home module. Loaded in order by index.html; all modules share one global scope. */
/* ---------- HOME ---------- */
function workoutCard(w){const st=wStats(w);const prs=prsFor(w);const names=(w.ex||[]).slice(0,4).map(e=>{const ex=S.exMap[e.id];const done=(e.sets||[]).filter(isDone);let best=done.reduce((b,s)=>setVol(s)>setVol(b||{})?s:b,done[0]);return `<div class="ex-line">${th(e.id,"sm")}<span class="sp">${done.length} × ${esc(ex?ex.n:e.id)}</span><span class="mut xs">${esc(setText(ex,best))}</span></div>`}).join('');
 return `<button class="card feed wk" data-w="${esc(w.id)}"><div class="row"><div class="sp"><h3>${esc(w.title||'Workout')}</h3><div class="mut xs">${esc(ago(w.start))} · ${esc(fmtTime(w.start))}</div></div>${prs.length?`<span class="tag pr">${prs.length} PR</span>`:''}</div>
 <div class="stats"><div><b>${fmtDur(st.dur)}</b><span>Time</span></div><div><b>${fmtN(st.vol)} kg</b><span>Volume</span></div><div><b>${st.sets}</b><span>Sets</span></div></div>
 <div style="margin-top:8px">${names}${(w.ex||[]).length>4?`<div class="mut xs">+${w.ex.length-4} more exercises</div>`:''}</div></button>`}
function viewHome(v){if(admin)return viewCoachHome(v);pushCardLater();const c=curClient();const ds=coach?[]:dList(c.id);const tdD=ds;const ws=wList(c.id);const now=Date.now();const wk=weekStart(now);const tw=ws.filter(w=>w.start>=wk);let vol=0,sets=0;tw.forEach(w=>{const s=wStats(w);vol+=s.vol;sets+=s.sets});
 const tp=!S.active?todayPlans(c.id):[];
 v.innerHTML=`${coach?'':faceStep()}<div class="hhd"><div class="xs mut">${new Date().toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long'})}</div><h1>${hello()}, ${esc((c.name||'').split(' ')[0])}</h1></div>
 ${tp.length?`<div class="tday"><div class="xs">TODAY'S WORKOUT</div>${tp.map(r=>`<div class="row" style="margin-top:6px"><div class="sp"><b>${esc(r.name)}</b><small>${r.ex.length} exercises · ${r.ex.reduce((t,x)=>t+(+x.n||0),0)} sets</small></div><button class="btn tbtn" data-tp="${esc(r.id)}">Start</button></div>`).join('')}</div>`:''}
 <div class="card row lk" data-nav="progress" role="button" tabindex="0"><div class="sp"><div class="mut xs">This week ›</div><div style="font-size:22px;font-weight:800;letter-spacing:-.02em">${tw.length} workout${tw.length===1?'':'s'}</div><div class="mut xs">${fmtN(vol)} kg volume · ${sets} sets</div></div><button class="btn gh" id="go">${S.active?'Resume':tp.length?'Other plan':'Start workout'}</button></div>
 ${S.active?`<div class="card row" style="border-color:var(--red)"><div class="sp"><b>Workout in progress</b><div class="mut xs">${esc(S.active.title)} · started ${esc(fmtTime(S.active.start))}</div></div><a class="btn" href="#workout">Resume</a></div>`:''}
 ${greetCard()}${tdD.length?homeDiet(tdD[0]):''}
 <div class="sec"><h3>Recent workouts</h3>${ws.length>5?'<a class="xs" href="#progress">See all ›</a>':''}</div>
 ${ws.length?`<div class="card lst">${ws.slice(0,5).map(w=>{const st=wStats(w);return `<button class="arow" data-w="${esc(w.id)}"><span class="si ic">${SI.gym}</span><span class="sp"><b>${esc(w.title||'Workout')}</b><small>${fmtN(st.vol)} kg · ${st.sets} sets · ${Math.round(((w.end||w.start)-w.start)/60000)} min</small></span><small class="mut">${esc(ago(w.start))}</small></button>`}).join('')}</div>`:`<div class="card empty2"><img src="mark.png" alt="" class="wm"><b>No workouts yet</b><p class="mut sm">${coach?`Workouts ${esc(c.name)} logs will show here.`:'Start your first workout from your coach\'s plan. It will show here.'}</p></div>`}
`;
 $('#go').onclick=()=>{location.hash='#workout'};if($('#hDiet'))$('#hDiet').onclick=()=>{location.hash='#diet'};
 v.querySelectorAll('[data-tp]').forEach(b=>b.onclick=()=>{const r=S.routines[b.dataset.tp];newWorkout(r.name,r.ex.map(x=>exEntry(x.id,x.n)))});
 v.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>openSheet({k:'w',id:b.dataset.w}));
}
