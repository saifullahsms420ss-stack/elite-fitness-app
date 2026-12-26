/* Elite Fitness app: shop module. Loaded in order by index.html; all modules share one global scope. */
/* ---------- Shop: food, drinks, supplements + orders + PDF invoices (v51) ---------- */
S.menu=S.menu||[];S.orders=S.orders||[];let shopSeg='food',ordSeg='pending',ordQ='';
const rs=n=>'₹'+(+n||0).toLocaleString('en-IN');
const rsP=n=>'Rs. '+(+n||0).toLocaleString('en-IN');
const ordNo=o=>'ORD-'+o.no;
const cart=()=>ls.get('eft:cart',{});
const setCart=c=>ls.set('eft:cart',c);
const menuOn=cat=>(S.menu||[]).filter(m=>m.active&&m.cat===cat).sort((a,b)=>(a.sort||0)-(b.sort||0)||a.name.localeCompare(b.name));
const shopKey=()=>ck()+':shop';
async function loadShop(){if(!sb)return;try{const fresh=Date.now()-(ls.get('eft:menuAt',0)||0)<60e3&&(S.menu||[]).length;/* v72: menu is tiny (~30 rows); refresh after 1 min so price edits reach everyone */const since=new Date(Date.now()-90*DAY).toISOString();
 const [m,o]=await Promise.all([fresh?Promise.resolve(S.menu):fetchAll('menu_items'),fetchPages(()=>sb.from('orders').select('*').or('status.eq.pending,created_at.gte.'+since).order('no',{ascending:false}))]);if(!fresh)ls.set('eft:menuAt',Date.now());S.menu=m||[];S.orders=(o||[]).sort((a,b)=>b.no-a.no);ls.set(shopKey(),{menu:S.menu,orders:S.orders});renderWho()}catch(e){}}
const pendingN=()=>(S.orders||[]).filter(o=>o.status==='pending').length;

function cartInfo(){const c=cart();const items=Object.entries(c).map(([id,q])=>{const m=S.menu.find(x=>x.id===id);return m&&m.active&&q>0?{id,n:m.name,p:+m.price,q,c:m.cat}:null}).filter(Boolean);return {items,n:items.reduce((t,i)=>t+i.q,0),total:items.reduce((t,i)=>t+i.q*i.p,0)}}
function itemCard(m){const q=cart()[m.id]||0;return `<div class="mitem ${q?'in':''}"><span class="mem" data-buy="${m.id}">${esc(m.emoji||'🛒')}</span><div class="sp" data-buy="${m.id}" role="button" tabindex="0"><b>${esc(m.name)}</b>${m.info?`<div class="xs mut">${esc(m.info)}</div>`:''}<div class="mpr">${rs(m.price)}</div></div>
 ${q?`<div class="qty"><button data-dec="${m.id}" aria-label="Less">−</button><b>${q}</b><button data-inc="${m.id}" aria-label="More">+</button></div>`:`<button class="sbtn ok add" data-inc="${m.id}">${m.cat==='recovery'?'+ Book':'+ Add'}</button>`}</div>`}
function orderCard(o,forCoach){const c=S.clients[o.user_id]||{};const st={pending:['Pending','pend'],done:['Completed','cmp'],cancelled:['Cancelled','canc']}[o.status]||[o.status,''];const pend=o.status==='pending';
 const payTx=o.paid_at?'<b class="opaid">✓ Paid</b>'+(o.pay==='upi'?' · UPI':' · cash'):o.claimed_at?(forCoach?'<b class="oclaim">📲 Says paid by UPI · check your UPI app</b>':'<b class="oclaim">📲 UPI payment sent · Coach checks it</b>'):pend?(forCoach?'Collect payment at the counter':'Pay at the counter'):'';
 return `<div class="card ocard ${st[1]}"><div class="row"><div class="sp"><div class="ohd"><b class="ono">${ordNo(o)}</b>${forCoach?`<b class="onm">${esc(c.name||'Member')}</b>`:''}</div><div class="xs mut">${esc(new Date(o.created_at).toLocaleString('en-IN',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'}))}${forCoach&&c.phone?' · <a href="tel:'+esc(c.phone)+'" class="lnk">'+esc(fmtPhone(c.phone))+'</a>':''}</div></div><span class="ost ${st[1]}">${st[0]}</span></div>
 <div class="olines">${(o.items||[]).map(i=>`<div><span class="oq">${i.q}×</span><span class="sp">${esc(i.n)}</span><span>${rs(i.p*i.q)}</span></div>`).join('')}</div>
 ${o.slot?`<div class="xs onote slot">🗓 ${esc(new Date(o.slot).toLocaleString('en-IN',{weekday:'short',day:'numeric',month:'short',hour:'numeric',minute:'2-digit'}))}</div>`:''}${o.note?`<div class="xs onote">📝 ${esc(o.note)}</div>`:''}
 <div class="row otot"><span class="sp xs mut">${payTx}</span><b>${rs(o.total)}</b></div>
 ${forCoach?(pend?`<div class="oacts">${admin?'':'<!--'}<button class="ib no" data-ocan="${o.id}" aria-label="Cancel order" title="Cancel">✕</button>${admin?'':'-->'}<button class="ib yes" data-odone="${o.id}" aria-label="Delivered, mark done" title="Done">✓</button></div>`:o.status==='done'?`<div class="oacts"><button class="sbtn" data-oinv="${o.id}">📄 Invoice</button></div>`:''):(pend?`<div class="oacts">${upiOn()&&!o.claimed_at&&!o.paid_at?`<button class="sbtn ok" data-opay="${o.id}">💳 Pay by UPI</button>`:''}<button class="ib no" data-ocan="${o.id}" aria-label="Cancel order" title="Cancel">✕</button></div>`:o.invoice_url?`<div class="oacts"><a class="sbtn" href="${esc(o.invoice_url)}" target="_blank" rel="noopener">📄 Invoice</a></div>`:'')}</div>`}

function viewShop(v){if(coach)return viewOrders(v);if(Date.now()-(ls.get('eft:menuAt',0)||0)>60e3&&!S.menuBusy){S.menuBusy=1;loadShop().finally(()=>{S.menuBusy=0;if(tab()==='shop'&&!$('#dlg').innerHTML)render()})}const mine=(S.orders||[]).filter(o=>o.user_id===me.id);
 const draw=()=>{const ci=cartInfo();const list=shopSeg==='mine'?null:menuOn(shopSeg);
  v.innerHTML=`<h2 style="margin:14px 0 4px">Shop</h2><p class="mut sm" style="margin:0 0 8px">Order here, then pay and collect at the counter.</p>
  <div class="seg sseg"><button data-sg="food" class="${shopSeg==='food'?'on':''}">Food</button><button data-sg="supp" class="${shopSeg==='supp'?'on':''}">Supplements</button><button data-sg="recovery" class="${shopSeg==='recovery'?'on':''}">Recovery</button><button data-sg="mine" class="${shopSeg==='mine'?'on':''}">Orders${mine.length?' ('+mine.length+')':''}</button></div>
  ${shopSeg==='recovery'?'<div class="card rzone"><b>🧊 Recovery zone</b><p class="xs" style="margin:4px 0 0">Recover faster after hard training. Book a session, pick your time, and the coach confirms it.</p></div>':''}
  ${list?(list.length?`<div class="mgrid">${list.map(itemCard).join('')}</div>`:'<div class="card empty">Nothing here yet. The coach adds items soon.</div>'):(mine.length?mine.map(o=>orderCard(o,false)).join(''):'<div class="card empty">No orders yet. Pick something from Food & drinks or Supplements.</div>')}
  ${ci.n?`<div class="cbar"><div class="sp"><b>🛒 ${ci.n} item${ci.n>1?'s':''}</b><span>${rs(ci.total)}</span></div><button class="btn" id="cgo">Review order</button></div>`:''}`;
  v.querySelectorAll('[data-sg]').forEach(b=>b.onclick=()=>{shopSeg=b.dataset.sg;draw()});
  v.querySelectorAll('[data-inc],[data-dec]').forEach(b=>b.onclick=()=>{const id=b.dataset.inc||b.dataset.dec;const c=cart();c[id]=Math.max(0,Math.min(20,(c[id]||0)+(b.dataset.inc?1:-1)));if(!c[id])delete c[id];setCart(c);draw()});
  v.querySelectorAll('[data-ocan]').forEach(b=>b.onclick=()=>cancelOrder(b.dataset.ocan,b));
  v.querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>quickBuy(b.dataset.buy));
  const g=v.querySelector('#cgo');if(g)g.onclick=reviewOrder};
 draw()}
function reviewOrder(){const ci=cartInfo();if(!ci.n)return;
 dialog(`<h3>Your order</h3><div class="olines big">${ci.items.map(i=>`<div><span class="oq">${i.q}×</span><span class="sp">${esc(i.n)}</span><span>${rs(i.p*i.q)}</span></div>`).join('')}</div>
 <div class="row otot"><span class="sp"><b>Total</b></span><b style="font-size:20px">${rs(ci.total)}</b></div>
 ${ci.items.some(i=>i.c==='recovery')?`<label class="sm mut">Preferred date & time for your recovery session<input type="datetime-local" id="oslot" min="${new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,16)}"></label>`:''}
 <label class="sm mut">Note for the counter (optional)<input id="onote" maxlength="140" placeholder="e.g. less sugar, chocolate flavour, after workout"></label>
 <p class="xs mut" style="margin:8px 0 0">Pay at the counter when you collect it. Your invoice comes by email once it's completed.</p>
 ${payBtns(ci.total)}<button class="btn gh" data-n style="width:100%;margin-top:8px">Back</button>`,(d,close)=>{d.querySelector('[data-n]').onclick=close;
  d.querySelectorAll('[data-opay]').forEach(b=>b.onclick=()=>{const sl=d.querySelector('#oslot');if(sl&&!sl.value){toast('Pick a date and time for your session');sl.focus();return}
   placeOrder(ci.items,b.dataset.opay,d.querySelector('#onote').value.trim(),sl&&sl.value,b,()=>{setCart({});close()})})})}
/* v63: two clear choices, cash at the counter or pay online now */
function payBtns(total){return `<button class="btn porder" data-opay="counter"><b>Place order</b><span>${rs(total)}</span></button>`}
function quickBuy(id){const m=(S.menu||[]).find(x=>x.id===id);if(!m)return;let q=1;const rec=m.cat==='recovery';
 dialog(`<div class="qbuy"><div class="qbe">${esc(m.emoji||'🛒')}</div><h3 style="margin:6px 0 2px">${esc(m.name)}</h3>${m.info?`<p class="xs mut" style="margin:0">${esc(m.info)}</p>`:''}<div class="mpr" style="font-size:18px;margin:6px 0">${rs(m.price)}${rec?' per session':' each'}</div>
 <div class="row" style="justify-content:center;gap:14px;margin:8px 0"><div class="qty big"><button data-q="-1" aria-label="Less">−</button><b id="qbq">1</b><button data-q="1" aria-label="More">+</button></div></div>
 <div class="row otot"><span class="sp"><b>Total</b></span><b style="font-size:22px" id="qbt">${rs(m.price)}</b></div></div>
 ${rec?`<label class="sm mut">Preferred date & time<input type="datetime-local" id="oslot" min="${new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,16)}"></label>`:''}
 <label class="sm mut">Note (optional)<input id="onote" maxlength="140" placeholder="e.g. less sugar, chilled"></label>
 <div id="qbb">${payBtns(m.price)}</div><button class="btn gh" data-n style="width:100%;margin-top:8px">Close</button>`,(d,close)=>{d.querySelector('[data-n]').onclick=close;
  const bind=()=>d.querySelectorAll('[data-opay]').forEach(b=>b.onclick=()=>{const sl=d.querySelector('#oslot');if(sl&&!sl.value){toast('Pick a date and time for your session');sl.focus();return}
   placeOrder([{id:m.id,n:m.name,p:+m.price,q}],b.dataset.opay,d.querySelector('#onote').value.trim(),sl&&sl.value,b,close)});
  d.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{q=Math.max(1,Math.min(20,q+(+b.dataset.q)));d.querySelector('#qbq').textContent=q;d.querySelector('#qbt').textContent=rs(q*m.price);d.querySelector('#qbb').innerHTML=payBtns(q*m.price);bind()});bind()})}
async function placeOrder(items,pay,note,slot,b,done){if(b){b.disabled=true;const t=b.querySelector('b');if(t)t.textContent='Placing…'}
 try{const {data:cur}=await sb.from('menu_items').select('id,price,active').in('id',items.map(i=>i.id));let ch=0;(cur||[]).forEach(m=>{const it=items.find(i=>String(i.id)===String(m.id));if(it&&+it.p!==+m.price){it.p=+m.price;ch++}const mm=(S.menu||[]).find(x=>String(x.id)===String(m.id));if(mm)mm.price=m.price});if(ch)toast('Prices updated to the latest menu')}catch(e){}
 const total=items.reduce((t,i)=>t+i.p*i.q,0);
 const row={user_id:me.id,items:items.map(({c,...x})=>x),total,note:note||null,pay,slot:slot?new Date(slot).toISOString():null};
 const {data,error}=await sb.from('orders').insert(row).select().single();
 if(error){if(b){b.disabled=false;const t=b.querySelector('b');if(t)t.textContent='Place order'}toast(navigator.onLine?'Could not place: '+error.message:'You are offline. Connect to order.');return}
 S.orders.unshift(data);ls.set(shopKey(),{menu:S.menu,orders:S.orders});done&&done();shopSeg='mine';render();
 dialog(`<div class="okmark">✓</div><h3>Order placed</h3><div class="bigno">${ordNo(data)}</div><p class="mut sm">${data.slot?'Requested for <b>'+esc(new Date(data.slot).toLocaleString('en-IN',{weekday:'short',day:'numeric',month:'short',hour:'numeric',minute:'2-digit'}))+'</b>. ':''}Show this number at the counter and pay ${rs(data.total)} there. Coach Saif marks it completed when he hands it over.</p><div class="acts">${upiOn()?'<button class="btn gh" data-up>Pay by UPI now</button>':''}<button class="btn" data-n>OK</button></div>`,(d2,c2)=>{d2.querySelector('[data-n]').onclick=c2;const u=d2.querySelector('[data-up]');if(u)u.onclick=()=>{c2();orderPay(data.id)}})}
async function cancelOrder(id,b){if(!b.dataset.sure){b.dataset.sure=1;b.classList.add('sure');toast('Tap ✕ again to cancel the order');return}
 const {error}=await sb.from('orders').update({status:'cancelled'}).eq('id',id);if(error){toast('Could not cancel: '+error.message);return}const o=S.orders.find(x=>x.id===id);if(o)o.status='cancelled';ls.set(shopKey(),{menu:S.menu,orders:S.orders});render();toast('Order cancelled')}

function viewOrders(v){const all=S.orders||[];const today=isoD(Date.now());
 const doneToday=all.filter(o=>o.status==='done'&&o.done_at&&isoD(new Date(o.done_at).getTime())===today);
 const q=ordQ.toLowerCase();const list=all.filter(o=>ordSeg==='all'||o.status===ordSeg).filter(o=>{if(!q)return true;const c=S.clients[o.user_id]||{};return (c.name||'').toLowerCase().includes(q)||ordNo(o).toLowerCase().includes(q)||(c.phone||'').includes(q.replace(/\D/g,'')||'#')});
 v.innerHTML=`<div class="row" style="margin:14px 0 4px"><h2 class="sp" style="margin:0">Orders</h2>${admin?'<button class="sbtn" id="mmenu">⚙️ Menu & prices</button>':''}</div>
 <div class="kp" style="margin-top:8px"><div><span>Pending</span><div class="big" style="${pendingN()?'color:var(--gold);-webkit-text-fill-color:var(--gold)':''}">${pendingN()}</div></div><div><span>Completed today</span><div class="big">${doneToday.length}<small style="font-size:14px"> · ${rs(doneToday.reduce((t,o)=>t+o.total,0))}</small></div></div></div>
 <div class="srow"><input id="oq" type="search" placeholder="Search member or order ID" value="${esc(ordQ)}"></div>
 <div class="seg">${[['pending','Pending ('+pendingN()+')'],['done','Completed'],['cancelled','Cancelled'],['all','All']].map(([k,l])=>`<button data-os="${k}" class="${ordSeg===k?'on':''}">${l}</button>`).join('')}</div>
 <div id="olist">${list.length?list.slice(0,100).map(o=>orderCard(o,true)).join(''):`<div class="card empty">${ordSeg==='pending'?'No pending orders. New orders from members show here.':'No orders here.'}</div>`}</div>`;
 v.querySelectorAll('[data-os]').forEach(b=>b.onclick=()=>{ordSeg=b.dataset.os;render()});
 const oq=v.querySelector('#oq');oq.oninput=e=>{ordQ=e.target.value;const p=oq.selectionStart;render();const n=$('#oq');if(n){n.focus();n.setSelectionRange(p,p)}};
 if(admin)v.querySelector('#mmenu').onclick=menuDialog;
 v.querySelectorAll('[data-ocan]').forEach(b=>b.onclick=()=>cancelOrder(b.dataset.ocan,b));
 v.querySelectorAll('[data-odone]').forEach(b=>b.onclick=async()=>{const o=S.orders.find(x=>x.id===b.dataset.odone);if(!o)return;b.disabled=true;
  const at=new Date().toISOString();const {error}=await sb.from('orders').update({status:'done',done_at:at}).eq('id',o.id);
  if(error){b.disabled=false;b.textContent='✓';toast('Could not update: '+error.message);return}
  o.status='done';o.done_at=at;ls.set(shopKey(),{menu:S.menu,orders:S.orders});render();orderInvoiceDialog(o)});
 v.querySelectorAll('[data-oinv]').forEach(b=>b.onclick=()=>{const o=S.orders.find(x=>x.id===b.dataset.oinv);if(o)orderInvoiceDialog(o)})}

function menuDialog(){const row=m=>`<div class="mrow ${m.active?'':'off'}" data-mid="${m.id}"><span>${esc(m.emoji||'🛒')}</span><div class="sp"><b>${esc(m.name)}</b><div class="xs mut">${{supp:'Supplement',recovery:'Recovery zone'}[m.cat]||'Food & drinks'}${m.active?'':' · hidden'}</div></div><b>${rs(m.price)}</b></div>`;
 const all=(S.menu||[]).slice().sort((a,b)=>a.cat.localeCompare(b.cat)||(a.sort||0)-(b.sort||0));
 dialog(`<h3>Menu & prices</h3><p class="mut sm" style="margin-top:0">Tap an item to change its name or price, or to hide it.</p><div class="mlist">${all.map(row).join('')}</div><div class="acts"><button class="btn gh" data-n>Close</button><button class="btn" data-add>+ Add item</button></div>`,(d,close)=>{
  d.querySelector('[data-n]').onclick=close;d.querySelector('[data-add]').onclick=()=>itemDialog(null);
  d.querySelectorAll('[data-mid]').forEach(r=>r.onclick=()=>itemDialog(S.menu.find(m=>m.id===r.dataset.mid)))})}
function itemDialog(m){const x=m||{cat:'food',name:'',price:'',info:'',emoji:'🍽️',active:true};
 dialog(`<h3>${m?'Edit item':'New item'}</h3><div style="display:grid;gap:8px">
 <label class="sm mut">Section<select id="ic"><option value="food"${x.cat==='food'?' selected':''}>Food & drinks</option><option value="supp"${x.cat==='supp'?' selected':''}>Supplements</option><option value="recovery"${x.cat==='recovery'?' selected':''}>Recovery zone</option></select></label>
 <div style="display:grid;grid-template-columns:70px 1fr;gap:8px"><label class="sm mut">Icon<input id="ie" value="${esc(x.emoji||'')}" maxlength="4"></label><label class="sm mut">Name<input id="in" value="${esc(x.name)}" maxlength="60"></label></div>
 <label class="sm mut">Short detail<input id="ii" value="${esc(x.info||'')}" maxlength="80" placeholder="e.g. 20 g protein"></label>
 <label class="sm mut">Price (₹)<input id="ip" type="number" inputmode="numeric" min="0" value="${esc(x.price)}"></label>
 <label class="sm" style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="ia" ${x.active?'checked':''} style="width:auto"> Show to members</label></div>
 <p id="imsg" class="xs" style="color:var(--red)"></p><div class="acts">${m?'<button class="btn gh" data-del>Delete</button>':''}<button class="btn gh" data-n>Back</button><button class="btn ok" data-y>Save</button></div>`,(d,close)=>{
  d.querySelector('[data-n]').onclick=()=>{close();menuDialog()};
  const del=d.querySelector('[data-del]');if(del)del.onclick=async()=>{if(!del.dataset.sure){del.dataset.sure=1;del.textContent='Tap again';return}const {error}=await sb.from('menu_items').delete().eq('id',m.id);if(error){d.querySelector('#imsg').textContent=error.message;return}S.menu=S.menu.filter(y=>y.id!==m.id);close();menuDialog();render()};
  d.querySelector('[data-y]').onclick=async()=>{const r={cat:d.querySelector('#ic').value,emoji:d.querySelector('#ie').value.trim()||null,name:d.querySelector('#in').value.trim(),info:d.querySelector('#ii').value.trim()||null,price:+d.querySelector('#ip').value||0,active:d.querySelector('#ia').checked};
   if(!r.name){d.querySelector('#imsg').textContent='Enter a name.';return}
   const q=m?sb.from('menu_items').update(r).eq('id',m.id).select().single():sb.from('menu_items').insert({...r,sort:999}).select().single();const {data,error}=await q;
   if(error){d.querySelector('#imsg').textContent=navigator.onLine?'Could not save: '+error.message:'You are offline.';return}
   if(m)Object.assign(m,data||r);else S.menu.push(data);ls.set(shopKey(),{menu:S.menu,orders:S.orders});close();menuDialog();render();toast('Saved')}})}

/* PDF invoices */
function loadPDF(){return window.jspdf?Promise.resolve():new Promise((res,rej)=>{const s=document.createElement('script');s.src='jspdf.umd.min.js';s.onload=res;s.onerror=()=>rej(new Error('Could not load the PDF maker'));document.head.appendChild(s)})}
let _logo=null;async function logoData(){if(_logo)return _logo;const im=new Image();im.src='logo.png';await im.decode();const c=document.createElement('canvas');c.width=220;c.height=Math.round(im.height*220/im.width);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);_logo={d:c.toDataURL('image/jpeg',0.85),w:c.width,h:c.height};return _logo}
async function makeInvoice(o){await loadPDF();const {jsPDF}=window.jspdf;const doc=new jsPDF({unit:'pt',format:'a4',compress:true});const W=595,g=S.gym||{};const navy=[15,34,54],red=[227,38,27],mut=[110,119,129];
 doc.setFillColor(...navy);doc.rect(0,0,W,8,'F');
 try{const L=await logoData();const h=62;doc.addImage(L.d,'JPEG',40,30,L.w*h/L.h,h)}catch(e){doc.setFont('helvetica','bold');doc.setFontSize(18);doc.setTextColor(...red);doc.text('ELITE FITNESS',40,60)}
 doc.setFont('helvetica','bold');doc.setFontSize(24);doc.setTextColor(...navy);doc.text(o.title,W-40,56,{align:'right'});
 doc.setFont('helvetica','normal');doc.setFontSize(10);doc.setTextColor(...mut);doc.text('No: '+o.no,W-40,74,{align:'right'});doc.text('Date: '+o.date,W-40,88,{align:'right'});
 let y=124;doc.setFont('helvetica','bold');doc.setFontSize(11);doc.setTextColor(...navy);doc.text(g.name||'Elite Fitness',40,y);doc.setFont('helvetica','normal');doc.setFontSize(9.5);doc.setTextColor(...mut);
 const addr=doc.splitTextToSize((g.address||'').split('\n').map(s=>s.trim().replace(/,$/,'')).filter(Boolean).join(', '),240);let ly=y+14;addr.forEach(l=>{doc.text(l,40,ly);ly+=12});
 if(g.phone){doc.text('Phone: +91 '+String(g.phone).replace(/\D/g,'').slice(-10),40,ly);ly+=12}if(g.email){doc.text(g.email,40,ly);ly+=12}doc.text('theelitefit.in',40,ly);
 doc.setFont('helvetica','bold');doc.setFontSize(8.5);doc.text('BILLED TO',W-230,y-1);doc.setFontSize(11);doc.setTextColor(...navy);doc.text(o.member.name||'Member',W-230,y+14);doc.setFont('helvetica','normal');doc.setFontSize(9.5);doc.setTextColor(...mut);
 if(o.member.phone)doc.text(fmtPhone(o.member.phone),W-230,y+28);if(o.member.email)doc.text(o.member.email,W-230,y+40);
 y=Math.max(ly,y+40)+34;doc.setFillColor(241,244,248);doc.roundedRect(40,y,W-80,26,4,4,'F');doc.setFont('helvetica','bold');doc.setFontSize(9);doc.setTextColor(...navy);
 doc.text('ITEM',52,y+17);doc.text('QTY',W-235,y+17,{align:'right'});doc.text('RATE',W-150,y+17,{align:'right'});doc.text('AMOUNT',W-52,y+17,{align:'right'});y+=26;doc.setFont('helvetica','normal');doc.setFontSize(10);
 o.rows.forEach(r=>{const ls2=doc.splitTextToSize(String(r[0]),W-330);const h=Math.max(26,ls2.length*12+14);doc.setTextColor(...navy);ls2.forEach((l,i)=>doc.text(l,52,y+17+i*12));doc.text(String(r[1]),W-235,y+17,{align:'right'});doc.text(rsP(r[2]),W-150,y+17,{align:'right'});doc.text(rsP(r[3]),W-52,y+17,{align:'right'});y+=h;doc.setDrawColor(228,232,238);doc.line(40,y,W-40,y)});
 y+=26;doc.setFont('helvetica','bold');doc.setFontSize(14);doc.setTextColor(...navy);doc.text('Total',W-230,y);doc.setTextColor(...red);doc.text(rsP(o.total),W-52,y,{align:'right'});
 doc.setFont('helvetica','normal');doc.setFontSize(9.5);doc.setTextColor(...mut);(o.extra||[]).forEach(l=>{y+=15;doc.text(l,W-52,y,{align:'right'})});
 doc.setFillColor(232,194,122);doc.rect(40,738,W-80,1,'F');doc.setFont('helvetica','bold');doc.setFontSize(13);doc.setTextColor(...navy);doc.text('Thank you! Train like elite.',W/2,764,{align:'center'});
 doc.setFont('helvetica','normal');doc.setFontSize(8.5);doc.setTextColor(...mut);doc.text('This is a computer-generated invoice. No signature needed.',W/2,780,{align:'center'});
 doc.setFillColor(...red);doc.rect(0,834,W,8,'F');return doc.output('blob')}
const shortCode=()=>{const a='abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789',r=crypto.getRandomValues(new Uint8Array(10));return Array.from(r,x=>a[x%a.length]).join('')};
const siteRoot=()=>appLink().replace(/app\/?$/,'');
const invLink=u=>{const m=String(u||'').match(/\/invoices\/([A-Za-z0-9]{6,20})\.pdf$/);return m?siteRoot()+'bill/?'+m[1]:u};
async function upInvoice(blob,name){const path=shortCode()+'.pdf';const up=await sb.storage.from('invoices').upload(path,blob,{contentType:'application/pdf'});if(up.error)throw up.error;return sb.storage.from('invoices').getPublicUrl(path).data.publicUrl}
function invoiceDialog(o){dialog(`<div style="font-size:30px">🧾</div><h3>${esc(o.heading)}</h3><pre class="rcpt">${esc(o.text)}</pre><p class="xs mut" id="ivs" style="margin:6px 0 0">⏳ Preparing the PDF invoice…</p>
 <div class="acts"><button class="btn gh" data-n>Close</button><button class="sbtn" id="ivd" disabled>⬇️ PDF</button>${navigator.canShare?'<button class="sbtn" id="ivsh" disabled>📎 Share PDF</button>':''}<button class="btn ok" id="ivw" disabled>Send on WhatsApp</button></div>`,(d,close)=>{
  d.querySelector('[data-n]').onclick=close;let blob=null,url=null;const st=d.querySelector('#ivs');const fname=o.fname+'.pdf';
  const wa=d.querySelector('#ivw'),dl=d.querySelector('#ivd'),sh=d.querySelector('#ivsh');
  wa.onclick=()=>{if(!o.phone){toast('No phone number for this member');return}waTo(o.phone,url?o.text.replace('\n\nThank you!','\nInvoice (PDF): '+invLink(url)+'\n\nThank you!'):o.text);close()};
  dl.onclick=()=>{if(!blob)return;const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=fname;document.body.appendChild(a);a.click();a.remove()};
  if(sh)sh.onclick=async()=>{if(!blob)return;const f=new File([blob],fname,{type:'application/pdf'});try{if(navigator.canShare({files:[f]}))await navigator.share({files:[f],title:fname,text:o.text});else toast('Sharing files is not supported here')}catch(e){}};
  o.make().then(r=>{blob=r.blob;url=r.url;st.textContent='✓ PDF invoice ready. WhatsApp sends the message with the invoice link.';wa.disabled=false;dl.disabled=false;if(sh)sh.disabled=false})
   .catch(e=>{st.textContent='⚠️ Could not make the PDF ('+(e.message||e)+'). You can still send the text.';wa.disabled=false})})}
function orderText(o){const c=S.clients[o.user_id]||{};const g=S.gym||{};return `*${g.name||'Elite Fitness'} · Invoice ${ordNo(o)}*\nName: ${c.name||''}\n${(o.items||[]).map(i=>`${i.q} × ${i.n} = ${rs(i.p*i.q)}`).join('\n')}\nTotal: ${rs(o.total)} (${o.pay==='upi'?'paid by UPI':'paid at counter'})\n\nThank you! Train like elite ✨`}
const _ivb={};
function orderInvoiceDialog(o){const c=S.clients[o.user_id]||{};
 invoiceDialog({heading:`Order ${ordNo(o)} done. Send the invoice to ${c.name||'member'}?`,phone:c.phone,text:orderText(o),fname:'Invoice-'+ordNo(o),
  make:async()=>{if(o.invoice_url&&_ivb[o.id])return {blob:_ivb[o.id],url:o.invoice_url};
   const blob=await makeInvoice({title:'INVOICE',no:ordNo(o),date:fmtD(isoD(o.done_at?new Date(o.done_at).getTime():Date.now())),member:c,rows:(o.items||[]).map(i=>[i.n,i.q,i.p,i.p*i.q]),total:o.total,extra:['Payment: '+(o.pay==='upi'?'UPI':'at counter')+(o.slot?' · Session: '+new Date(o.slot).toLocaleString('en-IN',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'}):'')+(o.note?' · Note: '+o.note:'')]});
   const url=o.invoice_url||await upInvoice(blob,'order-'+o.no);if(!o.invoice_url){await sb.from('orders').update({invoice_url:url}).eq('id',o.id);o.invoice_url=url}_ivb[o.id]=blob;return {blob,url}}})}
function subInvoiceMake(cid){return async()=>{const c=S.clients[cid]||{},s=S.subs[cid]||{};const P=PLANS[s.plan]||['Plan'];const no='EF-'+String(s.start_date||'').replace(/-/g,'')+'-'+String(cid).replace(/\W/g,'').slice(-4).toUpperCase();const amt=+s.amount||0;
 const blob=await makeInvoice({title:'RECEIPT',no,date:fmtD(s.start_date||isoD(Date.now())),member:c,rows:[[`${P[0]} gym membership\n${fmtD(s.start_date)}${s.plan==='lifetime'?' (lifetime)':' to '+fmtD(s.end_date)}`,1,amt,amt]],total:amt,extra:['Payment: '+(s.payment_mode==='upi'?'UPI / online':s.payment_mode==='trial'?'Free trial':'Cash')]});
 const url=await upInvoice(blob,'sub-'+no);s.invoice_url=url;try{await sb.from('subscriptions').update({invoice_url:url}).eq('user_id',cid)}catch(e){}return {blob,url}}}

/* WhatsApp receipt + renewal reminder */
const waSafe=t=>String(t).replace(/[\u{1F000}-\u{1FAFF}]\uFE0F?/gu,'').replace(/[ \t]+\n/g,'\n').replace(/\n[ \t]+/g,'\n');
function waTo(ph,t){window.open('https://wa.me/'+String(ph||'').replace(/\D/g,'')+'?text='+encodeURIComponent(waSafe(t)),'_blank')}
function receiptText(cid){const c=S.clients[cid],s=S.subs[cid]||{};const g=S.gym||{};const P=PLANS[s.plan]||['Plan'];const no='EF-'+String(s.start_date||'').replace(/-/g,'')+'-'+String(cid).replace(/\W/g,'').slice(-4).toUpperCase();
 return `*${g.name||'Elite Fitness'} · Payment receipt*\nReceipt no: ${no}\nName: ${c.name}\nPlan: ${P[0]}\n${s.amount?'Amount paid: ₹'+(+s.amount).toLocaleString('en-IN')+' ('+(s.payment_mode||'cash')+')\n':''}Valid: ${fmtD(s.start_date)}${s.plan==='lifetime'?' · lifetime':' to '+fmtD(s.end_date)}\n\nThank you! Train like elite ✨\nApp: ${appLink()}`}
function remindText(cid){const c=S.clients[cid],s=S.subs[cid]||{};const i=subInfo(cid);const g=S.gym||{};const P=prices();const pl=s.plan&&PLANS[s.plan]&&!['trial','lifetime'].includes(s.plan)?s.plan:'monthly';
 const when=i.state==='due'?`ends on ${fmtD(s.end_date)}`:i.state==='expired'?`ended on ${fmtD(s.end_date)}`:'is not active yet';
 return `Hello ${c.name}, your ${g.name||'Elite Fitness'} membership ${when}.\nPlease renew at the gym to keep your workout and diet plans active in the app.\n\n${PLANS[pl][0]}: ₹${(+P[pl]||0).toLocaleString('en-IN')}\n\nThank you,\nCoach ${(me&&me.name)||''}`}
function receiptDialog(cid){const c=S.clients[cid];invoiceDialog({heading:'Send receipt to '+c.name+'?',phone:c.phone,text:receiptText(cid),fname:'Receipt-'+String(c.name||'member').replace(/\W+/g,'-'),make:subInvoiceMake(cid)})}

if('serviceWorker' in navigator)navigator.serviceWorker.register('../sw.js',{scope:'../'}).catch(()=>{});
(function(){
 const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
 if(standalone||localStorage.getItem('eft:noinst'))return;
 const ua=navigator.userAgent,ios=/iphone|ipad|ipod/i.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 let ev=null;
 function show(html,btn){let b=document.getElementById('instBar');if(b)b.remove();b=document.createElement('div');b.id='instBar';
  b.innerHTML='<img src="icon-192.png" width="40" height="40" style="border-radius:10px;background:var(--card);flex:none" alt=""><div style="flex:1">'+html+'</div>'+(btn?'<button class="ib">Install</button>':'')+'<button class="ix" aria-label="Close">×</button>';
  document.body.appendChild(b);
  b.querySelector('.ix').onclick=()=>{b.remove();localStorage.setItem('eft:noinst','1')};
  if(btn)b.querySelector('.ib').onclick=async()=>{if(!ev)return;ev.prompt();const r=await ev.userChoice;ev=null;b.remove()}}
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();ev=e;show('<b>Install Elite Fitness</b>Add the app to your phone home screen',true)});
 window.addEventListener('appinstalled',()=>{const b=document.getElementById('instBar');if(b)b.remove()});
 if(ios)setTimeout(()=>show(/crios|fxios|edgios/i.test(ua)?'<b>Install on iPhone</b>Open this link in <b style="display:inline">Safari</b>, then tap Share ⬆️ and <b style="display:inline">Add to Home Screen</b>':'<b>Install on iPhone</b>Tap Share ⬆️ below, then <b style="display:inline">Add to Home Screen</b>',false),1500);
})();
