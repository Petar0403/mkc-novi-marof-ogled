(function(root){
'use strict';
const events={
 plakat:{name:'Od ideje do plakata',day:'Ponedjeljak, 15. veljače 2027.',date:'20270215',time:'16:00 – 17:30',start:'160000',end:'173000',category:'Kreativnost',categoryKey:'kreativnost',space:'workshop',location:'Radionički prostor',age:'Za mlade od 12 godina · ogledni uvjet',description:'Osmisli poruku i izradi plakat. Isprobaj raspored elemenata, boje i tipografiju uz podršku mentora.',places:8},
 igre:{name:'Ekipa za stolom',day:'Srijeda, 17. veljače 2027.',date:'20270217',time:'17:00 – 19:00',start:'170000',end:'190000',category:'Druženje',categoryKey:'druzenje',space:null,location:'Prostor za druženje',age:'Za mlade od 12 godina · ogledni uvjet',description:'Od prve partije do male ekipe koja sama organizira večer igara. Dogovorimo igre, objasnimo pravila i odigramo zajedno.',places:12},
 film:{name:'Od prvog kadra do kratkog filma',day:'Četvrtak, 18. veljače 2027.',date:'20270218',time:'16:30 – 18:00',start:'163000',end:'180000',category:'Znanje',categoryKey:'znanje',space:'workshop',location:'Radionički prostor',age:'Za mlade od 14 godina · ogledni uvjet',description:'Isprobaj kadar, svjetlo i zvuk na mobitelu. Pripremi kratku priču i prvi kadar, uz dogovor o fotografiranju i objavi.',places:6},
 ideje:{name:'Što želiš da se ovdje događa?',day:'Petak, 19. veljače 2027.',date:'20270219',time:'18:00 – 19:00',start:'180000',end:'190000',category:'Ideje mladih',categoryKey:'ideje',space:null,location:'Susret s mentorom',age:'Otvoren susret mladih · ogledni uvjet',description:'Predloži aktivnost i otkrij kako je pokrenuti. Razgovaramo o interesima, potrebnoj podršci i ulozi mladih u organizaciji.',places:10}
};
// Stabilan datum ogleda čuva postojeće sadržaje; produkcija će koristiti stvarni datum.
const today='2027-02-15', lastDay='2027-05-14';
const parseDate=key=>new Date(key+'T12:00:00Z');
const validDate=key=>typeof key==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(key)&&Number.isFinite(+parseDate(key))&&parseDate(key).toISOString().slice(0,10)===key;
const shift=(key,n)=>{const d=parseDate(key);d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
const weekday=key=>(parseDate(key).getUTCDay()+6)%7;
const weekStart=key=>shift(key,-weekday(key));
const monthStart=key=>key.slice(0,7)+'-01';
const moveMonth=(key,n)=>{const d=parseDate(monthStart(key));d.setUTCMonth(d.getUTCMonth()+n);return d.toISOString().slice(0,10)};
const formatDate=key=>new Intl.DateTimeFormat('hr-HR',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(parseDate(key));
const monthLabel=key=>new Intl.DateTimeFormat('hr-HR',{month:'long',year:'numeric',timeZone:'UTC'}).format(parseDate(key));
const isBookable=key=>validDate(key)&&key>=today&&key<=lastDay&&weekday(key)<5;
const dayInfo=key=>({key,name:['Ponedjeljak','Utorak','Srijeda','Četvrtak','Petak','Subota','Nedjelja'][weekday(key)],short:['Pon','Uto','Sri','Čet','Pet','Sub','Ned'][weekday(key)],number:Number(key.slice(-2)),bookable:isBookable(key)});
const week=key=>Array.from({length:7},(_,i)=>dayInfo(shift(weekStart(key),i)));
const month=key=>Array.from({length:Number(shift(moveMonth(key,1),-1).slice(-2))},(_,i)=>dayInfo(shift(monthStart(key),i)));
const days=week(today);
// Dodatne izmišljene najave za provjeru višemjesečnog prikaza.
events.foto={name:'Fotografska šetnja',day:'Subota, 27. veljače 2027.',date:'20270227',time:'16:00 – 17:00',start:'160000',end:'170000',category:'Kreativnost',categoryKey:'kreativnost',space:null,location:'Centar i okolica',age:'Ogledna dobna skupina 12+',description:'Pronađi zanimljiv kadar grada i podijeli svoju fotografsku priču.',places:12};
events.glazba={name:'Večer mladih glazbenika',day:'Petak, 12. ožujka 2027.',date:'20270312',time:'18:00 – 19:00',start:'180000',end:'190000',category:'Koncert',categoryKey:'koncert',space:null,location:'Centar · ogledno',age:'Otvoreni ogledni program',description:'Predstavljanje ideja i izvedbi mladih glazbenika.',places:20};
const spaces={workshop:'Radionički prostor',meeting:'Prostor za sastanke',music:'Soba za probe'};
const hours=[16,17,18,19];
const iso=event=>event.date.slice(0,4)+'-'+event.date.slice(4,6)+'-'+event.date.slice(6,8);
const clock=t=>Number(t.slice(0,2))+Number(t.slice(2,4))/60;
const programBlocks=()=>Object.values(events).filter(event=>event.space).map(event=>({day:iso(event),space:event.space,start:clock(event.start),end:clock(event.end)}));
const occupancy=bookings=>[...programBlocks(),...bookings];
const validDuration=(hour,duration=1)=>hours.includes(hour)&&Number.isInteger(duration)&&duration>=1&&duration<=4&&hour+duration<=20;
const past=(day,hour,now)=>Boolean(now&&(day<now.day||day===now.day&&hour<now.hour));
const availability=(day,space,hour,bookings,duration=1,now=null)=>{
 if(!isBookable(day)||!['workshop','meeting'].includes(space)||!validDuration(hour,duration)||past(day,hour,now))return 'unavailable';
 if(programBlocks().some(b=>b.day===day&&b.space===space&&hour<b.end&&hour+duration>b.start))return 'program';
 return bookings.some(b=>b.day===day&&b.space===space&&hour<b.end&&hour+duration>b.start)?'busy':'free';
};
const check=(q,bookings,now=null)=>{
 const duration=q.duration??1;
 if(!isBookable(q.day)||!Object.hasOwn(spaces,q.space)||!validDuration(q.hour,duration)||past(q.day,q.hour,now))return {status:'invalid',text:'Odaberi budući termin od jednog do četiri sata unutar oglednog radnog vremena 16–20 h.'};
 if(q.space==='music')return root.MkcRules.check({...q,bookings:occupancy(bookings)});
 const occupied=occupancy(bookings);
 // Cijeli raspon je jedna rezervacija, a ne niz zasebnih prijava.
 if(occupied.some(b=>b.day===q.day&&b.space===q.space&&q.hour<b.end&&q.hour+duration>b.start))return {status:'conflict',text:'Odabrani termin je zauzet, dijelom ili u cijelosti. Odaberi drugo vrijeme ili prostor.'};
 return root.MkcRules.check({...q,bookings:occupied});
};
const ended=(day,end,now)=>day<now.day||day===now.day&&end<=now.hour;
function expire(now,bookings,pending,joined){
 let removed=0;
 for(const [id,event] of Object.entries(events))if(ended(iso(event),clock(event.end),now)){delete events[id];joined.delete(id);removed++;}
 for(let i=bookings.length-1;i>=0;i--)if(ended(bookings[i].day,bookings[i].end,now)){bookings.splice(i,1);removed++;}
 for(const [id,entry] of pending)if(ended(entry.q.day,entry.q.hour+(entry.q.duration??1),now)){pending.delete(id);removed++;}
 return removed;
}
const imageLimits={input:25*1024*1024,output:400*1024,maxSide:1600,maxPixels:80000000};
const imageFormat=b=>b[0]===255&&b[1]===216&&b[2]===255?'jpeg':b[0]===137&&b[1]===80&&b[2]===78&&b[3]===71&&b[4]===13&&b[5]===10&&b[6]===26&&b[7]===10?'png':String.fromCharCode(...b.slice(0,4))==='RIFF'&&String.fromCharCode(...b.slice(8,12))==='WEBP'?'webp':null;
const categories={kreativnost:'Radionica',znanje:'Predavanje',koncert:'Koncert',druzenje:'Druženje',ideje:'Ideje mladih',ostalo:'Ostalo'};
const sortedEvents=()=>Object.entries(events).sort((a,b)=>a[1].date.localeCompare(b[1].date)||a[1].start.localeCompare(b[1].start));
const validateAnnouncement=a=>Boolean(a&&typeof a.name==='string'&&a.name.trim().length>=3&&a.name.length<=100&&typeof a.description==='string'&&a.description.trim().length>=20&&a.description.length<=1000&&Object.hasOwn(categories,a.categoryKey)&&Number.isInteger(a.places)&&a.places>=1&&a.places<=100&&a.organizer?.trim().length>=2&&a.contact?.trim().length>=2&&['free','paid'].includes(a.price)&&['yes','no'].includes(a.registration));
const makeEvent=(a,q)=>{
 if(!validateAnnouncement(a)||!isBookable(q.day)||!validDuration(q.hour,q.duration??1)||!['workshop','meeting'].includes(q.space))return null;
 return {name:a.name,description:a.description,categoryKey:a.categoryKey,category:categories[a.categoryKey],places:a.places,organizer:a.organizer,age:a.age||'Dobna skupina nije određena',price:a.price,registration:a.registration,detail:a.detail,equipment:a.equipment,image:a.image||'',space:q.space,location:spaces[q.space],date:q.day.replaceAll('-',''),day:dayInfo(q.day).name+', '+formatDate(q.day),time:q.hour+':00 – '+(q.hour+(q.duration??1))+':00',start:q.hour+'0000',end:(q.hour+(q.duration??1))+'0000'};
};
root.MkcSchedule={events,days,spaces,hours,iso,availability,check,validDuration,past,expire,imageLimits,imageFormat,today,lastDay,validDate,shift,weekday,weekStart,monthStart,moveMonth,formatDate,monthLabel,isBookable,dayInfo,week,month,categories,sortedEvents,validateAnnouncement,makeEvent,initialBookings:()=>[{day:'2027-02-16',space:'workshop',start:17,end:18}]};
})(typeof globalThis!=='undefined'?globalThis:this);
