'use strict';

// Bump this build label when publishing changes to the trip guide.
const BUILD='2026-11-30.offline.12';
const BASE=new URL(self.registration.scope);
const PREFIX=`tokyo-myoko-${encodeURIComponent(BASE.pathname)}-`;
const STATE_CACHE=`${PREFIX}state`;
const STATE_URL=new URL('__offline_state__',BASE).href;
const FILES=['./','index.html','itinerary.html','mountains.html','travel.html','calendar.html','experiences.html','style.css','home.css','home-poster.js','app.js','offline.css','offline.js','public-itinerary.json','mountain-guide.json','assets/myoko-two-cars.jpg','assets/tokyo-evening.jpg','assets/myoko-trip-poster-2027.jpg','assets/myoko-poster-iphone-wallpaper.jpg','assets/myoko-iphone-wallpaper.jpg'];
const CORE=FILES.map(file=>new URL(file,BASE).href);
const FONT_CSS='https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Manrope:wght@400;500;600;700;800&display=swap';
let saving=null;

self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));

async function savedState(validate=false){
 const store=await caches.open(STATE_CACHE);
 const response=await store.match(STATE_URL);
 if(!response)return null;
 const state=await response.json().catch(()=>null);
 if(!state?.cacheName?.startsWith(`${PREFIX}bundle-`))return null;
 if(!(await caches.keys()).includes(state.cacheName))return null;
 if(validate){
  const cache=await caches.open(state.cacheName);
  const required=state.files||CORE;
  const found=await Promise.all(required.map(url=>cache.match(url)));
  if(found.some(item=>!item))return null;
 }
 return {...state,updateAvailable:state.build!==BUILD};
}

async function fetchTimed(url,timeout=15000){
 const controller=new AbortController();
 const timer=setTimeout(()=>controller.abort(),timeout);
 try{
  const downloadURL=new URL(url);
  if(downloadURL.origin===BASE.origin)downloadURL.searchParams.set('v',BUILD);
  const response=await fetch(downloadURL.href,{cache:'no-store',signal:controller.signal});
  if(!response.ok)throw new Error(`Download failed: ${new URL(url).pathname}`);
  return response;
 }finally{clearTimeout(timer);}
}

async function saveFonts(cache){
 try{
  const css=await fetchTimed(FONT_CSS,7000);
  const text=await css.clone().text();
  await cache.put(FONT_CSS,css);
  const urls=[...new Set([...text.matchAll(/url\(["']?(https:\/\/fonts\.gstatic\.com\/[^\s)'";]+)["']?\)/g)].map(match=>match[1]))];
  await Promise.all(urls.map(async url=>cache.put(url,await fetchTimed(url,7000))));
  return true;
 }catch{return false;}
}

async function saveBundle(){
 const previous=await savedState();
 const cacheName=`${PREFIX}bundle-${Date.now()}-${Math.random().toString(36).slice(2,8)}`;
 const cache=await caches.open(cacheName);
 try{
  // Publish a new snapshot only after every required page and data file is saved.
  // Await all jobs before cleanup so a late write cannot recreate a failed bundle.
  const results=await Promise.allSettled(CORE.map(async url=>cache.put(url,await fetchTimed(url))));
  const failed=results.find(result=>result.status==='rejected');
  if(failed)throw failed.reason;
  const fontsSaved=await saveFonts(cache);
  const state={cacheName,build:BUILD,savedAt:new Date().toISOString(),files:CORE,fontsSaved};
  const meta=await caches.open(STATE_CACHE);
  await meta.put(STATE_URL,new Response(JSON.stringify(state),{headers:{'Content-Type':'application/json'}}));
  // Keep this snapshot and the previous one; never touch another site's caches.
  try{
   const keep=new Set([cacheName,previous?.cacheName]);
   const owned=(await caches.keys()).filter(name=>name.startsWith(`${PREFIX}bundle-`)&&!keep.has(name));
   await Promise.allSettled(owned.map(name=>caches.delete(name)));
  }catch{/* Cleanup must never invalidate a successfully published snapshot. */}
  return {...state,updateAvailable:false};
 }catch(error){
  await caches.delete(cacheName);
  throw error;
 }
}

self.addEventListener('message',event=>{
 if(!event.ports?.[0])return;
 const port=event.ports[0];
 const task=(async()=>{
  if(event.data?.type==='STATUS')return {ok:true,state:await savedState(true)};
  if(event.data?.type==='SAVE'){
   if(!saving)saving=saveBundle().finally(()=>{saving=null;});
   return {ok:true,state:await saving};
  }
  return {ok:false,error:'Unknown request'};
 })();
 event.waitUntil(task.then(result=>port.postMessage(result)).catch(async()=>port.postMessage({ok:false,error:'The download could not finish. Check your connection and available storage, then try again.',state:await savedState(true).catch(()=>null)})));
});

async function notifySavedCopy(){
 const clients=await self.clients.matchAll({type:'window',includeUncontrolled:true});
 clients.filter(client=>client.url.startsWith(BASE.href)).forEach(client=>client.postMessage({type:'USING_SAVED_COPY'}));
}

async function serve(request,url,reportFallback=true){
 const state=await savedState();
 const cache=state?await caches.open(state.cacheName):null;
 const cached=cache?await cache.match(url.href):null;
 try{
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),5000);
  let response;
  try{response=await fetch(request,{signal:controller.signal,cache:'no-store'});}finally{clearTimeout(timer);}
  if(response.ok||!cached)return response;
  if(reportFallback)await notifySavedCopy();return cached;
 }catch(error){
  if(cached){if(reportFallback)await notifySavedCopy();return cached;}
  throw error;
 }
}

self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return;
 const url=new URL(event.request.url);
 url.hash='';
 const normalized=new URL(url);normalized.search='';
 // Older saved pages can reference older asset filenames. Keep those working
 // if a refresh fails after a new worker has activated.
 if(url.origin===BASE.origin&&url.href.startsWith(BASE.href)){
  event.respondWith(serve(event.request,normalized));
 }else if(url.origin==='https://fonts.googleapis.com'||url.origin==='https://fonts.gstatic.com'){
  event.respondWith(serve(event.request,url,false));
 }
});
