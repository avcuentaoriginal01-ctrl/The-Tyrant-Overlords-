/* Mochilas animadas: personajes originales. Cada una se dibuja fotograma a fotograma.
   t = tiempo en segundos, o = cuánto está abierta (0 a 1). El origen es el centro de la base.
   Los precios también están en comprar_mochila() de 02-administracion.sql. */
const INK='#2b2a63',blinkAt=(t,k=3.2)=>t%k<.13;
const eye=(x,y,r,col,shut)=>shut?line(()=>{c.moveTo(x-r,y);c.lineTo(x+r,y)},4):(blob(()=>el(x,y,r,r*1.15),col),blob(()=>el(x-r*.3,y-r*.4,r*.35,r*.35),'#fff'));
function lower(a,b,pocket,t,inside){
 for(const s of[-1,1])line(()=>{c.moveTo(s*50,-58);c.quadraticCurveTo(s*78,-34,s*50,-10)},9);for(const s of[-1,1])line(()=>{c.moveTo(s*50,-58);c.quadraticCurveTo(s*78,-34,s*50,-10)},4,b);
 form(()=>c.roundRect(-54,-72,108,72,[10,10,24,24]),a,()=>blob(()=>c.rect(18,-80,50,90),b));
 form(()=>c.roundRect(-34,-46,68,36,12),pocket,inside)}
/* La cabeza es la tapa: se levanta cuando sale comida. */
function lid(o,f){if(o>.04)form(()=>el(0,-72,50,11*Math.min(1,o*2)),'#33203a');at(0,-66-34*o,-.22*o,f)}
const PACKS=[
 {id:'',n:'Clásica',c:0,draw(t,o){lower('#c98a4b','#a56a33','#e0ab6c',t);lid(o,()=>{form(()=>c.roundRect(-58,-52,116,62,[40,40,16,16]),'#d99a5a',()=>blob(()=>c.rect(20,-60,60,80),'#b5773b'));line(()=>c.arc(0,-52,14,PI,0),6);form(()=>c.roundRect(-11,-4,22,26,6),'#f3ba42')})}},
 {id:'robot',n:'Bip-7',c:150,draw(t,o){
  lower('#9fb4c8','#7790a8','#40566e',t,()=>{for(let i=0;i<3;i++)blob(()=>el(-18+i*18,-28,6,6),(t*5|0)%3==i?'#7dffb0':'#26394c')});
  lid(o,()=>{const w=sin(t*5)*4;line(()=>{c.moveTo(0,-74);c.quadraticCurveTo(w,-88,w,-98)},5);form(()=>el(w,-102,8,8),(t*3|0)%2?'#ff6b57':'#ffc2ba',0,3);
   for(const s of[-1,1])form(()=>c.roundRect(s*58-9,-50,18,28,6),'#ff9d3c',0,3);form(()=>c.roundRect(-54,-76,108,80,20),'#c6d5e3',()=>blob(()=>c.rect(22,-90,50,100),'#9fb4c8'));
   form(()=>c.roundRect(-40,-60,80,36,14),'#1d2b3a');const x=sin(t*1.8)*7;if(blinkAt(t))for(const s of[-1,1])blob(()=>c.rect(s*17+x-8,-43,16,3),'#6ff0ff');else for(const s of[-1,1])blob(()=>c.roundRect(s*17+x-8,-51,16,18,5),'#6ff0ff');
   for(let i=0;i<4;i++)blob(()=>c.rect(-18+i*10,-14,6,3+Math.abs(sin(t*7+i))*7),'#40566e')})}},
 {id:'nube',n:'Truenito',c:200,draw(t,o){
  lower('#8c86c9','#6d66ad','#b9b4ea',t,()=>{for(let i=0;i<4;i++){const y=(t*1.2+i*.27)%1;blob(()=>el(-24+i*16,-46+y*40,2.5,5),'#5fc8f2')}});
  lid(o,()=>{const p=1+sin(t*3)*.025;at(0,0,0,()=>{for(const s of[-1,1])form(()=>{c.moveTo(s*20,-68);c.quadraticCurveTo(s*26,-92,s*44,-98);c.quadraticCurveTo(s*46,-80,s*38,-62)},'#ffd15c',0,3);
   form(()=>{c.moveTo(-46,6);c.bezierCurveTo(-78,2,-76,-38,-52,-40);c.bezierCurveTo(-52,-72,-16,-84,0,-66);c.bezierCurveTo(16,-84,54,-72,52,-40);c.bezierCurveTo(76,-38,78,2,46,6);c.closePath()},'#f1efff',()=>blob(()=>el(34,6,62,24),'#cfcaf2'))},p,2-p);
   for(const s of[-1,1])eye(s*20,-32,7,'#3b3270',blinkAt(t,2.7));line(()=>c.arc(0,-22,7,.2,PI-.2),4);for(const s of[-1,1])blob(()=>el(s*36,-20,8,5),'#f7a9c4');
   const f=t%1.6;if(f<.5&&(f*12|0)%2==0)form(()=>{c.moveTo(58,-66);c.lineTo(82,-70);c.lineTo(72,-50);c.lineTo(88,-50);c.lineTo(62,-20);c.lineTo(68,-42);c.lineTo(54,-42);c.closePath()},'#ffd93b',0,3)})}},
 {id:'jade',n:'Guardián de jade',c:300,draw(t,o){
  lower('#2f8f74','#1f6b57','#c9473c',t,()=>at(0,-28,0,()=>{blob(()=>el(0,0,13,13),'#f3ba42');blob(()=>c.rect(-4,-4,8,8),'#c9473c')},Math.cos(t*2.2),1));
  lid(o,()=>{for(let i=0;i<5;i++){const a=-.5+i*.25+sin(t*2.4-i*.4)*.13;at(0,-68,a,()=>form(()=>{c.moveTo(-6,0);c.quadraticCurveTo(-16,-34,2,-62);c.quadraticCurveTo(16,-32,6,0)},i%2?'#e0574a':'#c9473c',0,3))}
   form(()=>{c.moveTo(-58,6);c.quadraticCurveTo(-66,-66,0,-78);c.quadraticCurveTo(66,-66,58,6);c.closePath()},'#46b896',()=>blob(()=>c.rect(18,-90,60,110),'#2f8f74'));
   form(()=>{c.moveTo(-62,-30);c.quadraticCurveTo(0,-54,62,-30);c.lineTo(58,-14);c.quadraticCurveTo(0,-36,-58,-14);c.closePath()},'#f3ba42',0,3);form(()=>{c.moveTo(0,-72);c.lineTo(12,-52);c.lineTo(0,-34);c.lineTo(-12,-52);c.closePath()},'#fff3b0',0,3);
   form(()=>c.roundRect(-40,-24,80,26,10),'#f7dcc0',0,3);const g=blinkAt(t,3.8);for(const s of[-1,1]){eye(s*17,-11,6,'#1f4f42',g);line(()=>{c.moveTo(s*8,-19);c.lineTo(s*27,-23)},4)}})}},
 {id:'volcan',n:'Caballero volcán',c:350,draw(t,o){const hot=['#ff7a1f','#ffb22e','#ff9426','#ffd257'][(t*8|0)%4];
  lower('#4a4452','#332e3b','#2a2530',t,()=>{line(()=>{c.moveTo(-34,-34);c.lineTo(-14,-24);c.lineTo(-4,-36);c.lineTo(12,-18);c.lineTo(34,-28)},5,hot)});
  lid(o,()=>{for(const s of[-1,1])form(()=>{c.moveTo(s*40,-54);c.bezierCurveTo(s*74,-58,s*80,-86,s*66,-108);c.bezierCurveTo(s*60,-88,s*44,-82,s*24,-72);c.closePath()},'#e9dcc4',()=>blob(()=>el(s*70,-104,14,18),'#b59f7c'));
   form(()=>{c.moveTo(-54,4);c.lineTo(-58,-40);c.quadraticCurveTo(-40,-82,0,-86);c.quadraticCurveTo(40,-82,58,-40);c.lineTo(54,4);c.lineTo(0,18);c.closePath()},'#5b5464',()=>blob(()=>{c.moveTo(14,-90);c.lineTo(80,-90);c.lineTo(80,30);c.lineTo(14,30)},'#443e4d'));
   for(const s of[-1,1])blob(()=>{c.moveTo(s*8,-26);c.lineTo(s*44,-44);c.lineTo(s*40,-24);c.lineTo(s*12,-16);c.closePath()},blinkAt(t,4)?'#7a3412':hot);
   line(()=>{c.moveTo(-8,-82);c.lineTo(2,-66);c.lineTo(-6,-54);c.lineTo(3,-42)},4,hot);for(let i=-1;i<2;i++)line(()=>{c.moveTo(i*13,-6);c.lineTo(i*11,6)},4)});
  for(let i=0;i<5;i++){const p=(t*.6+i*.2)%1;c.globalAlpha=1-p;blob(()=>el(-40+i*20+sin(t*3+i*2)*6,-84-p*66,3.5*(1-p)+1,3.5*(1-p)+1),hot);c.globalAlpha=1}}},
 {id:'polilla',n:'Capitana Polilla',c:400,draw(t,o){const w=.85+sin(t*9)*.22;
  for(const s of[-1,1])at(s*34,-70,s*.12,()=>{form(()=>{c.moveTo(0,0);c.bezierCurveTo(30,-60,92,-54,84,-14);c.bezierCurveTo(80,10,40,18,0,10)},'#f2a65a',()=>{blob(()=>el(60,-22,17,17),'#7b3fa0');blob(()=>el(60,-22,8,8),'#ffe28a')},3);form(()=>{c.moveTo(0,8);c.bezierCurveTo(44,12,70,30,52,50);c.bezierCurveTo(34,60,10,40,0,20)},'#d97f3a',0,3)},s*w,1);
  lower('#5a2f7d','#43215f','#f2a65a',t,()=>at(0,-28,0,()=>{for(const s of[-1,1])blob(()=>el(s*9,0,8,11,s*.5),'#5a2f7d')},1+sin(t*9)*.12,1));
  lid(o,()=>{for(const s of[-1,1])at(s*16,-70,s*(.45+sin(t*2.6)*.1),()=>{line(()=>{c.moveTo(0,0);c.quadraticCurveTo(s*4,-20,0,-38)},5);for(let i=0;i<4;i++)line(()=>{c.moveTo(0,-12-i*8);c.lineTo(s*11,-20-i*8);c.moveTo(0,-12-i*8);c.lineTo(-s*11,-20-i*8)},3,'#f2a65a')});
   form(()=>{c.moveTo(-54,4);c.quadraticCurveTo(-62,-74,0,-78);c.quadraticCurveTo(62,-74,54,4);c.closePath()},'#7b3fa0',()=>blob(()=>c.rect(22,-90,60,110),'#5a2f7d'));
   form(()=>c.roundRect(-28,-20,56,24,12),'#c98d66',0,3);for(const s of[-1,1])form(()=>el(s*22,-36,17,blinkAt(t)?3:14,s*.35),'#ffe28a',()=>blob(()=>el(s*22+5,-30,12,9),'#f7c24d'),3);line(()=>c.arc(0,-13,9,.25,PI-.25),4)})}},
 {id:'sora',n:'Sora',c:500,draw(t,o){const nod=sin(t*4)*.035;
  lower('#f4d35e','#d9b23c','#fff3c4',t,()=>{line(()=>{c.moveTo(-10,-46);c.lineTo(-10,-30+sin(t*4)*3);c.moveTo(10,-46);c.lineTo(10,-30-sin(t*4)*3)},4,'#c0563f')});
  lid(o,()=>at(0,0,nod,()=>{form(()=>el(0,-34,50,42),'#a8704f',()=>blob(()=>el(30,-20,30,46),'#8f5a3d'));
   form(()=>{c.moveTo(-52,-24);c.bezierCurveTo(-66,-82,-24,-98,-4,-88);c.bezierCurveTo(26,-104,70,-76,52,-24);c.lineTo(42,-44);c.lineTo(30,-34);c.lineTo(18,-52);c.lineTo(2,-40);c.lineTo(-12,-54);c.lineTo(-26,-38);c.lineTo(-38,-48);c.closePath()},'#d8476a',()=>blob(()=>el(-18,-84,26,10,-.3),'#f28aa2'));
   line(()=>c.arc(0,-38,57,PI*1.08,PI*1.92),9);line(()=>c.arc(0,-38,57,PI*1.08,PI*1.92),4,'#3aa7a0');for(const s of[-1,1])form(()=>c.roundRect(s*54-10,-46,20,32,9),'#3aa7a0',0,3);
   for(const s of[-1,1])eye(s*19,-22,6,'#33203a',blinkAt(t,2.9));for(const s of[-1,1])blob(()=>el(s*32,-11,7,4),'#d9795f');line(()=>c.arc(0,-13,6,.2,PI-.2),3.5)}));
  for(let i=0;i<2;i++){const p=(t*.45+i*.5)%1,x=(i?64:-64)+sin(t*3+i)*5,y=-92-p*44;c.globalAlpha=Math.min(1,(1-p)*2);blob(()=>el(x,y,6,4.5,-.4),INK);line(()=>{c.moveTo(x+5,y);c.lineTo(x+5,y-17);c.lineTo(x+13,y-13)},3,INK);c.globalAlpha=1}}}];
const packOf=id=>PACKS.find(p=>p.id==id)||PACKS[0];
/* Imagen fija pequeña para el ranking: se dibuja una sola vez por mochila. */
const thumbs={};
function thumb(id){if(!thumbs[id]){const o=document.createElement('canvas');o.width=o.height=96;const old=c;c=o.getContext('2d');c.lineJoin=c.lineCap='round';c.setTransform(.48,0,0,.48,48,86);packOf(id).draw(.4,0);c=old;thumbs[id]=o.toDataURL()}return thumbs[id]}
let packO=0;
function scenePack(dt){const on=act&&act.n=='eat'&&!act.f.side&&act.t<.5;packO+=((on?1:0)-packO)*Math.min(1,dt*14)}
function drawPack(){if(!me)return;blob(()=>el(240,4,58,9),'#7d2f55');at(240,2,0,()=>packOf(me.mochila||'').draw(T,packO),.82)}

/* ---------- tienda ---------- */
$('packs').innerHTML=PACKS.map((p,i)=>`<li><canvas width="220" height="220" aria-hidden="true"></canvas><b>${p.n}</b><button data-p="${i}"></button></li>`).join('');
const packCv=[...$('packs').querySelectorAll('canvas')].map(x=>x.getContext('2d'));let shopOn=false,shopT=0;
const sio=new IntersectionObserver(e=>shopOn=e[e.length-1].isIntersecting);sio.observe($('packs'));
/* Se anima a 12 fotogramas por segundo y solo mientras la tienda está a la vista. */
function shop(n){if(!shopOn||n-shopT<80)return;shopT=n;const old=c;packCv.forEach((x,i)=>{c=x;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,220,220);c.lineJoin=c.lineCap='round';c.setTransform(.88,0,0,.88,110,204);PACKS[i].draw(n/1000+i*.7,Math.max(0,sin(n/900+i*1.3)-.75)*3)});c=old}
function shopUi(){const own=me.mochilas||[];for(const b of $('packs').querySelectorAll('button')){const p=PACKS[b.dataset.p],has=!p.id||own.includes(p.id),on=(me.mochila||'')==p.id;b.textContent=on?'En uso':has?'Usar':p.c+' monedas';b.disabled=on||!has&&me.monedas<p.c;b.className=on?'on':''}}
$('packs').onclick=async e=>{const b=e.target.closest('[data-p]');if(!b||b.disabled)return;const p=PACKS[b.dataset.p],has=!p.id||(me.mochilas||[]).includes(p.id);b.disabled=true;
 if(await call(has?'usar_mochila':'comprar_mochila',{p_mochila:p.id}))say(has?`Ahora usas: ${p.n}`:`¡Nueva mochila! ${p.n}`);if(me)shopUi()};
