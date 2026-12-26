/* Elite Fitness app: diet module. Loaded in order by index.html; all modules share one global scope. */
/* ---------- DIET PLANS ---------- */
const UNIT={gm:'g',GM:'g',ml:'ml',pc:'pc',cube:'cube',slice:'slice'};
const fFind=n=>S.fMap&&S.fMap[String(n||'').toLowerCase()];
const fUnit=n=>{const f=fFind(n);return f?(UNIT[f[5]]||f[5]):(S.supps||[]).some(x=>x.toLowerCase()===String(n).toLowerCase())?'':'g'};
function mac(items){const t=[0,0,0,0];for(const it of items||[]){const f=fFind(it.n);const q=+it.q||0;if(!f||!q)continue;for(let k=0;k<4;k++)t[k]+=f[k+1]*q/100}return t}
const macTxt=t=>`<span class="mac"><b>${Math.round(t[3])}</b> kcal · P ${Math.round(t[0])}g · C ${Math.round(t[1])}g · F ${Math.round(t[2])}g</span>`;
const itTxt=it=>it.n+(it.q?' – '+it.q+(fUnit(it.n)?' '+fUnit(it.n):''):'');
function foodList(){return `<datalist id="foodl">${(S.foods||[]).map(f=>`<option value="${esc(f[0])}">`).join('')}${(S.supps||[]).map(x=>`<option value="${esc(x)}">Supplement</option>`).join('')}</datalist>`}
const MEAL0=[['Early morning','04:30'],['Breakfast','09:00'],['Lunch','13:00'],['Evening snack','17:00'],['Dinner','20:30']];
const fmtTm=t=>{if(!/^\d{1,2}:\d{2}$/.test(t||''))return '';let [h,m]=t.split(':').map(Number);const ap=h<12?'AM':'PM';h=h%12||12;return h+(m?':'+String(m).padStart(2,'0'):'')+' '+ap};
const nowTm=()=>{const d=new Date();return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};
function dietCard(d,edit){return `<div class="card diet"><div class="row"><span style="font-size:22px">🥗</span><h3 class="sp">${esc(d.name)}</h3>${edit?`<button class="lnk" data-ed="${esc(d.id)}">Edit</button>`:''}</div>
 <div class="xs" style="margin-top:4px;color:var(--red);font-weight:700">Every day · 🔔 reminder at each meal time</div>
 ${(d.meals||[]).map(m=>`<div class="meal"><b>${esc(m.t||'Meal')}${m.tm?` <span class="mtm">🕘 ${esc(fmtTm(m.tm))}</span>`:''}</b>${(m.items||[]).length?m.items.map(it=>`<div class="row sm" style="padding:2px 0"><span class="sp">${esc(it.n)}</span><span class="mut">${esc(it.q?it.q+' '+fUnit(it.n):'')}</span></div>`).join('')+(m.x?`<div class="sm mut" style="white-space:pre-line">${esc(m.x)}</div>`:'')+`<div class="xs" style="margin-top:3px">${macTxt(mac(m.items))}</div>`:`<div class="sm" style="white-space:pre-line">${esc(m.f||'')}</div>`}</div>`).join('')}
 ${(d.meals||[]).some(m=>(m.items||[]).length)?`<div class="meal"><b>Daily total</b>${macTxt(mac((d.meals||[]).flatMap(m=>m.items||[])))}</div>`:''}
 ${d.note?`<p class="sm mut" style="margin:10px 0 0;white-space:pre-line">📝 ${esc(d.note)}</p>`:''}</div>`}
function homeDiet(d){const ms=[...(d.meals||[])].sort((a,b)=>(a.tm||'99').localeCompare(b.tm||'99'));const nt=nowTm();const nx=ms.find(m=>m.tm&&m.tm>=nt);const all=ms.flatMap(m=>m.items||[]);const T=mac(all);
 const short=m=>{const it=(m.items||[]).map(x=>x.n.replace(/\s*\(.*?\)/g,'').split(',')[0]+(x.q?' '+x.q+fUnit(x.n):''));return it.length?it.slice(0,2).join(', ')+(it.length>2?' +'+(it.length-2):''):(m.f||'').split('\n').slice(0,2).join(', ')};
 return `<button class="card hd" id="hDiet" style="display:block;width:100%;text-align:left"><div class="row"><span style="font-size:22px">🥗</span><b class="sp">Today's diet</b>${all.length?`<span class="xs mut">${Math.round(T[3])} kcal · P ${Math.round(T[0])}g</span>`:''}<span class="mut">›</span></div>
 ${ms.map(m=>`<div class="hm${m===nx?' nx':''}"><span class="ht">${esc(fmtTm(m.tm)||'–')}</span><span class="hn">${esc(m.t||'Meal')}${m===nx?' <i>Next</i>':''}</span><span class="hf">${esc(short(m))}</span></div>`).join('')}</button>`}
function viewDiet(v){const c=curClient();const ds=dList(c.id);const td=new Date().getDay();
 const today=ds;const other=[];
 v.innerHTML=`<button class="lnk" id="dBack" style="margin-top:12px">‹ ${coach?'All clients':'Workout plans'}</button>
 <div class="row" style="margin-top:6px"><h2 class="sp">Diet${coach?' · '+esc(c.name):' plan'}</h2>${coach?'<button class="btn" id="newD" style="flex:none">+ Add diet</button>':''}</div>
 <p class="mut sm" style="margin:4px 0 0">${coach?esc(c.name)+' sees these plans and gets a notification when you add or change one.':'Your meals from your coach.'}</p>
 ${today.length?`<h3 style="margin-top:16px">Daily diet</h3>${today.map(d=>dietCard(d,coach)).join('')}`:''}
 ${other.length?`<h3 style="margin-top:16px">Other days</h3>${other.map(d=>dietCard(d,coach)).join('')}`:''}
 ${ds.length?'':`<div class="card empty" style="margin-top:12px">${coach?`No diet plan for ${esc(c.name)} yet. Tap <b>+ Add diet</b>.`:'No diet plan yet. Your coach will add it here, and you will get a notification.'}</div>`}`;
 $('#dBack').onclick=()=>{location.hash=coach?'#clients':'#workout'};
 const nd=$('#newD');if(nd)nd.onclick=()=>openSheet({k:'d',id:null});
 v.querySelectorAll('[data-ed]').forEach(b=>b.onclick=()=>openSheet({k:'d',id:b.dataset.ed}))}
function sheetD(sh,o){if(!coach){popSheet();return}const d0=o.id?S.diets[o.id]:null;
 o.d=o.d||(d0?JSON.parse(JSON.stringify(d0)):{id:uid(),c:S.cur,name:'',days:[],meals:MEAL0.map(([t,tm])=>({t,tm,f:'',items:[]})),note:''});const d=o.d;
 d.meals.forEach(m=>{m.items=m.items||[];if(m.f&&m.x==null&&!m.items.length){m.x=m.f}});const re=()=>{const y=sh.scrollTop;sheetD(sh,o);sh.querySelectorAll('[data-close]').forEach(b=>b.onclick=popSheet);sh.scrollTop=y};
 sh.innerHTML=`<div class="shhd"><button class="x" data-close aria-label="Back">‹</button><h2>${d0?'Edit diet':'New diet'} · ${esc(S.clients[d.c]?.name||'')}</h2><button class="btn" id="ds">Save</button></div>
 <div style="margin-top:12px"><input id="dn" placeholder="Plan name, e.g. Fat loss diet" value="${esc(d.name)}" maxlength="60" aria-label="Diet plan name"></div>
 <p class="mut xs" style="margin:8px 0 0">Every day, while ${esc(S.clients[d.c]?.name||'the client')}'s subscription is active.</p>
 ${d.meals.map((m,i)=>`<div class="card"><div class="row"><input data-mt="${i}" value="${esc(m.t)}" placeholder="Meal, e.g. Breakfast" maxlength="60" style="font-weight:700;flex:2;min-width:0"><input data-tm="${i}" type="time" value="${esc(m.tm||'')}" aria-label="Meal time" title="Reminder time" style="flex:none;width:128px;padding-left:8px;padding-right:6px"><button class="x" data-mr="${i}" aria-label="Remove meal">×</button></div>
 ${(m.items||[]).map((it,j)=>`<div class="row fit"><span class="sp sm"><b>${esc(it.n)}</b> <span class="mut">${esc(it.q?it.q+' '+fUnit(it.n):'')}</span><br>${fFind(it.n)?macTxt(mac([it])):'<span class="mac">supplement / custom</span>'}</span><button class="x" data-ir="${i}:${j}" aria-label="Remove food">×</button></div>`).join('')}
 <input data-fs="${i}" list="foodl" placeholder="🔍 Choose food, e.g. Chicken" style="margin-top:8px;width:100%" aria-label="Food"><div class="row" style="gap:6px;margin-top:6px"><input data-fq="${i}" type="number" inputmode="decimal" placeholder="Quantity (adds automatically)" enterkeyhint="done" style="flex:1;min-width:0" aria-label="Quantity"><span class="xs mut" data-fu="${i}" style="width:34px;flex:none">g</span></div>
 ${(m.items||[]).length?`<div class="xs" style="margin-top:6px">Meal total: ${macTxt(mac(m.items))}</div>`:''}
 <textarea data-mf="${i}" rows="2" placeholder="Other notes for this meal (optional)" style="width:100%;margin-top:8px;font:inherit">${esc(m.x||'')}</textarea></div>`).join('')}${foodList()}
 ${d.meals.some(m=>(m.items||[]).length)?`<div class="card" style="text-align:center"><div class="xs mut" style="text-transform:uppercase;letter-spacing:.08em;font-weight:700">Daily total</div><div style="margin-top:4px">${macTxt(mac(d.meals.flatMap(m=>m.items||[])))}</div></div>`:''}
 <button class="btn gh wide" id="dam" style="margin-top:8px">+ Add meal</button>
 <label class="sm mut" style="display:block;margin-top:12px">Notes (water, supplements, rules)<textarea id="dno" rows="3" style="width:100%;font:inherit;margin-top:6px" placeholder="3-4 litres water daily. No sugar.">${esc(d.note)}</textarea></label>
 <button class="btn wide" id="ds2" style="margin-top:12px">Save diet plan</button>${d0?'<button class="btn gh wide" id="dd" style="margin-top:8px">Delete diet plan</button>':''}`;
 sh.querySelector('#dn').oninput=e=>d.name=e.target.value;sh.querySelector('#dno').oninput=e=>d.note=e.target.value;
 sh.querySelectorAll('[data-mt]').forEach(x=>x.oninput=()=>d.meals[+x.dataset.mt].t=x.value);
 sh.querySelectorAll('[data-tm]').forEach(x=>x.onchange=()=>{d.meals[+x.dataset.tm].tm=x.value});
 sh.querySelectorAll('[data-mf]').forEach(x=>x.oninput=()=>d.meals[+x.dataset.mf].x=x.value);
 sh.querySelectorAll('[data-fs]').forEach(x=>x.oninput=()=>{const u=sh.querySelector(`[data-fu="${x.dataset.fs}"]`);if(u)u.textContent=fUnit(x.value)});
 let lastAdd=0;const addF=(i,quiet)=>{if(Date.now()-lastAdd<400)return;const n=sh.querySelector(`[data-fs="${i}"]`).value.trim();const q=sh.querySelector(`[data-fq="${i}"]`).value.trim();if(!n||!(+q>0)){if(!quiet&&q&&!n)toast('Choose a food first');return}lastAdd=Date.now();const f=fFind(n);const m=d.meals[i];m.items=m.items||[];m.items.push({n:f?f[0]:n,q});if(!f&&!(S.supps||[]).some(x=>x.toLowerCase()===n.toLowerCase()))toast('Not in the food list, added without calories');else toast('Added '+(f?f[0]:n));re();setTimeout(()=>{const nx=sh.querySelector(`[data-fs="${i}"]`);if(nx)nx.focus({preventScroll:true})},50)};
 sh.querySelectorAll('[data-fq]').forEach(x=>{const i=+x.dataset.fq;x.onchange=()=>addF(i);x.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();x.blur()}}});
 sh.querySelectorAll('[data-fs]').forEach(x=>x.addEventListener('change',()=>{const i=+x.dataset.fs;if(fFind(x.value)||(S.supps||[]).some(s=>s.toLowerCase()===x.value.trim().toLowerCase())){const q=sh.querySelector(`[data-fq="${i}"]`);if(+q.value>0)addF(i,true);else q.focus()}}));
 sh.querySelectorAll('[data-ir]').forEach(b=>b.onclick=()=>{const [i,j]=b.dataset.ir.split(':').map(Number);d.meals[i].items.splice(j,1);re()});
 sh.querySelectorAll('[data-mr]').forEach(b=>b.onclick=()=>{d.meals.splice(+b.dataset.mr,1);re()});
 sh.querySelectorAll('[data-day]').forEach(b=>b.onclick=()=>{const x=+b.dataset.day;d.days=d.days.includes(x)?d.days.filter(y=>y!==x):[...d.days,x];re()});
 sh.querySelector('#dam').onclick=()=>{d.meals.push({t:'',f:''});re();setTimeout(()=>{const t=sh.querySelectorAll('[data-mt]');const l=t[t.length-1];if(l){l.scrollIntoView({block:'center',behavior:'smooth'});l.focus()}},60)};
 const save=async()=>{d.days=[];d.name=d.name.trim();if(!d.name)return toast('Give the diet plan a name');d.meals=d.meals.map(m=>{const items=(m.items||[]).filter(it=>it.n);const x=(m.x||'').trim();return {t:(m.t||'').trim(),tm:m.tm||'',items,x,f:[...items.map(itTxt),x].filter(Boolean).join('\n')}}).filter(m=>m.f);if(!d.meals.length)return toast('Add foods to at least one meal');await put('diets',{...d});popSheet();render();toast('Diet saved for '+(S.clients[d.c]?.name||'client'))};
 sh.querySelector('#ds').onclick=save;sh.querySelector('#ds2').onclick=save;
 const dd=sh.querySelector('#dd');if(dd)dd.onclick=()=>confirmBox('Delete diet plan?','The client will no longer see it.','Delete',async()=>{await del('diets',d.id);popSheet();render()});
}
