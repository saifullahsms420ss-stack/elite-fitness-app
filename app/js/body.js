/* Elite Fitness app: body module. Loaded in order by index.html; all modules share one global scope. */
/* ---------- v47: body tracking, gym check-in, receipts, badges ---------- */
S.body=S.body||[];S.chk=S.chk||[];
const BM=[['waist','Waist'],['chest','Chest'],['arms','Arms'],['hips','Hips'],['thighs','Thighs'],['fat','Body fat %']];
const fmtW=x=>(+x).toFixed(1).replace(/\.0$/,'');
const bList=id=>(S.body||[]).filter(b=>b.user_id===id).sort((a,b)=>a.day<b.day?-1:a.day>b.day?1:((a.created_at||'')<(b.created_at||'')?-1:1));
const cList=id=>(S.chk||[]).filter(x=>x.user_id===id);
const monthKey=()=>isoD(Date.now()).slice(0,7);
const v47k=()=>ck()+':v47';
async function loadV47(){if(!sb)return;try{const b=await fetchAll('body_logs');S.body=b||[];ls.set(v47k(),{body:S.body,chk:S.chk})}catch(e){}}

function spark(vals){if(vals.length<2)return '';const W=96,H=36,mn=Math.min(...vals),mx=Math.max(...vals),r=mx-mn||1;
 const pts=vals.map((v,i)=>`${(i*(W-4)/(vals.length-1)+2).toFixed(1)},${(H-3-(v-mn)/r*(H-6)).toFixed(1)}`).join(' ');
 return `<svg class="spk" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="var(--sky,#3b7fc4)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`}
function bodyCard(c){const L=bList(c.id);const own=c.id===me.id;
 if(!L.length)return `<div class="card bodyc"><div class="row"><span style="font-size:24px">⚖️</span><div class="sp"><b>Body & weight</b><div class="xs mut">${own?'Log your':'Log '+esc(c.name)+'\'s'} weight, measurements and a progress photo every 2 to 4 weeks.</div></div><button class="btn" id="bAdd">+ Add</button></div></div>`;
 const ws=L.filter(x=>x.weight!=null&&x.weight!=='');const last=L[L.length-1];const lw=ws[ws.length-1],fw=ws[0];const d=lw&&fw&&lw!==fw?(+lw.weight-+fw.weight):null;const m=last.m||{};
 return `<div class="card bodyc"><div class="row"><div class="sp lk" id="bHist" role="button" tabindex="0"><div class="mut sm">Body & weight ›</div><div class="big">${lw?fmtW(lw.weight)+'<small style="font-size:15px"> kg</small>':'–'}</div><div class="xs ${d==null?'mut':''}" style="${d!=null?'font-weight:700;color:'+(d<=0?'#16a34a':'var(--gold)'):''}">${d==null?'Logged '+esc(fmtD(last.day)):(d>0?'+':'')+d.toFixed(1)+' kg since '+esc(fmtD(fw.day))}</div></div>${spark(ws.slice(-12).map(x=>+x.weight))}<button class="btn" id="bAdd">+ Add</button></div>
 ${BM.some(([k])=>m[k])?`<div class="bchips">${BM.filter(([k])=>m[k]).map(([k,l])=>`<span>${l} <b>${esc(m[k])}${k==='fat'?'%':' cm'}</b></span>`).join('')}</div>`:''}</div>`}
function addBody(v){const c=curClient();if(!c||!me)return;if(!S.bodyL){S.bodyL=1;loadV47().then(()=>{if(tab()==='progress')render()})}const h=v.querySelector('h2');if(!h)return;h.insertAdjacentHTML('afterend',bodyCard(c));
 const a=v.querySelector('#bAdd');if(a)a.onclick=()=>bodyDialog(c);const hs=v.querySelector('#bHist');if(hs){hs.onclick=()=>bodyHistory(c);hs.onkeydown=e=>{if(e.key==='Enter')bodyHistory(c)}}}
function bodyDialog(c){const today=isoD(Date.now());const f=(id,l,ph)=>`<label class="sm mut">${l}<input id="${id}" type="number" inputmode="decimal" step="0.1" min="0" placeholder="${ph||''}"></label>`;
 dialog(`<h3>Body log · ${esc(c.name)}</h3><div class="bgrid"><label class="sm mut">Date<input type="date" id="bd" value="${today}" max="${today}"></label>${f('bw','Weight (kg)','e.g. 72.5')}${BM.map(([k,l])=>f('bm_'+k,l+(k==='fat'?'':' (cm)'))).join('')}</div>
 <label class="sm mut" style="display:block;margin-top:10px">Progress photo (optional)<input type="file" id="bp" accept="image/*"></label><p class="xs mut" style="margin:4px 0 0">🔒 Private: only ${c.id===me.id?'you and your coach':esc(c.name)+' and you'} can see the photos.</p>
 <p id="bmsg" class="xs" style="color:var(--red);margin:6px 0 0"></p><div class="acts"><button class="btn gh" data-n>Cancel</button><button class="btn ok" data-y>Save</button></div>`,(d,close)=>{
  d.querySelector('[data-n]').onclick=close;
  d.querySelector('[data-y]').onclick=async e=>{const btn=e.currentTarget;const w=d.querySelector('#bw').value;const m={};BM.forEach(([k])=>{const x=d.querySelector('#bm_'+k).value;if(x)m[k]=+x});const file=d.querySelector('#bp').files[0];
   if(!w&&!Object.keys(m).length&&!file){d.querySelector('#bmsg').textContent='Enter the weight, a measurement or a photo.';return}
   btn.disabled=true;btn.textContent='Saving…';const id=uid();let photo=null;
   try{if(file){const blob=await shrinkImg(file);photo=c.id+'/'+id+'.jpg';const up=await sb.storage.from('progress').upload(photo,blob,{contentType:'image/jpeg'});if(up.error)throw up.error}
    const row={id,user_id:c.id,day:d.querySelector('#bd').value||today,weight:w?+w:null,m,photo};const {error}=await sb.from('body_logs').insert(row);if(error)throw error;
    S.body.push({...row,created_at:new Date().toISOString()});ls.set(v47k(),{body:S.body,chk:S.chk});close();render();toast('Saved')}
   catch(er){btn.disabled=false;btn.textContent='Save';d.querySelector('#bmsg').textContent=navigator.onLine?'Could not save: '+(er.message||er):'You are offline. Connect to save.'}}})}
async function bodyHistory(c){const L=bList(c.id).slice().reverse();const ph=L.filter(x=>x.photo);const urls={};
 if(ph.length){try{const {data}=await sb.storage.from('progress').createSignedUrls(ph.map(x=>x.photo),3600);(data||[]).forEach(u=>{if(u&&u.signedUrl)urls[u.path]=u.signedUrl})}catch(e){}}
 const first=ph[ph.length-1],lastp=ph[0];
 dialog(`<h3>Body history · ${esc(c.name)}</h3>
 ${ph.length>1&&urls[first.photo]&&urls[lastp.photo]?`<div class="bcmp"><figure><img src="${esc(urls[first.photo])}" alt="First photo"><figcaption>${esc(fmtD(first.day))}</figcaption></figure><figure><img src="${esc(urls[lastp.photo])}" alt="Latest photo"><figcaption>${esc(fmtD(lastp.day))}</figcaption></figure></div>`:''}
 <div class="blist">${L.map(x=>`<div class="brow">${x.photo&&urls[x.photo]?`<a href="${esc(urls[x.photo])}" target="_blank" rel="noopener"><img src="${esc(urls[x.photo])}" alt=""></a>`:'<span class="bph">⚖️</span>'}<div class="sp"><b>${esc(fmtD(x.day))}</b>${x.weight!=null?` · ${fmtW(x.weight)} kg`:''}<div class="xs mut">${BM.filter(([k])=>x.m&&x.m[k]).map(([k,l])=>l+' '+x.m[k]+(k==='fat'?'%':'')).join(' · ')}</div></div><button class="sbtn" data-bdel="${esc(x.id)}" aria-label="Delete">🗑</button></div>`).join('')}</div>
 <div class="acts"><button class="btn gh" data-n>Close</button><button class="btn" data-add>+ Add</button></div>`,(d,close)=>{d.querySelector('[data-n]').onclick=close;d.querySelector('[data-add]').onclick=()=>{close();bodyDialog(c)};
  d.querySelectorAll('[data-bdel]').forEach(b=>b.onclick=async()=>{if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Delete?';return}const x=S.body.find(y=>y.id===b.dataset.bdel);if(!x)return;
   const {error}=await sb.from('body_logs').delete().eq('id',x.id);if(error){toast('Could not delete: '+error.message);return}if(x.photo)sb.storage.from('progress').remove([x.photo]).catch(()=>{});
   S.body=S.body.filter(y=>y.id!==x.id);ls.set(v47k(),{body:S.body,chk:S.chk});b.closest('.brow').remove();render()})})}

/* streaks + badges (premium v49) */
function streakOf(id){const ks=[...new Set(wList(id).map(w=>weekStart(w.start)))].sort((a,b)=>b-a);const set=new Set(ks);let k=weekStart(Date.now());if(!set.has(k))k=prevWeek(k);let cur=0;while(set.has(k)){cur++;k=prevWeek(k)}
 let best=0,run=0,prev=null;ks.slice().reverse().forEach(x=>{run=(prev!=null&&prevWeek(x)===prev)?run+1:1;best=Math.max(best,run);prev=x});
 const w8=[];for(let i=0,q=weekStart(Date.now());i<8;i++,q=prevWeek(q))w8.unshift({on:set.has(q),now:i===0});return {cur,best:Math.max(best,cur),w8}}
const BADGES=[['first','🎯','First workout','Finish your first workout','n',1],['w10','💪','10 workouts','Finish 10 workouts','n',10],['w25','🏋️','25 workouts','Finish 25 workouts','n',25],['w50','🦾','50 workouts','Finish 50 workouts','n',50],['w100','👑','Century','Finish 100 workouts','n',100],
 ['busy','📅','Busy week','3 workouts in one week','maxWeek',3],['s4','🔥','On fire','4-week streak','best',4],['s12','⚡','Unstoppable','12-week streak','best',12],
 ['early','🌅','Early bird','10 workouts before 7 AM','early',10],['v10','🧱','10 tonnes','Lift 10,000 kg in total','vol',1e4],['v100','🏔️','100 tonnes','Lift 100,000 kg in total','vol',1e5],['pr10','🏆','PR hunter','Set 10 personal bests','prs',10]];
const _bc={};
function badgeStats(id){const ws=wList(id);const key=ws.length+':'+(ws[0]?ws[0].id:'');if(_bc[id]&&_bc[id].key===key)return _bc[id].s;
 const wk={};let vol=0,early=0,prs=0;for(const w of ws){const k=weekStart(w.start);wk[k]=(wk[k]||0)+1;vol+=wStats(w).vol;if(new Date(w.start).getHours()<7)early++;try{prs+=prsFor(w).length}catch(e){}}
 const s={n:ws.length,maxWeek:Math.max(0,...Object.values(wk)),best:streakOf(id).best,early,vol,prs};_bc[id]={key,s};return s}
const badgesOf=id=>{const s=badgeStats(id);return BADGES.map(b=>{const v=+s[b[4]]||0;return {id:b[0],e:b[1],t:b[2],d:b[3],v,goal:b[5],on:v>=b[5],p:Math.min(1,v/b[5])}})};
const BIC={first:'target',w10:'trend',w25:'gym',w50:'shield',w100:'crown',busy:'cal',s4:'flame',s12:'zap',early:'sun',v10:'weight',v100:'peak',pr10:'trophy'};
const medal=(b,sz)=>`<span class="med ${b.on?'':'off'} ${sz||''}"><i>${SI[BIC[b.id]]||b.e}</i>${b.on?'':`<s>${SI.lock}</s>`}</span>`;
const short=n=>n>=1e4?Math.round(n/1e3)+'k':Math.round(n).toLocaleString('en-IN');
function statusRow(c){const st=streakOf(c.id);const bg=badgesOf(c.id);const on=bg.filter(b=>b.on);const nx=bg.filter(b=>!b.on).sort((a,b)=>b.p-a.p)[0];
 return `<button class="prem" data-bdg aria-label="Streak and badges">
  <div class="pfl"><span class="fl">${SI.flame}</span><b class="gold">${st.cur}</b><span class="pl">week streak</span></div>
  <div class="pmid"><div class="wks">${st.w8.map(w=>`<i class="${w.on?'on':''} ${w.now?'now':''}"></i>`).join('')}</div>
   ${nx?`<div class="nxt"><span>Next: ${esc(nx.t)}</span><em>${short(nx.v)}/${short(nx.goal)}</em></div><div class="pbar"><i style="width:${Math.round(nx.p*100)}%"></i></div>`:'<div class="nxt"><span>All badges earned 👑</span></div>'}</div>
  <div class="pmed">${on.length?`<div class="stk">${on.slice(-3).reverse().map(b=>medal(b,'xs')).join('')}</div>`:''}<span class="pl"><b>${on.length}</b>/${bg.length} badges ›</span></div>
 </button>`}
function addHome(v){if(admin)return;const c=curClient();if(!c)return;const f=v.querySelector('.tday')||v.querySelector('.hhd')||v.firstElementChild;if(!f)return;f.insertAdjacentHTML('afterend',statusRow(c))}
function badgesDialog(c){const bg=badgesOf(c.id);const st=streakOf(c.id);const n=bg.filter(b=>b.on).length;
 dialog(`<div class="bhero"><div class="bh1"><span class="fl">${SI.flame}</span><div><b class="gold">${st.cur}</b><span>week streak</span></div></div><div class="bh2"><div><b>${st.best}</b><span>best streak</span></div><div><b>${n}/${bg.length}</b><span>badges</span></div></div>
  <div class="wks big">${st.w8.map(w=>`<i class="${w.on?'on':''} ${w.now?'now':''}"></i>`).join('')}</div><p>Last 8 weeks · train at least once a week to keep your streak</p></div>
 <h3 style="margin:14px 0 8px">Badges · ${esc(c.name)}</h3>
 <div class="bdg">${bg.map(b=>`<div class="${b.on?'':'off'}">${medal(b)}<b>${esc(b.t)}</b><i>${b.on?'Earned':esc(b.d)}</i>${b.on?'':`<div class="pbar sm"><i style="width:${Math.round(b.p*100)}%"></i></div>`}</div>`).join('')}</div>
 <div class="acts"><button class="btn" data-n>Close</button></div>`,(d,close)=>{d.querySelector('[data-n]').onclick=close;d.querySelector('.dlg').classList.add('pdlg')})}
function badgeCard(c){const bg=badgesOf(c.id);const on=bg.filter(b=>b.on);
 return `<div class="card"><div class="row"><h3 class="sp">Badges</h3><button class="sbtn" data-bdg>${on.length}/${bg.length} ›</button></div><div class="bdrow" data-bdg role="button" tabindex="0">${on.length?on.map(b=>medal(b,'sm')).join(''):bg.slice(0,4).map(b=>medal(b,'sm')).join('')+'<span class="mut sm" style="font-size:12.5px;align-self:center">Finish workouts to earn badges</span>'}</div></div>`}
function newBadge(list){const b=list[0];dialog(`<div class="nbw"><div class="rays"></div>${medal(b,'lg')}</div><div class="kick2">New badge unlocked</div><h3 style="margin:4px 0 2px;text-align:center">${esc(b.t)}</h3><p class="mut" style="text-align:center;margin:0">${esc(b.d)}${list.length>1?` · +${list.length-1} more`:''}</p><div class="acts" style="justify-content:center"><button class="btn" data-n>Awesome!</button></div>`,(d,close)=>{d.querySelector('[data-n]').onclick=close;d.querySelector('.dlg').classList.add('pdlg')})}
