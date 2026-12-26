// One service worker for the whole site: landing page (/) and the app (/app/).
const V='eft-v2.0.0';
// Big files that rarely change live in their own cache, so a version bump does not download them again.
// Bump MEDIA only when a video, thumbs.jpg, a library or a site image is replaced.
const MEDIA='eft-media-1';
const isMedia=p=>p.includes('/v/')||/\/(thumbs\.jpg|jspdf\.umd\.min\.js|xlsx\.mini\.min\.js|qr\.js)$/.test(p)||p.startsWith('/img/');
const SHELL=['./','index.html','mark.png','logo.png','icon-192.png',
 'app/','app/index.html','app/config.js','app/supabase.js','app/exercises.json','app/foods.json','app/logo.png','app/logo-dark.png','app/mark.png','app/mark-dark.png','app/icon-192.png','app/icon-512.png','app/manifest.json','app/css/app.css','app/js/core.js','app/js/subs.js','app/js/home.js','app/js/workout.js','app/js/diet.js','app/js/notify.js','app/js/progress.js','app/js/coach.js','app/js/boot.js','app/js/body.js','app/js/pay.js','app/js/face.js','app/js/shop.js','app/js/main.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
// On update: move any cached videos/images from old caches into MEDIA (no re-download), then drop old caches.
self.addEventListener('activate',e=>{e.waitUntil((async()=>{const ks=(await caches.keys()).filter(k=>k!==V&&k!==MEDIA);const m=await caches.open(MEDIA);
  for(const k of ks){if(!k.startsWith('eft-v'))continue;try{const c=await caches.open(k);for(const r of await c.keys()){const p=new URL(r.url).pathname;if(isMedia(p)&&!(await m.match(r))){const res=await c.match(r);if(res)await m.put(r,res)}}}catch(x){}}
  await Promise.all(ks.map(k=>caches.delete(k)));await self.clients.claim()})())});
const inApp=u=>u.pathname.startsWith('/app/')||u.pathname==='/app';
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.startsWith('/bill/')||u.pathname.endsWith('.apk'))return;
  if(isMedia(u.pathname)){e.respondWith(caches.open(MEDIA).then(async c=>{const hit=await c.match(e.request,{ignoreSearch:true});if(hit)return hit;const r=await fetch(e.request);if(r.ok&&r.status===200)c.put(e.request,r.clone());return r}));return}
  e.respondWith(fetch(e.request).then(r=>{if(r.ok){const cp=r.clone();caches.open(V).then(c=>c.put(e.request,cp))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match(inApp(u)?'app/index.html':'index.html'))))});

// Push notifications. Links like "./#diet" open inside the app.
const appUrl=x=>{x=x||'./';if(/^https?:/.test(x))return x;x=x.replace(/^\.\//,'');if(!x.startsWith('app/'))x='app/'+x;return new URL(x,self.registration.scope).href};
self.addEventListener('push',e=>{let d={};try{d=e.data?e.data.json():{}}catch(x){d={title:'Elite Fitness',body:e.data?e.data.text():''}}
  e.waitUntil(self.registration.showNotification(d.title||'Elite Fitness',{body:d.body||'',icon:'icon-192.png',badge:'icon-192.png',tag:d.tag||undefined,renotify:!!d.tag,requireInteraction:!!d.urgent,vibrate:d.urgent?[300,100,300,100,300]:[120],data:{url:appUrl(d.url)}}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const url=(e.notification.data&&e.notification.data.url)||appUrl('');
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{for(const c of cs){if('focus' in c){c.navigate(url).catch(()=>{});return c.focus()}}return self.clients.openWindow(url)}))});
