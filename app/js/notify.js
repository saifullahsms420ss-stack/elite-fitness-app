/* Elite Fitness app: notify module. Loaded in order by index.html; all modules share one global scope. */
/* ---------- PUSH NOTIFICATIONS ---------- */
const pushOK=()=>'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window&&!!CFG.vapidKey;
const isIOS=()=>/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const isStandalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone;
function b64u(s){const p='='.repeat((4-s.length%4)%4);const b=atob((s+p).replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from(b,c=>c.charCodeAt(0))}
async function savePushSub(quiet){try{const reg=await navigator.serviceWorker.ready;let sub=await reg.pushManager.getSubscription();
 if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64u(CFG.vapidKey)});
 const j=sub.toJSON();const {error}=await sb.from('push_subs').upsert({endpoint:j.endpoint,user_id:authUser.id,sub:j});if(error)throw error;ls.set('eft:push:'+authUser.id,1);return true}
 catch(e){console.warn(e);if(!quiet)toast('Could not turn on notifications: '+(e.message||e));return false}}
async function enablePush(){if(!pushOK())return toast('This browser does not support notifications');
 const p=await Notification.requestPermission();if(p!=='granted'){toast('Notifications are blocked. Allow them in your phone settings for this app.');render();return}
 if(await savePushSub(false)){toast('🔔 Notifications are on');render()}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-bdg]');if(b&&b.closest('#view')){badgesDialog(curClient()||me);return}const pb=e.target.closest('[data-pay]');if(pb){payDialog();return}const op=e.target.closest('[data-opay]');if(op){orderPay(op.dataset.opay);return}});
document.addEventListener('click',e=>{if(navigator.vibrate&&e.target.closest('#tabs a,[data-a="done"],[data-odone],.btn.ok,.porder'))try{navigator.vibrate(8)}catch(_){}},{passive:true});
document.addEventListener('click',e=>{const t=e.target.closest('[data-nav]');if(t&&t.closest('#view')){location.hash='#'+t.dataset.nav}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'){const t=e.target.closest&&e.target.closest('[data-nav],[data-cf2]');if(t)t.click()}});
function pushCardLater(){}/* v84: notifications live in Settings only */
function refreshPush(){if(pushOK()&&authUser&&Notification.permission==='granted')savePushSub(true)}

/* ---------- ANNOUNCEMENTS + FESTIVAL WISHES ---------- */
async function loadExtras(){if(!sb)return;try{const gFresh=Date.now()-(ls.get('eft:greetAt',0)||0)<24*3600e3&&(S.greet||[]).length;const [a,g]=await Promise.all([sb.from('announcements').select('*').order('created_at',{ascending:false}).limit(20),gFresh?Promise.resolve({data:S.greet}):sb.from('greetings').select('*').order('day')]);if(!gFresh&&!g.error)ls.set('eft:greetAt',Date.now());if(!a.error)S.ann=a.data||[];if(!g.error)S.greet=g.data||[];ls.set('eft:extra',{ann:S.ann,greet:S.greet})}catch(e){}}
const todayGreet=()=>(S.greet||[]).find(g=>g.day===isoD(Date.now()));
function greetCard(){const g=todayGreet();return g?`<div class="card greet"><div style="font-size:15px;font-weight:800">${esc(g.title)}</div><div class="sm" style="margin-top:4px">${esc(g.body)}</div></div>`:''}
function popAnnouncements(){if(!me||$('#dlg').innerHTML)return;const seen=ls.get('eft:annseen',[]);const now=Date.now();
 const a=(S.ann||[]).filter(x=>x.created_by!==me.id&&!seen.includes(x.id)&&now-new Date(x.created_at).getTime()<(x.urgent?1:3)*DAY).sort((x,y)=>(y.urgent-x.urgent)||(new Date(y.created_at)-new Date(x.created_at)))[0];
 if(a){dialog(`<div class="annp ${a.urgent?'urg':''}"><div style="font-size:34px">${a.urgent?'🚨':'📢'}</div><div class="xs" style="font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:${a.urgent?'#dc2626':'var(--sky)'}">${a.urgent?'Emergency message':'Message from your coach'}</div><h3 style="margin:6px 0">${esc(a.title)}</h3><p style="white-space:pre-line;margin:0">${esc(a.body)}</p><div class="xs mut" style="margin-top:8px">${esc(fmtD(String(a.created_at).slice(0,10)))}</div></div><div class="acts"><button class="btn" data-n>OK, got it</button></div>`,(d,c)=>d.querySelector('[data-n]').onclick=()=>{ls.set('eft:annseen',[...seen,a.id].slice(-60));c();setTimeout(popAnnouncements,300)});return}
 const g=todayGreet();const k='eft:greet:'+isoD(now);if(g&&!localStorage.getItem(k)){localStorage.setItem(k,'1');dialog(`<div style="text-align:center"><div class="trophy" style="font-size:46px">${esc((g.title.match(/^\S+/)||['🎉'])[0])}</div><h3>${esc(g.title.replace(/^\S+\s*/,''))}</h3><p>${esc(g.body)}</p></div><div class="acts"><button class="btn" data-n>Thank you</button></div>`,(d,c)=>d.querySelector('[data-n]').onclick=c)}}
function annDialog(){const list=(S.ann||[]).slice(0,8);
 dialog(`<h3>📢 Message to all users</h3><p class="mut sm">Everyone sees it as a popup when they open the app, and gets a notification.</p><div style="display:grid;gap:8px"><input id="anT" maxlength="80" placeholder="Title, e.g. Gym closed today"><textarea id="anB" rows="4" maxlength="600" style="font:inherit" placeholder="Message"></textarea><label class="row sm" style="gap:8px"><input type="checkbox" id="anU" style="width:auto;min-height:0"> 🚨 Emergency (shows in red, stays on screen)</label></div>
 <p id="anM" class="sm" style="color:#dc2626;margin:6px 0 0"></p><div class="acts"><button class="btn gh" data-n>Close</button><button class="btn" data-y>Send to all</button></div>
 <button class="btn gh wide" id="anG" style="margin-top:10px">🎉 Festival & gym-day wishes</button>
 ${list.length?`<div class="xs mut" style="margin-top:12px;font-weight:700;text-transform:uppercase;letter-spacing:.08em">Sent recently</div>${list.map(a=>`<div class="row sm" style="border-top:1px solid var(--line);padding:6px 0"><span class="sp">${a.urgent?'🚨':'📢'} <b>${esc(a.title)}</b><br><span class="xs mut">${esc(fmtD(String(a.created_at).slice(0,10)))}</span></span><button class="x" data-ad="${esc(a.id)}" aria-label="Delete">×</button></div>`).join('')}`:''}`,(d,close)=>{
 d.querySelector('[data-n]').onclick=close;d.querySelector('#anG').onclick=()=>{close();greetDialog()};
 d.querySelectorAll('[data-ad]').forEach(b=>b.onclick=async()=>{const {error}=await sb.from('announcements').delete().eq('id',b.dataset.ad);if(error)return toast(error.message);S.ann=S.ann.filter(x=>x.id!==b.dataset.ad);close();annDialog()});
 d.querySelector('[data-y]').onclick=async()=>{const t=d.querySelector('#anT').value.trim(),bd=d.querySelector('#anB').value.trim(),u=d.querySelector('#anU').checked;if(!t)return d.querySelector('#anM').textContent='Write a title';
  const {data,error}=await sb.from('announcements').insert({title:t,body:bd,urgent:u}).select().single();if(error){d.querySelector('#anM').textContent=navigator.onLine?'Could not send: '+error.message:'You are offline.';return}
  S.ann=[data,...(S.ann||[])];close();toast('Sent to all users')}})}
function greetDialog(){const today=isoD(Date.now());const up=(S.greet||[]).filter(g=>g.day>=today);
 dialog(`<h3>🎉 Festival & gym-day wishes</h3><p class="mut sm">Sent to everyone as a notification at 7 AM on that day, and shown in the app.</p>
 <div style="display:grid;gap:8px"><input id="grD" type="date" value="${today}"><input id="grT" maxlength="80" placeholder="Title, e.g. 🏋️ Happy Gym Day!"><textarea id="grB" rows="2" maxlength="300" style="font:inherit" placeholder="Message"></textarea></div>
 <div class="acts"><button class="btn gh" data-n>Close</button><button class="btn" data-y>Save wish</button></div>
 <div style="max-height:40vh;overflow:auto;margin-top:8px">${up.map(g=>`<div class="row sm" style="border-top:1px solid var(--line);padding:6px 0"><span style="width:74px;flex:none" class="xs mut">${esc(fmtD(g.day))}</span><span class="sp"><b>${esc(g.title)}</b>${g.sent?' <span class="xs mut">· sent</span>':''}</span><button class="lnk xs" data-ge="${g.id}">Edit</button><button class="x" data-gd="${g.id}" aria-label="Delete">×</button></div>`).join('')||'<p class="mut sm">No upcoming wishes.</p>'}</div>`,(d,close)=>{
 let editId=null;d.querySelector('[data-n]').onclick=close;
 d.querySelectorAll('[data-ge]').forEach(b=>b.onclick=()=>{const g=S.greet.find(x=>String(x.id)===b.dataset.ge);editId=g.id;d.querySelector('#grD').value=g.day;d.querySelector('#grT').value=g.title;d.querySelector('#grB').value=g.body;d.querySelector('[data-y]').textContent='Update wish'});
 d.querySelectorAll('[data-gd]').forEach(b=>b.onclick=async()=>{const {error}=await sb.from('greetings').delete().eq('id',+b.dataset.gd);if(error)return toast(error.message);S.greet=S.greet.filter(x=>String(x.id)!==b.dataset.gd);close();greetDialog()});
 d.querySelector('[data-y]').onclick=async()=>{const row={day:d.querySelector('#grD').value,title:d.querySelector('#grT').value.trim(),body:d.querySelector('#grB').value.trim(),sent:false};if(!row.day||!row.title)return toast('Pick a date and write a title');
  const r=editId?await sb.from('greetings').update(row).eq('id',editId).select().single():await sb.from('greetings').upsert(row,{onConflict:'day'}).select().single();if(r.error)return toast('Could not save: '+r.error.message);
  S.greet=[...(S.greet||[]).filter(x=>x.id!==r.data.id&&x.day!==r.data.day),r.data].sort((a,b)=>a.day.localeCompare(b.day));close();toast('Wish saved');greetDialog()}})}

/* ---------- content protection ---------- */
(function(){const ok=e=>e.target.closest&&e.target.closest('input,textarea,select,[contenteditable]');
 ['contextmenu','copy','cut','dragstart','selectstart'].forEach(t=>document.addEventListener(t,e=>{if(!ok(e))e.preventDefault()}));
 const shield=on=>document.body.classList.toggle('shield',on);
 document.addEventListener('visibilitychange',()=>shield(document.hidden));addEventListener('pagehide',()=>shield(true));addEventListener('pageshow',()=>shield(false));
 addEventListener('keyup',e=>{if(e.key==='PrintScreen'){try{navigator.clipboard.writeText('')}catch(x){}shield(true);setTimeout(()=>shield(false),1500);toast('Screenshots are not allowed in this app')}});
 addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&/^[psc]$/i.test(e.key)&&!ok(e)){e.preventDefault()}});
})();
