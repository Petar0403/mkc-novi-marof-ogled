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
const events={
 plakat:{name:'Od ideje do plakata',day:'Ponedjeljak, 15. veljače 2027.',date:'20270215',time:'16:00 – 17:30',start:'160000',end:'173000',category:'Kreativnost',age:'Za mlade od 12 godina · ogledni uvjet',description:'Osmisli poruku i izradi plakat. Isprobaj raspored elemenata, boje i tipografiju uz podršku mentora.',places:8},
 igre:{name:'Ekipa za stolom',day:'Srijeda, 17. veljače 2027.',date:'20270217',time:'17:00 – 19:00',start:'170000',end:'190000',category:'Druženje',age:'Za mlade od 12 godina · ogledni uvjet',description:'Od prve partije do male ekipe koja sama organizira večer igara. Dogovorimo igre, objasnimo pravila i odigramo zajedno.',places:12},
 film:{name:'Od prvog kadra do kratkog filma',day:'Četvrtak, 18. veljače 2027.',date:'20270218',time:'16:30 – 18:00',start:'163000',end:'180000',category:'Znanje',age:'Za mlade od 14 godina · ogledni uvjet',description:'Isprobaj kadar, svjetlo i zvuk na mobitelu. Pripremi kratku priču i prvi kadar, uz dogovor o fotografiranju i objavi.',places:6},
 ideje:{name:'Što želiš da se ovdje događa?',day:'Petak, 19. veljače 2027.',date:'20270219',time:'18:00 – 19:00',start:'180000',end:'190000',category:'Ideje mladih',age:'Otvoren susret mladih · ogledni uvjet',description:'Predloži aktivnost i otkrij kako je pokrenuti. Razgovaramo o interesima, potrebnoj podršci i ulozi mladih u organizaciji.',places:10}
};

// Istaknuti događaji dijele podatke s kalendarom i prijavama.
const reel=$('.feature-reel');
if(reel){
 const featured=$('.featured'), controls=$('.reel-controls'), keys=Object.keys(events);
 function choose(id){
  const ev=events[id];
  featured.dataset.event=id;
  $('.date-block strong').textContent=ev.date.slice(-2);
  $('.feature-text small').textContent='Ogledni program  /  '+ev.time.split(' ')[0];
  $('.feature-text strong').textContent=ev.name;
  [...controls.children].forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.slide===id)));
 }
 keys.forEach(id=>{
  const b=document.createElement('button');
  b.type='button'; b.dataset.slide=id;
  b.setAttribute('aria-label','Prikaži najavu za '+events[id].name);
  b.addEventListener('click',()=>choose(id)); controls.append(b);
 });
 choose(keys[0]);
 const motion=$('.motion'),sky=$('.night-sky'),film=$('.film');
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 const frozen=()=>reduced.matches||document.body.classList.contains('still');
 function still(on){
  document.body.classList.toggle('still',on);
  motion.title=on?'Pokreni animacije':'Zaustavi animacije';
  motion.setAttribute('aria-label',motion.title);
  if(on)film.style.translate='';
 }
 motion.addEventListener('click',()=>still(!frozen()));
 reduced.addEventListener?.('change',()=>still(reduced.matches));
 if(reduced.matches)still(true);
 // Diskretan pomak cijelog prizora čuva vezu obrisa i zgrade.
 const night=$('.night');
 night.addEventListener('pointermove',ev=>{
   if(frozen()||ev.pointerType!=='mouse'||window.innerWidth<920)return;
   const box=sky.getBoundingClientRect();
   const left=(ev.clientX-box.left)/box.width-.5, up=(ev.clientY-box.top)/box.height-.5;
   film.style.translate=(-left*13)+'px '+(-up*9)+'px';
 });
 night.addEventListener('pointerleave',()=>{film.style.translate=''});
}

const joined=new Set(),bookings=[{day:'2027-02-16',space:'workshop',start:17,end:18}];
let selectedHour=null,currentEvent=null,lastOpener=null;
const dialog=$('#main-dialog'),content=$('#dialog-content');
const top=(k,t)=>'<p class="eyebrow">'+k+'</p><h2 id="dialog-title">'+t+'</h2>';
const demo='<p class="dialog-note">Ogledni postupak za prezentaciju. Ne šalje se prijava niti poruka Gradu, Veteru ili domaru. Nakon osvježavanja stranice sve se vraća na početak.</p>';
const sourceUrl='https://varazdinska-zupanija.hr/vijesti/stara-skola-postala-novi-dom-mladih-novi-marof-otvorio-multifunkcionalni-centar-vrijedan-1-5-milijuna-eura.html';
function reservedTimes(){
 const list=bookings.slice().sort((a,b)=>a.day.localeCompare(b.day)||a.start-b.start);
 return '<h3>Rezervirani prostori u ogledu</h3><ul>'+list.map(b=>'<li>'+Number(b.day.slice(-2))+'. veljače · '+b.start+':00 – '+b.end+':00 · '+(b.space==='workshop'?'Radionički prostor':'Prostor za sastanke')+'</li>').join('')+'</ul>';
}
const views={
 'about-demo':()=>top('PRIJEDLOG VETERA','Ovako bi centar mogao živjeti na webu.')+'<p>Ovo je ogledna početna stranica za razgovor s Gradom Novim Marofom. Izgled, fotografije, program i opis mogućnosti prikazuju smjer razvoja.</p><ul><li>Filtriraj ogledni program i otvori pojedinu aktivnost.</li><li>Isprobaj prijavu i spremi primjer termina u kalendar.</li><li>U prikazu „Rezerviraj prostor” promijeni model rezervacije i provjeri slobodan ili zauzet termin.</li><li>Opiši ideju bez unošenja osobnih podataka.</li></ul>'+demo+'<p>Prikaz koristi zajednički predložak i izgled početne WordPress teme. Produkcijski sustav rezervacija, korisničkih računa, obavijesti i upravljanja sadržajem razvija se u sljedećoj fazi.</p>',
 calendar:()=>top('OGLEDNI PROGRAM','Tjedan u centru.')+'<p>15. – 21. veljače 2027. · svi termini su primjeri.</p><ul class="calendar-list">'+Object.entries(events).map(([id,e])=>'<li><strong>'+e.day+'</strong><span>'+e.time+'</span><p>'+e.name+'</p><button class="text-link" type="button" data-event="'+id+'">Pogledaj aktivnost</button></li>').join('')+'</ul>'+reservedTimes(),
 music:()=>top('ZASEBAN RAZVOJNI PROJEKT','Soba za probe i snimanje.')+'<p>Plan je urediti kvalitetan prostor za probe bendova, snimanje izvedbi i podcast. Veter može preuzeti tehničku pripremu, obuku korisnika i stručno vođenje prema dogovorenom opsegu.</p><ul><li>Pregled prostorije, potreba i postojećeg inventara.</li><li>Provjera akustike, buke, instalacija i ventilacije.</li><li>Specifikacija i nabava opreme nakon odobrenog financiranja.</li><li>Postavljanje, funkcionalni pokus, obuka i primopredaja.</li><li>Posebna pravila, evidencija korištenja i tehnička podrška.</li></ul><p class="dialog-note">Soba nije prikazana kao spremna za rezervaciju. Konačan tlocrt, oprema i raspored još se potvrđuju.</p>',
 documents:()=>top('PRAVILA I ODGOVORNOSTI','Sve na jednom mjestu.')+'<p>U konačnoj verziji ovdje se objavljuju dokumenti koje Grad potvrdi za korištenje centra.</p><ul><li>Uvjeti korištenja prostora i prioriteti korisnika.</li><li>Pravila rezerviranja, promjene i otkazivanja termina.</li><li>Poseban pravilnik sobe za probe i snimanje.</li><li>Upute za domara, zamjenu i primopredaju ključeva.</li><li>Privatnost, uvjeti prijave i izjava o pristupačnosti.</li></ul><p class="dialog-note">Postojeći radni pravilnik i prijedlog upravljanja podloga su za dogovor. Ovaj prikaz ih ne predstavlja kao usvojene gradske akte.</p>',
 privacy:()=>top('O OVOM OGLEDNOM PRIKAZU','Isprobaj bez osobnih podataka.')+'<p>Obrasci služe prezentaciji. Unosi ostaju samo u radnoj memoriji ove stranice, ne šalju se poslužitelju i nestaju osvježavanjem stranice. Nema korisničkih računa, kolačića aplikacije ni ugrađene analitike.</p><p>Za oglednu prijavu koristi se izmišljena oznaka sudionika. U opis ideje ne upisuj ime, broj telefona, adresu ili druge osobne podatke.</p><p>Fotografije su ugrađene u prikaz. Poveznica na kartu otvara Google Maps tek nakon klika. Infrastruktura pružatelja smještaja može voditi vlastite tehničke zapise.</p><p class="dialog-note">Pravila obrade podataka, odgovorne osobe, rokovi čuvanja i prava korisnika dogovaraju se za konačni WordPress sustav prije početka stvarnih prijava.</p>',
 sources:()=>top('FOTOGRAFIJE I IZVORI','Stvarni centar. Ogledni program.')+'<p>Noćna fotografija centra © BorisMatijasec (prema zapisu u datoteci). Fotografija likovne radionice potječe iz galerije Varaždinske županije s otvorenja centra.</p><p><a href="'+sourceUrl+'" target="_blank" rel="noopener noreferrer">Otvori izvornu objavu i galeriju Varaždinske županije</a></p><p>Prikaz je prijedlog Vetera. Događanja, datumi, slobodna mjesta i rezervacije su ogledni. Fotografije su privremena prezentacijska podloga. Za konačni web predviđeno je vlastito fotografiranje i utvrđivanje prava objave.</p><p>MKC je radna oznaka centra. Tipografska oznaka i boje predstavljaju radni prijedlog vizualnog smjera.</p>',
 idea:()=>top('TVOJA IDEJA JE DOBAR POČETAK','Što želiš pokrenuti?')+'<p>Ne trebaš gotov projekt. Opiši što bi želio organizirati i kakva ti podrška treba.</p>'+demo+'<form id="idea-form"><label class="field">Naziv ideje<input name="title" minlength="3" maxlength="80" placeholder="Npr. filmski klub poslije škole" required autocomplete="off"></label><label class="field">Opiši ideju<textarea name="idea" minlength="20" maxlength="800" placeholder="Što bismo radili, za koga i što nam je potrebno?" required></textarea></label><p class="dialog-note">Za prezentaciju koristi izmišljenu ideju i izostavi osobne podatke.</p><button class="button button-dark" type="submit">Isprobaj slanje ideje</button><div class="form-result" id="idea-result" role="status" hidden></div></form>',
 booking:()=>top('MOJ PROSTOR · OGLEDNI PROFIL','Mjesto za tvoju aktivnost.')+'<p>Prikazan je profil prethodno odobrene skupine. Isprobaj kako bi izgledala rezervacija prostora po modelu 3.</p>'+demo+'<div class="booking-context"><span>Profil <strong>Ogledna skupina</strong></span><span>Pravo korištenja <strong>odobreno za primjer</strong></span></div><form id="booking-form"><div class="form-grid"><label class="field">Prostor<select name="space" id="booking-space"><option value="workshop">Radionički prostor · ogledno</option><option value="meeting">Prostor za sastanke · ogledno</option><option value="music">Soba za probe · u pripremi</option></select></label><label class="field">Datum<select name="day" id="booking-day"><option value="2027-02-16">Utorak, 16. veljače 2027.</option><option value="2027-02-17">Srijeda, 17. veljače 2027.</option></select></label></div><p><strong>Odaberi termin</strong> · trajanje jednog sata</p><div class="slot-grid" id="booking-slots"></div><details><summary>Promijeni ogledni scenarij</summary><label class="field">Model rezervacije<select name="model"><option value="3">3 · Samostalna rezervacija</option><option value="2">2 · Veter potvrđuje</option><option value="1">1 · Grad potvrđuje</option></select></label><label class="field">Status korisnika<select name="approved"><option value="yes">Prethodno odobren korisnik</option><option value="no">Novi korisnik čeka odobrenje</option></select></label><label class="field">Pristup prostoru<select name="available"><option value="yes">Domar ili zamjena su dostupni</option><option value="no">Pristup još nije osiguran</option></select></label></details><div class="form-result" id="booking-result" role="status" hidden></div><button class="button button-dark" type="submit" style="margin-top:20px">Provjeri ogledni termin</button></form><p class="program-note">Namjene i nazivi prostorija ovdje su ogledni. Početak stvarnih rezervacija ovisi o potvrdi Grada.</p>'
};
function show(html){content.innerHTML=html;if(!dialog.open){lastOpener=document.activeElement;dialog.showModal()}else $('.dialog-close').focus();dialog.scrollTop=0;document.body.style.overflow='hidden'}
function close(){dialog.close()}
dialog.addEventListener('close',()=>{document.body.style.overflow='';if(lastOpener&&lastOpener.getClientRects().length)lastOpener.focus();else menu.focus()});
$('.dialog-close').addEventListener('click',close);
dialog.addEventListener('click',e=>{if(e.target===dialog){let r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()}});
function showEvent(id){const e=events[id];if(!e)return;currentEvent=id;show(top('OGLEDNA AKTIVNOST',e.name)+'<span class="tag tag-green">'+e.category+'</span><p><strong>'+e.day+'</strong><br>'+e.time+'</p><p>'+e.description+'</p><p>'+e.age+'</p><p>Slobodnih mjesta u primjeru <strong>'+ (e.places-(joined.has(id)?1:0))+'</strong></p>'+demo+'<form id="join-form"><label class="field">Sudionik u demonstraciji<select name="participant"><option>Ogledni sudionik A</option><option>Ogledni sudionik B</option></select></label><button class="button button-dark" type="submit">'+(joined.has(id)?'Otkaži oglednu prijavu':'Isprobaj prijavu')+'</button> <button class="text-link" data-save-event="'+id+'" type="button">Spremi ogledni termin</button><div class="form-result" id="join-result" role="status" hidden></div></form>')}
function renderSlots(){const f=$('#booking-form');if(!f)return;const d=new FormData(f);const slotBox=$('#booking-slots');slotBox.replaceChildren();for(let hour of [16,17,18,19]){let busy=bookings.some(b=>b.day===d.get('day')&&b.space===d.get('space')&&hour<b.end&&hour+1>b.start);let b=document.createElement('button');b.type='button';b.className='slot';b.dataset.hour=hour;b.setAttribute('aria-pressed',String(selectedHour===hour));b.textContent=hour+':00 – '+(hour+1)+':00'+(busy?' · zauzeto':'');b.setAttribute('aria-label',b.textContent);slotBox.append(b)}}
function result(id,text,error=false){const el=$(id);el.textContent=text;el.hidden=false;el.classList.toggle('error',error);el.scrollIntoView({block:'nearest'})}
document.addEventListener('click',e=>{
 let op=e.target.closest('[data-open]');if(op){let k=op.dataset.open;if(views[k]){show(views[k]());if(k==='booking'){selectedHour=null;renderSlots()}}}
 let ev=e.target.closest('[data-event]');if(ev)showEvent(ev.dataset.event);
 let slot=e.target.closest('[data-hour]');if(slot){selectedHour=Number(slot.dataset.hour);renderSlots();$('#booking-slots [aria-pressed=true]').focus({preventScroll:true});$('#booking-result').hidden=true}
 let save=e.target.closest('[data-save-event]');if(save){let id=save.dataset.saveEvent,ev=events[id],lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Veter//MKC ogled//HR','CALSCALE:GREGORIAN','BEGIN:VEVENT','UID:mkc-demo-'+id+'@veter.hr','DTSTAMP:20261211T120000Z','DTSTART:'+ev.date+'T'+ev.start,'DTEND:'+ev.date+'T'+ev.end,'SUMMARY:OGLEDNO - '+ev.name,'LOCATION:MKC Novi Marof - ogledni program','DESCRIPTION:Ogledni termin za prezentaciju. Vrijeme je lokalno u Novom Marofu. Ovo nije stvarno zakazano događanje.','END:VEVENT','END:VCALENDAR'];const url=URL.createObjectURL(new Blob([lines.join('\r\n')+'\r\n'],{type:'text/calendar;charset=utf-8'}));let a=document.createElement('a');a.href=url;a.download='mkc-ogled-'+id+'.ics';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)}
});
document.addEventListener('change',e=>{if(e.target.matches('#booking-form select'))$('#booking-result').hidden=true;if(e.target.matches('#booking-space,#booking-day')){selectedHour=null;renderSlots();$('#booking-result').hidden=true}});
document.addEventListener('submit',e=>{
 if(e.target.id==='idea-form'){e.preventDefault();if(!e.target.reportValidity())return;const d=new FormData(e.target);if(d.get('title').trim().length<3||d.get('idea').trim().length<20){result('#idea-result','Upiši naslov od barem tri znaka i opis od barem 20 znakova.',true);return}result('#idea-result','Ogledna ideja „'+d.get('title').trim()+'” unesena je u ovaj prikaz. Sljedeći korak u stvarnom sustavu bio bi odgovor koordinatora i dogovor s mentorom. Podaci nisu poslani ni spremljeni.')}
 if(e.target.id==='join-form'){e.preventDefault();const was=joined.has(currentEvent);if(was)joined.delete(currentEvent);else joined.add(currentEvent);showEvent(currentEvent);result('#join-result',was?'Ogledna prijava je otkazana i mjesto je ponovno slobodno.':'Ogledna prijava je zabilježena u ovom prikazu. Broj slobodnih mjesta smanjen je za jedan. Organizatoru nije poslana poruka.')}
 if(e.target.id==='booking-form'){e.preventDefault();const d=new FormData(e.target),q={model:Number(d.get('model')),approved:d.get('approved')==='yes',available:d.get('available')==='yes',space:d.get('space'),day:d.get('day'),hour:selectedHour,bookings};const res=window.MkcRules.check(q);if(res.status==='confirmed'){bookings.push({day:q.day,space:q.space,start:q.hour,end:q.hour+1});renderSlots()}result('#booking-result',res.text,['conflict','no-access','not-ready','invalid'].includes(res.status))}
});
})();
