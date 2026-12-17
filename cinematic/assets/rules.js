(function(root){
'use strict';
root.MkcRules={
check:function({model,approved,available,space,hour,day,bookings}){
if(space==='music')return {status:'not-ready',text:'Soba za probe još je u planu opremanja. Za nju se u ovom prikazu ne potvrđuju rezervacije.'};
if(!day||!Number.isInteger(hour)||hour<16||hour>19)return {status:'invalid',text:'Odaberi jedan ponuđeni termin između 16:00 i 20:00.'};
if(bookings.some(b=>b.day===day&&b.space===space&&hour<b.end&&hour+1>b.start))return {status:'conflict',text:'Ovaj termin je zauzet. Odaberi drugo vrijeme ili prostor.'};
if(!available)return {status:'no-access',text:'Pristup nije osiguran. Koordinator prvo dogovara domara ili ovlaštenu zamjenu, zatim nudi potvrdu ili drugi termin.'};
if(!approved)return {status:'city-review',text:'Prijava novog korisnika ide preko Vetera odgovornoj osobi u Gradu. Predloženi rok odgovora je 3–4 radna dana od potpune prijave.'};
if(model===1)return {status:'city-review',text:'Veter provjerava uvjete i upućuje zahtjev Gradu. Termin čeka odluku imenovane gradske osobe.'};
if(model===2)return {status:'coordinator-review',text:'Zahtjev je spreman za provjeru ovlaštenog koordinatora Vetera prema uvjetima koje potvrdi Grad.'};
if(model!==3)return {status:'invalid',text:'Odaberi jedan od triju modela rezervacije.'};
return {status:'confirmed',text:'Termin je potvrđen u oglednom kalendaru. U stvarnom sustavu korisnik i domar ili zamjena ovdje dobivaju obavijest.'};
}
};
})(typeof globalThis!=='undefined'?globalThis:this);
