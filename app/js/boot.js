/* Elite Fitness app: boot module. Loaded in order by index.html; all modules share one global scope. */
/* ---------- boot ---------- */
function fixCur(){if(!coach){S.cur=authUser.id;return}const cs=clientList().filter(c=>!isStaffRole(c.role));if(!S.clients[S.cur]||S.cur===authUser.id||isStaffRole(S.clients[S.cur].role)){S.cur=cs[0]?cs[0].id:null;ls.set('eft:cur',S.cur)}}
async function startUser(user){if(authUser&&authUser.id===user.id)return;authUser=user;
 const c=ls.get(ck(),null);if(c){S.clients=c.clients||{};S.workouts=c.workouts||{};S.routines=c.routines||{};S.diets=c.diets||{};S.subs=c.subs||{};S.gym=c.gym||{};S.mode='offline'}else S.mode='loading';
 const setMe=()=>{me=S.clients[user.id]||{id:user.id,name:(user.user_metadata&&user.user_metadata.name)||user.email.split('@')[0],email:user.email,role:'client'};coach=isStaffRole(me.role);admin=me.role==='coach';if(coach&&(!location.hash||location.hash==='#home'))location.hash='#clients';fixCur()};
 setMe();render();
 try{await loadAll();S.mode='online';if(!S.clients[user.id]){const p={id:user.id,name:me.name,email:user.email};await sb.from('profiles').upsert(p);S.clients[user.id]={...p,role:'client'}}setMe();await flush()}catch(e){console.warn(e);if(S.mode==='loading')S.mode='offline';toast('Offline: showing data saved on this phone')}
 const ex0=ls.get('eft:extra',null);if(ex0){S.ann=ex0.ann||[];S.greet=ex0.greet||[]}await loadExtras();
 {const v7=ls.get(v47k(),null);if(v7){S.body=v7.body||[];S.chk=v7.chk||[]}}S.bodyL=0;await loadClaims();{const sh=ls.get(shopKey(),null);if(sh){S.menu=sh.menu||[];S.orders=sh.orders||[]}}await loadShop();if(admin)await loadPays();{const fc=ls.get(faceKey(),null);if(fc){S.face=fc.face||{};S.att=fc.att||[];S.devs=fc.devs||[]}}await loadFace();
 if(tab()!=='workout'||!S.active)render();else renderWho();refreshPush();setTimeout(popAnnouncements,900)}

/* v63: password reset opens a full-screen page. The app stays hidden behind it until the new password is saved. */
let resetOn=false;
function resetScreen(){if(resetOn)return;resetOn=true;document.body.classList.add('resetting');const el=document.createElement('div');el.id='rsScr';
 el.innerHTML=`<div class="rsbox"><img src="logo.png" alt="Elite Fitness" class="rslogo"><h2>Set a new password</h2><p class="mut sm">Choose a new password for your account. You stay signed in after saving.</p>
 <form id="rsF"><input type="password" id="rsP1" placeholder="New password (6+ characters)" minlength="6" autocomplete="new-password" required><input type="password" id="rsP2" placeholder="Type it again" minlength="6" autocomplete="new-password" required>
 <label class="xs mut rsshow"><input type="checkbox" id="rsSh"> Show password</label><p class="xs" id="rsM" style="color:var(--red);min-height:16px;margin:4px 0"></p>
 <button class="btn" id="rsGo" style="width:100%">Save new password</button></form><button class="lnk xs" id="rsX" style="margin-top:12px">Cancel and sign out</button></div>`;
 document.body.appendChild(el);const m=el.querySelector('#rsM');
 el.querySelector('#rsSh').onchange=e=>{el.querySelectorAll('#rsP1,#rsP2').forEach(i=>i.type=e.target.checked?'text':'password')};
 el.querySelector('#rsX').onclick=async()=>{try{await sb.auth.signOut()}catch(e){}location.hash='';location.reload()};
 el.querySelector('#rsF').onsubmit=async e=>{e.preventDefault();const a=el.querySelector('#rsP1').value,b=el.querySelector('#rsP2').value;
  if(a.length<6){m.textContent='Use at least 6 characters.';return}if(a!==b){m.textContent='The two passwords do not match.';return}
  const btn=el.querySelector('#rsGo');btn.disabled=true;btn.textContent='Saving…';const {error}=await sb.auth.updateUser({password:a});
  if(error){btn.disabled=false;btn.textContent='Save new password';m.textContent=error.message;return}
  el.remove();document.body.classList.remove('resetting');resetOn=false;history.replaceState(null,'',location.pathname+'#home');render();toast('✅ Password updated')}}
if(/type=recovery/.test(location.hash))document.body.classList.add('resetting');
async function boot(){
 fetch('foods.json').then(r=>r.json()).then(j=>{S.foods=j.foods||[];S.supps=j.supplements||[];S.fMap={};S.foods.forEach(f=>S.fMap[f[0].toLowerCase()]=f)}).catch(()=>{});
 try{const r=await fetch('exercises.json');S.ex=await r.json();S.ex.sort((a,b)=>a.n.localeCompare(b.n));S.ex.forEach(x=>S.exMap[x.id]=x)}catch(e){$('#view').innerHTML='<p class="empty">Could not load the exercise library. Reload the page.</p>';return}
 if(!CFG.url||!CFG.anonKey||!window.supabase){render();return}
 sb=window.supabase.createClient(CFG.url,CFG.anonKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
 sb.auth.onAuthStateChange((ev,session)=>{
  if(ev==='PASSWORD_RECOVERY')resetScreen();
  if(session&&session.user)setTimeout(()=>startUser(session.user),0);
  else if(ev==='SIGNED_OUT'){authUser=null;render()}});
 const {data}=await sb.auth.getSession();if(data&&data.session)startUser(data.session.user);else render();
}
