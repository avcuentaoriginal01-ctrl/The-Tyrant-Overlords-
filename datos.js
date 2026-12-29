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
const pick=(min=0)=>{let r=R()*100,i=0;while((r-=FOODS[i].w)>0&&i<5)i++;return Math.max(i,min)};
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
