// One service worker for the whole site: landing page (/) and the app (/app/).
const V='eft-v55';
const SHELL=['./','index.html','mark.png','logo.png','icon-192.png','img/app-home.jpg','img/app-diet.jpg','img/app-progress.jpg','img/app-workout.jpg','img/before-sample.jpg','img/after-sample.jpg',
 'app/','app/index.html','app/config.js','app/supabase.js','app/exercises.json','app/foods.json','app/logo.png','app/logo-dark.png','app/mark.png','app/mark-dark.png','app/thumbs.jpg','app/icon-192.png','app/icon-512.png','app/manifest.json'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const inApp=u=>u.pathname.startsWith('/app/')||u.pathname==='/app';
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.startsWith('/bill/')||u.pathname.endsWith('.apk'))return;
  if(u.pathname.includes('/v/')){e.respondWith(caches.open(V).then(async c=>{const hit=await c.match(e.request,{ignoreSearch:true});if(hit)return hit;const r=await fetch(e.request);if(r.ok&&r.status===200)c.put(e.request,r.clone());return r}));return}
  e.respondWith(fetch(e.request).then(r=>{if(r.ok){const cp=r.clone();caches.open(V).then(c=>c.put(e.request,cp))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match(inApp(u)?'app/index.html':'index.html'))))});

// Push notifications. Links like "./#diet" open inside the app.
const appUrl=x=>{x=x||'./';if(/^https?:/.test(x))return x;x=x.replace(/^\.\//,'');if(!x.startsWith('app/'))x='app/'+x;return new URL(x,self.registration.scope).href};
self.addEventListener('push',e=>{let d={};try{d=e.data?e.data.json():{}}catch(x){d={title:'Elite Fitness',body:e.data?e.data.text():''}}
  e.waitUntil(self.registration.showNotification(d.title||'Elite Fitness',{body:d.body||'',icon:'icon-192.png',badge:'icon-192.png',tag:d.tag||undefined,renotify:!!d.tag,requireInteraction:!!d.urgent,vibrate:d.urgent?[300,100,300,100,300]:[120],data:{url:appUrl(d.url)}}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const url=(e.notification.data&&e.notification.data.url)||appUrl('');
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{for(const c of cs){if('focus' in c){c.navigate(url).catch(()=>{});return c.focus()}}return self.clients.openWindow(url)}))});
