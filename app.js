'use strict';
const $=id=>document.getElementById(id);
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const weekday=n=>new Date(Date.UTC(2027,1,n)).toLocaleDateString('en-US',{weekday:'short',timeZone:'UTC'});
const badge=status=>`<span class="badge ${status==='Booked'?'booked':status==='Optional'?'optional':'planned'}">${esc(status)}</span>`;
const labels={13:['travel','The journey begins','Atlanta to Tokyo'],14:['travel','Hello, Tokyo','Arrive at Haneda'],15:['tokyo','Tokyo, your way','City exploring'],16:['tokyo','Tokyo, your way','City exploring'],17:['tokyo','Tokyo, your way','City exploring'],18:['tokyo','Tokyo, your way','City exploring'],19:['tokyo','One more Tokyo night','Group night out'],20:['arrival','Travel + first turns','Hakutaka 555 · 08:41'],21:['ski','Full ski day','Choose our mountain'],22:['ski','Full ski day','Choose our mountain'],23:['ski','Full ski day','Local laps · National holiday'],24:['rest','Snow monkey day','Jigokudani · Rest day'],25:['ski','One last ski day','Make it a good one'],26:['travel','Homeward bound','Hakutaka 558 · 10:46']};
const animate=element=>{element.classList.remove('panel-enter');void element.offsetWidth;element.classList.add('panel-enter');};
const menu=$('site-nav'),menuButton=document.querySelector('.menu-toggle');
const closeMenu=()=>{menu.classList.remove('is-open');menuButton.setAttribute('aria-expanded','false');};
menuButton.addEventListener('click',()=>{const open=menuButton.getAttribute('aria-expanded')!=='true';menu.classList.toggle('is-open',open);menuButton.setAttribute('aria-expanded',String(open));});
menu.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&menuButton.getAttribute('aria-expanded')==='true'){closeMenu();menuButton.focus();}});
$('print-calendar')?.addEventListener('click',()=>window.print());

document.querySelectorAll('[data-scene]').forEach(button=>button.addEventListener('click',()=>{
 const city=button.dataset.scene==='city';
 document.querySelectorAll('[data-scene]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
 document.querySelectorAll('[data-scene-image]').forEach(img=>img.classList.toggle('active',img.dataset.sceneImage===button.dataset.scene));
 $('scene-description').innerHTML=city?'Neighborhood wandering.<br>One more very good meal.':'Mountain days. Hot springs.<br>And a house to come home to.';
 $('scene-caption').textContent=city?'TOKYO · FEBRUARY 14–20':'MYOKO · FEBRUARY 20–26';
}));

let mountains={};
const guideLinks=links=>`<div class="guide-sources">${links.map(link=>`<a href="${esc(link.url)}" target="_blank" rel="noopener noreferrer">${esc(link.label)}</a>`).join('')}</div>`;
function selectMountain(key,writeHistory=false){
 const m=mountains[key];if(!m)return;
 document.querySelectorAll('[data-mountain]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mountain===key)));
 $('mountain-profile').innerHTML=`<p class="profile-overline">${esc(m.over)}</p><h2 class="profile-heading">${m.name.replace(/<br>/g,'<br> ')}</h2><div class="mountain-status">${badge(m.status)}</div><p class="profile-intro">${esc(m.intro)}</p><div class="group-fit"><span>OUR GROUP’S FIT</span><p>${esc(m.fit)}</p></div><section class="guide-section"><h3>Difficulty & terrain</h3><p>${esc(m.difficulty)}</p><h4>The highlights</h4><ul>${m.highlights.map(item=>`<li>${esc(item)}</li>`).join('')}</ul><div class="terrain-note"><h4>Worth knowing</h4><p>${esc(m.watch)}</p></div>${guideLinks(m.skiSources)}</section><aside class="mountain-fact"><span>A LITTLE MOUNTAIN LORE</span><p>${esc(m.fact)}</p>${guideLinks([m.factSource])}</aside><section class="guide-section"><h3>Beyond the lifts</h3><p>${esc(m.town)}</p>${guideLinks([m.townSource])}</section><section class="guide-section"><h3>Hot springs & a good soak</h3><p>${esc(m.onsen)}</p>${guideLinks(m.onsenSources)}</section><div class="profile-actions"><a class="underlink" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(m.map)}" target="_blank" rel="noopener noreferrer">Find the ski area on a map</a></div><p class="guide-checked">Sources checked November 29, 2026. Group-fit notes are our planning judgment. Recheck bath access and resort operations before visiting.</p>`;
 animate($('mountain-profile'));
 if(writeHistory){
  history.pushState(null,'',`#${key}`);
  const picker=document.querySelector('.mountain-picker');
  if(picker.getBoundingClientRect().top<100)picker.scrollIntoView({block:'start'});
 }
}
if($('mountain-profile')){
 $('mountain-profile').innerHTML='<p>Loading the mountain guide…</p>';
 fetch('mountain-guide.json?v=20261130-8').then(response=>{if(!response.ok)throw Error();return response.json();}).then(guide=>{
  mountains=guide.mountains;
  const fromHash=()=>selectMountain(mountains[location.hash.slice(1)]?location.hash.slice(1):'akakura');
  fromHash();
  document.querySelectorAll('[data-mountain]').forEach(button=>button.addEventListener('click',()=>selectMountain(button.dataset.mountain,true)));
  window.addEventListener('popstate',fromHash);window.addEventListener('hashchange',fromHash);
 }).catch(()=>{$('mountain-profile').innerHTML='<p role="alert">The mountain guide could not be loaded. Refresh the page to try again.</p>';});
}

const experiences={
 evenings:`<p class="eyebrow">THE EVENING RITUAL</p><h2>Soak. Eat.<br><em>Do very little.</em></h2><p>An hour in warm water, a good dinner and an unhurried evening. That’s the post-ski plan we’re aiming for.</p><h3>Start with an onsen.</h3><p>At least one beautiful outdoor soak is a trip priority. Tomi-no-Yu is our monkey-day candidate; Hotel Taiko and Akakura Kanko Hotel are scenic Myoko alternatives. Confirm day-use admission before visiting.</p><h3>Then follow the appetite.</h3><p>Akakura’s village is an option for dinner. We can also cook or relax at the house. Plan a designated driver or taxi if drinks are part of the evening.</p><a class="underlink" href="#scenic-soaks">Find our outdoor soak</a>${badge('Optional')}`,
 rest:`<p class="eyebrow">WEDNESDAY · FEBRUARY 24</p><h2>Monkey see.<br><em>Monkey day.</em></h2><p>A midweek detour: drive straight to Kanbayashi, walk through the winter forest, meet the macaques and find lunch in a hot-spring town. An outdoor soak with a view is the afternoon proposal.</p><div class="group-fit"><span>OUR PROVISIONAL DAY</span><p>07:30 leave Myoko · 09:00 Kanbayashi parking target · 10:15 monkeys · village lunch · Tomi-no-Yu from 14:00 · back around 16:30.</p></div><h3>The admission budget.</h3><p><strong>Park: ¥880 ($5.87) online or ¥1,000 ($6.67) at the gate.</strong><br>Tomi-no-Yu: budget <strong>¥1,000 ($6.67)</strong> per adult as a winter guide estimate. Together, about <strong>¥1,880 ($12.53) each</strong> with online park tickets, before food, travel and towels. USD uses ¥150 = $1.</p><a class="underlink" href="#monkey-day-prices">Prices and sources</a><h3>Wednesday makes the drive simpler.</h3><p>We’ve moved the rest day from the February 23 holiday. February 24 is outside the orange parking-restriction dates on the published winter calendar. The free Kanbayashi lot is our primary plan; two spaces are not guaranteed. Keep Shibu visitor parking and a local taxi transfer as backup.</p><h3>Snow boots, then bath towels.</h3><p>Allow 45–60 minutes each way for the winter forest trail, plus around an hour at the park. Tomi-no-Yu’s listed weekday opening is 14:00, which fits after lunch. Confirm winter operation before visiting. The monkeys’ appearance and bathing are never guaranteed.</p><div class="guide-sources"><a href="#snow-monkey-drive">Driving & parking details</a><a href="#monkey-day-lunch">Choose our lunch stop</a><a href="#scenic-soaks">Compare the scenic soaks</a><a href="itinerary.html#day-24">The day’s timeline</a></div><p class="guide-checked">Day swap agreed November 30, 2026. Times are provisional; park tickets and the onsen are not booked.</p>`
};
function selectExperience(key){document.querySelectorAll('[data-experience]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.experience===key)));$('experience-content').innerHTML=experiences[key];animate($('experience-content'));}
if($('experience-content')){selectExperience('evenings');document.querySelectorAll('[data-experience]').forEach(b=>b.addEventListener('click',()=>selectExperience(b.dataset.experience)));}

function showJourney(key,writeHistory=false){
 if(!['outbound','return','flights'].includes(key))key='outbound';
 document.querySelectorAll('[data-journey]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.journey===key)));
 document.querySelectorAll('[data-journey-panel]').forEach(panel=>{panel.hidden=panel.dataset.journeyPanel!==key;if(!panel.hidden)animate(panel);});
 if(writeHistory)history.pushState(null,'',`#${key}`);
}
if(document.querySelector('[data-journey]')){showJourney(location.hash.slice(1));document.querySelectorAll('[data-journey]').forEach(b=>b.addEventListener('click',()=>showJourney(b.dataset.journey,true)));window.addEventListener('popstate',()=>showJourney(location.hash.slice(1)));window.addEventListener('hashchange',()=>showJourney(location.hash.slice(1)));}

if($('date-list')||$('month-grid')||$('flight-list'))fetch('public-itinerary.json?v=20261130-8').then(r=>{if(!r.ok)throw Error();return r.json();}).then(({days,flights})=>{
 if($('date-list')){
  let selected=20,filter='All';
  const visible=()=>days.filter(day=>filter==='All'||day.tags.includes(filter));
  function renderDates(){
   $('date-list').innerHTML=visible().map(day=>`<button class="date-button" data-day="${day.n}" ${day.n===selected?'aria-current="date"':''} aria-label="February ${day.n}: ${esc(labels[day.n][1])}"><span class="date-num">${day.n}</span><span class="date-description">${esc(labels[day.n][1])}<small>${weekday(day.n).toUpperCase()} · FEB</small></span></button>`).join('');
   $('date-list').querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>selectDay(Number(b.dataset.day),true)));
  }
  function renderDetail(){
   const day=days.find(d=>d.n===selected);
   $('day-detail').innerHTML=`<header class="day-top"><span class="day-numeral" aria-hidden="true">${day.n}</span><p class="eyebrow">${weekday(day.n).toUpperCase()} · FEBRUARY ${day.n}, 2027</p><h2>${esc(day.title)}</h2><p>${esc(day.place)}</p></header><div class="event-list">${day.events.map(event=>`<section class="event"><time>${esc(event.time)}</time><div><div class="event-head"><h3>${esc(event.title)}</h3>${badge(event.status)}</div><p class="event-place">${esc(event.location)}</p>${event.price?`<p class="event-cost">${esc(event.price)}</p>${event.priceNote?`<p class="event-cost-note">${esc(event.priceNote)}</p>`:''}`:''}<p>${esc(event.description)}</p>${(event.links||[]).map(link=>`<a class="underlink" href="${esc(link.url)}" target="_blank" rel="noopener noreferrer">${esc(link.label)}</a>`).join('')}</div></section>`).join('')}</div>`;
   animate($('day-detail'));
  }
  function revealSelection(){const b=$('date-list').querySelector('[aria-current]');if(!b)return;if(matchMedia('(max-width:650px)').matches)$('date-list').scrollLeft=b.offsetLeft-$('date-list').offsetLeft-8;else $('date-list').scrollTop=Math.max(0,b.offsetTop-$('date-list').offsetTop-120);}
  function selectDay(n,writeHistory=false){
   if(!days.some(d=>d.n===n))return;selected=n;
   if(!visible().some(d=>d.n===n)){filter='All';document.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter==='All')));renderDates();}
   $('date-list').querySelectorAll('button').forEach(b=>{if(Number(b.dataset.day)===n)b.setAttribute('aria-current','date');else b.removeAttribute('aria-current');});renderDetail();
   if(writeHistory){history.pushState(null,'',`#day-${n}`);if($('day-detail').getBoundingClientRect().top<95)document.querySelector('.planner-toolbar').scrollIntoView({block:'start'});}
  }
  function fromHash(){const n=Number(location.hash.replace('#day-',''));if(days.some(d=>d.n===n))selectDay(n);revealSelection();}
  document.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',()=>{filter=b.dataset.filter;if(!visible().some(d=>d.n===selected))selected=visible()[0].n;document.querySelectorAll('[data-filter]').forEach(other=>other.setAttribute('aria-pressed',String(other===b)));renderDates();renderDetail();revealSelection();history.replaceState(null,'',`#day-${selected}`);}));
  renderDates();renderDetail();requestAnimationFrame(fromHash);window.addEventListener('popstate',fromHash);window.addEventListener('hashchange',fromHash);
 }
 if($('month-grid')){
  $('month-grid').innerHTML=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d=>`<div class="weekday-head">${d}</div>`).join('')+Array.from({length:28},(_,i)=>{const n=i+1,l=labels[n];return l?`<div class="calendar-cell ${l[0]}"><a href="itinerary.html#day-${n}" aria-label="February ${n}: ${esc(l[1])}"><span class="calendar-date">${n}</span><h2>${esc(l[1])}</h2><p>${esc(l[2])}</p></a></div>`:`<div class="calendar-cell muted"><span class="calendar-date">${n}</span></div>`;}).join('');
  $('calendar-agenda').innerHTML=days.map(day=>{const l=labels[day.n];return `<a class="agenda-link ${l[0]}" href="itinerary.html#day-${day.n}"><span class="agenda-date">${day.n}<small>${weekday(day.n).toUpperCase()} · FEB</small></span><div><h2>${esc(l[1])}</h2><p>${esc(l[2])}</p></div></a>`;}).join('');
 }
 if($('flight-list'))$('flight-list').innerHTML=flights.map(f=>`<article class="flight"><p class="flight-label">${esc(f[0])}</p><h3 class="airports">${esc(f[1])}<span aria-label="to">/</span>${esc(f[2])}</h3><p>DEPARTS<time>${esc(f[3])}</time></p><p>ARRIVES<time>${esc(f[4])}</time></p>${badge(f[5])}</article>`).join('');
}).catch(()=>{for(const id of ['day-detail','month-grid','flight-list'])if($(id))$(id).innerHTML='<p role="alert" style="padding:24px">The trip details could not be loaded. Refresh the page to try again.</p>';});

if($('album-actions'))fetch('album-config.json').then(r=>{if(!r.ok)throw Error();return r.json();}).then(config=>{
 if(!config.url)return;
 const url=new URL(config.url);if(url.protocol!=='https:'||!(url.hostname==='icloud.com'||url.hostname.endsWith('.icloud.com')))throw Error('Expected an iCloud album');
 $('album-status').textContent='Open our shared iCloud album to view photos. Adding and saving photos follows the album’s sharing permissions.';
 $('album-actions').innerHTML=`<a class="button dark" href="${esc(url.href)}" target="_blank" rel="noopener noreferrer">Open our iCloud album</a>`;
}).catch(()=>{$('album-status').textContent='The album connection is not available yet. Please check back later.';});
