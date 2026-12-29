/* ===== sonido.js ===== */
/* Sonidos originales generados por código: no hay archivos de audio que descargar.
   El navegador solo permite sonar después del primer toque; por eso el audio se crea ahí. */
let AC=null,master=null,musica=null,ruido=null,sonidoOn=true;const ultimo={};
const VOL={m:.5,s:1}; // volumen de la música y de los efectos
try{sonidoOn=localStorage.getItem('menki-sonido')!=='no';for(const k in VOL){const v=localStorage.getItem('menki-vol-'+k);if(v!==null)VOL[k]=+v}}catch{}
const SFX={
 /* tono que va de una frecuencia a otra */
 tono(x,out,t,f0,f1,d,v,tipo='sine'){const o=x.createOscillator(),g=x.createGain();o.type=tipo;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+d);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+Math.min(.02,d*.2));g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(out);o.start(t);o.stop(t+d+.02)},
 /* golpe de ruido filtrado: crujidos y soplidos */
 golpe(x,out,t,f,d,v,q=1.2){if(!ruido||ruido.sampleRate!==x.sampleRate){ruido=x.createBuffer(1,x.sampleRate*.5,x.sampleRate);const a=ruido.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}
  const s=x.createBufferSource(),b=x.createBiquadFilter(),g=x.createGain();s.buffer=ruido;b.type='bandpass';b.frequency.value=f;b.Q.value=q;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(b).connect(g).connect(out);s.start(t,Math.random()*.2);s.stop(t+d+.02)}};
/* vocecita que dice "ñan": corta, redonda y con la boca llena. ñ (nariz), a (boca abierta), n (se cierra) */
SFX.nan=(x,out,t,p,d,v)=>{const g=x.createGain(),l=x.createBiquadFilter();l.type='lowpass';l.Q.value=.6;l.frequency.setValueAtTime(900,t);l.frequency.linearRampToValueAtTime(2900,t+d*.4);l.frequency.linearRampToValueAtTime(700,t+d);
 const voz=(tipo,k,w,sale)=>{const o=x.createOscillator(),h=x.createGain();o.type=tipo;h.gain.value=w;const f=o.frequency;f.setValueAtTime(p*k*.86,t);f.linearRampToValueAtTime(p*k*1.16,t+d*.35);f.linearRampToValueAtTime(p*k*.8,t+d);o.connect(h);for(const z of sale)h.connect(z);o.start(t);o.stop(t+d+.02)};
 const boca=[[280,860,300,3.5,1],[2300,1450,1000,5,.6]].map(([a,b,z,q,w])=>{const f=x.createBiquadFilter(),h=x.createGain();f.type='bandpass';f.Q.value=q;h.gain.value=w;f.frequency.setValueAtTime(a,t);f.frequency.setValueAtTime(a,t+d*.12);f.frequency.exponentialRampToValueAtTime(b,t+d*.38);f.frequency.setValueAtTime(b,t+d*.52);f.frequency.exponentialRampToValueAtTime(z,t+d*.85);f.connect(h).connect(l);return f});
 voz('sawtooth',1,1,boca);voz('triangle',1,.3,[l]);
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v*.4,t+d*.1);g.gain.linearRampToValueAtTime(v,t+d*.36);g.gain.linearRampToValueAtTime(v*.7,t+d*.6);g.gain.linearRampToValueAtTime(.0001,t+d);l.connect(g).connect(out)};
const bocados=k=>k>1.3?2:4; // cuántas veces mastica; la boca usa el mismo número
const SONIDOS={
 lanzar:(x,o,t)=>SFX.tono(x,o,t,320,640,.13,.3),
 /* cada comida cruje distinto: la manzana es crocante y el pastel, suave.
    Si come rápido dice menos "ñan" (2 en vez de 4), pero cada uno dura lo mismo: así nunca suena acelerado */
 morder(x,o,t,a){const f=[2300,520,950,1200,430,1900][a.i]||1000,k=a.sp||1;const voz=350*(a.voz||1)*(.97+Math.random()*.06);const n=bocados(k),paso=.75/n/k,j=n<4&&Math.random()<.5?2:0;for(let i=0;i<n;i++){const s=t+i*paso,p=.85+Math.random()*.3;SFX.nan(x,o,s,voz*[1,1.07,.98,1.1][i+j],Math.min(.165,paso*.92),n<4?.72:.9);SFX.golpe(x,o,s+.01,f*p*.7,.045,.22)}
  if(a.i==5)for(let i=0;i<5;i++)SFX.tono(x,o,t+i*.09,900+i*220,1000+i*240,.22,.08)},
 tragar(x,o,t,a){if(a.sp>1.3)return SFX.tono(x,o,t,380,130,.13,.22);SFX.tono(x,o,t,400,120,.15,.4);const p=.94+Math.random()*.14;SFX.tono(x,o,t+.17,620*p,980*p,.12,.2,'triangle');if(a.grande)SFX.tono(x,o,t+.3,840*p,1380*p,.16,.2,'triangle')},
 feliz(x,o,t){const p=.94+Math.random()*.14;[[700,1100],[880,1400],[760,1250]].forEach(([a,b],i)=>SFX.tono(x,o,t+i*.12,a*p,b*p,.11,.18,'triangle'))},
 evolucion(x,o,t){SFX.golpe(x,o,t,700,.45,.25,.6);[330,415,494,622,740,988].forEach((f,i)=>{SFX.tono(x,o,t+i*.1,f,f*1.005,.5,.16,'triangle');SFX.tono(x,o,t+i*.1,f*2,f*2.01,.3,.05)})},
 atrapar:(x,o,t,a)=>SFX.tono(x,o,t,520+a.i*110,800+a.i*150,.11,.34,'triangle'),
 poder:(x,o,t)=>[480,720,1080].forEach((f,i)=>SFX.tono(x,o,t+i*.07,f,f*1.15,.14,.17,'triangle')),
 malo:(x,o,t)=>SFX.tono(x,o,t,240,95,.25,.3,'sawtooth'),
 aletear:(x,o,t)=>SFX.golpe(x,o,t,420,.16,1.3,.8),
 rebote:(x,o,t)=>SFX.tono(x,o,t,430,560,.07,.2,'triangle'),
 fin:(x,o,t)=>[660,550,740].forEach((f,i)=>SFX.tono(x,o,t+i*.13,f,f,.2,.16,'triangle')),
 fiesta(x,o,t){[523,659,784,659,784,1047,988,1047].forEach((f,i)=>{SFX.tono(x,o,t+i*.13,f,f*1.004,.2,.2,'triangle');if(i%2==0)SFX.golpe(x,o,t+i*.13,5200,.05,.18)})},
 comprar(x,o,t){SFX.tono(x,o,t,1180,1200,.08,.16);SFX.tono(x,o,t+.08,1570,1590,.28,.18)}};
let boca=null; // el bocado que está sonando
function sfx(n,a={}){
 if(!sonidoOn||!AC||AC.state!='running'||document.hidden)return;
 const t=AC.currentTime;if(t-(ultimo[n]??-1)<.05)return;ultimo[n]=t; // evita que se amontonen
 let out=master;if(a.vol||n=='morder'){out=AC.createGain();out.gain.value=a.vol||1;out.connect(master)}
 if(n=='morder'){if(boca)boca.gain.setTargetAtTime(0,t,.012);boca=out} // el bocado nuevo apaga al anterior: nunca suenan dos a la vez
 SONIDOS[n](AC,out,t,a)}
function despertarAudio(){if(!sonidoOn)return;const X=window.AudioContext||window.webkitAudioContext;if(!X)return;
 try{if(!AC){AC=new X();const l=AC.createDynamicsCompressor();master=AC.createGain();master.connect(l).connect(AC.destination);musica=conecta(AC,l);aplicaVol()}if(AC.state!='running')AC.resume().catch(()=>{})}catch{}}
for(const e of['pointerdown','pointerup','keydown'])addEventListener(e,despertarAudio,{capture:true,passive:true});
document.addEventListener('visibilitychange',()=>{if(AC&&document.hidden)AC.suspend().catch(()=>{});else if(AC)despertarAudio()});
function pintarSonido(){const b=document.getElementById('snd');b.setAttribute('aria-label',sonidoOn?'Silenciar sonidos':'Activar sonidos');b.title=b.getAttribute('aria-label');
 b.innerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path fill="currentColor" d="M3 9v6h4l5 4V5L7 9z"/>${sonidoOn?'<path d="M16 9q2.5 3 0 6M19 6q5 6 0 12"/>':'<path d="m16 9 6 6m0-6-6 6"/>'}</svg>`}
document.getElementById('snd').onclick=()=>{sonidoOn=!sonidoOn;try{localStorage.setItem('menki-sonido',sonidoOn?'si':'no')}catch{}pintarSonido();aplicaVol();if(sonidoOn){despertarAudio();setTimeout(()=>sfx('feliz'),80)}};
pintarSonido();

/* ---------- música: una melodía suave que se inventa sola, así nunca se repite igual ----------
   Acordes largos de fondo y notas sueltas con eco. En los minijuegos va un poco más animada. */
const hz=m=>440*2**((m-69)/12);
const ACORDES=[[53,57,60,64],[50,57,60,65],[46,58,62,65],[48,55,62,64],[45,55,60,64],[46,57,62,65],[43,58,62,65],[48,58,60,64]],ESCALA=[65,67,69,72,74,77,79,81];
function conecta(x,sale){const g=x.createGain(),f=x.createBiquadFilter(),d=x.createDelay(1),r=x.createGain();f.type='lowpass';f.frequency.value=2200;d.delayTime.value=.47;r.gain.value=.34;g.connect(f);f.connect(sale);f.connect(d);d.connect(r);r.connect(d);r.connect(sale);return g}
function nota(x,out,t,m,d,v,sube,tipo){const o=x.createOscillator(),g=x.createGain();o.type=tipo;o.frequency.value=hz(m);o.detune.value=(Math.random()-.5)*7;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+sube);g.gain.setValueAtTime(v,t+Math.max(sube,d*.45));g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(out);o.start(t);o.stop(t+d+.05)}
let compasN=0,compasT=0,ultima=3;
function compas(x,out,t,juego){const a=ACORDES[compasN++%8],d=juego?2.5:3.8,p=d/8;
 for(const m of a.slice(1)){nota(x,out,t,m,d*1.25,.05,d*.3,'triangle');nota(x,out,t,m+12,d*1.2,.013,d*.4,'sine')}
 nota(x,out,t,a[0]-(a[0]>48?12:0),d,.13,.06,'sine');if(juego)nota(x,out,t+d/2,a[0],d/2,.09,.03,'sine');
 for(let i=0;i<8;i++){if(Math.random()>(juego?.62:i%2?.22:.5))continue;ultima=Math.max(0,Math.min(7,ultima+[-2,-1,-1,1,1,2][Math.random()*6|0]));let m=ESCALA[ultima];if(i==0)m=a[1+(Math.random()*3|0)]+12;const s=t+i*p+Math.random()*.02;nota(x,out,s,m,1.5,.085,.012,'sine');nota(x,out,s,m+12,.6,.018,.008,'sine')}
 return d}
setInterval(()=>{if(!sonidoOn||!VOL.m||!AC||AC.state!='running'||document.hidden)return;const t=AC.currentTime;if(compasT<t)compasT=t+.15;if(compasT<t+.9)compasT+=compas(AC,musica,compasT,document.body.classList.contains('playing'))},300);
function aplicaVol(){if(!AC)return;const t=AC.currentTime;master.gain.setTargetAtTime(sonidoOn?VOL.s:0,t,.03);musica.gain.setTargetAtTime(sonidoOn?VOL.m*1.3:0,t,.12)}
function ponVol(k,v){VOL[k]=v;try{localStorage.setItem('menki-vol-'+k,v)}catch{}despertarAudio();aplicaVol()}

/* ===== datos.js ===== */
/* Datos del juego: comidas, probabilidades, etapas y jugadores de prueba. */
const $=i=>document.getElementById(i),R=Math.random,sin=Math.sin,PI=Math.PI,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const O='stroke="#4a2440" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
/* v = puntos, w = probabilidad en % (suman 100). La Ancestral da de 30 a 100 al azar. */
const FOODS=[
 {n:'Manzana',v:1,w:38,s:`<path ${O} fill="#e8433f" d="M32 20c-10-8-24-2-24 14 0 14 10 24 17 24 4 0 5-2 7-2s3 2 7 2c7 0 17-10 17-24 0-16-14-22-24-14z"/><path fill="#ff8d78" d="M15 32c0-6 4-9 8-9-3 3-4 8-4 13-2 1-4 0-4-4z"/><path ${O} fill="none" d="M32 20c0-6 1-9 4-13"/><path ${O} fill="#6cb04a" d="M36 13c4-7 11-7 15-5-3 6-9 8-15 5z"/>`},
 {n:'Bollo',v:2,w:28,s:`<path ${O} fill="#fff3df" d="M6 44C6 26 20 12 32 12s26 14 26 32c0 8-10 10-26 10S6 52 6 44z"/><path fill="#efd3b4" d="M10 48c8 4 36 4 44-1-2 5-12 5-22 5s-20 0-22-4z"/><path ${O} fill="none" d="M32 13c-2 5-7 9-11 10M32 13c0 6 0 9-1 13M32 13c2 5 7 9 11 10"/>`},
 {n:'Pizza',v:3,w:18,s:`<path ${O} fill="#ffd15c" d="M9 18 34 59 57 15z"/><path ${O} fill="#d98a3d" d="M6 19C16 6 46 2 59 13c2 4-1 7-4 6-13-6-31-4-44 4-4 1-6-1-5-4z"/><g fill="#dd4a38"><circle cx="26" cy="28" r="5"/><circle cx="42" cy="25" r="5"/><circle cx="34" cy="42" r="5"/></g>`},
 {n:'Muslo',v:5,w:12,s:`<path ${O} fill="#fff7ea" d="m37 41 11 10c-1 5 4 8 7 5 2-2 1-4 1-4s4 0 5-3c1-4-3-7-7-5L43 34z"/><path ${O} fill="#c8703a" d="M8 28C6 14 18 5 30 8c14 3 20 16 16 27-3 9-14 12-23 9S9 36 8 28z"/><path fill="#eda262" d="M14 25c0-7 6-12 13-11-6 3-8 8-8 14-2 2-5 1-5-3z"/>`},
 {n:'Pastel',v:20,w:3,s:`<path ${O} fill="#ffe3b8" d="M8 34h48v20c0 4-48 4-48 0z"/><path ${O} fill="#ff91a9" d="M8 34c0-14 48-14 48 0v6c-4 6-8 6-10 0-3 7-9 7-12 0-3 7-9 7-12 0-3 6-10 6-14 0z"/><path ${O} fill="#e8433f" d="M32 9c8 0 8 6 6 10s-10 4-12 0-2-10 6-10z"/><path ${O} fill="none" d="M32 9c1-4 3-5 6-6"/>`},
 {n:'Ancestral',v:0,w:1,s:`<circle cx="32" cy="35" r="29" fill="#fff3b0"/><path ${O} fill="#3aa3dd" d="M31 17C18 18 11 11 11 3c11 0 18 5 20 14zM33 17c13 1 20-6 20-14-11 0-18 5-20 14z"/><path ${O} fill="#413a5c" d="M32 18c-6-6-6-12 0-17 6 5 6 11 0 17z"/><path ${O} fill="#f3ba42" d="M32 17c14 0 22 9 22 21S45 60 32 60 10 50 10 38s8-21 22-21z"/><path fill="#ffe28a" d="M16 36c0-8 5-12 11-13-4 5-6 10-6 16-2 2-5 1-5-3z"/><path fill="none" stroke="#1583b8" stroke-width="4.5" stroke-linecap="round" d="M26 31c4-5 13-2 10 4s-11 6-8 12c2 4 8 3 10 0"/>`}];
FOODS.forEach(f=>{
 f.svg=`<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 64 64" aria-hidden="true">${f.s}</svg>`;
 f.img=document.createElement('canvas');f.img.width=f.img.height=128; // se rasteriza una sola vez: más fluido en móviles
 const im=new Image();im.onload=()=>f.img.getContext('2d').drawImage(im,0,0,128,128);im.src='data:image/svg+xml,'+encodeURIComponent(f.svg)});
/* Probabilidad en % según de dónde sale la comida. Las mismas están en _sorteo() y _sorteo_juego() de la base. */
const SUERTE={gratis:FOODS.map(f=>f.w),lluvia:[34,27,19,14,4.5,1.5],otros:[30,26,20,16,6,2]};
const pick=(w=SUERTE.gratis)=>{let r=R()*100,i=0;while((r-=w[i])>0&&i<5)i++;return i};
const STAGES=[
 {n:'Huevo',at:0,s:.95},
 {n:'Cría',at:80,s:.66,hr:1.18,bw:.8,bh:.62,wing:.42,nf:3,tail:.6},
 {n:'Joven',at:220,s:.78,hr:1.08,bw:.92,bh:.82,wing:.7,nf:4,tail:.8,scarf:1},
 {n:'Menki',at:600,s:.9,hr:1,bw:1.12,bh:.98,wing:1,nf:5,tail:1,scarf:1,gem:1,rune:1},
 {n:'Ancestral',at:1500,s:.98,hr:.98,bw:1.32,bh:1.02,wing:1.12,nf:6,tail:1.2,scarf:1,gem:1,rune:1,old:1}];
/* Artefactos: c = precio en monedas, t = segundos que duran. Los mismos números están en comprar() de 02-administracion.sql. */
const ARTS=[
 {id:'cuchara',n:'Cuchara veloz',c:25,t:300,d:'Menki mastica el doble de rápido',s:`<path ${O} fill="#fff3b0" d="M4 22h14M2 32h12M6 42h10"/><path ${O} fill="#c9d3ea" d="M41 6c10 2 16 12 13 21-2 7-9 10-15 8L22 58c-2 3-8 0-6-4l16-24c-4-5-4-11-1-17 2-5 6-8 10-7z"/><path fill="#fff" d="M39 12c5-1 9 4 9 9-4-1-8-4-9-9z"/>`},
 {id:'tenedor',n:'Tenedor triple',c:60,t:240,d:'Da 3 comidas en cada bocado',s:`<path ${O} fill="#f3ba42" d="M16 5v18c0 7 5 10 11 12v21c0 5 10 5 10 0V35c6-2 11-5 11-12V5h-7v16h-5V5h-8v16h-5V5z"/><path fill="#fff" d="M30 38h3v16h-3z"/>`},
 {id:'cinta',n:'Cinta mágica',c:80,t:300,d:'Alimenta sola mientras miras',s:`<path ${O} fill="#413a5c" d="M12 38h40a9 9 0 0 1 0 18H12a9 9 0 0 1 0-18z"/><g fill="#8094e6" stroke="#4a2440" stroke-width="2"><circle cx="14" cy="47" r="5"/><circle cx="32" cy="47" r="5"/><circle cx="50" cy="47" r="5"/></g><path ${O} fill="#e8433f" d="M24 36c-8 0-10-16 0-17 3 0 4 1 5 1s2-1 5-1c10 1 8 17 0 17z"/><path ${O} fill="none" d="M44 14l8 7-8 7M29 19c0-4 1-6 3-8"/>`},
 {id:'festin',n:'Festín ancestral',c:180,t:180,d:'Rápido, solo y 5 por bocado',s:`<circle cx="32" cy="34" r="28" fill="#fff3b0"/><path ${O} fill="#3aa3dd" d="M8 40h48c0 12-9 19-24 19S8 52 8 40z"/><path ${O} fill="#f3ba42" d="M14 40c0-10 8-12 11-8 0-9 13-10 15-2 6-3 11 2 10 10z"/><path ${O} fill="none" d="M22 20q-4-5 0-9M32 18q-4-6 0-11M42 20q-4-5 0-9"/>`}];
ARTS.forEach(a=>a.svg=`<svg viewBox="0 0 64 64" aria-hidden="true">${a.s}</svg>`);
/* Países para el registro: primero los de habla hispana, luego el resto. Se guarda el código de 2 letras. */
const PAISES=['MX GT SV HN NI CR PA CU DO PR CO VE EC PE BO CL AR UY PY ES US','AD AE AF AG AL AM AO AT AU AZ BA BB BD BE BF BG BH BI BJ BN BR BS BT BW BY BZ CA CD CF CG CH CI CM CN CV CY CZ DE DJ DK DM DZ EE EG ER ET FI FJ FM FR GA GB GD GE GH GM GN GQ GR GW GY HK HR HT HU ID IE IL IN IQ IR IS IT JM JO JP KE KG KH KI KM KN KP KR KW KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MG MH MK ML MM MN MO MR MT MU MV MW MY MZ NA NE NG NL NO NP NR NZ OM PG PH PK PL PS PT PW QA RO RS RU RW SA SB SC SD SE SG SI SK SL SM SN SO SR SS ST SY SZ TD TG TH TJ TL TM TN TO TR TT TV TW TZ UA UG UZ VA VC VN VU WS YE ZA ZM ZW'].map(x=>x.split(' '));
const paisNombre=c=>{try{return new Intl.DisplayNames('es',{type:'region'}).of(c)}catch{return c}};
const bandera=c=>/^[A-Z]{2}$/.test(c||'')?String.fromCodePoint(...[...c].map(x=>127397+x.charCodeAt(0))):'';
const COLORS=['#4a3fa3','#c2417c','#1573a3','#3f7d4e','#a8541a','#8a3fa0','#b23b3b','#4b6472'];

/* ===== cuentas.js ===== */
/* Guardado del juego. Hay dos "servidores" con las mismas funciones y respuestas:
   nube  -> Supabase (supabase/menki.sql), se usa si js/config.js tiene los datos;
   local -> prueba dentro de este navegador, con jugadores simulados y tiempo acelerado. */
const ls={get(k){try{return localStorage.getItem(k)}catch{return null}},set(k,v){try{localStorage.setItem(k,v)}catch{}},del(k){try{localStorage.removeItem(k)}catch{}}};
const ONLINE=!!(SUPABASE_URL&&SUPABASE_KEY);

const nube={every:20000,
 async call(fn,a){
  const h={'Content-Type':'application/json',apikey:SUPABASE_KEY};if(SUPABASE_KEY.startsWith('ey'))h.Authorization='Bearer '+SUPABASE_KEY;
  const r=await fetch(`${SUPABASE_URL.replace(/\/+$/,'')}/rest/v1/rpc/${fn}`,{method:'POST',headers:h,body:JSON.stringify(a),signal:AbortSignal.timeout?.(12000)});
  if(!r.ok)throw Error('red '+r.status);return r.json()},
 /* Aviso en vivo: cuando alguien alimenta a Menki, los demás vuelven a pedir el estado. */
 live(cb){const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js';
  s.onload=()=>supabase.createClient(SUPABASE_URL,SUPABASE_KEY,{auth:{persistSession:false}}).channel('menki').on('postgres_changes',{event:'UPDATE',schema:'public',table:'pulso'},cb).subscribe();document.head.append(s)}};

const local=(()=>{
 const KEY='menki-demo-3',ETAPAS=[0,80,220,600,1500],PLAYS=20,RELAX=3,GRATIS=15,VAL=[1,2,3,5,20,0],COIN=[1,1,2,3,8,15],DIA=['burbujas','pesca','torre','nubes','memoria','galletas','vuelo','receta'][Math.floor(Date.now()/864e5)%8];
 const fresh=()=>({hunger:62,hAt:Date.now(),fid:0,feeds:[],evos:{1:'Dani',2:'Luna'},fr:[['Luna',78],['Dani',64],['Leo',37],['Sofi',21],['Nico',18],['Vale',15],['Iker',9]]});
 const clean=()=>({pts:0,bag:[3,2,1,0,0,0],coins:0,chest:'',day:'',plays:0,freeAt:Date.now(),last:0,art:{},seen:stageAt()});
 let D={users:{},games:{},...fresh()},friendAt=0;try{D=Object.assign(D,JSON.parse(ls.get(KEY)||'{}'))}catch{}
 const put=()=>ls.set(KEY,JSON.stringify(D));
 const total=()=>Object.values(D.users).reduce((a,u)=>a+u.pts,0)+D.fr.reduce((a,f)=>a+f[1],0);
 const stageAt=()=>ETAPAS.reduce((a,x,i)=>total()>=x?i:a,0);
 const sum=b=>b.reduce((a,x)=>a+x,0),on=(u,k)=>(u.art[k]||0)>Date.now(),today=()=>new Date().toDateString();
 const hunger=()=>Math.min(100,D.hunger+(Date.now()-D.hAt)/2000);
 const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
 async function digest(pass,salt){ // la contraseña nunca se guarda, solo su huella
  if(!globalThis.crypto?.subtle)return'sin-clave'; // archivo abierto en el móvil: sin cifrado no se guarda ni se comprueba la clave
  const e=new TextEncoder(),k=await crypto.subtle.importKey('raw',e.encode(pass),'PBKDF2',false,['deriveBits']);
  return hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:e.encode(salt),iterations:150000},k,256))}
 const dia=(k=0)=>new Date(Date.now()-k*864e5).toDateString();
 function anto(){if(D.an?.dia!=dia()){D.an={dia:dia(),comida:R()*4|0,meta:25,van:0,ok:0};for(const k in D.users){D.users[k].ay=0;D.users[k].cob=0}}return D.an}
 function eat(name,id,i,n){let h=hunger(),g=0;const an=anto(),x2=an.comida==i?2:1;if(x2==2){an.van+=n;if(id)D.users[id].ay=(D.users[id].ay||0)+n;if(an.van>=an.meta)an.ok=1}for(let k=0;k<n;k++){g+=i==5?30+(R()*71|0):x2*VAL[i]*(h>70?3:h>30?2:1);h=Math.max(0,h-1-(i==5?28:VAL[i])/4)}
  D.hunger=h;D.hAt=Date.now();return g}
 function score(name,id,i,n,g){ETAPAS.forEach((x,k)=>{if(k&&total()>=x&&!D.evos[k])D.evos[k]=name});D.feeds.unshift({id:++D.fid,nombre:name,comida:i,n,pts:g,uid:id});D.feeds.length=Math.min(D.feeds.length,12)}
 function friend(i=Math.min(pick(),3)){const f=D.fr[R()*D.fr.length|0],g=eat(f[0],0,i,1);f[1]+=g;score(f[0],'',i,1,g)}
 function state(id){const u=D.users[id],t=Date.now();
  if(u.day!=today()){u.day=today();u.plays=0;u.jug=[]}
  if(sum(u.bag)>=20)u.freeAt=t;else{let k=Math.floor((t-u.freeAt)/1000/GRATIS);if(k>0){u.freeAt+=k*GRATIS*1000;for(k=Math.min(k,20-sum(u.bag));k-->0;)u.bag[pick()]++;put()}}
  if(t>friendAt){if(friendAt){friend();put()}friendAt=t+6000+R()*7000}
  const n=new Date(),arte={},an=anto(),ra=u.rd==dia()||u.rd==dia(1)?u.ra||0:0;for(const k in u.art)if(u.art[k]>t)arte[k]=Math.ceil((u.art[k]-t)/1000);
  return{yo:{nombre:u.name,bolsa:[...u.bag],monedas:u.coins,visto:u.seen,cofre:u.chest==today(),mochilas:u.packs||[],mochila:u.pack||'',avatar:u.av||'',foto:u.foto||0,frase:u.frase||'',ropa:u.ropa||[],puesto:u.puesto||{},jugados:u.jug||[],racha:ra,racha_hoy:u.rd==dia(),ayuda:u.ay||0,premio_antojo:!!(an.ok&&u.ay&&!u.cob),reacciones:u.re||[],admin:false,restantes:Math.max(0,PLAYS-u.plays),gratis_en:Math.max(1,Math.ceil(GRATIS-(t-u.freeAt)/1000)),arte},
   juego_dia:DIA,antojo:{dia:an.dia,comida:an.comida,meta:an.meta,van:an.van,cumplido:!!an.ok},salon:[{mes:'2026-11',lugar:1,nombre:'Luna',pais:'MX',pts:4210,puesto:{color:'lila',espalda:'hada'}},{mes:'2026-10',lugar:1,nombre:'Dani',pais:'CO',pts:3875,puesto:{cuerpo:'gala',cara:'lentes'}}],hambre:hunger(),etapas:ETAPAS,relax:RELAX,premio:'Una pizza familiar',premiados:1,anuncios:[{id:1,titulo:'¡Bienvenidos!',texto:'Aquí saldrán los anuncios del grupo.',cuando:new Date().toISOString()}],total:total(),fin:(new Date(n.getFullYear(),n.getMonth()+1,1)-n)/1000|0,evos:Object.entries(D.evos).map(([e,nombre])=>({etapa:+e,nombre})),
   ranking:[...Object.entries(D.users).map(([k,x])=>({id:k,nombre:x.name,pais:x.pais,mochila:x.pack||'',avatar:x.av||'',foto:x.foto||0,frase:x.frase||'',puesto:x.puesto||{},pts:x.pts,yo:k==id})),...D.fr.map(([nombre,pts])=>({id:'s_'+nombre,nombre,pais:{Luna:'MX',Dani:'CO',Leo:'AR',Sofi:'PE',Nico:'CL',Vale:'ES',Iker:'GT'}[nombre],pts,yo:false,campeon:nombre=='Luna',...{Luna:{mochila:'cerezo',puesto:{marco:'estrellas',cabeza:'flores',color:'lila',espalda:'hada'},frase:'Hoy toca pastel'},Dani:{avatar:'menki',puesto:{marco:'fuego',cabeza:'mago',cara:'lentes',cuerpo:'gala'}},Leo:{mochila:'arcade',puesto:{marco:'orbita',cuerpo:'astro',color:'menta'}}}[nombre]}))].sort((a,b)=>b.pts-a.pts),
   ultimas:D.feeds.map(f=>({...f,yo:f.uid==id})),campeon:null}}
 const F={
  async registrar(_,a){const n=a.p_nombre.trim(),id='u_'+n.toLowerCase();if(!/^[A-Z]{2}$/.test(a.p_pais))return{error:'Elige tu país.'};if(n.length<2)return{error:'El usuario debe tener entre 2 y 14 letras.'};if(a.p_clave.length<6)return{error:'La contraseña debe tener al menos 6 caracteres.'};
   if(D.users[id])return{error:'Ese usuario ya existe. Prueba con otro o entra con tu contraseña.'};
   const salt=hex(crypto.getRandomValues(new Uint8Array(16))),hash=await digest(a.p_clave,salt);D.users[id]={name:n,pais:a.p_pais,salt,hash,...clean()};put();return{...state(id),token:id}},
  async entrar(_,a){const id='u_'+a.p_nombre.trim().toLowerCase(),u=D.users[id];if(!u||await digest(a.p_clave,u.salt)!==u.hash)return{error:'Usuario o contraseña incorrectos.'};return{...state(id),token:id}},
  salir:()=>({}),estado:state,
  alimentar(id,a){const u=D.users[id],i=a.p_comida;if(!(u.bag[i]>0))return{error:'Ya no te queda esa comida.'};
   if(Date.now()-u.last<(on(u,'cuchara')||on(u,'festin')?500:1200))return{error:'Menki todavía está masticando.'};u.last=Date.now();
   const n=Math.min(u.bag[i],on(u,'festin')?5:on(u,'tenedor')?3:1),g=eat(u.name,id,i,n);u.pts+=g;u.bag[i]-=n;u.coins+=COIN[i]*n;score(u.name,id,i,n,g);return{...state(id),gano:g,monedas:COIN[i]*n}},
  jugar(id,a){const u=D.users[id];state(id);const tope=u.plays++<PLAYS?60:RELAX,partida=++D.fid+'-'+Date.now(),juego=a.p_juego||'lluvia',lote=Array.from({length:60},()=>pick(SUERTE[juego=='lluvia'?'lluvia':'otros']));D.games={[partida]:{lote,tope,juego}};return{...state(id),partida,lote,tope}},
  cobrar(id,a){const g=D.games[a.p_partida],u=D.users[id];if(!g)return{error:'Esa partida ya se cobró.'};delete D.games[a.p_partida];const t=[...new Set(a.p_tomadas)].slice(0,g.tope);for(const k of t)u.bag[g.lote[k]]++;let extra=t.length/(g.juego==DIA?2:5)|0,bono=0;u.jug=u.jug||[];if(t.length&&!u.jug.includes(g.juego)){bono=5;u.jug.push(g.juego)}extra+=bono;u.coins+=extra;return{...state(id),cobradas:t.length,extra,bono}},
  abrir_cofre(id){const u=D.users[id];if(u.chest==today())return{error:'Ya abriste el cofre de hoy.'};u.chest=today();u.bag[2]++;u.bag[3]++;u.coins+=10;return state(id)},
  comprar(id,a){const u=D.users[id],x=ARTS.find(q=>q.id==a.p_arte);if(!x)return{error:'Ese artefacto no existe.'};if(on(u,x.id))return{error:'Ese artefacto ya está activo.'};if(u.coins<x.c)return{error:'Te faltan monedas: dale de comer a Menki para ganar más.'};u.coins-=x.c;u.art[x.id]=Date.now()+x.t*1000;return state(id)},
  comprar_mochila(id,a){const u=D.users[id],p=PACKS.find(q=>q.id==a.p_mochila);u.packs=u.packs||[];if(!p||u.packs.includes(p.id))return{error:'Ya tienes esa mochila.'};if(u.coins<p.c)return{error:'Te faltan monedas para esa mochila.'};u.coins-=p.c;u.packs.push(p.id);u.pack=p.id;return state(id)},
  usar_mochila(id,a){const u=D.users[id];if(a.p_mochila&&!(u.packs||[]).includes(a.p_mochila))return{error:'Todavía no tienes esa mochila.'};u.pack=a.p_mochila;return state(id)},
  comprar_cosa(id,a){const u=D.users[id],r=ROPA.find(q=>q.id==a.p_cosa);u.ropa=u.ropa||[];if(!r)return{error:'Eso no está en la tienda.'};if(!r.c||u.ropa.includes(r.id))return{error:'Ya es tuyo.'};if(r.c<0)return{error:'Eso no se vende: se gana jugando.'};if(u.coins<r.c)return{error:'Te faltan monedas.'};u.coins-=r.c;u.ropa.push(r.id);u.puesto={...u.puesto,[r.tipo]:r.id};return state(id)},
  poner(id,a){const u=D.users[id],r=ROPA.find(q=>q.id==a.p_cosa&&q.tipo==a.p_tipo);u.puesto={...u.puesto};if(!a.p_cosa)delete u.puesto[a.p_tipo];else if(!r||r.c&&!(u.ropa||[]).includes(r.id))return{error:'Todavía no tienes eso.'};else u.puesto[r.tipo]=r.id;return state(id)},
  editar_perfil(id,a){const u=D.users[id],n=a.p_nombre.trim();if(n.length<2||n.length>14)return{error:'El usuario debe tener entre 2 y 14 letras.'};if(n.toLowerCase()!=u.name.toLowerCase())return{error:'En la versión de prueba no se puede cambiar el usuario.'};Object.assign(u,{name:n,pais:a.p_pais,frase:a.p_frase.trim().slice(0,80)});return state(id)},
  elegir_avatar(id,a){D.users[id].av=a.p_avatar;return state(id)},
  subir_foto(id,a){const u=D.users[id];u.foto=Date.now()/1000|0;u.fd={datos:a.p_datos,cuadros:a.p_cuadros,ms:a.p_ms};u.av='foto';return state(id)},
  fotos:(_,a)=>({fotos:a.p_ids.filter(i=>D.users[i]?.fd).map(i=>({id:i,ver:D.users[i].foto,...D.users[i].fd}))}),
  cobrar_antojo(id){const u=D.users[id];if(!anto().ok||!u.ay||u.cob)return{error:'No tienes cofres del antojo por abrir.'};u.cob=1;u.coins+=30;u.bag[2]+=2;u.bag[3]++;return{...state(id),cofres:1}},
  reclamar_racha(id){const u=D.users[id];if(u.rd==dia())return{error:'Ya recogiste el premio de hoy.'};u.ra=u.rd==dia(1)?(u.ra||0)+1:1;u.rd=dia();const[m,f]=RACHA[(u.ra-1)%7];u.coins+=m;if(f)u.bag[f]++;u.ropa=u.ropa||[];const x=u.ra>=7&&!u.ropa.includes('halo')?'halo':u.ra>=30&&!u.ropa.includes('aurora')?'aurora':null;if(x)u.ropa.push(x);return{...state(id),gano_monedas:m,gano_comida:f??-1,gano_ropa:x}},
  reaccionar(id,a){const u=D.users[id];u.re=[...(u.re||[]),{id:++D.fid,de:a.p_para.slice(2),tipo:R()*6|0}];return{ok:true}},
  ver_reacciones(id,a){const u=D.users[id];u.re=(u.re||[]).filter(r=>r.id>a.p_hasta);return{ok:true}},
  visto(id,a){const u=D.users[id];u.seen=Math.min(Math.max(u.seen,a.p_etapa),stageAt());return state(id)},
  /* solo del panel de prueba */
  _prueba(id,a){const u=D.users[id];
   if(a.que=='hambre'){D.hunger=95;D.hAt=Date.now()}if(a.que=='comida')u.bag=u.bag.map((n,i)=>n+[5,4,3,2,1,1][i]);if(a.que=='monedas')u.coins+=200;
   if(a.que=='ausente'){const s=stageAt(),x=ETAPAS[s+1];if(!x)return{error:'Menki ya está en la última etapa. Pulsa Reiniciar para probar otra vez.'};const g=x-total();D.fr[0][1]+=g;score('Luna','',4,1,g)}
   if(a.que=='reiniciar'){D={users:D.users,games:{},...fresh()};for(const k in D.users)D.users[k].pts=0;for(const k in D.users)Object.assign(D.users[k],clean())}
   return state(id)}};
 return{every:1000,async call(fn,a){const id=a.p_token;if(!/^(registrar|entrar)$/.test(fn)&&!D.users[id])return{error:'Tu sesión terminó. Vuelve a entrar.',sesion:false};const r=await F[fn](id,a);if(fn!='estado')put();return r},live(){},get D(){return D}}})();

const back=ONLINE?nube:local;
/* Las llamadas van en fila para que las respuestas nunca lleguen desordenadas. */
let token=ls.get('menki-token'),chain=Promise.resolve();
const rpc=(fn,a={})=>{const p=chain.then(()=>back.call(fn,/^(registrar|entrar)$/.test(fn)?a:{p_token:token,...a}));chain=p.catch(()=>{});return p};

/* ===== menki.js ===== */
/* Menki: animación (step) y dibujo (draw). Se dibuja por piezas en un canvas; P guarda la pose actual. */
const cv=$('cv'),mctx=cv.getContext('2d');let c=mctx,W=1,H=1,K=1,DPR=1,T=0,maxDPR=2;
const fit=()=>{DPR=Math.min(devicePixelRatio||1,maxDPR);W=cv.clientWidth;H=cv.clientHeight;if(!W)return;cv.width=W*DPR;cv.height=H*DPR;K=Math.min(W/660,H*.87/600)};
const ro=new ResizeObserver(fit);ro.observe(cv);
const P={hL:0,hR:0,ear:0,headY:0,tilt:0,mouth:0,eye:1,happy:0,sad:0,sleep:0,aL:.3,aR:.3,sq:0,jump:0,puff:0,lx:0,ly:0};
const parts=[];let look={x:0,y:-200,t:0},blink=2,idle=4;
const start=(n,o={})=>{act={n,t:0,...o}};
const DUR={eat:1.75,love:1.3,wave:1.8,look:2,yawn:1.8,bubble:1.8,flap:1.3,evolve:3,baile:3.6};
const g0=()=>STAGES[stage];
const mouthY=()=>stage?-(215*g0().bh+62*g0().hr-42*g0().hr)*g0().s:-135;
const puffOf=(k,x,y,n)=>{for(let i=0;i<n&&parts.length<90;i++)parts.push({k,x,y,vx:(R()-.5)*170,vy:-60-R()*130,l:0,m:.7+R()*.6,r:4+R()*5})};
function step(dt){
 T+=dt;scenePack(dt);
 const z={hL:0,hR:sin(T*2-.6)*.06,ear:sin(T*1.7)*.07,headY:0,tilt:sin(T*.9)*.025,mouth:0,eye:1,happy:0,sad:0,sleep:0,aL:.3+sin(T*2)*.04,aR:.3-sin(T*2)*.04,sq:sin(T*2.2)*.014,jump:0,puff:0,lx:0,ly:0};
 const hungry=S.hunger>70,asleep=sleepT>0&&!act&&!queue.length;
 if(sleepT>0)sleepT-=dt;
 if(look.t>0){look.t-=dt;z.lx=clamp(look.x/220,-1,1);z.ly=clamp((look.y+230)/200,-1,1)}
 if(hungry){z.sad=1;z.ear=1.95+sin(T*1.2)*.05;z.headY=12;z.aL=z.aR=-.35;z.tilt=sin(T*1.1)*.05}
 if(!act&&queue.length){const f=queue.shift();start('eat',{f,sp:f.side?(queue.length>1?2:1):1750/eatMs()})};
 if(!act)grow();
 if(asleep){Object.assign(z,{sleep:1,eye:0,sad:0,ear:.95+sin(T*1.1)*.05,headY:0,tilt:.05,aL:.75,aR:.75,sq:sin(T*1.3)*.03});if(R()<dt*.8)parts.push({k:'z',x:70,y:mouthY()*.6-50,vx:22,vy:-45,l:0,m:2.2,r:15})}
 else if(!act){idle-=dt;if(idle<0){idle=calm?1e9:2.5+R()*3.5;if(!hungry)start(['wave','look','yawn','bubble','flap'][R()*5|0]);else if(R()<.5)start('look')}
  if(S.hunger<8&&sleepT<=0)sleepT=14}
 blink-=dt;if(blink<0)blink=1.6+R()*3;if(blink<.13)z.eye=Math.min(z.eye,.05);
 let fast=9;
 if(act){const a=act,t=a.t+=dt*(a.sp||1),D=DUR[a.n],p=t/D;
  if(a.n=='eat'){fast=16;z.sad=0;z.headY=0;z.ear=.05;
   if(t<.55){z.mouth=clamp(t*3,0,1);z.ly=.6;z.lx=a.f.side*.7;z.aL=z.aR=.9}
   else if(t<1.3){if(!a.hit){a.hit=1;sfx('morder',{i:a.f.i,sp:a.sp,voz:[1.18,1.14,1.06,1,.88][stage],vol:a.f.side?.35:1});puffOf('crumb',0,mouthY(),9);if(a.f.pts==='')a.f.done=1;else parts.push({k:'txt',s:`+${a.f.pts}`,x:70,y:mouthY()-60,vx:10,vy:-60,l:0,m:1.3,r:30})}
    fast=34;const q=-Math.cos((t-.55)*PI*2*bocados(a.sp)/.75);z.mouth=.24+q*.24;z.puff=.7+q*.3;z.happy=1;z.sq=q*.022;z.aL=z.aR=-.4;z.tilt=sin((t-.55)*PI*4)*.05;if(R()<dt*8)puffOf('crumb',0,mouthY(),1)}
   else{const q=(t-1.3)/.45;z.happy=1;z.sq=sin(q*PI*3)*.07*(1-q);z.jump=sin(q*PI)*22;z.aL=z.aR=1.9;z.ear=-.18;if(!a.h){a.h=1;sfx('tragar',{sp:a.sp,grande:a.f.pts>8,vol:a.f.side?.35:1});puffOf('heart',0,mouthY()-90,a.f.pts>8?9:3)}}}
  if(a.n=='love'){fast=18;z.happy=1;z.sad=0;z.mouth=.55;z.jump=Math.abs(sin(p*PI*2))*46;z.sq=-Math.cos(p*PI*4)*.05;z.aL=z.aR=2.3+sin(t*20)*.2;z.hL=z.hR=sin(t*20-1)*.25;z.ear=sin(t*22)*.35}
  if(a.n=='wave'){fast=13;z.aR=2.45+sin(t*8.5)*.3;z.hR=sin(t*8.5-1)*.28;z.mouth=.35;z.tilt=.09;z.happy=p>.5?1:0}
  if(a.n=='look'){z.lx=p<.5?-1:1;z.tilt=p<.5?-.1:.1;z.ear+=p<.5?.12:-.12}
  if(a.n=='yawn'){const q=sin(p*PI);z.mouth=q;z.eye=1-q;z.ear=-.2*q;z.aL=z.aR=.3+1.6*q;z.sq=-.04*q}
  if(a.n=='bubble'){z.mouth=.22;z.aL=z.aR=1;z.puff=1-p;if(t>.5&&!a.b){a.b=1;for(let i=0;i<4;i++)parts.push({k:'bub',x:0,y:mouthY(),vx:(R()-.5)*90,vy:-45-R()*30,l:-i*.12,m:3.5,r:12+R()*20})}}
  if(a.n=='flap'){fast=20;z.ear=sin(t*26)*.42;z.jump=sin(p*PI)*30;z.aL=z.aR=1.3;z.mouth=.3}
  if(a.n=='baile'){fast=18;const q=sin(t*7);z.sad=0;z.happy=1;z.mouth=.5;z.jump=Math.abs(q)*38;z.tilt=q*.17;z.sq=-Math.cos(t*14)*.04;z.ear=sin(t*14)*.3;z.aL=1.7+q*.9;z.aR=1.7-q*.9;if(R()<dt*9)puffOf(R()<.5?'heart':'spark',(R()-.5)*260,-300,1)}
  if(a.n=='evolve'){fast=14;z.sad=0;z.eye=0;z.jump=sin(p*PI)*40;z.ear=-.2;z.aL=z.aR=1.6;z.sq=sin(t*30)*.03*(p<.5?p*2:0);
   if(p>.5&&!a.c){a.c=1;stage=a.to;sfx('evolucion');puffOf('heart',0,-250,14);puffOf('spark',0,-220,26);evolved();ui()}
   if(p>.6){z.eye=1;z.mouth=.7}}
  if(t>=D){act=null;if(a.back)preview=false;if(a.n=='evolve')start('love')}}
 for(const k in P)P[k]+=(z[k]-P[k])*(1-Math.exp(-dt*(k=='eye'?30:fast)));
 if(!calm&&R()<dt*.35)parts.push({k:'bub',x:(R()-.5)*560,y:0,vx:(R()-.5)*20,vy:-45-R()*30,l:0,m:7,r:8+R()*22});
 for(let i=parts.length;i--;){const p=parts[i];p.l+=dt;if(p.l<0)continue;p.x+=p.vx*dt;p.y+=p.vy*dt;if(/crumb|spark/.test(p.k))p.vy+=520*dt;if(p.l>p.m)parts.splice(i,1)}
}
/* ---------- dibujo ---------- */
const C={ln:'#2b2a63',fur:'#8094e6',dk:'#6072c9',lt:'#a9b9fa',wh:'#fdfbff',ws:'#d5d8f0',bk:'#413a5c',bs:'#2c2644',bl:'#3aa3dd',b2:'#1f78bd',sc:'#2089c9',s2:'#15679f',au:'#f3ba42',a2:'#c78322',ta:'#ebe9f1',ts:'#bfc2d8'};
const path=d=>{c.beginPath();d()},el=(x,y,a,b,r=0)=>c.ellipse(x,y,Math.max(a,.1),Math.max(b,.1),r,0,PI*2);
function form(d,fill,inner,lw=3.6){path(d);c.fillStyle=fill;c.fill();if(inner){c.save();c.clip();inner();c.restore()}path(d);c.strokeStyle=C.ln;c.lineWidth=lw;c.stroke()}
const blob=(d,f)=>{path(d);c.fillStyle=f;c.fill()};
const line=(d,w=3.6,s=C.ln)=>{path(d);c.lineWidth=w;c.strokeStyle=s;c.stroke()};
const at=(x,y,r,f,sx=1,sy=sx)=>{c.save();c.translate(x,y);c.rotate(r);c.scale(sx,sy);f();c.restore()};
function feather(x,y,a,L,w,f,sh,tip){at(x,y,a,()=>form(()=>{c.moveTo(-w*.35,6);c.bezierCurveTo(-w*1.05,-L*.35,-w*.75,-L*.75,w*.25,-L);c.bezierCurveTo(w*1.1,-L*.62,w*.95,-L*.25,w*.35,6);c.closePath()},f,()=>{blob(()=>{c.moveTo(w*.25,-L);c.bezierCurveTo(w*.1,-L*.6,w*.3,-L*.3,0,10);c.lineTo(w*2,10);c.lineTo(w*2,-L)},sh);if(tip)blob(()=>el(w*.2,-L,w*1.2,L*.2),tip)},2.8))}
function ear(side,g){at(side*76*g.hr,-52*g.hr,0,()=>{c.rotate(P.ear);const w=g.wing,n=g.nf,lag=i=>sin(T*1.7-i*.45)*.035+P.ear*-.05*i;
 for(let i=n;i--;)feather(16+i*5,-8+i*3,.3+i*1.3/(n-1)+lag(i),(218-i*13)*w,25*(.45+.55*w),C.bk,C.bs,g.old&&C.au);
 for(let i=n-1;i--;)feather(14+i*5,-6+i*3,.34+i*1.15/(n-2)+lag(i+1),(142-i*9)*w,21*(.45+.55*w),C.bl,C.b2);
 for(let i=4;i--;)feather(8+i*6,-2+i*4,.42+i*.36+lag(i),(84-i*5)*(.45+.55*w),18*(.6+.4*w),C.wh,C.ws);
 feather(-6,16,.12,(118)*(.55+.5*w),40*(.7+.3*w),C.fur,C.dk)},side,1)}
function eyes(sp,y,k=1){for(const s of[-1,1]){const x=s*sp;
 if(P.happy>.5&&P.sleep<.5)line(()=>c.arc(x,y+6,12*k,PI*1.12,PI*1.88),5);
 else if(P.eye<.25)line(()=>c.arc(x,y-4,12*k,PI*.12,PI*.88),4.5);
 else{at(x+P.lx*5,y+P.ly*4,0,()=>{blob(()=>el(0,0,14,17*P.eye),'#3a2130');blob(()=>el(0,5*P.eye,9.5,9*P.eye),'#8c4f42');blob(()=>el(-4,-6*P.eye,5,5.5*P.eye),'#fff');blob(()=>el(5,6*P.eye,2.4,2.4*P.eye),'#fff')},k);
  if(P.sad>.4)line(()=>{c.moveTo(x-s*13,y-27);c.lineTo(x+s*12,y-20)},4)}}}
function mouth(y,k=1){at(0,y,0,()=>{const m=P.mouth;
 if(m<.09){if(P.sad>.5)line(()=>c.arc(0,15,12,PI*1.15,PI*1.85),4);else line(()=>{c.moveTo(-15,0);c.quadraticCurveTo(-8,10,0,1);c.quadraticCurveTo(8,10,15,0)},4)}
 else{const w=18+13*m,h=54*m+4;form(()=>{c.moveTo(-w,0);c.quadraticCurveTo(0,-9,w,0);c.bezierCurveTo(w,h,-w,h,-w,0)},'#97304f',()=>{blob(()=>el(0,h*.72,w*.75,h*.34),'#f58a99');if(m>.3)blob(()=>c.roundRect(-8,-8,16,14,4),'#fff')})}},k)}
function face(k){
 blob(()=>el(-74,34,19,11),'#f9b3bd');blob(()=>el(74,34,19,11),'#f9b3bd');
 eyes(45,2);blob(()=>{c.moveTo(-10,20);c.quadraticCurveTo(0,14,10,20);c.quadraticCurveTo(6,31,0,31);c.quadraticCurveTo(-6,31,-10,20)},'#33203a');blob(()=>el(-3,21,3,1.6),'#fff9');mouth(39)}
const headP=()=>{const q=1+P.puff*.09;c.moveTo(0,-90);c.bezierCurveTo(68,-92,106,-52,112*q,2);c.bezierCurveTo(120*q,58,66,88,0,88);c.bezierCurveTo(-66,88,-120*q,58,-112*q,2);c.bezierCurveTo(-106,-52,-68,-92,0,-90)};
function head(g){form(headP,C.fur,()=>{blob(()=>el(-34,-70,60,26,-.3),C.lt);
  blob(()=>{el(-44,4,47,52,.15)},C.wh);blob(()=>el(44,4,47,52,-.15),C.wh);blob(()=>el(0,58,92,48),C.wh);
  blob(()=>{c.moveTo(-120,110);c.quadraticCurveTo(0,66,96,30);c.lineTo(130,-40);c.lineTo(130,120)},C.dk+'2e')});
 for(const s of[-1,1])for(let i=0;i<3;i++)at(s*(103-i*7),26+i*21,s*(-1.05-i*.16),()=>form(()=>{c.moveTo(0,-19);c.quadraticCurveTo(10,4,0,13);c.quadraticCurveTo(-10,4,0,-19)},C.bk,0,2),g.nf<4?.7:1);
 face();
 if(g.old)at(0,-52,0,()=>{form(()=>{c.moveTo(0,-26);c.quadraticCurveTo(15,-6,0,18);c.quadraticCurveTo(-15,-6,0,-26)},C.au,()=>blob(()=>el(8,2,8,30),C.a2),2.6)});
 if(P.sad>.5)for(const s of[-1,1]){const q=(T*.7+(s>0?.5:0))%1;blob(()=>{const x=s*82,y=-26+q*46;c.moveTo(x,y-11);c.quadraticCurveTo(x+9,y+5,x,y+7);c.quadraticCurveTo(x-9,y+5,x,y-11)},'#59c1f0')}
 if(P.sleep>.6){const r=9+7*(1+sin(T*1.3));path(()=>el(16+r*.6,28+r*.4,r,r));c.fillStyle='#c9ecffbb';c.fill();line(()=>el(16+r*.6,28+r*.4,r,r),2,'#5aa9d8')}}
function tail(g,Wb,r){at(-Wb*.45,-34,r+sin(T*1.9)*.09,()=>form(()=>{c.moveTo(20,26);c.bezierCurveTo(-60,62,-150,52,-186,4);c.lineTo(-160,4);c.quadraticCurveTo(-204,-26,-212,-72);c.lineTo(-184,-52);c.quadraticCurveTo(-196,-92,-176,-128);c.quadraticCurveTo(-166,-100,-142,-98);c.bezierCurveTo(-80,-104,-30,-70,20,-44);c.closePath()},C.ta,()=>{blob(()=>{c.moveTo(30,-10);c.bezierCurveTo(-60,30,-120,10,-176,-40);c.lineTo(-230,80);c.lineTo(30,80)},C.ts);if(g.old)blob(()=>el(-200,-62,42,66,.3),C.bl)}),g.tail)}
/* Brazo de Menki: manga de pelo con picos, patita y garras. a = cuánto se levanta, h = giro de la mano.
   Al subirlo se reparte entre hombro y codo, y no lleva línea en el hombro para que nazca del cuerpo.
   Con frente=true solo se repite la parte de la mano, por delante de la cara. */
function arm(s,g,Wb,Hb,a,h,frente){at(s*Wb*.6,-Hb*.74,0,()=>{
 const be=Math.max(0,a-1.2)*.45;c.rotate(be-a);if(frente){path(()=>c.rect(-200,24,400,300));c.clip()}
 const b=(x,y)=>{const q=clamp((y-18)/44,0,1),r=-be*q*q*(3-2*q),k=Math.cos(r),n=sin(r);return[x*k-(y-40)*n,40+x*n+(y-40)*k]};
 const p=[[-20,0],[-26,30],[-32,52],[-29,74],[-17,68],[-7,82],[4,69],[15,80],[28,70],[29,46],[25,22],[18,-4],[0,-20]].map(q=>b(...q));
 const borde=()=>{c.moveTo(...p[0]);c.bezierCurveTo(...p[1],...p[2],...p[3]);for(let i=4;i<9;i++)c.lineTo(...p[i]);c.bezierCurveTo(...p[9],...p[10],...p[11])},todo=()=>{borde();c.quadraticCurveTo(...p[12],...p[0])};
 at(...b(0,74),-be-h,()=>{for(let i=-1;i<2;i++)at(i*11,18+(i?0:5),-i*.35,()=>form(()=>{c.moveTo(-6,-6);c.quadraticCurveTo(-5,8,0,15);c.quadraticCurveTo(5,8,6,-6)},'#33203a',0,2));form(()=>el(0,6,21,20),C.ws)});
 blob(todo,C.fur);c.save();path(todo);c.clip();blob(()=>{for(const q of[[7,-20],[13,14],[13,40],[8,90],[60,95],[50,-20]])c.lineTo(...b(...q))},C.dk);c.restore();line(borde)},s*g.lim,g.lim)}
/* ro = ropa puesta (solo en el Menki personal); gordo = barriga fija de 0 a 1 */
function menki(g0,ro,gordo){const n=STAGES[stage+1],g={...g0,lim:.62+.38*Math.min(g0.bh,1)},fat=gordo??(preview||!n)?gordo??.5:clamp((ST.total-ST.etapas[stage])/(ST.etapas[stage+1]-ST.etapas[stage]),0,1);
 const Hb=215*g.bh*(1-P.sleep*.32),Wb=112*(g.bw+fat*.12)*(1+P.sleep*.14);
 viste('espalda',ro,Wb,Hb);if(g.old)tail(g,Wb,.62);tail(g,Wb,0);
 const hy=-Hb-62*g.hr+P.headY+P.sleep*Hb*.42;
 at(0,hy,P.tilt,()=>{ear(-1,g);ear(1,g)});
 form(()=>{c.moveTo(-50,-Hb);c.bezierCurveTo(-Wb*.98,-Hb*.82,-Wb*1.22,-Hb*.08,-Wb*.55,-4);c.quadraticCurveTo(0,9,Wb*.55,-4);c.bezierCurveTo(Wb*1.22,-Hb*.08,Wb*.98,-Hb*.82,50,-Hb)},C.fur,()=>{
  blob(()=>el(-Wb*.8,-Hb*.62,20,50,.35),C.lt);blob(()=>{c.moveTo(Wb*.55,-Hb);c.quadraticCurveTo(Wb*1.05,-Hb*.3,Wb*.1,20);c.lineTo(Wb*2,20);c.lineTo(Wb*2,-Hb)},C.dk);
  blob(()=>el(0,-Hb*.42,Wb*.7,Hb*.46),C.wh);blob(()=>{c.ellipse(0,-Hb*.42,Wb*.7,Hb*.46,0,-.5,PI*.8);c.quadraticCurveTo(Wb*.42,-Hb*.12,Wb*.6,-Hb*.64)},C.ws)});
 if(g.rune){const s=g.old?(sin(T*3)>0?'#35c4f2':'#28aee0'):'#7f93e0';at(0,-Hb*.33,sin(T*2.2)*.02,()=>{line(()=>{c.moveTo(-26,-32);c.bezierCurveTo(-4,-58,34,-36,18,-8);c.bezierCurveTo(8,8,-22,6,-16,30);c.quadraticCurveTo(-4,44,18,30)},11,s);line(()=>{c.moveTo(18,30);c.quadraticCurveTo(32,20,30,8)},6,s)},g.bw*.85);if(g.old)for(const k of[-1,1])blob(()=>el(k*Wb*.52,-Hb*.36,6,11,k*.3),s)}
 viste('cuerpo',ro,Wb,Hb);
 for(const s of[-1,1])at(s*Wb*.7,-12,s*.12,()=>form(()=>el(0,0,43,26),C.fur,()=>{blob(()=>el(8,17,46,18),C.dk);blob(()=>el(0,8,25,15),C.ws)}),g.lim),at(s*Wb*.7,-30*g.lim,0,()=>{line(()=>{c.moveTo(-11,-3);c.lineTo(-10,8);c.moveTo(11,-3);c.lineTo(10,8)},3)},g.lim);
 if(g.scarf)at(0,-Hb+24,0,()=>{at(48,14,.25+sin(T*2.4)*.12,()=>form(()=>{c.moveTo(-8,-6);c.quadraticCurveTo(42,-12,62,28);c.quadraticCurveTo(44,24,36,38);c.quadraticCurveTo(14,30,-8,14)},C.sc,()=>blob(()=>el(20,34,50,18,.4),C.s2)));
  form(()=>{c.moveTo(-80,-26);c.quadraticCurveTo(0,24,80,-26);c.quadraticCurveTo(94,-2,72,16);c.quadraticCurveTo(0,50,-72,16);c.quadraticCurveTo(-94,-2,-80,-26)},C.sc,()=>{blob(()=>{c.moveTo(-90,18);c.quadraticCurveTo(0,34,90,2);c.lineTo(90,60);c.lineTo(-90,60)},C.s2)})});
 viste('cuello',ro,Wb,Hb);const brazos=fr=>{const mg=ro&&cosaOf(ro.cuerpo)?.manga,f0=[C.fur,C.dk];if(mg)[C.fur,C.dk]=mg;for(const[s,a,h]of[[-1,P.aL,P.hL],[1,P.aR,P.hR]])if(!fr||a>1.15)arm(s,g,Wb,Hb,a,h,fr);[C.fur,C.dk]=f0};brazos(false);
 if(g.scarf&&P.sleep<.5)at(0,-Hb+(g.gem?64:50),sin(T*2)*.06,()=>{if(g.gem){form(()=>el(0,0,28,30),C.au,()=>blob(()=>el(14,12,24,26),C.a2));form(()=>el(0,1,20,22),'#4cb8ec',()=>{blob(()=>el(7,10,18,16),'#2583c4');blob(()=>el(-7,-8,7,5,-.5),'#fff')},2.4)}else form(()=>c.roundRect(-14,-14,28,26,9),C.s2)});
 at(0,hy,P.tilt,()=>{head(g);viste('cara',ro);viste('cabeza',ro)},g.hr);brazos(true)}
const eggP=()=>{c.moveTo(0,-262);c.bezierCurveTo(72,-262,112,-150,112,-94);c.bezierCurveTo(112,-26,62,0,0,0);c.bezierCurveTo(-62,0,-112,-26,-112,-94);c.bezierCurveTo(-112,-150,-72,-262,0,-262)};
const ZZ=[[-130,-150],[-86,-128],[-56,-158],[-22,-130],[14,-160],[48,-130],[84,-156],[130,-132]];
function shell(top){c.save();path(()=>{ZZ.forEach(p=>c.lineTo(...p));c.lineTo(140,top?-300:20);c.lineTo(-140,top?-300:20);c.closePath()});c.clip();
 form(eggP,'#e6e9ff',()=>{blob(()=>{c.moveTo(60,-270);c.quadraticCurveTo(90,-90,-30,10);c.lineTo(140,10);c.lineTo(140,-270)},'#c3caf3');
  blob(()=>el(-74,-60,30,22,.4),C.fur);blob(()=>el(56,-46,36,26,-.3),C.fur);blob(()=>el(-14,-22,18,11),C.bl);blob(()=>el(-34,-214,26,16,-.5),C.fur);blob(()=>el(42,-196,17,12,.5),C.bl);blob(()=>el(-52,-178,10,26,.4),'#fff')},4);c.restore();
 c.save();path(eggP);c.clip();line(()=>ZZ.forEach(p=>c.lineTo(...p)),4);c.restore()}
function egg(){at(0,0,sin(T*2.4)*.035+P.tilt,()=>{const up=50+P.mouth*34-P.sleep*42+sin(T*2.2)*3;
 const g={hr:.55,wing:.45,nf:3};
 at(0,-138-up*.4,0,()=>{form(()=>el(0,0,97,78),C.fur,()=>{blob(()=>el(-34,8,36,40),C.wh);blob(()=>el(34,8,36,40),C.wh);blob(()=>el(0,50,60,40),C.wh)});eyes(34,-6,.8);mouth(17,.62)});
 shell(0);at(0,-up,P.mouth*-.09,()=>{at(0,-206,0,()=>{ear(-1,g);ear(1,g)});shell(1);if(TEMP?.gorro)at(0,-194,0,()=>cosaOf(TEMP.gorro).draw(T),.72)})})}
function food(i,x,y,s,r){c.save();c.translate(x,y);c.rotate(r);c.drawImage(FOODS[i].img,-s/2,-s/2,s,s);c.restore()}
function draw(){
 c.setTransform(DPR*K,0,0,DPR*K,W/2*DPR,H*.87*DPR);c.clearRect(-2000,-2000,4000,4000);c.lineJoin=c.lineCap='round';
 const g=g0(),j=P.jump;
 blob(()=>el(0,2,(stage?155*g.bw:105)*g.s*(1-j/260),17*(1-j/260)),'#7d2f55');
 if(act&&act.n=='evolve'){const p=act.t/3,q=sin(p*PI);for(let i=0;i<14;i++)at(0,-210,i*PI/7+T*.5,()=>blob(()=>{c.moveTo(0,0);c.lineTo(-34,-470*q);c.lineTo(34,-470*q)},'#fffbe6'))}
 at(0,-j,0,()=>stage?menki(g,TEMP?.gorro&&{cabeza:TEMP.gorro}):egg(),g.s*(1+P.sq),g.s*(1-P.sq));
 drawPack();burbuja();clima();
 if(act&&act.n=='evolve'){const q=1-Math.abs(act.t/3-.5)/.2;if(q>0)blob(()=>el(0,-200,330*q,330*q),'#fffdf2')}
 if(act&&act.n=='eat'&&act.t<.57){const f=act.f,q=clamp(act.t/.55,0,1),x0=f.side?f.side*330:240,y0=f.side?-150:-120,x=x0*(1-q),y=y0+(mouthY()+12-y0)*q-sin(q*PI)*110;food(f.i,x,y,78*(1-q*.45),q*5);if(f.side)txt(f.name,x,y-46,20)}
 for(const p of parts){if(p.l<0)continue;const a=clamp((p.m-p.l)*3,0,1);c.globalAlpha=a;
  if(p.k=='bub'){const r=p.r*Math.min(1,.3+p.l*2);blob(()=>el(p.x,p.y,r,r),'#c9c4ff66');line(()=>el(p.x,p.y,r,r),2,'#8f8be0');blob(()=>el(p.x-r*.35,p.y-r*.4,r*.28,r*.16,-.6),'#fff')}
  if(p.k=='crumb')blob(()=>el(p.x,p.y,p.r*.7,p.r*.6),'#a8552e');
  if(p.k=='spark')blob(()=>el(p.x,p.y,p.r*.8,p.r*.8),'#fff3b8');
  if(p.k=='heart')at(p.x,p.y,0,()=>form(()=>{c.moveTo(0,9);c.bezierCurveTo(-18,-4,-9,-15,0,-6);c.bezierCurveTo(9,-15,18,-4,0,9)},'#f0506e',0,2.4),p.r/5);
  if(p.k=='txt')txt(p.s,p.x,p.y,p.r);
  if(p.k=='z')txt('Z',p.x+sin(p.l*3)*8,p.y,p.r+p.l*9);
  c.globalAlpha=1}
}
function txt(s,x,y,z){c.font=`800 ${z}px "Baloo 2","Trebuchet MS",sans-serif`;c.textAlign='center';c.lineWidth=7;c.strokeStyle='#fff7ec';c.strokeText(s,x,y);c.fillStyle='#29235a';c.fillText(s,x,y)}

/* ===== ropa.js ===== */
/* Ropa, colores y efectos de foto, y el Menki personal que los lleva puestos.
   Los precios también están en la tabla "tienda" de 03-perfil.sql.
   draw(t,Wb,Hb): cabeza y cara se dibujan con el centro de la cabeza en 0,0; lo demás, con los pies en 0,0. */
const TIPOS={cabeza:'Cabeza',cara:'Cara',cuello:'Cuello',cuerpo:'Cuerpo',espalda:'Espalda',color:'Color',marco:'Efectos de foto'};
const luz=(r,a,b,x=0,y=0)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,a);g.addColorStop(1,b);return g};
const azar=i=>Math.abs(sin(i*127.1)*43758.5)%1; // siempre el mismo número para el mismo i
const estrella=(x,y,r,f,a=0)=>at(x,y,a,()=>blob(()=>{for(let i=0;i<8;i++){const q=i%2?r*.38:r;c.lineTo(sin(i*PI/4)*q,-Math.cos(i*PI/4)*q)}c.closePath()},f));
const flor=(x,y,r,f,a=0,m='#ffd15c')=>at(x,y,a,()=>{for(let i=0;i<5;i++)at(0,0,i*PI*.4,()=>form(()=>el(0,-r*.62,r*.42,r*.52),f,0,2));form(()=>el(0,0,r*.34,r*.34),m,0,2)});
const cuerpoP=(Wb,Hb)=>{c.moveTo(-50,-Hb);c.bezierCurveTo(-Wb*.98,-Hb*.82,-Wb*1.22,-Hb*.08,-Wb*.55,-4);c.quadraticCurveTo(0,9,Wb*.55,-4);c.bezierCurveTo(Wb*1.22,-Hb*.08,Wb*.98,-Hb*.82,50,-Hb)};
const tela=(Wb,Hb,f)=>{c.save();path(()=>cuerpoP(Wb,Hb));c.clip();f();c.restore();line(()=>cuerpoP(Wb,Hb))};
const ROPA=[
 {id:'gorro',tipo:'cabeza',n:'Gorro de lana',c:60,draw(t){
  form(()=>{c.moveTo(-88,-46);c.bezierCurveTo(-88,-138,88,-138,88,-46);c.closePath()},'#e8604c',()=>{for(let i=-3;i<4;i++)line(()=>{c.moveTo(i*26,-40);c.quadraticCurveTo(i*20,-96,i*4,-120)},4,'#c23f30')});
  form(()=>{c.moveTo(-97,-34);c.quadraticCurveTo(0,-72,97,-34);c.lineTo(92,-64);c.quadraticCurveTo(0,-102,-92,-64);c.closePath()},'#fff3df',()=>{for(let i=-5;i<6;i++)line(()=>{c.moveTo(i*18,-30);c.lineTo(i*17,-92)},3,'#e6d2b8')});
  at(0,-112,sin(t*3)*.12,()=>form(()=>el(0,-10,20,19),'#fff3df',()=>blob(()=>el(8,0,16,14),'#e6d2b8')))}},
 {id:'flores',tipo:'cabeza',n:'Corona de flores',c:120,draw(t){
  line(()=>{c.moveTo(-88,-42);c.quadraticCurveTo(0,-112,88,-42)},11);line(()=>{c.moveTo(-88,-42);c.quadraticCurveTo(0,-112,88,-42)},5,'#5aa845');
  for(let i=-3;i<4;i++){const y=-80+i*i*4.4;for(const s of[-1,1])at(i*27+s*13,y+6,s*.9,()=>form(()=>el(0,0,5,11),'#79c45c',0,2));flor(i*27,y,i%2?17:22,['#ff9db8','#fff','#c9a4f5','#ffb36b'][(i+3)%4],sin(t*1.6+i)*.25)}}},
 {id:'hongo',tipo:'cabeza',n:'Sombrero hongo',c:150,draw(t){at(0,-44,sin(t*2)*.025,()=>{
  form(()=>{c.moveTo(-116,4);c.bezierCurveTo(-122,-124,122,-124,116,4);c.quadraticCurveTo(0,-34,-116,4)},'#e2504a',()=>{blob(()=>{c.moveTo(50,-110);c.quadraticCurveTo(104,-40,70,10);c.lineTo(130,10);c.lineTo(130,-110)},'#bf3638');for(const[x,y,r]of[[-62,-42,17],[-6,-70,20],[52,-46,15],[-96,-10,12],[94,-14,12],[4,-28,9]])blob(()=>el(x,y,r,r*.86),'#fff3df')});
  form(()=>{c.moveTo(-116,4);c.quadraticCurveTo(0,-34,116,4);c.quadraticCurveTo(0,-14,-116,4)},'#ffe3c2',0,3)})}},
 {id:'mago',tipo:'cabeza',n:'Sombrero de mago',c:240,draw(t){const w=sin(t*1.8)*7;
  form(()=>{c.moveTo(-66,-60);c.quadraticCurveTo(-34,-130,6,-160);c.quadraticCurveTo(24,-182,56+w,-170);c.quadraticCurveTo(38,-152,42,-136);c.quadraticCurveTo(50,-96,66,-60);c.closePath()},'#5b3fb0',()=>{blob(()=>{c.moveTo(20,-180);c.lineTo(80,-180);c.lineTo(80,-50);c.lineTo(26,-50)},'#452d8c');blob(()=>c.rect(-90,-84,180,17),'#f3ba42');for(const[x,y,r]of[[-22,-102,9],[14,-128,8],[32,-98,6]])estrella(x,y,r*(1+sin(t*4+x)*.25),'#ffe28a',t)});
  form(()=>{c.moveTo(-122,-40);c.quadraticCurveTo(0,-104,122,-40);c.quadraticCurveTo(0,-58,-122,-40)},'#6c4fc4');for(let i=0;i<3;i++){const p=(t*.5+i/3)%1;c.globalAlpha=1-p;estrella(56+w+sin(i*3+t)*20,-172-p*22,6*(1-p)+2,'#ffd93b');c.globalAlpha=1}}},
 {id:'corona',tipo:'cabeza',n:'Corona real',c:450,draw(t){
  form(()=>{c.moveTo(-62,-58);c.lineTo(-74,-124);c.lineTo(-36,-96);c.lineTo(0,-140);c.lineTo(36,-96);c.lineTo(74,-124);c.lineTo(62,-58);c.quadraticCurveTo(0,-84,-62,-58)},'#f6c445',()=>{blob(()=>{c.moveTo(20,-150);c.lineTo(90,-150);c.lineTo(80,-50);c.lineTo(26,-50)},'#d99a27');blob(()=>{c.moveTo(-70,-66);c.quadraticCurveTo(0,-92,70,-66);c.lineTo(70,-50);c.lineTo(-70,-50)},'#c94a5e')});
  for(const[x,y,f]of[[-74,-126,'#5fc8f2'],[0,-142,'#ff6f83'],[74,-126,'#5fc8f2'],[0,-98,'#7be0a5']])form(()=>el(x,y,8,8),f,()=>blob(()=>el(x-3,y-3,3,2.4),'#fff'),2.6);
  const p=t%2.4;if(p<.8)estrella(-40+p*110,-108,12*sin(p/.8*PI),'#fff',p*2)}},
 {id:'navidad',tipo:'cabeza',n:'Gorro navideño',c:120,temp:['1201','0106'],draw(t){const w=sin(t*2)*6;
  form(()=>{c.moveTo(-86,-48);c.bezierCurveTo(-70,-132,6,-158,62,-128);c.quadraticCurveTo(94+w,-108,100+w,-70);c.quadraticCurveTo(74,-94,58,-88);c.quadraticCurveTo(78,-70,86,-48);c.closePath()},'#d8473f',()=>blob(()=>{c.moveTo(20,-160);c.quadraticCurveTo(70,-110,60,-40);c.lineTo(130,-40);c.lineTo(130,-160)},'#a82f35'));
  form(()=>c.roundRect(-98,-64,196,32,16),'#fff',()=>blob(()=>c.rect(-100,-44,200,14),'#dfe5f5'));form(()=>el(100+w,-62,17,17),'#fff',()=>blob(()=>el(106+w,-54,14,13),'#dfe5f5'))}},
 {id:'calabaza',tipo:'cabeza',n:'Gorro de calabaza',c:120,temp:['1015','1102'],draw(t){
  form(()=>{c.moveTo(-94,-40);c.bezierCurveTo(-104,-126,-34,-128,0,-114);c.bezierCurveTo(34,-128,104,-126,94,-40);c.quadraticCurveTo(0,-76,-94,-40)},'#f08a2e',()=>{for(const x of[-52,0,52])line(()=>{c.moveTo(x*.5,-122);c.quadraticCurveTo(x*1.4,-90,x*1.2,-40)},4,'#c9651a')});
  form(()=>{c.moveTo(-10,-112);c.quadraticCurveTo(-8,-138,12+sin(t*2)*3,-146);c.lineTo(22+sin(t*2)*3,-134);c.quadraticCurveTo(8,-128,10,-112);c.closePath()},'#5a8a3a',0,3);form(()=>el(34,-116,20,9,.3),'#79c45c',0,3)}},
 {id:'halo',tipo:'cabeza',n:'Aureola de racha',c:-1,x:'7 días de racha',draw(t){const y=-128+sin(t*2)*5;blob(()=>el(0,y,86,34),luz(86,'rgba(255,230,120,.55)','rgba(255,230,120,0)',0,y));line(()=>el(0,y,58,15),15);line(()=>el(0,y,58,15),8,'#ffd84a');for(let i=0;i<5;i++){const a=t*1.4+i*PI*.4;at(Math.cos(a)*58,y+sin(a)*15-6,0,()=>{blob(()=>{c.moveTo(0,-14-sin(t*9+i)*3);c.quadraticCurveTo(8,0,0,7);c.quadraticCurveTo(-8,0,0,-14-sin(t*9+i)*3)},'#ff7a2e');blob(()=>el(0,1,3,4),'#fff3b0')})}}},
 {id:'laurel',tipo:'cabeza',n:'Laurel de campeón',c:-1,x:'Gana un mes',draw(t){for(const s of[-1,1])for(let i=0;i<7;i++){const a=.25+i*.2;at(s*Math.cos(a)*92,-34-sin(a)*66,s*(1.25-i*.24),()=>form(()=>{c.moveTo(0,8);c.quadraticCurveTo(-13,-8,0,-27);c.quadraticCurveTo(13,-8,0,8)},i%2?'#f6c445':'#ffdd7a',0,2.6))}form(()=>el(0,-98,13,13),'#ff6f83',()=>blob(()=>el(-4,-103,5,4),'#fff'),3);const p=t%2.6;if(p<.7)estrella(-60+p*170,-92,11*sin(p/.7*PI),'#fff',p*2)}},
 {id:'lentes',tipo:'cara',n:'Lentes redondos',c:50,draw(t){for(const s of[-1,1]){blob(()=>el(s*46,2,30,30),'#dff4ff55');line(()=>el(s*46,2,30,30),5);line(()=>{c.moveTo(s*76,-2);c.lineTo(s*102,-10)},5)}line(()=>c.arc(0,2,17,PI*1.15,PI*1.85),5);const q=(t%3)/3;c.globalAlpha=q<.3?1:.35;for(const s of[-1,1])line(()=>{c.moveTo(s*46-17,-4);c.lineTo(s*46-6,-16)},4,'#fff');c.globalAlpha=1}},
 {id:'sol',tipo:'cara',n:'Gafas de sol',c:100,draw(t){for(const s of[-1,1])form(()=>{c.moveTo(s*10,-20);c.lineTo(s*84,-26);c.quadraticCurveTo(s*88,26,s*50,30);c.quadraticCurveTo(s*14,28,s*10,-20)},'#33284f',()=>{const x=-90+((t*60)%260);blob(()=>{c.moveTo(x,-40);c.lineTo(x+22,-40);c.lineTo(x-8,40);c.lineTo(x-30,40)},'#8d6be066');blob(()=>c.rect(-100,-40,200,18),'#ff8a5c88')},4.5);line(()=>{c.moveTo(-12,-15);c.lineTo(12,-15);c.moveTo(-84,-22);c.lineTo(-108,-16);c.moveTo(84,-22);c.lineTo(108,-16)},6)}},
 {id:'antifaz',tipo:'cara',n:'Antifaz de fiesta',c:140,draw(t){
  form(()=>{c.moveTo(0,-20);c.quadraticCurveTo(48,-54,104,-34);c.quadraticCurveTo(100,34,52,34);c.quadraticCurveTo(18,34,0,16);c.quadraticCurveTo(-18,34,-52,34);c.quadraticCurveTo(-100,34,-104,-34);c.quadraticCurveTo(-48,-54,0,-20);for(const s of[-1,1]){c.moveTo(s*45+21,3);c.ellipse(s*45,3,21,23,0,0,PI*2,true)}},'#c2417c',0,3.6);
  for(const s of[-1,1])for(let i=0;i<4;i++)blob(()=>el(s*(28+i*20),-31-sin(i)*3,3,3),(t*3+i|0)%2?'#ffe28a':'#fff');at(86,-34,.5+sin(t*2)*.1,()=>[0,1,2].forEach(i=>form(()=>el((i-1)*9,-26,7,26),['#5fc8f2','#ffd15c','#c9a4f5'][i],0,2.4)))}},
 {id:'bufanda',tipo:'cuello',n:'Bufanda roja',c:70,sc:['#d8473f','#a82f35']},
 {id:'pajarita',tipo:'cuello',n:'Pajarita elegante',c:80,draw(t,Wb,Hb){at(0,-Hb+48,sin(t*2)*.05,()=>{for(const s of[-1,1])form(()=>{c.moveTo(s*4,0);c.quadraticCurveTo(s*30,-34,s*52,-24);c.quadraticCurveTo(s*44,0,s*52,24);c.quadraticCurveTo(s*30,34,s*4,0)},'#4a3fa3',()=>{for(let i=0;i<6;i++)blob(()=>el(s*(16+i%3*14),i<3?-10:10,3.4,3.4),'#ffe28a')},3.2);form(()=>c.roundRect(-10,-12,20,24,7),'#6c5fd0',0,3)})}},
 {id:'cascabel',tipo:'cuello',n:'Collar con cascabel',c:110,draw(t,Wb,Hb){const cu=()=>{c.moveTo(-74,-Hb+8);c.quadraticCurveTo(0,-Hb+62,74,-Hb+8)};line(cu,20);line(cu,13,'#e2504a');at(0,-Hb+40,sin(t*4)*.22,()=>{form(()=>el(0,20,20,20),'#f6c445',()=>{blob(()=>el(9,27,18,16),'#d99a27');blob(()=>el(-7,12,5,4),'#fff')},3);line(()=>{c.moveTo(-15,22);c.lineTo(15,22);c.moveTo(0,24);c.lineTo(0,34)},3)})}},
 {id:'rayas',tipo:'cuerpo',n:'Camiseta marinera',c:90,manga:['#fdfbff','#d5d8f0'],draw(t,Wb,Hb){tela(Wb,Hb,()=>{blob(()=>c.rect(-200,-Hb,400,Hb*.68),'#fdfbff');for(let i=0;i<5;i++)line(()=>{const y=-Hb*.86+i*24;c.moveTo(-200,y-14);c.quadraticCurveTo(0,y+18,200,y-14)},9,'#2f5fa8');line(()=>{c.moveTo(-200,-Hb*.32);c.quadraticCurveTo(0,-Hb*.2,200,-Hb*.32)},5)})}},
 {id:'overol',tipo:'cuerpo',n:'Overol de granja',c:170,draw(t,Wb,Hb){tela(Wb,Hb,()=>{blob(()=>{c.moveTo(-200,-Hb*.44);c.lineTo(-54,-Hb*.44);c.lineTo(-48,-Hb*.72);c.lineTo(48,-Hb*.72);c.lineTo(54,-Hb*.44);c.lineTo(200,-Hb*.44);c.lineTo(200,40);c.lineTo(-200,40)},'#4a7fc4');for(const s of[-1,1])line(()=>{c.moveTo(s*40,-Hb*.68);c.lineTo(s*58,-Hb*1.05)},17,'#4a7fc4');line(()=>{c.moveTo(-200,-Hb*.44);c.lineTo(-54,-Hb*.44);c.lineTo(-48,-Hb*.72);c.lineTo(48,-Hb*.72);c.lineTo(54,-Hb*.44);c.lineTo(200,-Hb*.44)},4)});
   for(const s of[-1,1])form(()=>el(s*40,-Hb*.68,7,7),'#f6c445',0,2.4);form(()=>c.roundRect(-26,-Hb*.54,52,36,8),'#3a68a8',0,3);at(0,-Hb*.54+18,sin(t*3)*.1,()=>blob(()=>{c.moveTo(0,10);c.bezierCurveTo(-18,-4,-9,-15,0,-6);c.bezierCurveTo(9,-15,18,-4,0,10)},'#ff8d9c'))}},
 {id:'gala',tipo:'cuerpo',n:'Traje de gala',c:260,manga:['#3a3356','#2a2442'],draw(t,Wb,Hb){tela(Wb,Hb,()=>{blob(()=>c.rect(-200,-Hb,400,Hb+20),'#3a3356');blob(()=>c.rect(40,-Hb,200,Hb+20),'#2a2442');blob(()=>{c.moveTo(-46,-Hb);c.lineTo(46,-Hb);c.lineTo(0,-Hb*.26)},'#fdfbff');for(const s of[-1,1]){blob(()=>{c.moveTo(s*46,-Hb-4);c.lineTo(s*78,-Hb*.72);c.lineTo(s*50,-Hb*.62);c.lineTo(0,-Hb*.24)},'#57507e');line(()=>{c.moveTo(s*46,-Hb);c.lineTo(s*78,-Hb*.72);c.lineTo(s*50,-Hb*.62);c.lineTo(0,-Hb*.24)},3)}line(()=>{c.moveTo(0,-Hb*.24);c.lineTo(0,10)},3)});
   for(let i=0;i<2;i++)form(()=>el(0,-Hb*.52+i*24,4.5,4.5),'#f6c445',0,2);flor(-60,-Hb*.6,13,'#ff6f83',sin(t*2)*.2)}},
 {id:'astro',tipo:'cuerpo',n:'Traje espacial',c:380,manga:['#f4f6ff','#c9cfe8'],draw(t,Wb,Hb){tela(Wb,Hb,()=>{blob(()=>c.rect(-200,-Hb,400,Hb+20),'#f4f6ff');blob(()=>{c.moveTo(Wb*.5,-Hb);c.quadraticCurveTo(Wb,-Hb*.4,Wb*.3,20);c.lineTo(200,20);c.lineTo(200,-Hb)},'#c9cfe8');for(const s of[-1,1])line(()=>{c.moveTo(s*62,-Hb);c.quadraticCurveTo(s*96,-Hb*.5,s*66,0)},9,'#ff8a3d')});
   form(()=>c.roundRect(-34,-Hb*.62,68,48,10),'#3a4f8c',0,3.2);for(let i=0;i<3;i++)blob(()=>el(-19+i*19,-Hb*.62+15,6,6),(t*3|0)%3==i?['#7dffb0','#ffe28a','#ff8d9c'][i]:'#24335f');line(()=>{for(let i=0;i<=12;i++)c.lineTo(-24+i*4,-Hb*.62+35+sin(t*8+i)*(i%4==0?8:2))},2.6,'#7de0ff')}},
 {id:'capa',tipo:'espalda',n:'Capa de héroe',c:190,draw(t,Wb,Hb){const w=i=>sin(t*2.6+i)*10;form(()=>{c.moveTo(-46,-Hb-4);c.bezierCurveTo(-Wb*1.1,-Hb*.8,-Wb*1.5+w(0),-Hb*.3,-Wb*1.62+w(1),-6);c.quadraticCurveTo(-Wb*1.1,-24+w(2),-Wb*.6,-2);c.lineTo(Wb*.6,-2);c.quadraticCurveTo(Wb*1.1,-24+w(3),Wb*1.62+w(4),-6);c.bezierCurveTo(Wb*1.5+w(5),-Hb*.3,Wb*1.1,-Hb*.8,46,-Hb-4)},'#d8473f',()=>{for(const s of[-1,1])blob(()=>{c.moveTo(s*30,-Hb);c.quadraticCurveTo(s*Wb*1.1,-Hb*.4,s*Wb*1.15+w(s),10);c.lineTo(s*Wb*.8,10)},'#a82f35')},4)}},
 {id:'hada',tipo:'espalda',n:'Alas de hada',c:360,draw(t,Wb,Hb){const w=1+sin(t*7)*.14;for(const s of[-1,1])at(s*30,-Hb*.7,0,()=>{form(()=>{c.moveTo(0,10);c.bezierCurveTo(60,20,130,50,112,92);c.bezierCurveTo(80,118,20,70,0,24)},luz(150,'#e6fff6','#8fe0d8'),0,3);form(()=>{c.moveTo(0,0);c.bezierCurveTo(30,-110,150,-140,176,-84);c.bezierCurveTo(180,-20,80,30,0,18)},luz(190,'#fff','#c9a4f5'),()=>{for(const[x,y,r]of[[120,-76,16],[84,-50,10],[146,-50,8]])blob(()=>el(x,y,r,r),'#ff9db8aa');line(()=>{c.moveTo(0,6);c.quadraticCurveTo(80,-60,168,-90);c.moveTo(0,8);c.quadraticCurveTo(90,-20,160,-50)},2.4,'#fff')},3)},s*w,1);
   for(let i=0;i<6;i++){const p=(t*.4+i/6)%1;c.globalAlpha=sin(p*PI);estrella((azar(i)-.5)*380,-Hb*1.2+p*Hb,7,'#fff6c9',t);c.globalAlpha=1}}},
 {id:'cohete',tipo:'espalda',n:'Mochila cohete',c:520,draw(t,Wb,Hb){for(const s of[-1,1])at(s*Wb*1.12,-Hb*.52,s*-.08,()=>{const f=28+sin(t*30+s)*9;blob(()=>{c.moveTo(-16,50);c.quadraticCurveTo(-20,60+f*.5,0,62+f*1.5);c.quadraticCurveTo(20,60+f*.5,16,50)},'#ff8a1f');blob(()=>{c.moveTo(-9,50);c.quadraticCurveTo(-10,56+f*.3,0,58+f*.8);c.quadraticCurveTo(10,56+f*.3,9,50)},'#ffe28a');form(()=>c.roundRect(-15,36,30,16,5),'#57507e',0,3);form(()=>{c.moveTo(-24,40);c.lineTo(-24,-34);c.quadraticCurveTo(-20,-66,0,-78);c.quadraticCurveTo(20,-66,24,-34);c.lineTo(24,40);c.closePath()},'#f4f6ff',()=>{blob(()=>c.rect(6,-90,30,140),'#c9cfe8');blob(()=>c.rect(-40,-90,80,46),'#e2504a');blob(()=>c.rect(-40,8,80,12),'#5fc8f2')},3.4)})}},
 {id:'durazno',tipo:'color',n:'Durazno',c:120,pal:{fur:'#f7ac80',dk:'#de8558',lt:'#ffd3b3',bk:'#8a4a3c',bs:'#6b342b',bl:'#ffd15c',b2:'#e3a72f',ta:'#fff0e2',ts:'#f0cfb4'}},
 {id:'menta',tipo:'color',n:'Menta',c:120,pal:{fur:'#7fd1b2',dk:'#54ad8d',lt:'#bdf0db',bk:'#2f5e58',bs:'#1f4541',bl:'#ff9db8',b2:'#e0708f',ta:'#eafaf3',ts:'#b9ddce'}},
 {id:'lila',tipo:'color',n:'Lila',c:120,pal:{fur:'#c39bec',dk:'#9f74cf',lt:'#e6cfff',bk:'#5a3b7d',bs:'#42295f',bl:'#ff9ee0',b2:'#e071bd',ta:'#f6ecff',ts:'#d7c0ea'}},
 {id:'noche',tipo:'color',n:'Medianoche',c:280,pal:{fur:'#4b4a78',dk:'#34335a',lt:'#7876b0',bk:'#23213f',bs:'#161430',bl:'#7de0ff',b2:'#3f9fd0',ta:'#6d6ba0',ts:'#4b4a78'}},
 {id:'dorado',tipo:'color',n:'Dorado solar',c:700,pal:{fur:'#f8cc52',dk:'#dd9f2c',lt:'#fff0a8',bk:'#b5552b',bs:'#8c3b1f',bl:'#ff8a5c',b2:'#e2504a',ta:'#fff6d6',ts:'#f0d58c'}},
 {id:'aurora',tipo:'color',n:'Aurora',c:-1,x:'30 días de racha',pal:{fur:'#6fd6cf',dk:'#7f8fe6',lt:'#d5fff0',bk:'#5b3fa6',bs:'#3f2b7d',bl:'#ff9ee0',b2:'#c26ae0',ta:'#ffe3f6',ts:'#c9b6f5'}},
 {id:'arcoiris',tipo:'marco',n:'Arcoíris',c:0},{id:'latido',tipo:'marco',n:'Latido',c:0},{id:'estrellas',tipo:'marco',n:'Estrellas',c:90},
 {id:'fuego',tipo:'marco',n:'Fuego',c:160},{id:'hielo',tipo:'marco',n:'Hielo',c:160},{id:'orbita',tipo:'marco',n:'Órbita galáctica',c:320}];
const cosaOf=id=>ROPA.find(r=>r.id==id),tengo=r=>!r.c||(me.ropa||[]).includes(r.id);
function viste(tipo,ro,Wb,Hb){const r=ro&&cosaOf(ro[tipo]);if(r?.draw)r.draw(T,Wb,Hb)}
function conColor(ro,f){const C0={...C},s=cosaOf(ro?.cuello)?.sc;Object.assign(C,cosaOf(ro?.color)?.pal);if(s)[C.sc,C.s2]=s;try{f()}finally{Object.assign(C,C0)}}

/* El Menki de cada jugador: tamaño fijo, no depende de la etapa del grupo ni se reinicia con el mes. */
const saluda=q=>{const e=clamp(Math.min((q-4.6)/.5,(7-q)/.5),0,1);return e*e*(3-2*e)}; // sube y baja la mano sin saltos
const MIO={s:.8,hr:1.06,bw:.95,bh:.84,wing:.66,nf:4,tail:.8},POSE={hL:0,hR:0,ear:0,headY:0,tilt:0,mouth:0,eye:1,happy:0,sad:0,sleep:0,aL:.3,aR:.3,sq:0,jump:0,puff:0,lx:0,ly:0};
function miMenki(t,ro={}){const P0={...P},T0=T,q=t%7,e=saluda(q),s=1+sin(t*2.2)*.012;T=t;
 Object.assign(P,POSE,{ear:sin(t*1.7)*.07,tilt:sin(t*.9)*.03,aL:.3+sin(t*2)*.05,aR:(.3-sin(t*2)*.05)*(1-e)+(2.45+sin(t*8.5)*.24)*e,hR:sin(t*8.5-1)*.25*e,eye:t%3.4<.13?.05:1,mouth:e*.35,lx:sin(t*.6)*.5});
 try{conColor(ro,()=>at(0,0,0,()=>menki({...MIO,scarf:ro.cuello=='bufanda'},ro,.4),2-s,s))}finally{T=T0;Object.assign(P,P0)}}
/* Solo la cara, para los minijuegos: lleva la ropa del jugador. */
const carita=(x,y,r,k)=>conColor(me?.puesto,()=>at(x,y,r,()=>{const q={hr:1,wing:.8,nf:4};ear(-1,q);ear(1,q);head(q);viste('cara',me?.puesto);viste('cabeza',me?.puesto)},k));

/* ---------- lienzos animados pequeños: solo se dibujan los que están a la vista ---------- */
const vivos=new Map(),vio=new IntersectionObserver(l=>{for(const e of l){const v=vivos.get(e.target);if(v)v.on=e.isIntersecting}});
function vivo(k,dibuja){vivos.set(k,{x:k.getContext('2d'),dibuja,on:false});vio.observe(k);return k}
/* A 12 cuadros por segundo y repartidos de 4 en 4 para que la pantalla no dé tirones: lo que falte se dibuja en la siguiente, empezando por lo más atrasado. */
function animaVivos(n){const cada=calm?900:80,old=c,l=[];
 for(const[k,v]of vivos){if(!k.isConnected){vio.unobserve(k);vivos.delete(k)}else if(v.on&&n-(v.n||0)>=cada)l.push([k,v])}
 l.sort((a,b)=>(a[1].n||0)-(b[1].n||0));
 for(const[k,v]of l.slice(0,4)){v.n=n;
  c=v.x;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,k.width,k.height);c.lineJoin=c.lineCap='round';c.save();try{v.dibuja(calm?.4:n/1000)}finally{c.restore();c=old}}}
const lienzo=(w,h=w)=>{const k=document.createElement('canvas');k.width=w;k.height=h;k.setAttribute('aria-hidden','true');return k};
const verCara=(t,ro,w)=>{const k=w/320;c.setTransform(k,0,0,k,w/2,w*.62+246*k);miMenki(t,ro)};
const verEntero=(t,ro,w,h=w)=>{const k=h/480;c.setTransform(k,0,0,k,w/2,h*.965);blob(()=>el(0,0,130,13),'#29235a22');miMenki(t,ro)};

/* ===== mochilas.js ===== */
/* Mochilas animadas: personajes originales. Cada una se dibuja fotograma a fotograma.
   t = tiempo en segundos, o = cuánto está abierta (0 a 1). El origen es el centro de la base.
   Los precios también están en la tabla "tienda" de 03-perfil.sql. */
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
 {id:'gato',n:'Mishi Fortuna',c:250,draw(t,o){
  at(50,-60,.25+Math.max(0,sin(t*3.4))*-.5,()=>{form(()=>c.roundRect(-13,-58,26,62,13),'#fff8ec',0,3.4);for(const s of[-1,0,1])blob(()=>el(s*6,-49+Math.abs(s)*3,2.6,3.4),'#ff9db8')});
  lower('#fff3e2','#ead7bd','#d8473f',t,()=>at(0,-28,0,()=>{form(()=>el(0,0,13,13),'#f6c445',0,2.4);blob(()=>c.rect(-3,-7,6,14),'#b57718')},Math.cos(t*2.6),1));
  lid(o,()=>{for(const s of[-1,1])form(()=>{c.moveTo(s*16,-64);c.quadraticCurveTo(s*34,-98,s*46,-96);c.quadraticCurveTo(s*56,-76,s*52,-44);c.closePath()},s>0?'#f2a65a':'#fff8ec',()=>blob(()=>el(s*42,-70,8,16,s*-.2),'#ff9db8'),3.4);
   form(()=>{c.moveTo(0,-76);c.bezierCurveTo(48,-76,64,-46,60,-24);c.bezierCurveTo(56,4,28,8,0,8);c.bezierCurveTo(-28,8,-56,4,-60,-24);c.bezierCurveTo(-64,-46,-48,-76,0,-76)},'#fff8ec',()=>{blob(()=>el(46,-62,34,28,.4),'#f2a65a');blob(()=>el(-8,-78,20,12),'#5b4a52')});
   if(sin(t*3.4)>.2)for(const s of[-1,1])line(()=>c.arc(s*24,-28,9,PI*1.1,PI*1.9),4);else for(const s of[-1,1])eye(s*24,-32,7,'#2f8f74');
   blob(()=>{c.moveTo(-5,-20);c.lineTo(5,-20);c.lineTo(0,-14)},'#ff7a90');line(()=>{c.moveTo(-10,-11);c.quadraticCurveTo(-5,-5,0,-12);c.quadraticCurveTo(5,-5,10,-11)},3);for(const s of[-1,1]){blob(()=>el(s*40,-16,8,5),'#ffc2cf');for(let i=0;i<2;i++)line(()=>{c.moveTo(s*48,-22+i*8);c.lineTo(s*68,-26+i*11)},2.4)}})
  for(let i=0;i<3;i++){const p=(t*.5+i/3)%1;c.globalAlpha=sin(p*PI);at(-62+i*8,-70-p*50,0,()=>form(()=>el(0,0,7,7),'#f6c445',0,2),Math.cos(t*5+i),1);c.globalAlpha=1}}},
 {id:'pulpo',n:'Pulpo capitán',c:320,draw(t,o){
  for(let i=0;i<6;i++){const s=i%2?1:-1,k=(i>>1),b=()=>{const w=sin(t*2.4+i*1.1)*12;c.moveTo(s*(24+k*12),-26+k*4);c.bezierCurveTo(s*(66+k*10),-46+k*20+w,s*(74+k*4),2-k*8,s*(92-k*18)+w,-34+k*24-w*.6)};line(b,19-k*2);line(b,12-k*2,k%2?'#ff8fae':'#f2708f')}
  lower('#f2708f','#d4527a','#fff3df',t,()=>{at(0,-28,sin(t*1.5)*.2,()=>{line(()=>{c.moveTo(0,-12);c.lineTo(0,11);c.moveTo(-6,-6);c.lineTo(6,-6);c.moveTo(-11,3);c.quadraticCurveTo(0,17,11,3)},3.4,'#3a5fa8')})});
  lid(o,()=>{at(0,0,0,()=>form(()=>{c.moveTo(-52,6);c.bezierCurveTo(-82,-66,-40,-96,0,-96);c.bezierCurveTo(40,-96,82,-66,52,6);c.closePath()},'#ff8fae',()=>{blob(()=>el(48,-30,36,70),'#f2708f');for(const[x,y,r]of[[-46,-56,8],[-32,-72,5],[40,-66,7]])blob(()=>el(x,y,r,r*.8),'#ffc2d2')}),1+sin(t*2.4)*.02);
   for(const s of[-1,1]){form(()=>el(s*21,-34,15,16),'#fff',0,3);const b=blinkAt(t);if(b)line(()=>{c.moveTo(s*21-12,-34);c.lineTo(s*21+12,-34)},4);else blob(()=>el(s*21+sin(t)*4,-33,7,8.5),INK)}
   form(()=>el(0,-9,6,5+sin(t*3)*2),'#a83258',0,3);for(const s of[-1,1])blob(()=>el(s*41,-16,8,5),'#ffb3c6');
   at(6,-88,.12+sin(t*2)*.04,()=>{form(()=>el(0,-14,31,15),'#fff',0,3.4);form(()=>{c.moveTo(-31,-4);c.quadraticCurveTo(0,8,31,-4);c.lineTo(33,6);c.quadraticCurveTo(0,20,-33,6);c.closePath()},'#3a5fa8',0,3.4);estrella(0,6,7,'#ffd15c')})});
  for(let i=0;i<4;i++){const p=(t*.4+i*.25)%1;c.globalAlpha=1-p;line(()=>el(-50+i*34+sin(t*2+i)*6,-110-p*50,4+i,4+i),2.6,'#5fb6d9');c.globalAlpha=1}}},
 {id:'bosque',n:'Casita del bosque',c:400,draw(t,o){const br=.6+sin(t*2.4)*.4;
  for(const[x,s,f]of[[-66,.8,'#f2a65a'],[68,.62,'#c98ae0']])at(x,0,sin(t*1.6+x)*.05,()=>{form(()=>c.roundRect(-9,-30,18,32,8),'#fff3df',0,3);form(()=>{c.moveTo(-28,-24);c.bezierCurveTo(-26,-62,26,-62,28,-24);c.quadraticCurveTo(0,-34,-28,-24)},f,()=>{blob(()=>el(-8,-42,5,4),'#fff');blob(()=>el(10,-36,4,3),'#fff')},3)},s);
  lower('#f7e3c4','#dcbf96','#8a5a3c',t,()=>{blob(()=>c.rect(-40,-50,80,50),'#8a5a3c');for(let i=-2;i<3;i++)line(()=>{c.moveTo(i*13,-50);c.lineTo(i*13,0)},2,'#6b4229');blob(()=>el(20,-26,4,4),'#f6c445')});
  for(const s of[-1,1])form(()=>el(s*32,-58,8,8),`rgb(255,${200+br*40|0},${110+br*60|0})`,0,2.6);
  lid(o,()=>{form(()=>{c.moveTo(-76,2);c.bezierCurveTo(-84,-74,-38,-100,0,-100);c.bezierCurveTo(38,-100,84,-74,76,2);c.quadraticCurveTo(0,-26,-76,2)},'#7a4fc0',()=>{blob(()=>{c.moveTo(24,-110);c.quadraticCurveTo(72,-50,52,10);c.lineTo(100,10);c.lineTo(100,-110)},'#5d38a0');for(const[x,y,r]of[[-42,-34,12],[-14,-70,14],[26,-46,11],[56,-24,9],[-62,-12,7],[6,-26,7],[36,-80,7]]){blob(()=>el(x,y,r*1.9,r*1.7),luz(r*1.9,`rgba(140,255,230,${.55*br})`,'rgba(140,255,230,0)',x,y));blob(()=>el(x,y,r,r*.84),'#c8fff2')}});form(()=>{c.moveTo(-76,2);c.quadraticCurveTo(0,-26,76,2);c.quadraticCurveTo(0,-8,-76,2)},'#f0dcff',0,3)});
  for(let i=0;i<6;i++){const a=t*.8+i*1.05,x=Math.cos(a+i)*88,y=-86+sin(a*1.7+i*2)*50,b=.5+sin(t*5+i*2)*.5;blob(()=>el(x,y,14,14),luz(14,`rgba(255,240,140,${b})`,'rgba(255,240,140,0)',x,y));blob(()=>el(x,y,2.6,2.6),'#fff6b0')}}},
 {id:'arcade',n:'Arcade 8 bits',c:480,draw(t,o){const k=t*5|0;
  lower('#3b2f7a','#2a205c','#17123a',t,()=>{at(-16,-26,sin(t*6)*.3,()=>{line(()=>{c.moveTo(0,8);c.lineTo(0,-8)},4,'#cfd6f2');blob(()=>el(0,-11,6.5,6.5),'#ff5470')});for(let i=0;i<3;i++)blob(()=>el(6+i*11,-24-(i%2)*7,4.6,4.6),k%3==i?'#fff':['#ffd93b','#4fe0a0','#5fc8f2'][i])});
  lid(o,()=>{form(()=>{c.moveTo(-60,6);c.lineTo(-60,-78);c.quadraticCurveTo(-60,-104,-36,-104);c.lineTo(36,-104);c.quadraticCurveTo(60,-104,60,-78);c.lineTo(60,6);c.closePath()},'#6a4fd0',()=>blob(()=>c.rect(34,-110,40,130),'#4e37a6'));
   form(()=>c.roundRect(-48,-98,96,20,7),(t*2|0)%2?'#ff5470':'#ff7a90',0,3);for(let i=0;i<8;i++)blob(()=>el(-38+i*11,-88,3,3),(k+i)%2?'#fff3b0':'#ffb02e');
   form(()=>c.roundRect(-46,-72,92,70,10),'#10102e',()=>{for(let i=0;i<10;i++)blob(()=>c.rect(-44+azar(i)*88,-70+(azar(i+9)*66+t*14)%66,2,2),'#5a62a8');const dx=((k%16)<8?k%8:8-k%8)*3-12;for(let r=0;r<2;r++)for(let i=0;i<4;i++){const x=-30+i*17+dx,y=-62+r*15,f=['#4fe0a0','#ffd93b'][r];blob(()=>{c.rect(x,y,10,6);c.rect(x+2,y-2,6,2);c.rect(k%2?x-2:x,y+6,3,3);c.rect(k%2?x+9:x+7,y+6,3,3)},f);blob(()=>{c.rect(x+2,y+2,2,2);c.rect(x+6,y+2,2,2)},'#10102e')}
    const nx=sin(t*1.7)*30,s=(t*1.6)%1;blob(()=>{c.rect(nx-8,-13,16,5);c.rect(nx-3,-18,6,6)},'#5fc8f2');blob(()=>c.rect(nx-1.5,-20-s*46,3,7),'#fff');c.globalAlpha=.12;for(let y=-72;y<0;y+=4)blob(()=>c.rect(-50,y,100,1.5),'#fff');c.globalAlpha=1;blob(()=>{c.moveTo(-40,-72);c.lineTo(-16,-72);c.lineTo(-40,-40)},'#ffffff22')},3.4)});
  for(let i=0;i<4;i++){const p=(t*.55+i/4)%1;c.globalAlpha=1-p;blob(()=>c.rect(-74+i*48,-84-p*70,7,7),['#ff5470','#ffd93b','#4fe0a0','#5fc8f2'][i]);c.globalAlpha=1}}},
 {id:'acuario',n:'Acuario viviente',c:580,draw(t,o){const pez=(x,y,d,f,g,s)=>at(x,y,sin(t*3+x)*.08,()=>{blob(()=>{c.moveTo(-8,0);c.lineTo(-19,-8+sin(t*12)*3);c.lineTo(-19,8+sin(t*12)*3)},g);blob(()=>el(0,0,12,8),f);blob(()=>c.rect(-2,-7,4,14),g);blob(()=>el(6,-2,2,2),INK)},d*s,s);
  lower('#2f8fb8','#206f94','#ffe3b8',t,()=>{for(let i=0;i<3;i++)at(-20+i*20,-24,sin(t*2+i)*.2,()=>blob(()=>{c.moveTo(0,9);c.lineTo(-9,-4);c.quadraticCurveTo(0,-14,9,-4)},['#ff9db8','#c9a4f5','#ffb36b'][i]))});
  lid(o,()=>{form(()=>{c.moveTo(-30,-100);c.bezierCurveTo(-92,-82,-80,4,-38,8);c.lineTo(38,8);c.bezierCurveTo(80,4,92,-82,30,-100);c.closePath()},'#d8f5ff',()=>{
    blob(()=>{c.moveTo(-90,-80+sin(t*2)*3);for(let x=-90;x<=90;x+=15)c.lineTo(x,-80+sin(t*2.4+x*.06)*3.5);c.lineTo(90,20);c.lineTo(-90,20)},'#7fd4ee');blob(()=>el(0,30,100,56),'#4fb0d6');
    for(const[x,h,f]of[[-46,46,'#3f9d64'],[-36,30,'#66c27a'],[42,52,'#c2417c'],[52,34,'#ff7a90']])line(()=>{c.moveTo(x,8);c.bezierCurveTo(x+sin(t*1.8+x)*10,-h*.3,x-sin(t*1.8+x)*10,-h*.6,x+sin(t*1.8+x)*13,-h)},7,f);
    blob(()=>el(0,12,80,14),'#ffe3a8');const a=t*.8,b=t*.55+2;pez(sin(a)*42,-50+sin(a*2)*8,Math.cos(a)>0?1:-1,'#ff8a3d','#fff',1);pez(sin(b)*36,-24+sin(b*2)*5,Math.cos(b)>0?1:-1,'#ffd93b','#7b3fa0',.8);
    for(let i=0;i<5;i++){const p=(t*.5+i*.2)%1;line(()=>el(18+sin(t*3+i)*4,2-p*76,2+i%3,2+i%3),1.8,'#fff')}},4);
   line(()=>{c.moveTo(-50,-74);c.quadraticCurveTo(-68,-48,-56,-20)},6,'#ffffffcc');form(()=>c.roundRect(-38,-110,76,14,7),'#bfeaf8',0,3.4)})}},
 {id:'dragon',n:'Dragoncito lila',c:700,draw(t,o){const w=.86+sin(t*5)*.24,fu=t%4;
  for(const s of[-1,1])at(s*36,-64,s*-.1,()=>form(()=>{c.moveTo(0,8);c.quadraticCurveTo(22,-58,70,-74);c.quadraticCurveTo(68,-52,84,-38);c.quadraticCurveTo(64,-32,66,-12);c.quadraticCurveTo(46,-14,40,6);c.quadraticCurveTo(20,-2,0,22)},'#ff9ec4',()=>{for(const[x,y]of[[70,-74],[84,-38],[66,-12]])line(()=>{c.moveTo(0,10);c.quadraticCurveTo(x*.4,y*.7,x,y)},3.4,'#d86a9a')}),s*w,1);
  const co=()=>{c.moveTo(-40,-14);c.bezierCurveTo(-84,-4,-96,-30,-82+sin(t*2)*6,-52)};line(co,22);line(co,14,'#9a78ea');at(-82+sin(t*2)*6,-54,sin(t*2)*.3,()=>form(()=>{c.moveTo(0,-18);c.lineTo(11,2);c.lineTo(0,9);c.lineTo(-11,2);c.closePath()},'#ffd15c',0,3));
  lower('#9a78ea','#7a57cc','#ffeec4',t,()=>{for(let i=0;i<3;i++)line(()=>{c.moveTo(-36,-38+i*11);c.quadraticCurveTo(0,-31+i*11,36,-38+i*11)},2.6,'#e0bf85')});
  lid(o,()=>{for(const s of[-1,1])form(()=>{c.moveTo(s*18,-66);c.quadraticCurveTo(s*22,-94,s*46,-108);c.quadraticCurveTo(s*48,-82,s*42,-58)},'#ffeec4',()=>line(()=>{c.moveTo(s*20,-80);c.lineTo(s*50,-74);c.moveTo(s*26,-92);c.lineTo(s*50,-88)},2.6,'#d9b27a'),3.4);for(let i=-1;i<2;i++)form(()=>{c.moveTo(i*13-9,-70);c.lineTo(i*13,-92+Math.abs(i)*8);c.lineTo(i*13+9,-70)},'#ff9ec4',0,3);
   form(()=>{c.moveTo(0,-78);c.bezierCurveTo(52,-78,60,-44,52,-22);c.bezierCurveTo(62,8,30,12,0,12);c.bezierCurveTo(-30,12,-62,8,-52,-22);c.bezierCurveTo(-60,-44,-52,-78,0,-78)},'#a98af2',()=>{blob(()=>el(48,-40,26,60),'#8a66da');blob(()=>el(0,2,42,20),'#ffeec4')});
   for(const s of[-1,1]){eye(s*26,-38,9,'#3b2370',blinkAt(t,3.6));blob(()=>el(s*10,-7,3,2.4),'#a8703f');blob(()=>el(s*42,-18,8,5),'#ff9ec4')}
   if(fu>3){const q=sin((fu-3)*PI);form(()=>el(0,5,9,6*q),'#97304f',0,2.6);for(let i=0;i<3;i++)blob(()=>{const L=(46-i*13)*q,W=(24-i*7)*q;c.moveTo(-5,8);c.quadraticCurveTo(-W,8+L*.6,sin(t*20+i)*5,10+L);c.quadraticCurveTo(W,8+L*.6,5,8)},['#ff6b3d','#ffb02e','#fff3b0'][i])}
   else{line(()=>c.arc(0,-3,10,.3,PI-.3),3.4);for(const s of[-1,1])for(let i=0;i<2;i++){const p=(t*.6+i*.5)%1;c.globalAlpha=(1-p)*.7;blob(()=>el(s*(12+p*20),-10-p*18,3+p*6,3+p*6),'#fff');c.globalAlpha=1}}})}},
 {id:'carrusel',n:'Carrusel mágico',c:850,draw(t,o){
  lower('#ff9db8','#e67597','#fff3df',t,()=>{for(let i=-1;i<2;i++)at(i*22,-28,0,()=>estrella(0,0,9,i?'#f6c445':'#c2417c',t*i));});for(let i=0;i<5;i++)form(()=>c.arc(-43+i*21.5,-70,10.7,0,PI),i%2?'#fff3df':'#f6c445',0,2.6);
  lid(o,()=>{form(()=>el(0,2,66,13),'#f6c445',()=>blob(()=>el(20,8,60,12),'#d99a27'));blob(()=>c.rect(-7,-62,14,64),'#fff3df');line(()=>{c.moveTo(-7,-62);c.lineTo(-7,-2);c.moveTo(7,-62);c.lineTo(7,-2)},3);
   const L=[0,1,2,3].map(i=>{const a=t*.9+i*PI/2;return{x:Math.cos(a)*48,z:sin(a),i,d:sin(a)>0?-1:1}}).sort((a,b)=>a.z-b.z);
   for(const p of L){const s=.72+p.z*.16,y=-26+p.z*7+sin(t*3+p.i*1.6)*6;line(()=>{c.moveTo(p.x,-62);c.lineTo(p.x,p.z*7)},4,'#f6c445');at(p.x,y,0,()=>{const f=['#fff','#c9a4f5','#9fe0f5','#ffd9a8'][p.i],h=['#ff6f83','#6c4fc4','#2f8fb8','#d9793a'][p.i];line(()=>{c.moveTo(-10,6);c.lineTo(-14,17);c.moveTo(9,6);c.lineTo(15,15)},5);form(()=>{c.moveTo(-15,-2);c.quadraticCurveTo(0,-9,9,-8);c.lineTo(13,-22);c.quadraticCurveTo(24,-24,27,-11);c.lineTo(20,-9);c.quadraticCurveTo(17,8,8,9);c.lineTo(-11,9);c.quadraticCurveTo(-19,6,-15,-2)},f,0,2.8);blob(()=>c.roundRect(-7,-9,13,8,3),h);line(()=>{c.moveTo(11,-22);c.quadraticCurveTo(6,-14,6,-8);c.moveTo(-15,-1);c.quadraticCurveTo(-25,2,-22,11)},4,h);blob(()=>el(19,-15,1.8,1.8),INK)},p.d*s,s)}
   form(()=>{c.moveTo(-74,-58);c.quadraticCurveTo(-30,-84,0,-118);c.quadraticCurveTo(30,-84,74,-58);c.closePath()},'#fff3df',()=>{const g=(t*.9)%(PI/3);for(let i=-3;i<4;i++){const a=i*PI/3+g,b=a+PI/6;if(a<PI/2&&b>-PI/2)blob(()=>{c.moveTo(0,-118);c.lineTo(sin(clamp(a,-1.57,1.57))*80,-54);c.lineTo(sin(clamp(b,-1.57,1.57))*80,-54)},'#c2417c')}});
   for(let i=0;i<7;i++){form(()=>c.arc(-63+i*21,-58,10.5,0,PI),i%2?'#fff3df':'#ff7a90',0,2.6);const on=(t*4+i|0)%2;if(on)blob(()=>el(-63+i*21,-50,11,11),luz(11,'#fff3a0','#fff3a000',-63+i*21,-50));blob(()=>el(-63+i*21,-50,3,3),on?'#fffbd6':'#e0a52e')}
   line(()=>{c.moveTo(0,-118);c.lineTo(0,-136)},4);form(()=>{c.moveTo(0,-137);c.quadraticCurveTo(12,-142+sin(t*6)*3,24,-133+sin(t*6)*4);c.quadraticCurveTo(12,-130,0,-124)},'#5fc8f2',0,2.6)})}},
 {id:'cerezo',n:'Jardín de cerezo',c:1050,draw(t,o){blob(()=>el(0,-112,82,82),luz(82,'#fff3c9','#fff3c900',0,-112));
  lower('#33508f','#243b70','#f4f6ff',t,()=>{for(let r=0;r<3;r++)for(let i=-3;i<4;i++)line(()=>{const x=i*15+(r%2)*7.5+sin(t)*2,y=-30+r*9;c.arc(x,y,8,PI,0);c.moveTo(x+4,y);c.arc(x,y,4,0,PI,true)},1.8,'#33508f')});
  lid(o,()=>{form(()=>{c.moveTo(-58,8);c.quadraticCurveTo(-54,-16,-18,-18);c.quadraticCurveTo(28,-24,58,8);c.closePath()},'#7cc06a',()=>{blob(()=>el(34,12,40,16),'#58a04c');blob(()=>el(-32,2,13,6),'#cfd6e6')});
   form(()=>{c.moveTo(-12,-12);c.bezierCurveTo(-2,-32,-26,-44,-10,-70);c.lineTo(4,-72);c.bezierCurveTo(-6,-50,18,-38,12,-12);c.closePath()},'#8a5a4a',()=>blob(()=>c.rect(4,-80,20,70),'#6b4238'));line(()=>{c.moveTo(0,-52);c.quadraticCurveTo(30,-56,46,-68)},10);line(()=>{c.moveTo(0,-52);c.quadraticCurveTo(30,-56,46,-68)},4,'#8a5a4a');
   const s=sin(t*1.3)*3,N=[[-44,-78,26],[44,-82,24],[-20,-100,30],[22,-108,28],[0,-82,27],[-58,-62,17],[62,-68,16]];for(const[x,y,r]of N)line(()=>el(x+s,y,r,r*.86),7);for(const[x,y,r]of N)blob(()=>el(x+s,y,r,r*.86),'#ffb7cf');for(const[x,y,r]of N)blob(()=>el(x+s-r*.22,y-r*.26,r*.6,r*.46),'#ffd9e6');for(let i=0;i<16;i++){const n=N[i%7];flor(n[0]+s+(azar(i)-.5)*n[2]*1.3,n[1]+(azar(i+30)-.5)*n[2]*1.1,5.5+azar(i+7)*3,i%3?'#fff0f5':'#ff8fb3',azar(i)*6+sin(t+i)*.2,'#ffd15c')}
   at(46+s*.5,-66,sin(t*2)*.18,()=>{line(()=>{c.moveTo(0,0);c.lineTo(0,18)},2.6);blob(()=>el(0,32,28,28),luz(28,`rgba(255,220,120,${.65+sin(t*5)*.15})`,'rgba(255,220,120,0)',0,32));form(()=>el(0,32,12,14),'#ff6b57',()=>blob(()=>el(0,32,5,16),'#ffd98a'),2.8);line(()=>{c.moveTo(-6,18);c.lineTo(6,18);c.moveTo(-6,46);c.lineTo(6,46)},4)})});
  for(let i=0;i<9;i++){const p=(t*.22+i/9)%1;c.globalAlpha=Math.min(1,sin(p*PI)*2);at(-78+azar(i)*150+sin(t*1.5+i*2)*14,-150+p*150,t*1.4+i,()=>blob(()=>{c.moveTo(0,-5);c.quadraticCurveTo(6,-1,0,6);c.quadraticCurveTo(-6,-1,0,-5)},i%2?'#ff8fb3':'#ffc2d6'));c.globalAlpha=1}}},
 {id:'galaxia',n:'Galaxia de bolsillo',c:1350,draw(t,o){blob(()=>el(0,-104,112,104),luz(112,'rgba(150,90,240,.55)','rgba(80,60,200,0)',0,-104));
  const cie=(n,w,h,x0,y0,k)=>{for(let i=0;i<n;i++){const b=.4+Math.abs(sin(t*2+i*1.9))*.6;c.globalAlpha=b;blob(()=>el(x0+azar(i+k)*w,y0+azar(i+k+40)*h,1.3+azar(i)*1.6,1.3+azar(i)*1.6),'#fff');c.globalAlpha=1}};
  lower('#2c2370','#1d174f','#0f0c30',t,()=>{blob(()=>el(sin(t*.7)*12,-28,30,14),luz(30,'#ff7ad0aa','#ff7ad000',sin(t*.7)*12,-28));at(0,-28,t*.7,()=>{for(let a=0;a<3;a++)for(let i=0;i<9;i++)blob(()=>el(Math.cos(a*2.09+i*.36)*(2+i*3),sin(a*2.09+i*.36)*(1.4+i*1.5),2.2-i*.14,2.2-i*.14),i<3?'#fff3c9':'#9fd8ff')})});cie(9,100,24,-50,-70,3);
  lid(o,()=>{const an=f=>{c.save();c.translate(0,-50);c.rotate(-.28);path(()=>c.rect(-130,f?0:-60,260,60));c.clip();for(const[r,w,k]of[[88,13,INK],[88,7,'#ffd98a'],[74,9,'#ff9ec4']])line(()=>el(0,0,r,r*.24),w,k);c.restore()};an(0);
   form(()=>el(0,-50,56,56),'#6f58e0',()=>{for(let i=0;i<5;i++){const y=-98+i*22;blob(()=>{c.moveTo(-70,y);for(let x=-70;x<=70;x+=10)c.lineTo(x,y+sin(x*.07+t*1.4+i)*4);c.lineTo(70,y+12);for(let x=70;x>=-70;x-=10)c.lineTo(x,y+11+sin(x*.06+t+i*2)*4)},['#9f7bff','#ff9ec4','#5fc8f2','#c9a4f5','#ff7ad0'][i])}blob(()=>el(0,-50,60,60),luz(100,'#fff0','#150f45cc',-22,-74));blob(()=>el(-24,-78,13,7,-.6),'#ffffffaa')});
   for(const s of[-1,1])eye(s*17,-56,6,'#1d174f',blinkAt(t,3.4));line(()=>c.arc(0,-46,6,.2,PI-.2),3.4);an(1);
   for(let i=0;i<2;i++){const a=t*(1.1+i*.5)+i*2.4,x=Math.cos(a)*(96-i*14),y=-50+sin(a)*(34+i*26);if(sin(a)>-.2||Math.abs(x)>58)form(()=>el(x,y,8-i*2,8-i*2),i?'#7dffd4':'#ffd98a',0,2.6)}});
  cie(16,220,190,-110,-196,60);const q=(t%3)/.8;if(q<1){const x=-90+q*190,y=-190+q*70;c.globalAlpha=1-q*q;line(()=>{c.moveTo(x-40,y-15);c.lineTo(x,y)},4,'#cfe9ff');estrella(x,y,8,'#fff',t*4);c.globalAlpha=1}}},
 {id:'fenix',n:'Fénix del alba',c:1700,draw(t,o){const w=sin(t*3.6),pl=(x,y,a,L,k)=>at(x,y,a,()=>{form(()=>{c.moveTo(-7,4);c.bezierCurveTo(-17,-L*.4,-13,-L*.8,3,-L);c.bezierCurveTo(16,-L*.7,15,-L*.3,7,4);c.closePath()},['#e23d3d','#ff7a2e','#ffb02e'][k],()=>{blob(()=>el(2,-L,14,L*.3),'#ffe58a');line(()=>{c.moveTo(0,4);c.quadraticCurveTo(-3,-L*.5,3,-L)},2,'#fff3b0')},2.8)});
  blob(()=>el(0,-84,124,112),luz(124,`rgba(255,190,70,${.55+w*.1})`,'rgba(255,120,60,0)',0,-84));at(0,-88,t*.25,()=>{for(let i=0;i<12;i++)at(0,0,i*PI/6,()=>blob(()=>{c.moveTo(-5,-70);c.lineTo(0,-108-sin(t*4+i*2)*7);c.lineTo(5,-70)},'#ffd98a88'))});
  for(const s of[-1,1]){for(let i=0;i<3;i++)pl(s*(18+i*9),-8,s*(2.15+i*.25+sin(t*2+i)*.06),58-i*7,i);at(s*40,-60,0,()=>{for(let i=0;i<6;i++)pl(0,0,.42+i*.26+w*.15*(1+i*.12),94-i*9,i%3);for(let i=0;i<4;i++)pl(-2,4,.5+i*.3+w*.12,50-i*4,2-i%3)},s,1)}
  lower('#e2503d','#b8332f','#ffd15c',t,()=>at(0,-28,t*.8,()=>{for(let i=0;i<8;i++)at(0,0,i*PI/4,()=>blob(()=>{c.moveTo(-3.5,-8);c.lineTo(0,-17);c.lineTo(3.5,-8)},'#e2503d'));blob(()=>el(0,0,8.5,8.5),'#fff3b0')}));
  lid(o,()=>{for(let i=0;i<5;i++)pl((i-2)*9,-70,(i-2)*.27+sin(t*3+i)*.09,58-Math.abs(i-2)*10,i%3);
   form(()=>{c.moveTo(0,-82);c.bezierCurveTo(54,-82,62,-34,50,4);c.quadraticCurveTo(0,20,-50,4);c.bezierCurveTo(-62,-34,-54,-82,0,-82)},'#ff7a3d',()=>{blob(()=>el(48,-34,24,60),'#e2503d');blob(()=>{c.moveTo(0,-34);c.bezierCurveTo(16,-70,54,-46,40,-14);c.quadraticCurveTo(0,18,-40,-14);c.bezierCurveTo(-54,-46,-16,-70,0,-34)},'#fff0c4')});
   for(const s of[-1,1]){eye(s*22,-34,8,'#7a2430',blinkAt(t,3.1));line(()=>{c.moveTo(s*32,-49);c.quadraticCurveTo(s*40,-46,s*44,-54)},3.4,'#e2503d');blob(()=>el(s*35,-17,8,5),'#ffb08a')}form(()=>{c.moveTo(-11,-22);c.quadraticCurveTo(0,-31,11,-22);c.quadraticCurveTo(5,-8,0,-3);c.quadraticCurveTo(-5,-8,-11,-22)},'#ffc93b',()=>blob(()=>el(8,-14,8,12),'#e59a1f'),3);
   form(()=>{c.moveTo(0,-76);c.lineTo(8,-64);c.lineTo(0,-52);c.lineTo(-8,-64);c.closePath()},'#7de0ff',()=>blob(()=>el(-3,-68,3,4),'#fff'),2.6)});
  for(let i=0;i<10;i++){const p=(t*.45+i/10)%1,x=(azar(i)-.5)*180+sin(t*2+i)*10;c.globalAlpha=1-p;estrella(x,-30-p*160,3+azar(i+5)*4,i%2?'#ffd93b':'#ff8a3d',t*2+i);c.globalAlpha=1}}}];
const packOf=id=>PACKS.find(p=>p.id==id)||PACKS[0];
let packO=0;
function scenePack(dt){const on=act&&act.n=='eat'&&!act.f.side&&act.t<.5;packO+=((on?1:0)-packO)*Math.min(1,dt*14)}
function drawPack(){if(!me)return;blob(()=>el(240,4,58,9),'#7d2f55');at(240,2,0,()=>packOf(me.mochila||'').draw(T,packO),.82)}

/* ---------- tienda ---------- */
$('packs').innerHTML=PACKS.map((p,i)=>`<li><b>${p.n}</b><button data-p="${i}"></button></li>`).join('');
const pinta=(p,i=0)=>t=>{c.setTransform(.84,0,0,.84,110,206);p.draw(t+i*.7,Math.max(0,sin(t*1.1+i*1.3)-.75)*3)};
[...$('packs').children].forEach((li,i)=>li.prepend(vivo(lienzo(220),pinta(PACKS[i],i))));
function shopUi(){const own=me.mochilas||[];for(const b of $('packs').querySelectorAll('button')){const p=PACKS[b.dataset.p],has=!p.id||own.includes(p.id),on=(me.mochila||'')==p.id;b.textContent=on?'En uso':has?'Usar':p.c+' monedas';b.disabled=on||!has&&me.monedas<p.c;b.className=on?'on':''}}
$('packs').onclick=async e=>{const b=e.target.closest('[data-p]');if(!b||b.disabled)return;const p=PACKS[b.dataset.p],has=!p.id||(me.mochilas||[]).includes(p.id);b.disabled=true;
 if(await call(has?'usar_mochila':'comprar_mochila',{p_mochila:p.id}))sfx(has?'feliz':'comprar'),say(has?`Ahora usas: ${p.n}`:`¡Nueva mochila! ${p.n}`);if(me)shopUi()};

/* ===== juegos.js ===== */
/* Minijuegos. Al empezar, el servidor sortea el lote de comida (take lo va sacando) y al final se cobra lo atrapado (claim).
   Todo lo que se atrapa se recibe. Si se corta internet, queda pendiente y se cobra al volver.
   Los de canvas usan un campo de 640 de alto con x=0 en el centro; V.w es el ancho jugable. */
const gcv=$('gcv'),gctx=gcv.getContext('2d'),V={w:400,vw:400,k:1,d:1};
let cur=null,view='menki';const held={};
const fitGame=()=>{const w=gcv.clientWidth,h=gcv.clientHeight;if(!w||!h)return;V.d=Math.min(devicePixelRatio||1,maxDPR);gcv.width=w*V.d;gcv.height=h*V.d;V.k=h/640;V.vw=w/V.k;const antes=V.w;V.w=Math.min(V.vw,760);
 /* si la pantalla gira o cambia de tamaño a media partida, todo se reacomoda al nuevo ancho */
 const q=V.w/antes;if(cur&&q!=1&&/galletas|nubes|pesca|lluvia|burbujas/.test(cur.id)){for(const l of[cur.br,cur.pl,cur.it,cur.bo,cur.pa])for(const o of l||[])o.x*=q;for(const o of cur.br||[])o.w=(o.w+8)*q-8;if(cur.x)cur.x*=q;if(cur.tx)cur.tx*=q}};
const gro=new ResizeObserver(fitGame);gro.observe(gcv);
let fx=[];
const pop=(x,y,t,n=6)=>{if(t&&Object.values(PW).some(p=>p[1]==t))sfx('poder');if(t)fx.push({t,x,y,vx:0,vy:-70,l:0,m:.9});for(let i=0;i<n&&fx.length<70;i++)fx.push({x,y,vx:(R()-.5)*260,vy:(R()-.7)*260,l:0,m:.5,r:3+R()*4})};
/* Poderes: cápsulas que aparecen de vez en cuando en los juegos de acción. */
const PW={iman:['#ff8d9c','¡Imán!'],reloj:['#8fd8ff','+5 s'],grande:['#ffd15c','¡Canasta gigante!'],escudo:['#a6e3b8','¡Escudo!'],rayo:['#ffe28a','¡Rayo!'],doble:['#d9b8ff','¡Más bolas!']};
const flechas=()=>(held.ArrowRight||0)-(held.ArrowLeft||0),pose=()=>Object.assign(P,POSE,{mouth:.35,lx:.3});
const pwTick=(g,dt,types)=>(g.pw=(g.pw??5)-dt)<0?(g.pw=6+R()*4,types[R()*types.length|0]):null;
function power(k,x,y){at(x,y,sin(T*5)*.12,()=>{form(()=>el(0,0,27,27),PW[k][0],()=>blob(()=>el(-9,-11,9,6,-.5),'#fff9'));
 if(k=='iman'){line(()=>{c.moveTo(-10,-11);c.lineTo(-10,2);c.arc(0,2,10,PI,0,true);c.lineTo(10,-11)},8,'#c22f45');for(const s of[-1,1])blob(()=>c.rect(s*10-4,-15,8,6),'#fff')}
 if(k=='reloj'){form(()=>el(0,0,14,14),'#fff',0,3);line(()=>{c.moveTo(0,-8);c.lineTo(0,0);c.lineTo(6,3)},3)}
 if(k=='grande')line(()=>{c.moveTo(-14,0);c.lineTo(14,0);c.moveTo(-7,-7);c.lineTo(-14,0);c.lineTo(-7,7);c.moveTo(7,-7);c.lineTo(14,0);c.lineTo(7,7)},5);
 if(k=='escudo')form(()=>{c.moveTo(0,-15);c.quadraticCurveTo(8,-10,13,-10);c.quadraticCurveTo(13,8,0,16);c.quadraticCurveTo(-13,8,-13,-10);c.quadraticCurveTo(-8,-10,0,-15)},'#3f9d64',0,3);
 if(k=='doble')for(const s of[-1,1])form(()=>el(s*7,s*4,9,9),'#ff6b57',0,3);
 if(k=='rayo')form(()=>{c.moveTo(3,-17);c.lineTo(-11,3);c.lineTo(-1,3);c.lineTo(-4,17);c.lineTo(11,-4);c.lineTo(1,-4);c.closePath()},'#ff9426',0,3)},1+sin(T*6)*.06)}
const PEND='menki-partida';
const take=()=>cur.sacadas<cur.lote.length?{i:cur.lote[cur.sacadas],k:cur.sacadas++}:null;
function win(f,x,y){if(!f)return;if(cur.got.length>=cur.tope){if(x!==undefined)pop(x,y,'Tope relax',0);return}
 const i=f.i;sfx('atrapar',{i});cur.got.push(f.k);cur.won[i]++;ls.set(PEND,JSON.stringify({p_partida:cur.partida,p_tomadas:cur.got}));
 const b=$('w'+i);b.textContent=cur.won[i];b.parentNode.classList.add('has');if(x!==undefined)pop(x,y,i>3?`¡${FOODS[i].n}!`:'+1')}
const prize=(n,x,y)=>{while(n--)win(take(),x,y)};
/* Devuelve true si quedó guardado y false si hay que reintentar más tarde. */
async function claim(p){try{const r=await rpc('cobrar',p);if(JSON.parse(ls.get(PEND)||'{}').p_partida==p.p_partida)ls.del(PEND);if(r.sesion===false)leave();else if(!r.error&&me)apply(r);return r}catch{return false}}
function claimOld(){try{const p=JSON.parse(ls.get(PEND));if(p)claim(p)}catch{}}
const ground=(y=600)=>{blob(()=>c.rect(-V.vw/2,y,V.vw,60),'#c9606a');blob(()=>c.rect(-V.vw/2,y+22,V.vw,40),'#b44e62')};
function basket(x,y){at(x,y,0,()=>{form(()=>{c.moveTo(-62,-26);c.lineTo(62,-26);c.quadraticCurveTo(54,28,36,32);c.lineTo(-36,32);c.quadraticCurveTo(-54,28,-62,-26)},'#d9934a',()=>{for(let i=-3;i<4;i++)line(()=>{c.moveTo(i*20,-30);c.lineTo(i*13,40)},4,'#a9622b')});form(()=>c.roundRect(-68,-36,136,16,8),'#f0b368')})}
/* Toca la canasta = atrapada: borde de la canasta dibujada contra el radio visible de la comida. */
const touches=(f,x,y,w=1)=>{const dx=Math.max(Math.abs(f.x-x)-68*w,0),dy=Math.max(y-36-f.y,f.y-y-32,0);return dx*dx+dy*dy<26*26};

const G={
 lluvia:{t:25,hint:'Mueve la canasta con el dedo, el ratón o las flechas. Todo lo que toque la canasta es tuyo. Busca los poderes: imán, canasta gigante y más tiempo.',
  init(g){g.x=0;g.it=[];g.sp=0;g.im=0;g.big=0;g.w=1},
  step(g,dt){g.im=Math.max(0,g.im-dt);g.big=Math.max(0,g.big-dt);g.w+=((g.big?1.55:1)-g.w)*Math.min(1,dt*8);const lim=V.w/2-68*g.w;const z=pwTick(g,dt,['iman','grande','reloj']);if(z&&g.t>2)g.it.push({pw:z,x:(R()*2-1)*(V.w/2-50),y:-40,v:250,r:0});
   g.x=clamp(g.x+((held.ArrowRight||0)-(held.ArrowLeft||0))*620*dt,-lim,lim);
   if((g.sp-=dt)<0&&g.t>1.6){g.sp=.7+R()*.45;const q=take();if(q)g.it.push({...q,x:(R()*2-1)*(V.w/2-40),y:-40,v:(230+R()*90)*(1+q.i*.06),r:R()*6})}
   for(let k=g.it.length;k--;){const f=g.it[k];f.y+=f.v*dt;f.r+=dt*2;if(g.im&&!f.pw&&f.y>120)f.x+=(g.x-f.x)*Math.min(1,dt*4.5);
    if(touches(f,g.x,566,g.w)){if(f.pw){pop(f.x,500,PW[f.pw][1]);if(f.pw=='iman')g.im=6;else if(f.pw=='grande')g.big=7;else g.t+=5}else win(f,f.x,510);g.it.splice(k,1)}else if(f.y>690)g.it.splice(k,1)}},
  draw(g){ground();for(const f of g.it){if(f.pw){power(f.pw,f.x,f.y);continue}if(f.i==5)blob(()=>el(f.x,f.y,42+sin(T*8)*4,42+sin(T*8)*4),'#fff3b0aa');food(f.i,f.x,f.y,58,f.r)}if(g.im)for(let i=0;i<3;i++){const q=(T*1.4+i/3)%1;c.globalAlpha=q;line(()=>el(g.x,520,230*(1-q),150*(1-q)),4,'#ff6f83');c.globalAlpha=1}at(g.x,566,0,()=>basket(0,0),g.w,1)},
  move(g,x){const l=V.w/2-68*g.w;g.x=clamp(x,-l,l)}},

 burbujas:{t:25,hint:'Revienta las burbujas con comida. Cada 5 seguidas sin fallar te llevas comida extra, y la dorada da 3 si la tocas tres veces. Las oscuras con púas te quitan 3 segundos.',
  init(g){g.it=[];g.sp=0;g.co=0;g.ct=0;g.or=6},
  step(g,dt){if((g.ct-=dt)<0)g.co=0;if((g.or-=dt)<0){g.or=8+R()*4;g.it.push({oro:3,i:4,r:50,x:(R()*2-1)*(V.w/2-60),y:700,v:95,o:R()*6})}if((g.sp-=dt)<0){g.sp=.6+R()*.3;const q=R()<.25?null:take(),bad=!q,i=bad?-1:q.i;g.it.push({i,k:q?.k,r:bad?38:46-i*3,x:(R()*2-1)*(V.w/2-55),y:690,v:105+R()*60+Math.max(i,0)*16,o:R()*6})}
   const z=pwTick(g,dt,['rayo','reloj']);if(z)g.it.push({pw:z,i:-1,r:36,x:(R()*2-1)*(V.w/2-55),y:690,v:150,o:R()*6});
   for(let k=g.it.length;k--;){const b=g.it[k];b.y-=b.v*dt;if(b.y<-60)g.it.splice(k,1)}},
  draw(g){for(const b of g.it){const x=b.x+sin(T*2+b.o)*10,r=b.r;if(b.pw){power(b.pw,x,b.y);continue}if(b.oro){blob(()=>el(x,b.y,r+12+sin(T*6)*4,r+12+sin(T*6)*4),'#fff3b088');form(()=>el(x,b.y,r,r),'#ffd15c',()=>{blob(()=>el(x+14,b.y+16,r,r),'#f0a92e');blob(()=>el(x-18,b.y-20,14,9,-.6),'#fff')});estrella(x,b.y,22,'#fff',T);txt(b.oro,x,b.y+9,26);continue}
   if(b.i<0){for(let i=0;i<9;i++)at(x,b.y,i*PI/4.5+T,()=>blob(()=>{c.moveTo(-9,-r+4);c.lineTo(0,-r-13);c.lineTo(9,-r+4)},C.bs));form(()=>el(x,b.y,r,r),C.bk);line(()=>{c.moveTo(x-16,b.y-10);c.lineTo(x-5,b.y-4);c.moveTo(x+16,b.y-10);c.lineTo(x+5,b.y-4);c.moveTo(x-10,b.y+14);c.quadraticCurveTo(x,b.y+5,x+10,b.y+14)},4,'#fff')}
   else{blob(()=>el(x,b.y,r,r),'#d9d5ffaa');food(b.i,x,b.y,r*1.25,0);line(()=>el(x,b.y,r,r),3,'#7b78d8');blob(()=>el(x-r*.45,b.y-r*.5,r*.26,r*.15,-.6),'#fff')}}},
  tap(g,x,y){let best=-1,bd=1e9;g.it.forEach((b,k)=>{const d=Math.hypot(b.x+sin(T*2+b.o)*10-x,b.y-y);if(d<b.r+12&&d<bd){bd=d;best=k}});
   if(best<0)return;if(g.it[best].oro>1){const b=g.it[best];b.oro--;b.r-=6;b.y+=26;sfx('rebote');return pop(b.x,b.y,'',8)}const b=g.it.splice(best,1)[0];if(b.oro){prize(3,b.x,b.y);return pop(b.x,b.y-40,'¡Burbuja dorada!',14)}if(b.pw){pop(b.x,b.y,PW[b.pw][1]);if(b.pw=='reloj')g.t+=5;else g.it=g.it.filter(q=>{if(q.pw||q.y>640)return true;if(q.oro)prize(3,q.x,q.y);else if(q.i>=0)win(q,q.x,q.y);else pop(q.x,q.y,'');return false});return}if(b.i<0){g.t-=3;sfx('malo');g.co=0;pop(b.x,b.y,'-3 s')}else{win(b,b.x,b.y);g.ct=1.8;if(++g.co%5==0){prize(1);pop(b.x,b.y-44,`¡Combo de ${g.co}! +1`,12)}}}},

 vuelo:{t:60,hint:'Toca la pantalla o pulsa espacio para aletear. Recoge comida y no choques. Empiezas con un escudo que te salva de un golpe, y cada 5 columnas te llevas 2 comidas extra.',
  init(g){pose();g.y=280;g.vy=-250;g.it=[];g.pi=[];g.sp=1;g.f=0;g.n=0;g.sh=1;g.inv=0;g.pw=7;g.im=0;g.ok=0},
  step(g,dt){const s=185+(60-g.t)*1.6,X=-V.w*.24;g.vy+=1250*dt;g.y+=g.vy*dt;g.f=Math.max(0,g.f-dt*3);
   if((g.sp-=dt)<0){g.sp=330/s;g.n++;const gap=Math.max(185,240-g.n*3),y=130+R()*(470-gap/2-70),x=V.vw/2+60;g.pi.push({x,y:clamp(y,gap/2+40,560-gap/2),h:gap/2});const q=g.pi[g.pi.length-1];const add=(x,y)=>{const f=take();if(f)g.it.push({...f,x,y})};add(x,q.y+(R()-.5)*60);if(R()<.6)add(x+165,150+R()*300)}
   g.im=Math.max(0,g.im-dt);for(const p of g.pi)if(!p.ok&&p.x<X-50){p.ok=1;if(++g.ok%5==0){prize(2,X,g.y);pop(X+40,g.y-60,`¡${g.ok} columnas! +2`,10)}}
   const z=pwTick(g,dt,g.sh?['iman']:['escudo','iman']);if(z)g.it.push({pw:z,x:V.vw/2+165,y:180+R()*240});g.inv=Math.max(0,g.inv-dt);
   for(const p of g.pi)p.x-=s*dt;if(g.pi[0]?.x<-V.vw/2-60)g.pi.shift();
   for(let k=g.it.length;k--;){const f=g.it[k];f.x-=s*dt;if(g.im&&!f.pw&&Math.hypot(f.x-X,f.y-g.y)<260){f.x+=(X-f.x)*Math.min(1,dt*6);f.y+=(g.y-f.y)*Math.min(1,dt*6)}if(Math.hypot(f.x-X,f.y-g.y)<62){if(f.pw){if(f.pw=='iman')g.im=7;else g.sh=1;pop(f.x,f.y,PW[f.pw][1])}else win(f,f.x,f.y);g.it.splice(k,1)}else if(f.x<-V.vw/2-50)g.it.splice(k,1)}
   const hit=g.pi.some(p=>{const dx=Math.max(Math.abs(p.x-X)-36,0),dy=Math.max(p.h-Math.abs(g.y-p.y),0);return Math.hypot(dx,dy)<29});
   if(hit&&!g.inv||g.y>572||g.y<-60){if(g.sh){g.sh=0;g.inv=1.8;g.y=clamp(g.y,60,500);g.vy=-420;pop(X,g.y,'¡Te salvó el escudo!')}else finish(g.y>572?'Menki aterrizó de panza.':'¡Choque! Menki está bien.')}},
  draw(g){for(const p of g.pi)for(const s of[-1,1]){const y0=p.y+s*p.h,far=s<0?-20:620;form(()=>c.rect(p.x-32,Math.min(y0,far),64,Math.abs(far-y0)),'#e98573',()=>blob(()=>c.rect(p.x+8,-20,40,680),'#c9606a'));form(()=>c.roundRect(p.x-40,s<0?y0-24:y0,80,24,8),'#ffd9a8')}
   ground();for(const f of g.it)f.pw?power(f.pw,f.x,f.y):food(f.i,f.x,f.y+sin(T*4+f.x*.02)*4,50,0);
   if(g.im)line(()=>el(-V.w*.24,g.y,80+sin(T*9)*7,80+sin(T*9)*7),3,'#ff6f83');if(g.sh||g.inv&&(T*10|0)%2)line(()=>el(-V.w*.24,g.y,58,52),5,'#3f9d64');
   P.ear=.9-g.f*1.5;carita(-V.w*.24,g.y,clamp(g.vy/1500,-.3,.5),.34)},
  tap(g){sfx('aletear');g.vy=-430;g.f=1}},

 torre:{t:60,hint:'Toca o pulsa espacio para soltar cada capa. Cada capa da comida, cada 5 pisos hay premio extra y con 3 perfectas seguidas ganas más y la torre se ensancha.',
  init(g){g.st=[{x:0,w:Math.min(210,V.w*.55),c:0}];g.a=0;g.cam=0;g.cut=[]},
  step(g,dt){g.a+=dt*(1.7+g.st.length*.07);g.cam+=((Math.max(0,g.st.length-8)*34)-g.cam)*Math.min(1,dt*6);for(const q of g.cut){q.vy+=1200*dt;q.y+=q.vy*dt;q.r+=dt*3}g.cut=g.cut.filter(q=>q.y<800)},
  pos:g=>sin(g.a)*Math.min(V.w/2-60,230),
  slab(x,y,w,i,r=0){const k=[['#e5a35a','#bd7434'],['#6cb04a','#4a8a33'],['#ffd15c','#e0a52e'],['#a5532c','#7b3a1e'],['#ee5a48','#c23a30']][i%5];at(x,y,r,()=>form(()=>c.roundRect(-w/2,-16,w,32,Math.min(12,w/2)),k[0],()=>blob(()=>c.rect(-w/2,5,w,14),k[1])))},
  draw(g){const Y=i=>575-i*34+g.cam;ground(592+g.cam);g.st.forEach((s,i)=>Y(i)<680&&this.slab(s.x,Y(i),s.w,s.c));for(const q of g.cut)this.slab(q.x,q.y+g.cam,q.w,q.c,q.r);const p=g.st[g.st.length-1];this.slab(this.pos(g),Y(g.st.length)-26,p.w,g.st.length)},
  tap(g){const p=g.st[g.st.length-1],n=g.st.length;let x=this.pos(g);const d=x-p.x,y=575-n*34;
   if(Math.abs(d)>=p.w-6){g.cut.push({x,y,w:p.w,c:n,vy:0,r:0});return finish(`Tu torre llegó a ${n-1} ${n==2?'capa':'capas'}.`)}
   if(Math.abs(d)<9){g.per=(g.per||0)+1;const wide=g.per%3==0;g.st.push({x:p.x,w:wide?Math.min(p.w+36,Math.min(210,V.w*.55)):p.w,c:n});if(wide)pop(p.x,y+g.cam-105,'¡Más ancha! +1');prize(wide?2:1,p.x,y+g.cam-30);pop(p.x,y+g.cam-70,'¡Perfecto!',0)}
   else{g.per=0;const w=p.w-Math.abs(d);g.cut.push({x:x+Math.sign(d)*w/2,y,w:Math.abs(d),c:n,vy:0,r:0});g.st.push({x:p.x+d/2,w,c:n});prize(1,p.x,y+g.cam-30)}if(n%5==0){prize(2,p.x,y+g.cam-30);pop(p.x,y+g.cam-140,`¡Piso ${n}! +2`,14)}}},

 pesca:{t:45,hint:'Mueve la barca y toca (o pulsa espacio) para lanzar el anzuelo. Puedes moverlo mientras baja: engancha hasta 3 comidas por lance. Lo más raro nada en el fondo. Las medusas quitan 3 segundos.',
  init(g){g.x=g.tx=0;g.hy=205;g.st=0;g.c=[];g.it=[];g.sp=0;g.im=0;g.inv=0;pose()},
  step(g,dt){const l=V.w/2-60;g.im=Math.max(0,g.im-dt);g.inv=Math.max(0,g.inv-dt);g.tx=clamp(g.tx+flechas()*520*dt,-l,l);g.x+=(g.tx-g.x)*Math.min(1,dt*7);
   if((g.sp-=dt)<0){g.sp=.5+R()*.3;const d=R()<.5?-1:1,q=R()<.2?null:take(),i=q?q.i:-1;g.it.push({...q,i,x:-d*(V.w/2+50),y:q?clamp(262+i*52+R()*110,262,565):300+R()*240,v:d*(55+R()*55+Math.max(i,0)*12),o:R()*6})}
   const z=pwTick(g,dt,['iman','reloj']);if(z)g.it.push({pw:z,i:-1,x:-(V.w/2+50),y:280+R()*220,v:95,o:0});
   if(g.st==1){g.hy+=430*dt;if(g.hy>590)g.st=2}else if(g.st==2&&(g.hy-=600*dt)<=205){g.hy=205;g.st=0;if(g.c.length==3)pop(g.x,150,'¡Lance completo!');g.c=[]}
   for(let k=g.it.length;k--;){const f=g.it[k],r=f.pw||f.i<0?36:g.im?95:40;f.x+=f.v*dt;if(Math.abs(f.x)>V.w/2+70){g.it.splice(k,1);continue}
    if(!g.st||Math.hypot(f.x-g.x,f.y-g.hy)>r)continue;
    if(f.pw){pop(f.x,f.y,PW[f.pw][1]);if(f.pw=='reloj')g.t+=5;else g.im=8;g.it.splice(k,1)}
    else if(f.i<0){if(!g.inv){g.inv=1;g.t-=3;g.st=2;sfx('malo');pop(f.x,f.y,'-3 s')}}
    else if(g.c.length<3){win(f,f.x,f.y);g.c.push(f.i);g.it.splice(k,1);if(g.c.length==3)g.st=2}}},
  draw(g){const L=V.vw/2,ola=(y,f,a,v)=>blob(()=>{c.moveTo(-L,y);for(let x=-L;x<=L+20;x+=20)c.lineTo(x,y+sin(x*.03+T*v)*a);c.lineTo(L,660);c.lineTo(-L,660)},f);
   ola(186,'#8fdcf0',5,2);ola(300,'#69c3e2',6,1.3);ola(430,'#4aa5cf',6,1);ola(560,'#3580b0',5,.8);blob(()=>c.rect(-L,612,L*2,40),'#e8c98f');for(let i=0;i<6;i++){const x=-L+(i+.5)*L/3;line(()=>{c.moveTo(x,622);c.bezierCurveTo(x+sin(T+i)*14,590,x-sin(T+i)*14,560,x+sin(T+i)*16,530)},9,'#2f8f74')}
   for(const f of g.it){const y=f.y+sin(T*2.4+f.o)*6;if(f.pw){power(f.pw,f.x,y);continue}
    if(f.i<0){for(let i=-1;i<2;i++)line(()=>{c.moveTo(f.x+i*13,y+6);c.quadraticCurveTo(f.x+i*13+sin(T*5+i)*9,y+22,f.x+i*13,y+40)},5,'#c2417c');form(()=>{c.moveTo(f.x-30,y+8);c.bezierCurveTo(f.x-30,y-38,f.x+30,y-38,f.x+30,y+8);c.quadraticCurveTo(f.x,y+18,f.x-30,y+8)},'#ff8fc0');for(const s of[-1,1])blob(()=>el(f.x+s*9,y-6,3.5,4.5),C.ln);continue}
    if(f.i>3)blob(()=>el(f.x,y,40+sin(T*8)*4,40+sin(T*8)*4),'#fff3b0aa');const s=Math.sign(f.v);form(()=>{c.moveTo(f.x-s*20,y);c.lineTo(f.x-s*42,y-14+sin(T*10)*4);c.lineTo(f.x-s*42,y+14+sin(T*10)*4);c.closePath()},'#fff3df',0,3);food(f.i,f.x,y,50,0)}
   line(()=>{c.moveTo(g.x+46,128);c.lineTo(g.x+46,140);c.quadraticCurveTo(g.x+46,170,g.x,200);c.lineTo(g.x,g.hy-12)},2.6,'#fff');if(g.im)line(()=>el(g.x,g.hy,85+sin(T*9)*7,85+sin(T*9)*7),3,'#ff6f83');line(()=>{c.moveTo(g.x,g.hy-14);c.lineTo(g.x,g.hy+4);c.arc(g.x-9,g.hy+4,9,0,PI*.9)},8);line(()=>{c.moveTo(g.x,g.hy-14);c.lineTo(g.x,g.hy+4);c.arc(g.x-9,g.hy+4,9,0,PI*.9)},4,'#e6ebf7');g.c.forEach((i,k)=>food(i,g.x+(k-1)*24,g.hy+16,40,(k-1)*.3));
   at(g.x,176+sin(T*2)*3,sin(T*1.6)*.03,()=>{carita(-14,-62,0,.36);line(()=>{c.moveTo(18,-20);c.lineTo(46,-50)},7);line(()=>{c.moveTo(18,-20);c.lineTo(46,-50)},3,'#c98a4b');form(()=>{c.moveTo(-72,-26);c.lineTo(72,-26);c.quadraticCurveTo(58,20,34,20);c.lineTo(-34,20);c.quadraticCurveTo(-58,20,-72,-26)},'#e2604a',()=>blob(()=>c.rect(-90,-8,180,11),'#fff3df'))})},
  move(g,x){g.tx=clamp(x,60-V.w/2,V.w/2-60)},tap(g){if(!g.st){g.st=1;sfx('lanzar')}}},

 galletas:{t:75,hint:'Mueve la barra para que la bola no caiga. Cada galleta rota te da comida y las cubiertas de chocolate dan 2, pero aguantan dos golpes. Tienes 3 vidas y caen poderes.',
  init(g){g.x=0;g.v=3;g.w=1;g.big=0;g.esc=0;g.pa=[];g.bo=[this.bola(g)];this.muro(g)},
  bola:g=>({x:g.x,y:556,vx:0,vy:0,p:.8}),
  muro(g){const n=clamp(V.w/84|0,4,8),a=(V.w-16)/n;g.br=[];for(let r=0;r<5;r++)for(let k=0;k<n;k++)g.br.push({x:-V.w/2+8+a*(k+.5),y:78+r*42,w:a-8,h:34,v:R()<.22?2:1,m:0,c:r})},
  step(g,dt){g.big=Math.max(0,g.big-dt);g.w+=((g.big?1.6:1)-g.w)*Math.min(1,dt*8);const h=58*g.w,l=V.w/2-h;g.x=clamp(g.x+flechas()*640*dt,-l,l);const S=Math.min(560,390+(75-g.t)*3);
   for(const f of g.pa){f.y+=190*dt;if(Math.abs(f.x-g.x)<h+24&&Math.abs(f.y-580)<30){f.y=999;pop(f.x,540,PW[f.pw][1]);if(f.pw=='grande')g.big=10;if(f.pw=='reloj')g.t+=5;if(f.pw=='escudo')g.esc=1;if(f.pw=='doble')for(const s of[-1,1])g.bo.push({x:g.x,y:550,vx:s*S*.5,vy:-S*.86,p:0})}}g.pa=g.pa.filter(f=>f.y<680);
   for(const b of g.bo){if(b.p>0){b.p-=dt;b.x=g.x;if(b.p<=0){b.vx=S*.35;b.vy=-S*.93}continue}
    const q=S/Math.hypot(b.vx,b.vy);b.vx*=q;b.vy*=q;b.x+=b.vx*dt;b.y+=b.vy*dt;const B=V.w/2-13;if(Math.abs(b.x)>B){b.x=clamp(b.x,-B,B);b.vx*=-1}if(b.y<15){b.y=15;b.vy=Math.abs(b.vy)}
    if(b.vy>0&&b.y>556&&b.y<592&&Math.abs(b.x-g.x)<h+12){const a=clamp((b.x-g.x)/h,-1,1)*1.05;b.vx=sin(a)*S;b.vy=-Math.cos(a)*S;b.y=556;sfx('rebote')}
    if(g.esc&&b.y>612){g.esc=0;b.y=606;b.vy=-Math.abs(b.vy);pop(b.x,590,'¡Te salvó el escudo!')}
    for(const k of g.br){const dx=b.x-clamp(b.x,k.x-k.w/2,k.x+k.w/2),dy=b.y-clamp(b.y,k.y-k.h/2,k.y+k.h/2);if(dx*dx+dy*dy>13*13)continue;
     if(Math.abs(dx)>Math.abs(dy))b.vx=Math.abs(b.vx)*(Math.sign(dx)||1);else b.vy=Math.abs(b.vy)*(Math.sign(dy)||(b.vy>0?-1:1));
     if(k.v>1){k.v=1;k.m=1;sfx('rebote');pop(k.x,k.y,'',4)}else{k.v=0;prize(k.m?2:1,k.x,k.y);if(R()<.13&&g.pa.length<2)g.pa.push({x:k.x,y:k.y,pw:['grande','reloj','escudo','doble'][R()*4|0]})}break}
    g.br=g.br.filter(k=>k.v)}
   if(!g.br.length){pop(0,300,'¡Bandeja nueva! +3');prize(3);this.muro(g);g.bo=[this.bola(g)]}
   g.bo=g.bo.filter(b=>b.y<670);if(!g.bo.length){sfx('malo');if(--g.v<1)return finish('Se cayeron todas las bolas.');g.bo=[this.bola(g)]}},
  draw(g){for(const k of g.br)at(k.x,k.y,0,()=>{form(()=>c.roundRect(-k.w/2,-k.h/2,k.w,k.h,11),k.m?'#c98a4b':['#f2b56b','#ffd08a','#ff9db8','#b9dd8c','#a9d8f2'][k.c],()=>{blob(()=>c.rect(-k.w/2,k.h/2-9,k.w,9),'#8a4a2a44');if(k.v>1)blob(()=>{c.moveTo(-60,-20);c.lineTo(60,-20);c.lineTo(60,3);for(let i=3;i>-4;i--)c.quadraticCurveTo(i*16+8,i%2?15:9,i*16,3);c.lineTo(-60,-20)},'#6b3a24');for(let i=0;i<4;i++)blob(()=>el((azar(k.x+i)-.5)*k.w*.76,(azar(k.y+i*3)-.5)*18,3,3),k.v>1?'#ff9db8':'#6b3a24')},3);if(k.m)line(()=>{c.moveTo(-8,-17);c.lineTo(2,-4);c.lineTo(-5,4);c.lineTo(6,17)},3)});
   if(g.esc)line(()=>{c.moveTo(-V.w/2,616);c.lineTo(V.w/2,616)},6,'#3f9d64');for(const f of g.pa)power(f.pw,f.x,f.y);
   at(g.x,580,0,()=>{form(()=>c.roundRect(-58,-13,116,26,13),'#8094e6',()=>blob(()=>c.rect(-60,3,120,14),'#6072c9'));for(const s of[-1,1])form(()=>c.roundRect(s*47-11,-13,22,26,10),'#fff3df',0,3)},g.w,1);
   for(const b of g.bo)form(()=>el(b.x,b.y,13,13),'#ff6b57',()=>blob(()=>el(b.x-4,b.y-5,4,3),'#fff'),3);
   for(let i=0;i<g.v;i++)at(-V.w/2+24+i*30,32,0,()=>form(()=>{c.moveTo(0,9);c.bezierCurveTo(-18,-4,-9,-15,0,-6);c.bezierCurveTo(9,-15,18,-4,0,9)},'#f0506e',0,2.6),1.2)},
  move(g,x){const l=V.w/2-58*g.w;g.x=clamp(x,-l,l)}},

 nubes:{t:60,hint:'Menki salta solo: muévelo a los lados con el dedo, el ratón o las flechas para subir de nube en nube y recoger comida. Las grises se deshacen y las amarillas te lanzan muy alto.',
  init(g){g.x=g.tx=0;g.y=520;g.vy=-780;g.cam=0;g.pl=[{x:0,y:580,k:0,w:90,o:0}];g.it=[];g.top=580;g.sh=1;g.im=0;g.max=0;pose()},
  step(g,dt){const L=V.w/2;g.im=Math.max(0,g.im-dt);g.tx=clamp(g.tx+flechas()*560*dt,30-L,L-30);g.x+=(g.tx-g.x)*Math.min(1,dt*9);const y0=g.y;g.vy+=1350*dt;g.y+=g.vy*dt;
   while(g.top>g.cam-120){const alto=-g.top/100,ant=g.pl[g.pl.length-1]?.x??0;g.top-=88+R()*Math.min(62,24+alto*.9);const k=R()<.12?2:R()<Math.min(.3,alto*.008)?1:R()<.22?3:0,x=clamp(ant+(R()*2-1)*Math.min(V.w*.6,300),60-L,L-60);g.pl.push({x,y:g.top,k,w:78,o:R()*6});
    if(R()<.62){const f=take();if(f)g.it.push({...f,x:clamp(x+(R()-.5)*90,40-L,L-40),y:g.top-52-R()*30})}if(!g.pwy||g.top<g.pwy){if(g.pwy)g.it.push({pw:R()<.5?'iman':'reloj',x,y:g.top-60});g.pwy=g.top-1700}}
   for(const p of g.pl){if(p.k==3)p.x=clamp(p.x+sin(T*1.6+p.o)*70*dt,60-L,L-60);if(g.vy>0&&!p.f&&y0+34<=p.y+6&&g.y+34>=p.y-6&&Math.abs(g.x-p.x)<p.w/2+20){g.y=p.y-34;g.vy=p.k==2?-1250:-780;p.t=T;sfx('aletear');if(p.k==1)p.f=1}}
   for(let k=g.it.length;k--;){const f=g.it[k],d=Math.hypot(f.x-g.x,f.y-g.y);if(g.im&&!f.pw&&d<240){f.x+=(g.x-f.x)*Math.min(1,dt*6);f.y+=(g.y-f.y)*Math.min(1,dt*6)}
    if(d<58){if(f.pw){pop(f.x,f.y-g.cam,PW[f.pw][1]);if(f.pw=='reloj')g.t+=5;else g.im=8}else win(f,f.x,f.y-g.cam);g.it.splice(k,1)}else if(f.y>g.cam+700)g.it.splice(k,1)}
   g.cam=Math.min(g.cam,g.y-290);g.pl=g.pl.filter(p=>p.y<g.cam+690&&!(p.f&&T-p.t>.35));const m=Math.floor(-g.cam/1000);if(m>g.max){g.max=m;prize(2,0,250);pop(0,210,`¡${m*100} metros!`,0)}
   if(g.y-g.cam>680){if(g.sh){g.sh=0;g.y=g.cam+640;g.vy=-1300;pop(g.x,560,'¡Te salvó el escudo!')}else finish(`Subiste ${Math.max(0,Math.round(-g.cam/10))} metros.`)}},
  draw(g){for(let i=0;i<9;i++){const y=((i*97-g.cam*.25)%720+720)%720-40;c.globalAlpha=.5;estrella(-V.vw/2+azar(i)*V.vw,y,6+i%3*3,'#fff',T*.4+i);c.globalAlpha=1}
   for(const p of g.pl){const y=p.y-g.cam,q=p.t&&T-p.t<.25?1-(T-p.t)/.25:0,f=['#fff','#c9cbdc','#ffe28a','#cdeeff'][p.k];c.globalAlpha=p.f?1-(T-p.t)/.35:1;at(p.x,y+q*9,0,()=>{form(()=>{c.moveTo(-42,12);c.bezierCurveTo(-62,10,-56,-14,-36,-11);c.bezierCurveTo(-28,-28,-4,-26,2,-14);c.bezierCurveTo(14,-28,36,-22,36,-9);c.bezierCurveTo(58,-12,60,10,42,12);c.closePath()},f,()=>blob(()=>el(0,16,60,10),'#29235a18'),3);if(p.k==2)line(()=>{c.moveTo(-10,-2);c.lineTo(0,-11);c.lineTo(10,-2)},4,'#c78322')},1+q*.15,1-q*.25);c.globalAlpha=1}
   for(const f of g.it){const y=f.y-g.cam;if(f.pw)power(f.pw,f.x,y);else{if(f.i>3)blob(()=>el(f.x,y,36+sin(T*8)*4,36+sin(T*8)*4),'#fff3b0');food(f.i,f.x,y+sin(T*3+f.x)*3,46,0)}}
   if(g.im)line(()=>el(g.x,g.y-g.cam,70+sin(T*9)*6,70+sin(T*9)*6),3,'#ff6f83');if(g.sh)line(()=>el(g.x,g.y-g.cam-4,50,46),4,'#3f9d64aa');P.ear=g.vy<0?.9:.1;carita(g.x,g.y-g.cam,clamp((g.tx-g.x)/400,-.3,.3),.33)},
  move(g,x){g.tx=clamp(x,30-V.w/2,V.w/2-30)}},

 memoria:{t:60,dom:1,hint:'Al empezar verás todas las cartas un momento. Cada pareja da 2 comidas, y 3 si aciertas varias seguidas. Al completar la mesa ganas 3 más, 12 segundos y cartas nuevas.',
  init(g){g.ra=0;g.me=0;this.mesa(g)},
  mesa(g){const d=[0,1,2,3,4,5,0,1,2,3,4,5];for(let i=11;i;i--){const j=R()*(i+1)|0;[d[i],d[j]]=[d[j],d[i]]}g.open=[];g.ok=0;
   $('board').className='mem';$('board').innerHTML=d.map((_,i)=>`<button aria-label="Carta ${i+1}"><span></span></button>`).join('');
   g.peek=()=>{const B=[...$('board').children];g.lock=1;B.forEach((b,i)=>{b.classList.add('up');b.firstChild.innerHTML=FOODS[d[i]].svg});setTimeout(()=>{g.lock=0;B.forEach(b=>{b.classList.remove('up');b.firstChild.innerHTML=''})},1600)};
   [...$('board').children].forEach((b,i)=>b.onclick=()=>{if(cur!==g||!g.on||g.lock||b.classList.contains('up'))return;b.classList.add('up');b.firstChild.innerHTML=FOODS[d[i]].svg;b.setAttribute('aria-label',FOODS[d[i]].n);g.open.push([b,d[i],i]);
    if(g.open.length<2)return;const[p,q]=g.open;g.open=[];
    if(p[1]==q[1]){p[0].classList.add('ok');b.classList.add('ok');prize(++g.ra>1?3:2);if(++g.ok==6){prize(3);g.t+=12;g.me++;g.lock=1;sfx('poder');setTimeout(()=>{if(cur===g&&g.on){this.mesa(g);g.peek()}},700)}}
    else{g.ra=0;g.lock=1;setTimeout(()=>{g.lock=0;for(const z of[p,q]){z[0].classList.remove('up');z[0].firstChild.innerHTML='';z[0].setAttribute('aria-label',`Carta ${z[2]+1}`)}},650)}})},begin(g){g.peek()}},

 receta:{t:99,dom:1,free:1,hint:'Mira el orden en que se iluminan los ingredientes y repítelo. Cada ronda añade uno más y te da 2 comidas, y desde la cuarta, 3. Tienes una segunda oportunidad.',
  init(g){g.q=[];g.life=1;$('board').className='rec';$('board').innerHTML=`<p id="rl" role="status"></p>`+[0,1,2,3].map(i=>`<button aria-label="${FOODS[i].n}">${FOODS[i].svg}</button>`).join('');
   g.b=[...$('board').querySelectorAll('button')];const lit=(i,ms)=>{g.b[i].classList.add('lit');setTimeout(()=>g.b[i].classList.remove('lit'),ms)};
   g.next=again=>{if(cur!==g||!g.on)return;if(again!==true)g.q.push(R()*4|0);g.i=0;g.lock=1;$('rl').textContent=`Ronda ${g.q.length}: observa`;const v=Math.max(330,620-g.q.length*30);
    g.q.forEach((i,k)=>setTimeout(()=>cur===g&&g.on&&lit(i,v*.65),500+k*v));setTimeout(()=>{if(cur===g&&g.on){g.lock=0;$('rl').textContent='Tu turno'}},500+g.q.length*v)};
   g.b.forEach((b,i)=>b.onclick=()=>{if(cur!==g||!g.on||g.lock)return;lit(i,180);
    if(g.q[g.i]!=i&&g.life){g.life=0;g.lock=1;sfx('malo');$('rl').textContent='¡Casi! Mira otra vez';setTimeout(()=>g.next(true),900);return}
    if(g.q[g.i]!=i)return finish(`Era ${FOODS[g.q[g.i]].n.toLowerCase()}. Completaste ${g.q.length-1} ${g.q.length==2?'ronda':'rondas'}.`);
    if(++g.i==g.q.length){prize(g.q.length>3?3:2);if(g.q.length==10)return finish('¡Receta perfecta! 10 rondas.');g.lock=1;$('rl').textContent='¡Bien!';setTimeout(g.next,600)}})},
  begin(g){g.next()}}};

const ic=(i,x,y,s,r=0)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s}) translate(-32 -32)">${FOODS[i].s}</g>`;
const bub=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#d9d5ff" fill-opacity=".6" stroke="#7b78d8" stroke-width="2"/>`;
const slab=(x,y,w,f)=>`<rect x="${x}" y="${y}" width="${w}" height="15" rx="6" fill="${f}" stroke="#2b2a63" stroke-width="2.5"/>`;
const nub=(x,y,f)=>`<path transform="translate(${x} ${y})" d="M-26 8C-38 7-35-9-23-7-18-18-3-16 1-9 9-18 23-14 23-5 37-7 38 7 26 8z" fill="${f}" stroke="#2b2a63" stroke-width="2.5"/>`;
const LIST=[
 ['lluvia','Lluvia de comida','Atrapa todo lo que cae','#ffc9a3',ic(0,38,30,.5,-15)+ic(2,85,22,.5,20)+ic(5,142,34,.55)+ic(1,170,16,.4)+`<path d="M58 72h84q-6 34-20 36H78q-14-2-20-36z" fill="#d9934a" stroke="#2b2a63" stroke-width="3"/><rect x="52" y="64" width="96" height="12" rx="6" fill="#f0b368" stroke="#2b2a63" stroke-width="3"/>`],
 ['burbujas','Burbujas de Menki','Revienta y evita las púas','#bfe6f5',bub(50,60,32)+ic(3,50,60,.62)+bub(118,40,25)+ic(0,118,40,.5)+bub(158,82,20)+ic(4,158,82,.42)],
 ['vuelo','Vuelo de Menki','Aletea entre las columnas','#ffe2a6',`<g fill="#e98573" stroke="#2b2a63" stroke-width="3"><path d="M118-5h30v38h-30zM118 86h30v40h-30z"/><rect x="112" y="28" width="42" height="12" rx="5" fill="#ffd9a8"/><rect x="112" y="80" width="42" height="12" rx="5" fill="#ffd9a8"/></g><g stroke="#2b2a63" stroke-width="2.5"><path d="M38 44Q8 40 8 14q28 4 38 24zM72 44q30-4 30-30-28 4-38 24z" fill="#413a5c"/><path d="M40 46Q20 40 22 24q16 4 24 16zM70 46q20-6 18-22-16 4-24 16z" fill="#3aa3dd"/><ellipse cx="55" cy="62" rx="29" ry="25" fill="#8094e6"/></g><path d="M31 66q2-22 14-18 7 2 10 9 3-7 10-9 12-4 14 18-5 18-24 19-19-1-24-19z" fill="#fff"/><circle cx="45" cy="61" r="4.5" fill="#3a2130"/><circle cx="65" cy="61" r="4.5" fill="#3a2130"/><path d="M49 71q6 9 12 0z" fill="#97304f"/>`+ic(1,172,58,.45)],
 ['torre','Torre de sándwich','Suelta cada capa a tiempo','#ffd0cf',slab(56,93,88,'#e5a35a')+slab(58,78,82,'#6cb04a')+slab(62,63,78,'#ffd15c')+slab(62,48,70,'#a5532c')+slab(66,33,66,'#ee5a48')+slab(98,8,66,'#e5a35a')],
 ['pesca','Pesca en el lago','Lanza el anzuelo y engancha 3','#ffe2a6',`<path d="M0 40q25-8 50 0t50 0 50 0 50 0v80H0z" fill="#69c3e2"/><path d="M0 84q25-6 50 0t50 0 50 0 50 0v40H0z" fill="#3580b0"/><path d="M62 26h76q-6 24-20 24H82q-14 0-20-24z" fill="#e2604a" stroke="#2b2a63" stroke-width="3"/><path d="M124 26l16-18v66q-1 9-9 8" fill="none" stroke="#2b2a63" stroke-width="3" stroke-linecap="round"/>`+ic(0,134,92,.42)+ic(3,46,72,.46)+ic(4,174,70,.4)],
 ['galletas','Rompe galletas','Rebota la bola y no la dejes caer','#ffd9e6',[0,1,2,3,4,5,6,7].map(i=>`<rect x="${12+i%4*45}" y="${12+(i>>2)*24}" width="40" height="19" rx="7" fill="${['#f2b56b','#ff9db8','#b9dd8c','#a9d8f2'][(i+(i>>2))%4]}" stroke="#2b2a63" stroke-width="2.5"/>`).join('')+`<circle cx="118" cy="74" r="8" fill="#ff6b57" stroke="#2b2a63" stroke-width="2.5"/><rect x="62" y="94" width="72" height="13" rx="6.5" fill="#8094e6" stroke="#2b2a63" stroke-width="2.5"/>`+ic(2,48,78,.4)],
 ['nubes','Salta nubes','Sube lo más alto que puedas','#cfe3ff',nub(48,94,'#fff')+nub(112,68,'#ffe28a')+nub(164,96,'#fff')+nub(166,34,'#cdeeff')+ic(1,48,68,.46)+ic(5,166,14,.4)+ic(0,60,26,.4)+`<path d="M112 54V24m-9 9 9-10 9 10" fill="none" stroke="#2b2a63" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`],
 ['memoria','Parejas','Pon a prueba tu memoria','#d6dcff',[0,1,2,3].map(i=>`<rect x="${14+i*45}" y="26" width="38" height="56" rx="8" fill="${i%2?'#fff':'#4a3fa3'}" stroke="#2b2a63" stroke-width="3"/>`).join('')+ic(4,78,54,.48)+ic(4,168,54,.48)],
 ['receta','La receta secreta','Repite la secuencia','#ffe3cd',[[0,62,30],[1,136,30],[2,62,82],[3,136,82]].map(([i,x,y])=>`<rect x="${x-32}" y="${y-22}" width="64" height="44" rx="10" fill="${i==1?'#ffd15c':'#fff'}" stroke="#2b2a63" stroke-width="3"/>`+ic(i,x,y,.52)).join('')]];
$('games').innerHTML=LIST.map(([id,n,d,bg,s])=>`<button data-g="${id}"><svg viewBox="0 0 200 114" preserveAspectRatio="xMidYMid slice" style="background:${bg}" aria-hidden="true">${s}</svg><b>${n}</b><small>${d}</small><em></em></button>`).join('');
$('games').onclick=e=>{const b=e.target.closest('[data-g]');if(b)openGame(b.dataset.g)};
$('won').innerHTML=FOODS.map((f,i)=>`<li title="${f.n}">${f.svg}<b id="w${i}">0</b></li>`).join('');

function openGame(id){
 const g=G[id];cur=Object.assign(Object.create(null),{id,g,t:g.t,on:false,won:[0,0,0,0,0,0],got:[],lote:[],tope:0,sacadas:0});fx=[];
 $('arena').hidden=false;document.body.classList.add('playing');$('gname').textContent=LIST.find(l=>l[0]==id)[1];
 gcv.hidden=!!g.dom;$('board').hidden=!g.dom;$('board').innerHTML='';FOODS.forEach((_,i)=>{$('w'+i).textContent=0;$('w'+i).parentNode.classList.remove('has')});
 $('clock').textContent=g.free?'':g.t+' s';fitGame();g.init(cur);const me0=cur;card(LIST.find(l=>l[0]==id)[1],g.hint+' '+$('plays').textContent,'Empezar',async()=>{if($('go').disabled)return;$('go').disabled=true;const r=await call('jugar',{p_juego:id},true);$('go').disabled=false;if(cur!==me0)return;
  if(!r)return void($('ct').textContent='No se pudo empezar. Revisa tu internet e inténtalo otra vez.');
  Object.assign(cur,{partida:r.partida,lote:r.lote,tope:r.tope});cur.on=true;$('card').hidden=true;document.activeElement?.blur();g.begin?.(cur)});
 if(!g.dom)drawGame()}
function card(h,t,b,f){$('ch').textContent=h;$('ct').textContent=t;$('go').textContent=b;$('go').onclick=f;$('card').hidden=false;$('go').focus({preventScroll:true})}
const listWon=w=>w.map((n,i)=>n?`${n} ${FOODS[i].n}`:'').filter(Boolean).join(', ');
function finish(msg='¡Se acabó el tiempo!'){if(!cur||!cur.on)return;cur.on=false;sfx('fin');const g=cur,l=listWon(g.won);card(msg,l?`Guardando: ${l}...`:'Esta vez no ganaste comida. ¡Inténtalo otra vez!','Jugar otra vez',()=>openGame(g.id));
 if(l)claim({p_partida:g.partida,p_tomadas:g.got}).then(ok=>{if(cur===g)$('ct').textContent=ok?`Ya está en tu mochila: ${l}.${ok.extra?` Además ganaste ${ok.extra} ${ok.extra==1?'moneda':'monedas'}${ok.bono?', con 5 de regalo por ser tu primera vez hoy en este juego':''}.`:''}`:`Ganaste ${l}. No hay internet: se guardará cuando vuelvas a entrar.`})}
function closeGame(){const g=cur;cur=null;if(g?.on&&g.got.length&&token)claim({p_partida:g.partida,p_tomadas:g.got});$('arena').hidden=true;document.body.classList.remove('playing');ui()}
$('quit').onclick=closeGame;
function stepGame(dt){const g=cur;g.t-=g.g.free?0:dt;if(!g.g.dom){
  for(let r=dt;r>0&&cur===g&&g.on;r-=.017)g.g.step(g,Math.min(r,.017)); // pasos cortos: nada atraviesa la canasta aunque el móvil vaya lento
  for(let i=fx.length;i--;){const p=fx[i];p.l+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.l>p.m)fx.splice(i,1)}}
 if(!g.g.free){const s=Math.max(0,Math.ceil(g.t))+' s';if($('clock').textContent!=s)$('clock').textContent=s}
 if(g.t<=0)finish()}
function drawGame(){c=gctx;c.setTransform(V.d*V.k,0,0,V.d*V.k,V.vw/2*V.k*V.d,0);c.clearRect(-V.vw,-50,V.vw*2,760);c.lineJoin=c.lineCap='round';cur.g.draw(cur);
 for(const p of fx){c.globalAlpha=clamp((p.m-p.l)*4,0,1);if(p.t)txt(p.t,p.x,p.y,26);else blob(()=>el(p.x,p.y,p.r,p.r),'#fff3b8')}c.globalAlpha=1;c=mctx}
const gp=e=>{const b=gcv.getBoundingClientRect();return[(e.clientX-b.left)/V.k-V.vw/2,(e.clientY-b.top)/V.k]};
gcv.onpointermove=e=>{if(cur?.on)cur.g.move?.(cur,gp(e)[0])};
gcv.onpointerdown=e=>{if(!cur?.on)return;e.preventDefault();const[x,y]=gp(e);cur.g.move?.(cur,x);cur.g.tap?.(cur,x,y)};
addEventListener('keydown',e=>{if(!cur)return;if(e.key=='Escape')return closeGame();if(!cur.on||cur.g.dom)return;if(/^Arrow(L|R)/.test(e.key)){held[e.key]=1;e.preventDefault()}if((e.key==' '||e.key=='ArrowUp')&&!e.repeat&&cur.id!='burbujas'){e.preventDefault();cur.g.tap?.(cur,0,0)}});
addEventListener('keyup',e=>{held[e.key]=0});addEventListener('blur',()=>{held.ArrowLeft=held.ArrowRight=0});

/* ===== perfil.js ===== */
/* Perfil: foto o video, efectos, ropa del Menki personal, datos y volumen. También la ficha de los demás jugadores. */
const colorDe=n=>{let h=0;for(const x of n)h=(h*31+x.charCodeAt(0))>>>0;return COLORS[h%COLORS.length]};
const yoP=()=>ST.ranking.find(p=>p.yo);

/* ---------- fotos: el ranking solo trae el número de versión; la imagen se pide una vez y se guarda ---------- */
const fotos=new Map();let porPedir=new Map(),pidiendo=false;
const abreFoto=async f=>({url:URL.createObjectURL(await(await fetch(f.datos)).blob()),n:f.cuadros,ms:f.ms});
function fotoDe(p){const k=p.id+':'+p.foto,f=fotos.get(k);if(f)return f;if(f===undefined){fotos.set(k,null);porPedir.set(p.id,p.foto);setTimeout(pideFotos)}return null}
async function pideFotos(){if(pidiendo||!porPedir.size)return;pidiendo=true;
 let caja=null;try{caja=await caches.open('fotos-menki')}catch{}
 const l=[...porPedir].slice(0,4);l.forEach(([id])=>porPedir.delete(id));const dir=(id,v)=>`foto-${encodeURIComponent(id)}-${v}`,faltan=[];
 for(const[id,v]of l){let g=null;try{g=await(await caja?.match(dir(id,v)))?.json()}catch{}if(g)fotos.set(id+':'+v,await abreFoto(g));else faltan.push(id)}
 if(faltan.length)try{const r=await back.call('fotos',{p_token:token,p_ids:faltan});for(const f of r.fotos||[]){fotos.set(f.id+':'+f.ver,await abreFoto(f));try{await caja?.put(dir(f.id,f.ver),new Response(JSON.stringify(f)))}catch{}}}
 catch{for(const[id,v]of l)if(faltan.includes(id))setTimeout(()=>fotos.delete(id+':'+v),15000)} // se reintenta más tarde
 pidiendo=false;if(me){rank();perfilUi()}pideFotos()}

/* ---------- dibuja la foto de un jugador dentro de cualquier círculo .av ---------- */
function avatar(box,p){
 const pu=p.puesto||{},a=p.avatar||'',tipo=a=='foto'&&p.foto?'foto':a=='menki'||a=='letra'||a=='mochila'?a:p.mochila?'mochila':'letra',f=tipo=='foto'?fotoDe(p):null;
 const k=[tipo,p.nombre,p.mochila,p.foto,!!f,JSON.stringify(pu)].join('|');if(box.dataset.k===k)return;box.dataset.k=k;
 box.className='av'+(cosaOf(pu.marco)?' m-'+pu.marco:'');const d=document.createElement('span');d.style.background=colorDe(p.nombre);
 if(f){const s=d.style;s.background=`#fff url("${f.url}") 0 0/${f.n*100}% 100% no-repeat`;if(f.n>1&&!calm)s.animation=`cuadros ${f.ms}ms steps(${f.n},jump-none) infinite`}
 else if(tipo=='mochila')d.append(vivo(lienzo(128),t=>{c.setTransform(.6,0,0,.6,64,112);packOf(p.mochila).draw(t,0)}));
 else if(tipo=='menki')d.append(vivo(lienzo(128),t=>verCara(t,pu,128)));
 else d.textContent=[...p.nombre][0].toUpperCase();
 box.replaceChildren(d)}

/* ---------- convierte la foto, el GIF o el video en una imagen pequeña ----------
   Los animados se vuelven una tira de hasta 24 cuadros: pesa muy poco, no lleva sonido y se ve igual en todos los teléfonos. */
const LIMITE=390000;
async function comprime(file){
 const tira=(n,lado)=>{const k=lienzo(lado*n,lado),x=k.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,k.width,lado);return{k,pon(s,w,h,i){const m=Math.min(w,h);x.drawImage(s,(w-m)/2,(h-m)/2,m,m,i*lado,0,lado,lado)},
  sale(ms){for(const q of[.82,.68,.5,.34]){const d=k.toDataURL('image/jpeg',q);if(d.length<LIMITE)return{p_datos:d,p_cuadros:n,p_ms:Math.round(clamp(ms,300,8000))}}throw Error('Ese archivo es demasiado detallado. Prueba con otro.')}}};
 if(file.type=='image/gif'){
  if('ImageDecoder'in window){const d=new ImageDecoder({data:await file.arrayBuffer(),type:'image/gif'});try{await d.tracks.ready;await d.completed}catch{throw Error('No se pudo leer ese GIF. Prueba con otro.')}const N=d.tracks.selectedTrack.frameCount,n=Math.min(N,24),t=tira(n,160);let ms=0;
   for(let i=0;i<n;i++){const{image:v}=await d.decode({frameIndex:Math.floor(i*N/n)});ms+=(v.duration||100000)/1000;t.pon(v,v.displayWidth,v.displayHeight,i);v.close()}d.close();return t.sale(ms*N/n)}
  if(file.size>290000)throw Error('Este navegador solo acepta GIF de hasta 290 KB. Prueba con un video corto.');
  return{p_datos:await new Promise((ok,mal)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=mal;r.readAsDataURL(file)}),p_cuadros:1,p_ms:1000}}
 const url=URL.createObjectURL(file);
 try{
  if(file.type.startsWith('video/')){const v=document.createElement('video');v.muted=v.playsInline=true;v.preload='auto';v.src=url;
   const espera=ev=>new Promise((ok,mal)=>{const z=setTimeout(()=>mal(Error('No se pudo leer ese video. Prueba con otro más corto.')),9000);v.addEventListener(ev,()=>{clearTimeout(z);ok()},{once:true});v.addEventListener('error',()=>{clearTimeout(z);mal(Error('Este navegador no puede abrir ese video. Prueba con un MP4.'))},{once:true})});
   v.load();if(v.readyState<2)await espera('loadeddata');try{await v.play();v.pause()}catch{} // iPhone no entrega cuadros si no se reprodujo antes
   const s=Math.min(Number.isFinite(v.duration)?v.duration:3,4),n=clamp(Math.round(s*8),2,24),t=tira(n,160);
   for(let i=0;i<n;i++){const p=espera('seeked');v.currentTime=Math.max(.001,i*s/n);await p;t.pon(v,v.videoWidth,v.videoHeight,i)}v.removeAttribute('src');v.load();return t.sale(s*1000)}
  const im=new Image();im.src=url;try{await im.decode()}catch{throw Error('No se pudo abrir ese archivo. Usa una foto, un GIF o un video.')}
  const t=tira(1,320);t.pon(im,im.naturalWidth,im.naturalHeight,0);return t.sale(1000)}
 finally{URL.revokeObjectURL(url)}}
$('psub').onclick=()=>$('pfile').click();
$('pfile').onchange=async()=>{const f=$('pfile').files[0];$('pfile').value='';if(!f)return;$('psub').disabled=true;$('pmsg').textContent='Preparando tu foto...';
 try{const r=await call('subir_foto',await comprime(f));$('pmsg').textContent=r?'¡Listo! Todos verán tu nueva foto.':'No se pudo guardar. Inténtalo otra vez en un momento.';if(r)sfx('feliz')}catch(e){$('pmsg').textContent=e.message||'No se pudo usar ese archivo.'}$('psub').disabled=false};

/* ---------- pantalla de perfil ---------- */
vivo($('mio'),t=>{if(!me)return;verEntero(t,me.puesto,500,485);c.setTransform(1,0,0,1,0,0);c.setTransform(1,0,0,1,474,470);blob(()=>el(0,0,62,8),'#29235a22');c.scale(.82,.82);packOf(me.mochila||'').draw(t,0)});
function chips(box,l,sel,f){const k=JSON.stringify([l,sel]);if(box.dataset.k===k)return;box.dataset.k=k;box.replaceChildren(...l.map(([v,n])=>{const b=document.createElement('button');b.type='button';b.textContent=n;b.setAttribute('aria-pressed',v==sel);b.onclick=()=>f(v);return b}))}
const poner=async(tipo,id)=>{if(await call('poner',{p_tipo:tipo,p_cosa:id}))sfx('feliz')};
let ptab='ropa';
function perfilUi(){if(!me||view!='perfil')return;chips($('ptabs'),[['ropa','Ropa'],['foto','Foto'],['datos','Datos'],['sonido','Sonido']],ptab,v=>{ptab=v;perfilUi()});for(const d of document.querySelectorAll('#perfil [data-t]'))d.hidden=d.dataset.t!=ptab;const p=yoP(),pu=me.puesto||{};avatar($('pav'),p);$('pnom').textContent=me.nombre+' '+bandera(p.pais);$('pfra').textContent=me.frase||'Escribe una frase para tu perfil';
 const a=me.avatar||(me.mochila?'mochila':'letra');chips($('ptipo'),[['letra','Letra'],['mochila','Mochila'],['menki','Mi Menki'],...(me.foto?[['foto','Mi foto']]:[])],a,v=>call('elegir_avatar',{p_avatar:v}));
 chips($('pefe'),[['','Ninguno'],...ROPA.filter(r=>r.tipo=='marco'&&tengo(r)).map(r=>[r.id,r.n])],pu.marco||'',v=>poner('marco',v));
 rejilla($('puesta'),ROPA.filter(r=>r.tipo!='marco'&&tengo(r)));$('sinropa').hidden=(me.ropa||[]).some(x=>cosaOf(x)?.tipo!='marco')}
function llenaPerfil(){if(!me)return;$('dnom').value=me.nombre;$('dpais').value=yoP().pais;$('dfra').value=me.frase||'';$('pmsg').textContent='';perfilUi()}
$('datos').onsubmit=async e=>{e.preventDefault();const b=$('dok');b.disabled=true;if(await call('editar_perfil',{p_nombre:$('dnom').value,p_pais:$('dpais').value,p_frase:$('dfra').value}))say('Perfil guardado'),sfx('feliz');b.disabled=false};
for(const[id,k]of[['vmus','m'],['vfx','s']]){$(id).value=VOL[k]*100;$(id).oninput=()=>ponVol(k,$(id).value/100);$(id).onchange=()=>sfx('atrapar',{i:2})}

/* ---------- ropa: la misma ficha sirve para la tienda y para el guardarropa ---------- */
function rejilla(ul,l){const k=l.map(r=>r.id).join();if(ul.dataset.k!==k){ul.dataset.k=k;ul.replaceChildren(...l.map(r=>{const li=document.createElement('li'),b=document.createElement('b'),x=document.createElement('button');b.textContent=r.n;x.dataset.r=r.id;
   if(r.tipo=='marco'){const i=document.createElement('i');i.className='av';li.append(i)}else{const cerca=r.tipo=='cabeza'||r.tipo=='cara',k=lienzo(220);if(cerca)k.className='cerca';li.append(vivo(k,t=>me&&(cerca?verCara:verEntero)(t,{...me.puesto,[r.tipo]:r.id},220)))}li.append(b,x);return li}))}
 for(const x of ul.querySelectorAll('[data-r]')){const r=cosaOf(x.dataset.r),on=(me.puesto||{})[r.tipo]==r.id,t=tengo(r);x.textContent=on?'Quitar':t?'Poner':r.x||r.c+' monedas';x.disabled=!t&&(r.c<0||me.monedas<r.c);x.className=on?'on':'';if(r.tipo=='marco')avatar(x.parentNode.firstChild,{...yoP(),puesto:{...me.puesto,marco:r.id}})}}
const tocaRopa=async e=>{const b=e.target.closest('[data-r]');if(!b||b.disabled)return;const r=cosaOf(b.dataset.r);b.disabled=true;if(tengo(r))await poner(r.tipo,me.puesto?.[r.tipo]==r.id?'':r.id);else if(await call('comprar_cosa',{p_cosa:r.id}))sfx('comprar'),say(`¡Es tuyo! ${r.n}`);if(me)ui()};
$('puesta').onclick=$('ropa').onclick=tocaRopa;
let pasillo='m',estante='cabeza';
function ropaUi(){chips($('tshop'),[['m','Mochilas'],['r','Ropa y efectos']],pasillo,v=>{pasillo=v;ropaUi()});$('packs').hidden=pasillo!='m';$('ropas').hidden=pasillo!='r';
 chips($('tipos'),Object.entries(TIPOS),estante,v=>{estante=v;ropaUi()});rejilla($('ropa'),ROPA.filter(r=>r.tipo==estante&&(!r.temp||tengo(r)||enTemporada(r.temp))))}

/* ---------- ficha de otro jugador ---------- */
let visto=null;vivo($('fmenki'),t=>{if(!visto)return;verEntero(t,visto.puesto||{},346,330);c.setTransform(.6,0,0,.6,342,320);packOf(visto.mochila||'').draw(t,0)});
function ficha(p,puesto){visto=p;avatar($('fav'),p);$('fnom').textContent=p.nombre+' '+bandera(p.pais);$('ffra').textContent=p.frase||'';$('fpts').textContent=`${puesto}.º lugar con ${p.pts} puntos`;$('reac').hidden=!!p.yo;$('rmsg').textContent='';$('ficha').showModal()}

/* ===== novedades.js ===== */
/* Antojo del día, racha, reacciones, salón de la fama y temporadas. */
/* ---------- temporadas: se activan solas por la fecha ---------- */
const hoyMD=()=>{const d=new Date();return String(d.getMonth()+1).padStart(2,'0')+String(d.getDate()).padStart(2,'0')};
const enTemporada=([a,b],h=hoyMD())=>a<=b?h>=a&&h<=b:h>=a||h<=b;
const TEMPORADAS=[{de:['1201','0106'],cae:'nieve',gorro:'navidad'},{de:['1015','1102'],cae:'hojas',gorro:'calabaza'},{de:['0207','0214'],cae:'corazones'},{de:['0320','0420'],cae:'petalos'}];
let TEMP=TEMPORADAS.find(t=>enTemporada(t.de));
function clima(){if(!TEMP||calm)return;const an=W/K,arriba=-H*.87/K,alto=H/K,tono={nieve:['#fff'],hojas:['#e2703a','#f2b04a'],corazones:['#f0506e','#ff9db8'],petalos:['#ff8fb3','#ffd0df']}[TEMP.cae];
 /* todo lo del mismo color va en un solo trazo: cuesta casi lo mismo que dibujar una sola pieza */
 tono.forEach((f,m)=>blob(()=>{for(let i=m;i<24;i+=tono.length){const p=(T*(.05+azar(i)*.05)+azar(i+9))%1,x=(azar(i+50)-.5)*an+sin(T*.9+i)*18,y=arriba+p*alto,r=3+azar(i+3)*4;
  if(TEMP.cae=='nieve'){c.moveTo(x+r,y);c.arc(x,y,r,0,PI*2)}
  else if(TEMP.cae=='corazones'){c.moveTo(x,y+r*1.6);c.bezierCurveTo(x-r*3,y-r,x-r*1.4,y-r*2.6,x,y-r);c.bezierCurveTo(x+r*1.4,y-r*2.6,x+r*3,y-r,x,y+r*1.6)}
  else{const a=T*1.3+i,u=Math.cos(a)*r*1.9,v=sin(a)*r*1.9;c.moveTo(x-u,y-v);c.quadraticCurveTo(x-v*.7,y+u*.7,x+u,y+v);c.quadraticCurveTo(x+v*.7,y-u*.7,x-u,y-v)}}},f))}

/* ---------- antojo del día ---------- */
let bailar=false;
function burbuja(){const a=ST?.antojo;if(!a||a.cumplido||act||P.sleep>.3||T%9>4)return;const q=Math.min(1,T%9*4,(4-T%9)*4),y=-400+sin(T*2)*4;
 at(-250,y,0,()=>{for(const[x,z,r]of[[62,66,7],[46,50,11]])form(()=>el(x,z,r,r),'#fff',0,3);form(()=>el(0,0,54,46),'#fff',0,3.4);food(a.comida,0,0,62,sin(T*3)*.08)},q)}
function fiesta(){bailar=true;sfx('fiesta')}
$('acof').onclick=async()=>{const r=await call('cobrar_antojo');if(r){fiesta();say(`El cofre traía ${30*r.cofres} monedas, ${2*r.cofres} pizzas y ${r.cofres} ${r.cofres==1?'muslo':'muslos'}`)}};

/* ---------- racha ---------- */
const RACHA=[[5],[8,2],[12],[15,3],[20],[25,3],[50,4]]; // monedas y comida de cada día; también en reclamar_racha()
$('rdias').innerHTML=RACHA.map(([m,f],i)=>`<li><small>Día ${i+1}</small>${f?FOODS[f].svg:'<span class="mon"></span>'}<b>${m}</b></li>`).join('');
$('rbtn').onclick=async()=>{$('rbtn').disabled=true;const r=await call('reclamar_racha');if(!r)return void(me&&novedades());sfx('comprar');const x=cosaOf(r.gano_ropa);
 say(`Día ${me.racha}: ${r.gano_monedas} monedas${r.gano_comida>=0?` y 1 ${FOODS[r.gano_comida].n.toLowerCase()}`:''}${x?`. ¡Ganaste ${x.n}! Está en tu perfil`:''}`);if(x)fiesta()};
function novedades(){
 const a=ST.antojo;$('antojo').hidden=!a;if(a){const f=FOODS[a.comida];if($('aico').dataset.i!=a.comida){$('aico').dataset.i=a.comida;$('aico').innerHTML=f.svg}
  $('atxt').textContent=a.cumplido?`¡Antojo cumplido! ${f.n} sigue dando el doble hoy`:`Menki tiene antojo de ${f.n.toLowerCase()}: hoy da el doble`;$('abar').style.width=Math.min(100,a.van/a.meta*100)+'%';
  $('amio').textContent=`Entre todos: ${a.van} de ${a.meta}. Tú le diste ${me.ayuda}.${me.ayuda||a.cumplido?'':' Dale al menos una para ganar el cofre.'}`;$('acof').hidden=!me.premio_antojo}
 const h=me.racha_hoy,n=me.racha,d=h?(n-1)%7:n%7;$('rtxt').textContent=n?`Racha: ${n} ${n==1?'día':'días'}`:'Racha diaria';[...$('rdias').children].forEach((li,i)=>li.className=i<d||h&&i==d?'ya':i==d?'hoy':'');
 $('rbtn').disabled=h;$('rbtn').textContent=h?'Vuelve mañana':'Recoger premio';$('rnota').textContent=(me.ropa||[]).includes('halo')?(me.ropa.includes('aurora')?'Ya ganaste los dos premios especiales.':'A los 30 días seguidos ganas el color Aurora.'):'A los 7 días seguidos ganas la Aureola de racha, que no se vende.'}

/* ---------- reacciones ---------- */
const REAC=[['👏','¡Bien hecho!'],['😂','¡Qué risa!'],['❤️','¡Eres genial!'],['😮','¡No puede ser!'],['🔥','¡Vas volando!'],['😜','¡Te voy a alcanzar!']];
$('reac').innerHTML=REAC.map(([e,t],i)=>`<button type="button" data-e="${i}"><span aria-hidden="true">${e}</span> ${t}</button>`).join('');
$('reac').onclick=async e=>{const b=e.target.closest('[data-e]');if(!b||!visto)return;for(const x of $('reac').children)x.disabled=true;$('rmsg').textContent='Enviando...';
 let r;try{r=await rpc('reaccionar',{p_para:visto.id,p_tipo:+b.dataset.e})}catch{}if(r?.ok)sfx('poder');$('rmsg').textContent=r?.ok?`Enviado a ${visto.nombre}`:r?.error||'Sin conexión. Inténtalo otra vez.';setTimeout(()=>{for(const x of $('reac').children)x.disabled=false},r?.ok?4200:600)};
let reacVista=0,reacT;const reacCola=[];
function llegan(l){const n=l.filter(r=>r.id>reacVista);if(!n.length)return;reacVista=n[n.length-1].id;reacCola.push(...n);rpc('ver_reacciones',{p_hasta:reacVista}).catch(()=>{});if(!reacT)muestraReac()}
function muestraReac(){const r=reacCola.shift();if(!r||!me){reacT=0;return}const[e,t]=REAC[r.tipo]||REAC[0];say(`${r.de}: ${e} ${t}`);sfx('feliz');for(let i=0;i<4;i++)parts.push({k:'txt',s:e,x:-120+i*80,y:-120,vx:0,vy:-90-i%2*30,l:-i*.15,m:2,r:44});reacT=setTimeout(muestraReac,2800)}

/* ---------- salón de la fama ---------- */
function salon(){const l=ST.salon||[],k=JSON.stringify(l),u=$('fama');if(u.dataset.k===k)return;u.dataset.k=k;
 if(!l.length){u.innerHTML='<li>El primer campeón aparecerá aquí cuando termine el mes.</li>';return}
 let mes='';u.replaceChildren();for(const g of l){if(g.mes!=mes){mes=g.mes;const h=document.createElement('li'),[y,m]=mes.split('-');h.className='mes';h.textContent=new Date(y,m-1,1).toLocaleDateString('es',{month:'long',year:'numeric'});u.append(h)}
  const li=document.createElement('li'),d=document.createElement('div'),b=document.createElement('b'),s=document.createElement('small'),p=g.lugar==1?{...g.puesto,cabeza:'laurel'}:g.puesto;b.textContent=`${g.lugar}.º ${g.nombre} ${bandera(g.pais)}`;s.textContent=`${g.pts} puntos`;d.append(b,s);li.append(vivo(lienzo(160),t=>verEntero(t,p,160)),d);if(g.lugar==1)li.className='oro';u.append(li)}}

/* ===== app.js ===== */
/* Pantallas, mochila, artefactos, ranking, sesión, instalación y reloj principal. */
let ST=null,me=null,S={hunger:60},stage=0,preview=false,fps=24,sel=0,lastFeed=0,endAt=0,freeAt=0,coolAt=0,waitEvo=false;
let artEnd={};const queue=[];let act=null,sleepT=0;
const now=()=>Date.now(),active=k=>(artEnd[k]||0)>now();
const stageOf=t=>ST.etapas.reduce((a,x,i)=>t>=x?i:a,0);
const mult=()=>S.hunger>70?3:S.hunger>30?2:1;
const eatMs=()=>active('cuchara')||active('festin')?850:1750;
let sayT;let escena=true,seVe=true;new IntersectionObserver(e=>{const q=e[e.length-1];escena=q.intersectionRatio>.3;seVe=q.isIntersecting},{threshold:[0,.3,.6]}).observe($('scene'));
let toT;const say=t=>{if(!escena){$('toast').textContent=t;$('toast').hidden=false;clearTimeout(toT);toT=setTimeout(()=>$('toast').hidden=true,3200)}$('say').textContent=t;$('say').style.opacity=1;clearTimeout(sayT);sayT=setTimeout(()=>$('say').style.opacity=0,3400)};

/* ---------- hablar con el servidor ---------- */
async function call(fn,a,quiet){
 let r;try{r=await rpc(fn,a)}catch{if(!quiet)say('Sin conexión. Revisa tu internet e inténtalo otra vez.');return null}
 if(r.error){if(r.sesion===false)leave();else if(!quiet)say(r.error);return null}
 if(r.yo&&(me||r.token))apply(r);return r}
function apply(r){
 const an=ST?.antojo;ST=r.igual?{...ST,...r}:r;me=r.yo;if(an&&!an.cumplido&&ST.antojo?.cumplido&&an.dia==ST.antojo.dia){fiesta();say('¡Entre todos cumplieron el antojo!')}
 S.hunger=+r.hambre;const t=now();endAt=t+r.fin*1000;freeAt=t+me.gratis_en*1000;artEnd={};for(const k in me.arte)artEnd[k]=t+me.arte[k]*1000;
 /* lo que dieron los demás desde la última vez se ve en la pantalla (máximo 3 seguidas) */
 const top=ST.ultimas[0]?.id||1;if(lastFeed&&!r.igual)for(const f of ST.ultimas.filter(f=>f.id>lastFeed&&!f.yo).slice(0,3).reverse())if(queue.length<4)queue.push({i:f.comida,pts:f.pts,name:f.nombre,side:f.id%2?1:-1});
 lastFeed=Math.max(top,lastFeed||1);ui();if(me.reacciones?.length&&!$('app').hidden)llegan(me.reacciones)}

/* ---------- mochila, artefactos y ranking ---------- */
$('foods').innerHTML=FOODS.map((f,i)=>`<button id="f${i}">${f.svg}${f.n}<small></small><b></b></button>`).join('');
$('odds').innerHTML=FOODS.map((f,i)=>`<tr><th scope="row"><span>${f.svg}${f.n}</span></th>${[SUERTE.gratis,SUERTE.lluvia,SUERTE.otros].map(w=>`<td>${String(w[i]).replace('.',',')}%</td>`).join('')}</tr>`).join('');
$('arts').innerHTML=ARTS.map(a=>`<button data-a="${a.id}">${a.svg}<span><b>${a.n}</b><small>${a.d}</small></span><em></em></button>`).join('');
const COIN='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#f3ba42" stroke="#4a2440" stroke-width="2"/><path d="M12 6v12M9 9q3-3 6 0t-6 6q3 3 6 0" fill="none" stroke="#a8691a" stroke-width="2" stroke-linecap="round"/></svg>';
$('coin').innerHTML=COIN;
const rows=new Map();
function rank(){
 const all=ST.ranking,seen=new Set();
 all.forEach((p,k)=>{let li=rows.get(p.id);seen.add(p.id);
  if(!li){li=document.createElement('li');li.innerHTML='<em></em><i class="av"></i><button class="nom"></button><small></small><svg viewBox="0 0 24 18" role="img" aria-label="Primer lugar"><path fill="#f0b53a" stroke="#4a2440" stroke-width="1.5" stroke-linejoin="round" d="m2 4 5 5 5-8 5 8 5-5-2 12H4z"/></svg><b></b>';
   li.children[2].onclick=()=>{const k=ST.ranking.findIndex(q=>q.id==p.id);if(k>=0)ficha(ST.ranking[k],k+1)};rows.set(p.id,li);$('rank').append(li)}
  li.className=(p.yo?'me ':'')+(k?'':'first ')+(k<(ST.premiados||1)?'win':'');li.style.transform=`translateY(${k*52}px)`;
  const[e,i,s,f,,b]=li.children;f.textContent=bandera(p.pais);f.title=p.pais?paisNombre(p.pais):'';e.textContent=k+1+'.º';avatar(i,p);s.textContent=p.nombre;s.classList.toggle('camp',!!p.campeon);s.title=p.campeon?'Campeón del mes pasado':'';b.textContent=p.pts});
 for(const[id,li]of rows)if(!seen.has(id)){li.remove();rows.delete(id)}
 $('rank').style.height=all.length*52+'px';$('mine').textContent=`Vas en ${all.findIndex(p=>p.yo)+1}.º lugar de ${all.length}`;
 $('champ').textContent=ST.campeon?`Campeón del mes pasado: ${ST.campeon.nombre} (${ST.campeon.pts})`:''}
/* ---------- anuncios y premio ---------- */
let tab='rank';
function news(){const l=ST.anuncios||[],w=ST.premiados||1,win=w==1?'Gana el 1.º lugar':`Ganan los primeros ${w} lugares`;
 $('prize').textContent=ST.premio?`Premio: ${ST.premio}. ${win}.`:`${win} al terminar el mes.`;$('prize2').textContent=ST.premio||'Todavía no se ha anunciado';$('wins').textContent=win+' al terminar el mes.';
 const top=l[0]?.id||0;if(tab=='anun'&&top)ls.set('menki-anuncio',top);const nuevos=l.filter(a=>a.id>+(ls.get('menki-anuncio')||0)).length;
 $('nuevo').textContent=nuevos||'';document.body.classList.toggle('hay',nuevos>0);
 const nk=JSON.stringify(l);if($('news').dataset.k===nk)return;$('news').dataset.k=nk;
 $('news').replaceChildren(...(l.length?l.map(a=>{const li=document.createElement('li'),b=document.createElement('b'),p=document.createElement('p'),s=document.createElement('small');b.textContent=a.titulo;p.textContent=a.texto;s.textContent=new Date(a.cuando).toLocaleDateString('es',{day:'numeric',month:'long'});li.append(b,p,s);return li}):[Object.assign(document.createElement('li'),{textContent:'No hay anuncios por ahora.'})]))}
function setTab(t){tab=t;$('trank').setAttribute('aria-pressed',t=='rank');$('tanun').setAttribute('aria-pressed',t=='anun');$('prank').hidden=t!='rank';$('panun').hidden=t!='anun';$('tfama').setAttribute('aria-pressed',t=='fama');$('pfama').hidden=t!='fama';if(me)news()}
$('trank').onclick=()=>setTab('rank');$('tanun').onclick=()=>setTab('anun');$('tfama').onclick=()=>setTab('fama');setTab('rank');
let logK='';
function log(){const k=JSON.stringify(ST.ultimas.slice(0,5));if(k==logK)return;logK=k;$('log').replaceChildren(...(ST.ultimas.length?ST.ultimas.slice(0,5).map(f=>`${f.nombre}: ${f.n>1?f.n+' x ':''}${FOODS[f.comida].n.toLowerCase()} (+${f.pts})`):['Todavía nadie le ha dado de comer.']).map(t=>{const li=document.createElement('li');li.textContent=t;return li}))}
function ui(){
 if(!me)return;const t=+ST.total,E=ST.etapas,n=E[stage+1],a=E[stage],m=mult();
 $('stage').textContent=`Etapa ${stage+1} de 5: ${STAGES[stage].n}`;
 $('xt').textContent=preview?'vista previa':n?`${Math.min(t,n)} / ${n}`:`${t}, al máximo`;$('xb').style.width=(preview||!n?100:clamp((t-a)/(n-a)*100,3,100))+'%';
 $('ht').textContent=m==3?'¡Muchísima! x3':m==2?'Normal x2':'Lleno x1';$('hb').style.width=S.hunger+'%';
 const k=me.bolsa.reduce((a,b)=>a+b,0);$('cap').textContent=k==1?'1 comida':k+' comidas';
 FOODS.forEach((f,i)=>{const b=$('f'+i);b.disabled=!me.bolsa[i];b.lastChild.textContent=me.bolsa[i];b.querySelector('small').textContent=i==5?'30 a 100 pts':`+${f.v*m*(ST.antojo?.comida===i?2:1)} pts`;b.classList.toggle('anto',ST.antojo?.comida===i)});
 $('chest').disabled=me.cofre;$('chest').textContent=me.cofre?'Cofre abierto, vuelve mañana':'Abrir cofre diario';
 $('coins').textContent=me.monedas;$('user').textContent=me.nombre;
 $('plays').textContent=me.restantes?`Hoy te quedan ${me.restantes} ${me.restantes==1?'partida':'partidas'} con premio completo.`:`Modo relax: puedes seguir jugando y ganar hasta ${ST.relax} comidas por partida.`;
 for(const b of $('stages').querySelectorAll('button'))b.setAttribute('aria-pressed',b.dataset.i==stage);
 for(const b of $('fps').querySelectorAll('button'))b.setAttribute('aria-pressed',b.dataset.f==fps);
 for(const b of $('games').children){const g=b.dataset.g,d=g==ST.juego_dia,n=!(me.jugados||[]).includes(g);b.classList.toggle('dia',d);b.lastChild.textContent=d?'Juego del día: muchas más monedas':n?'+5 monedas la primera vez hoy':''}
 $('adm').hidden=!me.admin;clock();if(!ST.igual){rank();news();log();salon()}novedades();if(view=='menki'){shopUi();ropaUi()}perfilUi()}
const pad=x=>String(x).padStart(2,'0'),mmss=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return`${s/60|0}:${pad(s%60)}`};
function clock(){if(!me)return;const s=Math.max(0,(endAt-now())/1000|0);
 $('left').textContent=`${s/86400|0} d ${pad((s/3600|0)%24)}:${pad((s/60|0)%60)}:${pad(s%60)}`;
 $('next').textContent=me.bolsa.reduce((a,b)=>a+b,0)<20?`Comida gratis en ${mmss(freeAt-now())}`:'Gasta comida para recibir más gratis';
 for(const b of $('arts').children){const x=ARTS.find(q=>q.id==b.dataset.a),on=active(x.id);b.classList.toggle('on',on);b.disabled=on||me.monedas<x.c;b.lastChild.textContent=on?mmss(artEnd[x.id]-now()):x.c+' monedas'}}

/* ---------- alimentar, siempre de una en una ---------- */
async function give(i){
 if(!me||now()<coolAt||!me.bolsa[i])return;sel=i;const ms=eatMs();sfx('lanzar',{vol:ms<1000?.45:1});coolAt=now()+ms;
 const n=Math.min(me.bolsa[i],active('festin')?5:active('tenedor')?3:1),it={i,pts:'',name:me.nombre,side:0,n};
 if(P.sleep>.5)say('¡Lo despertaste con comida!');sleepT=0;queue.unshift(it);me.bolsa[i]-=n;ui();
 $('cool').animate?.([{width:'0%'},{width:'100%'}],{duration:ms});$('foods').classList.add('wait');setTimeout(()=>$('foods').classList.toggle('wait',now()<coolAt-20),ms);
 const r=await call('alimentar',{p_comida:i});
 if(!r)return void call('estado',{},true);
 it.pts=r.gano;if(i==5)say(`¡Comida ancestral! Te dio ${r.gano} puntos y ${r.monedas} monedas`);
 if(it.done)parts.push({k:'txt',s:`+${r.gano}`,x:70,y:mouthY()-60,vx:10,vy:-60,l:0,m:1.3,r:30})}
FOODS.forEach((f,i)=>$('f'+i).onclick=()=>give(i));
$('chest').onclick=async()=>{if(await call('abrir_cofre'))sfx('comprar'),say('El cofre traía una pizza, un muslo y 10 monedas')};
$('arts').onclick=async e=>{const b=e.target.closest('[data-a]');if(!b||me.monedas<ARTS.find(q=>q.id==b.dataset.a).c)return;const x=ARTS.find(q=>q.id==b.dataset.a);if(await call('comprar',{p_arte:x.id}))sfx('comprar'),say(`${x.n}: ${x.d.toLowerCase()}`)};
const pos=e=>{const b=cv.getBoundingClientRect();return[(e.clientX-b.left-W/2)/K,(e.clientY-b.top-H*.87)/K]};
cv.onpointermove=e=>{const[x,y]=pos(e);look={x,y,t:2.5}};
cv.onpointerdown=e=>{const[x,y]=pos(e);if(Math.abs(x)<190&&y>-480&&y<20&&!act){sleepT=0;sfx('feliz');start('love');puffOf('heart',x,y,3)}};

/* ---------- evolución: cada jugador ve todas, aunque no estuviera conectado ---------- */
const whoEvo=s=>ST.evos.find(e=>e.etapa==s)?.nombre;
function grow(){if(bailar&&!act&&!queue.length&&!waitEvo){bailar=false;return start('baile')}if(act||queue.length||waitEvo||preview||!ST)return;const s=stageOf(+ST.total);if(s>stage)start('evolve',{to:stage+1});else if(s<stage){stage=s;ui()}}
function evolved(){if(preview)return say(`Vista previa: ${STAGES[stage].n}`);const w=whoEvo(stage);say(`${w==me.nombre?'¡Lo lograste! Hiciste':w?`¡${w} hizo`:'¡El grupo hizo'} evolucionar a Menki: ${STAGES[stage].n}!`);call('visto',{p_etapa:stage},true)}
function missed(){const s=stageOf(+ST.total);stage=Math.min(me.visto,s);waitEvo=stage<s;$('evo').hidden=!waitEvo;if(!waitEvo)return;
 const l=[];for(let k=stage+1;k<=s;k++)l.push(`${whoEvo(k)||'El grupo'} lo llevó a la etapa ${STAGES[k].n}`);$('evot').textContent=l.join('. ')+'.'}
$('evob').onclick=()=>{waitEvo=false;$('evo').hidden=true;queue.length=0;act=null;sleepT=0};

/* ---------- pantallas ---------- */
function route(){view=['menki','juegos','perfil','ranking'].includes(location.hash.slice(1))?location.hash.slice(1):'menki';document.body.dataset.v=view;
 for(const a of document.querySelectorAll('nav a'))a.hash.slice(1)==view?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current');scrollTo(0,0);if(me)ui();if(view=='perfil')llenaPerfil()}
addEventListener('hashchange',route);route();

/* ---------- sesión ---------- */
{const s=$('pais'),g=navigator.language.split('-')[1]?.toUpperCase();s.add(new Option('Elige tu país',''));
 PAISES.forEach((l,k)=>{const o=document.createElement('optgroup');o.label=k?'Otros países':'Países de habla hispana y EE. UU.';o.append(...l.map(c=>[paisNombre(c),c]).sort((a,b)=>a[0].localeCompare(b[0],'es')).map(([n,c])=>new Option(n,c)));s.append(o)});
 $('dpais').innerHTML=s.innerHTML;if(PAISES.flat().includes(g))s.value=g}
let mode='new';
function setMode(m){mode=m;$('tnew').setAttribute('aria-pressed',m=='new');$('tin').setAttribute('aria-pressed',m=='in');$('send').textContent=m=='new'?'Crear cuenta y jugar':'Entrar';$('pass').autocomplete=m=='new'?'new-password':'current-password';$('paisl').hidden=m!='new';$('pais').required=m=='new';$('err').textContent=''}
$('tnew').onclick=()=>setMode('new');$('tin').onclick=()=>setMode('in');
$('mode').textContent=ONLINE?'Tu sesión queda guardada en este navegador. No olvides tu contraseña: nadie puede verla.':'Tu sesión queda guardada en este navegador. Versión de prueba: la cuenta solo existe en este dispositivo.';
$('lab').hidden=ONLINE;
function enter(){$('auth').hidden=true;$('app').hidden=false;missed();ui();if(view=='perfil')llenaPerfil();fit();if(me.reacciones?.length)llegan(me.reacciones);say('Toca una comida para dársela a Menki');if(!ls.get('menki-instalar')&&!installed())$('first').hidden=false;claimOld()}
function leave(){me=null;ST=null;token=null;lastFeed=0;reacVista=0;reacCola.length=0;queue.length=0;act=null;preview=false;ls.del('menki-token');ls.set('menki-tiene','1');if(cur)closeGame();setMode('in');$('app').hidden=true;$('auth').hidden=false}
$('form').onsubmit=async e=>{e.preventDefault();if($('send').disabled)return;$('send').disabled=true;$('err').textContent='';
 try{const r=await rpc(mode=='new'?'registrar':'entrar',{p_nombre:$('nick').value,p_clave:$('pass').value,...(mode=='new'&&{p_pais:$('pais').value})});if(r.error)$('err').textContent=r.error;else{token=r.token;ls.set('menki-token',token);$('pass').value='';apply(r);enter()}}
 catch(x){$('err').textContent=x.message=='sin https'?'Este navegador necesita abrir la página con https para usar cuentas.':'No hay conexión con el juego. Inténtalo otra vez.'}$('send').disabled=false};
$('out').onclick=async()=>{try{await rpc('salir')}catch{}leave()};
async function boot(){if(!token){setMode(ls.get('menki-tiene')?'in':'new');$('auth').hidden=false;return}
 try{const r=await rpc('estado');if(r.error)return leave();apply(r);$('offline').hidden=true;enter()}catch{$('offline').hidden=false;setTimeout(boot,5000)}} // sin internet no se pierde la sesión

/* ---------- instalar como app ---------- */
let ask=null;const installed=()=>matchMedia('(display-mode:standalone)').matches||navigator.standalone===true;
const hosted=location.protocol=='https:'&&self===top;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e});
const hideInst=()=>{$('inst').hidden=true;$('first').hidden=true};addEventListener('appinstalled',hideInst);if(installed())hideInst();
async function install(){ls.set('menki-instalar','1');$('first').hidden=true;
 if(ask){const a=ask;ask=null;a.prompt();return}
 const ua=navigator.userAgent,ios=/iPhone|iPad|iPod/.test(ua)||(/Mac/.test(ua)&&navigator.maxTouchPoints>1);
 $('howt').textContent=!hosted?'Esta es la vista de prueba y no se puede instalar. El botón funcionará cuando el juego tenga su propia dirección web.':ios?'En iPhone o iPad: toca el botón Compartir del navegador, elige "Agregar a inicio" y confirma con "Agregar".':/Android/.test(ua)?'Abre el menú del navegador (los tres puntos) y elige "Instalar app" o "Agregar a pantalla principal".':'En Chrome o Edge: abre el menú del navegador y elige la opción de instalar esta página como app. En Safari de Mac: Archivo, "Agregar al Dock".';
 $('how').showModal()}
$('inst').onclick=$('yes').onclick=install;$('later').onclick=()=>{ls.set('menki-instalar','1');$('first').hidden=true};
if(hosted&&'serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});

/* ---------- panel de prueba (no aparece con Supabase) ---------- */
const mk=(box,t,k,v,f)=>{const b=document.createElement('button');b.textContent=t;b.dataset[k]=v;b.onclick=f;$(box).append(b)};
STAGES.forEach((s,i)=>mk('stages',s.n,'i',i,()=>{if(act&&act.n=='evolve'||i==stage)return;waitEvo=false;$('evo').hidden=true;preview=true;start('evolve',{to:i,back:i==stageOf(+ST.total)});ui()}));
[12,24,60].forEach(f=>mk('fps',f+' fps','f',f,()=>{fps=f;ui()}));
const lab=async q=>{const r=await call('_prueba',{que:q});if(r)scrollTo(0,0);return r};
$('hungry').onclick=()=>{sleepT=0;lab('hambre')};$('gift').onclick=()=>lab('comida');$('rich').onclick=()=>lab('monedas');
$('nap').onclick=()=>{queue.length=0;act=null;sleepT=20;scrollTo(0,0)};
$('away').onclick=async()=>{preview=false;if(await lab('ausente')){queue.length=0;act=null;missed();ui()}};
$('reset').onclick=async()=>{preview=false;queue.length=0;act=null;sleepT=0;lastFeed=0;if(await lab('reiniciar')){missed();ui()}};

/* ---------- relojes ---------- */
let polled=0;const refresh=()=>{if(me&&!cur&&!document.hidden){polled=now();call('estado',ST?.version?{p_ver:ST.version}:{},true)}};
setInterval(()=>{if(document.hidden||!me||cur)return; // en segundo plano o jugando no se gasta batería ni datos
 clock();if(now()-polled>=back.every-50||freeAt<now()&&now()-polled>3000)refresh()},1000);
document.addEventListener('visibilitychange',refresh);addEventListener('online',refresh);
let pingT;back.live(()=>{clearTimeout(pingT);pingT=setTimeout(refresh,400+R()*600)});
let last=0,acc=0,slow=0;
function loop(n){requestAnimationFrame(loop);const real=(n-last)/1000,d=Math.min(real,.1);last=n;if(real<.5)lento(real);
 if(cur){if(cur.g.dom){if(cur.on)stepGame(d);return}T+=d;if(cur.on)stepGame(d);const t=performance.now();if(cur)drawGame();tune(performance.now()-t);return}
 if(!me)return;animaVivos(n);if(view!='menki')return;
 if(active('cinta')||active('festin')){if(now()>=coolAt&&!waitEvo){const i=me.bolsa[sel]?sel:me.bolsa.findIndex(x=>x>0);if(i>=0)give(i)}}
 acc+=d;if(acc<.95/fps)return;const dt=Math.min(acc,.12);acc=0;step(dt);if(!seVe)return;const t=performance.now();draw();tune(performance.now()-t)}
/* Lo mismo si la pantalla va por debajo de 25 cuadros por segundo durante un rato. */
let tirones=0;function lento(s){tirones=clamp(tirones+(s>.04?1:-1),0,45);if(tirones==45){tirones=0;slow=40;tune(99)}}
/* Si el equipo dibuja lento de forma sostenida, baja la resolución del canvas. */
function tune(ms){slow=clamp(slow+(ms>13?1:-1),0,40);if(slow==40&&maxDPR>1){slow=0;maxDPR=maxDPR>1.5?1.5:1;fit();fitGame()}}
boot();requestAnimationFrame(loop);
