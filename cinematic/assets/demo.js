(function(){
'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const menu=$('.menu-toggle'),nav=$('#glavni-izbornik');
menu.addEventListener('click',()=>{let open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));nav.classList.toggle('is-open',open)});
nav.querySelectorAll('a,button').forEach(el=>el.addEventListener('click',()=>{menu.setAttribute('aria-expanded','false');nav.classList.remove('is-open')}));
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(nav.classList.contains('is-open'))menu.focus();menu.setAttribute('aria-expanded','false');nav.classList.remove('is-open')}});
let filter='all';
$$('[data-filter]').forEach(button=>button.addEventListener('click',()=>{
 filter=button.dataset.filter;$$('[data-filter]').forEach(b=>{b.classList.toggle('is-active',b===button);b.setAttribute('aria-pressed',String(b===button))});
 let count=0;$$('.event-row').forEach(row=>{row.hidden=filter!=='all'&&row.dataset.category!==filter;if(!row.hidden)count++});
 $('.filter-result').textContent='Prikazano aktivnosti '+count+'.';
}));
const schedule=window.MkcSchedule, {events,days,spaces,hours}=schedule;
// Statičke kartice ostaju čitljive bez JS-a; aktivni prikaz koristi zajedničke podatke.
$$('.event-row').forEach(row=>{
 const button=row.querySelector('[data-event]'),event=events[button.dataset.event];if(!event)return;
 const day=days.find(d=>d.key===schedule.iso(event));
 row.dataset.category=event.categoryKey;
 row.querySelector('.event-main h3').textContent=event.name;
 row.querySelector('.tag').textContent=event.category;
 row.querySelector('.event-meta strong').textContent=event.time;
 row.querySelector('.event-meta span').textContent=event.location+' · ogledno';
 row.querySelector('.event-date strong').textContent=day.number;
 row.querySelector('.event-date span').textContent=day.short.toUpperCase();
 button.setAttribute('aria-label','Pogledaj aktivnost '+event.name);
});


// Istaknuti događaji dijele podatke s kalendarom i prijavama.
let refreshReel=()=>{};
const reel=$('.feature-reel');
if(reel){
 const featured=$('.featured'), controls=$('.reel-controls');
 function choose(id){
  const ev=events[id];
  featured.dataset.event=id;
  $('.date-block strong').textContent=ev.date.slice(-2);
  $('.feature-text small').textContent='Ogledni program  /  '+ev.time.split(' ')[0];
  $('.feature-text strong').textContent=ev.name;
  [...controls.children].forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.slide===id)));
 }
 refreshReel=(day=schedule.today)=>{const keys=schedule.sortedEvents().filter(([,e])=>schedule.week(day).some(d=>d.key===schedule.iso(e))).map(([id])=>id);controls.replaceChildren();featured.hidden=!keys.length;controls.hidden=!keys.length;
 keys.forEach(id=>{
  const b=document.createElement('button');
  b.type='button'; b.dataset.slide=id;
  b.setAttribute('aria-label','Prikaži najavu za '+events[id].name);
  b.addEventListener('click',()=>choose(id)); controls.append(b);
 });
 if(keys.length)choose(keys[0]);};
 refreshReel();
 const motion=$('.motion'),sky=$('.night-sky'),frame=$('.film-frame');
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 const frozen=()=>reduced.matches||document.body.classList.contains('still');
 function still(on){
  document.body.classList.toggle('still',on);
  motion.title=on?'Pokreni animacije':'Zaustavi animacije';
  motion.setAttribute('aria-label',motion.title);
  motion.setAttribute('aria-pressed',String(on));
  motion.querySelector('.motion-symbol').textContent=on?'▶':'Ⅱ';
  if(on)frame.style.translate='';
 }
 motion.addEventListener('click',()=>still(!document.body.classList.contains('still')));
 reduced.addEventListener?.('change',()=>still(reduced.matches));
 if(reduced.matches)still(true);
 // Diskretan pomak cijelog prizora čuva vezu obrisa i zgrade.
 const night=$('.night');
 night.addEventListener('pointermove',ev=>{
   if(frozen()||ev.pointerType!=='mouse'||window.innerWidth<901||window.matchMedia('(max-aspect-ratio:9/10)').matches)return;
   const box=sky.getBoundingClientRect();
   const left=(ev.clientX-box.left)/box.width-.5, up=(ev.clientY-box.top)/box.height-.5;
   frame.style.translate=(-left*12)+'px '+(-up*8)+'px';
 });
 night.addEventListener('pointerleave',()=>{frame.style.translate=''});
}

// Sadržaj ostaje vidljiv i bez JS-a; animacija je jednokratni dodatak pri ulasku u prikaz.
if('IntersectionObserver' in window){
 const sections=$$('.reveal-on-scroll');
 const observer=new IntersectionObserver(entries=>{
  entries.forEach(entry=>{
   if(entry.isIntersecting){entry.target.classList.add('is-revealed');observer.unobserve(entry.target)}
  })
 },{threshold:.12});
 sections.forEach(section=>observer.observe(section));
 // Val je dekorativan; kontinuirano radi samo kad je njegov okvir vidljiv.
 const studioVisual=$('.studio-visual');
 if(studioVisual){
  const studioObserver=new IntersectionObserver(entries=>{
   entries.forEach(entry=>entry.target.classList.toggle('is-playing',entry.isIntersecting));
  },{threshold:0});
  studioObserver.observe(studioVisual);
 }
}
const joined=new Set(),bookings=schedule.initialBookings();
let calendarDay='all',calendarMode='week',calendarAnchor=schedule.today,bookingImage='',imageLoading=false;
const pending=new Map();let sequence=0;
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let selectedHour=null,currentEvent=null,lastOpener=null,editingId=null,imageToken=0;
let clockBase=Date.parse(schedule.today+'T00:00:00Z'),clockReal=Date.now();
const demoNow=()=>{const d=new Date(clockBase+Date.now()-clockReal);return {day:d.toISOString().slice(0,10),hour:d.getUTCHours()+d.getUTCMinutes()/60+d.getUTCSeconds()/3600};};
const dialog=$('#main-dialog'),content=$('#dialog-content');
const top=(k,t)=>'<p class="eyebrow">'+k+'</p><h2 id="dialog-title" tabindex="-1">'+t+'</h2>';
const demo='<p class="dialog-note">Ogledni postupak za prezentaciju. Ne šalje se prijava niti poruka Gradu, Veteru ili domaru. Nakon osvježavanja stranice sve se vraća na početak.</p>';
const sourceUrl='https://varazdinska-zupanija.hr/vijesti/stara-skola-postala-novi-dom-mladih-novi-marof-otvorio-multifunkcionalni-centar-vrijedan-1-5-milijuna-eura.html';
const timeLabel=(h,duration=1)=>h+':00 – '+(h+duration)+':00';
const slotLabel={free:'Slobodno',busy:'Zauzeto',program:'Program',unavailable:'Nije dostupno'};
const dayName=day=>schedule.validDate(day)?schedule.dayInfo(day).name:'';
function reservedTimes(){
 const list=bookings.filter(b=>calendarDay==='all'?periodDays().some(d=>d.key===b.day):b.day===calendarDay).slice().sort((a,b)=>a.day.localeCompare(b.day)||a.start-b.start);
 return '<h3>Rezervirani prostori u ogledu</h3>'+(list.length?'<ul class="reserved-list">'+list.map(b=>'<li>'+schedule.formatDate(b.day)+' · '+b.start+':00 – '+b.end+':00 · '+spaces[b.space]+'</li>').join('')+'</ul>':'<p class="calendar-empty">Nema oglednih rezervacija za taj dan.</p>');
}
const periodDays=()=>calendarMode==='month'?schedule.month(calendarAnchor):schedule.week(calendarAnchor);
const eventList=(entries,cls='calendar-events')=>entries.length?'<ul class="calendar-list '+cls+'">'+entries.map(([id,e])=>'<li data-kind="'+esc(e.categoryKey)+'">'+(e.image?visual(e):'')+'<span class="calendar-event-time">'+esc(e.time)+' · '+esc(e.location)+'</span><strong>'+esc(e.name)+'</strong><span>'+esc(e.day)+' · '+esc(e.category)+'</span><button class="text-link" type="button" data-event="'+esc(id)+'">Pogledaj aktivnost ↗</button></li>').join('')+'</ul>':'<p class="calendar-empty">Nema najavljenih oglednih aktivnosti.</p>';
function calendarView(){
 const period=periodDays(),active=calendarDay!=='all'&&schedule.validDate(calendarDay)?schedule.dayInfo(calendarDay):null;
 const visible=schedule.sortedEvents().filter(([,e])=>active?schedule.iso(e)===active.key:period.some(d=>d.key===schedule.iso(e)));
 const upcoming=schedule.sortedEvents().filter(([,e])=>schedule.iso(e)>period[period.length-1].key&&schedule.iso(e)>=demoNow().day);
 const chips='<button type="button" class="calendar-day calendar-all" data-calendar-day="all" aria-pressed="'+(!active)+'">'+(calendarMode==='month'?'Cijeli mjesec':'Cijeli tjedan')+'</button>'+(calendarMode==='month'?Array.from({length:schedule.weekday(period[0].key)},()=>'<span aria-hidden="true"></span>').join(''):'')+period.map(d=>{
 const count=schedule.sortedEvents().filter(([,e])=>schedule.iso(e)===d.key).length;
 return '<button type="button" class="calendar-day'+(d.key===demoNow().day?' is-today':'')+'" data-calendar-day="'+d.key+'" aria-label="'+d.name+', '+schedule.formatDate(d.key)+', '+count+' aktivnosti" aria-pressed="'+(d.key===calendarDay)+'">'+(calendarMode==='week'?'<span>'+d.short+'</span>':'')+'<strong>'+d.number+'</strong><span class="calendar-count">'+(count?count+' •':'–')+'</span></button>';
 }).join('');
 const list=eventList(visible);
 const roomGrid=active&&active.bookable?'<h3>Dostupnost prostora</h3><div class="calendar-rooms">'+['workshop','meeting'].map(space=>'<div class="calendar-room"><strong>'+spaces[space]+'</strong><div class="calendar-slots">'+hours.map(hour=>{
 const state=schedule.availability(active.key,space,hour,bookings,1,demoNow());
 const label=slotLabel[state]; const caption='<strong>'+timeLabel(hour)+'</strong><span>'+label+'</span>';
 return state==='free'?'<button type="button" class="calendar-slot is-free" data-open="booking" data-book-space="'+space+'" data-book-day="'+active.key+'" data-book-hour="'+hour+'" aria-label="Rezerviraj '+spaces[space]+', '+timeLabel(hour)+'">'+caption+'</button>':'<div class="calendar-slot is-busy">'+caption+'</div>';
 }).join('')+'</div></div>').join('')+'</div><p class="calendar-empty">Zauzeti termini uključuju rezervacije i javni program. Soba za probe još nije dostupna.</p>':active?'<p class="calendar-empty">Za ovaj dan nisu ponuđeni termini u ogledu (radni dani od 15. veljače do 14. svibnja).</p>':'<p class="calendar-empty">Odaberi dan za prikaz dostupnosti prostora i izravnu rezervaciju.</p>';

 const label=calendarMode==='month'?schedule.monthLabel(calendarAnchor):schedule.formatDate(period[0].key)+' – '+schedule.formatDate(period[6].key);
 return top('OGLEDNI KALENDAR','Program centra.')+'<p class="calendar-period">Ogledni danas: '+schedule.formatDate(demoNow().day)+' · događanja su primjeri.</p><div class="calendar-nav"><button type="button" data-calendar-move="-1" aria-label="Prethodno razdoblje">←</button><strong>'+esc(label)+'</strong><button type="button" data-calendar-move="1" aria-label="Sljedeće razdoblje">→</button></div><div class="calendar-switch" role="group" aria-label="Način prikaza"><button type="button" data-calendar-today>Danas</button><button type="button" data-calendar-mode="week" aria-pressed="'+(calendarMode==='week')+'">Tjedan</button><button type="button" data-calendar-mode="month" aria-pressed="'+(calendarMode==='month')+'">Mjesec</button></div><div class="calendar-days '+(calendarMode==='month'?'calendar-month':'')+'" role="group" aria-label="Odaberi dan">'+chips+'</div><h3>'+(active?active.name+', '+schedule.formatDate(active.key):'Program odabranog razdoblja')+'</h3>'+list+roomGrid+reservedTimes()+'<section class="calendar-upcoming"><h3>Nadolazeće najave</h3>'+eventList(upcoming,'upcoming-events')+'</section>'+'<details class="expiry-demo"><summary>Simuliraj istek termina</summary><p>Pomakni ogledni sat naprijed do kraja odabranog dana. Istekle ogledne najave, vizuali i termini uklonit će se iz ovog prikaza.</p><button type="button" class="text-link" data-expire-day="'+(active?active.key:demoNow().day)+'">Simuliraj kraj dana · '+schedule.formatDate(active?active.key:demoNow().day)+'</button></details>'+(pending.size?'<section class="pending-announcements"><h3>Ogledne najave na odobrenju</h3>'+Array.from(pending,([id,entry])=>'<p>'+esc(entry.event.name)+' <button type="button" class="text-link" data-approve-announcement="'+id+'">Simuliraj odobrenje</button> <button type="button" class="text-link" data-edit-announcement="'+id+'">Uredi najavu</button></p>').join('')+'<p id="approval-status" role="status"></p></section>':'');
}
const categoryOptions=()=>Object.entries(schedule.categories).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('');
const activityFields=()=>'<label class="field">Vidljivost aktivnosti<select name="visibility" id="booking-visibility"><option value="private">Zatvorena aktivnost</option><option value="public">Javna aktivnost – predloži najavu</option></select></label><fieldset id="announcement-fields" hidden disabled><legend>Podaci za javni program</legend><label class="field">Naziv aktivnosti<input name="name" required minlength="3" maxlength="100" placeholder="Npr. Radionica fotografije"></label><div class="form-grid"><label class="field">Vrsta aktivnosti<select name="categoryKey">'+categoryOptions()+'</select></label><label class="field">Broj sudionika<input type="number" name="places" min="1" max="100" value="10" required></label></div><div class="form-grid"><label class="field">Ogledni organizator<input name="organizer" value="Ogledna skupina" required maxlength="80"></label><label class="field">Ogledni kontakt<input name="contact" value="ogled@example.invalid" required maxlength="100"></label></div><label class="field">Kratki opis<textarea name="description" rows="3" required minlength="20" maxlength="1000"></textarea></label><label class="field">Detaljan opis (neobvezno)<textarea name="detail" rows="3" maxlength="2000"></textarea></label><div class="form-grid"><label class="field">Dobna skupina<input name="age" maxlength="80"></label><label class="field">Sudjelovanje<select name="price"><option value="free">Besplatno</option><option value="paid">Uz naplatu</option></select></label><label class="field">Prijave sudionika<select name="registration"><option value="yes">Potrebne</option><option value="no">Nisu potrebne</option></select></label><label class="field">Potrebna oprema<input name="equipment" maxlength="240"></label></div><label class="field">Vizual ili plakat (neobvezno)<input id="announcement-image" type="file" accept="image/jpeg,image/png,image/webp"><small>JPG, PNG ili WebP, do 25 MB. Automatski se stvara optimizirani primjerak (do 400 KB). Koristi samo testni vizual.</small></label><div class="visual-actions"><button type="button" class="text-link" data-remove-visual>Ukloni vizual</button></div><p id="image-status" role="status"></p><div class="announcement-preview" id="announcement-preview" aria-label="Pregled najave"></div></fieldset>';
function announcementData(f){
 const d=new FormData(f),a=Object.fromEntries(d.entries());
 return {...a,name:(a.name||'').trim(),description:(a.description||'').trim(),places:Number(a.places),image:bookingImage};
}
const visual=e=>e.image&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(e.image)?'<img class="announcement-art" src="'+e.image+'" alt="Ogledni vizual aktivnosti">':'<div class="announcement-default" aria-hidden="true">MKCZM<span>· Novi Marof</span></div>';
function previewAnnouncement(){
 const f=$('#booking-form')||$('#announcement-edit-form'),box=$('#announcement-preview');if(!f||!box||f.elements.visibility.value!=='public')return;
 const a=announcementData(f);box.innerHTML=visual(a)+'<div><small>PREGLED NAJAVE · OGLEDNO</small><h3>'+esc(a.name||'Naziv aktivnosti')+'</h3><p>'+esc(a.description||'Ovdje će se prikazati opis aktivnosti.')+'</p><p>'+esc(schedule.categories[a.categoryKey])+' · '+esc(a.price==='paid'?'Uz naplatu':'Besplatno')+'</p></div>';
}
async function loadAnnouncementImage(input){
 const token=++imageToken,file=input.files[0],status=$('#image-status');
 const current=()=>token===imageToken&&input.isConnected;
 bookingImage='';imageLoading=false;
 if(!file){status.textContent='Koristi se zadani vizual.';previewAnnouncement();renderBookingSummary();return;}
 if(file.size>schedule.imageLimits.input){input.value='';status.textContent='Datoteka je veća od 25 MB. Odaberi manju fotografiju.';previewAnnouncement();renderBookingSummary();return;}
 imageLoading=true;status.textContent='Pripremam optimizirani vizual…';renderBookingSummary();
 let bitmap;
 try{
  const header=new Uint8Array(await file.slice(0,12).arrayBuffer());
  if(!schedule.imageFormat(header))throw Error('format');
  bitmap=await createImageBitmap(file);
  if(!current())return;
  if(bitmap.width*bitmap.height>schedule.imageLimits.maxPixels)throw Error('dimenzije');
  let ratio=Math.min(1,schedule.imageLimits.maxSide/Math.max(bitmap.width,bitmap.height)),blob=null,canvas=document.createElement('canvas');
  for(let sizePass=0;sizePass<9;sizePass++){
   canvas.width=Math.max(1,Math.round(bitmap.width*ratio));canvas.height=Math.max(1,Math.round(bitmap.height*ratio));
   const ctx=canvas.getContext('2d');ctx.fillStyle='#f4f3eb';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.imageSmoothingQuality='high';ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);
   for(const quality of [.88,.80,.72]){
    blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',quality));
    if(!current())return;
    if(blob&&blob.size<=schedule.imageLimits.output)break;
   }
   if(blob&&blob.size<=schedule.imageLimits.output)break;
   ratio*=.8;
  }
  if(!blob||blob.size>schedule.imageLimits.output)throw Error('optimizacija');
  const data=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(blob);});
  if(!current())return;
  bookingImage=data;status.textContent='Optimizirano: '+(file.size/1048576).toFixed(2)+' MB → '+Math.ceil(blob.size/1024)+' KB · '+canvas.width+' × '+canvas.height+' px.';
 }catch{if(current()){input.value='';bookingImage='';status.textContent='Vizual nije moguće obraditi. Koristi valjan JPG, PNG ili WebP do 25 MB i 80 megapiksela.';}}
 finally{bitmap?.close();if(current()){imageLoading=false;previewAnnouncement();renderBookingSummary();}}
}
function renderBookingSummary(){
 const edit=$('#edit-submit');if(edit)edit.disabled=imageLoading;const f=$('#booking-form');if(!f)return;const d=new FormData(f),day=d.get('day'),space=d.get('space'),duration=Number(d.get('duration')),chosen=schedule.validDuration(selectedHour,duration);
 $('#booking-summary').textContent=chosen&&schedule.validDate(day)?spaces[space]+' · '+schedule.formatDate(day)+' · '+timeLabel(selectedHour,duration):'Odaberi prostor, datum i termin.';
 $('#booking-submit').disabled=!chosen||!schedule.isBookable(day)||schedule.past(day,selectedHour,demoNow())||imageLoading;
}
const views={
 'about-demo':()=>top('PRIJEDLOG VETERA','Ovako bi centar mogao živjeti na webu.')+'<p>Ovo je ogledna početna stranica za razgovor s Gradom Novim Marofom. Izgled, fotografije, program i opis mogućnosti prikazuju smjer razvoja.</p><ul><li>Filtriraj ogledni program i otvori pojedinu aktivnost.</li><li>Isprobaj prijavu i spremi primjer termina u kalendar.</li><li>U prikazu „Rezerviraj prostor” promijeni model rezervacije i provjeri slobodan ili zauzet termin.</li><li>Opiši ideju bez unošenja osobnih podataka.</li></ul>'+demo+'<p>Ovo je zasebni statički prototip novog vizualnog smjera. Produkcijski sustav rezervacija, korisničkih računa, obavijesti i upravljanja sadržajem razvija se u sljedećoj fazi.</p>',
 calendar:calendarView,
 music:()=>top('ZASEBAN RAZVOJNI PROJEKT','Soba za probe i snimanje.')+'<p>Plan je urediti kvalitetan prostor za probe bendova, snimanje izvedbi i podcast. Veter može preuzeti tehničku pripremu, obuku korisnika i stručno vođenje prema dogovorenom opsegu.</p><ul><li>Pregled prostorije, potreba i postojećeg inventara.</li><li>Provjera akustike, buke, instalacija i ventilacije.</li><li>Specifikacija i nabava opreme nakon odobrenog financiranja.</li><li>Postavljanje, funkcionalni pokus, obuka i primopredaja.</li><li>Posebna pravila, evidencija korištenja i tehnička podrška.</li></ul><p class="dialog-note">Soba nije prikazana kao spremna za rezervaciju. Konačan tlocrt, oprema i raspored još se potvrđuju.</p>',
 documents:()=>top('PRAVILA I ODGOVORNOSTI','Sve na jednom mjestu.')+'<p>U konačnoj verziji ovdje se objavljuju dokumenti koje Grad potvrdi za korištenje centra.</p><ul><li>Uvjeti korištenja prostora i prioriteti korisnika.</li><li>Pravila rezerviranja, promjene i otkazivanja termina.</li><li>Poseban pravilnik sobe za probe i snimanje.</li><li>Upute za domara, zamjenu i primopredaju ključeva.</li><li>Privatnost, uvjeti prijave i izjava o pristupačnosti.</li></ul><p class="dialog-note">Postojeći radni pravilnik i prijedlog upravljanja podloga su za dogovor. Ovaj prikaz ih ne predstavlja kao usvojene gradske akte.</p>',
 privacy:()=>top('O OVOM OGLEDNOM PRIKAZU','Isprobaj bez osobnih podataka.')+'<p>Obrasci služe prezentaciji. Unosi ostaju samo u radnoj memoriji ove stranice, ne šalju se poslužitelju i nestaju osvježavanjem stranice. Nema korisničkih računa, kolačića aplikacije ni ugrađene analitike.</p><p>Za oglednu prijavu koristi se izmišljena oznaka sudionika. U opis ideje ne upisuj ime, broj telefona, adresu ili druge osobne podatke.</p><p>Fotografije su ugrađene u prikaz. Poveznica na kartu otvara Google Maps tek nakon klika. Infrastruktura pružatelja smještaja može voditi vlastite tehničke zapise.</p><p class="dialog-note">Pravila obrade podataka, odgovorne osobe, rokovi čuvanja i prava korisnika dogovaraju se za konačni WordPress sustav prije početka stvarnih prijava.</p>',
 sources:()=>top('FOTOGRAFIJE I IZVORI','Stvarni centar. Ogledni program.')+'<p>Obje noćne fotografije snimio je direktor Vetera, koji je potvrdio prava korištenja 16. prosinca 2026.</p><p><a href="'+sourceUrl+'" target="_blank" rel="noopener noreferrer">Otvori izvornu objavu Varaždinske županije o centru</a></p><p>Prikaz je prijedlog Vetera. Događanja, datumi, slobodna mjesta i rezervacije su ogledni. Fotografije su privremeni razvojni kadrovi; planirana je zamjena kvalitetnijim autorskim fotografijama.</p><p>MKCZM je radna oznaka centra. Tipografska oznaka i boje predstavljaju radni prijedlog vizualnog smjera.</p>',
 idea:()=>top('TVOJA IDEJA JE DOBAR POČETAK','Što želiš pokrenuti?')+'<p>Ne trebaš gotov projekt. Opiši što bi želio organizirati i kakva ti podrška treba.</p>'+demo+'<form id="idea-form"><label class="field">Naziv ideje<input name="title" minlength="3" maxlength="80" placeholder="Npr. filmski klub poslije škole" required autocomplete="off"></label><label class="field">Opiši ideju<textarea name="idea" minlength="20" maxlength="800" placeholder="Što bismo radili, za koga i što nam je potrebno?" required></textarea></label><p class="dialog-note">Za prezentaciju koristi izmišljenu ideju i izostavi osobne podatke.</p><button class="button button-dark" type="submit">Isprobaj slanje ideje</button><div class="form-result" id="idea-result" role="status" hidden></div></form>',
 booking:()=>top('MOJ PROSTOR · OGLEDNI PROFIL','Mjesto za tvoju aktivnost.')+'<p>Prikazan je profil prethodno odobrene skupine. Isprobaj kako bi izgledala rezervacija prostora po modelu 3.</p>'+demo+'<div class="booking-context"><span>Profil <strong>Ogledna skupina</strong></span><span>Početni scenarij <strong>odobren korisnik</strong></span></div><form id="booking-form"><div class="form-grid"><label class="field">Prostor<select name="space" id="booking-space"><option value="workshop">Radionički prostor · ogledno</option><option value="meeting">Prostor za sastanke · ogledno</option><option value="music">Soba za probe · u pripremi</option></select></label><label class="field">Datum<input type="date" name="day" id="booking-day" required min="'+schedule.today+'" max="'+schedule.lastDay+'" value="2027-02-16"></label></div><label class="field">Trajanje rezervacije<select id="booking-duration" name="duration"><option value="1">1 sat</option><option value="2">2 sata</option><option value="3">3 sata</option><option value="4">4 sata</option></select></label><p><strong>Odaberi početak termina</strong> · prikaz uključuje cijelo trajanje.</p><p class="availability-note" id="availability-note" role="status"></p><div class="slot-grid" id="booking-slots"></div>'+activityFields()+'<details><summary>Promijeni ogledni scenarij</summary><label class="field">Model rezervacije<select name="model"><option value="3">3 · Samostalna rezervacija</option><option value="2">2 · Veter potvrđuje</option><option value="1">1 · Grad potvrđuje</option></select></label><label class="field">Status korisnika<select name="approved"><option value="yes">Prethodno odobren korisnik</option><option value="no">Novi korisnik čeka odobrenje</option></select></label><label class="field">Pristup prostoru<select name="available"><option value="yes">Domar ili zamjena su dostupni</option><option value="no">Pristup još nije osiguran</option></select></label></details><div class="form-result" id="booking-result" role="status" hidden></div><div class="booking-actions"><p id="booking-summary" role="status"></p><button class="button button-dark" id="booking-submit" type="submit">Rezerviraj termin</button><button class="text-link" type="button" data-open="calendar" data-booking-calendar>Prikaži kalendar</button></div></form><p class="program-note">Namjene i nazivi prostorija ovdje su ogledni. Početak stvarnih rezervacija ovisi o potvrdi Grada.</p>'
};
function show(html){imageToken++;bookingImage='';imageLoading=false;content.innerHTML=html;if(!dialog.open){lastOpener=document.activeElement;dialog.showModal()}const title=$('#dialog-title');if(title)title.focus({preventScroll:true});dialog.scrollTop=0;document.body.style.overflow='hidden'}
function close(){dialog.close()}
dialog.addEventListener('close',()=>{imageToken++;bookingImage='';imageLoading=false;content.replaceChildren();document.body.style.overflow='';if(lastOpener&&lastOpener.getClientRects().length)lastOpener.focus();else menu.focus()});
$('.dialog-close').addEventListener('click',close);
dialog.addEventListener('click',e=>{if(e.target===dialog){let r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()}});
function showEvent(id){
 const e=events[id];if(!e)return;currentEvent=id;
 const mine=joined.has(id),free=e.places-(mine?1:0);
 show(top('OGLEDNA AKTIVNOST',esc(e.name))+(e.organizer?visual(e):'')+'<span class="tag tag-green">'+esc(e.category)+'</span><div class="event-detail-meta"><div><span>Datum i vrijeme</span><strong>'+esc(e.day)+'<br>'+esc(e.time)+'</strong></div><div><span>Mjesto</span><strong>'+esc(e.location)+' · ogledno</strong></div></div><p>'+esc(e.description)+'</p>'+(e.detail?'<p>'+esc(e.detail)+'</p>':'')+(e.organizer?'<p>Organizator: '+esc(e.organizer)+' · '+(e.price==='paid'?'Uz naplatu':'Besplatno')+'</p>':'')+'<p>'+esc(e.age)+'</p><div class="event-capacity"><span>Slobodna mjesta <strong>'+free+' / '+e.places+'</strong></span><progress max="'+e.places+'" value="'+free+'" aria-label="Slobodna mjesta"></progress>'+(mine?'<span class="event-joined">Ogledna prijava zabilježena</span>':'')+'</div>'+demo+'<form id="join-form"><label class="field">Sudionik u demonstraciji<select name="participant"><option>Ogledni sudionik A</option></select></label><div class="event-detail-actions"><button class="button button-dark" type="submit">'+(mine?'Otkaži oglednu prijavu':'Isprobaj prijavu')+'</button><button class="text-link" data-save-event="'+id+'" type="button">Spremi ogledni termin</button><button class="text-link" type="button" data-open="calendar" data-show-day="'+schedule.iso(e)+'">Natrag na kalendar</button></div><div class="form-result" id="join-result" role="status" hidden></div></form>');
 if(e.organizer){const edit=document.createElement('button');edit.type='button';edit.className='text-link';edit.dataset.editAnnouncement=id;edit.textContent='Ogledno uredi najavu';$('#join-form .event-detail-actions').append(edit);}
 if(e.registration==='no'){const form=$('#join-form');form.querySelector('.field').hidden=true;form.querySelector('[type=submit]').hidden=true;const note=document.createElement('p');note.textContent='Prijave nisu potrebne.';form.prepend(note);}
}
function renderSlots(){
 const f=$('#booking-form');if(!f)return;
 const d=new FormData(f),space=d.get('space'),day=d.get('day'),duration=Number(d.get('duration')),slotBox=$('#booking-slots');
 slotBox.replaceChildren();
 let free=0;
 for(const hour of hours){
  const state=schedule.availability(day,space,hour,bookings,duration,demoNow());
  if(state==='free')free++;
  const b=document.createElement('button');b.type='button';b.className='slot slot-'+state;b.dataset.hour=hour;
  b.setAttribute('aria-pressed',String(selectedHour===hour));b.textContent=(schedule.validDuration(hour,duration)?timeLabel(hour,duration):hour+':00')+' · '+slotLabel[state].toLowerCase();
  if(state==='unavailable')b.disabled=true;
  slotBox.append(b);
 }
 $('#availability-note').textContent=space==='music'?'Soba za probe još se oprema. Rezervacija nije dostupna.':!schedule.isBookable(day)?'Za ovaj datum nema ponuđenih termina u ogledu.':free+' mogućih početaka za odabrano trajanje.';
 renderBookingSummary();
}
function refreshProgram(){
 const now=demoNow(),period=schedule.week(now.day),first=period[0].key,last=period[6].key;
 const current=schedule.sortedEvents().filter(([,e])=>schedule.iso(e)>=first&&schedule.iso(e)<=last);
 const list=$('#event-list');
 list.innerHTML=current.map(([id,e])=>'<article class="event-row" data-category="'+esc(e.categoryKey)+'"'+(filter!=='all'&&filter!==e.categoryKey?' hidden':'')+'><div class="event-date"><span>'+schedule.dayInfo(schedule.iso(e)).short.toUpperCase()+'</span><strong>'+schedule.iso(e).slice(-2)+'</strong><span>'+esc(schedule.monthLabel(schedule.iso(e)).split(' ')[0].slice(0,3).toUpperCase())+'</span></div><div class="event-main">'+(e.image?visual(e):'')+'<span class="tag '+({kreativnost:'tag-orange',druzenje:'tag-green',znanje:'tag-blue',ideje:'tag-lime'}[e.categoryKey]||'tag-lime')+'">'+esc(e.category)+'</span><h3>'+esc(e.name)+'</h3><p>'+esc(e.description)+'</p></div><div class="event-meta"><strong>'+esc(e.time)+'</strong><span>'+esc(e.location)+' · ogledno</span></div><button type="button" class="event-button" data-event="'+esc(id)+'" aria-label="Pogledaj aktivnost '+esc(e.name)+'"><span>Pogledaj</span><span aria-hidden="true">↗</span></button></article>').join('')||'<p class="calendar-empty">Nema najavljenih aktivnosti za ovaj tjedan.</p>';
 $('.program-heading .eyebrow').textContent=schedule.formatDate(first)+' – '+schedule.formatDate(last)+' · Ogledni program';
 let upcoming=$('#upcoming-program');
 if(!upcoming){upcoming=document.createElement('div');upcoming.id='upcoming-program';list.after(upcoming);}
 upcoming.innerHTML='<h3>Nadolazeće najave</h3>'+eventList(schedule.sortedEvents().filter(([,e])=>schedule.iso(e)>last),'upcoming-events');
 refreshReel(now.day);
}
function expiryTick(){
 const count=schedule.expire(demoNow(),bookings,pending,joined);
 if(count){refreshProgram();if(dialog.open&&$('.calendar-days'))show(calendarView());else if(dialog.open&&$('#announcement-edit-form')&&!events[editingId]&&!pending.has(editingId)){show(top('OGLED','Termin je istekao.')+'<p>Najava i vizual uklonjeni su iz ogleda.</p>');}else if(dialog.open&&$('#join-form')&&!events[currentEvent]){show(top('OGLED','Termin je istekao.')+'<p>Najava i vizual uklonjeni su iz ogleda.</p>');}else if(dialog.open&&$('#booking-form')){const f=$('#booking-form'),d=new FormData(f);if(schedule.past(d.get('day'),(selectedHour??20)+Number(d.get('duration')),demoNow())){bookingImage='';imageToken++;imageLoading=false;$('#announcement-image').value='';previewAnnouncement();}renderSlots();}}
 return count;
}
function editAnnouncement(id){
 const entry=pending.get(id),event=entry?.event||events[id];if(!event||!event.organizer)return;
 editingId=id;
 show(top('OGLEDNA IZMJENA','Uredi najavu.')+'<p>'+esc(event.day)+' · '+esc(event.time)+' · '+esc(event.location)+'</p><form id="announcement-edit-form">'+activityFields()+'<button class="button button-dark" id="edit-submit" type="submit">Spremi izmjene na odobrenje</button></form>');
 bookingImage=event.image||'';const f=$('#announcement-edit-form');f.elements.visibility.value='public';f.elements.visibility.closest('label').hidden=true;const fields=$('#announcement-fields');fields.hidden=false;fields.disabled=false;
 for(const key of ['name','categoryKey','places','organizer','description','detail','age','price','registration','equipment'])if(event[key]!=null)f.elements[key].value=event[key];
 $('#image-status').textContent=bookingImage?'Postojeći optimizirani vizual; možeš ga zamijeniti ili ukloniti.':'Koristi se zadani vizual.';previewAnnouncement();
}
function result(id,text,error=false){const el=$(id);el.textContent=text;el.hidden=false;el.classList.toggle('error',error);el.scrollIntoView({block:'nearest'})}
document.addEventListener('click',e=>{
 const expireButton=e.target.closest('[data-expire-day]');
 if(expireButton){const day=expireButton.dataset.expireDay;if(schedule.validDate(day)){const end=Date.parse(day+'T21:00:00Z');if(end>clockBase+Date.now()-clockReal){clockBase=end;clockReal=Date.now();expiryTick();calendarAnchor=demoNow().day;calendarDay='all';show(calendarView());}}return;}
 const editButton=e.target.closest('[data-edit-announcement]');if(editButton){editAnnouncement(editButton.dataset.editAnnouncement);return;}
 const remove=e.target.closest('[data-remove-visual]');if(remove){imageToken++;bookingImage='';imageLoading=false;$('#announcement-image').value='';$('#image-status').textContent='Vizual je uklonjen. Koristi se zadani vizual.';previewAnnouncement();renderBookingSummary();return;}
 const navButton=e.target.closest('[data-calendar-move],[data-calendar-mode],[data-calendar-today]');
 if(navButton){
  if(navButton.hasAttribute('data-calendar-today'))calendarAnchor=demoNow().day;
  else if(navButton.dataset.calendarMode)calendarMode=navButton.dataset.calendarMode;
  else calendarAnchor=calendarMode==='month'?schedule.moveMonth(calendarAnchor,Number(navButton.dataset.calendarMove)):schedule.shift(calendarAnchor,7*Number(navButton.dataset.calendarMove));
  calendarDay='all';show(calendarView());return;
 }
 const approval=e.target.closest('[data-approve-announcement]');
 if(approval){const id=approval.dataset.approveAnnouncement;expiryTick();const entry=pending.get(id);if(entry){
  if(!entry.confirmed){const check=schedule.check({...entry.q,model:3,approved:true},bookings,demoNow());
   if(check.status!=='confirmed'){const status=$('#approval-status')||$('#booking-result');status.textContent=check.text+' Najava nije objavljena.';return;}
   bookings.push({day:entry.q.day,space:entry.q.space,start:entry.q.hour,end:entry.q.hour+(entry.q.duration??1)});
  }
  if(schedule.past(entry.q.day,entry.q.hour+(entry.q.duration??1),demoNow())){expiryTick();return;}events[id]=entry.event;pending.delete(id);refreshProgram();calendarDay=schedule.iso(entry.event);calendarAnchor=calendarDay;calendarMode='week';show(calendarView());
 }return;}
 const dayButton=e.target.closest('[data-calendar-day]');
 if(dayButton){calendarDay=dayButton.dataset.calendarDay;show(calendarView());$('[data-calendar-day="'+calendarDay+'"]').focus({preventScroll:true});return;}
 let op=e.target.closest('[data-open]');if(op){let k=op.dataset.open;if(views[k]){
  if(k==='calendar'){calendarDay=op.hasAttribute('data-booking-calendar')?$('#booking-day').value:(op.dataset.showDay||'all');calendarAnchor=schedule.validDate(calendarDay)?calendarDay:demoNow().day;calendarMode='week';}
  show(views[k]());
  if(k==='booking'){
   selectedHour=null;bookingImage='';imageLoading=false;imageToken++;
   if(['workshop','meeting'].includes(op.dataset.bookSpace))$('#booking-space').value=op.dataset.bookSpace;
   if(schedule.isBookable(op.dataset.bookDay))$('#booking-day').value=op.dataset.bookDay;
   if(hours.includes(Number(op.dataset.bookHour)))selectedHour=Number(op.dataset.bookHour);
   renderSlots();
  }
 }}
 let ev=e.target.closest('[data-event]');if(ev)showEvent(ev.dataset.event);
 let slot=e.target.closest('[data-hour]');if(slot){selectedHour=Number(slot.dataset.hour);renderSlots();$('#booking-slots [aria-pressed=true]').focus({preventScroll:true});$('#booking-result').hidden=true}
 let save=e.target.closest('[data-save-event]');if(save){let id=save.dataset.saveEvent,ev=events[id],lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Veter//MKCZM ogled//HR','CALSCALE:GREGORIAN','BEGIN:VEVENT','UID:mkc-demo-'+id+'@veter.hr','DTSTAMP:20261211T120000Z','DTSTART:'+ev.date+'T'+ev.start,'DTEND:'+ev.date+'T'+ev.end,'SUMMARY:OGLEDNO - '+ev.name.replace(/[\r\n]+/g,' ').replace(/[,;\\]/g,c=>'\\'+c),'LOCATION:MKCZM Novi Marof - ogledni program','DESCRIPTION:Ogledni termin za prezentaciju. Vrijeme je lokalno u Novom Marofu. Ovo nije stvarno zakazano događanje.','END:VEVENT','END:VCALENDAR'];const url=URL.createObjectURL(new Blob([lines.join('\r\n')+'\r\n'],{type:'text/calendar;charset=utf-8'}));let a=document.createElement('a');a.href=url;a.download='mkczm-ogled-'+id+'.ics';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)}
});
document.addEventListener('input',e=>{if(e.target.closest('#announcement-fields')&&e.target.type!=='file')previewAnnouncement();});
document.addEventListener('change',e=>{
 if(e.target.matches('#booking-visibility')){const fields=$('#announcement-fields'),publicEvent=e.target.value==='public';fields.hidden=!publicEvent;fields.disabled=!publicEvent;previewAnnouncement();renderBookingSummary();}
 if(e.target.matches('#announcement-image'))loadAnnouncementImage(e.target);
 if(e.target.matches('#booking-form select'))$('#booking-result').hidden=true;
 if(e.target.matches('#booking-space,#booking-day,#booking-duration')){selectedHour=null;renderSlots();$('#booking-result').hidden=true;}
});
document.addEventListener('submit',e=>{
 if(e.target.id==='idea-form'){e.preventDefault();if(!e.target.reportValidity())return;const d=new FormData(e.target);if(d.get('title').trim().length<3||d.get('idea').trim().length<20){result('#idea-result','Upiši naslov od barem tri znaka i opis od barem 20 znakova.',true);return}result('#idea-result','Ogledna ideja „'+d.get('title').trim()+'” unesena je u ovaj prikaz. Sljedeći korak u stvarnom sustavu bio bi odgovor koordinatora i dogovor s mentorom. Podaci nisu poslani ni spremljeni.')}
 if(e.target.id==='join-form'){e.preventDefault();if(events[currentEvent]?.registration==='no')return;const was=joined.has(currentEvent);if(was)joined.delete(currentEvent);else joined.add(currentEvent);showEvent(currentEvent);result('#join-result',was?'Ogledna prijava je otkazana i mjesto je ponovno slobodno.':'Ogledna prijava je zabilježena u ovom prikazu. Broj slobodnih mjesta smanjen je za jedan. Organizatoru nije poslana poruka.')}
 if(e.target.id==='announcement-edit-form'){
  e.preventDefault();const previous=pending.get(editingId),original=previous?.event||events[editingId],a=announcementData(e.target);
  if(!original||imageLoading||!schedule.validateAnnouncement(a))return;
  const start=Number(original.start.slice(0,2)),end=Number(original.end.slice(0,2)),q=previous?.q||{day:schedule.iso(original),space:original.space,hour:start,duration:end-start,model:3,approved:true,available:true};
  const event=schedule.makeEvent(a,q);if(event){pending.set(editingId,{event,q,confirmed:previous?previous.confirmed:true});calendarAnchor=q.day;calendarDay=q.day;calendarMode='week';show(calendarView());}
 }
 if(e.target.id==='booking-form'){
  e.preventDefault();const d=new FormData(e.target),q={model:Number(d.get('model')),approved:d.get('approved')==='yes',available:d.get('available')==='yes',space:d.get('space'),day:d.get('day'),hour:selectedHour,duration:Number(d.get('duration'))};
  const publicEvent=d.get('visibility')==='public',a=publicEvent?announcementData(e.target):null;
  if(publicEvent&&(!schedule.validateAnnouncement(a)||imageLoading)){result('#booking-result','Ispuni podatke javne aktivnosti i pričekaj obradu vizuala.',true);return;}
  const res=schedule.check(q,bookings,demoNow());
  if(res.status==='confirmed'){
   const event=publicEvent?schedule.makeEvent(a,q):null;
   if(publicEvent&&!event){result('#booking-result','Nije moguće oblikovati oglednu najavu.',true);return;}
   bookings.push({day:q.day,space:q.space,start:q.hour,end:q.hour+q.duration});renderSlots();
   result('#booking-result',res.text+(publicEvent?' Javna najava čeka zasebno ogledno odobrenje.':''));
   if(event){const id='ogled-'+(++sequence);pending.set(id,{event,q,confirmed:true});const b=document.createElement('button');b.type='button';b.className='button button-dark';b.dataset.approveAnnouncement=id;b.textContent='Simuliraj odobrenje i objavu najave';$('#booking-result').append(document.createElement('br'),b);}
  }else {
   const review=publicEvent&&['city-review','coordinator-review'].includes(res.status);
   result('#booking-result',res.text+(review?' Najava još nije objavljena.':''),['conflict','no-access','not-ready','invalid'].includes(res.status));
   if(review){const event=schedule.makeEvent(a,q);if(event){
    const duplicate=[...pending.values()].some(entry=>!entry.confirmed&&entry.q.day===q.day&&entry.q.space===q.space&&entry.q.hour===q.hour);
    if(!duplicate){const id='ogled-'+(++sequence);pending.set(id,{event,q,confirmed:false});const b=document.createElement('button');b.type='button';b.className='button button-dark';b.dataset.approveAnnouncement=id;b.textContent='Simuliraj odobrenje zahtjeva i najave';$('#booking-result').append(document.createElement('br'),b);}
    else result('#booking-result','Ogledni zahtjev za ovaj termin već je na odobrenju.');
   }}
  }
 }

});
refreshProgram();
setInterval(expiryTick,30000);
})();
