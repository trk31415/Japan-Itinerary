'use strict';
(() => {
 const gallery=document.querySelector('[data-trip-carousel]');
 if(!gallery)return;
 const imageLink=gallery.querySelector('[data-poster-view]');
 const fullLink=gallery.querySelector('[data-poster-full]');
 const saveLink=gallery.querySelector('[data-poster-save]');
 const toggle=gallery.querySelector('[data-carousel-toggle]');
 const count=gallery.querySelector('[data-carousel-count]');
 const caption=document.getElementById('scene-caption');
 const description=document.getElementById('scene-description');
 const buttons=[...gallery.querySelectorAll('[data-scene]')];
 const images=[...gallery.querySelectorAll('[data-scene-image]')];
 const scenes=[
  {key:'mountains',label:'Trip poster',caption:'MYOKO · FEBRUARY 20–26',description:'Mountain days. Hot springs.\nAnd a house to come home to.',download:'Tokyo-to-Myoko-poster-2027.jpg',open:'Open the full Myoko poster',save:'Save poster',full:'Open poster to zoom',delay:25000},
  {key:'city',label:'City nights',caption:'TOKYO · FEBRUARY 14–20',description:'Neighborhood wandering.\nOne more very good meal.',download:'Tokyo-evening-2027.jpg',open:'Open the full Tokyo illustration',save:'Save image',full:'View full image',delay:10000},
  {key:'snow',label:'Snow days',caption:'SNOW DAYS · OUR MYOKO BASE',description:'Snowy mountains. A warm welcome.\nAnd our very own monkey mascot.',download:'Myoko-snow-days-iPhone-background.jpg',open:'Open the full snow-day illustration',save:'Save image',full:'View full image',delay:12000}
 ];
 const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
 let current=0,paused=motion.matches,hovered=false,inView=true,timer=null;
 const stopTimer=()=>{if(timer!==null)window.clearTimeout(timer);timer=null;};
 function schedule(){
  stopTimer();
  if(paused||hovered||!inView||document.hidden)return;
  timer=window.setTimeout(()=>{current=(current+1)%scenes.length;render();},scenes[current].delay);
 }
 function updateControls(){
  toggle.textContent=paused?'Play':'Pause';
  toggle.setAttribute('aria-label',paused?'Start slideshow':'Pause slideshow');
  caption.setAttribute('aria-live',paused?'polite':'off');
 }
 function render(){
  const scene=scenes[current];
  let active;
  images.forEach(image=>{const selected=image.dataset.sceneImage===scene.key;image.classList.toggle('active',selected);image.setAttribute('aria-hidden',String(!selected));if(selected)active=image;});
  if(!active)return;
  buttons.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.scene===scene.key)));
  const file=active.getAttribute('src');
  imageLink.href=file;fullLink.href=file;saveLink.href=file;
  imageLink.style.setProperty('--scene-backdrop',`url("${file}")`);
  imageLink.setAttribute('aria-label',scene.open);
  saveLink.download=scene.download;saveLink.textContent=scene.save;fullLink.textContent=scene.full;
  caption.textContent=scene.caption;
  description.textContent=scene.description;
  count.textContent=`${current+1} / ${scenes.length}`;
  count.setAttribute('aria-label',`${scene.label}, image ${current+1} of ${scenes.length}`);
  updateControls();schedule();
 }
 function pause(){paused=true;updateControls();stopTimer();}
 function choose(index){paused=true;current=(index+scenes.length)%scenes.length;render();}
 buttons.forEach(button=>button.addEventListener('click',()=>choose(scenes.findIndex(scene=>scene.key===button.dataset.scene))));
 gallery.querySelector('[data-carousel-previous]').addEventListener('click',()=>choose(current-1));
 gallery.querySelector('[data-carousel-next]').addEventListener('click',()=>choose(current+1));
 toggle.addEventListener('click',()=>{paused=!paused;updateControls();schedule();});
 // A keyboard or touch selection stays paused until the visitor presses Play.
 gallery.addEventListener('focusin',event=>{if(event.target!==toggle)pause();});
 [imageLink,fullLink,saveLink].forEach(link=>link.addEventListener('click',pause));
 imageLink.addEventListener('pointerenter',event=>{if(event.pointerType==='mouse'){hovered=true;stopTimer();}});
 imageLink.addEventListener('pointerleave',event=>{if(event.pointerType==='mouse'){hovered=false;schedule();}});
 document.addEventListener('visibilitychange',schedule);
 motion.addEventListener?.('change',event=>{if(event.matches)pause();});
 if('IntersectionObserver'in window){
  const observer=new window.IntersectionObserver(entries=>{inView=entries[0].isIntersecting;schedule();},{threshold:0});
  observer.observe(gallery);
 }
 window.addEventListener('pagehide',stopTimer);
 window.addEventListener('pageshow',schedule);
 images.forEach(image=>{image.loading='eager';});
 render();
})();
