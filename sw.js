/* Study R00ms: offline app shell. Never cache Firebase API responses. */
const CACHE='study-r00ms-production-v1';
const HOME=new URL('index.html',self.registration.scope).href;
const ICON=new URL('IMG_4943.jpeg',self.registration.scope).href;
const SDK='https://www.gstatic.com/firebasejs/10.14.1/';
const SDK_FILES=['firebase-app.js','firebase-auth.js','firebase-firestore.js'].map(x=>SDK+x);
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const c=await caches.open(CACHE);
  await c.addAll([new Request(HOME,{cache:'reload'}),...SDK_FILES]);
  try{await c.add(ICON)}catch(e){}
  await self.skipWaiting();
 })());
});
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith('study-r00ms-production-')&&k!==CACHE)await caches.delete(k);
  await self.clients.claim();
 })());
});
self.addEventListener('fetch',event=>{
 const r=event.request,u=new URL(r.url);
 if(r.method!=='GET')return;
 if(r.mode==='navigate'&&u.origin===self.location.origin&&(u.pathname===new URL(HOME).pathname||u.pathname===new URL(self.registration.scope).pathname)){
  const fresh=fetch(new Request(r,{cache:'no-cache'})).then(async response=>{
   if(!response.ok)throw new Error('HTTP '+response.status);
   if(!u.search){try{const c=await caches.open(CACHE);await c.put(HOME,response.clone())}catch(e){}}
   return response;
  });
  event.waitUntil(fresh.then(()=>{},()=>{}));
  event.respondWith((async()=>{
   const c=await caches.open(CACHE),saved=await c.match(HOME);
   if(!saved)return fresh;
   try{return await Promise.race([fresh,new Promise((_,reject)=>setTimeout(()=>reject(new Error('timeout')),1500))])}catch(e){return saved}
  })());return;
 }
 if(SDK_FILES.includes(u.href)||u.href===ICON||(u.href.startsWith(SDK)&&r.destination==='script')){
  event.respondWith((async()=>{
   const c=await caches.open(CACHE),saved=await c.match(r);
   if(saved)return saved;
   const response=await fetch(r);if(response.ok)await c.put(r,response.clone());return response;
  })());
 }
});
