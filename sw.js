/* 画面はネット優先（新しい版がすぐ届く）。つながらないときは保存した版を出す */
const APP='routine-diary-app',FONT='routine-diary-fonts';
const FILES=['./','manifest.webmanifest','cover-180.png','cover-192.png','cover-512.png','cover-round-512.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(APP).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);if(e.request.method!=='GET')return;
 if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.host)){
  e.respondWith(caches.open(FONT).then(async c=>{
   const old=await c.match(u.href,{ignoreVary:true});if(old)return old;
   const r=await fetch(e.request);if(r.ok)e.waitUntil(c.put(u.href,r.clone()));return r}));return}
 if(u.origin!==location.origin)return;
 const nav=e.request.mode==='navigate',key=nav?'./':e.request;
 e.respondWith((async()=>{
  const c=await caches.open(APP),old=await c.match(key,{ignoreSearch:true});
  let kept;const net=fetch(e.request).then(r=>{if(r.ok&&!r.redirected)kept=c.put(key,r.clone());return r});
  e.waitUntil(net.then(()=>kept).catch(()=>{}));
  if(!old)return net;
  /* 電波が弱いときは3秒で保存した版に切り替える */
  return Promise.race([net.then(r=>r.ok?r:old),new Promise(f=>setTimeout(f,3000,old))]).catch(()=>old)})())});
