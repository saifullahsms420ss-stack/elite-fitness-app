/* Elite Fitness app: core module. Loaded in order by index.html; all modules share one global scope. */
/* ---------- helpers ---------- */
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const DAY=864e5;
const fmtN=n=>Math.round(n).toLocaleString();
const fmtKg=n=>(Math.round(n*10)/10).toLocaleString()+' kg';
const fmtDur=ms=>{const m=Math.round(ms/6e4);return m<60?m+'m':Math.floor(m/60)+'h '+(m%60)+'m'};
const fmtClock=s=>{s=Math.max(0,Math.round(s));const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return (h?h+':'+String(m).padStart(2,'0'):m)+':'+String(x).padStart(2,'0')};
const parseTime=v=>{v=String(v||'').trim();if(!v)return 0;if(v.includes(':')){const p=v.split(':').map(Number);return p.reduce((a,b)=>a*60+(b||0),0)}return Number(v)||0};
const fmtDate=t=>new Date(t).toLocaleDateString(undefined,{weekday:'short',day:'numeric',month:'short',year:new Date(t).getFullYear()===new Date().getFullYear()?undefined:'numeric'});
const fmtTime=t=>new Date(t).toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'});
const weekStart=t=>{const d=new Date(t);d.setHours(0,0,0,0);const w=(d.getDay()+6)%7;d.setDate(d.getDate()-w);return d.getTime()};
const ago=t=>{const d=Math.floor((weekStart(Date.now())===weekStart(t)?0:0)+(new Date().setHours(0,0,0,0)-new Date(t).setHours(0,0,0,0))/DAY);return d<=0?'Today':d===1?'Yesterday':d<7?d+' days ago':fmtDate(t)};
const ls={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const toast=m=>{const t=document.createElement('div');t.className='toast';t.textContent=m;document.body.append(t);setTimeout(()=>t.remove(),2200)};

/* ---------- v2.0 line icons (Lucide style) + app version ---------- */
const APP_VERSION='2.0';
const svgI=p=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const SI={
 moon:svgI('<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>'),
 bell:svgI('<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>'),
 belloff:svgI('<path d="M8.7 3A6 6 0 0 1 18 8a21.3 21.3 0 0 0 .6 5"/><path d="M17 17H3s3-2 3-9a4.67 4.67 0 0 1 .3-1.7"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/><path d="m2 2 20 20"/>'),
 gym:svgI('<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/>'),
 users:svgI('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>'),
 tpl:svgI('<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M9 12h6M9 16h4"/>'),
 menu:svgI('<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>'),
 photo:svgI('<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21"/>'),
 invite:svgI('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6M22 11h-6"/>'),
 mega:svgI('<path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>'),
 link:svgI('<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>'),
 party:svgI('<path d="M5.8 11.3 2 22l10.7-3.79"/><path d="M4 3h.01M22 8h.01M15 2h.01M22 20h.01"/><path d="m22 2-2.24.75a2.9 2.9 0 0 0-1.96 3.12c.1.86-.57 1.63-1.45 1.63h-.38c-.86 0-1.6.6-1.76 1.44L14 10"/><path d="m22 13-.82-.33c-.86-.34-1.82.2-1.98 1.11-.11.7-.72 1.22-1.43 1.22H17"/><path d="m11 2 .33.82c.34.86-.2 1.82-1.11 1.98-.7.1-1.22.72-1.22 1.43V7"/><path d="M11 13c1.93 1.93 2.83 4.17 2 5-.83.83-3.07-.07-5-2-1.93-1.93-2.83-4.17-2-5 .83-.83 3.07.07 5 2Z"/>'),
 zap:svgI('<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>'),
 plus:svgI('<path d="M12 5v14M5 12h14"/>'),
 diet:svgI('<path d="M7 21h10"/><path d="M12 21a9 9 0 0 0 9-9H3a9 9 0 0 0 9 9Z"/><path d="M11.4 12a3.6 3.6 0 0 1 4.6-4.6M13.5 7.5c.4-1.6 1.7-3 3.5-3.5"/>'),
 flame:svgI('<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>'),
 lock:svgI('<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>'),
 face:svgI('<path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><path d="M9 9h.01M15 9h.01"/>'),
 target:svgI('<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>'),
 trend:svgI('<path d="m22 7-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/>'),
 shield:svgI('<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>'),
 crown:svgI('<path d="M11.56 3.27a.5.5 0 0 1 .88 0l2.95 5.6a1 1 0 0 0 1.52.3l4.27-3.67a.5.5 0 0 1 .8.52l-2.83 10.25a1 1 0 0 1-.96.73H5.81a1 1 0 0 1-.96-.73L2.02 6.02a.5.5 0 0 1 .8-.52l4.27 3.67a1 1 0 0 0 1.52-.3z"/><path d="M5 21h14"/>'),
 cal:svgI('<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/><path d="m9 16 2 2 4-4"/>'),
 sun:svgI('<path d="M12 2v8M4.93 10.93l1.41 1.41M2 18h2M20 18h2M19.07 10.93l-1.41 1.41M22 22H2M8 6l4-4 4 4M16 18a4 4 0 0 0-8 0"/>'),
 weight:svgI('<circle cx="12" cy="5" r="3"/><path d="M6.5 8a2 2 0 0 0-1.9 1.46L2.1 18.5A2 2 0 0 0 4 21h16a2 2 0 0 0 1.93-2.54L19.4 9.5A2 2 0 0 0 17.48 8Z"/>'),
 peak:svgI('<path d="m8 3 4 8 5-5 5 15H2L8 3z"/>'),
 trophy:svgI('<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18M4 22h16M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22M18 2H6v7a6 6 0 0 0 12 0V2Z"/>')};
const sRow=(id,ic,t,sub)=>`<button class="arow" id="${id}"><span class="si ic">${SI[ic]}</span><span class="sp"><b>${t}</b>${sub?`<small>${sub}</small>`:''}</span><i>›</i></button>`;
/* ---------- state ---------- */
const S={subs:{},gym:{},ex:[],exMap:{},clients:{},workouts:{},routines:{},diets:{},cur:ls.get('eft:cur',null),active:ls.get('eft:active',null),mode:'loading',stack:[],rest:null};

/* ---------- anatomy ---------- */
const BODY='M100,50 L110,50 L112,62 Q130,64 142,70 Q156,78 156,98 L160,138 Q164,160 164,170 L168,214 Q170,232 166,240 L160,240 Q156,230 156,216 L148,172 Q144,150 142,140 L136,112 L132,150 Q128,180 130,200 Q138,214 136,236 L134,290 Q132,306 132,316 L130,372 L134,392 Q132,400 120,400 L110,398 L108,372 L106,312 L104,290 L102,240 L100,236 Z';
const E=(cx,cy,rx,ry,r=0)=>`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" transform="rotate(${r} ${cx} ${cy})"/>`;
const th=(id,c="")=>{const x=S.exMap[id];const i=x&&x.i!=null?x.i:0;return `<span class="thumb ${c}" style="background-position:${(i%18)/17*100}% ${Math.floor(i/18)/17*100}%"></span>`};
const P=d=>`<path d="${d}"/>`;
const FRONT={shoulders:[E(136,82,13,12,25),1],chest:[P('M102,72 Q126,68 134,84 Q132,106 112,110 Q102,108 102,96 Z'),1],biceps:[E(146,114,7,18,-12),1],forearms:[E(155,175,6,24,-12),1],
 abs:['<rect x="90" y="114" width="9" height="15" rx="3"/><rect x="101" y="114" width="9" height="15" rx="3"/><rect x="90" y="132" width="9" height="15" rx="3"/><rect x="101" y="132" width="9" height="15" rx="3"/><rect x="90" y="150" width="9" height="15" rx="3"/><rect x="101" y="150" width="9" height="15" rx="3"/><rect x="91" y="168" width="18" height="26" rx="6"/>',0],
 obliques:[P('M113,116 Q126,122 126,150 Q124,180 115,194 Q112,160 113,116 Z'),1],quads:[E(119,262,12,36,-4),1],adductors:[E(106,246,4,20,10),1],abductors:[E(131,222,5,13,-10),1],calves:[E(118,340,7,28,3),1]};
const BACK={traps:[P('M100,52 L118,66 L112,84 L100,112 L88,84 L82,66 Z'),0],reardelts:[E(137,82,13,12,-25),1],upperback:[P('M101,88 Q114,86 119,98 Q116,118 101,124 Z'),1],lats:[P('M121,100 Q134,106 130,140 Q120,176 104,182 Q111,150 113,126 Z'),1],
 triceps:[E(146,116,7,19,-12),1],forearms:[E(155,175,6,24,-12),1],lowerback:[E(106,174,5,16,0),1],glutes:[E(116,222,15,17),1],abductors:[E(131,206,5,9),1],hamstrings:[E(118,272,11,33,-3),1],calves:[E(118,336,10,26,3),1]};
const MN={chest:'Chest',shoulders:'Front delts',reardelts:'Rear delts',biceps:'Biceps',triceps:'Triceps',forearms:'Forearms',abs:'Abs',obliques:'Obliques',quads:'Quads',hamstrings:'Hamstrings',glutes:'Glutes',calves:'Calves',adductors:'Adductors',abductors:'Abductors',traps:'Traps',upperback:'Upper back',lats:'Lats',lowerback:'Lower back',cardio:'Full body'};
function figure(map,fill){
  let parts='';
  for(const k in map){const [sh,mir]=map[k];const c=fill(k);parts+=`<g fill="${c}">${sh}${mir?`<g transform="matrix(-1 0 0 1 200 0)">${sh}</g>`:''}</g>`}
  return `<svg viewBox="40 0 120 410" role="img"><g fill="var(--body)"><ellipse cx="100" cy="28" rx="16" ry="20"/><path d="${BODY}"/><path d="${BODY}" transform="matrix(-1 0 0 1 200 0)"/></g>${parts}</svg>`;
}
function bodyMap(fill,lbl=true){return `<div class="bodies"><figure>${figure(FRONT,fill)}${lbl?'<figcaption>Front</figcaption>':''}</figure><figure>${figure(BACK,fill)}${lbl?'<figcaption>Back</figcaption>':''}</figure></div>`}
function exBody(ex){const p=new Set(ex.p),s=new Set(ex.s);if(p.has('cardio'))['quads','calves','hamstrings','glutes'].forEach(m=>s.add(m));return bodyMap(k=>p.has(k)?'var(--red)':s.has(k)?'var(--sec)':'var(--musc)')}
function heatBody(sc){const mx=Math.max(1,...Object.values(sc));return bodyMap(k=>{const v=sc[k]||0;if(!v)return 'var(--musc)';const a=.25+.75*v/mx;return `rgba(227,38,27,${a.toFixed(2)})`})}

/* ---------- data access ---------- */
const clientList=()=>Object.values(S.clients).sort((a,b)=>(a.name||'').localeCompare(b.name||''));
const wList=c=>Object.values(S.workouts).filter(w=>w.c===c&&w.end).sort((a,b)=>b.start-a.start);
const DAYS=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];const todayPlans=c=>rList(c).filter(r=>(r.days||[]).includes(new Date().getDay()));const dayTxt=r=>(r.days||[]).length?[...r.days].sort((a,b)=>((a+6)%7)-((b+6)%7)).map(d=>DAYS[d]).join(' · '):'Any day';
const dList=c=>Object.values(S.diets||{}).filter(d=>d.c===c).sort((a,b)=>(a.name||'').localeCompare(b.name||''));
const rList=c=>Object.values(S.routines).filter(r=>r.c===c&&(coach||r.bc)).sort((a,b)=>(a.name||'').localeCompare(b.name||''));
const setVol=(s)=>(+s.kg||0)*(+s.r||0);
const isDone=s=>s.done;
function wStats(w){let vol=0,sets=0,reps=0;for(const e of w.ex||[])for(const s of e.sets||[])if(isDone(s)){sets++;reps+=+s.r||0;vol+=setVol(s)}return {vol,sets,reps,dur:(w.end||Date.now())-w.start}}
const e1rm=s=>{const kg=+s.kg||0,r=+s.r||0;return r>0&&kg>0?(r===1?kg:kg*(1+r/30)):0};
function exHistory(c,exId,before){const out=[];for(const w of wList(c)){if(before&&w.start>=before)continue;for(const e of w.ex||[])if(e.id===exId){const sets=(e.sets||[]).filter(isDone);if(sets.length)out.push({w,sets})}}return out}
function lastSets(c,exId,excludeId){for(const w of wList(c)){if(w.id===excludeId)continue;for(const e of w.ex||[])if(e.id===exId){const s=(e.sets||[]).filter(isDone);if(s.length)return s}}return null}
function bests(h){let mw=0,m1=0,mv=0,mr=0;for(const x of h)for(const s of x.sets){mw=Math.max(mw,+s.kg||0);m1=Math.max(m1,e1rm(s));mv=Math.max(mv,setVol(s));mr=Math.max(mr,+s.r||0)}return {mw,m1,mv,mr}}
function setText(ex,s){if(!s)return '–';if(ex&&ex.t==='dur')return fmtClock(s.sec||0);const kg=+s.kg||0,r=+s.r||0;return ex&&ex.t==='bw'?(kg?'+'+kg+' kg × ':'')+r+' reps':kg+' kg × '+r}
function prsFor(w){const out=[];for(const e of w.ex||[]){const ex=S.exMap[e.id];if(!ex||ex.t==='dur')continue;const prev=bests(exHistory(w.c,e.id,w.start));const cur=bests([{sets:(e.sets||[]).filter(isDone)}]);if(!prev.mw&&!prev.mr)continue;if(cur.mw>prev.mw)out.push([e.id,'Heaviest weight',cur.mw+' kg']);else if(cur.m1>prev.m1)out.push([e.id,'Best est. 1RM',Math.round(cur.m1)+' kg']);else if(cur.mv>prev.mv)out.push([e.id,'Best set volume',fmtN(cur.mv)+' kg'])}return out}

/* storage (Supabase + offline cache) */
const CFG=window.EFT_CONFIG||{};
let sb=null,me=null,coach=false,admin=false,authUser=null;/* coach = staff view (admin or trainer); admin = owner only (v71) */
const isStaffRole=r=>r==='coach'||r==='trainer';
const toRow={workouts:w=>({id:w.id,user_id:w.c,title:w.title||'Workout',start_ms:Math.round(w.start),end_ms:w.end?Math.round(w.end):null,data:w.ex||[],updated_at:new Date().toISOString()}),
 routines:r=>({id:r.id,user_id:r.c,name:r.name,data:r.ex||[],days:r.days||[],updated_at:new Date().toISOString()}),
 clients:c=>({id:c.id,name:c.name}),
 diets:d=>({id:d.id,user_id:d.c,name:d.name,data:{meals:d.meals||[],note:d.note||''},days:d.days||[],updated_at:new Date().toISOString()})};
const fromRow={workouts:r=>({id:r.id,c:r.user_id,title:r.title,start:+r.start_ms,end:r.end_ms?+r.end_ms:null,ex:r.data||[]}),
 routines:r=>({id:r.id,c:r.user_id,name:r.name,ex:r.data||[],days:r.days||[],bc:!!r.by_coach}),
 diets:r=>({id:r.id,c:r.user_id,name:r.name,meals:(r.data&&r.data.meals)||[],note:(r.data&&r.data.note)||'',days:r.days||[]}),
 clients:r=>({id:r.id,name:r.name||r.email||'Client',email:r.email||'',phone:r.phone||'',role:r.role||'client',created:r.created_at})};
const TBL={workouts:'workouts',routines:'routines',clients:'profiles',diets:'diet_plans'};
const ck=()=>'eft:cache:'+(authUser?authUser.id:'');const qk=()=>'eft:q:'+(authUser?authUser.id:'');
function cache(){ls.set(ck(),{clients:S.clients,workouts:S.workouts,routines:S.routines,diets:S.diets,subs:S.subs,gym:S.gym})}
function queue(item){const q=ls.get(qk(),[]).filter(x=>!(x.col===item.col&&x.id===item.id));q.push(item);ls.set(qk(),q);syncLabel()}
let flushing=false;
async function flush(){if(flushing||!sb||!authUser)return;flushing=true;try{let q=ls.get(qk(),[]);while(q.length){const it=q[0];let error;
  if(it.op==='put'){const row=toRow[it.col](it.obj);({error}=it.col==='clients'?await sb.from('profiles').update({name:row.name}).eq('id',row.id):await sb.from(TBL[it.col]).upsert(row))}
  else ({error}=await sb.from(TBL[it.col]).delete().eq('id',it.id));
  if(error){console.warn(error);if(error.code&&/^(42|23|PGRST)/.test(error.code)){q.shift();ls.set(qk(),q);toast('A change could not be saved: '+error.message);continue}break}
  q.shift();ls.set(qk(),q)}}catch(e){console.warn(e)}flushing=false;syncLabel()}
addEventListener('online',flush);setInterval(flush,30000);
async function put(col,obj){S[col][obj.id]=obj;cache();queue({op:'put',col,id:obj.id,obj});await flush()}
async function del(col,id){delete S[col][id];cache();queue({op:'del',col,id});await flush()}
function syncLabel(){const n=ls.get(qk(),[]).length;S.sync=n?`${n} change${n>1?'s':''} waiting to sync${navigator.onLine?'':' (offline)'}`:(S.mode==='offline'?'Offline · saved on this phone':'Train like elite');const el=$('#sync');if(el&&authUser)el.textContent=S.sync}
const saveActive=()=>ls.set('eft:active',S.active);
const curClient=()=>S.clients[S.cur]||null;
async function fetchAll(t){let out=[],from=0;for(;;){const {data,error}=await sb.from(t).select('*').range(from,from+999);if(error)throw error;out=out.concat(data);if(data.length<1000)break;from+=1000}return out}
// v60: workouts, plans and diets load only what changed since the last open (plus a list of ids to catch deletes).
async function fetchPages(mk){let out=[],from=0;for(;;){const {data,error}=await mk().range(from,from+999);if(error)throw error;out=out.concat(data);if(data.length<1000)break;from+=1000}return out}
const wmk=()=>ck()+':wm';
async function syncTable(t,col){const wm=ls.get(wmk(),{}),old=S[col]||{},hasOld=Object.keys(old).length>0;
 if(!wm[t]||!hasOld){const rows=await fetchAll(t);return {rows,full:true,wm:rows.reduce((m,x)=>x.updated_at>m?x.updated_at:m,'')}}
 const since=new Date(new Date(wm[t]).getTime()-120e3).toISOString();
 const [ids,rows]=await Promise.all([fetchPages(()=>sb.from(t).select('id')),fetchPages(()=>sb.from(t).select('*').gt('updated_at',since))]);
 return {rows,ids:new Set(ids.map(x=>x.id)),full:false,wm:rows.reduce((m,x)=>x.updated_at>m?x.updated_at:m,wm[t])}}
async function loadAll(){const [p,ws,rs,sb2,gy,ds]=await Promise.all([fetchAll('profiles'),syncTable('workouts','workouts'),syncTable('routines','routines'),fetchAll('subscriptions').catch(()=>null),fetchAll('gym_info').catch(()=>null),syncTable('diet_plans','diets').catch(()=>null)]);
 const merge=(res,col,fr)=>{const M={};if(!res.full){for(const [id,o] of Object.entries(S[col]||{}))if(res.ids.has(id))M[id]=o}res.rows.forEach(x=>M[x.id]=fromRow[fr](x));return M};
 const wmNew=ls.get(wmk(),{});wmNew.workouts=ws.wm;wmNew.routines=rs.wm;if(ds)wmNew.diet_plans=ds.wm;if(sb2){const M={};sb2.forEach(x=>M[x.user_id]=x);S.subs=M}if(gy)S.gym=gy[0]||{};
 const C={};p.forEach(x=>C[x.id]=fromRow.clients(x));const W=merge(ws,'workouts','workouts'),R=merge(rs,'routines','routines'),D=ds?merge(ds,'diets','diets'):{},dp=ds;
 for(const it of ls.get(qk(),[])){const M={clients:C,workouts:W,routines:R,diets:D}[it.col];if(!M)continue;if(it.op==='put')M[it.id]=it.obj;else delete M[it.id]}
 S.clients=C;S.workouts=W;S.routines=R;if(dp)S.diets=D;cache();ls.set(wmk(),wmNew)}

/* ---------- dialogs ---------- */
function dialog(html,bind){const d=$('#dlg');d.innerHTML=`<div class="dlg"><div>${html}</div></div>`;const close=()=>d.innerHTML='';d.querySelector('.dlg').addEventListener('click',e=>{if(e.target.classList.contains('dlg'))close()});bind&&bind(d,close);const f=d.querySelector('input,textarea');f&&f.focus();return close}
function confirmBox(title,msg,yes,fn,danger=true){dialog(`<h3>${esc(title)}</h3><p class="mut">${esc(msg)}</p><div class="acts"><button class="btn gh" data-n>Cancel</button><button class="btn ${danger?'':'ok'}" data-y>${esc(yes)}</button></div>`,(d,c)=>{d.querySelector('[data-n]').onclick=c;d.querySelector('[data-y]').onclick=()=>{c();fn()}})}
function promptBox(title,val,fn,ph=''){dialog(`<h3>${esc(title)}</h3><form><input id="pbx" value="${esc(val)}" placeholder="${esc(ph)}" maxlength="60"><div class="acts"><button type="button" class="btn gh" data-n>Cancel</button><button class="btn">Save</button></div></form>`,(d,c)=>{d.querySelector('[data-n]').onclick=c;d.querySelector('form').onsubmit=e=>{e.preventDefault();const v=d.querySelector('#pbx').value.trim();if(v){c();fn(v)}}})}

/* ---------- header ---------- */
function renderWho(){const c=curClient();const on=!!authUser;$('#whoBtn').style.display=on&&coach?'':'none';{const tm=$('#tabMe');if(tm){tm.style.display=on&&coach?'':'none';tm.querySelector('.av').textContent=((me&&me.name)||'?').trim().slice(0,1).toUpperCase()}}$('#whoNm').hidden=!coach;
 $('#whoNm').textContent=me?me.name:'';$('#whoAv').textContent=((me&&me.name)||'?').trim().slice(0,1).toUpperCase();
 $('#tabs').style.display=on?'':'none';const tx=document.querySelector('#tabs [data-t=exercises]');if(tx)tx.style.display='none';['home','progress'].forEach(k=>{const a=document.querySelector('#tabs [data-t='+k+']');if(a)a.style.display=coach&&!admin?'none':''});{const tg=$('#tabGym');if(tg){tg.style.display=admin?'':'none';const n=admin?gymNeedN():0,bd=$('#gymBd');if(bd){bd.textContent=n||'';bd.style.display=n?'':'none'}}}$('#tabCl').lastChild.textContent=coach?(admin?'Clients':'Members'):'Profile';{const tl=document.querySelector('#tabShop .tl');if(tl)tl.textContent=coach?'Orders':'Shop';const bd=$('#shopBd');if(bd){const n=coach?pendingN():0;bd.textContent=n||'';bd.style.display=n?'':'none'}}syncLabel();if(!on)$('#sync').textContent='Train like elite'}

/* ---------- routing ---------- */
const TABS=['home','workout','exercises','progress','shop','gym','clients','me','diet'];
const tab=()=>{const h=location.hash.slice(1);if(h==='exercises'&&me&&!coach)return 'home';if(coach&&!admin&&['home','progress','diet','gym'].includes(h||'home'))return 'clients';return TABS.includes(h)?h:'home'};
function countUp(el){const tn=[...el.childNodes].find(n=>n.nodeType===3&&/\d/.test(n.textContent));if(!tn)return;const m=tn.textContent.match(/^(\s*)([\d,]+(?:\.\d+)?)(.*)$/s);if(!m)return;const target=parseFloat(m[2].replace(/,/g,''));if(!(target>0)||!isFinite(target))return;
 const dec=(m[2].split('.')[1]||'').length,comma=m[2].includes(',')||target>=1000,t0=performance.now(),dur=700;
 const f=x=>{let s=x.toFixed(dec);if(comma)s=Number(s).toLocaleString('en-IN',{minimumFractionDigits:dec,maximumFractionDigits:dec});return m[1]+s+m[3]};
 const step=now=>{const k=Math.min(1,(now-t0)/dur),e=1-Math.pow(1-k,3);tn.textContent=f(target*e);if(k<1)requestAnimationFrame(step);else tn.textContent=m[1]+m[2]+m[3]};tn.textContent=f(0);requestAnimationFrame(step)}
function movePill(){const nav=$('#tabs');if(!nav)return;let p=nav.querySelector('.pill');if(!p){p=document.createElement('span');p.className='pill';nav.prepend(p)}const a=nav.querySelector('a.on');if(!a||nav.style.display==='none'){p.style.opacity=0;return}
 p.style.left=a.offsetLeft+'px';p.style.top=a.offsetTop+'px';p.style.width=a.offsetWidth+'px';p.style.height=a.offsetHeight+'px';p.style.opacity=1}
addEventListener('resize',()=>movePill());
document.addEventListener('pointerdown',e=>{const b=e.target.closest('.btn,.sbtn,.icb,.chip,nav.tabs a');if(!b||matchMedia('(prefers-reduced-motion:reduce)').matches)return;const r=b.getBoundingClientRect(),d=Math.max(r.width,r.height)*2;const sp=document.createElement('span');sp.className='rp';sp.style.cssText=`width:${d}px;height:${d}px;left:${e.clientX-r.left-d/2}px;top:${e.clientY-r.top-d/2}px`;b.appendChild(sp);setTimeout(()=>sp.remove(),600)},{passive:true});
let lastTab=null,animT;function render(){document.body.classList.toggle('noauth',!authUser);renderWho();const v=$('#view');
 if(!authUser){viewLogin(v);return}
 const t=tab();if(t!==lastTab){if(lastTab==='progress')S.progOne=false;lastTab=t;v.classList.add('anim');clearTimeout(animT);animT=setTimeout(()=>v.classList.remove('anim'),900)}document.querySelectorAll('#tabs a').forEach(a=>a.classList.toggle('on',a.dataset.t===t));
 if(S.mode==='loading'){v.innerHTML='<div class="skel" style="height:120px;margin-top:14px"></div><div class="skel" style="height:84px"></div><div class="skel" style="height:84px"></div><div class="skel" style="height:84px"></div>';return}
 if(!coach&&me&&!subInfo(me.id).ok&&(S.mode==='online'||S.subs[me.id])){document.querySelectorAll('#tabs a').forEach(a=>a.classList.remove('on'));viewLocked(v);return}
 if(!coach&&me&&S.mode==='online'&&!me.phone&&!$('#ph')){setTimeout(()=>{if(!$('#ph'))askPhone(true)},300)}
 remindSub();
 if(!curClient()&&t!=='exercises'&&t!=='clients'&&t!=='me'&&t!=='shop'){v.innerHTML=noClient();return}
 ({gym:coach?viewGym:viewHome,shop:viewShop,diet:viewDiet,home:viewHome,workout:viewWorkout,exercises:viewExercises,progress:viewProgress,clients:coach?viewCoach:viewProfile,me:coach?viewMe:viewProfile})[t](v);
 if(t==='progress')addBody(v);if(t==='home')addHome(v);
 if(v.classList.contains('anim'))requestAnimationFrame(()=>v.querySelectorAll('.kp .big,.stats b').forEach(countUp));movePill();
}
function noClient(){return `<div class="card hero" style="margin-top:20px"><img class="lg-l" src="logo.png" alt=""><img class="lg-d" src="logo-dark.png" alt=""><div><h2>No clients yet</h2><p class="mut">Send your clients this app's link. As soon as they create an account they appear in your Clients tab, with all their workouts and progress.</p><button class="btn" id="cpL">Copy app link</button></div></div>`}
document.addEventListener('click',async e=>{if(e.target.id==='cpL'){try{await navigator.clipboard.writeText(appLink());toast('Link copied')}catch(x){toast(appLink())}}});
