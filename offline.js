'use strict';
(()=>{
 const buttons=[...document.querySelectorAll('[data-offline-save]')];
 const status=document.getElementById('offline-status');
 const notice=document.getElementById('offline-notice');
 if(!buttons.length||!status)return;
 let current=null,busy=false;
 const feedback=document.createElement('aside');feedback.className='offline-feedback';feedback.hidden=true;feedback.setAttribute('aria-label','Offline save confirmation');
 const feedbackTitle=document.createElement('strong'),feedbackText=document.createElement('p'),dismiss=document.createElement('button');
 dismiss.type='button';dismiss.textContent='Close';dismiss.setAttribute('aria-label','Dismiss offline message');dismiss.addEventListener('click',()=>{feedback.hidden=true;});
 feedback.append(feedbackTitle,feedbackText,dismiss);document.body.append(feedback);
 const showFeedback=(title,text,error=false)=>{feedbackTitle.textContent=title;feedbackText.textContent=text;feedback.classList.toggle('is-error',error);feedback.hidden=false;};
 const supported='serviceWorker'in navigator&&'caches'in window&&window.isSecureContext;
 const savedTime=state=>new Date(state.savedAt).toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'});
 const setLabels=label=>buttons.forEach(button=>{button.textContent=button.classList.contains('offline-nav')&&label.startsWith('Update')?'Update offline':label;button.disabled=busy||!supported;});
 function showState(state){
  current=state;
  if(!state){setLabels('Save offline');status.textContent='Save while online to keep the itinerary, all mountain profiles and travel details on this device.';return;}
  setLabels(state.updateAvailable?'Update offline copy':'Update saved copy');
  status.textContent=`Ready on this device · Saved ${savedTime(state)}.${state.updateAvailable?' A newer version is available—update while online.':' Save again after trip plans change.'}`;
  status.dataset.ready='true';
 }
 function request(worker,type,timeout=45000){
  return new Promise((resolve,reject)=>{
   const channel=new MessageChannel();
   const timer=setTimeout(()=>{channel.port1.close();reject(new Error('Saving took too long. Check your connection and try again.'));},timeout);
   channel.port1.onmessage=event=>{clearTimeout(timer);channel.port1.close();resolve(event.data);};
   worker.postMessage({type},[channel.port2]);
  });
 }
 function activated(worker){
  if(worker.state==='activated')return Promise.resolve();
  return new Promise((resolve,reject)=>{
   const timer=setTimeout(()=>{worker.removeEventListener('statechange',changed);reject(new Error('Offline setup could not start. Refresh and try again.'));},20000);
   function changed(){
    if(worker.state==='activated'){clearTimeout(timer);worker.removeEventListener('statechange',changed);resolve();}
    if(worker.state==='redundant'){clearTimeout(timer);worker.removeEventListener('statechange',changed);reject(new Error('Offline setup was interrupted. Refresh and try again.'));}
   }
   worker.addEventListener('statechange',changed);changed();
  });
 }
 function showNotice(){if(notice)notice.hidden=false;}
 if(!supported){
  setLabels('Offline saving unavailable');
  status.textContent='Offline saving needs a supported browser and a secure website. You can still save the calendar as a PDF.';
  return;
 }
 navigator.serviceWorker.addEventListener('message',event=>{if(event.data?.type==='USING_SAVED_COPY')showNotice();});
 window.addEventListener('offline',showNotice);
 window.addEventListener('online',()=>{if(notice)notice.hidden=true;});
 if(!navigator.onLine)showNotice();

 const scope=new URL('./',document.baseURI).href;
 navigator.serviceWorker.getRegistration(scope).then(async registration=>{
  if(registration?.scope===scope&&registration.active?.scriptURL===new URL('sw.js',document.baseURI).href){const result=await request(registration.active,'STATUS',8000);if(!busy&&result.ok)showState(result.state);}
 }).catch(()=>{});

 buttons.forEach(button=>button.addEventListener('click',async()=>{
  if(busy)return;
  feedback.hidden=true;
  busy=true;setLabels('Saving…');status.removeAttribute('data-ready');
  status.textContent='Downloading the trip guide. Keep this page open until it says “Ready on this device.”';
  try{
   const registration=await navigator.serviceWorker.register(new URL('sw.js',document.baseURI),{scope,updateViaCache:'none'});
   if(registration.active)await registration.update();
   const pending=registration.installing||registration.waiting;
   if(pending)await activated(pending);
   const worker=registration.active;
   if(!worker)throw new Error('Offline setup could not start. Refresh and try again.');
   const result=await request(worker,'SAVE');
   if(!result.ok){current=result.state;throw new Error(result.error);}
   current=result.state;
   if(navigator.storage?.persist)navigator.storage.persist().catch(()=>{});
   if(notice&&navigator.onLine)notice.hidden=true;
   busy=false;showState(current);
   showFeedback('Ready on this device','The trip guide is saved. Open this website in this browser to use it without internet.');
  }catch(error){
   busy=false;setLabels(current?'Retry update':'Try saving again');
   const known=/^(Saving took too long|Offline setup|The download could not finish)/.test(error.message||'');
   const message=known?error.message:'The download could not finish. Check your connection and available storage, then try again.';
   status.textContent=`${message}${current?` Your previous copy from ${savedTime(current)} is still available.`:''}`;
   showFeedback('The save could not finish',status.textContent,true);
  }
 }));
})();
