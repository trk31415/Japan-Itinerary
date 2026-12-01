'use strict';
(() => {
 const imageLink=document.querySelector('[data-poster-view]');
 const fullLink=document.querySelector('[data-poster-full]');
 const saveLink=document.querySelector('[data-poster-save]');
 if(!imageLink||!fullLink||!saveLink)return;
 const updatePoster=()=>{
  const active=document.querySelector('[data-scene-image].active');
  if(!active)return;
  const city=active.dataset.sceneImage==='city';
  const file=active.getAttribute('src');
  imageLink.href=file;fullLink.href=file;saveLink.href=file;
  imageLink.style.aspectRatio=`${active.getAttribute('width')} / ${active.getAttribute('height')}`;
  fullLink.textContent=city?'View full image':'Open poster to zoom';
  imageLink.setAttribute('aria-label',city?'Open the full Tokyo illustration':'Open the full Myoko poster');
  saveLink.download=city?'Tokyo-evening-2027.jpg':'Tokyo-to-Myoko-poster-2027.jpg';
  saveLink.textContent=city?'Save image':'Save poster';
 };
 document.querySelectorAll('[data-scene]').forEach(button=>button.addEventListener('click',updatePoster));
 updatePoster();
})();
