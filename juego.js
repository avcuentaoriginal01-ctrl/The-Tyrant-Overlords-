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
/* ---------- piezas para armar sonidos grandes ---------- */
/* sala con eco: lo que entra se repite cada vez más suave y más apagado */
SFX.eco=(x,out,s=.28,r=.45,m=.45,f=3200)=>{const e=x.createGain(),d=x.createDelay(2),k=x.createGain(),w=x.createGain(),l=x.createBiquadFilter();d.delayTime.value=s;k.gain.value=r;w.gain.value=m;l.type='lowpass';l.frequency.value=f;e.connect(out);e.connect(d);d.connect(l);l.connect(k);k.connect(d);l.connect(w);w.connect(out);setTimeout(()=>{k.disconnect();w.disconnect()},14000);return e};
/* acorde que se abre o se cierra: el filtro va de f0 a f1 */
SFX.acorde=(x,out,t,fs,d,v,{ata=.08,tipo='sawtooth',f0=400,f1=2400,q=.8}={})=>{const g=x.createGain(),l=x.createBiquadFilter();l.type='lowpass';l.Q.value=q;l.frequency.setValueAtTime(f0,t);l.frequency.exponentialRampToValueAtTime(f1,t+d*.9);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v/Math.sqrt(fs.length),t+ata);g.gain.setValueAtTime(v/Math.sqrt(fs.length),t+Math.max(ata,d*.55));g.gain.exponentialRampToValueAtTime(.0001,t+d);l.connect(g).connect(out);
 for(const f of fs)for(const e of[.997,1.004]){const o=x.createOscillator();o.type=tipo;o.frequency.value=f*e;o.connect(l);o.start(t);o.stop(t+d+.02)}};
/* campana: varias notas que no encajan del todo; con metal=1 suena a gong */
SFX.campana=(x,out,t,f,d,v,metal=0)=>(metal?[[1,1],[1.48,.7],[1.93,.6],[2.71,.5],[3.64,.35],[5.1,.2]]:[[1,1],[2,.5],[2.4,.28],[3,.22],[4.5,.14],[6.7,.07]]).forEach(([k,w],i)=>{const o=x.createOscillator(),g=x.createGain(),z=d/(1+i*.45);o.frequency.value=f*k;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v*w,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+z);o.connect(g).connect(out);o.start(t);o.stop(t+z+.02)});
SFX.tambor=(x,out,t,v,k=1)=>{SFX.tono(x,out,t,165*k,46*k,.5,v);SFX.golpe(x,out,t,210*k,.14,v*.9,.7)};
/* soplido largo que sube o baja */
SFX.viento=(x,out,t,d,f0,f1,v)=>{if(!ruido||ruido.sampleRate!==x.sampleRate)SFX.golpe(x,out,t,900,.01,.0001);const s=x.createBufferSource(),b=x.createBiquadFilter(),g=x.createGain();s.buffer=ruido;s.loop=true;b.type='bandpass';b.Q.value=1.6;b.frequency.setValueAtTime(f0,t);b.frequency.exponentialRampToValueAtTime(f1,t+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+d*.8);g.gain.linearRampToValueAtTime(.0001,t+d);s.connect(b).connect(g).connect(out);s.start(t);s.stop(t+d+.02)};
/* bajo que también se oye en un teléfono: el grave y sus armónicos */
SFX.grave=(x,out,t,f0,f1,d,v)=>{SFX.tono(x,out,t,f0,f1,d,v);SFX.tono(x,out,t,f0*2.01,f1*2.01,d*.8,v*.4,'triangle');SFX.tono(x,out,t,f0*3,f1*3,d*.5,v*.18,'triangle')};
/* satura: da cuerpo y rabia sin subir el volumen */
SFX.sucio=(x,out,k=3)=>{const s=x.createWaveShaper(),a=new Float32Array(257);for(let i=0;i<257;i++)a[i]=Math.tanh(k*(i/128-1))/Math.tanh(k);s.curve=a;s.connect(out);return s};
const soplo=(x,t,d)=>{if(!ruido||ruido.sampleRate!==x.sampleRate)SFX.golpe(x,x.createGain(),t,900,.01,.0001);const s=x.createBufferSource();s.buffer=ruido;s.loop=true;s.start(t,Math.random()*.3);s.stop(t+d+.03);return s};
/* onda de choque: entra de golpe y se va apagando y oscureciendo */
SFX.onda=(x,out,t,d,f0,f1,v)=>{const s=soplo(x,t,d),l=x.createBiquadFilter(),g=x.createGain();l.type='lowpass';l.Q.value=.4;l.frequency.setValueAtTime(f0,t);l.frequency.exponentialRampToValueAtTime(f1,t+d*.85);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(l).connect(g).connect(out)};
/* respiración: sale=0 toma aire, sale=1 lo suelta con un hilo de voz */
SFX.respira=(x,out,t,d,v,sale,k=1)=>{const s=soplo(x,t,d),g=x.createGain();g.gain.setValueAtTime(.0001,t);if(sale){g.gain.linearRampToValueAtTime(v,t+d*.16);g.gain.exponentialRampToValueAtTime(.0001,t+d)}else{g.gain.exponentialRampToValueAtTime(v,t+d*.8);g.gain.linearRampToValueAtTime(.0001,t+d)}g.connect(out);
 for(const[a,b,q,w]of sale?[[900,430,1.6,1],[2300,1300,2.4,.5]]:[[420,1050,1.8,1],[1500,2700,2.6,.55]]){const f=x.createBiquadFilter(),h=x.createGain();f.type='bandpass';f.Q.value=q;h.gain.value=w;f.frequency.setValueAtTime(a*k,t);f.frequency.exponentialRampToValueAtTime(b*k,t+d);s.connect(f).connect(h).connect(g)}
 if(sale)SFX.tono(x,out,t+.03,215*k,140*k,d*.7,v*.16,'triangle')};
/* bestia: garganta grave que vibra; p = tono. No grita, ruge */
SFX.fiera=(x,out,t,d,p,v)=>{const z=SFX.sucio(x,out,2.4),g=x.createGain(),am=x.createGain(),lf=x.createOscillator(),lg=x.createGain();lf.type='triangle';lf.frequency.setValueAtTime(31,t);lf.frequency.linearRampToValueAtTime(17,t+d);lg.gain.value=.42;am.gain.value=.58;lf.connect(lg).connect(am.gain);lf.start(t);lf.stop(t+d+.03);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+d*.14);g.gain.setValueAtTime(v,t+d*.5);g.gain.exponentialRampToValueAtTime(.0001,t+d);am.connect(g).connect(z);
 const bo=[[430,760,330,2.2,1],[1050,1500,700,3,.6],[2300,2600,1500,4,.25]].map(([a,b,e,q,w])=>{const f=x.createBiquadFilter(),h=x.createGain();f.type='bandpass';f.Q.value=q;h.gain.value=w;f.frequency.setValueAtTime(a,t);f.frequency.linearRampToValueAtTime(b,t+d*.28);f.frequency.linearRampToValueAtTime(e,t+d);f.connect(h).connect(am);return f});
 for(const[k,w]of[[1,.8],[1.013,.7],[.5,.9],[1.49,.3]]){const o=x.createOscillator(),h=x.createGain();o.type='sawtooth';h.gain.value=w;o.frequency.setValueAtTime(p*k*.72,t);o.frequency.linearRampToValueAtTime(p*k*1.28,t+d*.24);o.frequency.linearRampToValueAtTime(p*k*.56,t+d);o.connect(h);for(const f of bo)h.connect(f);o.start(t);o.stop(t+d+.03)}const s=soplo(x,t,d),h=x.createGain();h.gain.value=.8;s.connect(h);for(const f of bo)h.connect(f)};
/* metales: trompetas y trombones que abren brillantes y se asientan */
SFX.metal=(x,out,t,fs,d,v)=>{const l=x.createBiquadFilter(),g=x.createGain(),n=v/Math.sqrt(fs.length),m=Math.max(...fs);l.type='lowpass';l.Q.value=.9;l.frequency.setValueAtTime(m*1.2,t);l.frequency.linearRampToValueAtTime(Math.min(9000,m*7),t+.07);l.frequency.exponentialRampToValueAtTime(m*2.4,t+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(n,t+.035);g.gain.setValueAtTime(n*.8,t+d*.65);g.gain.linearRampToValueAtTime(.0001,t+d);l.connect(g).connect(out);for(const f of fs)for(const e of[.996,1.003]){const o=x.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(f*e*.985,t);o.frequency.linearRampToValueAtTime(f*e,t+.05);o.connect(l);o.start(t);o.stop(t+d+.03)}};
/* explosión grande: grave saturado, onda larga y una réplica */
SFX.explota=(x,out,t,v,d=2)=>{const z=SFX.sucio(x,out,2.2);SFX.grave(x,z,t,150,27,d*.7,.7*v);SFX.golpe(x,z,t,95,.48,1.5*v,.5);SFX.onda(x,out,t,d,7600,130,.62*v);SFX.grave(x,z,t+.34,96,24,d*.6,.42*v)};
/* órgano de catedral: cada nota lleva sus armónicos, como los tubos */
SFX.organo=(x,out,t,fs,d,v)=>{const g=x.createGain(),n=v/Math.sqrt(fs.length*2.4);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(n,t+.06);g.gain.setValueAtTime(n,t+d*.8);g.gain.linearRampToValueAtTime(.0001,t+d);g.connect(out);const h=[0,1,.62,.34,.26,.04,.16,0,.1],w=x.createPeriodicWave(new Float32Array(9),new Float32Array(h));for(const f of fs)for(const e of[.5,1,1.003]){const o=x.createOscillator();o.setPeriodicWave(w);o.frequency.value=f*e;o.connect(g);o.start(t);o.stop(t+d+.02)}};
/* coro: varias voces que cantan "aaa" con un poco de temblor */
SFX.voces=(x,out,t,fs,d,v)=>{const g=x.createGain(),n=v/Math.sqrt(fs.length);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(n,t+Math.min(.28,d*.3));g.gain.setValueAtTime(n,t+d*.7);g.gain.linearRampToValueAtTime(.0001,t+d);g.connect(out);const b=[[730,4,1],[1150,6,.6],[2700,8,.3]].map(([f,q,w])=>{const y=x.createBiquadFilter(),k=x.createGain();y.type='bandpass';y.frequency.value=f;y.Q.value=q;k.gain.value=w;y.connect(k).connect(g);return y});
 const u=x.createGain();u.gain.value=1.22;for(const y of b)u.connect(y);const l=x.createOscillator();l.frequency.value=5.4;l.start(t);l.stop(t+d+.02);
 fs.forEach((f,i)=>{const k=x.createGain();k.gain.value=f*(.006+i%3*.0012);l.connect(k);for(const e of[.996,1.005]){const o=x.createOscillator();o.type='sawtooth';o.frequency.value=f*e;k.connect(o.frequency);o.connect(u);o.start(t);o.stop(t+d+.02)}})};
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
 /* panza llena: hipo cortito y un eructito gracioso */
 hipo(x,o,t){const p=.95+Math.random()*.12;SFX.tono(x,o,t,430*p,980*p,.09,.26,'triangle');SFX.tono(x,o,t+.08,520*p,300*p,.07,.12)},
 eructo(x,o,t){for(let i=0;i<6;i++)SFX.tono(x,o,t+i*.055,(170-i*9)*(1+Math.random()*.12),120-i*7,.075,.3,'sawtooth');SFX.golpe(x,o,t,260,.34,.5,1.6)},
 feliz(x,o,t){const p=.94+Math.random()*.14;[[700,1100],[880,1400],[760,1250]].forEach(([a,b],i)=>SFX.tono(x,o,t+i*.12,a*p,b*p,.11,.18,'triangle'))},
 /* evolución de las primeras formas: un capullo que sube y se abre. Cada etapa suena un poco más alta que la anterior */
 capullo(x,o,t,a){const k=2**((a.i||1)/6),e=SFX.eco(x,o,.16,.35,.35);SFX.viento(x,o,t,1.5,350,2600,.12);[294,330,392,440,494,587,659,784,880,988].forEach((f,i)=>SFX.tono(x,e,t+1.42*(1-(1-i/10)**1.5),f*k,f*k*1.003,.34,.05+i*.006,'triangle'));SFX.acorde(x,o,t,[147*k,220*k],1.55,.1,{ata:1.3,f0:200,f1:1500})},
 evolucion(x,o,t,a){const k=2**((a.i||1)/6),e=SFX.eco(x,o,.21,.4,.45);SFX.tambor(x,o,t,.5);SFX.golpe(x,o,t,2400,.5,.16,.5);SFX.acorde(x,o,t,[196,294,392,494,587].map(f=>f*k),1.7,.3,{ata:.03,f0:3600,f1:700,tipo:'triangle'});[784,988,1175,1568,1976].forEach((f,i)=>SFX.campana(x,e,t+.05+i*.075,f*k,.9,.07))},
 rugido(x,o,t){SFX.fiera(x,o,t,1.05,104,.75);SFX.golpe(x,o,t,210,.45,.7,.9)},
 burbuja(x,o,t){const p=.94+Math.random()*.14;SFX.tono(x,o,t,300*p,820*p,.12,.24);SFX.tono(x,o,t+.05,620*p,1180*p,.07,.1,'triangle')},
 pop(x,o,t){SFX.tono(x,o,t,900,1700,.05,.22,'triangle');SFX.golpe(x,o,t,3400,.04,.3,1)},
 salto:(x,o,t)=>SFX.tono(x,o,t,300,720,.12,.16,'square'),
 pisar:(x,o,t)=>SFX.tono(x,o,t,520,160,.1,.22,'square'),
 carta:(x,o,t)=>SFX.golpe(x,o,t,2600,.06,.5,1),
 cosecha(x,o,t){SFX.golpe(x,o,t,900,.1,.5);[523,659,784].forEach((f,i)=>SFX.tono(x,o,t+.05+i*.08,f,f*1.02,.16,.18,'triangle'))},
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
/* ---------- música del jefe: lenta, desafinada y con latidos. fase 0 = sala; 1 a 3 = cada vez más rápida y tensa ----------
   Cada monstruo tiene su instrumento: cajita de música, órgano, tambores, cantos de ballena o cristales del espacio. */
let temaJefe=null;
const JMUS={risas:[50,[0,1,3,6,7,8,11]],hueso:[45,[0,2,3,5,7,8,11]],ceniza:[41,[0,1,4,5,7,8,10]],abismo:[43,[0,1,3,5,6,8,10]],vacio:[47,[0,2,4,6,8,10,11]]};
function compasJefe(x,out,t){const{id,fase:f}=temaJefe,[b,E]=JMUS[id]||JMUS.risas,d=[4.4,3.2,2.56,1.92][f],n=compasN++,q=d/8,v=[1,1.05,1.12,1.2][f],al=k=>Math.random()*k|0,es=(i,o=0)=>b+12*o+E[(i%7+7)%7]+12*Math.floor(i/7);
 const raiz=[0,0,1,0,3,3,1,4][n%8];
 /* nota pedal con su vecina de al lado: el choque es lo que pone los pelos de punta */
 nota(x,out,t,es(raiz)-12,d*1.2,.12*v,d*.2,'sawtooth');nota(x,out,t,es(raiz)-11.95,d*1.2,.06*v,d*.35,'sawtooth');nota(x,out,t+d*.3,es(raiz)+13,d,.022,d*.4,'sine');
 /* corazón */
 for(let i=0;i<(f>2?4:f>1?3:2);i++){const s=t+i*d/(f>2?4:f>1?3:2);SFX.tono(x,out,s,74,38,.2,.62*v);SFX.tono(x,out,s+.2,64,34,.18,.42*v)}
 if(id=='risas'){/* vals de cajita de música, un poco desafinado */const m=[[0,4,2],[0,4,3],[1,5,3],[0,4,6]][n%4];for(let k=0;k<(f?2:1);k++)for(let i=0;i<3;i++){const s=t+(k*3+i)*d/(f?6:3);nota(x,out,s,es(m[i],2)+(Math.random()-.5)*.35,1.3,.1,.004,'triangle');if(i)nota(x,out,s,es(m[i]-2,1),.3,.05,.01,'square')}if(n%4==3)nota(x,out,t+d*.7,es(6,3)-.4,1.8,.05,.004,'sine')}
 if(id=='hueso'){for(const i of[0,2,4])nota(x,out,t,es(raiz+i,1),d*1.05,.045,.09,'square');nota(x,out,t,es(raiz,2),d,.022,.1,'square');for(let i=0;i<8;i++)if((i*3+n)%8<(f?4:2))SFX.golpe(x,out,t+i*q,1500+al(500),.05,.5,3);if(n%2)nota(x,out,t+d/2,es([4,3,1,6][n%4],2),d*.7,.05,.02,'triangle')}
 if(id=='ceniza'){for(let i=0;i<8;i++)if([1,0,0,1,0,0,1,f>1?1:0][i])SFX.golpe(x,out,t+i*q,100,.3,1.5,.7),SFX.tono(x,out,t+i*q,110,44,.24,.55);for(const i of[0,3])nota(x,out,t+(i?d/2:0),es(raiz+i,1),d*.5,.07,.05,'sawtooth');if(n%4==3)nota(x,out,t,es(1,2),d,.05,d*.6,'sawtooth')}
 if(id=='abismo'){const s=t+Math.random()*d*.3;SFX.tono(x,out,s,hz(es(raiz+4,1)),hz(es(raiz+1,1)),d*.8,.1);SFX.tono(x,out,s+d*.4,hz(es(raiz,1)),hz(es(raiz+3,1)),d*.6,.06);nota(x,out,t,es(4,3),1.6,.05,.004,'sine');for(let i=0;i<5;i++)SFX.tono(x,out,t+Math.random()*d,260+al(300),700+al(400),.07,.04)}
 if(id=='vacio'){for(let i=0;i<8;i++)if(Math.random()<.55)nota(x,out,t+i*q,es([0,2,4,1,5,3,6,2][(i+n)%8],3),1.9,.034,.006,'sine');for(const i of[0,2,5])nota(x,out,t,es(i+n%2,1),d*1.1,.034,d*.75,'triangle');if(n%4==2)SFX.tono(x,out,t+d*.4,1900,60,d*.55,.06)}
 /* fase 2: bajo corriendo; fase 3: cuerdas de alarma */
 if(f>1)for(let i=0;i<8;i++)nota(x,out,t+i*q,es(raiz+[0,0,1,0,0,0,4,1][i])-(i%2?0:12),q*.9,.12,.01,'sawtooth');
 if(f>2)for(let i=0;i<16;i++)nota(x,out,t+i*q/2,es(raiz+[4,5][(i>>1)%2],2)+(n%4==3?i*.12:0),q*.45,.034,.006,'sawtooth');
 return d}
/* ---------- la música de cada forma: cambia justo cuando Menki evoluciona ----------
   Saiyajin: tambores y quintas. Ciel: marimba y tambores que rebotan. Galáctica: espacio abierto. GkHellsing: clavecín y tictac. TTO: arpa, coro y ecos de las otras tres. Titán: guerra lenta. */
const FMUS={ssj:[2.6,[[40,47,52],[36,43,48],[38,45,50],[40,47,52],[40,47,52],[43,50,55],[38,45,50],[35,42,47]],[64,67,69,71,74,76,79,81]],
 ciel:[2.48,[[40,56,59,64],[45,57,61,64],[47,59,63,66],[40,56,59,64],[49,56,61,64],[45,57,61,64],[47,59,63,66],[40,59,64,68]],[68,71,73,76,78,80,83,85]],
 gal:[4.6,[[38,57,61,66],[35,54,57,62],[43,55,59,66],[45,57,61,64],[42,57,61,64],[43,54,59,62],[40,55,59,66],[45,57,62,64]],[74,76,78,80,81,85,86,88]],
 gk:[3.6,[[38,57,62,65],[43,55,58,62],[45,57,61,64],[38,57,62,65],[46,58,62,65],[43,55,58,62],[45,55,61,64],[38,53,57,62]],[62,64,65,67,69,70,73,74]],
 tto:[3.3,[[43,55,59,62],[38,54,57,62],[40,55,59,64],[36,55,60,64],[47,55,59,62],[45,57,60,64],[38,57,60,66],[43,59,62,67]],[67,69,71,72,74,76,78,79]],
 titan:[4.2,[[36,48,51,55],[44,48,51,56],[46,50,53,58],[36,48,51,55],[41,48,53,56],[44,48,51,56],[43,47,50,55],[36,48,51,55]],[60,62,63,65,67,68,71,72]]};
function compasForma(x,out,t,f,juego){const[d0,A,E]=FMUS[f],n=compasN++,a=A[n%8],d=d0*(juego?.82:1),al=k=>Math.random()*k|0,baja=m=>m-12,vol=x.createGain();vol.gain.value=1.35;vol.connect(out);out=vol;
 const canta=(k,p,dur,v,tipo,o2)=>{for(let i=0;i<k;i++){if(Math.random()>p)continue;ultima=clampN(ultima+[-2,-1,-1,1,1,2][al(6)]);let m=E[ultima];if(i==0)m=a[1+al(a.length-1)]+(a[1]<56?12:0);const s=t+i*d/k;nota(x,out,s,m,dur,v,.012,tipo);if(o2)nota(x,out,s,m+12,dur*.5,v*.22,.008,'sine')}};
 if(f=='ssj'){for(const m of a.slice(1))nota(x,out,t,m+12,d*1.1,.026,.12,'sawtooth');for(let i=0;i<8;i++)nota(x,out,t+i*d/8,a[0]+(i%4==3?12:0),d/8*.85,.075,.01,'triangle');for(const[i,v]of[[0,.34],[3,.2],[4,.3],[7,.16]])SFX.tono(x,out,t+i*d/8,130,48,.22,v);if(n%2)SFX.golpe(x,out,t+d*.75,1500,.06,.09,1);canta(8,juego?.55:.4,.7,.05,'triangle',1);if(n%8==7)[64,67,71,76].forEach((m,i)=>nota(x,out,t+d*(.5+i*.11),m,.8,.045,.01,'sawtooth'))}
 if(f=='ciel'){for(const i of[1,3,5,7])for(const m of a.slice(1))nota(x,out,t+i*d/8,m+(i==7?12:0),.2,.032,.004,'triangle');for(const[i,k]of[[0,0],[3,0],[4,7],[6,0]])nota(x,out,t+i*d/8,a[0]+k,d/8*1.3,.1,.008,'sine');for(const[i,v]of[[0,.3],[1.5,.15],[2.25,.18],[3,.15],[4,.26],[5.5,.15],[6.25,.18]])SFX.tono(x,out,t+i*d/8,i%4?190:140,i%4?80:52,.16,v);for(let i=0;i<4;i++)SFX.golpe(x,out,t+(i*2+1)*d/8,6200,.03,.06,2);canta(8,juego?.62:.48,.5,.07,'triangle',1);if(n%8==7)[76,80,83,88].forEach((m,i)=>nota(x,out,t+d*(.5+i*.1),m,.5,.05,.005,'triangle'))}
 if(f=='gal'){for(const m of a.slice(1)){nota(x,out,t,m,d*1.35,.036,d*.42,'triangle');nota(x,out,t+.1,m+12.04,d*1.2,.012,d*.5,'sine')}nota(x,out,t,a[0],d*1.1,.1,d*.2,'sine');const p=juego?16:12;for(let i=0;i<p;i++)if((i*5+n)%7<4)nota(x,out,t+i*d/p,a[1+(i+n)%3]+12+(i%4==3?12:0),1.5,.022,.006,'sine');canta(4,.5,2.4,.05,'sine',1);if(n%4==2)SFX.tono(x,out,t+Math.random()*d*.5,2600,900,.8,.02)}
 if(f=='gk'){for(const m of a.slice(1))nota(x,out,t,m,d*1.05,.022,.25,'square');nota(x,out,t,a[0],d,.1,.05,'triangle');const l=[a[1],a[2],a[3],a[2],a[3]+(n%2?0:12),a[2]],p=juego?12:6;for(let i=0;i<p;i++){const m=l[i%6]+12;nota(x,out,t+i*d/p,m,.42,.03,.004,'square');nota(x,out,t+i*d/p,m+12,.22,.012,.003,'sawtooth')}for(let i=0;i<4;i++)SFX.golpe(x,out,t+i*d/4,i%2?1900:2900,.025,.13,5);canta(6,.34,1.1,.05,'triangle',0);if(n%8==0)[1,2.4,3].forEach((k,i)=>nota(x,out,t,50+12*Math.log2(k),3.4,.06/(i+1),.006,'sine'))}
 if(f=='tto'){for(const m of a.slice(1)){nota(x,out,t,m,d*1.25,.034,d*.28,'triangle');nota(x,out,t,m+12,d*1.15,.011,d*.35,'sawtooth')}nota(x,out,t,a[0],d,.11,.05,'sine');const p=juego?16:12;for(let i=0;i<p;i++){const j=i%6;nota(x,out,t+i*d/p,[a[1],a[2],a[3],a[1]+12,a[2]+12,a[3]+12][j<4?j:9-j]+12,1.1,.02,.005,'sine')}/* recuerda por turnos a las tres formas que lleva dentro */const r=n%12;if(r==3)for(const i of[0,1,2,3])SFX.tono(x,out,t+i*d/4,130,50,.2,.22);if(r==7)for(let i=0;i<5;i++)nota(x,out,t+d*.4+i*.12,86-i*3,1.4,.024,.005,'sine');if(r==11)for(let i=0;i<6;i++)nota(x,out,t+i*d/6,a[1+i%3]+12,.3,.022,.004,'square');canta(8,.42,1.3,.06,'sine',1);if(n%4==0)nota(x,out,t,91,2.6,.022,.004,'sine')}
 if(f=='titan'){nota(x,out,t,a[0],d*1.1,.075,.3,'sawtooth');nota(x,out,t,a[0]+.08,d*1.1,.05,.4,'sawtooth');for(const m of a.slice(1)){nota(x,out,t,m,d*1.1,.034,d*.25,'sawtooth');nota(x,out,t,m+12,d,.014,d*.4,'triangle')}for(const[i,v]of[[0,.55],[1.5,.24],[2,.4],[4,.5],[5.5,.24],[6,.36],[7,.3],[7.5,.34]]){SFX.tono(x,out,t+i*d/8,104,38,.34,v);SFX.golpe(x,out,t+i*d/8,180,.08,v*.4,.7)}const m=[[7,4],[5,4],[4,2],[4,0]][n%4];nota(x,out,t,E[m[0]],d*.62,.055,.05,'sawtooth');nota(x,out,t+d*.6,E[m[1]],d*.6,.05,.05,'sawtooth');nota(x,out,t,baja(E[m[0]]),d*.62,.045,.06,'triangle');if(n%4==3)SFX.tono(x,out,t+d*.5,60,34,1.2,.3);if(juego)for(let i=0;i<8;i++)nota(x,out,t+i*d/8,a[0]+12,d/8*.7,.05,.01,'sawtooth')}
 FCOMP[f]?.(x,out,t,d,n,a,E,al,canta); // las fases nuevas están en voces.js
 return d}
const clampN=n=>Math.max(0,Math.min(7,n));
/* durante la evolución la música se calla para que se oiga la escena, y vuelve ya cambiada */
let callaA=0;function callaMusica(d){if(!AC||!musica||!sonidoOn)return;const t=AC.currentTime;callaA=t+d;compasT=callaA;compasN=0;musica.gain.cancelScheduledValues(t);musica.gain.setTargetAtTime(0,t,.18);musica.gain.setTargetAtTime(VOL.m*1.3,callaA-.1,.5)}
const formaMusica=()=>typeof stage=='number'&&typeof me!='undefined'&&me?FMUS[STAGES[stage]?.forma]&&STAGES[stage].forma:'';
setInterval(()=>{if(!sonidoOn||!VOL.m||!AC||AC.state!='running'||document.hidden)return;const t=AC.currentTime;if(compasT<t)compasT=t+.15;if(compasT<t+.9){const j=document.body.classList.contains('playing'),f=formaMusica();compasT+=temaJefe?compasJefe(AC,musica,compasT):f?compasForma(AC,musica,compasT,f,j):compas(AC,musica,compasT,j)}},300);
function aplicaVol(){if(!AC)return;const t=AC.currentTime;master.gain.setTargetAtTime(sonidoOn?VOL.s:0,t,.03);if(!sonidoOn||t>=callaA)musica.gain.setTargetAtTime(sonidoOn?VOL.m*1.3:0,t,.12)}
function ponVol(k,v){VOL[k]=v;try{localStorage.setItem('menki-vol-'+k,v)}catch{}despertarAudio();aplicaVol()}

/* ===== datos.js ===== */
/* Datos del juego: comidas, probabilidades, etapas y jugadores de prueba. */
const $=i=>document.getElementById(i),R=Math.random,sin=Math.sin,PI=Math.PI,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const O='stroke="#4a2440" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
/* v = puntos, w = probabilidad en % (suman 100). La Ancestral (la 5) es la mejor: da de 60 a 150 al azar.
   Los números de cada comida no cambian nunca, porque están guardados en la base; ORDEN dice cómo se muestran. */
const FOODS=[
 {n:'Manzana',v:1,w:32,s:`<path ${O} fill="#e8433f" d="M32 20c-10-8-24-2-24 14 0 14 10 24 17 24 4 0 5-2 7-2s3 2 7 2c7 0 17-10 17-24 0-16-14-22-24-14z"/><path fill="#ff8d78" d="M15 32c0-6 4-9 8-9-3 3-4 8-4 13-2 1-4 0-4-4z"/><path ${O} fill="none" d="M32 20c0-6 1-9 4-13"/><path ${O} fill="#6cb04a" d="M36 13c4-7 11-7 15-5-3 6-9 8-15 5z"/>`},
 {n:'Bollo',v:2,w:22,s:`<path ${O} fill="#fff3df" d="M6 44C6 26 20 12 32 12s26 14 26 32c0 8-10 10-26 10S6 52 6 44z"/><path fill="#efd3b4" d="M10 48c8 4 36 4 44-1-2 5-12 5-22 5s-20 0-22-4z"/><path ${O} fill="none" d="M32 13c-2 5-7 9-11 10M32 13c0 6 0 9-1 13M32 13c2 5 7 9 11 10"/>`},
 {n:'Pizza',v:3,w:14,s:`<path ${O} fill="#ffd15c" d="M9 18 34 59 57 15z"/><path ${O} fill="#d98a3d" d="M6 19C16 6 46 2 59 13c2 4-1 7-4 6-13-6-31-4-44 4-4 1-6-1-5-4z"/><g fill="#dd4a38"><circle cx="26" cy="28" r="5"/><circle cx="42" cy="25" r="5"/><circle cx="34" cy="42" r="5"/></g>`},
 {n:'Muslo',v:5,w:8,s:`<path ${O} fill="#fff7ea" d="m37 41 11 10c-1 5 4 8 7 5 2-2 1-4 1-4s4 0 5-3c1-4-3-7-7-5L43 34z"/><path ${O} fill="#c8703a" d="M8 28C6 14 18 5 30 8c14 3 20 16 16 27-3 9-14 12-23 9S9 36 8 28z"/><path fill="#eda262" d="M14 25c0-7 6-12 13-11-6 3-8 8-8 14-2 2-5 1-5-3z"/>`},
 {n:'Pastel',v:20,w:2.5,s:`<path ${O} fill="#ffe3b8" d="M8 34h48v20c0 4-48 4-48 0z"/><path ${O} fill="#ff91a9" d="M8 34c0-14 48-14 48 0v6c-4 6-8 6-10 0-3 7-9 7-12 0-3 7-9 7-12 0-3 6-10 6-14 0z"/><path ${O} fill="#e8433f" d="M32 9c8 0 8 6 6 10s-10 4-12 0-2-10 6-10z"/><path ${O} fill="none" d="M32 9c1-4 3-5 6-6"/>`},
 {n:'Ancestral',v:0,w:1,s:`<circle cx="32" cy="35" r="29" fill="#fff3b0"/><path ${O} fill="#3aa3dd" d="M31 17C18 18 11 11 11 3c11 0 18 5 20 14zM33 17c13 1 20-6 20-14-11 0-18 5-20 14z"/><path ${O} fill="#413a5c" d="M32 18c-6-6-6-12 0-17 6 5 6 11 0 17z"/><path ${O} fill="#f3ba42" d="M32 17c14 0 22 9 22 21S45 60 32 60 10 50 10 38s8-21 22-21z"/><path fill="#ffe28a" d="M16 36c0-8 5-12 11-13-4 5-6 10-6 16-2 2-5 1-5-3z"/><path fill="none" stroke="#1583b8" stroke-width="4.5" stroke-linecap="round" d="M26 31c4-5 13-2 10 4s-11 6-8 12c2 4 8 3 10 0"/>`},
 {n:'Helado',v:4,w:9,s:`<path ${O} fill="#e0a052" d="M19 33h26L32 61z"/><path fill="none" stroke="#a9692a" stroke-width="2" d="M24 35l12 16M32 35l7 9M40 35 28 51M32 35l-7 9"/><path ${O} fill="#ff9dc0" d="M13 34c-3-7 2-11 5-12C17 11 24 5 32 5s15 6 14 17c3 1 8 5 5 12-3 5-7 4-9 0-2 5-7 5-10 0-3 5-8 5-10 0-2 4-6 5-9 0z"/><path fill="#ffd3e4" d="M21 21c0-6 4-10 9-11-3 4-4 7-4 11-1 2-5 2-5 0z"/><g stroke-width="2.6" stroke-linecap="round"><path stroke="#5fc8f2" d="M34 14l3 2"/><path stroke="#ffe14a" d="M40 21l-1 3"/><path stroke="#8fe08a" d="M31 23l3-1"/></g><circle ${O} fill="#e8433f" cx="33" cy="5" r="3.6"/>`},
 {n:'Taco',v:6,w:5,s:`<path ${O} fill="#6cb04a" d="M9 41c-3-7 2-9 3-13 1-5 7-6 9-10 3-5 9-2 12-5 5-3 9 2 13 4 5 1 5 7 8 10 3 4 4 9 1 14z"/><path fill="#e8433f" d="M18 24l7-6 6 5-4 7zM36 18l8 2 1 8-8 1z"/><path fill="#ffe28a" d="M29 17l4 0 1 12-5 0z"/><path ${O} fill="#f6bf4f" d="M5 50c-1-16 12-27 26-27s28 11 28 27c0 5-54 5-54 0z"/><path fill="#ffe08f" d="M11 45c2-10 10-16 18-17-8 5-11 11-12 18-2 2-6 2-6-1z"/><g fill="#d28f28"><circle cx="37" cy="35" r="2"/><circle cx="46" cy="44" r="2"/><circle cx="32" cy="45" r="2"/></g>`},
 {n:'Sushi',v:8,w:3.5,s:`<path ${O} fill="#2c3d38" d="M9 26v20c0 13 46 13 46 0V26z"/><path fill="#48625a" d="M14 35v13q3 4 7 5V38z"/><ellipse ${O} fill="#fff" cx="32" cy="26" rx="23" ry="14"/><path fill="none" stroke="#dfe3ef" stroke-width="2" stroke-linecap="round" d="M15 24l3 2M20 33l3-1M44 33l3-2M47 21l2 2M30 36l3 0"/><ellipse ${O} fill="#ff8a5c" cx="26" cy="25" rx="8" ry="6"/><ellipse ${O} fill="#8fd06a" cx="39" cy="26" rx="6" ry="5"/><path fill="none" stroke="#ffd0b5" stroke-width="2" d="M21 25q5-4 10 0"/>`},
 {n:'Ramen',v:12,w:2,s:`<path fill="none" stroke="#c9b6d8" stroke-width="3" stroke-linecap="round" d="M20 12q-4-4 0-8M32 11q-4-5 0-9M44 12q-4-4 0-8"/><path ${O} fill="#ffcf6b" d="M8 32c0-15 48-15 48 0z"/><path fill="none" stroke="#e09a2c" stroke-width="2.4" d="M13 29q5-9 10 0M21 28q5-9 10 0M30 29q5-9 10 0"/><ellipse ${O} fill="#fff" cx="43" cy="24" rx="8" ry="7"/><circle fill="#ff9426" cx="43" cy="25" r="4"/><path ${O} fill="#2c3d38" d="M12 14h10v16H12z"/><path ${O} fill="#d8473f" d="M4 31h56c0 14-9 22-16 24v5H20v-5C13 53 4 45 4 31z"/><path fill="#ff8276" d="M11 36c1 8 5 12 10 15-1-5-3-10-3-15z"/><path fill="none" stroke="#ffe3b8" stroke-width="3" d="M27 43h5v-4h5v7h-13"/>`},
 {n:'Fruta dragón',v:25,w:1,s:`<circle cx="32" cy="34" r="29" fill="#ffd9f0"/><path ${O} fill="#6cb04a" d="M32 18c-9-2-11-9-9-15 6 2 9 6 9 11 0-5 3-10 10-12 1 8-2 14-10 16zM11 30C4 29 2 23 3 18c6 1 10 5 11 9zM53 30c7-1 9-7 8-12-6 1-10 5-11 9zM12 45c-6 2-9-1-10-5 5-2 9-1 12 1zM52 45c6 2 9-1 10-5-5-2-9-1-12 1z"/><path ${O} fill="#e83f8f" d="M32 14c14 0 22 10 22 23S45 61 32 61 10 50 10 37s8-23 22-23z"/><path ${O} fill="#fff" d="M34 22c11 1 14 9 13 18-1 10-7 15-14 14-8-1-11-8-10-17 1-8 5-15 11-15z"/><g fill="#3a2130"><circle cx="32" cy="29" r="1.8"/><circle cx="39" cy="32" r="1.8"/><circle cx="30" cy="37" r="1.8"/><circle cx="37" cy="40" r="1.8"/><circle cx="42" cy="44" r="1.8"/><circle cx="32" cy="46" r="1.8"/><circle cx="37" cy="49" r="1.8"/></g>`}];
const ORDEN=[0,1,2,6,3,7,8,9,4,10,5],RARA=i=>i==4||i==5||i==10,nivel=i=>Math.max(0,ORDEN.indexOf(i))/2; // nivel: de 0 (manzana) a 5 (Ancestral)
FOODS.forEach(f=>{
 f.svg=`<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 64 64" aria-hidden="true">${f.s}</svg>`;
 f.img=document.createElement('canvas');f.img.width=f.img.height=128; // se rasteriza una sola vez: más fluido en móviles
 const im=f.im=new Image();f.pinta=()=>{if(!im.complete||!im.naturalWidth)return;const x=f.img.getContext('2d');x.clearRect(0,0,128,128);x.drawImage(im,0,0,128,128);f.lista=true};im.onload=f.pinta;im.src='data:image/svg+xml,'+encodeURIComponent(f.svg)});
/* algunos teléfonos vacían los dibujos guardados al cambiar de app: por eso se repintan al volver y al abrir un juego */
const repinta=()=>{for(const f of FOODS){f.lista=false;f.pinta()}};
document.addEventListener('visibilitychange',()=>document.hidden||repinta());
/* Probabilidad en % según de dónde sale la comida. Las mismas están en _sorteo() y _sorteo_juego() de la base. */
const SUERTE={gratis:FOODS.map(f=>f.w),lluvia:[27,20,15,10,3.5,1.5,9,6,4,2.5,1.5],otros:[22,18,15,11,4.5,2,10,7,5,3.5,2]};
const pick=(w=SUERTE.gratis)=>{let r=R()*100,i=0;while((r-=w[i])>0&&i<w.length-1)i++;return i};
const STAGES=[
 {n:'Huevo',at:0,s:.95},
 {n:'Cría',at:80,s:.66,hr:1.18,bw:.8,bh:.62,wing:.42,nf:3,tail:.6},
 {n:'Joven',at:220,s:.78,hr:1.08,bw:.92,bh:.82,wing:.7,nf:4,tail:.8,scarf:1},
 {n:'Menki',at:600,s:.9,hr:1,bw:1.12,bh:.98,wing:1,nf:5,tail:1,scarf:1,gem:1,rune:1},
 {n:'Ancestral',at:1500,s:.98,hr:.98,bw:1.32,bh:1.02,wing:1.12,nf:6,tail:1.2,scarf:1,gem:1,rune:1,old:1},
 /* formas finales: se dibujan con formas.js. flota = cuánto se eleva del suelo */
 {n:'Samurái Sakura',at:2050,s:.97,hr:1,bw:1.1,bh:1.04,wing:1,nf:6,tail:1.1,forma:'samu',som:'#5e1f35',nueva:1},
 {n:'Súper Saiyajin',at:2600,s:.97,hr:1,bw:1.12,bh:1.04,wing:1.02,nf:6,tail:1.1,forma:'ssj',som:'#7a3a12',scarf:1},
 {n:'Ciel',at:3300,s:.97,hr:1,bw:1.08,bh:1.03,wing:1.08,nf:6,tail:1.15,forma:'ciel',flota:10,som:'#3a67ad'},
 {n:'Faraón Dorado',at:3550,s:.97,hr:1,bw:1.14,bh:1.06,wing:1.08,nf:6,tail:1.15,forma:'faraon',som:'#5a3010',nueva:1},
 {n:'Cíber Neón',at:3800,s:.96,hr:1,bw:1.14,bh:1.05,wing:1.08,nf:6,tail:1.15,forma:'ciber',flota:8,som:'#120633',nueva:1},
 {n:'Galáctica',at:4000,s:.96,hr:1,bw:1.16,bh:1.04,wing:1.1,nf:6,tail:1.2,forma:'gal',flota:15,som:'#0b0930',scarf:1},
 {n:'Dragón de Jade',at:5000,s:.97,hr:1,bw:1.16,bh:1.06,wing:1.12,nf:6,tail:0,forma:'jade',flota:14,som:'#0c3a30',nueva:1},
 {n:'GkHellsing',at:6000,s:.98,hr:1,bw:1.14,bh:1.06,wing:1.12,nf:6,tail:1.2,forma:'gk',flota:12,som:'#12061f'},
 {n:'Rey Abisal',at:7500,s:.97,hr:1,bw:1.18,bh:1.08,wing:1.14,nf:6,tail:1.2,forma:'abisal',flota:16,som:'#021226',nueva:1},
 {n:'TTO',at:9000,s:.98,hr:1,bw:1.16,bh:1.08,wing:1.18,nf:6,tail:0,forma:'tto',flota:18,som:'#4a35a0'},
 {n:'Fénix',at:10500,s:.97,hr:1,bw:1.16,bh:1.1,wing:1.22,nf:7,tail:0,forma:'fenix',flota:20,som:'#4a1008',nueva:1},
 {n:'Señor del Tiempo',at:12000,s:.97,hr:1,bw:1.18,bh:1.1,wing:1.18,nf:7,tail:1.2,forma:'tiempo',flota:18,som:'#0e0b30',nueva:1},
 /* aquí deja de ser tierno. lim = grosor de brazos y patas */
 {n:'Titán Primordial',at:13500,s:.93,hr:.86,bw:1.5,bh:1.2,wing:1.3,nf:7,tail:1.35,forma:'titan',flota:6,som:'#050a1c',lim:1.3},
 {n:'Celestial',at:16500,s:.97,hr:.98,bw:1.24,bh:1.14,wing:1.3,nf:7,tail:0,forma:'celeste',flota:26,som:'#8a6a2a',lim:1.05,nueva:1},
 {n:'Origen',at:20000,s:.98,hr:.98,bw:1.26,bh:1.16,wing:1.34,nf:7,tail:0,forma:'origen',flota:30,som:'#050214',lim:1.08,nueva:1}];
/* Si a la base le falta ejecutar 13-fases-y-mascotas.sql se juega con las once etapas de antes (o diez, si tampoco tiene 10-ciel.sql).
   Devuelve true si cambió la lista. */
const TODAS=[...STAGES];
function cuadraEtapas(n){const l=n>=TODAS.length?TODAS:TODAS.filter(s=>!s.nueva&&(n>10||s.forma!='ciel'));if(l.length==STAGES.length)return false;STAGES.splice(0,STAGES.length,...l);return true}
/* Artefactos: c = precio en monedas, t = segundos que duran. Los mismos números están en comprar() de 02-administracion.sql. */
const ARTS=[
 {id:'cuchara',n:'Cuchara veloz',c:25,t:300,d:'Menki mastica el doble de rápido',s:`<path ${O} fill="#fff3b0" d="M4 22h14M2 32h12M6 42h10"/><path ${O} fill="#c9d3ea" d="M41 6c10 2 16 12 13 21-2 7-9 10-15 8L22 58c-2 3-8 0-6-4l16-24c-4-5-4-11-1-17 2-5 6-8 10-7z"/><path fill="#fff" d="M39 12c5-1 9 4 9 9-4-1-8-4-9-9z"/>`},
 {id:'tenedor',n:'Tenedor triple',c:60,t:240,d:'Da 3 comidas en cada bocado',s:`<path ${O} fill="#f3ba42" d="M16 5v18c0 7 5 10 11 12v21c0 5 10 5 10 0V35c6-2 11-5 11-12V5h-7v16h-5V5h-8v16h-5V5z"/><path fill="#fff" d="M30 38h3v16h-3z"/>`},
 {id:'cinta',n:'Cinta mágica',c:80,t:300,d:'Alimenta sola mientras miras',s:`<path ${O} fill="#413a5c" d="M12 38h40a9 9 0 0 1 0 18H12a9 9 0 0 1 0-18z"/><g fill="#8094e6" stroke="#4a2440" stroke-width="2"><circle cx="14" cy="47" r="5"/><circle cx="32" cy="47" r="5"/><circle cx="50" cy="47" r="5"/></g><path ${O} fill="#e8433f" d="M24 36c-8 0-10-16 0-17 3 0 4 1 5 1s2-1 5-1c10 1 8 17 0 17z"/><path ${O} fill="none" d="M44 14l8 7-8 7M29 19c0-4 1-6 3-8"/>`},
 {id:'festin',n:'Festín ancestral',c:180,t:180,d:'Rápido, solo y 5 por bocado',s:`<circle cx="32" cy="34" r="28" fill="#fff3b0"/><path ${O} fill="#3aa3dd" d="M8 40h48c0 12-9 19-24 19S8 52 8 40z"/><path ${O} fill="#f3ba42" d="M14 40c0-10 8-12 11-8 0-9 13-10 15-2 6-3 11 2 10 10z"/><path ${O} fill="none" d="M22 20q-4-5 0-9M32 18q-4-6 0-11M42 20q-4-5 0-9"/>`},
 {id:'trebol',n:'Trébol de la suerte',c:120,t:600,d:'Doble de monedas en los juegos',s:`<path ${O} fill="none" d="M32 34q0 16 10 25"/><g ${O} fill="#58b848"><path d="M31 31C16 34 8 27 11 20c2-6 9-6 11-2-2-6 2-11 7-9 6 2 6 12 2 22z"/><path d="M33 31c-4-10-4-20 2-22 5-2 9 3 7 9 2-4 9-4 11 2 3 7-5 14-20 11z"/><path d="M31 33c-15-3-23 4-20 11 2 5 9 5 11 1-1 6 3 10 8 8 5-3 5-12 1-20zM33 33c15-3 23 4 20 11-2 5-9 5-11 1 1 5-3 9-7 8-5-3-6-12-2-20z"/></g>`},
 {id:'miel',n:'Miel dorada',c:150,t:300,d:'Tus comidas dan la mitad más de puntos',s:`<path ${O} fill="#f6b52e" d="M12 22h40c7 9 7 28-3 38H15C5 50 5 31 12 22z"/><path fill="#ffdc7a" d="M13 30c-3 8-2 17 3 23 3-7 1-16 2-23z"/><path ${O} fill="#e58a1c" d="M10 22c0-9 44-9 44 0 0 6-3 6-5 3-1 9-8 9-9 1-2 5-7 5-8 0-3 9-9 8-10-1-3 5-12 5-12-3z"/><path ${O} fill="#c98a4b" d="M36 18 50 3l6 5-13 13z"/><path ${O} fill="#fff3df" d="M22 38h20v12H22z"/>`},
 {id:'regadera',n:'Regadera mágica',c:100,t:3600,d:'Adelanta 1 hora tu granja, menos los ancestrales',s:`<path ${O} fill="none" d="M20 25C20 7 44 7 44 25"/><path ${O} fill="#5fb4e8" d="M15 25h33l3 33H13z"/><path fill="#a9dcfa" d="M19 30h6l-1 23h-6z"/><path ${O} fill="#5fb4e8" d="M48 45 58 24l-4-3 8-4-1 11-3-1-8 28z"/><path ${O} fill="none" d="M15 32C2 32 2 48 13 49"/><path fill="#fff3b0" d="M35 33l3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/>`}];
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
const ONLINE=!!(SUPABASE_URL&&SUPABASE_KEY);
/* El juego publicado guarda la sesión en el navegador. La copia para compartir se abre a veces en visores (WhatsApp, Archivos) que no guardan nada
   y que vuelven a cargar la página al girar el teléfono: por eso ahí también se deja en el historial y en el nombre de la ventana. */
const copia={v:{}};if(!ONLINE){try{copia.v=history.state?.menki||JSON.parse(name.startsWith('menki:')?name.slice(6):'{}')}catch{}}
const guardaCopia=()=>{if(ONLINE)return;try{history.replaceState({...history.state,menki:copia.v},'')}catch{}try{name='menki:'+JSON.stringify(copia.v)}catch{}};
const ls={get(k){let v=null;try{v=localStorage.getItem(k)}catch{}return v??copia.v[k]??null},set(k,v){try{localStorage.setItem(k,v)}catch{}if(!ONLINE){copia.v[k]=String(v);guardaCopia()}},del(k){try{localStorage.removeItem(k)}catch{}if(!ONLINE){delete copia.v[k];guardaCopia()}}};
addEventListener('hashchange',guardaCopia);addEventListener('pagehide',guardaCopia);

const nube={every:20000,
 async call(fn,a){
  const h={'Content-Type':'application/json',apikey:SUPABASE_KEY};if(SUPABASE_KEY.startsWith('ey'))h.Authorization='Bearer '+SUPABASE_KEY;
  const r=await fetch(`${SUPABASE_URL.replace(/\/+$/,'')}/rest/v1/rpc/${fn}`,{method:'POST',headers:h,body:JSON.stringify(a),signal:AbortSignal.timeout?.(12000)});
  if(!r.ok)throw Error('red '+r.status);return r.json()},
 /* Aviso en vivo: cuando alguien alimenta a Menki, los demás vuelven a pedir el estado. */
 live(cb){const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js';
  s.onload=()=>(this.sb=supabase.createClient(SUPABASE_URL,SUPABASE_KEY,{auth:{persistSession:false}})).channel('menki').on('postgres_changes',{event:'UPDATE',schema:'public',table:'pulso'},cb).subscribe();document.head.append(s)},
 /* Duelos: los teléfonos se hablan por un canal en vivo; rele es el camino de respaldo por la base. */
 canal(id,cb,ok){if(!this.sb)return null;const k=this.sb.channel('duelo-'+id,{config:{broadcast:{self:false}}}).on('broadcast',{event:'m'},e=>cb(e.payload)).subscribe(s=>ok(s=='SUBSCRIBED'));return{manda:m=>k.send({type:'broadcast',event:'m',payload:m}),cierra:()=>this.sb.removeChannel(k)}},
 rele:(id,m)=>nube.call('duelo_rele',{p_token:token,p_duelo:id,p_msg:m})};

let masDemo=null; // lo agrega demo.js: logros, liga, duelos y jefe de la prueba
const local=(()=>{
 const KEY='menki-demo-4',ETAPAS=[0,80,220,600,1500,2050,2600,3300,3550,3800,4000,5000,6000,7500,9000,10500,12000,13500,16500,20000],PLAYS=20,RELAX=9,GRATIS=15,VAL=[1,2,3,5,20,0,4,6,8,12,25],COIN=[1,1,2,3,8,15,2,3,4,5,10],DIA=['burbujas','pesca','torre','nubes','memoria','galletas','vuelo','receta','serpiente','jungla','poker'][Math.floor(Date.now()/864e5)%11];
 const fresh=()=>({hunger:62,hAt:Date.now(),fid:0,feeds:[],f20:1,evos:{1:'Dani',2:'Luna'},fr:[['Luna',78],['Dani',64],['Leo',37],['Sofi',21],['Nico',18],['Vale',15],['Iker',9]]});
 const clean=()=>({pts:0,bag:[3,2,1,0,0,0,0,0,0,0,0],dh:0,rh:0,coins:0,chest:'',day:'',plays:0,freeAt:Date.now(),last:0,art:{},seen:stageAt()});
 let D={users:{},games:{},...fresh()},friendAt=0;try{const g=JSON.parse(ls.get(KEY)||'{}');if(g.evos&&!g.f20){const e={};for(const k in g.evos)e[{5:6,6:7,7:10,8:12,9:14,10:17}[k]||k]=g.evos[k];g.evos=e;g.f20=1}D=Object.assign(D,g)}catch{} // de 11 a 20 etapas
 for(const k in D.users)while(D.users[k].bag.length<11)D.users[k].bag.push(0);
 const put=()=>ls.set(KEY,JSON.stringify(D));
 const total=()=>Object.values(D.users).reduce((a,u)=>a+u.pts,0)+D.fr.reduce((a,f)=>a+f[1],0);
 const stageAt=()=>ETAPAS.reduce((a,x,i)=>total()>=x?i:a,0);
 const tope=()=>Math.max(stageAt(),...Object.keys(D.evos).map(Number)); // hasta dónde llegó Menki alguna vez
 const sum=b=>b.reduce((a,x)=>a+x,0),on=(u,k)=>(u.art[k]||0)>Date.now(),today=()=>new Date().toDateString();
 const hunger=()=>Math.min(100,D.hunger+(Date.now()-D.hAt)/2000);
 /* empacho: lo que se le da cuando ya no tiene hambre; engorda y se le baja con el tiempo */
 const harto=()=>Math.max(0,(D.emp||0)-(Date.now()-(D.eAt||0))/1500);
 const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
 async function digest(pass,salt){ // la contraseña nunca se guarda, solo su huella
  if(!globalThis.crypto?.subtle)return'sin-clave'; // archivo abierto en el móvil: sin cifrado no se guarda ni se comprueba la clave
  const e=new TextEncoder(),k=await crypto.subtle.importKey('raw',e.encode(pass),'PBKDF2',false,['deriveBits']);
  return hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:e.encode(salt),iterations:150000},k,256))}
 const dia=(k=0)=>new Date(Date.now()-k*864e5).toDateString();
 function anto(){if(D.an?.dia!=dia()){D.an={dia:dia(),comida:R()*4|0,meta:25,van:0,ok:0};for(const k in D.users){D.users[k].ay=0;D.users[k].cob=0}}return D.an}
 function eat(name,id,i,n){let h=hunger(),g=0,em=harto(),nuevo=false;const osc=D.osc||0;const an=anto(),x2=an.comida==i?2:1;if(x2==2){an.van+=n;if(id)D.users[id].ay=(D.users[id].ay||0)+n;if(an.van>=an.meta)an.ok=1}for(let k=0;k<n;k++){g+=i==5?60+(R()*91|0):x2*VAL[i]*(h>70?3:h>30?2:1);if(i==5&&id&&R()<.05&&(D.dor||0)<Date.now()-216e5)nuevo=true;const x=1+(i==5?28:VAL[i])/4;em=Math.min(100,em+Math.max(0,x-h)*4);h=Math.max(0,h-x)}
  D.emp=em;D.eAt=Date.now();D.hunger=h;D.hAt=Date.now();if((D.dor||0)>Date.now())g*=2;if(id&&on(D.users[id],'miel'))g=Math.ceil(g*1.5);D.osc=Math.max(0,osc-n);if(nuevo)D.dor=Date.now()+36e5;D.fue={calmo:osc>0&&!D.osc,dorado_nuevo:nuevo};return g}
 function score(name,id,i,n,g){ETAPAS.forEach((x,k)=>{if(k&&total()>=x&&!D.evos[k]){D.evos[k]=name;const u=D.users[id];if(k==17&&u)u.ropa=[...new Set([...(u.ropa||[]),'titan','manto'])]}});D.feeds.unshift({id:++D.fid,nombre:name,comida:i,n,pts:g,uid:id});D.feeds.length=Math.min(D.feeds.length,12)}
 function friend(i=R()*4|0){const f=D.fr[R()*D.fr.length|0],g=eat(f[0],0,i,1);f[1]+=g;score(f[0],'',i,1,g)}
 function state(id){const u=D.users[id],t=Date.now();
  if(u.day!=today()){u.day=today();u.plays=0;u.jug=[];u.dh=u.rh=0}
  if(sum(u.bag)>=20)u.freeAt=t;else{let k=Math.floor((t-u.freeAt)/1000/GRATIS);if(k>0){u.freeAt+=k*GRATIS*1000;for(k=Math.min(k,20-sum(u.bag));k-->0;)u.bag[pick()]++;put()}}
  if(t>friendAt){if(friendAt){friend();put()}friendAt=t+6000+R()*7000}
  const r=estado0(id);return masDemo?masDemo(r,id):r}
 function estado0(id){const u=D.users[id],t=Date.now();const n=new Date(),arte={},an=anto(),ra=u.rd==dia()||u.rd==dia(1)?u.ra||0:0;for(const k in u.art)if(u.art[k]>t)arte[k]=Math.ceil((u.art[k]-t)/1000);
  return{yo:{nombre:u.name,bolsa:[...u.bag],monedas:u.coins,visto:u.seen,fase_max:tope(),misiones_n:u.ma?.mision||0,cofre:u.chest==today(),mochilas:u.packs||[],mochila:u.pack||'',avatar:u.av||'',foto:u.foto||0,frase:u.frase||'',ropa:u.ropa||[],puesto:u.puesto||{},jugados:u.jug||[],racha:ra,racha_hoy:u.rd==dia(),ayuda:u.ay||0,premio_antojo:!!(an.ok&&u.ay&&!u.cob),reacciones:u.re||[],admin:false,semillas:u.sem||(u.sem=[3,1,0,0,0,0,0,0,0,0,0]),listos:huerto(id).par.filter(p=>p.fin<=t).length,retos:[],restantes:Math.max(0,PLAYS-u.plays),gratis_en:Math.max(1,Math.ceil(GRATIS-(t-u.freeAt)/1000)),arte},
   juego_dia:DIA,antojo:{dia:an.dia,comida:an.comida,meta:an.meta,van:an.van,cumplido:!!an.ok},salon:[{mes:'2026-11',lugar:1,nombre:'Luna',pais:'MX',pts:4210,puesto:{color:'lila',espalda:'hada'}},{mes:'2026-10',lugar:1,nombre:'Dani',pais:'CO',pts:3875,puesto:{cuerpo:'gala',cara:'lentes'}}],hambre:hunger(),empacho:harto(),oscuro:D.osc||0,dorado:Math.max(0,Math.ceil(((D.dor||0)-t)/1000)),etapas:ETAPAS,relax:RELAX,premio:'Una pizza familiar',premiados:1,anuncios:[{id:1,titulo:'¡Bienvenidos!',texto:'Aquí saldrán los anuncios del grupo.',cuando:new Date().toISOString()}],total:total(),fin:(new Date(n.getFullYear(),n.getMonth()+1,1)-n)/1000|0,evos:Object.entries(D.evos).map(([e,nombre])=>({etapa:+e,nombre})),
   ranking:[...Object.entries(D.users).map(([k,x])=>({id:k,nombre:x.name,pais:x.pais,mochila:x.pack||'',avatar:x.av||'',foto:x.foto||0,frase:x.frase||'',puesto:x.puesto||{},pts:x.pts,yo:k==id})),...D.fr.map(([nombre,pts])=>({id:'s_'+nombre,nombre,pais:{Luna:'MX',Dani:'CO',Leo:'AR',Sofi:'PE',Nico:'CL',Vale:'ES',Iker:'GT'}[nombre],pts,yo:false,campeon:nombre=='Luna',...{Luna:{mochila:'cerezo',puesto:{marco:'estrellas',cabeza:'flores',color:'lila',espalda:'hada'},frase:'Hoy toca pastel'},Dani:{avatar:'menki',puesto:{marco:'fuego',cabeza:'mago',cara:'lentes',cuerpo:'gala'}},Leo:{mochila:'arcade',puesto:{marco:'orbita',cuerpo:'astro',color:'menta'}}}[nombre]}))].sort((a,b)=>b.pts-a.pts),
   ultimas:D.feeds.map(f=>({...f,yo:f.uid==id})),campeon:null}}
 /* ---------- granja: aquí un minuto dura un segundo ---------- */
 function huerto(id){D.hu=D.hu||{};if(!D.hu[id]){const p=[];if(id.startsWith('s_'))for(let c=0;c<12;c++)if(R()<.6){const comida=pick(SUERTE.otros),dura=SEMILLAS[comida][1]*1000,n=Date.now();p.push({c,comida,n:2+(R()*4|0),rob:0,t0:n-dura*(R()<.6?1.5:.5),fin:n-dura*(R()<.6?.5:-.5)-20000,lad:[]})}D.hu[id]={par:p,cartel:id.startsWith('s_')&&R()<.6?{texto:['¡No toquen mis pasteles!','Los estoy viendo...','Cuidado: Menki guardián'][R()*3|0],autor:id.slice(2)}:null}}return D.hu[id]}
 const nom=id=>D.users[id]?.name||id.slice(2);
 const granja=(de,id)=>{const h=huerto(de),t=Date.now();return{granja:{de,nombre:nom(de),mia:de==id,cartel:h.cartel,robos:h.robos||[],parcelas:h.par.map(p=>({c:p.c,comida:p.comida,falta:Math.max(0,Math.ceil((p.fin-t)/1000)),total:(p.fin-p.t0)/1000,robable:p.fin<t-15000&&p.n-p.rob>1&&!p.lad.includes(id)}))}}};
 const F={
  granja:(id,a)=>({...state(id),...granja(a.p_de||id,id)}),
  comprar_semilla(id,a){const u=D.users[id],s=SEMILLAS[a.p_comida],n=a.p_n||1;state(id);if(!s||n<1||n>20)return{error:'Esa semilla no existe.'};if(u.coins<s[0]*n)return{error:'Te faltan monedas para esa semilla.'};u.coins-=s[0]*n;u.sem[a.p_comida]+=n;return state(id)},
  sembrar(id,a){const u=D.users[id],h=huerto(id),i=a.p_comida;state(id);if(!(u.sem[i]>0))return{error:'No tienes esa semilla. Cómprala en la tienda.'};if(h.par.some(p=>p.c==a.p_casilla))return{error:'Esa parcela ya está ocupada.'};u.sem[i]--;const t=Date.now();h.par.push({c:a.p_casilla,comida:i,n:2+(R()*4|0),rob:0,t0:t,fin:t+SEMILLAS[i][1]*1000,lad:[]});return{...state(id),...granja(id,id)}},
  cosechar(id,a){const u=D.users[id],h=huerto(id),k=h.par.findIndex(p=>p.c==a.p_casilla&&p.fin<=Date.now());if(k<0)return{error:'Todavía no está listo.'};const[p]=h.par.splice(k,1),n=Math.max(1,p.n-p.rob);u.bag[p.comida]+=n;return{...state(id),...granja(id,id),cosecha:n,comida:p.comida,robado:p.rob}},
  robar(id,a){const u=D.users[id],p=huerto(a.p_de).par.find(p=>p.c==a.p_casilla);if((u.rh||0)>=10)return{error:'Ya robaste 10 veces hoy. ¡Deja algo para mañana!'};if(!p||p.fin>Date.now()-15000)return{error:'Ese cultivo todavía está protegido.'};if(p.n-p.rob<=1)return{error:'Ya no queda nada que robar ahí.'};if(p.lad.includes(id))return{error:'Ya robaste de esa parcela.'};p.lad.push(id);p.rob++;u.rh=(u.rh||0)+1;u.bag[p.comida]++;return{...state(id),...granja(a.p_de,id),robo:p.comida}},
  cartel(id,a){const h=huerto(a.p_de),t=a.p_texto.trim().replace(/\s+/g,' ').slice(0,60);if(!t&&a.p_de!=id)return{error:'Escribe algo en el cartel.'};h.cartel=t?{texto:t,autor:nom(id)}:null;return{...state(id),...granja(a.p_de,id)}},
  async registrar(_,a){const n=a.p_nombre.trim(),id='u_'+n.toLowerCase();if(!/^[A-Z]{2}$/.test(a.p_pais))return{error:'Elige tu país.'};if(n.length<2)return{error:'El usuario debe tener entre 2 y 14 letras.'};if(a.p_clave.length<6)return{error:'La contraseña debe tener al menos 6 caracteres.'};
   if(D.users[id])return{error:'Ese usuario ya existe. Prueba con otro o entra con tu contraseña.'};
   const salt=hex(crypto.getRandomValues(new Uint8Array(16))),hash=await digest(a.p_clave,salt);D.users[id]={name:n,pais:a.p_pais,salt,hash,...clean()};put();return{...state(id),token:id}},
  async entrar(_,a){const id='u_'+a.p_nombre.trim().toLowerCase(),u=D.users[id];if(!u||await digest(a.p_clave,u.salt)!==u.hash)return{error:'Usuario o contraseña incorrectos.'};return{...state(id),token:id}},
  salir:()=>({}),estado:state,
  alimentar(id,a){const u=D.users[id],i=a.p_comida;if(!(u.bag[i]>0))return{error:'Ya no te queda esa comida.'};
   if(Date.now()-u.last<(on(u,'cuchara')||on(u,'festin')?500:1200))return{error:'Menki todavía está masticando.'};u.last=Date.now();
   const n=Math.min(u.bag[i],on(u,'festin')?5:on(u,'tenedor')?3:1),g=eat(u.name,id,i,n),fue=D.fue;u.pts+=g;u.bag[i]-=n;u.coins+=COIN[i]*n+(fue.calmo?40:0);score(u.name,id,i,n,g);return{...state(id),gano:g,monedas:COIN[i]*n,...fue}},
  jugar(id,a){const u=D.users[id];state(id);const tope=u.plays++<PLAYS?60:RELAX,partida=++D.fid+'-'+Date.now(),juego=a.p_juego||'lluvia',lote=Array.from({length:60},()=>pick(SUERTE[juego=='lluvia'?'lluvia':'otros']));D.games={[partida]:{lote,tope,juego}};return{...state(id),partida,lote,tope}},
  cobrar(id,a){const g=D.games[a.p_partida],u=D.users[id];if(!g)return{error:'Esa partida ya se cobró.'};delete D.games[a.p_partida];const t=[...new Set(a.p_tomadas)].slice(0,g.tope);for(const k of t)u.bag[g.lote[k]]++;let extra=t.length/(g.juego==DIA?2:5)|0,bono=0;u.jug=u.jug||[];if(t.length&&!u.jug.includes(g.juego)){bono=5;u.jug.push(g.juego)}if(on(u,'trebol'))extra*=2;extra+=bono;u.coins+=extra;return{...state(id),cobradas:t.length,extra,bono}},
  abrir_cofre(id){const u=D.users[id];if(u.chest==today())return{error:'Ya abriste el cofre de hoy.'};u.chest=today();u.bag[2]++;u.bag[3]++;u.coins+=10;return state(id)},
  comprar(id,a){const u=D.users[id],x=ARTS.find(q=>q.id==a.p_arte);if(!x)return{error:'Ese artefacto no existe.'};if(on(u,x.id))return{error:'Ese artefacto ya está activo.'};if(u.coins<x.c)return{error:'Te faltan monedas: dale de comer a Menki para ganar más.'};u.coins-=x.c;u.art[x.id]=Date.now()+x.t*1000;if(x.id=='regadera')for(const p of huerto(id).par)if(p.comida!=5&&p.fin>Date.now()){p.t0-=6e4;p.fin-=6e4}return state(id)},
  comprar_mochila(id,a){const u=D.users[id],p=PACKS.find(q=>q.id==a.p_mochila);u.packs=u.packs||[];if(!p||u.packs.includes(p.id))return{error:'Ya tienes esa mochila.'};if(u.coins<p.c)return{error:'Te faltan monedas para esa mochila.'};u.coins-=p.c;u.packs.push(p.id);u.pack=p.id;return state(id)},
  usar_mochila(id,a){const u=D.users[id];if(a.p_mochila&&!(u.packs||[]).includes(a.p_mochila))return{error:'Todavía no tienes esa mochila.'};u.pack=a.p_mochila;return state(id)},
  comprar_cosa(id,a){const u=D.users[id],r=ROPA.find(q=>q.id==a.p_cosa);u.ropa=u.ropa||[];if(!r)return{error:'Eso no está en la tienda.'};if(!r.c||u.ropa.includes(r.id))return{error:'Ya es tuyo.'};if(r.c<0)return{error:'Eso no se vende: se gana jugando.'};if(r.fase>4&&!u.adm&&r.fase>tope())return{error:'Menki todavía no llega a esa fase.'};if(u.coins<r.c)return{error:'Te faltan monedas.'};u.coins-=r.c;u.ropa.push(r.id);u.puesto={...u.puesto,[r.tipo]:r.id};return state(id)},
  poner(id,a){const u=D.users[id],r=ROPA.find(q=>q.id==a.p_cosa&&q.tipo==a.p_tipo);u.puesto={...u.puesto};if(!a.p_cosa)delete u.puesto[a.p_tipo];else if(!r||r.c&&!(u.ropa||[]).includes(r.id))return{error:'Todavía no tienes eso.'};else u.puesto[r.tipo]=r.id;return state(id)},
  editar_perfil(id,a){const u=D.users[id],n=a.p_nombre.trim();if(n.length<2||n.length>14)return{error:'El usuario debe tener entre 2 y 14 letras.'};if(n.toLowerCase()!=u.name.toLowerCase())return{error:'En la versión de prueba no se puede cambiar el usuario.'};Object.assign(u,{name:n,pais:a.p_pais,frase:a.p_frase.trim().slice(0,80)});return state(id)},
  elegir_avatar(id,a){D.users[id].av=a.p_avatar;return state(id)},
  subir_foto(id,a){const u=D.users[id];u.foto=Date.now()/1000|0;u.fd={datos:a.p_datos,cuadros:a.p_cuadros,ms:a.p_ms};u.av='foto';return state(id)},
  fotos:(_,a)=>({fotos:a.p_ids.filter(i=>D.users[i]?.fd).map(i=>({id:i,ver:D.users[i].foto,...D.users[i].fd}))}),
  cobrar_antojo(id){const u=D.users[id];if(!anto().ok||!u.ay||u.cob)return{error:'No tienes cofres del antojo por abrir.'};u.cob=1;u.coins+=30;u.bag[2]+=2;u.bag[3]++;return{...state(id),cofres:1}},
  reclamar_racha(id){const u=D.users[id];if(u.rd==dia())return{error:'Ya recogiste el premio de hoy.'};u.ra=u.rd==dia(1)?(u.ra||0)+1:1;u.rd=dia();const[m,f]=RACHA[(u.ra-1)%7];u.coins+=m;if(f)u.bag[f]++;u.ropa=u.ropa||[];const x=u.ra>=7&&!u.ropa.includes('halo')?'halo':u.ra>=14&&!u.ropa.includes('aurora')?'aurora':u.ra>=30&&!u.ropa.includes('furia')?'furia':null;if(x)u.ropa.push(x);return{...state(id),gano_monedas:m,gano_comida:f??-1,gano_ropa:x}},
  reaccionar(id,a){const u=D.users[id];u.re=[...(u.re||[]),{id:++D.fid,de:a.p_para.slice(2),tipo:R()*6|0}];return{ok:true}},
  ver_reacciones(id,a){const u=D.users[id];u.re=(u.re||[]).filter(r=>r.id>a.p_hasta);return{ok:true}},
  visto(id,a){const u=D.users[id];u.seen=Math.min(Math.max(u.seen,a.p_etapa),stageAt());return state(id)},
  /* solo del panel de prueba */
  _prueba(id,a){const u=D.users[id];
   if(a.que=='hambre'){D.hunger=95;D.emp=0;D.hAt=Date.now()}if(a.que=='lleno'){D.hunger=0;D.emp=100;D.hAt=D.eAt=Date.now()}if(a.que=='comida')u.bag=u.bag.map((n,i)=>n+[5,4,3,2,1,1,2,2,2,1,1][i]);if(a.que=='monedas')u.coins+=500;if(a.que=='oscuro')D.osc=D.osc?0:8;if(a.que=='dorado')D.dor=D.dor>Date.now()?0:Date.now()+36e5;if(a.que=='furia')u.ropa=[...new Set([...(u.ropa||[]),'furia','titan','manto'])];if(a.que=='cosecha')for(const p of huerto(id).par)p.fin=Math.min(p.fin,Date.now()-20000);
   if(a.que=='ausente'){const s=stageAt(),x=ETAPAS[s+1];if(!x)return{error:'Menki ya está en la última etapa. Pulsa Reiniciar para probar otra vez.'};const g=x-total();D.fr[0][1]+=g;score('Luna','',4,1,g)}
   if(a.que=='reiniciar'){D={users:D.users,games:{},emp:0,...fresh()};for(const k in D.users)D.users[k].pts=0;for(const k in D.users)Object.assign(D.users[k],clean())}
   return state(id)}};
 return{every:1000,async call(fn,a){const id=a.p_token;if(!/^(registrar|entrar)$/.test(fn)&&!D.users[id])return{error:'Tu sesión terminó. Vuelve a entrar.',sesion:false};const r=await F[fn](id,a);if(fn!='estado')put();return r},live(){},get D(){return D},put,x:{F,state,nom,huerto}}})();

const back=ONLINE?nube:local;
/* Las llamadas van en fila para que las respuestas nunca lleguen desordenadas. */
let token=ls.get('menki-token'),chain=Promise.resolve();
const rpc=(fn,a={})=>{const p=chain.then(()=>back.call(fn,/^(registrar|entrar)$/.test(fn)?a:{p_token:token,...a}));chain=p.catch(()=>{});return p};

/* ===== demo.js ===== */
/* Solo para la versión de prueba (sin Supabase): cuenta los logros, simula la liga, los duelos con bots y la sala del jefe.
   En el juego publicado este archivo no hace nada: todo esto lo lleva supabase/07-liga-y-jefe.sql. */
if(!ONLINE)(()=>{
 const{F,state,nom}=local.x,D=()=>local.D,U=id=>D().users[id],hoy=()=>new Date().toDateString();
 const AMI={s_Luna:['Luna',{marco:'estrellas',cabeza:'flores',color:'lila',espalda:'hada',mascota:'p-mishi'}],s_Dani:['Dani',{mascota:'p-shiba',cabeza:'mago',cara:'lentes',cuerpo:'gala'}],s_Leo:['Leo',{cuerpo:'astro',color:'menta'}],s_Sofi:['Sofi',{color:'vampiro',cabeza:'flores'}]};
 /* ---------- logros ---------- */
 const marca=(id,k,n=1,max)=>{const m=U(id).ma||(U(id).ma={});m[k]=max?Math.max(m[k]||0,n):(m[k]||0)+n};
 function niveles(id){const u=U(id),m=u.ma||{},l=u.lo||(u.lo={});for(const k in LOGROS){const n=LOGROS[k][3].filter(x=>(m[k]||0)>=x).length;while((l[k]||0)<n){l[k]=(l[k]||0)+1;u.coins+=[10,20,40,80,150][l[k]-1]}}return l}
 const evento=()=>{const d=D(),t=Date.now();if(!d.evj||d.evj.hasta<t-1728e5)d.evj={id:1,jefe:'risas',desde:t+60000,hasta:t+1728e5};return d.evj};
 masDemo=(r,id)=>{const u=U(id),d=D();if(u.diaM!=hoy()){u.diaM=hoy();marca(id,'dias')}marca(id,'ahorro',u.coins,1);marca(id,'ropa',(u.ropa||[]).length,1);marca(id,'mochila',(u.packs||[]).length,1);marca(id,'racha',r.yo.racha,1);
  const l=niveles(id),m=u.ma,e=evento(),t=Date.now();Object.assign(r.yo,{monedas:u.coins,insignias:u.ins||[],titulo:u.tit||'',logros:l,admin:!!u.adm});r.linea=['s_Luna','s_Dani','s_Leo',id];
  for(const p of r.ranking){const x=d.users[p.id];if(x)Object.assign(p,{admin:!!x.adm,titulo:x.tit||'',insignias:(x.ins||[]).map(k=>[k,x.lo?.[k]||1])});else if(p.id=='s_Luna')Object.assign(p,{admin:true,titulo:'Mejor soporte',insignias:[['dar',5],['robar',3],['duelo',2]]});else if(p.id=='s_Dani')p.insignias=[['jefes',4],['noche',1]]}
  r.liga=[['s_Luna','Luna',265,14,20],['s_Dani','Dani',148,9,17],['s_Leo','Leo',41,3,8],...(u.li?[[id,u.name,u.li.c,u.li.g,u.li.j]]:[])].map(([id,nombre,copas,ganados,jugados])=>({id,nombre,copas,ganados,jugados})).sort((a,b)=>b.copas-a.copas);
  const mejor=(clave,nombre,n)=>(m[clave]||0)>n?{clave,nombre:u.name,n:m[clave]}:{clave,nombre,n};r.resumen={este:[mejor('dar','Luna',41),mejor('robar','Dani',12),mejor('duelo','Luna',14),mejor('jugar','Leo',23),mejor('jungla','Dani',742),mejor('gastar','Sofi',610)],pasado:[{clave:'dar',nombre:'Luna',n:388},{clave:'robado',nombre:'Leo',n:52},{clave:'raid_dano',nombre:'Dani',n:41200}]};
  r.records=rec();r.evento={id:e.id,jefe:e.jefe,falta:(e.desde-t)/1000,queda:(e.hasta-t)/1000,ganado:!!e.ganado,ultimo:e.ultimo||null,mejores:e.mejores||null,dentro:B&&B.estado=='sala'?B.g.length:0,peleando:B?.estado=='pelea'};return r};
 const rec=()=>D().rec||(D().rec={jungla:[{nombre:'Dani',n:742},{nombre:'Luna',n:510}],serpiente:[{nombre:'Leo',n:21},{nombre:'Luna',n:17}]});
 /* ---------- cada acción suma en su logro ---------- */
 const tras=(k,f)=>{const v=F[k];F[k]=async(id,a)=>{const x=U(id),mo=x?.coins,ev=Object.values(D().evos||{}).filter(n=>n==x?.name).length,ti=D().evos?.[17],r=await v(id,a);if(r.error||!U(id))return r;f(id,a,r,{mo,ev,ti});return{...r,...state(id)}}};
 tras('alimentar',(id,a,r,q)=>{marca(id,'dar');marca(id,'pts',r.gano);if(a.p_comida==5)marca(id,'ancestral');if(new Date().getHours()<5)marca(id,'noche');const n=Object.values(D().evos).filter(n=>n==U(id).name).length;if(n>q.ev)marca(id,'evoluciona',n-q.ev);if(!q.ti&&D().evos[17]==U(id).name)marca(id,'titan')});
 tras('cobrar',id=>marca(id,'jugar'));tras('cobrar_antojo',id=>marca(id,'antojo'));tras('sembrar',id=>marca(id,'sembrar'));tras('cosechar',(id,a,r)=>marca(id,'cosechar',r.cosecha));tras('robar',(id,a,r)=>{marca(id,'robar');if(r.robo==5)marca(id,'robar_anc')});tras('cartel',id=>marca(id,'cartel'));
 for(const k of['comprar_semilla','comprar','comprar_mochila','comprar_cosa'])tras(k,(id,a,r,q)=>marca(id,'gastar',Math.max(0,q.mo-U(id).coins)));
 {const v=F.reaccionar;F.reaccionar=(id,a)=>{marca(id,'reac');marca(id,'querido');return v(id,a)}}
 /* quien administra usa todo gratis, pero no recibe monedas ni comida */
 const gratis=(k,da)=>{const v=F[k];F[k]=async(id,a)=>{const u=U(id);if(!u?.adm)return v(id,a);const g={coins:u.coins,ropa:u.ropa,packs:u.packs};da(u);const r=await v(id,a);Object.assign(u,g);return r.error?r:{...r,...state(id)}}};
 gratis('comprar',u=>u.coins=1e9);gratis('usar_mochila',u=>u.packs=PACKS.map(p=>p.id));gratis('poner',u=>u.ropa=ROPA.map(p=>p.id));
 {const v=F._prueba;F._prueba=(id,a)=>{const e=evento(),l=Object.keys(JEFAZOS);if(a.que=='jefe'){Object.assign(e,{jefe:l[(l.indexOf(e.jefe)+1)%l.length],id:e.id+1,ganado:0,ultimo:null,mejores:null});B=null}if(a.que=='puerta')e.desde=Date.now()-1000;if(a.que=='admin')U(id).adm=!U(id).adm;return v(id,a)}}
 F.logros=id=>({...state(id),marcas:{...U(id).ma}});
 F.poner_insignias=(id,a)=>{const u=U(id);u.ins=[...new Set(a.p_ids)].filter(k=>u.lo?.[k]).slice(0,3);return state(id)};
 F.record=(id,a)=>{const k=a.p_juego,n=a.p_n|0;if(k=='poker'){marca(id,k,n);return{ok:true,record:false}}marca(id,k,n,1);if(a.p_jefes)marca(id,'jefes',a.p_jefes);const l=rec()[k],antes=l[0]?.n||0,yo=l.find(x=>x.nombre==U(id).name);if(yo)yo.n=Math.max(yo.n,n);else l.push({nombre:U(id).name,n});l.sort((a,b)=>b.n-a.n);l.length=Math.min(l.length,5);return{ok:true,record:n>antes,tabla:l}};

 /* ---------- misiones y Navidad: como supabase/12, con amigos que también ayudan en la semanal ---------- */
 const LISTA=[['dar8',1,'dar',8,40,2],['jugar3',1,'jugar',3,40,2],['pts80',1,'pts',80,50,3],['sembrar3',2,'sembrar',3,40,2],['cosechar6',2,'cosechar',6,50,3],['robar2',2,'robar',2,40,2],['reac2',3,'reac',2,30,2],['duelo1',3,'duelo',1,60,3],['gastar50',3,'gastar',50,40,2]];
 const lleva=(id,k)=>U(id).ma?.[k]||0,lunes=()=>{const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-(d.getDay()+6)%7);return d};
 function semanal(id){const d=D(),k=lunes().toDateString();if(d.sem?.k!=k){d.sem={k,t:Date.now(),base:{},cobro:[]};for(const i in d.users)d.sem.base[i]=lleva(i,'dar')}const s=d.sem,mio=lleva(id,'dar')-(s.base[id]||0),van=Object.keys(d.users).reduce((a,i)=>a+lleva(i,'dar')-(s.base[i]||0),0)+Math.min(30,(Date.now()-s.t)/8000|0);
  return{clave:'dar',meta:40,van:Math.min(40,van),mio,monedas:200,comida:5,lista:van>=40,cobrada:s.cobro.includes(id),dias:7-(new Date().getDay()+6)%7}}
 function misiones(id){const u=U(id);if(u.mi?.dia!=hoy()){const s=new Date().getDate();u.mi={dia:hoy(),l:[1,2,3].map(g=>{const l=LISTA.filter(m=>m[1]==g),m=l[(s+g)%l.length];return{id:m[0],base:lleva(id,m[2])}})}}
  const a=new Date().getFullYear();return{hoy:u.mi.l.map(x=>{const[i,,clave,meta,monedas,comida]=LISTA.find(m=>m[0]==x.id);return{id:i,clave,meta,van:Math.min(meta,Math.max(0,lleva(id,clave)-x.base)),monedas,comida,cobrada:!!x.ok}}),semana:semanal(id),pasada:null,navidad:esNavidad()?{hoy:u.navi==hoy(),anio:hoyMD()<='0106'?u.anio==a:null}:null}}
 F.misiones=id=>({misiones:misiones(id)});
 F.reclamar_mision=(id,a)=>{const u=U(id),x=misiones(id),m=a.p_id=='semana'?x.semana:x.hoy.find(q=>q.id==a.p_id);if(!m)return{error:'Esa misión ya terminó.'};if(m.cobrada)return{error:'Ya recogiste ese premio.'};if(m.van<m.meta)return{error:'Todavía te falta un poco para terminarla.'};if(a.p_id=='semana'){if(!m.mio)return{error:'Ayuda al menos una vez para ganar el premio.'};D().sem.cobro.push(id)}else u.mi.l.find(q=>q.id==m.id).ok=1;u.coins+=m.monedas;u.bag[m.comida]++;marca(id,'mision');u.ropa=u.ropa||[];const ro=MASC.find(p=>p.mis&&p.mis<=lleva(id,'mision')&&!u.ropa.includes(p.id))?.id||null;if(ro)u.ropa.push(ro);return{...state(id),misiones:misiones(id),gano_monedas:m.monedas,gano_comida:m.comida,gano_ropa:ro}};
 F.regalo_navidad=(id,a)=>{const u=U(id),n=misiones(id).navidad,an=a.p_que=='anio';if(!n||an&&n.anio==null)return{error:'Ese regalo ya no está.'};if(an?n.anio:n.hoy)return{error:'Ya abriste ese regalo.'};const mo=an?500:100,co=an?5:3,k=an?2:1,ro=an&&!(u.ropa||[]).includes('brindis')?'brindis':null;if(an)u.anio=new Date().getFullYear();else u.navi=hoy();u.coins+=mo;u.bag[co]+=k;if(ro)u.ropa=[...(u.ropa||[]),ro];return{...state(id),misiones:misiones(id),gano_monedas:mo,gano_comida:co,gano_n:k,gano_ropa:ro}};

 /* ---------- duelos: los amigos de la prueba los juega un bot ---------- */
 let X=null;const DOS=m=>m=='menkibol'||m=='fruta',BOT=[['Bot Pelusa',{cabeza:'chef',color:'menta'}],['Bot Trueno',{cabeza:'vikingo',color:'noche'}],['Bot Mochi',{cabeza:'flores',color:'lila'}],['Bot Canela',{cabeza:'pirata',color:'durazno'}]];
 const lugares=m=>DOS(m)?[0,2,1,3]:[0,2],libre=(e)=>(e==0?[0,1]:e==1?[2,3]:lugares(X.modo)).find(l=>lugares(X.modo).includes(l)&&!X.j.some(j=>j.lugar==l));
 const llena=()=>{if(X.j.length==lugares(X.modo).length&&X.estado=='espera'){X.estado='juega';X.ini=Date.now()+4000}};
 const mete=(l,n,p,q)=>{if(l==null||!X||X.estado!='espera')return;X.j.push({lugar:l,nombre:n,puesto:p,bot:true,yo:false,copas:0,q});X.j.sort((a,b)=>a.lugar-b.lugar);llena()};
 const duelo=id=>{for(const i of X.inv)if(Date.now()>i.t&&!i.ok){i.ok=1;mete(libre(i.e)??libre(),AMI[i.id][0],AMI[i.id][1],i.id)}
  return{duelo:{id:X.id,modo:X.modo,estado:X.estado,publico:X.pub,nivel:X.niv,otra:X.otra,mio:true,falta:X.ini?(X.ini-Date.now())/1000:null,jugadores:X.j.map(j=>({...j})),premio:X.premio||null,invitados:X.inv.map(i=>i.id),conectados:X.estado=='espera'?['s_Luna','s_Dani','s_Leo'].filter(i=>!X.j.some(j=>j.q==i)).map(i=>({id:i,nombre:AMI[i][0]})):[]}}};
 const crea=(id,modo,pub,niv,otra)=>{const u=U(id);X={id:'d'+Date.now(),modo,pub,niv,otra,estado:'espera',t:Date.now(),inv:[],j:[{lugar:0,nombre:u.name,puesto:u.puesto||{},bot:false,yo:true,copas:u.li?.c||0}]};return duelo(id)};
 F.duelo_buscar=(id,a)=>({...state(id),...crea(id,a.p_modo,!!a.p_publico,a.p_nivel??1,false)});
 F.duelo_retar=(id,a)=>{if(!X)return{error:'La sala se cerró.'};X.inv.push({id:a.p_para,e:a.p_equipo,t:Date.now()+1500});return duelo(id)};
 F.duelo_responder=()=>({ok:true});F.duelo_salir=()=>{if(X?.estado!='juega')X=null;return{ok:true}};
 F.duelo_ver=(id,a)=>{if(!X||X.id!=a.p_duelo)return{error:'La sala se cerró.'};const u=U(id);duelo(id);if(X.estado=='espera'&&(a.p_bots||(X.pub||X.otra)&&Date.now()-X.t>4000))for(let l;(l=libre())!=null&&X.estado=='espera';)mete(l,...BOT[l]);
  if(X.estado=='juega'&&a.p_fin&&!X.premio){const[y,o]=a.p_fin,res=y>o?'gano':y==o?'empate':'pierde',k={gano:3,empate:2,pierde:1}[res],mon=Math.ceil({gano:25,empate:15,pierde:8}[res]*[.4,.6,.8][X.niv]),co={gano:[5,12,18][X.niv],empate:5,pierde:-5}[res],comidas=Array.from({length:k},()=>pick(SUERTE.otros));for(const i of comidas)u.bag[i]++;u.coins+=mon;const li=u.li||(u.li={c:0,g:0,j:0});li.c=Math.max(0,li.c+co);li.j++;if(res=='gano'){li.g++;marca(id,'duelo');marca(id,X.modo)}marca(id,'copas',li.c,1);X.estado='fin';X.premio={res,monedas:mon,comidas,copas:co,total:li.c,marcador:a.p_fin}}
  return{...state(id),...duelo(id)}};
 F.duelo_revancha=(id)=>X?{...state(id),...crea(id,X.modo,X.pub,X.niv,true)}:{error:'La sala se cerró.'};

 /* ---------- jefe de fin de mes: aquí la pelea dura unos 3 minutos y tres amigos simulados acompañan ---------- */
 let B=null;const FACT={tanque:110,asesino:190,tirador:160,mago:165,soporte:95},vidaDe=u=>Math.min(1000,400+Math.round(Math.sqrt(Math.min(1,(u.ma?.dar||0)/500))*600)),DUR=170;
 const g=(id,nombre,puesto,clase,v)=>({id,nombre,puesto,clase,vida:v,max:v,pose:null,dano:0,cura:0,aguante:0,rev:0,caido:0,visto:Date.now()});
 const batalla=id=>({batalla:{id:B.id,jefe:B.jefe,estado:B.estado,prueba:!!B.prueba,vida:Math.round(B.vida),vida_max:B.max,semilla:B.semilla,t:B.ini?(Date.now()-B.ini)/1000:null,f2:B.f2??null,f3:B.f3??null,fin:B.fin??null,ultimo:B.ultimo||null,guerreros:B.g.map(x=>({id:x.id,nombre:x.nombre,puesto:B.estado=='pelea'?null:x.puesto,clase:x.clase,vida:Math.round(x.vida),max:x.max,pose:x.pose,dano:Math.round(x.dano),cura:x.cura,aguante:x.aguante,rev:x.rev,caido:!!x.caido,aqui:true,yo:x.id==id})),premio:B.premio||null}});
 F.raid_entrar=(id,a)=>{const e=evento(),u=U(id);if(e.desde>Date.now())return{error:'La puerta sigue cerrada. Espera a que termine la cuenta.'};if(!FACT[a.p_clase])return{error:'Elige una clase.'};
  if(!B||B.prueba||/gano|perdio/.test(B.estado)||B.estado=='pelea'&&Date.now()-B.vis>40000){B={id:'b'+Date.now(),jefe:e.jefe,estado:'sala',vida:0,max:0,semilla:R()*1e6|0,g:[],cre:Date.now(),vis:Date.now()}}
  let y=B.g.find(x=>x.id==id);if(!y)B.g.push(y=g(id,u.name,u.puesto||{},a.p_clase,vidaDe(u)));if(B.estado=='sala')Object.assign(y,{clase:a.p_clase,puesto:u.puesto||{}});return{...state(id),...batalla(id)}};
 F.raid_iniciar=id=>{if(!B)return{error:'Esa sala ya se cerró.'};if(B.estado=='sala'){if(B.g.length<3)return{error:'Se necesitan al menos 3 jugadores.'};B.estado='pelea';B.max=B.vida=20000*B.g.length;B.ini=Date.now()+9000;B.ut=0}return batalla(id)};
 F.raid_probar=(id,a)=>{const u=U(id),e=evento();if(!u?.adm)return{error:'Solo quien administra puede practicar a solas.'};if(!FACT[a.p_clase])return{error:'Elige una clase.'};B={id:'b'+Date.now(),jefe:JEFAZOS[a.p_jefe]?a.p_jefe:e.jefe,estado:'pelea',prueba:true,vida:20000,max:20000,semilla:R()*1e6|0,g:[g(id,u.name,u.puesto||{},a.p_clase,vidaDe(u))],cre:Date.now(),vis:Date.now(),ini:Date.now()+9000,ut:0};return batalla(id)};
 F.raid_tick=(id,a)=>{if(!B||B.id!=a.p_batalla)return{error:'Esa sala ya se cerró.'};const p=a.p||{},n=Date.now(),y=B.g.find(x=>x.id==id);B.vis=n;if(!y)return{error:'Esa sala ya se cerró.'};
  if(B.estado=='sala')[['s_Luna','tanque',2200],['s_Dani','tirador',3600],['s_Sofi','soporte',5000]].forEach(([k,cl,t])=>{if(n-B.cre>t&&!B.g.some(x=>x.id==k))B.g.push(g(k,AMI[k][0]+' (prueba)',AMI[k][1],cl,cl=='tanque'?860:720))});
  if(p.pose)y.pose=p.pose;if(B.prueba&&y.caido&&n-y.caido>5000){y.caido=0;y.vida=y.max*.7}const t=B.ini?(n-B.ini)/1000:-1;if(B.estado=='pelea'&&t>0){const dt=Math.min(4,t-B.ut);B.ut=t;let dan=0;
   const golpe=(x,d)=>{const f=t>DUR*1.1?4:clamp(Math.exp((B.vida/B.max-(1-t/DUR))*7),.3,2.6)*3;B.vida-=d*f;x.dano+=d;if(t<DUR*.8)B.vida=Math.max(B.vida,B.max*.015);if(B.vida<=0&&B.estado=='pelea'){B.vida=0;B.estado='gano';B.fin=t;B.ultimo=x.nombre;B.uid=x.id}};
   if(!y.caido&&p.dano){dan=Math.min(p.dano,FACT[y.clase]*dt+420);golpe(y,dan)}
   if(p.recibe){y.vida=Math.max(0,y.vida-p.recibe);y.aguante+=p.recibe;if(!y.vida&&!y.caido)y.caido=n}
   if(!y.caido)for(const k in p.cura||{}){const x=B.g.find(q=>q.id==k);if(x&&!x.caido){x.vida=Math.min(x.max,x.vida+p.cura[k]);y.cura+=Math.round(p.cura[k])}}
   if(!y.caido&&p.revive){const x=B.g.find(q=>q.id==p.revive);if(x?.caido){x.caido=0;x.vida=x.max*.45;y.rev++}}
   /* los tres de la prueba: rodean al jefe, pegan, se caen y se levantan entre ellos */
   B.g.filter(x=>x!=y).forEach((x,i)=>{if(x.caido){const s=B.g.find(q=>q!=y&&q!=x&&!q.caido);if(s&&n-x.caido>9000+i*3000){x.caido=0;x.vida=x.max*.45;s.rev++}return}const an=t*.22*(i%2?1:-1)+i*2.1+sin(t*.6+i)*.4,r=x.clase=='tanque'?165:x.clase=='tirador'?320:255;J=cur?.je||{x:0,y:0},u=J.x+Math.cos(an)*r,v=J.y+sin(an)*r,l=Math.max(1,Math.hypot(u,v)/410);x.pose=[Math.round(u/l),Math.round(v/l),+(Math.atan2(-sin(an),-Math.cos(an))).toFixed(2),1,(t/11|0)%2,0,x.clase=='tanque'&&t%11<6?String(id).slice(0,8):0];if(B.estado=='pelea')golpe(x,45*dt);x.vida=Math.min(x.max,x.vida+dt*7);if(R()<dt/7){x.vida-=90+R()*90;if(x.vida<=0){x.vida=0;x.caido=n}}});
   if(B.f2==null&&B.vida<B.max*.66)B.f2=t+2;if(B.f3==null&&B.f2<t-18&&B.vida<B.max*.33)B.f3=t+2;
   if(B.estado=='pelea'&&!B.prueba&&B.g.every(x=>x.caido)){B.estado='perdio';B.fin=t}}
  if(/gano|perdio/.test(B.estado)&&!B.premio&&!B.prueba){const e=evento(),u=U(id),gana=B.estado=='gano',comidas=gana?[5,4,4,10,10,9,9,3]:[];marca(id,'raid_dano',Math.round(y.dano));marca(id,'raid_cura',y.cura);marca(id,'raid_rev',y.rev);
   const color=gana&&B.uid==id?B.jefe:null;if(gana){marca(id,'raid');u.coins+=400;u.tit={tanque:'Mejor tanque',asesino:'Mejor asesino',soporte:'Mejor soporte',tirador:'Mejor tirador',mago:'Mejor mago'}[y.clase];for(const i of comidas)u.bag[i]++;if(color){marca(id,'raid_fin');u.ropa=[...new Set([...(u.ropa||[]),color])]}Object.assign(e,{ganado:1,ultimo:B.ultimo,mejores:B.g.map(x=>({id:x.id,nombre:x.nombre,clase:x.clase,dano:Math.round(x.dano),batalla:B.id}))})}else u.coins+=40;
   B.premio={gano:gana,monedas:gana?400:40,comidas,titulo:gana?u.tit:null,color}}
  return batalla(id)};
})();

/* ===== menki.js ===== */
/* Menki: animación (step) y dibujo (draw). Se dibuja por piezas en un canvas; P guarda la pose actual. */
const cv=$('cv'),mctx=cv.getContext('2d');let c=mctx,W=1,H=1,K=1,DPR=1,T=0,maxDPR=2,HUDB=70; // HUDB: dónde terminan las barras de arriba
/* Cambiar el tamaño de un canvas lo borra: solo se hace si de verdad cambió, y se vuelve a dibujar en el mismo instante. */
let yaDibujo=false;
const fit=()=>{const d=Math.min(devicePixelRatio||1,maxDPR),w=cv.clientWidth,h=cv.clientHeight,b=document.querySelector('.hud');if(!w||!h)return;HUDB=b.offsetTop+b.offsetHeight;if(w==W&&h==H&&d==DPR)return;
 DPR=d;W=w;H=h;cv.width=Math.round(w*d);cv.height=Math.round(h*d);K=Math.min(W/660,H*.87/600);if(yaDibujo){const o=c;c=mctx;draw();c=o}};
const ro=new ResizeObserver(fit);for(const x of[cv,document.querySelector('.hud')])ro.observe(x);
const P={hL:0,hR:0,ear:0,headY:0,tilt:0,mouth:0,eye:1,happy:0,sad:0,sleep:0,aL:.3,aR:.3,sq:0,jump:0,roll:0,puff:0,lx:0,ly:0,emp:0,bam:0,uf:0,sud:0,pod:0,mL:0,mR:0,gL:0,gR:0};
const parts=[];let look={x:0,y:-200,t:0},blink=2,idle=4;
const start=(n,o={})=>{act={n,t:0,...o}};
const DUR={eat:1.75,love:1.3,wave:1.8,look:2,yawn:1.8,bubble:1.8,flap:1.3,evolve:3,baile:3.6,panza:2.8,tapa:2.2,hipo:1.9,eructo:1.7,rueda:3,ki:2.8,vuelta:3,estudio:3.4,ascenso:3.4,rugido:3.4,liberar:3.72};
const LLENO=['panza','tapa','hipo','eructo','rueda']; // lo que hace cuando ya no le cabe más
/* al transformarse suelta enseguida la fase que traía: hasta la mitad se le ve en su forma natural, sin el traje ni los colores de antes */
const DEJA=.32,deja=()=>act?.n=='evolve'&&!!act.D&&!act.c&&!!STAGES[stage].forma;
const g0=()=>deja()&&act.t>=DEJA?STAGES[4]:STAGES[stage];
/* las últimas evoluciones son más largas y tienen su propia escena (evolucion.js y especiales.js) */
const evoluciona=(to,o)=>start('evolve',{to,...(duraEvo(to)&&{D:duraEvo(to)}),...o});
/* las formas finales hacen su movimiento especial la mitad de las veces */
const especial=()=>R()<.5&&FORMAS[g0().forma]?.especial||['wave','look','yawn','bubble','flap'][R()*5|0];
const mouthY=()=>stage?-(215*g0().bh+62*g0().hr-42*g0().hr)*g0().s:-135;
const puffOf=(k,x,y,n)=>{for(let i=0;i<n&&parts.length<90;i++)parts.push({k,x,y,vx:(R()-.5)*170,vy:-60-R()*130,l:0,m:.7+R()*.6,r:4+R()*5})};
function step(dt){
 T+=dt;scenePack(dt);hablaSolo(dt);
 const z={hL:0,hR:sin(T*2-.6)*.06,ear:sin(T*1.7)*.07,headY:0,tilt:sin(T*.9)*.025,mouth:0,eye:1,happy:0,sad:0,sleep:0,aL:.3+sin(T*2)*.04,aR:.3-sin(T*2)*.04,sq:sin(T*2.2)*.014,jump:0,puff:0,lx:0,ly:0,emp:S.emp,bam:0,uf:0,sud:0,pod:0,mL:0,mR:0,gL:0,gR:0};
 const hungry=S.hunger>70,harto=S.emp>.12&&!hungry,asleep=sleepT>0&&!act&&!queue.length;
 if(act?.lleno&&queue.length)act=null;
 if(sleepT>0&&!act?.sueno)sleepT-=dt; // si se despierta un momento a hacer lo suyo, luego sigue durmiendo
 if(look.t>0){look.t-=dt;z.lx=clamp(look.x/220,-1,1);z.ly=clamp((look.y+230)/200,-1,1)}
 if(hungry){z.sad=1;z.ear=1.95+sin(T*1.2)*.05;z.headY=12;z.aL=z.aR=-.35;z.tilt=sin(T*1.1)*.05}
 /* lleno: respira pesado, suda, infla los cachetes y se agarra la panza con las dos manos */
 if(harto){z.sud=1;z.puff=.4+S.emp*.7;z.ear=.35+S.emp*.55+sin(T*1.5)*.05;z.sq=sin(T*3)*.018;z.bam=sin(T*3)*.02*S.emp;z.headY=5*S.emp;if(S.emp>.4)z.gL=z.gR=.94}
 if(!act&&queue.length){const f=queue.shift();start('eat',{f,sp:f.side?(queue.length>1?2:1):1750/eatMs()})};
 if(!act)grow();
 if(asleep){Object.assign(z,{sleep:1,eye:0,sad:0,ear:.95+sin(T*1.1)*.05,headY:0,tilt:.05,aL:.75,aR:.75,sq:sin(T*1.3)*.03});if(R()<dt*.8)parts.push({k:'z',x:70,y:mouthY()*.6-50,vx:22,vy:-45,l:0,m:2.2,r:15})}
 else if(!act){idle-=dt;if(idle<0){idle=calm?1e9:2.5+R()*3.5;if(!hungry)start(harto?LLENO[R()*(S.emp>.6?5:4)|0]:especial());else if(R()<.5)start('look')}
  if(S.hunger<8&&S.emp<=.12&&sleepT<=0)sleepT=14}
 blink-=dt;if(blink<0)blink=1.6+R()*3;if(blink<.13)z.eye=Math.min(z.eye,.05);
 let fast=9;
 if(act){const a=act,t=a.t+=dt*(a.sp||1),D=a.D||DUR[a.n],p=t/D;
  if(a.n=='eat'){fast=16;z.sad=0;z.headY=0;z.ear=.05;
   if(t<.55){z.mouth=clamp(t*3,0,1);z.ly=.6;z.lx=a.f.side*.7;z.aL=z.aR=.9}
   else if(t<1.3){if(!a.hit){a.hit=1;sfx('morder',{i:a.f.i,sp:a.sp,voz:FORMAS[g0().forma]?.voz||{ssj:1.04,ciel:1.16,gal:1.12,gk:.84,tto:.96,titan:.66}[g0().forma]||[1.18,1.14,1.06,1,.88][stage],vol:a.f.side?.35:1});puffOf('crumb',0,mouthY(),9);if(a.f.pts==='')a.f.done=1;else parts.push({k:'txt',s:`+${a.f.pts}`,x:70,y:mouthY()-60,vx:10,vy:-60,l:0,m:1.3,r:30})}
    fast=34;const q=-Math.cos((t-.55)*PI*2*bocados(a.sp)/.75);z.mouth=.24+q*.24;z.puff=.7+q*.3;z.happy=1;z.sq=q*.022;z.aL=z.aR=-.4;z.tilt=sin((t-.55)*PI*4)*.05;if(harto){z.happy=0;z.uf=S.emp>.45?1:0;z.puff+=.5;z.gL=z.gR=.95}if(R()<dt*8)puffOf('crumb',0,mouthY(),1)}
   else{const q=(t-1.3)/.45;z.happy=1;z.sq=sin(q*PI*3)*.07*(1-q);z.jump=sin(q*PI)*22;z.aL=z.aR=1.9;z.ear=-.18;if(harto){z.happy=0;z.uf=1;z.jump=0;z.puff=1.4;z.bam=sin(q*PI*4)*.09*(1-q);z.aL=z.aR=.3;z.gL=.95;z.mR=1}if(!a.h){a.h=1;sfx('tragar',{sp:a.sp,grande:a.f.pts>8,vol:a.f.side?.35:1});puffOf('heart',0,mouthY()-90,a.f.pts>8?9:3)}}}
  if(a.n=='love'){fast=18;z.happy=1;z.sad=0;z.mouth=.55;z.jump=Math.abs(sin(p*PI*2))*46;z.sq=-Math.cos(p*PI*4)*.05;z.aL=z.aR=2.3+sin(t*20)*.2;z.hL=z.hR=sin(t*20-1)*.25;z.ear=sin(t*22)*.35}
  if(a.n=='wave'){fast=13;z.aR=2.45+sin(t*8.5)*.3;z.hR=sin(t*8.5-1)*.28;z.mouth=.35;z.tilt=.09;z.happy=p>.5?1:0}
  if(a.n=='look'){z.lx=p<.5?-1:1;z.tilt=p<.5?-.1:.1;z.ear+=p<.5?.12:-.12}
  if(a.n=='yawn'){const q=sin(p*PI);z.mouth=q;z.eye=1-q;z.ear=-.2*q;z.aL=z.aR=.3+1.6*q;z.sq=-.04*q}
  if(a.n=='bubble'){z.mouth=.22;z.aL=z.aR=1;z.puff=1-p;if(t>.5&&!a.b){a.b=1;for(let i=0;i<4;i++)parts.push({k:'bub',x:0,y:mouthY(),vx:(R()-.5)*90,vy:-45-R()*30,l:-i*.12,m:3.5,r:12+R()*20})}}
  if(a.n=='flap'){fast=20;z.ear=sin(t*26)*.42;z.jump=sin(p*PI)*30;z.aL=z.aR=1.3;z.mouth=.3}
  if(a.n=='baile'){fast=18;const q=sin(t*7);z.sad=0;z.happy=1;z.mouth=.5;z.jump=Math.abs(q)*38;z.tilt=q*.17;z.sq=-Math.cos(t*14)*.04;z.ear=sin(t*14)*.3;z.aL=1.7+q*.9;z.aR=1.7-q*.9;if(R()<dt*9)puffOf(R()<.5?'heart':'spark',(R()-.5)*260,-300,1)}
  /* ---------- cuando ya no le cabe más ---------- */
  if(a.n=='panza'){fast=12;z.uf=p>.18&&p<.8?1:0;z.gL=z.gR=1;z.mouth=p>.3&&p<.7?.22+sin(t*9)*.08:0;z.tilt=sin(t*3.4)*.11;z.bam=sin(t*6.8)*.035;z.headY=8;z.puff=.9}
  if(a.n=='tapa'){fast=17;const q=clamp(Math.min(p/.14,(1-p)/.16),0,1);z.mR=q;z.gL=q;z.puff=.7+Math.abs(sin(t*8))*1.1*q;z.uf=p>.3&&p<.62?1:0;z.tilt=p>.62?sin(t*17)*.09:.05;z.headY=q*6;z.lx=sin(t*3)*.8;z.jump=p>.3&&p<.62?Math.abs(sin(t*11))*7:0;z.bam=sin(t*11)*.03}
  if(a.n=='hipo'){fast=26;const u=t%.62,q=u<.16?sin(u/.16*PI):0;z.jump=q*22;z.sq=-q*.07;z.mouth=q*.5;z.ear=.4-q*.8;z.bam=u>.16&&u<.4?sin((u-.16)*26)*.05:0;z.eye=q>.3?1.15:1;z.gL=.95;if(u<.16&&a.u!=(t/.62|0)){a.u=t/.62|0;if(a.son)sfx('hipo');parts.push({k:'bub',x:26,y:mouthY(),vx:30,vy:-60,l:0,m:1.6,r:9+R()*7})}}
  if(a.n=='eructo'){fast=20;if(p<.36){z.mL=1;z.gR=1;z.puff=1.9*p/.36;z.uf=1;z.sq=.03;z.bam=.05}else{const q=clamp((1-p)/.5,0,1);z.gL=z.gR=1;z.mouth=.85*q;z.headY=-9*q;z.sq=-.03*q;z.bam=sin(t*30)*.03*q;if(!a.b){a.b=1;if(a.son)sfx('eructo');for(let i=0;i<5;i++)parts.push({k:'bub',x:i*9,y:mouthY(),vx:40+R()*120,vy:-20-R()*60,l:-i*.06,m:1.8,r:9+R()*14})}if(p>.75)z.happy=1}}
  if(a.n=='rueda'){fast=11;z.gL=z.gR=1;z.tilt=sin(t*4.2)*.2;z.roll=sin(t*4.2)*.13;z.jump=Math.abs(sin(t*4.2))*5;z.bam=Math.abs(sin(t*4.2))*.05;z.uf=1;z.mouth=.12;z.puff=1}
  /* ---------- movimiento especial de cada forma ---------- */
  if(/ki|vuelta|estudio|ascenso|rugido|liberar/.test(a.n)){z.pod=clamp(Math.min(p/.2,(1-p)/.18),0,1);fast=14}
  if(a.n=='ki'){z.aL=z.aR=.95+sin(t*40)*.03;z.hL=z.hR=-.5;z.headY=7-z.pod*4;z.sq=.05*z.pod+sin(t*46)*.012*z.pod;z.mouth=p>.25&&p<.8?.75:.1;z.ear=-.16+sin(t*30)*.05;if(R()<dt*16)puffOf('spark',(R()-.5)*280,-20,1)}
  if(a.n=='vuelta'){z.jump=z.pod*(34+sin(t*4)*9);z.tilt=sin(t*2.6)*.15;z.aL=1.5+sin(t*4)*.35;z.aR=1.5-sin(t*4)*.35;z.happy=1;z.mouth=.4;z.ear=sin(t*5)*.13;if(R()<dt*9)puffOf('spark',(R()-.5)*330,-330,1)}
  if(a.n=='estudio'){z.gL=z.gR=z.pod*.95;z.headY=8*z.pod;z.ly=1;z.lx=sin(t*3.6)*.85;z.tilt=.05+sin(t*1.8)*.03;z.jump=z.pod*10;if(p>.82){z.happy=1;z.aR=2.3}}
  if(a.n=='ascenso'){z.jump=z.pod*(46+sin(t*3)*8);z.aL=z.aR=1.55+sin(t*3)*.12;z.ear=-.22+sin(t*6)*.07;z.eye=p>.2&&p<.6?.04:1;z.happy=p>.62?1:0;z.mouth=p>.62?.4:0;if(R()<dt*14)puffOf(R()<.4?'heart':'spark',(R()-.5)*380,-300,1)}
  /* rebota como si fuera de goma, al ritmo de los tambores, muerto de risa */
  if(a.n=='liberar'){fast=24;const u=(t%.62)/.62,b=(t/.62|0)%2?1:-1,q=z.pod;z.jump=sin(u*PI)*64*q;z.sq=(u<.14||u>.9?.15:-.09*sin(u*PI))*q;z.tilt=b*.13*sin(u*PI)*q;z.happy=1;z.mouth=.62+sin(t*26)*.16;z.aL=1.5+b*.75*sin(u*PI);z.aR=1.5-b*.75*sin(u*PI);z.ear=sin(t*20)*.2;if(!a.b){a.b=1;if(!calm&&R()<.35)sfx('jaja',{vol:.35})}if(R()<dt*9)puffOf('spark',(R()-.5)*320,-300,1)}
  /* se encoge, se golpea el pecho y ruge */
  if(a.n=='rugido'){fast=20;const u=p<.42;if(u){const k=sin(t*13);z.gL=k>0?1:.2;z.gR=k<0?1:.2;z.headY=5;z.sq=k*.02;z.jump=Math.abs(k)*4}else{const q=clamp((1-p)/.2,0,1);z.aL=z.aR=1.75+sin(t*34)*.03;z.hL=z.hR=.35;z.mouth=q;z.headY=-13*q;z.sq=-.05*q+sin(t*50)*.012*q;z.ear=-.25+sin(t*40)*.05;if(!a.b){a.b=1;if(!calm)sfx('rugido',{vol:.5})}}if(R()<dt*20)puffOf('spark',(R()-.5)*360,-20,1)}
  if(MOVES[a.n]){z.pod=clamp(Math.min(p/.2,(1-p)/.18),0,1);fast=MOVES[a.n](z,p,t,a,dt)||14}
  if(a.n=='evolve'){fast=14;if(!a.f){a.f=1;fondoFase()}if(!a.su&&deja()&&t>=DEJA){a.su=1;puffOf('spark',0,-220,22)}if(!a.D&&!a.s0){a.s0=1;sfx('capullo',{i:a.to})}z.sad=0;z.eye=0;z.jump=sin(p*PI)*40;z.ear=-.2;z.aL=z.aR=1.6;z.sq=sin(t*30)*.03*(p<.5?p*2:0);
   if(p>.5&&!a.c){a.c=1;stage=a.to;sfx(TRANS[g0().forma]?g0().forma+'1':{ssj:'estalla',ciel:'liberado',gal:'nova',gk:'medianoche',tto:'gloria',titan:'titan'}[g0().forma]||'evolucion',{i:a.to});if(!a.D)puffOf('heart',0,-250,14);puffOf('spark',0,-220,26);evolved();ui()}
   if(p>.6){z.eye=1;z.mouth=.7}if(a.D)poseEvo(a,p,t,z)}
  if(t>=D){act=null;if(a.back)preview=false;if(a.n=='evolve')start(FORMAS[g0().forma]?.especial||'love');else if(a.n=='eat'&&harto&&!queue.length)start(LLENO[R()*(S.emp>.6?5:4)|0],{son:1});if(act&&LLENO.includes(act.n))act.lleno=1}}
 z.gL*=1-z.mL;z.gR*=1-z.mR; // la mano que tapa la boca suelta la panza
 for(const k in P)P[k]+=((z[k]||0)-P[k])*(1-Math.exp(-dt*(k=='eye'?30:fast)));
 if(!calm&&R()<dt*.35)parts.push({k:'bub',x:(R()-.5)*560,y:0,vx:(R()-.5)*20,vy:-45-R()*30,l:0,m:7,r:8+R()*22});
 for(let i=parts.length;i--;){const p=parts[i];p.l+=dt;if(p.l<0)continue;p.x+=p.vx*dt;p.y+=p.vy*dt;if(/crumb|spark/.test(p.k))p.vy+=520*dt;if(p.l>p.m)parts.splice(i,1)}
}
/* ---------- dibujo ---------- */
const C={ln:'#2b2a63',fur:'#8094e6',dk:'#6072c9',lt:'#a9b9fa',wh:'#fdfbff',ws:'#d5d8f0',bk:'#413a5c',bs:'#2c2644',bl:'#3aa3dd',b2:'#1f78bd',sc:'#2089c9',s2:'#15679f',au:'#f3ba42',a2:'#c78322',ta:'#ebe9f1',ts:'#bfc2d8',o1:'#3a2130',o2:'#8c4f42',bi:'#413a5c'};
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
 if(P.uf>.5&&P.sleep<.5)line(()=>{c.moveTo(x-s*-11*k,y-8*k);c.lineTo(x-s*9*k,y+2*k);c.lineTo(x-s*-11*k,y+11*k)},5);
 else if(P.happy>.5&&P.sleep<.5)line(()=>c.arc(x,y+6,12*k,PI*1.12,PI*1.88),5);
 else if(P.eye<.25)line(()=>c.arc(x,y-4,12*k,PI*.12,PI*.88),4.5);
 else{at(x+P.lx*5,y+P.ly*4,0,()=>{blob(()=>el(0,0,14,17*P.eye),C.o1);blob(()=>el(0,5*P.eye,9.5,9*P.eye),C.o2);blob(()=>el(-4,-6*P.eye,5,5.5*P.eye),'#fff');blob(()=>el(5,6*P.eye,2.4,2.4*P.eye),'#fff')},k);
  if(P.sad>.4)line(()=>{c.moveTo(x-s*13,y-27);c.lineTo(x+s*12,y-20)},4)}}}
function mouth(y,k=1){at(0,y,0,()=>{const m=P.mouth;
 if(m<.09){if(P.sad>.5)line(()=>c.arc(0,15,12,PI*1.15,PI*1.85),4);else line(()=>{c.moveTo(-15,0);c.quadraticCurveTo(-8,10,0,1);c.quadraticCurveTo(8,10,15,0)},4)}
 else{const w=18+13*m,h=54*m+4;form(()=>{c.moveTo(-w,0);c.quadraticCurveTo(0,-9,w,0);c.bezierCurveTo(w,h,-w,h,-w,0)},'#97304f',()=>{blob(()=>el(0,h*.72,w*.75,h*.34),'#f58a99');if(m>.3)blob(()=>c.roundRect(-8,-8,16,14,4),'#fff')})}},k)}
function face(k){
 blob(()=>el(-74,34,19,11),'#f9b3bd');blob(()=>el(74,34,19,11),'#f9b3bd');
 eyes(45,2);blob(()=>{c.moveTo(-10,20);c.quadraticCurveTo(0,14,10,20);c.quadraticCurveTo(6,31,0,31);c.quadraticCurveTo(-6,31,-10,20)},'#33203a');blob(()=>el(-3,21,3,1.6),'#fff9');mouth(39)}
const headP=()=>{const q=1+P.puff*.09;c.moveTo(0,-90);c.bezierCurveTo(68,-92,106,-52,112*q,2);c.bezierCurveTo(120*q,58,66,88,0,88);c.bezierCurveTo(-66,88,-120*q,58,-112*q,2);c.bezierCurveTo(-106,-52,-68,-92,0,-90)};
function head(g){form(headP,C.fur,()=>{
  blob(()=>{el(-44,4,47,52,.15)},C.wh);blob(()=>el(44,4,47,52,-.15),C.wh);blob(()=>el(0,58,92,48),C.wh);
  blob(()=>{c.moveTo(-120,110);c.quadraticCurveTo(0,66,96,30);c.lineTo(130,-40);c.lineTo(130,120)},C.dk+'2e')});
 for(const s of[-1,1])for(let i=0;i<3;i++)at(s*(103-i*7),26+i*21,s*(-1.05-i*.16),()=>form(()=>{c.moveTo(0,-19);c.quadraticCurveTo(10,4,0,13);c.quadraticCurveTo(-10,4,0,-19)},C.bi,0,2),g.nf<4?.7:1);
 face();
 if(g.old)at(0,-52,0,()=>{form(()=>{c.moveTo(0,-26);c.quadraticCurveTo(15,-6,0,18);c.quadraticCurveTo(-15,-6,0,-26)},C.au,()=>blob(()=>el(8,2,8,30),C.a2),2.6)});
 if(P.sad>.5)for(const s of[-1,1]){const q=(T*.7+(s>0?.5:0))%1;blob(()=>{const x=s*82,y=-26+q*46;c.moveTo(x,y-11);c.quadraticCurveTo(x+9,y+5,x,y+7);c.quadraticCurveTo(x-9,y+5,x,y-11)},'#59c1f0')}
 /* gotas de sudor cuando está muy lleno */
 if(P.sud>.4&&P.sleep<.4)for(let i=0;i<3;i++){const q=(T*.55+i/3)%1,s=i%2?1:-1;c.globalAlpha=sin(q*PI);at(s*(92+q*26),-34-i*13+q*34,s*-.35,()=>form(()=>{c.moveTo(0,-13);c.quadraticCurveTo(10,4,0,8);c.quadraticCurveTo(-10,4,0,-13)},'#8fdcff',0,2.4));c.globalAlpha=1}
 if(P.sleep>.6){const r=9+7*(1+sin(T*1.3));path(()=>el(16+r*.6,28+r*.4,r,r));c.fillStyle='#c9ecffbb';c.fill();line(()=>el(16+r*.6,28+r*.4,r,r),2,'#5aa9d8')}}
function tail(g,Wb,r){at(-Wb*.45,-34,r+sin(T*1.9)*.09,()=>form(()=>{c.moveTo(20,26);c.bezierCurveTo(-60,62,-150,52,-186,4);c.lineTo(-160,4);c.quadraticCurveTo(-204,-26,-212,-72);c.lineTo(-184,-52);c.quadraticCurveTo(-196,-92,-176,-128);c.quadraticCurveTo(-166,-100,-142,-98);c.bezierCurveTo(-80,-104,-30,-70,20,-44);c.closePath()},C.ta,()=>{blob(()=>{c.moveTo(30,-10);c.bezierCurveTo(-60,30,-120,10,-176,-40);c.lineTo(-230,80);c.lineTo(30,80)},C.ts);if(g.old)blob(()=>el(-200,-62,42,66,.3),C.bl)}),g.tail)}
/* Brazo de Menki: manga de pelo con picos, patita y garras. a = cuánto se levanta, h = giro de la mano.
   Al subirlo se reparte entre hombro y codo, y no lleva línea en el hombro para que nazca del cuerpo.
   Con frente=true solo se repite la parte de la mano, por delante de la cara.
   w y meta: cuánto (0 a 1) y a qué punto lleva la mano, por ejemplo la boca o la panza; el codo se dobla solo. */
function arm(s,g,Wb,Hb,a,h,frente,w=0,meta){at(s*Wb*.6,-Hb*.74,0,()=>{
 const be=Math.max(0,a-1.2)*.45,gi=be-a,co=Math.cos(gi),si=sin(gi);if(frente&&w<.5){c.rotate(gi);path(()=>c.rect(-200,24,400,300));c.rotate(-gi);c.clip()}
 const b0=(x,y)=>{const q=clamp((y-18)/44,0,1),r=-be*q*q*(3-2*q),k=Math.cos(r),n=sin(r),u=x*k-(y-40)*n,v=40+x*n+(y-40)*k;return[u*co-v*si,u*si+v*co]};
 let b=b0,ang=-a-h;if(w>.01){const[X,Y]=meta,mx=X*.5+38,my=Y*.5+16,tan=t=>{const x=2*(1-t)*mx+2*t*(X-mx),y=2*(1-t)*my+2*t*(Y-my),l=Math.hypot(x,y)||1;return[x/l,y/l]};
  const ik=(x,y)=>{const t=clamp(y/74,0,1),r=y-t*74,[u,v]=tan(t);return[2*(1-t)*t*mx+t*t*X+u*r+v*x,2*(1-t)*t*my+t*t*Y+v*r-u*x]},[u,v]=tan(1);
  b=(x,y)=>{const p=b0(x,y),q=ik(x,y);return[p[0]+(q[0]-p[0])*w,p[1]+(q[1]-p[1])*w]};ang+=(Math.atan2(-u,v)-ang)*w}
 const p=[[-20,0],[-26,30],[-32,52],[-29,74],[-17,68],[-7,82],[4,69],[15,80],[28,70],[29,46],[25,22],[18,-4],[0,-20]].map(q=>b(...q));
 const borde=()=>{c.moveTo(...p[0]);c.bezierCurveTo(...p[1],...p[2],...p[3]);for(let i=4;i<9;i++)c.lineTo(...p[i]);c.bezierCurveTo(...p[9],...p[10],...p[11])},todo=()=>{borde();c.quadraticCurveTo(...p[12],...p[0])};
 at(...b(0,74),ang,()=>{for(let i=-1;i<2;i++)at(i*11,18+(i?0:5),-i*.35,()=>form(()=>{c.moveTo(-6,-6);c.quadraticCurveTo(-5,8,0,15);c.quadraticCurveTo(5,8,6,-6)},'#33203a',0,2));form(()=>el(0,6,21,20),C.ws)});
 blob(todo,C.fur);c.save();path(todo);c.clip();blob(()=>{for(const q of[[7,-20],[13,14],[13,40],[8,90],[60,95],[50,-20]])c.lineTo(...b(...q))},C.dk);c.restore();line(borde)},s*g.lim,g.lim)}
/* ro = ropa puesta (solo en el Menki personal); gordo = barriga fija de 0 a 1 */
function menki(g0,ro,gordo){const fo=FORMAS[g0.forma]||{},e=P.emp,g={...g0,lim:g0.lim||.62+.38*Math.min(g0.bh,1)},vi=ro&&cosaOf(ro.color)?.viva||{},fat=gordo??(preview||ST.etapas[stage+1]==null)?gordo??.5:clamp((ST.total-ST.etapas[stage])/(ST.etapas[stage+1]-ST.etapas[stage]),0,1);
 const Hb=215*g.bh*(1-P.sleep*.32),Wb=112*(g.bw+fat*.12)*(1+P.sleep*.14)*(1+e*.48+P.bam);
 fo.atras?.(g,Wb,Hb);vi.atras?.(g,Wb,Hb);viste('espalda',ro,Wb,Hb);if(g.old)tail(g,Wb,.62);if(g.tail)tail(g,Wb,0);
 const hy=-Hb-62*g.hr+P.headY+P.sleep*Hb*.42;
 at(0,hy,P.tilt,()=>{ear(-1,g);ear(1,g)});
 form(()=>{c.moveTo(-50,-Hb);c.bezierCurveTo(-Wb*.98,-Hb*.82,-Wb*1.22,-Hb*.08,-Wb*.55,-4);c.quadraticCurveTo(0,9,Wb*.55,-4);c.bezierCurveTo(Wb*1.22,-Hb*.08,Wb*.98,-Hb*.82,50,-Hb)},C.fur,()=>{
  blob(()=>el(-Wb*.8,-Hb*.62,20,50,.35),C.lt);blob(()=>{c.moveTo(Wb*.55,-Hb);c.quadraticCurveTo(Wb*1.05,-Hb*.3,Wb*.1,20);c.lineTo(Wb*2,20);c.lineTo(Wb*2,-Hb)},C.dk);
  blob(()=>el(0,-Hb*.42,Wb*(.7+e*.06),Hb*.46),C.wh);blob(()=>{c.ellipse(0,-Hb*.42,Wb*.7,Hb*.46,0,-.5,PI*.8);c.quadraticCurveTo(Wb*.42,-Hb*.12,Wb*.6,-Hb*.64)},C.ws)});
 if(g.rune){const s=g.old?(sin(T*3)>0?'#35c4f2':'#28aee0'):'#7f93e0';at(0,-Hb*.33,sin(T*2.2)*.02,()=>{line(()=>{c.moveTo(-26,-32);c.bezierCurveTo(-4,-58,34,-36,18,-8);c.bezierCurveTo(8,8,-22,6,-16,30);c.quadraticCurveTo(-4,44,18,30)},11,s);line(()=>{c.moveTo(18,30);c.quadraticCurveTo(32,20,30,8)},6,s)},g.bw*.85);if(g.old)for(const k of[-1,1])blob(()=>el(k*Wb*.52,-Hb*.36,6,11,k*.3),s)}
 /* con la panza llena se marcan el ombligo y los pliegues */
 if(e>.3&&!g.forma){c.globalAlpha=clamp((e-.3)*3,0,1);line(()=>c.arc(0,-Hb*.13,5,PI*.1,PI*.9),3.4);for(const s of[-1,1])line(()=>{c.moveTo(s*Wb*.93,-Hb*.34);c.quadraticCurveTo(s*Wb*.8,-Hb*.27,s*Wb*.68,-Hb*.29)},3);c.globalAlpha=1}
 fo.torso?.(g,Wb,Hb);vi.torso?.(g,Wb,Hb);viste('cuerpo',ro,Wb,Hb);
 for(const s of[-1,1])at(s*Wb*.7,-12,s*.12,()=>form(()=>el(0,0,43,26),C.fur,()=>{blob(()=>el(8,17,46,18),C.dk);blob(()=>el(0,8,25,15),C.ws)}),g.lim),at(s*Wb*.7,-30*g.lim,0,()=>{line(()=>{c.moveTo(-11,-3);c.lineTo(-10,8);c.moveTo(11,-3);c.lineTo(10,8)},3)},g.lim);
 if(g.scarf)at(0,-Hb+24,0,()=>{at(48,14,.25+sin(T*2.4)*.12,()=>form(()=>{c.moveTo(-8,-6);c.quadraticCurveTo(42,-12,62,28);c.quadraticCurveTo(44,24,36,38);c.quadraticCurveTo(14,30,-8,14)},C.sc,()=>blob(()=>el(20,34,50,18,.4),C.s2)));
  form(()=>{c.moveTo(-80,-26);c.quadraticCurveTo(0,24,80,-26);c.quadraticCurveTo(94,-2,72,16);c.quadraticCurveTo(0,50,-72,16);c.quadraticCurveTo(-94,-2,-80,-26)},C.sc,()=>{blob(()=>{c.moveTo(-90,18);c.quadraticCurveTo(0,34,90,2);c.lineTo(90,60);c.lineTo(-90,60)},C.s2)})});
 fo.pecho?.(g,Wb,Hb);viste('cuello',ro,Wb,Hb);const brazos=fr=>{const mg=ro&&cosaOf(ro.cuerpo)?.manga||fo.manga,f0=[C.fur,C.dk];if(mg)[C.fur,C.dk]=mg;for(const[s,a,h,m,p]of[[-1,P.aL,P.hL,P.mL,P.gL],[1,P.aR,P.hR,P.mR,P.gR]]){const w=clamp(m+p,0,1),q=m/(m+p||1),boca=m>.35;if(fr?!boca&&(a<=1.15||w>.5):boca)continue;
  const x=(14*q+Wb*.4*(1-q)-Wb*.6)/g.lim,y=((hy+47*g.hr)*q+(-Hb*.3+sin(T*6)*5*s)*(1-q)+Hb*.74)/g.lim;arm(s,g,Wb,Hb,a,h,fr,w,[x,y])}[C.fur,C.dk]=f0};brazos(false);if(fo.hombros)fo.hombros(g,Wb,Hb);
 if(fo.joya){if(P.sleep<.5)at(0,-Hb+60,sin(T*2)*.06,()=>fo.joya(g))}
 else if(g.scarf&&P.sleep<.5)at(0,-Hb+(g.gem?64:50),sin(T*2)*.06,()=>{if(g.gem){form(()=>el(0,0,28,30),C.au,()=>blob(()=>el(14,12,24,26),C.a2));form(()=>el(0,1,20,22),'#4cb8ec',()=>{blob(()=>el(7,10,18,16),'#2583c4');blob(()=>el(-7,-8,7,5,-.5),'#fff')},2.4)}else form(()=>c.roundRect(-14,-14,28,26,9),C.s2)});
 at(0,hy,P.tilt,()=>{head(g);fo.cabeza?.(g);vi.cabeza?.(ro);viste('cara',ro);viste('cabeza',ro)},g.hr);brazos(true);fo.frente?.(g,Wb,Hb);vi.frente?.(g,Wb,Hb)}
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
function food(i,x,y,s,r){c.save();c.translate(x,y);c.rotate(r);const f=FOODS[i];if(!f.lista)f.pinta();if(f.lista)c.drawImage(f.img,-s/2,-s/2,s,s);else blob(()=>el(0,0,s*.36,s*.36),['#e8433f','#fff3df','#ffd15c','#c8703a','#ff91a9','#f3ba42','#ff9dc0','#f6bf4f','#2c3d38','#d8473f','#e83f8f'][i]);c.restore()}
function draw(){yaDibujo=true;
 c.setTransform(DPR*K,0,0,DPR*K,W/2*DPR,H*.87*DPR);c.clearRect(-2000,-2000,4000,4000);c.lineJoin=c.lineCap='round';
 const g=g0(),j=P.jump+(g.flota||0)*(1.2+sin(T*1.7)*.5)*(1-P.sleep),an=1+P.emp*.35;cielo(g);escenaNavidad(g);estadoAtras(g);const evo=act&&act.n=='evolve'&&act,q0=evo?act.t/(act.D||3):0;if(evo&&evo.D)escenaEvo(evo.to)(q0,false,evo);
 blob(()=>el(0,2,(stage?155*g.bw*an:105)*g.s*(1-j/260),17*(1-j/260)),g.som||'#7d2f55');
 if(evo&&!evo.D){const q=sin(q0*PI);for(let i=0;i<14;i++)at(0,-210,i*PI/7+T*.5,()=>blob(()=>{c.moveTo(0,0);c.lineTo(-34,-470*q);c.lineTo(34,-470*q)},'#fffbe6'))}
 /* eje: en algunas evoluciones gira sobre su centro y no sobre los pies; esc: su tamaño */
 const eje=evo?.eje||0;at(0,-j-eje,P.roll,()=>{c.translate(0,eje);conForma(g,()=>stage?menki(g,TEMP?.gorro&&!STAGES[stage].forma&&{cabeza:TEMP.gorro}):egg())},g.s*(evo?.esc??1)*(1+P.sq),g.s*(evo?.esc??1)*(1-P.sq));
 estadoFrente(g);regaloNavidad();miMascota();drawPack();burbuja();clima();if(evo&&evo.D)escenaEvo(evo.to)(q0,true,evo);if(deja()){const q=1-Math.abs(act.t-DEJA)/DEJA;if(q>0)blob(()=>el(0,-240,620,620),luz(620,`rgba(255,253,242,${Math.min(1,q*1.8)})`,'rgba(255,240,200,0)',0,-240))}
 if(evo&&!evo.D){const q=1-Math.abs(q0-.5)/.2;if(q>0)blob(()=>el(0,-200,330*q,330*q),'#fffdf2')}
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
 {id:'aurora',tipo:'color',n:'Aurora',c:-1,x:'14 días de racha',pal:{fur:'#6fd6cf',dk:'#7f8fe6',lt:'#d5fff0',bk:'#5b3fa6',bs:'#3f2b7d',bl:'#ff9ee0',b2:'#c26ae0',ta:'#ffe3f6',ts:'#c9b6f5'}},
 {id:'arcoiris',tipo:'marco',n:'Arcoíris',c:0},{id:'latido',tipo:'marco',n:'Latido',c:0},{id:'estrellas',tipo:'marco',n:'Estrellas',c:90},
 {id:'fuego',tipo:'marco',n:'Fuego',c:160},{id:'hielo',tipo:'marco',n:'Hielo',c:160},{id:'orbita',tipo:'marco',n:'Órbita galáctica',c:320}];
const cosaOf=id=>ROPA.find(r=>r.id==id),tengo=r=>!r.c||!!me.admin||(me.ropa||[]).includes(r.id);
function viste(tipo,ro,Wb,Hb){const r=ro&&cosaOf(ro[tipo]);if(r?.draw)r.draw(T,Wb,Hb)}
function conColor(ro,f){const C0={...C},s=cosaOf(ro?.cuello)?.sc,p=cosaOf(ro?.color)?.pal;Object.assign(C,typeof p=='function'?p(T):p);if(s)[C.sc,C.s2]=s;try{f()}finally{Object.assign(C,C0)}}

/* El Menki de cada jugador: tamaño fijo, no depende de la etapa del grupo ni se reinicia con el mes. */
const saluda=q=>{const e=clamp(Math.min((q-4.6)/.5,(7-q)/.5),0,1);return e*e*(3-2*e)}; // sube y baja la mano sin saltos
const MIO={s:.8,hr:1.06,bw:.95,bh:.84,wing:.66,nf:4,tail:.8},POSE={hL:0,hR:0,ear:0,headY:0,tilt:0,mouth:0,eye:1,happy:0,sad:0,sleep:0,aL:.3,aR:.3,sq:0,jump:0,puff:0,lx:0,ly:0,emp:0,bam:0,uf:0,sud:0,pod:0,roll:0,mL:0,mR:0,gL:0,gR:0};
function miMenki(t,ro={}){const P0={...P},T0=T,q=t%7,e=saluda(q),s=1+sin(t*2.2)*.012;T=t;
 Object.assign(P,POSE,{ear:sin(t*1.7)*.07,tilt:sin(t*.9)*.03,aL:.3+sin(t*2)*.05,aR:(.3-sin(t*2)*.05)*(1-e)+(2.45+sin(t*8.5)*.24)*e,hR:sin(t*8.5-1)*.25*e,eye:t%3.4<.13?.05:1,mouth:e*.35,lx:sin(t*.6)*.5});
 try{conColor(ro,()=>at(0,0,0,()=>menki({...MIO,scarf:ro.cuello=='bufanda'},ro,.4),2-s,s))}finally{T=T0;Object.assign(P,P0)}}
/* Solo la cara, para los minijuegos: lleva la ropa del jugador. */
const carita=(x,y,r,k,ro=me?.puesto)=>conColor(ro,()=>at(x,y,r,()=>{const q={hr:1,wing:.8,nf:4};ear(-1,q);ear(1,q);head(q);cosaOf(ro?.color)?.viva?.cabeza?.(ro);viste('cara',ro);viste('cabeza',ro)},k));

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
const verEntero=(t,ro,w,h=w)=>{const k=h/480;c.setTransform(k,0,0,k,w/2,h*.965);blob(()=>el(0,0,130,13),'#29235a22');miMenki(t,ro);if(ro?.mascota)pintaMascota(ro.mascota,t,-Math.min(172,w/k/2-52),2,.56)};

/* ===== formas.js ===== */
/* Las formas finales de Menki: Súper Saiyajin, Ciel, Galáctica, GkHellsing y TTO (el Titán está en especiales.js).
   Cada una tiene su paleta (pal) y piezas que menki() dibuja en su momento:
   atras (detrás de todo), torso (sobre el cuerpo), pecho (cuello), joya (colgante), cabeza y frente (delante de todo).
   P.pod va de 0 a 1 cuando hace su movimiento especial. */
const paso=n=>Math.floor(T*n),chispa=(i,n=12)=>azar(i+paso(n)*7.31); // cambia n veces por segundo, como dibujado cuadro a cuadro
const rgb=(r,g,b,a)=>`rgba(${r},${g},${b},${a})`;
const pluma=(L,...f)=>{const g=mctx.createLinearGradient(0,0,0,-L);f.forEach((x,i)=>g.addColorStop(i/(f.length-1),x));return g};
/* lo que no cambia se dibuja una sola vez y luego solo se gira */
const sello=(n,f)=>{let k;return()=>{if(!k){k=document.createElement('canvas');k.width=k.height=n;const o=c;c=k.getContext('2d');c.lineJoin=c.lineCap='round';c.translate(n/2,n/2);try{f()}finally{c=o}}return k}};
const gira=(k,x,y,a,w,al=1)=>{c.save();c.globalAlpha*=al;c.translate(x,y);c.rotate(a);c.drawImage(k,-w/2,-w/2,w,w);c.restore()};
const letra=(s,x,y,z,f)=>{c.font=`800 ${z}px "Baloo 2","Trebuchet MS",serif`;c.textAlign='center';c.textBaseline='middle';c.fillStyle=f;c.fillText(s,x,y);c.textBaseline='alphabetic'};

function llama(w,h,f,k){blob(()=>{const n=11;c.moveTo(-w*.5,14);
 for(let i=0;i<=n;i++){const a=PI*(1.08-1.16*i/n),x=Math.cos(a)*w,y=-h*.36-sin(a)*h*.5,l=h*(.1+.17*chispa(i+k))*(.55+.6*Math.max(0,sin(a))),b=a-PI*.58/n;
  c.quadraticCurveTo(x*1.06,y,x*1.07+(chispa(i+k+30)-.5)*16,y-l);c.quadraticCurveTo(x*.98,y+4,Math.cos(b)*w*.88,-h*.36-sin(b)*h*.44)}
 c.quadraticCurveTo(w*.8,0,w*.5,14);c.closePath()},f)}
function rayo(x,y,u,v,k,f){const d=()=>{c.moveTo(x,y);for(let i=1;i<6;i++)c.lineTo(x+(u-x)*i/6+(chispa(k+i)-.5)*52,y+(v-y)*i/6+(chispa(k+i+9)-.5)*52);c.lineTo(u,v)};line(d,8,f);line(d,3,'#fff')}
const espiral=(s,w=11)=>{line(()=>{c.moveTo(-26,-32);c.bezierCurveTo(-4,-58,34,-36,18,-8);c.bezierCurveTo(8,8,-22,6,-16,30);c.quadraticCurveTo(-4,44,18,30)},w,s);line(()=>{c.moveTo(18,30);c.quadraticCurveTo(32,20,30,8)},w*.55,s)};
/* cuando está muy lleno, la ropa ya no le cierra */
const asoma=(Wb,Hb)=>{const e=clamp((P.emp-.3)/.5,0,1);if(e>.02)form(()=>el(0,-Hb*.27,Wb*.62*e,Hb*.25*e),C.wh,()=>blob(()=>el(Wb*.3,-Hb*.16,Wb*.5*e,Hb*.2*e),C.ws),3)};
const esfera=(r,n=4)=>{form(()=>el(0,0,r,r),'#ff9d1f',()=>{blob(()=>el(r*.35,r*.45,r*.9,r*.8),'#ec7208');blob(()=>el(-r*.35,-r*.45,r*.3,r*.2,-.6),'#fff3c9')},2.8);for(let i=0;i<n;i++)estrella((i%2?1:-1)*r*.3,(i>1?1:-1)*r*.28,r*.24,'#c9241c')};
const planeta=(r,a,b,aro)=>{form(()=>el(0,0,r,r),a,()=>{for(let i=-1;i<2;i++)blob(()=>el(0,i*r*.62,r*1.2,r*.16,-.25),b);blob(()=>el(r*.55,r*.4,r*.9,r*1.1),'#0b083a55')},2.4);if(aro){line(()=>c.ellipse(0,0,r*1.8,r*.5,-.3,-.2,PI+.2),6);line(()=>c.ellipse(0,0,r*1.8,r*.5,-.3,-.2,PI+.2),3,aro)}};
function libro(k,t,f='#6d2fb0'){at(0,0,0,()=>{form(()=>c.roundRect(-40,-24,80,52,6),f,0,3);
 for(const s of[-1,1])form(()=>{c.moveTo(0,-20);c.quadraticCurveTo(s*18,-32,s*36,-22);c.lineTo(s*36,20);c.quadraticCurveTo(s*18,10,0,22);c.closePath()},s<0?'#fbf5ff':'#eadcff',()=>{for(let i=0;i<4;i++)line(()=>{c.moveTo(s*7,-12+i*8);c.quadraticCurveTo(s*18,-19+i*8,s*(i==3?20:30),-14+i*8)},2,'#b592dd')},2.6);
 const q=t%1.6/.7;if(q<1){const x=Math.cos(q*PI)*36;form(()=>{c.moveTo(0,-20);c.quadraticCurveTo(x*.5,-32-sin(q*PI)*16,x,-22-sin(q*PI)*14);c.lineTo(x,20-sin(q*PI)*14);c.quadraticCurveTo(x*.5,10-sin(q*PI)*10,0,22);c.closePath()},'#fff',0,2.4)}},k)}
function murcielago(x,y,k,i){const v=[-.7,-.1,.5,-.1][(paso(12)+i)%4];at(x,y,sin(T*2+i)*.2,()=>{for(const s of[-1,1])blob(()=>{c.moveTo(0,-3);c.quadraticCurveTo(s*14,-16+v*12,s*34,-8+v*26);c.quadraticCurveTo(s*26,-1+v*14,s*24,7+v*16);c.quadraticCurveTo(s*17,1+v*8,s*12,9+v*6);c.quadraticCurveTo(s*7,3,0,8)},'#2a1245');blob(()=>{el(0,0,6,8)},'#2a1245');blob(()=>{c.moveTo(-6,-4);c.lineTo(-5,-13);c.lineTo(0,-7);c.lineTo(5,-13);c.lineTo(6,-4)},'#2a1245');blob(()=>{el(-2.4,-2,1.5,1.5)},'#ff8df5');blob(()=>el(2.4,-2,1.5,1.5),'#ff8df5')},k)}
/* cosas que giran alrededor: fr elige las que pasan por delante */
function orbita(n,rx,ry,y,v,fr,f){for(let i=0;i<n;i++){const a=T*v+i*PI*2/n;if(sin(a)>0==fr)at(Math.cos(a)*rx,y+sin(a)*ry,0,()=>f(i),.8+sin(a)*.22)}}

const GLIFOS=['π','∑','∞','φ','√','∫','Ω','λ','Δ','ψ','θ','ξ','ℵ','μ'];
const circuloGk=sello(560,()=>{const l=(r,w,f)=>line(()=>el(0,0,r,r),w,f);l(262,5,'#d9b3ff');l(218,3,'#d9b3ff');l(150,3,'#b77bff');l(96,2,'#d9b3ff');
 for(const[r,n,m]of[[218,7,3],[150,6,2]])line(()=>{for(let k=0;k<(n==6?2:1);k++){for(let i=0;i<=n;i++){const a=(i*m+k)*PI*2/n;c[i?'lineTo':'moveTo'](sin(a)*r,-Math.cos(a)*r)}}},3,'#c58bff');
 GLIFOS.forEach((s,i)=>at(0,0,i*PI*2/14,()=>letra(s,0,-239,30,'#f3e4ff')));for(let i=0;i<56;i++)at(0,0,i*PI/28,()=>line(()=>{c.moveTo(0,-262);c.lineTo(0,i%4?-256:-250)},2,'#d9b3ff'))});
const haloTto=sello(560,()=>{const l=(r,w,f)=>line(()=>el(0,0,r,r),w,f);l(250,12,'#e9a92c');l(250,5,'#fff3b8');l(214,3,'#ffe28a');for(let i=0;i<24;i++)at(0,0,i*PI/12,()=>i%3?line(()=>{c.moveTo(0,-240);c.lineTo(0,-222)},4,'#ffdf7a'):blob(()=>{c.moveTo(0,-279);c.lineTo(13,-250);c.lineTo(0,-206);c.lineTo(-13,-250)},i%2?'#ffd34d':'#fff6cf'))});
const rayosTto=sello(400,()=>{for(let i=0;i<16;i++)at(0,0,i*PI/8,()=>{const g=c.createLinearGradient(0,0,0,-200);g.addColorStop(.15,i%2?'rgba(255,240,170,.85)':'rgba(255,190,240,.7)');g.addColorStop(1,'rgba(255,255,255,0)');blob(()=>{c.moveTo(0,0);c.lineTo(-24,-200);c.lineTo(24,-200)},g)})});

/* nube de caricatura: muchas bolitas con un solo borde. l = [x, y, radio] */
const bolitas=(l,f='#fff',s='#ddd5f7',o=C.ln)=>{const b=(e,u,k)=>blob(()=>{for(const[x,y,r]of l){const q=Math.max(.5,r*k+e),X=x-r*u,Y=y-r*u*1.5;c.moveTo(X+q,Y);c.arc(X,Y,q,0,PI*2)}},e?o:u?f:s);b(3.4,0,1);b(0,0,1);b(0,.13,.8)};
const solCiel=sello(400,()=>{for(let i=0;i<18;i++)at(0,0,i*PI/9,()=>{const g=c.createLinearGradient(0,0,0,-200);g.addColorStop(.2,i%2?'rgba(255,240,170,.9)':'rgba(255,255,255,.95)');g.addColorStop(1,'rgba(255,255,255,0)');blob(()=>{c.moveTo(0,0);c.quadraticCurveTo(-30,-110,-10,-200);c.lineTo(22,-200);c.quadraticCurveTo(0,-110,0,0)},g)})});

const FORMAS={
 /* ---------- Súper Saiyajin: pelo de punta, traje naranja, aura de fuego y rayos ---------- */
 ssj:{especial:'ki',pal:{fur:'#f8cc4c',dk:'#df9a26',lt:'#fff0a0',wh:'#fffdf2',ws:'#f3dfb6',bk:pluma(230,'#a8481c','#e8731e','#ffb52e'),bs:'#8c3514',bl:'#ffe066',b2:'#f0a020',sc:'#2f62c9',s2:'#20479b',ta:'#fff0b0',ts:'#eebf55',o1:'#0d4a4f',o2:'#22c3b0',bi:'#8a3b1c'},
  atras(g,Wb,Hb){const k=1+P.pod*.22,h=(Hb+250)*k,w=(Wb+92)*k;
   llama(w*1.16,h*1.08,luz(h,rgb(255,190,40,.75),rgb(255,120,20,.12),0,-h*.42),1);llama(w,h*.96,luz(h*.9,rgb(255,246,170,.95),rgb(255,205,60,.35),0,-h*.4),50);
   const n=P.pod>.4?5:2;for(let i=0;i<n;i++)if(chispa(i+70,8)<.35+P.pod*.4){const s=i%2?1:-1;rayo(s*(Wb+30),-60-chispa(i+80,8)*90,s*(Wb*.7+70+chispa(i+85,8)*50),-Hb-60-chispa(i+90,8)*150,i*20,'#5fc8ff')}},
  torso(g,Wb,Hb){tela(Wb,Hb,()=>{blob(()=>c.rect(-300,-Hb-4,600,Hb+30),'#f47b20');blob(()=>{c.moveTo(Wb*.42,-Hb);c.quadraticCurveTo(Wb*.95,-Hb*.4,Wb*.25,20);c.lineTo(300,20);c.lineTo(300,-Hb)},'#d65c10');
    blob(()=>{c.moveTo(-58,-Hb-4);c.lineTo(58,-Hb-4);c.lineTo(4,-Hb*.48)},'#2f62c9');for(const s of[-1,1])line(()=>{c.moveTo(s*60,-Hb);c.lineTo(3,-Hb*.46)},7,'#ffa14d');line(()=>{c.moveTo(-3,-Hb*.47);c.lineTo(-10,-Hb*.26)},3,'#b04a0c')});
   asoma(Wb,Hb);const y=-Hb*.2;tela(Wb,Hb,()=>{path(()=>{c.moveTo(-300,y-24);c.quadraticCurveTo(0,y+14,300,y-24)});c.lineWidth=28;c.strokeStyle=C.ln;c.stroke();c.lineWidth=21;c.strokeStyle='#2f62c9';c.stroke()});
   at(Wb*.3,y-4,.15+sin(T*7)*.08,()=>{form(()=>{c.moveTo(-9,0);c.lineTo(-16,38);c.lineTo(0,34);c.lineTo(12,44);c.lineTo(13,0)},'#2450a8',0,3);form(()=>c.roundRect(-13,-13,28,24,8),'#2f62c9',0,3)});
   at(-Wb*.42,-Hb*.55,-.08,()=>{form(()=>el(0,0,21,21),'#fff',0,3);at(0,2,0,()=>espiral('#2b2a63',9),.34)})},
  joya(){at(0,2,0,()=>esfera(24))},
  cabeza(){const v=(i,k=1)=>(sin(T*9+i*1.3)*4+(chispa(i,14)-.5)*7)*(1+P.pod)*k;
   form(()=>{c.moveTo(-88,-34);const l=[[-134,-104,-84,-98],[-116,-172,-58,-124],[-62,-222,-24,-138],[6,-256,30,-138],[78,-214,62,-120],[126,-160,86,-94],[136,-96,88,-34]];
     l.forEach(([x,y,u,w],i)=>{c.quadraticCurveTo(x*.72,y*.72,x+v(i),y+v(i+5)-P.pod*14);c.quadraticCurveTo((x+u)*.52,(y+w)*.52+4,u,w)});
     c.quadraticCurveTo(70,-54,52,-62);c.quadraticCurveTo(46,-34,24,-20);c.quadraticCurveTo(30,-50,14,-64);c.quadraticCurveTo(-2,-40,-24,-30);c.quadraticCurveTo(-14,-52,-26,-66);c.quadraticCurveTo(-52,-54,-88,-34)},'#ffdb45',()=>{
     blob(()=>{c.moveTo(150,-20);c.lineTo(20,-20);c.quadraticCurveTo(60,-110,20,-250);c.lineTo(160,-260)},'#f2a91f');for(const[x,y,u,w]of[[-70,-60,-104,-150],[-34,-80,-54,-190],[6,-84,6,-222],[44,-80,72,-180],[70,-60,112,-136]])line(()=>{c.moveTo(x,y);c.quadraticCurveTo(x*1.1,(y+w)/2,u,w)},6,x<0?'#fff6bd':'#ffd23a')},4);
   if(P.happy<.5&&P.sleep<.5&&P.uf<.5)for(const s of[-1,1])line(()=>{c.moveTo(s*24,-15);c.lineTo(s*64,-28)},7,'#a35a12')},
  frente(g,Wb,Hb){for(let i=0;i<9;i++){const q=(T*(.7+azar(i)*.5)+azar(i+4))%1;c.globalAlpha=(1-q)*.9;estrella((azar(i+8)-.5)*Wb*4.2,-20-q*(Hb+190),5+azar(i)*7,i%3?'#fff3a0':'#ffb63a',T*2);c.globalAlpha=1}
   if(P.pod>.4)for(let i=0;i<2;i++)if(chispa(i+40,10)<.5)rayo(-Wb*.9+i*Wb*1.4,-30,-Wb*.2+i*Wb*.7,-Hb*.9,i*30+200,'#5fc8ff')}},

 /* ---------- Ciel: el guerrero de la risa. Pelo blanco que sube como vapor, nube al cuello, faja de sol y cuerpo de goma ---------- */
 ciel:{especial:'liberar',pal:{ln:'#40307c',fur:'#fdfcff',dk:'#d3cbf3',lt:'#ffffff',wh:'#ffffff',ws:'#e6e0fa',bk:pluma(240,'#a897ee','#ddd3ff','#ffffff'),bs:'#8f7ed655',bl:pluma(150,'#ffc23d','#ffe69a','#fffdf0'),b2:'#e59a2466',sc:'#fff',s2:'#ddd5f7',ta:'#ffffff',ts:'#d9d1f6',o1:'#7a0f28',o2:'#ff4a4a',bi:'#c3b3f7'},
  atras(g,Wb,Hb){const y=-Hb*1.05,q=1+P.pod*.12+sin(T*1.8)*.015;gira(solCiel(),0,y,T*.16,720*q,.95);blob(()=>el(0,y,250*q,250*q),luz(250*q,'rgba(255,255,255,.95)','rgba(200,225,255,0)',0,y));
   /* las puntas de la nube suben por detrás de los hombros y se enroscan */
   for(const s of[-1,1]){const l=[];for(let i=0;i<10;i++){const a=i*.34,w=sin(T*1.7-i*.5+s)*(4+i*1.6);l.push([s*(Wb*.72+52*sin(a*.95)+i*9+w),-Hb*.86-i*30-P.pod*i*4,33-i*2.3])}for(let i=0;i<4;i++){const a=i*.95+.2;l.push([l[9][0]-s*(20+sin(a)*24),l[9][1]+16-Math.cos(a)*22,13-i*1.6])}bolitas(l)}},
  torso(g,Wb,Hb){tela(Wb,Hb,()=>{for(const s of[-1,1]){blob(()=>{c.moveTo(s*Wb*1.4,-Hb*1.1);c.lineTo(s*30,-Hb*1.1);c.quadraticCurveTo(s*Wb*.66,-Hb*.62,s*Wb*.5,20);c.lineTo(s*Wb*1.4,20)},s<0?'#f1ecff':'#ddd4f8');line(()=>{c.moveTo(s*30,-Hb*1.1);c.quadraticCurveTo(s*Wb*.66,-Hb*.62,s*Wb*.5,20)},4);for(let i=0;i<3;i++)blob(()=>el(s*Wb*(.63-i*.02),-Hb*(.66-i*.13),5,5),'#ffc23d')}
     blob(()=>{c.moveTo(-300,-Hb*.13);c.quadraticCurveTo(0,-Hb*.03,300,-Hb*.13);c.lineTo(300,30);c.lineTo(-300,30)},'#a895ec')});
   asoma(Wb,Hb);at(0,-Hb*.44,0,()=>{for(const s of[-1,1])line(()=>{c.moveTo(-s*20,-17);c.quadraticCurveTo(0,2,s*20,17)},6,'#f0a3b4')});
   const y=-Hb*.2;tela(Wb,Hb,()=>{path(()=>{c.moveTo(-300,y-22);c.quadraticCurveTo(0,y+16,300,y-22)});c.lineWidth=33;c.strokeStyle=C.ln;c.stroke();c.lineWidth=26;c.strokeStyle='#ffc23d';c.stroke();line(()=>{c.moveTo(-300,y-19);c.quadraticCurveTo(0,y+19,300,y-19)},3,'#e59a24')});
   for(const k of[0,1])at(-Wb*.42,y-6,.25+k*.42+sin(T*3-k)*.16,()=>form(()=>{c.moveTo(-9,0);c.quadraticCurveTo(-20,24,-12+sin(T*3+k)*7,56-k*10);c.lineTo(10+sin(T*3+k)*7,52-k*10);c.quadraticCurveTo(4,24,10,0)},k?'#e59a24':'#ffc23d',0,3));at(-Wb*.42,y-6,0,()=>form(()=>c.roundRect(-14,-13,28,25,9),'#ffd76a',0,3))},
  pecho(g,Wb,Hb){const l=[];for(let i=-4;i<5;i++)l.push([i*27+sin(T*2+i)*2,-Hb+24-i*i*2.6+sin(T*2.4+i*1.4)*3,25-Math.abs(i)*.6]);bolitas(l)},
  joya(){at(0,2,0,()=>{for(let i=0;i<8;i++)at(0,0,i*PI/4+T*.4,()=>form(()=>{c.moveTo(-7,-19);c.lineTo(0,-33);c.lineTo(7,-19)},'#ffd76a',0,2.4));form(()=>el(0,0,20,20),'#ffc23d',()=>blob(()=>el(7,8,18,16),'#f0a029'),3);for(const s of[-1,1])line(()=>c.arc(s*7,-3,4,PI*1.1,PI*1.9),2.6,'#7a4a10');line(()=>c.arc(0,2,8,.2,PI-.2),2.8,'#7a4a10')})},
  cabeza(){const v=(i,k=1)=>sin(T*3.2-i*.8)*9*(1+P.pod*.6)*k;
   form(()=>{c.moveTo(-92,-28);let a=-92,b=-28;[[-158,-122,-80,-92],[-126,-206,-46,-118],[-56,-264,-2,-132],[42,-286,44,-122],[116,-222,78,-94],[160,-130,92,-28]].forEach(([x,y,u,w],i)=>{const X=x+v(i),Y=y+v(i+3)-P.pod*22,d=x<0?-1:1;c.bezierCurveTo(a+(d<0?-20:8),b+(Y-b)*.5,X-d*(d<0?8:44),Y+(b-Y)*.42,X,Y);c.bezierCurveTo(X-d*(d<0?44:8),Y+(w-Y)*.42,u+(d<0?-8:20),w+(Y-w)*.5,u,w);a=u;b=w});
     c.quadraticCurveTo(80,-52,58,-60);c.quadraticCurveTo(54,-34,30,-22);c.quadraticCurveTo(36,-50,16,-64);c.quadraticCurveTo(4,-34,-20,-26);c.quadraticCurveTo(-12,-50,-30,-64);c.quadraticCurveTo(-44,-36,-66,-30);c.quadraticCurveTo(-62,-48,-92,-28)},'#ffffff',()=>{
     blob(()=>{c.moveTo(170,-10);c.lineTo(36,-20);c.quadraticCurveTo(86,-110,34,-290);c.lineTo(180,-290)},'#dcd4f8');for(const[x,y,u,w]of[[-70,-60,-112,-150],[-32,-78,-56,-206],[18,-82,30,-226],[56,-70,98,-172]])line(()=>{c.moveTo(x,y);c.bezierCurveTo(x*1.1,y-50,u-(u<0?-20:20),w+46,u+v(x,.5),w)},6,x<30?'#cfc5f3':'#fff')},4.2);
   if(P.sleep<.5){const a=P.happy>.5?-6:0;for(const s of[-1,1]){const d=()=>{c.moveTo(s*24,-19+a);c.bezierCurveTo(s*40,-38+a,s*66,-36+a,s*78,-20+a);c.bezierCurveTo(s*84,-10+a,s*72,-8+a,s*72,-17+a)};line(d,11);line(d,5,'#fff')}
    if(P.eye>.6&&P.happy<.5&&P.uf<.5)for(const s of[-1,1])line(()=>el(s*45+P.lx*5,3+P.ly*4,8.5,10.5),2.6,'#ffd76a')}
   /* sonrisa de oreja a oreja */
   if(P.mouth<.09&&P.sad<.5&&P.uf<.5&&P.sleep<.5)form(()=>{c.moveTo(-40,33);c.quadraticCurveTo(0,47,40,33);c.quadraticCurveTo(34,72,0,73);c.quadraticCurveTo(-34,72,-40,33)},'#fff',()=>line(()=>{for(let i=-2;i<3;i++){c.moveTo(i*13,30);c.lineTo(i*12,76)}c.moveTo(-44,54);c.quadraticCurveTo(0,64,44,54)},2.6,'#b7a9e6'),4)},
  frente(g,Wb,Hb){for(let i=0;i<6;i++){const q=(T*(.26+azar(i)*.12)+i/6)%1,s=i%2?1:-1,x=s*(Wb+40+azar(i)*90)+sin(T+i)*14;c.globalAlpha=sin(q*PI)*.9;at(x,-10-q*(Hb+190),0,()=>bolitas([[-12,3,9],[2,-3,13],[15,3,8]]),.7+azar(i+3)*.6);c.globalAlpha=1}
   if(P.pod>.25){for(let i=0;i<2;i++){const q=(T/.62+i*.5)%1;c.globalAlpha=(1-q)*P.pod;line(()=>el(0,4,Wb*.8+q*230,16+q*50),7*(1-q)+2,i?'#ffd76a':'#fff');c.globalAlpha=1}
    for(const s of[-1,1])if(chispa(s+50,9)<.6)rayo(s*Wb*1.35,-Hb*1.05,s*(Wb*1.5+60),-Hb*1.75,s*20+90,'#ffd23a');
    for(let i=0;i<4;i++){const q=(T*.9+i/4)%1,s=i%2?1:-1;c.globalAlpha=(1-q)*P.pod;at(s*(Wb+66+q*70),-Hb*1.15-q*130-i*12,s*.25,()=>txt('¡JA!',0,0,30+i*3));c.globalAlpha=1}}}},

 /* ---------- Galáctica: una galaxia gira en su panza, con anillo y planetas alrededor ---------- */
 gal:{especial:'vuelta',pal:{fur:'#4650bd',dk:'#2f3591',lt:'#8f9cff',wh:'#eef3ff',ws:'#c3cdf6',bk:pluma(240,'#17163f','#34309a','#c04fe0','#ff9be8'),bs:'#1b1950aa',bl:pluma(150,'#2b7fe0','#4fe6ff','#d8ffff'),b2:'#1f6fd066',sc:'#2fd0e6',s2:'#1795c4',ta:pluma(150,'#6f7bf0','#a9d4ff','#fff'),ts:'#7a6fe088',o1:'#141147',o2:'#2fc6ee',bi:'#17163f'},
  anillo(Hb,fr){at(0,-Hb*.46,-.16,()=>{const a=fr?0:PI,r=252+P.pod*26;for(const[k,w,f]of[[1,13,'#7a5cff88'],[1,4,'#ffd0fa'],[.88,7,'#4fe6ffaa'],[.95,2,'#fff']])line(()=>c.ellipse(0,0,r*k,62*k,0,a,a+PI),w,f)});
   at(0,-Hb*.46,-.16,()=>orbita(3,252+P.pod*26,62,0,.75+0*P.pod,fr,i=>i==0?planeta(25,'#ff9d6b','#e0643f','#ffe0a0'):i==1?planeta(18,'#5fe0d0','#2fa5b8'):planeta(14,'#ff8fd0','#c94fb0')))},
  atras(g,Wb,Hb){const r=330+P.pod*60;blob(()=>el(0,-Hb*.9,r,r),luz(r,rgb(150,90,255,.62),rgb(60,60,220,0),0,-Hb*.9));blob(()=>el(0,-Hb*1.2,230,170,.5),luz(230,rgb(70,225,255,.4),rgb(70,120,255,0),0,-Hb*1.2));
   for(const s of[-1,1])at(s*40,-Hb*.72,0,()=>{for(let i=0;i<4;i++)at(0,0,.75+i*.42+sin(T*1.8-i*.5)*.07-P.pod*.12,()=>form(()=>{const L=214-i*24;c.moveTo(0,8);c.lineTo(-24,-L*.45);c.lineTo(0,-L);c.lineTo(20,-L*.4);c.closePath()},rgb(130,190,255,.55),()=>blob(()=>{c.moveTo(0,8);c.lineTo(0,-230);c.lineTo(-40,-100)},rgb(230,250,255,.5)),2.4))},s,1);
   FORMAS.gal.anillo(Hb,false)},
  torso(g,Wb,Hb){const w=Wb*(.7+P.emp*.08),h=Hb*.46,y=-Hb*.42;form(()=>el(0,y,w,h),'#120f45',()=>{blob(()=>el(0,y,w,h),luz(w*1.15,'rgba(214,120,255,.95)','rgba(25,20,90,0)',0,y));
    at(0,y,0,()=>{for(let b=0;b<2;b++)blob(()=>{for(let i=3;i<34;i++){const a=i*.2+b*PI+T*(.5+P.pod*0),r=i*w*.032,z=1.6+azar(i+b*40)*3.6;const x=Math.cos(a)*r,u=sin(a)*r;c.moveTo(x+z,u);c.arc(x,u,z,0,PI*2)}},b?'#8df3ff':'#ffd1f7');blob(()=>el(0,0,w*.24,w*.24),luz(w*.24,'#fff','rgba(255,240,180,0)'))},1,.72);
    blob(()=>{for(let i=0;i<16;i++){const x=(azar(i)-.5)*w*2,u=y+(azar(i+20)-.5)*h*2,z=(1+azar(i+5)*1.6)*(.6+.5*sin(T*3+i));c.moveTo(x+z,u);c.arc(x,u,Math.max(.1,z),0,PI*2)}},'#fff')},3);
   for(const[x,q,r]of[[-.98,.5,7],[.95,.66,6],[-.86,.8,4],[.9,.28,5]])estrella(x*Wb*.94,-Hb*q,r*(1+.35*sin(T*4+q*9)),'#fff',T*.4)},
  joya(){for(let i=0;i<2;i++)line(()=>el(0,0,34,12,(i?-.7:.7)+sin(T)*.2),2.6,i?'#ffb3f2':'#8df3ff');estrella(0,0,34,C.ln,T*.5);estrella(0,0,27,'#fff3b0',T*.5);blob(()=>el(0,0,8,8),'#fff')},
  cabeza(){at(0,-54,0,()=>{estrella(0,0,30,C.ln);estrella(0,0,22,'#8df3ff');blob(()=>el(0,0,5,5),'#fff')});
   for(const s of[-1,1])for(let i=0;i<3;i++)blob(()=>el(s*(60+i*13),-46+i*15,4.6-i,4.6-i),['#ffd1f7','#8df3ff','#fff'][i]);
   for(let i=-2;i<3;i++){const y=-128+Math.abs(i)*13+sin(T*2.4+i)*5;estrella(i*42,y,(i?13:21)+4+P.pod*4,C.ln,sin(T+i)*.3);estrella(i*42,y,(i?13:21)+P.pod*4,i%2?'#8df3ff':'#ffe9a0',sin(T+i)*.3)}
   line(()=>{for(let i=-2;i<3;i++)c.lineTo(i*42,-128+Math.abs(i)*13+sin(T*2.4+i)*5)},1.6,'#ffffff77')},
  frente(g,Wb,Hb){FORMAS.gal.anillo(Hb,true);for(let i=0;i<3;i++){const q=(T*.32+i/3)%1;if(q<.45){const x=-330+q*1000+i*70,y=-Hb-260+q*330+i*40;line(()=>{c.moveTo(x-72,y-26);c.lineTo(x,y)},4,'#8df3ff99');estrella(x,y,11,'#fff',q*9)}}}},

 /* ---------- GkHellsing: sabio de la noche, con abrigo, lentes, libros y un círculo de fórmulas ---------- */
 gk:{especial:'estudio',pal:{ln:'#1f1038',fur:'#8a5ad0',dk:'#6136a3',lt:'#c8a2ff',wh:'#f8f2ff',ws:'#d8c4f0',bk:pluma(240,'#12081f','#33185a','#6d2fb0'),bs:'#0d0618aa',bl:pluma(150,'#6a25b8','#b65cff','#f0b8ff'),b2:'#54189a77',sc:'#5b2a8a',s2:'#3c1a60',ta:'#d9c4f7',ts:'#a583d6',o1:'#2a0b3f',o2:'#d04cff',bi:'#1a0b2e'},
  atras(g,Wb,Hb){const y=-Hb*1.02,q=1+P.pod*.14+sin(T*1.6)*.015;blob(()=>el(0,y,330*q,330*q),luz(330*q,rgb(176,80,255,.6),rgb(60,10,110,0),0,y));gira(circuloGk(),0,y,T*.16,560*q,.72+.28*P.pod);gira(circuloGk(),0,y,-T*.3,300*q,.45);
   const w=i=>sin(T*2.1+i*1.7)*11;for(const[f,k]of[['#1d0d33',1],['#a03ae0',.86]])form(()=>{c.moveTo(-44,-Hb-6);c.bezierCurveTo(-Wb*1.3*k,-Hb*.9,-Wb*1.75*k+w(0),-Hb*.4,-Wb*1.95*k+w(1),6);for(let i=0;i<6;i++){const a=-1.95+i*.65,b=a+.65;c.quadraticCurveTo((a+.325)*Wb*k+w(i),-52,b*Wb*k+w(i+1)*(i<5?1:-1),i<5?-4+Math.abs(b)*5:6)}c.bezierCurveTo(Wb*1.75*k+w(3),-Hb*.4,Wb*1.3*k,-Hb*.9,44,-Hb-6)},f,()=>k<1&&blob(()=>c.rect(Wb*.4,-Hb*1.2,400,Hb*1.4),'#7a24b8'),k<1?2.6:4);
   orbita(2,235,34,-Hb*.95,.55,false,i=>at(0,sin(T*2+i*2)*9,sin(T*1.3+i)*.14,()=>libro(.95,T+i*.8,i?'#3b2a8c':'#8a1f8f')))},
  manga:['#3b2160','#251240'],
  torso(g,Wb,Hb){tela(Wb,Hb,()=>{blob(()=>c.rect(-300,-Hb-4,600,Hb+30),'#3b2160');blob(()=>{c.moveTo(Wb*.42,-Hb);c.quadraticCurveTo(Wb*.95,-Hb*.4,Wb*.25,20);c.lineTo(300,20);c.lineTo(300,-Hb)},'#251240');
    blob(()=>{c.moveTo(-48,-Hb-4);c.lineTo(48,-Hb-4);c.quadraticCurveTo(Wb*.5,-Hb*.4,Wb*.3,20);c.lineTo(-Wb*.3,20);c.quadraticCurveTo(-Wb*.5,-Hb*.4,-48,-Hb-4)},'#b48ae8');line(()=>{for(let i=-3;i<4;i++){c.moveTo(i*22,-Hb);c.lineTo(i*22,20)}},2,'#a074d8');
    for(const s of[-1,1]){line(()=>{c.moveTo(s*48,-Hb-4);c.quadraticCurveTo(s*Wb*.5,-Hb*.4,s*Wb*.3,20)},5,'#e8dcff');form(()=>{c.moveTo(s*44,-Hb-6);c.lineTo(s*Wb*.86,-Hb*.72);c.lineTo(s*Wb*.6,-Hb*.62);c.lineTo(s*Wb*.68,-Hb*.52);c.lineTo(s*Wb*.42,-Hb*.34)},'#54308a',0,3)}});
   asoma(Wb,Hb);at(0,-Hb*.26,sin(T*2.2)*.02,()=>{espiral('#4b1f7d',12);c.globalAlpha=.55+.45*sin(T*3);espiral('#f0b8ff',5);c.globalAlpha=1},.62);
   line(()=>{c.moveTo(Wb*.34,-Hb*.42);c.quadraticCurveTo(Wb*.56,-Hb*.22,Wb*.8,-Hb*.36)},3,'#f0e2a8');at(Wb*.8,-Hb*.34,sin(T*2)*.12,()=>{form(()=>el(0,8,12,12),'#f3d56b',0,2.6);blob(()=>el(0,8,8,8),'#fff');line(()=>{c.moveTo(0,8);c.lineTo(sin(T)*6,8-Math.cos(T)*6);c.moveTo(0,8);c.lineTo(3,10)},1.8)})},
  pecho(g,Wb,Hb){for(const s of[-1,1])form(()=>{c.moveTo(s*20,-Hb+30);c.quadraticCurveTo(s*96,-Hb+18,s*150,-Hb-84);c.quadraticCurveTo(s*120,-Hb-52,s*70,-Hb-42);c.lineTo(s*20,-Hb-20)},'#2a1548',()=>blob(()=>{c.moveTo(s*20,-Hb+8);c.quadraticCurveTo(s*88,-Hb,s*140,-Hb-72);c.quadraticCurveTo(s*100,-Hb-44,s*20,-Hb-40)},'#a03ae0'),3.6)},
  joya(){for(const s of[-1,1])form(()=>{c.moveTo(0,-14);c.quadraticCurveTo(s*30,-20,s*34,4);c.quadraticCurveTo(s*22,2,s*24,22);c.quadraticCurveTo(s*10,14,s*8,40);c.lineTo(0,30)},s<0?'#fff':'#e6d6fb',0,2.8);
   form(()=>{for(let i=0;i<6;i++)c.lineTo(sin(i*PI/3)*18,-Math.cos(i*PI/3)*18);c.closePath()},'#c24bff',()=>{blob(()=>{c.moveTo(0,0);c.lineTo(20,-10);c.lineTo(20,20);c.lineTo(0,20)},'#7d1fc4');blob(()=>{c.moveTo(-14,-7);c.lineTo(0,-16);c.lineTo(0,-3)},'#f8d4ff')},3)},
  cabeza(){const b=(Math.max(0,sin(T*.9))**12);for(const s of[-1,1]){blob(()=>el(s*46,2,31,31),rgb(208,110,255,.2+.5*b));line(()=>el(s*46,2,31,31),7);line(()=>el(s*46,2,31,31),3,'#ecdcff');const x=(T*38)%190-95;c.save();path(()=>el(s*46,2,28,28));c.clip();blob(()=>{c.moveTo(x+16,-40);c.lineTo(x+30,-40);c.lineTo(x+4,40);c.lineTo(x-10,40)},'#ffffff88');c.restore()}
   line(()=>c.arc(0,2,17,PI*1.15,PI*1.85),5);line(()=>{c.moveTo(77,6);c.quadraticCurveTo(104,46+sin(T*3)*5,92,82)},2.6,'#f3d56b');
   at(0,-62,-.1,()=>{form(()=>{c.moveTo(-70,2);c.quadraticCurveTo(-74,-88,-58,-98);c.quadraticCurveTo(-26,-116,-4,-94);c.quadraticCurveTo(30,-114,58,-92);c.quadraticCurveTo(76,-78,70,2)},'#33185a',()=>{blob(()=>{c.moveTo(24,-120);c.lineTo(100,-120);c.lineTo(100,20);c.lineTo(36,20)},'#200e3b');blob(()=>c.rect(-100,-34,200,26),'#b65cff');blob(()=>c.rect(-100,-14,200,6),'#7d1fc4')},4);
    form(()=>{c.moveTo(-148,12);c.quadraticCurveTo(-92,-20,0,-17);c.quadraticCurveTo(92,-20,148,2);c.quadraticCurveTo(100,30,0,18);c.quadraticCurveTo(-96,34,-148,12)},'#452274',()=>blob(()=>{c.moveTo(-150,16);c.quadraticCurveTo(0,4,150,8);c.lineTo(150,50);c.lineTo(-150,50)},'#2a1248'),4);
    at(-44,-22,.1,()=>{form(()=>{c.moveTo(0,-20);c.lineTo(15,0);c.lineTo(0,20);c.lineTo(-15,0);c.closePath()},'#f3d56b',0,3);blob(()=>{c.moveTo(0,-11);c.lineTo(8,0);c.lineTo(0,11);c.lineTo(-8,0)},'#c24bff')})})},
  frente(g,Wb,Hb){orbita(2,235,34,-Hb*.95,.55,true,i=>at(0,sin(T*2+i*2)*9,sin(T*1.3+i)*.14,()=>libro(.95,T+i*.8,i?'#3b2a8c':'#8a1f8f')));
   for(let i=0;i<4;i++){const a=T*(.5+azar(i)*.3)+i*1.7;murcielago(Math.cos(a)*(210+i*22),-Hb-70-i*44+sin(a*2)*38,.62+azar(i+3)*.4,i)}
   for(let i=0;i<6;i++){const q=(T*.16+i/6)%1;c.globalAlpha=sin(q*PI)*.95;letra(GLIFOS[(i*3+Math.floor(T*.16+i/6))%14],(i%2?1:-1)*(180+azar(i)*90),-30-q*(Hb+160),30,'#f0ccff');c.globalAlpha=1}
   if(P.pod>.05)at(0,-Hb*.5,sin(T*2)*.03,()=>{blob(()=>el(0,-10,110,90),luz(110,rgb(240,184,255,.75*P.pod),rgb(160,60,255,0),0,-10));libro(1.35,T*1.5,'#8a1f8f');for(let i=0;i<4;i++){const q=(T*.8+i/4)%1;c.globalAlpha=(1-q)*P.pod;letra(GLIFOS[(i*5+paso(.8))%14],(i-1.5)*26+sin(q*5+i)*8,-34-q*90,26,'#fff');c.globalAlpha=1}},Math.min(1,P.pod*1.2))}},

 /* ---------- TTO: la forma final. Nueve colas de luz, seis alas, corona y los recuerdos de sus formas ---------- */
 tto:{especial:'ascenso',pal:{ln:'#2a1f66',fur:'#f1efff',dk:'#bdb6f2',lt:'#ffffff',wh:'#ffffff',ws:'#e0dcfb',bk:pluma(250,'#3b2a9c','#7d5cf0','#ff9be0','#ffe28a'),bs:'#2a1f6655',bl:pluma(155,'#e89a1c','#ffd54d','#fffbe0'),b2:'#d9861a77',sc:'#4a34b8',s2:'#33228c',ta:'#fff',ts:'#d3ccfa',o1:'#3b1a78',o2:'#ffb31f',bi:'#3b2a9c'},
  atras(g,Wb,Hb){const y=-Hb*1.05,q=1+P.pod*.16+sin(T*1.5)*.012;gira(rayosTto(),0,y,T*.12,800*q,.8);gira(rayosTto(),0,y,-T*.08,620*q,.6);gira(haloTto(),0,y,T*.2,520*q);gira(haloTto(),0,y,-T*.32,330*q,.6);
   for(const s of[-1,1])at(s*34,-Hb*.74,0,()=>{for(let k=2;k--;)for(let i=4;i--;)feather(0,k*26,.62+k*.72+i*.21+sin(T*2-i*.4-k*.7)*.09-P.pod*.1,(k?178:246)-i*15,23,i%2?C.bl:C.bk,'#ffffff44',k?0:'#fff3b8')},s,1)
   for(let i=0;i<9;i++){const k=i-4,h=(T*26+i*38)%360,a=k*.39+sin(T*1.7-Math.abs(k)*.5)*.09,L=345-Math.abs(k)*14+P.pod*30;at(0,-34,a,()=>{const f=c.createLinearGradient(0,0,0,-L);f.addColorStop(0,'#fff');f.addColorStop(.55,`hsl(${h} 95% 82%)`);f.addColorStop(1,`hsl(${h} 95% 64%)`);const u=sin(T*2.2+i)*22+k*7;form(()=>{c.moveTo(-14,0);c.bezierCurveTo(-66,-L*.35,-54+u*.4,-L*.8,u,-L);c.bezierCurveTo(60+u*.3,-L*.74,58,-L*.32,14,0)},f,()=>line(()=>{c.moveTo(0,-20);c.quadraticCurveTo(-14,-L*.5,u*.8,-L*.86)},7,'#ffffffaa'),3)})}},
  torso(g,Wb,Hb){tela(Wb,Hb,()=>{for(const s of[-1,1]){blob(()=>{c.moveTo(s*Wb*1.4,-Hb*1.1);c.lineTo(s*36,-Hb*1.1);c.quadraticCurveTo(s*Wb*.86,-Hb*.6,s*Wb*.7,-Hb*.2);c.lineTo(s*Wb*1.4,20)},'#4a34b8');line(()=>{c.moveTo(s*36,-Hb*1.1);c.quadraticCurveTo(s*Wb*.86,-Hb*.6,s*Wb*.7,-Hb*.2);c.lineTo(s*Wb*1.2,20)},8,'#f6c445')}});
   for(const s of[-1,1])for(let i=0;i<3;i++)estrella(s*Wb*(.9+i*.02),-Hb*(.62-i*.17),6+sin(T*4+i)*2,'#ffe28a');
   at(0,-Hb*.28,sin(T*2.2)*.02,()=>{espiral('#e0a02c',13);espiral(`hsl(${T*50%360} 95% 72%)`,7)},.8)},
  pecho(g,Wb,Hb){form(()=>{c.moveTo(-88,-Hb-20);c.quadraticCurveTo(0,-Hb+26,88,-Hb-20);c.quadraticCurveTo(116,-Hb+20,Wb*.86,-Hb+58);c.quadraticCurveTo(50,-Hb+50,0,-Hb+80);c.quadraticCurveTo(-50,-Hb+50,-Wb*.86,-Hb+58);c.quadraticCurveTo(-116,-Hb+20,-88,-Hb-20)},'#4a34b8',()=>{blob(()=>{c.moveTo(30,-Hb-30);c.lineTo(160,-Hb-30);c.lineTo(160,-Hb+90);c.lineTo(50,-Hb+90)},'#33228c');line(()=>{c.moveTo(Wb*.86,-Hb+56);c.quadraticCurveTo(50,-Hb+48,0,-Hb+78);c.quadraticCurveTo(-50,-Hb+48,-Wb*.86,-Hb+56)},15,'#f6c445')},4)},
  joya(){at(0,8,0,()=>{for(let i=0;i<8;i++)at(0,0,i*PI/4+T*.3,()=>blob(()=>{c.moveTo(-8,-30);c.lineTo(0,-46-sin(T*4+i)*3);c.lineTo(8,-30)},'#fff3b8'));form(()=>el(0,0,37,37),'#f6c445',()=>blob(()=>el(12,14,34,32),'#d9921f'),3.6);form(()=>el(0,0,28,28),'#3b2a9c',()=>blob(()=>el(-8,-12,22,14,-.4),'#6f58e0'),2.4);letra('TTO',0,2,25,'#fff6cf')})},
  cabeza(){line(()=>{c.moveTo(-92,-40);c.quadraticCurveTo(0,-84,92,-40)},13);line(()=>{c.moveTo(-92,-40);c.quadraticCurveTo(0,-84,92,-40)},7,'#ffd54d');
   form(()=>{c.moveTo(0,-88);c.quadraticCurveTo(17,-62,0,-38);c.quadraticCurveTo(-17,-62,0,-88)},`hsl(${T*50%360} 95% 72%)`,()=>blob(()=>el(-4,-68,4,7),'#fff'),3);
   for(const s of[-1,1])line(()=>{c.moveTo(s*100,34);c.quadraticCurveTo(s*82,42,s*70,60);c.moveTo(s*104,16);c.quadraticCurveTo(s*92,20,s*84,26)},4,'#f0b53a');
   for(let i=-2;i<3;i++){const y=-134+i*i*9+sin(T*2.3+i*.8)*6-P.pod*10,h=i?30:46,w=i?11:15;at(i*39,y,i*.16,()=>{form(()=>{c.moveTo(0,-h);c.lineTo(w,-h*.2);c.lineTo(0,h*.55);c.lineTo(-w,-h*.2);c.closePath()},i%2?'#ffd54d':`hsl(${(T*40+i*60+200)%360} 95% 76%)`,()=>{blob(()=>{c.moveTo(0,-h);c.lineTo(w,-h*.2);c.lineTo(0,h*.55)},'#2a1f6633');blob(()=>{c.moveTo(-2,-h*.8);c.lineTo(-w*.6,-h*.2);c.lineTo(-2,-h*.1)},'#ffffffcc')},3)})}},
  frente(g,Wb,Hb){const rec=i=>at(0,sin(T*2+i)*8,0,()=>i==0?esfera(23):i==1?planeta(21,'#8f6bff','#5f3fd0','#8df3ff'):libro(.68,T,'#8a1f8f'));orbita(3,248,48,-Hb*.4,.7,true,rec);orbita(3,248,48,-Hb*.4,.7,false,i=>{c.globalAlpha=.85;rec(i);c.globalAlpha=1});
   for(let i=0;i<14;i++){const q=(T*(.22+azar(i)*.2)+azar(i+5))%1;c.globalAlpha=sin(q*PI);estrella((azar(i+2)-.5)*600,-q*(Hb+270),5+azar(i)*9,`hsl(${(i*47+T*40)%360} 100% 82%)`,T+i);c.globalAlpha=1}}}};

/* pinta con la paleta de la forma y luego deja todo como estaba */
function conForma(g,f){const x=FORMAS[g.forma],e=estadoMenki()=='oscuro';if(!x&&!e)return f();const C0={...C};Object.assign(C,x?.pal);if(e)tinta();try{f()}finally{Object.assign(C,C0)}}
/* estrellas del cielo para los escenarios de noche */
function cielo(g){if(!/gal|gk|tto|titan/.test(g.forma)&&!FORMAS[g.forma]?.noche&&!TEMP?.fuegos)return;const an=W/K,al=H/K,y0=-H*.87/K;for(let m=0;m<2;m++)blob(()=>{for(let i=m;i<46;i+=2){const x=(azar(i+60)-.5)*an,y=y0+azar(i+90)*al*.72,r=(1.2+azar(i+7)*2.2)*(.65+.35*sin(T*(1+azar(i)*2)+i));c.moveTo(x+r,y);c.arc(x,y,r,0,PI*2)}},m?'#fff':g.forma=='gal'?'#8df3ff':'#f3d0ff')}

/* ===== especiales.js ===== */
/* La última forma (Titán Primordial), su evolución, y los estados especiales que puede tener en cualquier etapa:
   Menki Oscuro (pasó 10 horas sin comer), Menki Dorado (puede salir con una Ancestral) y Año Nuevo (por la fecha). */
const estadoMenki=()=>doradoAt>now()?'dorado':ST?.oscuro>0?'oscuro':'';

/* ---------- Menki Oscuro mezcla sus colores con los de la forma que tenga. El Dorado no los toca: solo lleva un aura ---------- */
function tinta(){
 for(const k in C){if(/^(sc|s2|au|a2|o1)$/.test(k))continue;const v=C[k];C[k]=typeof v=='string'&&/^#\w{6}/.test(v)?mezcla(v,k=='wh'||k=='ws'?'#6a5a86':'#1a1030',k=='wh'||k=='ws'?.6:.66):'#1a1030'}
 C.ln='#0a0614';C.o2='#ff3452';C.o1='#3a0412'}
/* aura dorada: dos llamas suaves que siguen su tamaño, detrás de él */
function auraOro(g,h){const w=(stage?112*(g.bw||1)*(1+P.emp*.4)+158:176)*(stage?g.s:1),y=-P.jump*.7-(g.flota||0)*.8,q=1+sin(T*2.4)*.03;
 at(0,y,0,()=>{blob(()=>el(0,-h*.5,w*1.5,w*1.5),luz(w*1.5,'rgba(255,220,90,.85)','rgba(255,196,40,0)',0,-h*.5));llama(w*1.12*q,h*1.2*q,luz(h*1.1,'rgba(255,214,70,.95)','rgba(255,184,30,.5)',0,-h*.42),120);llama(w*.93*q,h*1.06*q,luz(h,'rgba(255,253,225,.97)','rgba(255,226,110,.75)',0,-h*.4),160)})}
function estadoAtras(g){const e=estadoMenki(),h=stage?430*g.s:260;
 if(TEMP?.fuegos)fuegos();
 if(e=='dorado')auraOro(g,h)
 if(e=='oscuro'){blob(()=>el(0,-h*.5,320,300),luz(320,'rgba(20,4,30,.9)','rgba(20,4,30,0)',0,-h*.5));
  for(const s of[-1,1])for(let i=0;i<4;i++){const w=sin(T*1.7+i*1.3+s)*24;line(()=>{c.moveTo(s*70,-10);c.bezierCurveTo(s*(170+i*22),-10-i*26,s*(150+i*24)+w,-120-i*50,s*(210+i*18),-170-i*66+w)},22-i*4,'#160b22');blob(()=>el(s*(210+i*18),-170-i*66+w,11-i*2,11-i*2),'#160b22')}
  for(let i=0;i<5;i++){const x=(azar(i)-.5)*620,y=-90-azar(i+4)*330,a=sin(T*1.1+i*2);if(a>0)for(const s of[-1,1])at(x+s*13,y,s*.35,()=>blob(()=>el(0,0,8,4.6*a),'#ff3452'))}}}
function estadoFrente(g){const e=estadoMenki(),h=stage?430*g.s:260;
 if(e=='oscuro')for(let i=0;i<8;i++){const q=(T*.24+i/8)%1,x=(azar(i)-.5)*420+sin(T+i)*20;const y=-q*h,r=30+q*50;c.globalAlpha=sin(q*PI)*.75;blob(()=>el(x,y,r,r),luz(r,'rgba(20,10,32,.8)','rgba(20,10,32,0)',x,y));c.globalAlpha=1}
 if(e=='dorado')for(let i=0;i<10;i++){const q=(T*(.3+azar(i)*.3)+azar(i+5))%1,x=(i%2?1:-1)*(120+azar(i+2)*170);c.globalAlpha=sin(q*PI);estrella(x,-q*(h+90),6+azar(i)*8,i%3?'#ffe27a':'#fffbe0',T*2+i);c.globalAlpha=1}}
/* ---------- fuegos artificiales de Año Nuevo ---------- */
function fuegos(){const an=W/K,alto=H/K,y0=-H*.87/K;if(calm)return;
 for(let i=0;i<4;i++){const v=T*.42+i*.27,n=Math.floor(v),q=v-n,s=n*7+i*13,x=(azar(s)-.5)*an*.86,y=y0+alto*(.14+azar(s+1)*.3),f=['#ffd84a','#ff6fa8','#5fe0d0','#b69aff','#ff9a4a'][(n+i)%5];
  if(q<.3){const k=q/.3;line(()=>{c.moveTo(x,-60+(y+60)*k+40);c.lineTo(x,-60+(y+60)*k)},4,'#fff3b8')}
  else{const k=(q-.3)/.7,r=(1-(1-k)**3)*130;c.globalAlpha=1-k;blob(()=>{for(const[m,z]of[[16,1],[10,.58]])for(let j=0;j<m;j++){const a=j*PI*2/m+i,u=x+Math.cos(a)*r*z,w=y+sin(a)*r*z+k*k*40,d=6*(1-k)+1.5;c.moveTo(u+d,w);c.arc(u,w,d,0,PI*2)}},f);c.globalAlpha=1}}
}

/* ---------- la evolución final, en cinco tiempos: oscurece, se agrieta, estalla, onda y revelación ---------- */
const suave=q=>{q=clamp(q,0,1);return q*q*(3-2*q)};
function nacer(p,fr){const an=W/K,y=-215;
 if(!fr){c.globalAlpha=suave(p/.12)*suave((1-p)/.12);blob(()=>c.rect(-an,-1000,an*2,1400),'#040612');
  /* las formas que ya tuvo giran y se juntan en él */
  if(p<.5){const q=suave(p/.48);['#8094e6','#f3ba42','#ffd93b','#ffffff','#c04fe0','#b65cff','#ffe28a'].forEach((f,i)=>{const a=T*1.6+i*PI*2/7+q*7,r=300*(1-q)+20,x=Math.cos(a)*r,z=y+sin(a)*r*.6;c.globalAlpha=suave(p/.1);line(()=>{for(let k=0;k<9;k++){const b=a-k*.09;c.lineTo(Math.cos(b)*r,y+sin(b)*r*.6)}},9,f+'88');blob(()=>el(x,z,17,17),luz(17,'#fff',f,x,z))});
   for(let i=0;i<5;i++)if(chispa(i+5,14)<.25+p){const a=azar(i+paso(6))*PI*2;c.globalAlpha=1;rayo(Math.cos(a)*420,y+sin(a)*330,Math.cos(a)*60,y+sin(a)*60,i*20,'#5cecff')}}
  /* columna de energía */
  if(p>.3){const q=suave((p-.3)/.2)*suave((1-p)/.2);c.globalAlpha=q;const w=(90+p*150)*(1+(chispa(3,20)-.5)*.12);const g=c.createLinearGradient(-w,0,w,0);g.addColorStop(0,'rgba(60,200,255,0)');g.addColorStop(.3,'rgba(90,225,255,.8)');g.addColorStop(.5,'#fff');g.addColorStop(.7,'rgba(90,225,255,.8)');g.addColorStop(1,'rgba(60,200,255,0)');blob(()=>c.rect(-w,-1000,w*2,1020),g)}
  c.globalAlpha=1;return}
 /* rocas que se levantan del suelo */
 if(p>.08&&p<.62)for(let i=0;i<11;i++){const q=clamp((p-.08-azar(i)*.14)/.36,0,1),x=(azar(i+7)-.5)*640,r=10+azar(i+3)*18;c.globalAlpha=q<1?1:0;at(x,8-q*q*430,T*2+i,()=>form(()=>{c.moveTo(-r,-r*.2);c.lineTo(-r*.2,-r);c.lineTo(r,-r*.4);c.lineTo(r*.6,r);c.lineTo(-r*.7,r*.7);c.closePath()},'#2b3a66',()=>blob(()=>el(r*.4,r*.4,r,r*.7),'#16203f'),3))}
 c.globalAlpha=1;
 /* grietas de luz sobre su silueta */
 if(p>.16&&p<.5){const q=(p-.16)/.34;for(let i=0;i<9;i++){const a=i*PI*2/9+.3,l=170*suave(q*1.4-azar(i)*.4);if(l>4){const d=()=>{c.moveTo(0,y);for(let k=1;k<6;k++)c.lineTo(Math.cos(a+(azar(i*7+k)-.5)*.5)*l*k/5,y+sin(a+(azar(i*7+k)-.5)*.5)*l*1.15*k/5)};line(d,10,'#5cecff99');line(d,4,'#fff')}}}
 /* un instante de silencio: todo negro y una sola gota de luz */
 if(p>.435&&p<.5){const q=suave((p-.435)/.02);c.globalAlpha=q*.94;blob(()=>c.rect(-an,-1200,an*2,1600),'#02030a');const r=26*(1-Math.abs(p-.468)/.034);if(r>0){c.globalAlpha=1;blob(()=>el(0,y,r,r),luz(r,'#fff','rgba(90,230,255,0)',0,y))}c.globalAlpha=1}
 if(p>=.5&&p<.74&&!calm){const s=14*(1-(p-.5)/.24);cv.style.transform=`translate(${(R()-.5)*s}px,${(R()-.5)*s}px)`}else if(cv.style.transform)cv.style.transform='';
 /* estallido y ondas */
 const e=p<.5?0:1-(p-.5)/.085;if(e>0){c.globalAlpha=Math.min(1,e*1.8);blob(()=>c.rect(-an,-1000,an*2,1400),'#fff');c.globalAlpha=1}
 if(p>.5)for(let i=0;i<3;i++){const q=(p-.5-i*.05)/.3;if(q>0&&q<1){c.globalAlpha=1-q;line(()=>el(0,-30,q*620,q*170),26*(1-q)+3,i%2?'#ffd25a':'#5cecff');c.globalAlpha=1}}
 if(p>.66){const q=suave((p-.66)/.08)*suave((1-p)/.06);c.globalAlpha=q;txt('TITÁN PRIMORDIAL',0,-H*.87/K+Math.min(150,H/K*.24),Math.min(50,an/12));c.globalAlpha=1}}

/* ---------- Titán Primordial: armadura negra y oro, cuernos, melena de fuego azul y dragones de energía ---------- */
const selloTitan=sello(600,()=>{const l=(r,w,f)=>line(()=>el(0,0,r,r),w,f);l(284,10,'#2fb6ee');l(284,4,'#e8fdff');l(236,3,'#8fe9ff');l(150,5,'#f3ba42');
 for(let i=0;i<3;i++)at(0,0,i*PI*2/3,()=>line(()=>{c.moveTo(0,-236);c.lineTo(204,118);c.lineTo(-204,118);c.closePath()},3,'#5cc8f0'));
 for(let i=0;i<24;i++)at(0,0,i*PI/12,()=>i%4?line(()=>{c.moveTo(0,-276);c.lineTo(0,-246)},5,'#8fe9ff'):blob(()=>{c.moveTo(0,-300);c.lineTo(14,-262);c.lineTo(0,-226);c.lineTo(-14,-262)},'#f3ba42'))});
const cuernoT=(s,k)=>form(()=>{c.moveTo(s*38,-70);c.bezierCurveTo(s*70,-96,s*128,-92,s*142,-196*k);c.bezierCurveTo(s*178,-120,s*140,-52,s*78,-36);c.closePath()},'#1b1f38',()=>{blob(()=>{c.moveTo(s*70,-46);c.bezierCurveTo(s*140,-70,s*160,-120,s*142,-196*k);c.lineTo(s*200,-100);c.lineTo(s*110,-20)},'#0e1124');for(let i=0;i<4;i++)line(()=>{c.moveTo(s*(70+i*17),-104-i*15);c.lineTo(s*(92+i*19),-54-i*22)},5,'#f3ba42')},4.4);
FORMAS.titan={especial:'rugido',pal:{ln:'#070a18',fur:'#2c4f9e',dk:'#1b3170',lt:'#5f8fe0',wh:'#dfeaff',ws:'#9fb4e0',bk:pluma(270,'#080b1c','#14245a','#2a8fe0','#8ff2ff'),bs:'#05081688',bl:pluma(170,'#0f63b8','#35c9ff','#e8fdff'),b2:'#0d3f8f77',sc:'#a3203d',s2:'#701228',ta:'#22386f',ts:'#142350',o1:'#04122b',o2:'#4df0ff',bi:'#0e1530',au:'#f3ba42',a2:'#b87a1c'},
 atras(g,Wb,Hb){const y=-Hb*.98,q=1+P.pod*.12+sin(T*1.5)*.012,h=(Hb+270)*(1+P.pod*.14);blob(()=>el(0,y,350*q,350*q),luz(350*q,'rgba(60,190,255,.6)','rgba(10,30,110,0)',0,y));gira(selloTitan(),0,y,T*.14,590*q,.85);gira(selloTitan(),0,y,-T*.24,350*q,.5);
  llama((Wb+96)*q,h,luz(h,'rgba(120,235,255,.75)','rgba(20,80,220,.12)',0,-h*.4),11);llama((Wb+52)*q,h*.86,luz(h*.8,'rgba(255,255,255,.7)','rgba(60,190,255,.2)',0,-h*.36),90);
  for(const s of[-1,1])at(s*36,-Hb*.78,0,()=>{for(let k=2;k--;)for(let i=4;i--;)feather(0,k*30,.78+k*.62+i*.2+sin(T*1.9-i*.4-k*.7)*.08-P.pod*.2,(k?176:262)-i*18,27,i%2?C.bl:C.bk,'#05081655',k?0:'#f3ba42')},s,1);
  /* dos dragones de energía que lo rodean */
  for(const s of[-1,1]){const pt=i=>{const a=T*1.3*s+i*.17+(s>0?0:PI);return[Math.cos(a)*(238-i*3),-Hb*.62+sin(a)*56-i*4+sin(T*2+i*.5)*7]};c.globalAlpha=.9;for(let i=15;i>0;i--){const[x,z]=pt(-i*s);blob(()=>el(x,z,15-i*.8,13-i*.7),i%2?'#5cecff':'#2fa4ee')}const[x,z]=pt(0),[u]=pt(s*.5),d=Math.sign(x-u)*-1||1;c.globalAlpha=1;at(x,z,0,()=>{for(const k of[0,8])line(()=>{c.moveTo(-6,-10);c.quadraticCurveTo(-18-k,-24,-32-k,-22+k)},5,'#f3ba42');form(()=>{c.moveTo(-20,-10);c.quadraticCurveTo(4,-22,34,-4);c.lineTo(32,6);c.lineTo(12,6);c.lineTo(30,14);c.quadraticCurveTo(4,20,-20,10);c.closePath()},'#8ff2ff',0,3);blob(()=>el(8,-5,4,3.4),'#a3203d')},d,1)}},
 torso(g,Wb,Hb){tela(Wb,Hb,()=>{
   /* pecho y abdomen marcados */
   for(const s of[-1,1]){form(()=>{c.moveTo(0,-Hb*.86);c.bezierCurveTo(s*Wb*.5,-Hb*.98,s*Wb*.86,-Hb*.84,s*Wb*.78,-Hb*.6);c.bezierCurveTo(s*Wb*.6,-Hb*.46,s*Wb*.2,-Hb*.48,0,-Hb*.56)},'#33406e',()=>blob(()=>{c.moveTo(0,-Hb*.5);c.quadraticCurveTo(s*Wb*.6,-Hb*.56,s*Wb*.86,-Hb*.76);c.lineTo(s*Wb,-Hb*.4)},'#222c54'),4);line(()=>{c.moveTo(s*Wb*.14,-Hb*.86);c.bezierCurveTo(s*Wb*.5,-Hb*.93,s*Wb*.72,-Hb*.82,s*Wb*.68,-Hb*.64)},5,'#f3ba42');
    if(P.emp<.35)for(let i=0;i<3;i++)form(()=>c.roundRect(s>0?4:-Wb*.32-4,-Hb*(.45-i*.115),Wb*.32,Hb*.095,9),'#4d6cb5',()=>blob(()=>c.rect(s>0?4:-Wb*.32-4,-Hb*(.41-i*.115),Wb*.32,Hb*.1),'#35508f'),3)}
   for(const s of[-1,1])blob(()=>{c.moveTo(s*Wb*1.3,-Hb*.62);c.quadraticCurveTo(s*Wb*.56,-Hb*.34,s*Wb*.7,-Hb*.06);c.lineTo(s*Wb*1.4,20)},'#1a2146');
   line(()=>{for(const s of[-1,1]){c.moveTo(s*Wb*1.1,-Hb*.55);c.quadraticCurveTo(s*Wb*.56,-Hb*.34,s*Wb*.7,-Hb*.06)}},6,'#f3ba42')});
  asoma(Wb,Hb);const y=-Hb*.1;tela(Wb,Hb,()=>{path(()=>{c.moveTo(-400,y-26);c.quadraticCurveTo(0,y+16,400,y-26)});c.lineWidth=36;c.strokeStyle=C.ln;c.stroke();c.lineWidth=28;c.strokeStyle='#a3203d';c.stroke()});
  at(0,y-3,0,()=>{form(()=>{for(let i=0;i<6;i++)c.lineTo(sin(i*PI/3)*30,-Math.cos(i*PI/3)*26);c.closePath()},'#f3ba42',()=>blob(()=>c.rect(4,-40,40,80),'#c78322'),4);blob(()=>el(0,0,12,12),luz(14,'#fff','#2fc3ff'))})},
 hombros(g,Wb,Hb){for(const s of[-1,1])at(s*Wb*.86,-Hb*.86,s*(.1+sin(T*2.2)*.02),()=>{
   for(let i=0;i<3;i++)at(s*(i*21-8),-26+i*13,s*(.25+i*.42),()=>form(()=>{c.moveTo(-12,8);c.quadraticCurveTo(-4,-22,s*6,-56+i*7);c.quadraticCurveTo(12,-18,13,8)},'#f3ba42',()=>blob(()=>c.rect(s>0?1:-20,-70,20,90),'#b87a1c'),3.6));
   form(()=>{c.moveTo(-s*48,-14);c.bezierCurveTo(-s*30,-46,s*40,-44,s*58,12);c.bezierCurveTo(s*54,36,s*30,40,s*10,30);c.bezierCurveTo(-s*20,24,-s*44,14,-s*48,-14)},'#2b355f',()=>{blob(()=>{c.moveTo(-s*50,4);c.quadraticCurveTo(s*10,18,s*60,-6);c.lineTo(s*70,60);c.lineTo(-s*50,50)},'#1a2146');line(()=>{c.moveTo(-s*46,-2);c.quadraticCurveTo(s*8,12,s*56,18)},7,'#f3ba42')},4.6);
   blob(()=>el(s*8,-12,11,11),luz(12,'#fff','#2fc3ff',s*8,-12));line(()=>el(s*8,-12,11,11),3)})},
 pecho(g,Wb,Hb){for(let i=0;i<9;i++){const k=i-4;at(k*21,-Hb+4+Math.abs(k)*-7,k*-.24+PI,()=>form(()=>{c.moveTo(-17,6);c.quadraticCurveTo(-13,-28,0,-50+Math.abs(k)*3-sin(T*3+i)*3);c.quadraticCurveTo(13,-28,17,6)},i%2?'#2a8fe0':'#5cc8f0',0,3))}},
 joya(){at(0,-2,0,()=>{const r=34+sin(T*4)*2+P.pod*8;blob(()=>el(0,0,r*2,r*2),luz(r*2,'rgba(120,240,255,.7)','rgba(60,180,255,0)'));form(()=>{c.moveTo(0,-36);c.lineTo(30,-10);c.lineTo(20,30);c.lineTo(0,42);c.lineTo(-20,30);c.lineTo(-30,-10);c.closePath()},'#f3ba42',()=>blob(()=>c.rect(4,-40,40,90),'#c78322'),4);form(()=>{c.moveTo(0,-23);c.lineTo(18,-4);c.lineTo(0,28);c.lineTo(-18,-4);c.closePath()},'#35c9ff',()=>{blob(()=>{c.moveTo(0,-23);c.lineTo(0,28);c.lineTo(-18,-4)},'#d8fbff')},3)})},
 cabeza(){const v=(i,k=1)=>(sin(T*8+i*1.3)*5+(chispa(i,14)-.5)*8)*(1+P.pod)*k;
  /* melena de fuego azul */
  form(()=>{c.moveTo(-84,-44);[[-120,-120,-62,-100],[-86,-206,-32,-126],[-20,-262,10,-132],[58,-232,48,-112],[110,-164,84,-44]].forEach(([x,y,u,w],i)=>{c.quadraticCurveTo(x*.7,y*.7,x+v(i),y+v(i+5)-P.pod*20);c.quadraticCurveTo((x+u)*.52,(y+w)*.52,u,w)});c.quadraticCurveTo(40,-60,0,-52);c.quadraticCurveTo(-40,-60,-84,-44)},'#35b8f5',()=>{blob(()=>{c.moveTo(140,-20);c.lineTo(30,-30);c.quadraticCurveTo(60,-130,20,-290);c.lineTo(160,-280)},'#1b7fd0');for(const[x,u,w]of[[-44,-74,-170],[-6,-14,-216],[36,50,-190]])line(()=>{c.moveTo(x,-66);c.quadraticCurveTo(x*1.1,-120,u,w)},8,'#c9f8ff')},4.4);
  for(const s of[-1,1])cuernoT(s,1+P.pod*.06);
  /* casco con filo de oro */
  form(()=>{c.moveTo(-96,-22);c.quadraticCurveTo(-92,-74,-54,-86);c.quadraticCurveTo(0,-104,54,-86);c.quadraticCurveTo(92,-74,96,-22);c.quadraticCurveTo(60,-56,22,-40);c.lineTo(0,-6);c.lineTo(-22,-40);c.quadraticCurveTo(-60,-56,-96,-22)},'#1f2647',()=>{blob(()=>{c.moveTo(20,-110);c.lineTo(110,-110);c.lineTo(110,0);c.lineTo(40,-30)},'#131834');line(()=>{c.moveTo(-96,-24);c.quadraticCurveTo(-60,-58,-22,-42);c.lineTo(0,-8);c.lineTo(22,-42);c.quadraticCurveTo(60,-58,96,-24)},11,'#f3ba42')},4.4);
  form(()=>{c.moveTo(0,-88);c.lineTo(13,-66);c.lineTo(0,-38);c.lineTo(-13,-66);c.closePath()},'#5cecff',()=>blob(()=>el(-4,-68,4,9),'#fff'),3.4);
  if(P.sleep<.5){const br=P.happy>.5||P.uf>.5;for(const s of[-1,1]){if(!br){line(()=>{c.moveTo(s*20,-6);c.lineTo(s*74,-26)},12);line(()=>{c.moveTo(s*22,-7);c.lineTo(s*70,-25)},5,'#35b8f5');
    c.globalAlpha=.55+.3*sin(T*5);line(()=>{c.moveTo(s*60,0);c.quadraticCurveTo(s*92,-8+sin(T*7)*4,s*122,-30+sin(T*6)*8)},6,'#5cecff');c.globalAlpha=1}
    line(()=>{c.moveTo(s*106,20);c.lineTo(s*72,34);c.moveTo(s*102,38);c.lineTo(s*74,46)},6,'#35c9ff')}
   line(()=>{c.moveTo(56,-34);c.lineTo(66,30)},4,'#8fb4e8')}
  const m=P.mouth<.09?44:43;for(const s of[-1,1])form(()=>{c.moveTo(s*17,m);c.lineTo(s*11,m+17);c.lineTo(s*5,m+1)},'#fff',0,2.6)},
 frente(g,Wb,Hb){for(let i=0;i<10;i++){const q=(T*(.5+azar(i)*.5)+azar(i+4))%1;c.globalAlpha=(1-q)*.9;estrella((azar(i+8)-.5)*Wb*4.4,-10-q*(Hb+230),6+azar(i)*8,i%3?'#8ff2ff':'#ffd25a',T*2);c.globalAlpha=1}
  if(P.pod>.3||chispa(2,3)<.2)for(let i=0;i<3;i++)if(chispa(i+40,11)<.5)rayo((i-1)*Wb*1.5,-20,(i-1)*Wb*.9,-Hb*1.1,i*30+300,'#5cecff');
  if(P.pod>.5&&P.mouth>.4)for(let i=0;i<4;i++){const q=(T*1.5+i/4)%1;c.globalAlpha=(1-q)*P.pod;line(()=>el(0,-Hb-22,60+q*330,46+q*250),9*(1-q)+2,'#c9f8ff');c.globalAlpha=1}}};

/* ===== evolucion.js ===== */
/* Escenas de evolución de las formas finales. La del Titán (nacer) está en especiales.js.
   Cada escena recibe p (de 0 a 1), fr (false = detrás de Menki, true = delante) y evo. Menki cambia de forma en p = .5 */
const DURA_EVO={ssj:6.8,ciel:8,gal:7.4,gk:9.4,tto:8,titan:10.4},duraEvo=to=>DURA_EVO[STAGES[to]?.forma];
const escenaEvo=to=>{const f=STAGES[to].forma;return TRANS[f]?.escena||{ssj:evoSsj,ciel:evoCiel,gal:evoGal,gk:evoGk,tto:evoTto}[f]||nacer};
/* en qué segundo suena cada tambor de Ciel: la escena late con los mismos números */
const TAMBOR=[.15,.47,.63,.79,1.25,1.53,1.67,1.81,2.15,2.38,2.5,2.62,2.9,3.06,3.14,3.22,3.36,3.5],golpeT=s=>{let m=9;for(const q of TAMBOR)if(s>=q&&s-q<m)m=s-q;return m};
SFX.jaja=(x,out,t,n,p,v)=>{for(let i=0;i<n;i++){const s=t+i*.155,k=v*(1-i/(n*1.7));SFX.nan(x,out,s,p*[1,1.1,1.16,1.06,.98,.9][i%6],.135,k);SFX.golpe(x,out,s,1500,.045,k*.22,.9)}};

/* ---------- sonidos ---------- */
Object.assign(SONIDOS,{
 /* grito que sube poco a poco, con voz de "aaah" */
 grito(x,o,t){const d=2.9,g=x.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.5,t+.25);g.gain.linearRampToValueAtTime(.95,t+d*.85);g.gain.exponentialRampToValueAtTime(.0001,t+d);g.connect(o);
  for(const[f,q,w]of[[820,5,1],[1250,6,.6],[2700,7,.25]]){const b=x.createBiquadFilter(),k=x.createGain();b.type='bandpass';b.frequency.setValueAtTime(f*.86,t);b.frequency.linearRampToValueAtTime(f*1.12,t+d);b.Q.value=q;k.gain.value=w;b.connect(k).connect(g);
   for(const e of[1,1.012,.5]){const s=x.createOscillator(),v=x.createOscillator(),h=x.createGain();s.type='sawtooth';s.frequency.setValueAtTime(230*e,t);s.frequency.linearRampToValueAtTime(300*e,t+.5);s.frequency.linearRampToValueAtTime(430*e,t+d);v.frequency.value=7;h.gain.value=9;v.connect(h).connect(s.frequency);s.connect(b);s.start(t);v.start(t);s.stop(t+d);v.stop(t+d)}}
  for(let i=0;i<9;i++)SFX.golpe(x,o,t+i*.32,130+i*16,.45,.3+i*.05,.5)},
 estalla(x,o,t){SFX.golpe(x,o,t,130,.49,2,.4);SFX.golpe(x,o,t+.08,700,.45,.7,.6);SFX.tono(x,o,t,180,38,.8,.5);[262,392,523,659,784].forEach((f,i)=>{SFX.tono(x,o,t+.3+i*.09,f,f*1.004,.9,.13,'triangle');SFX.tono(x,o,t+.3+i*.09,f*2,f*2.01,.6,.05)})},
 /* Ciel (estalla a los 4 s): un corazón que se niega a parar se vuelve tambor, y al soltarse todo es risa y goma */
 tambores(x,o,t){const e=SFX.eco(x,o,.24,.4,.4,2600);TAMBOR.forEach((q,i)=>{const f=i%4==0,v=.42+q*.13;SFX.tambor(x,o,t+q,f?v:v*.72,f?.8:1.25);if(f)SFX.grave(x,o,t+q,72,44,.4,v*.8);else SFX.golpe(x,e,t+q,900,.05,.22,2.4)});
  SFX.acorde(x,o,t,[82.4,123.5,164.8],3.6,.2,{ata:2.6,f0:160,f1:1700});SFX.voces(x,e,t+1.3,[164.8,246.9],2.2,.26);SFX.viento(x,o,t+1.6,2,300,3800,.26);
  /* una risita que ya se le escapa */SFX.jaja(x,e,t+2.55,2,300,.34);SFX.jaja(x,e,t+3.16,3,350,.44);
  /* la goma se estira */SFX.tono(x,o,t+3.1,170,980,.6,.2,'triangle');SFX.tono(x,o,t+3.1,172,1010,.6,.08,'sawtooth')},
 liberado(x,o,t){const e=SFX.eco(x,o,.27,.45,.45,5200);SFX.explota(x,o,t,.72,1.8);SFX.onda(x,e,t,1.8,13000,2600,.24);SFX.tono(x,o,t+.02,1500,150,.4,.24,'triangle');SFX.voces(x,e,t+.04,[329.6,415.3,493.9,659.3],1.5,.5);SFX.metal(x,e,t+.04,[164.8,247,329.6,415.3],.9,.3);
  /* ¡boing! */for(const[q,f]of[[.42,1],[.86,1.12],[1.3,1.26]]){SFX.tono(x,o,t+q,190*f,720*f,.12,.17,'triangle');SFX.tono(x,o,t+q+.12,700*f,230*f,.2,.13,'triangle')}
  /* la carcajada */SFX.jaja(x,e,t+.3,8,430,.85);SFX.jaja(x,o,t+1.75,6,470,.72);
  /* los tambores siguen, ahora de fiesta, con marimba */for(let k=0;k<4;k++)for(const[q,v]of[[0,.6],[.31,.32],[.46,.38],[.62,.32]])SFX.tambor(x,o,t+.62+k*.76+q,v,q?1.3:.85);
  [659,831,988,1109,988,831,988,1319,1109,988,1319,1661].forEach((f,i)=>{SFX.campana(x,e,t+1.38+i*.19,f,.55,.1);SFX.tono(x,o,t+1.38+i*.19,f/2,f/2*1.002,.16,.1,'triangle')});SFX.acorde(x,e,t+3.66,[164.8,247,329.6,415.3,493.9],1.3,.26,{ata:.02,f0:4200,f1:700,tipo:'triangle'});SFX.campana(x,e,t+3.66,1319,1.8,.09)},
 jaja(x,o,t){SFX.jaja(x,o,t,6,450,.7)},

 /* Todas siguen la misma idea que el Saiyajin (carga, silencio de un instante y estallido), pero cada una con su mundo y su propia voz.
    La carga termina un poco antes del estallido: ese hueco es lo que lo hace enorme. */

 /* Galáctica (estalla a los 3.7 s): una estrella se apaga sobre sí misma, supernova, y Menki respira en el espacio */
 cosmos(x,o,t){const e=SFX.eco(x,o,.29,.55,.6,5200);SFX.acorde(x,o,t,[55,82.5,110,165],3.35,.36,{ata:1.8,f0:140,f1:2600});SFX.acorde(x,o,t+1.1,[220,277.2,415.3],2.25,.17,{ata:1.8,f0:300,f1:5200});
  for(let i=0;i<7;i++)SFX.grave(x,o,t+[0,.85,1.55,2.1,2.5,2.8,3.02][i],70+i*7,46+i*5,.3,.22+i*.05);
  [294,370,415,554,587,740,831,1109,1175,1480,1661,2217,2349,2960].forEach((f,i)=>SFX.campana(x,e,t+.15+3.1*(1-(1-i/14)**1.8),f,1,.07));for(const q of[.8,1.75,2.5])SFX.tono(x,e,t+q,3600,850,.55,.05);
  /* todo cae hacia el centro */SFX.viento(x,o,t+1.2,2.2,240,6800,.42);SFX.tono(x,o,t+2.2,140,1500,1.22,.16,'sawtooth');SFX.tono(x,o,t+2.2,141,1522,1.22,.12,'sawtooth');SFX.respira(x,o,t+2.3,1.15,.42,0,1.2)},
 nova(x,o,t){const e=SFX.eco(x,o,.41,.62,.6,4600);SFX.explota(x,o,t,1.05,2.9);SFX.tono(x,o,t,5200,180,.5,.16,'sawtooth');SFX.onda(x,e,t+.42,1.8,3800,220,.3);
  SFX.acorde(x,e,t+.05,[73.4,146.8,220,293.7,370,554.4],2.9,.34,{ata:.05,f0:5200,f1:380});SFX.voces(x,e,t+.7,[293.7,440,554.4],2.4,.2);
  [2960,2217,1661,1480,1109,1175,831,740,554,370].forEach((f,i)=>SFX.campana(x,e,t+.22+i*.14,f,1.5,.075));for(let i=0;i<9;i++)SFX.tono(x,e,t+.5+azar(i+2)*1.5,1800+azar(i)*3200,900+azar(i+5)*900,.3,.022);
  /* y respira, tranquilo, dos veces */SFX.respira(x,o,t+1.75,.62,.3,0);SFX.respira(x,o,t+2.4,.8,.34,1);SFX.respira(x,o,t+3.2,.42,.17,0);SFX.respira(x,o,t+3.62,.8,.2,1)},

 /* GkHellsing (estalla a los 4.7 s): reloj que se acelera, órgano, páginas, murciélagos que lo envuelven; luego la medianoche y su risa baja */
 brujo(x,o,t){const e=SFX.eco(x,o,.42,.5,.4,1900);let q=0;for(let i=0;q<4.3;i++){SFX.golpe(x,o,t+q,i%2?1900:3100,.03,.5,5);SFX.tono(x,o,t+q,i%2?900:1250,i%2?880:1220,.03,.05,'square');q+=Math.max(.085,.36-q*.068)}
  [[146.8,174.6,220],[146.8,174.6,233.1],[146.8,196,233.1],[138.6,164.8,220,277.2]].forEach((a,i)=>SFX.organo(x,e,t+.15+i*1.05,a,1.12,.2+i*.09));SFX.grave(x,o,t+.15,73.4,73.4,2.1,.16);SFX.grave(x,o,t+2.2,73.4,69.3,2.15,.24);
  for(let k=0;k<4;k++)for(let i=0;i<7;i++)SFX.golpe(x,o,t+.7+k*.95+i*.03,3600+azar(i+k)*1700,.028,.15,1.4);SFX.voces(x,e,t+1.4,[73.4,110],2.9,.3);
  /* aleteos cada vez más juntos y el aire que se va */for(let i=0;i<34;i++){const u=2.3+2*(1-(1-i/34)**1.6);SFX.golpe(x,o,t+u,520+azar(i)*700,.05,.16+i*.012,1.1)}SFX.viento(x,o,t+2.6,1.8,260,3600,.4);for(let i=0;i<5;i++)SFX.tono(x,e,t+2.6+i*.36,4200+azar(i)*1500,5600+azar(i)*1200,.07,.025)},
 medianoche(x,o,t){{const g=x.createGain();g.gain.value=0.78;g.connect(o);o=g}const e=SFX.eco(x,o,.46,.52,.45,2000);SFX.explota(x,o,t,.8,2);SFX.campana(x,e,t,110,4.2,.24,1);SFX.campana(x,e,t,220,3,.1);SFX.organo(x,e,t+.03,[73.4,146.8,220,293.7,349.2,440],1.15,.42);
  /* carrera de órgano hacia abajo y acorde final */[1174.7,1046.5,932.3,880,784,698.5,659.3,587.3,554.4,440,349.2,293.7].forEach((f,i)=>SFX.organo(x,e,t+.5+i*.062,[f],.1,.2));SFX.organo(x,e,t+1.3,[73.4,146.8,220,293.7,370,440,587.3],2.1,.4);SFX.grave(x,o,t+1.3,82,36,.9,.5);SFX.campana(x,e,t+1.3,146.8,3,.14,1);
  for(let i=0;i<26;i++)SFX.golpe(x,o,t+.08+i*.035,700+azar(i)*1300,.05,.24*(1-i/30),1.1);/* risa baja, de quien ya sabía */[0,.17,.33,.49,.68].forEach((q,i)=>{SFX.nan(x,e,t+1.72+q,[132,124,118,112,98][i],.17,.62-i*.06);SFX.golpe(x,o,t+1.72+q,700,.05,.12,1)})},
 /* mientras se escribe el mensaje de sus amigos: una cajita de música */
 querer(x,o,t){const e=SFX.eco(x,o,.3,.4,.45,4200);[587.3,740,880,1174.7,1108.7,880,740,784,987.8,1174.7,1480].forEach((f,i)=>SFX.campana(x,e,t+i*.13+(i>8?.05:0),f,1.3,.075));SFX.acorde(x,e,t,[146.8,220,293.7,370],2.2,.12,{ata:.5,f0:700,f1:1500,tipo:'triangle'});SFX.respira(x,o,t+1.35,.8,.12,1)},

 /* TTO (estalla a los 4 s): las tres formas anteriores llaman una por una, se juntan, y la gloria con sus tres letras */
 coro(x,o,t){const e=SFX.eco(x,o,.31,.5,.5,4500);
  /* 1, el guerrero */for(let i=0;i<4;i++)SFX.tambor(x,o,t+.05+i*.16,.35+i*.1);SFX.voces(x,e,t+.1,[196,293.7],.95,.5);SFX.metal(x,e,t+.5,[196,293.7,392],.55,.26);
  /* 2, la estrella */[1175,1480,1661,2217,2960].forEach((f,i)=>SFX.campana(x,e,t+1.15+i*.09,f,1.1,.085));SFX.tono(x,e,t+1.15,3400,700,.7,.07);SFX.acorde(x,e,t+1.1,[220,277.2,415.3],1,.22,{ata:.2,f0:600,f1:4200});
  /* 3, el sabio */SFX.organo(x,e,t+2,[146.8,220,293.7,349.2],.75,.4);SFX.campana(x,e,t+2,220,1.4,.12,1);for(let i=0;i<5;i++)SFX.golpe(x,o,t+2+i*.15,i%2?1900:3100,.03,.4,5);
  /* las tres a la vez, subiendo */SFX.acorde(x,o,t,[98,146.8],3.7,.17,{ata:2.6,f0:200,f1:1800,tipo:'triangle'});SFX.voces(x,e,t+2.7,[261.6,329.6,392,523.3],1.02,.62);SFX.acorde(x,e,t+2.7,[196,293.7,440,587.3],1,.36,{ata:.7,f0:500,f1:5200});for(let i=0;i<18;i++)SFX.tono(x,e,t+2.55+i*.064,392*2**([0,4,7,12,16,19][i%6]/12)*(1+(i/6|0)*.335),394*2**([0,4,7,12,16,19][i%6]/12)*(1+(i/6|0)*.335),.3,.06,'triangle');for(let i=0;i<20;i++)SFX.golpe(x,o,t+2.7+i*.051,240+i*14,.09,.1+i*.032,.7);SFX.viento(x,o,t+2.5,1.2,400,6500,.3)},
 gloria(x,o,t){const e=SFX.eco(x,o,.34,.5,.5,5200);SFX.explota(x,o,t,.85,2.2);SFX.onda(x,e,t,2.4,12000,2600,.24);SFX.voces(x,e,t+.02,[196,293.7,392,493.9,587.3,784],1.9,.8);SFX.metal(x,e,t+.02,[98,196,293.7,392,493.9],1.1,.42);for(let i=0;i<14;i++)SFX.campana(x,e,t+.1+i*.05,392*2**([0,4,7,12,16,19,24][i%7]/12)*(i>6?2:1),.8,.05);
  /* después de las tres letras, la fanfarria */[[2.24,392,.17],[2.41,392,.17],[2.58,493.9,.2],[2.8,784,1.15]].forEach(([q,f,d],i)=>{SFX.metal(x,e,t+q,[f/2,f*.75,f],d,.34);if(i==3){SFX.voces(x,e,t+q,[293.7,392,493.9,587.3],1.15,.55);SFX.tambor(x,o,t+q,.9,.8);SFX.onda(x,e,t+q,1.2,11000,3000,.16)}else SFX.tambor(x,o,t+q,.5)})},
 letra(x,o,t,a){const k=[1,1.26,1.498][a.i||0],e=SFX.eco(x,o,.2,.35,.4);SFX.tambor(x,o,t,1);SFX.grave(x,o,t,130*k,48,.4,.35);SFX.golpe(x,o,t,3800,.3,.3,.5);SFX.metal(x,o,t,[98,196,293.7,392,493.9].map(f=>f*k),a.i==2?.62:.42,.5);SFX.campana(x,e,t,784*k,1.1,.13)},

 /* Titán (estalla a los 5.2 s): el corazón de la tierra, el eco de todas sus vidas, una bocanada enorme, silencio... */
 trueno(x,o,t){{const g=x.createGain();g.gain.value=0.88;g.connect(o);o=g}const e=SFX.eco(x,o,.36,.42,.42,1300),z=SFX.sucio(x,o,1.8);
  for(const[q,v]of[[0,.5],[.26,.36],[1.05,.55],[1.3,.4],[1.95,.6],[2.17,.44],[2.7,.66],[2.89,.48],[3.3,.72],[3.46,.52],[3.78,.76],[3.92,.56]])SFX.grave(x,z,t+q,68,34,.42,v);
  /* la tierra se parte */for(let i=0;i<16;i++){const q=.6+i*.21+azar(i)*.1;SFX.golpe(x,e,t+q,150+azar(i+3)*900,.2,.2+i*.02,.7)}SFX.onda(x,o,t+.1,4,240,90,.3);
  /* metales que suben desde el fondo */[[0,[65.4,98,130.8]],[1.2,[69.3,103.8,138.6]],[2.2,[77.8,116.5,155.6]],[3,[87.3,130.8,174.6]],[3.6,[98,146.8,196,233.1]]].forEach(([q,l],i,L)=>SFX.acorde(x,o,t+q,l,(L[i+1]?.[0]||4.35)-q+.2,.22+i*.06,{ata:.16,f0:220,f1:700+i*420}));
  for(const q of[1.2,1.5,1.8,2.1,2.35,2.6,2.8,3,3.16,3.32,3.46,3.6,3.72,3.84,3.95,4.05,4.14,4.22])SFX.tambor(x,o,t+q,.22+q*.11,1.5);
  /* recuerda quién fue: guerrero, estrella, sabio y gloria */SFX.voces(x,e,t+1.05,[196,247],.8,.3);[1109,1480,2217,2960].forEach((f,i)=>SFX.campana(x,e,t+1.75+i*.08,f,1,.06));SFX.organo(x,e,t+2.35,[146.8,174.6,220],.75,.24);SFX.voces(x,e,t+3,[261.6,329.6,392],.95,.42);
  /* toma todo el aire del mundo */SFX.respira(x,o,t+3.45,1.1,.95,0,.8);SFX.viento(x,o,t+3.4,1.15,160,2400,.5);
  /* ...y en el silencio cae una sola gota */SFX.tono(x,e,t+4.86,1480,1460,.3,.09)},
 titan(x,o,t){{const g=x.createGain();g.gain.value=0.8;g.connect(o);o=g}const e=SFX.eco(x,o,.44,.46,.42,2200),z=SFX.sucio(x,o,2.6);
  SFX.explota(x,o,t,1.35,3.2);SFX.grave(x,z,t+.03,82,21,2.4,.6);SFX.campana(x,e,t,55,5,.3,1);SFX.campana(x,o,t,82.4,4,.16,1);SFX.onda(x,o,t+.03,1.1,14000,1500,.35);
  /* el rugido: tres gargantas */SFX.fiera(x,e,t+.16,2.15,92,.95);SFX.fiera(x,o,t+.2,2,61,.8);SFX.fiera(x,o,t+.34,1.5,139,.38);
  for(const[q,v]of[[.55,.7],[1,.6],[1.4,.5]]){SFX.grave(x,z,t+q,92,30,.6,v);SFX.golpe(x,o,t+q,130,.35,v,.6)}for(let i=0;i<14;i++)SFX.golpe(x,e,t+.4+i*.14,1100-i*50,.13,.26*(1-i/20),.9);
  /* el himno: do menor que al final se abre a mayor, porque llegó hasta aquí */
  [[2.15,[65.4,130.8,196,261.6,311.1],[392],.6],[2.75,[51.9,103.8,207.7,261.6,311.1],[415.3],.6],[3.35,[58.3,116.5,233.1,293.7,349.2],[466.2],.6],[3.95,[32.7,65.4,130.8,196,261.6,329.6,392],[523.3,659.3],2.6]].forEach(([q,l,m,d],i)=>{const u=i==3?1.2:1;SFX.metal(x,e,t+q,l.slice(1),d,.42*u);SFX.metal(x,o,t+q,m,d,.2*u);SFX.voces(x,e,t+q,l.slice(-2).concat(m),d,.55*u);SFX.organo(x,o,t+q,l.slice(0,2),d,.2*u);SFX.tambor(x,o,t+q,1,.75);SFX.grave(x,z,t+q,l[0]*2,l[0],.5,.4);for(const h of[.3,.45])if(i<3)SFX.tambor(x,o,t+q+h,.45,1.2)});
  SFX.onda(x,e,t+3.95,2.4,13000,2400,.24);SFX.campana(x,e,t+3.95,65.4,4,.22,1);[1046.5,1318.5,1568,2093,2637,3136].forEach((f,i)=>SFX.campana(x,e,t+4.05+i*.1,f,1.8,.06));
  /* y suelta el aire, como un volcán que se duerme */SFX.respira(x,o,t+5.1,1.5,.5,1,.55)}});

/* ---------- pose de Menki durante la escena ---------- */
function poseEvo(a,p,t,z){const antes=p<.5,una=(k,q,n,o)=>{if(p>=q&&!a['s'+k]){a['s'+k]=1;sfx(n,o)}};const F=STAGES[a.to].forma;if(!a.mu){a.mu=1;callaMusica((1-p)*a.D-.5)}
 if(TRANS[F])return TRANS[F].pose(a,p,t,z,una);
 if(F=='ssj'){una(1,.05,'grito');z.jump=0;if(antes){const q=clamp((p-.05)/.2,0,1);z.sq=.09*(1-q)+sin(t*52)*.014*q;z.headY=12-20*q;z.aL=z.aR=.75+sin(t*47)*.03;z.hL=z.hR=-.5;z.mouth=q;z.ear=-.3*q+sin(t*36)*.07;z.eye=q>.4?1:.05;z.tilt=sin(t*50)*.012*q;z.lx=0;z.ly=-.5}else{z.aL=z.aR=.95;z.hL=z.hR=-.5;z.mouth=p<.68?.95:.15;z.jump=p<.68?26*sin((p-.5)/.18*PI):0;z.eye=1;z.sq=p<.68?-.04:0;z.pod=1}}
 else if(F=='ciel'){una(1,0,'tambores');z.jump=0;const g=golpeT(t);if(antes){const s=suave((p-.3)/.16),l=Math.exp(-g*9);/* dormido; cada tambor lo sacude un poco más */z.eye=0;z.headY=24*(1-s)-l*13;z.ear=1.7*(1-s)-.2*s;z.tilt=(.13*(1-s)+sin(t*30)*.03*s)*(1-l);z.sq=.07*(1-s)-l*.08+.2*suave((p-.43)/.06);z.aL=z.aR=-.2*(1-s)+.7*s;z.jump=l*20*(.4+s);z.mouth=0;z.happy=p>.33?1:0}
  else{const q=t-a.D*.5,u=(q%.44)/.44,k=suave((.86-p)/.1),b=(q/.44|0)%2?1:-1;z.eye=1;z.happy=1;z.pod=1;z.jump=sin(u*PI)*(120*k+16);z.sq=q<.16?-.24:(u<.15||u>.88?.17:-.1*sin(u*PI))*k;z.roll=p>.6&&p<.72?sin((p-.6)/.12*PI)*.5:b*.1*k*sin(u*PI);z.aL=1.6+b*.9*k;z.aR=1.6-b*.9*k;z.ear=sin(q*22)*.25;z.mouth=p<.86?.7+sin(q*32)*.18:.05}}
 else if(F=='gal'){una(1,.02,'cosmos');z.jump=antes?suave(p/.45)*120:120*suave((1-p)/.3);z.roll=antes?sin(t*1.2)*.1:0;z.aL=z.aR=antes?.1:1.7;z.gL=z.gR=antes?.9:0;z.eye=antes?0:1;z.mouth=p>.55?.4:0;z.happy=p>.72?1:0;z.pod=antes?0:1;if(p>.73){const b=(p-.736)*a.D;z.sq=b<.62?-.05*suave(b/.62):b<1.45?-.05+.09*suave((b-.62)/.8):.04-.06*suave((b-1.45)/.4);z.mouth=b>.62&&b<1.4?.3:.06}}
 else if(F=='gk'){una(1,.02,'brujo');una(2,.735,'querer');z.jump=antes?60*suave(p/.3):60*suave((.68-p)/.18);z.aL=z.aR=antes?.2:p<.62?1.8:.3;z.eye=antes?0:1;z.mouth=p>.52&&p<.6?.5:.12;z.happy=p>.72?1:0;z.pod=p>.5&&p<.68?1:0;z.ear=-.1}
 else if(F=='tto'){una(1,.02,'coro');una(2,.6,'letra',{i:0});una(3,.655,'letra',{i:1});una(4,.71,'letra',{i:2});z.jump=antes?suave(p/.4)*140:140*suave((1-p)/.35);z.aL=z.aR=antes?.4+p*2.2:1.9;z.eye=antes?0:1;z.happy=p>.75?1:0;z.mouth=p>.55?.55:0;z.tilt=0;z.pod=antes?0:1}
 else{if(!a.s){a.s=1;sfx('trueno')}if(antes){z.jump=p*150;z.tilt=sin(t*40)*.06*p;z.aL=z.aR=.4+p*2.6;/* toma aire */if(p>.33){z.sq=-.06*suave((p-.33)/.1);z.puff=1.4*suave((p-.33)/.1)}}else{const r=p<.72;z.jump=r?70*(1-suave((p-.5)/.05)):0;z.mouth=r?.95:.1;z.headY=r?-12:0;z.aL=z.aR=r?1.75+sin(t*41)*.04:1.35;z.hL=z.hR=.3;z.sq=r?sin(t*52)*.014-.03:0;z.ear=r?-.28+sin(t*36)*.05:-.1;z.eye=1;z.pod=1}}}

/* ---------- piezas que comparten ---------- */
const altoV=()=>H*.87/K,velo=(p,f,a=1)=>{c.globalAlpha=a*suave(p/.1)*suave((1-p)/.1);blob(()=>c.rect(-W/K,-1200,W/K*2,1600),f);c.globalAlpha=1};
const destello=(p,q0,w,f='#fff')=>{const e=1-Math.abs(p-q0)/w;if(e>0){c.globalAlpha=Math.min(1,e*1.7);blob(()=>c.rect(-W/K,-1200,W/K*2,1600),f);c.globalAlpha=1}};
const ondasE=(p,cs,n=3)=>{if(p>.5)for(let i=0;i<n;i++){const q=(p-.5-i*.045)/.26;if(q>0&&q<1){c.globalAlpha=1-q;line(()=>el(0,-20,q*640,q*170),28*(1-q)+3,cs[i%cs.length]);c.globalAlpha=1}}};
const letrero=(s,q,y,z,f='#29235a',b='#fff7ec')=>{if(q<=0)return;const an=W/K,k=Math.min(1,(an-20)/(s.length*z*.6));c.globalAlpha=q;at(0,y,0,()=>{c.font=`800 ${z}px "Baloo 2","Trebuchet MS",sans-serif`;c.textAlign='center';c.lineWidth=9;c.strokeStyle=b;c.strokeText(s,0,0);c.fillStyle=f;c.fillText(s,0,0)},k*(1+(1-q)*.5));c.globalAlpha=1};
const arribaE=()=>-altoV()+Math.min(150,altoV()*.27);
/* dónde está la cabeza de Menki ahora mismo */
const cabezaE=f=>{const g=g0(),q=g.s;at(0,-P.jump,P.roll,()=>at(0,-215*(g.bh||.8)-62*(g.hr||1)+P.headY,P.tilt,f,(g.hr||1)),q*(1+P.sq),q*(1-P.sq))};

/* ---------- Súper Saiyajin: se agacha, grita, tiembla todo, el pelo parpadea dorado y estalla ---------- */
function evoSsj(p,fr,evo){const an=W/K,q=clamp((p-.06)/.42,0,1),f=p<.5?q:0;
 if(!fr){if(!calm&&p<.56){const s=2+q*13;c.translate((R()-.5)*s,(R()-.5)*s)}
  velo(p,'#14204a',.9);
  /* nubes que giran arriba y viento que sube */
  for(let i=0;i<7;i++){c.globalAlpha=.55*suave(p/.12)*suave((1-p)/.12);const x=((azar(i)*an*1.4+T*(60+i*14))%(an*1.4))-an*.7;blob(()=>el(x,-altoV()+22+azar(i+4)*46,120,26),'#0a1230')}c.globalAlpha=1;
  const k=p<.5?.35+q*.8+(chispa(1,16)-.5)*.25*q:1.35*suave((1-p)/.1)+.2,h=460*k,w=190*k,on=p>.5||chispa(4,12)<q*1.2;
  if(on){llama(w*1.2,h*1.1,luz(h,'rgba(255,190,40,.8)','rgba(255,110,20,.1)',0,-h*.4),4);llama(w,h*.95,luz(h*.9,'rgba(255,250,190,.95)','rgba(255,205,60,.35)',0,-h*.35),70)}
  /* grietas en el suelo */
  if(p>.2)for(let i=0;i<8;i++){const a=PI*(.06+i*.125),l=(60+azar(i)*230)*clamp((p-.2)/.26,0,1);const d=()=>{c.moveTo(0,6);for(let j=1;j<5;j++)c.lineTo(Math.cos(a+(azar(i*5+j)-.5)*.35)*l*j/4,6+sin(a)*l*.3*j/4)};line(d,8,'#1a0d08');line(d,3,'#ffb52e')}
  line(()=>{for(let i=0;i<22;i++){const z=(T*(1.4+azar(i))+azar(i+5))%1,x=(azar(i+9)-.5)*an;c.moveTo(x,20-z*altoV());c.lineTo(x,-34-z*altoV())}},3,`rgba(255,240,170,${.5*f})`);return}
 /* piedras que flotan y luego salen disparadas */
 if(p>.08&&p<.66)for(let i=0;i<13;i++){const z=clamp((p-.08-azar(i)*.14)/.32,0,1),x=(azar(i+7)-.5)*620,e=clamp((p-.5)/.12,0,1),r=9+azar(i+3)*17;if(z<=0)continue;c.globalAlpha=1-e;at(x*(1+e*1.6),8-z*(90+azar(i+2)*230)+sin(T*5+i)*5-e*160,T*1.4+i,()=>form(()=>{c.moveTo(-r,-r*.2);c.lineTo(-r*.2,-r);c.lineTo(r,-r*.4);c.lineTo(r*.6,r);c.lineTo(-r*.7,r*.7);c.closePath()},'#8a4a30',()=>blob(()=>el(r*.4,r*.4,r,r*.7),'#5c2c1c'),3));c.globalAlpha=1}
 if(p>.12)for(let i=0;i<5;i++)if(chispa(i+30,11)<(p<.5?q*.55:.3)){const s=i%2?1:-1;rayo(s*(70+azar(i)*60),-20,s*(150+chispa(i+40,11)*110),-250-chispa(i+50,11)*190,i*20,'#5fc8ff')}
 /* el pelo cambia a dorado por instantes, cada vez más seguido */
 if(p>.16&&p<.5&&g0().forma!='ssj'&&stage&&chispa(9,13)<.18+q*.7)cabezaE(()=>{const h=P.happy;c.globalAlpha=.94;FORMAS.ssj.cabeza();c.globalAlpha=1;P.happy=h});
 /* el grito */
 if(p>.1&&p<.5){const n=2+(q*7|0),z=30+q*42;for(let i=0;i<=n;i++){const s=i==n?'!':'A',x=(i-n/2)*z*.62;at(x+(chispa(i+60,18)-.5)*9*q,arribaE()+20+sin(i*1.3+T*20)*7*q,(chispa(i+70,18)-.5)*.3*q,()=>txt(s,0,0,z))}
  line(()=>{for(let i=0;i<14;i++){const a=i*PI/7+chispa(i,10)*.3,r=200+chispa(i+20,10)*70;c.moveTo(Math.cos(a)*r,-230+sin(a)*r);c.lineTo(Math.cos(a)*(r+70+q*90),-230+sin(a)*(r+70+q*90))}},5,`rgba(255,250,210,${q*.8})`)}
 destello(p,.5,.06);ondasE(p,['#ffd23a','#fff','#ff8a2e']);
 if(p>.62)letrero('SÚPER SAIYAJIN',suave((p-.62)/.07)*suave((1-p)/.07),arribaE(),52,'#a3420c','#fff3b8')}

/* ---------- Ciel: bajo la tormenta su corazón suena como un tambor; el pelo se le vuelve blanco, y el cielo entero se echa a reír ---------- */
function evoCiel(p,fr,evo){const an=W/K,al=altoV(),y=-250,s=p*evo.D,g=golpeT(s),l=Math.exp(-g*6),v=suave(p/.08)*suave((1-p)/.08),q=suave(p/.45);
 if(!fr){if(p<.5){velo(p,'#12152f',.95);
   /* nubes de tormenta y, detrás, un sol que despierta con cada golpe */
   const r=(130+q*190)*(1+l*.14);c.globalAlpha=v*(.25+q*.75);blob(()=>el(0,y,r,r),luz(r,'rgba(255,250,225,.95)','rgba(150,140,255,0)',0,y));gira(solCiel(),0,y,s*.4,r*2.6,.35+l*.5);c.globalAlpha=v;
   for(let i=0;i<9;i++){const x=((azar(i)*an*1.4+T*(26+i*9))%(an*1.4))-an*.7;at(x,-al+20+azar(i+4)*70,0,()=>bolitas([[-64,8,34],[-20,-8,46],[34,0,40],[76,12,26]],'#3a3f73','#2a2e5c','#171a3a'),1+azar(i+2)*.5)}
   line(()=>{for(let i=0;i<26;i++){const z=(T*(1.6+azar(i)*.6)+azar(i+5))%1,x=(azar(i+9)-.5)*an;c.moveTo(x,-al+z*al*1.1);c.lineTo(x-7,-al+z*al*1.1+34)}},3,'rgba(160,180,255,.35)');
   if(chispa(4,9)<.08+q*.16){const x=(chispa(7,9)-.5)*an*.8;rayo(x,-al,x+60,-al*.45,31,'#ffe27a')}
   /* cada tambor suelta su onda */
   for(const b of TAMBOR){const u=(s-b)/.75;if(u>0&&u<1){c.globalAlpha=(1-u)*v;line(()=>el(0,y,70+u*430,70+u*430),13*(1-u)+2,'#fff');c.globalAlpha=1}}c.globalAlpha=1}
  else{const u=(s-evo.D/2)%.44/.44,b=1+sin(u*PI)*.06;c.globalAlpha=v;const f=c.createLinearGradient(0,-al,0,60);f.addColorStop(0,'#1f86f2');f.addColorStop(.7,'#8fd4ff');f.addColorStop(1,'#fff7d8');blob(()=>c.rect(-an,-al-60,an*2,al+260),f);
   for(let i=0;i<14;i++)at(0,y,i*PI/7+T*.3,()=>blob(()=>{c.moveTo(0,0);c.lineTo(-86,-900);c.lineTo(86,-900)},'rgba(255,255,255,.42)'));
   /* hasta las nubes y las montañas rebotan */
   blob(()=>{c.moveTo(-an,30);for(let i=0;i<=8;i++){const x=-an*.62+i*an*.155;c.quadraticCurveTo(x-an*.078,-(70+azar(i+3)*90)*(i%2?b*b:2-b),x,-26)}c.lineTo(an,200);c.lineTo(-an,200)},'#7fd08a');
   for(let i=0;i<7;i++){const x=((azar(i+2)*an*1.3+T*(18+i*7))%(an*1.3))-an*.65;at(x,-al+70+azar(i+6)*al*.4,0,()=>{bolitas([[-44,8,24],[-12,-8,34],[26,-2,30],[54,10,18]],'#fff','#d5e6ff','#6f9fdc');for(const k of[-1,1])line(()=>c.arc(k*13,0,6,PI*1.1,PI*1.9),3.4,'#5a7fc0');line(()=>c.arc(0,5,10,.1,PI-.1),3.4,'#5a7fc0')},i%2?b*b:2-b,i%2?2-b:b*b)}
   c.globalAlpha=1}return}
 /* DOM, DOM, DOM */
 if(p<.5)TAMBOR.forEach((b,i)=>{const u=(s-b)/.5;if(u>0&&u<1){const k=i%2?1:-1,f=i%4==0;c.globalAlpha=Math.min(1,(1-u)*1.6);at(k*(150+azar(i)*50),y-110+azar(i+3)*190,k*(.12+azar(i)*.14),()=>txt(f?'¡DOM!':'dom',0,0,f?50:32),.6+Math.min(1,u*6)*.4+u*.15);c.globalAlpha=1}});
 /* el pelo se le enciende de blanco por instantes */
 if(p>.2&&p<.47&&stage&&g0().forma!='ciel'&&(l>.45||chispa(9,13)<q*.35))cabezaE(()=>{const h=P.happy,o=P.mouth;P.mouth=.2;c.globalAlpha=.95;FORMAS.ciel.cabeza();c.globalAlpha=1;P.happy=h;P.mouth=o});
 /* el vapor lo va tapando y luego sale disparado */
 {const n=26,k=p<.5?suave((p-.26)/.2):1,e=clamp((p-.5)/.2,0,1);if(p>.26&&e<1){for(let i=0;i<n;i++){const a=i*2.39+T*(i%2?1:-1),r=(1-k)*(430+azar(i)*200)+(20+azar(i+5)*170)*k+suave(e)*(380+azar(i)*380);c.globalAlpha=k*(1-e*e);at(Math.cos(a)*r,y+50+sin(a)*r*.95,0,()=>bolitas([[-15,5,20],[8,-6,26],[26,7,16]]),1+azar(i)*.7+e*.6)}c.globalAlpha=1}}
 destello(p,.5,.055);ondasE(p,['#fff','#ffd23a','#7fc4ff'],4);
 if(p>.52){for(let i=0;i<18;i++){const u=clamp((p-.52)/.34,0,1),a=i*2.4,r=u*(240+azar(i)*340);c.globalAlpha=1-u;estrella(Math.cos(a)*r,y+sin(a)*r,9+azar(i)*12,['#ffd23a','#fff','#ff9db8'][i%3],T*4);c.globalAlpha=1}
  /* la carcajada llena la pantalla */
  if(p<.9)for(let i=0;i<9;i++){const u=((p-.53)*evo.D*.8+i/9)%1,k=i%2?1:-1;c.globalAlpha=sin(u*PI)*suave((.9-p)/.05);at(k*(170+azar(i)*Math.min(110,an*.2)),20-u*al*.8,k*(.1+azar(i+4)*.3)+sin(T*14+i)*.07,()=>txt(['¡JA!','JA','¡JAJA!'][i%3],0,0,34+azar(i+7)*24));c.globalAlpha=1}}
 if(p>.64)letrero('CIEL',suave((p-.64)/.05)*suave((1-p)/.07),arribaE()+sin(T*7)*4,78,'#40307c','#fff')}

/* ---------- Galáctica: el cielo se apaga, las estrellas caen hacia él, nace una galaxia y se guarda en su panza ---------- */
const espiralE=(r,n,g,al)=>{c.globalAlpha=al;for(let b=0;b<3;b++)blob(()=>{for(let i=2;i<n;i++){const a=i*.16+b*PI*2/3+g,d=r*i/n,z=1.4+azar(i+b*50)*4.6*(1-i/n*.5);const x=Math.cos(a)*d,y=sin(a)*d*.5;c.moveTo(x+z,y);c.arc(x,y,z,0,PI*2)}},['#ffd1f7','#8df3ff','#fff3b8'][b]);c.globalAlpha=1};
function evoGal(p,fr){const an=W/K,y=-300;
 if(!fr){velo(p,'#070522',.97);const v=suave(p/.12)*suave((1-p)/.12);
  blob(()=>{for(let i=0;i<70;i++){const x=(azar(i+60)-.5)*an,u=-azar(i+90)*altoV()*1.02+60,z=(1+azar(i+7)*2.4)*(.6+.4*sin(T*3+i))*v;c.moveTo(x+z,u);c.arc(x,u,Math.max(.1,z),0,PI*2)}},'#fff');
  /* estrellas fugaces que caen hacia el centro */
  if(p<.5)for(let i=0;i<26;i++){const q=(T*(.5+azar(i)*.6)+azar(i+3))%1,a=azar(i+8)*PI*2,r=(1-q)*620+30,r2=r+60*(1-q)+16;c.globalAlpha=q*v;line(()=>{c.moveTo(Math.cos(a)*r,y+sin(a)*r);c.lineTo(Math.cos(a)*r2,y+sin(a)*r2)},4,['#8df3ff','#ffd1f7','#fff'][i%3]);c.globalAlpha=1}
  if(p>.18&&p<.52){const q=suave((p-.18)/.3);at(0,y,-.25,()=>espiralE(120+(1-q)*420,70,-T*2.4-q*9,q))}
  if(p>.5){const q=suave((p-.5)/.2),z=1-suave((p-.76)/.16);at(0,y+z*0+(1-z)*110,-.25,()=>espiralE((60+q*470)*z+20,90,T*1.2,z+.05))}return}
 /* planetas que orbitan y se juntan */
 if(p>.06&&p<.5){const q=suave((p-.06)/.42);[['#ff9d6b','#e0643f','#ffe0a0',30],['#5fe0d0','#2fa5b8',0,22],['#ff8fd0','#c94fb0','#fff',18],['#ffd15c','#e0992a',0,15],['#9f7bff','#6b45d8','#8df3ff',24]].forEach(([a,b,k,r],i)=>{const g=T*1.3+i*PI*.4+q*8,d=(330-i*12)*(1-q)+14;at(Math.cos(g)*d,y+sin(g)*d*.5,0,()=>planeta(r,a,b,k),1-q*.6)})}
 /* un punto de luz que respira antes del estallido */
 if(p>.36&&p<.5){const q=(p-.36)/.14,r=30+q*150;blob(()=>el(0,y,r,r),luz(r,'#fff','rgba(160,120,255,0)',0,y))}
 destello(p,.5,.07,'#f3eaff');
 if(p>.5)for(let i=0;i<4;i++){const q=(p-.5-i*.03)/.3;if(q>0&&q<1){c.globalAlpha=1-q;line(()=>el(0,y+40,q*560,q*560),20*(1-q)+2,['#ff8fe0','#8df3ff','#ffe9a0','#b28cff'][i]);c.globalAlpha=1}}
 if(p>.52)for(let i=0;i<22;i++){const a=i*2.4,q=clamp((p-.52)/.36,0,1),r=q*(230+azar(i)*330);c.globalAlpha=1-q;estrella(Math.cos(a)*r,y+sin(a)*r,8+azar(i)*12,['#8df3ff','#ffd1f7','#fff'][i%3],T*3);c.globalAlpha=1}
 if(p>.64)letrero('GALÁCTICA',suave((p-.64)/.07)*suave((1-p)/.07),arribaE(),58,'#4a2f9c','#eafcff')}

/* ---------- GkHellsing: la luna, el círculo que se traza solo, los murciélagos lo envuelven, y un mensaje de sus amigos ---------- */
function evoGk(p,fr){const an=W/K,y=-250,v=suave(p/.08)*suave((1-p)/.07);
 if(!fr){velo(p,'#0d0418',.97);c.globalAlpha=v;blob(()=>el(0,y-60,250,250),luz(250,'rgba(226,190,255,.95)','rgba(120,50,200,0)',0,y-60));blob(()=>el(0,y-60,150,150),'#ecd9ff');blob(()=>el(-46,y-96,30,24),'#d9bdf5');blob(()=>el(52,y-20,22,18),'#d9bdf5');c.globalAlpha=1;
  /* el círculo de fórmulas se dibuja como con una pluma */
  const q=suave((p-.06)/.3),a0=-PI/2;at(0,y+20,p*3,()=>{for(const[r,w,f,s]of[[262,6,'#d9b3ff',1],[218,3,'#b77bff',-1],[150,4,'#d9b3ff',1]])line(()=>c.arc(0,0,r,a0,a0+s*PI*2*q,s<0),w,f);
   if(q>.3)line(()=>{const n=7,m=(q-.3)/.7*n;for(let i=0;i<=m;i++)c[i?'lineTo':'moveTo'](sin(i*3*PI*2/n)*218,-Math.cos(i*3*PI*2/n)*218)},4,'#e0a8ff');
   for(let i=0;i<14;i++)if(q>i/14)at(0,0,i*PI/7,()=>letra(GLIFOS[i],0,-240,34,'#fff'))});
  if(p>.5&&p<.8){c.globalAlpha=1-(p-.5)/.3;blob(()=>el(0,y,400,400),luz(400,'rgba(200,110,255,.9)','rgba(80,10,140,0)',0,y));c.globalAlpha=1}return}
 /* libros abiertos que giran a su alrededor */
 if(p>.08&&p<.62){const q=suave((p-.08)/.12)*suave((.62-p)/.08);c.globalAlpha=q;for(let i=0;i<4;i++){const a=T*1.5+i*PI/2;at(Math.cos(a)*250,y+30+sin(a)*70,sin(T*2+i)*.2,()=>libro(1,T*2+i,['#8a1f8f','#3b2a8c'][i%2]),.8+sin(a)*.25)}c.globalAlpha=1}
 /* fórmulas que suben */
 for(let i=0;i<12;i++){const q=(T*.32+azar(i))%1;c.globalAlpha=sin(q*PI)*v*(p<.7?1:.35);letra(GLIFOS[i%14],(azar(i+4)-.5)*Math.min(an,640),20-q*altoV(),32,'#e6c2ff');c.globalAlpha=1}
 /* los murciélagos llegan, lo tapan y salen volando */
 {const n=34,q=p<.5?suave((p-.14)/.34):1,e=clamp((p-.5)/.24,0,1);if(p>.14&&e<1){if(p>.36&&p<.52){c.globalAlpha=suave((p-.36)/.1);blob(()=>el(0,y+20,170,215),'#160724');c.globalAlpha=1}
   for(let i=0;i<n;i++){const a=i*2.39+T*2.2*(i%2?1:-1),r=(1-q)*(520+azar(i)*300)+(30+azar(i+5)*150)*q+e*(420+azar(i)*420);c.globalAlpha=1-e*e;murcielago(Math.cos(a)*r,y+20+sin(a)*r*1.05,1.1+azar(i)*1.2,i)}c.globalAlpha=1}}
 if(p>.36&&p<.5)for(const s of[-1,1]){c.globalAlpha=suave((p-.4)/.06);at(s*30,y-40,s*.16,()=>blob(()=>el(0,0,19,9),'#ff6bf5'));c.globalAlpha=1}
 destello(p,.505,.04,'#e9c8ff');ondasE(p,['#c77bff','#fff','#7d1fc4']);
 if(p>.54)letrero('GkHellsing',suave((p-.54)/.05)*suave((.72-p)/.04),arribaE(),56,'#4b1f7d','#f6e9ff');
 /* al final, un mensaje escrito letra por letra */
 if(p>.72){const s='Te queremos Hellsing',n=clamp((p-.735)/.12,0,1)*s.length,q=suave((1-p)/.05),z=Math.min(58,an/11.5);c.globalAlpha=q;c.font=`800 ${z}px "Baloo 2","Trebuchet MS",sans-serif`;const w=c.measureText(s).width;let x=-w/2;const y1=arribaE()+4;
  blob(()=>el(0,y1-z*.3,w*.62,z*1.5),luz(w*.62,'rgba(60,10,100,.75)','rgba(60,10,100,0)',0,y1-z*.3));[...s].forEach((k,i)=>{const m=c.measureText(k).width,e=clamp(n-i,0,1);if(e>0)at(x+m/2,y1+sin(T*3+i*.5)*4-(1-e)*26,0,()=>{c.globalAlpha=q*e;c.font=`800 ${z}px "Baloo 2","Trebuchet MS",sans-serif`;c.textAlign='center';c.lineWidth=9;c.strokeStyle='#2a0f45';c.strokeText(k,0,0);c.fillStyle=i>11?'#ffc2f2':'#fff';c.fillText(k,0,0)});c.font=`800 ${z}px "Baloo 2","Trebuchet MS",sans-serif`;x+=m});
  for(let i=0;i<12;i++){const u=(T*.4+azar(i))%1;c.globalAlpha=q*sin(u*PI)*suave((p-.76)/.05);at((azar(i+3)-.5)*Math.min(an,620),30-u*altoV()*.95,sin(T*2+i)*.3,()=>form(()=>{c.moveTo(0,9);c.bezierCurveTo(-18,-4,-9,-15,0,-6);c.bezierCurveTo(9,-15,18,-4,0,9)},i%2?'#c65cff':'#ff7fc8',0,2),1.3+azar(i))}c.globalAlpha=1}}

/* ---------- TTO: sus cuatro formas anteriores se vuelven una sola; caen las letras T, T, O ---------- */
function evoTto(p,fr){const an=W/K,y=-300,v=suave(p/.1)*suave((1-p)/.1);
 if(!fr){velo(p,p<.5?'#1b1350':'#fff2c9',p<.5?.96:.9*suave((1-p)/.4));
  const n=16;for(let i=0;i<n;i++)at(0,y,i*PI*2/n+T*.25,()=>{const h=(i*360/n+T*40)%360,q=p<.5?suave(p/.45)*.55:.95;const g=c.createLinearGradient(0,0,0,-760);g.addColorStop(0,`hsla(${h},95%,80%,${q*v})`);g.addColorStop(1,`hsla(${h},95%,70%,0)`);blob(()=>{c.moveTo(0,0);c.lineTo(-80,-760);c.lineTo(80,-760)},g)});
  if(p>.46){const q=suave((p-.46)/.16);for(let i=0;i<9;i++){const k=i-4;at(0,-130,k*.4*q,()=>{const L=430*q+20;blob(()=>{c.moveTo(-10,0);c.quadraticCurveTo(-46,-L*.6,0,-L);c.quadraticCurveTo(46,-L*.6,10,0)},`hsla(${(i*40+T*50)%360},95%,84%,${.7*v})`)})}}return}
 /* las formas anteriores giran y entran en él */
 if(p<.5){const q=suave((p-.04)/.42);['ssj','ciel','gal','gk'].forEach((f,i)=>{const a=T*1.1+i*PI/2+q*9,r=300*(1-q)+12,x=Math.cos(a)*r,u=y+sin(a)*r*.62;c.globalAlpha=suave(p/.08);line(()=>{for(let k=0;k<12;k++){const b=a-k*.1;c.lineTo(Math.cos(b)*r,y+sin(b)*r*.62)}},13*(1-q)+4,['#ffd23a88','#ffffff99','#8df3ff88','#c77bff88'][i]);blob(()=>el(x,u,66*(1-q*.5),66*(1-q*.5)),luz(66,'rgba(255,255,255,.95)','rgba(255,255,255,0)',x,u));
   const S=P.sleep,P0={...P};Object.assign(P,POSE,{happy:1});at(x,u,sin(T*2+i)*.1,()=>conForma({forma:f},()=>{const g={hr:1,wing:.7,nf:4};ear(-1,g);ear(1,g);head(g);FORMAS[f].cabeza()}),.36*(1-q*.6));Object.assign(P,P0);P.sleep=S;c.globalAlpha=1})
  if(p>.3){const r=40+(p-.3)*900;c.globalAlpha=(p-.3)/.2;blob(()=>el(0,y,r,r),luz(r,'#fff','rgba(255,230,150,0)',0,y));c.globalAlpha=1}}
 destello(p,.5,.08);ondasE(p,['#ffd54d','#ff9be0','#8df3ff'],4);
 if(p>.52)for(let i=0;i<30;i++){const q=(p-.52)/.48,x=(azar(i)-.5)*an,u=-altoV()+((azar(i+9)+q*1.4)%1.1)*altoV()*1.1;c.globalAlpha=suave((1-p)/.1);estrella(x,u,6+azar(i)*10,`hsl(${i*47%360},95%,70%)`,T*2+i);c.globalAlpha=1}
 if(p>.58){const z=Math.min(150,an/3.6),y1=arribaE()+z*.42;['T','T','O'].forEach((s,i)=>{const q=clamp((p-.58-i*.055)/.035,0,1);if(q<=0)return;const b=clamp((p-.615-i*.055)/.05,0,1),k=1+(1-q)*3-.0+sin(b*PI)*.14;c.globalAlpha=q*suave((1-p)/.06);at((i-1)*z*.72,y1-(1-q)*260,(1-q)*(i-1)*.6,()=>{c.font=`800 ${z}px "Baloo 2","Trebuchet MS",sans-serif`;c.textAlign='center';c.lineWidth=20;c.strokeStyle='#2a1f66';c.strokeText(s,0,0);c.lineWidth=9;c.strokeStyle='#fff';c.strokeText(s,0,0);c.fillStyle='#f6b52e';c.fillText(s,0,0)},k);if(b>0&&b<1){c.globalAlpha=1-b;line(()=>el((i-1)*z*.72,y1-z*.3,z*(.4+b*.6),z*(.4+b*.6)),8*(1-b)+1,'#fff')}c.globalAlpha=1})}}

/* ===== fases.js ===== */
/* Las 9 fases que se sumaron en menki-19: Samurái Sakura, Faraón Dorado, Cíber Neón, Dragón de Jade, Rey Abisal,
   Fénix, Señor del Tiempo, Celestial y Origen. Usan los mismos nombres de piezas que formas.js.
   Sus escenas de evolución están en transformaciones.js y sus voces y música en voces.js. */
const petalo=(x,y,r,a,f)=>at(x,y,a,()=>blob(()=>{c.moveTo(0,r);c.bezierCurveTo(-r*1.1,r*.2,-r*.8,-r*.9,-r*.18,-r);c.lineTo(0,-r*.72);c.lineTo(r*.18,-r);c.bezierCurveTo(r*.8,-r*.9,r*1.1,r*.2,0,r)},f));
const trazo=(d,w,f)=>{line(d,w+5.5);line(d,w,f)}; // línea de color con borde
const doble=(d,w,f,b='#fff')=>{line(d,w,f);line(d,w*.36,b)}; // luz: ancha de color y fina blanca
const engrane=(r,n,f,s)=>{form(()=>{for(let i=0;i<n;i++){const a=i*PI*2/n,b=PI/n;for(const[k,q]of[[-.55,1],[-.36,1.2],[.36,1.2],[.55,1]])c.lineTo(sin(a+b*k)*r*q,-Math.cos(a+b*k)*r*q)}c.closePath();c.moveTo(r*.42,0);c.arc(0,0,r*.42,0,PI*2,true)},f,()=>blob(()=>el(r*.4,r*.5,r,r*.9),s),3)};

/* ---------- piezas que no cambian: se dibujan una sola vez ---------- */
const lunaSamu=sello(420,()=>{blob(()=>el(0,0,205,205),luz(205,'rgba(255,214,224,.9)','rgba(255,120,160,0)'));blob(()=>el(0,0,150,150),'#ffe9ee');blob(()=>el(-50,-40,36,28),'#ffd3dd');blob(()=>el(46,36,28,22),'#ffd3dd');blob(()=>el(30,-70,16,12),'#ffd3dd')});
const ramaSamu=sello(520,()=>{for(const s of[-1,1]){const r=()=>{c.moveTo(s*250,60);c.bezierCurveTo(s*200,-30,s*214,-110,s*120,-176)},q=()=>{c.moveTo(s*214,-60);c.quadraticCurveTo(s*170,-60,s*140,-96)};trazo(r,13,'#6b3a44');trazo(q,8,'#6b3a44');
 for(let i=0;i<17;i++){const k=i/16,x=s*(250-k*150+(azar(i+(s>0?40:0))-.5)*70),y=30-k*220+(azar(i+9)-.5)*66;flor(x,y,15+azar(i+3)*10,['#ff9dbb','#ffd3e0','#ff7fa5'][i%3],i,'#fff1c4')}}});
const solFaraon=sello(640,()=>{for(let i=0;i<24;i++)at(0,0,i*PI/12,()=>{const g=c.createLinearGradient(0,0,0,-310);g.addColorStop(.35,i%2?'rgba(255,214,90,.95)':'rgba(255,236,160,.95)');g.addColorStop(1,'rgba(255,190,60,0)');blob(()=>{c.moveTo(0,0);c.lineTo(-24,i%2?-250:-310);c.lineTo(24,i%2?-250:-310)},g)});
 form(()=>el(0,0,176,176),'#ffcf4a',()=>{blob(()=>el(0,0,150,150),'#ffe38a');blob(()=>el(0,0,126,126),'#ffcf4a')},5);for(let i=0;i<32;i++)at(0,0,i*PI/16,()=>blob(()=>{c.moveTo(-5,-154);c.lineTo(0,-172);c.lineTo(5,-154)},'#1f7fb8'))});
const relojT=sello(680,()=>{form(()=>el(0,0,320,320),'#1f1d4d',0,8);line(()=>el(0,0,306,306),12,'#e0b557');line(()=>el(0,0,290,290),3,'#fff3c9');line(()=>el(0,0,190,190),4,'#e0b557');blob(()=>el(0,0,186,186),luz(186,'rgba(120,110,230,.75)','rgba(31,29,77,0)'));
 ['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'].forEach((s,i)=>at(0,0,i*PI/6,()=>letra(s,0,-242,46,'#ffe9b0')));for(let i=0;i<60;i++)at(0,0,i*PI/30,()=>line(()=>{c.moveTo(0,-288);c.lineTo(0,i%5?-280:-270)},i%5?3:6,'#ffe9b0'))});
const mandala=sello(760,()=>{const l=(r,w,f)=>line(()=>el(0,0,r,r),w,f);for(let i=0;i<36;i++)at(0,0,i*PI/18,()=>{const g=c.createLinearGradient(0,0,0,-376);g.addColorStop(.45,i%3?'rgba(255,236,170,.5)':'rgba(255,255,255,.95)');g.addColorStop(1,'rgba(255,255,255,0)');blob(()=>{c.moveTo(0,0);c.lineTo(i%3?-9:-16,i%3?-300:-376);c.lineTo(i%3?9:16,i%3?-300:-376)},g)});
 l(262,14,'#e6ae38');l(262,6,'#fff6cf');l(226,3,'#fff');l(176,8,'#e6ae38');l(176,3,'#fff6cf');for(let i=0;i<12;i++)at(0,0,i*PI/6,()=>{form(()=>{c.moveTo(0,-292);c.quadraticCurveTo(18,-262,0,-232);c.quadraticCurveTo(-18,-262,0,-292)},i%2?'#9fdcff':'#ffd76a',0,3);line(()=>el(0,-176,22,22),4,'#fff3c4')})});
const discoOrigen=sello(700,()=>{const f=['#fff','#ffe9a0','#ffb35c','#ff6f91','#b45cff','#5f7bff'];for(let b=0;b<4;b++)for(let i=0;i<150;i++){const a=i*.052+b*PI/2,r=70+i*1.72,z=1.5+azar(i+b*160)*5*(1-i/210);blob(()=>el(Math.cos(a)*r,sin(a)*r,z,z),f[Math.min(5,i/25|0)]+(i>110?'99':'dd'))}line(()=>el(0,0,74,74),12,'#fff3c9');line(()=>el(0,0,82,82),5,'#ffb35c')});

/* dragón largo que nada: pt(i) da el punto de cada vértebra */
function dragonLargo(pt,n,w,f,p,cola){for(let i=n;i>0;i--){const[x,y]=pt(i),[u,v]=pt(i+1),r=w*(1-(i/n)**2*.8);if(i%2)at(x,y,Math.atan2(v-y,u-x)-PI/2,()=>blob(()=>{c.moveTo(-r*.3,0);c.lineTo(-r*1.75,r*.4);c.lineTo(-r*.3,r)},p));blob(()=>el(x,y,r+3,r+3),C.ln)}
 for(let i=n;i>0;i--){const[x,y]=pt(i),r=w*(1-(i/n)**2*.8);blob(()=>el(x,y,r,r),f);if(i%2)blob(()=>el(x+r*.2,y+r*.25,r*.5,r*.5),p)}
 const[x,y]=pt(n);if(cola)at(x,y,T*2,()=>estrella(0,0,w*1.3,cola))}
const caraDragon=(f,s,k=1,mel='#ffd76a')=>{for(const q of[0,1,2,3])form(()=>{c.moveTo(-20,-22+q*13);c.quadraticCurveTo(-54,-36+q*16+sin(T*5+q)*5,-76,-18+q*16);c.quadraticCurveTo(-46,-8+q*12,-18,-6+q*11)},mel,0,3);
 for(const q of[0,10])trazo(()=>{c.moveTo(-6,-26);c.quadraticCurveTo(-20-q,-56,-44-q,-58+q);c.moveTo(-22-q*.6,-50);c.lineTo(-20-q,-70)},5,'#e8c46a');
 form(()=>{c.moveTo(-30,-20);c.bezierCurveTo(-10,-44,20,-34,34,-18);c.quadraticCurveTo(66,-22,72,-4);c.quadraticCurveTo(70,6,46,6);c.lineTo(20,8);c.lineTo(56,18);c.quadraticCurveTo(30,34,-6,26);c.quadraticCurveTo(-36,18,-30,-20)},f,()=>blob(()=>el(10,30,60,20),s),4);
 blob(()=>el(14,-13,9,8),'#fff');blob(()=>el(17,-12,4,6),'#a3203d');line(()=>{c.moveTo(4,-24);c.lineTo(26,-18)},4);for(const x of[28,44])blob(()=>{c.moveTo(x-4,6);c.lineTo(x,14);c.lineTo(x+4,6)},'#fff');line(()=>{c.moveTo(62,-8);c.bezierCurveTo(92,-20+sin(T*4)*8,100,10,126,-2+sin(T*3)*10)},3.4,mel)};

Object.assign(FORMAS,{
 /* ---------- Samurái Sakura ---------- */
 samu:{especial:'tajo',voz:1.02,pal:{ln:'#3a1226',fur:'#f7b3c6',dk:'#dc86a1',lt:'#ffe3ec',wh:'#fffafb',ws:'#f5d5df',bk:pluma(230,'#6b1230','#c22f52','#ff9dbb'),bs:'#5a0f2866',bl:pluma(150,'#ff8fb0','#ffd3e0','#fff'),b2:'#e0648a77',ta:'#fff',ts:'#f3c3d2',o1:'#4a0f22',o2:'#ea4468',bi:'#6b1230',au:'#f3c24a'},
  katana(L=250){form(()=>c.roundRect(-8,0,16,64,5),'#3b1630',()=>{for(let i=0;i<5;i++)blob(()=>{c.moveTo(-8,8+i*12);c.lineTo(0,2+i*12);c.lineTo(8,8+i*12);c.lineTo(0,14+i*12)},'#f3dfe6')},3);form(()=>el(0,-1,19,7),'#f3c24a',0,3);form(()=>{c.moveTo(-6,-6);c.quadraticCurveTo(-10,-L*.6,8,-L);c.quadraticCurveTo(12,-L*.6,7,-6)},'#eef3ff',()=>blob(()=>{c.moveTo(1,0);c.quadraticCurveTo(-2,-L*.6,8,-L);c.lineTo(30,-L);c.lineTo(20,0)},'#b9c4e0'),3)},
  atras(g,Wb,Hb){const y=-Hb*1.12;gira(lunaSamu(),0,y,0,470*(1+P.pod*.08),1);gira(ramaSamu(),0,-Hb*.95,sin(T*.8)*.012,600,1);
   for(const s of[-1,1])at(s*Wb*.6,-Hb*.62,s*-.72+sin(T*1.4+s)*.012,()=>{form(()=>{c.moveTo(-10,-20);c.quadraticCurveTo(-13,-100,2,-190);c.lineTo(18,-186);c.quadraticCurveTo(8,-100,10,-20)},'#8a1f3a',()=>blob(()=>c.rect(4,-200,30,200),'#64122a'),3.4)});
   for(const s of[-1,1])at(s*(Wb+22),-Hb*.98,s*-.72,()=>{form(()=>c.roundRect(-8,-160,16,64,5),'#3b1630',()=>{for(let i=0;i<5;i++)blob(()=>el(0,-152+i*12,4,4),'#f3dfe6')},3);form(()=>el(0,-94,18,7),'#f3c24a',0,3)})},
  torso(g,Wb,Hb){tela(Wb,Hb,()=>{blob(()=>c.rect(-300,-Hb-4,600,Hb+30),'#fff6f8');blob(()=>{c.moveTo(Wb*.4,-Hb);c.lineTo(300,-Hb);c.lineTo(300,20);c.lineTo(Wb*.3,20)},'#f0d3dc');for(const s of[1,-1])line(()=>{c.moveTo(s*56,-Hb-4);c.lineTo(-s*20,-Hb*.5)},17,s<0?'#c22f52':'#e2486c');
    for(let r=0;r<4;r++){const y=-Hb*(.52-r*.1);blob(()=>{c.moveTo(-300,y-16);c.quadraticCurveTo(0,y+12,300,y-16);c.lineTo(300,y+16);c.quadraticCurveTo(0,y+42,-300,y+16)},r%2?'#a3203f':'#c22f52');line(()=>{c.moveTo(-300,y-14);c.quadraticCurveTo(0,y+14,300,y-14)},4,'#5a0f28');for(let i=-5;i<6;i++)line(()=>{c.moveTo(i*24,y+2-i*i*.6);c.lineTo(i*24,y+16-i*i*.6)},4,'#f3c24a')}});
   asoma(Wb,Hb);const y=-Hb*.13;tela(Wb,Hb,()=>{path(()=>{c.moveTo(-300,y-22);c.quadraticCurveTo(0,y+16,300,y-22)});c.lineWidth=32;c.strokeStyle=C.ln;c.stroke();c.lineWidth=25;c.strokeStyle='#f3c24a';c.stroke()});at(0,y-2,0,()=>flor(0,0,24,'#ff9dbb',0,'#fff1c4'))},
  hombros(g,Wb,Hb){for(const s of[-1,1])at(s*Wb*.92,-Hb*.86,s*(.2+sin(T*2)*.02),()=>{for(let i=3;i--;)form(()=>c.roundRect(-38,-20+i*20,76,25,6),i%2?'#a3203f':'#c22f52',()=>{blob(()=>c.rect(-40,-1+i*20,80,8),'#7d1530');for(let k=-2;k<3;k++)blob(()=>c.rect(k*15-2,-16+i*20,4,12),'#f3c24a')},3.4)})},
  joya(){at(0,-8,0,()=>{for(const s of[-1,1])trazo(()=>{c.moveTo(0,0);c.bezierCurveTo(s*26,-22,s*36,8,s*4,4);c.moveTo(0,0);c.quadraticCurveTo(s*8,18,s*14+sin(T*3+s)*3,40)},5,'#f3c24a')})},
  cabeza(){/* cubrenuca */for(const s of[-1,1])for(let i=2;i>=0;i--)form(()=>{c.moveTo(s*78,-56+i*20);c.quadraticCurveTo(s*(116+i*8),-44+i*22,s*(128+i*9),-4+i*20);c.lineTo(s*(104+i*6),2+i*18);c.quadraticCurveTo(s*98,-20+i*16,s*78,-34+i*18)},i%2?'#a3203f':'#c22f52',0,3.6);
   form(()=>{c.moveTo(-104,-30);c.bezierCurveTo(-104,-128,-52,-146,0,-146);c.bezierCurveTo(52,-146,104,-128,104,-30);c.quadraticCurveTo(0,-74,-104,-30)},'#8a1f3a',()=>{blob(()=>{c.moveTo(30,-160);c.lineTo(130,-160);c.lineTo(130,0);c.lineTo(50,-40)},'#64122a');for(const x of[-66,-34,0,34,66])line(()=>{c.moveTo(x*.25,-146);c.quadraticCurveTo(x*1.1,-110,x*1.2,-40)},4,'#f3c24a')},4.2);
   trazo(()=>{c.moveTo(-108,-30);c.quadraticCurveTo(0,-78,108,-30)},11,'#f3c24a');
   for(const s of[-1,1])form(()=>{c.moveTo(s*10,-78);c.bezierCurveTo(s*44,-96,s*86,-120,s*78,-196-P.pod*10);c.bezierCurveTo(s*62,-140,s*30,-112,s*4,-104)},'#ffd76a',()=>blob(()=>{c.moveTo(s*30,-80);c.bezierCurveTo(s*70,-110,s*84,-140,s*78,-200);c.lineTo(s*110,-100)},'#d9992e'),3.8);
   at(0,-84,0,()=>flor(0,0,22,'#ff9dbb',sin(T)*.1,'#fff1c4'));
   if(P.happy<.5&&P.sleep<.5&&P.uf<.5)for(const s of[-1,1])line(()=>{c.moveTo(s*22,-14);c.lineTo(s*66,-26)},6,'#8a2a44');blob(()=>el(-74,34,12,4,.4),'#e8607f');blob(()=>el(74,34,12,4,-.4),'#e8607f')},
  frente(g,Wb,Hb){for(let i=0;i<16;i++){const q=(T*(.12+azar(i)*.12)+azar(i+5))%1,x=(azar(i+2)-.5)*620+sin(T*1.4+i)*34+q*70;c.globalAlpha=Math.min(1,sin(q*PI)*1.8);petalo(x,-Hb-250+q*(Hb+262),7+azar(i)*7,T*1.6+i,i%3?'#ffb3c9':'#ff86a8');c.globalAlpha=1}
   if(P.pod>.05){at(Wb*1.02,-Hb*.62,.75+P.pod*.5,()=>FORMAS.samu.katana(236),1);const q=(T*1.1)%1;if(P.pod>.5&&q<.45){const k=q/.45,s=(T*1.1|0)%2?1:-1;c.globalAlpha=1-k;doble(()=>c.ellipse(0,-Hb*.72,250+k*40,90+k*20,s*.55,PI*(1.1-.0),PI*(1.1+.9*Math.min(1,k*2))),17*(1-k)+3,'#ff8fb0');c.globalAlpha=1}}}},

 /* ---------- Faraón Dorado ---------- */
 faraon:{especial:'decreto',voz:.92,noche:1,pal:{ln:'#3a2408',fur:'#e8bd62',dk:'#bd8a36',lt:'#ffeab4',wh:'#fff7e2',ws:'#ecd3a0',bk:pluma(235,'#0f3570','#1f7fb8','#ffd35c'),bs:'#0a285899',bl:pluma(150,'#12857e','#5fe0d0','#fff3c0'),b2:'#0d6a6477',ta:'#ffe9b0',ts:'#d6a64c',o1:'#0b3b40',o2:'#1fc4b0',bi:'#7a4a12',au:'#ffcf4a'},
  atras(g,Wb,Hb){const y=-Hb*1.12,q=1+P.pod*.14+sin(T*1.5)*.012;gira(solFaraon(),0,y,T*.08,660*q,1);
   for(const s of[-1,1])for(const[x,h,w]of[[250,190,120],[176,120,82]])form(()=>{c.moveTo(s*x,-h);c.lineTo(s*(x+w),8);c.lineTo(s*(x-w),8);c.closePath()},'#d99c3c',()=>{blob(()=>{c.moveTo(s*x,-h);c.lineTo(s*x+w*1.2,10);c.lineTo(s*x+w*.12,10)},'#a86f22');for(let i=1;i<5;i++)line(()=>{c.moveTo(-400,-h+i*h/5);c.lineTo(400,-h+i*h/5)},2,'#8a5a1c88');blob(()=>{c.moveTo(s*x,-h);c.lineTo(s*x+w*.24,-h*.76);c.lineTo(s*x-w*.24,-h*.76)},'#fff0b0')},4)},
  torso(g,Wb,Hb){tela(Wb,Hb,()=>{blob(()=>{c.moveTo(-300,-Hb*.42);c.quadraticCurveTo(0,-Hb*.26,300,-Hb*.42);c.lineTo(300,30);c.lineTo(-300,30)},'#fffaf0');for(let i=-7;i<8;i++)line(()=>{c.moveTo(i*9,-Hb*.36);c.lineTo(i*24,20)},2.4,'#d9c49a');blob(()=>{c.moveTo(-30,-Hb*.36);c.lineTo(30,-Hb*.36);c.lineTo(42,20);c.lineTo(-42,20)},'#ffcf4a');for(let i=0;i<5;i++)blob(()=>c.rect(-60,-Hb*.3+i*18,120,7),['#1f7fb8','#c9473c','#12857e'][i%3])});
   asoma(Wb,Hb);const y=-Hb*.38;tela(Wb,Hb,()=>{path(()=>{c.moveTo(-300,y-22);c.quadraticCurveTo(0,y+18,300,y-22)});c.lineWidth=28;c.strokeStyle=C.ln;c.stroke();c.lineWidth=21;c.strokeStyle='#ffcf4a';c.stroke()});at(0,y,0,()=>form(()=>el(0,0,16,13),'#12857e',()=>blob(()=>el(-5,-4,6,4),'#9ff5e4'),3))},
  pecho(g,Wb,Hb){for(const[r,f]of[[1,'#ffcf4a'],[.84,'#1f7fb8'],[.68,'#ffcf4a'],[.52,'#c9473c'],[.36,'#ffcf4a']])form(()=>{c.moveTo(-88*(.7+r*.42),-Hb-24);c.bezierCurveTo(-128*r-6,-Hb+70*r,-60*r,-Hb+98*r,0,-Hb+100*r);c.bezierCurveTo(60*r,-Hb+98*r,128*r+6,-Hb+70*r,88*(.7+r*.42),-Hb-24);c.quadraticCurveTo(0,-Hb+10,-88*(.7+r*.42),-Hb-24)},f,0,3);for(let i=0;i<9;i++){const a=PI*(.14+.72*i/8);blob(()=>el(Math.cos(a)*112,-Hb-6+sin(a)*92,4.5,6),'#fff3c0')}},
  joya(){at(0,20,0,()=>{for(const s of[-1,1])form(()=>{c.moveTo(s*8,0);c.bezierCurveTo(s*26,-26,s*56,-22,s*66,-30);c.bezierCurveTo(s*62,0,s*34,18,s*8,14)},'#1f9ea8',()=>{for(let i=0;i<4;i++)line(()=>{c.moveTo(s*8,8);c.lineTo(s*(66-i*8),-30+i*13)},2.4,'#ffe08a')},3);form(()=>el(0,2,17,22),'#ffcf4a',()=>{line(()=>{c.moveTo(0,-20);c.lineTo(0,26)},2.6,'#8a5a1c');blob(()=>el(0,-16,12,8),'#12857e')},3.4);form(()=>el(0,-26,11,11),'#ff5a3c',()=>blob(()=>el(-3,-29,4,3),'#fff'),3)})},
  cabeza(){/* nemes: tela a rayas azul y oro */
   for(const s of[-1,1])form(()=>{c.moveTo(s*84,-62);c.bezierCurveTo(s*146,-40,s*150,40,s*128,96);c.lineTo(s*66,112);c.quadraticCurveTo(s*100,40,s*92,-6)},'#ffcf4a',()=>{for(let i=0;i<8;i++)line(()=>{c.moveTo(s*50,-56+i*24);c.lineTo(s*170,-76+i*24)},10,'#1f7fb8')},4);
   form(()=>{c.moveTo(-108,2);c.bezierCurveTo(-128,-96,-64,-132,0,-132);c.bezierCurveTo(64,-132,128,-96,108,2);c.quadraticCurveTo(98,-46,0,-54);c.quadraticCurveTo(-98,-46,-108,2)},'#ffcf4a',()=>{for(let i=-4;i<5;i++)line(()=>{c.moveTo(i*8,-136);c.quadraticCurveTo(i*27,-100,i*32,-20)},10,'#1f7fb8');blob(()=>{c.moveTo(50,-140);c.lineTo(140,-140);c.lineTo(140,10);c.lineTo(92,-10)},'#3a240833')},4.4);
   trazo(()=>{c.moveTo(-104,-14);c.quadraticCurveTo(-88,-54,0,-60);c.quadraticCurveTo(88,-54,104,-14)},11,'#ffe08a');
   /* cobra */const w=sin(T*2.6)*4;trazo(()=>{c.moveTo(0,-58);c.bezierCurveTo(-20,-84,18,-92,w,-124)},9,'#12b39c');form(()=>{c.moveTo(w,-158);c.bezierCurveTo(w+30,-150,w+26,-116,w,-108);c.bezierCurveTo(w-26,-116,w-30,-150,w,-158)},'#12b39c',()=>{for(let i=0;i<3;i++)blob(()=>c.rect(w-8,-128+i*8,16,4),'#ffe08a')},3.4);form(()=>el(w,-154,13,11),'#19cdb2',0,3);for(const s of[-1,1])blob(()=>el(w+s*5,-155,2.6,3.4),'#ff3d3d');if(T%2<.4)line(()=>{c.moveTo(w,-146);c.lineTo(w,-136);c.lineTo(w-4,-131);c.moveTo(w,-136);c.lineTo(w+4,-131)},2.4,'#ff5a5a');
   /* ojos de Horus */if(P.sleep<.5)for(const s of[-1,1]){line(()=>{c.moveTo(s*24,-19);c.quadraticCurveTo(s*48,-34,s*84,-18)},6,'#12405e');line(()=>{c.moveTo(s*62,14);c.quadraticCurveTo(s*78,14,s*92,2);c.moveTo(s*50,24);c.quadraticCurveTo(s*52,42,s*66,46)},4.4,'#12405e')}
   form(()=>{c.moveTo(-11,72);c.lineTo(11,72);c.lineTo(15,122);c.quadraticCurveTo(0,136,-15,122)},'#1f7fb8',()=>{for(let i=0;i<4;i++)line(()=>{c.moveTo(-20,82+i*12);c.lineTo(20,78+i*12)},4,'#ffcf4a')},3.4)},
  frente(g,Wb,Hb){for(let i=0;i<14;i++){const q=(T*(.22+azar(i)*.2)+azar(i+3))%1,a=q*9+i;c.globalAlpha=sin(q*PI);blob(()=>el(Math.cos(a)*(Wb+50+azar(i)*110),-q*(Hb+230),2+azar(i)*3.4,2+azar(i)*3.4),i%3?'#ffe08a':'#fff6cf');c.globalAlpha=1}
   orbita(3,254,44,-Hb*.66,.6,true,i=>at(0,sin(T*2+i*2)*8,sin(T+i)*.12,()=>{trazo(()=>{c.moveTo(0,-2);c.lineTo(0,34);c.moveTo(-15,8);c.lineTo(15,8)},8,'#ffcf4a');trazo(()=>el(0,-16,10,14),6,'#ffcf4a')}));
   if(P.pod>.1)for(let i=0;i<6;i++){const q=(T*.8+i/6)%1;c.globalAlpha=(1-q)*P.pod;line(()=>el(0,-6,80+q*300,20+q*70),9*(1-q)+2,i%2?'#ffcf4a':'#5fe0d0');c.globalAlpha=1}}},

 /* ---------- Cíber Neón ---------- */
 ciber:{especial:'pulso',voz:1.08,noche:1,pal:{ln:'#080a1f',fur:'#39407a',dk:'#232857',lt:'#7f8dff',wh:'#d6e4ff',ws:'#8f9fe0',bk:pluma(235,'#0b0e2a','#2a2f8f','#ff3dbb'),bs:'#050718aa',bl:pluma(150,'#0083c9','#22e6ff','#e6ffff'),b2:'#0060a077',ta:'#2a2f6b',ts:'#171a42',o1:'#04182c',o2:'#22e6ff',bi:'#22e6ff'},
  atras(g,Wb,Hb){const y=-Hb*1.02;blob(()=>el(0,y,320,320),luz(320,'rgba(255,60,190,.45)','rgba(20,20,120,0)',0,y));
   /* sol de los 80 y rejilla */
   c.save();path(()=>el(0,-Hb*1.12,186,186));c.clip();const k=c.createLinearGradient(0,-Hb*1.12-186,0,-Hb*1.12+186);k.addColorStop(0,'#ffe14a');k.addColorStop(.5,'#ff4fa8');k.addColorStop(1,'#8a2be2');blob(()=>c.rect(-200,-Hb*1.12-200,400,400),k);c.globalCompositeOperation='destination-out';for(let i=0;i<8;i++){const h=3+i*2.2,u=-Hb*1.12-20+((i+T*.35)%8)*26;blob(()=>c.rect(-200,u,400,h),'#000')}c.restore();
   for(const[r,v,n]of[[250,.5,5],[286,-.32,3]])at(0,y,T*v,()=>{for(let i=0;i<n;i++)doble(()=>c.arc(0,0,r+P.pod*20,i*PI*2/n,i*PI*2/n+PI*1.2/n),6,i%2?'#ff3dbb':'#22e6ff')});
   for(const s of[-1,1])at(s*46,-Hb*.72,0,()=>{for(let i=0;i<4;i++)at(0,0,.62+i*.36+sin(T*2-i*.5)*.05-P.pod*.12,()=>{const L=236-i*30;form(()=>{c.moveTo(-8,0);c.lineTo(-20,-L*.5);c.lineTo(0,-L);c.lineTo(20,-L*.5);c.lineTo(8,0);c.closePath()},'#10143acc',0,3);const q=(T*1.6+i*.25)%1;doble(()=>{c.moveTo(0,-8);c.lineTo(-10,-L*.5);c.lineTo(0,-L+12);c.lineTo(10,-L*.5);c.closePath()},4,i%2?'#ff3dbb':'#22e6ff');blob(()=>el(0,-L*q,5,5),'#fff')})},s,1)},
  torso(g,Wb,Hb){tela(Wb,Hb,()=>{blob(()=>c.rect(-300,-Hb-4,600,Hb+30),'#171b45');blob(()=>{c.moveTo(Wb*.42,-Hb);c.lineTo(300,-Hb);c.lineTo(300,20);c.lineTo(Wb*.3,20)},'#0f1233');
    for(const s of[-1,1])for(const[x,a,b]of[[.86,.7,.3],[.66,.5,.12],[.42,.3,.06]])doble(()=>{c.moveTo(s*Wb*1.2,-Hb*a);c.lineTo(s*Wb*x,-Hb*a);c.lineTo(s*Wb*(x-.16),-Hb*(a-.14));c.lineTo(s*Wb*(x-.16),-Hb*b)},5,sin(T*4-a*9)>0?'#22e6ff':'#ff3dbb');blob(()=>{c.moveTo(-300,-Hb*.13);c.quadraticCurveTo(0,-Hb*.04,300,-Hb*.13);c.lineTo(300,30);c.lineTo(-300,30)},'#2b3180')});
   asoma(Wb,Hb);const y=-Hb*.42,r=36+P.pod*8;blob(()=>el(0,y,r*2.1,r*2.1),luz(r*2.1,'rgba(34,230,255,.75)','rgba(34,230,255,0)',0,y));at(0,y,0,()=>{form(()=>{for(let i=0;i<6;i++)c.lineTo(sin(i*PI/3)*r,-Math.cos(i*PI/3)*r);c.closePath()},'#0b0f30',0,4);at(0,0,T*1.8,()=>{for(let i=0;i<3;i++)doble(()=>c.arc(0,0,r*.68,i*PI*2/3,i*PI*2/3+1.3),6,'#22e6ff')});blob(()=>el(0,0,r*.34,r*.34),luz(r*.36,'#fff','#ff3dbb'))})},
  hombros(g,Wb,Hb){for(const s of[-1,1])at(s*Wb*.88,-Hb*.87,s*.12,()=>{form(()=>{c.moveTo(-s*40,-10);c.lineTo(-s*18,-38);c.lineTo(s*34,-34);c.lineTo(s*56,4);c.lineTo(s*36,28);c.lineTo(-s*28,20);c.closePath()},'#2b3180',()=>blob(()=>c.rect(-70,4,140,40),'#171b45'),4);doble(()=>{c.moveTo(-s*30,-4);c.lineTo(-s*10,-26);c.lineTo(s*28,-23);c.lineTo(s*44,2)},5,'#ff3dbb')})},
  joya(){at(0,-6,0,()=>{form(()=>c.roundRect(-30,-15,60,30,6),'#0b0f30',0,3.4);const s='MENKI  ';c.save();path(()=>c.rect(-26,-12,52,24));c.clip();for(let i=0;i<2;i++)letra(s,-((T*30)%90)+i*90+16,1,17,'#22e6ff');c.restore()})},
  cabeza(){/* cresta de cables de luz */
   for(let i=-3;i<4;i++){const h=74-Math.abs(i)*9+sin(T*6+i)*5+P.pod*16,x=i*17;form(()=>{c.moveTo(x-10,-82+i*i*3);c.lineTo(x*1.3-6,-88-h+i*i*4);c.lineTo(x*1.3+8,-94-h+i*i*4);c.lineTo(x+10,-82+i*i*3);c.closePath()},i%2?'#ff3dbb':'#22e6ff',()=>blob(()=>c.rect(x+2,-240,30,200),i%2?'#b01f86':'#0f9fd0'),3.4)}
   form(()=>{c.moveTo(-106,-12);c.bezierCurveTo(-104,-72,-54,-94,0,-94);c.bezierCurveTo(54,-94,104,-72,106,-12);c.quadraticCurveTo(0,-56,-106,-12)},'#2b3180',()=>{blob(()=>{c.moveTo(30,-100);c.lineTo(130,-100);c.lineTo(130,0);c.lineTo(60,-40)},'#1b1f5c');doble(()=>{c.moveTo(-50,-90);c.lineTo(-44,-60);c.lineTo(-70,-40)},4,'#22e6ff')},4);
   for(const s of[-1,1]){form(()=>el(s*106,2,19,28),'#171b45',0,4);doble(()=>el(s*106,2,10,17),4,(T*3|0)%2?'#22e6ff':'#ff3dbb')}
   /* visor con ojos de luz */form(()=>{c.moveTo(-98,-24);c.quadraticCurveTo(0,-42,98,-24);c.lineTo(92,20);c.quadraticCurveTo(50,34,14,18);c.quadraticCurveTo(0,12,-14,18);c.quadraticCurveTo(-50,34,-92,20);c.closePath()},'#0a0d28',()=>{const x=(T*70)%320-160;blob(()=>{c.moveTo(x,-50);c.lineTo(x+20,-50);c.lineTo(x-14,50);c.lineTo(x-34,50)},'#ffffff22');for(let y=-40;y<34;y+=6)blob(()=>c.rect(-110,y,220,1.4),'#22e6ff22');
    for(const s of[-1,1]){const u=s*45+P.lx*8,v=-2+P.ly*4;if(P.sleep>.5)letra(s<0?'z':'Z',u,v,28,'#22e6ff');else if(P.uf>.5)doble(()=>{c.moveTo(u-11,v-10);c.lineTo(u+11,v+10);c.moveTo(u+11,v-10);c.lineTo(u-11,v+10)},7,'#ff3dbb');else if(P.happy>.5)doble(()=>{c.moveTo(u-15,v+7);c.lineTo(u,v-9);c.lineTo(u+15,v+7)},8,'#22e6ff');else blob(()=>c.roundRect(u-13,v-14*P.eye,26,28*P.eye+3,6),P.sad>.5?'#5f7bff':'#22e6ff');if(P.happy<.5&&P.uf<.5&&P.eye>.5&&P.sleep<.5)blob(()=>c.roundRect(u-8,v-9,8,8,2),'#fff')}},4.4)},
  frente(g,Wb,Hb){for(let i=0;i<14;i++){const q=(T*(.3+azar(i)*.25)+azar(i+3))%1;c.globalAlpha=sin(q*PI)*.95;letra(azar(i+paso(3))>.5?'1':'0',(azar(i+6)-.5)*560,-q*(Hb+240),18+azar(i)*12,i%2?'#22e6ff':'#ff7ad6');c.globalAlpha=1}
   orbita(2,240,40,-Hb*.95,1.1,true,i=>{form(()=>c.roundRect(-20,-12,40,24,10),'#2b3180',0,3);blob(()=>el(0,0,8,8),i?'#ff3dbb':'#22e6ff');for(const s of[-1,1])line(()=>el(s*22,-14,15,3),3,'#cfe0ff')});
   if(P.pod>.1){for(let i=0;i<4;i++){const q=(T*1.3+i/4)%1,r=60+q*330;c.globalAlpha=(1-q)*P.pod;line(()=>{for(let k=0;k<6;k++)c.lineTo(sin(k*PI/3)*r,-Hb*.42-Math.cos(k*PI/3)*r);c.closePath()},10*(1-q)+2,i%2?'#ff3dbb':'#22e6ff');c.globalAlpha=1}for(let i=0;i<5;i++)if(chispa(i+4,12)<.5)blob(()=>c.rect((chispa(i,12)-.5)*420,-chispa(i+8,12)*(Hb+120),60+chispa(i+2,12)*90,5),i%2?'#22e6ffaa':'#ff3dbbaa')}}},

 /* ---------- Dragón de Jade ---------- */
 jade:{especial:'nado',voz:.88,pal:{ln:'#0a2e26',fur:'#48b98c',dk:'#268263',lt:'#b4f5d2',wh:'#fbffe8',ws:'#d8e8b8',bk:pluma(240,'#0d4a39','#1f8f6b','#b6ffce'),bs:'#08352a88',bl:pluma(150,'#d1931f','#ffdf7a','#fffbe0'),b2:'#b8781877',ta:'#8fe8b8',ts:'#3f9f78',o1:'#4a2206',o2:'#ffb52e',bi:'#ffdf7a',au:'#ffcf5c'},
  largo(Hb,fr){const n=30,pt=i=>{const a=T*.9-i*.2;return[Math.cos(a)*(248-i*1.2),-Hb*.86+sin(a)*84+i*3.4+sin(T*2-i*.4)*9]};
   /* se dibuja en dos mitades para que pase por detrás y por delante */c.save();path(()=>{if(fr)c.rect(-700,-Hb*.86-10,1400,700);else c.rect(-700,-Hb*.86-700,1400,694)});c.clip();dragonLargo(pt,n,25,'#2f9a72','#ffdf7a','#ffdf7a');const[x,y]=pt(0),[u,v]=pt(-1);at(x,y,0,()=>caraDragon('#3cb487','#fff3c4'),u>x?1:-1,1);c.restore()},
  atras(g,Wb,Hb){const y=-Hb;blob(()=>el(0,y,310,310),luz(310,'rgba(190,255,210,.85)','rgba(60,190,140,0)',0,y));line(()=>el(0,y,214,214),13,'#ffdf7a');line(()=>el(0,y,214,214),4,'#fffbe0');for(let i=0;i<8;i++)at(0,y,i*PI/4+T*.15,()=>{line(()=>c.arc(0,-214,18,0,PI*2),6,'#2f9a72')});
   for(const s of[-1,1])for(let i=0;i<3;i++)at(s*(210+i*42)+sin(T+i)*8,-30-i*52,0,()=>bolitas([[-34,6,20],[-6,-6,28],[26,4,21]],'#f4fff2','#bfe6cf','#5fb796'),.9+i*.12);FORMAS.jade.largo(Hb,false)},
  torso(g,Wb,Hb){tela(Wb,Hb,()=>{for(let r=0;r<7;r++)for(let i=-6;i<7;i++){const x=i*30+(r%2)*15,y=-Hb*(.94-r*.15);if(Math.abs(x)>Wb*.5)line(()=>c.arc(x,y,16,.1*PI,.9*PI),3,'#1f7257')}});for(let i=0;i<6;i++)form(()=>{const y=-Hb*(.72-i*.125),w=Wb*(.38+sin(i*.62+.3)*.2);c.moveTo(-w,y);c.quadraticCurveTo(0,y+15,w,y);c.quadraticCurveTo(w*1.03,y+22,w*.9,y+25);c.quadraticCurveTo(0,y+40,-w*.9,y+25);c.quadraticCurveTo(-w*1.03,y+22,-w,y)},i%2?'#ffe9a0':'#fff6cf',0,3)},
  hombros(g,Wb,Hb){for(const s of[-1,1])at(s*Wb*.9,-Hb*.84,s*.2,()=>{for(let i=0;i<4;i++)at(s*(i*14-12),-8+i*9,s*(.1+i*.36),()=>form(()=>{c.moveTo(-15,12);c.quadraticCurveTo(-14,-28,s*8,-48-sin(T*3+i)*4);c.quadraticCurveTo(17,-20,15,12)},i%2?'#ffdf7a':'#2f9a72',0,3.4))})},
  pecho(g,Wb,Hb){for(let i=0;i<9;i++){const k=i-4;at(k*20,-Hb+2-Math.abs(k)*7,k*-.2+PI,()=>form(()=>{c.moveTo(-17,6);c.quadraticCurveTo(-15,-34,sin(T*3+i)*6,-58+Math.abs(k)*4);c.quadraticCurveTo(15,-30,17,6)},i%2?'#e2503d':'#ff7a4a',0,3))}},
  joya(){at(0,14,0,()=>{const r=27+sin(T*4)*2;blob(()=>el(0,0,r*2.3,r*2.3),luz(r*2.3,'rgba(255,240,170,.9)','rgba(255,200,70,0)'));form(()=>el(0,0,r,r),luz(r*1.3,'#fff','#ffc23d',-8,-8),()=>line(()=>{for(let i=0;i<16;i++){const a=i*.42+T,q=i*1.5;c.lineTo(Math.cos(a)*q,sin(a)*q)}},3,'#ff9a2e'),3.4)})},
  cabeza(){/* cuernos de ciervo */for(const s of[-1,1]){const d=()=>{c.moveTo(s*44,-74);c.bezierCurveTo(s*58,-120,s*92,-130,s*96,-196);c.moveTo(s*66,-118);c.quadraticCurveTo(s*98,-116,s*124,-146);c.moveTo(s*84,-146);c.quadraticCurveTo(s*70,-168,s*62,-190)};trazo(d,13,'#ffcf5c');line(d,4,'#fff3c4')}
   /* crin de fuego verde */form(()=>{c.moveTo(-66,-66);[[-60,-130,-34,-92],[-34,-176,-8,-104],[4,-204,18,-104],[42,-172,40,-90],[66,-126,66,-66]].forEach(([x,y,u,w],i)=>{c.quadraticCurveTo(x*.9,y*.7,x+sin(T*6+i)*6,y+sin(T*7+i)*6-P.pod*18);c.quadraticCurveTo((x+u)*.52,(y+w)*.52,u,w)});c.quadraticCurveTo(0,-84,-66,-66)},'#e2503d',()=>{blob(()=>{c.moveTo(20,-60);c.quadraticCurveTo(50,-120,10,-220);c.lineTo(120,-200);c.lineTo(100,-50)},'#b8332f');for(const x of[-30,2,30])line(()=>{c.moveTo(x,-80);c.lineTo(x*1.1,-140)},6,'#ffb35c')},4);
   form(()=>{c.moveTo(0,-84);c.lineTo(14,-62);c.lineTo(0,-38);c.lineTo(-14,-62);c.closePath()},'#fff3c4',()=>blob(()=>c.rect(0,-90,20,60),'#ffcf5c'),3.4);
   for(const s of[-1,1]){form(()=>{c.moveTo(s*96,20);c.lineTo(s*142,0);c.lineTo(s*124,22);c.lineTo(s*146,40);c.lineTo(s*118,42);c.lineTo(s*128,66);c.lineTo(s*92,50)},'#ffdf7a',0,3.4);
    if(P.happy<.5&&P.sleep<.5&&P.uf<.5)line(()=>{c.moveTo(s*20,-14);c.quadraticCurveTo(s*46,-34,s*76,-26)},9,'#e2503d');const w=sin(T*2.4+s)*14;trazo(()=>{c.moveTo(s*14,28);c.bezierCurveTo(s*70,40+w,s*110,96-w,s*(156),70+w)},4.4,'#ffdf7a')}
   form(()=>{c.moveTo(-20,78);c.quadraticCurveTo(-18,110,sin(T*3)*6,126);c.quadraticCurveTo(18,110,20,78)},'#e2503d',0,3.4)},
  frente(g,Wb,Hb){FORMAS.jade.largo(Hb,true);for(let i=0;i<9;i++){const q=(T*(.16+azar(i)*.14)+azar(i+3))%1;c.globalAlpha=sin(q*PI);const x=(azar(i+6)-.5)*540+sin(T+i)*24,y=-q*(Hb+230);if(i%3)estrella(x,y,6+azar(i)*8,'#fff3b0',T+i);else at(x,y,T+i,()=>blob(()=>{c.moveTo(0,-13);c.quadraticCurveTo(9,0,0,13);c.quadraticCurveTo(-9,0,0,-13)},'#8ff0bd'));c.globalAlpha=1}}},

 /* ---------- Rey Abisal ---------- */
 abisal:{especial:'marea',voz:.8,noche:1,pal:{ln:'#04142c',fur:'#2473a8',dk:'#154a78',lt:'#6fd8ee',wh:'#e6fbff',ws:'#a4d6e6',bk:pluma(245,'#041029','#0f467c','#35e6e6'),bs:'#020a1c99',bl:pluma(150,'#0b7f92','#4ff5e2','#eafffb'),b2:'#075c6e77',ta:'#3aa0c8',ts:'#1d6a98',o1:'#03142a',o2:'#4ff5ff',bi:'#041029',au:'#ffd97a'},
  medusa(x,y,k,i){at(x,y+sin(T*2+i)*10,sin(T+i)*.14,()=>{const q=1+sin(T*3+i)*.09;for(let j=-2;j<3;j++)line(()=>{c.moveTo(j*9,2);c.bezierCurveTo(j*12+sin(T*3+j)*8,24,j*8-sin(T*3+j)*8,44,j*13+sin(T*2+j)*8,66)},4,'#ff9df0aa');blob(()=>el(0,-4,54,50),luz(54,'rgba(255,150,240,.55)','rgba(120,60,255,0)',0,-4));form(()=>{c.moveTo(-31*q,6);c.bezierCurveTo(-32*q,-42,32*q,-42,31*q,6);c.quadraticCurveTo(15,-3,0,6);c.quadraticCurveTo(-15,-3,-31*q,6)},'#d98bffcc',()=>blob(()=>el(-10,-18,9,6,-.5),'#ffffffcc'),3)},k)},
  atras(g,Wb,Hb){const y=-Hb*.98;blob(()=>el(0,y,330,330),luz(330,'rgba(50,200,235,.7)','rgba(5,30,90,0)',0,y));for(let i=0;i<3;i++){const q=(T*.22+i/3)%1;c.globalAlpha=1-q;line(()=>el(0,y,130+q*200,130+q*200),7*(1-q)+2,'#7ff5ff');c.globalAlpha=1}
   /* tridente */at(Wb*1.05,-6,.17,()=>{trazo(()=>{c.moveTo(0,0);c.lineTo(0,-Hb-178)},10,'#ffd97a');for(const s of[-1,1])trazo(()=>{c.moveTo(0,-Hb-120);c.bezierCurveTo(s*46,-Hb-120,s*44,-Hb-160,s*40,-Hb-204)},9,'#ffd97a');for(const x of[-40,0,40])form(()=>{c.moveTo(x,-Hb-(x?250:262));c.lineTo(x+14,-Hb-(x?206:186));c.lineTo(x-14,-Hb-(x?206:186));c.closePath()},'#4ff5e2',0,3.4);form(()=>el(0,-Hb-120,14,14),'#ff6fae',()=>blob(()=>el(-4,-Hb-125,5,4),'#fff'),3)});
   /* tentáculos */for(const s of[-1,1])for(let i=0;i<3;i++){const w=k=>sin(T*1.7+i*1.4+s+k)*(12+k*9),p=k=>[s*(Wb*.5+k*(48+i*15)+w(k*.4)),-20-k*(22+i*42)+sin(T*1.5+k+i)*8];for(const[m,f]of[[1,C.ln],[.74,'#17598f']])for(let k=0;k<13;k++){const[x,u]=p(k/2.8);blob(()=>el(x,u,(23-k*1.5)*m,(23-k*1.5)*m),f)}for(let k=1;k<12;k+=2){const[x,u]=p(k/2.8);blob(()=>el(x,u+3,5.6-k*.34,5.6-k*.34),'#4ff5e2')}}
   FORMAS.abisal.medusa(-248,-Hb-70,1,0);FORMAS.abisal.medusa(212,-Hb-10,.72,2)},
  torso(g,Wb,Hb){tela(Wb,Hb,()=>{for(let r=0;r<8;r++)for(let i=-6;i<7;i++)blob(()=>el(i*26+(r%2)*13,-Hb*(.62-r*.09),15,17),['#0f6f92','#1590ab','#0d5b80'][(i+r+12)%3]);for(let r=0;r<8;r++)line(()=>{for(let i=-6;i<7;i++){c.moveTo(i*26+(r%2)*13+15,-Hb*(.62-r*.09));c.arc(i*26+(r%2)*13,-Hb*(.62-r*.09),15,0,PI)}},2,'#063653');line(()=>{c.moveTo(-300,-Hb*.74);c.quadraticCurveTo(0,-Hb*.54,300,-Hb*.74)},12,'#ffd97a')});asoma(Wb,Hb);
   for(let i=0;i<6;i++)blob(()=>el((azar(i)-.5)*Wb*1.4,-Hb*(.1+azar(i+4)*.5),4.4,4.4),`rgba(150,255,245,${.5+.5*sin(T*3+i)})`)},
  hombros(g,Wb,Hb){for(const s of[-1,1])at(s*Wb*.9,-Hb*.84,s*.24,()=>form(()=>{c.moveTo(-s*34,22);for(let i=0;i<6;i++){const a=PI*(1.02-i*.21),x=Math.cos(a)*-s*-52,y=sin(a)*-50;c.quadraticCurveTo(x*1.12,y*1.16,x*.98+s*6,y+4)}c.lineTo(s*36,24);c.quadraticCurveTo(0,38,-s*34,22)},'#ff8fc4',()=>{for(let i=-2;i<3;i++)line(()=>{c.moveTo(0,30);c.lineTo(i*24,-60+i*i*7)},4,'#d95f9e')},4))},
  joya(){at(0,10,0,()=>{form(()=>{c.moveTo(-34,4);c.quadraticCurveTo(-32,34,0,36);c.quadraticCurveTo(32,34,34,4);c.quadraticCurveTo(0,20,-34,4)},'#ffd97a',()=>{for(let i=-2;i<3;i++)line(()=>{c.moveTo(0,38);c.lineTo(i*14,4)},2.6,'#c9962e')},3.4);blob(()=>el(0,0,34,34),luz(34,'rgba(255,255,255,.9)','rgba(160,255,250,0)'));form(()=>el(0,0,16,16),'#fdf6ff',()=>blob(()=>el(5,6,13,12),'#cdbfe8'),3)})},
  cabeza(){/* aletas */for(const s of[-1,1])form(()=>{c.moveTo(s*90,-30);c.quadraticCurveTo(s*150,-60,s*(172+sin(T*3)*6),-36);c.lineTo(s*138,-22);c.lineTo(s*166,2);c.lineTo(s*132,6);c.lineTo(s*146,36);c.lineTo(s*96,28)},'#35e6e6',()=>{for(const[x,y]of[[172,-36],[166,2],[146,36]])line(()=>{c.moveTo(s*90,0);c.lineTo(s*x,y)},4,'#0f8fa8')},4);
   /* corona de coral */form(()=>{c.moveTo(-84,-48);c.lineTo(-98,-120);c.lineTo(-62,-92);c.lineTo(-46,-160);c.lineTo(-18,-104);c.lineTo(0,-184-P.pod*12);c.lineTo(18,-104);c.lineTo(46,-160);c.lineTo(62,-92);c.lineTo(98,-120);c.lineTo(84,-48);c.quadraticCurveTo(0,-86,-84,-48)},'#ff6f8f',()=>{blob(()=>{c.moveTo(24,-190);c.lineTo(120,-190);c.lineTo(110,-40);c.lineTo(34,-60)},'#d4456c');line(()=>{c.moveTo(-90,-54);c.quadraticCurveTo(0,-92,90,-54)},15,'#ffd97a')},4.4);
   for(const[x,y,r]of[[-98,-122,8],[-46,-164,9],[0,-190-P.pod*12,12],[46,-164,9],[98,-122,8]])form(()=>el(x,y,r,r),'#eafffb',()=>blob(()=>el(x+r*.3,y+r*.4,r*.8,r*.7),'#8fe6e6'),3);for(const x of[-44,0,44])form(()=>el(x,-73+Math.abs(x)*.14,8,9),x?'#4ff5e2':'#a05cff',0,2.6);
   for(const s of[-1,1]){if(P.happy<.5&&P.sleep<.5&&P.uf<.5)line(()=>{c.moveTo(s*22,-14);c.lineTo(s*70,-27)},8,'#0d3358');for(let i=0;i<3;i++)blob(()=>el(s*(88-i*9),24+i*13,4.6-i*.6,4.6-i*.6),'#4ff5e2')}
   /* barba de agua */for(let i=-2;i<3;i++)form(()=>{c.moveTo(i*14-11,74-i*i*2);c.quadraticCurveTo(i*17-8,104,i*20+sin(T*3+i)*7,126-i*i*7);c.quadraticCurveTo(i*17+10,100,i*14+11,74-i*i*2)},i%2?'#4ff5e2':'#9ffff4',0,3)},
  frente(g,Wb,Hb){for(let i=0;i<12;i++){const q=(T*(.18+azar(i)*.18)+azar(i+3))%1,r=5+azar(i)*13,x=(azar(i+6)-.5)*600+sin(T*2+i)*14,y=-q*(Hb+260);c.globalAlpha=sin(q*PI)*.9;line(()=>el(x,y,r,r),2.8,'#c4fff8');blob(()=>el(x-r*.35,y-r*.35,r*.25,r*.25),'#fff');c.globalAlpha=1}
   /* cardumen */orbita(7,246,52,-Hb*.42,.9,true,i=>{const a=T*.9+i*PI*2/7;at(0,sin(T*3+i)*7,0,()=>{form(()=>{c.moveTo(20,0);c.quadraticCurveTo(4,-14,-12,-2);c.lineTo(-24,-11);c.lineTo(-24,11);c.lineTo(-12,2);c.quadraticCurveTo(4,14,20,0)},['#ffd97a','#4ff5e2','#ff8fc4'][i%3],0,2.6);blob(()=>el(9,-2,2.4,2.4),C.ln)},sin(a)>0?-1:1,1)});
   if(P.pod>.05)for(let k=0;k<2;k++)doble(()=>{for(let i=0;i<=34;i++){const a=i*.42+T*5+k*PI,r=(90+i*6)*P.pod+20;c.lineTo(Math.cos(a)*r,-i*(Hb+120)/34+sin(a)*r*.22)}},9,k?'#4ff5e2':'#7fb8ff')}},

 /* ---------- Fénix ---------- */
 fenix:{especial:'llamarada',voz:1.1,pal:{ln:'#4a0f0a',fur:'#ff9a45',dk:'#e0601f',lt:'#ffe0a0',wh:'#fffae6',ws:'#ffdba0',bk:pluma(250,'#8a1010','#ee4a1a','#ffd23d'),bs:'#6b0a0a55',bl:pluma(155,'#ff9a1f','#ffe06a','#fff'),b2:'#e8701a66',ta:'#ffd98a',ts:'#f09a3a',o1:'#6b1408',o2:'#ffc21f',bi:'#8a1010',au:'#ffd23d'},
  ala(L,i,n){const g=c.createLinearGradient(0,0,0,-L);g.addColorStop(0,'#c4200f');g.addColorStop(.45,'#ff6a1f');g.addColorStop(.8,'#ffc23d');g.addColorStop(1,'#fffbe0');const w=sin(T*6+i)*5;form(()=>{c.moveTo(-11,6);c.bezierCurveTo(-36,-L*.35,-30,-L*.75,w,-L-sin(T*8+i*2)*9);c.bezierCurveTo(34,-L*.7,30,-L*.3,11,6)},g,()=>line(()=>{c.moveTo(0,0);c.quadraticCurveTo(-5,-L*.5,w,-L*.9)},4,'#fff3b0aa'),3)},
  atras(g,Wb,Hb){const y=-Hb*.98,q=1+P.pod*.16,h=(Hb+250)*q;blob(()=>el(0,y,370*q,370*q),luz(370*q,'rgba(255,226,120,.95)','rgba(255,90,20,0)',0,y));gira(solCiel(),0,y,T*.2,780*q,.5);llama((Wb+90)*q,h,luz(h,'rgba(255,170,40,.8)','rgba(230,40,10,.12)',0,-h*.4),5);
   /* cola de plumas con ojos */for(let i=0;i<7;i++){const k=i-3;at(0,-20,k*.36+sin(T*1.6+i)*.06+PI*0,()=>{const L=330-Math.abs(k)*14;trazo(()=>{c.moveTo(0,0);c.quadraticCurveTo(k*8,-L*.5,k*16,-L)},8,'#ff7a1f');at(k*16,-L,k*.1,()=>{form(()=>{c.moveTo(0,28);c.bezierCurveTo(-38,8,-24,-40,0,-58);c.bezierCurveTo(24,-40,38,8,0,28)},'#ffc23d',0,3);form(()=>el(0,-8,13,17),'#e0301a',0,2.6);blob(()=>el(0,-6,6,8),'#5fe8ff')})})}
   for(const s of[-1,1])at(s*36,-Hb*.76,0,()=>{for(let i=8;i--;)at(0,i*4,.36+i*.23+sin(T*2.4-i*.3)*.11-P.pod*.22,()=>FORMAS.fenix.ala(286-i*17,i,8))},s,1)},
  torso(g,Wb,Hb){for(let r=0;r<4;r++)for(let i=0;i<5-r%2;i++){const x=(i-(4-r%2)/2)*Wb*.29,y=-Hb*(.68-r*.13);form(()=>{c.moveTo(x-17,y-10);c.quadraticCurveTo(x-16,y+18,x,y+26);c.quadraticCurveTo(x+16,y+18,x+17,y-10)},['#ffd23d','#ffb02e','#ff8a2e','#ff6a1f'][r],0,2.8)}},
  hombros(g,Wb,Hb){for(const s of[-1,1])at(s*Wb*.88,-Hb*.86,s*.2,()=>{for(let i=0;i<4;i++)at(s*(i*13-14),i*7,s*(.3+i*.4),()=>form(()=>{c.moveTo(-14,10);c.quadraticCurveTo(-18,-30,sin(T*7+i)*5,-60+i*5);c.quadraticCurveTo(18,-30,14,10)},i%2?'#ffd23d':'#ff6a1f',0,3.2))})},
  joya(){at(0,8,0,()=>{for(let i=0;i<10;i++)at(0,0,i*PI/5+T*.6,()=>form(()=>{c.moveTo(-8,-22);c.quadraticCurveTo(-4,-36,3,-46-sin(T*8+i)*4);c.quadraticCurveTo(9,-34,8,-22)},i%2?'#ff7a1f':'#ffd23d',0,2.4));form(()=>el(0,0,25,25),'#fff3b0',()=>blob(()=>el(6,8,22,20),'#ffc23d'),3.4);blob(()=>el(0,0,11,11),luz(12,'#fff','#ff5a1f'))})},
  cabeza(){/* cresta de tres plumas grandes y llamas */for(const[a,L,k]of[[-.62,120,0],[.62,120,2],[-.3,150,1],[.3,150,3],[0,184,4]])at(sin(a)*42,-70,a+sin(T*2.6+k)*.05,()=>{form(()=>{c.moveTo(-9,4);c.bezierCurveTo(-22,-L*.4,-26,-L*.75,sin(T*6+k)*5,-L-P.pod*18);c.bezierCurveTo(26,-L*.72,22,-L*.4,9,4)},k%2?'#ff7a1f':'#e0301a',()=>blob(()=>el(0,-L*.86,20,L*.3),'#ffd23d'),3.6);form(()=>el(0,-L*.7,7,11),'#5fe8ff',0,2.4)});
   form(()=>{c.moveTo(-98,-26);c.quadraticCurveTo(-60,-84,0,-88);c.quadraticCurveTo(60,-84,98,-26);c.quadraticCurveTo(54,-54,20,-44);c.lineTo(0,-14);c.lineTo(-20,-44);c.quadraticCurveTo(-54,-54,-98,-26)},'#ffd23d',()=>blob(()=>{c.moveTo(20,-100);c.lineTo(110,-90);c.lineTo(110,0);c.lineTo(40,-40)},'#ee9a1f'),4.2);form(()=>el(0,-62,11,14),'#ff3d2e',()=>blob(()=>el(-3,-67,4,5),'#fff'),3);
   for(const s of[-1,1]){for(let i=0;i<3;i++)at(s*(92+i*5),4+i*20,s*(1.1+i*.22),()=>form(()=>{c.moveTo(-9,4);c.quadraticCurveTo(-9,-22,sin(T*7+i)*4,-42);c.quadraticCurveTo(10,-20,9,4)},i%2?'#ffd23d':'#ff6a1f',0,2.8));if(P.happy<.5&&P.sleep<.5&&P.uf<.5)line(()=>{c.moveTo(s*22,-16);c.lineTo(s*70,-32)},7,'#c4200f')}},
  frente(g,Wb,Hb){for(let i=0;i<16;i++){const q=(T*(.35+azar(i)*.4)+azar(i+3))%1;c.globalAlpha=1-q;blob(()=>el((azar(i+6)-.5)*560+sin(T*3+i)*16,-q*(Hb+280),2.4+azar(i)*5,2.4+azar(i)*5),i%3?'#ffb02e':'#fff3b0');c.globalAlpha=1}
   for(let i=0;i<4;i++){const q=(T*.14+i/4)%1;c.globalAlpha=sin(q*PI);at((azar(i+1)-.5)*520+sin(T*1.6+i)*40,-Hb-190+q*(Hb+190),sin(T*1.6+i)*.8+1.6,()=>FORMAS.fenix.ala(62,i),.8);c.globalAlpha=1}
   if(P.pod>.1)for(let i=0;i<3;i++){const q=(T*1.2+i/3)%1;c.globalAlpha=(1-q)*P.pod;line(()=>el(0,-Hb*.5,70+q*320,60+q*270),18*(1-q)+2,['#ffd23d','#ff6a1f','#fff'][i]);c.globalAlpha=1}}},

 /* ---------- Señor del Tiempo ---------- */
 tiempo:{especial:'pausa',voz:.78,noche:1,pal:{ln:'#17153d',fur:'#cdd2ef',dk:'#979ccb',lt:'#ffffff',wh:'#ffffff',ws:'#dcdff3',bk:pluma(240,'#17153d','#4a48a8','#ecca72'),bs:'#0d0b2a88',bl:pluma(150,'#b0802a','#f3d68a','#fffbe6'),b2:'#8a601a66',ta:'#e6e8f8',ts:'#a8acd6',o1:'#2a2468',o2:'#ecc04a',bi:'#4a48a8',au:'#ecc25a'},
  arena(k=1){at(0,0,0,()=>{form(()=>{c.moveTo(-17,-28);c.lineTo(17,-28);c.quadraticCurveTo(16,-8,4,0);c.quadraticCurveTo(16,8,17,28);c.lineTo(-17,28);c.quadraticCurveTo(-16,8,-4,0);c.quadraticCurveTo(-16,-8,-17,-28)},'#dff2ffcc',()=>{const q=(T*.25)%1;blob(()=>c.rect(-20,-22+q*20,40,24-q*20),'#ffcf5c');blob(()=>{c.moveTo(-20,30);c.lineTo(0,28-q*20);c.lineTo(20,30)},'#ffcf5c');line(()=>{c.moveTo(0,-4);c.lineTo(0,28)},2.4,'#ffcf5c')},3);for(const y of[-31,31])form(()=>c.roundRect(-22,y-5,44,10,4),'#c9962e',0,3)},k)},
  atras(g,Wb,Hb){const y=-Hb*1.06,q=1+P.pod*.08;blob(()=>el(0,y,380,380),luz(380,'rgba(150,140,255,.7)','rgba(40,30,110,0)',0,y));
   for(const[x,u,r,n,v]of[[-236,-60,62,10,.7],[242,-110,48,8,-.9],[-262,-Hb-190,40,8,-1.1],[250,-Hb-170,54,9,.8]])at(x,u,T*v,()=>engrane(r,n,'#c9962e','#96691c'));
   gira(relojT(),0,y,0,600*q,1);const h=(L,w,a)=>at(0,y,a,()=>form(()=>{c.moveTo(-w,16);c.lineTo(-w*.6,-L*.8);c.lineTo(0,-L);c.lineTo(w*.6,-L*.8);c.lineTo(w,16);c.closePath()},'#ffe08a',0,4)),z=P.pod>.4?0:1;h(168,11,T*.12);h(234,8,T*1.3*z);for(let i=0;i<3;i++)gira(relojT(),0,y,0,600*(1.05+i*.1),P.pod*.16)},
  manga:['#2b2a6b','#1c1b4d'],
  torso(g,Wb,Hb){tela(Wb,Hb,()=>{blob(()=>c.rect(-300,-Hb-4,600,Hb+30),'#2b2a6b');blob(()=>{c.moveTo(Wb*.42,-Hb);c.lineTo(300,-Hb);c.lineTo(300,20);c.lineTo(Wb*.4,20)},'#1c1b4d');blob(()=>{c.moveTo(-52,-Hb-4);c.lineTo(52,-Hb-4);c.quadraticCurveTo(Wb*.56,-Hb*.4,Wb*.36,20);c.lineTo(-Wb*.36,20);c.quadraticCurveTo(-Wb*.56,-Hb*.4,-52,-Hb-4)},'#8a5fc4');for(let i=-4;i<5;i++)line(()=>{c.moveTo(i*17,-Hb);c.lineTo(i*17,20)},2,'#a883da');
    for(const s of[-1,1]){line(()=>{c.moveTo(s*52,-Hb-4);c.quadraticCurveTo(s*Wb*.56,-Hb*.4,s*Wb*.36,20)},7,'#ecc25a');for(let i=0;i<9;i++)blob(()=>estrella(s*Wb*(.62+azar(i)*.4),-Hb*(.08+azar(i+5)*.8),3+azar(i+2)*4,'#ffe9a0'))}});
   asoma(Wb,Hb);for(let i=0;i<3;i++)form(()=>el(0,-Hb*(.42-i*.13),8,8),'#ffdf8a',0,2.8);line(()=>{c.moveTo(6,-Hb*.42);c.quadraticCurveTo(Wb*.36,-Hb*.16,Wb*.66,-Hb*.38)},4,'#ecc25a');at(Wb*.68,-Hb*.32,sin(T*2)*.12,()=>{form(()=>el(0,0,21,21),'#ffdf8a',()=>blob(()=>el(0,0,15,15),'#fff'),3.4);line(()=>{c.moveTo(0,0);c.lineTo(sin(T*2)*11,-Math.cos(T*2)*11);c.moveTo(0,0);c.lineTo(6,5)},2.6)})},
  pecho(g,Wb,Hb){for(const s of[-1,1])form(()=>{c.moveTo(s*14,-Hb+34);c.quadraticCurveTo(s*100,-Hb+34,s*146,-Hb-64);c.quadraticCurveTo(s*110,-Hb-46,s*66,-Hb-40);c.lineTo(s*14,-Hb-18)},'#1c1b4d',()=>line(()=>{c.moveTo(s*12,-Hb+28);c.quadraticCurveTo(s*92,-Hb+28,s*140,-Hb-62)},9,'#ecc25a'),4)},
  joya(){at(0,30,sin(T*2)*.05,()=>FORMAS.tiempo.arena())},
  cabeza(){/* corona de engrane */at(0,-96,0,()=>{at(0,-20,T*.7,()=>engrane(44,10,'#ecc25a','#b0802a'));blob(()=>el(0,-20,17,17),luz(18,'#fff','#8f7bff',0,-20))},1+P.pod*.08);form(()=>{c.moveTo(-90,-36);c.lineTo(-104,-92);c.lineTo(-64,-76);c.lineTo(-48,-112);c.lineTo(-20,-82);c.lineTo(20,-82);c.lineTo(48,-112);c.lineTo(64,-76);c.lineTo(104,-92);c.lineTo(90,-36);c.quadraticCurveTo(0,-74,-90,-36)},'#ecc25a',()=>{blob(()=>{c.moveTo(24,-120);c.lineTo(120,-120);c.lineTo(110,-20);c.lineTo(36,-50)},'#b0802a');line(()=>{c.moveTo(-92,-42);c.quadraticCurveTo(0,-80,92,-42)},9,'#4a48a8')},4.4);
   /* cejas y barba de siglos */for(const s of[-1,1])form(()=>{const w=sin(T*2+s)*5;c.moveTo(s*18,-14);c.quadraticCurveTo(s*46,-42,s*80,-26);c.quadraticCurveTo(s*108,-20,s*122,4+w);c.quadraticCurveTo(s*96,-8,s*76,-12);c.quadraticCurveTo(s*46,-20,s*18,-14)},'#fff',0,3);
   const w=i=>sin(T*2.2+i)*6;form(()=>{c.moveTo(-62,40);c.quadraticCurveTo(-30,66,0,62);c.quadraticCurveTo(30,66,62,40);c.bezierCurveTo(74,86,44,122,30+w(0),150);c.quadraticCurveTo(20,132,14,130);c.quadraticCurveTo(10,166,w(1),186);c.quadraticCurveTo(-10,160,-14,130);c.quadraticCurveTo(-20,134,-30+w(2),150);c.bezierCurveTo(-44,122,-74,86,-62,40)},'#fff',()=>{for(let i=-2;i<3;i++)line(()=>{c.moveTo(i*14,68);c.quadraticCurveTo(i*15+w(i),104,i*8,142)},3,'#c9cdea')},4);
   form(()=>{c.moveTo(0,36);c.bezierCurveTo(16,24,46,30,62,48);c.bezierCurveTo(40,56,14,56,0,46);c.bezierCurveTo(-14,56,-40,56,-62,48);c.bezierCurveTo(-46,30,-16,24,0,36)},'#fff',0,3);if(P.mouth>.15)form(()=>el(0,60,11,5+P.mouth*12),'#97304f',0,2.8);
   /* monóculo */line(()=>el(45,2,30,30),8);line(()=>el(45,2,30,30),4,'#ffdf8a');blob(()=>el(45,2,27,27),'#bfe4ff33');line(()=>{c.moveTo(74,10);c.quadraticCurveTo(102,50,92,96)},3,'#ffdf8a')},
  frente(g,Wb,Hb){orbita(3,262,46,-Hb*.78,P.pod>.4?.0001:.55,true,i=>at(0,sin(T*2+i*2)*8,sin(T+i)*.3,()=>i==1?FORMAS.tiempo.arena(1.1):engrane(24,8,'#ecc25a','#b0802a')));
   for(let i=0;i<14;i++){const q=(T*(.16+azar(i)*.18)*(P.pod>.4?.02:1)+azar(i+3))%1,a=q*7+i;c.globalAlpha=sin(q*PI);blob(()=>el(Math.cos(a)*(190+azar(i)*110),-Hb*1.5+q*Hb*1.5,2+azar(i)*3.4,2+azar(i)*3.4),i%3?'#ffdf8a':'#c9c4ff');c.globalAlpha=1}
   if(P.pod>.1)for(let i=0;i<3;i++){const r=(90+i*96)*P.pod;c.globalAlpha=P.pod*.75;line(()=>{for(let k=0;k<12;k++){const a=k*PI/6+i*.2;c.moveTo(Math.cos(a)*r,-Hb*.6+sin(a)*r);c.lineTo(Math.cos(a)*(r+18),-Hb*.6+sin(a)*(r+18))}},6,'#fff3c9');c.globalAlpha=1}}},

 /* ---------- Celestial ---------- */
 celeste:{especial:'bendicion',voz:.9,pal:{ln:'#5a3a10',fur:'#fff6e0',dk:'#e8cf9c',lt:'#ffffff',wh:'#ffffff',ws:'#f3e6cc',bk:pluma(280,'#e0a42e','#fff0b8','#ffffff'),bs:'#c98a1e33',bl:pluma(170,'#7fc8ff','#dff3ff','#fff'),b2:'#6fb4ee55',ta:'#fff',ts:'#f0dcae',o1:'#1f4a8a',o2:'#5fc4ff',bi:'#e0a42e',au:'#ffd35c',a2:'#d99a2e'},
  atras(g,Wb,Hb){const y=-Hb*1.02,q=1+P.pod*.14+sin(T*1.4)*.014;for(let i=0;i<7;i++){const x=(i-3)*104+sin(T*.5+i)*20;blob(()=>{c.moveTo(x*.4-18,-900);c.lineTo(x*.4+18,-900);c.lineTo(x+54,10);c.lineTo(x-54,10)},rgb(255,250,215,.2+.14*sin(T*1.6+i*1.7)))}
   blob(()=>el(0,y,390*q,390*q),luz(390*q,'rgba(255,252,225,1)','rgba(255,214,110,0)',0,y));gira(mandala(),0,y,T*.09,760*q,1);gira(mandala(),0,y,-T*.15,430*q,.8);
   /* doce alas */for(const s of[-1,1])at(s*30,-Hb*.76,0,()=>{for(let k=3;k--;)for(let i=5;i--;)feather(0,k*26-10,.3+k*.72+i*.17+sin(T*1.7-i*.35-k*.7)*.07-P.pod*.12,[300,250,190][k]-i*17,26,(i+k)%2?C.bl:C.bk,'#ffffff22','#ffe9a8')},s,1);
   for(const s of[-1,1])for(let i=0;i<3;i++)at(s*(196+i*52)+sin(T*.8+i)*8,-12-i*20,0,()=>bolitas([[-34,6,22],[-4,-8,31],[28,4,23]],'#fff','#ffe9c4','#e0b56a'),1)},
  torso(g,Wb,Hb){tela(Wb,Hb,()=>{blob(()=>{c.moveTo(-300,-Hb*.46);c.quadraticCurveTo(0,-Hb*.3,300,-Hb*.46);c.lineTo(300,30);c.lineTo(-300,30)},'#eef6ff');for(let i=-6;i<7;i++)line(()=>{c.moveTo(i*12,-Hb*.36);c.quadraticCurveTo(i*22+sin(T*1.6+i)*3,-Hb*.16,i*26,20)},3,'#bcd8f5');line(()=>{c.moveTo(-300,-Hb*.03);c.quadraticCurveTo(0,Hb*.04,300,-Hb*.03)},13,'#ffd35c')});
   for(const s of[-1,1])form(()=>{c.moveTo(0,-Hb*.88);c.bezierCurveTo(s*Wb*.5,-Hb*1,s*Wb*.9,-Hb*.86,s*Wb*.8,-Hb*.6);c.bezierCurveTo(s*Wb*.6,-Hb*.42,s*Wb*.24,-Hb*.42,0,-Hb*.5)},'#ffd35c',()=>{blob(()=>{c.moveTo(0,-Hb*.46);c.quadraticCurveTo(s*Wb*.6,-Hb*.52,s*Wb*.9,-Hb*.78);c.lineTo(s*Wb,-Hb*.36)},'#e0a42e');line(()=>{c.moveTo(s*Wb*.16,-Hb*.84);c.bezierCurveTo(s*Wb*.5,-Hb*.92,s*Wb*.7,-Hb*.8,s*Wb*.62,-Hb*.64)},5,'#fffbe0')},4);
   asoma(Wb,Hb);const y=-Hb*.4;tela(Wb,Hb,()=>{path(()=>{c.moveTo(-300,y-24);c.quadraticCurveTo(0,y+18,300,y-24)});c.lineWidth=30;c.strokeStyle=C.ln;c.stroke();c.lineWidth=22;c.strokeStyle='#5fb4f5';c.stroke()});at(0,y,0,()=>{estrella(0,0,30,C.ln);estrella(0,0,23,'#fffbe0',0)})},
  hombros(g,Wb,Hb){for(const s of[-1,1])at(s*Wb*.86,-Hb*.88,s*(.1+sin(T*2)*.02),()=>{for(let i=0;i<4;i++)at(s*(i*14-10),-14+i*8,s*(.5+i*.32),()=>feather(0,0,0,86-i*9,17,i%2?'#dff3ff':'#fff','#ffffff00','#ffe9a8'));form(()=>{c.moveTo(-s*44,-10);c.bezierCurveTo(-s*28,-42,s*38,-40,s*52,8);c.bezierCurveTo(s*44,30,-s*28,28,-s*44,-10)},'#ffd35c',()=>blob(()=>c.rect(-80,2,160,50),'#e0a42e'),4.2);form(()=>el(s*4,-9,12,12),'#5fc4ff',()=>blob(()=>el(s*4-4,-13,5,4),'#fff'),3)})},
  joya(){at(0,-6,0,()=>{const r=36+sin(T*3)*3+P.pod*10;blob(()=>el(0,0,r*2.2,r*2.2),luz(r*2.2,'rgba(255,255,255,1)','rgba(255,225,130,0)'));estrella(0,0,r+7,C.ln,T*.4);estrella(0,0,r,'#fff',T*.4);estrella(0,0,r*.7,'#ffe28a',-T*.6);form(()=>el(0,0,11,11),'#5fc4ff',0,2.6)})},
  cabeza(){const y=-150+sin(T*2)*5-P.pod*12;/* aureola con rayos */blob(()=>el(0,y,130,60),luz(130,'rgba(255,240,170,.9)','rgba(255,240,170,0)',0,y));for(let i=0;i<11;i++){const a=PI*(1.02+.96*i/10);form(()=>{const X=Math.cos(a),Y=sin(a)*.62,L=i%2?26:48;c.moveTo(X*84-Y*9,y+Y*84+X*9);c.lineTo(X*(92+L),y+Y*(92+L)*1.2);c.lineTo(X*84+Y*9,y+Y*84-X*9);c.closePath()},i%2?'#dff3ff':'#ffe28a',0,3)}trazo(()=>el(0,y,84,24),10,'#ffd35c');line(()=>el(0,y,84,24),4,'#fffbe0');
   /* laurel de oro */for(const s of[-1,1])for(let i=0;i<6;i++){const a=.32+i*.2;at(s*Math.cos(a)*98,-30-sin(a)*62,s*(1.2-i*.22),()=>form(()=>{c.moveTo(0,9);c.quadraticCurveTo(-13,-8,0,-28);c.quadraticCurveTo(13,-8,0,9)},i%2?'#ffd35c':'#fff0b0',0,2.8))}
   form(()=>{c.moveTo(0,-88);c.quadraticCurveTo(15,-64,0,-40);c.quadraticCurveTo(-15,-64,0,-88)},'#5fc4ff',()=>blob(()=>el(-3,-70,4,8),'#fff'),3.2);
   for(const s of[-1,1]){line(()=>{c.moveTo(s*78,14);c.quadraticCurveTo(s*96,18,s*104,32);c.moveTo(s*78,24);c.quadraticCurveTo(s*90,30,s*94,44)},4,'#ffc23d');if(P.sleep<.5&&P.happy<.5&&P.uf<.5&&P.eye>.5)line(()=>el(s*45+P.lx*5,3+P.ly*4,9,11),2.6,'#fff')}},
  frente(g,Wb,Hb){for(let i=0;i<9;i++){const q=(T*(.1+azar(i)*.08)+azar(i+3))%1;c.globalAlpha=sin(q*PI);const x=(azar(i+6)-.5)*600+sin(T*1.2+i)*38,y=-Hb-250+q*(Hb+260);if(i%3)at(x,y,sin(T*1.2+i)*.9,()=>feather(0,20,0,48,10,'#fff','#ffe9a866','#ffe28a'));else estrella(x,y,11+azar(i)*8,'#fffbe0',T);c.globalAlpha=1}
   orbita(4,268,52,-Hb*.5,.5,true,i=>{blob(()=>el(0,0,34,34),luz(34,['rgba(255,225,130,.95)','rgba(130,205,255,.95)','rgba(255,180,220,.95)','rgba(180,255,210,.95)'][i],'rgba(255,255,255,0)'));estrella(0,0,16,'#fff',T*2)});
   if(P.pod>.1){for(let i=0;i<8;i++)at(0,-Hb*.6,i*PI/4+T*.4,()=>{c.globalAlpha=P.pod*.5;blob(()=>{c.moveTo(0,0);c.lineTo(-30,-520);c.lineTo(30,-520)},'#fffbe0');c.globalAlpha=1});for(let i=0;i<3;i++){const q=(T*.8+i/3)%1;c.globalAlpha=(1-q)*P.pod;line(()=>el(0,-4,70+q*330,18+q*76),12*(1-q)+2,i%2?'#8fd4ff':'#ffd35c');c.globalAlpha=1}}}},

 /* ---------- Origen: el primero y el último. Lleva el universo dentro y a todas sus fases alrededor ---------- */
 origen:{especial:'bigbang',voz:.7,noche:1,pal:{ln:'#05030f',get fur(){return mezcla('#2a1f6b','#5a1f6b',.5+.5*sin(T*.5))},get dk(){return mezcla('#150f40','#300f40',.5+.5*sin(T*.5))},get lt(){return mezcla('#9f8bff','#ff9be0',.5+.5*sin(T*.5))},wh:'#f6efff',ws:'#c3b0f0',bk:pluma(290,'#0a0626','#5a2fd0','#ff7ad0','#fff3c4'),bs:'#05030f66',get bl(){return pluma(170,`hsl(${T*24%360} 90% 60%)`,'#fff')},b2:'#ffffff22',ta:'#2a1f6b',ts:'#150f40',o1:'#1a0b3f',o2:'#fff',bi:'#fff3c4',au:'#ffe28a',a2:'#e0a42e'},
  tonos:['#8094e6','#a9dcff','#58c8a0','#8094e6','#3aa3dd','#ff9dbb','#ffd93b','#ffffff','#ffcf4a','#22e6ff','#c04fe0','#48b98c','#b65cff','#35e6e6','#ffe28a','#ff7a1f','#ecc25a','#35c9ff','#fff0b8'],
  memorias(Hb,fr){const l=FORMAS.origen.tonos,n=l.length;for(let i=0;i<n;i++){const a=T*.32+i*PI*2/n;if(sin(a)>0!=fr)continue;const x=Math.cos(a)*(286+P.pod*26),y=-Hb*.62+sin(a)*74+Math.cos(a)*-34,k=.85+sin(a)*.25,r=15*k*(1+.12*sin(T*3+i));blob(()=>el(x,y,r*2,r*2),luz(r*2,l[i],l[i]+'00',x,y));blob(()=>el(x,y,r*.62,r*.62),'#fff')}},
  atras(g,Wb,Hb){const y=-Hb*1.04,q=1+P.pod*.2+sin(T*1.3)*.014;blob(()=>el(0,y,420*q,420*q),luz(420*q,`hsla(${T*18%360},90%,66%,.6)`,'rgba(20,5,60,0)',0,y));at(0,y,-.2,()=>gira(discoOrigen(),0,0,-T*.35,840*q,1),1,.72);blob(()=>el(0,y,86*q,66*q),'#020108');line(()=>el(0,y,88*q,68*q),7,'#fff3c9');
   /* alas de luz pura */for(const s of[-1,1])at(s*30,-Hb*.78,0,()=>{for(let i=9;i--;)at(0,0,.22+i*.235+sin(T*1.6-i*.35)*.07-P.pod*.12,()=>{const L=334-i*17,h=(T*24+i*26)%360,f=c.createLinearGradient(0,0,0,-L);f.addColorStop(0,'rgba(255,255,255,.95)');f.addColorStop(.6,`hsla(${h},95%,72%,.8)`);f.addColorStop(1,`hsla(${h},95%,70%,0)`);blob(()=>{c.moveTo(-6,0);c.bezierCurveTo(-34,-L*.4,-22,-L*.8,0,-L);c.bezierCurveTo(26,-L*.75,30,-L*.36,6,0)},f);line(()=>{c.moveTo(0,-6);c.quadraticCurveTo(-7,-L*.5,0,-L*.86)},2.6,'#ffffffcc')})},s,1);
   FORMAS.origen.memorias(Hb,false)},
  torso(g,Wb,Hb){tela(Wb,Hb,()=>{const y=-Hb*.45;blob(()=>c.rect(-300,-Hb-4,600,Hb+30),'#0b0726');blob(()=>el(0,y,Wb*1.2,Hb*.7),luz(Wb*1.2,`hsla(${T*24%360},90%,64%,.75)`,'rgba(10,6,38,0)',0,y));
    at(0,y,-.2,()=>{for(let b=0;b<3;b++)blob(()=>{for(let i=3;i<30;i++){const a=i*.21+b*PI*2/3-T*.9,r=i*Wb*.036,z=1.4+azar(i+b*40)*4.2,x=Math.cos(a)*r,u=sin(a)*r;c.moveTo(x+z,u);c.arc(x,u,z,0,PI*2)}},['#fff','#ffc4ee','#9fe8ff'][b])},1,.8);blob(()=>{for(let i=0;i<34;i++){const x=(azar(i)-.5)*Wb*2.3,u=-Hb*azar(i+20),z=(1+azar(i+5)*2)*(.5+.5*Math.abs(sin(T*2+i)));c.moveTo(x+z,u);c.arc(x,u,Math.max(.1,z),0,PI*2)}},'#fff')})},
  hombros(g,Wb,Hb){for(const s of[-1,1])for(let i=0;i<3;i++)at(s*(Wb*.84+i*19),-Hb*.9-i*7+sin(T*2.2+i+s)*5,s*(.3+i*.3),()=>form(()=>{c.moveTo(0,-54+i*8);c.lineTo(15,-8);c.lineTo(0,26);c.lineTo(-15,-8);c.closePath()},`hsl(${(T*30+i*50+(s>0?120:0))%360} 90% 78%)`,()=>blob(()=>c.rect(s>0?1:-20,-70,20,110),'#05030f33'),3.2))},
  joya(){at(0,12,0,()=>{const r=20+sin(T*5)*3+P.pod*14;for(let i=0;i<3;i++)line(()=>el(0,0,46+i*4,15,T*.8+i*PI/3),3.4,`hsl(${(T*40+i*110)%360} 95% 76%)`);blob(()=>el(0,0,r*3,r*3),luz(r*3,'#fff','rgba(255,255,255,0)'));blob(()=>el(0,0,r,r),'#fff')})},
  cabeza(){/* astas: el árbol del que brotó todo */for(const s of[-1,1]){const w=sin(T*1.6+s)*4,d=()=>{c.moveTo(s*40,-72);c.bezierCurveTo(s*56,-130,s*110,-130,s*118+w,-214);c.moveTo(s*66,-118);c.quadraticCurveTo(s*122,-112,s*152+w,-154);c.moveTo(s*96,-150);c.quadraticCurveTo(s*78,-184,s*74+w,-218);c.moveTo(s*126,-134);c.quadraticCurveTo(s*146,-122,s*172+w,-124)};line(d,14);line(d,8,'#ffe9a8');line(d,3,'#fff');
    for(const[x,y,i]of[[118,-216,0],[154,-156,1],[74,-220,2],[174,-124,3]])at(s*x+w,y,0,()=>{const f=`hsl(${(T*30+i*70+(s>0?35:0))%360} 95% 76%)`;blob(()=>el(0,0,24,24),luz(24,f,'rgba(255,255,255,0)'));estrella(0,0,12+sin(T*4+i)*2,'#fff',T+i)})}
   /* corona de siete luces */for(let i=-3;i<4;i++){const y=-116-(9-i*i)*3.4+sin(T*2.4+i)*5-P.pod*12;at(i*25,y,i*.12,()=>form(()=>{const h=i?22:38;c.moveTo(0,-h);c.lineTo(10,0);c.lineTo(0,h*.6);c.lineTo(-10,0);c.closePath()},`hsl(${(i+3)*51+T*20} 95% 78%)`,()=>blob(()=>c.rect(0,-60,20,90),'#05030f33'),3))}
   form(()=>{c.moveTo(0,-88);c.bezierCurveTo(26,-72,26,-46,0,-30);c.bezierCurveTo(-26,-46,-26,-72,0,-88)},'#fff',()=>{blob(()=>el(0,-59,11,17),`hsl(${T*40%360} 90% 60%)`);blob(()=>el(0,-59,4,11),'#05030f')},3.4);
   if(P.sleep<.5&&P.happy<.5&&P.uf<.5&&P.eye>.4)for(const s of[-1,1]){const x=s*45+P.lx*5,y=2+P.ly*4;blob(()=>el(x,y,34,34),luz(34,'rgba(255,255,255,.95)','rgba(255,255,255,0)',x,y));blob(()=>el(x,y,13,16*P.eye),'#fff');blob(()=>el(x,y,6,10*P.eye),`hsl(${T*40%360} 90% 60%)`)}
   blob(()=>{for(let i=0;i<9;i++)for(const s of[-1,1]){const x=s*(64+azar(i)*36),y=20+azar(i+4)*40,z=1.2+azar(i+7)*2;c.moveTo(x+z,y);c.arc(x,y,z,0,PI*2)}},'#fff')},
  frente(g,Wb,Hb){FORMAS.origen.memorias(Hb,true);for(let i=0;i<18;i++){const q=(T*(.14+azar(i)*.16)+azar(i+3))%1,a=i*2.4+q*2,r=60+q*300;c.globalAlpha=sin(q*PI);estrella(Math.cos(a)*r,-Hb*.62+sin(a)*r*.9,4+azar(i)*10,`hsl(${(i*47+T*30)%360} 95% 84%)`,T+i);c.globalAlpha=1}
   if(P.pod>.1){for(let i=0;i<5;i++){const q=(T*.9+i/5)%1;c.globalAlpha=(1-q)*P.pod;line(()=>el(0,-Hb*.5,40+q*420,30+q*330),20*(1-q)+2,`hsl(${(i*72+T*60)%360} 95% 76%)`);c.globalAlpha=1}}}}});

/* ---------- movimiento especial de cada una: cambia la pose (z) y devuelve qué tan rápido responde ---------- */
Object.assign(DUR,{tajo:2.6,decreto:3,pulso:2.8,nado:3.2,marea:3.2,llamarada:3.2,pausa:3.4,bendicion:3.6,bigbang:4});
const MOVES={
 tajo(z,p,t,a,dt){const b=(t*1.1|0)%2?1:-1;z.aR=1.9+sin(t*7)*.6;z.aL=.9;z.tilt=b*.07;z.headY=4;z.sq=p<.2?.06:0;z.mouth=p>.2&&p<.75?.4:0;z.jump=p>.2&&p<.8?Math.abs(sin(t*3.4))*24:0;if(R()<dt*10)puffOf('spark',(R()-.5)*380,-240,1);return 20},
 decreto(z,p,t,a,dt){z.aR=2.35;z.aL=.7+sin(t*3)*.1;z.headY=-8*z.pod;z.jump=z.pod*16;z.mouth=p>.25&&p<.7?.5:0;z.tilt=-.04;if(R()<dt*12)puffOf('spark',(R()-.5)*420,-40,1);return 12},
 pulso(z,p,t,a,dt){const k=(t*8|0)%4;z.aL=[.4,1.6,2.2,1][k];z.aR=[2.2,1,.4,1.6][k];z.tilt=[-.09,.09,-.05,.05][k];z.jump=k%2?16:0;z.happy=1;z.mouth=.3;return 34},
 nado(z,p,t,a,dt){z.jump=z.pod*(50+sin(t*3.4)*18);z.roll=sin(t*2.4)*.16*z.pod;z.tilt=sin(t*2.4-.6)*.16;z.aL=1.3+sin(t*3.4)*.6;z.aR=1.3+sin(t*3.4+1.4)*.6;z.happy=p>.5?1:0;z.mouth=.35;return 13},
 marea(z,p,t,a,dt){z.jump=z.pod*(40+sin(t*4)*10);z.aL=z.aR=2.2+sin(t*4)*.16;z.mouth=.45*z.pod;z.headY=-6;z.ear=-.2+sin(t*5)*.08;if(R()<dt*8)parts.push({k:'bub',x:(R()-.5)*420,y:0,vx:0,vy:-190,l:0,m:2.4,r:9+R()*18});return 13},
 llamarada(z,p,t,a,dt){z.jump=z.pod*(54+sin(t*8)*9);z.aL=z.aR=1.6+sin(t*8)*.4;z.ear=sin(t*8)*.2;z.mouth=p>.2&&p<.8?.7:.1;z.happy=p>.8?1:0;if(R()<dt*16)puffOf('spark',(R()-.5)*420,-120,1);return 18},
 pausa(z,p,t){const q=p>.3&&p<.75;if(q){Object.assign(z,{aL:.5,aR:2.4,hL:0,hR:0,ear:0,tilt:.05,sq:0,eye:1,mouth:0,jump:18});return 9}z.aR=2.4;z.jump=z.pod*18;z.tilt=.05;z.happy=p>.8?1:0;return 11},
 bendicion(z,p,t,a,dt){z.jump=z.pod*(58+sin(t*2.6)*10);z.aL=z.aR=1.5+sin(t*2.6)*.18;z.eye=p>.15&&p<.55?.04:1;z.happy=p>.6?1:0;z.mouth=p>.55?.45:.12;z.ear=-.24+sin(t*3)*.05;if(R()<dt*12)puffOf('spark',(R()-.5)*480,-380,1);return 10},
 bigbang(z,p,t,a,dt){if(p<.3){const q=p/.3;z.gL=z.gR=1;z.sq=.09*q;z.headY=16*q;z.eye=.04;z.jump=20*q;return 11}z.jump=z.pod*(66+sin(t*3)*8);z.aL=z.aR=2.1+sin(t*3)*.12;z.sq=p<.38?-.08:0;z.mouth=p<.7?.7:.3;z.happy=p>.7?1:0;z.ear=-.28;if(R()<dt*22)puffOf('spark',(R()-.5)*520,-220,1);return 16}};

/* ===== transformaciones.js ===== */
/* Escenas de evolución de las fases de fases.js. Misma regla que evolucion.js: p va de 0 a 1, Menki cambia en p = .5,
   fr = false es lo que va detrás de él y fr = true lo que va delante. Cada fase tiene D (segundos), escena y pose.
   Sus sonidos se llaman igual que la fase: samu0 es la carga y samu1 el estallido (voces.js). */
/* el destello llega de golpe, para no arruinar la oscuridad de antes, y se va despacio */
const fogonazo=(p,w,f='#fff')=>todo(f,(p<.5?1-(.5-p)/.006:1-(p-.5)/w)*1.7);
const tiembla=s=>{if(!calm&&s>0)c.translate((R()-.5)*s,(R()-.5)*s)};
const todo=(f,a=1)=>{if(a<=0)return;c.globalAlpha=Math.min(1,a);blob(()=>c.rect(-W/K,-1300,W/K*2,1800),f);c.globalAlpha=1};
const cieloE=(a,b,k=1)=>{const g=c.createLinearGradient(0,-altoV(),0,60);g.addColorStop(0,a);g.addColorStop(1,b);todo(g,k)};
const estrellasE=(n,v,f='#fff')=>blob(()=>{for(let i=0;i<n;i++){const x=(azar(i+60)-.5)*W/K,u=-azar(i+90)*altoV()*1.02+60,z=(1+azar(i+7)*2.4)*(.6+.4*sin(T*3+i))*v;c.moveTo(x+z,u);c.arc(x,u,Math.max(.1,z),0,PI*2)}},f);
const tramo=(p,a,b)=>clamp((p-a)/(b-a),0,1),entra=(p,a,b)=>suave(tramo(p,a,b)),salida=(p,q=.08)=>suave((1-p)/q);
const chorro=(p,n,f,y=-250,r0=620,z=1)=>{if(p<=.5)return;const q=1-(1-tramo(p,.5,.86))**2.4;for(let i=0;i<n;i++){const a=i*2.4+azar(i),r=q*(r0*.4+azar(i)*r0);c.globalAlpha=1-q;f(i,Math.cos(a)*r,y+sin(a)*r,a,z*(1+azar(i+3)))}c.globalAlpha=1};
/* las cabezas de las fases que ya vivió, para las escenas que las recuerdan */
const recuerdoE=(i,x,y,k,a=1)=>{const s=STAGES[i];if(!s?.forma||k<=.01)return;const S=P.sleep,P0={...P};Object.assign(P,POSE,{happy:1});c.globalAlpha=a;at(x,y,0,()=>conForma({forma:s.forma},()=>{const g={hr:1,wing:.6,nf:3};ear(-1,g);ear(1,g);head(g);FORMAS[s.forma].cabeza()}),k);c.globalAlpha=1;Object.assign(P,P0);P.sleep=S};

const TRANS={
 /* ---------- Samurái: pétalos, silencio, un solo corte que parte la pantalla en dos ---------- */
 samu:{D:6.8,pose(a,p,t,z,una){una(1,.01,'samu0');if(p<.5){const q=entra(p,.04,.3);z.headY=20*q;z.sq=.07*q;z.aR=-.25;z.aL=.9*q;z.gL=q*.8;z.eye=.05;z.ear=.5*q;z.lx=0}else{const k=p<.62;z.aR=k?2.5:1.9;z.aL=k?1.2:.6;z.tilt=k?-.12:0;z.sq=k?-.05:0;z.mouth=k?.7:.1;z.eye=1;z.pod=1;z.ear=-.2}},
  escena(p,fr){const an=W/K,al=altoV(),v=suave(p/.08)*salida(p);
   if(!fr){cieloE('#12040f','#5a1230',v);const r=190+entra(p,0,.5)*60;c.globalAlpha=v;blob(()=>el(0,-300,r*1.7,r*1.7),luz(r*1.7,'rgba(255,90,120,.7)','rgba(255,60,90,0)',0,-300));blob(()=>el(0,-300,r,r),p<.5?'#ff4a63':'#ffe9ee');
    /* torii y colinas */blob(()=>{c.moveTo(-an,-30);c.quadraticCurveTo(-an*.3,-110,0,-44);c.quadraticCurveTo(an*.3,-120,an,-30);c.lineTo(an,200);c.lineTo(-an,200)},'#2a0a1c');for(const s of[-1,1])blob(()=>{c.moveTo(s*150,-6);c.lineTo(s*176,-6);c.lineTo(s*166,-330);c.lineTo(s*144,-330)},'#7a1226');blob(()=>c.rect(-196,-290,392,18),'#7a1226');blob(()=>{c.moveTo(-232,-372);c.quadraticCurveTo(0,-336,232,-372);c.lineTo(222,-334);c.quadraticCurveTo(0,-306,-222,-334)},'#a01a30');c.globalAlpha=1;return}
   const w=p<.36?1:p<.5?.0:1;for(let i=0;i<34*w;i++){const q=(T*(.2+azar(i)*.16)+azar(i+4))%1,x=((azar(i+7)-.5)+q*.4-.2)*an*1.1,k=p<.5?1+entra(p,.1,.36)*2:1;c.globalAlpha=v*sin(q*PI);petalo(x+sin(T*2*k+i)*30,-al+q*al*1.1,8+azar(i)*9,T*2*k+i,i%3?'#ffb3c9':'#ff7fa5')}c.globalAlpha=1;
   /* el corte */const q=entra(p,.34,.4),L=an+900,hoja=(s,d)=>at(d*s*.42,d*s,-.4,()=>blob(()=>c.rect(-L,s>0?0:-1500,L*2,1500),'#07020a'));
   if(p>.34&&p<.5)todo('#07020a',q);if(p>.44&&p<.5){const k=tramo(p,.44,.475);at(0,-240,-.4,()=>{doble(()=>{c.moveTo(-L,0);c.lineTo(-L+L*2*k,0)},9,'#ff8fb0');blob(()=>el(-L+L*2*k,0,60,9),'#fff')})}
   if(p>=.5&&p<.66){const e=tramo(p,.5,.66)**1.7*900;at(0,-240,0,()=>{hoja(-1,e);hoja(1,e)});at(0,-240,-.4,()=>{c.globalAlpha=1-tramo(p,.5,.62);blob(()=>c.rect(-L,-e*.95-8,L*2,16),'#fff');blob(()=>c.rect(-L,e*.95-8,L*2,16),'#fff');c.globalAlpha=1})}
   fogonazo(p,.02,'#ffe3ec');chorro(p,38,(i,x,y,a,z)=>petalo(x,y,12*z,T*5+i,i%3?'#ff9dbb':'#fff'));
   if(p>.6){const k=entra(p,.6,.66)*salida(p);c.globalAlpha=k*.95;at(Math.min(an*.36,250),-al+210,.12,()=>{form(()=>c.roundRect(-44,-44,88,88,12),'#c4203a',0,4);letra('侍',0,4,66,'#fff3df')},1+(1-k)*2);c.globalAlpha=1;letrero('SAMURÁI SAKURA',k,arribaE(),50,'#8a1f3a','#fff0f4')}}},

 /* ---------- Faraón: la pirámide sale de la arena, el sarcófago se cierra, y el sol entra por la punta ---------- */
 faraon:{D:8.2,pose(a,p,t,z,una){una(1,.01,'faraon0');if(p<.5){const q=entra(p,.06,.3);z.gL=z.gR=0;z.aL=z.aR=-.1;z.mL=0;z.eye=.04;z.tilt=0;z.sq=p>.4?sin(t*50)*.012:0;z.jump=q*24;z.ear=.9*q}else{z.jump=44*(1-entra(p,.72,.92));z.aR=2.3;z.aL=1.1;z.eye=1;z.pod=1;z.mouth=p<.68?.6:.1;z.headY=-6;z.ear=-.2}},
  escena(p,fr){const an=W/K,al=altoV(),v=suave(p/.08)*salida(p),q=entra(p,.04,.34);
   if(!fr){tiembla(p<.34?6*q*(1-q)*4:p<.5?10*tramo(p,.4,.5):0);if(p<.5){cieloE('#080a2a','#5a3a6a',v);c.globalAlpha=v;estrellasE(60,1);c.globalAlpha=1}else cieloE('#ff9a2e','#fff0b0',v);c.globalAlpha=v;
    if(p>.5){const r=300;blob(()=>el(0,-360,r*1.6,r*1.6),luz(r*1.6,'#fff','rgba(255,220,110,0)',0,-360));gira(solFaraon(),0,-360,T*.12,900,1)}
    /* pirámide */const y=(1-q)*520;form(()=>{c.moveTo(0,-520+y);c.lineTo(430,30+y);c.lineTo(-430,30+y);c.closePath()},p<.5?'#a8763a':'#ffcf5a',()=>{blob(()=>{c.moveTo(0,-520+y);c.lineTo(430,40+y);c.lineTo(70,40+y)},p<.5?'#6e4a26':'#d9952e');for(let i=1;i<9;i++)line(()=>{c.moveTo(-500,-520+y+i*62);c.lineTo(500,-520+y+i*62)},3,'#4a2f1455')},5);blob(()=>{c.moveTo(0,-524+y);c.lineTo(58,-446+y);c.lineTo(-58,-446+y)},p>.36?'#fff6c4':'#ffcf5a');
    if(p>.36){const k=entra(p,.36,.48);blob(()=>{c.moveTo(-8,-al-60);c.lineTo(8,-al-60);c.lineTo(90*k+6,10);c.lineTo(-90*k-6,10)},`rgba(255,244,190,${.85*k})`)}
    blob(()=>{c.moveTo(-an,-20);c.quadraticCurveTo(-an*.4,-64,0,-14);c.quadraticCurveTo(an*.4,-70,an,-20);c.lineTo(an,260);c.lineTo(-an,260)},p<.5?'#8a5a34':'#f0b550');c.globalAlpha=1;return}
   /* jeroglíficos que giran */if(p>.06&&p<.72){const k=entra(p,.06,.16)*(1-entra(p,.62,.72));for(let i=0;i<12;i++){const a=T*(p<.5?1+q*2:.8)+i*PI/6,r=p<.5?300-q*70:230+tramo(p,.5,.72)*260;at(Math.cos(a)*r,-230+sin(a)*r*.62,0,()=>{c.globalAlpha=k;const d=[()=>{c.moveTo(0,0);c.lineTo(0,22);c.moveTo(-11,6);c.lineTo(11,6);c.ellipse(0,-10,8,11,0,PI/2,PI*2.5)},()=>{c.moveTo(-18,0);c.quadraticCurveTo(0,-17,18,0);c.quadraticCurveTo(0,13,-18,0);c.moveTo(4,-2);c.arc(0,-2,4,0,PI*2);c.moveTo(2,8);c.lineTo(6,20)},()=>{for(let j=0;j<6;j++)c[j?'lineTo':'moveTo'](-20+j*8,j%2?6:-6)}][i%3];line(d,10,'#3a2408');line(d,5,'#ffe08a')},1.25);c.globalAlpha=1}}
   /* sarcófago */if(p>.14&&p<.64){const e=p<.5?(1-entra(p,.16,.34))*(an*.62+120):tramo(p,.5,.62)**2*(an*.62+300);for(const s of[-1,1]){c.save();c.translate(s*e,p>.5?-e*.12:0);c.rotate(p>.5?s*e*.0006:0);path(()=>c.rect(s>0?0:-300,-600,300,700));c.clip();
     form(()=>{c.moveTo(-64,14);c.lineTo(-120,-170);c.quadraticCurveTo(-146,-268,-104,-300);c.quadraticCurveTo(-116,-430,0,-438);c.quadraticCurveTo(116,-430,104,-300);c.quadraticCurveTo(146,-268,120,-170);c.lineTo(64,14);c.closePath()},'#ffcf4a',()=>{for(let i=0;i<9;i++)blob(()=>c.rect(-160,-176+i*22,320,10),['#1f7fb8','#12857e','#c9473c'][i%3]);for(let i=-5;i<6;i++)line(()=>{c.moveTo(i*9,-440);c.lineTo(i*26,-268)},11,'#1f7fb8');form(()=>el(0,-346,62,58),'#ffe08a',0,4);for(const k of[-1,1]){line(()=>{c.moveTo(k*10,-352);c.quadraticCurveTo(k*26,-366,k*46,-350)},7,'#12405e');trazo(()=>{c.moveTo(k*92,-214);c.lineTo(-k*46,-262)},17,'#ffe08a')}line(()=>{c.moveTo(-16,-318);c.quadraticCurveTo(0,-310,16,-318)},5)},6);line(()=>{c.moveTo(0,-438);c.lineTo(0,14)},6);c.restore()}
    if(p>.36&&p<.5){const k=tramo(p,.36,.5);doble(()=>{c.moveTo(0,-438);c.lineTo(0,14)},8+k*26+(chispa(2,20)-.5)*8,'#fff0a8')}}
   fogonazo(p,.05,'#fff3c4');ondasE(p,['#ffcf4a','#5fe0d0','#fff'],4);chorro(p,34,(i,x,y,a,z)=>blob(()=>el(x,y,5*z,5*z),i%3?'#ffe08a':'#fff'));
   if(p>.62)letrero('FARAÓN DORADO',entra(p,.62,.68)*salida(p),arribaE(),52,'#7a4a12','#fff0b8')}},

 /* ---------- Cíber: se carga, falla, se apaga todo... y arranca una ciudad entera ---------- */
 ciber:{D:8.4,pose(a,p,t,z,una){una(1,.01,'ciber0');if(p<.5){const g=p>.37&&p<.46;z.eye=p>.46?.04:1;z.aL=z.aR=.9;z.jump=20;z.tilt=g?(chispa(3,16)-.5)*.4:0;z.roll=g?(chispa(4,16)-.5)*.2:0;z.sq=g?(chispa(5,16)-.5)*.3:0;z.mouth=g?.8:.1;z.ear=(paso(8)%2)*.2}else{const k=(t*7|0)%4;z.pod=1;z.jump=p<.8?[0,26,0,26][k]:0;z.aL=[.4,1.8,2.2,1][k];z.aR=[2.2,1,.4,1.8][k];z.happy=1;z.mouth=.4;z.tilt=[-.1,.1,-.06,.06][k]}},
  escena(p,fr){const an=W/K,al=altoV(),v=suave(p/.05)*salida(p),err=p>.37&&p<.46;
   if(!fr){if(err)tiembla(16);if(p<.5)todo(err?'#2a0410':'#02040f',v);else cieloE('#1a0b4a','#ff4fa8',v);c.globalAlpha=v;
    if(p<.36)for(let i=0;i<26;i++){const x=-an*.5+i*an/25,n=azar(i)*9;for(let k=0;k<7;k++){const y=((T*(180+azar(i+3)*200)+n*90-k*24)%(al+160));c.globalAlpha=v*(1-k/7)*.9;letra(azar(i*7+k+paso(6))>.5?'1':'0',x,-al-30+y,20,k?'#1fd9a0':'#e0fff4')}}c.globalAlpha=v;
    if(p>.5){const q=entra(p,.5,.6),r=250*q;c.save();path(()=>el(0,-280,r,r));c.clip();const g=c.createLinearGradient(0,-530,0,-30);g.addColorStop(0,'#ffe14a');g.addColorStop(1,'#ff2fa0');blob(()=>c.rect(-300,-560,600,560),g);for(let i=0;i<9;i++)blob(()=>c.rect(-300,-270+((i+T*.7)%9)*30,600,4+i*2),'#7a1a9a');c.restore();
     /* ciudad que se levanta */for(let i=0;i<22;i++){const w=an/20,x=-an*.52+i*w*1.05,h=(90+azar(i)*260)*entra(p,.5+azar(i+4)*.06,.62+azar(i+4)*.06);if(Math.abs(x)<120)continue;form(()=>c.rect(x,-h-20,w,h+60),'#140a3a',()=>{for(let k=0;k<14;k++)for(let j=0;j<3;j++)if(azar(i*50+k*3+j)>.45)blob(()=>c.rect(x+6+j*w*.3,-h-8+k*22,w*.17,10),azar(i+k)>.5?'#22e6ff':'#ff7ad6')},3)}}
    /* rejilla del suelo */if(p<.36||p>.5){const f=p<.5?'#1f5fd0':'#22e6ff';line(()=>{for(let i=-14;i<15;i++){c.moveTo(i*26,-24);c.lineTo(i*150,220)}for(let i=0;i<9;i++){const q=((i+T*1.6)%9)/9,y=-24+q*q*240;c.moveTo(-an,y);c.lineTo(an,y)}},3,f)}c.globalAlpha=1;return}
   /* barra de carga */if(p>.03&&p<.46){const n=err?99:Math.min(99,Math.floor(100*tramo(p,.04,.36)**.8)),y=-al+Math.min(200,al*.33),w=Math.min(420,an*.8),k=suave((p-.03)/.03),dx=err?(chispa(1,18)-.5)*40:0;c.globalAlpha=k;at(dx,y,0,()=>{form(()=>c.roundRect(-w/2-14,-46,w+28,84,12),err?'#3a0614':'#07102e',0,4);doble(()=>c.roundRect(-w/2-14,-46,w+28,84,12),4,err?'#ff3355':'#22e6ff');letra(err?'ERROR: DEMASIADO PODER':`CARGANDO MENKI ${n}%`,0,-22,Math.min(26,w/15),err?'#ff7a90':'#9ff7ff');blob(()=>c.rect(-w/2,2,w,18),'#ffffff1c');for(let i=0;i<20;i++)if(i<n/5)blob(()=>c.rect(-w/2+i*w/20+2,4,w/20-4,14),err?'#ff3355':i%2?'#22e6ff':'#7ff3ff')});c.globalAlpha=1;
    /* escáner sobre Menki */if(!err){const u=-430+((T*.7)%1)*430;doble(()=>{c.moveTo(-190,u);c.lineTo(190,u)},7,'#22e6ff');blob(()=>c.rect(-190,u,380,60),'rgba(34,230,255,.14)')}}
   if(err)for(let i=0;i<16;i++)blob(()=>c.rect((chispa(i,14)-.5)*an,-chispa(i+20,14)*al,60+chispa(i+40,14)*260,4+chispa(i+60,14)*22),['#ff3355aa','#22e6ffaa','#ffffff88','#000'][i%4]);
   if(p>=.46&&p<.5){todo('#000');if(paso(6)%2)blob(()=>c.rect(-9,-250,18,30),'#22e6ff')}
   fogonazo(p,.035,'#d6fbff');if(p>.5)for(let i=0;i<5;i++){const q=tramo(p,.5+i*.025,.74+i*.025);if(q>0&&q<1){const r=q*640;c.globalAlpha=1-q;line(()=>{for(let k=0;k<6;k++)c.lineTo(sin(k*PI/3+i*.2)*r,-250-Math.cos(k*PI/3+i*.2)*r);c.closePath()},24*(1-q)+3,i%2?'#ff3dbb':'#22e6ff');c.globalAlpha=1}}
   chorro(p,36,(i,x,y,a,z)=>at(x,y,0,()=>blob(()=>c.rect(-6*z,-6*z,12*z,12*z),['#22e6ff','#ff3dbb','#ffe14a'][i%3])));
   if(p>.6){const k=entra(p,.6,.65)*salida(p),g=chispa(2,9)<.25?10:3;letrero('CÍBER NEÓN',k*.8,arribaE()+g,60,'#ff3dbb','#ff3dbb00');letrero('CÍBER NEÓN',k,arribaE(),60,'#0a0d28','#7ff3ff')}}},

 /* ---------- Jade: una carpa dorada sube la cascada; quien llega arriba se vuelve dragón ---------- */
 jade:{D:8.8,pose(a,p,t,z,una){una(1,.01,'jade0');if(p<.5){z.ly=-1+p;z.headY=-6;z.aL=z.aR=.5+p*2;z.jump=entra(p,.3,.48)*70;z.mouth=p>.3?.35:0;z.roll=entra(p,.36,.5)*sin(t*9)*.12}else{const q=1-entra(p,.74,.94);z.jump=100*q;z.pod=1;z.roll=sin(t*3)*.12*q;z.aL=1.6+sin(t*3)*.4;z.aR=1.6-sin(t*3)*.4;z.mouth=p<.66?.9:.2;z.happy=p>.72?1:0;z.eye=1}},
  vuelo(p,an){return i=>{const u=(p-i*.0065),a=u*17,k=entra(u,.36,.5),r=Math.min(an*.42,330)*(1.35-k*.55)+(p>.5?tramo(p,.8,1)*120:0),y=-250+sin(a*.5)*110-(1-entra(u,.3,.4))*500*(p<.5?1:0)-(p>.5?entra(u,.76,1)*620:0);return[Math.cos(a)*r,y+sin(a)*88]}},
  mitad(p,fr,an){if(p<.33||p>.985)return;const pt=TRANS.jade.vuelo(p,an);c.save();const front=i=>sin((p-i*.0065)*17)>0;for(let i=34;i>0;i--){if(front(i)!=fr)continue;const[x,y]=pt(i),r=40*(1-(i/34)**2*.82);if(i%3==0){const[u,w]=pt(i-1);at(x,y,Math.atan2(w-y,u-x),()=>blob(()=>{c.moveTo(-r*.5,-r*.7);c.lineTo(-r*.7,-r*1.7);c.lineTo(r*.5,-r*.7)},'#ff7a4a'))}blob(()=>el(x,y,r+3.4,r+3.4),C.ln);blob(()=>el(x,y,r,r),i%2?'#2f9a72':'#3fb086');blob(()=>el(x,y+r*.36,r*.62,r*.42),'#ffe9a0')}if(front(0)==fr){const[x,y]=pt(0),[u]=pt(1);at(x,y,0,()=>caraDragon('#48c294','#fff3c4',1,'#ffdf7a'),x>u?1.9:-1.9,1.9)}c.restore()},
  escena(p,fr){const an=W/K,al=altoV(),v=suave(p/.08)*salida(p),pre=p<.5;
   if(!fr){tiembla(p>.4&&p<.6?9:0);cieloE(pre?'#04231f':'#0f8f6b',pre?'#17614f':'#fff3b0',v);c.globalAlpha=v;
    if(!pre){blob(()=>el(0,-320,420,420),luz(420,'rgba(255,255,225,1)','rgba(160,255,200,0)',0,-320));for(let i=0;i<14;i++)at(0,-320,i*PI/7+T*.2,()=>blob(()=>{c.moveTo(0,0);c.lineTo(-54,-900);c.lineTo(54,-900)},'rgba(255,255,230,.3)'))}
    /* montañas y cascada */for(const s of[-1,1])blob(()=>{c.moveTo(s*110,40);c.bezierCurveTo(s*120,-220,s*150,-360,s*128,-al-40);c.lineTo(s*an,-al-40);c.lineTo(s*an,40)},pre?'#0a3a32':'#2f9a72');if(pre||p<.7){c.globalAlpha=v*(pre?1:1-tramo(p,.5,.7));blob(()=>c.rect(-128,-al-40,256,al+80),'#6fd6d0');blob(()=>{for(let i=0;i<22;i++){const x=-122+azar(i)*236,h=60+azar(i+5)*150,y=((T*(420+azar(i+3)*260)+azar(i+8)*900)%(al+240));c.rect(x,-al-160+y,4+azar(i)*9,h)}},'#eafffb');c.globalAlpha=v}
    for(let i=0;i<9;i++){const x=(i-4)*an*.13+sin(T+i)*12;at(x,14+sin(T*2+i)*5,0,()=>bolitas([[-34,6,26],[0,-8,34],[32,4,27]],'#f4fffb','#bfe8dc','#4fa891'),1.1)}
    /* la carpa */if(p>.05&&p<.37){const q=entra(p,.05,.35),x=sin(q*15)*86*(1-q*.4),y=20-q*(al+30),d=Math.cos(q*15);at(x,y,d*.6-PI/2,()=>{blob(()=>el(0,0,90,60),luz(90,'rgba(255,230,120,.9)','rgba(255,200,60,0)'));form(()=>{c.moveTo(46,0);c.quadraticCurveTo(14,-32,-30,-7);c.quadraticCurveTo(-56,-30+sin(T*16)*14,-82,-22+sin(T*16)*18);c.quadraticCurveTo(-64,0,-82,22+sin(T*16)*18);c.quadraticCurveTo(-56,26+sin(T*16)*14,-30,7);c.quadraticCurveTo(14,32,46,0)},'#ffc23d',()=>{blob(()=>el(4,-10,17,12),'#ff6a2e');blob(()=>el(-22,6,13,9),'#fff')},4);blob(()=>el(30,-6,4,4),C.ln)},1.15)}
    if(p>.33&&p<.38){const k=1-Math.abs(p-.355)/.025;blob(()=>el(0,-al+20,300*k,300*k),luz(300*k+1,'#fff','rgba(255,240,150,0)',0,-al+20))}c.globalAlpha=v;TRANS.jade.mitad(p,false,an);c.globalAlpha=1;return}
   c.globalAlpha=v;TRANS.jade.mitad(p,true,an);c.globalAlpha=1;if(pre&&p>.2)for(let i=0;i<4;i++)if(chispa(i+30,9)<p*.7){const x=(chispa(i+50,9)-.5)*an;rayo(x,-al,x+(chispa(i,9)-.5)*160,-al*.3,i*20,'#a8ffd0')}
   blob(()=>{for(let i=0;i<26;i++){const q=(T*(1+azar(i))+azar(i+3))%1,x=(azar(i+6)-.5)*300*(1+q),z=(2+azar(i)*5)*(1-q);c.moveTo(x+z,-sin(q*PI)*120);c.arc(x,-sin(q*PI)*120,z,0,PI*2)}},`rgba(234,255,251,${pre?.9*v:0})`);
   fogonazo(p,.06,'#f0ffe4');ondasE(p,['#ffdf7a','#8ff0bd','#fff'],4);chorro(p,34,(i,x,y,a,z)=>at(x,y,a+T*3,()=>blob(()=>{c.moveTo(0,-14*z);c.quadraticCurveTo(9*z,0,0,14*z);c.quadraticCurveTo(-9*z,0,0,-14*z)},i%2?'#8ff0bd':'#ffe9a0')));
   if(p>.64)letrero('DRAGÓN DE JADE',entra(p,.64,.7)*salida(p),arribaE(),52,'#0d4a39','#fff6cf')}},

 /* ---------- Rey Abisal: el agua sube, baja once mil metros, y algo enorme abre un ojo ---------- */
 abisal:{D:9.6,pose(a,p,t,z,una){una(1,.01,'abisal0');if(p<.5){z.jump=60+sin(t*1.4)*12;z.roll=sin(t*.9)*.16;z.aL=z.aR=1.1+sin(t*1.4)*.25;z.ear=.3+sin(t*1.3)*.2;z.eye=p>.32?1:.04;z.puff=1.3*entra(p,.05,.2);z.lx=0;z.ly=-.4;z.mouth=p>.4?.5:0;z.tilt=p>.36?sin(t*44)*.03:0}else{const q=1-entra(p,.76,.95);z.jump=30+90*q;z.aL=z.aR=2.3+sin(t*2)*.12;z.pod=1;z.eye=1;z.mouth=p<.68?.9:.15;z.headY=-9;z.ear=-.25+sin(t*4)*.06}},
  ojo(p,al){const q=entra(p,.27,.33)*(1-entra(p,.455,.47)),y=-330,w=Math.min(W/K*.46,360);if(q<=0)return;const k=(T%2.6<.12?.2:1)*q;form(()=>{c.moveTo(-w,y);c.quadraticCurveTo(0,y-210*k,w,y);c.quadraticCurveTo(0,y+210*k,-w,y)},'#c8f05a',()=>{blob(()=>el(0,y,130,130),luz(130,'#fff7b0','#4fa81f',0,y));blob(()=>el(P.lx*10,y,26-tramo(p,.36,.46)*14,112),'#03101a');blob(()=>el(-44,y-44,20,14,-.5),'#ffffffcc');line(()=>{for(let i=0;i<18;i++){const a=i*PI/9;c.moveTo(Math.cos(a)*60,y+sin(a)*60);c.lineTo(Math.cos(a)*118,y+sin(a)*118)}},3,'#2f6a1577')},9)},
  escena(p,fr){const an=W/K,al=altoV(),v=suave(p/.05)*salida(p),h=entra(p,.02,.14),d=tramo(p,.1,.4),pre=p<.5;
   if(!fr){tiembla(p>.36&&p<.47?8:p>.5&&p<.62?12:0);if(pre){todo(mezcla('#1f9fd0','#020812',d),h);c.globalAlpha=(1-d)*h;for(let i=0;i<6;i++)blob(()=>{const x=(i-2.5)*an*.17;c.moveTo(x-20,-al-20);c.lineTo(x+30,-al-20);c.lineTo(x+140+sin(T+i)*40,320);c.lineTo(x-50+sin(T+i)*40,320)},'rgba(220,255,255,.3)');c.globalAlpha=1;TRANS.abisal.ojo(p,al);
     /* tentáculos */if(p>.33)for(const s of[-1,1])for(let i=0;i<3;i++){const q=entra(p,.33+i*.02,.46+i*.01),x0=s*(an*.5-i*60);for(const[m,f]of[[1,'#02060f'],[.8,'#123a5e']])for(let k=0;k<18;k++){const u=k/17*q,x=x0-s*u*(an*.3-i*34)+sin(T*2+u*7+i)*22,y=70-u*(330+i*110);blob(()=>el(x,y,(44-k*2.1)*m,(44-k*2.1)*m),f)}}}
    else{cieloE('#062a5a','#0fb0b8',v);c.globalAlpha=v;blob(()=>el(0,-280,460,460),luz(460,'rgba(150,255,250,.95)','rgba(20,120,190,0)',0,-280));for(let i=0;i<9;i++)FORMAS.abisal.medusa((azar(i)-.5)*an*.94,-al*(.25+azar(i+3)*.7)+60,.6+azar(i+5)*.7,i);
     /* dos trombas de agua */for(const s of[-1,1]){const q=entra(p,.5,.6)*(1-entra(p,.84,.96));for(let i=0;i<16;i++)line(()=>el(s*Math.min(an*.36,280)+sin(T*4+i*.5)*16,30-i*al/15*q,30+i*7,10+i*1.6,0),9,i%2?'#7ff5ff':'#eafffb')}
     /* ballena de luz */{const q=tramo(p,.56,.98),x=-an*.7+q*an*1.4;at(x,-al*.74+sin(T)*16,-.06,()=>{c.globalAlpha=v*.6;blob(()=>{c.moveTo(130,0);c.bezierCurveTo(110,-66,-30,-70,-120,-14);c.lineTo(-176,-48);c.lineTo(-160,-6);c.lineTo(-182,30);c.lineTo(-118,8);c.bezierCurveTo(-30,60,100,50,130,0)},'#c4fff8');blob(()=>el(88,-6,5,5),'#062a5a')},1.1)}c.globalAlpha=1}return}
   if(pre){/* la superficie sube */if(h<1){const y=60-h*(al+120);doble(()=>{for(let i=0;i<=30;i++)c.lineTo(-an*.55+i*an*.037,y+sin(i*.7+T*5)*14)},14,'#7fe6ff');blob(()=>{for(let i=0;i<=30;i++)c.lineTo(-an*.55+i*an*.037,y+sin(i*.7+T*5)*14);c.lineTo(an,300);c.lineTo(-an,300)},'rgba(40,160,220,.35)')}
    for(let i=0;i<22;i++){const q=(T*(.5+azar(i)*.5)+azar(i+3))%1,r=4+azar(i)*13;c.globalAlpha=h*(1-d*.7);line(()=>el((azar(i+6)-.5)*an,40-q*al*1.1,r,r),3,'#d6ffff')}c.globalAlpha=1;
    /* profundímetro */if(p>.1&&p<.455){const m=Math.round(10994*suave(d));c.globalAlpha=suave((p-.1)/.03);letrero(`${m.toLocaleString('es')} m`,1,arribaE()+6,44,m>6000?'#ff5a6a':'#eafffb','#04142c');const w=Math.min(an*.6,360);blob(()=>c.roundRect(-w/2,arribaE()+22,w,9,5),'#ffffff33');blob(()=>c.roundRect(-w/2,arribaE()+22,w*suave(d),9,5),'#4ff5ff');c.globalAlpha=1}
    /* luz de sonar */if(p>.16&&p<.45){const q=(T*.62)%1;c.globalAlpha=(1-q)*.8;line(()=>el(0,-250,q*430,q*430),5,'#4ff5ff');c.globalAlpha=1}if(p>=.455)todo('#01040a',tramo(p,.455,.47))}
   if(p>.475&&p<.5){const q=tramo(p,.475,.5);blob(()=>el(0,-280,8+q*60,8+q*60),luz(9+q*60,'#fff','rgba(79,245,255,0)',0,-280))}
   fogonazo(p,.06,'#d6ffff');ondasE(p,['#4ff5e2','#fff','#ff8fc4','#7fb8ff'],5);
   chorro(p,44,(i,x,y,a,z)=>{line(()=>el(x,y,9*z,9*z),3.4,'#c4fff8');blob(()=>el(x-3*z,y-3*z,2*z,2*z),'#fff')});
   if(p>.64)letrero('REY ABISAL',entra(p,.64,.7)*salida(p),arribaE(),62,'#063a5e','#d6fffb')}},

 /* ---------- Fénix: arde hasta no quedar nada. Una brasa. Un latido. Y vuelve ---------- */
 fenix:{D:10,pose(a,p,t,z,una){una(1,.01,'fenix0');if(p<.5){const q=entra(p,.02,.22);a.esc=1-entra(p,.22,.31);z.aL=z.aR=.4+q*.9;z.headY=-8*q;z.mouth=.25;z.eye=q>.6?.04:1;z.sad=p<.12?1:0;z.sq=sin(t*30)*.012*q;z.ear=.4-q*.5}else{const q=1-entra(p,.76,.95);a.esc=.3+.7*entra(p,.5,.56);z.jump=130*q;z.aL=z.aR=1.7+sin(t*7)*.3;z.ear=sin(t*7)*.22-.1;z.pod=1;z.eye=1;z.mouth=p<.7?.9:.3;z.happy=p>.72?1:0;z.headY=-9}},
  escena(p,fr){const an=W/K,al=altoV(),v=suave(p/.06)*salida(p),pre=p<.5,cen=p>.3&&p<.5,q=entra(p,.02,.24);
   if(!fr){tiembla(p>.5&&p<.64?13:p<.28?q*4:0);if(pre)todo(cen?'#0c0606':mezcla('#3a1410','#160606',tramo(p,.2,.32)),v);else cieloE('#ff5a1a','#ffe9a0',v);c.globalAlpha=v;
    if(p<.33){const h=470*q*(1-tramo(p,.26,.33));if(h>5){llama(250*q,h,luz(h,'rgba(255,190,50,.95)','rgba(220,40,10,.2)',0,-h*.35),3);llama(170*q,h*.82,luz(h*.8,'rgba(255,250,200,.95)','rgba(255,150,40,.4)',0,-h*.3),60)}}
    if(!pre){const k=1-(1-tramo(p,.5,.6))**3,f=1-entra(p,.86,1);blob(()=>el(0,-300,520,520),luz(520,'#fff','rgba(255,190,60,0)',0,-300));gira(solCiel(),0,-300,T*.3,1300,.8);
     /* alas que llenan la pantalla */for(const s of[-1,1])at(s*30,-210,0,()=>{for(let i=9;i--;)at(0,i*5,.2+i*.2*k+sin(T*3-i*.3)*.1,()=>FORMAS.fenix.ala((560-i*34)*k*f+20,i,9),1.3,1)},s,1)}c.globalAlpha=1;return}
   if(p<.33){const h=300*q*(1-tramo(p,.27,.33));for(let i=0;i<9;i++){const x=(i-4)*46;if(h>5)blob(()=>{c.moveTo(x-30,12);c.quadraticCurveTo(x-26,-h*.4,x+(chispa(i)-.5)*30,-h*(.5+chispa(i+9)*.6));c.quadraticCurveTo(x+26,-h*.4,x+30,12)},i%2?'rgba(255,122,31,.85)':'rgba(255,210,90,.85)')}}
   /* cenizas */if(p>.24&&p<.56){const k=entra(p,.24,.32)*(1-entra(p,.5,.54));c.globalAlpha=k;form(()=>{c.moveTo(-110,8);c.quadraticCurveTo(-70,-16,-36,-34);c.quadraticCurveTo(0,-56,34,-32);c.quadraticCurveTo(74,-14,112,8);c.closePath()},'#4a4246',()=>{for(let i=0;i<26;i++)blob(()=>el((azar(i)-.5)*200,-azar(i+4)*38,3+azar(i)*5,2),i%2?'#6b6166':'#332c30')},4);
     const l=Math.max(0,sin(T*4.4))**8,r=14+tramo(p,.42,.5)*46+l*18;blob(()=>el(0,-26,r*2.6,r*2.6),luz(r*2.6,`rgba(255,150,50,${.55+l*.45})`,'rgba(255,90,20,0)',0,-26));blob(()=>el(0,-26,r*.4,r*.36),'#fff0b0');for(let i=0;i<16;i++){const u=(T*(.1+azar(i)*.1)+azar(i+3))%1;c.globalAlpha=k*sin(u*PI)*.8;blob(()=>el((azar(i+6)-.5)*an*.8+sin(T+i)*30,-al+u*al,3+azar(i)*4,2),'#8a7d80')}c.globalAlpha=1}
   if(cen&&p>.32&&p<.42)letrero('...',entra(p,.33,.35)*(1-entra(p,.4,.42)),-300,60,'#8a7d80','#0c0606');
   fogonazo(p,.065,'#fff3c4');ondasE(p,['#ffd23d','#ff6a1f','#fff','#ff3d2e'],5);chorro(p,40,(i,x,y,a,z)=>at(x,y,a+PI/2,()=>FORMAS.fenix.ala(34*z,i),.9));
   if(p>.5)for(let i=0;i<34;i++){const u=(T*(.4+azar(i)*.5)+azar(i+3))%1;c.globalAlpha=v*(1-u);blob(()=>el((azar(i+6)-.5)*an+sin(T*3+i)*16,30-u*al,3+azar(i)*6,3+azar(i)*6),i%3?'#ffb02e':'#fff3b0')}c.globalAlpha=1;
   if(p>.64)letrero('FÉNIX',entra(p,.64,.7)*salida(p),arribaE(),84,'#8a1010','#fff0b0')}},

 /* ---------- Señor del Tiempo: todo va hacia atrás, el mundo se detiene, y da la hora ---------- */
 tiempo:{D:10.4,pose(a,p,t,z,una){una(1,.01,'tiempo0');a.eje=210;if(p<.42){const q=entra(p,.02,.2);z.jump=70*q;z.roll=-(tramo(p,.12,.42)**2)*PI*4;z.aL=z.aR=1.5;z.eye=.04;z.ear=.6*q}else if(p<.5){a.quieto=1;Object.assign(z,{jump:70,roll:-PI*4,aL:1.5,aR:1.5,eye:1,ear:0,tilt:0,sq:0,mouth:.2,hL:0,hR:0})}else{if(!a.gx){a.gx=1;P.roll=0}const q=1-entra(p,.78,.95);z.jump=100*q;z.aR=2.4;z.aL=.9;z.pod=p<.66?1:.3;z.eye=1;z.headY=-6;z.mouth=p>.56&&p<.7?.6:0;z.ear=-.15;z.roll=0}},
  escena(p,fr){const an=W/K,al=altoV(),v=suave(p/.06)*salida(p),y=-300,pre=p<.5,q=tramo(p,.05,.42),alto=p>=.42&&p<.5,giro=alto?-(.42**2.6)*400:-(p**2.6)*400,R0=Math.min(an*.95,760);
   if(!fr){cieloE(pre?'#0a0826':'#2a2480',pre?'#2c2766':'#ffe9b0',v);c.globalAlpha=v;estrellasE(50,1,'#fff3c9');
    for(const[x,u,r,n]of[[-an*.4,-120,110,12],[an*.42,-al*.7,130,14],[-an*.36,-al*.86,80,10],[an*.36,-60,84,10]])at(x,u,giro*.02*(n%4?1:-1)+(pre?0:T*.5),()=>engrane(r,n,pre?'#5a4a8a':'#ecc25a',pre?'#3a2f66':'#b0802a'));
    gira(relojT(),0,y,0,R0*(pre?1:1.1),1);const h=(L,w,a)=>at(0,y,a,()=>form(()=>{c.moveTo(-w,20);c.lineTo(-w*.6,-L*.8);c.lineTo(0,-L);c.lineTo(w*.6,-L*.8);c.lineTo(w,20);c.closePath()},'#ffe08a',0,4));h(R0*.27,14,pre?giro*.09:0);h(R0*.38,10,pre?giro:0);
    /* las fases que fue, de la última a la primera */if(p>.07&&p<.42){const l=STAGES.map((s,i)=>i).filter(i=>STAGES[i].forma&&STAGES[i].forma!='tiempo'&&i<STAGES.findIndex(s=>s.forma=='tiempo')).reverse(),n=l.length,k=q*(n+1.5);l.forEach((i,j)=>{const u=k-j;if(u<0||u>2.6)return;const a=-PI/2-u*1.5,r=Math.min(an*.36,270);recuerdoE(i,Math.cos(a)*r,y+sin(a)*r,.44*Math.min(1,u*2)*Math.min(1,(2.6-u)*2),1)})}c.globalAlpha=1;return}
   if(alto){/* el mundo se queda sin color */c.save();c.globalCompositeOperation='saturation';todo('#808080',tramo(p,.42,.43));c.restore();todo('#c9c9d6',.16);for(let i=0;i<20;i++)blob(()=>el((azar(i+6)-.5)*an,-azar(i+9)*al,4+azar(i)*4,4+azar(i)*4),'#ffffffbb');if(p>.465)doble(()=>{const k=tramo(p,.465,.495);for(let j=0;j<7;j++){const a=j*PI*2/7+.3;c.moveTo(0,y);for(let i=1;i<7;i++)c.lineTo(Math.cos(a+(azar(j*9+i)-.5)*.5)*i*90*k,y+sin(a+(azar(j*9+i)-.5)*.5)*i*90*k)}},7,'#cfe9ff')}
   if(p<.42)for(let i=0;i<14;i++){const u=1-(T*.7+azar(i))%1,a=i*2.4-T;c.globalAlpha=v*sin(u*PI);line(()=>c.arc(0,y,60+u*420,a,a+.7),5,i%2?'#ecc25a':'#a99cff');c.globalAlpha=1}
   fogonazo(p,.05,'#fffbe6');
   /* el cristal del tiempo salta en pedazos */if(p>=.5&&p<.86){const u=tramo(p,.5,.86);for(let i=0;i<46;i++){const a=i*2.4,r=40+azar(i)*300+u*(260+azar(i+4)*620),z=26+azar(i+7)*54;c.globalAlpha=1-u;at(Math.cos(a)*r,y+sin(a)*r+u*u*260,i+u*6*(i%2?1:-1),()=>form(()=>{c.moveTo(0,-z*.7);c.lineTo(z*.6,z*.1);c.lineTo(-z*.3,z*.6);c.closePath()},i%3?'rgba(200,230,255,.75)':'rgba(255,226,140,.85)',()=>blob(()=>{c.moveTo(-z,-z);c.lineTo(z*.2,-z);c.lineTo(-z,z*.4)},'#ffffff88'),3))}c.globalAlpha=1}
   /* doce campanadas: doce anillos */if(p>.5)for(let i=0;i<12;i++){const u=tramo(p,.5+i*.032,.62+i*.032);if(u>0&&u<1){c.globalAlpha=(1-u)*v;line(()=>el(0,y,u*560,u*560),14*(1-u)+2,i%2?'#ecc25a':'#a99cff');at(sin(i*PI/6)*Math.min(an*.4,300),y-Math.cos(i*PI/6)*Math.min(an*.4,300),0,()=>blob(()=>el(0,0,56*(1-u)+4,56*(1-u)+4),luz(60,'#fff','rgba(255,220,120,0)')));c.globalAlpha=1}}
   if(p>.66)letrero('SEÑOR DEL TIEMPO',entra(p,.66,.71)*salida(p),arribaE(),50,'#2a2468','#fff0c4')}},

 /* ---------- Celestial: siete luces, dos puertas y un cielo que canta ---------- */
 celeste:{D:12,pose(a,p,t,z,una){una(1,.01,'celeste0');if(p<.5){const q=entra(p,.02,.4);z.jump=q*110;z.aL=z.aR=.3+q*1.1;z.eye=.04;z.headY=-9*q;z.tilt=0;z.ear=-.1*q;z.mouth=0;z.happy=0}else{const q=1-entra(p,.8,.96);z.jump=150*q*(1-.6*entra(p,.6,.68));z.aL=z.aR=1.55+sin(t*2)*.12;z.pod=1;z.eye=p>.56?1:.04;z.happy=p>.72?1:0;z.mouth=p>.56&&p<.72?.7:.25;z.ear=-.25+sin(t*2.4)*.05;z.headY=-8}},
  nubes(an,y,f,s,o,k,v){for(let i=0;i<9;i++){const x=((azar(i+v)*an*1.3+T*(10+i*3)*(v%2?1:-1))%(an*1.3)+an*1.3)%(an*1.3)-an*.65;at(x,y+azar(i+5)*26,0,()=>bolitas([[-64,10,40],[-20,-10,56],[32,-4,48],[76,12,34]],f,s,o),k+azar(i)*.4)}},
  escena(p,fr){const an=W/K,al=altoV(),v=suave(p/.06)*salida(p),pre=p<.5,y=-300,ab=entra(p,.36,.5);
   if(!fr){tiembla(p>.44&&p<.56?7:0);if(pre){cieloE('#05071c','#232a5c',v);c.globalAlpha=v;estrellasE(70,1)}else{cieloE('#4fa8f0','#fff3c9',v);c.globalAlpha=v;blob(()=>el(0,y,620,620),luz(620,'#fff','rgba(255,240,170,0)',0,y));for(let i=0;i<18;i++)at(0,y,i*PI/9+T*.12,()=>blob(()=>{c.moveTo(0,0);c.lineTo(-46,-1000);c.lineTo(46,-1000)},i%2?'rgba(255,255,255,.42)':'rgba(255,232,150,.4)'))}
    if(pre){/* puertas del cielo */const w=Math.min(an*.4,280),h=al*.9;blob(()=>c.rect(-w*ab,-h,w*2*ab,h+10),'#fffbe6');if(ab>0)blob(()=>el(0,-h*.5,w*2.6*ab,h*.8),luz(w*2.6*ab+1,'rgba(255,250,215,.95)','rgba(255,240,170,0)',0,-h*.5));const k=entra(p,.2,.3);c.globalAlpha=v*k;for(const s of[-1,1]){const u=w*(1-ab*.72);at(s*w,0,0,()=>form(()=>{c.moveTo(0,8);c.lineTo(-s*u,8-ab*26);c.lineTo(-s*u,-h*.86-ab*40);c.quadraticCurveTo(-s*u*.5,-h*1.04,0,-h);c.closePath()},'#d9b25a',()=>{blob(()=>c.rect(s>0?-u*.5:-300,-h*1.1,300,h*1.2),'#b88a30');for(let i=0;i<5;i++)line(()=>c.roundRect(-s*u*.5-u*.34,-h*.17*(i+1),u*.68,h*.13,8),5,'#fff0b0')},5))}c.globalAlpha=v;TRANS.celeste.nubes(an,20,'#aab2e0','#7f88c0','#4a5090',1,1)}
    else{/* doce alas inmensas */const k=1-(1-tramo(p,.52,.66))**3,f=1-entra(p,.86,1);for(const s of[-1,1])at(s*24,-250,0,()=>{for(let q=3;q--;)for(let i=6;i--;)at(0,q*30,(.2+q*.62+i*.15)*(.35+.65*k)+sin(T*1.8-i*.3-q)*.05,()=>feather(0,0,0,([600,500,380][q]-i*30)*k*f+10,44,luz(520,['#fff','#eaf6ff','#fff3cf'][q],['#ffe28a','#a9dcff','#ffd35c'][q]),'#ffffff00','#ffffff'))},s,1);gira(mandala(),0,y,T*.16,900*k,.9);TRANS.celeste.nubes(an,10,'#fff','#ffe9c4','#e0b56a',1.2,1)}c.globalAlpha=1;return}
   /* siete luces, cada una con su nota */if(p<.52)for(let i=0;i<7;i++){const u=entra(p,.05+i*.04,.075+i*.04);if(u<=0)continue;const a=PI*(1.12+i*.127),m=ab,r=Math.min(an*.43,320),x=Math.cos(a)*r*(1-m*.95),z=y+40+sin(a)*r*.95*(1-m*.95);const f=['#ff8f8f','#ffc27a','#fff08a','#9ff0a8','#8fdcff','#a9a4ff','#f0a4ff'][i];c.globalAlpha=v*u*.5;blob(()=>{c.moveTo(x-6,-al-40);c.lineTo(x+6,-al-40);c.lineTo(x+30,z);c.lineTo(x-30,z)},f+'88');c.globalAlpha=v*u;const g=1+Math.max(0,1-tramo(p,.05+i*.04,.11+i*.04))*1.8;blob(()=>el(x,z,54*g,54*g),luz(54*g,f,'rgba(255,255,255,0)',x,z));estrella(x,z,24*g,'#fff',T+i);c.globalAlpha=1}
   if(p>.4&&p<.5){const k=tramo(p,.4,.5)**2;blob(()=>el(0,-280,60+k*560,60+k*560),luz(60+k*560,'#fff','rgba(255,248,210,0)',0,-280))}
   {const e=p<.5?tramo(p,.47,.5):1-tramo(p,.53,.62);todo('#fffdf2',e)}
   if(p>.5){for(let i=0;i<6;i++){const u=tramo(p,.52+i*.03,.76+i*.03);if(u>0&&u<1){c.globalAlpha=(1-u)*v;line(()=>el(0,-20-u*340,110+u*440,30+u*110),20*(1-u)+3,['#ffd35c','#fff','#8fd4ff'][i%3]);c.globalAlpha=1}}
    for(let i=0;i<22;i++){const u=((p-.5)*2.2+azar(i+3))%1;c.globalAlpha=v*sin(u*PI);at((azar(i+6)-.5)*an+sin(T*1.4+i)*36,-al-30+u*al*1.1,sin(T*1.4+i),()=>feather(0,24,0,58+azar(i)*30,13,'#fff','#ffe9a866','#ffe28a'))}c.globalAlpha=v;TRANS.celeste.nubes(an,64,'#fff','#fff3da','#eccb8a',1.3,2);c.globalAlpha=1}
   if(p>.66)letrero('CELESTIAL',entra(p,.66,.72)*salida(p),arribaE(),68,'#8a5a14','#ffffff')}},

 /* ---------- Origen: recuerda cada fase, todo se apaga, y de un punto nace el universo ---------- */
 origen:{D:15,pose(a,p,t,z,una){una(1,.005,'origen0');a.eje=130;if(p<.5){const q=entra(p,.02,.3);a.esc=1-entra(p,.4,.455)*.999;z.jump=q*150;z.roll=p>.34?-(tramo(p,.34,.46)**2)*PI*4:0;z.gL=z.gR=q;z.headY=12*q;z.eye=.04;z.ear=.7*q;z.sq=.04*q}else{if(!a.gx){a.gx=1;P.roll=0}const q=1-entra(p,.84,.97);a.esc=.05+.95*entra(p,.55,.63);z.jump=170*q*(1-.8*entra(p,.61,.69));z.aL=z.aR=2+sin(t*1.8)*.12;z.pod=1;z.eye=1;z.mouth=p>.6&&p<.74?.7:.3;z.happy=p>.78?1:0;z.ear=-.28+sin(t*2)*.05;z.headY=-9;z.roll=0}},
  escena(p,fr,evo){const an=W/K,al=altoV(),v=suave(p/.04)*salida(p,.06),y=-300,pre=p<.5,l=FORMAS.origen.tonos,n=l.length,N=TODAS.filter(s=>s.forma!='origen');
   if(!fr){tiembla(p>.4&&p<.46?10:p>.5&&p<.6?16:0);todo('#020108',v);c.globalAlpha=v;
    if(pre){const k=1-tramo(p,.36,.455);c.globalAlpha=v*k;estrellasE(80,k);c.globalAlpha=v;/* disco que traga todo */if(p>.3&&p<.46){const q=entra(p,.3,.4)*k**.6;at(0,y,-.2,()=>gira(discoOrigen(),0,0,-T*2-p*30,900*q+1,1),1,.72)}}
    else{const q=1-(1-tramo(p,.5,.8))**3;/* el espacio se abre en colores */for(let i=6;i--;){const r=q*(900-i*120)+30;blob(()=>el(0,y,r,r),luz(r,`hsla(${i*58+T*20},95%,${60+i*4}%,${.8*(1-q*.45)})`,`hsla(${i*58+T*20},95%,50%,0)`,0,y))}
     for(let i=0;i<54;i++){const u=((p-.5)*2.4*(.6+azar(i))+azar(i+3)*.7)%1,a=i*2.399,r=u*u*900,r2=r*.86;line(()=>{c.moveTo(Math.cos(a)*r2,y+sin(a)*r2);c.lineTo(Math.cos(a)*r,y+sin(a)*r)},2+u*7,`hsl(${(i*31+T*30)%360} 95% ${70+azar(i)*22}%)`)}
     /* galaxias y mundos recién nacidos */const m=entra(p,.62,.74);if(m>0){for(const[x,u,r,g]of[[-.34,-.8,120,1],[.36,-.62,100,-1.3],[-.36,-.3,80,1.6],[.33,-.96,70,-1]])at(x*an,u*al,g,()=>{c.globalAlpha=v*m;at(0,0,T*g*.6,()=>{for(let b=0;b<2;b++)blob(()=>{for(let i=2;i<30;i++){const a=i*.22+b*PI,d=r*m*i/30,z=1+azar(i+b*40)*3.4;c.moveTo(Math.cos(a)*d+z,sin(a)*d);c.arc(Math.cos(a)*d,sin(a)*d,z,0,PI*2)}},b?'#ffc4ee':'#9fe8ff');blob(()=>el(0,0,r*.2,r*.2),luz(r*.2,'#fff','rgba(255,255,255,0)'))})},1,.6);
      [['#ff9d6b','#e0643f','#ffe0a0',34,-.4,-.52],['#5fe0d0','#2fa5b8',0,26,.42,-.3],['#ffd15c','#e0992a','#fff',30,.4,-.82],['#8f6bff','#5f3fd0',0,22,-.42,-.66]].forEach(([a,b,k,r,x,u],i)=>at(x*an+sin(T+i)*9,u*al+Math.cos(T+i)*9,0,()=>planeta(r,a,b,k),m))}
     at(0,y,-.2,()=>gira(discoOrigen(),0,0,-T*.5,1100*entra(p,.54,.7),.9),1,.62)}c.globalAlpha=1;return}
   if(pre){/* cada fase vuelve un momento, con su nombre */const q=tramo(p,.04,.34),k=q*N.length,cae=entra(p,.36,.45);N.forEach((s,i)=>{const u=k-i;if(u<=0)return;const a=-PI/2+i*PI*2/N.length+T*.12+cae*7,r=Math.min(an*.43,300)*(1-cae)*Math.min(1,u*2),x=Math.cos(a)*r,z=y+sin(a)*r*1.02,f=l[i],g=1+Math.max(0,1-u)*2.4;if(r<4&&cae>.9)return;blob(()=>el(x,z,34*g,34*g),luz(34*g,f,f+'00',x,z));blob(()=>el(x,z,9*g,9*g),'#fff');if(cae>0)line(()=>{c.moveTo(x,z);const b=a-.5;c.quadraticCurveTo(Math.cos(b)*r*1.2,y+sin(b)*r*1.2,Math.cos(b-.4)*r*1.4,y+sin(b-.4)*r*1.4)},5,f+'99')});
    const i=Math.min(N.length-1,k|0);if(p>.04&&p<.36)letrero(N[i].n,Math.min(1,(1-(k-i))*3+(i==N.length-1?1:0))*(1-entra(p,.34,.36)),-altoV()+Math.min(120,al*.2),46,'#fff',l[i]+'66');
    if(p>.445){todo('#000',tramo(p,.445,.46));/* un punto. Nada más */const r=p<.485?7+sin(T*9)*1.5:7+tramo(p,.485,.5)**2*70;blob(()=>el(0,y,r*3,r*3),luz(r*3,'#fff','rgba(255,255,255,0)',0,y));blob(()=>el(0,y,r*.5,r*.5),'#fff')}return}
   {const e=1-tramo(p,.515,.6);todo('#fff',e)}ondasE(p,['#ff8fd0','#8df3ff','#ffe28a','#fff'],5);
   for(let i=0;i<6;i++){const u=tramo(p,.51+i*.022,.72+i*.022);if(u>0&&u<1){c.globalAlpha=(1-u)*.6;line(()=>el(0,y,u*760,u*760),34*(1-u)+3,`hsl(${i*60} 95% 76%)`);c.globalAlpha=1}}
   chorro(p,46,(i,x,z,a,w)=>estrella(x,z,13*w,`hsl(${i*47%360} 95% 82%)`,T*3),y,820);
   if(p>.64){const q=entra(p,.64,.68)*salida(p,.06),z=Math.min(104,an/5.6);[...'ORIGEN'].forEach((s,i)=>{const u=clamp((p-.64-i*.012)/.03,0,1);if(u>0)at((i-2.5)*z*.72,arribaE()+z*.34-(1-u)*80,0,()=>{c.globalAlpha=u*q;c.font=`800 ${z}px "Baloo 2","Trebuchet MS",sans-serif`;c.textAlign='center';c.lineWidth=16;c.strokeStyle='#0a0626';c.strokeText(s,0,0);c.fillStyle=`hsl(${i*52+T*60} 95% 80%)`;c.fillText(s,0,0);c.globalAlpha=1},1+(1-u))})}
   /* quienes lo hicieron posible suben como estrellas */if(p>.72&&ST?.ranking){const m=ST.ranking.filter(j=>j.pts>0).slice(0,12);m.forEach((j,i)=>{const u=tramo(p,.72+i*.012,.9+i*.012),x=((i%3)-1)*Math.min(an*.3,220);if(u<=0||u>=1)return;c.globalAlpha=sin(u*PI)*v;const h=40-u*al*.55;estrella(x-0,h-26,9,'#fff3b0',T*2);txt(j.nombre,x,h,26);c.globalAlpha=1});if(p>.74)letrero('Lo hicieron entre todos',entra(p,.74,.78)*salida(p,.06),arribaE()+Math.min(104,an/5.6)*.34+46,30,'#fff','#2a1f6b')}}}};
for(const f in TRANS)DURA_EVO[f]=TRANS[f].D;

/* ===== voces.js ===== */
/* Voces de cada fase (cuando la tocan y cada cierto rato), sonidos de las evoluciones nuevas y su música.
   Todo se genera por código, igual que en sonido.js. */
/* ---------- instrumentos que faltaban ---------- */
/* cuerda pulsada: koto, guzheng, arpa. b = cuánto dobla la nota al soltarla */
SFX.cuerda=(x,o,t,f,d,v,b=1.02)=>{const l=x.createBiquadFilter(),g=x.createGain();l.type='lowpass';l.Q.value=2.5;l.frequency.setValueAtTime(Math.min(9000,f*9),t);l.frequency.exponentialRampToValueAtTime(f*1.5,t+d*.6);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+d);l.connect(g).connect(o);for(const[k,w]of[[1,1],[2.003,.35]]){const s=x.createOscillator(),h=x.createGain();s.type='sawtooth';h.gain.value=w;s.frequency.setValueAtTime(f*k*b,t);s.frequency.exponentialRampToValueAtTime(f*k,t+.07);s.connect(h).connect(l);s.start(t);s.stop(t+d+.02)}};
/* flauta con aire y temblor; va de f0 a f1 */
SFX.flauta=(x,o,t,f0,f1,d,v)=>{const s=x.createOscillator(),g=x.createGain(),l=x.createOscillator(),k=x.createGain();s.type='triangle';s.frequency.setValueAtTime(f0,t);s.frequency.exponentialRampToValueAtTime(f1,t+Math.min(.16,d*.3));l.frequency.value=5.6;k.gain.setValueAtTime(0,t);k.gain.linearRampToValueAtTime(f1*.016,t+d*.6);l.connect(k).connect(s.frequency);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+d*.18);g.gain.setValueAtTime(v,t+d*.6);g.gain.linearRampToValueAtTime(.0001,t+d);s.connect(g).connect(o);s.start(t);l.start(t);s.stop(t+d+.02);l.stop(t+d+.02);SFX.viento(x,o,t,d,f1*1.8,f1*2.1,v*.35)};
/* filo de metal */
SFX.filo=(x,o,t,v)=>{SFX.golpe(x,o,t,7200,.4,v*1.2,3);for(const f of[2430,3710,5240,6890])SFX.tono(x,o,t,f,f*1.012,.9,v*.16);SFX.tono(x,o,t,900,5200,.09,v*.3,'sawtooth')};
/* nota de computadora */
SFX.bip=(x,o,t,f,d,v)=>{const s=x.createOscillator(),g=x.createGain();s.type='square';s.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.setValueAtTime(v,t+d*.8);g.gain.linearRampToValueAtTime(.0001,t+d);s.connect(g).connect(o);s.start(t);s.stop(t+d+.01)};
/* fuego: soplido grave con chispas */
SFX.fuego=(x,o,t,d,v)=>{SFX.viento(x,o,t,d,180,620,v);for(let i=0;i<d*16;i++)SFX.golpe(x,o,t+Math.random()*d,1800+Math.random()*3600,.025,v*.55*Math.random(),2)};
SFX.gota=(x,o,t,f,v)=>SFX.tono(x,o,t,f*.7,f*1.5,.09,v);
/* chillido de ave grande */
SFX.ave=(x,o,t,f,d,v)=>{const z=SFX.sucio(x,o,1.8);for(const[k,w]of[[1,1],[1.5,.4],[2.02,.35]]){const s=x.createOscillator(),g=x.createGain(),l=x.createOscillator(),h=x.createGain();s.type='sawtooth';s.frequency.setValueAtTime(f*k*.6,t);s.frequency.exponentialRampToValueAtTime(f*k*1.25,t+d*.22);s.frequency.exponentialRampToValueAtTime(f*k*.72,t+d);l.frequency.value=23;h.gain.value=f*k*.03;l.connect(h).connect(s.frequency);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v*w*.4,t+d*.12);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(g).connect(z);s.start(t);l.start(t);s.stop(t+d+.02);l.stop(t+d+.02)}};
/* baja un poco el conjunto cuando suenan muchas cosas a la vez */
const mezclaV=(x,o,v)=>{const g=x.createGain();g.gain.value=v;g.connect(o);return g};
const esc=(b,l)=>l.map(n=>b*2**(n/12));

/* ---------- evoluciones: <fase>0 es la carga y <fase>1 el estallido ---------- */
Object.assign(SONIDOS,{
 samu0(x,o,t){const e=SFX.eco(x,o,.34,.42,.45,2600);SFX.viento(x,o,t,2.3,300,900,.16);SFX.flauta(x,e,t+.15,392,440,.8,.2);SFX.flauta(x,e,t+1,440,349.2,.7,.2);for(const[q,f]of[[.2,220],[.62,329.6],[.98,349.2],[1.35,261.6],[1.62,220],[1.8,207.7]])SFX.cuerda(x,e,t+q,f,1,.26,1.06);
  for(let i=0;i<10;i++){const q=1.25*(1-(1-i/10)**1.7)+.9;SFX.tambor(x,o,t+q,.2+i*.05,1.1)}/* silencio... y se desenvaina */SFX.golpe(x,o,t+2.42,2600,.05,.5,4);SFX.filo(x,e,t+2.82,.42)},
 samu1(x,o,t){o=mezclaV(x,o,.85);const e=SFX.eco(x,o,.3,.42,.45,4200);SFX.filo(x,o,t,.7);SFX.explota(x,o,t+.03,.75,1.7);SFX.tambor(x,o,t+.03,1,.8);SFX.viento(x,e,t+.05,1.5,3800,500,.3);[880,830.6,659.3,554.4,440,415.3,329.6,277.2].reverse().forEach((f,i)=>SFX.cuerda(x,e,t+.3+i*.065,f,.9,.22));SFX.acorde(x,e,t+.9,esc(220,[0,1,7,12]),1.8,.22,{ata:.03,f0:3600,f1:700});SFX.flauta(x,e,t+1.05,622,659.3,1.4,.24);for(const[q,v]of[[.9,.9],[1.25,.4],[1.42,.5],[1.6,.9]])SFX.tambor(x,o,t+q,v,.85)},

 faraon0(x,o,t){const e=SFX.eco(x,o,.33,.45,.45,2200);SFX.onda(x,o,t,3.6,520,120,.3);for(let i=0;i<11;i++)SFX.golpe(x,o,t+i*.33,95+i*6,.4,.3+i*.05,.6);[[0,293.7],[.3,311.1],[.52,370],[.85,392],[1.25,370],[1.5,311.1],[1.75,293.7],[2.1,277.2],[2.4,293.7]].forEach(([q,f])=>SFX.flauta(x,e,t+.2+q,f*.97,f,.42,.2));for(let i=0;i<12;i++)SFX.golpe(x,o,t+.4+i*.26,5600,.06,.16,2);
  SFX.voces(x,e,t+1.5,[146.8,220],2.1,.42);/* se cierra el sarcófago */SFX.grave(x,o,t+2.75,90,34,.7,.8);SFX.golpe(x,o,t+2.75,220,.5,1.1,.6);SFX.acorde(x,e,t+2.9,[587.3,622.3,740],.85,.2,{ata:.7,f0:600,f1:6500})},
 faraon1(x,o,t){o=mezclaV(x,o,.82);const e=SFX.eco(x,o,.36,.48,.45,3800);SFX.explota(x,o,t,.9,2.2);SFX.campana(x,e,t,146.8,3.8,.24,1);SFX.metal(x,e,t+.03,[146.8,220,293.7,370],1.2,.44);SFX.voces(x,e,t+.05,[293.7,370,440],1.5,.55);[[1.1,293.7],[1.28,311.1],[1.46,370],[1.64,392],[1.82,440],[2.1,466.2],[2.3,440],[2.5,587.3]].forEach(([q,f],i)=>SFX.metal(x,e,t+q,[f/2,f],i==7?1.3:.2,.32));for(const q of[1.1,1.46,1.82,2.1,2.5])SFX.tambor(x,o,t+q,.75,.85);for(let i=0;i<14;i++)SFX.golpe(x,o,t+1.1+i*.1,6200,.05,.14,2);SFX.campana(x,e,t+2.5,293.7,2.6,.16,1)},

 ciber0(x,o,t){const e=SFX.eco(x,o,.18,.35,.35,5200);const l=esc(110,[0,12,7,15,0,12,10,19]);for(let i=0;i<30;i++)SFX.bip(x,i%2?e:o,t+.1+i*.095,l[i%8]*(1+(i/10|0)*.5),.06,.05+i*.0016);SFX.tono(x,o,t,55,220,3,.2,'sawtooth');for(let i=0;i<8;i++)SFX.grave(x,o,t+.1+i*.38,120,42,.16,.4);
  /* error */for(let i=0;i<9;i++){SFX.bip(x,o,t+3.1+i*.075,[180,90,1400,70,820,140,2400,60,45][i],.06,.16);SFX.golpe(x,o,t+3.1+i*.075,700+azar(i)*4200,.05,.5,.6)}SFX.tono(x,o,t+3.74,900,40,.14,.3,'square');SFX.bip(x,e,t+4.02,1320,.05,.12)},
 ciber1(x,o,t){o=mezclaV(x,o,.82);const e=SFX.eco(x,o,.23,.45,.42,6000);SFX.explota(x,o,t,.95,1.9);SFX.tono(x,o,t,1800,55,.7,.24,'sawtooth');SFX.acorde(x,e,t+.02,esc(55,[0,12,19,24,27,31]),1.4,.36,{ata:.02,f0:7000,f1:500});for(let b=0;b<8;b++){const q=.62+b*.25;SFX.grave(x,o,t+q,140,40,.16,.7);SFX.golpe(x,o,t+q+.125,7800,.04,.24,1);if(b%2)SFX.golpe(x,o,t+q,1700,.12,.5,.7);for(let i=0;i<2;i++)SFX.bip(x,o,t+q+.06+i*.125,[55,55,65.4,65.4,49,49,58.3,73.4][b]*2,.09,.11)}
  [659.3,784,880,1046.5,880,784,1174.7,1318.5].forEach((f,i)=>SFX.bip(x,e,t+.62+i*.25,f,.17,.07));SFX.acorde(x,e,t+2.65,esc(110,[0,7,12,16,19,24]),1.6,.32,{ata:.02,f0:6500,f1:900})},

 jade0(x,o,t){const e=SFX.eco(x,o,.32,.45,.45,3600);SFX.campana(x,e,t,98,4,.24,1);SFX.viento(x,o,t,3.6,1400,2600,.22);[293.7,329.6,392,440,523.3,587.3,659.3,784,880,1046.5,1174.7,1318.5].forEach((f,i)=>SFX.cuerda(x,e,t+.35+2.2*(1-(1-i/12)**1.4),f,.9,.2,1.04));for(let i=0;i<14;i++)SFX.gota(x,e,t+.3+i*.17,700+azar(i)*900,.09);
  for(let i=0;i<12;i++)SFX.tambor(x,o,t+1.9+1.7*(1-(1-i/12)**1.5),.22+i*.05,1);/* toca la cima: algo ruge allá arriba */SFX.fiera(x,e,t+3,1.05,78,.6);SFX.onda(x,e,t+3,1,5000,400,.24)},
 jade1(x,o,t){o=mezclaV(x,o,.8);const e=SFX.eco(x,o,.38,.48,.45,3400);SFX.explota(x,o,t,1,2.4);SFX.campana(x,e,t,73.4,5,.3,1);SFX.fiera(x,e,t+.1,1.6,96,.9);SFX.fiera(x,o,t+.2,1.4,143,.4);for(let i=0;i<22;i++)SFX.cuerda(x,e,t+.7+i*.035,esc(293.7,[0,2,5,7,10])[i%5]*2**(i/5|0)*.5,.5,.13);
  [[1.6,587.3],[1.85,698.5],[2.1,784],[2.4,880],[2.75,784],[3,1174.7]].forEach(([q,f],i)=>{SFX.flauta(x,e,t+q,f*.96,f,i==5?1.5:.3,.2);SFX.metal(x,e,t+q,[f/4,f*.375,f/2],i==5?1.5:.24,.32);SFX.tambor(x,o,t+q,.8,.8)});SFX.campana(x,e,t+3,146.8,3,.18,1);SFX.voces(x,e,t+3,[293.7,440,587.3],1.4,.4)},

 abisal0(x,o,t){const e=SFX.eco(x,o,.55,.52,.5,1500);SFX.onda(x,o,t,1.3,5200,300,.5);SFX.viento(x,o,t+.2,4,500,90,.34);for(let i=0;i<12;i++)SFX.gota(x,e,t+.3+i*.12,500+azar(i)*700,.13*(1-i/14));/* sonar, cada vez más cerca */[.8,1.75,2.55,3.15,3.55,3.8,3.98,4.12].forEach((q,i)=>SFX.tono(x,e,t+q,1240,1225,.55,.13+i*.012));
  SFX.acorde(x,o,t+.6,[41.2,43.7,61.7],3.8,.42,{ata:3,f0:90,f1:420});/* canto de algo muy grande */SFX.tono(x,e,t+1.4,210,92,1.3,.26,'triangle');SFX.tono(x,e,t+2.75,130,240,.9,.24,'triangle');for(const q of[2.8,3.25,3.62,3.92,4.14])SFX.grave(x,o,t+q,60,30,.34,.75);for(let i=0;i<8;i++)SFX.golpe(x,o,t+3.1+i*.15,150+azar(i)*240,.18,.4,1.6)},
 abisal1(x,o,t){o=mezclaV(x,o,.78);const e=SFX.eco(x,o,.48,.52,.48,2400);SFX.explota(x,o,t,1.15,2.8);SFX.onda(x,e,t+.05,2.6,9000,240,.5);SFX.tono(x,e,t+.1,70,310,1.1,.3,'triangle');SFX.fiera(x,e,t+.15,1.5,68,.7);SFX.organo(x,e,t+1.3,[73.4,146.8,220,293.7,349.2],1.1,.42);SFX.organo(x,e,t+2.4,[65.4,130.8,196,261.6,329.6],.95,.42);SFX.organo(x,e,t+3.3,[73.4,146.8,220,293.7,370,440],1.6,.5);
  SFX.voces(x,e,t+1.3,[293.7,349.2,440],1.1,.5);SFX.voces(x,e,t+2.4,[261.6,329.6,392],.95,.5);SFX.voces(x,e,t+3.3,[293.7,370,440,587.3],1.6,.62);for(const q of[1.3,2.4,3.3])SFX.tambor(x,o,t+q,1,.7);for(let i=0;i<18;i++)SFX.gota(x,e,t+.8+i*.13,600+azar(i)*1500,.08);[1174.7,1480,1760,2349].forEach((f,i)=>SFX.campana(x,e,t+3.4+i*.12,f,1.5,.06))},

 fenix0(x,o,t){const e=SFX.eco(x,o,.4,.45,.45,2600);SFX.fuego(x,o,t,2.5,.5);SFX.ave(x,e,t+.5,620,1,.4);[[0,440],[.42,415.3],[.84,349.2],[1.26,329.6]].forEach(([q,f])=>SFX.flauta(x,e,t+.7+q,f,f*.985,.6,.18));SFX.onda(x,o,t+2.3,.9,2200,160,.36);SFX.voces(x,e,t+1.2,[220,261.6],1.4,.24);
  /* solo queda una brasa y su latido */for(const[q,v]of[[3.12,.42],[3.32,.3],[3.86,.56],[4.05,.4],[4.42,.72],[4.58,.54]])SFX.grave(x,o,t+q,70,36,.3,v);SFX.tono(x,e,t+3.5,880,1320,1.25,.05);SFX.viento(x,o,t+4.2,.62,200,3200,.42)},
 fenix1(x,o,t){o=mezclaV(x,o,.78);const e=SFX.eco(x,o,.36,.5,.48,4600);SFX.explota(x,o,t,1.1,2.6);SFX.fuego(x,o,t,3.6,.42);SFX.ave(x,e,t+.08,880,1.5,.8);SFX.ave(x,e,t+.5,1175,1.1,.4);SFX.voces(x,e,t+.05,[220,329.6,440,554.4],1.5,.62);SFX.metal(x,e,t+.05,[110,220,329.6,440],1.2,.4);
  [[1.5,[146.8,220,293.7,370]],[2.1,[164.8,246.9,329.6,415.3]],[2.7,[185,277.2,370,440]],[3.3,[220,329.6,440,554.4,659.3]]].forEach(([q,l],i)=>{const d=i==3?1.7:.58;SFX.metal(x,e,t+q,l,d,.42);SFX.voces(x,e,t+q,l.slice(1),d,.52);SFX.tambor(x,o,t+q,1,.78);if(i<3)SFX.tambor(x,o,t+q+.3,.5,1.2)});[880,1108.7,1318.5,1760,2217.5,2637].forEach((f,i)=>SFX.campana(x,e,t+3.35+i*.09,f,1.6,.07))},

 tiempo0(x,o,t){const e=SFX.eco(x,o,.37,.48,.45,2800);let q=0;for(let i=0;q<4.1;i++){SFX.golpe(x,o,t+q,i%2?1900:3200,.03,.55,6);SFX.bip(x,o,t+q,i%2?1100:1480,.018,.05);q+=Math.max(.045,.5-q*.13)}/* melodía al revés: cada nota crece y se corta */[1318.5,1174.7,1046.5,987.8,880,784,698.5,659.3,587.3,523.3].forEach((f,i)=>{const s=t+.35+i*.36,g=x.createGain(),w=x.createOscillator();w.type='triangle';w.frequency.value=f;g.gain.setValueAtTime(.0001,s);g.gain.exponentialRampToValueAtTime(.16,s+.3);g.gain.linearRampToValueAtTime(.0001,s+.33);w.connect(g).connect(e);w.start(s);w.stop(s+.35)});
  SFX.acorde(x,o,t+.4,[73.4,110,146.8,220],3.8,.3,{ata:3.4,f0:160,f1:3600});SFX.viento(x,o,t+1.6,2.65,300,6200,.36);/* alto */SFX.golpe(x,o,t+4.28,300,.12,1,1);/* un solo tic */SFX.golpe(x,e,t+4.72,3000,.03,.7,6);SFX.bip(x,e,t+4.72,1480,.02,.07);for(let i=0;i<6;i++)SFX.golpe(x,o,t+4.9+i*.035,5200+azar(i)*2500,.03,.3,4)},
 tiempo1(x,o,t){o=mezclaV(x,o,.78);const e=SFX.eco(x,o,.5,.52,.48,3000);SFX.explota(x,o,t,1.05,2.4);for(let i=0;i<26;i++){SFX.golpe(x,e,t+i*.026,4200+azar(i)*5200,.09,.34*(1-i/32),5);SFX.tono(x,e,t+i*.04,2200+azar(i)*4200,2000+azar(i)*4000,.35,.035)}
  /* las campanadas de medianoche */for(let i=0;i<8;i++){const q=.12+i*.42;SFX.campana(x,e,t+q,i%2?146.8:110,3,i?.17:.3,1);SFX.grave(x,o,t+q,110,55,.4,.36)}[[.96,[146.8,220,293.7,349.2]],[1.8,[116.5,233.1,293.7,349.2]],[2.64,[130.8,196,261.6,329.6]],[3.48,[146.8,220,293.7,370,440]]].forEach(([q,l],i)=>{const d=i==3?1.6:.8;SFX.organo(x,e,t+q,l,d,.4);SFX.voces(x,e,t+q,l.slice(1),d,.42);SFX.tambor(x,o,t+q,.9,.76)});[1174.7,1480,1760,1480,2349,1760,2960].forEach((f,i)=>SFX.campana(x,e,t+3.5+i*.11,f,1.4,.06))},

 celeste0(x,o,t){const e=SFX.eco(x,o,.44,.55,.55,5200);SFX.acorde(x,o,t,[65.4,98],5.2,.2,{ata:3.5,f0:120,f1:900,tipo:'triangle'});/* siete luces, siete notas */esc(523.3,[0,2,4,7,9,12,16]).forEach((f,i)=>{const q=.6+i*.48;SFX.campana(x,e,t+q,f,2.6,.12);SFX.campana(x,e,t+q,f*2,1.6,.05);SFX.voces(x,e,t+q,[f/2],1.5,.26);SFX.tono(x,e,t+q,f*3,f*3.01,.8,.03)});
  /* se abren las puertas */SFX.grave(x,o,t+4.3,58,44,1.3,.5);SFX.viento(x,o,t+4.2,1.45,260,5200,.34);SFX.voces(x,e,t+4.1,[261.6,329.6,392,523.3],1.5,.6);SFX.acorde(x,e,t+4.1,[130.8,196,261.6,392],1.5,.32,{ata:1.3,f0:300,f1:6500});for(let i=0;i<16;i++)SFX.tono(x,e,t+4.3+i*.075,523.3*2**([0,4,7,12][i%4]/12+(i/4|0)*.5),525*2**([0,4,7,12][i%4]/12+(i/4|0)*.5),.3,.05,'triangle')},
 celeste1(x,o,t){o=mezclaV(x,o,.74);const e=SFX.eco(x,o,.46,.56,.55,6000);SFX.explota(x,o,t,.9,2.6);SFX.onda(x,e,t,3.2,14000,3000,.3);SFX.campana(x,e,t,130.8,5,.2,1);SFX.voces(x,e,t+.02,[261.6,392,523.3,659.3,784],2,.95);SFX.metal(x,e,t+.02,[130.8,196,261.6,329.6,392],1.6,.46);for(let i=0;i<20;i++)SFX.campana(x,e,t+.15+i*.055,523.3*2**([0,4,7,12,16,19,24][i%7]/12)*(i>9?2:1),1.1,.04);
  [[2,[174.6,261.6,349.2,440],[523.3]],[2.7,[196,293.7,392,493.9],[587.3]],[3.4,[220,329.6,440,523.3],[659.3]],[4.1,[174.6,349.2,440,587.3],[698.5]],[4.8,[130.8,196,261.6,392,523.3,659.3],[784,1046.5]]].forEach(([q,l,m],i)=>{const d=i==4?2:.68;SFX.voces(x,e,t+q,l.slice(1).concat(m),d,.78);SFX.organo(x,e,t+q,l.slice(0,3),d,.34);SFX.metal(x,e,t+q,m.concat(l.slice(-1)),d,.3);SFX.tambor(x,o,t+q,.9,.76);SFX.campana(x,e,t+q,m[0]*2,1.8,.08)});SFX.onda(x,e,t+4.8,2,13000,3500,.2)},

 /* Origen: cada fase que vivió da su nota; todas se juntan, silencio total, y nace todo */
 origen0(x,o,t){const e=SFX.eco(x,o,.42,.55,.55,4800);const l=esc(130.8,[0,2,4,7,9,12,14,16,19,21,24,26,28,31,33,36,38,40,43]);l.forEach((f,i)=>{const q=.62+i*.237;SFX.campana(x,e,t+q,f*2,1.9,.1);SFX.cuerda(x,e,t+q,f,1.1,.12);if(i%4==0)SFX.voces(x,e,t+q,[f<200?f*2:f],1.3,.28);if(i%3==0)SFX.grave(x,o,t+q,82,44,.35,.2+i*.02)});SFX.acorde(x,o,t+.3,[65.4,98,130.8],5.2,.28,{ata:4,f0:120,f1:2400});
  /* todo cae al mismo punto */SFX.voces(x,e,t+5,[261.6,329.6,392,523.3,659.3],1.5,.75);SFX.tono(x,o,t+5.05,2600,40,1.62,.24,'sawtooth');SFX.viento(x,o,t+4.9,1.75,300,7600,.5);for(let i=0;i<22;i++)SFX.golpe(x,o,t+5.1+1.5*(1-(1-i/22)**1.6),180+i*30,.08,.2+i*.03,.8);SFX.golpe(x,o,t+6.68,90,.2,1.2,.6);
  /* nada. un latido. */SFX.grave(x,o,t+7.05,64,34,.34,.62)},
 origen1(x,o,t){o=mezclaV(x,o,.58);const e=SFX.eco(x,o,.5,.58,.55,5600),z=SFX.sucio(x,o,2.2);SFX.explota(x,o,t,1.4,3.6);SFX.grave(x,z,t+.02,90,18,3,.7);SFX.onda(x,o,t+.02,3.4,15000,500,.5);SFX.campana(x,e,t,65.4,6,.3,1);SFX.voces(x,e,t+.04,[130.8,196,261.6,329.6,392,523.3],2.4,1);
  for(let i=0;i<40;i++)SFX.campana(x,e,t+.5+i*.045,261.6*2**([0,4,7,12,16,19,24,28][i%8]/12)*(1+(i/8|0)*.5),1,.03);
  /* himno final: recoge a guerrero, sabio, gloria y titán */const h=[[2.1,[65.4,130.8,196,261.6,329.6],[392,523.3],.7],[2.8,[87.3,174.6,261.6,349.2,440],[523.3,698.5],.7],[3.5,[98,196,293.7,392,493.9],[587.3,784],.7],[4.2,[110,220,329.6,440,523.3],[659.3,880],.7],[4.9,[87.3,174.6,349.2,440,523.3],[698.5,1046.5],.55],[5.45,[98,196,392,493.9,587.3],[784,1174.7],.55],[6,[32.7,65.4,130.8,196,261.6,392,523.3,659.3],[784,1046.5,1318.5],2.6]];
  h.forEach(([q,l,m,d],i)=>{const u=i==6?1.25:1;SFX.metal(x,e,t+q,l.slice(1),d,.42*u);SFX.metal(x,o,t+q,m,d,.2*u);SFX.voces(x,e,t+q,l.slice(-3).concat(m),d,.62*u);SFX.organo(x,o,t+q,l.slice(0,3),d,.24*u);SFX.tambor(x,o,t+q,1,.72);SFX.grave(x,z,t+q,l[0]*2,l[0],.5,.36);if(i<6)for(const k of[.35,.52])SFX.tambor(x,o,t+q+k*d/.7,.45,1.15)});
  SFX.onda(x,e,t+6,2.8,14000,2600,.26);SFX.campana(x,e,t+6,130.8,5,.22,1);for(let i=0;i<14;i++)SFX.campana(x,e,t+6.1+i*.1,1046.5*2**([0,4,7,12][i%4]/12)*(i>7?2:1),1.7,.045)}});

/* ---------- la voz de cada fase: una por etapa, en el mismo orden que STAGES ----------
   Suena al tocar a Menki y, más bajito, cada cierto rato. */
const VOZ={
 Huevo(x,o,t){for(const[q,v]of[[0,.5],[.15,.6],[.42,.5]])SFX.golpe(x,o,t+q,1500,.045,v,4);[[.6,1500,2100],[.74,1700,2400]].forEach(([q,a,b])=>SFX.tono(x,o,t+q,a,b,.09,.16,'triangle'))},
 'Cría'(x,o,t){const p=.95+Math.random()*.1;[[0,900,1500],[.13,1050,1750],[.28,1300,950]].forEach(([q,a,b])=>SFX.tono(x,o,t+q,a*p,b*p,.12,.2,'triangle'))},
 Joven(x,o,t){for(let i=0;i<14;i++)SFX.tono(x,o,t+i*.036,300+i*9,270+i*9,.045,.2,'triangle');SFX.nan(x,o,t+.56,470,.2,.7)},
 Menki(x,o,t){SFX.nan(x,o,t,350,.17,.8);SFX.nan(x,o,t+.19,440,.2,.85);SFX.tono(x,o,t+.42,620,980,.13,.2,'triangle')},
 Ancestral(x,o,t){const e=SFX.eco(x,o,.28,.4,.4,2600);SFX.campana(x,e,t,196,2,.16,1);SFX.voces(x,e,t+.05,[146.8,220],1.2,.55);SFX.nan(x,e,t+.3,240,.32,.6)},
 samu(x,o,t){const e=SFX.eco(x,o,.2,.3,.35);SFX.filo(x,e,t,.34);SFX.golpe(x,o,t+.02,2300,.12,.5,1);SFX.nan(x,o,t+.26,330,.16,.9);SFX.nan(x,o,t+.44,250,.22,.9);[440,466.2,659.3].forEach((f,i)=>SFX.cuerda(x,e,t+.7+i*.1,f,.7,.2))},
 /* grito corto, con la misma voz de su evolución pero sin tocarla */
 ssj(x,o,t){const d=1.15,g=x.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.6,t+.12);g.gain.setValueAtTime(.7,t+d*.7);g.gain.exponentialRampToValueAtTime(.0001,t+d);g.connect(o);for(const[f,q,w]of[[860,5,1],[1300,6,.6],[2700,7,.25]]){const b=x.createBiquadFilter(),k=x.createGain();b.type='bandpass';b.frequency.value=f;b.Q.value=q;k.gain.value=w;b.connect(k).connect(g);for(const e of[1,1.012,.5]){const s=x.createOscillator();s.type='sawtooth';s.frequency.setValueAtTime(260*e,t);s.frequency.linearRampToValueAtTime(400*e,t+d*.35);s.frequency.linearRampToValueAtTime(360*e,t+d);s.connect(b);s.start(t);s.stop(t+d)}}for(let i=0;i<5;i++)SFX.golpe(x,o,t+i*.2,150+i*20,.3,.4,.5);SFX.tono(x,o,t,120,620,.9,.09,'sawtooth')},
 ciel(x,o,t){SFX.tambor(x,o,t,.5,1.2);SFX.jaja(x,o,t+.1,6,450,.75);SFX.tono(x,o,t+1.1,190,720,.12,.15,'triangle')},
 faraon(x,o,t){const e=SFX.eco(x,o,.26,.35,.4);SFX.campana(x,e,t,220,1.8,.14,1);[293.7,311.1,370,311.1,293.7].forEach((f,i)=>SFX.flauta(x,e,t+i*.13,f*.97,f,.24,.2));for(let i=0;i<4;i++)SFX.golpe(x,o,t+.1+i*.16,5600,.06,.2,2)},
 ciber(x,o,t){[880,1318.5,1760,1174.7,2349].forEach((f,i)=>SFX.bip(x,o,t+i*.075,f,.055,.09));SFX.tono(x,o,t+.42,1600,220,.28,.16,'sawtooth');SFX.grave(x,o,t+.42,130,50,.3,.4)},
 gal(x,o,t){const e=SFX.eco(x,o,.3,.5,.5,5200);[1175,1480,1760,2217,2960].forEach((f,i)=>SFX.campana(x,e,t+i*.08,f,1.3,.08));SFX.tono(x,e,t+.1,2600,700,.8,.07);SFX.respira(x,o,t+.5,.8,.2,1)},
 jade(x,o,t){const e=SFX.eco(x,o,.3,.4,.4);SFX.campana(x,e,t,146.8,2.2,.15,1);SFX.fiera(x,e,t+.08,.85,128,.55);[587.3,698.5,880].forEach((f,i)=>SFX.cuerda(x,e,t+.7+i*.09,f,.8,.18))},
 gk(x,o,t){const e=SFX.eco(x,o,.36,.45,.42,2000);SFX.organo(x,e,t,[146.8,174.6,220],.6,.32);[0,.17,.33,.5].forEach((q,i)=>SFX.nan(x,e,t+.35+q,[132,124,118,110][i],.17,.7-i*.06));for(let i=0;i<8;i++)SFX.golpe(x,o,t+i*.05,800+azar(i)*900,.05,.14,1.1)},
 abisal(x,o,t){const e=SFX.eco(x,o,.42,.5,.5,1600);SFX.tono(x,e,t,240,96,1.1,.3,'triangle');SFX.tono(x,e,t+.12,1240,1225,.5,.1);SFX.onda(x,o,t+.2,1,2600,300,.24);for(let i=0;i<7;i++)SFX.gota(x,o,t+.4+i*.09,600+azar(i+paso(1))*900,.13)},
 tto(x,o,t){const e=SFX.eco(x,o,.26,.42,.42,4600);SFX.voces(x,e,t,[392,493.9,587.3],.9,.6);[784,987.8,1174.7,1568].forEach((f,i)=>SFX.campana(x,e,t+.1+i*.08,f,1,.08));SFX.metal(x,e,t+.45,[196,293.7,392],.5,.22)},
 fenix(x,o,t){const e=SFX.eco(x,o,.28,.42,.42,4200);SFX.ave(x,e,t,900,.9,.62);SFX.fuego(x,o,t+.05,.9,.32)},
 tiempo(x,o,t){const e=SFX.eco(x,o,.4,.48,.45,2600);for(let i=0;i<4;i++)SFX.golpe(x,o,t+i*.16,i%2?1900:3100,.03,.55,6);SFX.campana(x,e,t+.64,146.8,2.6,.24,1);SFX.nan(x,e,t+.7,140,.34,.6)},
 titan(x,o,t){/* se golpea el pecho y al terminar ruge, igual que su gesto */for(let i=0;i<6;i++){SFX.grave(x,o,t+.06+i*.24,92,40,.2,.4+i*.05);SFX.golpe(x,o,t+.06+i*.24,260,.07,.45,.8)}SFX.fiera(x,o,t+1.42,1.4,100,.85);SFX.golpe(x,o,t+1.42,210,.45,.7,.9)},
 celeste(x,o,t){const e=SFX.eco(x,o,.36,.5,.5,5600);SFX.voces(x,e,t,[523.3,659.3,784],1.3,.7);[1046.5,1318.5,1568,2093,2637].forEach((f,i)=>SFX.campana(x,e,t+.06+i*.09,f,1.5,.075))},
 origen(x,o,t){const e=SFX.eco(x,o,.42,.55,.55,5200);SFX.grave(x,o,t,70,30,1,.6);SFX.voces(x,e,t+.05,[130.8,261.6,392,523.3],1.5,.66);for(let i=0;i<12;i++)SFX.campana(x,e,t+.12+i*.07,523.3*2**([0,4,7,12,16,19][i%6]/12)*(i>5?2:1),1.1,.05);SFX.tono(x,e,t+.1,90,1400,1,.06,'sawtooth')}};
SONIDOS.voz=(x,o,t,a)=>(VOZ[a.f]||VOZ.Menki)(x,o,t);
const miVoz=(vol=1)=>sfx('voz',{f:g0().forma||g0().n,vol});
/* tocarlo: contesta con el sonido y el gesto de su fase. Las primeras, que no tienen gesto propio, usan uno que les queda */
const GESTO={Huevo:'yawn','Cría':'flap',Joven:'wave',Menki:'baile',Ancestral:'bubble'},gestoFase=()=>FORMAS[g0().forma]?.especial||GESTO[g0().n];
let tocaT=0;
function tocaFase(x,y){if(/eat|evolve/.test(act?.n)||now()-tocaT<900)return;tocaT=now();sleepT=0;miVoz();start(gestoFase(),{b:/rugido|liberar/.test(gestoFase())?1:0,toque:1});puffOf('spark',x,y,8);vozT=30+R()*30}
/* cada 35 a 70 segundos habla solo, a medio volumen y solo si nadie lo está atendiendo */
let vozT=14;
/* dormido el reloj va más despacio: se despierta cada minuto y medio o tres, hace lo de su fase y sigue durmiendo */
function hablaSolo(dt){const s=sleepT>0;if((vozT-=s?dt*.4:dt)>0||calm||!seVe||act||queue.length||waitEvo||S.hunger>70)return;vozT=35+R()*35;miVoz(s?.32:.42);start(gestoFase(),{b:/rugido|liberar/.test(gestoFase())?1:0,...(s&&{sueno:1})})}

/* ---------- música de las fases nuevas ---------- */
Object.assign(FMUS,{
 samu:[3.8,[[38,50,57,62],[43,50,55,62],[45,52,57,64],[38,50,57,65],[46,53,58,65],[43,50,55,62],[45,52,57,61],[38,50,57,62]],[62,63,67,69,70,74,75,79]],
 faraon:[3,[[38,50,57,62],[38,50,57,62],[39,51,58,63],[38,50,57,62],[43,50,55,62],[41,53,57,60],[39,51,58,63],[38,50,57,62]],[62,63,66,67,69,70,72,74]],
 ciber:[2.1,[[33,57,60,64],[33,57,60,64],[29,57,60,65],[31,59,62,67],[33,57,60,64],[36,60,64,67],[29,57,60,65],[28,56,59,64]],[69,71,72,74,76,79,81,84]],
 jade:[3.4,[[38,57,62,65],[43,59,62,67],[45,57,60,64],[38,57,62,65],[41,57,60,65],[36,55,60,64],[43,58,62,67],[38,57,62,69]],[62,65,67,69,72,74,77,79]],
 abisal:[5,[[38,50,57,62],[34,46,53,58],[43,50,55,58],[45,52,57,61],[38,50,57,60],[41,48,53,57],[34,46,53,58],[45,52,57,61]],[62,64,65,69,70,74,76,77]],
 fenix:[2.7,[[45,57,61,64],[42,57,61,66],[38,57,62,66],[40,56,59,64],[45,57,61,64],[49,56,61,64],[38,57,62,66],[40,56,59,64]],[69,71,73,76,78,81,83,85]],
 tiempo:[4,[[38,57,62,65],[46,58,62,65],[43,58,62,67],[45,57,61,64],[38,57,62,65],[41,57,60,65],[43,58,62,67],[45,55,61,64]],[62,64,65,67,69,70,73,74]],
 celeste:[4.4,[[36,55,60,64],[41,57,60,65],[43,59,62,67],[45,57,60,64],[41,57,60,65],[36,55,60,64],[38,57,62,65],[43,59,62,67]],[72,74,76,79,81,84,86,88]],
 origen:[5.2,[[36,55,60,64,71],[45,57,60,64,71],[41,57,60,65,76],[43,59,62,67,74],[40,55,59,64,71],[45,57,60,67,72],[38,57,62,65,72],[43,59,62,65,74]],[72,74,76,78,79,83,84,86]]});
const FCOMP={
 /* koto suelto, flauta de bambú y un taiko lejano */
 samu(x,o,t,d,n,a,E,al,canta){nota(x,o,t,a[0],d,.07,.3,'triangle');for(const m of a.slice(1,3))nota(x,o,t,m,d*1.1,.02,d*.3,'triangle');for(let i=0;i<8;i++)if([1,0,1,1,0,1,0,1][(i+n)%8]&&Math.random()<.75)SFX.cuerda(x,o,t+i*d/8+Math.random()*.02,hz(E[al(8)]),1,.07,1+.03*al(2));if(n%2)SFX.flauta(x,o,t+d*.2,hz(E[3+al(4)]),hz(E[2+al(5)]),d*.55,.05);SFX.tono(x,o,t,100,44,.4,.3);if(n%4==3)for(const q of[.75,.84,.92])SFX.tono(x,o,t+d*q,120,50,.25,.22)},
 /* caravana: tambor de mano, sonajas y melodía que serpentea */
 faraon(x,o,t,d,n,a,E,al,canta){nota(x,o,t,a[0],d*1.05,.08,.1,'triangle');nota(x,o,t,a[0]+7,d*1.05,.03,.2,'sawtooth');[[0,.34,95],[1.5,.2,190],[2,.26,190],[3,.3,95],[4,.34,95],[5,.18,190],[5.5,.18,190],[6,.28,190],[7,.2,190]].forEach(([i,v,f])=>SFX.tono(x,o,t+i*d/8,f*1.4,f*.6,.16,v));for(let i=0;i<8;i++)SFX.golpe(x,o,t+i*d/8,6000,.04,i%2?.07:.04,2);canta(12,.5,.5,.045,'sawtooth',0);if(n%4==2)SFX.flauta(x,o,t+d*.3,hz(E[4]),hz(E[5]),d*.5,.05)},
 /* sintetizadores de los 80 a toda velocidad */
 ciber(x,o,t,d,n,a,E,al,canta){for(let i=0;i<4;i++){SFX.tono(x,o,t+i*d/4,150,42,.18,.42);SFX.golpe(x,o,t+(i+.5)*d/4,8000,.035,.08,1);if(i%2)SFX.golpe(x,o,t+i*d/4,1800,.1,.16,.7)}for(let i=0;i<8;i++)nota(x,o,t+i*d/8,a[0]+(i%2?12:0),d/8*.8,.085,.006,'sawtooth');for(const m of a.slice(1))nota(x,o,t,m,d,.02,.05,'sawtooth');for(let i=0;i<16;i++)nota(x,o,t+i*d/16,a[1+(i*3+n)%3]+12+(i%4==3?12:0),.12,.02,.004,'square');canta(4,.6,.5,.034,'square',0)},
 /* guzheng que corre como agua, flauta y gong */
 jade(x,o,t,d,n,a,E,al,canta){nota(x,o,t,a[0],d*1.1,.08,.2,'sine');for(const m of a.slice(1))nota(x,o,t,m,d*1.2,.022,d*.35,'triangle');const l=[0,2,4,6,7,6,4,2];for(let i=0;i<8;i++)if(Math.random()<.85)SFX.cuerda(x,o,t+i*d/8,hz(E[(l[i]+n)%8]-(i<2?12:0)),.9,.055,1.015);if(n%2==0)SFX.flauta(x,o,t+d*.25,hz(E[4+al(3)]),hz(E[3+al(5)]),d*.6,.055);if(n%8==0)SFX.campana(x,o,t,98,4,.09,1);for(const[i,v]of[[0,.24],[4,.18],[6,.12]])SFX.tono(x,o,t+i*d/8,120,50,.24,v)},
 /* presión, sonar y cantos de ballena */
 abisal(x,o,t,d,n,a,E,al,canta){nota(x,o,t,a[0],d*1.2,.09,d*.2,'sine');for(const m of a.slice(1)){nota(x,o,t,m,d*1.3,.03,d*.4,'triangle');nota(x,o,t+.2,m+12.05,d*1.1,.01,d*.5,'sine')}SFX.tono(x,o,t+Math.random()*d*.2,hz(E[1+al(3)]-12),hz(E[al(4)]-12),d*.6,.07);SFX.tono(x,o,t+d*.5,1240,1230,.7,.035);for(let i=0;i<5;i++)SFX.gota(x,o,t+Math.random()*d,500+al(700),.03);canta(4,.5,2,.045,'sine',1);if(n%4==3)SFX.tono(x,o,t+d*.4,46,34,1.8,.22)},
 /* vuelo: ritmo que empuja y metales luminosos */
 fenix(x,o,t,d,n,a,E,al,canta){for(const m of a.slice(1)){nota(x,o,t,m,d*1.05,.03,.1,'sawtooth');nota(x,o,t,m+12,d,.012,.3,'triangle')}for(let i=0;i<8;i++)nota(x,o,t+i*d/8,a[0]+[0,12,7,12,0,12,7,14][i],d/8*.9,.07,.01,'triangle');for(const[i,v]of[[0,.36],[2,.16],[3,.22],[4,.34],[6,.16],[7,.24]])SFX.tono(x,o,t+i*d/8,140,48,.2,v);for(let i=0;i<8;i++)SFX.golpe(x,o,t+i*d/8,7000,.03,i%2?.06:.03,1);canta(8,juegoAhora()?.62:.5,.8,.055,'triangle',1);if(n%4==3)[69,73,76,81].forEach((m,i)=>nota(x,o,t+d*(.5+i*.11),m,.7,.04,.01,'sawtooth'))},
 /* relojería: vals de engranes y una caja que gira */
 tiempo(x,o,t,d,n,a,E,al,canta){for(let i=0;i<8;i++)SFX.golpe(x,o,t+i*d/8,i%2?1900:3000,.022,.14,6);nota(x,o,t,a[0],d,.09,.05,'triangle');for(const m of a.slice(1))nota(x,o,t,m,d*1.15,.024,d*.3,'triangle');const l=[a[1],a[2],a[3],a[2]+12,a[3],a[2]];for(let i=0;i<12;i++)nota(x,o,t+i*d/12,l[i%6]+12,.7,.026,.003,'sine');canta(6,.45,1.2,.055,'sine',1);if(n%8==0)SFX.campana(x,o,t,146.8,3.6,.1,1)},
 /* coro abierto y arpa sin prisa */
 celeste(x,o,t,d,n,a,E,al,canta){for(const m of a.slice(1)){nota(x,o,t,m,d*1.35,.036,d*.35,'triangle');nota(x,o,t+.1,m+12,d*1.2,.014,d*.45,'sawtooth')}nota(x,o,t,a[0],d*1.1,.1,.3,'sine');if(n%2==0)SFX.voces(x,o,t+.1,a.slice(1).map(hz),d*.95,.1);for(let i=0;i<16;i++){const j=i<8?i:15-i;nota(x,o,t+i*d/16,a[1+j%3]+12*(1+(j/3|0)),1.2,.02,.004,'sine')}canta(4,.6,2.2,.055,'sine',1)},
 /* todo a la vez, pero en calma: el universo respira */
 origen(x,o,t,d,n,a,E,al,canta){for(const m of a.slice(1)){nota(x,o,t,m,d*1.4,.032,d*.4,'triangle');nota(x,o,t+.15,m+12.03,d*1.25,.012,d*.5,'sine')}nota(x,o,t,a[0],d*1.15,.1,d*.2,'sine');nota(x,o,t,a[0]-12+24,d,.03,.1,'sawtooth');if(n%2)SFX.voces(x,o,t+.1,a.slice(2).map(hz),d*.9,.09);for(let i=0;i<20;i++)if((i*7+n)%5<3)nota(x,o,t+i*d/20,a[1+(i+n)%4]+12+(i%5==4?12:0),1.4,.018,.005,'sine');canta(5,.6,2.4,.055,'sine',1);SFX.tono(x,o,t,62,38,.5,.24);SFX.tono(x,o,t+.32,54,36,.4,.16);
  /* de vez en cuando se asoma otra fase */const r=n%10;if(r==2)for(let i=0;i<4;i++)SFX.cuerda(x,o,t+d*.4+i*.2,hz(E[(i*2+1)%8]),.9,.05);if(r==5)for(const q of[0,1,2])SFX.tono(x,o,t+d*.5+q*.22,130,50,.2,.2);if(r==8)SFX.flauta(x,o,t+d*.4,hz(E[5]),hz(E[4]),d*.4,.045)}};
const juegoAhora=()=>document.body.classList.contains('playing');

/* ===== vestuario.js ===== */
/* Más ropa y los colores vivos: colores con efectos animados que además cambian el fondo del perfil (tema).
   Los precios también están en la tabla "tienda" de 06-mundo.sql y 10-ciel.sql. */
/* cabellera de Teto: flequillo corto y dos coletas en espiral, como taladros. f = color, s = sombra, l = brillo */
const teto=(f,s,l)=>t=>{for(const k of[-1,1])at(k*104,-36,k*(-.13+sin(t*2.2+k)*.06),()=>{for(let i=7;i--;){const w=36-i*3.9,y=14+i*19;at(sin(t*2.6-i*.5)*i*.9,y,k*.3,()=>form(()=>el(0,0,Math.max(6,w),15),i%2?f:l,()=>blob(()=>el(k*w*.5,7,w*.8,13),i%2?s:f),3))}
  form(()=>el(0,-2,19,14),'#4a4458',()=>blob(()=>el(5,4,16,10),'#2f2a3d'),3)});
 form(()=>{c.moveTo(-106,2);c.bezierCurveTo(-124,-86,-66,-124,0,-122);c.bezierCurveTo(66,-124,124,-86,106,2);c.quadraticCurveTo(100,-22,84,-36);c.quadraticCurveTo(80,-20,66,-16);c.quadraticCurveTo(66,-38,52,-48);c.quadraticCurveTo(44,-24,24,-18);c.quadraticCurveTo(28,-40,14,-52);c.quadraticCurveTo(-2,-26,-24,-20);c.quadraticCurveTo(-18,-42,-30,-52);c.quadraticCurveTo(-46,-26,-66,-16);c.quadraticCurveTo(-64,-34,-76,-42);c.quadraticCurveTo(-98,-24,-106,2)},f,()=>{blob(()=>{c.moveTo(130,20);c.lineTo(74,-30);c.quadraticCurveTo(84,-96,30,-130);c.lineTo(140,-130)},s);line(()=>{c.moveTo(-78,-74);c.quadraticCurveTo(-40,-104,18,-104)},9,l);for(const x of[-52,-8,38])line(()=>{c.moveTo(x*.6,-110);c.quadraticCurveTo(x,-84,x*1.05,-58)},3,s)},4);
 at(6,-118,sin(t*3)*.12,()=>form(()=>{c.moveTo(-9,4);c.quadraticCurveTo(-16,-26,16,-38);c.quadraticCurveTo(4,-20,11,4)},f,0,3))};
ROPA.push(
 {id:'tetoroja',tipo:'cabeza',n:'Cabellera Teto roja',c:260,draw:teto('#e23b55','#ad2440','#ff7d8c')},
 {id:'tetoazul',tipo:'cabeza',n:'Cabellera Teto azul',c:260,draw:teto('#3b82e8','#2558b0','#86bdff')},
 {id:'vikingo',tipo:'cabeza',n:'Casco vikingo',c:180,draw(t){for(const s of[-1,1])form(()=>{c.moveTo(s*74,-78);c.quadraticCurveTo(s*140,-84,s*132,-158);c.quadraticCurveTo(s*108,-118,s*62,-106);c.closePath()},'#fff3df',()=>blob(()=>el(s*120,-96,30,14,s*-.6),'#e0cba8'));
  form(()=>{c.moveTo(-92,-42);c.bezierCurveTo(-92,-142,92,-142,92,-42);c.quadraticCurveTo(0,-74,-92,-42)},'#aab6cf',()=>{blob(()=>{c.moveTo(30,-140);c.lineTo(110,-140);c.lineTo(110,-30);c.lineTo(44,-30)},'#8390ad');blob(()=>c.rect(-13,-140,26,110),'#f3ba42')});
  line(()=>{c.moveTo(-92,-46);c.quadraticCurveTo(0,-78,92,-46)},16);line(()=>{c.moveTo(-92,-46);c.quadraticCurveTo(0,-78,92,-46)},9,'#f3ba42');for(let i=-2;i<3;i++)blob(()=>el(i*36,-61+i*i*3.4,4,4),'#8a5310')}},
 {id:'chef',tipo:'cabeza',n:'Gorro de chef',c:130,draw(t){const w=sin(t*2)*3;form(()=>{c.moveTo(-64,-64);c.bezierCurveTo(-120,-96,-84,-160,-44,-140);c.bezierCurveTo(-26,-178,30,-178,46+w,-142);c.bezierCurveTo(92+w,-158,116,-92,64,-64);c.closePath()},'#fff',()=>{blob(()=>el(60,-92,34,60),'#dfe5f5');for(const x of[-28,4,34])line(()=>{c.moveTo(x,-70);c.lineTo(x*1.2,-108)},3,'#c9d1e8')});
  form(()=>{c.moveTo(-70,-44);c.quadraticCurveTo(0,-74,70,-44);c.lineTo(68,-74);c.quadraticCurveTo(0,-100,-68,-74);c.closePath()},'#fff')}},
 {id:'pirata',tipo:'cabeza',n:'Sombrero pirata',c:220,draw(t){form(()=>{c.moveTo(-126,-44);c.quadraticCurveTo(-96,-92,-44,-92);c.quadraticCurveTo(0,-168,44,-92);c.quadraticCurveTo(96,-92,126,-44);c.quadraticCurveTo(0,-88,-126,-44)},'#33284f',()=>blob(()=>{c.moveTo(20,-170);c.lineTo(140,-170);c.lineTo(140,-30);c.lineTo(50,-60)},'#221a38'));
  line(()=>{c.moveTo(-122,-46);c.quadraticCurveTo(0,-90,122,-46)},5,'#f3ba42');at(0,-104,sin(t*2)*.05,()=>{for(const s of[-1,1])line(()=>{c.moveTo(-s*17,12);c.lineTo(s*17,-2)},5,'#fff');blob(()=>el(0,-6,13,12),'#fff');blob(()=>c.rect(-7,2,14,8),'#fff');for(const s of[-1,1])blob(()=>el(s*5,-5,3.4,4),'#33284f')})}},
 {id:'fiesta',tipo:'cabeza',n:'Gorro de Año Nuevo',c:90,temp:['1226','0110'],draw(t){form(()=>{c.moveTo(-54,-68);c.lineTo(6,-190);c.lineTo(58,-68);c.quadraticCurveTo(0,-92,-54,-68)},'#5a48d6',()=>{for(let i=0;i<4;i++)line(()=>{c.moveTo(-80,-60-i*34);c.lineTo(80,-96-i*34)},11,['#ffd84a','#ff6fa8','#5fe0d0','#ffd84a'][i])});at(6,-190,t*2,()=>{for(let i=0;i<10;i++)at(0,0,i*PI/5,()=>blob(()=>{c.moveTo(-4,0);c.lineTo(0,-24-sin(t*9+i)*5);c.lineTo(4,0)},i%2?'#ffd84a':'#ff6fa8'))});
  for(let i=0;i<8;i++){const q=(t*.5+i/8)%1;c.globalAlpha=1-q;at((azar(i)-.5)*190,-190+q*130,t*3+i,()=>blob(()=>c.rect(-4,-3,8,6),['#ffd84a','#ff6fa8','#5fe0d0','#9f7bff'][i%4]));c.globalAlpha=1}}},
 {id:'titan',tipo:'cabeza',n:'Corona del Titán',c:-1,x:'Lleva a Menki hasta Titán Primordial',draw(t){blob(()=>el(0,-104,120,70),luz(120,'rgba(90,235,255,.55)','rgba(40,90,255,0)',0,-104));for(let i=-3;i<4;i++){const h=62-Math.abs(i)*9+sin(t*8+i*2)*6;at(i*24,-70+i*i*2.6,i*.15,()=>{blob(()=>{c.moveTo(-13,0);c.quadraticCurveTo(-15,-h*.6,0,-h-16);c.quadraticCurveTo(15,-h*.6,13,0)},'#5cecff');blob(()=>{c.moveTo(-7,0);c.quadraticCurveTo(-8,-h*.4,0,-h*.8);c.quadraticCurveTo(8,-h*.4,7,0)},'#fff')})}
  form(()=>{c.moveTo(-90,-40);c.lineTo(-104,-96);c.lineTo(-58,-78);c.lineTo(-36,-112);c.lineTo(0,-84);c.lineTo(36,-112);c.lineTo(58,-78);c.lineTo(104,-96);c.lineTo(90,-40);c.quadraticCurveTo(0,-78,-90,-40)},'#1d1a33',()=>line(()=>{c.moveTo(-90,-44);c.quadraticCurveTo(0,-82,90,-44)},10,'#f3ba42'));form(()=>{c.moveTo(0,-92);c.lineTo(13,-70);c.lineTo(0,-48);c.lineTo(-13,-70);c.closePath()},'#5cecff',()=>blob(()=>el(-4,-76,4,6),'#fff'),3)}},

 {id:'corazones',tipo:'cara',n:'Lentes de corazón',c:130,draw(t){for(const s of[-1,1]){at(s*46,2,s*.08,()=>form(()=>{c.moveTo(0,32);c.bezierCurveTo(-54,-6,-28,-42,0,-16);c.bezierCurveTo(28,-42,54,-6,0,32)},'#ff5c8add',()=>{blob(()=>el(-13,-12,8,5,-.6),'#fff');blob(()=>{const x=-50+(t*50)%150;c.moveTo(x,-40);c.lineTo(x+14,-40);c.lineTo(x-10,40);c.lineTo(x-24,40)},'#ffffff55')},4.5));line(()=>{c.moveTo(s*82,-6);c.lineTo(s*104,-12)},5)}line(()=>c.arc(0,2,14,PI*1.15,PI*1.85),5)}},
 {id:'parche',tipo:'cara',n:'Parche de pirata',c:90,draw(){line(()=>{c.moveTo(-108,-34);c.quadraticCurveTo(0,-54,108,14)},5);form(()=>{c.moveTo(18,-24);c.quadraticCurveTo(48,-34,78,-14);c.quadraticCurveTo(76,28,48,32);c.quadraticCurveTo(20,26,18,-24)},'#2c2440',()=>blob(()=>el(38,-8,10,6,-.5),'#57507e'),4)}},
 {id:'kitsune',tipo:'cara',n:'Máscara kitsune',c:260,draw(t){at(66,-66,.42+sin(t*2)*.03,()=>{for(const s of[-1,1])form(()=>{c.moveTo(s*12,-34);c.lineTo(s*42,-66);c.lineTo(s*44,-18)},'#fff',()=>blob(()=>{c.moveTo(s*22,-34);c.lineTo(s*38,-54);c.lineTo(s*38,-24)},'#e23d4c'),3);form(()=>{c.moveTo(0,-44);c.bezierCurveTo(54,-46,56,4,26,26);c.lineTo(0,44);c.lineTo(-26,26);c.bezierCurveTo(-56,4,-54,-46,0,-44)},'#fff',()=>{for(const s of[-1,1]){line(()=>{c.moveTo(s*11,-6);c.quadraticCurveTo(s*22,-18,s*34,-10)},6,'#e23d4c');for(let i=0;i<2;i++)line(()=>{c.moveTo(s*40,8+i*9);c.lineTo(s*24,10+i*7)},3,'#e23d4c')}blob(()=>el(0,-30,5,9),'#e23d4c')});blob(()=>el(0,30,6,4),C.ln);line(()=>{c.moveTo(-34,-20);c.quadraticCurveTo(-60,10,-52+sin(t*3)*4,52)},4,'#e23d4c')},.82)}},

 {id:'medalla',tipo:'cuello',n:'Medalla de oro',c:150,draw(t,Wb,Hb){for(const s of[-1,1])form(()=>{c.moveTo(s*62,-Hb+2);c.lineTo(s*78,-Hb+14);c.lineTo(s*4,-Hb+78);c.lineTo(-s*2,-Hb+60)},s<0?'#d8473f':'#2f62c9',0,3);at(0,-Hb+92,sin(t*2.4)*.12,()=>{form(()=>el(0,0,27,27),'#f6c445',()=>blob(()=>el(9,11,25,23),'#d99a27'));estrella(0,0,17,'#fff3b8');const p=t%2.5;if(p<.6)estrella(-14+p*46,-12,10*sin(p/.6*PI),'#fff',p*3)})}},
 {id:'perlas',tipo:'cuello',n:'Collar de perlas',c:200,draw(t,Wb,Hb){for(let i=0;i<13;i++){const a=PI*(.06+.88*i/12),x=Math.cos(a)*80,y=-Hb+2+sin(a)*46,r=i==6?13:8.5;form(()=>el(x,y,r,r),i==6?'#ffb3dd':'#fff6fb',()=>blob(()=>el(x+3,y+4,r*.8,r*.7),i==6?'#e07fb8':'#e3d5ec'),2.4);blob(()=>el(x-r*.3,y-r*.35,r*.25*(1+.5*sin(t*4+i)),r*.2),'#fff')}}},
 {id:'hawaiano',tipo:'cuello',n:'Collar hawaiano',c:120,draw(t,Wb,Hb){for(let i=0;i<9;i++){const a=PI*(.04+.92*i/8);flor(Math.cos(a)*82,-Hb+2+sin(a)*50,17,['#ff6f8f','#ffd15c','#ff9d4d','#fff','#c86fe0'][i%5],sin(t*1.7+i)*.3)}}},

 {id:'kimono',tipo:'cuerpo',n:'Kimono de cerezos',c:320,manga:['#f28fb0','#d86a92'],draw(t,Wb,Hb){tela(Wb,Hb,()=>{blob(()=>c.rect(-300,-Hb,600,Hb+20),'#f28fb0');blob(()=>c.rect(Wb*.4,-Hb,300,Hb+20),'#d86a92');for(let i=0;i<9;i++)flor((azar(i)-.5)*Wb*2,-Hb*(.1+azar(i+5)*.8),9+azar(i)*4,'#fff0f5',i+sin(t+i)*.2,'#ffd15c');for(const s of[1,-1])line(()=>{c.moveTo(s*54,-Hb-4);c.lineTo(-s*24,-Hb*.42)},16,s<0?'#fff':'#ffe3ee')});tela(Wb,Hb,()=>{blob(()=>c.rect(-300,-Hb*.46,600,Hb*.2),'#4a3fa3');line(()=>{c.moveTo(-300,-Hb*.36);c.lineTo(300,-Hb*.36)},5,'#ffd15c')})}},
 {id:'armadura',tipo:'cuerpo',n:'Armadura de caballero',c:450,manga:['#b9c4dc','#8c98b5'],draw(t,Wb,Hb){tela(Wb,Hb,()=>{blob(()=>c.rect(-300,-Hb,600,Hb+20),'#b9c4dc');blob(()=>{c.moveTo(Wb*.3,-Hb);c.lineTo(300,-Hb);c.lineTo(300,20);c.lineTo(Wb*.2,20)},'#8c98b5');line(()=>{c.moveTo(0,-Hb);c.lineTo(0,-Hb*.34)},4);for(let i=0;i<3;i++)line(()=>{c.moveTo(-300,-Hb*(.34-i*.11)-16);c.quadraticCurveTo(0,-Hb*(.34-i*.11)+10,300,-Hb*(.34-i*.11)-16)},4);const x=-Wb*1.4+(t*90)%(Wb*4);blob(()=>{c.moveTo(x,-Hb);c.lineTo(x+22,-Hb);c.lineTo(x-20,20);c.lineTo(x-42,20)},'#ffffff88')});
   form(()=>{c.moveTo(-26,-Hb*.68);c.lineTo(26,-Hb*.68);c.quadraticCurveTo(28,-Hb*.42,0,-Hb*.34);c.quadraticCurveTo(-28,-Hb*.42,-26,-Hb*.68)},'#d8473f',()=>blob(()=>c.rect(0,-Hb,40,Hb),'#a82f35'));estrella(0,-Hb*.54,13,'#f6c445')}},
 {id:'sueter',tipo:'cuerpo',n:'Suéter tejido',c:140,manga:['#5aa88a','#3f8a6d'],draw(t,Wb,Hb){tela(Wb,Hb,()=>{blob(()=>c.rect(-300,-Hb,600,Hb*.84),'#5aa88a');for(let r=0;r<3;r++)line(()=>{for(let i=-9;i<10;i++)c.lineTo(i*15,-Hb*(.7-r*.2)+(i%2?9:-9))},6,['#fff3df','#ffd15c','#fff3df'][r]);line(()=>{c.moveTo(-300,-Hb*.16);c.lineTo(300,-Hb*.16)},14,'#3f8a6d')});at(0,-Hb*.46,sin(t*3)*.08,()=>form(()=>{c.moveTo(0,16);c.bezierCurveTo(-28,-6,-14,-24,0,-9);c.bezierCurveTo(14,-24,28,-6,0,16)},'#ff6f83',0,3))}},

 {id:'mariposa',tipo:'espalda',n:'Alas de mariposa',c:420,draw(t,Wb,Hb){const w=.86+sin(t*5)*.2;for(const s of[-1,1])at(s*26,-Hb*.62,0,()=>{form(()=>{c.moveTo(0,10);c.bezierCurveTo(60,10,150,60,120,120);c.bezierCurveTo(70,150,14,80,0,24)},'#ffb02e',()=>{blob(()=>el(96,94,22,18),'#fff3b0');line(()=>{c.moveTo(0,14);c.lineTo(110,110)},5,'#6b2c10')},5);form(()=>{c.moveTo(0,0);c.bezierCurveTo(30,-140,170,-170,196,-92);c.bezierCurveTo(196,-16,90,34,0,18)},luz(200,'#ffd84a','#f0622e'),()=>{for(const[x,y,r]of[[150,-104,20],[104,-54,15],[172,-62,10]])blob(()=>el(x,y,r,r*.8),'#fff3c9');for(const[x,y]of[[180,-110],[186,-50],[90,-120]])line(()=>{c.moveTo(0,6);c.lineTo(x,y)},4,'#6b2c10')},6)},s*w,1)}},
 {id:'katanas',tipo:'espalda',n:'Katanas cruzadas',c:380,draw(t,Wb,Hb){for(const s of[-1,1])at(s*Wb*.42,-Hb*.7,s*1.02+sin(t*1.8)*.012,()=>{form(()=>c.roundRect(-10,-20,20,250,8),'#33284f',()=>blob(()=>c.rect(2,-20,10,250),'#221a38'));form(()=>c.roundRect(-9,-150,18,82,6),'#d8473f',()=>{for(let i=0;i<5;i++)line(()=>{c.moveTo(-10,-140+i*16);c.lineTo(10,-130+i*16)},3,'#fff3df')},3.4);form(()=>c.roundRect(-24,-70,48,12,5),'#f6c445',0,3);const p=(t+s)%3;if(p<.5)estrella(0,-150+p*180,12*sin(p*2*PI),'#fff',p*4)})}},
 {id:'globos',tipo:'espalda',n:'Globos de colores',c:240,draw(t,Wb,Hb){[[-120,-310,'#ff6f83'],[-60,-360,'#ffd15c'],[70,-366,'#5fc8f2'],[130,-306,'#a98af2']].forEach(([x,y,f],i)=>{const u=x*1.3+sin(t*1.4+i)*11,v=y-10+sin(t*1.9+i*2)*7;line(()=>{c.moveTo(0,-Hb*.5);c.quadraticCurveTo(x*.4,-Hb*.9,u,v+46)},2.6);form(()=>{c.moveTo(u,v+46);c.bezierCurveTo(u-52,v+16,u-42,v-48,u,v-48);c.bezierCurveTo(u+42,v-48,u+52,v+16,u,v+46)},f,()=>blob(()=>el(u-15,v-20,8,14,.4),'#ffffffaa'),3.4)})}},
 {id:'manto',tipo:'espalda',n:'Manto del Titán',c:-1,x:'Lleva a Menki hasta Titán Primordial',draw(t,Wb,Hb){blob(()=>el(0,-Hb*.8,Wb*2.4,Hb*1.1),luz(Wb*2.4,'rgba(80,220,255,.5)','rgba(40,60,255,0)',0,-Hb*.8));const w=i=>sin(t*2.8+i*1.4)*12;for(const[k,f,h]of[[1.9,'#1d1a33',8],[1.62,'#a3203d',0]])form(()=>{c.moveTo(-46,-Hb-4);c.bezierCurveTo(-Wb*1.2,-Hb*.9,-Wb*k+w(0),-Hb*.4,-Wb*k+w(1),h);for(let i=0;i<5;i++){const x=-Wb*k+(i+1)*Wb*k*.4;c.quadraticCurveTo(x-Wb*k*.2,-36+w(i),x+(i<4?w(i+1)*.4:0),h)}c.bezierCurveTo(Wb*k+w(3),-Hb*.4,Wb*1.2,-Hb*.9,46,-Hb-4)},f,0,4);
  for(const s of[-1,1])form(()=>{c.moveTo(s*40,-Hb-6);c.quadraticCurveTo(s*Wb*1.1,-Hb*1.12,s*Wb*1.28,-Hb*.72);c.quadraticCurveTo(s*Wb*.8,-Hb*.8,s*40,-Hb+20)},'#2b2748',()=>line(()=>{c.moveTo(s*40,-Hb+18);c.quadraticCurveTo(s*Wb*.8,-Hb*.8,s*Wb*1.28,-Hb*.72)},8,'#f3ba42'))}},

 {id:'neon',tipo:'marco',n:'Neón',c:220},{id:'petalos',tipo:'marco',n:'Pétalos',c:260},{id:'rayo',tipo:'marco',n:'Rayo',c:340});

/* ---------- colores vivos ----------
   pal: paleta fija o que cambia con el tiempo. tema: fondo del perfil. Las piezas usan los mismos nombres que FORMAS. */
const humo=(t,n,f,Wb,Hb,k=1)=>{for(let i=0;i<n;i++){const q=(t*.22*k+i/n)%1,x=(azar(i)-.5)*Wb*3.4+sin(t*1.3+i)*16,r=18+q*44;c.globalAlpha=sin(q*PI)*.5;blob(()=>el(x,-q*(Hb+190),r,r),f);c.globalAlpha=1}};
const cuernos=(f,f2,k=1)=>{for(const s of[-1,1])form(()=>{c.moveTo(s*34,-74);c.quadraticCurveTo(s*40,-132*k,s*88,-150*k);c.quadraticCurveTo(s*74,-104,s*72,-56);c.closePath()},f,()=>blob(()=>{c.moveTo(s*60,-60);c.quadraticCurveTo(s*62,-112,s*90,-150*k);c.lineTo(s*96,-60)},f2),3.6)};
const mezcla=(a,b,q)=>{const n=i=>[a,b].map(x=>parseInt(x.slice(i,i+2),16)),h=i=>{const[u,v]=n(i);return Math.round(u+(v-u)*q).toString(16).padStart(2,'0')};return'#'+h(1)+h(3)+h(5)};
const AZUL={fur:'#4cc8f5',dk:'#2494cf',lt:'#c4f4ff',bk:'#1c5fa8',bs:'#12406f',bl:'#b8f3ff',b2:'#5cc9ee',ta:'#dcf8ff',ts:'#9adcf2',o1:'#0c3560',o2:'#2f9cf0',bi:'#164b80'},VERDE={fur:'#7fe04a',dk:'#46a82a',lt:'#eaffb0',bk:'#2c6b1c',bs:'#1c4712',bl:'#f4ff8a',b2:'#b4dc3a',ta:'#f1ffcf',ts:'#bfe887',o1:'#20480e',o2:'#e9f6d0',bi:'#235214'};
const fase=t=>{const q=(t%12)/6,k=q%1,s=k<.12?k/.12:1,e=s*s*(3-2*s);return q<1?1-e:e}; // 0 = azul, 1 = verde
const AURORAS=['#46f0b0','#5fd0ff','#a07bff','#f07bd8'];
/* cortinas de luz que ondean */
const cortina=(i,x0,x1,y,h,k)=>{const n=11,f=AURORAS[i%4],on=q=>sin(T*.7+q*5+i*1.7)*22+sin(T*1.1+q*9+i)*9,g=c.createLinearGradient(0,y-h,0,y+30);g.addColorStop(0,f+'00');g.addColorStop(.55,f+k);g.addColorStop(1,f+'00');const al=c.globalAlpha,m=(x1-x0)/n;for(let j=0;j<n;j++){const a=j/n,b=(j+1)/n;c.globalAlpha=al*sin((j+.5)/n*PI)*(.72+.28*sin(T*1.3+j*2.1+i));blob(()=>{c.moveTo(x0+j*m,y+on(a));c.lineTo(x0+j*m+m+.6,y+on(b));c.lineTo(x0+j*m+m+14.6,y-h+on(b+.12));c.lineTo(x0+j*m+14,y-h+on(a+.12))},g)}c.globalAlpha=al};
const VIVOS={
 boreal:{n:'Aurora boreal',c:0,x:'Regalo por entrar',pal:t=>{const q=.5+.5*sin(t*.55);return{fur:mezcla('#2fbf9f','#7a5fe0',q),dk:mezcla('#1b8478','#5038ae',q),lt:mezcla('#a9ffdf','#d3c2ff',q),wh:'#f2fffb',ws:'#c4e6e6',bk:'#171a4a',bs:'#0c0e2e',bl:mezcla('#6affc4','#c48bff',1-q),b2:mezcla('#27b58c','#7a48d8',1-q),ta:mezcla('#b9ffe6','#dccbff',q),ts:mezcla('#6fd8bd','#a48ae6',q),o1:'#0a1238',o2:mezcla('#35e0a8','#a06bff',1-q),bi:'#171a4a'}},
  atras(g,Wb,Hb){blob(()=>el(0,-Hb*.85,270,270),luz(270,'rgba(20,24,74,.8)','rgba(20,24,74,0)',0,-Hb*.85));for(let i=0;i<4;i++)cortina(i,-300+i*18,300-i*22,-Hb*.55-i*34,Hb*.9+70,'a0');for(let i=0;i<12;i++){c.globalAlpha=.35+.6*Math.abs(sin(T*1.3+i*2));estrella((azar(i)-.5)*500,-Hb*.5-azar(i+6)*330,3+azar(i+2)*5,'#ffffff',i)}c.globalAlpha=1},
  torso(g,Wb,Hb){for(let i=0;i<3;i++)line(()=>{for(let j=0;j<7;j++)c.lineTo((j/6-.5)*Wb*1.25,-Hb*(.62-i*.17)+sin(T*1.6+j*.9+i*1.4)*9)},5,AURORAS[(i+(T*.5|0))%4]+'bb')},
  cabeza(ro){if(ro?.cabeza)return;for(let i=0;i<5;i++){const a=(i-2)*.36,h=34+(i%2?0:14)+sin(T*2.4+i)*4;at(sin(a)*96,-60-Math.cos(a)*28,a,()=>form(()=>{c.moveTo(-9,6);c.lineTo(0,-h);c.lineTo(9,6);c.closePath()},AURORAS[i%4],()=>blob(()=>c.rect(0,-80,20,100),'#ffffff66'),3))}},
  frente(g,Wb,Hb){for(let i=0;i<10;i++){const q=(T*(.12+azar(i)*.12)+azar(i+3))%1,x=(azar(i+6)-.5)*480+sin(T*1.4+i)*26;c.globalAlpha=sin(q*PI);estrella(x,-q*(Hb+210),4+azar(i)*6,AURORAS[i%4],T+i);c.globalAlpha=1}}},
 sombra:{n:'Sombría',c:1200,pal:{fur:'#3a3b4d',dk:'#23242f',lt:'#5d5f78',wh:'#c9ccda',ws:'#9a9db2',bk:'#15151d',bs:'#0b0b10',bl:'#6b6f8c',b2:'#474a61',ta:'#565a70',ts:'#363947',o1:'#0a0a10',o2:'#dfe6ff',bi:'#15151d'},
  atras(g,Wb,Hb){blob(()=>el(0,-Hb*.8,250,250),luz(250,'rgba(20,20,34,.8)','rgba(20,20,34,0)',0,-Hb*.8));humo(T,8,'#1b1c29',Wb,Hb);for(const s of[-1,1])for(let i=0;i<3;i++){const w=sin(T*1.8+i+s)*16;line(()=>{c.moveTo(s*Wb*.7,-24-i*30);c.bezierCurveTo(s*(Wb+60),-20-i*50+w,s*(Wb+40),-120-i*36-w,s*(Wb+110-i*16),-130-i*50+w)},16-i*3,'#1b1c29')}},
  frente(g,Wb,Hb){for(let i=0;i<4;i++){const a=T*.7+i*PI/2,x=Math.cos(a)*200,y=-Hb-10+sin(a*2)*40;c.globalAlpha=.55+.45*sin(T*3+i);for(const s of[-1,1])blob(()=>el(x+s*8,y,4.6,7,s*.3),'#e8ecff');c.globalAlpha=1}for(let i=0;i<4;i++){const q=(T*.2+i/4)%1,x=(i%2?1:-1)*(Wb*.9+i*14)+sin(T+i)*14,y=-q*(Hb+60),r=30+q*34;c.globalAlpha=sin(q*PI)*.7;blob(()=>el(x,y,r,r),luz(r,'rgba(24,25,38,.9)','rgba(24,25,38,0)',x,y));c.globalAlpha=1}}},
 cute:{n:'Algodón de azúcar',c:1200,pal:{fur:'#ffb3d9',dk:'#f089bd',lt:'#ffe0f1',bk:'#a98af2',bs:'#8a69d8',bl:'#8fe6f5',b2:'#62c9e0',ta:'#fff3fa',ts:'#ffd0e8',o1:'#6b2a5a',o2:'#ff7fc0',bi:'#c25a9a'},
  atras(g,Wb,Hb){['#ff9db8','#ffd08a','#fff3a0','#b5f0c0','#a9dcff','#d3b8ff'].forEach((f,i)=>line(()=>c.arc(0,-40,268-i*15,PI*1.06,PI*1.94),15,f));for(const s of[-1,1])for(let i=0;i<4;i++)blob(()=>el(s*(238+(i-1.5)*26),-24-(i%3?22:0),32,28),'#fff')},
  cabeza(ro){if(ro?.cabeza)return;at(52,-84,.3+sin(T*2)*.05,()=>{for(const s of[-1,1])form(()=>{c.moveTo(0,0);c.bezierCurveTo(s*18,-34,s*56,-30,s*48,0);c.bezierCurveTo(s*56,28,s*18,30,0,0)},'#ff6fb0',()=>blob(()=>el(s*30,8,16,9),'#e04c92'),3.4);form(()=>el(0,0,11,12),'#ff9dcb',0,3)})},
  frente(g,Wb,Hb){for(let i=0;i<9;i++){const q=(T*.28+i/9)%1;c.globalAlpha=sin(q*PI);const x=(azar(i)-.5)*470,y=-q*(Hb+200);if(i%3)at(x,y,sin(T+i)*.3,()=>form(()=>{c.moveTo(0,9);c.bezierCurveTo(-18,-4,-9,-15,0,-6);c.bezierCurveTo(9,-15,18,-4,0,9)},i%2?'#ff7fb0':'#ffc0dc',0,2),1+azar(i)*.6);else estrella(x,y,12,'#fff6a8',T+i);c.globalAlpha=1}}},
 infierno:{n:'Inferno',c:1500,pal:{fur:'#c9362a',dk:'#8a1c1c',lt:'#ff8a4a',wh:'#ffe3c2',ws:'#f0b98a',bk:'#2b1016',bs:'#17070b',bl:'#ff9a2e',b2:'#e2561c',ta:'#ff9a3d',ts:'#d8401f',o1:'#4a0d0a',o2:'#ffb52e',bi:'#2b1016'},
  atras(g,Wb,Hb){const h=Hb+240;llama(Wb+120,h,luz(h,'rgba(255,120,30,.85)','rgba(190,20,20,.2)',0,-h*.4),3);llama(Wb+60,h*.8,luz(h*.8,'rgba(255,226,120,.9)','rgba(255,130,30,.3)',0,-h*.3),60);for(let i=0;i<7;i++){const x=(i-3)*62;blob(()=>{c.moveTo(x-24,8);c.quadraticCurveTo(x-20,-30,x+(chispa(i)-.5)*22,-56-chispa(i+9)*44);c.quadraticCurveTo(x+20,-30,x+24,8)},i%2?'#ff7a1f':'#ffb02e')}},
  torso(g,Wb,Hb){for(const[x,y,a]of[[-.62,-.5,.3],[.62,-.62,-.4],[-.5,-.16,-.2],[.58,-.24,.5]])at(x*Wb,y*Hb,a,()=>line(()=>{c.moveTo(-14,-12);c.lineTo(0,0);c.lineTo(-6,14);c.moveTo(0,0);c.lineTo(15,-5)},4,sin(T*5+x*9)>0?'#ffd15c':'#ff8a2e'))},
  cabeza(ro){if(!ro?.cabeza)cuernos('#3a161c','#1f0a0f')},
  frente(g,Wb,Hb){for(let i=0;i<12;i++){const q=(T*(.4+azar(i)*.4)+azar(i+3))%1;c.globalAlpha=1-q;blob(()=>el((azar(i+6)-.5)*420+sin(T*3+i)*12,-q*(Hb+230),3+azar(i)*4,3+azar(i)*4),i%2?'#ffd15c':'#ff7a2e');c.globalAlpha=1}}},
 vampiro:{n:'Conde vampiro',c:1800,pal:{fur:'#6b6480',dk:'#463f5c',lt:'#9a92b5',wh:'#f7eef2',ws:'#d8c3cf',bk:'#1c0d16',bs:'#0e060b',bl:'#c21f3f',b2:'#7d1029',ta:'#8d86a5',ts:'#5b546f',o1:'#4a0614',o2:'#ff2f55',bi:'#1c0d16'},
  atras(g,Wb,Hb){blob(()=>el(0,-Hb-20,196,196),'#c8243f');blob(()=>el(-50,-Hb-60,40,34),'#a81730');blob(()=>el(70,-Hb+30,28,24),'#a81730');for(const s of[-1,1])form(()=>{c.moveTo(s*24,-Hb+20);c.quadraticCurveTo(s*Wb*1.2,-Hb*1.05,s*Wb*1.55,-Hb-92);c.quadraticCurveTo(s*Wb*1.75,-Hb*.4,s*Wb*1.5+sin(T*2+s)*8,2);c.quadraticCurveTo(s*Wb*1.1,-30,s*Wb*.6,0)},'#1c0d16',()=>blob(()=>{c.moveTo(s*20,-Hb+30);c.quadraticCurveTo(s*Wb*1.15,-Hb*.95,s*Wb*1.42,-Hb-60);c.quadraticCurveTo(s*Wb*1.4,-Hb*.4,s*Wb*1.2,-10);c.lineTo(s*Wb*.6,0)},'#a01531'),4)},
  cabeza(ro){for(const s of[-1,1])form(()=>{c.moveTo(s*14,41);c.lineTo(s*9,60);c.lineTo(s*4,42)},'#fff',0,2.4);if(!ro?.cabeza)form(()=>{c.moveTo(-92,-34);c.bezierCurveTo(-88,-118,88,-118,92,-34);c.quadraticCurveTo(60,-66,30,-66);c.lineTo(0,-28);c.lineTo(-30,-66);c.quadraticCurveTo(-60,-66,-92,-34)},'#1c0d16',()=>blob(()=>el(-30,-88,36,8,-.2),'#4a2a3d'))},
  frente(g,Wb,Hb){for(let i=0;i<5;i++){const a=T*(.6+azar(i)*.3)+i*1.3;murcielago(Math.cos(a)*(190+i*16),-Hb-50-i*28+sin(a*2)*40,.7+azar(i)*.4,i)}for(let i=0;i<3;i++){const q=(T*.4+i/3)%1;c.globalAlpha=1-q;const x=(i-1)*150,y=-Hb+q*Hb;blob(()=>{c.moveTo(x,y-11);c.quadraticCurveTo(x+8,y+4,x,y+7);c.quadraticCurveTo(x-8,y+4,x,y-11)},'#d81f42');c.globalAlpha=1}}},
 furia:{n:'Furia legendaria',c:-1,x:'30 días de racha',pal:t=>{const q=fase(t),o={};for(const k in AZUL)o[k]=mezcla(AZUL[k],VERDE[k],q);return o},
  atras(g,Wb,Hb){const q=fase(T),h=(Hb+240)*(1+q*.12),a=mezcla('#4fd8ff','#a8ff3a',q),b=mezcla('#e2fbff','#f6ffb0',q),cambio=Math.abs(q-.5)<.49;c.globalAlpha=.55;llama(Wb+104+q*26,h,a,5);c.globalAlpha=.8;llama(Wb+52+q*18,h*.84,b,70);c.globalAlpha=1;for(let i=0;i<(q>.5?4:2);i++)if(chispa(i+20,9)<.45){const s=i%2?1:-1;rayo(s*(Wb+20),-40-chispa(i+30,9)*80,s*(Wb+90),-Hb-60-chispa(i+40,9)*140,i*20,a)}
   if(cambio)blob(()=>el(0,-Hb*.8,300,300),luz(300,'rgba(255,255,255,.95)','rgba(255,255,255,0)',0,-Hb*.8))},
  cabeza(ro){if(ro?.cabeza)return;const q=fase(T),f=mezcla('#3cc4f8','#8fe83a',q),d=mezcla('#1f8fd0','#4fb428',q),k=1+q*.24,v=i=>(chispa(i,14)-.5)*8;form(()=>{c.moveTo(-90,-32);[[-140,-96,-84,-96],[-112,-172,-54,-126],[-56,-222,-20,-140],[14,-250,34,-136],[84,-206,64,-118],[128,-150,88,-92],[142,-84,90,-32]].forEach(([x,y,u,w],i)=>{c.quadraticCurveTo(x*.72,y*.72,x*k+v(i),y*k+v(i+5));c.quadraticCurveTo((x+u)*.52,(y+w)*.52,u,w)});c.quadraticCurveTo(60,-66,30,-58);c.lineTo(20,-22);c.lineTo(-4,-60);c.lineTo(-30,-28);c.quadraticCurveTo(-40,-60,-90,-32)},f,()=>{blob(()=>{c.moveTo(160,-20);c.lineTo(30,-30);c.quadraticCurveTo(60,-120,26,-300);c.lineTo(190,-300)},d);for(const[x,u,w]of[[-60,-100,-150],[-26,-48,-196],[14,16,-214]])line(()=>{c.moveTo(x,-76);c.lineTo(u*k,w*k)},6,mezcla('#d8f8ff','#f2ffb0',q))},4)},
  frente(g,Wb,Hb){const f=mezcla('#8fe8ff','#d8ff6a',fase(T));for(let i=0;i<9;i++){const q=(T*(.6+azar(i)*.5)+azar(i+4))%1;c.globalAlpha=1-q;estrella((azar(i+8)-.5)*Wb*4,-q*(Hb+200),6+azar(i)*6,f,T*2);c.globalAlpha=1}}}};
for(const id in VIVOS){const v=VIVOS[id];ROPA.push({id,tipo:'color',n:v.n,c:v.c,x:v.x,pal:v.pal,viva:v})}
/* fondo del perfil según el color que lleva puesto */
const temaDe=pu=>VIVOS[pu?.color]?pu.color:'';

/* ===== exclusivos.js ===== */
/* Colores exclusivos: solo los gana quien da el último golpe a cada monstruo de fin de mes. No se venden.
   Usan los mismos nombres que los colores vivos (vestuario.js) y su id es el del monstruo. */
const EXCLUSIVOS={
 risas:{n:'Carcajada',x:'Último golpe a Don Risas',pal:{fur:'#f4eefc',dk:'#c9b4e6',lt:'#ffffff',wh:'#fff',ws:'#e3d3f2',bk:'#c2204f',bs:'#7d1033',bl:'#35c46a',b2:'#1f8f48',ta:'#ffe14a',ts:'#e0a01f',o1:'#3a0a3a',o2:'#ff3d7a',bi:'#c2204f'},
  atras(g,Wb,Hb){at(0,-Hb*.86,T*.22,()=>{for(let i=0;i<14;i++)blob(()=>{c.moveTo(0,0);const a=i*PI/7;c.arc(0,0,262,a,a+PI/14);c.closePath()},i%2?'#c2204fcc':'#5b1b7acc')});for(const s of[-1,1])for(let i=0;i<2;i++){const x=s*(170+i*52),y=-Hb-70-i*46+sin(T*1.6+i+s)*12;line(()=>{c.moveTo(x*.5,-20);c.quadraticCurveTo(x*.8,y*.4,x,y+38)},2.6);form(()=>el(x,y,28,34),['#ffd23a','#35c46a'][i],()=>blob(()=>el(x-9,y-12,7,11,.4),'#ffffffaa'),3)}},
  torso(g,Wb,Hb){for(let i=0;i<3;i++)at(0,-Hb*(.66-i*.2),T+i,()=>{for(let k=0;k<6;k++)at(0,0,k*PI/3,()=>form(()=>el(0,-10,6,8),['#ff3d7a','#35c46a','#ffd23a'][i],0,2.4))})},
  cabeza(ro){if(!ro?.cabeza)for(const s of[-1,0,1])at(s*70,-66-(s?0:30),s*.4+sin(T*3+s)*.08,()=>{for(let i=0;i<7;i++){const a=i*PI*2/7;form(()=>el(Math.cos(a)*22,sin(a)*20,17,16),s?'#ff3d7a':'#35c46a',0,2.8)}blob(()=>el(0,0,22,20),s?'#ff3d7a':'#35c46a')});if(!ro?.cara){for(const s of[-1,1])blob(()=>{c.moveTo(s*46,-36);c.lineTo(s*56,-20);c.lineTo(s*36,-20)},'#5b1b7a');form(()=>el(0,26,17,16),'#ff2e4d',()=>blob(()=>el(-5,20,6,4),'#fff'),3)}},
  frente(g,Wb,Hb){for(let i=0;i<14;i++){const q=(T*(.2+azar(i)*.2)+azar(i+3))%1;c.globalAlpha=sin(q*PI);at((azar(i+6)-.5)*520+sin(T+i)*20,-Hb-190+q*(Hb+180),T*3+i,()=>blob(()=>c.rect(-6,-4,12,8),['#ff3d7a','#ffd23a','#35c46a','#5fc8f2'][i%4]));c.globalAlpha=1}}},
 hueso:{n:'Rey de huesos',x:'Último golpe a Huesón',pal:{fur:'#e9e4d2',dk:'#b3aa92',lt:'#fffdf2',wh:'#f7f3e6',ws:'#cbc3ac',bk:'#262338',bs:'#14121f',bl:'#58e0a0',b2:'#2c9c6b',ta:'#d8d2bd',ts:'#9d957e',o1:'#0c1a14',o2:'#58ffb0',bi:'#262338'},
  atras(g,Wb,Hb){blob(()=>el(0,-Hb*.8,270,270),luz(270,'rgba(70,240,160,.5)','rgba(10,60,50,0)',0,-Hb*.8));for(const s of[-1,1])for(let i=0;i<3;i++){const x=s*(150+i*46),h=70+i%2*26;form(()=>{c.moveTo(x-22,6);c.lineTo(x-22,-h);c.quadraticCurveTo(x,-h-30,x+22,-h);c.lineTo(x+22,6)},'#4a4660',()=>{blob(()=>c.rect(x+4,-140,30,150),'#363248');line(()=>{c.moveTo(x-10,-h+8);c.lineTo(x+10,-h+8);c.moveTo(x,-h-8);c.lineTo(x,-h+30)},4,'#8d88a8')},3)}},
  torso(g,Wb,Hb){for(let i=0;i<4;i++)line(()=>{const y=-Hb*(.72-i*.13),w=Wb*(.56-i*.05);c.moveTo(-w,y+10);c.quadraticCurveTo(-w*.4,y-12,0,y);c.quadraticCurveTo(w*.4,y-12,w,y+10)},8,'#8f8873');line(()=>{c.moveTo(0,-Hb*.78);c.lineTo(0,-Hb*.26)},9,'#8f8873')},
  cabeza(ro){if(!ro?.cabeza){form(()=>{c.moveTo(-78,-50);c.lineTo(-92,-112);c.lineTo(-48,-84);c.lineTo(-24,-128);c.lineTo(0,-92);c.lineTo(24,-128);c.lineTo(48,-84);c.lineTo(92,-112);c.lineTo(78,-50);c.quadraticCurveTo(0,-84,-78,-50)},'#c9a14a',()=>blob(()=>c.rect(20,-140,90,100),'#96722c'));for(const x of[-46,0,46])form(()=>el(x,-76,7,8),'#58ffb0',0,2.4)}for(const s of[-1,1])blob(()=>el(s*46,2,27,27),`rgba(88,255,176,${.22+.16*sin(T*4)})`)},
  frente(g,Wb,Hb){for(let i=0;i<6;i++){const q=(T*.24+i/6)%1,x=(azar(i)-.5)*420+sin(T*2+i)*22,y=-q*(Hb+190);c.globalAlpha=sin(q*PI)*.9;at(x,y,0,()=>{blob(()=>{c.moveTo(-13,0);c.quadraticCurveTo(-15,-22,0,-24);c.quadraticCurveTo(15,-22,13,0);c.quadraticCurveTo(6,20+sin(T*6+i)*6,sin(T*4+i)*8,38);c.quadraticCurveTo(-8,18,-13,0)},'#a8ffd6');for(const s of[-1,1])blob(()=>el(s*5,-8,3,4.4),'#14322a')});c.globalAlpha=1}}},
 ceniza:{n:'Sangre de dragón',x:'Último golpe a Vorax',pal:t=>({fur:mezcla('#8f1d24','#d8431f',.5+.5*sin(t*2)),dk:'#571019',lt:'#ff9a4a',wh:'#ffcf8a',ws:'#e0903f',bk:'#1a0c12',bs:'#0c0508',bl:'#ff7a1f',b2:'#c4380f',ta:'#ffb24a',ts:'#c4501a',o1:'#3a0808',o2:'#ffd23a',bi:'#1a0c12'}),
  atras(g,Wb,Hb){const a=sin(T*2.6)*.14;for(const s of[-1,1])at(s*30,-Hb*.78,0,()=>at(0,0,-.1+a,()=>form(()=>{c.moveTo(0,20);c.quadraticCurveTo(70,-110,214,-150);c.quadraticCurveTo(196,-84,238,-40);c.quadraticCurveTo(180,-46,172,10);c.quadraticCurveTo(128,-22,104,44);c.quadraticCurveTo(70,10,0,56)},'#5a1018',()=>{for(const[x,y]of[[214,-150],[238,-40],[172,10],[104,44]])line(()=>{c.moveTo(0,26);c.quadraticCurveTo(x*.4,y-30,x,y)},6,'#c4380f')},4)),s,1);const h=Hb+190;llama(Wb+70,h,luz(h,'rgba(255,150,40,.7)','rgba(200,30,10,.1)',0,-h*.4),23)},
  torso(g,Wb,Hb){for(let i=0;i<6;i++)line(()=>{const y=-Hb*(.74-i*.115),w=Wb*(.36+sin(i*.6)*.18);c.moveTo(-w,y);c.quadraticCurveTo(0,y+14,w,y)},5,sin(T*4-i)>0?'#ffd23a':'#ff8a2e')},
  cabeza(ro){if(!ro?.cabeza){cuernos('#2a1218','#12070b',1.1);for(let i=-1;i<2;i++)form(()=>{c.moveTo(i*24-11,-84+i*i*6);c.lineTo(i*24,-120+i*i*14);c.lineTo(i*24+11,-84+i*i*6)},'#ff7a1f',0,3)}},
  frente(g,Wb,Hb){for(let i=0;i<14;i++){const q=(T*(.4+azar(i)*.5)+azar(i+3))%1;c.globalAlpha=1-q;blob(()=>el((azar(i+6)-.5)*440+sin(T*3+i)*14,-q*(Hb+230),2+azar(i)*5,2+azar(i)*5),i%3?'#ff8a2e':'#ffe28a');c.globalAlpha=1}const q=T%3.2;if(q<.8)for(let i=0;i<5;i++){const k=clamp(q*2-i*.14,0,1);c.globalAlpha=(1-q/.8)*k;blob(()=>el(70+i*34,-Hb-34+i*8,12+i*7,10+i*6),i<2?'#fff3b0':i<4?'#ffb02e':'#ff6a1f');c.globalAlpha=1}}},
 abismo:{n:'Rey del abismo',x:'Último golpe a Krakón',pal:{fur:'#1f6f8f',dk:'#114a68',lt:'#5fd0e0',wh:'#d5fbf6',ws:'#92d6d6',bk:'#0c2440',bs:'#06152a',bl:'#5fffe0',b2:'#1fae9f',ta:'#37a0b8',ts:'#1b6885',o1:'#04182c',o2:'#5fffe0',bi:'#0c2440'},
  atras(g,Wb,Hb){blob(()=>el(0,-Hb*.8,280,280),luz(280,'rgba(40,180,200,.55)','rgba(6,30,70,0)',0,-Hb*.8));for(const s of[-1,1])for(let i=0;i<3;i++){const w=k=>sin(T*1.8+i*1.4+s+k)*(14+k*8),p=k=>[s*(Wb*.5+k*(44+i*12)+w(k*.4)),-26-k*(20+i*36)+sin(T*1.5+k+i)*8];for(const[m,f]of[[1,C.ln],[.72,'#6b2f8f']])for(let k=0;k<11;k++){const q=k/2.6,[x,y]=p(q);blob(()=>el(x,y,(20-k*1.45)*m,(20-k*1.45)*m),f)}for(let k=1;k<10;k+=2){const[x,y]=p(k/2.6);blob(()=>el(x,y+3,5-k*.35,5-k*.35),'#ffb0dc')}}},
  torso(g,Wb,Hb){for(let i=0;i<9;i++){const x=(azar(i)-.5)*Wb*1.3,y=-Hb*(.16+azar(i+4)*.6);blob(()=>el(x,y,6,6),`rgba(95,255,224,${.45+.45*sin(T*3+i)})`)}},
  cabeza(ro){if(ro?.cabeza)return;line(()=>{c.moveTo(0,-88);c.quadraticCurveTo(14,-160,74+sin(T*2)*8,-150)},7);line(()=>{c.moveTo(0,-88);c.quadraticCurveTo(14,-160,74+sin(T*2)*8,-150)},3,'#37a0b8');const x=78+sin(T*2)*8;blob(()=>el(x,-146,46,46),luz(46,'rgba(255,250,170,.95)','rgba(95,255,224,0)',x,-146));form(()=>el(x,-146,12,12),'#fff6a8',0,3);for(const s of[-1,1])for(let i=0;i<3;i++)form(()=>{c.moveTo(s*(84+i*4),-30+i*22);c.lineTo(s*(122-i*6),-44+i*24);c.lineTo(s*(92+i*2),-14+i*22)},'#5fffe0',0,3)},
  frente(g,Wb,Hb){for(let i=0;i<11;i++){const q=(T*(.2+azar(i)*.2)+azar(i+3))%1,r=5+azar(i)*12,x=(azar(i+6)-.5)*460+sin(T*2+i)*14,y=-q*(Hb+230);c.globalAlpha=sin(q*PI);line(()=>el(x,y,r,r),2.6,'#a8fff0');blob(()=>el(x-r*.35,y-r*.35,r*.25,r*.25),'#fff');c.globalAlpha=1}}},
 vacio:{n:'Mirada del Vacío',x:'Último golpe a El Vacío',pal:t=>({fur:'#17142b',dk:'#0a0816',lt:`hsl(${(t*40)%360} 70% 62%)`,wh:'#2c2648',ws:'#1a1630',bk:'#050409',bs:'#000',bl:`hsl(${(t*40+60)%360} 90% 66%)`,b2:'#241d4a',ta:'#2c2648',ts:'#100d20',o1:'#f3eaff',o2:'#b05cff',bi:'#050409'}),
  atras(g,Wb,Hb){at(0,-Hb*.9,0,()=>{blob(()=>el(0,0,280,280),luz(280,'rgba(150,60,255,.7)','rgba(20,0,60,0)'));for(let b=0;b<3;b++)blob(()=>{for(let i=5;i<46;i++){const a=i*.17+b*PI*2/3-T*1.1,r=i*5.6,z=1.5+azar(i+b*40)*4;const x=Math.cos(a)*r,y=sin(a)*r*.72;c.moveTo(x+z,y);c.arc(x,y,z,0,PI*2)}},['#ff7ad0','#8df3ff','#fff'][b])})},
  torso(g,Wb,Hb){const y=-Hb*.44,q=T%4<.16?.1:1,x=sin(T*.9)*Wb*.12;form(()=>el(0,y,Wb*.5,Hb*.24*q),'#f6efff',()=>{blob(()=>el(x,y,Hb*.19,Hb*.19),luz(Hb*.19,'#ff7ad0','#6a1fd0',x,y));blob(()=>el(x,y,Hb*.05,Hb*.15),'#050409');blob(()=>el(x-12,y-12,6,5),'#fff')},4)},
  cabeza(ro){if(!ro?.cabeza)for(let i=0;i<3;i++){const x=(i-1)*50,y=-84-(i==1?26:0)+sin(T*2+i)*5,s=(T+i*1.3)%3<.13?.12:1;form(()=>el(x,y,17,13*s),'#f6efff',()=>{blob(()=>el(x,y,8,9),'#b05cff');blob(()=>el(x,y,3,7),'#050409')},3)}},
  frente(g,Wb,Hb){for(let i=0;i<12;i++){const q=1-(T*(.24+azar(i)*.2)+azar(i))%1,a=i*2.4+q*3,r=q*270;c.globalAlpha=sin(q*PI);at(Math.cos(a)*r,-Hb*.7+sin(a)*r,a,()=>blob(()=>c.rect(-6,-6,12,12),`hsl(${(i*40+T*40)%360} 90% 70%)`));c.globalAlpha=1}}}};
for(const id in EXCLUSIVOS){const v=VIVOS[id]=EXCLUSIVOS[id];v.c=-1;ROPA.push({id,tipo:'color',n:v.n,c:-1,x:v.x,pal:v.pal,viva:v})}

/* ===== navidad.js ===== */
/* Navidad (del 1 de diciembre al 6 de enero): árbol, luces y nieve en la pantalla de Menki, y la ropa que solo se vende en esas fechas. */
const esNavidad=()=>enTemporada(['1201','0106']);
const FOCOS=['#ff5a5a','#ffd84a','#5fc8f2','#7be07a','#ff9df0'];
/* el árbol no se mueve: se dibuja una sola vez y después solo se encienden las luces */
const RAMAS=[[-34,104,82],[-104,86,78],[-168,64,70],[-222,42,60]];
function arbolFijo(){
 blob(()=>el(0,2,112,15),'#29235a33');form(()=>c.rect(-14,-46,28,48),'#8a5a34',()=>blob(()=>c.rect(3,-46,14,50),'#6d4325'));
 for(const[y,w,h]of RAMAS)form(()=>{c.moveTo(0,y-h);c.quadraticCurveTo(w*.35,y-h*.45,w,y);for(let i=3;i>-4;i--)c.quadraticCurveTo(w*(i+.0)/3.5,y+20,w*(i-.5)/3.5,y+3);c.quadraticCurveTo(-w*.35,y-h*.45,0,y-h)},'#2f8f58',()=>{blob(()=>{c.moveTo(8,y-h);c.lineTo(w+20,y-h);c.lineTo(w+20,y+30);c.lineTo(20,y+30);c.quadraticCurveTo(34,y-h*.4,8,y-h)},'#237247');blob(()=>{c.moveTo(0,y-h-4);c.quadraticCurveTo(w*.3,y-h*.5,w*.52,y-h*.38);c.quadraticCurveTo(w*.2,y-h*.32,0,y-h*.5);c.quadraticCurveTo(-w*.22,y-h*.3,-w*.55,y-h*.36);c.quadraticCurveTo(-w*.3,y-h*.5,0,y-h-4)},'#eefaff')},3.2);
 for(const[x,w,h,f,l]of[[-78,46,38,'#d8473f','#ffe28a'],[74,40,46,'#5b7fe0','#fff'],[40,30,26,'#f3ba42','#d8473f']]){form(()=>c.roundRect(x-w/2,-h,w,h,5),f,()=>{blob(()=>c.rect(x+w*.16,-h,w,h),'#29235a22');blob(()=>c.rect(x-4,-h,8,h),l);blob(()=>c.rect(x-w/2,-h*.62,w,7),l)},3);for(const s of[-1,1])form(()=>el(x+s*9,-h-5,9,6,s*.5),l,0,2.4)}}
const BOLAS=RAMAS.flatMap(([y,w,h],i)=>i==3?[[-14,y-8],[17,y-16]]:[[-w*.62,y-4],[-w*.2,y-14],[w*.24,y-8],[w*.66,y-6]]);
const arbolito=t=>{arbolFijo();BOLAS.forEach(([x,y],i)=>form(()=>el(x,y,6.5,7),FOCOS[i%5],0,2));estrella(0,-292,24,'#29235a');estrella(0,-292,18,'#ffd84a')};
let naviImg=null;
function escenaNavidad(g){if(!esNavidad())return;const an=W/K,y0=-H*.87/K,abajo=H*.13/K,x=Math.min(an/2-92,262);
 /* luces de lado a lado, por debajo de las barras de arriba */
 const yl=y0+(HUDB+4)/K,n=Math.max(6,Math.round(an/64)),pa=an/n;
 line(()=>{for(let i=0;i<n;i++){const a=-an/2+i*pa;c.moveTo(a,yl);c.quadraticCurveTo(a+pa/2,yl+26,a+pa,yl)}},2.6,'#2b5a45');
 for(let k=0;k<5;k++){const on=(T*1.4+k*.4)%2<1.2;blob(()=>{for(let i=k;i<n*2;i+=5){const p=(i+.5)/2,a=-an/2+p*pa,q=p%1,y=yl+52*q*(1-q)+7;c.moveTo(a+6,y);c.ellipse(a,y,on?6.5:5,on?8.5:7,0,0,PI*2)}},on?FOCOS[k]:'#8f8fb0')}
 /* suelo nevado */
 blob(()=>{c.moveTo(-an/2,abajo+4);c.lineTo(-an/2,10);c.quadraticCurveTo(-an*.3,-16,-an*.1,4);c.quadraticCurveTo(an*.16,20,an*.3,-2);c.quadraticCurveTo(an*.42,-16,an/2,2);c.lineTo(an/2,abajo+4)},'#f2f8ff');
 if(!naviImg){const s=2,o=c;naviImg=document.createElement('canvas');naviImg.width=240*s;naviImg.height=340*s;c=naviImg.getContext('2d');c.lineJoin=c.lineCap='round';c.setTransform(s,0,0,s,120*s,322*s);arbolFijo();c=o}
 at(x,-4,0,()=>{c.drawImage(naviImg,-120,-322,240,340);BOLAS.forEach(([a,b],i)=>{const on=(T*1.7+i*.7)%2<1.2;if(on){c.globalAlpha=.35;blob(()=>el(a,b,14,14),FOCOS[i%5]);c.globalAlpha=1}blob(()=>el(a,b,on?6.5:5.5,on?7:6),on?FOCOS[i%5]:'#cfd6e8')});estrella(0,-292,22+sin(T*3)*2,'#29235a',sin(T)*.1);estrella(0,-292,17+sin(T*3)*2,'#ffd84a',sin(T)*.1)},.8);
 naviCaja=null;const q=hayCofre()?'anio':hayRegalo()?'dia':'';if(q)naviCaja=[q,-x]}
let naviCaja=null;
/* el regalo de hoy salta al otro lado: se abre tocándolo */
function regaloNavidad(){if(!naviCaja||act||!esNavidad())return;const[q,x]=naviCaja,s=Math.abs(sin(T*2.6)),y=-s*s*22;blob(()=>el(x,4,46-s*10,9),'#29235a22');at(x,y,sin(T*2.6)*.06,()=>{const f=q=='anio'?'#f3ba42':'#d8473f',l=q=='anio'?'#d8473f':'#ffe28a';
 form(()=>c.roundRect(-36,-56,72,56,8),f,()=>{blob(()=>c.rect(12,-60,30,64),'#29235a22');blob(()=>c.rect(-7,-60,14,64),l)},3.6);form(()=>c.roundRect(-42,-72,84,22,7),f,()=>blob(()=>c.rect(-7,-74,14,28),l),3.6);for(const s of[-1,1])form(()=>el(s*17,-82,17,11,s*.45),l,0,3);form(()=>el(0,-78,8,8),l,0,3)});txt(q=='anio'?'¡Año Nuevo!':'¡Ábreme!',x,-112+y*.5,19)}
/* las cajas se tocan antes que Menki */
const tocaRegalo=(x,y)=>{if(!naviCaja||act||Math.abs(x-naviCaja[1])>58||y<-130||y>24)return false;abreRegalo(naviCaja[0]);return true};

/* ---------- ropa del evento ---------- */
ROPA.push(
 {id:'reno',tipo:'cabeza',n:'Cuernos de reno',c:800,temp:['1201','0106'],draw(t){for(const s of[-1,1])at(s*46,-72,s*(.18+sin(t*2)*.03),()=>{
   const cu=()=>{c.moveTo(0,8);c.quadraticCurveTo(s*2,-40,s*30,-74);c.moveTo(s*6,-28);c.quadraticCurveTo(-s*10,-48,-s*12,-66);c.moveTo(s*14,-50);c.quadraticCurveTo(s*38,-48,s*50,-60)};line(cu,20);line(cu,12.5,'#a8693c');line(()=>{c.moveTo(s*2,0);c.quadraticCurveTo(s*4,-38,s*28,-70)},3.4,'#cf9560');
   form(()=>el(s*8,-14,8,8),FOCOS[(t*2|0)%5],0,2.4);form(()=>el(s*32,-54,6.5,6.5),FOCOS[((t*2|0)+2)%5],0,2.4)});
  form(()=>{c.moveTo(-88,-38);c.quadraticCurveTo(0,-104,88,-38);c.lineTo(84,-52);c.quadraticCurveTo(0,-122,-84,-52);c.closePath()},'#d8473f',0,3)}},
 {id:'brindis',tipo:'cabeza',n:'Corona de Año Nuevo',c:-1,x:'Cofre de Año Nuevo',draw(t){
  for(let i=-3;i<4;i++)at(i*21,-72+i*i*3,i*.2,()=>{line(()=>{c.moveTo(0,6);c.lineTo(0,-46-(i%2?0:16))},8);line(()=>{c.moveTo(0,6);c.lineTo(0,-46-(i%2?0:16))},4,'#ffe28a');estrella(0,-52-(i%2?0:16),(i%2?14:19)*(1+sin(t*5+i)*.12),'#29235a',t*.4);estrella(0,-52-(i%2?0:16),(i%2?10:14)*(1+sin(t*5+i)*.12),['#ffd84a','#fff','#ff9df0'][(i+3)%3],t*.4)});
  form(()=>{c.moveTo(-86,-36);c.quadraticCurveTo(0,-100,86,-36);c.lineTo(80,-66);c.quadraticCurveTo(0,-126,-80,-66);c.closePath()},'#3a2f7d',()=>{for(let i=0;i<16;i++)blob(()=>el((azar(i)-.5)*160,-58-azar(i+4)*44,2.6,2.6),(t*3+i|0)%3?'#ffd84a':'#fff')},3.4);
  for(let i=0;i<8;i++){const p=(t*.45+azar(i))%1;c.globalAlpha=1-p;at((azar(i+3)-.5)*190,-120-sin(p*PI)*46+p*50,t*4+i,()=>blob(()=>c.rect(-5,-3,10,6),FOCOS[i%5]));c.globalAlpha=1}}},
 {id:'barba',tipo:'cara',n:'Barba de Noel',c:900,temp:['1201','0106'],draw(t){const w=sin(t*2)*3;
  form(()=>{c.moveTo(-84,18);c.quadraticCurveTo(-50,34,-24,30);c.quadraticCurveTo(0,58,24,30);c.quadraticCurveTo(50,34,84,18);c.quadraticCurveTo(92,62,62,78);c.quadraticCurveTo(54,98,30,94);c.quadraticCurveTo(14,116+w,0,112+w);c.quadraticCurveTo(-14,116+w,-30,94);c.quadraticCurveTo(-54,98,-62,78);c.quadraticCurveTo(-92,62,-84,18)},'#fff',()=>{for(const[x,y]of[[-44,58],[0,80],[44,58],[-20,96],[22,98]])line(()=>{c.moveTo(x-12,y-8);c.quadraticCurveTo(x,y+10,x+12,y-8)},3,'#d5dcf0')},3.4);
  for(const s of[-1,1])form(()=>{c.moveTo(0,22);c.quadraticCurveTo(s*26,8,s*52,26);c.quadraticCurveTo(s*26,44,0,30)},'#fff',0,3)}},
 {id:'bufanavi',tipo:'cuello',n:'Bufanda tejida',c:800,temp:['1201','0106'],draw(t,Wb,Hb){const w=sin(t*2.2)*.08;
  at(34,-Hb+34,w,()=>form(()=>c.roundRect(-16,0,32,74,6),'#2f8f58',()=>{for(let i=0;i<4;i++)blob(()=>c.rect(-20,6+i*18,40,8),i%2?'#fff':'#d8473f')},3.2));at(34,-Hb+34,w,()=>line(()=>{for(let i=-1;i<2;i++){c.moveTo(i*10,75);c.lineTo(i*10,86)}},4,'#2f8f58'));
  form(()=>{c.moveTo(-78,-Hb+2);c.quadraticCurveTo(0,-Hb+44,78,-Hb+2);c.quadraticCurveTo(86,-Hb+24,74,-Hb+34);c.quadraticCurveTo(0,-Hb+74,-74,-Hb+34);c.quadraticCurveTo(-86,-Hb+24,-78,-Hb+2)},'#2f8f58',()=>{for(let i=-4;i<5;i++)at(i*19,-Hb+44-i*i*1.5,-i*.09,()=>blob(()=>c.rect(-4,-30,8,56),i%2?'#fff':'#d8473f'))},3.4)}},
 {id:'noel',tipo:'cuerpo',n:'Traje de Noel',c:1500,temp:['1201','0106'],manga:['#d8473f','#a82f35'],draw(t,Wb,Hb){tela(Wb,Hb,()=>{blob(()=>c.rect(-200,-Hb,400,Hb+20),'#d8473f');blob(()=>{c.moveTo(Wb*.5,-Hb);c.quadraticCurveTo(Wb,-Hb*.4,Wb*.3,20);c.lineTo(200,20);c.lineTo(200,-Hb)},'#a82f35');blob(()=>c.rect(-14,-Hb,28,Hb),'#fff');blob(()=>c.rect(6,-Hb,8,Hb),'#dfe5f5');blob(()=>c.rect(-200,-18,400,40),'#fff');line(()=>{c.moveTo(-200,-Hb*.36);c.quadraticCurveTo(0,-Hb*.26,200,-Hb*.36)},24,'#29235a')});
  form(()=>c.roundRect(-22,-Hb*.31-17,44,34,7),'#f6c445',()=>blob(()=>c.rect(-10,-Hb*.31-7,20,14),'#29235a'),3.4);const p=t%2.4;if(p<.6)estrella(-16+p*50,-Hb*.31-14,9*sin(p/.6*PI),'#fff',p*2)}},
 {id:'saco',tipo:'espalda',n:'Saco de regalos',c:2200,temp:['1201','0106'],draw(t,Wb,Hb){at(Wb*1.02,-Hb*.5,.1+sin(t*2)*.03,()=>{
   for(const[x,y,f,l,r]of[[-26,-92,'#5b7fe0','#fff',-.2],[24,-98,'#7be07a','#d8473f',.18]])at(x,y+sin(t*3+x)*3,r,()=>{form(()=>c.roundRect(-20,-18,40,44,5),f,()=>blob(()=>c.rect(-4,-20,8,50),l),3);for(const s of[-1,1])form(()=>el(s*9,-23,9,6,s*.5),l,0,2.4)});
   form(()=>{c.moveTo(-44,-66);c.bezierCurveTo(-108,-10,-96,84,-30,88);c.quadraticCurveTo(20,96,58,84);c.bezierCurveTo(112,60,96,-20,46,-66);c.closePath()},'#c23a34',()=>{blob(()=>{c.moveTo(30,-70);c.bezierCurveTo(84,-10,70,70,20,100);c.lineTo(130,100);c.lineTo(130,-70)},'#982a2c');line(()=>{c.moveTo(-20,-58);c.quadraticCurveTo(-40,-10,-34,30);c.moveTo(14,-58);c.quadraticCurveTo(20,-16,12,20)},3.4,'#982a2c');estrella(0,34,22,'#ffe28a')},3.8);
   form(()=>c.roundRect(-52,-76,106,20,10),'#fff',0,3.4)})}},
 {id:'jengibre',tipo:'color',n:'Galleta de jengibre',c:1200,temp:['1201','0106'],pal:{fur:'#b9713c',dk:'#8f5227',lt:'#dd9c62',bk:'#5e3218',bs:'#43230f',bl:'#ff8fb0',b2:'#e0607f',ta:'#fff4e2',ts:'#ecd2ae'}},
 {id:'guirnalda',tipo:'marco',n:'Guirnalda con luces',c:1800,temp:['1201','0106']});

/* ===== misiones.js ===== */
/* Misiones de cada día, misión semanal del grupo y regalos de Navidad. Las reglas y los premios están en supabase/12-misiones-y-navidad.sql.
   Si ese archivo todavía no se ha ejecutado, la tarjeta simplemente no aparece. */
const MISION={dar:['🍗',n=>`Dale de comer a Menki ${n} veces`],jugar:['🎮',n=>`Termina ${n} minijuegos`],pts:['⭐',n=>`Consigue ${n} puntos`],sembrar:['🌱',n=>`Siembra ${n} semillas`],cosechar:['🧺',n=>`Cosecha ${n} comidas`],
 robar:['🥷',n=>`Roba ${n} comidas en otras granjas`],antojo:['💭',()=>'Dale a Menki su antojo de hoy'],reac:['💌',n=>`Envía ${n} reacciones`],duelo:['⚔️',()=>'Gana un duelo en línea'],gastar:['🛍️',n=>`Gasta ${n} monedas en la tienda`],ancestral:['🌟',()=>'Dale una comida Ancestral']};
let MIS=null,misT=0,misVan={};
/* después de cada acción se vuelve a mirar cómo van, juntando las que pasan seguidas */
function misionesPronto(ms=1500){clearTimeout(misT);misT=setTimeout(async()=>{if(!me||document.hidden)return;const r=await call('misiones',{},true);if(r&&me)misionesUi(r.misiones)},ms)}
const premioDe=m=>`${m.monedas} monedas y 1 ${FOODS[m.comida].n.toLowerCase()}`;
function filaMision(ul,k,m,que,nota){let li=[...ul.children].find(x=>x.dataset.k==k);
 if(!li){li=document.createElement('li');li.dataset.k=k;li.innerHTML='<i aria-hidden="true"></i><div><b></b><small></small><div class="bar"><i></i></div></div><button class="main">Recoger</button>';li.lastChild.onclick=()=>recoge(k,li.lastChild);ul.append(li)}
 const lista=m.lista??m.van>=m.meta;li.firstChild.textContent=que[0];const[b,s,bar]=li.children[1].children;b.textContent=que[1](m.meta);s.textContent=m.cobrada?'¡Hecha! Ya tienes el premio':nota||`${m.van} de ${m.meta}. Premio: ${premioDe(m)}`;bar.firstChild.style.width=Math.min(100,m.van/m.meta*100)+'%';li.className=m.cobrada?'ya':'';li.lastChild.hidden=m.cobrada||!lista;return li}
function misionesUi(x){if(!x)return;MIS=x;$('misi').hidden=false;const a=$('mlis'),ids=x.hoy.map(m=>m.id);for(const li of[...a.children])if(!ids.includes(li.dataset.k))li.remove();
 for(const m of x.hoy){filaMision(a,m.id,m,MISION[m.clave]);if(m.van>=m.meta&&!m.cobrada&&misVan[m.id]<m.meta)say(`¡Misión lista! ${MISION[m.clave][1](m.meta)}. Recoge tu premio más abajo`);misVan[m.id]=m.van}
 const s=x.semana,b=$('msem');if(x.pasada)filaMision(b,'pasada',{...x.pasada,van:1,meta:1,lista:true},['🎁',()=>'Premio del grupo de la semana pasada'],`¡Lo lograron! Premio: ${premioDe(x.pasada)}`);else b.querySelector('[data-k=pasada]')?.remove();
 if(s){const li=filaMision(b,'semana',s,[MISION[s.clave][0],n=>{const x=MISION[s.clave][1](n);return'Entre todos: '+x[0].toLowerCase()+x.slice(1)}],`${s.van} de ${s.meta}. Tú: ${s.mio}. ${s.dias<2?'Termina hoy':`Quedan ${s.dias} días`}. Premio: ${premioDe(s)}`);if(s.lista&&!s.mio)li.lastChild.hidden=true}
 naviUi();if(ST)news()}
async function recoge(k,b){b.disabled=true;const r=await call('reclamar_mision',{p_id:k});b.disabled=false;if(!r)return misionesPronto(100);sfx('comprar');misionesUi(r.misiones);const ma=cosaOf(r.gano_ropa);say(`Ganaste ${r.gano_monedas} monedas y 1 ${FOODS[r.gano_comida].n.toLowerCase()}${ma?`. ¡Y una mascota nueva: ${ma.n}! Póntela en tu perfil`:''}`);if(ma||k=='semana'||k=='pasada')fiesta()}

/* ---------- regalo de cada día y cofre de Año Nuevo ---------- */
const hayRegalo=()=>MIS?.navidad&&!MIS.navidad.hoy,hayCofre=()=>MIS?.navidad?.anio===false;
let naviOcupado=false;
async function abreRegalo(que){if(naviOcupado)return;naviOcupado=true;const r=await call('regalo_navidad',{p_que:que});naviOcupado=false;if(!r)return misionesPronto(100);sfx('fiesta');misionesUi(r.misiones);const f=FOODS[r.gano_comida].n.toLowerCase(),ro=cosaOf(r.gano_ropa);
 say(`${que=='anio'?'¡Feliz Año Nuevo! El cofre traía':'Tu regalo traía'} ${r.gano_monedas} monedas y ${r.gano_n} ${f}${r.gano_n>1?'s':''}${ro?`. ¡Y ganaste ${ro.n}! Está en tu perfil`:''}`);if(que=='anio')fiesta()}
function naviUi(){const n=MIS?.navidad,x=$('navi');x.hidden=!n;if(!n)return;
 if(!x.firstChild){x.innerHTML='<canvas width="192" height="192" aria-hidden="true"></canvas><b>Navidad con Menki</b><p></p><div class="row"><button id="nreg"></button><button id="nanio"></button></div>';$('nreg').onclick=()=>abreRegalo('dia');$('nanio').onclick=()=>abreRegalo('anio');
  const o=c,k=T;c=x.firstChild.getContext('2d');c.lineJoin=c.lineCap='round';c.setTransform(.5,0,0,.5,96,184);arbolito(1.4);c=o;T=k}
 x.children[2].textContent=`Hasta el 6 de enero: un regalo cada día, ropa navideña en la tienda y ${n.anio==null?'un cofre especial desde el 1 de enero':'el cofre de Año Nuevo'}.`;
 $('nreg').disabled=n.hoy;$('nreg').textContent=n.hoy?'Mañana hay otro regalo':'Abrir el regalo de hoy';$('nanio').hidden=n.anio==null;$('nanio').disabled=!!n.anio;$('nanio').textContent=n.anio?'Cofre de Año Nuevo abierto':'Abrir el cofre de Año Nuevo'}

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
  for(let i=0;i<10;i++){const p=(t*.45+i/10)%1,x=(azar(i)-.5)*180+sin(t*2+i)*10;c.globalAlpha=1-p;estrella(x,-30-p*160,3+azar(i+5)*4,i%2?'#ffd93b':'#ff8a3d',t*2+i);c.globalAlpha=1}}},
 /* los dos amigos: la tapa es la cabeza; cerrada no se nota la unión */
 {id:'hachi',n:'Hachiware',c:900,draw(t,o){const N='#111018',A='#6ba8cc',L=5.4,f=(d,k,w=L,i)=>{blob(d,k);if(i){c.save();path(d);c.clip();i();c.restore()}line(d,w,N)},s=sin(t*2.4)*1.2,ab=o>.04;
  for(const s of[-1,1])line(()=>{c.moveTo(s*40,-56);c.quadraticCurveTo(s*74,-36,s*42,-8)},11,N);for(const s of[-1,1])line(()=>{c.moveTo(s*40,-56);c.quadraticCurveTo(s*74,-36,s*42,-8)},4.5,A);
  at(42,-17,sin(t*3.2)*.22,()=>f(()=>{c.moveTo(0,-7);c.bezierCurveTo(12,-5,14,-15,22,-13);c.bezierCurveTo(32,-10,26,6,14,8);c.quadraticCurveTo(6,10,0,8)},A));
  f(()=>{c.moveTo(-46,-58);c.lineTo(46,-58);c.quadraticCurveTo(46,-30,41,-13);c.quadraticCurveTo(48,0,40,1);c.quadraticCurveTo(33,1,31,-5);c.quadraticCurveTo(0,-3,-31,-5);c.quadraticCurveTo(-33,1,-40,1);c.quadraticCurveTo(-48,0,-41,-13);c.quadraticCurveTo(-46,-30,-46,-58)},'#fff');
  f(()=>c.roundRect(-21,-34,42,24,9),'#eaf5fb',3.6,()=>blob(()=>c.rect(-30,-36,60,9),A));f(()=>el(0,-25,4,4),'#ffd15c',2.6);
  if(ab)f(()=>el(0,-58,46,9*Math.min(1,o*2)),'#33203a',4);
  at(0,-34*o,-.2*o,()=>{const cab=()=>{c.moveTo(-49,-57);c.bezierCurveTo(-76,-82,-68,-114,-47,-122);c.bezierCurveTo(-40,-136,40,-136,47,-122);c.bezierCurveTo(68,-114,76,-82,49,-57)};f(()=>{cab();c.quadraticCurveTo(0,-51,-49,-57)},'#fff',ab?L:.01);line(cab,L,N);if(!ab)blob(()=>c.rect(-43,-62,86,9),'#fff');
   /* gorro azul: orejas y dos mechones que se juntan en el centro */
   const w=k=>sin(t*2.1+k)*1.6;f(()=>{c.moveTo(-48,-117);c.quadraticCurveTo(-48,-140,-36+w(0),-148);c.quadraticCurveTo(-26,-149,-16,-131);c.quadraticCurveTo(0,-137,16,-131);c.quadraticCurveTo(26,-149,36+w(1),-147);c.quadraticCurveTo(47,-140,48,-117);c.bezierCurveTo(34,-108,14,-110,0,-122);c.bezierCurveTo(-14,-110,-34,-108,-48,-117)},A);
   const z=blinkAt(t,3.6);for(const s of[-1,1]){line(()=>{c.moveTo(s*14,-103);c.lineTo(s*17,-104)},4,N);if(z)line(()=>{c.moveTo(s*13,-86);c.lineTo(s*27,-86)},4,N);else{blob(()=>el(s*20,-86,8.6,8.6),N);blob(()=>el(s*20+1,-89,3.8,3.2),'#fff');line(()=>c.arc(s*20,-86,4.8,.5,PI-.5),2,'#fff')}
    blob(()=>el(s*38,-75,11,8.4),'#f8c0cc');for(let i=-1;i<2;i++)line(()=>{c.moveTo(s*38+i*5.4+1.4,-78.500);c.lineTo(s*38+i*5.4-1.4,-72)},2.8,N)}
   line(()=>{c.moveTo(-9,-73);c.quadraticCurveTo(-5,-66,0,-73);c.quadraticCurveTo(5,-66,9,-73)},3.8,N)});
  /* las dos manitas haciendo el signo de la paz */
  for(const s of[-1,1])at(s*46,-40+s*0+sin(t*3+s)*1.6,s*sin(t*3)*.07,()=>{f(()=>{c.moveTo(-11,12);c.bezierCurveTo(-19,4,-14,-6,-9,-8);c.lineTo(-15,-18);c.bezierCurveTo(-17,-24,-10,-27,-7,-21);c.lineTo(-2,-11);c.lineTo(2,-23);c.bezierCurveTo(4,-29,11,-27,10,-21);c.lineTo(7,-8);c.bezierCurveTo(15,-4,14,10,4,13)},'#fff',4.4);line(()=>{c.moveTo(3,3);c.bezierCurveTo(-7,6,-8,-5,0,-5);c.bezierCurveTo(9,-5,10,6,3,10)},3.6,N)},s,1)}},
 {id:'cinna',n:'Cinnamoroll',c:900,draw(t,o){const N='#4590c4',L=4.6,f=(d,k,w=L,i)=>{blob(d,k);if(i){c.save();path(d);c.clip();i();c.restore()}line(d,w,N)},ab=o>.04;
  blob(()=>el(0,-66,104,96),luz(104,'rgba(143,216,248,.85)','rgba(143,216,248,0)',0,-66));for(let i=0;i<9;i++){const q=.5+.5*sin(t*2.4+i*1.9),x=(azar(i+2)-.5)*190,y=-146+azar(i+7)*140;if(i%3)blob(()=>el(x,y,2.2*q,2.2*q),'#fff');else{blob(()=>{const r=6+q*8;c.moveTo(x,y-r);c.quadraticCurveTo(x,y,x+r*.8,y);c.quadraticCurveTo(x,y,x,y+r);c.quadraticCurveTo(x,y,x-r*.8,y);c.quadraticCurveTo(x,y,x,y-r)},'#fff')}}
  /* cola enroscada */
  at(30,-16,sin(t*3)*.14,()=>{f(()=>el(14,-2,16,17),'#fff');line(()=>{c.moveTo(6,8);c.bezierCurveTo(22,12,26,-8,13,-9);c.bezierCurveTo(5,-9,5,1,12,1)},3.8,N)});
  for(const s of[-1,1])line(()=>{c.moveTo(s*32,-46);c.quadraticCurveTo(s*56,-28,s*32,-6)},9,N);for(const s of[-1,1])line(()=>{c.moveTo(s*32,-46);c.quadraticCurveTo(s*56,-28,s*32,-6)},4,'#bfeaff');
  f(()=>{c.moveTo(-32,-50);c.lineTo(32,-50);c.bezierCurveTo(42,-26,40,-14,34,-9);c.bezierCurveTo(36,3,16,6,12,-3);c.quadraticCurveTo(0,-1,-12,-3);c.bezierCurveTo(-16,6,-36,3,-34,-9);c.bezierCurveTo(-40,-14,-42,-26,-32,-50)},'#fff');
  f(()=>c.roundRect(-17,-30,34,20,8),'#d8f3ff',3.2,()=>blob(()=>c.rect(-20,-32,40,8),'#8fd8f8'));f(()=>el(0,-22,3.6,3.6),'#fff3b0',2.4);
  if(ab)f(()=>el(0,-50,33,8*Math.min(1,o*2)),'#2a5a80',3.6);
  at(0,-32*o,-.2*o,()=>{/* orejas largas que se mecen */
   for(const s of[-1,1])at(s*34,-88,s*(sin(t*2.2+(s>0?.6:0))*.13-o*.5),()=>f(()=>{c.moveTo(-6*s,-5);c.bezierCurveTo(s*14,-12,s*28,4,s*46,18);c.bezierCurveTo(s*62,30,s*50,50,s*32,44);c.bezierCurveTo(s*14,38,s*4,22,-6*s,16)},'#fff'));
   f(()=>{c.moveTo(0,-100);c.bezierCurveTo(30,-100,46,-82,46,-64);c.bezierCurveTo(46,-46,24,-40,0,-40);c.bezierCurveTo(-24,-40,-46,-46,-46,-64);c.bezierCurveTo(-46,-82,-30,-100,0,-100)},'#fff');
   const z=blinkAt(t,3.1);for(const s of[-1,1]){if(z)line(()=>c.arc(s*23,-67,5.6,.2,PI-.2),3.6,N);else{blob(()=>el(s*23,-66,5.4,8.4),'#3aa3dd');blob(()=>el(s*23-1.6,-69.500,1.7,2.4),'#fff')}blob(()=>el(s*32,-54,8.4,5.6),'#f8c0d8')}
   line(()=>{c.moveTo(-8,-61);c.quadraticCurveTo(-5,-55,0,-59.500);c.quadraticCurveTo(5,-55,8,-61)},3.4,N)});
  at(-26,-38-o*4,-.2+sin(t*4)*.1,()=>f(()=>el(0,0,8.500,10.500),'#fff',4.2));}}];
const packOf=id=>PACKS.find(p=>p.id==id)||PACKS[0];
let packO=0;
function scenePack(dt){const on=act&&act.n=='eat'&&!act.f.side&&act.t<.5;packO+=((on?1:0)-packO)*Math.min(1,dt*14)}
function drawPack(){if(!me)return;blob(()=>el(240,4,58,9),'#7d2f55');at(240,2,0,()=>packOf(me.mochila||'').draw(T,packO),.82)}

/* ---------- tienda ---------- */
const pinta=(p,i=0)=>t=>{c.setTransform(.84,0,0,.84,110,206);p.draw(t+i*.7,Math.max(0,sin(t*1.1+i*1.3)-.75)*3)};
/* se llama una vez, cuando ya están todas (al final de tienda.js) */
function ponPacks(){$('packs').innerHTML=PACKS.map((p,i)=>`<li><b>${p.n}</b><button data-p="${i}"></button></li>`).join('');[...$('packs').children].forEach((li,i)=>li.prepend(vivo(lienzo(220),pinta(PACKS[i],i))))}
function shopUi(){const own=me.mochilas||[];for(const b of $('packs').querySelectorAll('button')){const p=PACKS[b.dataset.p],has=!p.id||me.admin||own.includes(p.id),on=(me.mochila||'')==p.id;b.parentNode.hidden=!yaHay(p);b.textContent=on?'En uso':has?'Usar':p.c+' monedas';b.disabled=on||!has&&me.monedas<p.c;b.className=on?'on':''}}
$('packs').onclick=async e=>{const b=e.target.closest('[data-p]');if(!b||b.disabled)return;const p=PACKS[b.dataset.p],has=!p.id||me.admin||(me.mochilas||[]).includes(p.id);b.disabled=true;
 if(await call(has?'usar_mochila':'comprar_mochila',{p_mochila:p.id}))sfx(has?'feliz':'comprar'),say(has?`Ahora usas: ${p.n}`:`¡Nueva mochila! ${p.n}`);if(me)shopUi()};

/* ===== mascotas.js ===== */
/* Mascotas: 20 (una por cada fase de Menki) y 10 de los monstruos que vienen. Son de adorno: acompañan en el perfil,
   en la pantalla principal, en los duelos y contra los jefes.
   draw(t): el origen está entre los pies y miden unos 200 de alto. Todo se mueve con múltiplos de PI para que el ciclo dure justo
   2 segundos: así el jefe puede guardar los cuadros y repetirlos sin saltos.
   fase = hasta que el grupo llegue a esa fase no se puede comprar. Los precios también están en 13-fases-y-mascotas.sql.
   Si algún día se agrega otra fase, aquí va su mascota. */
const MASC=[],masc=(id,n,c,fase,draw,x)=>MASC.push({id:'p-'+id,tipo:'mascota',n,c,nueva:1,...(fase!=null&&{fase}),...(x&&{x:`Completa ${x} misiones`,mis:x}),draw});
const ojosM=(t,s=17,y=0,r=7,f='#2b2140')=>{const z=t%4>1.9&&t%4<2.02;for(const k of[-1,1])if(z)line(()=>{c.moveTo(k*s-r,y);c.lineTo(k*s+r,y)},4);else{blob(()=>el(k*s,y,r,r*1.2),f);blob(()=>el(k*s-r*.3,y-r*.45,r*.38,r*.4),'#fff')}};
const bocaM=(y,w=6)=>line(()=>{c.moveTo(-w*1.6,y);c.quadraticCurveTo(-w*.8,y+w,0,y);c.quadraticCurveTo(w*.8,y+w,w*1.6,y)},3),cacheteM=(s,y,f='#ff9db0')=>{for(const k of[-1,1])blob(()=>el(k*s,y,8,5),f)},narizM=(y,f='#33203a',r=5)=>blob(()=>el(0,y,r,r*.75),f);
const caraM=(t,o={})=>{ojosM(t,o.s||18,o.y??-2,o.r||7,o.f);cacheteM((o.s||18)+15,12,o.ch);if(o.nariz!==0)narizM(9,o.nariz);bocaM(14,o.b||5)};
/* cuerpo de peluche sentado: con esto se arman casi todas las de cuatro patas */
function peluche(t,{f,s,b='#fff',hw=50,hh=43,hy=-94,bw=36,bh=33,cola,orejas,ropa,cara,gorro,careta}){const u=Math.abs(sin(t*PI))*4,z=sin(t*PI)*.05;
 cola?.();for(const k of[-1,1])form(()=>el(k*bw*.6,-7,15,9),f,()=>blob(()=>el(k*2,2,14,7),s),3);
 at(0,-u,0,()=>{form(()=>el(0,-bh-3,bw,bh),f,()=>{blob(()=>el(bw*.7,-bh*.7,bw*.8,bh),s);blob(()=>el(0,-bh*.85,bw*.62,bh*.8),b)},3.2);ropa?.(bw,bh);
  for(const k of[-1,1])at(k*bw*.78,-bh*1.35,k*-.45-(k>0?.5+sin(t*PI*2)*.25:0),()=>form(()=>el(0,10,9,15),f,()=>blob(()=>el(4,18,8,12),s),3));
  at(0,hy,z,()=>{orejas?.();form(()=>el(0,0,hw,hh),f,()=>{blob(()=>el(hw*.55,hh*.7,hw,hh*.75),s);careta?.()},3.4);cara?cara():caraM(t);gorro?.()})})}
const orejaM=(x,y,a,L,w,f,d)=>{for(const k of[-1,1])at(k*x,y,k*a,()=>form(()=>{c.moveTo(-w,6);c.quadraticCurveTo(-w*.8,-L*.7,0,-L);c.quadraticCurveTo(w*.8,-L*.7,w,6);c.closePath()},f,()=>d&&blob(()=>el(0,-L*.25,w*.5,L*.45),d),3.2))};
const chispasM=(t,n,f,w=90,h=150,r=6)=>{for(let i=0;i<n;i++){const q=(t/2+i/n)%1;c.globalAlpha=sin(q*PI);estrella((azar(i+3)-.5)*w*2,-10-q*h,r*(.6+azar(i)*.7),f,t*PI);c.globalAlpha=1}};

/* ---------- las de las cinco fases normales: siempre en la tienda ---------- */
masc('pio','Pío',800,0,t=>{const u=Math.abs(sin(t*PI*2))*7;for(const k of[-1,1])line(()=>{c.moveTo(k*15,-16);c.lineTo(k*16,-2);c.lineTo(k*26,0);c.moveTo(k*16,-2);c.lineTo(k*8,0)},4.5,'#e0862a');at(0,-u*.6,sin(t*PI*2)*.05,()=>{for(const k of[-1,1])at(k*46,-60,k*(-.5-Math.abs(sin(t*PI*2))*.7),()=>form(()=>el(0,14,13,23),'#ffd23d',0,3.2));form(()=>{c.moveTo(0,-122);c.bezierCurveTo(56,-122,60,-20,28,-12);c.quadraticCurveTo(0,-6,-28,-12);c.bezierCurveTo(-60,-20,-56,-122,0,-122)},'#ffe066',()=>{blob(()=>el(34,-40,36,54),'#f5bf3a');blob(()=>el(0,-34,28,24),'#fff6c9')});line(()=>{c.moveTo(-3,-120);c.quadraticCurveTo(-14,-136,-4,-144);c.moveTo(3,-120);c.quadraticCurveTo(10,-134,16,-136)},4);
  /* todavía trae un pedazo de cascarón de gorro */at(0,-112,-.08,()=>form(()=>{c.moveTo(-40,8);c.bezierCurveTo(-38,-34,38,-34,40,8);c.lineTo(28,-1);c.lineTo(16,9);c.lineTo(2,-2);c.lineTo(-12,9);c.lineTo(-26,-1);c.closePath()},'#e6e9ff',()=>{blob(()=>el(-16,-12,9,6),'#8094e6');blob(()=>el(18,-8,6,4),'#3aa3dd')},3.2));ojosM(t,18,-82);cacheteM(32,-68);form(()=>{c.moveTo(-9,-74);c.lineTo(9,-74);c.lineTo(0,-62);c.closePath()},'#ff9a2e',0,3)})});
masc('migas','Migas',1000,1,t=>peluche(t,{f:'#c9ccdc',s:'#a3a7c0',b:'#fff3e6',hw:44,hh:38,hy:-84,bw:32,bh:29,cola:()=>line(()=>{c.moveTo(26,-14);c.bezierCurveTo(70,-6,58,-56,86+sin(t*PI)*8,-60)},6,'#f0a4b4'),orejas:()=>{for(const k of[-1,1])form(()=>el(k*38,-32,25,25),'#c9ccdc',()=>blob(()=>el(k*38,-30,15,15),'#ffb9c6'),3.2)},cara:()=>{caraM(t,{nariz:'#ff7f98',s:16});for(const k of[-1,1])line(()=>{c.moveTo(k*24,10);c.lineTo(k*48,5);c.moveTo(k*24,15);c.lineTo(k*48,18)},2)},ropa:()=>at(-2,-34,sin(t*PI*2)*.05,()=>form(()=>{c.moveTo(-26,12);c.lineTo(24,14);c.lineTo(-14,-18);c.closePath()},'#ffd23d',()=>{blob(()=>el(-6,4,5,5),'#e0a01f');blob(()=>el(10,8,4,4),'#e0a01f')},3.2))}));
masc('mishi','Mishi',1200,2,t=>peluche(t,{f:'#ffb26b',s:'#e88a42',b:'#fff3e2',cola:()=>line(()=>{c.moveTo(26,-12);c.bezierCurveTo(76,-10,54,-70,74+sin(t*PI)*8,-82)},15,'#e88a42'),orejas:()=>orejaM(32,-26,.32,38,19,'#ffb26b','#ffc9c9'),careta:()=>{for(let i=-1;i<2;i++)blob(()=>c.roundRect(i*13-4,-46,8,22,4),'#d9702a');blob(()=>el(0,22,26,16),'#fff3e2')},cara:()=>{caraM(t,{f:'#2f6b3a',nariz:'#ff7f98'});for(const k of[-1,1])line(()=>{c.moveTo(k*28,10);c.lineTo(k*54,5);c.moveTo(k*28,15);c.lineTo(k*54,17)},2)},ropa:()=>{line(()=>{c.moveTo(-26,-62);c.quadraticCurveTo(0,-46,26,-62)},8,'#3aa3dd');form(()=>el(0,-50,8,8),'#ffd23d',0,3)}}));
masc('huhu','Hu-Hu',1500,3,t=>{const u=sin(t*PI*2)*3;for(const k of[-1,1])form(()=>el(k*17,-5,12,7),'#f3ba42',0,3);for(const k of[-1,1])at(k*42,-74,k*(-.12-Math.max(0,sin(t*PI))*.6),()=>form(()=>{c.moveTo(-6,-10);c.quadraticCurveTo(24,20,2,62);c.quadraticCurveTo(-20,30,-6,-10)},'#6072c9',0,3.2),k,1);
  form(()=>{c.moveTo(-38,-138);c.quadraticCurveTo(-30,-124,0,-124);c.quadraticCurveTo(30,-124,38,-138);c.bezierCurveTo(66,-90,52,-6,0,-6);c.bezierCurveTo(-52,-6,-66,-90,-38,-138)},'#8094e6',()=>{blob(()=>el(38,-40,36,70),'#6072c9');blob(()=>el(0,-34,29,32),'#fdfbff');for(let j=0;j<3;j++)for(let i=-1;i<2;i++)line(()=>c.arc(i*14+(j%2)*7,-46+j*13,6,0,PI),3,'#a9b9fa')});
  at(0,-92+u*.4,0,()=>{for(const k of[-1,1])form(()=>el(k*20,0,20,20),'#fdfbff',0,3.2);ojosM(t,20,1,10,'#8c4f42');form(()=>{c.moveTo(-6,8);c.lineTo(6,8);c.lineTo(0,20);c.closePath()},'#f3ba42',0,3)});at(0,-62,0,()=>form(()=>el(0,0,8,9),'#4cb8ec',()=>blob(()=>el(-3,-3,2.5,2.5),'#fff'),3))});
masc('tortuga','Doña Milenaria',2000,4,t=>{const u=sin(t*PI)*3;for(const k of[-1,1])form(()=>el(k*40,-8,17,11),'#8fc98a',()=>blob(()=>el(k*42,-2,16,8),'#6aa86a'),3.2);form(()=>{c.moveTo(-62,-24);c.quadraticCurveTo(-86,-18,-90,-6);c.quadraticCurveTo(-72,-8,-58,-12)},'#8fc98a',0,3);
  at(6,-u*.4,0,()=>{form(()=>{c.moveTo(-68,-20);c.bezierCurveTo(-66,-112,54,-116,62,-20);c.quadraticCurveTo(0,-6,-68,-20)},'#f3ba42',()=>{blob(()=>{c.moveTo(20,-110);c.quadraticCurveTo(70,-60,62,-10);c.lineTo(10,-10)},'#c78322');for(const[x,y]of[[-34,-44],[0,-66],[30,-42],[-2,-30]])line(()=>{for(let i=0;i<6;i++)c.lineTo(x+sin(i*PI/3)*18,y+Math.cos(i*PI/3)*18);c.closePath()},3.4,'#8a5a1c')});line(()=>{c.moveTo(-10,-60);c.bezierCurveTo(-2,-74,14,-62,6,-50);c.bezierCurveTo(-2,-42,-10,-46,-6,-36)},5,sin(t*PI*2)>0?'#35c4f2':'#28aee0')});
  at(58,-62-u,sin(t*PI)*.06,()=>{form(()=>{c.moveTo(-18,40);c.quadraticCurveTo(-20,10,-26,0);c.bezierCurveTo(-32,-40,34,-44,34,-4);c.quadraticCurveTo(32,20,8,24);c.lineTo(8,42)},'#8fc98a',()=>blob(()=>el(18,20,26,22),'#6aa86a'));at(4,-6,0,()=>{ojosM(t,12,-2,6);bocaM(9,4);for(const k of[-1,1]){line(()=>el(k*12,-2,10,10),2.6,'#c78322');line(()=>{c.moveTo(k*20,-18);c.quadraticCurveTo(k*12,-24,k*4,-17)},4,'#fff')}});form(()=>{c.moveTo(-8,16);c.quadraticCurveTo(2,50,14,16)},'#fff',0,2.6)})});

/* ---------- las de las fases especiales ---------- */
masc('shiba','Shiba Ronin',3000,5,t=>peluche(t,{f:'#f5a25c',s:'#d97f38',b:'#fff6ea',cola:()=>form(()=>{c.moveTo(24,-20);c.bezierCurveTo(74,-6,84,-66,50,-70);c.bezierCurveTo(30,-72,30,-46,48,-48);c.bezierCurveTo(52,-34,34,-30,24,-34)},'#fff6ea',0,3.2),orejas:()=>orejaM(32,-24,.24,34,18,'#f5a25c','#ffe0c4'),careta:()=>{for(const k of[-1,1])blob(()=>el(k*26,20,28,24),'#fff6ea');for(const k of[-1,1])blob(()=>el(k*18,-20,7,4),'#fff6ea')},
  gorro:()=>{form(()=>{c.moveTo(-70,-22);c.quadraticCurveTo(-20,-44,0,-72);c.quadraticCurveTo(20,-44,70,-22);c.quadraticCurveTo(0,-8,-70,-22)},'#e8cf8a',()=>{for(let i=-5;i<6;i++)line(()=>{c.moveTo(0,-72);c.lineTo(i*15,-10)},2,'#b8924a')},3.2)},ropa:(w,h)=>{form(()=>{c.moveTo(-34,-50);c.lineTo(34,-50);c.lineTo(38,-14);c.quadraticCurveTo(0,4,-38,-14);c.closePath()},'#b8283f',()=>{blob(()=>{c.moveTo(-16,-52);c.lineTo(16,-52);c.lineTo(0,-28)},'#fff6ea');blob(()=>c.rect(-50,-30,100,10),'#2b2140')},3);at(-34,-26,-.7,()=>{form(()=>c.roundRect(-6,-46,12,20,4),'#2b2140',0,3);form(()=>c.roundRect(-9,-28,18,5,2),'#f3ba42',0,2.4);form(()=>c.roundRect(-5,-24,10,56,4),'#7d1b30',0,3)})}}));
masc('monito','Monito de Oro',3500,6,t=>{const g=.5+.5*sin(t*PI*2);blob(()=>el(0,-84,92,92),luz(92,`rgba(255,220,90,${.5+.2*g})`,'rgba(255,200,60,0)',0,-84));peluche(t,{f:'#e0a83a',s:'#b97f22',b:'#fff0cc',cola:()=>{line(()=>{c.moveTo(24,-10);c.bezierCurveTo(74,0,80,-56,58,-62);c.bezierCurveTo(42,-64,44,-44,56,-46)},9,'#b97f22')},orejas:()=>{for(const k of[-1,1])form(()=>el(k*50,2,15,17),'#e0a83a',()=>blob(()=>el(k*50,2,8,10),'#fff0cc'),3.2)},careta:()=>{for(const k of[-1,1])blob(()=>el(k*17,-2,20,22),'#fff0cc');blob(()=>el(0,20,32,20),'#fff0cc')},cara:()=>caraM(t,{f:'#4a2c10',nariz:'#8a5a1e'}),
  /* corona de sol y chaleco de hojas */
  gorro:()=>at(0,-46,0,()=>{for(let i=-3;i<4;i++)at(0,0,i*.46+sin(t*PI)*.05,()=>form(()=>{c.moveTo(-5,-15);c.lineTo(0,-31-(i%2?0:7));c.lineTo(5,-15)},i%2?'#ff9d3c':'#ffd95a',0,2.6));form(()=>el(0,0,18,17),'#ffe28a',()=>blob(()=>el(7,6,16,14),'#f3b83a'),3.2);line(()=>c.arc(0,1,7,.2,PI-.2),2.6,'#b97f22')}),
  ropa:()=>{for(const k of[-1,1])form(()=>{c.moveTo(k*34,-50);c.lineTo(k*10,-50);c.quadraticCurveTo(k*6,-30,k*17,-13);c.quadraticCurveTo(k*28,-12,k*37,-18);c.closePath()},'#3f9a6a',()=>line(()=>{c.moveTo(k*32,-44);c.lineTo(k*16,-18);c.moveTo(k*26,-34);c.lineTo(k*34,-28)},2.4,'#2a7048'),3)}})});
masc('nube','Borrega Nube',4000,7,t=>{const y=-20-sin(t*PI)*8;at(0,y,sin(t*PI)*.04,()=>{for(const k of[-1,1])for(const x of[14,34])form(()=>c.roundRect(k*x-5,-16,10,20,5),'#4a4068',0,3);bolitas([[-50,-34,24],[-34,-58,26],[-4,-68,28],[28,-60,26],[50,-36,24],[28,-20,24],[-28,-18,24],[0,-36,40]],'#ffffff','#dcd6f7','#6a5ba8');
  at(-34,-78,0,()=>{for(const k of[-1,1])at(k*34,4,k*(1.1+sin(t*PI*2)*.1),()=>form(()=>el(0,-10,8,17),'#4a4068',0,3));form(()=>el(0,4,31,29),'#5a4f7c',()=>blob(()=>el(14,16,24,22),'#4a4068'),3.2);bolitas([[-18,-22,14],[0,-28,17],[18,-22,14]],'#fff','#dcd6f7','#6a5ba8');ojosM(t,12,4,6,'#1c1630');line(()=>{c.moveTo(-9,17);c.quadraticCurveTo(0,26,9,17)},3,'#ffb3c4');cacheteM(22,14,'#ff9db0')});
  at(-30,-42,0,()=>{form(()=>el(0,0,10,10),'#ffb52e',0,3);line(()=>c.arc(0,1,4,.2,PI-.2),2)})});chispasM(t,4,'#ffd23a',70,120)});
masc('cobra','Cobra Real',4500,8,t=>{const s=sin(t*PI)*5;for(const[y,w]of[[-10,56],[-28,42]])form(()=>el(0,y,w,15),'#1fae8c',()=>{blob(()=>el(0,y+9,w,10),'#12857e');for(let i=-3;i<4;i++)blob(()=>el(i*17,y-4,5,3),'#ffcf4a')},3.2);form(()=>{c.moveTo(-17,-34);c.quadraticCurveTo(-20+s,-60,-14+s,-84);c.lineTo(16+s,-84);c.quadraticCurveTo(18+s,-60,17,-34);c.closePath()},'#1fae8c',()=>{for(let i=0;i<6;i++)blob(()=>c.rect(-8+s*.6,-82+i*9,18,5),'#ffe08a')},3.2);
  at(s,-112,s*.012,()=>{form(()=>{c.moveTo(0,-46);c.bezierCurveTo(54,-44,70,8,20,42);c.lineTo(-20,42);c.bezierCurveTo(-70,8,-54,-44,0,-46)},'#1fae8c',()=>{for(let i=-4;i<5;i++)blob(()=>{c.moveTo(i*7,44);c.lineTo(i*17-4,-46);c.lineTo(i*17+4,-46)},'#1f7fb8');blob(()=>el(0,20,20,34),'#ffe08a')});form(()=>el(0,-8,29,25),'#2cc9a2',()=>blob(()=>el(12,6,24,20),'#1fae8c'),3.2);ojosM(t,13,-9,6.5,'#5a1420');for(const k of[-1,1])line(()=>{c.moveTo(k*8,-10);c.lineTo(k*26,-15)},3,'#0d3f4a');bocaM(4,4);if(sin(t*PI*4)>.2)line(()=>{c.moveTo(0,8);c.lineTo(0,20);c.lineTo(-5,26);c.moveTo(0,20);c.lineTo(5,26)},3,'#e8344a');
   form(()=>{c.moveTo(-15,-30);c.lineTo(-18,-50);c.lineTo(-7,-40);c.lineTo(0,-56);c.lineTo(7,-40);c.lineTo(18,-50);c.lineTo(15,-30);c.closePath()},'#ffcf4a',()=>blob(()=>c.rect(3,-60,20,40),'#d9952e'),3)})});
masc('bit','Bit-0',5000,9,t=>{const y=-40-sin(t*PI*2)*7;blob(()=>el(0,0,38,6),'rgba(34,230,255,.35)');at(0,y,sin(t*PI)*.06,()=>{for(const k of[-1,1])at(k*46,-60,0,()=>{line(()=>{c.moveTo(-k*16,14);c.lineTo(0,0)},6);c.globalAlpha=.75;blob(()=>el(0,-8,34*Math.abs(Math.cos(t*PI*8))+4,4),'#8ff6ff');c.globalAlpha=1;form(()=>c.roundRect(-5,-10,10,14,3),'#ff3dbb',0,3)});for(const k of[-1,1])line(()=>{c.moveTo(k*18,-6);c.lineTo(k*24,12);c.lineTo(k*16,20)},5);
  form(()=>c.roundRect(-46,-58,92,58,26),'#26275e',()=>{blob(()=>c.rect(14,-70,50,80),'#171a45');blob(()=>c.rect(-60,-12,120,14),'#3a3f8f')});form(()=>c.roundRect(-35,-49,70,32,14),'#050a1c',0,3);const f='#22e6ff';if(t%2>.95&&t%2<1.05)line(()=>{c.moveTo(-22,-33);c.lineTo(-8,-33);c.moveTo(8,-33);c.lineTo(22,-33)},4,f);else for(const k of[-1,1])blob(()=>c.roundRect(k*15-6,-42,12,16,3),f);line(()=>{c.moveTo(-5,-24);c.lineTo(0,-21);c.lineTo(5,-24)},2.6,f);for(let i=0;i<4;i++)blob(()=>c.rect(-17+i*9,-9,6,5),(t*4|0)%4==i?'#ffe14a':'#ff3dbb');line(()=>{c.moveTo(0,-58);c.lineTo(0,-74)},4);blob(()=>el(0,-78,6,6),sin(t*PI*4)>0?'#ff3dbb':'#7a1a6a')})});
masc('medusa','Medusa Estelar',5500,10,t=>{const u=sin(t*PI),y=-104-u*8;blob(()=>el(0,y+20,96,96),luz(96,'rgba(180,120,255,.5)','rgba(80,40,200,0)',0,y+20));for(let i=0;i<6;i++){const x=-32+i*13;line(()=>{c.moveTo(x,y+24);for(let k=1;k<6;k++)c.lineTo(x+sin(t*PI+k*.9+i)*8,y+24+k*(12+(i%2)*4))},i%2?5:8,['#8df3ff','#ff9be8','#b9a0ff'][i%3])}
  at(0,y,u*.05,()=>{form(()=>{c.moveTo(-50,26);c.bezierCurveTo(-64,-66,64,-66,50,26);c.quadraticCurveTo(38,12,26,26);c.quadraticCurveTo(13,12,0,26);c.quadraticCurveTo(-13,12,-26,26);c.quadraticCurveTo(-38,12,-50,26)},'#7a5ce8',()=>{blob(()=>el(34,10,34,56),'#553ac4');blob(()=>el(0,-34,34,14),'#b79bff');for(let i=0;i<9;i++)blob(()=>el((azar(i)-.5)*84,-30+azar(i+4)*46,1.5+azar(i+2)*2.5,1.5+azar(i+2)*2.5),'#fff')});ojosM(t,17,0,7.5);cacheteM(32,11,'#ff9be8');bocaM(11,5);at(0,-48,t*PI,()=>estrella(0,0,12,'#ffe9a0'))});chispasM(t,4,'#8df3ff',80,150)});
masc('panda','Panda de Jade',6000,11,t=>peluche(t,{f:'#fffdf4',s:'#dfe6da',b:'#fffdf4',bw:42,bh:36,hw:54,hh:45,hy:-100,orejas:()=>{for(const k of[-1,1])form(()=>el(k*40,-34,18,17),'#2c3a3a',0,3.2)},careta:()=>{for(const k of[-1,1])blob(()=>el(k*20,-1,15,18,k*.4),'#2c3a3a')},cara:()=>{const z=t%4>1.9&&t%4<2.02;for(const k of[-1,1]){if(z)line(()=>{c.moveTo(k*18-6,0);c.lineTo(k*18+6,0)},3,'#fff');else{blob(()=>el(k*18,0,7,8),'#fff');blob(()=>el(k*18,1,4.5,5.5),'#0e2a22')}}cacheteM(36,15);narizM(12);bocaM(17,5)},ropa:()=>{for(const k of[-1,1])form(()=>el(k*34,-44,14,20,k*-.4),'#2c3a3a',0,3);form(()=>{c.moveTo(-32,-62);c.quadraticCurveTo(0,-44,32,-62);c.lineTo(30,-50);c.quadraticCurveTo(0,-32,-30,-50);c.closePath()},'#2f9a72',0,3);form(()=>el(0,-42,10,10),'#8ff0bd',()=>blob(()=>el(0,0,4,4),'#2f9a72'),3)},gorro:()=>{for(const k of[-1,1])line(()=>{c.moveTo(k*10,-42);c.lineTo(k*16,-62);c.lineTo(k*28,-70);c.moveTo(k*16,-62);c.lineTo(k*10,-74)},6,'#ffdf7a')},cola:()=>at(52,-30,.2+sin(t*PI)*.08,()=>{for(let i=0;i<4;i++)form(()=>c.roundRect(-6,-22*i-20,12,21,4),i%2?'#4fb87a':'#6ccf8f',0,3);for(const k of[-1,1])form(()=>el(k*14,-88+k*6,14,6,k*-.6),'#8fe0a0',0,2.6)})}));
masc('cuervo','Cuervo Lector',6500,12,t=>{for(const k of[-1,1])line(()=>{c.moveTo(k*13,-18);c.lineTo(k*14,-3);c.lineTo(k*24,0);c.moveTo(k*14,-3);c.lineTo(k*5,0)},4.5,'#f3ba42');form(()=>{c.moveTo(30,-40);c.lineTo(84,-16);c.lineTo(70,-34);c.lineTo(88,-42);c.lineTo(36,-66)},'#2a1f45',0,3.2);form(()=>{c.moveTo(-6,-128);c.bezierCurveTo(54,-128,58,-18,16,-12);c.bezierCurveTo(-46,-8,-52,-128,-6,-128)},'#3a2c5e',()=>{blob(()=>el(34,-40,34,66),'#2a1f45');blob(()=>el(-10,-46,24,32),'#54417f')});
  form(()=>{c.moveTo(-40,-94);c.lineTo(-72,-80);c.lineTo(-38,-76);c.closePath()},'#f3ba42',0,3.2);at(-12,-94,0,()=>{for(const k of[-1,1]){blob(()=>el(k*14,0,12,12),'#fff');line(()=>el(k*14,0,13,13),3.4,'#f3ba42');blob(()=>el(k*14-2,1,6,t%4>1.9&&t%4<2.02?1:7),'#8a2fd0')}});at(-2,-124,.08,()=>{form(()=>el(0,0,46,9),'#1d1433',0,3);form(()=>{c.moveTo(-26,0);c.lineTo(-20,-40);c.quadraticCurveTo(4,-50,26,-38);c.lineTo(26,0)},'#2a1d4a',()=>blob(()=>c.rect(-40,-12,80,9),'#a84fe0'),3.2)});
  at(-30,-38+sin(t*PI)*2,-.05,()=>{for(const k of[-1,1])form(()=>{c.moveTo(0,-14);c.quadraticCurveTo(k*20,-24,k*34,-14);c.lineTo(k*34,14);c.quadraticCurveTo(k*20,6,0,16);c.closePath()},'#fff7e4',()=>line(()=>{for(let i=0;i<3;i++){c.moveTo(k*7,-8+i*7);c.lineTo(k*27,-12+i*7)}},2,'#b9a07a'),3)});const q=(t/2)%1;c.globalAlpha=sin(q*PI);letra('∑',-46,-60-q*70,22,'#d9a8ff');c.globalAlpha=1});
masc('linterna','Pez Linterna',7000,13,t=>{const y=-76-sin(t*PI)*8;at(0,y,sin(t*PI)*.05,()=>{const l=.7+.3*sin(t*PI*2);line(()=>{c.moveTo(6,-46);c.bezierCurveTo(10,-96,-50,-104,-62,-62)},4.5);blob(()=>el(-62,-54,46,46),luz(46,`rgba(190,255,220,${.9*l})`,'rgba(80,255,220,0)',-62,-54));form(()=>el(-62,-54,11,11),'#e4fff0',0,3);form(()=>{c.moveTo(48,0);c.lineTo(86,-28+sin(t*PI*4)*7);c.lineTo(76,0);c.lineTo(86,28+sin(t*PI*4)*7);c.closePath()},'#2fb8c8',0,3.2);form(()=>{c.moveTo(-6,-46);c.lineTo(22,-68);c.lineTo(34,-36)},'#2fb8c8',0,3.2);
  form(()=>{c.moveTo(-58,6);c.bezierCurveTo(-60,-62,50,-66,56,0);c.bezierCurveTo(50,58,-46,60,-58,6)},'#1f5fa0',()=>{blob(()=>el(20,28,54,30),'#123f74');for(let i=0;i<7;i++)blob(()=>el(8+azar(i)*40,-26+azar(i+3)*46,3,3),'#4ff5e2')});form(()=>{c.moveTo(-57,8);c.quadraticCurveTo(-20,30,18,8);c.quadraticCurveTo(6,44,-30,40);c.quadraticCurveTo(-54,32,-57,8)},'#0a2038',0,3.2);for(let i=0;i<5;i++)form(()=>{c.moveTo(-50+i*13,12+sin(i*.8)*6);c.lineTo(-44+i*13,29);c.lineTo(-38+i*13,13+sin(i*.8+.8)*6)},'#fff',0,2);form(()=>el(-20,-14,15,16),'#fff',0,3);blob(()=>el(-24,-12,7,t%4>1.9&&t%4<2.02?1.4:9),'#0a2038');blob(()=>el(-27,-16,3,3),'#fff');at(18,10,.3+sin(t*PI*2)*.3,()=>form(()=>el(8,8,16,9,.5),'#2fb8c8',0,3))});for(let i=0;i<4;i++){const q=(t/2+i/4)%1;c.globalAlpha=1-q;line(()=>el(-60+i*30,-30-q*120,4+i,4+i),2.6,'#bff6ff');c.globalAlpha=1}});
masc('kitsune','Zorro de Tres Colas',8000,14,t=>peluche(t,{f:'#fffaf0',s:'#e2d6f2',b:'#ffffff',cola:()=>{['#ff9be0','#ffd23a','#8df3ff'].forEach((f,i)=>at(14,-16,.32+i*.38+sin(t*PI+i)*.08,()=>form(()=>{c.moveTo(-6,4);c.bezierCurveTo(-30,-44,-8,-80,12,-98);c.bezierCurveTo(34,-72,30,-30,12,6);c.closePath()},'#fffaf0',()=>blob(()=>el(12,-92,28,34),f),3.2)))},orejas:()=>orejaM(32,-24,.3,46,20,'#fffaf0','#ffc4ee'),cara:()=>{caraM(t,{f:'#6a3fd0',nariz:'#7a4f9c'});for(const k of[-1,1])line(()=>{c.moveTo(k*30,-10);c.lineTo(k*42,-16);c.moveTo(k*32,-3);c.lineTo(k*45,-4)},3.4,'#ff6fb8')},gorro:()=>{form(()=>{c.moveTo(0,-40);c.quadraticCurveTo(9,-26,0,-15);c.quadraticCurveTo(-9,-26,0,-40)},'#ffd23a',0,2.8)},ropa:()=>{line(()=>{c.moveTo(-25,-62);c.quadraticCurveTo(0,-44,25,-62)},7,'#5a3fb8');at(0,-46,0,()=>{form(()=>el(0,0,13,13),'#ffd23a',0,3);c.font='800 10px "Baloo 2",sans-serif';c.textAlign='center';c.fillStyle='#3a2a80';c.fillText('TTO',0,4)})}}));
masc('salamandra','Salamandra',9000,15,t=>{const s=sin(t*PI);line(()=>{c.moveTo(26,-18);c.bezierCurveTo(78,-6,96,-40,74,-70)},15,'#d8361a');at(74,-70,s*.2,()=>{for(const[k,f]of[[1,'#ff5a1f'],[.62,'#ffd23a']])blob(()=>{c.moveTo(-15*k,6);c.quadraticCurveTo(-22*k,-24*k,(sin(t*PI*4))*5,-56*k);c.quadraticCurveTo(22*k,-24*k,15*k,6)},f)});for(const k of[-1,1])form(()=>el(k*30,-7,18,9),'#ff6a2e',0,3.2);form(()=>el(0,-32,40,30),'#ff6a2e',()=>{blob(()=>el(26,-18,32,28),'#d8361a');blob(()=>el(0,-22,26,24),'#ffe29a')});for(let i=0;i<4;i++)at(-20+i*14,-58-(i%3?6:0),-.2+i*.14,()=>blob(()=>{c.moveTo(-9,8);c.quadraticCurveTo(-10,-10,sin(t*PI*4+i)*4,-30);c.quadraticCurveTo(10,-10,9,8)},i%2?'#ffb02e':'#ff8a1f'));
  at(-4,-84+s*2,s*.05,()=>{form(()=>{c.moveTo(-56,6);c.bezierCurveTo(-58,-44,58,-44,56,6);c.bezierCurveTo(48,42,-48,42,-56,6)},'#ff7a3a',()=>{blob(()=>el(30,26,50,30),'#e04a1c');blob(()=>el(0,30,44,20),'#ffe29a')});for(const k of[-1,1]){form(()=>el(k*34,-22,16,16),'#ff7a3a',0,3.2);blob(()=>el(k*34,-22,8.5,t%4>1.9&&t%4<2.02?1.5:10),'#3a0f0a');blob(()=>el(k*34-3,-26,3,3.4),'#fff')}line(()=>{c.moveTo(-26,12);c.quadraticCurveTo(0,28,26,12)},3.6);cacheteM(40,8,'#ffb84a');blob(()=>{c.moveTo(0,-26);c.quadraticCurveTo(8,-14,0,-6);c.quadraticCurveTo(-8,-14,0,-26)},'#ffe066')});chispasM(t,5,'#ffb02e',70,150,5)});
masc('reloj','Conejo del Reloj',10000,16,t=>peluche(t,{f:'#f4f2fb',s:'#cfcbe6',b:'#fff',orejas:()=>{at(-20,-30,-.12+sin(t*PI)*.05,()=>form(()=>el(0,-34,13,38),'#f4f2fb',()=>blob(()=>el(0,-32,6,28),'#ffc4d4'),3.2));at(22,-30,.2,()=>{form(()=>el(0,-26,13,30),'#f4f2fb',()=>blob(()=>el(0,-24,6,22),'#ffc4d4'),3.2);at(4,-50,1.7+sin(t*PI)*.08,()=>form(()=>el(0,-14,12,20),'#f4f2fb',0,3.2))})},cara:()=>{caraM(t,{f:'#4a3fa3',nariz:'#ff7f98'});line(()=>el(18,-2,14,14),3.4,'#d9a83a');line(()=>{c.moveTo(30,6);c.quadraticCurveTo(44,26,34,44)},2.4,'#d9a83a')},ropa:()=>{form(()=>{c.moveTo(-35,-54);c.lineTo(-10,-54);c.lineTo(-2,-8);c.quadraticCurveTo(-24,-4,-38,-20);c.closePath()},'#3a3a9c',0,3);form(()=>{c.moveTo(35,-54);c.lineTo(10,-54);c.lineTo(2,-8);c.quadraticCurveTo(24,-4,38,-20);c.closePath()},'#2c2c80',0,3);for(const k of[-1,1])form(()=>{c.moveTo(0,-58);c.lineTo(k*18,-68);c.lineTo(k*18,-48);c.closePath()},'#d9354a',0,3);at(-46,-36,sin(t*PI)*.12,()=>{form(()=>el(0,-26,6,5),'#d9a83a',0,2.6);form(()=>el(0,0,23,23),'#ecc25a',0,3.2);blob(()=>el(0,0,17,17),'#fffbe6');line(()=>{c.moveTo(0,0);c.lineTo(sin(t*PI)*13,-Math.cos(t*PI)*13)},3);line(()=>{c.moveTo(0,0);c.lineTo(8,3)},3.4)})}}));
masc('golem','Gólem Guardián',12000,17,t=>{const u=Math.abs(sin(t*PI))*3,b=.6+.4*sin(t*PI*2),r=`rgba(111,233,255,${b})`,roca=(x,y,w,h,a=0,f='#4a5f94')=>at(x,y,a,()=>form(()=>{c.moveTo(-w,-h*.5);c.lineTo(-w*.5,-h);c.lineTo(w*.6,-h*.9);c.lineTo(w,-h*.2);c.lineTo(w*.8,h*.8);c.lineTo(-w*.6,h);c.closePath()},f,()=>blob(()=>{c.moveTo(w*.2,-h);c.lineTo(w*1.2,-h);c.lineTo(w*1.2,h);c.lineTo(-w*.4,h)},'#2f3f6e'),3.6));
  for(const k of[-1,1])roca(k*24,-14,17,14);at(0,-u,0,()=>{for(const k of[-1,1]){at(k*50,-74,k*(-.15+sin(t*PI)*.06),()=>{roca(0,0,15,15);line(()=>{c.moveTo(0,16);c.lineTo(0,24)},5,r);roca(0,40,19,18)})}roca(0,-62,42,36);line(()=>{c.moveTo(-14,-76);c.lineTo(0,-58);c.lineTo(-8,-46);c.moveTo(0,-58);c.lineTo(16,-68);c.moveTo(6,-62);c.lineTo(10,-42)},4.4,r);blob(()=>el(0,-60,26,26),luz(26,r,'rgba(60,150,255,0)',0,-60));roca(0,-114,30,24,0,'#5a70a8');for(const k of[-1,1])blob(()=>c.roundRect(k*12-6,-119,12,t%4>1.9&&t%4<2.02?2:10,3),'#8ff3ff');line(()=>{c.moveTo(-8,-101);c.lineTo(8,-101)},3.4,'#1a2550');
  /* una florecita que le creció encima */at(8,-136,sin(t*PI)*.1,()=>{line(()=>{c.moveTo(0,2);c.lineTo(0,-14)},4,'#4fb86a');flor(0,-20,13,'#ffb3d0')});for(const k of[-1,1])blob(()=>el(k*30,-90,14,6,k*.3),'#5fae6a')})});
masc('ciervo','Ciervo Celestial',15000,18,t=>{const u=sin(t*PI)*5;at(0,-14-u,0,()=>{blob(()=>el(0,-70,104,104),luz(104,'rgba(255,244,190,.75)','rgba(255,220,120,0)',0,-70));for(const k of[-1,1])at(16,-56,0,()=>{for(let i=3;i--;)at(0,0,k*(.7+i*.35+sin(t*PI*2)*.12),()=>feather(0,0,0,74-i*12,14,'#fff','#ffe9a8','#ffd35c'))});for(const[x,k]of[[-22,1],[-8,-1],[24,-1],[38,1]])form(()=>{c.moveTo(x-6,-34);c.lineTo(x-4+sin(t*PI)*k*2,8);c.lineTo(x+5+sin(t*PI)*k*2,8);c.lineTo(x+6,-34);c.closePath()},'#fff3d6',()=>blob(()=>c.rect(x-9,0,20,12),'#d9a83a'),3);form(()=>el(8,-46,42,25),'#fffaf0',()=>{blob(()=>el(20,-32,40,20),'#f2dcae');for(let i=0;i<5;i++)estrella(-8+i*11,-56+(i%2)*9,5,'#ffd35c')},3.2);form(()=>el(50,-54,9,12,.5),'#fff',0,3);
  form(()=>{c.moveTo(-30,-44);c.quadraticCurveTo(-44,-74,-40,-92);c.lineTo(-12,-92);c.quadraticCurveTo(-10,-66,0,-58);c.closePath()},'#fffaf0',0,3.2);at(-28,-104,sin(t*PI)*.05,()=>{for(const k of[-1,1]){line(()=>{c.moveTo(k*10,-20);c.quadraticCurveTo(k*18,-44,k*36,-56);c.moveTo(k*17,-38);c.lineTo(k*10,-56);c.moveTo(k*26,-48);c.lineTo(k*44,-44)},8);line(()=>{c.moveTo(k*10,-20);c.quadraticCurveTo(k*18,-44,k*36,-56);c.moveTo(k*17,-38);c.lineTo(k*10,-56);c.moveTo(k*26,-48);c.lineTo(k*44,-44)},4,'#ffd35c');for(const[x,y]of[[36,-56],[10,-56],[44,-44]])estrella(k*x,y,7+sin(t*PI*2+x)*2,'#fff',t*PI);at(k*28,-8,k*1.2,()=>form(()=>el(0,-6,8,16),'#fffaf0',0,3))}form(()=>el(0,0,28,25),'#fffaf0',()=>{blob(()=>el(12,14,26,18),'#f2dcae');blob(()=>el(0,16,16,11),'#fff')},3.2);ojosM(t,12,-2,6,'#2f7fc4');narizM(11,'#8a5a3a');bocaM(15,3.6);cacheteM(22,8);form(()=>{c.moveTo(0,-20);c.lineTo(5,-13);c.lineTo(0,-6);c.lineTo(-5,-13);c.closePath()},'#6fc8ff',0,2)})});chispasM(t,6,'#ffe28a',90,170)});
masc('chispa','La Primera Chispa',20000,19,t=>{const y=-84-sin(t*PI)*9,h=i=>`hsl(${(i*60+t*180)%360} 95% 72%)`;blob(()=>el(0,y,104,104),luz(104,`hsla(${t*180%360},95%,75%,.8)`,'rgba(120,60,220,0)',0,y));for(const[r,a,k]of[[84,.4,1],[72,-.7,-1],[92,1.4,1]])at(0,y,a,()=>{line(()=>el(0,0,r,r*.28),3,h(k+2));const g=t*PI*k+a;blob(()=>el(Math.cos(g)*r,sin(g)*r*.28,7,7),'#fff');blob(()=>el(Math.cos(g)*r,sin(g)*r*.28,15,15),luz(15,h(a*2+3),'rgba(255,255,255,0)',Math.cos(g)*r,sin(g)*r*.28))});
  at(0,y,sin(t*PI)*.08,()=>{for(let i=0;i<8;i++)at(0,0,i*PI/4+t*PI/4,()=>blob(()=>{c.moveTo(-11,-26);c.quadraticCurveTo(0,-64-sin(t*PI*2+i)*8,11,-26)},h(i)));form(()=>el(0,0,37,36),'#fffdf4',()=>{blob(()=>el(16,16,34,30),'#ffe6b8');blob(()=>el(-14,-16,14,9),'#fff')},3.2);ojosM(t,13,-1,7.5,'#3a2a80');cacheteM(25,10,'#ff9bd0');bocaM(9,5)});chispasM(t,7,'#fff',100,170,7)});

/* ---------- las de los monstruos. Cinco se compran y cinco se ganan haciendo misiones ---------- */
masc('calabacin','Calabacín',2500,null,t=>{const u=Math.abs(sin(t*PI*2))*12,q=.8+.2*sin(t*PI*4);at(0,-u,sin(t*PI)*.06,()=>{for(const k of[-1,1])line(()=>{c.moveTo(k*16,-14);c.lineTo(k*18,-1);c.lineTo(k*28,0)},5,'#4a7a3a');blob(()=>el(0,-50,84,70),luz(84,`rgba(255,170,60,${.5*q})`,'rgba(255,120,20,0)',0,-50));for(const[x,w,f]of[[-34,24,'#e06a1a'],[34,24,'#d05c12'],[-16,26,'#f58a2e'],[17,26,'#ee7a1e'],[0,24,'#ff9d3c']])form(()=>el(x,-48,w,38),f,0,3.2);form(()=>{c.moveTo(-7,-82);c.quadraticCurveTo(-4,-106,14,-110);c.lineTo(18,-100);c.quadraticCurveTo(8,-96,8,-82);c.closePath()},'#4a8a3a',0,3.2);const f=`rgba(255,${200+40*q|0},90,1)`;for(const k of[-1,1])form(()=>{c.moveTo(k*8,-50);c.lineTo(k*32,-50);c.lineTo(k*21,-70);c.closePath()},f,0,3);form(()=>{c.moveTo(-32,-38);c.quadraticCurveTo(0,-26,32,-38);c.lineTo(22,-24);c.lineTo(14,-30);c.lineTo(5,-18);c.lineTo(-5,-28);c.lineTo(-14,-18);c.lineTo(-22,-26);c.closePath()},f,0,3);form(()=>{c.moveTo(10,-88);c.quadraticCurveTo(38,-104,46,-84);c.quadraticCurveTo(28,-74,10,-88)},'#6cb04a',0,3)})});
masc('frank','Frankiperro',3000,null,t=>peluche(t,{f:'#8fc27a',s:'#6a9c5c',b:'#c9e6b4',orejas:()=>{at(-40,-22,-.5+sin(t*PI*2)*.12,()=>form(()=>el(-8,16,15,30),'#6a9c5c',0,3.2));at(40,-22,.4,()=>form(()=>el(8,14,15,28),'#a8743c',0,3.2))},careta:()=>{blob(()=>el(24,-4,24,26),'#a8743c');blob(()=>c.rect(-60,-60,120,24),'#3a3350')},cara:()=>{caraM(t,{f:'#3a2a10',s:19});line(()=>{c.moveTo(-34,-18);c.lineTo(-14,-26);for(let i=0;i<4;i++){c.moveTo(-32+i*5.5,-24+i*-.5);c.lineTo(-28+i*5.5,-14-i*2.5)}},2.6);for(const k of[-1,1])form(()=>c.roundRect(k*52-6,-6,12,12,3),'#b8c0d0',0,3);form(()=>el(0,26,7,9),'#ff8fa3',0,2.6)},cola:()=>at(28,-26,.8+sin(t*PI*4)*.35,()=>form(()=>c.roundRect(-6,-44,12,46,6),'#a8743c',()=>line(()=>{for(let i=0;i<4;i++){c.moveTo(-8,-10-i*9);c.lineTo(8,-10-i*9)}},2.4),3.2)),ropa:()=>line(()=>{c.moveTo(0,-56);c.lineTo(0,-18);for(let i=0;i<4;i++){c.moveTo(-7,-50+i*9);c.lineTo(7,-50+i*9)}},2.8)}));
masc('carta','Carta Soldado',3500,null,t=>{const s=sin(t*PI*2);for(const k of[-1,1])line(()=>{c.moveTo(k*17,-34);c.lineTo(k*18,-4-Math.max(0,k*s)*9);c.lineTo(k*28,-2-Math.max(0,k*s)*9)},6);at(0,-Math.abs(s)*4,s*.04,()=>{line(()=>{c.moveTo(48,-88);c.quadraticCurveTo(66,-78,62,-60)},6);line(()=>{c.moveTo(62,8);c.lineTo(62,-150)},6);form(()=>{c.moveTo(62,-176);c.bezierCurveTo(46,-164,44,-146,62,-140);c.bezierCurveTo(80,-146,78,-164,62,-176)},'#e8344a',0,3.2);line(()=>{c.moveTo(-42,-84);c.quadraticCurveTo(-64,-70,-50,-52)},6);form(()=>c.roundRect(-42,-128,84,104,12),'#fffdf6',()=>blob(()=>c.rect(18,-140,40,130),'#ece4f0'));const co=(x,y,k)=>at(x,y,0,()=>blob(()=>{c.moveTo(0,9);c.bezierCurveTo(-18,-4,-9,-15,0,-6);c.bezierCurveTo(9,-15,18,-4,0,9)},'#e8344a'),k);co(-28,-112,.8);co(28,-40,.8);co(0,-44,1.7);at(0,-82,0,()=>{ojosM(t,15,-2,6.5);cacheteM(28,9);bocaM(8,5)});form(()=>{c.moveTo(-24,-124);c.lineTo(-28,-152);c.lineTo(-12,-138);c.lineTo(0,-158);c.lineTo(12,-138);c.lineTo(28,-152);c.lineTo(24,-124);c.closePath()},'#f3ba42',()=>blob(()=>c.rect(6,-160,30,40),'#c78322'),3.2)})});
masc('ajolote','Ajolote Momia',4500,null,t=>peluche(t,{f:'#ffc4d6',s:'#f09ab4',b:'#fff0f4',hw:56,hh:40,cola:()=>form(()=>{c.moveTo(20,-14);c.bezierCurveTo(60,6,92,-20,96,-44+sin(t*PI)*8);c.bezierCurveTo(70,-46,44,-40,24,-36)},'#ffc4d6',0,3.2),orejas:()=>{for(const k of[-1,1])for(let i=0;i<3;i++)at(k*48,-10+i*13,k*(.7+i*.5+sin(t*PI+i)*.1),()=>form(()=>{c.moveTo(-7,4);c.quadraticCurveTo(-11,-28,0,-42);c.quadraticCurveTo(11,-28,7,4)},'#e0527f',0,3))},careta:()=>{for(const[y,a]of[[-34,.1],[-22,-.12],[32,.08]])at(0,y,a,()=>{form(()=>c.rect(-70,-6,140,12),'#f4ead2',0,2.4)})},cara:()=>{ojosM(t,26,0,6.5);line(()=>{c.moveTo(-14,12);c.quadraticCurveTo(0,24,14,12)},3.4);cacheteM(38,12)},ropa:()=>{for(let i=0;i<4;i++)at(0,-54+i*13,(i%2?-.1:.1),()=>form(()=>c.roundRect(-35+Math.abs(i-1.5)*2,-6,70-Math.abs(i-1.5)*4,12,4),i%2?'#e6d8b8':'#f4ead2',0,2.4));at(32,-30,.4+sin(t*PI*2)*.15,()=>form(()=>c.rect(0,-5,32,10),'#f4ead2',0,2.4));form(()=>el(0,-46,9,7),'#1fae8c',0,2.8)}}));
masc('yeti','Yeticito',6000,null,t=>{const u=sin(t*PI)*3;for(const k of[-1,1])form(()=>el(k*24,-7,20,10),'#a9d0ec',0,3.2);for(const k of[-1,1])at(k*50,-84,k*(-.2-(k>0?1.6+sin(t*PI*4)*.2:0)),()=>form(()=>{c.moveTo(-13,-6);c.lineTo(-16,40);c.lineTo(-6,34);c.lineTo(0,46);c.lineTo(7,34);c.lineTo(16,40);c.lineTo(13,-6);c.closePath()},'#f4fbff',0,3.2));form(()=>{const n=12;for(let i=0;i<n*2;i++){const a=i*PI/n-PI/2,r=i%2?1:.89;c.lineTo(Math.cos(a)*62*r,-74-u*.3+sin(a)*68*r)}c.closePath()},'#f4fbff',()=>{blob(()=>el(38,-50,44,70),'#cfe6f5');for(let i=0;i<5;i++)line(()=>{c.moveTo(-24+i*12,-28);c.lineTo(-20+i*12,-18);c.lineTo(-16+i*12,-28)},2.6,'#a9d0ec')});form(()=>c.roundRect(-38,-118-u*.3,76,54,26),'#8cc4ec',()=>blob(()=>el(18,-74,40,26),'#6aa8d8'),3.2);for(const k of[-1,1])form(()=>{c.moveTo(k*28,-128);c.quadraticCurveTo(k*50,-138,k*44,-160);c.quadraticCurveTo(k*24,-154,k*14,-136);c.closePath()},'#7a8fb8',0,3.2);at(0,-94-u*.3,0,()=>{ojosM(t,17,0,7);line(()=>{c.moveTo(-14,12);c.quadraticCurveTo(0,22,14,12)},3.4);for(const k of[-1,1])form(()=>{c.moveTo(k*11,14);c.lineTo(k*8,5);c.lineTo(k*5,17);c.closePath()},'#fff',0,2);cacheteM(29,9,'#ffb3c9')});line(()=>{c.moveTo(-40,-60);c.quadraticCurveTo(0,-44,40,-60)},11,'#e8604c');at(24,-54,sin(t*PI)*.15,()=>form(()=>c.roundRect(-7,0,14,30,4),'#e8604c',0,3));for(let i=0;i<5;i++){const q=(t/2+i/5)%1;c.globalAlpha=sin(q*PI);blob(()=>el(-80+i*40+sin(t*PI+i)*8,-170+q*165,4,4),'#fff');c.globalAlpha=1}});
masc('torito','Torito',-1,null,t=>peluche(t,{f:'#a8623c',s:'#824626',b:'#f0cfa8',hw:52,hh:42,orejas:()=>{for(const k of[-1,1]){at(k*46,-8,k*(1.25+sin(t*PI*2)*.12),()=>form(()=>el(0,-10,10,18),'#a8623c',()=>blob(()=>el(0,-8,5,11),'#ffb9a8'),3.2));form(()=>{c.moveTo(k*22,-32);c.quadraticCurveTo(k*62,-36,k*58,-70);c.quadraticCurveTo(k*40,-56,k*12,-42);c.closePath()},'#fff3d9',()=>blob(()=>el(k*58,-68,12,14),'#c9a56a'),3.2)}},careta:()=>{blob(()=>el(0,26,38,22),'#f0cfa8');blob(()=>{c.moveTo(-18,-46);c.lineTo(18,-46);c.lineTo(0,-16)},'#5a2c16')},cara:()=>{ojosM(t,20,-4,7);for(const k of[-1,1])blob(()=>el(k*9,18,4,5),'#5a2c16');line(()=>c.arc(0,22,10,.1,PI-.1),3.6,'#f3ba42');cacheteM(38,10)},cola:()=>at(28,-20,.9+sin(t*PI*2)*.3,()=>{line(()=>{c.moveTo(0,0);c.lineTo(0,-44)},7,'#824626');form(()=>el(0,-50,9,13),'#5a2c16',0,3)}),ropa:()=>form(()=>{c.moveTo(-32,-32);c.lineTo(32,-32);c.lineTo(30,-14);c.quadraticCurveTo(0,0,-30,-14);c.closePath()},'#b8283f',()=>blob(()=>c.rect(-40,-34,80,6),'#f3ba42'),3)}),5);
masc('ojito','Ojito',-1,null,t=>{const u=Math.abs(sin(t*PI*2))*6,lx=sin(t*PI)*7;for(const k of[-1,1])form(()=>el(k*20,-7,16,9),'#7a5ac8',0,3.2);at(0,-u,sin(t*PI)*.05,()=>{for(const k of[-1,1])at(k*48,-54,k*(-.4-(k>0?sin(t*PI*2)*.5+.5:0)),()=>form(()=>el(0,14,10,19),'#9474e0',0,3.2));form(()=>el(0,-66,54,56),'#9474e0',()=>{blob(()=>el(28,-46,46,50),'#7454c4');for(let i=0;i<4;i++)blob(()=>el(-34+i*8,-98+i*4+(i%2)*9,4,4),'#b79cf5')});form(()=>{c.moveTo(-9,-118);c.lineTo(0,-150);c.lineTo(10,-118);c.closePath()},'#fff3d9',()=>line(()=>{c.moveTo(-9,-124);c.lineTo(9,-128);c.moveTo(-6,-134);c.lineTo(7,-138)},2.4,'#c9a56a'),3.2);const z=t%4>1.88&&t%4<2.04;if(z)line(()=>c.arc(0,-82,28,.2,PI-.2),5);else{form(()=>el(0,-76,33,33),'#fff',0,3.4);blob(()=>el(lx,-75,20,20),'#3fb8a0');blob(()=>el(lx,-75,11,12),'#1c1630');blob(()=>el(lx-7,-83,6,6),'#fff');blob(()=>el(lx+6,-68,3,3),'#fff')}form(()=>{c.moveTo(-16,-36);c.quadraticCurveTo(0,-40,16,-36);c.quadraticCurveTo(0,-14,-16,-36)},'#5a1f4a',()=>blob(()=>el(0,-22,9,6),'#ff8fa3'),3);cacheteM(36,-44,'#ff9bd0')})},15);
masc('lagrimita','Lagrimita',-1,null,t=>{const y=-22-sin(t*PI)*8;blob(()=>el(0,-2,36,6),'rgba(120,180,255,.35)');at(0,y,sin(t*PI)*.05,()=>{blob(()=>el(0,-66,92,92),luz(92,'rgba(190,220,255,.6)','rgba(120,160,255,0)',0,-66));form(()=>{c.moveTo(0,-136);c.bezierCurveTo(60,-136,56,-70,54,-10);const o=i=>sin(t*PI*2+i)*5;c.quadraticCurveTo(44,8+o(0),32,-6);c.quadraticCurveTo(20,14+o(1),8,-4);c.quadraticCurveTo(-4,14+o(2),-16,-5);c.quadraticCurveTo(-28,12+o(3),-38,-6);c.quadraticCurveTo(-48,8+o(4),-54,-12);c.bezierCurveTo(-56,-70,-60,-136,0,-136)},'#eef6ff',()=>blob(()=>el(38,-50,34,80),'#c6daf5'));/* pelo largo y su velo */form(()=>{c.moveTo(0,-142);c.bezierCurveTo(62,-140,58,-84,52,-50);c.quadraticCurveTo(42,-78,30,-104);c.quadraticCurveTo(0,-92,-30,-104);c.quadraticCurveTo(-42,-78,-52,-50);c.bezierCurveTo(-58,-84,-62,-140,0,-142)},'#3a4478',0,3.2);for(const k of[-1,0,1])flor(k*24,-126+Math.abs(k)*9,11,k?'#ffc4dc':'#fff');for(const k of[-1,1]){blob(()=>el(k*16,-78,7.5,9),'#2a3468');blob(()=>el(k*16-2,-82,3,3.4),'#fff');line(()=>{c.moveTo(k*8,-95);c.lineTo(k*24,-90)},3);const q=(t/2+(k>0?.5:0))%1;c.globalAlpha=1-q;blob(()=>{const X=k*18,Y=-68+q*44;c.moveTo(X,Y-8);c.quadraticCurveTo(X+7,Y+4,X,Y+5);c.quadraticCurveTo(X-7,Y+4,X,Y-8)},'#59b8f0');c.globalAlpha=1}cacheteM(29,-66);line(()=>c.arc(0,-56,6,PI*1.15,PI*1.85),3.2);for(const k of[-1,1])at(k*42,-44,k*-.6,()=>form(()=>el(0,8,8,14),'#eef6ff',0,3))})},30);
masc('lobezno','Lobezno',-1,null,t=>{const a=Math.max(0,sin(t*PI));peluche(t,{f:'#6d7391',s:'#4e5472',b:'#dfe2f0',cola:()=>at(24,-18,.75+sin(t*PI*2)*.15,()=>form(()=>{c.moveTo(-9,4);c.bezierCurveTo(-26,-34,-10,-66,6,-78);c.bezierCurveTo(26,-54,22,-20,10,6);c.closePath()},'#6d7391',()=>blob(()=>el(6,-72,20,24),'#dfe2f0'),3.2)),orejas:()=>orejaM(33,-22,.34,42,19,'#6d7391','#c9b0c4'),careta:()=>{for(const k of[-1,1])blob(()=>el(k*28,22,26,24),'#dfe2f0');blob(()=>el(0,26,20,18),'#dfe2f0');blob(()=>{c.moveTo(-10,-46);c.lineTo(10,-46);c.lineTo(0,-20)},'#4e5472')},cara:()=>{ojosM(t,19,-3,7,'#c78a10');narizM(9);if(a>.55)form(()=>el(0,20,6,8*a),'#7a1f3a',0,3);else bocaM(14,5);for(const k of[-1,1]){form(()=>{c.moveTo(k*9,16);c.lineTo(k*12,24);c.lineTo(k*14,15);c.closePath()},'#fff',0,1.8);line(()=>{c.moveTo(k*10,-17);c.lineTo(k*28,-20)},3.6)}},ropa:()=>{for(let i=-2;i<3;i++)form(()=>{c.moveTo(i*11-7,-62);c.lineTo(i*11,-44+Math.abs(i)*-3);c.lineTo(i*11+7,-62);c.closePath()},'#dfe2f0',0,2.6)}});c.globalAlpha=.9;at(-60,-150,0,()=>{blob(()=>el(0,0,30,30),luz(30,'rgba(255,246,200,.8)','rgba(255,246,200,0)'));blob(()=>el(0,0,14,14),'#fff6cf')});c.globalAlpha=1},60);
masc('casita','Casita con Patas',-1,null,t=>{const s=sin(t*PI*2);for(const k of[-1,1]){const y=-Math.max(0,k*s)*12;line(()=>{c.moveTo(k*18,-46);c.lineTo(k*26,-24+y*.5);c.lineTo(k*18,-4+y)},9);line(()=>{c.moveTo(k*18,-46);c.lineTo(k*26,-24+y*.5);c.lineTo(k*18,-4+y)},4.6,'#ffb03a');line(()=>{for(const a of[-12,0,12]){c.moveTo(k*18,-4+y);c.lineTo(k*18+a,1+y)}},4.6,'#ffb03a')}
  at(0,-Math.abs(s)*5,s*.06,()=>{form(()=>c.roundRect(-46,-104,92,62,6),'#a8743c',()=>{blob(()=>c.rect(14,-110,50,80),'#82552a');for(let i=0;i<4;i++)line(()=>{c.moveTo(-50,-92+i*15);c.lineTo(50,-92+i*15)},2.4,'#6a4220')});form(()=>c.rect(18,-164,16,34),'#8a8fa8',0,3.2);form(()=>{c.moveTo(-64,-98);c.lineTo(-6,-160);c.quadraticCurveTo(4,-172,12,-158);c.lineTo(64,-98);c.quadraticCurveTo(0,-112,-64,-98)},'#6a3f9c',()=>{blob(()=>{c.moveTo(10,-164);c.lineTo(70,-96);c.lineTo(20,-104)},'#4c2a78');for(let i=0;i<8;i++)line(()=>c.arc(-42+(i%4)*28,-112-(i>3?20:0),9,.2,PI-.2),2.6,'#8a5cc4')});const f=.75+.25*sin(t*PI*4);for(const k of[-1,1])form(()=>c.roundRect(k*22-11,-88,22,20,5),`rgba(255,${210+30*f|0},110,1)`,()=>{blob(()=>el(k*22+s*2,-77,5,t%4>1.9&&t%4<2.02?1:7),'#3a2040')},3);form(()=>{c.moveTo(-11,-43);c.lineTo(-11,-58);c.quadraticCurveTo(0,-70,11,-58);c.lineTo(11,-43);c.closePath()},'#4a2440',()=>blob(()=>el(0,-46,7,5),'#ff8fa3'),3);cacheteM(36,-60,'#ff9b7a')});
  for(let i=0;i<3;i++){const q=(t/2+i/3)%1;c.globalAlpha=(1-q)*.8;blob(()=>el(28+sin(t*PI+i)*7,-172-q*36,5+q*9,5+q*8),'#d9c9f0');c.globalAlpha=1}},100);

TIPOS.mascota='Mascota';ROPA.push(...MASC);
/* pinta una mascota con su propia línea, sin que la tiña el color del Menki */
function pintaMascota(id,t,x=0,y=0,k=1){const r=id&&cosaOf(id);if(r?.tipo!='mascota')return;const l=C.ln;C.ln='#2b2a4e';try{at(x,y,0,()=>{blob(()=>el(0,0,44,7),'#29235a22');r.draw(t)},k)}finally{C.ln=l}}
/* la del jugador, junto a Menki en la pantalla principal */
function miMascota(){if(me?.puesto?.mascota&&!(act?.n=='evolve')){const r=naviCaja?1:0;pintaMascota(me.puesto.mascota,T,-W/K/2+Math.min(96,W/K*.14)+r*92,6+r*10,.78-r*.1)}} // si hay un regalo por abrir, se hace a un lado
/* ---------- candado: hasta qué fase ha llegado el grupo alguna vez ---------- */
const candado=r=>r.fase>4&&!me?.admin&&r.fase>(me?.fase_max??0),faltaFase=r=>`Llega a ${TODAS[r.fase].n}`;
/* lo nuevo no se enseña hasta que la base lo conoce (13-fases-y-mascotas.sql) */
const yaHay=r=>!r.nueva||(ST?.etapas.length||0)>=TODAS.length;

/* ===== tienda.js ===== */
/* Tienda grande: 15 colores y 15 efectos de foto (uno por cada fase especial), 8 mochilas y ropa nueva.
   Los colores usan los mismos nombres que los colores vivos de vestuario.js; sus temas del perfil están en estilo.css ([data-tema^=c-]).
   Todo lleva nueva:1 (no se enseña hasta que la base lo conoce) y los precios también están en 13-fases-y-mascotas.sql. */
/* cosas pequeñas que suben o caen sin parar: n piezas, f(i,q) las dibuja */
const suben=(n,v,Hb,f,cae)=>{for(let i=0;i<n;i++){const q=(T*v*(.7+azar(i)*.6)+azar(i+3))%1;c.globalAlpha=sin(q*PI);at((azar(i+6)-.5)*500+sin(T*1.3+i)*18,cae?-Hb-200+q*(Hb+200):-q*(Hb+220),0,()=>f(i,q));c.globalAlpha=1}};
const halo=(Hb,r,a,b)=>blob(()=>el(0,-Hb*.85,r,r),luz(r,a,b,0,-Hb*.85));
const petaloT=f=>blob(()=>{c.moveTo(0,-9);c.bezierCurveTo(9,-5,7,7,0,9);c.bezierCurveTo(-7,7,-9,-5,0,-9)},f);
const engraneT=(r,n,f,f2)=>{form(()=>{for(let i=0;i<n*4;i++){const a=(i+.5)*PI/n/2,q=i%4<2?r:r*.8;c.lineTo(Math.cos(a)*q,sin(a)*q)}c.closePath()},f,0,3);form(()=>el(0,0,r*.36,r*.36),f2,0,3)};
const plumaT=(l,w,f,f2)=>form(()=>{c.moveTo(0,0);c.bezierCurveTo(-w,-l*.3,-w*.8,-l*.8,0,-l);c.bezierCurveTo(w*.8,-l*.8,w,-l*.3,0,0)},f,f2&&(()=>blob(()=>el(0,-l*.95,w,l*.3),f2)),3);
/* un par de alas de plumas: [ángulo,largo] de adentro hacia afuera */
const alas=(Wb,Hb,ps,w,f,f2,v=2.4,k=.1)=>{const a=sin(T*v)*k;for(const s of[-1,1])at(s*Wb*.42,-Hb*.72,0,()=>{for(const[g,l]of ps)at(0,0,g+a*(l/150),()=>plumaT(l,w,f,f2))},s,1)};
const pel=(...k)=>{const n=['fur','dk','lt','bk','bs','bl','b2','ta','ts','o1','o2','bi','wh','ws'],o={};k.forEach((v,i)=>{if(v)o[n[i]]=v});return o};
const NUEVOS={
 'c-samu':{n:'Flor de sakura',c:4000,pal:pel('#f7a8c4','#dd7a9e','#ffdce9','#7a1f3a','#571329','#ffe28a','#d9a02e','#fff1f6','#f3c6d6','#5a1230','#ff5c8a','#7a1f3a'),
  atras(g,Wb,Hb){blob(()=>el(0,-Hb-10,190,190),'#e8445c');blob(()=>el(0,-Hb-10,168,168),'#f2596f');line(()=>{c.moveTo(-270,-Hb-150);c.bezierCurveTo(-170,-Hb-190,-90,-Hb-130,10,-Hb-190);c.moveTo(-170,-Hb-166);c.quadraticCurveTo(-150,-Hb-120,-200,-Hb-90)},13,'#5a3424');for(let i=0;i<11;i++)flor(-262+i*27,-Hb-150-sin(i*.9)*26,15+azar(i)*7,i%2?'#ffc2d6':'#ff9dbd',i+sin(T+i)*.15)},
  torso(g,Wb,Hb){for(let i=0;i<5;i++)flor((azar(i)-.5)*Wb*1.1,-Hb*(.2+azar(i+5)*.5),11,'#fff0f5',i,'#f2596f')},
  cabeza(ro){if(ro?.cabeza)return;for(const[x,y,r,i]of[[62,-72,25,0],[88,-46,17,1],[34,-90,17,2]])flor(x,y,r,['#ff7fa8','#ffc2d6','#fff0f5'][i],sin(T*1.6+i)*.15)},
  frente(g,Wb,Hb){suben(14,.16,Hb,i=>at(0,0,T*1.5+i,()=>petaloT(i%2?'#ff9dbd':'#ffd6e4'),1+azar(i)*.6),1)}},
 'c-ssj':{n:'Aura solar',c:5000,pal:t=>({...pel('#ffcf3a','#e29a14','#fff3a6','#c2571a','#8f3a10','#5fd8ff','#2a9fe0','#fff8d6','#f3d97a','#5a2a00','#ff9a1f','#c2571a'),lt:mezcla('#fff3a6','#ffffff',.5+.5*sin(t*6))}),
  atras(g,Wb,Hb){const h=Hb+250+sin(T*9)*8;c.globalAlpha=.55;llama(Wb+116,h,'#ffb52e',11);c.globalAlpha=.85;llama(Wb+70,h*.86,'#ffe35a',42);c.globalAlpha=1;llama(Wb+26,h*.7,'#fffbd0',77);for(let i=0;i<3;i++)if(chispa(i+20,9)<.4){const s=i%2?1:-1;rayo(s*(Wb+10),-30-chispa(i+30,9)*70,s*(Wb+100),-Hb-40-chispa(i+40,9)*120,i*20,'#8fe8ff')}},
  cabeza(ro){if(ro?.cabeza)return;for(let i=-3;i<4;i++){const h=58-Math.abs(i)*9+sin(T*9+i*2)*6;at(i*25,-64+i*i*4,i*.24,()=>{blob(()=>{c.moveTo(-14,8);c.quadraticCurveTo(-13,-h*.5,0,-h);c.quadraticCurveTo(13,-h*.5,14,8)},'#ff9a1f');blob(()=>{c.moveTo(-8,8);c.quadraticCurveTo(-7,-h*.3,0,-h*.64);c.quadraticCurveTo(7,-h*.3,8,8)},'#fff3a6')})}},
  frente(g,Wb,Hb){suben(12,.7,Hb,(i)=>blob(()=>c.rect(-2.5,-13,5,26),i%2?'#fffbd0':'#ffd23a'))}},
 'c-ciel':{n:'Cielo sereno',c:5500,pal:pel('#a9dcff','#74b4e6','#e8f8ff','#5b7fd0','#3f5fae','#ffe9a0','#f0bd4a','#ffffff','#d3e8f7','#16356b','#4f9bff','#3f5fae'),
  atras(g,Wb,Hb){halo(Hb,280,'rgba(255,255,255,.95)','rgba(150,215,255,0)');alas(Wb,Hb,[[1.95,120],[1.6,160],[1.25,186],[.9,190],[.58,160]],26,'#ffffff','#cfeaff',2);for(const[x,y,k,i]of[[-210,-Hb-120,1,0],[205,-Hb-60,.8,1],[-190,-20,1.1,2],[200,-10,1,3]])at(x+sin(T*.7+i)*14,y,0,()=>blob(()=>{for(const[a,b,r]of[[-32,4,22],[0,-8,32],[34,4,24],[0,10,36]]){c.moveTo(a+r,b);c.ellipse(a,b,r,r*.72,0,0,PI*2)}},'#ffffff'),k)},
  cabeza(ro){if(!ro?.cabeza)at(0,-116+sin(T*2)*4,0,()=>{line(()=>el(0,0,50,13),11);line(()=>el(0,0,50,13),5.5,'#ffe28a')})},
  frente(g,Wb,Hb){suben(10,.17,Hb,i=>i%3?estrella(0,0,5+azar(i)*6,'#ffffff',T+i):at(0,0,sin(T*2+i),()=>plumaT(26,7,'#ffffff')),1)}},
 'c-faraon':{n:'Oro del desierto',c:6000,pal:pel('#e9b949','#b8842a','#ffe9a6','#1f4fa0','#143670','#2fc7b5','#1a8f86','#fff1cf','#e3c78a','#2a1808','#1fb8c9','#143670'),
  atras(g,Wb,Hb){at(0,-Hb-20,T*.15,()=>{for(let i=0;i<16;i++)at(0,0,i*PI/8,()=>blob(()=>{c.moveTo(-12,-120);c.lineTo(0,i%2?-250:-210);c.lineTo(12,-120)},i%2?'#ffd15ccc':'#ffb02ecc'))});blob(()=>el(0,-Hb-20,150,150),'#ffdf80');for(const[x,w,h]of[[-190,110,150],[196,90,116]]){form(()=>{c.moveTo(x-w,8);c.lineTo(x,-h);c.lineTo(x+w,8);c.closePath()},'#d9a24a',()=>{blob(()=>{c.moveTo(x,-h);c.lineTo(x+w,8);c.lineTo(x+w*.2,8)},'#a87428');for(let i=1;i<5;i++)line(()=>{c.moveTo(x-w,-h+i*h/5);c.lineTo(x+w,-h+i*h/5)},2,'#8f601f')},3)}},
  torso(g,Wb,Hb){for(let i=0;i<3;i++)line(()=>{c.moveTo(-Wb*(.56+i*.06),-Hb*(.86-i*.09));c.quadraticCurveTo(0,-Hb*(.56-i*.1),Wb*(.56+i*.06),-Hb*(.86-i*.09))},10,['#1f4fa0','#ffd15c','#2fc7b5'][i])},
  cabeza(ro){for(const s of[-1,1])line(()=>{c.moveTo(s*66,8);c.quadraticCurveTo(s*84,12,s*92,2);c.moveTo(s*50,30);c.lineTo(s*48,42)},4.5,'#143670');if(ro?.cabeza)return;form(()=>{c.moveTo(-12,-66);c.bezierCurveTo(-34,-104,-20,-134,0,-138);c.bezierCurveTo(20,-134,34,-104,12,-66);c.closePath()},'#ffd15c',()=>{for(let i=0;i<4;i++)blob(()=>c.rect(-30,-84-i*15,60,6),i%2?'#1f4fa0':'#2fc7b5')},3.4);for(const s of[-1,1])blob(()=>el(s*6,-122,3,4),'#c2241f')},
  frente(g,Wb,Hb){for(let i=0;i<16;i++){const q=(T*(.22+azar(i)*.2)+azar(i+2))%1;c.globalAlpha=sin(q*PI)*.9;blob(()=>el(-270+q*540,-20-azar(i+4)*(Hb+130)+sin(T*3+i)*16,3+azar(i)*3,2+azar(i)*2),'#ffe9a6');c.globalAlpha=1}}},
 'c-ciber':{n:'Pulso neón',c:6500,pal:t=>({...pel('#2a2550','#19163a','#5b4fa6','#0d0b22','#060512','','#1a8fb0','#3a3470','#231f4c','#04040c','','#0d0b22','#dff6ff','#a7bfe6'),bl:mezcla('#20f5ff','#ff3df0',.5+.5*sin(t*3)),o2:mezcla('#20f5ff','#ff3df0',.5+.5*sin(t*3+1))}),
  atras(g,Wb,Hb){blob(()=>c.rect(-250,-Hb-190,500,Hb+196),'#0b0a22cc');for(let i=0;i<9;i++){const h=90+azar(i+3)*190,x=-250+i*56;blob(()=>c.rect(x,-h,48,h),i%2?'#1a1746':'#231e5c');blob(()=>{for(let k=0;k<h/22-1;k++)for(const a of[8,28])if((azar(i*9+k*3+a)+((T*.6+k*.1+i)|0)*.37)%1>.45)c.rect(x+a,-h+10+k*22,11,8)},i%3?'#20f5ff':'#ff3df0')}line(()=>{const y=-Hb-190+(T*90)%(Hb+190);c.moveTo(-250,y);c.lineTo(250,y)},4,'#20f5ff66')},
  torso(g,Wb,Hb){const f=(T*2|0)%2?'#20f5ff':'#ff3df0';for(const s of[-1,1]){line(()=>{c.moveTo(s*12,-Hb*.72);c.lineTo(s*38,-Hb*.6);c.lineTo(s*38,-Hb*.34);c.lineTo(s*62,-Hb*.22)},4,f);blob(()=>el(s*62,-Hb*.22,6,6),f)}form(()=>c.roundRect(-20,-Hb*.6,40,26,6),'#0d0b22',()=>blob(()=>{for(let i=0;i<5;i++)c.rect(-15+i*6.4,-Hb*.6+22,4,-4-Math.abs(sin(T*6+i))*13)},'#20f5ff'),3)},
  cabeza(ro){for(const s of[-1,1])line(()=>{c.moveTo(s*70,22);c.lineTo(s*88,14);c.moveTo(s*66,32);c.lineTo(s*82,30)},3.6,'#20f5ff');if(ro?.cabeza)return;for(const s of[-1,1]){const w=sin(T*4+s)*4;line(()=>{c.moveTo(s*50,-72);c.lineTo(s*66+w,-126)},6);form(()=>el(s*66+w,-130,9,9),(T*3|0)%2?'#ff3df0':'#20f5ff',0,3)}},
  frente(g,Wb,Hb){suben(16,.34,Hb,i=>blob(()=>{c.rect(-4,-4,8,8);c.rect(-2,8,4,10)},i%2?'#20f5ff':'#ff3df0'),1)}},
 'c-gal':{n:'Nebulosa viva',c:7000,pal:t=>({...pel('','#2b1f6e','','#120b33','#080519','#ff9df0','#a04fd0','#6a55c9','#3d2f8c','#070318','#8df3ff','#120b33'),fur:mezcla('#4a37a8','#7a35a8',.5+.5*sin(t*.8)),lt:mezcla('#8d7bff','#ff8fe0',.5+.5*sin(t*.8))}),
  atras(g,Wb,Hb){halo(Hb,290,'rgba(120,70,230,.9)','rgba(20,8,60,0)');for(let i=0;i<22;i++){c.globalAlpha=.3+.7*Math.abs(sin(T*1.4+i*2));blob(()=>el((azar(i)-.5)*520,-20-azar(i+6)*(Hb+190),2+azar(i+2)*2.4,2+azar(i+2)*2.4),'#fff')}c.globalAlpha=1;const p=(d,r,a,f,f2,an)=>{const x=Math.cos(a)*d,y=-Hb*.95+sin(a)*d*.42;form(()=>el(x,y,r,r),f,()=>blob(()=>el(x+r*.4,y+r*.4,r,r),f2),3);if(an)line(()=>c.ellipse(x,y,r*1.7,r*.42,.3,0,PI*2),4,'#ffe28a')};p(215,30,T*.5,'#ff9d6a','#d86a3a',1);p(235,18,T*.5+2.3,'#7de0ff','#3f9fd0');p(205,14,T*.5+4.2,'#9dff9a','#4fb86a')},
  torso(g,Wb,Hb){for(let i=0;i<11;i++)estrella((azar(i)-.5)*Wb*1.4,-Hb*(.12+azar(i+4)*.62),4+3*Math.abs(sin(T*2+i)),i%3?'#fff':'#ff9df0',i)},
  cabeza(ro){if(ro?.cabeza)return;for(let i=0;i<5;i++){const a=(i-2)*.42;estrella(sin(a)*104,-58-Math.cos(a)*44,(i==2?20:13)+sin(T*3+i)*2,'#2a1c60',T*.4);estrella(sin(a)*104,-58-Math.cos(a)*44,(i==2?15:9)+sin(T*3+i)*2,'#ffe28a',T*.4)}},
  frente(g,Wb,Hb){const q=T%2.4;if(q<.7){const x=-230+q*560,y=-Hb-180+q*190;c.globalAlpha=1-q/.7;line(()=>{c.moveTo(x-80,y-28);c.lineTo(x,y)},5,'#fff');estrella(x,y,15,'#fff',T*4);c.globalAlpha=1}suben(8,.14,Hb,i=>estrella(0,0,6+azar(i)*6,['#ff9df0','#8df3ff','#ffe28a'][i%3],T+i))}},
 'c-jade':{n:'Jade imperial',c:8000,pal:pel('#4fc49a','#2b9270','#b6f5d6','#a5231f','#701412','#ffd15c','#d99a27','#f3ffe9','#bfe3c8','#0b3326','#ffb52e','#a5231f'),
  atras(g,Wb,Hb){/* un dragón largo que da vueltas detrás */const p=k=>{const a=k*.34-T*.9;return[Math.cos(a)*(222-k*2),-Hb*.86+sin(a)*(150-k*2)]};halo(Hb,270,'rgba(120,255,190,.5)','rgba(20,90,60,0)');for(const[m,f]of[[1.22,C.ln],[1,'#2f9e78']])for(let k=0;k<15;k++){const[x,y]=p(k),r=(25-k*1.3)*m;blob(()=>el(x,y,r,r),f)}for(let k=0;k<15;k+=2){const[x,y]=p(k);blob(()=>el(x,y+4,9-k*.4,6-k*.25),'#ffe9a6')}const[x,y]=p(0);at(x,y,-T*.9,()=>{for(const s of[-1,1])line(()=>{c.moveTo(s*14,10);c.lineTo(s*30,34)},5,'#ffd15c');form(()=>c.roundRect(-26,-34,52,54,20),'#46b896',()=>blob(()=>c.rect(-30,-40,60,22),'#b6f5d6'),4);for(const s of[-1,1]){blob(()=>el(s*13,-4,6,7),'#fff3b0');blob(()=>el(s*13,-6,3,4),'#a5231f')}})},
  torso(g,Wb,Hb){for(let r=0;r<4;r++)for(let i=-2;i<3;i++)line(()=>c.arc(i*24+(r%2?12:0),-Hb*(.64-r*.13),11,.1,PI-.1),3,'#2b9270')},
  cabeza(ro){if(ro?.cabeza)return;for(const s of[-1,1]){line(()=>{c.moveTo(s*46,-70);c.quadraticCurveTo(s*60,-112,s*92,-136);c.moveTo(s*62,-104);c.lineTo(s*52,-138)},14);line(()=>{c.moveTo(s*46,-70);c.quadraticCurveTo(s*60,-112,s*92,-136);c.moveTo(s*62,-104);c.lineTo(s*52,-138)},7,'#ffd15c');line(()=>{c.moveTo(s*30,26);c.bezierCurveTo(s*90,20,s*110,50+sin(T*2+s)*8,s*146,30+sin(T*2.4+s)*12)},4,'#ffd15c')}},
  frente(g,Wb,Hb){suben(10,.16,Hb,i=>at(0,0,sin(T*2+i),()=>{form(()=>{c.moveTo(0,-11);c.quadraticCurveTo(12,0,0,13);c.quadraticCurveTo(-12,0,0,-11)},i%2?'#7de0b0':'#ffd15c',0,2)}))}},
 'c-gk':{n:'Cazador carmesí',c:8500,pal:pel('#8c2130','#5c121f','#d8505c','#17121c','#0b080f','#d9dce8','#8d93a8','#c9ccd8','#8d92a6','#1a0408','#ff2f3f','#17121c','#f3ecef','#cdbcc4'),
  atras(g,Wb,Hb){blob(()=>el(60,-Hb-60,150,150),'#d8243f');blob(()=>el(60,-Hb-60,150,150),luz(190,'rgba(255,120,120,.5)','rgba(120,0,20,.4)',20,-Hb-100));for(const[x,h]of[[-240,190],[-180,250],[180,220],[236,170]])form(()=>{c.moveTo(x-28,8);c.lineTo(x-28,-h);c.lineTo(x,-h-60);c.lineTo(x+28,-h);c.lineTo(x+28,8)},'#17121c',()=>blob(()=>c.roundRect(x-8,-h+14,16,34,8),(T*2+x|0)%7?'#ffb52e':'#7a3a12'),3);const w=i=>sin(T*2.6+i)*13;form(()=>{c.moveTo(-40,-Hb);c.bezierCurveTo(-Wb*1.4,-Hb*.8,-Wb*1.7+w(0),-Hb*.3,-Wb*1.8+w(1),0);for(let i=0;i<6;i++)c.lineTo(-Wb*1.8+(i+1)*Wb*.6,i%2?0:-26+w(i));c.bezierCurveTo(Wb*1.7+w(3),-Hb*.3,Wb*1.4,-Hb*.8,40,-Hb)},'#3a0c16',()=>blob(()=>el(0,-Hb*.3,Wb,Hb*.6),'#7a1424'),4)},
  torso(g,Wb,Hb){line(()=>{c.moveTo(-Wb*.7,-Hb*.78);c.lineTo(Wb*.7,-Hb*.24)},17,'#17121c');for(let i=0;i<5;i++)at(-Wb*.42+i*Wb*.21,-Hb*(.67-i*.081),.45,()=>blob(()=>c.roundRect(-4,-10,8,20,3),'#d9dce8'))},
  cabeza(ro){line(()=>{c.moveTo(58,14);c.lineTo(78,38);c.moveTo(74,12);c.lineTo(62,36)},3.4,'#5c121f');if(ro?.cabeza)return;form(()=>{c.moveTo(-140,-44);c.quadraticCurveTo(0,-104,140,-44);c.quadraticCurveTo(80,-96,60,-92);c.lineTo(44,-140);c.quadraticCurveTo(0,-154,-44,-140);c.lineTo(-60,-92);c.quadraticCurveTo(-80,-96,-140,-44)},'#241a2a',()=>{line(()=>{c.moveTo(-70,-92);c.quadraticCurveTo(0,-112,70,-92)},14,'#a5162a')},4);at(38,-104,0,()=>line(()=>{c.moveTo(0,-9);c.lineTo(0,9);c.moveTo(-6,-3);c.lineTo(6,-3)},4,'#d9dce8'))},
  frente(g,Wb,Hb){for(let i=0;i<4;i++){const a=T*(.7+azar(i)*.3)+i*1.6;murcielago(Math.cos(a)*(200+i*14),-Hb-40-i*30+sin(a*2)*36,.7+azar(i)*.4,i)}suben(9,.2,Hb,i=>blob(()=>el(0,0,3+azar(i)*3,3+azar(i)*3),'#ff4a5a'))}},
 'c-abisal':{n:'Luz del abismo',c:9500,pal:t=>({...pel('#123a66','#0a2444','#2f8fc0','#071630','#030a1a','','#0f8f9a','#1d5688','#113a62','#020a16','','#071630','#d6fbff','#8fc6d8'),bl:mezcla('#3dffe0','#58a8ff',.5+.5*sin(t*1.6)),o2:mezcla('#3dffe0','#b8fff2',.5+.5*sin(t*1.6))}),
  atras(g,Wb,Hb){halo(Hb,290,'rgba(20,110,170,.85)','rgba(2,14,40,0)');for(const s of[-1,1])for(let i=0;i<4;i++)line(()=>{const x=s*(120+i*40);c.moveTo(x,8);for(let k=1;k<8;k++)c.lineTo(x+sin(T*1.5+k*.8+i)*(4+k*2.4),-k*(20+i%2*9))},12-i,i%2?'#0f6f78':'#155a8a');for(const[x,y,k,i]of[[-200,-Hb-90,1,0],[210,-Hb-20,.8,1],[-226,-120,.6,2]]){const u=sin(T*2+i)*6;at(x+u,y+sin(T*1.2+i)*20,0,()=>{for(let q=-2;q<3;q++)line(()=>{c.moveTo(q*12,0);c.quadraticCurveTo(q*12+u,30,q*14-u,58)},4,'#58e8ffaa');blob(()=>{c.moveTo(-38,4);c.bezierCurveTo(-38,-52,38,-52,38,4);c.quadraticCurveTo(0,-10,-38,4)},'#8ff6ffcc')},k)}},
  torso(g,Wb,Hb){for(const s of[-1,1])for(let i=0;i<5;i++){const q=.4+.6*Math.abs(sin(T*2.4-i*.6));c.globalAlpha=q;blob(()=>el(s*(Wb*.3+sin(i*.8)*18),-Hb*(.72-i*.13),7,7),'#3dffe0')}c.globalAlpha=1},
  cabeza(ro){if(ro?.cabeza)return;for(let i=-2;i<3;i++)at(i*30,-72+i*i*5,i*.3,()=>{const h=44-Math.abs(i)*6;form(()=>{c.moveTo(-11,6);c.quadraticCurveTo(-16,-h*.5,0,-h);c.quadraticCurveTo(16,-h*.5,11,6)},i%2?'#1fae9f':'#ff8fae',0,3);blob(()=>el(0,-h+3,6,6),'#d8fff8')})},
  frente(g,Wb,Hb){suben(13,.22,Hb,i=>{const r=4+azar(i)*9;line(()=>el(0,0,r,r),2.4,'#a8fff0');blob(()=>el(-r*.35,-r*.35,r*.25,r*.25),'#fff')})}},
 'c-tto':{n:'Trueno TTO',c:10000,pal:t=>({...pel('#ff6a2e','#c93c12','#ffc06a','#2a1450','#160a2e','#ffe14a','#f0a51f','#fff0d6','#f0c49a','#2a0a3a','#a04fff','#2a1450'),lt:mezcla('#ffc06a','#ffe14a',.5+.5*sin(t*5))}),
  atras(g,Wb,Hb){at(0,-Hb*.86,-T*.3,()=>{for(let i=0;i<12;i++)blob(()=>{c.moveTo(0,0);c.arc(0,0,272,i*PI/6,i*PI/6+PI/12);c.closePath()},i%2?'#7a35d8cc':'#ff8a2ecc')});blob(()=>el(0,-Hb*.86,176,176),'#2a1450');for(let i=0;i<5;i++)if(chispa(i+20,8)<.5){const a=i*1.26+T*.2;rayo(Math.cos(a)*120,-Hb*.86+sin(a)*120,Math.cos(a)*270,-Hb*.86+sin(a)*250,i*20,'#ffe14a')}},
  torso(g,Wb,Hb){form(()=>{const y=-Hb*.46;c.moveTo(8,y-46);c.lineTo(-30,y+8);c.lineTo(-6,y+8);c.lineTo(-14,y+46);c.lineTo(30,y-12);c.lineTo(6,y-12);c.closePath()},(T*3|0)%2?'#ffe14a':'#fff6b0',0,3.4)},
  cabeza(ro){if(ro?.cabeza)return;form(()=>{c.moveTo(-86,-44);c.lineTo(-100,-112);c.lineTo(-54,-84);c.lineTo(-34,-136);c.lineTo(0,-90);c.lineTo(34,-136);c.lineTo(54,-84);c.lineTo(100,-112);c.lineTo(86,-44);c.quadraticCurveTo(0,-82,-86,-44)},'#ffe14a',()=>{blob(()=>c.rect(24,-140,90,110),'#f0a51f');line(()=>{c.moveTo(-90,-48);c.quadraticCurveTo(0,-86,90,-48)},9,'#7a35d8')},4)},
  frente(g,Wb,Hb){suben(12,.5,Hb,i=>at(0,0,i,()=>blob(()=>{c.moveTo(3,-13);c.lineTo(-8,3);c.lineTo(0,3);c.lineTo(-4,13);c.lineTo(8,-3);c.lineTo(1,-3)},i%2?'#ffe14a':'#c98aff')))}},
 'c-fenix':{n:'Fénix eterno',c:12000,pal:t=>({...pel('','#b8260f','#ffd15c','#7a0f1a','#4a0710','#ffe28a','#ff9a1f','#ffe3b0','#f7a84a','#4a0a08','#ffd23a','#7a0f1a'),fur:mezcla('#f0451a','#ff8a1f',.5+.5*sin(t*2.4))}),
  atras(g,Wb,Hb){halo(Hb,290,'rgba(255,190,70,.8)','rgba(255,70,10,0)');for(let i=-3;i<4;i++)at(0,-Hb*.3,i*.34+sin(T*1.8+i)*.05,()=>plumaT(Hb+190-Math.abs(i)*26,22,i%2?'#ff9a1f':'#e23a16','#ffe28a'));alas(Wb,Hb,[[2.05,120],[1.72,170],[1.4,210],[1.08,226],[.78,206]],30,'#ff6a1f','#ffd23a',3,.16)},
  torso(g,Wb,Hb){for(let r=0;r<4;r++)for(let i=-2;i<3;i++)at(i*22+(r%2?11:0),-Hb*(.7-r*.13),0,()=>blob(()=>{c.moveTo(-10,-8);c.quadraticCurveTo(0,20,10,-8)},r%2?'#ffd23a':'#ff9a1f'))},
  cabeza(ro){if(ro?.cabeza)return;for(let i=-2;i<3;i++)at(i*14,-78,i*.34+sin(T*3+i)*.07,()=>{const h=88-Math.abs(i)*16;line(()=>{c.moveTo(0,0);c.lineTo(0,-h+16)},7);line(()=>{c.moveTo(0,0);c.lineTo(0,-h+16)},3.4,'#ffd23a');at(0,-h,0,()=>{form(()=>{c.moveTo(0,20);c.quadraticCurveTo(-20,2,0,-24);c.quadraticCurveTo(20,2,0,20)},i%2?'#ff9a1f':'#e23a16',()=>blob(()=>el(0,2,6,8),'#ffe28a'),3)})})},
  frente(g,Wb,Hb){suben(15,.42,Hb,i=>i%4?blob(()=>el(0,0,3+azar(i)*4,3+azar(i)*4),i%2?'#ffd23a':'#ff8a2e'):at(0,0,sin(T*3+i),()=>plumaT(28,7,'#ff8a1f','#ffe28a')))}},
 'c-tiempo':{n:'Reloj infinito',c:13000,pal:pel('#5a5fa8','#3b3f80','#a9b0ea','#2a2350','#191433','#e8c05a','#b0842c','#ece6d2','#c9bf9f','#120e2a','#ffd15c','#2a2350'),
  atras(g,Wb,Hb){at(0,-Hb*.95,0,()=>{form(()=>el(0,0,222,222),'#b0842c',0,4);form(()=>el(0,0,200,200),'#f6efd8',()=>blob(()=>el(0,0,200,200),luz(200,'#fffdf2','#dccfa8')),4);for(let i=0;i<12;i++)at(0,0,i*PI/6,()=>blob(()=>c.rect(-4,-188,8,i%3?14:28),'#2a2350'));at(0,0,T*.35,()=>line(()=>{c.moveTo(0,0);c.lineTo(0,-150)},12,'#2a2350'));at(0,0,T*4.2,()=>line(()=>{c.moveTo(0,0);c.lineTo(0,-182)},6,'#c9362a'))});for(const[x,y,r,n,v]of[[-226,-60,52,9,1],[214,-40,66,11,-.82],[232,-Hb-150,40,8,1.2]])at(x,y,T*v,()=>engraneT(r,n,'#d9a83e','#5a4420'))},
  torso(g,Wb,Hb){at(0,-Hb*.46,0,()=>{form(()=>el(0,0,34,34),'#e8c05a',0,3.4);form(()=>el(0,0,25,25),'#fffdf2',0,2.6);line(()=>{c.moveTo(0,0);c.lineTo(sin(T*3)*18,-Math.cos(T*3)*18);c.moveTo(0,0);c.lineTo(sin(T*.5)*12,-Math.cos(T*.5)*12)},3.4)})},
  cabeza(ro){if(!ro?.cabeza)for(const[x,y,r,n,v]of[[-44,-92,30,8,1.4],[6,-106,24,7,-1.8],[50,-88,32,9,1.3]])at(x,y,T*v,()=>engraneT(r,n,'#e8c05a','#5a4420'))},
  frente(g,Wb,Hb){suben(9,.15,Hb,i=>at(0,0,T+i,()=>i%2?line(()=>{c.moveTo(-8,-11);c.lineTo(8,-11);c.lineTo(-8,11);c.lineTo(8,11);c.closePath()},3,'#ffd15c'):engraneT(11,6,'#e8c05a','#5a4420')),1)}},
 'c-titan':{n:'Magma primordial',c:15000,pal:t=>({...pel('#3a3346','#241f2e','#6a6080','#120e18','#08060c','','#d8401f','#4d445c','#2f2939','#0a0508','','#120e18','#ffe0b8','#d8a070'),bl:mezcla('#ff7a1f','#ffe14a',.5+.5*sin(t*3)),o2:mezcla('#ff7a1f','#ffe14a',.5+.5*sin(t*3))}),
  atras(g,Wb,Hb){halo(Hb,290,'rgba(255,110,30,.75)','rgba(60,0,0,0)');form(()=>{c.moveTo(-270,8);c.lineTo(-120,-Hb-60);c.lineTo(-60,-Hb-34);c.lineTo(0,-Hb-66);c.lineTo(64,-Hb-32);c.lineTo(124,-Hb-60);c.lineTo(270,8)},'#241f2e',()=>{for(let i=0;i<5;i++)line(()=>{const x=-80+i*40;c.moveTo(x,-Hb-60);c.quadraticCurveTo(x*1.4+14,-Hb*.6,x*2.4,8)},9+sin(T*3+i)*3,i%2?'#ff7a1f':'#ffc23a')},4);for(let i=0;i<9;i++){const q=(T*.55+i/9)%1,x=(azar(i)-.5)*340*q;blob(()=>el(x,-Hb-50-q*(1-q)*520,8-q*5,8-q*5),i%2?'#ffc23a':'#ff5a1f')}},
  torso(g,Wb,Hb){const f=sin(T*3)>0?'#ffc23a':'#ff7a1f';line(()=>{c.moveTo(0,-Hb*.8);c.lineTo(-12,-Hb*.62);c.lineTo(14,-Hb*.48);c.lineTo(-6,-Hb*.3);c.lineTo(6,-Hb*.12);c.moveTo(-12,-Hb*.62);c.lineTo(-Wb*.6,-Hb*.54);c.moveTo(14,-Hb*.48);c.lineTo(Wb*.66,-Hb*.4);c.moveTo(-6,-Hb*.3);c.lineTo(-Wb*.6,-Hb*.2)},6,f)},
  cabeza(ro){line(()=>{c.moveTo(76,-30);c.lineTo(60,-14);c.lineTo(74,2);c.moveTo(-84,20);c.lineTo(-66,26);c.lineTo(-70,40)},4,'#ff9a2e');if(ro?.cabeza)return;for(let i=-2;i<3;i++)at(i*34,-66+i*i*6,i*.26,()=>{const h=66-Math.abs(i)*10;form(()=>{c.moveTo(-17,8);c.lineTo(-9,-h*.7);c.lineTo(2,-h);c.lineTo(13,-h*.6);c.lineTo(17,8)},'#3a3346',()=>line(()=>{c.moveTo(0,10);c.lineTo(3,-h*.4);c.lineTo(-2,-h)},5,'#ff8a2e'),3.4)})},
  frente(g,Wb,Hb){suben(14,.4,Hb,i=>blob(()=>el(0,0,3+azar(i)*5,3+azar(i)*5),i%3?'#ff8a2e':'#ffe28a'));for(let i=0;i<4;i++){const a=T*.8+i*PI/2;at(Math.cos(a)*190,-Hb*.5+sin(a)*30,a,()=>form(()=>{c.moveTo(-14,-8);c.lineTo(2,-15);c.lineTo(15,-2);c.lineTo(6,13);c.lineTo(-12,9);c.closePath()},'#4d445c',0,3))}}},
 'c-celeste':{n:'Corte celestial',c:17500,pal:t=>({...pel('#fff4d9','#e6c88c','#ffffff','#e8b84a','#b98a24','','#e0a83a','#ffffff','#f1e2c0','#5a3f10','#f0b429','#a8782a'),bl:mezcla('#ffd9f0','#cfe8ff',.5+.5*sin(t*1.4))}),
  atras(g,Wb,Hb){halo(Hb,300,'rgba(255,248,205,1)','rgba(255,214,120,0)');at(0,-Hb*.95,T*.12,()=>{for(let i=0;i<20;i++)at(0,0,i*PI/10,()=>blob(()=>{c.moveTo(-7,-150);c.lineTo(0,i%2?-286:-240);c.lineTo(7,-150)},'#ffe9a6dd'));line(()=>el(0,0,168,168),7,'#f0c04a')});alas(Wb,Hb,[[2.3,120],[2.05,150]],26,'#fff','#ffe28a',2);alas(Wb,Hb,[[1.72,170],[1.45,214],[1.18,238],[.9,244],[.62,226],[.36,184]],29,'#ffffff','#ffe9b0',2,.12)},
  torso(g,Wb,Hb){at(0,-Hb*.5,0,()=>{for(const s of[-1,1])line(()=>{c.moveTo(0,20);c.bezierCurveTo(s*46,16,s*50,-24,s*18,-20);c.quadraticCurveTo(s*2,-14,s*14,-2)},5,'#e8b84a');estrella(0,0,19+sin(T*3)*3,'#f0b429')})},
  cabeza(ro){if(ro?.cabeza)return;at(0,-112+sin(T*2)*4,0,()=>{line(()=>el(0,0,66,17),13);line(()=>el(0,0,66,17),7,'#ffd15c');for(let i=0;i<6;i++){const a=T+i*PI/3;estrella(Math.cos(a)*66,sin(a)*17,sin(a)>0?11:7,'#fff')}});form(()=>{c.moveTo(0,-88);c.lineTo(12,-72);c.lineTo(0,-54);c.lineTo(-12,-72);c.closePath()},'#cfe8ff',0,3)},
  frente(g,Wb,Hb){suben(12,.13,Hb,i=>i%3?estrella(0,0,6+azar(i)*8,i%2?'#ffe28a':'#ffffff',T+i):at(0,0,sin(T*2+i),()=>plumaT(30,8,'#ffffff','#ffe9b0')),1)}},
 'c-origen':{n:'El primer latido',c:20000,pal:t=>{const h=k=>`hsl(${(t*50+k)%360} `;return{...pel('','','#ffffff','#0d0a1c','#05040c','','','#ffffff','#ddd5f5','#0d0a1c','','#0d0a1c'),fur:h(0)+'78% 72%)',dk:h(20)+'60% 54%)',bl:h(180)+'90% 72%)',b2:h(200)+'70% 52%)',o2:h(120)+'90% 60%)'}},
  atras(g,Wb,Hb){blob(()=>el(0,-Hb*.9,290,290),luz(290,'rgba(255,255,255,1)','rgba(160,120,255,0)',0,-Hb*.9));at(0,-Hb*.9,0,()=>{for(let b=0;b<6;b++)line(()=>{for(let k=0;k<13;k++){const a=k*.3+b*PI/3+T*.9,r=70+k*16;c.lineTo(Math.cos(a)*r,sin(a)*r*.86)}},15-b%2*5,`hsla(${(b*60+T*50)%360} 90% 66% / .8)`);const q=T%1.6/1.6;c.globalAlpha=1-q;line(()=>el(0,0,90+q*200,(90+q*200)*.9),8,'#fff');c.globalAlpha=1})},
  torso(g,Wb,Hb){const q=1+Math.max(0,sin(T*3.9))**4*.3;at(0,-Hb*.48,0,()=>{blob(()=>el(0,0,44,44),luz(44,'#ffffff','rgba(255,255,255,0)'));form(()=>{c.moveTo(0,24);c.bezierCurveTo(-42,-6,-22,-34,0,-14);c.bezierCurveTo(22,-34,42,-6,0,24)},`hsl(${(T*50+180)%360} 90% 66%)`,()=>blob(()=>el(-12,-12,7,5,-.6),'#fff'),3.4)},q)},
  cabeza(ro){if(ro?.cabeza)return;for(let i=-3;i<4;i++){const y=-88-(9-i*i)*4+sin(T*2+i)*5;at(i*28,y,i*.16,()=>form(()=>{c.moveTo(0,-20);c.lineTo(11,0);c.lineTo(0,20);c.lineTo(-11,0);c.closePath()},`hsl(${(i*50+T*60+360)%360} 90% 70%)`,()=>blob(()=>c.rect(-12,-20,12,20),'#ffffff88'),3))}},
  frente(g,Wb,Hb){for(let i=0;i<16;i++){const a=i*2.4+T*(.5+azar(i)*.5),r=150+azar(i+2)*110,x=Math.cos(a)*r,y=-Hb*.75+sin(a)*r*.8;c.globalAlpha=.4+.6*Math.abs(sin(T*2+i));estrella(x,y,7+azar(i)*8,`hsl(${(i*24+T*60)%360} 95% 76%)`,T+i)}c.globalAlpha=1}}};
for(const id in NUEVOS){const v=VIVOS[id]=NUEVOS[id];ROPA.push({id,tipo:'color',n:v.n,c:v.c,nueva:1,pal:v.pal,viva:v})}

/* efectos de foto: se dibujan con CSS (.av.m-f-…) */
ROPA.push(...[['samu','Lluvia de sakura',800],['ssj','Estallido solar',1200],['ciel','Nubes en calma',1400],['faraon','Sello del faraón',1700],['ciber','Circuito neón',2000],['gal','Anillo de planetas',2300],['jade','Dragón enroscado',2700],['gk','Filo carmesí',3000],['abisal','Medusas de luz',3400],['tto','Trueno TTO',3800],['fenix','Plumas de fénix',4500],['tiempo','Engranes del tiempo',5200],['titan','Magma vivo',6000],['celeste','Corona celestial',7500],['origen','Origen',10000]].map(([k,n,p])=>({id:'f-'+k,tipo:'marco',n,c:p,nueva:1})));

/* ---------- ropa nueva ---------- */
const manto2=(Wb,Hb,f)=>blob(()=>c.rect(-300,-Hb,600,Hb+20),f);
ROPA.push(...[
 {id:'audifonos',tipo:'cabeza',n:'Audífonos neón',c:1500,draw(t){const f=mezcla('#20f5ff','#ff3df0',.5+.5*sin(t*3));line(()=>c.arc(0,-6,100,PI*1.1,PI*1.9),21);line(()=>c.arc(0,-6,100,PI*1.1,PI*1.9),13,'#2a2550');line(()=>c.arc(0,-6,103,PI*1.2,PI*1.8),4,f);for(const s of[-1,1]){form(()=>c.roundRect(s*100-19,-36,38,64,17),'#2a2550',()=>blob(()=>c.rect(s*100+4,-40,30,80),'#19163a'),4);form(()=>el(s*100,-4,12,20),f,0,3);const b=Math.abs(sin(t*6))*9;line(()=>{c.moveTo(s*(130+b*.4),-20);c.quadraticCurveTo(s*(140+b),-4,s*(130+b*.4),12)},4,f)}}},
 {id:'bruja',tipo:'cabeza',n:'Sombrero de la luna',c:1800,draw(t){const w=sin(t*2)*7;form(()=>{c.moveTo(-68,-66);c.quadraticCurveTo(-40,-150,10,-188);c.quadraticCurveTo(50,-206,84+w,-170);c.quadraticCurveTo(44,-172,44,-140);c.quadraticCurveTo(60,-100,68,-66);c.closePath()},'#4a2f8c',()=>{blob(()=>{c.moveTo(20,-200);c.lineTo(110,-200);c.lineTo(110,-50);c.lineTo(34,-60)},'#35206a');for(let i=0;i<4;i++)estrella(-22+i*17,-98-i*22,5+sin(t*3+i)*2,'#ffe28a')});form(()=>{c.moveTo(-132,-44);c.quadraticCurveTo(0,-116,132,-44);c.quadraticCurveTo(0,-72,-132,-44)},'#5b3aa8');line(()=>{c.moveTo(-70,-74);c.quadraticCurveTo(0,-102,70,-74)},10,'#ff9d3c');at(0,-90,sin(t*2)*.1,()=>form(()=>{c.arc(0,0,17,.7,PI*2-.7);c.quadraticCurveTo(-6,0,13,11)},'#ffe28a',0,3));at(86+w,-164,t,()=>estrella(0,0,13,'#ffe28a'))}},
 {id:'kabuto',tipo:'cabeza',n:'Casco de samurái',c:2500,draw(t){for(const s of[-1,1])form(()=>{c.moveTo(s*70,-64);c.lineTo(s*128,-34);c.lineTo(s*118,26);c.lineTo(s*88,8);c.closePath()},'#8f1f2e',()=>{for(let i=0;i<3;i++)line(()=>{c.moveTo(s*74,-46+i*17);c.lineTo(s*130,-22+i*17)},3.4,'#f3ba42')});form(()=>{c.moveTo(-94,-40);c.bezierCurveTo(-94,-140,94,-140,94,-40);c.quadraticCurveTo(0,-76,-94,-40)},'#2c2f48',()=>{for(let i=-2;i<3;i++)line(()=>{c.moveTo(i*36,-40);c.quadraticCurveTo(i*26,-96,0,-124)},3,'#4d5378')});line(()=>{c.moveTo(-94,-42);c.quadraticCurveTo(0,-78,94,-42)},15);line(()=>{c.moveTo(-94,-42);c.quadraticCurveTo(0,-78,94,-42)},8,'#f3ba42');for(const s of[-1,1])form(()=>{c.moveTo(s*8,-72);c.bezierCurveTo(s*30,-100,s*74,-120,s*78,-184);c.bezierCurveTo(s*50,-150,s*14,-132,s*2,-92);c.closePath()},'#ffd15c',()=>blob(()=>el(s*64,-120,16,60,s*.5),'#e2a52e'),3.4);form(()=>el(0,-78,15,15),'#c9293f',()=>blob(()=>el(-4,-83,5,4),'#fff'),3);const p=t%3;if(p<.6)estrella(-60+p*200,-150,13*sin(p/.6*PI),'#fff',p*3)}},
 {id:'nemes',tipo:'cabeza',n:'Tocado del faraón',c:3500,draw(t){const o=()=>{c.moveTo(-84,-50);c.bezierCurveTo(-74,-132,74,-132,84,-50);c.quadraticCurveTo(132,-10,120,72);c.quadraticCurveTo(104,82,88,70);c.quadraticCurveTo(100,6,80,-26);c.quadraticCurveTo(0,-74,-80,-26);c.quadraticCurveTo(-100,6,-88,70);c.quadraticCurveTo(-104,82,-120,72);c.quadraticCurveTo(-132,-10,-84,-50)};form(o,'#ffd15c',()=>{for(let i=0;i<10;i++)line(()=>{c.moveTo(-140,78-i*24);c.quadraticCurveTo(0,20-i*24,140,78-i*24)},9,'#1f4fa0')});line(()=>{c.moveTo(-82,-34);c.quadraticCurveTo(0,-84,82,-34)},9,'#fff0b8');at(0,-84,sin(t*2)*.06,()=>{form(()=>{c.moveTo(-9,18);c.bezierCurveTo(-26,-10,-18,-34,0,-38);c.bezierCurveTo(18,-34,26,-10,9,18)},'#2fc7b5',()=>blob(()=>el(0,-6,6,14),'#ffd15c'),3.2);for(const s of[-1,1])blob(()=>el(s*5,-25,2.6,3.4),'#c2241f')})}},
 {id:'astas',tipo:'cabeza',n:'Astas de cristal',c:5000,draw(t){blob(()=>el(0,-120,130,70),luz(130,'rgba(150,240,255,.5)','rgba(150,240,255,0)',0,-120));for(const s of[-1,1]){const d=()=>{c.moveTo(s*44,-68);c.bezierCurveTo(s*56,-104,s*104,-110,s*110,-164);c.moveTo(s*70,-101);c.lineTo(s*62,-146);c.moveTo(s*96,-124);c.lineTo(s*138,-134)};line(d,18);line(d,10,'#8fe8ff');line(d,3.4,'#ffffff');for(const[x,y,i]of[[110,-164,0],[62,-146,1],[138,-134,2]])estrella(s*x,y,8+sin(t*3+i+s)*4,'#fff',t)}for(let i=-2;i<3;i++)flor(i*28,-74+i*i*4,12,i%2?'#c9b0ff':'#fff',sin(t*1.6+i)*.2,'#8fe8ff')}},
 {id:'cuervo',tipo:'cara',n:'Máscara de cuervo',c:1400,draw(t){at(0,0,sin(t*1.6)*.02,()=>{for(const s of[-1,1])for(let i=0;i<3;i++)at(s*(76+i*8),-20-i*6,s*(.9-i*.3),()=>plumaT(44,9,i%2?'#3a3358':'#241f3c'));form(()=>{c.moveTo(-88,-18);c.quadraticCurveTo(0,-56,88,-18);c.quadraticCurveTo(84,28,40,32);c.quadraticCurveTo(16,30,0,64);c.quadraticCurveTo(-16,30,-40,32);c.quadraticCurveTo(-84,28,-88,-18);for(const s of[-1,1]){c.moveTo(s*45+20,3);c.ellipse(s*45,3,20,22,0,0,PI*2,true)}},'#2c2648',0,3.8);form(()=>{c.moveTo(-14,18);c.quadraticCurveTo(0,8,14,18);c.lineTo(0,66);c.closePath()},'#f3ba42',()=>blob(()=>c.rect(0,0,20,70),'#c78a1f'),3);blob(()=>{c.moveTo(0,-34);c.lineTo(8,-22);c.lineTo(0,-10);c.lineTo(-8,-22)},mezcla('#ff3d5a','#ffb0c0',.5+.5*sin(t*4)))})}},
 {id:'visor',tipo:'cara',n:'Visor holográfico',c:2200,draw(t){form(()=>c.roundRect(-94,-27,188,54,24),'#0d0b22dd',()=>{for(let i=0;i<7;i++)blob(()=>c.rect(-94,-27+i*8,188,2),'#20f5ff33');const x=-120+(t*110)%260;blob(()=>{c.moveTo(x,-30);c.lineTo(x+26,-30);c.lineTo(x+6,30);c.lineTo(x-20,30)},'#ff3df055');const z=t%3.4<.14;for(const s of[-1,1])if(z)blob(()=>c.rect(s*42-15,-2,30,4),'#20f5ff');else{line(()=>c.arc(s*42,6,15,PI*1.12,PI*1.88),6,'#20f5ff')}blob(()=>{for(let i=0;i<5;i++)c.rect(-9+i*4,18,2.4,-3-Math.abs(sin(t*6+i))*10)},'#ff3df0')},4.5);for(const s of[-1,1])form(()=>c.roundRect(s*98-9,-15,18,30,6),'#5b4fa6',0,3)}},
 {id:'solar',tipo:'cuello',n:'Amuleto solar',c:1900,draw(t,Wb,Hb){const cu=()=>{c.moveTo(-76,-Hb+4);c.quadraticCurveTo(0,-Hb+74,76,-Hb+4)};line(cu,11);line(cu,5,'#ffd15c');at(0,-Hb+60,sin(t*2)*.08,()=>{at(0,0,t*.6,()=>{for(let i=0;i<10;i++)at(0,0,i*PI/5,()=>form(()=>{c.moveTo(-7,-21);c.lineTo(0,-38);c.lineTo(7,-21)},i%2?'#ff9d3c':'#ffd15c',0,2.4))});form(()=>el(0,0,23,23),'#ffe28a',0,3);form(()=>el(0,0,13,13),mezcla('#ff5a3c','#ffb52e',.5+.5*sin(t*4)),()=>blob(()=>el(-4,-5,4,3),'#fff'),2.4)})}},
 {id:'dragonjade',tipo:'cuello',n:'Dragón de jade',c:3000,draw(t,Wb,Hb){const p=k=>{const a=PI*(.02+k*.96);return[Math.cos(a)*88,-Hb+4+sin(a)*44+sin(t*3+k*9)*3]};for(const[m,f]of[[1.3,C.ln],[1,'#46b896']])for(let i=0;i<=22;i++){const[x,y]=p(i/22);blob(()=>el(x,y,(6+i*.42)*m,(6+i*.42)*m),f)}for(let i=2;i<22;i+=2){const[x,y]=p(i/22);blob(()=>el(x,y+4,5,3),'#ffe9a6')}const[x,y]=p(1);at(x-4,y+4,-.3+sin(t*2)*.08,()=>{for(const s of[-1,1])line(()=>{c.moveTo(s*8,-14);c.lineTo(s*15,-32)},5,'#ffd15c');form(()=>c.roundRect(-20,-18,40,42,15),'#5fd0a8',()=>blob(()=>c.rect(-22,10,44,20),'#b6f5d6'),3.2);for(const s of[-1,1]){blob(()=>el(s*9,-3,4.6,5.4),'#fff');blob(()=>el(s*9,-3,2.4,3.4),'#a5231f')}})}},
 {id:'neochaqueta',tipo:'cuerpo',n:'Chaqueta neón',c:3800,manga:['#2a2550','#19163a'],draw(t,Wb,Hb){const f=mezcla('#20f5ff','#ff3df0',.5+.5*sin(t*2.6));tela(Wb,Hb,()=>{manto2(Wb,Hb,'#2a2550');blob(()=>c.rect(Wb*.4,-Hb,300,Hb+20),'#19163a');blob(()=>{c.moveTo(-30,-Hb);c.lineTo(30,-Hb);c.lineTo(16,20);c.lineTo(-16,20)},'#f4f6ff');for(const s of[-1,1]){line(()=>{c.moveTo(s*32,-Hb);c.lineTo(s*17,20)},5,f);line(()=>{c.moveTo(s*62,-Hb);c.lineTo(s*62,-Hb*.6);c.lineTo(s*88,-Hb*.44);c.lineTo(s*88,20)},4,f)}line(()=>{c.moveTo(-300,-14);c.lineTo(300,-14)},11,f)});for(const s of[-1,1])form(()=>{c.moveTo(s*20,-Hb+4);c.lineTo(s*66,-Hb-8);c.lineTo(s*72,-Hb+24);c.lineTo(s*34,-Hb+34)},'#4a3fa3',0,3.4);at(Wb*.44,-Hb*.6,0,()=>blob(()=>{for(let i=0;i<4;i++)c.rect(-12+i*7,8,4,-4-Math.abs(sin(t*6+i))*15)},f))}},
 {id:'oyoroi',tipo:'cuerpo',n:'Armadura de cerezo',c:6000,manga:['#8f1f2e','#5f1220'],draw(t,Wb,Hb){tela(Wb,Hb,()=>{manto2(Wb,Hb,'#8f1f2e');for(let r=0;r<5;r++){blob(()=>c.rect(-300,-Hb*(.86-r*.17),600,Hb*.13),r%2?'#a82b3c':'#2c2f48');for(let i=-7;i<8;i++)line(()=>{c.moveTo(i*17,-Hb*(.86-r*.17));c.lineTo(i*17,-Hb*(.73-r*.17))},3,r%2?'#f3ba42':'#e2607a')}blob(()=>c.rect(-300,-Hb*.36,600,20),'#fff3df');line(()=>{c.moveTo(-300,-Hb*.36);c.lineTo(300,-Hb*.36);c.moveTo(-300,-Hb*.36+20);c.lineTo(300,-Hb*.36+20)},3)});for(const s of[-1,1])at(s*Wb*.82,-Hb*.78,s*.32,()=>form(()=>c.roundRect(-28,-16,56,52,8),'#2c2f48',()=>{for(let i=0;i<3;i++)blob(()=>c.rect(-30,-6+i*15,60,6),'#f3ba42')},3.6));flor(0,-Hb*.6,25,'#ffb3cb',sin(t)*.1,'#f3ba42');for(let i=0;i<3;i++){const q=(t*.3+i/3)%1;c.globalAlpha=sin(q*PI);at((i-1)*70+sin(t*2+i)*16,-Hb+q*Hb,t*2+i,()=>petaloT('#ffd6e4'));c.globalAlpha=1}}},
 {id:'estelar',tipo:'cuerpo',n:'Túnica de estrellas',c:7500,manga:['#33278a','#21185f'],draw(t,Wb,Hb){tela(Wb,Hb,()=>{blob(()=>c.rect(-300,-Hb,600,Hb+20),(()=>{const g=c.createLinearGradient(0,-Hb,0,10);g.addColorStop(0,'#1d1657');g.addColorStop(.6,'#4a37b0');g.addColorStop(1,'#c05ad0');return g})());for(let i=0;i<24;i++){const x=((azar(i)*2*Wb*1.3+t*7)%(Wb*2.6))-Wb*1.3;c.globalAlpha=.35+.65*Math.abs(sin(t*2+i));if(i%4)blob(()=>el(x,-Hb*azar(i+7),2.4,2.4),'#fff');else estrella(x,-Hb*azar(i+7),8,'#ffe28a',i)}c.globalAlpha=1;line(()=>{c.moveTo(-300,-10);c.lineTo(300,-10)},13,'#f3ba42')});for(const s of[-1,1])form(()=>{c.moveTo(s*6,-Hb+44);c.quadraticCurveTo(s*40,-Hb+34,s*70,-Hb-6);c.lineTo(s*88,-Hb+18);c.quadraticCurveTo(s*54,-Hb+66,s*6,-Hb+66)},'#f3ba42',0,3.4);at(0,-Hb+56,0,()=>{form(()=>el(0,0,16,16),'#8df3ff',()=>blob(()=>el(-5,-5,5,4),'#fff'),3)})}},
 {id:'engranes',tipo:'espalda',n:'Alas de engranes',c:9000,draw(t,Wb,Hb){for(const s of[-1,1])at(s*Wb*.4,-Hb*.72,0,()=>{for(const[g,l]of[[1.75,120],[1.35,170],[.98,190],[.62,170]])at(0,0,g+sin(t*2)*.06,()=>{form(()=>{c.moveTo(-9,0);c.lineTo(-15,-l*.7);c.lineTo(0,-l);c.lineTo(15,-l*.7);c.lineTo(9,0)},'#e8c05a',()=>blob(()=>c.rect(0,-l,20,l),'#b0842c'),3.4);for(let i=1;i<4;i++)blob(()=>el(-3,-l*.2*i-10,3.4,3.4),'#5a4420')});for(const[x,y,r,n,v]of[[36,-30,33,9,1.4],[86,-62,25,8,-1.9],[84,2,21,7,2.1]])at(x,y,t*v,()=>engraneT(r,n,'#ffd98a','#5fc8f2'))},s,1)}},
 {id:'alafenix',tipo:'espalda',n:'Alas de fénix',c:12000,draw(t,Wb,Hb){blob(()=>el(0,-Hb*.9,260,210),luz(260,'rgba(255,170,50,.6)','rgba(255,60,0,0)',0,-Hb*.9));alas(Wb,Hb,[[2.1,130],[1.8,176],[1.5,214],[1.2,234],[.9,230],[.62,190]],30,'#f0451a','#ffd23a',3.4,.18);alas(Wb,Hb,[[1.9,90],[1.55,116],[1.2,124],[.85,108]],24,'#ff9a1f','#fff0a6',3.4,.18);for(let i=0;i<10;i++){const q=(t*.5+azar(i))%1;c.globalAlpha=1-q;blob(()=>el((azar(i+3)-.5)*460,-Hb*1.2+q*Hb,3+azar(i)*4,3+azar(i)*4),i%2?'#ffd23a':'#ff7a1f');c.globalAlpha=1}}},
 {id:'serafin',tipo:'espalda',n:'Seis alas celestiales',c:16000,draw(t,Wb,Hb){blob(()=>el(0,-Hb*.95,290,250),luz(290,'rgba(255,246,200,.9)','rgba(255,220,140,0)',0,-Hb*.95));alas(Wb,Hb,[[.34,200],[.1,170]],25,'#ffffff','#ffe28a',1.8,.08);alas(Wb,Hb,[[1.5,190],[1.24,230],[.98,240],[.72,222]],29,'#ffffff','#ffd9f0',1.8,.12);alas(Wb,Hb,[[2.5,130],[2.2,156],[1.92,166]],26,'#ffffff','#cfe8ff',1.8,.1);for(let i=0;i<8;i++){const q=(t*.25+azar(i))%1;c.globalAlpha=sin(q*PI);estrella((azar(i+3)-.5)*470,-Hb*1.7+q*Hb*1.5,9,'#ffe28a',t+i);c.globalAlpha=1}}}].map(r=>({...r,nueva:1})));

/* ---------- mochilas nuevas ---------- */
PACKS.push(...[
 {id:'buho',n:'Búho bibliotecario',c:800,draw(t,o){lower('#8a5f3c','#694427','#e9cfa2',t,()=>{for(let i=0;i<3;i++)line(()=>c.arc(-20+i*20,-34,9,.2,PI-.2),3,'#b98a54')});
  for(const s of[-1,1])at(s*54,-58,s*(-.12-Math.max(0,sin(t*2))*.24-o*.5),()=>form(()=>{c.moveTo(-6*s,-8);c.quadraticCurveTo(s*24,4,s*12,50);c.quadraticCurveTo(-s*8,34,-6*s,-8)},'#694427',0,3.4));
  lid(o,()=>{for(const s of[-1,1])form(()=>{c.moveTo(s*24,-62);c.lineTo(s*50,-88);c.lineTo(s*52,-46)},'#694427',0,3.4);form(()=>c.roundRect(-56,-70,112,76,34),'#a8774c',()=>blob(()=>c.rect(22,-90,60,110),'#8a5f3c'));const z=blinkAt(t,3.6),x=sin(t*1.2)*4;for(const s of[-1,1]){form(()=>el(s*22,-34,20,20),'#fff3d9',0,3.4);eye(s*22+x,-34,8,'#3a2412',z);line(()=>el(s*22,-34,24,24),3.4,'#f3ba42')}line(()=>{c.moveTo(-3,-38);c.lineTo(3,-38)},3.4,'#f3ba42');form(()=>{c.moveTo(-8,-24);c.lineTo(8,-24);c.lineTo(0,-8);c.closePath()},'#ff9d3c',0,3);
   form(()=>{c.moveTo(-40,-72);c.lineTo(0,-88);c.lineTo(40,-72);c.lineTo(0,-58);c.closePath()},'#2c2f48',0,3.2);line(()=>{c.moveTo(0,-73);c.quadraticCurveTo(34,-68,36+sin(t*3)*3,-50)},3,'#f3ba42');blob(()=>el(36+sin(t*3)*3,-46,4,7),'#f3ba42')})}},
 {id:'tetera',n:'Tetera encantada',c:1200,draw(t,o){for(let i=0;i<4;i++){const q=(t*.5+i/4)%1;c.globalAlpha=(1-q)*.7;blob(()=>el(78+sin(t*2+i*2)*8,-70-q*52,5+q*10,5+q*8),'#ffffff');c.globalAlpha=1}line(()=>c.arc(-56,-42,24,PI*.5,PI*1.6),17);line(()=>c.arc(-56,-42,24,PI*.5,PI*1.6),9,'#f7a8c4');form(()=>{c.moveTo(44,-22);c.bezierCurveTo(70,-24,60,-58,82,-66);c.lineTo(68,-72);c.bezierCurveTo(46,-64,54,-48,40,-46)},'#f7a8c4',0,4);
  form(()=>{c.moveTo(-44,-70);c.bezierCurveTo(-78,-40,-56,0,-30,0);c.lineTo(30,0);c.bezierCurveTo(56,0,78,-40,44,-70);c.closePath()},'#fff6fa',()=>{blob(()=>el(44,-20,30,60),'#e9d3e2');flor(-34,-20,10,'#ff9dbd',sin(t)*.2);flor(38,-52,8,'#ffc2d6',t*.3);blob(()=>c.rect(-80,-9,160,12),'#f7a8c4')});const z=blinkAt(t,2.9);for(const s of[-1,1]){eye(s*16,-40,6,'#4a2a4e',z);blob(()=>el(s*28,-29,7,4),'#ffb3cb')}line(()=>c.arc(0,-34,7,.2,PI-.2),3.6);
  lid(o,()=>{form(()=>{c.moveTo(-46,0);c.bezierCurveTo(-42,-32,42,-32,46,0);c.closePath()},'#f7a8c4',()=>blob(()=>el(34,0,30,24),'#dd7a9e'));form(()=>el(0,-32+Math.min(0,sin(t*9))*2,10,10),'#ffd15c',0,3.2)})}},
 {id:'cofre',n:'Cofre mordelón',c:1600,draw(t,o){const m=o>.04?o:Math.max(0,sin(t*1.7)-.55)*.5;form(()=>c.roundRect(-58,-50,116,50,8),'#a8743c',()=>{blob(()=>c.rect(22,-60,50,70),'#82552a');for(let i=0;i<2;i++)line(()=>{c.moveTo(-60,-34+i*17);c.lineTo(60,-34+i*17)},2.6,'#6a4220')});for(const s of[-1,1])form(()=>c.rect(s*44-7,-52,14,52),'#f3ba42',0,3);
  if(m>.03){form(()=>c.roundRect(-52,-54-m*40,104,14+m*40,4),'#5a1430',0,3);form(()=>{c.moveTo(-16,-48);c.quadraticCurveTo(0,-62-m*12,20,-48);c.quadraticCurveTo(30,-26,18+sin(t*5)*4,-16);c.quadraticCurveTo(2,-20,-16,-48)},'#ff6f8f',0,3)}for(let i=-3;i<4;i++)blob(()=>{c.moveTo(i*15-7,-49);c.lineTo(i*15,-60);c.lineTo(i*15+7,-49)},'#fff');
  at(-56,-52,-m*.62,()=>at(56,0,0,()=>{form(()=>{c.moveTo(-60,0);c.bezierCurveTo(-60,-54,60,-54,60,0);c.closePath()},'#b98246',()=>{blob(()=>c.rect(22,-60,50,70),'#93622f');line(()=>{c.moveTo(-60,-17);c.lineTo(60,-17)},2.6,'#6a4220')});for(const s of[-1,1])form(()=>{c.moveTo(s*44-7,0);c.lineTo(s*44-7,-32);c.quadraticCurveTo(s*44,-37,s*44+7,-30);c.lineTo(s*44+7,0)},'#f3ba42',0,3);for(let i=-3;i<4;i++)blob(()=>{c.moveTo(i*15-7,-1);c.lineTo(i*15,10);c.lineTo(i*15+7,-1)},'#fff');const z=blinkAt(t,2.6);for(const s of[-1,1]){form(()=>el(s*19,-32,14,15),'#fff',0,3);eye(s*19+sin(t*1.4)*4,-31,6,'#3a1430',z)}}))}},
 {id:'globo',n:'Globo aerostático',c:2200,draw(t,o){const y=-4-Math.abs(sin(t*1.5))*7;at(0,y,sin(t*1.1)*.04,()=>{for(const x of[-30,30,-10,10])line(()=>{c.moveTo(x*.95,-34);c.lineTo(x*1.5,-74)},3);if((t*4|0)%4)blob(()=>{c.moveTo(-8,-40);c.quadraticCurveTo(-10,-54,0,-66-sin(t*20)*4);c.quadraticCurveTo(10,-54,8,-40)},'#ffb02e');form(()=>c.roundRect(-34,-38,68,38,9),'#b98246',()=>{for(let i=0;i<5;i++)for(let k=0;k<3;k++)blob(()=>c.rect(-34+i*15+(k%2?7:0),-36+k*13,8,8),'#93622f')});form(()=>c.roundRect(-38,-42,76,10,5),'#6a4220',0,3);for(const s of[-1,1])form(()=>el(s*37,-14,8,11),'#f3e2bd',0,3);
   at(0,-o*22,-o*.1,()=>{form(()=>{c.moveTo(-34,-70);c.bezierCurveTo(-96,-116,-64,-184,0,-184);c.bezierCurveTo(64,-184,96,-116,34,-70);c.closePath()},'#ff6f5c',()=>{for(const[x,w,f]of[[-46,18,'#ffd15c'],[0,22,'#fff3df'],[46,18,'#5fc8f2']])blob(()=>{c.moveTo(x*.5-w*.4,-66);c.bezierCurveTo(x*1.3-w,-116,x-w,-170,0,-188);c.bezierCurveTo(x+w,-170,x*1.3+w,-116,x*.5+w*.4,-66)},f)});const z=blinkAt(t,3.3);for(const s of[-1,1])eye(s*18,-132,7,'#33203a',z);line(()=>c.arc(0,-124,9,.2,PI-.2),4)})},.92)}},
 {id:'caracol',n:'Caracol de cristal',c:2800,draw(t,o){const e=sin(t*2)*3;form(()=>{c.moveTo(-70,0);c.quadraticCurveTo(-74,-14,-50,-16);c.lineTo(34,-18);c.bezierCurveTo(44,-30,38,-48,56,-54);c.bezierCurveTo(84,-56,86,-26,74,-8);c.quadraticCurveTo(66,0,54,0);c.closePath()},'#ffd9b0',()=>blob(()=>c.rect(-80,-7,170,12),'#e9b683'));for(const[x,h]of[[56,30],[74,26]]){line(()=>{c.moveTo(x,-50);c.lineTo(x+4+e,-50-h)},8);line(()=>{c.moveTo(x,-50);c.lineTo(x+4+e,-50-h)},3.4,'#ffd9b0');form(()=>el(x+4+e,-54-h,8,8),'#fff',0,3);blob(()=>el(x+6+e,-54-h,3.4,blinkAt(t,3)?.8:4.4),INK)}line(()=>c.arc(66,-30,7,.2,PI-.4),3.4);blob(()=>el(78,-26,5,3.4),'#ff9db8');
  if(o>.04)form(()=>el(-10,-30,44,10),'#33203a');at(-10,-o*26,-o*.2,()=>{blob(()=>el(0,-58,66,66),luz(66,'rgba(190,160,255,.6)','rgba(190,160,255,0)',0,-58));form(()=>el(0,-56,52,50),mezcla('#a98af2','#7de0ff',.5+.5*sin(t*1.2)),()=>{blob(()=>el(26,-36,44,48),'#6d55c955');blob(()=>{c.moveTo(-40,-90);c.lineTo(-10,-104);c.lineTo(-26,-60)},'#ffffff66')});line(()=>{for(let i=0;i<34;i++){const a=i*.36+.6,r=3+i*1.22;c.lineTo(Math.cos(a)*r,-56+sin(a)*r)}},5.5,'#ffffffcc');for(let i=0;i<3;i++)at(-24+i*24,-100+Math.abs(i-1)*7,(i-1)*.4,()=>form(()=>{c.moveTo(-8,6);c.lineTo(-5,-16);c.lineTo(2,-24);c.lineTo(8,-12);c.lineTo(8,6)},['#ff9df0','#8df3ff','#ffe28a'][i],0,3))});for(let i=0;i<4;i++){const q=(t*.6+i/4)%1;c.globalAlpha=sin(q*PI);estrella(-60+azar(i)*110,-20-azar(i+4)*100,8,'#fff',t);c.globalAlpha=1}}},
 {id:'cucu',n:'Reloj cucú',c:3500,draw(t,o){const w=sin(t*PI)*.4;at(0,-14,w,()=>{line(()=>{c.moveTo(0,0);c.lineTo(0,34)},5,'#b0842c');form(()=>el(0,38,10,10),'#ffd15c',0,3)},.62);for(const s of[-1,1]){line(()=>{c.moveTo(s*34,-14);c.lineTo(s*34,2)},3,'#b0842c')}form(()=>c.roundRect(-50,-92,100,82,6),'#a8562e',()=>{blob(()=>c.rect(20,-100,50,100),'#823e1e');for(const s of[-1,1])blob(()=>c.rect(s*46-5,-100,10,100),'#5fa85a')});form(()=>el(0,-48,30,30),'#fff6de',0,3.6);for(let i=0;i<12;i++)at(0,-48,i*PI/6,()=>blob(()=>c.rect(-1.5,-27,3,i%3?4:8),'#5a2c16'));line(()=>{c.moveTo(0,-48);c.lineTo(sin(t)*20,-48-Math.cos(t)*20)},3.6);line(()=>{c.moveTo(0,-48);c.lineTo(sin(t*.2)*13,-48-Math.cos(t*.2)*13)},5);const z=blinkAt(t,3.4);for(const s of[-1,1])if(!z)blob(()=>el(s*11,-44,3.4,5),'#5a2c16');line(()=>c.arc(0,-38,6,.2,PI-.2),3,'#5a2c16');
  at(0,-20*o,-.12*o,()=>{form(()=>{c.moveTo(-70,-82);c.lineTo(0,-148);c.lineTo(70,-82);c.lineTo(56,-74);c.lineTo(0,-122);c.lineTo(-56,-74);c.closePath()},'#5fa85a',()=>blob(()=>{c.moveTo(0,-150);c.lineTo(80,-80);c.lineTo(20,-90)},'#3f8a4a'));form(()=>{c.moveTo(-40,-88);c.lineTo(0,-122);c.lineTo(40,-88);c.closePath()},'#c9713e',0,3);const p=Math.max(o,clamp((t%6-4.6)*4,0,1)*clamp((6-t%6)*4,0,1));form(()=>el(0,-98,11,10),'#33203a',0,3);if(p>.02)at(0,-98,0,()=>{line(()=>{c.moveTo(0,0);c.lineTo(26,0)},5,'#b8c0d0');at(26,-2,0,()=>{form(()=>el(0,0,14,13),'#5fc8f2',0,3);eye(5,-3,3.4,INK);form(()=>{c.moveTo(12,-4);c.lineTo(24,0);c.lineTo(12,5)},'#ff9d3c',0,2.6)})},p,p)})}},
 {id:'tren',n:'Locomotora de vapor',c:5000,draw(t,o){for(let i=0;i<4;i++){const q=(t*.55+i/4)%1;c.globalAlpha=(1-q)*.85;blob(()=>el(46+sin(t*2+i)*5-q*30,-112-q*56,8+q*18,8+q*15),'#f4f0ff');c.globalAlpha=1}const b=Math.abs(sin(t*9))*1.6;at(0,-b,0,()=>{form(()=>c.roundRect(-10,-62,78,46,12),'#c9362a',()=>{blob(()=>c.rect(-20,-32,100,24),'#96221c');for(const x of[14,40])blob(()=>c.rect(x,-70,6,60),'#f3ba42')});form(()=>{c.moveTo(38,-58);c.lineTo(35,-86);c.lineTo(28,-98);c.lineTo(64,-98);c.lineTo(57,-86);c.lineTo(54,-58);c.closePath()},'#33284f',()=>blob(()=>c.rect(20,-100,60,9),'#f3ba42'),3.6);form(()=>el(14,-64,11,10),'#f3ba42',0,3);form(()=>c.rect(-62,-84,56,68),'#2f62a8',()=>blob(()=>c.rect(-26,-90,30,80),'#234c86'));form(()=>c.roundRect(-52,-74,36,28,5),'#fff0b8',0,3);const z=blinkAt(t,2.8);for(const s of[-1,1])eye(-34+s*9,-60,4.6,INK,z);
   form(()=>el(68,-40,12,18),'#ffe28a',()=>blob(()=>el(68,-40,8,12),(t*4|0)%2?'#fffbe0':'#ffd15c'),3.4);form(()=>{c.moveTo(58,-20);c.lineTo(86,0);c.lineTo(50,0)},'#8d93a8',0,3.4);at(-34,-84-o*26,-o*.24,()=>form(()=>c.roundRect(-36,-13,72,15,7),'#c9362a',0,3.6))});
  for(const[x,r]of[[-40,16],[2,13],[34,13]])at(x,-r+2,t*7,()=>{form(()=>el(0,0,r,r),'#f3ba42',0,4);line(()=>{for(let i=0;i<3;i++){const a=i*PI/3;c.moveTo(Math.cos(a)*r*.8,sin(a)*r*.8);c.lineTo(-Math.cos(a)*r*.8,-sin(a)*r*.8)}},3)});line(()=>{c.moveTo(-40+Math.cos(t*7)*8,-14+sin(t*7)*8);c.lineTo(34+Math.cos(t*7)*8,-11+sin(t*7)*8)},5,'#d9dce8')}},
 {id:'castillo',n:'Castillo flotante',c:9000,draw(t,o){const y=-12+sin(t*1.7)*5;blob(()=>el(0,-66,100,96),luz(100,'rgba(255,230,160,.7)','rgba(160,200,255,0)',0,-66));at(0,y,0,()=>{form(()=>{c.moveTo(-66,-30);c.lineTo(66,-30);c.quadraticCurveTo(50,-6,22,0);c.lineTo(6,16);c.lineTo(-12,2);c.quadraticCurveTo(-52,-6,-66,-30)},'#8d7bb5',()=>blob(()=>{c.moveTo(10,-30);c.lineTo(80,-30);c.lineTo(10,20)},'#6a5a94'));form(()=>c.roundRect(-70,-40,140,16,8),'#7fd06a',0,3.6);
   const to=(x,w,h,f)=>{form(()=>c.rect(x-w/2,-36-h,w,h),'#f4eefc',()=>blob(()=>c.rect(x+w*.12,-40-h,w,h+10),'#d3c6e8'),3.4);form(()=>{c.moveTo(x-w/2-6,-36-h);c.lineTo(x,-36-h-w*1.05);c.lineTo(x+w/2+6,-36-h);c.closePath()},f,()=>blob(()=>c.rect(x+2,-60-h-w,w,w+40),'#29235a22'),3.4);form(()=>c.roundRect(x-5,-28-h,10,14,5),(t*1.3+x|0)%4?'#ffd15c':'#fff6d0',0,2.6);const k=-36-h-w*1.05;form(()=>{c.moveTo(x,k);c.lineTo(x,k-16);c.quadraticCurveTo(x+10,k-18+sin(t*5+x)*4,x+18,k-10+sin(t*5+x)*3);c.lineTo(x,k-5)},'#ffd15c',0,2.4)};
   to(-44,28,38,'#ff7fa8');to(44,28,38,'#7fb8ff');if(o>.04)form(()=>el(0,-84,26,8),'#33203a');form(()=>c.rect(-30,-82,60,48),'#fffafe',()=>blob(()=>c.rect(10,-90,30,60),'#ddd0ee'),3.6);at(0,-o*26,-o*.16,()=>to(0,42,46,'#a98af2'));form(()=>{c.moveTo(-12,-34);c.lineTo(-12,-50);c.arc(0,-50,12,PI,0);c.lineTo(12,-34);c.closePath()},'#8a5a34',0,3.2);const z=blinkAt(t,3.7);for(const s of[-1,1])eye(s*17,-66,4.6,INK,z);line(()=>c.arc(0,-62,5,.2,PI-.2),3)});for(let i=0;i<5;i++){const a=t*.9+i*1.257;c.globalAlpha=.6+.4*sin(t*3+i);estrella(Math.cos(a)*86,-60+sin(a)*26,8,'#fff3b0',t);c.globalAlpha=1}for(const s of[-1,1])blob(()=>{for(const[a,b,r]of[[0,0,15],[-15,5,11],[15,5,12]]){c.moveTo(s*62+a+r,-10+b);c.ellipse(s*62+a+sin(t+s)*5,-10+b,r,r*.7,0,0,PI*2)}},'#ffffffee')}}].map(p=>({...p,nueva:1})));
ponPacks();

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
/* obstáculos del clima: nube de tormenta, rayo y lluvia */
function nubarron(x,y,k=1,f='#6d6a92'){at(x,y,0,()=>form(()=>{c.moveTo(-58,16);c.bezierCurveTo(-86,14,-78,-22,-50,-16);c.bezierCurveTo(-40,-44,-6,-40,2,-20);c.bezierCurveTo(18,-42,52,-32,50,-12);c.bezierCurveTo(82,-16,84,14,58,16);c.closePath()},f,()=>blob(()=>el(0,22,80,16),'#29235a44'),3.4),k)}
const relampago=(x,y0,y1,a=1)=>{c.globalAlpha=a;const d=()=>{c.moveTo(x,y0);for(let i=1;i<7;i++)c.lineTo(x+(chispa(i+3,20)-.5)*46*(i<6?1:0),y0+(y1-y0)*i/6)};line(d,16,'#ffe28a88');line(d,7,'#ffd84a');line(d,3,'#fff');c.globalAlpha=1};
const lluvia=(n,v=-60)=>line(()=>{for(let i=0;i<n;i++){const q=(T*(1.1+azar(i)*.5)+azar(i+9))%1,x=(azar(i+20)-.5)*V.vw*1.2+v*q,y=-20+q*680;c.moveTo(x,y);c.lineTo(x+v*.035,y+20)}},2.4,'#5f8fd066');
const flechas=()=>(held.ArrowRight||0)-(held.ArrowLeft||0),pose=()=>Object.assign(P,POSE,{mouth:.35,lx:.3});
const pwTick=(g,dt,types)=>(g.pw=(g.pw??5)-dt)<0?(g.pw=6+R()*4,types[R()*types.length|0]):null;
function power(k,x,y){at(x,y,sin(T*5)*.12,()=>{form(()=>el(0,0,27,27),PW[k][0],()=>blob(()=>el(-9,-11,9,6,-.5),'#fff9'));
 if(k=='iman'){line(()=>{c.moveTo(-10,-11);c.lineTo(-10,2);c.arc(0,2,10,PI,0,true);c.lineTo(10,-11)},8,'#c22f45');for(const s of[-1,1])blob(()=>c.rect(s*10-4,-15,8,6),'#fff')}
 if(k=='reloj'){form(()=>el(0,0,14,14),'#fff',0,3);line(()=>{c.moveTo(0,-8);c.lineTo(0,0);c.lineTo(6,3)},3)}
 if(k=='grande')line(()=>{c.moveTo(-14,0);c.lineTo(14,0);c.moveTo(-7,-7);c.lineTo(-14,0);c.lineTo(-7,7);c.moveTo(7,-7);c.lineTo(14,0);c.lineTo(7,7)},5);
 if(k=='escudo')form(()=>{c.moveTo(0,-15);c.quadraticCurveTo(8,-10,13,-10);c.quadraticCurveTo(13,8,0,16);c.quadraticCurveTo(-13,8,-13,-10);c.quadraticCurveTo(-8,-10,0,-15)},'#3f9d64',0,3);
 if(k=='doble')for(const s of[-1,1])form(()=>el(s*7,s*4,9,9),'#ff6b57',0,3);
 if(k=='rayo')form(()=>{c.moveTo(3,-17);c.lineTo(-11,3);c.lineTo(-1,3);c.lineTo(-4,17);c.lineTo(11,-4);c.lineTo(1,-4);c.closePath()},'#ff9426',0,3)},1+sin(T*6)*.06)}
/* ---------- cómo se juega: sale antes de empezar cada juego, en pasos cortos ---------- */
const COMO={
 lluvia:[['Mover','Desliza el dedo, el ratón o usa las flechas para llevar la canasta.'],['Ganar','Todo lo que toque la canasta es tuyo.'],['Cuidado','Las rocas quitan 2 segundos. Cuando una nube avise, aléjate: ahí cae un rayo. La canasta gigante solo sirve para atrapar más: no te golpean más fácil.']],
 burbujas:[['Jugar','Toca las burbujas que traen comida para reventarlas.'],['Ganar más','Cada 5 seguidas sin fallar hay comida extra. La dorada da 3 si la tocas tres veces.'],['Cuidado','Las de púas quitan 3 segundos. Si una nube tapa, tócala para espantarla.']],
 vuelo:[['Volar','Toca la pantalla o pulsa espacio para aletear. Si no tocas, Menki baja.'],['Ganar','Recoge la comida del camino. Cada 5 columnas te llevas 2 más.'],['Cuidado','No hay tiempo: vuelas hasta chocar y cada vez va más rápido. El escudo te salva de un golpe.']],
 torre:[['Soltar','Toca o pulsa espacio cuando la capa esté justo encima de la torre.'],['Ganar','Cada capa da comida y cada 5 pisos hay premio extra. Con 3 perfectas seguidas la torre se ensancha.'],['Cuidado','No hay tiempo: sube todo lo que puedas. Lo que queda por fuera se corta, y si la capa no toca la torre, se acaba.']],
 pesca:[['Mover','Lleva la barca con el dedo, el ratón o las flechas.'],['Pescar','Toca o pulsa espacio para lanzar el anzuelo. Muévelo mientras baja: engancha hasta 3 comidas.'],['Ganar más','La comida más rara nada en el fondo.'],['Cuidado','Las medusas y el tiburón quitan 3 segundos.']],
 galletas:[['Mover','Lleva la barra con el dedo, el ratón o las flechas para que la bola no caiga.'],['Ganar','Cada galleta rota da comida. Las de chocolate dan 2, pero aguantan dos golpes.'],['Poderes','Atrapa con la barra los que van cayendo.'],['Cuidado','Tienes 3 vidas. La cuchara de acero no se rompe.']],
 nubes:[['Mover','Menki salta solo. Llévalo a los lados con el dedo, el ratón o las flechas.'],['Ganar','Sube de nube en nube y recoge comida. Las amarillas te lanzan muy alto.'],['Cuidado','No hay tiempo: se acaba al caer. Las grises se deshacen y las de tormenta te quitan el escudo o te tiran hacia abajo.']],
 memoria:[['Mirar','Al empezar verás todas las cartas un momento.'],['Jugar','Toca dos cartas para encontrar la pareja. Cada una da 2 comidas, y 3 si aciertas varias seguidas.'],['Niveles','No hay tiempo. Al completar la mesa ganas 3 comidas y subes de nivel, con más cartas y menos ayuda.'],['Cuidado','Cada error te quita una vida: arriba ves cuántas te quedan. Desde el nivel 2, cada 3 errores el viento cambia dos cartas de lugar.']],
 receta:[['Mirar','Fíjate en qué orden se iluminan los ingredientes.'],['Repetir','Tócalos en ese mismo orden. Cada ronda añade uno más.'],['Ganar','Cada ronda da 2 comidas, y 3 desde la cuarta.'],['Cuidado','Tienes una segunda oportunidad. Desde la cuarta ronda cambian de lugar.']],
 serpiente:[['Mover','Desliza el dedo, usa las flechas o toca hacia donde quieres ir.'],['Ganar','Cada comida que tocas se suma a la fila y es tuya.'],['Cuidado','No choques con arbustos, rocas, animales ni con tu propia fila. Tienes un escudo para un golpe.']],
 poker:[['Jugar','Toca las cartas que quieras cambiar y luego muestra tu juego. Son 6 manos contra Pelusa y Trueno.'],['Ganar','Ganar da de 2 a 14 comidas, según qué tan buena sea tu mano.'],['Doblar','Sirve para asustarlos y ganar más, pero si pierdes te cuesta una mano.'],['Ojo','Ellos también suben y a veces fingen. Aquí no pierdes nada tuyo.']],
 jungla:[['Mover','Botones ◀ ▶, o las flechas del teclado.'],['Saltar','Solo con el botón Saltar (o espacio en la computadora). Cae encima de los enemigos para vencerlos.'],['Atacar','Botón Atacar o la tecla X: lanza burbujas.'],['Jefes','Salen al llenarse la barra de peligro. Dispárales, esquiva y písalos cuando se cansen. Al ganar eliges una mejora.']]};
/* pinta una lista de pasos [título, texto] */
const pasos=(u,l)=>{u.replaceChildren(...(l||[]).map(([a,b])=>{const li=document.createElement('li'),k=document.createElement('b');k.textContent=a;li.append(k,' '+b);return li}));u.hidden=!l?.length};
const PEND='menki-partida';
const take=()=>{if(cur.sacadas<cur.lote.length)return{i:cur.lote[cur.sacadas],k:cur.sacadas++};const k=cur.lib?.shift();return k==null?null:{i:cur.lote[k],k}};
const devuelve=f=>{if(f.k!=null)(cur.lib||(cur.lib=[])).push(f.k)};
function win(f,x,y){if(!f)return;if(cur.got.length>=cur.tope){if(x!==undefined&&!(cur.avT>T-3)){cur.avT=T;pop(x,y,'Premio máximo: sigue por tu récord',0)}return}
 const i=f.i;sfx('atrapar',{i:nivel(i)});cur.got.push(f.k);cur.won[i]++;ls.set(PEND,JSON.stringify({p_partida:cur.partida,p_tomadas:cur.got}));
 const b=$('w'+i);b.textContent=cur.won[i];b.parentNode.classList.add('has');if(x!==undefined)pop(x,y,RARA(i)?`¡${FOODS[i].n}!`:'+1')}
const prize=(n,x,y)=>{while(n--)win(take(),x,y)};
/* Devuelve true si quedó guardado y false si hay que reintentar más tarde. */
async function claim(p){try{const r=await rpc('cobrar',p);if(JSON.parse(ls.get(PEND)||'{}').p_partida==p.p_partida)ls.del(PEND);if(r.sesion===false)leave();else if(!r.error&&me)apply(r);return r}catch{return false}}
function claimOld(){try{const p=JSON.parse(ls.get(PEND));if(p)claim(p)}catch{}}
const ground=(y=600)=>{blob(()=>c.rect(-V.vw/2,y,V.vw,60),'#c9606a');blob(()=>c.rect(-V.vw/2,y+22,V.vw,40),'#b44e62')};
function basket(x,y){at(x,y,0,()=>{form(()=>{c.moveTo(-62,-26);c.lineTo(62,-26);c.quadraticCurveTo(54,28,36,32);c.lineTo(-36,32);c.quadraticCurveTo(-54,28,-62,-26)},'#d9934a',()=>{for(let i=-3;i<4;i++)line(()=>{c.moveTo(i*20,-30);c.lineTo(i*13,40)},4,'#a9622b')});form(()=>c.roundRect(-68,-36,136,16,8),'#f0b368')})}
/* Toca la canasta = atrapada: borde de la canasta dibujada contra el radio visible de la comida. */
const touches=(f,x,y,w=1)=>{const dx=Math.max(Math.abs(f.x-x)-68*w,0),dy=Math.max(y-36-f.y,f.y-y-32,0);return dx*dx+dy*dy<26*26};

const G={
 lluvia:{t:25,
  init(g){g.x=0;g.it=[];g.sp=0;g.im=0;g.big=0;g.w=1;g.ro=4;g.ts=6;g.tor=null;g.at=0;pose()},
  step(g,dt){g.im=Math.max(0,g.im-dt);g.big=Math.max(0,g.big-dt);g.w+=((g.big?1.55:1)-g.w)*Math.min(1,dt*8);const lim=V.w/2-68*g.w;const z=pwTick(g,dt,['iman','grande','reloj']);if(z&&g.t>2)g.it.push({pw:z,x:(R()*2-1)*(V.w/2-50),y:-40,v:250,r:0});
   g.at=Math.max(0,g.at-dt);if(!g.at)g.x=clamp(g.x+flechas()*620*dt,-lim,lim);
   if((g.ro-=dt)<0&&g.t>2){g.ro=2.8+R()*1.8;g.it.push({roca:1,x:(R()*2-1)*(V.w/2-40),y:-40,v:250+R()*70,r:R()*6})}
   if(g.tor){g.tor.t+=dt;if(g.tor.t>1.7&&!g.tor.z){g.tor.z=1;const da=Math.abs(g.tor.x-g.x)<62;if(da)sfx('malo');if(da){g.at=1;g.t-=2;pop(g.x,470,'¡Rayo! -2 s')}}if(g.tor.t>2.1)g.tor=null}else if((g.ts-=dt)<0&&g.t>3){g.ts=5.5+R()*3;const L=V.w/2-68;g.tor={x:(R()*2-1)*L,t:0}}
   if((g.sp-=dt)<0&&g.t>1.6){g.sp=.7+R()*.45;const q=take();if(q)g.it.push({...q,x:(R()*2-1)*(V.w/2-40),y:-40,v:(230+R()*90)*(1+nivel(q.i)*.06),r:R()*6})}
   for(let k=g.it.length;k--;){const f=g.it[k];f.y+=f.v*dt;f.r+=dt*2;if(g.im&&!f.pw&&!f.roca&&f.y>120)f.x+=(g.x-f.x)*Math.min(1,dt*4.5);
    if(touches(f,g.x,566,f.roca?.82:g.w)){if(f.roca){g.t-=2;sfx('malo');pop(f.x,500,'-2 s')}else if(f.pw){pop(f.x,500,PW[f.pw][1]);if(f.pw=='iman')g.im=6;else if(f.pw=='grande')g.big=7;else g.t+=5}else win(f,f.x,510);g.it.splice(k,1)}else if(f.y>690)g.it.splice(k,1)}},
  draw(g){lluvia(26);ground();if(g.tor){const q=g.tor;if(!q.z){c.globalAlpha=.25+.25*sin(T*24);blob(()=>c.rect(q.x-34,60,68,540),'#ffe28a');c.globalAlpha=1}else relampago(q.x,60,596,clamp((2.1-q.t)*4,0,1));nubarron(q.x,46,.95)}for(const f of g.it){if(f.pw){power(f.pw,f.x,f.y);continue}if(f.roca){at(f.x,f.y,f.r,()=>form(()=>{c.moveTo(-26,-8);c.lineTo(-8,-26);c.lineTo(18,-20);c.lineTo(27,4);c.lineTo(10,24);c.lineTo(-18,20);c.closePath()},'#8b87a8',()=>blob(()=>{c.moveTo(4,-30);c.lineTo(34,-10);c.lineTo(20,40);c.lineTo(-4,20)},'#6d6a8c')));continue}if(f.i==5)blob(()=>el(f.x,f.y,42+sin(T*8)*4,42+sin(T*8)*4),'#fff3b0aa');food(f.i,f.x,f.y,58,f.r)}if(g.im)for(let i=0;i<3;i++){const q=(T*1.4+i/3)%1;c.globalAlpha=q;line(()=>el(g.x,520,230*(1-q),150*(1-q)),4,'#ff6f83');c.globalAlpha=1}at(g.x,566,g.at?sin(T*40)*.05:0,()=>basket(0,0),g.w,1);if(g.at)for(let i=0;i<3;i++)estrella(g.x+Math.cos(T*6+i*2)*44,500+sin(T*6+i*2)*10,9,'#ffd84a',T*4)},
  move(g,x){if(g.at)return;const l=V.w/2-68*g.w;g.x=clamp(x,-l,l)}},

 burbujas:{t:25,
  init(g){g.it=[];g.sp=0;g.co=0;g.ct=0;g.or=6;g.nu=[];g.ns=5;pose()},
  step(g,dt){if((g.ct-=dt)<0)g.co=0;if((g.or-=dt)<0){g.or=8+R()*4;g.it.push({oro:3,i:4,r:50,x:(R()*2-1)*(V.w/2-60),y:700,v:95,o:R()*6})}if((g.sp-=dt)<0){g.sp=.6+R()*.3;const q=R()<.25?null:take(),bad=!q,i=bad?-1:q.i;g.it.push({i,k:q?.k,r:bad?38:46-nivel(i)*3,x:(R()*2-1)*(V.w/2-55),y:690,v:105+R()*60+nivel(i)*16,o:R()*6})}
   const z=pwTick(g,dt,['rayo','reloj']);if(z)g.it.push({pw:z,i:-1,r:36,x:(R()*2-1)*(V.w/2-55),y:690,v:150,o:R()*6});
   if((g.ns-=dt)<0&&g.nu.length<2){g.ns=5;const d=R()<.5?-1:1;g.nu.push({x:-d*(V.w/2+90),y:150+R()*300,v:d*(45+R()*35)})}for(const n of g.nu)n.x+=n.v*dt;g.nu=g.nu.filter(n=>Math.abs(n.x)<V.w/2+130);const vi=sin(T*.7)*34;
   for(let k=g.it.length;k--;){const b=g.it[k];b.y-=b.v*dt;b.x=clamp(b.x+vi*dt,45-V.w/2,V.w/2-45);if(b.y<-60)g.it.splice(k,1)}},
  draw(g){const vx=sin(T*.7);line(()=>{for(let i=0;i<7;i++){const q=(T*.35*Math.sign(vx)+azar(i)+9)%1,x=(q-.5)*V.vw*1.2,y=60+azar(i+4)*480;c.moveTo(x,y);c.quadraticCurveTo(x+30,y-8,x+64,y)}},3,`rgba(255,255,255,${Math.abs(vx)*.5})`);for(const b of g.it){const x=b.x+sin(T*2+b.o)*10,r=b.r;if(b.pw){power(b.pw,x,b.y);continue}if(b.oro){blob(()=>el(x,b.y,r+12+sin(T*6)*4,r+12+sin(T*6)*4),'#fff3b088');form(()=>el(x,b.y,r,r),'#ffd15c',()=>{blob(()=>el(x+14,b.y+16,r,r),'#f0a92e');blob(()=>el(x-18,b.y-20,14,9,-.6),'#fff')});estrella(x,b.y,22,'#fff',T);txt(b.oro,x,b.y+9,26);continue}
   if(b.i<0){for(let i=0;i<9;i++)at(x,b.y,i*PI/4.5+T,()=>blob(()=>{c.moveTo(-9,-r+4);c.lineTo(0,-r-13);c.lineTo(9,-r+4)},C.bs));form(()=>el(x,b.y,r,r),C.bk);line(()=>{c.moveTo(x-16,b.y-10);c.lineTo(x-5,b.y-4);c.moveTo(x+16,b.y-10);c.lineTo(x+5,b.y-4);c.moveTo(x-10,b.y+14);c.quadraticCurveTo(x,b.y+5,x+10,b.y+14)},4,'#fff')}
   else{blob(()=>el(x,b.y,r,r),'#ffffffcc');blob(()=>el(x,b.y,r*.9,r*.9),'#d9d5ff88');food(b.i,x,b.y,r*1.42,sin(T*2+b.o)*.1);line(()=>el(x,b.y,r,r),3,'#7b78d8');blob(()=>el(x-r*.45,b.y-r*.5,r*.26,r*.15,-.6),'#fff')}}for(const n of g.nu)nubarron(n.x,n.y+sin(T*2+n.v)*5,1.35,'#c9cbe6')},
  tap(g,x,y){const n=g.nu.findIndex(n=>Math.abs(n.x-x)<100&&Math.abs(n.y-y)<44);if(n>=0){sfx('aletear');pop(g.nu[n].x,g.nu[n].y,'¡Fuera!',10);return void g.nu.splice(n,1)}let best=-1,bd=1e9;g.it.forEach((b,k)=>{const d=Math.hypot(b.x+sin(T*2+b.o)*10-x,b.y-y);if(d<b.r+12&&d<bd){bd=d;best=k}});
   if(best<0)return;if(g.it[best].oro>1){const b=g.it[best];b.oro--;b.r-=6;b.y+=26;sfx('rebote');return pop(b.x,b.y,'',8)}const b=g.it.splice(best,1)[0];if(b.oro){prize(3,b.x,b.y);return pop(b.x,b.y-40,'¡Burbuja dorada!',14)}if(b.pw){pop(b.x,b.y,PW[b.pw][1]);if(b.pw=='reloj')g.t+=5;else g.it=g.it.filter(q=>{if(q.pw||q.y>640)return true;if(q.oro)prize(3,q.x,q.y);else if(q.i>=0)win(q,q.x,q.y);else pop(q.x,q.y,'');return false});return}if(b.i<0){g.t-=3;sfx('malo');g.co=0;pop(b.x,b.y,'-3 s')}else{win(b,b.x,b.y);g.ct=1.8;if(++g.co%5==0){prize(1);pop(b.x,b.y-44,`¡Combo de ${g.co}! +1`,12)}}}},

 vuelo:{t:60,free:1,marca:g=>g.ok+(g.ok==1?' columna':' columnas'),punto:g=>g.ok,
  init(g){pose();g.y=280;g.vy=-250;g.it=[];g.pi=[];g.sp=1;g.f=0;g.n=0;g.sh=1;g.inv=0;g.pw=7;g.im=0;g.ok=0;g.av=[];g.as=8;g.e=0},
  step(g,dt){g.e+=dt;const s=Math.min(440,185+g.e*1.5),X=-V.w*.24;g.vy+=1250*dt;g.y+=g.vy*dt;g.f=Math.max(0,g.f-dt*3);
   if((g.sp-=dt)<0){g.sp=330/s;g.n++;const gap=Math.max(168,240-g.n*2.4),y=130+R()*(470-gap/2-70),x=V.vw/2+60;g.pi.push({x,y:clamp(y,gap/2+40,560-gap/2),h:gap/2,y0:clamp(y,gap/2+40,560-gap/2),am:g.n>5?Math.min(52,(g.n-5)*9):0,o:R()*6});const q=g.pi[g.pi.length-1];const add=(x,y)=>{const f=take();if(f)g.it.push({...f,x,y})};add(x,q.y+(R()-.5)*60);if(R()<.6)add(x+165,150+R()*300)}
   g.im=Math.max(0,g.im-dt);for(const p of g.pi)if(!p.ok&&p.x<X-50){p.ok=1;if(++g.ok%5==0){prize(2,X,g.y);pop(X+40,g.y-60,`¡${g.ok} columnas! +2`,10)}}
   const z=pwTick(g,dt,g.sh?['iman']:['escudo','iman']);if(z)g.it.push({pw:z,x:V.vw/2+165,y:180+R()*240});g.inv=Math.max(0,g.inv-dt);
   for(const p of g.pi){p.x-=s*dt;if(p.am)p.y=clamp(p.y0+sin(T*1.8+p.o)*p.am,p.h+40,560-p.h)}if((g.as-=dt)<0){g.as=Math.max(1.5,3.2-g.e*.012)+R()*2.4;g.av.push({x:V.vw/2+60,y:clamp(g.y+(R()-.5)*160,70,520),o:R()*6})}for(const a of g.av){a.x-=s*1.45*dt;a.y+=sin(T*4+a.o)*50*dt}g.av=g.av.filter(a=>a.x>-V.vw/2-70);if(g.pi[0]?.x<-V.vw/2-60)g.pi.shift();
   for(let k=g.it.length;k--;){const f=g.it[k];f.x-=s*dt;if(g.im&&!f.pw&&Math.hypot(f.x-X,f.y-g.y)<260){f.x+=(X-f.x)*Math.min(1,dt*6);f.y+=(g.y-f.y)*Math.min(1,dt*6)}if(Math.hypot(f.x-X,f.y-g.y)<62){if(f.pw){if(f.pw=='iman')g.im=7;else g.sh=1;pop(f.x,f.y,PW[f.pw][1])}else win(f,f.x,f.y);g.it.splice(k,1)}else if(f.x<-V.vw/2-50){devuelve(f);g.it.splice(k,1)}}
   const hit=g.av.some(a=>Math.hypot(a.x-X,a.y-g.y)<44)||g.pi.some(p=>{const dx=Math.max(Math.abs(p.x-X)-36,0),dy=Math.max(p.h-Math.abs(g.y-p.y),0);return Math.hypot(dx,dy)<29});
   if(hit&&!g.inv||g.y>572||g.y<-60){if(g.sh){g.sh=0;g.inv=1.8;g.y=clamp(g.y,60,500);g.vy=-420;pop(X,g.y,'¡Te salvó el escudo!')}else finish(g.y>572?'Menki aterrizó de panza.':'¡Choque! Menki está bien.')}},
  draw(g){for(const p of g.pi)for(const s of[-1,1]){const y0=p.y+s*p.h,far=s<0?-20:620;form(()=>c.rect(p.x-32,Math.min(y0,far),64,Math.abs(far-y0)),'#e98573',()=>blob(()=>c.rect(p.x+8,-20,40,680),'#c9606a'));form(()=>c.roundRect(p.x-40,s<0?y0-24:y0,80,24,8),'#ffd9a8')}
   if(g.n>4)lluvia(24,-120);for(const a of g.av)at(a.x,a.y,0,()=>{const w=sin(T*16+a.o);form(()=>{c.moveTo(20,2);c.lineTo(42,-8);c.lineTo(38,10)},'#3a3a6e',0,3);form(()=>el(0,0,27,19),'#4a4a8a',()=>blob(()=>el(-4,10,22,12),'#c9cbe6'),3);form(()=>{c.moveTo(-24,-3);c.lineTo(-44,4);c.lineTo(-23,9)},'#ffb02e',0,3);blob(()=>el(-13,-5,4.5,5),'#fff');blob(()=>el(-15,-5,2.4,3),C.ln);form(()=>{c.moveTo(-8,-4);c.quadraticCurveTo(8,-34*w-6,26,-22*w);c.quadraticCurveTo(18,2,-8,4)},'#5f5fb0',0,3)});
   ground();for(const f of g.it)f.pw?power(f.pw,f.x,f.y):food(f.i,f.x,f.y+sin(T*4+f.x*.02)*4,50,0);
   if(g.im)line(()=>el(-V.w*.24,g.y,80+sin(T*9)*7,80+sin(T*9)*7),3,'#ff6f83');if(g.sh||g.inv&&(T*10|0)%2)line(()=>el(-V.w*.24,g.y,58,52),5,'#3f9d64');
   P.ear=.9-g.f*1.5;carita(-V.w*.24,g.y,clamp(g.vy/1500,-.3,.5),.34)},
  tap(g){sfx('aletear');g.vy=-430;g.f=1}},

 torre:{t:60,free:1,marca:g=>g.st.length-1+(g.st.length==2?' piso':' pisos'),punto:g=>g.st.length-1,
  init(g){g.st=[{x:0,w:Math.min(210,V.w*.55),c:0}];g.a=0;g.cam=0;g.cut=[];pose()},
  step(g,dt){g.a+=dt*Math.min(5.2,1.7+g.st.length*.065);g.cam+=((Math.max(0,g.st.length-8)*34)-g.cam)*Math.min(1,dt*6);for(const q of g.cut){q.vy+=1200*dt;q.y+=q.vy*dt;q.r+=dt*3}g.cut=g.cut.filter(q=>q.y<800)},
  pos:g=>sin(g.a)*Math.min(V.w/2-60,230)+(g.st.length>7?sin(T*2.6)*Math.min(46,(g.st.length-7)*7):0),
  slab(x,y,w,i,r=0){const k=[['#e5a35a','#bd7434'],['#6cb04a','#4a8a33'],['#ffd15c','#e0a52e'],['#a5532c','#7b3a1e'],['#ee5a48','#c23a30']][i%5];at(x,y,r,()=>form(()=>c.roundRect(-w/2,-16,w,32,Math.min(12,w/2)),k[0],()=>blob(()=>c.rect(-w/2,5,w,14),k[1])))},
  draw(g){const Y=i=>575-i*34+g.cam;ground(592+g.cam);g.st.forEach((s,i)=>Y(i)<680&&this.slab(s.x,Y(i),s.w,s.c));for(const q of g.cut)this.slab(q.x,q.y+g.cam,q.w,q.c,q.r);const p=g.st[g.st.length-1];this.slab(this.pos(g),Y(g.st.length)-26,p.w,g.st.length);if(g.st.length>7){lluvia(20,-150);const n=(T*.09)%1;nubarron((n-.5)*(V.vw+300),Y(g.st.length)-34,1.5,'#b9bbd8')}},
  tap(g){const p=g.st[g.st.length-1],n=g.st.length;let x=this.pos(g);const d=x-p.x,y=575-n*34;
   if(Math.abs(d)>=p.w-6){g.cut.push({x,y,w:p.w,c:n,vy:0,r:0});return finish(`Tu torre llegó a ${n-1} ${n==2?'capa':'capas'}.`)}
   if(Math.abs(d)<9){g.per=(g.per||0)+1;const wide=g.per%3==0;g.st.push({x:p.x,w:wide?Math.min(p.w+36,Math.min(210,V.w*.55)):p.w,c:n});if(wide)pop(p.x,y+g.cam-105,'¡Más ancha! +1');prize(wide?2:1,p.x,y+g.cam-30);pop(p.x,y+g.cam-70,'¡Perfecto!',0)}
   else{g.per=0;const w=p.w-Math.abs(d);g.cut.push({x:x+Math.sign(d)*w/2,y,w:Math.abs(d),c:n,vy:0,r:0});g.st.push({x:p.x+d/2,w,c:n});prize(1,p.x,y+g.cam-30)}if(n%5==0){prize(2,p.x,y+g.cam-30);pop(p.x,y+g.cam-140,`¡Piso ${n}! +2`,14)}}},

 pesca:{t:45,
  init(g){g.x=g.tx=0;g.hy=205;g.st=0;g.c=[];g.it=[];g.sp=0;g.im=0;g.inv=0;g.ti=7;pose()},
  step(g,dt){const l=V.w/2-60;g.im=Math.max(0,g.im-dt);g.inv=Math.max(0,g.inv-dt);g.tx=clamp(g.tx+flechas()*520*dt,-l,l);g.x+=(g.tx-g.x)*Math.min(1,dt*7);
   if((g.sp-=dt)<0){g.sp=.5+R()*.3;const d=R()<.5?-1:1,q=R()<.2?null:take(),i=q?q.i:-1;g.it.push({...q,i,x:-d*(V.w/2+50),y:q?clamp(262+nivel(i)*52+R()*110,262,565):300+R()*240,v:d*(55+R()*55+nivel(i)*12),o:R()*6})}
   if((g.ti-=dt)<0){g.ti=6+R()*4;const d=R()<.5?-1:1;g.it.push({tib:1,i:-1,x:-d*(V.w/2+65),y:290+R()*230,v:d*(150+R()*60),o:0})}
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
    if(f.tib){at(f.x,y,0,()=>{form(()=>{c.moveTo(-44,0);c.lineTo(-76,-24+sin(T*12)*5);c.lineTo(-66,0);c.lineTo(-76,20-sin(T*12)*5);c.closePath()},'#7f90b5',0,3);form(()=>{c.moveTo(-6,-20);c.lineTo(-14,-48);c.lineTo(20,-20)},'#7f90b5',0,3);form(()=>{c.moveTo(62,2);c.bezierCurveTo(40,-32,-20,-32,-50,0);c.bezierCurveTo(-20,28,40,28,62,2)},'#8fa2c9',()=>blob(()=>el(6,20,60,15),'#f4f6ff'),3.4);line(()=>{c.moveTo(54,8);for(let i=0;i<5;i++)c.lineTo(48-i*6,i%2?8:14)},3);blob(()=>el(34,-6,4.5,5.5),C.ln);line(()=>{c.moveTo(24,-17);c.lineTo(40,-12)},4)},f.v<0?-1:1,1);continue}
    if(f.i<0){for(let i=-1;i<2;i++)line(()=>{c.moveTo(f.x+i*13,y+6);c.quadraticCurveTo(f.x+i*13+sin(T*5+i)*9,y+22,f.x+i*13,y+40)},5,'#c2417c');form(()=>{c.moveTo(f.x-30,y+8);c.bezierCurveTo(f.x-30,y-38,f.x+30,y-38,f.x+30,y+8);c.quadraticCurveTo(f.x,y+18,f.x-30,y+8)},'#ff8fc0');for(const s of[-1,1])blob(()=>el(f.x+s*9,y-6,3.5,4.5),C.ln);continue}
    if(RARA(f.i))blob(()=>el(f.x,y,40+sin(T*8)*4,40+sin(T*8)*4),'#fff3b0aa');const s=Math.sign(f.v);form(()=>{c.moveTo(f.x-s*20,y);c.lineTo(f.x-s*42,y-14+sin(T*10)*4);c.lineTo(f.x-s*42,y+14+sin(T*10)*4);c.closePath()},'#fff3df',0,3);food(f.i,f.x,y,50,0)}
   line(()=>{c.moveTo(g.x+46,128);c.lineTo(g.x+46,140);c.quadraticCurveTo(g.x+46,170,g.x,200);c.lineTo(g.x,g.hy-12)},2.6,'#fff');if(g.im)line(()=>el(g.x,g.hy,85+sin(T*9)*7,85+sin(T*9)*7),3,'#ff6f83');line(()=>{c.moveTo(g.x,g.hy-14);c.lineTo(g.x,g.hy+4);c.arc(g.x-9,g.hy+4,9,0,PI*.9)},8);line(()=>{c.moveTo(g.x,g.hy-14);c.lineTo(g.x,g.hy+4);c.arc(g.x-9,g.hy+4,9,0,PI*.9)},4,'#e6ebf7');g.c.forEach((i,k)=>food(i,g.x+(k-1)*24,g.hy+16,40,(k-1)*.3));
   at(g.x,176+sin(T*2)*3,sin(T*1.6)*.03,()=>{carita(-14,-62,0,.36);line(()=>{c.moveTo(18,-20);c.lineTo(46,-50)},7);line(()=>{c.moveTo(18,-20);c.lineTo(46,-50)},3,'#c98a4b');form(()=>{c.moveTo(-72,-26);c.lineTo(72,-26);c.quadraticCurveTo(58,20,34,20);c.lineTo(-34,20);c.quadraticCurveTo(-58,20,-72,-26)},'#e2604a',()=>blob(()=>c.rect(-90,-8,180,11),'#fff3df'))})},
  move(g,x){g.tx=clamp(x,60-V.w/2,V.w/2-60)},tap(g){if(!g.st){g.st=1;sfx('lanzar')}}},

 galletas:{t:75,
  init(g){g.x=0;g.v=3;g.w=1;g.big=0;g.esc=0;g.pa=[];g.bo=[this.bola(g)];g.cu={x:0,y:350,w:104,v:75};pose();this.muro(g)},
  bola:g=>({x:g.x,y:556,vx:0,vy:0,p:.8}),
  muro(g){const n=clamp(V.w/84|0,4,8),a=(V.w-16)/n;g.br=[];for(let r=0;r<5;r++)for(let k=0;k<n;k++)g.br.push({x:-V.w/2+8+a*(k+.5),y:78+r*42,w:a-8,h:34,v:R()<.22?2:1,m:0,c:r})},
  step(g,dt){g.big=Math.max(0,g.big-dt);g.w+=((g.big?1.6:1)-g.w)*Math.min(1,dt*8);const h=58*g.w,l=V.w/2-h;g.x=clamp(g.x+flechas()*640*dt,-l,l);const S=Math.min(560,390+(75-g.t)*3);
   for(const f of g.pa){f.y+=190*dt;if(Math.abs(f.x-g.x)<h+24&&Math.abs(f.y-580)<30){f.y=999;pop(f.x,540,PW[f.pw][1]);if(f.pw=='grande')g.big=10;if(f.pw=='reloj')g.t+=5;if(f.pw=='escudo')g.esc=1;if(f.pw=='doble')for(const s of[-1,1])g.bo.push({x:g.x,y:550,vx:s*S*.5,vy:-S*.86,p:0})}}g.pa=g.pa.filter(f=>f.y<680);{const q=g.cu,m=V.w/2-q.w/2;q.x+=q.v*dt;if(Math.abs(q.x)>m){q.x=clamp(q.x,-m,m);q.v*=-1}}
   for(const b of g.bo){if(b.p>0){b.p-=dt;b.x=g.x;if(b.p<=0){b.vx=S*.35;b.vy=-S*.93}continue}
    const q=S/Math.hypot(b.vx,b.vy);b.vx*=q;b.vy*=q;b.x+=b.vx*dt;b.y+=b.vy*dt;const B=V.w/2-13;if(Math.abs(b.x)>B){b.x=clamp(b.x,-B,B);b.vx*=-1}if(b.y<15){b.y=15;b.vy=Math.abs(b.vy)}
    if(b.vy>0&&b.y>556&&b.y<592&&Math.abs(b.x-g.x)<h+12){const a=clamp((b.x-g.x)/h,-1,1)*1.05;b.vx=sin(a)*S;b.vy=-Math.cos(a)*S;b.y=556;sfx('rebote')}
    if(g.esc&&b.y>612){g.esc=0;b.y=606;b.vy=-Math.abs(b.vy);pop(b.x,590,'¡Te salvó el escudo!')}
    {const q=g.cu,dx=b.x-clamp(b.x,q.x-q.w/2,q.x+q.w/2),dy=b.y-clamp(b.y,q.y-9,q.y+9);if(dx*dx+dy*dy<169){if(Math.abs(dx)>Math.abs(dy)){b.vx=Math.abs(b.vx)*Math.sign(dx);b.x+=Math.sign(dx)*4}else{const s=Math.sign(dy)||(b.vy>0?-1:1);b.vy=Math.abs(b.vy)*s;b.y=q.y+s*23}sfx('rebote')}}
    for(const k of g.br){const dx=b.x-clamp(b.x,k.x-k.w/2,k.x+k.w/2),dy=b.y-clamp(b.y,k.y-k.h/2,k.y+k.h/2);if(dx*dx+dy*dy>13*13)continue;
     if(Math.abs(dx)>Math.abs(dy))b.vx=Math.abs(b.vx)*(Math.sign(dx)||1);else b.vy=Math.abs(b.vy)*(Math.sign(dy)||(b.vy>0?-1:1));
     if(k.v>1){k.v=1;k.m=1;sfx('rebote');pop(k.x,k.y,'',4)}else{k.v=0;prize(k.m?2:1,k.x,k.y);if(R()<.13&&g.pa.length<2)g.pa.push({x:k.x,y:k.y,pw:['grande','reloj','escudo','doble'][R()*4|0]})}break}
    g.br=g.br.filter(k=>k.v)}
   if(!g.br.length){pop(0,300,'¡Bandeja nueva! +3');prize(3);this.muro(g);g.bo=[this.bola(g)]}
   g.bo=g.bo.filter(b=>b.y<670);if(!g.bo.length){sfx('malo');if(--g.v<1)return finish('Se cayeron todas las bolas.');g.bo=[this.bola(g)]}},
  draw(g){at(g.cu.x,g.cu.y,0,()=>{form(()=>c.roundRect(-52,-6,80,12,6),'#c9d3ea',0,3);form(()=>el(34,0,21,14),'#c9d3ea',()=>blob(()=>el(38,3,15,9),'#96a4c8'),3)});for(const k of g.br)at(k.x,k.y,0,()=>{form(()=>c.roundRect(-k.w/2,-k.h/2,k.w,k.h,11),k.m?'#c98a4b':['#f2b56b','#ffd08a','#ff9db8','#b9dd8c','#a9d8f2'][k.c],()=>{blob(()=>c.rect(-k.w/2,k.h/2-9,k.w,9),'#8a4a2a44');if(k.v>1)blob(()=>{c.moveTo(-60,-20);c.lineTo(60,-20);c.lineTo(60,3);for(let i=3;i>-4;i--)c.quadraticCurveTo(i*16+8,i%2?15:9,i*16,3);c.lineTo(-60,-20)},'#6b3a24');for(let i=0;i<4;i++)blob(()=>el((azar(k.x+i)-.5)*k.w*.76,(azar(k.y+i*3)-.5)*18,3,3),k.v>1?'#ff9db8':'#6b3a24')},3);if(k.m)line(()=>{c.moveTo(-8,-17);c.lineTo(2,-4);c.lineTo(-5,4);c.lineTo(6,17)},3)});
   if(g.esc)line(()=>{c.moveTo(-V.w/2,616);c.lineTo(V.w/2,616)},6,'#3f9d64');for(const f of g.pa)power(f.pw,f.x,f.y);
   at(g.x,580,0,()=>{form(()=>c.roundRect(-58,-13,116,26,13),'#8094e6',()=>blob(()=>c.rect(-60,3,120,14),'#6072c9'));for(const s of[-1,1])form(()=>c.roundRect(s*47-11,-13,22,26,10),'#fff3df',0,3)},g.w,1);
   for(const b of g.bo)form(()=>el(b.x,b.y,13,13),'#ff6b57',()=>blob(()=>el(b.x-4,b.y-5,4,3),'#fff'),3);
   for(let i=0;i<g.v;i++)at(-V.w/2+24+i*30,32,0,()=>form(()=>{c.moveTo(0,9);c.bezierCurveTo(-18,-4,-9,-15,0,-6);c.bezierCurveTo(9,-15,18,-4,0,9)},'#f0506e',0,2.6),1.2)},
  move(g,x){const l=V.w/2-58*g.w;g.x=clamp(x,-l,l)}},

 nubes:{t:60,free:1,marca:g=>Math.max(0,Math.round(-g.cam/10))+' m',punto:g=>Math.max(0,Math.round(-g.cam/10)),
  init(g){g.x=g.tx=0;g.y=520;g.vy=-780;g.cam=0;g.pl=[{x:0,y:580,k:0,w:90,o:0}];g.it=[];g.top=580;g.sh=1;g.im=0;g.max=0;g.ma=[];g.inv=0;pose()},
  step(g,dt){const L=V.w/2;g.im=Math.max(0,g.im-dt);g.tx=clamp(g.tx+flechas()*560*dt,30-L,L-30);g.x+=(g.tx-g.x)*Math.min(1,dt*9);const y0=g.y;g.vy+=1350*dt;g.y+=g.vy*dt;
   while(g.top>g.cam-120){const alto=-g.top/100,ant=g.pl[g.pl.length-1]?.x??0;g.top-=88+R()*Math.min(62,24+alto*.9);const k=R()<.12?2:R()<Math.min(.3,alto*.008)?1:R()<.22?3:0,x=clamp(ant+(R()*2-1)*Math.min(V.w*.6,300),60-L,L-60);g.pl.push({x,y:g.top,k,w:78,o:R()*6});
    if(R()<.62){const f=take();if(f)g.it.push({...f,x:clamp(x+(R()-.5)*90,40-L,L-40),y:g.top-52-R()*30})}if(!g.pwy||g.top<g.pwy){if(g.pwy)g.it.push({pw:R()<.45?'iman':'escudo',x,y:g.top-60});g.pwy=g.top-1700}
    if(alto>7&&R()<Math.min(.3,.08+alto*.0022))g.ma.push({x:clamp(x>0?x-150-R()*80:x+150+R()*80,60-L,L-60),y:g.top-60,o:R()*6})}
   g.inv=Math.max(0,g.inv-dt);for(const n of g.ma){n.x=clamp(n.x+sin(T*.9+n.o)*45*dt,60-L,L-60);if(!g.inv&&Math.abs(n.x-g.x)<66&&Math.abs(n.y-g.y)<42){g.inv=1.4;sfx('malo');if(g.sh){g.sh=0;pop(g.x,g.y-g.cam-40,'¡Adiós escudo!')}else{g.vy=Math.max(g.vy,240);pop(g.x,g.y-g.cam-40,'¡Te tiró la tormenta!')}}}g.ma=g.ma.filter(n=>n.y<g.cam+720);
   for(const p of g.pl){if(p.k==3)p.x=clamp(p.x+sin(T*1.6+p.o)*70*dt,60-L,L-60);if(g.vy>0&&!p.f&&y0+34<=p.y+6&&g.y+34>=p.y-6&&Math.abs(g.x-p.x)<p.w/2+20){g.y=p.y-34;g.vy=p.k==2?-1250:-780;p.t=T;sfx('aletear');if(p.k==1)p.f=1}}
   for(let k=g.it.length;k--;){const f=g.it[k],d=Math.hypot(f.x-g.x,f.y-g.y);if(g.im&&!f.pw&&d<240){f.x+=(g.x-f.x)*Math.min(1,dt*6);f.y+=(g.y-f.y)*Math.min(1,dt*6)}
    if(d<58){if(f.pw){pop(f.x,f.y-g.cam,PW[f.pw][1]);if(f.pw=='escudo')g.sh=1;else g.im=8}else win(f,f.x,f.y-g.cam);g.it.splice(k,1)}else if(f.y>g.cam+700){devuelve(f);g.it.splice(k,1)}}
   g.cam=Math.min(g.cam,g.y-290);g.pl=g.pl.filter(p=>p.y<g.cam+690&&!(p.f&&T-p.t>.35));const m=Math.floor(-g.cam/1000);if(m>g.max){g.max=m;prize(2,0,250);pop(0,210,`¡${m*100} metros!`,0)}
   if(g.y-g.cam>680){if(g.sh){g.sh=0;g.y=g.cam+640;g.vy=-1300;pop(g.x,560,'¡Te salvó el escudo!')}else finish(`Subiste ${Math.max(0,Math.round(-g.cam/10))} metros.`)}},
  draw(g){for(let i=0;i<9;i++){const y=((i*97-g.cam*.25)%720+720)%720-40;c.globalAlpha=.5;estrella(-V.vw/2+azar(i)*V.vw,y,6+i%3*3,'#fff',T*.4+i);c.globalAlpha=1}
   for(const p of g.pl){const y=p.y-g.cam,q=p.t&&T-p.t<.25?1-(T-p.t)/.25:0,f=['#fff','#c9cbdc','#ffe28a','#cdeeff'][p.k];c.globalAlpha=p.f?1-(T-p.t)/.35:1;at(p.x,y+q*9,0,()=>{form(()=>{c.moveTo(-42,12);c.bezierCurveTo(-62,10,-56,-14,-36,-11);c.bezierCurveTo(-28,-28,-4,-26,2,-14);c.bezierCurveTo(14,-28,36,-22,36,-9);c.bezierCurveTo(58,-12,60,10,42,12);c.closePath()},f,()=>blob(()=>el(0,16,60,10),'#29235a18'),3);if(p.k==2)line(()=>{c.moveTo(-10,-2);c.lineTo(0,-11);c.lineTo(10,-2)},4,'#c78322')},1+q*.15,1-q*.25);c.globalAlpha=1}
   for(const f of g.it){const y=f.y-g.cam;if(f.pw)power(f.pw,f.x,y);else{if(RARA(f.i))blob(()=>el(f.x,y,36+sin(T*8)*4,36+sin(T*8)*4),'#fff3b0');food(f.i,f.x,y+sin(T*3+f.x)*3,46,0)}}
   for(const n of g.ma){const y=n.y-g.cam;if((T*1.3+n.o)%1.6<.18)relampago(n.x,y+14,y+66);nubarron(n.x,y,.86)}
   if(g.im)line(()=>el(g.x,g.y-g.cam,70+sin(T*9)*6,70+sin(T*9)*6),3,'#ff6f83');if(g.sh)line(()=>el(g.x,g.y-g.cam-4,50,46),4,'#3f9d64aa');P.ear=g.vy<0?.9:.1;if(!g.inv||(T*12|0)%2)carita(g.x,g.y-g.cam,clamp((g.tx-g.x)/400,-.3,.3),.33)},
  move(g,x){g.tx=clamp(x,30-V.w/2,V.w/2-30)}},

 memoria:{t:60,dom:1,free:1,marca:g=>`Nivel ${g.me+1}, ${g.vid} ${g.vid==1?'vida':'vidas'}`,punto:g=>g.me+1,
  init(g){g.ra=0;g.me=0;this.mesa(g)},
  mesa(g){const N=g.me<2?6:g.me<5?8:10,seis=FOODS.map((_,i)=>[R(),i]).sort((a,b)=>a[0]-b[0]).slice(0,N).map(x=>x[1]),d=[...seis,...seis];g.mal=0;g.N=N;g.vid=Math.max(4,N+2-(g.me/3|0));for(let i=N*2-1;i;i--){const j=R()*(i+1)|0;[d[i],d[j]]=[d[j],d[i]]}g.open=[];g.ok=0;
   $('board').className='mem c'+N*2;$('board').innerHTML=d.map((_,i)=>`<button aria-label="Carta ${i+1}"><span></span></button>`).join('');
   g.peek=()=>{const B=[...$('board').children];g.lock=1;B.forEach((b,i)=>{b.classList.add('up');b.firstChild.innerHTML=FOODS[d[i]].svg});setTimeout(()=>{g.lock=0;B.forEach(b=>{b.classList.remove('up');b.firstChild.innerHTML=''})},Math.max(1000,1200+N*70-g.me*60))};
   [...$('board').children].forEach((b,i)=>b.onclick=()=>{if(cur!==g||!g.on||g.lock||b.classList.contains('up'))return;b.classList.add('up');b.firstChild.innerHTML=FOODS[d[i]].svg;b.setAttribute('aria-label',FOODS[d[i]].n);g.open.push([b,d[i],i]);
    if(g.open.length<2)return;const[p,q]=g.open;g.open=[];
    if(p[1]==q[1]){p[0].classList.add('ok');b.classList.add('ok');prize(++g.ra>1?3:2);if(++g.ok==g.N){prize(3);g.me++;g.lock=1;sfx('poder');setTimeout(()=>{if(cur===g&&g.on){this.mesa(g);g.peek()}},700)}}
    else{g.ra=0;g.lock=1;g.vid--;if(g.vid<1){sfx('malo');setTimeout(()=>cur===g&&finish(`Llegaste al nivel ${g.me+1}.`),700);return}setTimeout(()=>{g.lock=0;if(g.me&&++g.mal%3==0)setTimeout(()=>{const B=[...$('board').children],l=B.map((b,i)=>i).filter(i=>!B[i].classList.contains('up'));if(cur!==g||!g.on||l.length<4)return;const a=l.splice(R()*l.length|0,1)[0],z=l[R()*l.length|0];[d[a],d[z]]=[d[z],d[a]];sfx('aletear');for(const i of[a,z]){B[i].classList.add('cambia');setTimeout(()=>B[i].classList.remove('cambia'),900)}},60);for(const z of[p,q]){z[0].classList.remove('up');z[0].firstChild.innerHTML='';z[0].setAttribute('aria-label',`Carta ${z[2]+1}`)}},650)}})},begin(g){g.peek()}},

 receta:{t:99,dom:1,free:1,
  init(g){g.q=[];g.life=1;$('board').className='rec';$('board').innerHTML=`<p id="rl" role="status"></p>`+[0,1,2,3].map(i=>`<button aria-label="${FOODS[i].n}">${FOODS[i].svg}</button>`).join('');
   g.b=[...$('board').querySelectorAll('button')];const lit=(i,ms)=>{g.b[i].classList.add('lit');setTimeout(()=>g.b[i].classList.remove('lit'),ms)};
   g.next=again=>{if(cur!==g||!g.on)return;if(again!==true)g.q.push(R()*4|0);g.i=0;g.lock=1;if(g.q.length>3)g.b.forEach(b=>b.style.order=1+(R()*9|0));$('rl').textContent=`Ronda ${g.q.length}: observa`;const v=Math.max(330,620-g.q.length*30);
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
const pintaJuegos=()=>$('games').innerHTML=LIST.map(([id,n,d,bg,s])=>`<button data-g="${id}"><svg viewBox="0 0 200 114" preserveAspectRatio="xMidYMid slice" style="background:${bg}" aria-hidden="true">${s}</svg><b>${n}</b><small>${d}</small><em></em></button>`).join('');
$('games').onclick=e=>{const b=e.target.closest('[data-g]');if(b)openGame(b.dataset.g)};
$('won').innerHTML=ORDEN.map(i=>[FOODS[i],i]).map(([f,i])=>`<li title="${f.n}">${f.svg}<b id="w${i}">0</b></li>`).join('');

vivo($('cmenki'),t=>me&&verEntero(t,me.puesto,260,240));
function openGame(id){
 const g=G[id];cur=Object.assign(Object.create(null),{id,g,t:g.t,on:false,won:FOODS.map(()=>0),got:[],lote:[],tope:0,sacadas:0});fx=[];
 repinta();$('go2').hidden=true;$('arena').hidden=false;$('arena').dataset.t=id;document.body.classList.add('playing');$('gname').textContent=LIST.find(l=>l[0]==id)[1];
 gcv.hidden=!!g.dom;$('board').hidden=!g.dom;$('board').innerHTML='';FOODS.forEach((_,i)=>{$('w'+i).textContent=0;$('w'+i).parentNode.classList.remove('has')});
 $('clock').textContent=g.free?'':g.t+' s';$('clock').classList.toggle('texto',!!g.marca);entraJuego();g.init(cur);const me0=cur;card(LIST.find(l=>l[0]==id)[1],$('plays').textContent,'Empezar',async()=>{if($('go').disabled)return;$('go').disabled=true;const r=await call('jugar',{p_juego:id},true);$('go').disabled=false;if(cur!==me0)return;
  if(!r)return void($('ct').textContent='No se pudo empezar. Revisa tu internet e inténtalo otra vez.');
  Object.assign(cur,{partida:r.partida,lote:r.lote,tope:r.tope});cur.on=true;$('card').hidden=true;document.activeElement?.blur();g.begin?.(cur)},COMO[id]);
 if(!g.dom)drawGame()}
function card(h,t,b,f,l){$('ch').textContent=h;pasos($('cc'),l);$('card').scrollTop=0;$('ct').textContent=t;$('go').textContent=b;$('go').onclick=f;$('cx').textContent='';$('card').hidden=false;$('go').focus({preventScroll:true})}
const listWon=w=>w.map((n,i)=>n?`${n} ${FOODS[i].n}`:'').filter(Boolean).join(', ');
function finish(msg='¡Se acabó el tiempo!'){if(!cur||!cur.on)return;cur.on=false;sfx('fin');const g=cur,l=listWon(g.won),re=miRecord(g);card(msg+re,l?`Guardando: ${l}...`:'Esta vez no ganaste comida. ¡Inténtalo otra vez!','Jugar otra vez',()=>openGame(g.id));g.g.alFin?.(g);
 if(l)claim({p_partida:g.partida,p_tomadas:g.got}).then(ok=>{if(cur===g)$('ct').textContent=ok?`Ya está en tu mochila: ${l}.${ok.extra?` Además ganaste ${ok.extra} ${ok.extra==1?'moneda':'monedas'}${ok.bono?', con 5 de regalo por ser tu primera vez hoy en este juego':''}.`:''}`:`Ganaste ${l}. No hay internet: se guardará cuando vuelvas a entrar.`})}
/* en los juegos sin tiempo se guarda en este teléfono hasta dónde se llegó */
function miRecord(g){if(!g.g.punto)return'';const n=g.g.punto(g),k='menki-rec-'+g.id,a=+(ls.get(k)||0);if(n>a)ls.set(k,n);return n>a&&n>0?(a?` ¡Nuevo récord tuyo: ${n}!`:` Tu primer récord: ${n}.`):a?` Tu récord: ${a}.`:''}
function closeGame(){const g=cur;cur=null;if(g?.on&&g.got.length&&token)claim({p_partida:g.partida,p_tomadas:g.got});$('arena').hidden=true;document.body.classList.remove('playing');ui()}
$('quit').onclick=closeGame;
function stepGame(dt){const g=cur;g.t-=g.g.free?0:dt;if(!g.g.dom){
  for(let r=dt;r>0&&cur===g&&g.on;r-=.017)g.g.step(g,Math.min(r,.017)); // pasos cortos: nada atraviesa la canasta aunque el móvil vaya lento
  for(let i=fx.length;i--;){const p=fx[i];p.l+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.l>p.m)fx.splice(i,1)}}
 if(!g.g.free){const s=Math.max(0,Math.ceil(g.t))+' s';if($('clock').textContent!=s)$('clock').textContent=s}else if(g.g.marca){const s=g.g.marca(g);if($('clock').textContent!=s)$('clock').textContent=s}
 if(g.t<=0)finish()}
function drawGame(){c=gctx;c.setTransform(V.d*V.k,0,0,V.d*V.k,V.vw/2*V.k*V.d,0);c.clearRect(-V.vw,-50,V.vw*2,760);c.lineJoin=c.lineCap='round';cur.g.draw(cur);
 for(const p of fx){c.globalAlpha=clamp((p.m-p.l)*4,0,1);if(p.t)txt(p.t,p.x,p.y,26);else blob(()=>el(p.x,p.y,p.r,p.r),'#fff3b8')}c.globalAlpha=1;if(ED)pintaEditor();c=mctx}
/* con la pantalla acostada por ajustes, el dedo también se gira */
const gp=e=>{const b=gcv.getBoundingClientRect();return $('arena').classList.contains('girada')?[(e.clientY-b.top)/V.k-V.vw/2,(b.right-e.clientX)/V.k]:[(e.clientX-b.left)/V.k-V.vw/2,(e.clientY-b.top)/V.k]};
gcv.onpointermove=e=>{if(ED)return dedoEditor(e.pointerId,...gp(e),2);if(!cur?.on)return;const[x,y]=gp(e);cur.g.move?.(cur,x);cur.g.dedo?.(cur,e.pointerId,x,y,2)};
for(const n of['pointerup','pointercancel','pointerleave'])gcv.addEventListener(n,e=>{if(ED)return dedoEditor(e.pointerId,0,0,0);if(cur?.on)cur.g.dedo?.(cur,e.pointerId,0,0,0)});
gcv.onpointerdown=e=>{if(ED){e.preventDefault();return dedoEditor(e.pointerId,...gp(e),1)}if(!cur?.on)return;e.preventDefault();const[x,y]=gp(e);cur.g.move?.(cur,x);cur.g.dedo?.(cur,e.pointerId,x,y,1);cur.g.tap?.(cur,x,y)};
addEventListener('keydown',e=>{if(!cur||$('ajustes').open)return;if(ED){if(e.key=='Escape'){e.preventDefault();listoEditor()}return}if(e.key=='Escape')return closeGame();if(!cur.on||cur.g.dom)return;if(cur.g.tecla?.(cur,e.key,1,e.repeat)){e.preventDefault();return}if(/^Arrow(L|R)/.test(e.key)){held[e.key]=1;e.preventDefault()}if((e.key==' '||e.key=='ArrowUp')&&!e.repeat&&cur.id!='burbujas'){e.preventDefault();cur.g.tap?.(cur,0,0)}});
addEventListener('keyup',e=>{held[e.key]=0;if(cur?.on)cur.g.tecla?.(cur,e.key,0)});addEventListener('blur',()=>{held.ArrowLeft=held.ArrowRight=0});

/* ===== aventura.js ===== */
/* Tres minijuegos más: la serpiente, el póker y la jungla (plataformas en pixel). Usan el mismo lote y los mismos premios que los demás. */
/* dibuja al Menki del jugador, con su ropa, en la pose que se le pida */
const actua=(ro,pose,t)=>{const P0={...P},T0=T;T=t;Object.assign(P,POSE,pose);try{conColor(ro,()=>menki({...MIO,scarf:ro?.cuello=='bufanda'},ro||{},.4))}finally{T=T0;Object.assign(P,P0)}};

/* ---------- fila de comida (serpiente) en la jungla: Menki va adelante y cada comida se forma detrás ---------- */
const RUMBO={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0],w:[0,-1],s:[0,1],a:[-1,0],d:[1,0]};
G.serpiente={t:99,free:1,
 init(g){g.n=clamp(V.w/44|0,8,15);g.m=12;g.sh=1;g.ro=[];g.er=[];g.pw=9;g.po=null;g.fi=[];g.co=null;g.inv=0;g.len=0;g.len2=0;g.pa=[];this.centro(g)},
 centro(g){const y=g.m>>1,x=Math.min(3,g.n>>1);g.cu=[[x,y],[x-1,y],[x-2,y]];g.an=null;g.d=[1,0];g.q=[];g.r=-.9;g.fi.length=Math.min(g.fi.length,2);g.ro=g.ro.filter(([a,b])=>b!=y);if(!g.co)this.pon(g)},
 libre(g){for(let i=0;i<200;i++){const p=[R()*g.n|0,R()*g.m|0];if(![...g.cu,...g.ro,g.co?.p,g.po?.p,...g.er.map(e=>e.p)].some(q=>q&&q[0]==p[0]&&q[1]==p[1])&&Math.hypot(p[0]-g.cu[0][0],p[1]-g.cu[0][1])>2)return p}return null},
 /* cuando el lote se termina siguen saliendo estrellas: la fila puede seguir creciendo para el récord */
 pon(g){const f=g.on?take()||{i:-1}:{i:-2};g.co={f,p:this.libre(g)};if(!g.co.p&&g.on)finish('¡Fila completa! No cabe ni una más.')},
 begin(g){if(g.co?.f.i==-2)g.co.f=take()||{i:-1}},
 gira(g,d){const u=g.q[g.q.length-1]||g.d;if(d&&g.q.length<2&&(d[0]!=-u[0]||d[1]!=-u[1])&&(d[0]!=u[0]||d[1]!=u[1])){g.q.push(d);sfx('rebote')}},
 tecla(g,k,on,rep){const d=RUMBO[k];if(d&&on&&!rep)this.gira(g,d);return!!d},
 dedo(g,id,x,y,on){if(on==1)g.t0=[x,y,0];else if(on==2&&g.t0){const a=x-g.t0[0],b=y-g.t0[1];if(Math.hypot(a,b)>24){this.gira(g,Math.abs(a)>Math.abs(b)?[Math.sign(a),0]:[0,Math.sign(b)]);g.t0=[x,y,1]}}
  /* un toque sin deslizar gira hacia ese lado; se decide al levantar el dedo para no confundirlo con un deslizamiento */
  else if(!on&&g.t0){if(!g.t0[2]){const[u,v]=this.xy(g,g.cu[0]),a=g.t0[0]-u,b=g.t0[1]-v;if(Math.hypot(a,b)>40)this.gira(g,g.d[0]?[0,Math.sign(b)||1]:[Math.sign(a)||1,0])}g.t0=null}},
 lado:g=>Math.min(15,Math.floor(V.w/3/g.n)),
 xy(g,[x,y]){const s=this.lado(g)*3;return[(x-(g.n-1)/2)*s,57+(y+.5)*s,s]},
 choca(g){if(g.inv>0)return true;sfx('malo');if(g.sh){g.sh=0;g.inv=1.5;const[x,y]=this.xy(g,g.cu[0]);pop(x,y,'¡Te salvó el escudo!');this.centro(g);return true}finish(`¡Choque! Tu fila llegó a ${g.len}.`);return true},
 alFin(g){guardaRecord('serpiente',g.len,0,`Fila de ${g.len}.`)},
 vel:g=>Math.max(.095,.19-g.len*.0022)*(g.len2>0?1.55:1),
 step(g,dt){g.inv=Math.max(0,g.inv-dt);g.len2=Math.max(0,g.len2-dt);g.r+=dt;for(let i=g.pa.length;i--;)if((g.pa[i].l-=dt)<0)g.pa.splice(i,1);
  for(const e of g.er)if((e.r+=dt)>(e.k=='murci'?.3:.42)){e.r=0;const n=[e.p[0]+e.d[0],e.p[1]+e.d[1]];e.a=e.p;if(n[0]<0||n[1]<0||n[0]>=g.n||n[1]>=g.m||e.k!='murci'&&g.ro.some(r=>r[0]==n[0]&&r[1]==n[1]))e.d=[-e.d[0],-e.d[1]];else e.p=n;if(!g.inv&&e.p[0]==g.cu[0][0]&&e.p[1]==g.cu[0][1])return this.choca(g)}
  if(!g.po&&(g.pw-=dt)<0){g.pw=11;const p=this.libre(g);if(p)g.po={p,k:g.sh?'reloj':R()<.6?'escudo':'reloj',l:8}}if(g.po&&(g.po.l-=dt)<0)g.po=null;
  const v=this.vel(g);if(g.r<v)return;g.r-=v;if(g.q.length)g.d=g.q.shift();
  const h=[g.cu[0][0]+g.d[0],g.cu[0][1]+g.d[1]],es=p=>p&&p[0]==h[0]&&p[1]==h[1],come=es(g.co?.p);
  if(h[0]<0||h[1]<0||h[0]>=g.n||h[1]>=g.m||g.ro.some(es)||g.er.some(e=>es(e.p))||g.cu.slice(0,come?undefined:-1).some(es)){if(g.inv){this.centro(g);return}return this.choca(g)}
  g.an=g.cu.slice();g.cu.unshift(h);if(!come)g.cu.pop();const[x,y]=this.xy(g,h);
  if(es(g.po?.p)){pop(x,y,g.po.k=='reloj'?'¡Más lento!':PW.escudo[1]);sfx('poder');if(g.po.k=='reloj')g.len2=7;else g.sh=1;g.po=null}
  if(come){const f=g.co.f;g.fi.unshift(f.i);const n=++g.len;if(f.i>=0)win(f,x,y);else{sfx('atrapar',{i:1});pop(x,y,'★')}for(let i=0;i<7;i++)g.pa.push({x:h[0]+R()-.5,y:h[1]+R()-.5,l:.4});
   if(n%4==0&&g.ro.length<14){const p=this.libre(g);if(p)g.ro.push(p)}if(n==9||n==22||n==36){const p=this.libre(g);if(p)g.er.push({k:n==22?'murci':'caracol',p,a:p,d:R()<.5?[1,0]:[0,1],r:0})}if(n%10==0){prize(2,x,y);pop(x,y-40,`¡${n} en fila! +2`,12)}if(n%12==0)pop(0,300,['¡Amanece!','¡Tormenta!','¡Cae la noche!'][n/12%3],10);this.pon(g)}},
 /* todo se dibuja en el mismo lienzo de pixeles que la jungla */
 draw(g){const an=Math.ceil(V.vw/3)+1,s=this.lado(g),z=(g.len/12|0)%3,g0=c;if(pxk.width!=an){pxk.width=an;pxk.height=PXH}
  c=mxc;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,64,66);c.lineJoin=c.lineCap='round';Object.assign(P,POSE,{mouth:g.co?.p&&Math.hypot(g.co.p[0]-g.cu[0][0],g.co.p[1]-g.cu[0][1])<2.3?.8:.2,ear:sin(T*9)*.2,lx:g.d[0]*.8,ly:g.d[1]*.8});carita(32,38,g.d[0]*.12,s/140);{const d=mxc.getImageData(0,0,64,66),p=d.data;for(let i=3;i<p.length;i+=4)p[i]=p[i]>105?255:0;mxc.setTransform(1,0,0,1,0,0);mxc.putImageData(d,0,0)}
  c=pxc;c.setTransform(1,0,0,1,0,0);try{const[A,B,D,E]=[['#7cc65c','#8fd36c','#2f7a34','#4fa03f'],['#5f9a72','#6ba87e','#2c5a4a','#3f7a60'],['#5b4a8c','#66559a','#2a1d4a','#46387a']][z],w=s*g.n,h=s*g.m,x0=Math.round(an/2-w/2),y0=19,X=x=>Math.round(x0+x*s),Y=y=>Math.round(y0+y*s);
   caja(0,0,an,PXH,D);for(let i=0;i<an/9+1;i++)for(const y of[-4,y0-9,y0+h+1,PXH-7])caja(i*9-(y&1?4:0),y+azar(i+y)*4,10,10,i%2?E:D);for(let j=0;j<PXH/9;j++)for(const x of[x0-11,x0+w+1])caja(x,j*9,10,8,j%2?E:D);
   caja(x0-2,y0-2,w+4,h+4,'#221b3a');for(let y=0;y<g.m;y++)for(let x=0;x<g.n;x++){caja(X(x),Y(y),s,s,(x+y)%2?A:B);const k=azar(x*13+y*7+g.n);if(k<.16){caja(X(x)+3+k*30,Y(y)+4,1,4,D);caja(X(x)+5+k*30,Y(y)+5,1,3,D)}else if(k>.93){caja(X(x)+6,Y(y)+6,3,3,z==2?'#ffd1f7':'#fff');caja(X(x)+7,Y(y)+7,1,1,'#ffd84a')}}
   for(const[a,b]of g.ro){const x=X(a),y=Y(b);caja(x+1,y+3,s-2,s-4,'#221b3a');caja(x+3,y+1,s-6,s-2,'#221b3a');caja(x+2,y+4,s-4,s-6,'#9a96b8');caja(x+4,y+2,s-8,s-5,'#b4b0cc');caja(x+s-6,y+s-6,3,2,'#6d6a8c')}
   c.imageSmoothingEnabled=true;if(g.co?.p&&g.co.f.i>-2){const x=X(g.co.p[0])+s/2,y=Y(g.co.p[1])+s/2,q=paso(6)%2;caja(x-s/2+q,y-s/2+q,s-q*2,s-q*2,RARA(g.co.f.i)?'#fff3b0':'#ffffff66');if(g.co.f.i>=0)food(g.co.f.i,x,y-q,s+2,0);else{caja(x-1,y-6,3,13,'#ffd84a');caja(x-6,y-1,13,3,'#ffd84a');caja(x-3,y-3,7,7,'#fff3b0')}}
   if(g.po&&(g.po.l>2||paso(8)%2)){const x=X(g.po.p[0])+(s>>1),y=Y(g.po.p[1])+(s>>1);caja(x-8,y-7,16,15,'#221b3a');caja(x-7,y-6,14,13,PW[g.po.k][0]);if(g.po.k=='escudo')G.jungla.icono('escudo',x,y);else{caja(x-4,y-4,9,9,'#fff');caja(x,y-3,1,4,'#221b3a');caja(x,y,3,1,'#221b3a')}}
   for(const e of g.er){const q=clamp(e.r/(e.k=='murci'?.3:.42),0,1),x=X(e.a[0]+(e.p[0]-e.a[0])*q)+s/2,y=Y(e.a[1]+(e.p[1]-e.a[1])*q)+s;if(e.k=='murci')spr(paso(9)%2?'murci1':'murci2',x,y-3,1.5);else{c.save();if(e.d[0]<0){c.translate(x*2,0);c.scale(-1,1)}spr('caracol',x,y,1.5);c.restore()}}
   /* la fila se desliza de casilla en casilla en vez de saltar */
   if(!g.inv||paso(12)%2){const q=clamp(g.r/this.vel(g),0,1),pos=k=>{const a=g.an?.[k]||g.cu[k],b=g.cu[k];return Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])>1?b:[a[0]+(b[0]-a[0])*q,a[1]+(b[1]-a[1])*q]};
    for(let k=g.cu.length;k-->1;){const[a,b]=pos(k),x=X(a),y=Y(b),i=g.fi[k-1];caja(x+1,y+2,s-2,s-4,'#221b3a');caja(x+2,y+1,s-4,s-2,'#221b3a');caja(x+2,y+2,s-4,s-4,k%2?'#a9b9fa':'#c9d3ff');if(i>=0)food(i,x+s/2,y+s/2-paso(5+k%2)%2,s-1,0);else if(i==-1)caja(x+s/2-2,y+s/2-2,4,4,'#ffd84a')}
    const[a,b]=pos(0),x=X(a)+(s>>1),y=Y(b)+(s>>1);if(g.sh){c.strokeStyle='#d6ffe2';c.lineWidth=2;c.strokeRect(x-s*.75,y-s*.75,s*1.5,s*1.5)}c.drawImage(mxk,x-32,y-38)}
   for(const p of g.pa)caja(X(p.x)+s/2,Y(p.y)+s/2-(.4-p.l)*20,2,2,'#fff3b8');
   if(z==1){c.fillStyle='#cfe6ff77';for(let i=0;i<30;i++){const k=(T*(1.4+azar(i))+azar(i+8))%1;c.fillRect(Math.round((azar(i+3)*1.2-k*.12)*an),Math.round(k*PXH),1,6)}}if(z==2)for(let i=0;i<10;i++)if(sin(T*2+i*2)>0)caja(azar(i)*an+sin(T*.7+i)*14,30+azar(i+3)*150,2,2,'#ffe98a')
  }finally{c=g0}
  c.imageSmoothingEnabled=false;c.drawImage(pxk,-V.vw/2,0,an*3,PXH*3);c.imageSmoothingEnabled=true;txt('Fila: '+g.len,0,36,24);if(g.len2)txt('Lento '+Math.ceil(g.len2),V.vw/2-58,36,18)}};

/* ---------- póker: cinco cartas contra dos rivales que piensan; gana la mejor mano ---------- */
const PALOS=['♠','♥','♦','♣'],MANOS=['Carta alta','Par','Doble par','Tercia','Escalera','Color','Full','Póker','Escalera de color'],PAGA=[2,2,3,4,5,6,8,11,14];
function valeMano(l){const v=l.map(x=>x[0]).sort((a,b)=>b-a),n={};for(const x of v)n[x]=(n[x]||0)+1;const g=Object.entries(n).map(([a,b])=>[b,+a]).sort((a,b)=>b[0]-a[0]||b[1]-a[1]),co=l.every(x=>x[1]==l[0][1]);let e=g.length==5&&v[0]-v[4]==4?v[0]:0;if(v.join()=='14,5,4,3,2')e=5;
 const k=e&&co?8:g[0][0]==4?7:g[0][0]==3&&g[1][0]==2?6:co?5:e?4:g[0][0]==3?3:g[0][0]==2?g[1][0]==2?2:1:0;return[k,...(e?[e]:g.map(x=>x[1]))]}
const compara=(a,b)=>{for(let i=0;i<Math.max(a.length,b.length);i++)if((a[i]||0)!=(b[i]||0))return(a[i]||0)-(b[i]||0);return 0};
/* fuerza de una mano: de 0 a 1, qué parte de las manos posibles le gana */
const numMano=l=>{const m=valeMano(l);let n=0;for(let i=0;i<6;i++)n=n*15+(m[i]||0);return n};
const baraja=()=>{const m=[];for(let v=2;v<15;v++)for(let p=0;p<4;p++)m.push([v,p]);for(let i=51;i;i--){const j=R()*(i+1)|0;[m[i],m[j]]=[m[j],m[i]]}return m};
let ESCALA_M=null;function fuerza(l){if(!ESCALA_M){ESCALA_M=[];for(let i=0;i<260;i++){const m=baraja();for(let k=0;k<50;k+=5)ESCALA_M.push(numMano(m.slice(k,k+5)))}ESCALA_M.sort((a,b)=>a-b)}const n=numMano(l);let a=0,b=ESCALA_M.length;while(a<b){const m=a+b>>1;if(ESCALA_M[m]<n)a=m+1;else b=m}return a/ESCALA_M.length}
/* El rival prueba las 32 formas de quedarse con sus cartas, imagina muchos cambios para cada una y se queda con la mejor. Solo ve sus propias cartas. */
function guarda(l,veces=45){const mz=baraja().filter(x=>!l.some(y=>y[0]==x[0]&&y[1]==x[1]));let mejor=l,mv=-1;for(let b=0;b<32;b++){const k=l.filter((_,i)=>b>>i&1),f=5-k.length;let s=0;const n=f?veces:1;for(let i=0;i<n;i++){const m=k.slice();for(let q=0;q<f;q++){let x;do x=mz[R()*47|0];while(m.includes(x));m.push(x)}s+=fuerza(m)**2}s/=n;if(s>mv){mv=s;mejor=k}}return mejor}
const letraC=v=>({11:'J',12:'Q',13:'K',14:'A'}[v]||v),cartaTxt=([v,p])=>letraC(v)+PALOS[p];
/* dibujo de las cartas: puntos como una baraja de verdad, y Menkis en las figuras */
const PIP=['M0-11C-2-5-11 0-11 5c0 5 7 6 10 2 0 3-1 5-3 6h8c-2-1-3-3-3-6 3 4 10 3 10-2 0-5-9-10-11-16z','M0 12C-16 0-11-11-5-10c3 0 5 3 5 5 0-2 2-5 5-5 6-1 11 10-5 22z','M0-13 10 0 0 13-10 0z','M0-12a5.6 5.6 0 0 1 4.6 8.8A5.6 5.6 0 1 1 2 5.5c0 3 1 6 3 7.5h-10c2-1.500 3-4.500 3-7.500A5.600 5.600 0 1 1-4.600-3.200 5.600 5.600 0 0 1 0-12z'];
const LUGP={2:[[50,34],[50,106]],3:[[50,34],[50,70],[50,106]],4:[[34,34],[66,34],[34,106],[66,106]],5:[[34,34],[66,34],[50,70],[34,106],[66,106]],6:[[34,34],[66,34],[34,70],[66,70],[34,106],[66,106]],7:[[34,34],[66,34],[50,52],[34,70],[66,70],[34,106],[66,106]],8:[[34,34],[66,34],[50,52],[34,70],[66,70],[50,88],[34,106],[66,106]],9:[[34,30],[66,30],[34,57],[66,57],[50,70],[34,83],[66,83],[34,110],[66,110]],10:[[34,30],[66,30],[50,43],[34,57],[66,57],[34,83],[66,83],[50,97],[34,110],[66,110]]};
function cartaSvg([v,p],chica){const f=p==1||p==2?'#d42a3c':'#29235a',pip=(x,y,s,r=0)=>`<path transform="translate(${x} ${y}) rotate(${r}) scale(${s})" d="${PIP[p]}" fill="${f}"/>`,esq=`<text x="14" y="25" text-anchor="middle" font-size="${v==10?20:23}" font-weight="800" fill="${f}">${letraC(v)}</text>`+pip(14,37,.72);
 const cuerpo=chica?`<text x="50" y="66" text-anchor="middle" font-size="62" font-weight="800" fill="${f}">${letraC(v)}</text>`+pip(50,102,2.3)
  :esq+`<g transform="rotate(180 50 70)">${esq}</g>`+(v==14?`<circle cx="50" cy="70" r="33" fill="${f}14"/><circle cx="50" cy="70" r="33" fill="none" stroke="${f}" stroke-width="1.500" stroke-dasharray="2 5" stroke-linecap="round"/>`+pip(50,70,2.4)
  :v>10?`<rect x="24" y="16" width="52" height="108" rx="7" fill="${['#e3e6ff','#ffe3e6','#fff0d0','#dff2e2'][p]}" stroke="${f}" stroke-width="2"/><path d="M24 70 76 70" stroke="${f}" stroke-width="1.500" stroke-dasharray="3 3"/>`+[0,180].map(r=>`<g transform="rotate(${r} 50 70)"><path d="M28 70q2-20 22-20t22 20z" fill="${f}"/><path d="M40 52l10 14 10-14z" fill="#f6c445"/>${cabM(50,44,['#8094e6','#ff9dc0','#f7ac80','#7fd1b2'][p],.68)}${v==13?'<path d="M36 28l-2-13 8 6 8-9 8 9 8-6-2 13z" fill="#f6c445" stroke="#2b2a63" stroke-width="2"/>':v==12?'<path d="M37 28q13-9 26 0l2-9-8 3-7-8-7 8-8-3z" fill="#ff9dc0" stroke="#2b2a63" stroke-width="2"/><circle cx="50" cy="14" r="2.500" fill="#fff" stroke="#2b2a63" stroke-width="1"/>':'<path d="M34 28q16-14 32 0-4-13-16-13T34 28z" fill="#4a3fa3" stroke="#2b2a63" stroke-width="2"/><path d="M62 18q9-9 5-14-8 2-8 12z" fill="#ff6f83" stroke="#2b2a63" stroke-width="1.500"/>'}</g>`).join('')
  :LUGP[v].map(([x,y])=>pip(x,y,.95,y>71?180:0)).join(''));
 return`<svg viewBox="0 0 100 140" aria-hidden="true"><rect width="100" height="140" rx="10" fill="#fffdf8"/>${cuerpo}</svg>`}
const DORSO=(()=>{let r='';for(let y=0;y<7;y++)for(let x=0;x<5;x++)r+=`<path d="M${18+x*16} ${14+y*18.700}l7 9-7 9-7-9z" fill="${(x+y)%2?'#6c5fd0':'#8094e6'}"/>`;return`<svg viewBox="0 0 100 140" aria-hidden="true"><rect width="100" height="140" rx="10" fill="#fffdf8"/><rect x="5" y="5" width="90" height="130" rx="8" fill="#4a3fa3"/>${r}<circle cx="50" cy="70" r="25" fill="#4a3fa3" stroke="#f6c445" stroke-width="3"/><path d="M34 62q-6-15 1-20 9 4 12 12zM66 62q6-15-1-20-9 4-12 12z" fill="#8094e6"/><circle cx="50" cy="72" r="15" fill="#8094e6"/><path d="M39 74q2-9 7-7 3 1 4 4 1-3 4-4 5-2 7 7-2 9-11 9t-11-9z" fill="#fff"/><circle cx="46" cy="72" r="2" fill="#3a2130"/><circle cx="54" cy="72" r="2" fill="#3a2130"/></svg>`})();
/* cada rival juega distinto: va = cuánto necesita para seguir, sube = con cuánta fuerza sube, fa = cuánto se anima a fingir */
const RIVALES=[{n:'Pelusa',ro:{cabeza:'chef',color:'menta',cara:'lentes'},va:.56,sube:.93,fa:.05},{n:'Trueno',ro:{cabeza:'pirata',color:'noche',cara:'parche'},va:.44,sube:.85,fa:.2}];
G.poker={t:99,dom:1,free:1,
 init(g){g.no=6;g.ga=0;g.mu=0;g.fi=0;const b=$('board');b.className='pok';b.innerHTML=`<div class="riv">${RIVALES.map(({n})=>`<div><i></i>${n}<div class="mano"></div><small></small></div>`).join('')}</div><p role="status"></p><div class="mano" id="mimano"></div><div class="two"><button class="main"></button><button></button></div>`;
  g.rv=[...b.querySelectorAll('.riv>div')];g.rv.forEach((d,i)=>{const k=lienzo(130);k.style.cssText='display:block;width:64px;height:64px;margin:0 auto';d.firstChild.replaceWith(vivo(k,t=>verCara(t+i*2,RIVALES[i].ro,130)))});
  g.tx=b.querySelector('p');[g.b1,g.b2]=b.querySelectorAll('.two button');g.mm=$('mimano')},
 begin(g){this.nueva(g)},
 cartas(e,l,ver,f,chica){e.replaceChildren(...l.map((x,i)=>{const b=document.createElement('button');b.type='button';b.style.setProperty('--i',i);if(ver){b.innerHTML=cartaSvg(x,chica);b.setAttribute('aria-label',cartaTxt(x)+(f?', toca para cambiarla':''))}else{b.innerHTML=DORSO;b.setAttribute('aria-label','Carta tapada')}if(f)b.onclick=()=>f(b,i);else b.tabIndex=-1;return b}))},
 dice:(g,i,t)=>{g.rv[i].lastChild.textContent=t},
 boton(g,a,fa,b,fb){g.b1.textContent=a;g.b1.onclick=()=>{if(cur===g&&g.on)fa()};g.b2.hidden=!b;if(b){g.b2.textContent=b;g.b2.onclick=()=>{if(cur===g&&g.on)fb()}}g.b1.disabled=g.b2.disabled=false},
 nueva(g){if(g.no<1)return finish(`Ganaste ${g.ga} ${g.ga==1?'mano':'manos'}. ¡Buen juego!`);g.no--;const m=g.mz=baraja();
  g.yo=m.splice(0,5);g.ri=[m.splice(0,5),m.splice(0,5)];g.fue=[false,false];const fu=new Set();sfx('carta');g.rv.forEach((d,i)=>{this.cartas(d.children[1],g.ri[i],false);d.classList.remove('fuera');this.dice(g,i,'')});
  this.cartas(g.mm,g.yo,true,(b,i)=>{fu.has(i)?fu.delete(i):fu.add(i);b.classList.toggle('fuera');sfx('carta');g.b1.textContent=fu.size?`Cambiar ${fu.size}`:'Quedarme con todas'});
  g.tx.textContent=`Quedan ${g.no+1} ${g.no?'manos':'mano'}. Tienes ${MANOS[valeMano(g.yo)[0]].toLowerCase()}`;
  this.boton(g,'Quedarme con todas',()=>{g.yo=g.yo.map((x,i)=>fu.has(i)?g.mz.pop():x);g.cam=g.ri.map(l=>{const k=guarda(l);return k.length});g.ri=g.ri.map((l,i)=>{const k=g.cam[i]==5?l:guarda(l);g.cam[i]=5-k.length;return[...k,...g.mz.splice(0,5-k.length)]});sfx('carta');this.cartas(g.mm,g.yo,true);
   g.fz=g.ri.map(fuerza);g.rv.forEach((d,i)=>this.dice(g,i,g.cam[i]?`Cambió ${g.cam[i]}`:'No cambió'));this.apuesta(g)})},
 /* después del cambio: a veces un rival sube primero */
 apuesta(g){const yo=MANOS[valeMano(g.yo)[0]].toLowerCase(),s=RIVALES.map((r,i)=>g.fz[i]>r.sube||g.fz[i]<.35&&R()<r.fa*(1-g.mu/12));const i=s[1]?1:s[0]?0:-1;
  if(i>=0){this.dice(g,i,'¡Subo al doble!');sfx('poder');g.tx.textContent=`Tienes ${yo}. ${RIVALES[i].n} sube al doble: ¿le crees?`;return this.boton(g,'Ver, x2',()=>{this.responden(g,i);this.fin(g,2)},'Retirarme',()=>{g.tx.textContent=`Te retiraste. ${RIVALES[i].n} ${R()<.5?'sonríe':'guarda sus cartas'}.`;sfx('carta');this.boton(g,g.no>0?'Siguiente mano':'Terminar',()=>this.nueva(g))})}
  g.tx.textContent=`Tienes ${yo}. ¿Te animas a doblar?`;this.boton(g,'Mostrar',()=>this.fin(g,1),'Doblar x2',()=>{g.b1.disabled=g.b2.disabled=true;g.dob=1;g.tx.textContent='Lo están pensando...';setTimeout(()=>{if(cur!==g||!g.on)return;this.responden(g,-1);g.fi+=fuerza(g.yo)<.5?1:0;g.mu++;
   if(g.fue.every(Boolean)){g.ga++;const n=Math.max(2,PAGA[valeMano(g.yo)[0]]);prize(n);sfx('fiesta');g.tx.textContent=`¡Los dos se retiraron! Ganas ${n} comidas`;return this.boton(g,g.no>0?'Siguiente mano':'Terminar',()=>this.nueva(g))}this.fin(g,2)},950)})},
 /* se retiran si su mano es floja; si te vieron doblar sin tener nada, ya no se asustan */
 responden(g,sube){const mente=g.mu?g.fi/g.mu:.3;RIVALES.forEach((r,i)=>{if(i==sube)return;const pide=r.va+(sube>=0?.12:0)+(.3-mente)*.35+(R()-.5)*.12;if(g.fz[i]<pide&&R()>r.fa*.6){g.fue[i]=true;g.rv[i].classList.add('fuera');this.dice(g,i,'Se retira')}else this.dice(g,i,'Voy')})},
 fin(g,x){const yo=valeMano(g.yo),l=g.ri.map(valeMano),q=[0,1].filter(i=>!g.fue[i]).sort((a,b)=>compara(l[b],l[a])),mejor=q[0]??0,d=q.length?compara(yo,l[mejor]):1;g.rv.forEach((e,i)=>{if(g.fue[i])return;this.cartas(e.children[1],g.ri[i],true,0,true);this.dice(g,i,MANOS[l[i][0]])});
  if(d>=0){const n=PAGA[yo[0]]*x;g.ga++;prize(n);sfx('poder');g.tx.textContent=`¡Ganaste con ${MANOS[yo[0]].toLowerCase()}! ${n} comidas`}else{if(x==2)g.no--;else if(yo[0])prize(1);sfx('malo');g.tx.textContent=`Ganó ${RIVALES[mejor].n} con ${MANOS[l[mejor][0]].toLowerCase()}.${x==2?' Pierdes una mano.':yo[0]?' Te llevas 1 comida.':''}`}
  this.boton(g,g.no>0?'Siguiente mano':'Terminar',()=>this.nueva(g))},
 alFin(g){if(g.ga)rpc('record',{p_juego:'poker',p_n:g.ga}).catch(()=>{})}};

/* ---------- lienzo de pixeles: lo usan la fila de comida y la jungla (jungla.js) ---------- */
const T8=16,PXH=213,pxk=document.createElement('canvas'),pxc=pxk.getContext('2d'),mxk=document.createElement('canvas'),mxc=mxk.getContext('2d',{willReadFrequently:true});mxk.width=64;mxk.height=66;
const tactil=matchMedia('(pointer:coarse)');
const caja=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
/* dibujitos por filas: cada letra es un color */
const COL={k:'#221b3a',v:'#4fa03f',V:'#2f7a34',r:'#e2504a',R:'#a82f35',a:'#ffd84a',A:'#d99a27',w:'#fff',m:'#8a5a35',M:'#5f3b22',g:'#9a96b8',G:'#6d6a8c',p:'#8a5ad0',P:'#5a3494',c:'#ffcf9a',b:'#5fc8f2'};
const SPR={caracol:['....kk..k.','..kkrrkkck','.krRrRrkck','.krrrRrkck','kckRrrkcck','kccccccck.','.kkkkkkkk.'],
 murci1:['k........k','kk.k..k.kk','kPkppppkPk','kPPpwpwPPk','.kPppppPk.','..k.pp.k..'],murci2:['...k..k...','..kppppk..','kkkpwpwkkk','kPPppppPPk','kPk.pp.kPk','kk......kk'],
 planta1:['..krrrrk..','.krwrrwrk.','krrrrrrrrk','kwkwkwkwkk','k.k.k.k.k.','kwkwkwkwkk','krrrrrrrrk','.kkrrrrkk.','...kvvk...','.kkkvvkkk.','kVvkvvkvVk'],planta2:['..........','..krrrrk..','.krwrrwrk.','krrrrrrrrk','kwkwkwkwkk','krrrrrrrrk','.kkrrrrkk.','...kvvk...','...kvvk...','.kkkvvkkk.','kVvkvvkvVk'],
 mono1:['..kkkkk...','.kmmmmmk..','kckcckcmk.','kmckckcmk.','.kccccck..','..kkkkkk..','.kmmmmmmkk','kmkcccckmk','k.kmmmmk..','..kmk.kmk.'],mono2:['k.kkkkk...','kkmmmmmk..','kckcckcmk.','kmckckcmk.','.kccccck.k','..kkkkkkkm','.kmmmmmmk.','kmkcccck..','k.kmmmmk..','..kmk.kmk.'],
 arana:['k..kkkk..k','.kkPPPPkk.','kkPrPPrPkk','.kPPPPPPk.','k.kkPPkk.k','k..k..k..k'],platano:['..k..','.kak.','kaak.','kaAk.','.kk..']};
function spr(n,x,y,z=1){const l=SPR[n];x=Math.round(x-l[0].length*z/2);y=Math.round(y-l.length*z);l.forEach((f,j)=>{for(let i=0;i<f.length;i++)if(f[i]!='.'){let k=i+1;while(f[k]==f[i])k++;c.fillStyle=COL[f[i]];c.fillRect(x+i*z,y+j*z,(k-i)*z,z);i=k-1}})}
LIST.push(['jungla','Jungla de Menki','Infinita y con cinco jefes','#8fdcf0',`<g shape-rendering="crispEdges"><path fill="#5fae7a" d="M0 62h20v-14h20v10h24v-22h24v16h22V40h26v18h22V44h22v18h20v52H0z"/><path fill="#96643c" d="M0 86h74v28H0zM106 74h94v40h-94z"/><path fill="#6fcf5a" d="M0 82h74v7H0zM106 70h94v7h-94z"/><path fill="#2f7fb0" d="M74 100h32v14H74z"/><path fill="#8a5a35" d="M58 48h34v7H58z"/></g>`+ic(2,75,36,.36)+ic(10,132,54,.36)+ic(3,176,54,.36)+`<g shape-rendering="crispEdges"><path fill="#221b3a" d="M22 50h8v4h12v-4h8v12h4v16h-4v4H22v-4h-4V62h4z"/><path fill="#8094e6" d="M24 56h24v22H24z"/><path fill="#fff" d="M26 62h20v12H26z"/><path fill="#221b3a" d="M30 64h4v5h-4zM40 64h4v5h-4z"/></g>`],
 ['serpiente','Fila de comida','Crece sin chocar','#c9ecb0',`<rect x="10" y="10" width="180" height="94" rx="14" fill="#8fcf6e" stroke="#2b2a63" stroke-width="3"/>`+[[58,78],[58,52],[84,52],[110,52]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="14" fill="#c9d3ff" stroke="#2b2a63" stroke-width="2.5"/>`+ic([1,0,2,7][i],x,y,.34)).join('')+`<circle cx="138" cy="52" r="17" fill="#8094e6" stroke="#2b2a63" stroke-width="3"/><path d="M124 56q2-12 9-10 4 1 5 5 2-4 6-5 7-2 9 10-3 11-14 11-12 0-15-11z" fill="#fff"/><circle cx="133" cy="53" r="2.6" fill="#3a2130"/><circle cx="145" cy="53" r="2.6" fill="#3a2130"/>`+ic(4,170,82,.42)],
 ['poker','Póker con Menki','6 manos contra dos rivales','#d9c4f7',[['A♠','#29235a',-16,48],['K♥','#c62f3b',-5,78],['Q♦','#c62f3b',6,110],['J♣','#29235a',17,142]].map(([t,f,r,x])=>`<g transform="translate(${x} 62) rotate(${r})"><rect x="-21" y="-32" width="42" height="62" rx="7" fill="#fff" stroke="#2b2a63" stroke-width="3"/><text y="7" text-anchor="middle" font-size="20" font-weight="800" fill="${f}">${t}</text></g>`).join('')]);
LIST.unshift(LIST.splice(9,1)[0]); // la jungla va primero: es el juego grande
pintaJuegos();

/* ===== jungla.js ===== */
/* Jungla de Menki: plataformas en pixel, sin final. El mapa se inventa mientras avanzas y cada vez es más difícil.
   La barra de peligro se llena al avanzar; cuando está llena el camino se cierra y aparece un jefe.
   Todo se dibuja en un lienzo de 213 de alto y se amplía sin suavizar. T8 = lado de un bloque (aventura.js). */
const PODER={alas:['#c9ecff','¡Doble salto!'],iman:['#ff8d9c','¡Imán!'],escudo:['#a6e3b8','¡Escudo!'],chile:['#ff9a4a','¡Fuego!']};
/* mejoras que se eligen al vencer a un jefe; duran hasta el final de la partida */
const MEJ={vida:['Corazón','+1 vida','#ff8fa8'],salto:['Alas','Doble salto siempre','#c9ecff'],iman:['Imán','Atrae la comida','#ffb0a0'],botas:['Botas','Corres más rápido','#ffd08a'],escudo:['Escudo','Vuelve cada 20 s','#a6e3b8'],pluma:['Pluma','Mantén salto y planeas','#e6dcff'],chile:['Chile','Fuego al pisar enemigos','#ff9a4a'],premio:['Tesoro','4 comidas ahora','#ffe28a']};
const sprB=(l,x,y,z,cols)=>{l.forEach((f,j)=>{for(let i=0;i<f.length;i++)if(f[i]!='.'){let k=i+1;while(f[k]==f[i])k++;caja(x+i*z,y+j*z,(k-i)*z,z,cols?.[f[i]]||COL[f[i]]);i=k-1}})};

/* ---------- los cinco jefes ----------
   ata: sus ataques. Cada uno es [segundos, qué hace en el instante t]. Tras unos cuantos se cansa y ahí se le puede pisar. */
const ju=(b,t,k)=>{if(t>=k&&!(b.he||={})[k]){b.he[k]=1;return true}return false}; // cada cosa del ataque pasa una sola vez
const ojoP=(x,y,w,h,p='#221b3a',q='#fff')=>{caja(x,y,w,h,q);caja(x+w/2-1,y+h/3,2,h*.6,p)};
const JEFES=[
 {n:'Gorila Tamborero',alto:46,ancho:26,ata:[
   [2.1,(g,b,t,J)=>{if(ju(b,t,.01)){b.x0=b.x;b.x1=J.tope(g,g.x+g.vx*.3)}if(t<.5)b.po='carga';else if(t<1.2){const q=(t-.5)/.7;b.x=b.x0+(b.x1-b.x0)*q;b.y=b.ys-sin(q*PI)*95;b.po='aire'}else{b.y=b.ys;b.po='golpe';if(ju(b,t,1.2)){J.tiembla(g);J.onda(g,b.x,1,105);J.onda(g,b.x,-1,105)}}}],
   [2.4,(g,b,t,J)=>{b.po=t%.6<.3?'lanza':'q';for(const k of[.5,1.1,1.7])if(ju(b,t,k))J.bala(g,b.x+b.d*18,b.ys-10,b.d*(95+R()*40),k==1.1?-150:0,'barril',k==1.1?420:0)}]],
  pinta(b,f){const p=b.po,a=p=='carga'?4:0,s=p=='aire'?-3:0;caja(-20,-32+a,40,26-a,'#221b3a');caja(-18,-30+a,36,24-a,'#5b4a5e');caja(-10,-24+a,20,16-a,'#8a7486');caja(-14,-46+a+s,28,18,'#221b3a');caja(-12,-44+a+s,24,14,'#5b4a5e');caja(-9,-40+a+s,18,9,'#c79a86');ojoP(-7,-41+a+s,5,4);ojoP(3,-41+a+s,5,4);caja(-8,-43+a+s,16,2,'#3a2c42');caja(-5,-34+a+s,10,p=='golpe'||p=='aire'?4:2,'#7a2f45');
   const m=p=='golpe'?0:p=='aire'||p=='lanza'?-26:p=='q'&&f%2?-3:0;for(const k of[-1,1]){caja(k<0?-30:20,-28+a+m*(p=='lanza'&&k<0?0:1),10,28-a,'#221b3a');caja(k<0?-28:22,-26+a+m*(p=='lanza'&&k<0?0:1),6,22-a,'#6b5870');caja(k*11-6,-8,12,8,'#221b3a');caja(k*11-4,-6,8,5,'#5b4a5e')}caja(-12,-50+a+s,24,4,'#e2504a');caja(9,-54+a+s,8,5,'#e2504a')}},
 {n:'Sierpe Esmeralda',alto:44,ancho:20,ata:[
   [2.9,(g,b,t,J)=>{b.po='hunde';b.oc=t<2.4;for(const k of[.25,.95,1.65])if(ju(b,t,k))J.zona(g,g.x+g.vx*.35,26,.62,'boca');if(ju(b,t,2.4)){b.x=J.tope(g,g.x+(g.x>b.cx?-90:90));b.po='q'}}],
   [2.2,(g,b,t,J)=>{b.po=t%.44<.22?'lanza':'q';for(let k=0;k<5;k++)if(ju(b,t,.35+k*.34))J.bala(g,b.x+b.d*12,b.ys-34,b.d*(50+k*26),-150-R()*50,'veneno',330)}]],
  pinta(b,f){const p=b.po=='lanza',o=b.st=='cansado'?20:0;for(let i=0;i<4;i++){const x=-22+i*13,y=-8-((i+f)%2)*2;caja(x-1,y-1,15,11,'#221b3a');caja(x,y,13,9,i%2?'#3fa85a':'#58c46e');caja(x+2,y+6,9,3,'#e8f0a0')}caja(-7,-36+o,14,30-o,'#221b3a');caja(-5,-36+o,10,30-o,'#4cb566');caja(1,-36+o,4,30-o,'#e8f0a0');caja(-13,-48+o,28,17,'#221b3a');caja(-11,-46+o,24,13,'#58c46e');caja(-11,-37+o,24,4,'#3fa85a');ojoP(3,-45+o,6,5,'#c22f45','#ffe14a');caja(-8,-49+o,5,4,'#ffd84a');if(p){caja(9,-39+o,8,6,'#7a2f45');caja(12,-40+o,2,4,'#fff')}else if(f%3==0){caja(14,-36+o,6,2,'#e2504a')}caja(-11,-46+o,3,3,'#9ae6a8')}},
 {n:'Flor Devoradora',alto:50,ancho:22,ata:[
   [2.7,(g,b,t,J)=>{b.po='carga';for(let k=0;k<6;k++)if(ju(b,t,.15+k*.3))J.zona(g,b.x+b.d*(26+k*27),18,.6,'raiz')}],
   [2.1,(g,b,t,J)=>{b.po=t%.7<.35?'lanza':'q';for(const q of[.45,1.15])if(ju(b,t,q))for(let k=0;k<4;k++)J.bala(g,b.x,b.ys-38,b.d*(35+k*38),-215+k*36,'semilla',360)}]],
  pinta(b,f){const o=b.st=='cansado'?14:0,w=f%2;caja(-4,-30+o,8,30-o,'#221b3a');caja(-2,-30+o,4,30-o,'#4fa03f');for(const k of[-1,1]){caja(k<0?-24:6,-9+w*(k>0?1:0),18,8,'#221b3a');caja(k<0?-22:8,-7+w*(k>0?1:0),14,4,'#5fb84f')}const a=b.po=='lanza'?5:0;for(const[x,y]of[[-22,-42],[12,-42],[-16,-56],[6,-56],[-5,-60]]){caja(x-1,y-1+o,13,13,'#221b3a');caja(x,y+o,11,11,'#f07ab0');caja(x+3,y+3+o,5,5,'#ffc0dc')}caja(-16,-50+o-a,32,14,'#221b3a');caja(-14,-48+o-a,28,11,'#c93a78');ojoP(-9,-47+o-a,6,5);ojoP(4,-47+o-a,6,5);caja(-14,-37+o,28,8+a,'#221b3a');for(let i=0;i<6;i++){caja(-13+i*5,-37+o-a,3,4,'#fff');caja(-11+i*5,-32+o+a,3,4,'#fff')}}},
 {n:'Araña Reina',alto:34,ancho:26,ata:[
   [2.6,(g,b,t,J)=>{if(t<.55){b.po='aire';b.y=b.ys-t/.55*170}else if(t<1.55){b.y=b.ys-170;b.x+=(J.tope(g,g.x)-b.x)*.09;b.so=1}else if(t<1.78){b.y=b.ys-170*(1-(t-1.55)/.23);b.so=1}else{b.so=0;b.y=b.ys;b.po='golpe';if(ju(b,t,1.78)){J.tiembla(g);J.onda(g,b.x,1,85);J.onda(g,b.x,-1,85)}}}],
   [2.5,(g,b,t,J)=>{b.po=t%.8<.4?'lanza':'q';for(const k of[.4,1.2,2])if(ju(b,t,k))J.bala(g,b.x+b.d*16,b.ys-4,b.d*(60+k*14),0,'cria',0);if(ju(b,t,.8))J.bala(g,b.x,b.ys-26,(g.x-b.x)*.9,-130,'red',240)}]],
  pinta(b,f){const o=b.st=='cansado'?6:0,q=f%2*2;if(b.y<b.ys-4)caja(0,-240,1,210,'#e6e8f5');for(const k of[-1,1])for(let i=0;i<4;i++){const x=k*(12+i*6),h=12+i*3+((i+f)%2)*3;caja(k<0?x-3:x,-h-4+o,4,h+4-o,'#221b3a');caja(k<0?x:x-6,-h-6+o,9,4,'#221b3a')}caja(-18,-28+o,36,22,'#221b3a');caja(-16,-26+o,32,18,'#6b3fa8');caja(-10,-26+o,20,6,'#8a5ad0');caja(-3,-18+o,6,7,'#ff5a7a');caja(-12,-14+o,24,12,'#221b3a');caja(-10,-13+o,20,9,'#53308a');for(const x of[-8,-3,2,6])caja(x,-11+o-(x==-3||x==2?2:0),3,3,'#ffe14a');caja(-5,-4+o,3,4+q,'#fff');caja(3,-4+o,3,4+q,'#fff');for(let i=0;i<3;i++)caja(-9+i*7,-35+o+(i%2?-2:0),5,8,'#ffd84a')}},
 {n:'Jaguar Chamán',alto:40,ancho:26,ata:[
   [2.6,(g,b,t,J)=>{const[A,B]=J.lados(g);if(t<.55){b.po='carga';if(ju(b,t,.01)){b.x0=b.x;b.x1=b.d>0?B-24:A+24}}else if(t<1.1){b.po='aire';b.x=b.x0+(b.x1-b.x0)*(t-.55)/.55;b.ata1=1}else if(t<1.55){b.ata1=0;b.po='carga';if(ju(b,t,1.12)){b.d*=-1;b.x0=b.x;b.x1=b.d>0?B-24:A+24}}else if(t<2.1){b.po='aire';b.ata1=1;b.x=b.x0+(b.x1-b.x0)*(t-1.55)/.55}else{b.ata1=0;b.po='q'}}],
   [2.7,(g,b,t,J)=>{b.po='lanza';const[A,B]=J.lados(g);for(const k of[.2,.85,1.5])if(ju(b,t,k)){J.zona(g,g.x,22,.7,'rayo');for(let i=0;i<2;i++)J.zona(g,A+20+R()*(B-A-40),22,.7,'rayo')}}]],
  pinta(b,f){const p=b.po,o=b.st=='cansado'?8:p=='carga'?5:0;caja(-24,-26+o,40,18,'#221b3a');caja(-22,-24+o,36,14,'#f0a83a');for(const[x,y]of[[-18,-22],[-8,-18],[2,-23],[-14,-14],[6,-15]])caja(x,y+o,4,3,'#8a4a1f');const c2=p=='aire'?(f%2?6:-6):0;for(const[x,k]of[[-22,1],[-12,-1],[2,1],[10,-1]]){caja(x+c2*k*.5,-10,7,10,'#221b3a');caja(x+1+c2*k*.5,-9,5,7,'#f0a83a')}caja(-32,-34+o+f%2*2,10,5,'#221b3a');caja(-26,-32+o,5,10,'#f0a83a');caja(4,-44+o,26,24,'#221b3a');caja(6,-42+o,22,20,'#f0a83a');caja(6,-47+o,6,6,'#221b3a');caja(21,-47+o,6,6,'#221b3a');caja(12,-31+o,15,8,'#fff3df');ojoP(10,-38+o,6,5,'#3aa3dd','#d8fbff');ojoP(20,-38+o,6,5,'#3aa3dd','#d8fbff');caja(17,-31+o,5,3,'#221b3a');for(let i=0;i<4;i++){caja(6+i*6,-54+o-(i%2)*4,4,12,['#5fc8f2','#e2504a','#58c46e','#ffd84a'][i])}if(p=='lanza'){caja(-2,-60,4,40,'#5f3b22');caja(-5,-67-f%2*2,10,9,'#8ff2ff')}}}];

G.jungla={t:99,free:1,
 init(g){Object.assign(g,{k:{},de:{},x:40,vx:0,vy:0,lado:1,v:3,sh:0,inv:0,al:0,im:0,fu:0,cam:0,sal:0,pie:1,pa:[],ba:[],pe:[],ray:6,h:[],en:[],pl:[],it:[],es:new Set(),a:3,pw:0,ant:-1,me:{},nj:0,sj:78,es2:0,te:0,pj:null,je:null,bu:[],mu:3,ati:0,es3:20,ord:[0,1,2,3,4].sort(()=>R()-.5)});this.pon(g,9);this.genera(g);g.y=this.piso(g,40);g.seg=40},
 metros:g=>Math.max(0,Math.floor((g.x-40)/T8)),puntos(g){return this.metros(g)+g.nj*100+g.es2*5},
 pon(g,n,v=g.a){while(n--)g.h.push(v)},
 com(g,x,y,s){const f=g.on||cur?.on?take():null,q={x:x*T8+8,y,...(s&&{s})};g.it.push(f?Object.assign(q,f):g.lote?.length?Object.assign(q,{es:1}):Object.assign(q,{pend:1}))},
 /* el camino se arma por tramos; más lejos = fosos más anchos, enemigos más rápidos y más juntos */
 genera(g){const h=g.h,e=g.en,pl=g.pl,es=g.es,Y=n=>PXH-n*T8,pon=(n,v)=>this.pon(g,n,v),com=(x,y,s)=>this.com(g,x,y,s);
  while(h.length<g.x/T8+Math.max(60,V.vw/40)){const x=h.length,d=Math.min(1,x/950),A=()=>g.a;
   if(x>=g.sj){while(g.a!=3){g.a+=g.a<3?1:-1;pon(2)}const n=Math.max(19,Math.floor(V.vw/3/T8));g.pj={x0:h.length,n};pon(n);g.pj.fin=h.length;g.sj=h.length+82+Math.min(40,g.nj*6);pon(3);continue}
   let k;do k=R()*9|0;while(k==g.ant);g.ant=k;
   if(k==0){const w=2+(R()*(1+d*2.4)|0);for(let i=0;i<w;i++)com(x+i,Y(A())-34-(i&&i<w-1?8:0));pon(w,0);pon(d>.6?3:4)}
   if(k==1){pon(8);for(let q=0;q<(d>.5?2:1);q++)e.push({n:'caracol',x:(x+3+q*3)*T8,y:Y(A()),v:(q?1:-1)*(22+d*34),a:x*T8,b:(x+8)*T8});com(x+3,Y(A())-12);com(x+6,Y(A())-40)}
   if(k==2){const s=A()<5?1:-1;pon(3);for(let i=0;i<2;i++){g.a+=s;pon(3);com(h.length-2,Y(A())-12)}}
   if(k==3){const n=2+(d*3|0);pon(1);for(let i=0;i<n;i++){const p={x:(x+2+i*4)*T8,y:Y(A())-14-i%2*16,w:30-d*6,m:d>.2&&i%2?26:0,o:R()*6};pl.push(p);com(x+2+i*4,p.y-14,p)}pon(n*4+1,0);pon(4)}
   if(k==4){pon(3);const w=1+(R()*(2+d)|0);for(let i=0;i<w;i++)es.add(h.length+i);com(h.length,Y(A())-46);pon(w);pon(4)}
   if(k==5){pon(9);for(let q=0;q<(d>.45?2:1);q++)e.push({n:'murci',x:(x+6-q*3)*T8,y0:Y(A())-34-R()*14,y:0,v:-30-d*42,a:(x+1)*T8,b:(x+9)*T8,o:R()*6});com(x+2,Y(A())-12);com(x+4,Y(A())-44);com(x+7,Y(A())-12)}
   if(k==6){pon(7);e.push({n:'planta',x:(x+4)*T8,y:Y(A()),o:R()*3});com(x+2,Y(A())-12);com(x+5,Y(A())-46)}
   if(k==7){pon(10);pl.push({x:(x+5)*T8,y:Y(A())-46,w:44,m:0,o:0});e.push({n:'mono',x:(x+6)*T8+4,y:Y(A())-46,o:R()*2});com(x+2,Y(A())-12);com(x+8,Y(A())-12)}
   if(k==8){pon(8);e.push({n:'arana',x:(x+4)*T8,y:0,y0:Y(A()),o:R()*6});if(d>.4)e.push({n:'caracol',x:(x+2)*T8,y:Y(A()),v:24+d*20,a:x*T8,b:(x+4)*T8});com(x+2,Y(A())-12);com(x+6,Y(A())-12)}
   if(h.length>g.pw+36){g.pw=h.length;g.it.push({pw:Object.keys(PODER)[R()*4|0],x:(g.pw-2)*T8,y:Y(A())-22})}}
  /* lo que quedó muy atrás ya no hace falta */
  const at=g.x-400;if(e.length>24){g.en=e.filter(q=>q.x>at);g.pl=pl.filter(q=>q.x>at);g.it=g.it.filter(q=>q.x>at)}},
 begin(g){for(const i of g.it)if(i.pend){delete i.pend;const f=take();if(f)Object.assign(i,f);else i.es=1}},
 piso(g,x){const n=g.h[Math.floor(x/T8)];return n?PXH-n*T8:n===0?999:0},
 lados:g=>[g.pj.x0*T8,g.pj.fin*T8],tope(g,x){const[a,b]=this.lados(g);return clamp(x,a+30,b-30)},tiembla(g){g.te=.35;sfx('pisar')},
 onda(g,x,d,v){g.pe.push({t:'onda',x,d,v:v*(1+Math.min(.5,g.nj*.05)),y:this.piso(g,x),l:3})},
 bala(g,x,y,vx,vy,k,gr){g.pe.push({t:'bala',x,y,vx,vy,k,gr,l:4.5})},
 zona(g,x,w,a,k){g.pe.push({t:'zona',x:this.tope(g,x),w,a:a*(1-Math.min(.25,g.nj*.03)),q:0,k,l:9})},
 pone(g,z,on){if(z=='s'){if(on)g.sal=.13;g.k.s=on}else{g.k[z]=on;if(z=='x'&&on)g.pide=.2}},
 /* burbujas: tres guardadas, se recargan solas. Contra un jefe salen siempre hacia él y suben o bajan para alcanzarlo */
 tira(g){const b=g.je&&g.je.st!='muere'?g.je:null,d=b?Math.sign(b.x-g.x)||g.lado:g.lado;g.mu--;g.ati=.26;g.pide=0;g.tir=.18;g.bu.push({x:g.x+d*10,y:g.y-15,vx:d*(185+Math.abs(g.vx)*.5),vy:0,l:0});sfx('burbuja')},
 burbujas(g,dt){g.mu=Math.min(3,g.mu+dt/1.35);if((g.pide>0||g.k.x)&&g.mu>=1&&!g.ati&&g.je?.st!='entra')this.tira(g);
  for(let i=g.bu.length;i--;){const p=g.bu[i];p.l+=dt;p.x+=p.vx*dt;const b=g.je;let fin=p.l>1.5||this.piso(g,p.x)<p.y-3;
   if(b&&!b.oc&&b.st!='muere'){const cy=b.y-b.J.alto*.5;p.vy+=(clamp((cy-p.y)*3.2,-150,150)-p.vy)*Math.min(1,dt*7);if(!fin&&b.st!='entra'&&Math.abs(p.x-b.x)<b.J.ancho/2+7&&p.y>b.y-b.J.alto-6&&p.y<b.y+6){fin=true;if(b.st=='golpe')this.polvo(g,p.x,p.y,'#c9ecff',5);else this.hiere(g,b.st=='cansado'?.5:.25,p)}}
   else p.vy=-14+sin(p.l*9)*20;p.y+=p.vy*dt;
   if(!fin)for(const q of g.pe)if(q.t=='bala'&&Math.abs(q.x-p.x)<12&&Math.abs(q.y-p.y)<13){q.l=-1;q.vx=q.vy=0;q.x=-9e3;fin=true;break}
   if(!fin)for(const e of g.en)if(Math.abs(e.x-p.x)<15&&p.y>e.y-24&&p.y<e.y+4){fin=true;if(e.n=='planta')break;this.polvo(g,e.x,e.y-8,'#fff',8);e.x=-9e3;e.a=e.b=-9e3;if(R()<.2)prize(1,this.px(g,p.x),(p.y-20)*3);break}
   if(fin){g.bu.splice(i,1);this.polvo(g,p.x,p.y,'#c9ecff',6);sfx('pop',{vol:.6})}}},
 /* quita vida al jefe: un pisotón vale 1, una burbuja un cuarto (la mitad si está cansado) */
 cam(b,s){b.st=s;b.t=0;b.he={};b.po='q'},
 hiere(g,n,p){const b=g.je,v=Math.ceil(b.hp);b.hp=Math.max(0,b.hp-n);b.zu=.14;if(b.hp<.01)b.hp=0;if(!b.hp){b.y=b.ys;b.oc=b.so=b.ata1=0;g.pe=[];this.tiembla(g);sfx('fiesta');pop(this.px(g,b.x),(b.y-b.J.alto)*3,'¡Vencido!',10);return this.cam(b,'muere')}if(Math.ceil(b.hp)<v)pop(this.px(g,b.x),(b.y-b.J.alto)*3,'¡Buen golpe!',10);if(n==1)this.cam(b,'golpe')},
 tecla(g,k,on,rep){if(g.mj&&on&&!rep){if(/^[123]$/.test(k)){this.elige(g,k-1);return true}}const z={ArrowLeft:'l',a:'l',ArrowRight:'r',d:'r',' ':'s',ArrowUp:'s',w:'s',x:'x',k:'x',f:'x'}[k.length==1?k.toLowerCase():k];if(!z)return false;if(!rep)this.pone(g,z,on);return true},
 /* solo cuentan los botones: saltar y atacar, tocándolos; izquierda y derecha perdonan un poco más hacia arriba. Fuera de ellos no pasa nada */
 zonaB(x,y){const d=k=>{const[u,v,r]=lugar('jungla',k);return Math.hypot(x-u,(y-v)*(y<v?.5:1))-r},l=d('l'),r=d('r'),m=Math.min(l,r),k=toque('jungla',['s','x'],x,y),q=k?Math.hypot(x-lugar('jungla',k)[0],y-lugar('jungla',k)[1])-lugar('jungla',k)[2]:1e9;return m<22&&m<q?l<r?'l':'r':k},
 dedo(g,id,x,y,on){if(g.mj){if(on==1&&g.mj.t>.4){const w=Math.min(190,V.vw/3-8);for(let i=0;i<3;i++)if(Math.abs(x-(i-1)*(w+6))<w/2&&y>180&&y<470)this.elige(g,i)}return}const a=g.de[id];if(!on){if(a){this.pone(g,a,0);delete g.de[id]}return}if(on==2&&(!a||a=='s'||a=='x'))return;const z=this.zonaB(x,y);if(!z||z==a||on==2&&(z=='s'||z=='x'))return;if(a)this.pone(g,a,0);g.de[id]=z;this.pone(g,z,1)},
 polvo(g,x,y,f,n=6){for(let i=0;i<n&&g.pa.length<70;i++)g.pa.push({x,y,vx:(R()-.5)*90,vy:-R()*90,l:.5,f})},
 px:(g,x)=>(x-g.cam)*3-V.vw/2,
 dano(g,foso){if(g.inv&&!foso)return;sfx('malo');g.inv=1.6;const X=this.px(g,g.x);if(g.sh){g.sh=0;pop(X,(g.y>PXH?150:g.y-30)*3,'¡Te salvó el escudo!')}else{g.v--;pop(X,(g.y>PXH?150:g.y-30)*3,g.v?`Quedan ${g.v} ${g.v==1?'vida':'vidas'}`:'¡Ay!')}
  if(g.v<1)return finish(`Llegaste a ${this.metros(g)} metros${g.nj?` y venciste a ${g.nj} ${g.nj==1?'jefe':'jefes'}`:''}`);if(foso){g.x=g.seg;g.y=this.piso(g,g.seg)-50;g.vx=g.vy=0}else{g.vy=-190;g.vx=-g.lado*120;g.gol=.25}},
 alFin(g){guardaRecord('jungla',this.puntos(g),g.nj,`Puntos: ${this.puntos(g)} (metros, 100 por jefe y 5 por estrella).`)},
 nace(g){const k=g.ord[g.nj%5],J=JEFES[k],niv=g.nj/5|0;g.je={k,J,niv,hp:Math.min(6,3+niv+(g.nj>2?1:0)),x:this.lados(g)[1]-46,d:-1,st:'entra',t:0,po:'q',na:0,ys:PXH-3*T8,cx:(this.lados(g)[0]+this.lados(g)[1])/2,ul:-1};g.je.mh=g.je.hp;g.je.y=g.je.ys;g.pe=[];sfx('rugido',{vol:.8});g.te=.5},
 jefe(g,dt){const b=g.je,J=b.J;b.t+=dt*(b.st=='ata'?1+Math.min(.45,g.nj*.05):1);const cam=s=>this.cam(b,s);b.zu=Math.max(0,(b.zu||0)-dt);
  if(b.st=='entra'){b.y=b.t<.8?b.ys-(1-b.t/.8)**2*190:b.ys;if(ju(b,b.t,.8))this.tiembla(g);if(b.t>2.3)cam('quieto')}
  else if(b.st=='quieto'){b.d=g.x>b.x?1:-1;if(b.t>.55){cam('ata');do b.at=R()*J.ata.length|0;while(b.at==b.ul&&R()<.7);b.ul=b.at}}
  else if(b.st=='ata'){const[D,f]=J.ata[b.at];f(g,b,b.t,this);if(b.t>D){b.y=b.ys;b.oc=b.so=b.ata1=0;b.na++;cam(b.na>1+(R()<.45)?'cansado':'quieto')}}
  else if(b.st=='cansado'){b.na=0;if(b.t>Math.max(2.1,3.1-g.nj*.1))cam('quieto')}
  else if(b.st=='golpe'){if(b.t>.8)cam('quieto')}
  else if(b.st=='muere'){if(R()<dt*30)this.polvo(g,b.x+(R()-.5)*40,b.ys-R()*40,['#ffd84a','#ff8fb3','#fff'][R()*3|0],2);if(b.t>1.5){g.je=null;g.pj=null;g.pe=[];g.nj++;prize(3,0,260);const l=Object.keys(MEJ).filter(k=>!(g.me[k]&&/salto|iman|pluma|escudo|chile/.test(k))&&!(k=='botas'&&g.me.botas>2)&&!(k=='vida'&&g.v>5)).sort(()=>R()-.5).slice(0,3);g.mj={l,t:0};g.k={};g.de={}}return}
  /* tocarlo: solo se le hace daño cansado o con fuego; el resto del tiempo lastima */
  const alto=J.alto-(b.st=='cansado'?12:0),toca=!b.oc&&b.st!='entra'&&Math.abs(b.x-g.x)<J.ancho/2+9&&g.y>b.y-alto&&g.y-24<b.y;
  if(toca&&b.st!='golpe'){if(b.st=='cansado'&&(g.vy>30&&g.y<b.y-alto*.3||g.fu)||g.fu&&b.st=='quieto'){this.polvo(g,b.x,b.y-alto,'#fff',14);sfx('pisar');this.tiembla(g);g.vy=-260;g.vx=(g.x<b.x?-1:1)*150;g.gol=.2;this.hiere(g,1)}else if(b.st!='cansado')this.dano(g)}},
 elige(g,i){const k=g.mj?.l[i];if(!k||g.mj.t<.4)return;g.mj=null;sfx('poder');g.me[k]=(g.me[k]||0)+1;if(k=='vida')g.v=Math.min(6,g.v+1);if(k=='premio')prize(4,0,300);if(k=='escudo'){g.sh=1;g.es3=20}pop(0,250,MEJ[k][0]+': '+MEJ[k][1],10)},
 peligros(g,dt){for(let i=g.pe.length;i--;){const p=g.pe[i];p.l-=dt;let da=false,fu=p.l<0;
   if(p.t=='onda'){p.x+=p.d*p.v*dt;da=Math.abs(p.x-g.x)<9&&g.y>p.y-13;const[a,b]=g.pj?this.lados(g):[-1e9,1e9];if(p.x<a||p.x>b)fu=true}
   if(p.t=='bala'){p.vy+=p.gr*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;const s=this.piso(g,p.x);if(p.gr&&p.y>s){fu=true;this.polvo(g,p.x,s,p.k=='veneno'?'#9ae06a':'#d9c39a',4)}da=Math.abs(p.x-g.x)<12&&p.y>g.y-28&&p.y<g.y+3;if((p.k=='cria'||p.k=='barril')&&!p.gr&&da&&g.vy>40&&g.y<p.y-2){da=false;fu=true;g.vy=-230;sfx('pisar');this.polvo(g,p.x,p.y,'#fff',8)}if(da)fu=true}
   if(p.t=='zona'){p.q+=dt;if(p.q>p.a&&!p.z){p.z=1;sfx(p.k=='rayo'?'malo':'pisar')}da=p.q>p.a&&p.q<p.a+.32&&Math.abs(p.x-g.x)<p.w/2+4&&(p.k=='rayo'||g.y>PXH-3*T8-34);if(p.q>p.a+.45)fu=true}
   if(da&&!g.fu)this.dano(g);if(!g.on)return;if(fu)g.pe.splice(i,1)}},
 step(g,dt){if(g.mj){g.mj.t+=dt;return}this.genera(g);
  for(const k of['inv','al','im','fu','sal','gol','te','ati','pide','tir'])g[k]=Math.max(0,(g[k]||0)-dt);if(g.me.escudo&&!g.sh&&(g.es3-=dt)<0){g.es3=20;g.sh=1;sfx('poder')}
  const quieta=g.je?.st=='entra',q=g.gol||quieta?0:(g.k.r?1:0)-(g.k.l?1:0),vm=(g.fu?150:112)*(1+(g.me.botas||0)*.1);if(q)g.lado=q;if(!g.gol)g.vx+=(q*vm-g.vx)*Math.min(1,dt*(g.pie?13:7));
  g.pie=Math.max(0,g.pie-dt);if(g.sal&&!quieta&&(g.pie||(g.al||g.me.salto)&&g.dob)){if(!g.pie){g.dob=0;this.polvo(g,g.x,g.y,'#c9ecff')}g.vy=-292;g.pie=0;g.sal=0;sfx('salto')}
  if(g.vy<-120&&!g.k.s)g.vy+=900*dt;g.vy=Math.min(g.me.pluma&&g.k.s&&g.vy>0?70:330,g.vy+860*dt);
  let nx=Math.max(8,g.x+g.vx*dt);const pj=g.pj;if(pj&&g.je)nx=clamp(nx,pj.x0*T8+8,pj.fin*T8-10);const bo=nx+Math.sign(g.vx)*7;if(this.piso(g,bo)<g.y-5)g.vx=0;else g.x=nx;
  const y0=g.y;g.y+=g.vy*dt;const s=Math.min(this.piso(g,g.x-5),this.piso(g,g.x+5));let suelo=false;if(g.y>=s&&y0<=s+7){g.y=s;suelo=true;if(this.piso(g,g.x-14)<999&&this.piso(g,g.x+14)<999&&!g.es.has(Math.floor(g.x/T8)))g.seg=g.x}
  for(const p of g.pl){const v=p.m?Math.cos(T*1.3+p.o)*p.m*1.3:0;p.x+=v*dt;if(g.vy>=0&&y0<=p.y+3&&g.y>=p.y&&g.x>p.x-6&&g.x<p.x+p.w+6){g.y=p.y;g.x+=v*dt;suelo=true}}
  if(suelo){if(g.vy>200)this.polvo(g,g.x,g.y,'#d9c39a',3);g.vy=0;g.pie=.09;g.dob=1}if(g.y>PXH+30)this.dano(g,true);if(!g.on)return;
  if(suelo&&g.es.has(Math.floor(g.x/T8))&&!g.fu)this.dano(g);if(!g.on)return;
  if(pj&&!g.je&&g.x>pj.x0*T8+70)this.nace(g);if(g.je)this.jefe(g,dt);if(!g.on||g.mj)return;this.burbujas(g,dt);this.peligros(g,dt);if(!g.on)return;
  for(let i=g.it.length;i--;){const f=g.it[i];if(f.s)f.x=f.s.x+15;const dx=f.x-g.x,dy=f.y-(g.y-16);if((g.im||g.me.iman)&&!f.pw&&Math.hypot(dx,dy)<(g.im?78:50)){f.s=null;f.x-=dx*Math.min(1,dt*7);f.y-=dy*Math.min(1,dt*7)}
   if(Math.abs(dx)<17&&Math.abs(dy)<21){const X=this.px(g,f.x),Z=f.y*3;if(f.pw){pop(X,Z,PODER[f.pw][1]);sfx('poder');if(f.pw=='escudo')g.sh=1;else g[{alas:'al',iman:'im',chile:'fu'}[f.pw]]=f.pw=='chile'?7:16}else if(f.es){g.es2++;sfx('atrapar',{i:1});pop(X,Z,'+5')}else win(f,X,Z);g.it.splice(i,1)}}
  for(const e of g.en){if(Math.abs(e.x-g.x)>330)continue;let w=11,h=13,malo=true;if(e.n=='caracol'){e.x+=e.v*dt;if(e.x<e.a+8||e.x>e.b-8){e.v*=-1;e.x=clamp(e.x,e.a+8,e.b-8)}}
   if(e.n=='murci'){e.x+=e.v*dt;if(e.x<e.a||e.x>e.b)e.v*=-1,e.x=clamp(e.x,e.a,e.b);e.y=e.y0+sin(T*3+e.o)*13}
   if(e.n=='planta'){const u=(T*.9+e.o)%3;e.f=u<1.9;malo=e.f;h=20}
   if(e.n=='arana')e.y=e.y0-34+sin(T*1.7+e.o)*30;
   if(e.n=='mono'&&(e.o-=dt)<0&&Math.abs(e.x-g.x)<150){e.o=1.9;e.ti=.3;g.ba.push({x:e.x,y:e.y-12,vx:clamp((g.x-e.x)*1.1,-120,120),vy:-120})}if(e.ti)e.ti=Math.max(0,e.ti-dt);
   if(!malo||Math.abs(e.x-g.x)>w+6||g.y<e.y-h-1||g.y-26>e.y)continue;
   if(g.fu||g.vy>40&&g.y<e.y-h*.35&&e.n!='planta'){e.x=-9e3;e.a=e.b=-9e3;this.polvo(g,g.x,g.y,g.fu?'#ff9a4a':'#fff',10);sfx('pisar');if(!g.fu){g.vy=g.k.s?-270:-200;if(g.me.chile)g.fu=1.6}if(R()<.3)prize(1,this.px(g,g.x),(g.y-30)*3)}else this.dano(g);if(!g.on)return}
  for(let i=g.ba.length;i--;){const b=g.ba[i];b.vy+=330*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;if(Math.abs(b.x-g.x)<11&&b.y>g.y-28&&b.y<g.y){g.ba.splice(i,1);if(!g.fu)this.dano(g);if(!g.on)return}else if(b.y>PXH+20||b.y>this.piso(g,b.x))g.ba.splice(i,1)}
  /* tormenta en la zona gris: el rayo avisa antes de caer */
  const{q:gris,r:noche}=this.clima(g);if(g.tor){g.tor.t+=dt;if(g.tor.t>1&&!g.tor.z){g.tor.z=1;sfx('pisar');if(Math.abs(g.tor.x-g.x)<15)this.dano(g)}if(g.tor?.t>1.35)g.tor=null}else if(!g.pj&&gris>.6&&noche<.4&&(g.ray-=dt)<0){g.ray=2.4+R()*2;g.tor={x:g.x+(R()-.3)*90+g.vx*.6,t:0}}if(!g.on)return;
  for(let i=g.pa.length;i--;){const p=g.pa[i];p.l-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=260*dt;if(p.l<0)g.pa.splice(i,1)}if(g.fu&&R()<dt*30)this.polvo(g,g.x-g.lado*6,g.y-10,R()<.5?'#ff9a4a':'#ffd84a',1);
  const an=V.vw/3;let ob=g.x-an*(an<200?.3:.4)+g.lado*8;if(g.je)ob=clamp(clamp((g.x+g.je.x)/2,g.x-an*.32,g.x+an*.32)-an*.5,pj.x0*T8,Math.max(pj.x0*T8,pj.fin*T8-an));g.cam+=(Math.max(0,ob)-g.cam)*Math.min(1,dt*(g.je?4:7))},
 /* día, tormenta, noche y otra vez día, cada 330 bloques */
 clima(g){const u=g.cam/T8%330/330;return{q:clamp((u-.28)/.08,0,1)*clamp((.98-u)/.06,0,1),r:clamp((u-.62)/.08,0,1)*clamp((.98-u)/.06,0,1)}},
 fondo(g,an){const{q,r}=this.clima(g),m=(a,b,d)=>mezcla(mezcla(a,b,q),d,r);
  const A=m('#8fdcf0','#5a7a9c','#2a1d52'),B=m('#d8f3c0','#8fb0b0','#7a4a8c');for(let i=0;i<12;i++)caja(0,i*15,an,15,mezcla(A,B,i/11));
  const sol=an*.72;c.fillStyle=m('#fff6c0','#9fb4c4','#ffe9c0');for(let j=-14;j<15;j+=2)c.fillRect(Math.round(sol-Math.sqrt(196-j*j)),42+j,Math.round(Math.sqrt(196-j*j)*2),2);
  for(const[v,b,f,s]of[[.12,104,m('#8cc8b0','#5f8590','#4a3a78'),46],[.28,128,m('#5fae7a','#3f6f70','#3a2a62'),30]]){const o=g.cam*v;for(let i=Math.floor(o/s)-1;i<(o+an)/s+1;i++){const x=i*s-o,h=20+azar(i+s)*40;for(let k=0;k<h;k+=4)caja(x+s/2-(k*.55+5),b-h+k+30,k*1.1+10,4,f)}caja(0,b+30,an,PXH,f)}
  const o=g.cam*.5,f=m('#3c8a50','#2c5a58','#2a1d4a'),t=m('#6b4a35','#4a3f45','#21163a');for(let i=Math.floor(o/58)-1;i<(o+an)/58+1;i++){const x=i*58-o+azar(i)*24,y=52+azar(i+9)*26;caja(x+14,y,8,PXH-y,t);for(const[a,b,w]of[[-8,0,52],[-2,-10,40],[6,-18,24]])caja(x+a,y+b,w,14,f);caja(x-2,y+14,3,20+azar(i+4)*30,f);caja(x+34,y+14,3,12+azar(i+5)*30,f)}return{q,r}},
 menkiPx(g,aire,co,f){c=mxc;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,64,66);c.lineJoin=c.lineCap='round';c.setTransform(.106*g.lado,0,0,.106,32,63);
  actua(me?.puesto,{ear:aire?(g.vy<0?1:-.2):sin(f)*.12,tilt:co?.1:0,aL:aire?1.7:.4+sin(f)*.7*co,aR:g.tir?1.55:aire?1.7:.4-sin(f)*.7*co,mouth:g.tir?.9:aire?.5:.15,puff:g.tir?1:0,uf:g.gol?1:0,lx:.7,sq:co&&!aire?sin(f*2)*.03:0},T);
  const d=mxc.getImageData(0,0,64,66),p=d.data;for(let i=3;i<p.length;i+=4)p[i]=p[i]>105?255:0;mxc.setTransform(1,0,0,1,0,0);mxc.putImageData(d,0,0)},
 draw(g){const an=Math.ceil(V.vw/3)+1,X=x=>x-Math.round(g.cam),g0=c;if(pxk.width!=an){pxk.width=an;pxk.height=PXH}
  this.menkiPx(g,!g.pie,Math.abs(g.vx)>14,T*13);
  c=pxc;c.setTransform(1,0,0,1,0,0);try{if(g.te)c.translate(0,Math.round((R()-.5)*7*g.te/.35));const{q,r}=this.fondo(g,an),i0=Math.floor(g.cam/T8),pas=r>.5?'#b08ad8':q>.5?'#4f8f6a':'#6fcf5a',tie=r>.5?'#5b4a7c':q>.5?'#6a5540':'#96643c',osc=r>.5?'#46386a':q>.5?'#54422f':'#7c4f2d';
  for(let i=i0;i<i0+an/T8+2;i++){const n=g.h[i],x=X(i*T8);if(n===0){caja(x,PXH-14,T8,14,'#2f7fb0');caja(x+(paso(4)+i*5)%12,PXH-14,5,2,'#bfeaff');continue}if(n==null)continue;const y=PXH-n*T8;caja(x,y,T8,PXH-y+6,tie);for(let k=0;k<n;k++){caja(x+azar(i*3+k)*11,y+6+k*T8,4,3,osc);caja(x+azar(i*5+k)*10,y+12+k*T8,3,2,osc)}caja(x,y,T8,4,pas);for(let k=0;k<4;k++)caja(x+k*4,y+4,2,1+azar(i+k)*3,pas);
   if(!g.es.has(i)&&azar(i+77)<.4){caja(x+6,y-5,1,5,'#3f8f4a');caja(x+4,y-7,5,3,['#ff8fb3','#ffe14a','#fff'][i%3])}if(g.es.has(i))for(let k=0;k<4;k++){caja(x+k*4+1,y-7,2,7,'#d9dcee');caja(x+k*4,y-3,4,3,'#9a96b8')}}
  for(const b of g.pl)if(b.x<g.cam+an+9&&b.x+b.w>g.cam-9){const x=X(Math.round(b.x));caja(x,b.y,b.w,7,'#8a5a35');caja(x,b.y,b.w,2,'#c08a54');for(let k=3;k<b.w;k+=9)caja(x+k,b.y+3,4,1,'#5f3b22');caja(x-1,b.y+1,2,5,'#5f3b22');caja(x+b.w-1,b.y+1,2,5,'#5f3b22')}
  /* entrada a la guarida de un jefe: tótems y, durante la pelea, lianas que cierran el paso */
  if(g.pj)for(const e of[g.pj.x0*T8,g.pj.fin*T8]){const x=X(e),y=PXH-3*T8;caja(x-7,y-58,14,58,'#221b3a');for(let k=0;k<3;k++){caja(x-6,y-57+k*19,12,17,['#c9853a','#a8552e','#8a5a35'][k]);caja(x-4,y-52+k*19,3,4,g.je?'#ff5a4a':'#fff');caja(x+2,y-52+k*19,3,4,g.je?'#ff5a4a':'#fff');caja(x-3,y-45+k*19,7,2,'#221b3a')}if(g.je)for(let k=0;k<7;k++)caja(x-3+sin(k+T*2)*3,k*15,5,16,k%2?'#2f7a34':'#4fa03f')}
  c.imageSmoothingEnabled=true;for(const f of g.it){if(f.x<g.cam-20||f.x>g.cam+an+20)continue;const y=f.y+Math.round(sin(T*4+f.x)*2);if(f.pw){caja(X(f.x)-9,y-8,18,16,'#221b3a');caja(X(f.x)-8,y-7,16,14,PODER[f.pw][0]);this.icono(f.pw,X(f.x),y)}
   else if(f.es){const x=X(Math.round(f.x));caja(x-1,y-6,3,13,'#ffd84a');caja(x-6,y-1,13,3,'#ffd84a');caja(x-3,y-3,7,7,'#fff3b0')}else if(f.i!=null){if(RARA(f.i))caja(X(f.x)-9,y-9,18,18,'#fff3b066');food(f.i,X(Math.round(f.x)),y,18,0)}}
  for(const e of g.en){if(e.x<g.cam-30||e.x>g.cam+an+30)continue;const x=X(e.x);if(e.n=='caracol'){c.save();if(e.v<0){c.translate(x*2,0);c.scale(-1,1)}spr('caracol',x,e.y,2);c.restore()}if(e.n=='murci')spr(paso(9)%2?'murci1':'murci2',x,e.y,2);if(e.n=='planta'){if(e.f)spr(paso(6)%2?'planta1':'planta2',x,e.y,2);else{caja(x-9,e.y-5,18,5,'#2f7a34');caja(x-5,e.y-8,10,4,'#4fa03f')}}if(e.n=='mono')spr(e.ti?'mono2':'mono1',x,e.y,2);if(e.n=='arana'){caja(x,0,1,Math.max(0,e.y-10),'#e6e8f5');spr('arana',x,e.y,2)}}
  for(const b of g.ba)spr('platano',X(b.x),b.y+4,2);
  if(g.je){const b=g.je,x=X(Math.round(b.x));if(b.so){caja(x-14,b.ys-3,28,3,paso(10)%2?'#ff5a4a88':'#221b3a88')}if(!b.oc&&!((b.st=='golpe'||b.st=='muere')&&paso(16)%2)&&!(b.zu>.07)){c.save();c.translate(x,Math.round(b.y)+(b.st=='muere'?b.t*14|0:0));if(b.d<0)c.scale(-1,1);b.J.pinta(b,paso(7));c.restore();if(b.st=='cansado')for(let i=0;i<3;i++)caja(x+Math.cos(T*5+i*2.1)*16-2,b.y-b.J.alto+6+sin(T*5+i*2.1)*4,4,4,'#ffe14a')}}
  for(const p of g.bu){const x=X(Math.round(p.x)),y=Math.round(p.y),r=Math.min(6,3+p.l*30|0);caja(x-r+2,y-r,r*2-4,r*2,'#2f8fd0');caja(x-r,y-r+2,r*2,r*2-4,'#2f8fd0');caja(x-r+2,y-r+1,r*2-4,r*2-2,'#bfeaff');caja(x-r+1,y-r+2,r*2-2,r*2-4,'#bfeaff');caja(x-r+2,y-r+2,3,3,'#fff');caja(x+r-4,y+r-4,2,2,'#8fd2ff')}
  for(const p of g.pe){const x=X(Math.round(p.x));if(p.t=='onda'){caja(x-6,p.y-11,12,11,'#fff3df');caja(x-3-p.d*4,p.y-15-paso(12)%2*2,7,7,'#d9c39a');caja(x-8,p.y-5,16,5,'#c79a6a')}
   if(p.t=='bala'){if(p.k=='barril'){caja(x-8,p.y-8,16,16,'#221b3a');caja(x-7,p.y-6,14,12,'#a86a3a');caja(x-7+paso(10)%3*4,p.y-7,3,14,'#5f3b22')}else if(p.k=='cria')spr('arana',x,p.y+5,1);else{const f={veneno:'#9ae06a',semilla:'#ffe14a',red:'#f1f3ff'}[p.k];caja(x-5,p.y-5,10,10,'#221b3a');caja(x-4,p.y-4,8,8,f);caja(x-3,p.y-3,3,3,'#fff')}}
   if(p.t=='zona'){const y=PXH-3*T8,ya=p.q>p.a;if(!ya){if(paso(14)%2)caja(x-p.w/2,p.k=='rayo'?0:y-3,p.w,p.k=='rayo'?y:5,p.k=='rayo'?'#ffe28a55':'#ff5a4a');if(p.k!='rayo')this.polvo(g,p.x+(R()-.5)*p.w,y,'#d9c39a',R()<.25?1:0)}
    else if(p.k=='rayo'){let k=x;for(let u=0;u<y;u+=8){caja(k-3,u,7,9,'#ffd84a');caja(k-1,u,3,9,'#fff');k+=(chispa(u,20)-.5)*9}}else if(p.k=='raiz'){const h=30*Math.min(1,(p.q-p.a)/.08);caja(x-6,y-h,12,h,'#221b3a');caja(x-4,y-h+2,8,h,'#7a5230');caja(x-2,y-h-6,4,8,'#d9b04a')}
    else{const h=34*Math.min(1,(p.q-p.a)/.08);caja(x-12,y-h,24,h,'#221b3a');caja(x-10,y-h+2,20,h,'#58c46e');caja(x-7,y-h+3,5,5,'#ffe14a');caja(x+3,y-h+3,5,5,'#ffe14a');for(let i=0;i<4;i++)caja(x-9+i*5,y-h+12,3,5,'#fff')}}}
  if(!g.inv||(T*14|0)%2){const x=X(Math.round(g.x));if(g.fu)for(let k=0;k<5;k++)caja(x-13+k*6,g.y-8-chispa(k)*26,4,8+chispa(k)*20,k%2?'#ff9a4a':'#ffd84a');c.drawImage(mxk,x-32,Math.round(g.y)-63);if(g.sh){c.strokeStyle='#8ff0b0';c.lineWidth=2;c.strokeRect(x-17.5,Math.round(g.y)-38.5,35,39)}if(g.me.salto||g.al&&(g.al>3||(T*8|0)%2))for(const s of[-1,1])caja(x+s*18-3,g.y-26+(paso(9)%2)*3,6,5,'#c9ecff')}
  for(const b of g.pa)caja(X(b.x)-1,b.y-1,3,3,b.f);
  if(q>.4&&r<.6){c.fillStyle='#cfe6ff88';for(let i=0;i<40;i++){const k=(T*(1.4+azar(i))+azar(i+8))%1;c.fillRect(Math.round((azar(i+3)*1.2-k*.12)*an),Math.round(k*PXH),1,6)}}
  if(g.tor){const x=X(g.tor.x);if(!g.tor.z){if(paso(14)%2)caja(x-10,0,20,PXH,'#ffe28a55');caja(x-13,4,26,8,'#4a4668');caja(x-8,0,18,6,'#5d5980')}else{let k=x;for(let y=8;y<PXH-40;y+=8){caja(k-2,y,5,9,'#ffd84a');caja(k-1,y,2,9,'#fff');k+=(chispa(y,20)-.5)*9}}}
  if(r>.5)for(let i=0;i<9;i++){const x=(azar(i)*an+sin(T*.7+i)*20-g.cam*.3)%an;if(sin(T*2+i*2)>0)caja((x+an)%an,70+azar(i+3)*80+sin(T+i)*8,2,2,'#ffe98a')}
  }finally{c=g0}
  c.imageSmoothingEnabled=false;c.drawImage(pxk,-V.vw/2,0,an*3,PXH*3);c.imageSmoothingEnabled=true;this.letrero(g)},
 icono(k,x,y){if(k=='alas'||k=='salto'||k=='pluma'){caja(x-6,y-3,5,5,'#fff');caja(x+1,y-3,5,5,'#fff');caja(x-4,y+2,3,2,'#fff');caja(x+1,y+2,3,2,'#fff')}if(k=='iman'){caja(x-5,y-5,3,9,'#c22f45');caja(x+2,y-5,3,9,'#c22f45');caja(x-5,y+2,10,3,'#c22f45');caja(x-5,y-5,3,2,'#fff');caja(x+2,y-5,3,2,'#fff')}if(k=='escudo'){caja(x-5,y-5,10,6,'#3f9d64');caja(x-3,y+1,6,3,'#3f9d64');caja(x-1,y+4,2,1,'#3f9d64')}if(k=='chile'){caja(x-4,y-2,7,4,'#e2504a');caja(x+1,y-4,3,5,'#e2504a');caja(x+3,y-6,2,3,'#4fa03f')}
  if(k=='vida'){caja(x-5,y-4,4,5,'#e2405e');caja(x+1,y-4,4,5,'#e2405e');caja(x-4,y-1,8,4,'#e2405e');caja(x-2,y+3,4,2,'#e2405e')}if(k=='botas'){caja(x-4,y-5,5,8,'#8a5a35');caja(x-4,y+2,9,3,'#5f3b22')}if(k=='premio'){caja(x-6,y-3,12,8,'#d99a27');caja(x-6,y-3,12,3,'#ffd84a');caja(x-1,y-1,3,3,'#5f3b22')}},
 /* vidas, barra de peligro, metros y poderes */
 letrero(g){const L=-V.vw/2;for(let i=0;i<Math.max(3,g.v);i++)at(L+24+i*28,28,0,()=>form(()=>{c.moveTo(0,9);c.bezierCurveTo(-18,-4,-9,-15,0,-6);c.bezierCurveTo(9,-15,18,-4,0,9)},i<g.v?'#f0506e':'#ffffff66',0,2.6),1.1);
  txt(this.metros(g)+' m',-L-46,38,24);if(g.es2)txt('★ '+g.es2,-L-46,62,16);for(let i=0;i<3;i++){const x=L+24+i*24,v=clamp(g.mu-i,0,1);c.globalAlpha=v<1?.55:1;form(()=>el(x,56,9,9),'#ffffff55',()=>blob(()=>c.rect(x-10,66-20*v,20,20),'#8fd8ff'),2.4);blob(()=>el(x-3,53,2.6,2.6),'#fff');c.globalAlpha=1}
  const an=g.h.length?clamp(1-((g.pj?g.pj.x0:g.sj)*T8-g.x)/(82*T8),0,1):0,w=Math.min(230,V.vw*.44),b=g.je;
  if(b){const W2=Math.min(300,V.vw-40);txt(b.J.n+(b.niv?' '+'★'.repeat(Math.min(3,b.niv)):''),0,82,20);for(let i=0;i<b.mh;i++)form(()=>c.roundRect(-W2/2+i*W2/b.mh+2,90,W2/b.mh-4,14,5),'#ffffff77',()=>blob(()=>c.rect(-W2/2+i*W2/b.mh+2,88,(W2/b.mh-4)*clamp(b.hp-i,0,1),18),'#e2504a'),3);if(b.st=='entra'){c.globalAlpha=clamp(b.t*3,0,1);txt('¡JEFE!',0,250,Math.min(80,V.vw/5));c.globalAlpha=1}if(b.st=='cansado')txt('¡Está cansado! Písalo',0,136,22);const lx=this.px(g,b.x);if(Math.abs(lx)>V.vw/2+20&&!b.oc)at(Math.sign(lx)*(V.vw/2-34)+sin(T*6)*5,330,lx<0?PI:0,()=>form(()=>{c.moveTo(18,0);c.lineTo(-10,-20);c.lineTo(-10,20);c.closePath()},'#e2504a',0,4))}
  else{const y=88;form(()=>c.roundRect(-w/2,y-16,w,16,8),'#fff9',()=>blob(()=>c.rect(-w/2,y-18,w*an,22),an>.8?(paso(6)%2?'#e2504a':'#ff8a6a'):an>.5?'#ffb52e':'#7cc65c'),3);txt(an>.98?'¡Viene algo!':'Peligro',0,y+20,15)}
  let n=0;for(const[k,p]of[['al','alas'],['im','iman'],['fu','chile']])if(g[k])txt(`${PODER[p][1].replace(/[¡!]/g,'')} ${Math.ceil(g[k])}`,0,(b?160:128)+n++*24,18);
  if(g.mj){c.globalAlpha=.62;blob(()=>c.rect(L,0,V.vw,640),'#14102e');c.globalAlpha=1;txt('Elige una mejora',0,140,Math.min(38,V.vw/10));const w=Math.min(190,V.vw/3-8),q=suave(g.mj.t/.4);g.mj.l.forEach((k,i)=>{const x=(i-1)*(w+6),y=180+(1-q)*(120+i*50),[n,d,f]=MEJ[k];form(()=>c.roundRect(x-w/2,y,w,290,18),'#fff7ec',()=>blob(()=>c.rect(x-w/2,y,w,130),f),4.4);c.save();c.translate(x,y+68);c.scale(5,5);this.icono(k,0,0);c.restore();txt(n,x,y+168,Math.min(26,w/5));let l='',u=y+198;const z=Math.min(17,w/8);for(const p of[...d.split(' '),'']){if(!p||(l+p).length>w/z*1.6){txt(l,x,u,z);u+=z+6;l=''}l+=p+' '}if(!tactil.matches)txt(i+1,x,y+272,18)});return}
  if(tactil.matches||Object.keys(g.de).length){for(const[z,a]of[['l',-PI/2],['r',PI/2],['s',0]]){const[x,y,r]=lugar('jungla',z);c.globalAlpha=g.k[z]?Math.min(1,AJ.opa+.1):AJ.opa*.62;at(x,y,a,()=>{form(()=>el(0,0,44,44),'#fff',0,3.4);line(()=>{c.moveTo(-16,8);c.lineTo(0,-9);c.lineTo(16,8)},8)},r/44);c.globalAlpha=1}
   const[x,y,r]=lugar('jungla','x'),ll=g.mu>=1;c.globalAlpha=g.k.x?Math.min(1,AJ.opa+.1):AJ.opa*(ll?.8:.4);at(x,y,0,()=>{form(()=>el(0,0,44,44),'#8fd8ff',0,3.4);blob(()=>el(0,0,31,31),'#d9f3ff');blob(()=>el(-11,-12,9,7,-.6),'#fff');blob(()=>el(12,13,4,4),'#8fd8ff')},r/44);c.globalAlpha=1;txt('Atacar',x,y-r-7,14)}}};

/* ---------- récords: jungla y fila de comida ---------- */
const mejores=k=>ST?.records?.[k]||[];
const textoRec=(l,k)=>l.length?`Récord del grupo: ${l[0].nombre}, ${l[0].n}${k=='jungla'?' puntos':' de largo'}.`+(l.length>1?' Le siguen '+l.slice(1,4).map(x=>`${x.nombre} (${x.n})`).join(', ')+'.':''):'';
async function guardaRecord(k,n,j,t){const g=cur;$('cx').textContent=t+' '+textoRec(mejores(k),k);try{const r=await rpc('record',{p_juego:k,p_n:n,p_jefes:j||0});if(cur!==g||!r?.ok)return;if(r.tabla){if(ST)ST.records={...ST.records,[k]:r.tabla};$('cx').textContent=(r.record?'¡Récord del grupo! ':'')+t+' '+textoRec(r.tabla,k);if(r.record)sfx('fiesta')}}catch{}}

/* ===== combate.js ===== */
/* Los cuatro duelos: sumo y pastel (1 contra 1), menkibol y fruta (2 contra 2).
   La pelea vive en un solo objeto "s" con números y listas, para poder mandarlo por internet. Un teléfono la lleva (HO) y los demás la adelantan un poquito para no notar el retraso.
   Campo: 400 de ancho por 520 de alto con el centro en 0,0. Lugares 0 y 1 = equipo de abajo; 2 y 3 = equipo de arriba. */
let HO=true; // true solo en el teléfono que lleva la pelea: es el único que reparte puntos y usa azar
const eq=l=>l<2?0:1,dis=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),nada={x:0,y:0,h:0,a:0,b:0,g:.9,f:.6};
const ev=(s,k,x=0,y=0,v=0)=>{if(!HO)return;s.en++;s.ev.push([s.en,k,x,y,v]);if(s.ev.length>9)s.ev.shift()};
const baseS=()=>({t:0,f:'ini',ft:0,mk:[0,0],en:0,ev:[],p:[],gan:-1});
const jug=(l,x,y)=>({l,x,y,vx:0,vy:0,d:eq(l)?PI/2:-PI/2,c:0,st:0,z:0,da:0,cb:0,ca:0,a0:0,b0:0});
/* botón recién tocado: el teléfono manda cuántas veces se ha tocado, así no se pierde ninguno */
const toco=(p,i,k)=>{const n=p[k+'0'],v=i[k]||0;p[k+'0']=v;return v>n};
function camina(p,i,v,dt,ag=10){const q=p.st>0||p.da>0?0:1;if(q){p.vx+=(i.x*v-p.vx)*Math.min(1,dt*ag);p.vy+=(i.y*v-p.vy)*Math.min(1,dt*ag);if(Math.hypot(i.x,i.y)>.2)p.d=Math.atan2(i.y,i.x)}else if(p.da<=0){p.vx*=1-Math.min(1,dt*3);p.vy*=1-Math.min(1,dt*3)}
 p.x+=p.vx*dt;p.y+=p.vy*dt;for(const k of['st','z','da','cb','ca'])p[k]=Math.max(0,p[k]-dt)}
const aFin=(s,g)=>{s.f='fin';s.ft=0;s.gan=g;ev(s,'fin',0,0,g)};
/* --- cerebro de los bots: miran cada cierto tiempo y se equivocan más mientras más fáciles son --- */
const NIV=[{ve:.5,err:1,arr:.35},{ve:.28,err:.55,arr:.65},{ve:.14,err:.2,arr:.95}];
const tino=e=>(R()+R()+R()-1.5)*e;
const hacia=(p,x,y)=>{const a=x-p.x,b=y-p.y,d=Math.hypot(a,b)||1;return{x:a/d,y:b/d,d}};

const COMB={
 /* ---------- sumo: empuja al rival fuera de la plataforma; las losetas se rompen ---------- */
 sumo:{
  N:9,L:43,nueva(){const s=baseS();s.ro=0;s.pw=null;s.pt=7;s.p=[jug(0,0,110),jug(2,0,-110)];s.lo=this.losas();return s},
  losas(){const l=[];for(let j=0;j<9;j++)for(let i=0;i<9;i++)l.push(Math.hypot((i-4),(j-4))<4.45?3:0);return l},
  en(x,y){const i=Math.round(x/this.L)+4,j=Math.round(y/this.L)+4;return i<0||j<0||i>8||j>8?-1:j*9+i},
  dana(s,k,n){if(k>=0&&s.lo[k]>0&&HO){s.lo[k]=Math.max(0,s.lo[k]-n);if(!s.lo[k])ev(s,'cae',(k%9-4)*this.L,((k/9|0)-4)*this.L)}},
  ronda(s){s.f='ini';s.ft=0;s.ro++;s.lo=this.losas();s.pw=null;s.pt=6;s.tr=0;s.p.forEach((p,n)=>Object.assign(p,jug(p.l,0,n?-110:110),{a0:p.a0,b0:p.b0,gi:0,ve:0,ca2:0}))},
  paso(s,I,dt){s.t+=dt;s.ft+=dt;if(s.f=='ini'){if(HO&&s.ft>1.3){s.f='juega';s.ft=0;ev(s,'ya')}return}if(s.f=='fin')return;
   if(s.f=='punto'){for(const p of s.p)if(p.ca2)p.ca2+=dt;if(HO&&s.ft>1.9){if(Math.max(...s.mk)>=3)aFin(s,s.mk[0]>s.mk[1]?0:1);else this.ronda(s)}return}
   /* el borde se va cayendo solo: nadie puede quedarse esperando */
   if(HO&&s.ft>13&&(s.tr=(s.tr||0)+dt)>.55){s.tr=0;const l=s.lo.map((v,k)=>[v,k]).filter(q=>q[0]).sort((a,b)=>this.lejos(b[1])-this.lejos(a[1])).slice(0,6);if(l.length>5)this.dana(s,l[R()*l.length|0][1],2)}
   if(HO&&!s.pw&&(s.pt-=dt)<0){const l=s.lo.map((v,k)=>[v,k]).filter(q=>q[0]>1&&this.lejos(q[1])<3);if(l.length){const k=l[R()*l.length|0][1];s.pw={x:(k%9-4)*this.L,y:((k/9|0)-4)*this.L,k:['gigante','rayo','hielo'][R()*3|0]};s.pt=8}}
   s.p.forEach((p,n)=>{const i=I[p.l]||nada,o=s.p[1-n];p.gi=Math.max(0,(p.gi||0)-dt);p.ve=Math.max(0,(p.ve||0)-dt);p.hi=Math.max(0,(p.hi||0)-dt);
    if(p.st<=0&&p.da<=0&&!p.z){if(i.h)p.c=Math.min(1,p.c+dt/.75);else if(p.c>.12){const v=330+p.c*430;p.vx=Math.cos(p.d)*v;p.vy=sin(p.d)*v;p.da=.17+p.c*.15;p.fu=p.c;p.c=0;p.gg=0;ev(s,'zas',p.x,p.y)}else p.c=0}else if(p.st>0)p.c=0;
    if(toco(p,i,'b')&&!p.cb&&p.st<=0){p.z=.5;p.cb=1.5;p.sz=1;p.c=0;ev(s,'salto',p.x,p.y)}
    camina(p,i,(p.c?70:165)*(p.ve?1.45:1),dt,p.hi?1.6:10);
    if(p.sz&&!p.z){p.sz=0;this.dana(s,this.en(p.x,p.y),1);ev(s,'pum',p.x,p.y)}
    if(p.da>0&&!p.gg&&!o.z&&dis(p,o)<(p.gi?58:46)){p.gg=1;const a=Math.atan2(o.y-p.y,o.x-p.x),v=(230+p.fu*520)*(p.gi?1.5:1)*(o.gi?.5:1);o.vx=Math.cos(a)*v;o.vy=sin(a)*v;o.st=.22+p.fu*.4;o.c=0;p.da=0;p.vx*=.15;p.vy*=.15;this.dana(s,this.en(o.x,o.y),p.fu>.7?2:1);ev(s,'golpe',(p.x+o.x)/2,(p.y+o.y)/2,p.fu)}
    if(s.pw&&HO&&dis(p,s.pw)<36){const k=s.pw.k;if(k=='gigante')p.gi=6;if(k=='rayo')p.ve=6;if(k=='hielo')o.hi=4;ev(s,'poder',s.pw.x,s.pw.y,k);s.pw=null}});
   const[a,b]=s.p,d=dis(a,b);if(d<38&&d>0&&!a.z&&!b.z){const u=(b.x-a.x)/d,v=(b.y-a.y)/d,m=(38-d)/2;a.x-=u*m;a.y-=v*m;b.x+=u*m;b.y+=v*m}
   if(HO)for(const p of s.p)if(!p.z){const k=this.en(p.x,p.y);if(k<0||!s.lo[k]){p.ca2=.01;s.f='punto';s.ft=0;const g=1-eq(p.l);s.mk[g]++;ev(s,'punto',p.x,p.y,g);break}}},
  lejos:k=>Math.hypot(k%9-4,(k/9|0)-4),
  bot(s,l,m,N){const p=s.p.find(q=>q.l==l),o=s.p.find(q=>q.l!=l),h=hacia(p,o.x,o.y),r={...nada,a:0,b:m.b||0};
   /* prueba ocho direcciones y se queda con la que no lo tira */
   let mejor=-1e9,mx=0,my=0;const quiero=h.d>105||N.arr<.5?1:-.2;for(let k=0;k<8;k++){const a=k*PI/4,x=Math.cos(a),y=sin(a);let v=(x*h.x+y*h.y)*quiero+tino(N.err*.7);for(const q of[34,62]){const z=this.en(p.x+x*q,p.y+y*q),w=z<0?0:s.lo[z];v-=w==0?5-N.err*2.4:w==1?.8:0}v-=Math.hypot(p.x+x*40,p.y+y*40)/170;if(s.pw){const w=hacia(p,s.pw.x,s.pw.y);v+=(x*w.x+y*w.y)*.8}if(v>mejor){mejor=v;mx=x;my=y}}
   r.x=mx;r.y=my;const peligro=o.da>0&&h.d<150||o.c>.5&&h.d<95;if(peligro&&!p.cb&&R()<N.arr*.6)r.b=(m.b||0)+1;
   if(m.ch){r.h=1;r.x=h.x+tino(N.err*.5);r.y=h.y+tino(N.err*.5);if(p.c>=m.ch){r.h=0;m.ch=0}}else if(h.d<165&&!o.z&&p.st<=0&&R()<.25+N.arr*.35){m.ch=.25+R()*.7;r.h=1;r.x=h.x;r.y=h.y}return r},
  pinta(s,g,P2){const L=this.L;blob(()=>el(0,40,205,190),'#1b4a7a66');
   for(let k=0;k<81;k++){const v=s.lo[k];if(!v)continue;const[x,y]=P2((k%9-4)*L,((k/9|0)-4)*L),q=v==1?sin(T*30+k)*1.5:0;blob(()=>c.roundRect(x-L/2+1+q,y-L/2+8,L-2,L-2,7),'#7a4a2c');form(()=>c.roundRect(x-L/2+1+q,y-L/2+1,L-2,L-2,7),(k+(k/9|0))%2?['','#d98a6a','#eec07c','#ffdf9e'][v]:['','#cf7d60','#e6b36c','#f7d08a'][v],0,2);if(v<3)line(()=>{c.moveTo(x-12,y-14);c.lineTo(x-2,y-2);c.lineTo(x-9,y+9);if(v<2){c.moveTo(x+13,y-10);c.lineTo(x-2,y-2);c.lineTo(x+12,y+13)}},2.4,'#8a5228')}
   if(s.pw){const[x,y]=P2(s.pw.x,s.pw.y);poderIco(s.pw.k,x,y+sin(T*4)*4)}}},

 /* ---------- guerra de pasteles: apunta, cuida el viento y rompe las cajas ---------- */
 pastel:{
  S:205,nueva(){const s=baseS();s.ro=0;s.vi=0;s.vt=6;s.gl=null;s.gt=6;s.b=[];s.p=[jug(0,-130,205),jug(2,130,205)];for(const p of s.p)Object.assign(p,{hp:100,vy:0,g:.9,cd:0});this.cajas(s);return s},
  cajas(s){s.ca=[];for(const x of[-26,0,26])for(let j=0;j<(x?3:5);j++)s.ca.push({x,y:192-j*26,h:x?1:2})},
  ronda(s){s.f='ini';s.ft=0;s.ro++;s.b=[];s.gl=null;s.gt=5;this.cajas(s);s.p.forEach((p,n)=>Object.assign(p,{x:n?130:-130,y:205,vy:0,hp:100,st:0,cd:0,tr:0,gi:0}))},
  tiro:(p,g,f)=>{const v=250+f*430,d=eq(p.l)?-1:1;return{x:p.x+d*14,y:p.y-46,vx:Math.cos(g)*v*d,vy:-sin(g)*v}},
  paso(s,I,dt){s.t+=dt;s.ft+=dt;if(s.f=='ini'){if(HO&&s.ft>1.3){s.f='juega';s.ft=0;ev(s,'ya')}return}if(s.f=='fin')return;
   if(s.f=='punto'){if(HO&&s.ft>2){if(Math.max(...s.mk)>=2)aFin(s,s.mk[0]>s.mk[1]?0:1);else this.ronda(s)}}
   if(HO&&(s.vt-=dt)<0){s.vt=6+R()*4;s.vi=Math.round((R()*2-1)*150);ev(s,'viento',0,0,s.vi)}
   if(HO&&!s.gl&&(s.gt-=dt)<0)s.gl={x:0,y:20,k:['triple','gigante','cura'][R()*3|0],o:R()*6};if(s.gl){s.gl.y=-20+sin(s.t*1.1+s.gl.o)*70;s.gl.x=sin(s.t*.7+s.gl.o)*60}
   if(s.f=='juega')s.p.forEach((p,n)=>{const i=I[p.l]||nada,d=n?1:-1;p.st=Math.max(0,p.st-dt);p.cd=Math.max(0,p.cd-dt);p.g=i.g;p.fz=i.h?i.f:0;p.vx=p.st?p.vx*.9:i.x*120;p.x=clamp(p.x+p.vx*dt,n?62:-186,n?186:-62);
    if(toco(p,i,'b')&&p.y>=this.S){p.vy=-330;ev(s,'salto',p.x,p.y)}p.vy+=900*dt;p.y=Math.min(this.S,p.y+p.vy*dt);if(p.y>=this.S)p.vy=0;
    if(toco(p,i,'a')&&!p.cd){p.cd=.95;const q=p.tr?[-.13,0,.13]:[0];if(HO)for(const e of q)s.b.push({...this.tiro(p,i.g+e,i.f),o:p.l,g:p.gi?1:0,r:R()*6});p.tr=Math.max(0,(p.tr||0)-1);p.gi=Math.max(0,(p.gi||0)-1);ev(s,'lanza',p.x,p.y-40)}});
   for(let k=s.b.length;k--;){const b=s.b[k];b.vy+=520*dt;b.vx+=s.vi*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.r+=dt*7;if(!HO)continue;const R0=b.g?26:14;let z=b.y>this.S-4;
    if(s.gl&&Math.hypot(b.x-s.gl.x,b.y-s.gl.y)<24+R0){const p=s.p.find(q=>q.l==b.o),q=s.gl.k;if(q=='triple')p.tr=2;if(q=='gigante')p.gi=2;if(q=='cura')p.hp=Math.min(100,p.hp+30);ev(s,'poder',s.gl.x,s.gl.y,q);s.gl=null;s.gt=9}
    const ca=s.ca.findIndex(q=>Math.abs(q.x-b.x)<13+R0&&Math.abs(q.y-b.y)<13+R0);if(ca>=0)z=true;for(const p of s.p)if(p.l!=b.o&&Math.hypot(p.x-b.x,p.y-28-b.y)<26+R0)z=true;
    if(z){const ra=b.g?86:52;s.ca=s.ca.filter(q=>{const d=Math.hypot(q.x-b.x,q.y-b.y);if(d<ra*.62&&(q.h-=b.g?2:1)<=0)return false;return true});for(const p of s.p){const d=Math.hypot(p.x-b.x,p.y-28-b.y);if(d<ra){const n=Math.round((b.g?34:22)*(1-d/ra*.6)*(p.l==b.o?.5:1));p.hp=Math.max(0,p.hp-n);p.st=.3;p.vx=Math.sign(p.x-b.x)*170;ev(s,'dano',p.x,p.y-60,n)}}ev(s,'plaf',b.x,b.y,b.g);s.b.splice(k,1)}else if(Math.abs(b.x)>420)s.b.splice(k,1)}
   /* las cajas sin apoyo se caen */
   if(HO){for(const q of s.ca){const a=s.ca.some(o=>o!==q&&o.x==q.x&&Math.abs(o.y-q.y-26)<3);if(!a&&q.y<192)q.y=Math.min(192,q.y+220*dt)}
    if(s.f=='juega'){const m=s.p.find(p=>p.hp<=0),t=s.ft>55;if(m||t){const g=m?1-eq(m.l):s.p[0].hp==s.p[1].hp?-1:s.p[0].hp>s.p[1].hp?0:1;s.f='punto';s.ft=0;if(g>=0)s.mk[g]++;ev(s,'punto',0,0,g)}}}},
  bot(s,l,m,N){const p=s.p.find(q=>q.l==l),o=s.p.find(q=>q.l!=l),n=eq(l),r={...nada,a:m.a||0,b:m.b||0,g:m.g??.95,f:m.f??.6};
   if(R()<.3)m.mx=[-1,0,1][R()*3|0];r.x=m.mx||0;const b=s.b.find(b=>b.o!=l&&Math.abs(b.x+b.vx*.3-p.x)<50&&Math.abs(b.y-p.y)<150);if(b){if(R()<N.arr*.55)r.b++;r.x=b.x>p.x?-1:1}
   if(!p.cd&&s.f=='juega'&&R()<.35+N.arr*.5){/* prueba tiros en su cabeza y elige el que cae más cerca */const cp=s.gl&&R()<.35?s.gl:null;let me2=1e9;for(let k=0;k<26;k++){const g=.55+R()*.75,f=R(),b=this.tiro(p,g,f);let d=1e9;for(let t=0;t<60;t++){b.vy+=520*.04;b.vx+=s.vi*.04;b.x+=b.vx*.04;b.y+=b.vy*.04;const q=cp?Math.hypot(b.x-cp.x,b.y-cp.y):Math.hypot(b.x-o.x,b.y-o.y+28);d=Math.min(d,q);if(b.y>this.S||s.ca.some(z=>Math.abs(z.x-b.x)<24&&Math.abs(z.y-b.y)<24))break}if(d<me2){me2=d;r.g=g;r.f=f}}
    const fa=N.err*(1-Math.min(.5,(m.n||0)*.07));m.n=(m.n||0)+1;r.g+=tino(fa*.2);r.f=clamp(r.f+tino(fa*.24),0,1);m.g=r.g;m.f=r.f;r.a++;m.a=r.a}return r},
  pinta(s,g,P2){form(()=>c.roundRect(-320,205,640,90,10),'#8fcf6e',()=>blob(()=>c.rect(-330,222,660,90),'#c9824a'),4);
   for(const q of s.ca){const[x,y]=P2(q.x,q.y);form(()=>c.roundRect(x-13,y-13,26,26,4),q.h>1?'#c98a4b':'#e0ab6c',()=>line(()=>{c.moveTo(x-13,y-13);c.lineTo(x+13,y+13);c.moveTo(x+13,y-13);c.lineTo(x-13,y+13)},3,'#8a5228'),2.6)}
   if(s.gl){const[x,y]=P2(s.gl.x,s.gl.y);line(()=>{c.moveTo(x,y+20);c.quadraticCurveTo(x+6,y+34,x,y+46)},2);poderIco(s.gl.k,x,y)}
   for(const b of s.b){const[x,y]=P2(b.x+(b.ex||0),b.y+(b.ey||0));food(4,x,y,b.g?60:34,b.r)}
   /* línea de puntos: por dónde va a ir mi pastel */
   const yo=s.p.find(p=>p.l==g.l),i=g.m;if(i.h&&yo){const b=this.tiro(yo,i.g,i.f);for(let k=0;k<11;k++){for(let q=0;q<4;q++){b.vy+=520*.016;b.vx+=s.vi*.016;b.x+=b.vx*.016;b.y+=b.vy*.016}const[x,y]=P2(b.x,b.y);blob(()=>el(x,y,5-k*.32,5-k*.32),'#fff')}}
   const w=s.vi*(g.fl?-1:1);txt('Viento',0,-212,15);if(Math.abs(w)<12)txt('en calma',0,-192,15);else line(()=>{const L=Math.abs(w)*.4,d=Math.sign(w);c.moveTo(-d*L,-196);c.lineTo(d*L,-196);c.lineTo(d*(L-9),-204);c.moveTo(d*L,-196);c.lineTo(d*(L-9),-188)},5,'#4a7fe0');
   for(const p of s.p){const[x,y]=P2(p.x,p.y-88);form(()=>c.roundRect(x-32,y,64,11,5),'#fff',()=>blob(()=>c.rect(x-32,y,64*p.hp/100,12),p.hp>50?'#58b848':p.hp>25?'#ffd15c':'#e2504a'),2.6)}}},

 /* ---------- menkibol: fútbol con una bola loca ---------- */
 menkibol:{
  DU:100,nueva(){const s=baseS();s.re=100;s.p=[0,1,2,3].map(l=>jug(l,0,0));for(const p of s.p)p.su=0;this.saca(s,R()<.5?0:1);s.lt=11;s.lo='';return s},
  saca(s,q){s.f='ini';s.ft=0;s.ba={x:0,y:q?-34:34,vx:0,vy:0,fu:0,u:-1,r:0};s.lo='';s.lt=9;const y=[130,215,-130,-215],x=[-50,40,50,-40];s.p.forEach(p=>{const{a0,b0,su}=p;Object.assign(p,jug(p.l,x[p.l],y[p.l]),{a0,b0,su})})},
  paso(s,I,dt){s.t+=dt;s.ft+=dt;if(s.f=='ini'){if(HO&&s.ft>1.2){s.f='juega';s.ft=0;ev(s,'ya')}return}if(s.f=='fin')return;
   if(s.f=='gol'){if(HO&&s.ft>3.6){if(Math.max(...s.mk)>=5||s.re<=0)aFin(s,s.mk[0]>s.mk[1]?0:1);else this.saca(s,s.ug?0:1)}return}
   const b=s.ba;if(HO){s.re-=dt;if(s.re<=0&&s.mk[0]!=s.mk[1])return aFin(s,s.mk[0]>s.mk[1]?0:1);if(s.re<-30)return aFin(s,-1);
    if((s.lt-=dt)<0){s.lo=s.lo?'':['grande','loca','veloz','mini'][R()*4|0];s.lt=s.lo?8:7;if(s.lo)ev(s,'bola',b.x,b.y,s.lo)}}
   const rb=s.lo=='grande'?24:s.lo=='mini'?9:14;
   for(const p of s.p){const i=I[p.l]||nada;p.su=Math.min(1,p.su+dt/26);const cerca=dis(p,b)<rb+30;
    if(toco(p,i,'b')&&!p.cb&&p.st<=0){p.cb=2.2;p.da=.24;p.gg=0;p.vx=Math.cos(p.d)*430;p.vy=sin(p.d)*430;ev(s,'zas',p.x,p.y)}
    if(p.st<=0&&!p.da){if(i.h)p.c=Math.min(1,p.c+dt/.6);else if(p.c>0){if(cerca){const me=eq(p.l)?1:-1;let a=p.d;const ag=Math.atan2(me*262-b.y,clamp(b.x,-45,45)-b.x);if(Math.abs(Math.atan2(sin(a-ag),Math.cos(a-ag)))<.75)a=ag+Math.atan2(sin(a-ag),Math.cos(a-ag))*.35;const S=p.su>=1&&p.c>.85,v=S?720:250+p.c*330;b.vx=Math.cos(a)*v;b.vy=sin(a)*v;b.fu=S?1.4:0;b.u=p.l;b.li=.35;if(S)p.su=0;else p.su=Math.min(1,p.su+.08);ev(s,S?'super':'patea',b.x,b.y,p.c)}p.c=0}}else p.c=0;
    camina(p,i,(i.h?115:168),dt);p.x=clamp(p.x,-186,186);p.y=clamp(p.y,-246,246);
    if(p.da>0&&!p.gg)for(const o of s.p)if(eq(o.l)!=eq(p.l)&&!o.st&&dis(p,o)<38){p.gg=1;o.st=.75;o.vx=p.vx*.5;o.vy=p.vy*.5;o.c=0;ev(s,'golpe',o.x,o.y,.4)}
    /* llevar la bola: se queda pegada delante de quien la toca con calma */
    if(!p.st&&b.li<=0&&!b.fu&&dis(p,b)<rb+21){const x=p.x+Math.cos(p.d)*(rb+13),y=p.y+sin(p.d)*(rb+13);b.vx+=((x-b.x)*9+p.vx-b.vx)*Math.min(1,dt*9);b.vy+=((y-b.y)*9+p.vy-b.vy)*Math.min(1,dt*9);b.u=p.l}
    if(b.fu>0&&eq(p.l)!=eq(b.u)&&!p.st&&dis(p,b)<rb+20){p.st=.9;p.vx=b.vx*.4;p.vy=b.vy*.4;b.vx*=.55;b.vy*=.55;b.fu=0;ev(s,'golpe',p.x,p.y,1)}}
   for(let i=0;i<4;i++)for(let j=i+1;j<4;j++){const p=s.p[i],o=s.p[j],d=dis(p,o);if(d<32&&d>0){const m=(32-d)/2,u=(o.x-p.x)/d,v=(o.y-p.y)/d;p.x-=u*m;p.y-=v*m;o.x+=u*m;o.y+=v*m}}
   b.li=Math.max(0,(b.li||0)-dt);b.fu=Math.max(0,b.fu-dt);const fr=b.fu?.2:s.lo=='veloz'?.35:1.05;b.vx*=1-Math.min(1,fr*dt);b.vy*=1-Math.min(1,fr*dt);if(s.lo=='loca'){const k=sin(s.t*7)*5*dt,x=b.vx;b.vx=x*Math.cos(k)-b.vy*sin(k);b.vy=x*sin(k)+b.vy*Math.cos(k)}
   b.x+=b.vx*dt;b.y+=b.vy*dt;b.r+=Math.hypot(b.vx,b.vy)*dt*.04;if(Math.abs(b.x)>200-rb){b.x=Math.sign(b.x)*(200-rb);b.vx*=-.8}
   if(Math.abs(b.y)>260-rb){if(Math.abs(b.x)<66-rb*.4){if(Math.abs(b.y)>266&&HO){const g=b.y<0?0:1;s.mk[g]++;s.ug=g;s.f='gol';s.ft=0;ev(s,'gol',b.x,b.y,[g,b.u])}}else{b.y=Math.sign(b.y)*(260-rb);b.vy*=-.8}}},
  bot(s,l,m,N){const p=s.p.find(q=>q.l==l),b=s.ba,e=eq(l),me=e?1:-1,am=s.p.find(q=>q.l!=l&&eq(q.l)==e),r={...nada,b:m.b||0},db=dis(p,b),voy=db<dis(am,b)+8,tengo=db<44&&b.u==l;let tx,ty;
   if(tengo){tx=tino(N.err*70);ty=me*250;if(m.ch){r.h=1;if(p.c>=m.ch){r.h=0;m.ch=0}}else if(Math.abs(p.y-me*260)<250&&R()<.45+N.arr*.35){m.ch=Math.abs(p.y-me*260)<120?.3:.55+R()*.4;if(p.su>=1)m.ch=.97;r.h=1}
    const o=s.p.find(q=>eq(q.l)!=e&&dis(q,p)<60);if(o&&N.arr>.5)tx=p.x+(p.x-o.x)*2}
   else{m.ch=0;if(voy){const q=.25*N.arr;tx=b.x+b.vx*q;ty=b.y+b.vy*q-me*10;/* rodea la bola para no patearla hacia su propio arco */if((p.y-b.y)*me>4)tx+=(p.x<b.x?-1:1)*34,ty-=me*44;const o=s.p.find(o=>o.l==b.u&&eq(o.l)!=e);if(o&&dis(p,o)<72&&!p.cb&&R()<N.arr*.3)r.b++}
    else{const at=eq(b.u<0?l:b.u)==e;tx=at?-Math.sign(b.x||1)*80:clamp(b.x*.5,-50,50);ty=at?b.y+me*90:-me*Math.min(225,Math.abs(-me*225-b.y)*.5+110)}}
   const h=hacia(p,tx+tino(N.err*26),ty);const k=h.d<8?0:1;r.x=h.x*k;r.y=h.y*k;return r},
  pinta(s,g,P2){for(let i=0;i<8;i++)blob(()=>c.rect(-200,-260+i*65,400,65),i%2?'#7cc65c':'#8bd16a');for(const k of[-1,1])form(()=>c.roundRect(-66,k>0?258:-282,132,24,5),'#ffffffaa',()=>line(()=>{for(let i=-6;i<7;i++){c.moveTo(i*12,k*250);c.lineTo(i*12+8,k*290)}},1.5,'#8fa8c8'),3.4);
   line(()=>{c.rect(-198,-258,396,516);c.moveTo(-198,0);c.lineTo(198,0);c.moveTo(48,0);c.arc(0,0,48,0,PI*2);c.rect(-95,-258,190,64);c.rect(-95,194,190,64)},3.4,'#ffffffcc');
   const b=g.re?g.re.b:s.ba,[x,y]=P2(b.x+(b.ex||0),b.y+(b.ey||0)),rb=s.lo=='grande'?24:s.lo=='mini'?9:14;if(b.fu>0||s.lo=='veloz')for(let i=1;i<6;i++){c.globalAlpha=.5-i*.08;const[u,v]=P2(b.x-b.vx*i*.014,b.y-b.vy*i*.014);blob(()=>el(u,v,rb*(1.15-i*.12),rb*(1.15-i*.12)),b.fu>0?'#ff8a2e':'#8fd8ff');c.globalAlpha=1}
   blob(()=>el(x,y+rb*.8,rb,rb*.4),'#29235a33');at(x,y,b.r||0,()=>{form(()=>el(0,0,rb,rb),s.lo=='loca'?'#ffd6f0':'#fff',()=>{for(let i=0;i<5;i++)at(0,0,i*PI*2/5,()=>blob(()=>el(0,-rb*.78,rb*.3,rb*.26),s.lo=='loca'?'#c04fe0':'#29235a'));blob(()=>el(0,0,rb*.32,rb*.32),s.lo=='loca'?'#c04fe0':'#29235a')},2.8)})}},

 /* ---------- roba la Ancestral: lleva la fruta del rival a tu base y cuida la tuya ---------- */
 fruta:{
  DU:110,OB:[[-105,60,30],[105,-60,30],[0,0,34],[-120,-95,24],[120,95,24]],MA:[[-150,10,38],[150,-10,38],[-55,-150,30],[55,150,30]],
  nueva(){const s=baseS();s.re=110;s.tr=[];s.p=[jug(0,-60,205),jug(1,60,205),jug(2,60,-205),jug(3,-60,-205)];s.fr=[{x:0,y:218,q:-1,s:0,c:1},{x:0,y:-218,q:-1,s:0,c:1}];return s},
  base:e=>({x:0,y:e?-218:218}),
  suelta(s,p){for(const f of s.fr)if(f.q==p.l){f.q=-1;f.c=0;f.s=7;f.x=clamp(p.x+(HO?tino(30):0),-180,180);f.y=p.y}},
  paso(s,I,dt){s.t+=dt;s.ft+=dt;if(s.f=='ini'){if(HO&&s.ft>1.2){s.f='juega';s.ft=0;ev(s,'ya')}return}if(s.f=='fin')return;
   if(HO){s.re-=dt;if(s.re<=0&&(s.mk[0]!=s.mk[1]||s.re<-30))return aFin(s,s.mk[0]==s.mk[1]?-1:s.mk[0]>s.mk[1]?0:1)}
   for(const p of s.p){const i=I[p.l]||nada,e=eq(p.l),lleva=s.fr.some(f=>f.q==p.l);p.gol=Math.max(0,(p.gol||0)-dt);
    if(toco(p,i,'a')&&!p.ca&&p.st<=0){p.ca=.95;p.da=.2;p.gg=0;const v=lleva?300:420;p.vx=Math.cos(p.d)*v;p.vy=sin(p.d)*v;ev(s,'zas',p.x,p.y)}
    if(toco(p,i,'b')&&!p.cb&&p.st<=0){p.cb=6;if(HO){s.tr.push({x:p.x-Math.cos(p.d)*26,y:p.y-sin(p.d)*26,e,t:18});if(s.tr.length>6)s.tr.shift()}ev(s,'cascara',p.x,p.y)}
    camina(p,i,lleva?142:172,dt);for(const[x,y,r]of this.OB){const d=Math.hypot(p.x-x,p.y-y);if(d<r+15&&d>0){p.x=x+(p.x-x)/d*(r+15);p.y=y+(p.y-y)/d*(r+15)}}p.x=clamp(p.x,-186,186);p.y=clamp(p.y,-248,248);
    if(p.da>0&&!p.gg)for(const o of s.p)if(eq(o.l)!=e&&o.st<=0&&!o.z&&dis(p,o)<42){p.gg=1;o.st=.85;o.z=1.7;o.vx=p.vx*.8;o.vy=p.vy*.8;this.suelta(s,o);ev(s,'golpe',o.x,o.y,.7)}
    if(HO&&p.st<=0)for(let k=s.tr.length;k--;){const t=s.tr[k];if(t.e!=e&&Math.hypot(t.x-p.x,t.y-p.y)<21){s.tr.splice(k,1);p.st=1;p.vx*=1.4;p.vy*=1.4;this.suelta(s,p);ev(s,'resbala',p.x,p.y)}}
    if(HO&&p.st<=0){const mia=s.fr[e],suya=s.fr[1-e];if(suya.q<0&&!lleva&&dis(p,suya)<30){suya.q=p.l;suya.c=0;ev(s,'roba',p.x,p.y,p.l)}
     if(mia.q<0&&!mia.c&&dis(p,mia)<30){Object.assign(mia,this.base(e),{c:1});ev(s,'vuelve',p.x,p.y,e)}
     if(suya.q==p.l&&Math.hypot(p.x-0,p.y-this.base(e).y)<44){Object.assign(suya,this.base(1-e),{q:-1,c:1});s.mk[e]++;ev(s,'gol',p.x,p.y,[e,p.l]);if(s.mk[e]>=3)return aFin(s,e)}}}
   for(const f of s.fr){if(f.q>=0){const p=s.p.find(p=>p.l==f.q);f.x=p.x;f.y=p.y}else if(!f.c&&HO&&(f.s-=dt)<0){Object.assign(f,this.base(s.fr.indexOf(f)),{c:1});ev(s,'vuelve',f.x,f.y,s.fr.indexOf(f))}}
   if(HO)s.tr=s.tr.filter(t=>(t.t-=dt)>0);for(let i=0;i<4;i++)for(let j=i+1;j<4;j++){const p=s.p[i],o=s.p[j],d=dis(p,o);if(d<30&&d>0){const m=(30-d)/2,u=(o.x-p.x)/d,v=(o.y-p.y)/d;p.x-=u*m;p.y-=v*m;o.x+=u*m;o.y+=v*m}}},
  bot(s,l,m,N){const p=s.p.find(q=>q.l==l),e=eq(l),mia=s.fr[e],suya=s.fr[1-e],B=this.base(e),r={...nada,a:m.a||0,b:m.b||0},lad=mia.q>=0&&s.p.find(q=>q.l==mia.q),at=l%2==0;let t;
   if(suya.q==l)t=B;else if(lad&&(!at||dis(p,lad)<150))t={x:lad.x+lad.vx*.3*N.arr,y:lad.y+lad.vy*.3*N.arr};else if(!mia.c&&mia.q<0&&(!at||dis(p,mia)<120))t=mia;else if(suya.q>=0){const c2=s.p.find(q=>q.l==suya.q),z=s.p.filter(q=>eq(q.l)!=e).sort((a,b)=>dis(a,c2)-dis(b,c2))[0];t=z}else if(at||s.re<35&&s.mk[e]<=s.mk[1-e])t=suya;else{const z=s.p.filter(q=>eq(q.l)!=e).sort((a,b)=>dis(a,B)-dis(b,B))[0];t=dis(z,B)<190?z:{x:sin(s.t+l)*70,y:B.y*.62}}
   const h=hacia(p,t.x+tino(N.err*30),t.y);let x=h.x,y=h.y;for(const[ox,oy,R0]of this.OB){const a=ox-p.x,b=oy-p.y,d=Math.hypot(a,b);if(d<R0+46&&a*x+b*y>0){const s2=x*b-y*a>0?1:-1;x+=b/d*s2*1.1;y-=a/d*s2*1.1}}for(const q of s.tr)if(q.e!=e){const a=q.x-p.x,b=q.y-p.y,d=Math.hypot(a,b);if(d<60&&N.arr>.5){x-=a/d*.9;y-=b/d*.9}}const d=Math.hypot(x,y)||1;r.x=x/d;r.y=y/d;
   const o=s.p.find(q=>eq(q.l)!=e&&!q.st&&!q.z&&dis(q,p)<72);if(o&&!p.ca&&suya.q!=l&&R()<N.arr*.7){const k=hacia(p,o.x,o.y);r.x=k.x;r.y=k.y;r.a++}if(suya.q==l&&!p.cb&&s.p.some(q=>eq(q.l)!=e&&dis(q,p)<110)&&R()<N.arr*.4)r.b++;return r},
  pinta(s,g,P2){for(let j=0;j<8;j++)for(let i=0;i<6;i++)blob(()=>c.rect(-200+i*67,-260+j*65,67,65),(i+j)%2?'#f0d79a':'#f6e0aa');line(()=>c.roundRect(-200,-260,400,520,18),6);
   for(const e of[0,1]){const[x,y]=P2(0,this.base(e).y),f=(e==(g.fl?1:0))?'#4a7fe0':'#e2604a';blob(()=>el(x,y,50+sin(T*3)*2,42),f+'55');line(()=>el(x,y,46,38),4,f);blob(()=>el(x,y+6,20,9),'#29235a33')}
   for(const t of s.tr){const[x,y]=P2(t.x,t.y);at(x,y,t.t%1<.5?.05:0,()=>{for(const a of[-.9,0,.9])at(0,0,a,()=>form(()=>{c.moveTo(-5,0);c.quadraticCurveTo(-7,13,0,18);c.quadraticCurveTo(7,13,5,0)},'#ffd84a',0,2.2))})}
   for(const[ox,oy,r]of this.OB){const[x,y]=P2(ox,oy);form(()=>{c.moveTo(x-r,y+r*.5);c.quadraticCurveTo(x-r*1.1,y-r*.7,x-r*.2,y-r);c.quadraticCurveTo(x+r*1.1,y-r*.9,x+r,y+r*.5);c.quadraticCurveTo(x,y+r*.95,x-r,y+r*.5)},'#a9a2c4',()=>{blob(()=>el(x+r*.5,y+r*.4,r*.9,r*.8),'#847da5');blob(()=>el(x-r*.4,y-r*.5,r*.4,r*.2,-.5),'#cfcae2')},3)}
   for(const f of s.fr){if(f.q>=0)continue;const[x,y]=P2(f.x,f.y);blob(()=>el(x,y,28+sin(T*5)*3,28+sin(T*5)*3),'#fff3b0aa');food(5,x,y-6+sin(T*3)*3,42,0)}},
  encima(s,g,P2){for(const[x0,y0,r]of this.MA){const[x,y]=P2(x0,y0),d=s.p.some(p=>p.l==g.l&&Math.hypot(p.x-x0,p.y-y0)<r+8);c.globalAlpha=d?.45:.96;form(()=>{for(let i=0;i<=9;i++){const a=i*PI*2/9;c[i?'quadraticCurveTo':'moveTo'](...(i?[x+Math.cos(a-PI/9)*r*1.35,y+sin(a-PI/9)*r*1.1]:[]),x+Math.cos(a)*r*.95,y+sin(a)*r*.8)}},'#5aa845',()=>{for(let i=0;i<6;i++)blob(()=>el(x+(azar(i+x0)-.5)*r*1.4,y+(azar(i+9)-.5)*r,r*.3,r*.2),'#6fc257')},3);c.globalAlpha=1}}}};

/* ---------- dibujos que se usan en varios ---------- */
const PODERES={gigante:['#ffd15c','¡Gigante!'],rayo:['#8fd8ff','¡Turbo!'],hielo:['#cdeeff','¡Rival en hielo!'],triple:['#ffb0c8','¡Pastel triple!'],cura:['#a6e3b8','¡Más vida!'],grande:['#fff','¡Bola gigante!'],loca:['#fff','¡Bola loca!'],veloz:['#fff','¡Bola veloz!'],mini:['#fff','¡Bola mini!']};
function poderIco(k,x,y){at(x,y,0,()=>{form(()=>el(0,0,20,20),PODERES[k][0],()=>blob(()=>el(-7,-9,7,4,-.5),'#fffb'),3);
 if(k=='gigante')line(()=>{c.moveTo(0,9);c.lineTo(0,-9);c.moveTo(-7,-3);c.lineTo(0,-10);c.lineTo(7,-3)},4);
 if(k=='rayo')form(()=>{c.moveTo(2,-12);c.lineTo(-8,2);c.lineTo(-1,2);c.lineTo(-3,12);c.lineTo(8,-3);c.lineTo(1,-3);c.closePath()},'#ffd84a',0,2.2);
 if(k=='hielo')line(()=>{for(let i=0;i<3;i++){const a=i*PI/3;c.moveTo(Math.cos(a)*11,sin(a)*11);c.lineTo(-Math.cos(a)*11,-sin(a)*11)}},3.4,'#3aa3dd');
 if(k=='triple')for(const i of[-1,0,1])food(4,i*9,i?3:-5,17,0);if(k=='cura')line(()=>{c.moveTo(0,-9);c.lineTo(0,9);c.moveTo(-9,0);c.lineTo(9,0)},6,'#2f8f50')},1+sin(T*5)*.06)}
/* Cada Menki se dibuja una sola vez en seis poses: así caben cuatro en pantalla sin que pese en el teléfono */
const POSES={q:{mouth:.1,aL:.4,aR:.4},a:{mouth:.25,aL:1,aR:.1,tilt:.09,ear:.25,jump:9},b:{mouth:.25,aL:.1,aR:1,tilt:-.09,ear:-.1},c:{aL:1.25,aR:1.25,hL:-.4,hR:-.4,sq:.07,eye:.5,puff:1.1,sud:.6,ear:-.2},o:{uf:1,mouth:.6,aL:2.2,aR:2.2,ear:.9},g:{happy:1,mouth:.6,aL:2.5,aR:2.5,jump:16,ear:-.2},n:{eye:0,sad:1,ear:1.8,aL:.2,aR:.2,headY:16}};
function poses(ro){const q={},hace=k=>{const e=lienzo(170,176),o=c;c=e.getContext('2d');c.lineJoin=c.lineCap='round';c.setTransform(.36,0,0,.36,85,170);try{at(0,-(POSES[k].jump||0),0,()=>actua(ro,POSES[k],1.3))}finally{c=o}return e};return k=>q[k]||(q[k]=hace(k))}
const pon=(im,x,y,t,rev,a=0,sx=1,sy=1)=>{c.save();c.translate(x,y);c.rotate(a);c.scale(rev?-sx:sx,sy);c.drawImage(im,-t/2,-t*1.0,t,t*176/170);c.restore()};

/* ---------- palanca y botones, para el dedo y el teclado ---------- */
const nuevoMando=()=>({x:0,y:0,h:0,a:0,b:0,c:0,g:.95,f:.6,id:null,ox:0,oy:0,px:0,py:0,bt:{},k:{}});
/* los lugares salen de ajustes.js: cada quien puede moverlos */
const botonDe=(x,y,l,gr='palanca')=>toque(gr,l,x,y);
function tira(m,x,y){const J=lugar('palanca','p')[2],P=AJ.fija;let a=x-m.ox,b=y-m.oy;const d=Math.hypot(a,b);if(d>J){if(!P){m.ox+=a*(1-J/d);m.oy+=b*(1-J/d)}a*=J/d;b*=J/d}m.px=m.ox+a;m.py=m.oy+b;const q=Math.hypot(a,b)<9?0:1;m.x=a/J*q;m.y=b/J*q}
function mandoDedo(m,id,x,y,on,l=['a','b']){if(on==1){const k=botonDe(x,y,l);if(k){m.bt[id]=k;m[k]++;if(k=='a')m.h=1;return}if(m.id!==null)return;if(AJ.fija){const[u,v,r]=lugar('palanca','p');if(Math.hypot(x-u,y-v)>r+60)return;m.id=id;m.ox=u;m.oy=v;tira(m,x,y)}else if(x<V.vw/2-190||y>60){m.id=id;m.ox=m.px=x;m.oy=m.py=y}}
 else if(on==2){if(id===m.id)tira(m,x,y)}
 else{if(id===m.id){m.id=null;m.x=m.y=0}if(m.bt[id]){if(m.bt[id]=='a')m.h=0;delete m.bt[id]}}}
const TEC={ArrowUp:'u',w:'u',W:'u',ArrowDown:'d',s:'d',S:'d',ArrowLeft:'l',a:'l',A:'l',ArrowRight:'r',d:'r',D:'r',' ':'A',j:'A',J:'A',Shift:'B',k:'B',K:'B',l:'C',L:'C',Enter:'A'};
function mandoTecla(m,k,on,rep){const z=TEC[k];if(!z)return false;if(rep)return true;m.k[z]=on;if(z=='A'){m.h=on;if(on)m.a++}else if(z=='B'){if(on)m.b++}else if(z=='C'){if(on)m.c++}else{const x=(m.k.r?1:0)-(m.k.l?1:0),y=(m.k.d?1:0)-(m.k.u?1:0),q=x&&y?.707:1;m.x=x*q;m.y=y*q}return true}
function pintaMando(m,l,gr='palanca'){const J=lugar('palanca','p')[2];let P=m.id!==null?[m.ox,m.oy,m.px,m.py]:null;if(!P&&AJ.fija&&gr=='palanca'&&tactil.matches){const[u,v]=lugar(gr,'p');P=[u,v,u,v]}
 if(P){c.globalAlpha=AJ.opa*.55;form(()=>el(P[0],P[1],J,J),'#ffffff88',0,3);c.globalAlpha=AJ.opa*.94;form(()=>el(P[2],P[3],J*.46,J*.46),'#fff',0,3.4);c.globalAlpha=1}
 for(const[k,t,cd,f]of l){const[x,y,r]=lugar(gr,k),on=k=='a'&&m.h;c.globalAlpha=AJ.opa*(cd?.6:1);form(()=>el(x,y,r,r),on?'#ffe28a':f||'#fff',()=>cd&&blob(()=>{c.moveTo(x,y);c.arc(x,y,r+3,-PI/2,-PI/2+PI*2*Math.min(1,cd))},'#29235a66'),3.6);c.globalAlpha=Math.min(1,AJ.opa+.25);txt(t,x,y+r*.12,r*.375);c.globalAlpha=1}}

/* ===== duelos.js ===== */
/* Duelos en línea: sala de espera, conexión entre los teléfonos, marcador, caritas, revancha y liga.
   Las reglas de cada duelo están en combate.js. El servidor arma la sala, pone la hora de inicio y paga una sola vez. */
let DU=null,duT; // la sala en la que estoy
const DUELOS={
 sumo:{n:'Sumo de Menkis',e:'1 contra 1',d:'Empuja a tu rival fuera de la plataforma antes de que se rompa. Gana quien llegue a 3.',h:'Mantén EMPUJAR para cargar y suelta. SALTAR esquiva, pero rompe el piso.',
  c:[['Mover','Arrastra el dedo por la pantalla, o usa las flechas.'],['Empujar','Mantén el botón (tecla J) para cargar y suéltalo cerca de tu rival. Más carga, más fuerza.'],['Saltar','Botón Saltar (tecla K). Esquiva el empujón, pero rompe el piso donde caes.'],['Ganar','Saca a tu rival de la plataforma. Gana quien llegue a 3.']]},
 pastel:{n:'Guerra de pasteles',e:'1 contra 1',d:'Lanza pasteles sobre las cajas. Cuida el viento y dale a los globos. Gana quien llegue a 2.',h:'Arrastra el dedo hacia atrás, como una resortera, y suelta para lanzar. Con teclado: W y S apuntan y espacio carga.',
  c:[['Lanzar','Arrastra el dedo hacia atrás, como una resortera, y suelta. Con teclado: W y S apuntan, espacio carga.'],['Moverte','Botones ◀ ▶ y Saltar, para esquivar los pasteles.'],['Cuidado','El viento desvía el tiro. Dale a los globos: traen ayudas.'],['Ganar','Pégale a tu rival hasta tumbarlo. Gana quien llegue a 2.']]},
 menkibol:{n:'Menkibol',e:'2 contra 2',d:'Fútbol con una bola que se vuelve loca. Carga el supertiro para tumbar a todos.',h:'Mantén PATEAR para cargar. BARRIDA le quita la bola a otro. Con la barra llena sale el supertiro.',
  c:[['Mover','Arrastra el dedo por la pantalla, o usa las flechas. Al tocar la bola la llevas contigo.'],['Patear','Mantén el botón (tecla J) para cargar y suelta. Con la barra llena sale el supertiro, que tumba a todos.'],['Barrida','Con este botón (tecla K) le quitas la bola a otro.'],['Ganar','Mete más goles que el otro equipo.']]},
 fruta:{n:'Roba la Ancestral',e:'2 contra 2',d:'Llévate la fruta de los rivales a tu base y no dejes que se lleven la tuya. Gana quien llegue a 3.',h:'GOLPE tumba al que lleva tu fruta. CÁSCARA deja una trampa. En los arbustos no te ven.',
  c:[['Mover','Arrastra el dedo por la pantalla, o usa las flechas. En los arbustos no te ven.'],['Golpe','Con este botón (tecla J) tumbas a quien lleve tu fruta.'],['Cáscara','Con este botón (tecla K) dejas una trampa en el suelo.'],['Ganar','Trae la fruta de los rivales a tu base y cuida la tuya. Gana quien llegue a 3.']]}};
const mio=d=>d.jugadores.find(j=>j.yo),dos=m=>m=='menkibol'||m=='fruta';
const COPAS=[[0,'Bronce','#c98a4b'],[100,'Plata','#b9c0d4'],[250,'Oro','#f3ba42'],[500,'Diamante','#5fd0f2'],[900,'Madera','#9a6236']],rangoCopas=n=>COPAS.reduce((a,r,i)=>n>=r[0]?i:a,0);
const CARITAS=['😂','😡','😱','👏','😴','❤️'];

/* ---------- conexión: canal en vivo y, si no conecta, mensajes por el servidor ---------- */
const enlace={ok:false,canal:null,ult:0,
 abre(id,cb){this.cierra();this.id=id;this.cb=cb;this.vivo=true;this.viv={};this.canal=back.canal?.(id,m=>{this.viv[m.l]=now();cb(m)},s=>this.ok=s)||null;this.ciclo(id)},
 cierra(){this.vivo=false;this.ok=false;this.canal?.cierra();this.canal=null},
 manda(m){this.m=m;if(this.ok)this.canal.manda(m)},
 /* si todos responden por el canal, el servidor solo se consulta cada 2 segundos; si no, tres veces por segundo */
 async ciclo(id){while(this.vivo&&this.id===id){const t=now(),lento=this.ok&&this.otros?.().every(l=>now()-(this.viv[l]||0)<2500);if(this.m&&back.rele)try{const r=await back.rele(id,this.m);if(this.id===id&&this.vivo)for(const m of r?.m||[])this.cb(m)}catch{}
  await new Promise(r=>setTimeout(r,Math.max(60,(lento?2000:260)-(now()-t))))}}};
const chico=s=>JSON.parse(JSON.stringify(s,(k,v)=>k=='ex'||k=='ey'?undefined:typeof v=='number'?Math.round(v*100)/100:v));

const GD={free:1,
 init(g){const d=DU.d,yo=mio(d);g.modo=d.modo;g.C=COMB[d.modo];g.js=d.jugadores;g.l=yo.lugar;g.fl=yo.lugar>1;g.m=nuevoMando();g.I={};g.ia={};g.s=g.C.nueva();g.evi=0;g.vio={};g.ent=0;g.seq=0;g.car=[];g.nc=0;g.sp={};g.hu=[];g.re=null;g.fa={};g.zo=0;for(const j of g.js){g.sp[j.lugar]=poses(j.puesto);g.fa[j.lugar]=1}
  const otros=g.js.filter(j=>!j.bot&&!j.yo).map(j=>j.lugar);g.otros=otros;enlace.otros=()=>otros;enlace.m=null;if(otros.length)enlace.abre(d.id,m=>this.llega(g,m))},
 /* lleva la pelea la persona con el lugar más bajo que siga conectada */
 manda(g){const t=now();for(const l of g.otros)if(l<g.l&&(g.vio[l]?t-g.vio[l]<4500:g.el<7))return false;return true},
 llega(g,m){if(cur!==g||m.l==null||m.l===g.l||!g.otros.includes(m.l))return;if(m.n<=(g.ult?.[m.l]||0))return;(g.ult=g.ult||{})[m.l]=m.n;g.vio[m.l]=now();if(m.i)g.I[m.l]=m.i;
  if(m.e&&m.e[0]>(g.ec?.[m.l]||0)){(g.ec=g.ec||{})[m.l]=m.e[0];this.carita(g,m.l,m.e[1])}
  if(m.s&&!this.manda(g)){const v=g.s,s=m.s,ida=m.t?.[g.l]?clamp((now()-m.t[g.l])/1000,0,.35):.12;g.s=s;for(let r=ida;r>0;r-=.02)this.corre(g,Math.min(.02,r),false);
   /* lo que cambió de sitio se acomoda suave, sin saltos */
   const junta=(a,b)=>{if(!a||!b)return;const x=a.x+(a.ex||0)-b.x,y=a.y+(a.ey||0)-b.y;if(Math.hypot(x,y)<130){b.ex=x;b.ey=y}};if(v.ro===s.ro&&v.f===s.f){v.p.forEach((p,k)=>junta(p,s.p[k]));if(v.ba)junta(v.ba,s.ba)}}
  if(m.s)(g.th=g.th||{})[m.l]=now();g.te=g.te||{};if(m.q)g.te[m.l]=m.q},
 corre(g,dt,ho){HO=ho;const I={...g.I};I[g.l]=this.miInput(g);const n=NIV[DU?.d?.nivel??1];for(const j of g.js){const solo=!j.bot&&!j.yo&&g.el>7&&now()-(g.vio[j.lugar]||0)>4500;if(j.bot||solo){const m=g.ia[j.lugar]||(g.ia[j.lugar]={t:0,m:{}});if(ho&&(m.t-=dt)<0){m.t=n.ve*(.6+R()*.8);m.i=g.C.bot(g.s,j.lugar,m.m,n);m.m.a=m.i.a;m.m.b=m.i.b;g.I[j.lugar]=m.i}I[j.lugar]=g.I[j.lugar]||nada}}
  g.C.paso(g.s,I,dt);HO=true},
 miInput(g){const m=g.m,k=g.fl?-1:1;return g.modo=='pastel'?{x:m.x*k,y:0,h:m.h,a:m.a,b:m.b,g:+m.g.toFixed(2),f:+m.f.toFixed(2)}:{x:+(m.x*k).toFixed(2),y:+(m.y*k).toFixed(2),h:m.h,a:m.a,b:m.b}},
 step(g,dt){g.el=(now()-g.t0)/1000;const ho=this.manda(g);if(g.el>=0)this.corre(g,dt,ho);const s=g.s;for(const p of[...s.p,s.ba])if(p?.ex||p?.ey){p.ex*=1-Math.min(1,dt*9);p.ey*=1-Math.min(1,dt*9)}
  if(g.modo=='pastel')this.apunta(g,dt);for(const e of s.ev)if(e[0]>g.evi){g.evi=e[0];this.suena(g,e)}
  /* lo último que pasó, para repetir el gol en cámara lenta */
  if(s.ba&&s.f=='juega'&&(g.th2=(g.th2||0)+dt)>.045){g.th2=0;g.hu.push({b:{...s.ba},p:s.p.map(p=>({...p}))});if(g.hu.length>48)g.hu.shift()}g.re=s.f=='gol'&&s.ft>1?g.hu[Math.min(g.hu.length-1,(s.ft-1)/2.5*g.hu.length|0)]:null;
  g.car=g.car.filter(q=>(q.t+=dt)<2.2);g.zo=Math.max(0,g.zo-dt*2.6);
  if(g.otros.length&&(g.ent-=dt)<0){const i=this.miInput(g),k=JSON.stringify(i);g.lat=(g.lat||0)+1;if(ho||k!==g.ki||g.lat>6){g.ki=k;g.lat=0;const m={l:g.l,n:++g.seq,i,q:now(),e:g.miC};if(ho){m.s=chico(s);m.t=g.te}enlace.manda(m)}g.ent=ho?.12:.13}
  if(s.f=='fin'&&s.ft>(g.pf||1.8)&&!g.pi){g.pf=s.ft+1.3;g.pi=1;rpc('duelo_ver',{p_duelo:DU.id,...((ho||s.ft>9)&&{p_fin:s.mk})}).then(r=>{if(cur!==g)return;g.pi=0;if(r.yo)apply(r);if(r.error){DU=null;enlace.cierra();g.on=false;return card('El duelo terminó',r.error,'Salir',closeGame)}if(r.duelo?.premio)terminaDuelo(r.duelo)}).catch(()=>g.pi=0)}},
 suena(g,[,k,x,y,v]){const[a,b]=this.P(g)(x,y),X=a*g.z,Y=b*g.z+g.cy,mia=q=>(q===1)===g.fl;
  if(k=='ya')return sfx('poder');if(k=='zas')return sfx('aletear');if(k=='salto'||k=='lanza')return sfx('salto');if(k=='patea')return sfx('rebote');if(k=='pum'||k=='cae'){pop(X,Y,'',k=='cae'?5:8);return sfx('pisar')}
  if(k=='golpe'){g.zo=.3+(+v||0)*.5;pop(X,Y,(+v||0)>.7?'¡PUM!':'',10);return sfx('malo')}if(k=='super'){g.zo=.8;pop(X,Y-30,'¡Supertiro!',14);return sfx('rugido',{vol:.4})}if(k=='plaf'){g.zo=.3;for(let i=0;i<9&&fx.length<70;i++)fx.push({x:X,y:Y,vx:(R()-.5)*330,vy:(R()-.8)*300,l:0,m:.6,r:4+R()*(v?9:5)});return sfx('pisar')}
  if(k=='dano')return pop(X,Y,'-'+v,0);if(k=='poder'||k=='bola'){pop(X,Y-20,PODERES[v]?.[1],10);return}if(k=='viento')return sfx('aletear');if(k=='cascara')return sfx('carta');if(k=='resbala'){pop(X,Y-20,'¡Resbalón!',6);return sfx('hipo')}
  if(k=='roba'){sfx('poder');return pop(X,Y-30,mia(eq(v))?'¡La tenemos!':'¡Nos roban!',8)}if(k=='vuelve')return sfx('atrapar',{i:2});if(k=='punto'){g.zo=.6;g.av=v<0?'¡Empate!':mia(v)?'¡Punto para ti!':'Punto del rival';return sfx(mia(v)?'fiesta':'fin')}
  if(k=='gol'){g.zo=1;const[e,l]=v,j=g.js.find(j=>j.lugar==l);g.av=eq(l)!==e?'¡Autogol!':g.modo=='fruta'?`¡Fruta de ${j?.nombre||''}!`:`¡Gol de ${j?.nombre||''}!`;pop(X,Y,'',16);return sfx(mia(e)?'fiesta':'fin')}
  if(k=='fin'){g.av=v<0?'¡Empate!':mia(v)?'¡Victoria!':'¡Terminó!';if(mia(v))sfx('fiesta');else sfx('fin')}},
 /* del campo a la pantalla; al equipo de arriba se le voltea para que siempre juegue abajo */
 P:g=>{const k=g.fl?-1:1,q=g.modo=='pastel'?1:k;return(x,y)=>[x*k,y*q]},
 draw(g){const s=g.s,P2=this.P(g);g.z=Math.min(V.vw/414,.98);g.cy=g.modo=='pastel'?345:334;const T1=g.zo*7;
  c.save();c.translate((R()-.5)*T1,g.cy+(R()-.5)*T1);c.scale(g.z,g.z);g.C.pinta(s,g,P2);
  const l=(g.re?g.re.p:s.p).map((p,k)=>[p,s.p[k]]).sort((a,b)=>(a[0].y-b[0].y)*(g.fl&&g.modo!='pastel'?-1:1));for(const[p,p1]of l)this.menk(g,p,p1,P2);g.C.encima?.(s,g,P2);
  for(const q of g.car){const p=s.p.find(p=>p.l==q.l),[x,y]=P2(p.x,p.y);at(x+20,y-84-q.t*9,0,()=>{form(()=>el(0,0,21,19),'#fff',0,3);c.font='24px sans-serif';c.textAlign='center';c.fillStyle='#000';c.fillText(CARITAS[q.k],0,9)},Math.min(1,q.t*7)*clamp((2.2-q.t)*4,0,1))}c.restore();
  this.marcador(g);const n=Math.ceil(-g.el);if(g.el<0){txt(n>3?'¡Prepárate!':n,0,300,n>3?44:80+(1- -g.el%1)*24);const h=DUELOS[g.modo].h,w=h.split(' ');let L='',y=350;for(const q of[...w,'\n']){if(q=='\n'||(L+q).length>38){txt(L,0,y,17);y+=23;L=''}L+=q+' '}}
  else if(s.f=='ini')txt(s.ft>.75?'¡Ya!':s.ro!=null?`Ronda ${s.ro+1}`:'¿Listos?',0,300,54);else if((s.f=='punto'||s.f=='gol'||s.f=='fin')&&g.av&&(!g.re))txt(g.av,0,290,Math.min(46,V.vw/9));if(g.re){txt('Repetición',0,130,22);line(()=>c.rect(-V.vw/2+8,64,V.vw-16,556),5,'#fff')}
  const yo=s.p.find(p=>p.l==g.l);if(g.modo=='pastel'){for(const[k,q,b]of[[-1,'◀','l'],[1,'▶','r']])if(tactil.matches){const[X,Y,R]=lugar('pastel',b);c.globalAlpha=AJ.opa;form(()=>el(X,Y,R,R),g.m.x==k?'#ffe28a':'#fff',0,3.4);txt(q,X,Y+R*.25,R*.7);c.globalAlpha=1}pintaMando({...g.m,id:null},tactil.matches?[['b','Saltar',0]]:[],'pastel')}
  else pintaMando(g.m,g.modo=='sumo'?[['a','Empujar',0],['b','Saltar',yo.cb/1.5]]:g.modo=='menkibol'?[['a',yo.su>=1?'¡SÚPER!':'Patear',0,yo.su>=1&&'#ffb0c8'],['b','Barrida',yo.cb/2.2]]:[['a','Golpe',yo.ca/.95],['b','Cáscara',yo.cb/6]]);
  /* caritas: un botón que las abre */
  const X=-V.vw/2+32;c.globalAlpha=.9;form(()=>el(X,118,21,21),'#fff',0,3);c.font='23px sans-serif';c.textAlign='center';c.fillStyle='#000';c.fillText('😀',X,126);if(g.ab)CARITAS.forEach((e,i)=>{form(()=>el(X+(i+1)*46,118,21,21),'#fff',0,3);c.fillText(e,X+(i+1)*46,126)});c.globalAlpha=1},
 menk(g,p,p1,P2){const s=g.s,[x,y0]=P2(p.x+(p.ex||0),p.y+(p.ey||0)),j=g.js.find(j=>j.lugar==p.l),yo=p.l==g.l,k=g.fl?-1:1,mi=eq(p.l)==eq(g.l);let y=y0+13;if(g.modo=='fruta'&&!mi&&g.C.MA.some(([a,b,r])=>Math.hypot(p.x-a,p.y-b)<r-4&&!s.p.some(q=>eq(q.l)==eq(g.l)&&Math.hypot(q.x-a,q.y-b)<r+14)))return;
  const v=Math.hypot(p.vx,p.vy);if(Math.abs(p.vx)>14)g.fa[p.l]=Math.sign(p.vx*k);const pas=v>30?((T*11+p.l)|0)%2:-1,gana=(s.f=='fin'&&s.gan==eq(p.l))||(s.f=='gol'&&s.ug==eq(p.l)),q=gana&&(T*4|0)%2?'g':p.st>0?'o':p.c>.05?'c':pas<0?'q':pas?'a':'b';let t=(g.modo=='pastel'?88:72)*(p.gi&&g.modo=='sumo'?1.5:1),z=p.z&&g.modo=='sumo'?sin((.5-p.z)/.5*PI)*46:0,ro=0,e=1;
  if(p.ca2){const u=Math.min(1,p.ca2/.9);e=1-u;ro=u*7;y+=u*60}blob(()=>el(x,y-1,t*.27*e,t*.1*e),'#29235a40');if(yo||mi)line(()=>el(x,y-1,t*.36*e,t*.15*e),3.4,yo?'#4a7fe0':'#8fb4f5');else line(()=>el(x,y-1,t*.34*e,t*.14*e),3,'#e2604a');
  const di=!s.lo||s.ba?1:1;if(g.modo!='pastel'&&yo&&!p.st&&di)at(x,y-1,p.d+(g.fl?PI:0),()=>blob(()=>{c.moveTo(t*.46,-7);c.lineTo(t*.46+12+p.c*26,0);c.lineTo(t*.46,7)},p.c>.8?'#e2504a':'#4a7fe0'));
  if(p.da>0)for(let i=1;i<4;i++){c.globalAlpha=.24-i*.05;const[a,b]=P2(p.x-p.vx*i*.03,p.y-p.vy*i*.03);pon(g.sp[p.l](q),a,b+13,t,g.fa[p.l]<0)}c.globalAlpha=p.z>0&&g.modo=='fruta'&&(T*14|0)%2?.4:1;pon(g.sp[p.l](q),x+(p.c>.6?sin(T*60)*1.6:0),y-z,t*Math.max(.05,e),g.modo=='pastel'?x>0:g.fa[p.l]<0,ro+(p.st>0?sin(T*22)*.16:0),1,p.c>0?1-p.c*.14:1);c.globalAlpha=1;
  if(p.hi)for(let i=0;i<3;i++)estrella(x+(i-1)*17,y-8,7,'#cdeeff',T+i);if(p.ve||(p1.su>=1&&(T*8|0)%2))estrella(x,y-t*.98,8,'#ffd84a',T*4);if(p.st>.2)for(let i=0;i<3;i++)estrella(x+Math.cos(T*7+i*2.1)*20,y-t*.84+sin(T*7+i*2.1)*6,6,'#ffd84a',T*4);
  if(s.fr?.some(f=>f.q==p.l))food(5,x,y-t*.98-6,38,sin(T*6)*.15);txt(yo?'Tú':j.nombre,x,y+16,13);
  if(p1.su!=null&&yo)form(()=>c.roundRect(x-22,y+21,44,7,3),'#fff',()=>blob(()=>c.rect(x-22,y+20,44*p1.su,9),p1.su>=1?'#ff6fa8':'#ffb52e'),2)},
 marcador(g){const s=g.s,yo=g.fl?1:0,w=Math.min(V.vw-18,400),j=(e,k)=>g.js.filter(q=>eq(q.lugar)==e).map(q=>q.yo?'Tú':q.nombre).join(' y ');for(const k of[-1,1]){const e=k<0?yo:1-yo,W2=w/2-34;form(()=>c.roundRect(k<0?-w/2:34,10,W2,40,14),k<0?'#4a7fe0':'#e2604a',0,3.4);c.font='800 15px "Baloo 2",sans-serif';c.textAlign='center';c.fillStyle='#fff';let n=j(e);while(n.length>4&&c.measureText(n).width>W2-46)n=n.slice(0,-2);c.fillText(n==j(e)?n:n+'…',k*(34+W2/2)-k*-14,36);txt(s.mk[e],k*52,40,30)}
  const r=s.re!=null?Math.ceil(s.re):null;form(()=>c.roundRect(-32,6,64,48,15),'#fff',0,3.4);txt(r==null?'VS':r>0?r:'Oro',0,38,r==null||r>0?25:19)},
 carita(g,l,k){g.car=g.car.filter(q=>q.l!=l);g.car.push({l,k,t:0});sfx('atrapar',{i:3})},
 diCarita(g,k){if(now()-(g.uc||0)<900)return;g.uc=now();g.miC=[++g.nc,k];g.ent=0;g.ki='';this.carita(g,g.l,k);for(const j of g.js)if(j.bot&&R()<.45)setTimeout(()=>cur===g&&this.carita(g,j.lugar,R()*6|0),700+R()*900)},
 dedo(g,id,x,y,on){const X=-V.vw/2+32;if(on==1&&Math.abs(y-118)<26){if(Math.abs(x-X)<24)return void(g.ab=!g.ab);if(g.ab){const k=Math.round((x-X)/46)-1;if(k>=0&&k<6){g.ab=false;return this.diCarita(g,k)}}}
  if(g.modo!='pastel')return mandoDedo(g.m,id,x,y,on);const m=g.m;
  if(on==1){if(tactil.matches){const k=botonDe(x,y,['l','r','b'],'pastel');if(k=='b'){m.b++;return}if(k){m.bt[id]='x';m.x=k=='l'?-1:1;return}}m.id=id;m.ox=x;m.oy=y;m.h=0}
  else if(on==2&&id===m.id){const a=m.ox-x,b=y-m.oy,d=Math.hypot(a,b);m.h=d>18?1:0;if(m.h){m.g=clamp(Math.atan2(b,Math.max(4,a)),-.1,1.45);m.f=clamp((d-18)/130,0,1)}}
  else if(!on){if(m.bt[id]){delete m.bt[id];m.x=0}if(id===m.id){m.id=null;if(m.h)m.a++;m.h=0}}},
 apunta(g,dt){const m=g.m;if(m.k.A){m.f=Math.min(1,m.f+dt*.95)}if(m.k.gu)m.g=Math.min(1.45,m.g+dt*1.1);if(m.k.gd)m.g=Math.max(-.1,m.g-dt*1.1)},
 tecla(g,k,on,rep){if(/^[1-6]$/.test(k)){if(on&&!rep)this.diCarita(g,k-1);return true}const m=g.m;if(g.modo!='pastel')return mandoTecla(m,k,on,rep);
  if(/^[wW]$/.test(k)){m.k.gu=on;return true}if(/^[sS]$/.test(k)){m.k.gd=on;return true}const z=TEC[k];if(!z)return false;if(rep)return true;if(z=='l'||z=='r'){m.k[z]=on;m.x=(m.k.r?1:0)-(m.k.l?1:0)}else if(z=='u'||z=='B'){if(on)m.b++}else if(z=='A'){m.k.A=on;if(on){m.f=0;m.h=1}else{m.h=0;m.a++}}return true}};

/* ---------- tarjetas en la zona de juegos ---------- */
const cabM=(x,y,f,k=1,d=1)=>`<g transform="translate(${x} ${y}) scale(${k*d} ${k})"><path d="M-18-10q-14-22-10-30 16 4 20 20zM18-10q14-22 10-30-16 4-20 20z" fill="${f}" stroke="#2b2a63" stroke-width="2.5"/><circle r="23" fill="${f}" stroke="#2b2a63" stroke-width="3"/><path d="M-16 3q3-13 10-10 5 2 6 5 1-3 6-5 7-3 10 10-3 13-16 13t-16-13z" fill="#fff"/><circle cx="-6" cy="1" r="3" fill="#3a2130"/><circle cx="6" cy="1" r="3" fill="#3a2130"/></g>`;
const DIB={sumo:['#a9dcf5',`<path d="M60 74l90-26 90 26-90 28z" fill="#f7d08a" stroke="#2b2a63" stroke-width="3"/><path d="M60 74v14l90 28 90-28V74l-90 28z" fill="#8a5a35" stroke="#2b2a63" stroke-width="3"/><path d="M105 61l90 28M195 61l-90 28" stroke="#b9823f" stroke-width="2.5"/>`+cabM(118,54,'#8094e6',1)+cabM(190,54,'#ff9dc0',1,-1)+`<path d="M150 22l5 11 12-3-6 10 8 9-12 1-4 12-6-11-12 3 6-11-8-8 12-1z" fill="#ffd84a" stroke="#2b2a63" stroke-width="2.5"/>`],
 pastel:['#cfe3ff',`<path d="M0 92h300v20H0z" fill="#8fcf6e" stroke="#2b2a63" stroke-width="3"/>`+[[138,79],[162,79],[150,55]].map(([x,y])=>`<path d="M${x-12} ${y-12}h24v24h-24z" fill="#e0ab6c" stroke="#2b2a63" stroke-width="2.5"/><path d="M${x-12} ${y-12}l24 24m0-24l-24 24" stroke="#8a5228" stroke-width="2.5"/>`).join('')+cabM(50,68,'#8094e6')+cabM(250,68,'#f7ac80',1,-1)+`<path d="M76 44Q140-22 208 30" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="1 10" stroke-linecap="round"/>`+ic(4,206,32,.62,20)],
 menkibol:['#8bd16a',`<path d="M0 0h50v110H0zM100 0h50v110h-50zM200 0h50v110h-50z" fill="#7cc65c"/><path d="M150 0v110" stroke="#fff" stroke-width="4"/><circle cx="150" cy="55" r="30" fill="none" stroke="#fff" stroke-width="4"/>`+cabM(52,38,'#8094e6',.8)+cabM(92,82,'#7fd1b2',.8)+cabM(214,36,'#ff9dc0',.8,-1)+cabM(252,80,'#f7ac80',.8,-1)+`<path d="M108 62q18-4 30-6" stroke="#ff8a2e" stroke-width="9" stroke-linecap="round" opacity=".8"/><circle cx="152" cy="55" r="14" fill="#fff" stroke="#2b2a63" stroke-width="3"/><path d="M152 47l8 6-3 9h-10l-3-9z" fill="#2b2a63"/>`],
 fruta:['#f6e0aa',`<ellipse cx="46" cy="84" rx="38" ry="18" fill="#4a7fe055" stroke="#4a7fe0" stroke-width="3"/><ellipse cx="254" cy="84" rx="38" ry="18" fill="#e2604a55" stroke="#e2604a" stroke-width="3"/>`+ic(5,254,68,.66)+cabM(122,62,'#8094e6',.95)+cabM(190,52,'#ff9dc0',.85,-1)+ic(5,122,14,.56)+`<path d="M60 60q10-24 28-6 20-4 14 14H56z" fill="#5aa845" stroke="#2b2a63" stroke-width="2.5"/>`]};
let nivelBot=+(ls.get('menki-nivel')??1);
$('vs').innerHTML=Object.entries(DUELOS).map(([k,d])=>`<div><svg viewBox="0 0 300 110" aria-hidden="true" style="background:${DIB[k][0]}">${DIB[k][1]}</svg><h3>${d.n}: ${d.e}</h3><p>${d.d}</p><div class="two"><button class="main" data-m="${k}" data-p="1">Buscar rival</button><button data-m="${k}">Invitar</button></div><button class="ayu" data-c="${k}">Cómo se juega</button></div>`).join('');
/* la primera vez en cada duelo se explica antes de buscar rival; después queda el botón "Cómo se juega" */
let trasComo=null;function explica(m,f){const d=DUELOS[m];trasComo=f||null;ls.set('menki-como-'+m,'1');$('comot').textContent=d.n;$('comod').textContent=d.d;pasos($('comol'),d.c);$('como').showModal();$('como').scrollTop=0}
$('como').onclose=()=>{const f=trasComo;trasComo=null;f?.()};
$('vs').onclick=e=>{const a=e.target.closest('[data-c]'),b=e.target.closest('[data-m]');if(a)return explica(a.dataset.c);if(!b)return;const m=b.dataset.m,f=()=>abreSala(m,!!b.dataset.p);ls.get('menki-como-'+m)?f():explica(m,f)};
function nivelUi(){chips($('nivel'),[[0,'Bots fáciles'],[1,'Bots normales'],[2,'Bots difíciles']],nivelBot,v=>{nivelBot=v;ls.set('menki-nivel',v);nivelUi()})}

/* ---------- sala de espera ---------- */
async function abreSala(modo,publico){if(DU)return;DU={d:null};const r=await call('duelo_buscar',{p_modo:modo,p_publico:publico,p_nivel:nivelBot});if(!r?.duelo){DU=null;return}entraSala(r.duelo)}
function entraSala(d){DU={id:d.id,d};salaUi();if(!$('sala').open&&d.estado=='espera'){$('sala').showModal();$('sala').scrollTop=0}if(d.estado=='juega')return empiezaDuelo();clearTimeout(duT);duT=setTimeout(duelosVer,1500)}
const lado=(d,izq)=>{const u=document.createElement('ul');for(const l of dos(d.modo)?izq?[0,1]:[2,3]:izq?[0]:[2]){const j=d.jugadores.find(j=>j.lugar==l),li=document.createElement('li');if(j){const n=document.createElement('span');n.textContent=j.nombre+(j.yo?' (tú)':'');li.append(vivo(lienzo(180,164),t=>verEntero(t,j.puesto,180,164)),n);if(!j.bot){const s=document.createElement('small');s.textContent=`${COPAS[rangoCopas(j.copas||0)][1]}, ${j.copas||0} copas`;li.append(s)}}else{li.className='libre';li.textContent='Esperando...'}u.append(li)}return u};
function salaUi(){const d=DU?.d;if(!d)return;const D0=DUELOS[d.modo],k=JSON.stringify([d.id,d.jugadores.map(j=>[j.lugar,j.nombre]),d.conectados,d.invitados,d.publico]);
 $('salam').textContent=d.otra?'Esperando a que acepten la revancha...':d.publico?`Buscando ${dos(d.modo)?'jugadores':'rival'}... Si no llega nadie, entran bots.`:d.mio?'Invita a alguien conectado o juega con bots.':'Esperando a que se llene la sala.';$('salab').hidden=!d.mio;
 if($('sala').dataset.k===k)return;$('sala').dataset.k=k;$('salat').textContent=`${D0.n}: ${D0.e}`;pasos($('salad'),D0.c);const v=document.createElement('span');v.textContent='VS';$('salae').replaceChildren(lado(d,true),v,lado(d,false));
 const c=$('salac');c.replaceChildren();if(!d.mio)return;const h=document.createElement('h3');h.textContent='Conectados ahora';c.append(h);if(!d.conectados.length){const p=document.createElement('p');p.className='note';p.textContent='No hay nadie más conectado. Diles que entren al juego y aparecerán aquí.';c.append(p);return}
 const u=document.createElement('ul');for(const j of d.conectados){const li=document.createElement('li'),n=document.createElement('span');n.textContent=j.nombre;li.append(n);if(d.invitados.includes(j.id)){const s=document.createElement('small');s.textContent='Invitado, esperando';li.append(s)}else for(const[t,e]of dos(d.modo)?[['A mi equipo',0],['De rival',1]]:[['Retar',1]]){const b=document.createElement('button');b.type='button';b.textContent=t;b.onclick=async()=>{b.disabled=true;const r=await call('duelo_retar',{p_duelo:d.id,p_para:j.id,p_equipo:e});if(r?.duelo&&DU){DU.d=r.duelo;salaUi()}};li.append(b)}u.append(li)}c.append(u)}
let viendo=false;
async function duelosVer(ya,bots){if(!DU||viendo||cur?.duelo)return;clearTimeout(duT);viendo=true;const x=DU;let r=null;try{r=await rpc('duelo_ver',{p_duelo:x.id,p_bots:!!bots})}catch{}viendo=false;if(DU!==x)return;
 if(r?.error){DU=null;$('sala').close();if(r.sesion===false)leave();else say(r.error);return}
 if(r?.duelo){if(r.yo)apply(r);x.d=r.duelo;if(r.duelo.estado=='espera')salaUi();else return empiezaDuelo()}
 duT=setTimeout(duelosVer,1500)}
$('salab').onclick=()=>{$('salam').textContent='Entran los bots...';duelosVer(false,true)};$('salax').onclick=()=>$('sala').close();
$('sala').onclose=()=>{if(DU&&!cur?.duelo&&DU.d?.estado!='juega'){DU=null;clearTimeout(duT);call('duelo_salir',{},true)}};

/* ---------- partida ---------- */
/* abre la pantalla de juego para algo que no reparte comida del lote: duelos y jefe */
function abreArena(o,nombre){if(cur)closeGame();cur=Object.assign(Object.create(null),{t:99,on:true,won:FOODS.map(()=>0),got:[],lote:[],tope:0,sacadas:0},o);fx=[];$('arena').hidden=false;$('arena').dataset.t=o.id;document.body.classList.add('playing');$('gname').textContent=nombre;$('clock').textContent='';gcv.hidden=false;$('board').hidden=true;$('card').hidden=true;$('go2').hidden=true;FOODS.forEach((_,i)=>{$('w'+i).textContent=0;$('w'+i).parentNode.classList.remove('has')});document.activeElement?.blur();entraJuego();cur.g.init(cur);return cur}
function empiezaDuelo(){const d=DU.d;$('reto').hidden=true;$('sala').close();clearTimeout(duT);abreArena({id:'duelo',g:GD,duelo:1,t0:now()+d.falta*1000,el:-9},DUELOS[d.modo].n);drawGame()}
function terminaDuelo(d){const g=cur,p=d.premio,yo=mio(d).lugar>1?1:0,pub=d.publico;DU=null;enlace.cierra();g.on=false;for(const i of p.comidas){g.won[i]++;$('w'+i).textContent=g.won[i];$('w'+i).parentNode.classList.add('has')}if(p.res=='gano'){sfx('fiesta');bailar=true}
 const r=COPAS[rangoCopas(p.total)],sube=rangoCopas(p.total)>rangoCopas(p.total-p.copas);card({gano:'¡Ganaste el duelo!',empate:'¡Empate!',pierde:'Esta vez ganaron ellos'}[p.res],`Quedaron ${p.marcador[yo]} a ${p.marcador[1-yo]}. ${p.copas>0?'Ganas':'Pierdes'} ${Math.abs(p.copas)} copas y vas en ${r[1]} con ${p.total}${sube?'. ¡Subiste de rango!':''}. Te llevas ${p.monedas} monedas y ${listWon(g.won)}.`,'Revancha',async()=>{$('go').disabled=true;const x=await call('duelo_revancha',{p_duelo:d.id});$('go').disabled=false;if(cur!==g)return;closeGame();if(x?.duelo)entraSala(x.duelo)});
 $('go2').hidden=false;$('go2').textContent=pub?'Buscar otro rival':'Salir';$('go2').onclick=()=>{closeGame();if(pub)abreSala(d.modo,true)}}
{const cierra=closeGame;closeGame=()=>{if(cur?.duelo&&DU){DU=null;enlace.cierra();clearTimeout(duT)}$('go2').hidden=true;cierra()};$('quit').onclick=()=>closeGame()}

/* ---------- retos que llegan ---------- */
const vistos=new Set();
function retosUi(){const l=(me?.retos||[]).filter(r=>!vistos.has(r.id)),r=l[0],e=$('reto');if(!r||cur?.on||DU||$('jefe')?.open){e.hidden=true;return}const d=DUELOS[r.modo];if(!d)return;if(e.dataset.id!=r.id||e.hidden){e.dataset.id=r.id;sfx('poder');$('retot').textContent=r.otra?`${r.de} quiere la revancha en ${d.n}`:`${r.de} te invita a ${d.n} (${d.e})`}e.hidden=false}
const contesta=async si=>{const id=$('reto').dataset.id;vistos.add(id);$('reto').hidden=true;const r=await call('duelo_responder',{p_duelo:id,p_acepta:si});if(si&&r?.duelo){if(cur)closeGame();entraSala(r.duelo)}};
$('retosi').onclick=()=>contesta(true);$('retono').onclick=()=>contesta(false);

/* ===== jefes.js ===== */
/* Los cinco monstruos de fin de mes: cómo se ven, cómo entran y cómo es su mundo. La pelea está en raid.js.
   Todos se dibujan con el pie en 0,0 y unos 300 de alto. b = {t: reloj, q: pose, k: avance de la pose de 0 a 1, x,y: hacia dónde mira, f: fase, z: golpe recibido} */
const conTinta=(f,g)=>{const o=C.ln;C.ln=f;try{g()}finally{C.ln=o}};
const cos=Math.cos;
/* pose común: a = brazos arriba, g = golpe, s = cansado, o = boca abierta */
function gesto(b){const k=b.k||0;return{r:sin(b.t*1.9),a:b.q=='carga'?suave(k):b.q=='golpe'?1-suave(k*5):0,g:b.q=='golpe'?suave(k*5)*(1-suave((k-.55)/.45)):0,s:b.q=='cansado'?suave(k*4):b.q=='muere'?1:0,o:Math.max(b.o||0,b.q=='carga'?suave(k)*.8:b.q=='golpe'?1-k:0),x:b.x||0,y:b.y||0,f:b.f||1}}
const entre=(a,b,q)=>a+(b-a)*q,tubo=(p,w,f,q=4)=>{const d=()=>{c.moveTo(p[0],p[1]);c.quadraticCurveTo(p[2],p[3],p[4],p[5])};line(d,w+q*2);line(d,w,f)};
/* tentáculo: se ensancha en la base y se enrosca hacia la punta */
function tent(x,y,a,L,w,cu,k,f,g,n=10){const P2=[];let u=x,v=y,z=a;for(let i=0;i<=n;i++){P2.push([u,v,z,w*(1-i/n*.86)]);z+=cu*(i/n)+sin(k+i*.55)*.13;u+=cos(z)*L/n;v+=sin(z)*L/n}
 form(()=>{P2.forEach(([a,b,r,w],i)=>c[i?'lineTo':'moveTo'](a+sin(r)*w,b-cos(r)*w));for(let i=n;i>=0;i--){const[a,b,r,w]=P2[i];c.lineTo(a-sin(r)*w,b+cos(r)*w)}c.closePath()},f,()=>{if(g)for(let i=1;i<n;i++){const[a,b,r,w]=P2[i];blob(()=>el(a-sin(r)*w*.5,b+cos(r)*w*.5,w*.36,w*.36),g)}},4);return P2[n]}
const ojoMalo=(x,y,a,b,g,f,p='#08040e',q=0)=>{const n=b*(1-q);if(n<1.5){line(()=>{c.moveTo(x-a,y);c.quadraticCurveTo(x,y+4,x+a,y)},5);return}form(()=>el(x,y,a,n),f,()=>{blob(()=>el(x+g.x*a*.4,y+g.y*b*.3,a*.36,b*.62),p);blob(()=>el(x+g.x*a*.4-a*.12,y+g.y*b*.3-b*.24,a*.13,a*.13),'#fff')},4)};

const JEFAZOS={
 /* ---------------------------------------------------------------- Don Risas */
 risas:{n:'Don Risas',t:'El payaso que nunca se calla',d:'Su circo aparece el último día del mes. Dicen que se ríe de quien no cenó.',c:'#ff3d7a',l:'#ffd23a',som:'#1a0d2e',
  pinta(b){const g=gesto(b),{r,a,s,o,f}=g,h=entre(0,46,s)+r*3-a*10+g.g*16;conTinta('#170822',()=>{
   for(const k of[-1,1]){tubo([k*36,-60+h*.4,k*46,-30,k*52,-14],30,k<0?'#c2204f':'#ffd23a');form(()=>{c.moveTo(k*30,2);c.bezierCurveTo(k*28,-26,k*62,-34,k*78,-24);c.bezierCurveTo(k*106,-22,k*104,4,k*94,4);c.closePath()},'#35c46a',()=>blob(()=>el(k*84,-18,14,7),'#8ff0ae'),4)}
   form(()=>{c.moveTo(-60,-168+h);c.bezierCurveTo(-112,-120+h,-104,-44+h*.5,-52,-34);c.quadraticCurveTo(0,-20,52,-34);c.bezierCurveTo(104,-44+h*.5,112,-120+h,60,-168+h);c.closePath()},'#6b2496',()=>{blob(()=>c.rect(0,-190,130,190),'#a81c4c');for(let j=0;j<4;j++)for(let i=0;i<5;i++)if((i+j)%2)at(-80+i*40,-150+h*.6+j*36,PI/4,()=>blob(()=>c.rect(-13,-13,26,26),i<2?'#8a3cc0':'#d13a6a'));blob(()=>el(70,-60,60,90),'#0004')},4.5);
   for(let i=0;i<3;i++)form(()=>el(0,-132+h+i*34,11,11),'#ffd23a',()=>blob(()=>el(-3,-136+h+i*34,4,3),'#fff'),3.4);
   for(const k of[-1,1]){const hx=k*(entre(entre(128,118,a),150,g.g)),hy=entre(entre(-62,-262,a),-14,g.g)+s*40,cx=k*entre(entre(138,176,a),168,g.g),cy=entre(-130,-170,a)+h;tubo([k*66,-146+h,cx,cy,hx,hy],27,k<0?'#a81c4c':'#6b2496');form(()=>el(hx-k*4,hy-12*(1-a*2),21,12),'#ffd23a',0,3.6);
    at(hx,hy+(a>.5?-16:12),k*(a*.5-.2+sin(b.t*3+k)*.08),()=>{for(let i=-1;i<2;i++)form(()=>c.roundRect(i*15-8,a>.5?-36:0,16,34,8),'#fff',0,3.6);form(()=>el(0,0,25,22),'#fff',()=>blob(()=>el(8,8,22,18),'#d6c4e6'),4)})}
   for(let i=0;i<9;i++){const q=PI*(i+.5)/9;form(()=>el(cos(q)*70,-164+h+sin(q)*20,18,16),i%2?'#fff':'#ffd23a',0,3.6)}
   at(g.x*6,-226+h+g.y*3+s*22,sin(b.t*1.3)*.05+s*.22+(b.z||0)*.1,()=>{const pe=f>2?'#ff3a2e':'#35c46a',po=f>2?'#b3141e':'#1f8f48';
    for(const k of[-1,1])for(const[x,y,z]of[[84,-8,26],[96,-34,24],[74,-46,25],[104,8,17]])form(()=>el(k*x+sin(b.t*4+x)*2,y,z,z*.92),pe,()=>blob(()=>el(k*x+8,y+10,z,z*.8),po),4);
    form(()=>{c.moveTo(-72,-14);c.bezierCurveTo(-74,-76,74,-76,72,-14);c.bezierCurveTo(74,34,44,68,0,68);c.bezierCurveTo(-44,68,-74,34,-72,-14)},'#fbf3ff',()=>blob(()=>{c.moveTo(30,-80);c.quadraticCurveTo(66,0,10,80);c.lineTo(90,80);c.lineTo(90,-80)},'#d9c5ea'),4.5);
    for(const k of[-1,1]){blob(()=>{c.moveTo(k*31,-56);c.lineTo(k*44,-14);c.lineTo(k*31,26);c.lineTo(k*18,-14)},'#5b1b7a');ojoMalo(k*31,-14,17,20,g,f>1?'#ff5a3a':'#ffe14a','#14040a',s*.7);line(()=>{c.moveTo(k*12,-34);c.lineTo(k*48,-50)},8,'#170822')}
    const O=8+o*28;form(()=>{c.moveTo(-56,14);c.quadraticCurveTo(0,40-o*4,56,14);c.quadraticCurveTo(44,34+O,0,36+O);c.quadraticCurveTo(-44,34+O,-56,14)},'#3a0418',()=>{blob(()=>el(0,46+O,30,16),'#ff3d5a');for(let i=0;i<8;i++){const x=-46+i*13;blob(()=>{c.moveTo(x-7,12);c.lineTo(x+7,12);c.lineTo(x,36+Math.max(0,1-Math.abs(x)/60)*4)},'#fff6d8');blob(()=>{c.moveTo(x-6,40+O);c.lineTo(x+6,40+O);c.lineTo(x,24+O)},'#fff6d8')}},4.5);line(()=>{c.moveTo(-64,6);c.quadraticCurveTo(-60,16,-52,17);c.moveTo(64,6);c.quadraticCurveTo(60,16,52,17)},6,'#c2204f');
    form(()=>el(0,8,17,16),'#ff2e3e',()=>blob(()=>el(-5,2,6,4),'#ffc4c4'),4);
    if(f>1)line(()=>{c.moveTo(-10,-62);c.lineTo(-2,-46);c.lineTo(-12,-38);c.moveTo(-2,-46);c.lineTo(8,-40);if(f>2){c.moveTo(60,20);c.lineTo(48,26);c.lineTo(52,38)}},3.4);
    at(34,-68,.34+sin(b.t*2)*.04,()=>{form(()=>c.roundRect(-20,-46,40,44,5),'#241038',()=>{blob(()=>c.rect(-22,-16,44,10),'#ff3d7a');blob(()=>c.rect(6,-50,20,50),'#160822')},4);form(()=>el(0,0,34,8),'#241038',0,4)})})})},
  /* sale de una caja sorpresa */
  entra(b,q){if(q<.5){const m=q/.5,s=sin(q*90)*(m>.6?5:1.5);at(s,0,s*.006,()=>conTinta('#170822',()=>{form(()=>c.roundRect(-86,-150,172,150,10),'#a81c4c',()=>{for(let i=0;i<5;i++)blob(()=>c.rect(-86+i*40,-150,20,150),'#6b2496');estrella(0,-76,40,'#ffd23a')},5);form(()=>c.roundRect(-94,-168,188,26,8),'#ffd23a',0,5);line(()=>{c.moveTo(86,-80);c.lineTo(112,-80);const a=m*26;c.lineTo(112+cos(a)*4,-80+sin(a)*30)},9,'#35c46a');blob(()=>el(114,-80+sin(m*26)*32,11,11),'#ff3d7a')}));return}
   const m=(q-.5)/.5,e=m<.25?m/.25*1.25:1.25-.25*suave((m-.25)/.2)+sin(m*40)*.05*(1-m),y=m<.3?-sin(m/.3*PI)*90:0;for(const k of[-1,1])if(m<.6)at(k*m*520,-60-sin(m*3)*140,k*m*6,()=>form(()=>c.roundRect(-40,-70,80,130,8),k<0?'#a81c4c':'#6b2496',0,5),1,1);for(let i=0;i<30;i++){const a=azar(i)*PI*2,r=m*(160+azar(i+4)*260);c.globalAlpha=1-m;at(cos(a)*r,-150+sin(a)*r*.8+m*m*150,m*9+i,()=>blob(()=>c.rect(-7,-4,14,8),['#ff3d7a','#ffd23a','#35c46a','#5fc8f2'][i%4]));c.globalAlpha=1}at(0,y,0,()=>this.pinta({...b,o:m<.7?1:0}),2-e<.8?.8:2-e,e)},
  fondo(t){blob(()=>c.rect(-500,-460,1000,560),cielo2('#0d0620','#4a1660'));at(0,-20,t*.05,()=>{for(let i=0;i<12;i++)blob(()=>{c.moveTo(0,0);c.arc(0,0,620,i*PI/6,i*PI/6+PI/12);c.closePath()},'#ff3d7a18')});blob(()=>el(-210,-300,40,40),'#ffe9c0');blob(()=>el(-196,-306,36,36),'#1f0c38');for(const[x,k]of[[-300,1],[290,1.25]])at(x,0,0,()=>{blob(()=>{c.moveTo(-110,-90);c.lineTo(0,-190);c.lineTo(110,-90);c.lineTo(92,10);c.lineTo(-92,10)},'#1a0a30');for(let i=0;i<4;i++)blob(()=>{c.moveTo(0,-190);c.lineTo(-96+i*55,-90);c.lineTo(-70+i*55,-90)},'#3a1658');blob(()=>{c.moveTo(0,-190);c.lineTo(0,-222);c.lineTo(28,-211);c.lineTo(0,-200)},'#c2204f')},k);
   for(let i=0;i<15;i++){const x=-350+i*50,y=-330+Math.abs(i%7-3)*-9+sin(i)*4;blob(()=>el(x,y,5,6),(i+(t*3|0))%3?'#ffd23a':'#ff8ab0')}line(()=>{for(let i=0;i<15;i++)c[i?'lineTo':'moveTo'](-350+i*50,-336+Math.abs(i%7-3)*-9+sin(i)*4)},2,'#0d0620');blob(()=>c.rect(-500,-8,1000,120),'#2a1040');for(let i=0;i<14;i++)blob(()=>c.rect(-480+i*70,-8,35,120),'#38164f')},
  suelo(){for(let i=0;i<24;i++)blob(()=>{c.moveTo(0,0);c.arc(0,0,440,i*PI/12,(i+1)*PI/12);c.closePath()},i%2?'#3d1858':'#5a1c48');for(const[r,w]of[[425,10],[300,3],[150,3]])line(()=>el(0,0,r,r),w,'#ffd23a66');blob(()=>el(0,0,120,120),'#24103a');for(let i=0;i<8;i++)estrella(cos(i*PI/4)*225,sin(i*PI/4)*225,20,'#ffd23a44');for(let i=0;i<40;i++)blob(()=>el(cos(i*PI/20)*452,sin(i*PI/20)*452,8,8),i%2?'#ffd23a':'#ff3d7a')},
  bala(r,t){form(()=>el(0,0,r,r),'#ff3d7a',()=>{blob(()=>{c.moveTo(0,0);c.arc(0,0,r,t*4,t*4+1);c.closePath();c.moveTo(0,0);c.arc(0,0,r,t*4+PI,t*4+PI+1);c.closePath()},'#ffd23a');blob(()=>el(-r*.3,-r*.35,r*.3,r*.2),'#fff')},3)}},
 /* ---------------------------------------------------------------- Huesón */
 hueso:{n:'Huesón',t:'El rey que se negó a morir',d:'Perdió su reino en una apuesta y ahora colecciona los huesos de quien pasa por su cementerio.',c:'#58ffb0',l:'#d9fff0',som:'#0d1720',
  pinta(b){const g=gesto(b),{r,a,s,o,f}=g,h=s*54+r*2.5+g.g*14,B='#ece6d0',S='#a89f86',V=f>2?'#ff5a4a':'#58ffb0';conTinta('#0c0f1c',()=>{
   form(()=>{c.moveTo(-62,-196+h);c.bezierCurveTo(-120,-130+h,-128+sin(b.t)*8,-60,-134+sin(b.t*1.4)*10,-6);for(let i=1;i<=8;i++)c.lineTo(-134+i*33.5+sin(b.t*1.4+i)*6,i%2?-26:-2);c.bezierCurveTo(128,-60,120,-130+h,62,-196+h);c.closePath()},'#4a2170',()=>{blob(()=>{c.moveTo(-40,-200);c.lineTo(-70,10);c.lineTo(70,10);c.lineTo(40,-200)},'#2a1145');line(()=>{c.moveTo(-90,-120);c.lineTo(-112,0);c.moveTo(90,-120);c.lineTo(112,0)},6,'#6b379c')},4.5);
   for(const k of[-1,1]){tubo([k*24,-86+h*.6,k*44,-50,k*34,-10],15,B);form(()=>el(k*37,-46+h*.2,12,11),B,0,3.6);form(()=>{c.moveTo(k*20,2);c.quadraticCurveTo(k*22,-16,k*42,-16);c.quadraticCurveTo(k*66,-12,k*66,2);c.closePath()},B,()=>line(()=>{c.moveTo(k*48,-8);c.lineTo(k*50,4);c.moveTo(k*58,-7);c.lineTo(k*59,4)},3),4)}
   form(()=>{c.moveTo(-40,-98+h*.7);c.quadraticCurveTo(0,-84+h*.7,40,-98+h*.7);c.quadraticCurveTo(34,-66+h*.6,0,-64+h*.6);c.quadraticCurveTo(-34,-66+h*.6,-40,-98+h*.7)},B,()=>blob(()=>el(0,-72+h*.6,12,8),'#0c0f1c'),4);
   for(let i=0;i<4;i++)form(()=>c.roundRect(-8,-124+h*.8+i*-15,16,13,4),S,0,3);const H=1+sin(b.t*7)*.1+a*.35;blob(()=>el(0,-154+h,56*H,56*H),luz(56*H,V+'cc',V+'00',0,-154+h));blob(()=>{c.moveTo(0,-186+h-H*6);c.bezierCurveTo(26,-160+h,16,-132+h,0,-132+h);c.bezierCurveTo(-16,-132+h,-26,-160+h,0,-186+h-H*6)},V);blob(()=>el(0,-148+h,7,10),'#fff');
   for(let i=0;i<4;i++)for(const k of[-1,1])tubo([k*6,-196+h+i*17,k*(64-i*5),-200+h+i*18,k*(48-i*5),-166+h+i*14],8,i%2?S:B,3);
   /* brazo del escudo y brazo de la espada */
   for(const k of[-1,1]){const hx=k*entre(entre(118,96,a),134,g.g*(k>0?1:.2)),hy=entre(entre(-74,-256,a*(k>0?1:.3)),-34,g.g*(k>0?1:.1))+s*36;const ex=k*entre(122,140,a),ey=entre(-128,-170,a)+h;tubo([k*62,-184+h,ex,ey-12,ex*.98,ey+18],15,B);tubo([ex*.98,ey+18,k*130,(ey+hy)/2,hx,hy],13,B);form(()=>el(ex*.98,ey+18,11,11),B,0,3.6);
    if(k>0)at(hx,hy,entre(entre(2.9,-.35,a),2.05,g.g)+s*.25,()=>{form(()=>{c.moveTo(-13,-12);c.lineTo(-17,-128);c.lineTo(-8,-120);c.lineTo(-6,-160);c.lineTo(6,-178);c.lineTo(10,-140);c.lineTo(17,-146);c.lineTo(13,-12);c.closePath()},'#cfd9d2',()=>{blob(()=>c.rect(2,-190,30,190),'#8fa59b');line(()=>{c.moveTo(0,-20);c.lineTo(1,-150)},4,V)},4);form(()=>c.roundRect(-34,-16,68,14,7),'#c9a14a',0,4);line(()=>{c.moveTo(0,0);c.lineTo(0,30)},17);line(()=>{c.moveTo(0,0);c.lineTo(0,28)},9,'#6b379c');form(()=>el(0,34,9,9),V,0,3.4)});
    form(()=>el(hx,hy,15,14),B,()=>line(()=>{for(let i=-1;i<2;i++){c.moveTo(hx+i*8,hy-2);c.lineTo(hx+i*8,hy+14)}},2.6),4);
    form(()=>{c.moveTo(k*34,-206+h);c.bezierCurveTo(k*50,-236+h,k*96,-226+h,k*100,-186+h);c.quadraticCurveTo(k*70,-176+h,k*34,-190+h);c.closePath()},'#c9a14a',()=>blob(()=>el(k*86,-184+h,40,16),'#8d6a24'),4);form(()=>{c.moveTo(k*62,-222+h);c.lineTo(k*78,-262+h);c.lineTo(k*86,-216+h)},B,0,3.6)}
   at(g.x*7,-250+h+g.y*3+s*20,sin(b.t*1.1)*.04+s*.3+(b.z||0)*.1,()=>{const O=4+o*24;form(()=>{c.moveTo(-34,24+O*.4);c.quadraticCurveTo(-32,48+O,0,50+O);c.quadraticCurveTo(32,48+O,34,24+O*.4);c.closePath()},S,()=>{for(let i=-2;i<3;i++)blob(()=>c.roundRect(i*11-4.5,26+O*.5,9,14,3),'#fffbe8')},4);
    form(()=>{c.moveTo(-60,-12);c.bezierCurveTo(-64,-72,64,-72,60,-12);c.bezierCurveTo(58,8,48,12,40,20);c.lineTo(36,34);c.lineTo(-36,34);c.lineTo(-40,20);c.bezierCurveTo(-48,12,-58,8,-60,-12)},B,()=>blob(()=>{c.moveTo(26,-70);c.quadraticCurveTo(52,-10,20,50);c.lineTo(80,50);c.lineTo(80,-70)},'#c4bb9f'),4.5);
    for(const k of[-1,1]){form(()=>{c.moveTo(k*8,-6);c.quadraticCurveTo(k*14,-26,k*42,-24);c.quadraticCurveTo(k*50,-2,k*32,8);c.quadraticCurveTo(k*14,10,k*8,-6)},'#0c0f1c',0,3.4);const z=(1-s*.8)*(1+a*.4);blob(()=>el(k*28+g.x*5,-9+g.y*3,20*z,20*z),luz(20*z,V+'dd',V+'00',k*28+g.x*5,-9+g.y*3));blob(()=>el(k*28+g.x*5,-9+g.y*3,6*z,7*z),V);blob(()=>el(k*28+g.x*5,-10+g.y*3,2.6,2.6),'#fff')}
    blob(()=>{c.moveTo(0,6);c.lineTo(-7,20);c.lineTo(7,20)},'#0c0f1c');for(let i=-2;i<3;i++)form(()=>c.roundRect(i*12-5.5,24,11,14,3),'#fffbe8',0,2.6);if(f>1)line(()=>{c.moveTo(-36,-56);c.lineTo(-26,-40);c.lineTo(-36,-30);c.moveTo(-26,-40);c.lineTo(-16,-36);if(f>2){c.moveTo(44,-44);c.lineTo(34,-34);c.lineTo(42,-24)}},3.2);
    const y=b.cor||0;at(0,-y,y*.004,()=>{form(()=>{c.moveTo(-54,-42);c.lineTo(-66,-92);c.lineTo(-34,-70);c.lineTo(-18,-104);c.lineTo(0,-74);c.lineTo(18,-104);c.lineTo(34,-70);c.lineTo(66,-92);c.lineTo(54,-42);c.quadraticCurveTo(0,-62,-54,-42)},'#e0b44e',()=>blob(()=>c.rect(14,-120,80,100),'#a87c28'),4.5);for(const x of[-34,0,34])form(()=>el(x,-58+Math.abs(x)*.12,7,8),x?'#c2204f':V,0,3)})})})},
  /* rompe la tierra y sube; al final le cae la corona */
  entra(b,q){const m=suave((q-.28)/.4),s=q>.2&&q<.7?sin(q*160)*4:0;for(let i=0;i<9;i++)if(q>.12+i*.02){const u=clamp((q-.12-i*.02)/.3,0,1),x=(i-4)*34;at(x*(1+u*.5),-sin(u*PI)*70,u*5*(i%2?1:-1),()=>form(()=>{c.moveTo(-14,-8);c.lineTo(6,-14);c.lineTo(15,2);c.lineTo(2,13);c.lineTo(-12,8);c.closePath()},'#3a3344',0,3.4),1-u*.3)}
   if(q<.34)at(30,0,0,()=>{const u=suave((q-.1)/.12);c.save();c.beginPath();c.rect(-100,-200,200,202);c.clip();at(0,70*(1-u),sin(q*70)*.1,()=>conTinta('#0c0f1c',()=>{tubo([0,40,4,-10,0,-46],14,'#ece6d0');for(let i=-2;i<3;i++)tubo([i*5,-48,i*12,-66,i*11,-84+Math.abs(i)*7],8,'#ece6d0',3);form(()=>el(0,-50,17,13),'#ece6d0',0,4)}));c.restore()});
   if(q>.28){c.save();c.beginPath();c.rect(-400,-520,800,528);c.clip();at(s,330*(1-m),0,()=>this.pinta({...b,o:q>.7&&q<.92?1:0,cor:q<.72?700:q<.86?(1-(q-.72)/.14)**2*230:0,q:q>.7&&q<.92?'carga':b.q,k:q>.7&&q<.92?.6:b.k}));c.restore()}
   if(q<.8)for(let i=0;i<7;i++){c.globalAlpha=(1-q/.8)*.8;blob(()=>el((i-3)*42+sin(T+i)*8,2,40,16),i%2?'#2a2433':'#3a3344');c.globalAlpha=1}},
  fondo(t){blob(()=>c.rect(-500,-460,1000,560),cielo2('#081018','#24504e'));blob(()=>el(180,-280,120,120),luz(120,'#d9ffe9','#d9ffe900',180,-280));blob(()=>el(180,-280,46,46),'#e8fff2');blob(()=>{c.moveTo(-500,-60);for(let i=0;i<=10;i++)c.lineTo(-500+i*100,-110-azar(i)*70);c.lineTo(500,20);c.lineTo(-500,20)},'#132a30');for(const[x,k]of[[-310,1],[320,-1]])at(x,-10,0,()=>{line(()=>{c.moveTo(0,0);c.quadraticCurveTo(-10,-90,6,-150);c.moveTo(-2,-80);c.quadraticCurveTo(40,-120,60,-160);c.moveTo(0,-110);c.quadraticCurveTo(-40,-140,-50,-190);c.moveTo(6,-150);c.lineTo(26,-200)},13,'#0b181d')},k,1);
   for(let i=0;i<9;i++){const x=-340+i*85+azar(i)*30,h=44+azar(i+2)*34;if(Math.abs(x)<150)continue;blob(()=>{c.moveTo(x-20,6);c.lineTo(x-20,-h);c.quadraticCurveTo(x,-h-26,x+20,-h);c.lineTo(x+20,6)},'#2c4048');line(()=>{c.moveTo(x-8,-h+10);c.lineTo(x+8,-h+10);c.moveTo(x,-h);c.lineTo(x,-h+26)},4,'#17272d')}blob(()=>c.rect(-500,-6,1000,110),'#16262a');for(let i=0;i<7;i++){c.globalAlpha=.35;blob(()=>el(((i*150+t*(14+i*3))%1100)-550,6+i%3*12,130,18),'#7fd9b8');c.globalAlpha=1}for(let i=0;i<6;i++){const q=(t*.12+i/6)%1;c.globalAlpha=sin(q*PI)*.8;blob(()=>el(-300+i*120+sin(t+i)*20,-q*280,5,7),'#a8ffd6');c.globalAlpha=1}},
  suelo(){blob(()=>el(0,0,440,440),'#22363c');for(let i=0;i<90;i++){const a=i*2.4,r=Math.sqrt(i/90)*425;at(cos(a)*r,sin(a)*r,azar(i)*3,()=>blob(()=>c.roundRect(-24,-17,48,34,9),azar(i+5)<.5?'#2c444b':'#28393f'))}line(()=>el(0,0,428,428),9,'#58ffb055');line(()=>el(0,0,150,150),5,'#58ffb033');for(let i=0;i<22;i++){const a=i*1.9,r=190+azar(i)*210;at(cos(a)*r,sin(a)*r,a,()=>{line(()=>{c.moveTo(-14,0);c.lineTo(14,0)},7,'#8f8a78');for(const k of[-1,1])for(const u of[-1,1])blob(()=>el(k*15,u*4,5,5),'#8f8a78')})}for(let i=0;i<20;i++)at(cos(i*PI/10)*454,sin(i*PI/10)*454,0,()=>form(()=>{c.moveTo(-17,14);c.lineTo(-17,-16);c.quadraticCurveTo(0,-36,17,-16);c.lineTo(17,14)},'#3d555e',0,4))},
  bala(r,t){at(0,0,t*6,()=>{for(const k of[-1,1])for(const u of[-1,1])form(()=>el(k*r*.95,u*r*.36,r*.42,r*.42),'#ece6d0',0,3);form(()=>c.roundRect(-r,-r*.3,r*2,r*.6,r*.2),'#ece6d0',0,3);blob(()=>c.rect(-r*.95,-r*.24,r*1.9,r*.46),'#ece6d0')})}},
 /* ---------------------------------------------------------------- Vorax */
 ceniza:{n:'Vorax',t:'El dragón que se tragó un volcán',d:'Despierta cuando huele comida. Y tu Menki lleva todo el mes comiendo.',c:'#ff8a2e',l:'#ffe28a',som:'#1f0709',
  pinta(b){const g=gesto(b),{r,a,s,o,f}=g,h=s*50+r*3+g.g*18,R0=f>2?'#5c1030':'#a3222a',D=f>2?'#34081e':'#6a1118',L=['#ffb52e','#ff8a2e','#fff0a0'][f-1],al=.5+.5*sin(b.t*4);conTinta('#17060a',()=>{
   const ba=sin(b.t*2.4)*.1+a*.42-s*.5-g.g*.4;for(const k of[-1,1])at(k*46,-176+h,0,()=>at(0,0,-ba,()=>{form(()=>{c.moveTo(0,14);c.bezierCurveTo(40,-60,90,-120,176,-134);c.quadraticCurveTo(168,-98,206,-62);c.quadraticCurveTo(170,-58,182,-6);c.quadraticCurveTo(146,-22,132,34);c.quadraticCurveTo(104,2,78,52);c.quadraticCurveTo(50,30,6,58);c.closePath()},D,()=>{blob(()=>{c.moveTo(0,20);c.lineTo(176,-120);c.lineTo(190,0);c.lineTo(60,70)},f>2?'#7a1440':'#c4380f');for(const[x,y]of[[206,-62],[182,-6],[132,34],[78,52]])line(()=>{c.moveTo(4,20);c.quadraticCurveTo(x*.45,y-44,x,y)},9,D)},5);form(()=>{c.moveTo(168,-130);c.lineTo(190,-168);c.lineTo(184,-126)},'#e9d9b8',0,4)}),k,1);
   tent(40,-24,-.1,210,24,-.36,b.t*1.4,R0);
   form(()=>{c.moveTo(-54,-190+h);c.bezierCurveTo(-116,-150+h,-116,-40,-74,-8);c.lineTo(74,-8);c.bezierCurveTo(116,-40,116,-150+h,54,-190+h);c.closePath()},R0,()=>{blob(()=>{c.moveTo(-36,-200+h);c.bezierCurveTo(-66,-130+h,-58,-40,-34,0);c.lineTo(34,0);c.bezierCurveTo(58,-40,66,-130+h,36,-200+h)},'#e08a3c');blob(()=>el(84,-70,40,110),'#0004');for(let i=0;i<7;i++)line(()=>{const y=-176+h+i*26;c.moveTo(-60,y);c.quadraticCurveTo(0,y+18,60,y)},5,i%2?'#a34c1a':'#c4661f');c.globalAlpha=.35+.45*Math.max(al*.5,a);blob(()=>el(0,-120+h,54,80),luz(80,L,L+'00',0,-120+h));c.globalAlpha=1;line(()=>{c.moveTo(-10,-170+h);c.lineTo(8,-140+h);c.lineTo(-14,-112+h);c.lineTo(6,-84+h);c.lineTo(-8,-50);c.moveTo(8,-140+h);c.lineTo(34,-128+h);c.moveTo(-14,-112+h);c.lineTo(-38,-96+h)},5+a*4,L)},5);
   for(const k of[-1,1]){const hx=k*entre(entre(88,104,a),124,g.g),hy=entre(entre(-6,-120,a),0,g.g);tubo([k*78,-120+h,k*128,-80+h*.5-a*50,hx,hy-14],34,R0);form(()=>el(hx,hy-10,30,20),R0,()=>blob(()=>el(hx+8,hy,28,14),D),4.5);for(let i=-1;i<2;i++)form(()=>{c.moveTo(hx+i*17-8,hy);c.lineTo(hx+i*19,hy+20);c.lineTo(hx+i*17+8,hy)},'#f2e6c8',0,3.6)}
   at(g.x*18,-226+h*1.2+g.y*8+s*26,g.x*.1+s*.2+(b.z||0)*.1,()=>{const O=6+o*40;for(const k of[-1,1])form(()=>{c.moveTo(k*28,-34);c.bezierCurveTo(k*60,-60,k*84,-104,k*62,-140);c.bezierCurveTo(k*110,-116,k*104,-40,k*54,-10);c.closePath()},'#3a2028',()=>{for(let i=0;i<4;i++)line(()=>{c.moveTo(k*(40+i*8),-44-i*20);c.lineTo(k*(72+i*8),-30-i*22)},4,'#6a4a4c')},4.5);
    for(let i=-1;i<2;i++)form(()=>{c.moveTo(i*20-10,-44);c.lineTo(i*22,-82+Math.abs(i)*14);c.lineTo(i*20+10,-44)},'#ff8a2e',0,4);
    /* mandíbula con fuego dentro */form(()=>{c.moveTo(-40,26);c.bezierCurveTo(-42,48+O,-20,62+O,0,62+O);c.bezierCurveTo(20,62+O,42,48+O,40,26);c.closePath()},D,()=>{blob(()=>el(0,36+O*.5,32,10+O*.6),luz(40,'#fff3b0',L,0,36+O*.5));for(const i of[-2,-1,1,2])blob(()=>{c.moveTo(i*13-6,60+O);c.lineTo(i*13,38+O);c.lineTo(i*13+6,60+O)},'#fff3dc')},4.5);
    form(()=>{c.moveTo(-60,-22);c.bezierCurveTo(-56,-62,56,-62,60,-22);c.bezierCurveTo(62,0,46,8,44,24);c.bezierCurveTo(42,42,20,44,0,44);c.bezierCurveTo(-20,44,-42,42,-44,24);c.bezierCurveTo(-46,8,-62,0,-60,-22)},R0,()=>{blob(()=>{c.moveTo(24,-70);c.quadraticCurveTo(52,0,16,60);c.lineTo(80,60);c.lineTo(80,-70)},D);blob(()=>el(0,-44,20,9),f>2?'#a02a58':'#d8503a')},5);
    for(const k of[-1,1]){ojoMalo(k*30,-14,17,14,g,L,'#17060a',s*.75);line(()=>{c.moveTo(k*8,-20);c.lineTo(k*50,-42)},12);line(()=>{c.moveTo(k*10,-21);c.lineTo(k*48,-41)},5,D);blob(()=>el(k*13,24,5,6.5,k*.4),'#17060a');for(const x of[20,34])form(()=>{c.moveTo(k*(x-6),40);c.lineTo(k*x,58);c.lineTo(k*(x+6),36)},'#fff3dc',0,3)}
    for(let i=0;i<4;i++){const q=(b.t*.8+i/4)%1,k=i%2?1:-1;c.globalAlpha=(1-q)*.55;blob(()=>el(k*(16+q*44),20-q*60,6+q*16,5+q*13),'#5a4a52');c.globalAlpha=1}})})},
  /* su sombra cruza la luna, cae del cielo y todo estalla en fuego */
  entra(b,q){if(q<.4){const m=q/.4,x=-420+m*840,y=-330+sin(m*PI)*-30;at(x,y,-.1,()=>{const w=sin(m*26)*30;blob(()=>{c.moveTo(-60,0);c.quadraticCurveTo(-20,-16,10,-6);c.quadraticCurveTo(0,-70-w,-50,-90-w);c.quadraticCurveTo(50,-70-w,44,-8);c.lineTo(80,-14);c.lineTo(104,0);c.lineTo(78,8);c.quadraticCurveTo(0,24,-60,0)},'#0a0205')});if(m>.7)line(()=>el(0,0,150*(m-.7)/.3,26*(m-.7)/.3),5,'#ff8a2e');return}
   const m=clamp((q-.4)/.14,0,1),z=clamp((q-.54)/.46,0,1);if(m<1)return at(0,-520*(1-m*m),0,()=>this.pinta({...b,q:'carga',k:1}));for(let i=0;i<7;i++){const h=(1-z)*(180+azar(i)*170);c.globalAlpha=1-z;at((i-3)*96,6,0,()=>{llama(70,h,'#ff6a1f',i*20);llama(38,h*.7,'#ffe28a',i*20+9)});c.globalAlpha=1}this.pinta({...b,o:z<.75?1:0,q:z<.75?'carga':b.q,k:z<.75?.9:b.k});if(z<.5){c.globalAlpha=1-z*2;line(()=>el(0,0,z*900,z*170),16,'#ffd23a');c.globalAlpha=1}},
  fondo(t){blob(()=>c.rect(-500,-460,1000,560),cielo2('#0f0306','#8a2412'));blob(()=>el(-170,-300,44,44),'#ffd9a0');at(210,0,0,()=>{blob(()=>{c.moveTo(-250,10);c.lineTo(-52,-230);c.lineTo(50,-230);c.lineTo(280,10)},'#2a0b0c');blob(()=>el(0,-232,54,10),'#ffb52e');for(const[x,k]of[[-20,0],[20,3]])line(()=>{c.moveTo(x,-230);c.quadraticCurveTo(x*2-14,-150,x*3+sin(k)*20,-60);c.lineTo(x*4,10)},11,'#ff7a1f');for(let i=0;i<5;i++){const q=(t*.18+i/5)%1;c.globalAlpha=(1-q)*.7;blob(()=>el(sin(i*3)*30+q*60,-250-q*170,26+q*52,20+q*38),'#3a1618');c.globalAlpha=1}});blob(()=>{c.moveTo(-500,-40);for(let i=0;i<=12;i++)c.lineTo(-500+i*84,-40-azar(i+3)*90);c.lineTo(500,20);c.lineTo(-500,20)},'#1c0708');blob(()=>c.rect(-500,-6,1000,110),'#240a0a');line(()=>{for(let i=0;i<5;i++){const x=-420+i*200;c.moveTo(x,0);c.lineTo(x+30,24);c.lineTo(x+10,46);c.lineTo(x+60,90)}},6,'#ff8a2e');for(let i=0;i<22;i++){const q=(t*(.1+azar(i)*.16)+azar(i+5))%1;c.globalAlpha=1-q;blob(()=>el(-380+azar(i+1)*760+sin(t+i)*20,20-q*430,2+azar(i)*3,2+azar(i)*3),i%3?'#ff8a2e':'#ffe28a');c.globalAlpha=1}},
  suelo(){blob(()=>el(0,0,440,440),'#2f1212');for(let i=0;i<34;i++){const a=i*2.4,r=Math.sqrt((i+2)/36)*410;at(cos(a)*r,sin(a)*r,azar(i)*6,()=>form(()=>{for(let k=0;k<7;k++){const z=k*PI*2/7,q=46+azar(i*7+k)*22;c[k?'lineTo':'moveTo'](cos(z)*q,sin(z)*q)}c.closePath()},azar(i+3)<.5?'#3d1a18':'#4a211c',0,3))}for(let i=0;i<9;i++){const a=i*PI*2/9+.2;const d=()=>{c.moveTo(cos(a)*110,sin(a)*110);for(let k=1;k<6;k++)c.lineTo(cos(a+(azar(i*9+k)-.5)*.3)*(110+k*62),sin(a+(azar(i*9+k)-.5)*.3)*(110+k*62))};line(d,12,'#7a1c0a');line(d,5,'#ff9a2e')}line(()=>el(0,0,432,432),12,'#ff7a1f88');for(let i=0;i<26;i++)at(cos(i*PI/13)*456,sin(i*PI/13)*456,i,()=>form(()=>{c.moveTo(-24,14);c.lineTo(-8,-26);c.lineTo(6,-12);c.lineTo(22,14);c.closePath()},'#1c0a0a',0,4))},
  bala(r,t){blob(()=>el(0,0,r*1.9,r*1.9),luz(r*1.9,'#ffb52ecc','#ff5a1f00'));at(0,0,t*8,()=>form(()=>{for(let i=0;i<9;i++){const a=i*PI*2/9,q=i%2?r*1.2:r*.82;c[i?'lineTo':'moveTo'](cos(a)*q,sin(a)*q)}c.closePath()},'#ff6a1f',()=>blob(()=>el(0,0,r*.6,r*.6),'#fff0a0'),3))}},
 /* ---------------------------------------------------------------- Krakón */
 abismo:{n:'Krakón',t:'Lo que vive debajo del lago',d:'¿Nunca te preguntaste por qué en la pesca a veces se rompe el hilo?',c:'#5fffe0',l:'#c8fff6',som:'#041426',
  pinta(b){const g=gesto(b),{r,a,s,o,f}=g,h=s*62+r*4+g.g*20,A=f>2?'#5c1f6b':'#1c5f86',D=f>2?'#35104a':'#0e3a5c',V='#ffb0dc',n=b.ten??8;conTinta('#03101f',()=>{
   for(let i=0;i<4;i++)for(const k of[-1,1])if(i*2+(k>0?1:0)<n&&i<2)at(0,0,0,()=>tent(40+i*24,-46,-.5-i*.3-a*.7+s*.5,entre(190,230,a),21,entre(-.1,-.34,a)+(i?.2:0)+g.g*.6,b.t*1.7+i*2+k,D,V),k,1);
   form(()=>{c.moveTo(0,-318+h);c.bezierCurveTo(64,-300+h,128,-226+h,112,-140+h);c.bezierCurveTo(108,-84+h*.6,92,-50,74,-30);c.lineTo(-74,-30);c.bezierCurveTo(-92,-50,-108,-84+h*.6,-112,-140+h);c.bezierCurveTo(-128,-226+h,-64,-300+h,0,-318+h)},A,()=>{blob(()=>{c.moveTo(20,-330+h);c.quadraticCurveTo(96,-200+h,40,-20);c.lineTo(150,-20);c.lineTo(150,-330+h)},D);blob(()=>el(-36,-250+h,30,40,-.4),f>2?'#8a3a9c':'#3a8fb4');for(const[x,y,z]of[[-66,-200,12],[-30,-292,9],[44,-262,14],[72,-206,10],[10,-226,8],[-84,-156,8]])blob(()=>el(x,y+h,z,z*.8),`rgba(95,255,224,${.35+.35*sin(b.t*2.4+x)})`)},5);
   for(const k of[-1,1])form(()=>{c.moveTo(k*70,-268+h);c.bezierCurveTo(k*110,-318+h+sin(b.t*2)*8,k*150,-292+h,k*152,-242+h);c.quadraticCurveTo(k*120,-250+h,k*108,-212+h);c.closePath()},D,()=>line(()=>{c.moveTo(k*92,-250+h);c.lineTo(k*132,-276+h);c.moveTo(k*100,-236+h);c.lineTo(k*140,-256+h)},4,A),4.5);
   for(const k of[-1,1]){const x=k*50,y=-138+h;blob(()=>el(x,y,56,56),luz(56,f>1?'#ff7ad088':'#5fffe088','#5fffe000',x,y));form(()=>el(x,y,31,34*(1-s*.65)),f>1?'#ffd0ec':'#dffff8',()=>{blob(()=>el(x+g.x*9,y+g.y*8,21,23),f>1?'#ff4fa8':'#19c9b0');blob(()=>c.roundRect(x+g.x*11-17,y+g.y*8-5,34,10,5),'#03101f');blob(()=>el(x-10+g.x*4,y-12,7,6),'#fff')},5);form(()=>{c.moveTo(k*14,-156+h);c.quadraticCurveTo(k*46,-192+h,k*92,-170+h);c.quadraticCurveTo(k*54,-172+h,k*14,-140+h)},D,0,4)}
   const O=4+o*24;form(()=>el(0,-74+h*.7,34,20+O*.6),'#2a0a24',()=>blob(()=>el(0,-58+h*.7+O*.4,20,12),'#ff5a8a'),4.5);form(()=>{c.moveTo(-25,-82+h*.7-O*.3);c.quadraticCurveTo(0,-104+h*.7-O*.3,25,-82+h*.7-O*.3);c.quadraticCurveTo(12,-70+h*.7-O*.2,0,-56+h*.7-O*.1);c.quadraticCurveTo(-12,-70+h*.7-O*.2,-25,-82+h*.7-O*.3)},'#e8c25a',()=>blob(()=>el(12,-78+h*.7,16,18),'#a87c28'),4);form(()=>{c.moveTo(-19,-62+h*.7+O*.7);c.quadraticCurveTo(0,-42+h*.7+O*.8,19,-62+h*.7+O*.7);c.lineTo(0,-72+h*.7+O*.6);c.closePath()},'#c99a35',0,4);
   for(let i=0;i<4;i++)for(const k of[-1,1])if(4+i*2+(k>0?1:0)<n+4&&i<2)at(0,0,0,()=>tent(i?70:26,-32,entre(i?.12:.5,i?-1.15:-1.5,a*(1-g.g))+g.g*.05,entre(i?170:110,i?230:190,a),i?25:21,entre(i?-.12:.15,i?.36:.2,a),b.t*1.9+i*3+k*1.3,A,V),k,1)})},
  /* remolino, tentáculos uno por uno y al final la cabeza */
  entra(b,q){for(let i=0;i<4;i++)at(0,8,0,()=>line(()=>c.ellipse(0,0,(60+i*52)*Math.min(1,q*4),(14+i*11)*Math.min(1,q*4),0,q*22+i,q*22+i+4.4),9,['#5fffe0','#37a0b8','#a8fff0','#1f6f8f'][i]));const m=suave((q-.44)/.3);conTinta('#03101f',()=>{if(q<.62)for(let i=0;i<6;i++){const u=clamp((q-.1-i*.05)/.1,0,1)*clamp((.62-q)/.1,0,1);if(u>0)at((i-2.5)*62,14,0,()=>tent(0,0,-PI/2+(i-2.5)*.1,210*u,20*u+3,(i%2?.24:-.24),T*2.4+i*2,'#1c5f86','#ffb0dc'))}});
   if(q>.42){c.save();c.beginPath();c.rect(-460,-560,920,576);c.clip();at(sin(q*70)*(1-m)*6,350*(1-m),0,()=>this.pinta({...b,o:q>.76&&q<.94?1:0,q:q>.76&&q<.94?'carga':b.q,k:q>.76&&q<.94?1:b.k}));c.restore()}for(let i=0;i<20;i++){const u=(q*3+azar(i))%1;c.globalAlpha=(1-u)*clamp((1-q)*3,0,1);blob(()=>el((azar(i+2)-.5)*330,-u*(120+azar(i)*160),4+azar(i)*8,4+azar(i)*8),'#c8fff6');c.globalAlpha=1}},
  fondo(t){blob(()=>c.rect(-500,-460,1000,560),cielo2('#0d5c78','#031325'));for(let i=0;i<5;i++){c.globalAlpha=.1+.05*sin(t+i);blob(()=>{c.moveTo(-260+i*130,-460);c.lineTo(-210+i*130,-460);c.lineTo(-130+i*150+sin(t*.4+i)*30,40);c.lineTo(-280+i*150,40)},'#8ff6ff');c.globalAlpha=1}for(const[x,k]of[[-290,1],[300,1.2]])at(x,10,k==1?-.2:.14,()=>{blob(()=>{c.moveTo(-110,0);c.quadraticCurveTo(-96,-70,-120,-104);c.lineTo(110,-96);c.quadraticCurveTo(90,-30,60,0)},'#06223a');for(const u of[-50,30])line(()=>{c.moveTo(u,-96);c.lineTo(u+8,-250);c.moveTo(u-34,-190);c.lineTo(u+44,-186)},8,'#06223a')},k==1?1:.8);for(let i=0;i<9;i++){const x=-360+i*90;if(Math.abs(x)<130)continue;line(()=>{c.moveTo(x,20);c.quadraticCurveTo(x+sin(t+i)*22,-50,x+sin(t*1.2+i)*28,-90-azar(i)*70)},12,i%2?'#0f5c58':'#0b4454')}blob(()=>c.rect(-500,-6,1000,110),'#0a2438');for(let i=0;i<18;i++){const q=(t*(.07+azar(i)*.1)+azar(i+5))%1,z=3+azar(i)*8;c.globalAlpha=sin(q*PI)*.7;line(()=>el(-380+azar(i+1)*760+sin(t*1.4+i)*12,40-q*470,z,z),2.4,'#a8fff0');c.globalAlpha=1}},
  suelo(){blob(()=>el(0,0,440,440),'#0f3a50');for(let i=0;i<26;i++){const a=i*2.4,r=Math.sqrt(i/26)*400;line(()=>c.ellipse(cos(a)*r,sin(a)*r,46,16,azar(i),.3,2.8),5,'#17516a')}for(let i=0;i<4;i++)line(()=>c.arc(0,0,150+i*78,i,i+4.4),7,'#5fffe022');line(()=>el(0,0,430,430),11,'#5fffe055');for(let i=0;i<14;i++){const a=i*1.7,r=200+azar(i)*200;estrella(cos(a)*r,sin(a)*r,16,i%2?'#c85a7a':'#d98a4a',i)}for(let i=0;i<24;i++)at(cos(i*PI/12)*454,sin(i*PI/12)*454,0,()=>{for(const k of[-1,0,1])form(()=>c.roundRect(k*12-6,-26+Math.abs(k)*10,12,36,6),['#c8507a','#e08a5a','#8a4ac0'][i%3],0,3.6)})},
  bala(r){form(()=>el(0,0,r,r),'#1a1038',()=>{blob(()=>el(-r*.3,-r*.35,r*.34,r*.24),'#8a6ad0');blob(()=>el(r*.4,r*.4,r*.6,r*.5),'#0a0520')},3);line(()=>el(0,0,r*1.3,r*1.3),2.4,'#5fffe0aa')}},
 /* ---------------------------------------------------------------- El Vacío */
 vacio:{n:'El Vacío',t:'Te estaba mirando desde el principio',d:'No tiene cuerpo, no tiene boca y no tiene prisa. Solo te mira.',c:'#c98aff',l:'#fff',som:'#0a0718',
  pinta(b){const g=gesto(b),{r,a,s,f}=g,Y=-168+r*9+s*52+g.g*16,H=(b.t*30)%360,I=f>2?['#ffcf5a','#c2204f']:f>1?['#ff7ad0','#6a1fd0']:['#8df3ff','#4a2fd0'];conTinta('#04020a',()=>{
   blob(()=>el(0,Y,210+a*30,210+a*30),luz(210+a*30,`hsla(${270+H*.1},90%,55%,.65)`,'hsla(270,90%,20%,0)',0,Y));
   for(let i=0;i<12;i++){const z=i*PI/6+b.t*.12,k=1+a*.35;tent(cos(z)*74,Y+sin(z)*74,z,(80+azar(i)*56)*k,16,(i%2?.3:-.3),b.t*2+i*1.7,f>2?'#3a0a2a':'#1c1240',0,8)}
   for(let i=0;i<6;i++){const z=b.t*.7+i*PI/3,x=cos(z)*168,y=Y+sin(z)*52,k=.75+sin(z)*.22;if(sin(z)<0)at(x,y,0,()=>{form(()=>el(0,0,21,19),'#efe6ff',()=>{blob(()=>el(g.x*6,g.y*4,11,12),I[0]);blob(()=>el(g.x*7,g.y*4,4,9),'#04020a')},4)},k)}
   form(()=>el(0,Y,112,108),f>2?'#3a0a2a':'#1c1240',()=>{for(let i=0;i<16;i++)blob(()=>el((azar(i)-.5)*220,Y+(azar(i+4)-.5)*210,2.4,2.4),'#fff9')},5);
   const ab=Math.max(.06,(b.ab??1)*(1-s*.72)*(1-(sin(b.t*.9)>.985?.9:0)));c.save();path(()=>{c.moveTo(-98,Y);c.quadraticCurveTo(0,Y-124*ab,98,Y);c.quadraticCurveTo(0,Y+124*ab,-98,Y)});c.clip();blob(()=>c.rect(-120,Y-120,240,240),'#f4ecff');blob(()=>el(0,Y-70,110,46),'#c9b4ea');for(let i=0;i<10;i++){const z=i*PI/5+.3;line(()=>{c.moveTo(cos(z)*100,Y+sin(z)*70);c.quadraticCurveTo(cos(z+.2)*76,Y+sin(z+.2)*50,cos(z)*60,Y+sin(z)*42)},3,f>1?'#e0407a':'#b79ae0')}
   const x=g.x*26,y=Y+g.y*18,R1=54+a*6;blob(()=>el(x,y,R1,R1),luz(R1,I[0],I[1],x,y));at(x,y,b.t*.8,()=>{for(let i=0;i<14;i++)at(0,0,i*PI/7,()=>blob(()=>{c.moveTo(0,-14);c.quadraticCurveTo(9,-34,0,-R1+3);c.quadraticCurveTo(3,-30,0,-14)},'#ffffff55'))});blob(()=>el(x,y,entre(11,30,a)+g.g*14,entre(38,34,a)),'#04020a');blob(()=>el(x,y,6,6),luz(7,'#fff','#fff0',x,y));blob(()=>el(x-20,y-22,10,8),'#fff');c.restore();
   line(()=>{c.moveTo(-98,Y);c.quadraticCurveTo(0,Y-124*ab,98,Y);c.quadraticCurveTo(0,Y+124*ab,-98,Y)},7);for(let i=0;i<9;i++){const q=(i+.5)/9*2-1,yy=Y-62*ab*(1-q*q);line(()=>{c.moveTo(q*96,yy);c.lineTo(q*116,yy-20-10*(1-Math.abs(q)))},6)}
   for(let i=0;i<7;i++){const q=(i-3)/3;at(q*92,Y-104-(1-q*q)*34+sin(b.t*2+i)*5,q*.6,()=>form(()=>{c.moveTo(-11,16);c.lineTo(-7,-14);c.lineTo(0,-40-(1-Math.abs(q))*18);c.lineTo(8,-10);c.lineTo(11,16);c.closePath()},`hsl(${H+i*30} 85% 70%)`,()=>blob(()=>c.rect(1,-70,20,100),`hsl(${H+i*30} 80% 48%)`),4))}
   for(let i=0;i<6;i++){const z=b.t*.7+i*PI/3,x=cos(z)*168,y=Y+sin(z)*52,k=.75+sin(z)*.22;if(sin(z)>=0)at(x,y,0,()=>{form(()=>el(0,0,21,19),'#efe6ff',()=>{blob(()=>el(g.x*6,g.y*4,11,12),I[0]);blob(()=>el(g.x*7,g.y*4,4,9),'#04020a')},4)},k)}
   for(let i=0;i<8;i++){const q=1-(b.t*.4+azar(i))%1,z=i*2.4+q*2;c.globalAlpha=q<.8?1:0;at(cos(z)*q*240,Y+sin(z)*q*200,z,()=>blob(()=>c.rect(-6,-6,12,12),i%2?I[0]:'#1c1240'));c.globalAlpha=1}})},
  /* el cielo se raja, la grieta se abre como un párpado */
  entra(b,q){const Y=-168,m=clamp(q/.36,0,1),n=8;if(q<.5){const d=()=>{c.moveTo(0,Y);for(const k of[-1,1])for(let j=0;j<3;j++){c.moveTo(0,Y);for(let i=1;i<=n*m;i++)c.lineTo(k*i*(40-j*9),Y+(azar(i+j*9+k)-.5)*(30+j*70)+(j-1)*i*13)}};line(d,14,'#c98aff66');line(d,6,'#fff')}if(q>.3){const e=suave((q-.3)/.18),v=clamp((q-.5)/.16,0,1);c.globalAlpha=e;at(0,Y*(1-e)+0,0,()=>this.pinta({...b,ab:v<1?v*.9+.02:1,q:q>.7&&q<.92?'carga':b.q,k:q>.7&&q<.92?1:b.k}),e*.6+.4);c.globalAlpha=1}if(q>.48&&q<.62){c.globalAlpha=1-Math.abs(q-.55)/.07;blob(()=>c.rect(-500,-460,1000,560),'#f4ecff');c.globalAlpha=1}},
  fondo(t){blob(()=>c.rect(-500,-460,1000,560),cielo2('#04020c','#2a1560'));for(let i=0;i<60;i++){const z=1+azar(i)*2;blob(()=>el(-380+azar(i+7)*760,-450+azar(i+3)*470,z*(.6+.4*sin(t*2+i)),z),'#fff')}at(0,-190,t*.06,()=>{c.globalAlpha=.55;for(let b2=0;b2<3;b2++)blob(()=>{for(let i=8;i<54;i++){const a=i*.15+b2*2.1,d=i*7,z=2+azar(i+b2)*4;c.moveTo(cos(a)*d+z,sin(a)*d*.6);c.arc(cos(a)*d,sin(a)*d*.6,z,0,PI*2)}},['#ff7ad0','#8df3ff','#c98aff'][b2]);c.globalAlpha=1});for(let i=0;i<9;i++){const x=-350+i*88,y=-20-azar(i)*120+sin(t+i)*9;at(x,y,sin(t*.5+i)*.3,()=>blob(()=>{c.moveTo(-26,-6);c.lineTo(20,-12);c.lineTo(28,4);c.lineTo(4,30);c.lineTo(-18,16)},'#1a0f3a'))}blob(()=>el(0,40,360,60),'#150c30');line(()=>el(0,40,360,60),4,'#c98aff66')},
  suelo(){blob(()=>el(0,0,440,440),'#150d33');for(let i=0;i<110;i++){const a=i*2.4,r=Math.sqrt(i/110)*425;blob(()=>el(cos(a)*r,sin(a)*r,1.4+azar(i)*2.4,1.4+azar(i)*2.4),i%4?'#ffffff88':'#c98aff')}for(let b2=0;b2<4;b2++)line(()=>{for(let i=8;i<44;i++){const a=i*.09+b2*PI/2;c.lineTo(cos(a)*i*9.6,sin(a)*i*9.6)}},16,'#5a2fc022');for(const r of[150,290,428])line(()=>el(0,0,r,r),r>400?10:3,'#c98aff66');for(let i=0;i<12;i++)at(cos(i*PI/6)*360,sin(i*PI/6)*360,i*PI/6,()=>line(()=>{c.moveTo(-14,0);c.quadraticCurveTo(0,-14,14,0);c.quadraticCurveTo(0,14,-14,0);c.moveTo(4,0);c.arc(0,0,4,0,7)},3,'#c98aff66'));for(let i=0;i<22;i++)at(cos(i*PI/11)*454,sin(i*PI/11)*454,i*1.3,()=>form(()=>{c.moveTo(0,-30);c.lineTo(13,4);c.lineTo(0,20);c.lineTo(-13,4);c.closePath()},i%2?'#6a3fd0':'#a86af0',0,4))},
  bala(r,t){blob(()=>el(0,0,r*1.8,r*1.8),luz(r*1.8,'#c98affcc','#6a1fd000'));form(()=>el(0,0,r,r),'#04020a',()=>line(()=>c.arc(0,0,r*.6,t*9,t*9+4),4,'#c98aff'),3)}}};
function cielo2(a,b){const g=c.createLinearGradient(0,-440,0,20);g.addColorStop(0,a);g.addColorStop(1,b);return g}

/* ---------- vitrina: escenario + entrada en bucle, para Anuncios y la sala ----------
   dura 13 segundos: entra (5.5), se queda respirando, ruge y se va en la oscuridad */
const VITRINA=13;
function vitrina(id,t,w,h){const J=JEFAZOS[id];if(!J)return;const u=calm?7:t%VITRINA,k=h/440;c.setTransform(k,0,0,k,w/2,h*.88);c.lineJoin=c.lineCap='round';J.fondo(t);
 const b={t,q:'',k:0,f:1,x:sin(t*.7)*.6,y:.1};if(u>8.6&&u<10){b.q='carga';b.k=clamp((u-8.6)/.8,0,1)}else if(u>=10&&u<11.2){b.q='golpe';b.k=(u-10)/1.2}const te=u>10&&u<10.6||u>3&&u<3.4?(chispa(1,20)-.5)*7:0;
 at(te,0,0,()=>{blob(()=>el(0,4,150,20),'#0007');if(u<5.5)J.entra(b,u/5.5);else J.pinta(b)},.98);const os=u<.5?1-u/.5:u>12.3?(u-12.3)/.7:0;if(os>0&&!calm){c.globalAlpha=os;blob(()=>c.rect(-600,-460,1200,600),J.som);c.globalAlpha=1}}

/* ===== raid.js ===== */
/* Jefe de fin de mes: tarjeta en Anuncios, sala de espera y pelea. Los monstruos están en jefes.js.
   El servidor lleva la vida de todos y cuándo se hace cada golpe. Los ataques salen de una "semilla" común, así todos ven lo mismo sin mandarlo por internet;
   cada teléfono decide solo si a su Menki le dieron, y le cuenta al servidor cada 0.8 segundos. */
const CLASES={
 tanque:{n:'Tanque',d:'Aguanta casi el doble. Con Proteger cubre con un escudo a quien tenga menos vida cerca.',i:[['Golpe','Sale solo cuando estás pegado al monstruo.'],['Proteger','Pone un escudo de 7 segundos a quien tenga menos vida cerca de ti; si no hay nadie, a ti. Quita casi todo el daño. Tarda 11 segundos en volver.'],['Súper: Fortaleza','5 segundos en los que nada te hace daño, y todo el equipo recibe menos de la mitad.'],['Consejo','Quédate al frente y guarda Proteger para quien esté por caer.']],v:165,ra:172,da:48,ca:.8,re:.55,a:['Proteger',11],c:'Fortaleza',f:'#5f9df0',s:'<path d="M12 2l8 3v6c0 6-4 9-8 11-4-2-8-5-8-11V5z" fill="#5f9df0" stroke="#fff" stroke-width="1.6"/><path d="M12 6v12M7 10h10" stroke="#fff" stroke-width="2"/>'},
 asesino:{n:'Asesino',d:'El que más daño hace, pero tiene que pegarse al monstruo.',i:[['Golpe','Sale solo cuando estás pegado al monstruo. Es el más rápido de todos.'],['Sombra','Apareces detrás del monstruo y le das 3 cortes. Un instante no te pueden dañar. Tarda 8 segundos en volver.'],['Súper: Mil cortes','12 cortes seguidos, y mientras tanto casi no te tocan.'],['Consejo','Entra, pega y sal cuando el suelo se marque.']],v:206,ra:172,da:40,ca:.38,re:1.1,a:['Sombra',8],c:'Mil cortes',f:'#e2504a',s:'<path d="M20 3l-3 9-6 5-3-3 5-6z" fill="#e2504a" stroke="#fff" stroke-width="1.6"/><path d="M6 12l6 6M7 17l-4 4" stroke="#fff" stroke-width="2.6"/>'},
 soporte:{n:'Soporte',d:'Cura a quien tenga cerca y levanta a los caídos en la mitad de tiempo.',i:[['Golpe','Sale solo, desde media distancia.'],['Curar','Te cura a ti y a todos los que estén cerca. Tarda 7 segundos en volver.'],['Súper: Milagro','Cura mucho a todo el equipo, esté donde esté, y levanta a los caídos.'],['Consejo','Quédate cerca del grupo. Guarda Milagro para cuando caigan varios.']],v:186,ra:310,da:32,ca:.7,re:1,a:['Curar',7],c:'Milagro',f:'#4fc47a',s:'<path d="M12 21C-2 11 5 2 12 7c7-5 14 4 0 14z" fill="#4fc47a" stroke="#fff" stroke-width="1.6"/><path d="M12 9v7M8.500 12.500h7" stroke="#fff" stroke-width="2"/>'},
 tirador:{n:'Tirador',d:'Dispara de lejos y sin parar. Aguanta poco.',i:[['Golpe','Sale solo, desde muy lejos y sin parar.'],['Ráfaga','7 flechas seguidas. Tarda 8 segundos en volver.'],['Súper: Lluvia','18 flechas que caen sobre el monstruo.'],['Consejo','No te acerques: corre en círculo mientras disparas.']],v:180,ra:390,da:40,ca:.5,re:1.1,a:['Ráfaga',8],c:'Lluvia',f:'#f0a72e',s:'<path d="M6 3c12 2 14 10 15 15" fill="none" stroke="#f0a72e" stroke-width="3"/><path d="M6 3l15 15" stroke="#fff" stroke-width="1.2"/><path d="M3 21L16 8m0 5V8h-5" fill="none" stroke="#fff" stroke-width="2"/>'},
 mago:{n:'Mago',d:'Hechizos lentos y enormes. Guarda el meteoro para cuando el monstruo se canse.',i:[['Golpe','Sale solo, desde lejos. Es lento pero pega fuerte.'],['Meteoro','Un golpe enorme que cae casi un segundo después. Tarda 9 segundos en volver.'],['Súper: Supernova','El golpe más fuerte del juego.'],['Consejo','Suéltalos cuando el monstruo esté cansado: hacen mucho más daño.']],v:174,ra:350,da:72,ca:.9,re:1.05,a:['Meteoro',9],c:'Supernova',f:'#b06cf2',s:'<path d="M4 21L14 11" stroke="#fff" stroke-width="3"/><path d="M16 2l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#b06cf2" stroke="#fff" stroke-width="1.4"/>'}};
const CANDADO='<svg viewBox="0 0 40 44" aria-hidden="true"><path d="M11 20v-7a9 9 0 0 1 18 0v7" fill="none" stroke="#c9cede" stroke-width="5"/><rect x="5" y="18" width="30" height="23" rx="5" fill="#f0b53a" stroke="#1a0d14" stroke-width="2.5"/><circle cx="20" cy="27" r="3.600" fill="#1a0d14"/><path d="M20 28v7" stroke="#1a0d14" stroke-width="3.4" stroke-linecap="round"/></svg>';
let miClase=ls.get('menki-clase')||'tirador';if(!CLASES[miClase])miClase='tirador';

/* ---------- tarjeta en Eventos ---------- */
const restan=ms=>{const s=Math.max(0,Math.ceil(ms/1000)),d=s/86400|0,p=x=>String(x).padStart(2,'0');return(d?d+(d==1?' día ':' días '):'')+`${p((s/3600|0)%24)}:${p((s/60|0)%60)}:${p(s%60)}`};
const abierto=e=>now()>=e.abre&&now()<e.cierra;
function eventoUi(){const e=ST?.evento,x=$('evento'),J=e&&JEFAZOS[e.jefe];x.hidden=!J;$('sineven').hidden=!!J;if(!J)return;const ab=abierto(e),fin=now()>=e.cierra,k=JSON.stringify([!!me.admin,e.id,e.jefe,ab,fin,e.ganado,e.ultimo,e.dentro,e.peleando]);if(x.dataset.k===k)return;x.dataset.k=k;
 if(x.dataset.j!=e.jefe||!x.firstChild){x.dataset.j=e.jefe;const h=document.createElement('h2'),n=document.createElement('p'),t=document.createElement('p');h.textContent='Evento de final de mes';n.className='nj';n.textContent=J.n;t.textContent=J.t;const id=e.jefe,q=vivo(lienzo(540,330),t=>vitrina(id,t,540,330));const r=document.createElement('p');r.className='cta';const u=document.createElement('p');u.className='av2';const pu=document.createElement('div');pu.className='puerta';const b=document.createElement('button');b.type='button';b.textContent='Iniciar encuentro';b.onclick=abreJefe;pu.append(b);const pie=document.createElement('p');pie.className='pie';const so=document.createElement('button');so.type='button';so.className='solo';so.textContent='Practicar a solas (admin)';so.onclick=()=>abrePractica();x.replaceChildren(h,q,n,t,u,r,pu,pie,so)}
 x.lastChild.hidden=!me.admin;
 const[u,r,pu,pie]=[...x.children].slice(4),b=pu.firstChild;pu.classList.toggle('cerrada',!ab);b.disabled=!ab;pu.querySelector('.cad')?.remove();
 if(!ab&&!fin){const d=document.createElement('div');d.className='cad';d.innerHTML=`<svg viewBox="0 0 300 76" preserveAspectRatio="none" aria-hidden="true"><g fill="none" stroke="#7d8499" stroke-width="5" stroke-dasharray="11 5" stroke-linecap="round"><path d="M4 6L296 70M4 70L296 6"/></g><g fill="none" stroke="#d5dae8" stroke-width="2" stroke-dasharray="11 5" stroke-linecap="round"><path d="M4 5L296 69M4 69L296 5"/></g></svg>`+[[7,50],[50,104],[93,50]].map(([x,y])=>CANDADO.replace('<svg',`<svg style="left:${x}%;top:${y}%;width:38px;height:42px;transform:translate(-50%,-50%)"`)).join('');pu.append(d)}
 u.textContent=fin?'El monstruo se fue hasta el próximo mes.':ab?e.peleando?'¡Están peleando ahora mismo!':e.ganado?'Ya lo vencieron, pero todavía puedes pelear.':'La puerta está abierta':'La puerta se abre en';pu.hidden=fin;r.hidden=fin;
 pie.textContent=e.ganado?`El último golpe lo dio ${e.ultimo}.`+(e.mejores?.length?' Los mejores: '+e.mejores.map(m=>`${m.nombre} (${m.clase})`).join(', ')+'.':''):e.dentro&&ab?`${e.dentro} ${e.dentro==1?'espera':'esperan'} dentro. Se necesitan 3.`:'Se necesitan al menos 3 jugadores conectados. Quien dé el último golpe gana un color que no se vende.';relojEvento()}
let evAb=null;
function relojEvento(){const e=ST?.evento;if(!e||!e.abre)return;const a=abierto(e)?1:now()>=e.cierra?2:0;if(evAb!==null&&a!=evAb){evAb=a;eventoUi()}evAb=a;const r=$('evento').querySelector('.cta');if(r)r.textContent=a==1?'Se cierra en '+restan(e.cierra-now()):restan(e.abre-now());if(r)r.style.fontSize=a==1?'19px':''}

/* faltan 10 minutos, y se abrió la puerta: se avisa una vez cada cosa, aunque se esté en un juego */
let avT=0;
function avisoJefe(){const e=ST?.evento,J=e&&JEFAZOS[e.jefe];if(!J||!me||document.hidden||cur?.id=='jefe')return;const f=e.abre-now(),n=f>0&&f<=6e5?1:f<=0&&f>-12e4?2:0;if(!n)return;let v={};try{v=JSON.parse(ls.get('menki-avj')||'{}')}catch{}if(v.id==e.id&&Math.abs(v.abre-e.abre)<3e5&&v.n>=n)return;ls.set('menki-avj',JSON.stringify({id:e.id,abre:e.abre,n}));
 const m=Math.max(1,Math.round(f/6e4)),x=$('avj');x.dataset.j=e.jefe;$('avt').textContent=n==1?`${m==1?'Falta 1 minuto':`Faltan ${m} minutos`} para ${J.n}`:`¡Se abrió la puerta de ${J.n}!`;$('avs').textContent=n==1?'Avisa a tus amigos: se necesitan 3 para entrar.':cur?'Termina tu partida y entra desde Eventos.':'Toca aquí para ir a la puerta.';
 x.hidden=false;sfx(n==1?'aviso':'risa');clearTimeout(avT);avT=setTimeout(()=>x.hidden=true,n==1?9000:14000)}
$('avj').onclick=()=>{$('avj').hidden=true;if(!cur&&!DU){location.hash='ranking';setTab('even');$('evento').scrollIntoView({block:'start'})}};
setInterval(avisoJefe,2000);

/* ---------- sala ---------- */
let SJ=null; // la sala en la que estoy: la última respuesta del servidor
$('jcla').innerHTML=Object.entries(CLASES).map(([k,x])=>`<button type="button" data-c="${k}"><svg viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${x.s}</svg>${x.n}</button>`).join('');
vivo($('jcv'),t=>SJ&&vitrina(SJ.jefe,t,720,440));
const puestos={}; // la ropa solo llega en la sala; en la pelea se recuerda de aquí o del ranking
const puestoDe=id=>puestos[id]||ST?.ranking.find(p=>p.id==id)?.puesto||{};
const guarda2=b=>{for(const g of b.guerreros)if(g.puesto)puestos[g.id]=g.puesto;return b};
async function abreJefe(){if(SJ||cur||DU)return;const r=await call('raid_entrar',{p_clase:miClase});if(!r?.batalla)return;SJ=guarda2(r.batalla);temaJefe={id:SJ.jefe,fase:0};if(SJ.estado=='pelea')return empiezaJefe();salaJefe();$('jefe').showModal();$('jefe').scrollTop=0;sfx('risa');cicloSala(SJ.id)}
/* quien administra puede pelear a solas para conocer al monstruo: no da premios y no toca el evento del grupo */
function abrePractica(j){if(SJ||cur||DU||!me?.admin||!ST.evento)return;const y=yoP();SJ={id:null,prueba:true,jefe:JEFAZOS[j]?j:ST.evento.jefe,estado:'sala',guerreros:[{id:y.id,nombre:me.nombre,puesto:me.puesto||{},clase:miClase,max:0,yo:true}]};guarda2(SJ);temaJefe={id:SJ.jefe,fase:0};salaJefe();$('jefe').showModal();$('jefe').scrollTop=0;sfx('risa')}
async function cicloSala(id){while(SJ?.id===id&&$('jefe').open){await new Promise(r=>setTimeout(r,1300));if(SJ?.id!==id||!$('jefe').open)return;let r;try{r=await back.call('raid_tick',{p_token:token,p_batalla:id,p:{}})}catch{$('jmsg').textContent='Sin conexión. Reintentando...';continue}if(SJ?.id!==id||cur)return;if(r.error){$('jmsg').textContent=r.error;continue}SJ=guarda2(r.batalla);if(SJ.estado=='pelea')return empiezaJefe();salaJefe()}}
function eligeMonstruo(id){if(!SJ?.prueba||cur)return;SJ.jefe=id;temaJefe={id,fase:0};sfx(id=='risas'?'risa':'rugido',{vol:.6});salaJefe()}
function salaJefe(){$('jmon').hidden=!SJ.prueba;if(SJ.prueba)chips($('jmon'),Object.keys(JEFAZOS).map(k=>[k,JEFAZOS[k].n]),SJ.jefe,eligeMonstruo);const J=JEFAZOS[SJ.jefe],l=SJ.guerreros,f=SJ.prueba?0:Math.max(0,3-l.length);$('jefe').dataset.j=SJ.jefe;$('jnom').textContent=J.n;$('jdes').textContent=J.d;for(const b of $('jcla').children)b.setAttribute('aria-pressed',b.dataset.c==miClase);pasos($('jcom'),[['Moverte',tactil.matches?'Arrastra el dedo por la pantalla.':'Flechas o WASD. Botones: J habilidad, K esquivar, L súper.'],...CLASES[miClase].i,['Esquivar','Un impulso rápido hacia donde caminas, para salir del suelo marcado.'],['Levantar','Si alguien cae, quédate a su lado unos segundos.']]);const yo=l.find(g=>g.yo);$('jclad').textContent=SJ.prueba?CLASES[miClase].d:`${CLASES[miClase].d} Tienes ${yo?.max||400} de vida: sube con lo que alimentes a Menki.`;
 const k=JSON.stringify([l.map(g=>[g.id,g.clase]),SJ.id]);if($('jgen').dataset.k!==k){if($('jgen').dataset.k&&l.length>+$('jgen').dataset.n)sfx('candado');$('jgen').dataset.k=k;$('jgen').dataset.n=l.length;$('jgen').replaceChildren(...l.map(g=>{const li=document.createElement('li'),b=document.createElement('b'),s=document.createElement('small');b.textContent=g.nombre;s.textContent=CLASES[g.clase].n+(g.max?', '+g.max:'');li.append(vivo(lienzo(156,144),t=>verEntero(t,puestoDe(g.id),156,144)),b,s);return li}),...Array.from({length:f},()=>{const li=document.createElement('li');li.className='falta';li.innerHTML=CANDADO+'<small>Falta alguien</small>';return li}))}
 $('jini').disabled=f>0;$('jini').innerHTML=(f?`<span style="display:inline-block;width:22px;vertical-align:-5px;margin-right:8px">${CANDADO}</span>`:'')+'Iniciar encuentro';$('jmsg').textContent=f?`${f==1?'Falta 1 jugador':`Faltan ${f} jugadores`} para quitar los candados.`:SJ.prueba?'Práctica: peleas a solas, sin premios. Si caes, te levantas en 5 segundos.':'¡Listos! Cualquiera puede empezar.';if(SJ.prueba)$('jini').textContent='Empezar a solas'}
$('jcla').onclick=async e=>{const b=e.target.closest('[data-c]');if(!b||!SJ)return;miClase=b.dataset.c;ls.set('menki-clase',miClase);sfx('carta');if(SJ.prueba)SJ.guerreros[0].clase=miClase;salaJefe();if(SJ.prueba)return;const r=await call('raid_entrar',{p_clase:miClase});if(r?.batalla&&SJ&&!cur){SJ=guarda2(r.batalla);if(SJ.estado=='pelea')empiezaJefe();else salaJefe()}};
$('jini').onclick=async()=>{if(!SJ||$('jini').disabled)return;$('jini').disabled=true;const pr=SJ.prueba,r=pr?await call('raid_probar',{p_clase:miClase,...(SJ.jefe!=ST.evento?.jefe&&{p_jefe:SJ.jefe})}):await call('raid_iniciar',{p_batalla:SJ.id},true);if(!SJ||cur)return;if(!r?.batalla){if(pr){$('jini').disabled=false;$('jmsg').textContent='No se pudo empezar la práctica. Falta ejecutar 08-practica-admin.sql y 09-aurora-y-practica.sql, o no hay internet.';return}$('jmsg').textContent='Todavía no se puede empezar. Revisa que sigan los 3.';return}SJ=guarda2(r.batalla);if(SJ.estado=='pelea')empiezaJefe()};
$('jsal').onclick=()=>$('jefe').close();$('jefe').onclose=()=>{if(!cur){SJ=null;temaJefe=null}};
function empiezaJefe(){const b=SJ;if(cur?.id=='jefe')return;const g0={id:'jefe',g:GJ,b};if(!cur)abreArena(g0,JEFAZOS[b.jefe].n);$('jefe').close();$('avj').hidden=true;drawGame()}

/* ---------- ataques: listas de zonas peligrosas con sus tiempos ----------
   k: c círculo, o cono, l franja, r anillo que crece, b bola, y rayo que gira. av = cuándo avisa, t0 y t1 = cuándo lastima */
const dado=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const ATQ={
 bajo:(r,f)=>Array.from({length:1+f},(_,i)=>({k:'c',mira:1,r:60+f*4,av:i*.95,t0:i*.95+1.2,t1:i*.95+1.45})),
 lluvia:(r,f)=>Array.from({length:9+f*4},(_,i)=>{const a=r()*PI*2,d=125+Math.sqrt(r())*285;return{k:'c',x:cos(a)*d,y:sin(a)*d,r:56,av:i*.15,t0:i*.15+1.25,t1:i*.15+1.5}}),
 charcos:(r,f)=>Array.from({length:4+f*2},(_,i)=>{const a=r()*PI*2,d=150+Math.sqrt(r())*240;return{k:'c',x:cos(a)*d,y:sin(a)*d,r:62,av:i*.2,t0:i*.2+1.2,t1:i*.2+4.6,q:1}}),
 cono:(r,f)=>Array.from({length:f},(_,i)=>({k:'o',busca:r(),am:.5+f*.04,r:640,av:i*1.15,t0:i*1.15+1.25,t1:i*1.15+1.5})),
 ruleta:(r,f)=>{const a=r()*PI;return[0,1,...(f>2?[2]:[])].flatMap(v=>Array.from({length:4},(_,i)=>({k:'o',a:a+i*PI/2+v%2*PI/4,am:PI/8,r:640,av:v*1.15,t0:v*1.15+1.3,t1:v*1.15+1.55})))},
 grietas:(r,f)=>{const n=4+f,a=r()*PI*2;return Array.from({length:n},(_,i)=>({k:'l',a:a+i*PI*2/n,x:0,y:0,w:54,av:i*.17,t0:i*.17+1.25,t1:i*.17+1.55}))},
 filas:(r,f)=>{const a=r()*PI;return Array.from({length:7},(_,i)=>({k:'l',a,x:-sin(a)*(i-3)*116-cos(a)*450,y:cos(a)*(i-3)*116-sin(a)*450,w:62,av:i%2*1.1,t0:i%2*1.1+1.3,t1:i%2*1.1+1.6}))},
 anillo:(r,f)=>Array.from({length:f>1?3:2},(_,i)=>({k:'r',hu:[r()*PI*2,f>2?null:r()*PI*2],hw:.42,v:165+f*18,av:i*1.25,t0:i*1.25+1,t1:i*1.25+1+355/(165+f*18)})),
 espiral:(r,f)=>{const a=r()*PI*2,s=r()<.5?-1:1,n=22+f*8;return Array.from({length:n*2},(_,i)=>({k:'b',a:a+s*(i>>1)*.36+(i%2)*PI,v:150+f*14,r:15,av:0,t0:.9+(i>>1)*.1,t1:.9+(i>>1)*.1+2.6}))},
 abanico:(r,f)=>Array.from({length:2+f},(_,i)=>i).flatMap(i=>{const n=11+f*2,a=i*.5+r();return Array.from({length:n},(_,j)=>({k:'b',a:a+j*PI*2/n,v:165,r:16,av:0,t0:.9+i*.75,t1:.9+i*.75+2.4}))}),
 cruz:(r,f)=>{const n=f>2?4:f>1?3:2,a=r()*PI*2,w=(r()<.5?-1:1)*(.42+f*.06);return Array.from({length:n},(_,i)=>({k:'y',a:a+i*PI*2/n,w:38,om:w,av:0,t0:1.4,t1:4.8}))},
 barre:(r,f)=>{const w=(r()<.5?-1:1)*(.75+f*.12);return[{k:'y',busca:r(),d:-w*.9,w:92,om:w,av:0,t0:1.4,t1:3.9}]}};
const GUION={ // [ataque, cómo se anuncia, desde qué fase]
 risas:[['bajo','¡Pastelazos!',1],['ruleta','¡La ruleta!',1],['espiral','¡Pelotas locas!',1],['cono','¡Carcajada!',1],['anillo','¡Aros de circo!',2],['cruz','¡Serpentinas!',2],['lluvia','¡Lluvia de pasteles!',3]],
 hueso:[['cono','¡Espadazo!',1],['filas','¡Costillas de la tierra!',1],['abanico','¡Huesos al aire!',1],['bajo','¡Tumbas abiertas!',1],['anillo','¡Almas en pena!',2],['cruz','¡Guadañas!',2],['lluvia','¡Cae el cementerio!',3]],
 ceniza:[['barre','¡Aliento de fuego!',1],['charcos','¡Lava!',1],['grietas','¡El suelo se abre!',1],['bajo','¡Meteoros!',1],['anillo','¡Coletazo!',2],['abanico','¡Brasas!',2],['cruz','¡Columnas de fuego!',3]],
 abismo:[['grietas','¡Tentáculos!',1],['charcos','¡Tinta!',1],['anillo','¡Oleaje!',1],['espiral','¡Burbujas negras!',1],['filas','¡Desde el fondo!',2],['bajo','¡Te agarra!',2],['cruz','¡Remolino!',3]],
 vacio:[['barre','¡No lo mires!',1],['abanico','¡Fragmentos!',1],['anillo','¡Pulso!',1],['grietas','¡Se rompe el cielo!',1],['cruz','¡Miradas!',2],['bajo','¡Te ve!',2],['espiral','¡Espiral sin fin!',3]]};
/* cómo cambia de lugar cada monstruo; siempre avisa antes con la zona donde va a caer o a pasar */
const MOV={risas:['salto','¡Salto mortal!'],hueso:['embiste','¡Embestida!'],ceniza:['salto','¡Cae del cielo!'],abismo:['hunde','¡Se sumerge!'],vacio:['portal','¡Desaparece!']},RMOV=150;
const DTURNO=[5,4.3,3.6],DF=[1,1.15,1.3],AR=428,RJ=88;
const giro=(a,b)=>Math.atan2(sin(a-b),cos(a-b));

/* ---------- armas en la mano ----------
   El brazo de adelante es el derecho del dibujo: aR dice cuánto se levanta, y de ahí sale el punto exacto de la mano. */
Object.assign(POSES,{ih:{mouth:.1,aL:.35,aR:1.15},ia:{mouth:.2,aL:.95,aR:1.15,tilt:.08,ear:.25,jump:9},ib:{mouth:.2,aL:.1,aR:1.15,tilt:-.08,ear:-.1},
 iw:{mouth:.25,aL:.6,aR:2.35,tilt:-.12,ear:-.25,sq:-.03},ix:{mouth:.6,aL:.7,aR:1.55,tilt:.08,ear:.1},is:{mouth:.6,aL:.95,aR:.75,tilt:.17,ear:.3,sq:.04},it:{mouth:.12,aL:.3,aR:1.5,gL:.85,tilt:-.05,eye:.8},iu:{mouth:.3,aL:1.1,aR:1.5,tilt:-.1,ear:.2}});
const mano=(k,s=1)=>{const p=POSES[k],a=s>0?p.aR:p.aL,e=a-Math.max(0,a-1.2)*.45;return[s*(11.9+13.4*sin(e)),-15.8+13.4*cos(e)-(p.jump||0)*.178]};
const pata=(g,id)=>{const p=g.pata||(g.pata={});if(!p[id])conColor(puestoDe(id),()=>{p[id]=typeof C.ws=='string'?C.ws:'#d5d8f0'});form(()=>el(0,0,4.6,4.3),p[id],0,2.2)};
/* escudo de luz sobre quien está protegido */
function domo(x,y){const q=.5+.5*sin(T*6);blob(()=>el(x,y-30,47,52),luz(52,'#8fc4ff18','#8fc4ff77',x,y-30));line(()=>el(x,y-30,47,52),3.4,'#d6eaff');line(()=>{for(let i=0;i<6;i++){const a=T*.9+i*PI/3,u=x+cos(a)*47,v=y-30+sin(a)*52;c.moveTo(u+5,v);c.arc(u,v,5,0,PI*2)}},2.4,'#8fc4ff');at(x,y-94-q*3,0,()=>form(()=>{c.moveTo(-9,-9);c.lineTo(9,-9);c.lineTo(9,1);c.quadraticCurveTo(6,9,0,12);c.quadraticCurveTo(-6,9,-9,1);c.closePath()},'#5f9df0',()=>blob(()=>c.rect(0,-12,12,26),'#a8cfff'),2.6))}
/* qué postura toca y cómo se dibuja su arma. pre = va a atacar, q = acaba de atacar */
function armado(g,o,cl,an){const K=CLASES[cl],J=g.je,dx=J.x-o.x,fa=o.pega&&Math.abs(dx)>14?Math.sign(dx):o.fa||1,ba=o.ba||0,pre=o.pega?clamp(1-ba/.2,0,1):0,q=clamp((o.gt??9)/.26,0,1),anda=an?(T*10|0)%2?'ia':'ib':'ih',pr=o===g?!!g.pro:!!o.pr;
 const k=cl=='tirador'?o.pega?q<.5?'iu':'it':anda:cl=='tanque'?pr?'ix':q<1?q<.6?'ix':'ih':anda:q<.3?'ix':q<1?'is':pre>.1?'iw':anda,[X,Y]=mano(k),en=(x,y,r,f)=>at(o.x,o.y,0,()=>at(x,y,r,f),fa,1);
 const espada=(L,w,f)=>{form(()=>{c.moveTo(-w,4);c.lineTo(-w,-L+9);c.lineTo(0,-L);c.lineTo(w,-L+9);c.lineTo(w,4);c.closePath()},'#eef2fb',()=>blob(()=>c.rect(0,-L,w*2,L+10),'#aab6cf'),2.6);form(()=>c.roundRect(-w*2.4,1,w*4.8,5,2),f,0,2.2);form(()=>c.roundRect(-2.4,5,4.8,10,2),'#5f3b22',0,2)};
 const gira=q<.55?entre(-.8,2.25,suave(q/.55)):q<1?entre(2.25,.45,suave((q-.55)/.45)):entre(.45,-.8,suave(pre));
 return{k,fa,
  /* lo que va detrás del cuerpo: la segunda daga o el mazo del tanque */
  atras(id){if(cl=='tanque'){const[u,v]=mano(k,-1),a=q<.5?entre(-1,1.3,suave(q/.5)):entre(1.3,-.5,suave((q-.5)/.5))-pre*.5;en(u,v,a,()=>{line(()=>{c.moveTo(0,8);c.lineTo(0,-24)},6.5);line(()=>{c.moveTo(0,8);c.lineTo(0,-24)},3,'#8a5a35');form(()=>c.roundRect(-9,-37,18,15,4),'#c9d3ea',()=>blob(()=>c.rect(0,-40,12,22),'#8c98b5'),2.6);pata(g,id)})}
   if(cl=='asesino'){const[u,v]=mano(k,-1);en(u,v,-.7-(q<1?sin(q*PI)*.9:0),()=>{espada(22,2.6,K.f);pata(g,id)})}},
  frente(id){
   if(cl=='tanque'){const z=pr?1.25+.06*sin(T*9):1,av=q<.5?sin(q/.5*PI)*13:-pre*5;en(X+3+av,Y-2,pr?-.05:.06,()=>at(0,0,0,()=>form(()=>{c.moveTo(-13,-17);c.quadraticCurveTo(0,-23,13,-17);c.lineTo(13,3);c.quadraticCurveTo(10,16,0,22);c.quadraticCurveTo(-10,16,-13,3);c.closePath()},K.f,()=>{blob(()=>c.rect(0,-26,22,60),'#3f78c8');blob(()=>c.rect(-2.6,-26,5.2,60),'#ffe28a');blob(()=>c.rect(-20,-7,40,5.2),'#ffe28a');if(pr)blob(()=>c.rect(-20,-26,40,60),'#ffffff44')},3),z))}
   if(cl=='asesino'){en(X,Y,gira,()=>{espada(38,3.3,K.f);pata(g,id)});if(q<.55)en(X,Y,0,()=>{c.globalAlpha*=1-q/.55;line(()=>c.arc(0,0,34,-PI/2-.8,-PI/2+gira),7,'#fff');c.globalAlpha=1})}
   if(cl=='tirador'){/* apunta al monstruo y va tensando la cuerda hasta soltar */const a=o.pega?Math.atan2(J.y-50-(o.y+Y),Math.abs(dx)):.25,te=o.pega&&q>=.5?suave(clamp(1-ba/(K.ca*.62),0,1)):0,vi=q<.5?sin(q*40)*3*(1-q*2):0,cu=-7-te*11+vi;en(X+3,Y,clamp(a,-1.2,1.2),()=>{line(()=>{c.moveTo(-7,-23);c.lineTo(cu,0);c.lineTo(-7,23)},1.8,'#fff');const arco=()=>{c.moveTo(-8,-24);c.quadraticCurveTo(-3-te*2,-17,3,-8);c.lineTo(3,8);c.quadraticCurveTo(-3-te*2,17,-8,24)};line(arco,7.5);line(arco,4,K.f);if(te>.04){line(()=>{c.moveTo(cu,0);c.lineTo(17+cu*.5+7,0)},4.4);line(()=>{c.moveTo(cu,0);c.lineTo(17+cu*.5+7,0)},2,'#ffe28a');blob(()=>{const p=24+cu*.5+7;c.moveTo(p,0);c.lineTo(p-8,-4);c.lineTo(p-8,4)},'#fff');at(cu,0,0,()=>pata(g,id))}at(1,0,0,()=>pata(g,id))})}
   if(cl=='mago'||cl=='soporte'){const a=q<.4?entre(-.35,.85,suave(q/.4)):q<1?entre(.85,.12,suave((q-.4)/.6)):entre(.12,-.35,suave(pre)),br=q<1?1-q:pre*.8;en(X,Y,a,()=>{line(()=>{c.moveTo(0,20);c.lineTo(0,-27)},6.5);line(()=>{c.moveTo(0,20);c.lineTo(0,-27)},3,'#c98a4b');if(br>0)blob(()=>el(0,-35,12+br*16,12+br*16),luz(12+br*16,K.f+'cc',K.f+'00',0,-35));
     if(cl=='mago'){line(()=>{c.moveTo(-8,-26);c.quadraticCurveTo(-13,-38,-4,-43);c.moveTo(8,-26);c.quadraticCurveTo(13,-38,4,-43)},4.4);line(()=>{c.moveTo(-8,-26);c.quadraticCurveTo(-13,-38,-4,-43);c.moveTo(8,-26);c.quadraticCurveTo(13,-38,4,-43)},2,'#ffe28a');at(0,-35,T*1.4,()=>form(()=>{for(let i=0;i<8;i++){const z=i%2?3.4:8.6;c.lineTo(sin(i*PI/4)*z,-cos(i*PI/4)*z)}c.closePath()},K.f,()=>blob(()=>el(-1,-1,3,3),'#fff'),2))}
     else at(0,-26,0,()=>form(()=>{c.moveTo(0,2);c.bezierCurveTo(-20,-12,-10,-25,0,-15);c.bezierCurveTo(10,-25,20,-12,0,2)},K.f,()=>blob(()=>el(-5,-12,3,4),'#fff'),2.4),1+br*.2);pata(g,id)})}}}}

const GJ={free:1,
 init(g){const b=g.b,yo=b.guerreros.find(q=>q.yo);Object.assign(g,{m:nuevoMando(),J:JEFAZOS[b.jefe],cl:yo.clase,C:CLASES[yo.clase],yid:yo.id,x:0,y:300,vx:0,vy:0,d:-PI/2,fa:1,hp:yo.vida,max:yo.max,rec:0,dan:0,cur:{},rev:[],inv:0,esc:0,inm:0,da:0,ca:0,cb:0,su:.2,ba:.3,hn:0,sl:{},ot:new Map(),pr:[],tx:[],pt:[],te:0,fl:0,za:0,camx:0,camy:0,z:1,cola:[],fr:{},rp:0,avi:'',fase:1,je:{x:0,y:0,h:0,hu:0,m:'',q:0},pg:0,pro:null,prs:[],gt:9,mu:!!yo.caido,sp:{},rtt:9e9,ult:'',a0:0,b0:0,c0:0,ini:now()});
  const a=PI/2+(b.guerreros.indexOf(yo)-(b.guerreros.length-1)/2)*.42;g.x=cos(a)*300;g.y=sin(a)*300;g.piso=lienzo(984);{const o=c;c=g.piso.getContext('2d');c.lineJoin=c.lineCap='round';c.translate(492,492);try{conTinta(g.J.som,()=>g.J.suelo())}finally{c=o}}
  this.llega(g,b,now(),0);this.ciclo(g)},
 t:g=>(now()-g.base)/1000,
 sprite:(g,id)=>g.sp[id]||(g.sp[id]=poses(puestoDe(id))),
 /* la mascota sigue a su Menki: 12 cuadros guardados que se repiten cada 2 segundos, uno nuevo por cuadro de juego como mucho */
 mascota(g,id,x,y,fa,t){const m=puestoDe(id).mascota;if(!m)return;const q=(g.mas||(g.mas={}))[id]||(g.mas[id]={x:x-fa*46,y:y-4,f:fa,m:cosaOf(m)?.draw?m:'',t}),d=Math.min(.1,Math.max(0,t-q.t)),fr=(g.mc||(g.mc={}))[m]||(g.mc[m]=[]);if(!q.m)return;q.t=t;
  const u=x-fa*46,v=y-6,e=1-Math.exp(-d*5);q.x+=(u-q.x)*e;q.y+=(v-q.y)*e;if(Math.abs(x-q.x)>14)q.f=x>q.x?1:-1;
  let k=(T%2*6|0)%12;if(!fr[k])if(g.mk!==T){g.mk=T;const l=lienzo(132),o=c;c=l.getContext('2d');c.lineJoin=c.lineCap='round';try{c.setTransform(.56,0,0,.56,66,122);pintaMascota(m,k/6)}finally{c=o}fr[k]=l}else k=fr.findIndex(z=>z);if(fr[k])at(q.x,q.y,0,()=>c.drawImage(fr[k],-29,-54,58,58),q.f,1)},
 /* ---------- servidor ---------- */
 async ciclo(g){while(cur===g&&!g.fin){const t=now(),p={pose:[Math.round(g.x),Math.round(g.y),+g.d.toFixed(2),g.pega?1:0,g.hn,g.rp>0?1:0,g.pro?String(g.pro.id).slice(0,8):0]},TO={tanque:110,asesino:190,tirador:160,mago:165,soporte:95}[g.cl]*.8+400,dan=Math.min(g.dan,TO),rec=g.rec,cu=g.cur,rv=g.rev.shift();g.dan-=dan;g.rec=0;g.cur={};if(dan)p.dano=Math.round(dan);if(rec)p.recibe=Math.round(rec);if(Object.keys(cu).length)p.cura=cu;if(rv)p.revive=rv;
   try{const r=await back.call('raid_tick',{p_token:token,p_batalla:g.b.id,p});if(cur!==g)return;if(r.error){if(r.sesion===false){closeGame();return leave()}g.fin=1;g.on=false;return card('La pelea terminó',r.error,'Salir',closeGame)}g.mal=0;this.llega(g,r.batalla,now(),now()-t)}
   catch{g.dan+=dan;g.rec+=rec;for(const k in cu)g.cur[k]=(g.cur[k]||0)+cu[k];if(rv)g.rev.unshift(rv);g.mal=(g.mal||0)+1}
   await new Promise(r=>{g.des=r;setTimeout(r,Math.max(120,800-(now()-t)))})}},
 llega(g,b,n,rtt){const v=g.b;g.b=guarda2(b);if(b.t!=null){const ba=n-rtt/2-b.t*1000;if(!g.base||rtt<=g.rtt*1.15||Math.abs(ba-g.base)>1500){g.base=ba;g.rtt=Math.min(g.rtt,rtt||9e9)}}
  if(b.f2!=null&&v.f2==null&&rtt)g.sig=2;for(const q of b.guerreros){if(q.yo){const antes=g.mu;g.hp=q.vida-g.rec;g.max=q.max;g.mu=q.caido||g.hp<=0;if(antes&&!g.mu){g.inv=2.2;sfx('poder');this.texto(g,g.x,g.y-90,'¡De vuelta!','#8ff0ae');this.chis(g,g.x,g.y-30,'#fff3b0',14)}if(!antes&&g.mu)this.cae(g);continue}
   let o=g.ot.get(q.id);if(!o){const a=PI/2+(b.guerreros.indexOf(q)-(b.guerreros.length-1)/2)*.42;g.ot.set(q.id,o={id:q.id,x:cos(a)*300,y:sin(a)*300,fa:1,ba:R(),hn:null})}const p=q.pose;if(o.caido&&!q.caido)this.chis(g,o.x,o.y-30,'#fff3b0',12);if(!o.caido&&q.caido){sfx('malo');this.texto(g,o.x,o.y-80,`Cayó ${q.nombre}`,'#ff9db0')}Object.assign(o,{nombre:q.nombre,clase:q.clase,vida:q.vida,max:q.max,caido:q.caido,aqui:q.aqui});
   if(Array.isArray(p)){/* se adelanta un poco hacia donde iba, para compensar el viaje de los datos */const px=o.rx??p[0],py=o.ry??p[1],dt=Math.max(.5,(n-(o.rt||n))/1000);if(px!=p[0]||py!=p[1]||n-(o.rt||0)>1100){const k=Math.min(.65/dt,.8),x=p[0]+(p[0]-px)*k,y=p[1]+(p[1]-py)*k,r=Math.hypot(x,y)||1,e=Math.min(r,AR-12)/r;o.tx=x*e;o.ty=y*e;o.rt=n}[o.rx,o.ry,o.d,o.pega]=p;o.rv=p[5];o.pr=typeof p[6]=='string'?p[6]:'';if(o.pr&&!q.caido&&String(g.yid).startsWith(o.pr)){if(!(g.pg>0)&&!g.mu){sfx('escudo');this.texto(g,g.x,g.y-104,q.nombre+' te protege','#a8cfff',22)}g.pg=2}if(o.hn!==null&&p[4]!=o.hn&&!q.caido)this.efecto(g,o,p[4]%2,q.clase);o.hn=p[4]}}
  if(b.estado=='gano'||b.estado=='perdio')this.acaba(g)},
 cae(g){g.m.id=null;g.m.x=g.m.y=0;g.te=.4;sfx('malo');this.texto(g,g.x,g.y-90,'¡Caíste!','#ff9db0')},
 /* ---------- el turno del monstruo ---------- */
 faseDe(g,t){const b=g.b;return b.f3!=null&&t>=b.f3?3:b.f2!=null&&t>=b.f2?2:1},
 ini0:(g,f)=>f==1?1.5:(f==2?g.b.f2:g.b.f3)+3,
 turno(g,f,k){const id=f+'_'+k;if(g.sl[id])return g.sl[id];const D=DTURNO[f-1],an=k?this.turno(g,f,k-1):{x1:0,y1:0},s={k,f,ini:this.ini0(g,f)+k*D,no:-1,hz:[],mv:[],x0:an.x1,y0:an.y1,x1:an.x1,y1:an.y1},r=dado((g.b.semilla|0)+f*7919+k*104729);
  /* otro punto de la arena, lo más lejos que se pueda de donde está */
  const meta=()=>{let m=-1,b;for(let i=0;i<5;i++){const a=r()*PI*2,d=Math.sqrt(r())*RMOV,x=Math.round(cos(a)*d),y=Math.round(sin(a)*d),l=Math.hypot(x-s.x1,y-s.y1);if(l>m){m=l;b=[x,y]}}return b},va=(k,a,b,[x,y])=>{s.mv.push({k,a,b,x0:s.x1,y0:s.y1,x1:x,y1:y});s.x1=x;s.y1=y};
  if(k%4==3)s.cansado=1;
  else if(k%4==1){const[mo,no]=MOV[g.b.jefe]||MOV.risas;s.no=90;s.n=no;let u=0;for(let i=0;i<(f>1?2:1);i++){const t0=u+(i?.85:1.2),du=mo=='embiste'?.46:.6,q=meta(),x=s.x1,y=s.y1,l=Math.hypot(q[0]-x,q[1]-y);s.hz.push(mo=='embiste'?{k:'l',a:Math.atan2(q[1]-y,q[0]-x),x,y,w:150,L:l+RJ,av:u,t0,t1:t0+du,gr:1}:{k:'c',x:q[0],y:q[1],r:120,av:u,t0:t0+du-.04,t1:t0+du+.2,gr:1});va(mo,t0,t0+du,q);u=t0+du+.25}}
  else{const l=GUION[g.b.jefe].filter(q=>q[2]<=f),pre=k?this.turno(g,f,k-1).no:-1;let i=r()*l.length|0;if(i==pre)i=(i+1)%l.length;s.no=i;s.n=l[i][1];s.hz=ATQ[l[i][0]](r,f);if(f==3&&k%4==2&&l[i][0]!='bajo')s.hz.push(...ATQ.bajo(r,1).map(h=>({...h,av:h.av+.8,t0:h.t0+.8,t1:h.t1+.8})));for(const h of s.hz)if(h.k=='r')h.t1=h.t0+(AR+15-RJ+Math.hypot(s.x0,s.y0))/h.v;
   /* camina en cuanto sus golpes ya no dependen de dónde está parado */
   const de=Math.max(.6,...s.hz.map(h=>h.k=='c'||h.x!=null?0:h.t1+.1));if(D-de>.8){const q=meta(),x=q[0]-s.x1,y=q[1]-s.y1,l=Math.hypot(x,y)||1,e=Math.min(1,(D-de)*62/l);va('anda',de,D,[Math.round(s.x1+x*e),Math.round(s.y1+y*e)])}}
  if(s.hz.length){s.t0=Math.min(...s.hz.map(h=>h.t0));s.tf=Math.max(...s.hz.map(h=>h.t1));for(const h of s.hz){h.s=s;h.ox=h.x??s.x0;h.oy=h.y??s.y0}}return g.sl[id]=s},
 /* dónde está el monstruo en el instante t. Sale solo de la semilla y del reloj: todos lo ven en el mismo lugar.
    h = altura, hu = qué tan escondido (0 a 1), m = cómo se mueve, q = avance */
 lugarDe(g,f,t){const k=Math.max(0,Math.floor((t-this.ini0(g,f))/DTURNO[f-1])),s=this.turno(g,f,k),u=t-s.ini,o={x:s.x0,y:s.y0,h:0,hu:0,m:'',q:0,dx:0};
  for(const m of s.mv){if(u<m.a)break;const q=clamp((u-m.a)/(m.b-m.a),0,1),e=m.k=='anda'||m.k=='embiste'?suave(q):m.k=='salto'?q:q<.5?0:1;o.x=m.x0+(m.x1-m.x0)*e;o.y=m.y0+(m.y1-m.y0)*e;o.m=q<1?m.k:'';o.q=q;o.dx=Math.sign(m.x1-m.x0);o.h=m.k=='salto'?sin(q*PI)*(g.b.jefe=='ceniza'?330:230):0;o.hu=m.k=='hunde'||m.k=='portal'?1-Math.abs(q-.5)*2:0}return o},
 centro(g,t){const f=this.faseDe(g,t),p0=this.ini0(g,f);if(t>=p0||f==1)return this.lugarDe(g,f,t);/* al cambiar de fase vuelve al centro de un salto */const a=this.lugarDe(g,f-1,p0-3),q=clamp((t-p0+2.6)/.8,0,1),e=suave(q);return{x:a.x*(1-e),y:a.y*(1-e),h:sin(q*PI)*130,hu:0,m:q>0&&q<1?'salto':'',q,dx:-Math.sign(a.x)}},
 activos(g,t){const f=g.fase,p0=this.ini0(g,f),k=Math.floor((t-p0)/DTURNO[f-1]);if(k<0)return[];return[k-1,k].filter(k=>k>=0).map(k=>this.turno(g,f,k))},
 /* a dónde apunta: se guarda la primera vez para que no persiga */
 fija(g,h){if(h.p)return;h.p=1;const v=[{x:g.x,y:g.y,yo:1,m:g.mu},...[...g.ot.values()].map(o=>({x:o.x,y:o.y,m:o.caido}))].filter(q=>!q.m);if(h.mira)h.ps=v.map(q=>[q.x,q.y]);if(h.busca!=null){const q=v[Math.floor(h.busca*v.length)]||{x:h.ox,y:h.oy+1};h.a=Math.atan2(q.y-h.oy,q.x-h.ox)+(h.d||0)}},
 toca(h,t,x,y){if(t<h.t0||t>h.t1)return 0;const X=x-h.ox,Y=y-h.oy,d=Math.hypot(X,Y);
  if(h.k=='c'){const r=h.r+4;return(h.ps||[[h.x,h.y]]).some(([a,b])=>Math.hypot(x-a,y-b)<r)?h.q?.45:1:0}
  if(h.k=='o')return d<h.r&&Math.abs(giro(Math.atan2(Y,X),h.a))<h.am?1:0;
  if(h.k=='l'||h.k=='y'){const a=h.a+(h.k=='y'?h.om*(t-h.t0):0),l=X*cos(a)+Y*sin(a);return l>0&&(!h.L||l<h.L)&&Math.abs(-X*sin(a)+Y*cos(a))<h.w/2+5?h.k=='y'?.65:1:0}
  if(h.k=='r'){const R1=RJ+h.v*(t-h.t0);return Math.abs(d-R1)<15&&!h.hu.some(a=>a!=null&&Math.abs(giro(Math.atan2(Y,X),a))<h.hw)?.9:0}
  if(h.k=='b'){const q=RJ-10+h.v*(t-h.t0);return Math.hypot(cos(h.a)*q-X,sin(h.a)*q-Y)<h.r+10?.6:0}return 0},
 /* ---------- lo mío ---------- */
 cansado(g,t){return this.activos(g,t).some(s=>s.cansado&&t>=s.ini&&t<s.ini+DTURNO[s.f-1])},
 pegale(g,n,x=0){const t=this.t(g),q=n*(this.cansado(g,t)?1.6:1);g.dan+=q;g.su=Math.min(1,g.su+q/6500);g.za=1;this.texto(g,g.je.x+(R()-.5)*90+x,g.je.y-60-R()*110,Math.round(q),q>150?'#ffd84a':'#fff',q>150?32:20)},
 texto(g,x,y,s,f='#fff',z=24){if(g.tx.length<26)g.tx.push({x,y,s,f,z,t:0})},
 chis(g,x,y,f,n=8,v=170){for(let i=0;i<n&&g.pt.length<130;i++){const a=R()*7;g.pt.push({x,y,vx:cos(a)*v*(.3+R()),vy:sin(a)*v*(.3+R())-60,t:0,m:.4+R()*.4,f,r:3+R()*4})}},
 /* dibujo de una habilidad, mía o de otro */
 efecto(g,o,sup,cl){const mio=o===g,C=CLASES[cl];sfx({tanque:sup?'escudo':'proteger',asesino:'corte',soporte:'cura',tirador:'flecha',mago:'hechizo'}[cl]);g.pt.length<110&&this.chis(g,o.x,o.y-30,C.f,sup?22:12,sup?260:170);g.cola.push({k:'aro',x:o.x,y:o.y,f:C.f,t:0,m:.6,r:sup?430:cl=='soporte'?230:70});this.texto(g,o.x,o.y-96,sup?C.c+'!':C.a[0],C.f,sup?28:20);
  if(cl=='tanque'&&sup)g.esc=Math.max(g.esc,5);
  if(cl=='mago')g.cola.push({k:'meteoro',t:0,m:.85,sup});if(cl=='tirador')for(let i=0;i<(sup?22:8);i++)g.cola.push({k:'flecha',o,t:-i*.09,m:.001});if(cl=='asesino')for(let i=0;i<(sup?14:4);i++)g.cola.push({k:'corte',t:-i*.08,m:.22,a:R()*7})},
 habil(g,sup){const n=g.cl;if(sup){g.su=0;g.hn+=2;g.hn|=1}else{g.ca=g.C.a[1];g.hn+=2;g.hn&=~1}
  const J=g.je;if(n=='asesino'){const a=Math.atan2(g.y-J.y,g.x-J.x);if(!sup){g.x=J.x-cos(a)*138;g.y=J.y-sin(a)*138;const r=Math.hypot(g.x,g.y);if(r>AR-14){g.x*=(AR-14)/r;g.y*=(AR-14)/r}g.fa=g.x<J.x?1:-1}g.inv=Math.max(g.inv,sup?1.3:.6)}this.efecto(g,g,sup,n);
  const da=(k,q,d)=>{for(let i=0;i<k;i++)g.cola.push({k:'da',t:-(i*q+(d||0)),m:.001,n:sup?0:0,v:0})},pega=(tot,k,q,d=0)=>{for(let i=0;i<k;i++)g.cola.push({k:'dano',t:-(d+i*q),m:.001,v:tot/k})};
  if(n=='tanque'){if(sup){g.inm=5;pega(350,1,0,.1)}else{this.protege(g);pega(120,1,0,.05)}}if(n=='asesino')sup?pega(950,12,.09):pega(420,3,.09);if(n=='tirador')sup?pega(900,18,.1,.2):pega(330,7,.1,.2);if(n=='mago')sup?pega(1050,1,0,.85):pega(500,1,0,.85);
  if(n=='soporte'){const v=sup?250:160;this.cura(g,g.yid,v);for(const o of g.ot.values())if(!o.caido&&(sup||Math.hypot(o.x-g.x,o.y-g.y)<230))this.cura(g,o.id,v);if(sup)for(const o of g.ot.values())if(o.caido)g.rev.push(o.id)}},
 /* Proteger: un escudo de 7 segundos para quien tenga menos vida cerca; si no hay nadie, para uno mismo */
 protege(g){let m=null,v=9;for(const o of g.ot.values())if(!o.caido&&o.aqui&&Math.hypot(o.x-g.x,o.y-g.y)<300&&o.vida/o.max<v){v=o.vida/o.max;m=o}g.pro={id:m?m.id:g.yid,t:7};if(m)this.texto(g,m.x,m.y-104,'Protegido','#a8cfff',22);else g.pg=7;g.des?.()},
 cura(g,id,v){g.cur[id]=(g.cur[id]||0)+v;const o=id==g.yid?g:g.ot.get(id);if(o===g)g.hp=Math.min(g.max,g.hp+v);this.texto(g,o.x,o.y-80,'+'+v,'#8ff0ae')},
 fruta(g,t){const k=Math.floor(t/22);if(k<1)return null;const r=dado((g.b.semilla|0)+k*31);const a=r()*PI*2,d=190+r()*190,q=t-k*22;return q<15&&!g.fr[k]?{k,x:cos(a)*d,y:sin(a)*d,q}:null},
 step(g,dt){const t=this.t(g),b=g.b;for(const l of[g.tx,g.pt])for(let i=l.length;i--;){const p=l[i];p.t+=dt;if(l===g.pt){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=260*dt}if(p.t>(p.m||.95))l.splice(i,1)}
  g.te=Math.max(0,g.te-dt);g.fl=Math.max(0,g.fl-dt*2);g.za=Math.max(0,g.za-dt*5);if(g.aca)return void(g.aca+=dt);
  const f=this.faseDe(g,t);if(f>g.fase){g.fase=f;g.te=1.2;g.fl=1;sfx('rugido');temaJefe={id:b.jefe,fase:f};g.nf=3.2;for(const h of[1,2,3])this.chis(g,g.je.x,g.je.y-100,g.J.c,20,420)}g.nf=Math.max(0,(g.nf||0)-dt);if(!g.mus){g.mus=1;temaJefe={id:b.jefe,fase:t<0?0:f}}if(t>=0&&temaJefe?.fase===0)temaJefe={id:b.jefe,fase:f};
  if(t<0){const q=(t+9)/5.5;if(q>.5&&!g.in1){g.in1=1;sfx('estalla');g.te=.7}if(q>.75&&!g.in2){g.in2=1;sfx(b.jefe=='risas'?'risa':'rugido');g.te=.6}}
  const S=this.activos(g,t),s=S[S.length-1];if(s&&g.ult!==s){g.ult=s;g.avi=s.cansado?'¡Está cansado! Pégale con todo':s.n;g.at=0;if(!s.cansado)sfx('aviso')}g.at=(g.at||0)+dt;
  const C=g.je=this.centro(g,t);if(C.m&&!calm&&(C.m=='embiste'||C.m=='anda'&&R()<.2))this.chis(g,C.x-C.dx*40,C.y+30,g.J.c,2,90);
  /* yo */
  for(const k of['inv','esc','inm','da','ca','cb','pg'])g[k]=Math.max(0,g[k]-dt);g.gt+=dt;if(g.pro&&((g.pro.t-=dt)<0||g.mu))g.pro=null;const m=g.m,puede=!g.mu&&t>-3;if(puede)g.su=Math.min(1,g.su+dt/55);
  if(puede){const l=Math.hypot(m.x,m.y);if(l>.1){g.d=Math.atan2(m.y,m.x);if(Math.abs(m.x)>.15)g.fa=Math.sign(m.x)}if(m.b>g.b0&&!g.cb){g.cb=2.8;g.da=.2;g.inv=Math.max(g.inv,.32);g.vx=cos(g.d)*560;g.vy=sin(g.d)*560;sfx('aletear');this.chis(g,g.x,g.y,'#ffffff',5,80)}g.b0=m.b;if(!g.da){g.vx+=(m.x*g.C.v-g.vx)*Math.min(1,dt*11);g.vy+=(m.y*g.C.v-g.vy)*Math.min(1,dt*11)}g.x+=g.vx*dt;g.y+=g.vy*dt;
   let X=g.x-C.x,Y=g.y-C.y,r=Math.hypot(X,Y)||1;if(r<RJ+14&&C.h<60&&C.hu<.5){const e=(RJ+14)/r;g.x=C.x+X*e;g.y=C.y+Y*e;r=RJ+14}const bo=Math.hypot(g.x,g.y);if(bo>AR-12){g.x*=(AR-12)/bo;g.y*=(AR-12)/bo}
   if(m.a>g.a0&&!g.ca&&t>0)this.habil(g,0);if(m.c>g.c0&&g.su>=1&&t>0)this.habil(g,1);
   g.pega=r<g.C.ra&&t>0;if(g.pega&&(g.ba-=dt)<0){g.ba=g.C.ca;this.basico(g,g,g.cl);if(g.C.ra<200)this.pegale(g,g.C.da,X*.3);else g.cola.push({k:'dano',t:-.28,m:.001,v:g.C.da})}
   /* me dieron */
   if(!g.inv&&t>0)for(const q of S){for(const h of q.hz){const u=t-q.ini;if(u<h.t0)continue;const k=this.toca(h,u,g.x,g.y);if(k){if(g.inm){g.inv=.5;this.texto(g,g.x,g.y-80,'¡Bloqueado!','#a8cfff');break}const n=Math.round(105*DF[f-1]*k*g.C.re*(g.pg?.2:g.esc?.4:1));if(g.pg){this.texto(g,g.x,g.y-106,'¡Escudo!','#a8cfff',20);sfx('proteger',{vol:.5})}g.rec+=n;g.hp-=n;g.inv=.75;g.te=.25;g.su=Math.min(1,g.su+.03);g.ro=1;sfx('dano');this.texto(g,g.x,g.y-80,'-'+n,'#ff8a9a',26);this.chis(g,g.x,g.y-30,g.J.c,8);if(g.hp<=0){g.hp=0;g.mu=true;this.cae(g)}break}}if(g.inv)break}
   /* levantar a alguien: basta con quedarse a su lado */
   const c1=[...g.ot.values()].find(o=>o.caido&&Math.hypot(o.x-g.x,o.y-g.y)<(Math.hypot(o.x-C.x,o.y-C.y)<RJ+20?150:74)&&!(g.ya?.[o.id]>now()));if(c1){g.rc=c1;g.rp+=dt/(g.cl=='soporte'?1.5:3);if(g.rp>=1){g.rp=0;g.rev.push(c1.id);(g.ya=g.ya||{})[c1.id]=now()+3500;sfx('cura');this.chis(g,c1.x,c1.y-30,'#8ff0ae',16)}}else g.rp=0;
   const fr=this.fruta(g,t);if(fr&&Math.hypot(fr.x-g.x,fr.y-g.y)<40){g.fr[fr.k]=1;this.cura(g,g.yid,90);sfx('tragar',{sp:1})}}
  else{g.vx=g.vy=0;g.pega=false;g.a0=m.a;g.b0=m.b;g.c0=m.c;g.rp=0}g.a0=m.a;g.c0=m.c;g.ro=Math.max(0,(g.ro||0)-dt*3);
  /* los demás */
  g.prs=[];if(g.pro)g.prs.push([g,g.pro.id==g.yid?g:g.ot.get(g.pro.id)]);
  for(const o of g.ot.values()){o.gt=(o.gt??9)+dt;if(o.pr&&!o.caido){const q=String(g.yid).startsWith(o.pr)?g:[...g.ot.values()].find(z=>String(z.id).startsWith(o.pr));if(q)g.prs.push([o,q])}if(o.tx!=null&&!o.caido){const a=o.tx-o.x,e=o.ty-o.y,d=Math.hypot(a,e);o.an=d>7;if(d>260){o.x=o.tx;o.y=o.ty}else{const v=Math.min(d,Math.max(60,d*2.4)*dt);if(d>1){o.x+=a/d*v;o.y+=e/d*v}}if(Math.abs(a)>4)o.fa=Math.sign(a)}else o.an=false;if(o.pega&&!o.caido&&t>0&&(o.ba-=dt)<0){o.ba=CLASES[o.clase].ca;this.basico(g,o,o.clase)}}
  for(let i=g.cola.length;i--;){const q=g.cola[i],a=q.t;q.t+=dt;if(a<=0&&q.t>0){if(q.k=='dano'){this.pegale(g,q.v)}if(q.k=='flecha')g.pr.push({x:q.o.x,y:q.o.y-34,t:0,m:.24,k:'tirador',u:C.x+(R()-.5)*70,v:C.y-60-R()*90})}if(q.t>q.m){if(q.k=='meteoro'){g.te=q.sup?.8:.4;sfx('estalla',{vol:.5});this.chis(g,C.x,C.y-70,'#c98aff',q.sup?40:22,360)}g.cola.splice(i,1)}}
  for(let i=g.pr.length;i--;){const p=g.pr[i];p.t+=dt;if(p.t>p.m){this.chis(g,p.u,p.v,CLASES[p.k].f,3,110);g.pr.splice(i,1)}}
  /* golpe de cada ataque: temblor y chispas una sola vez */
  for(const q of S)for(const h of q.hz){const u=t-q.ini;if(u>h.av&&!h.p)this.fija(g,h);if(u>=h.t0&&!h.z){h.z=1;if(h.gr)g.te=Math.max(g.te,.45);if(h.k!='b'||R()<.2)sfx(h.k=='y'||h.k=='r'?'barrido':'impacto',{vol:.55});if('col'.includes(h.k))g.te=Math.max(g.te,.16);if(h.k=='c')for(const[x,y]of h.ps||[[h.x,h.y]])this.chis(g,x,y,g.J.c,5,190)}}
  /* cámara */
  const z=V.vw>1100?1.12:clamp(V.vw/560,.56,.92),pre=t<-3.2,k=Math.min(1,dt*(pre?6:3.4));const tz=pre?z*1.25:Math.max(.52,Math.min(z,V.vw*.5/(Math.abs(g.x-C.x)*.5+125),500/(Math.max(C.y+30,g.y+40)-Math.min(C.y-235,g.y-70))));g.z+=(tz-g.z)*k;const cx=pre?0:g.x*.52+C.x*.4,cy=pre?-90:Math.max(Math.min(g.y*.54+C.y*.36-34,C.y-235+240/tz),g.y+40-275/tz);g.camx+=(cx-g.camx)*k;g.camy+=(cy-g.camy)*k},
 basico(g,o,cl){o.gt=0;const J=g.je;if(cl=='tanque'||cl=='asesino'){const a=Math.atan2(o.y-J.y,o.x-J.x);g.cola.push({k:'tajo',t:0,m:.2,x:o.x-cos(a)*34,y:o.y-sin(a)*34-30,a:a+PI,f:CLASES[cl].f,s:(o.sw=-(o.sw||1))});if(o===g)sfx('corte',{vol:.35});return}if(g.pr.length<40)g.pr.push({x:o.x+(J.x<o.x?-1:1)*(cl=='tirador'?26:30),y:o.y-(cl=='tirador'?14:40),t:0,m:.28,k:cl,u:J.x+(R()-.5)*60,v:J.y-60-R()*80});if(o===g)sfx(cl=='tirador'?'flecha':'hechizo',{vol:.3})},
 acaba(g){if(g.aca)return;const b=g.b,t=this.t(g);g.aca=.01;g.fin=1;g.m=nuevoMando();temaJefe=null;if(b.estado=='gano'){sfx('estalla');setTimeout(()=>cur===g&&sfx('fiesta'),2600)}else sfx(b.jefe=='risas'?'risa':'rugido');setTimeout(()=>cur===g&&this.premia(g),b.estado=='gano'?5200:3000)},
 premia(g){const b=g.b,p=b.premio||{},J=g.J,yo=b.guerreros.find(q=>q.yo);g.on=false;for(const i of p.comidas||[])g.won[i]++;if(b.prueba){const n=Math.round(yo.dano).toLocaleString('es');card(b.estado=='gano'?'Práctica superada':'La práctica terminó',`Hiciste ${n} de daño. No hay premios y el evento del grupo sigue igual: el último golpe todavía está libre.`,'Salir',closeGame);$('go2').hidden=false;$('go2').textContent='Otra vez';$('go2').onclick=()=>{closeGame();abrePractica(b.jefe)};return}const l=listWon(g.won),top=(k,x)=>{const q=[...b.guerreros].sort((a,b)=>b[k]-a[k])[0];return q&&q[k]?`${x}: ${q.nombre} (${Number(q[k]).toLocaleString('es')}). `:''};if(b.estado=='gano')bailar=true;
  card(b.estado=='gano'?`¡Vencieron a ${J.n}!`.replace("a El ","al "):`${J.n} ganó esta vez`,b.estado=='gano'?`Te llevas ${p.monedas||0} monedas${l?` y ${l}`:''}.${p.titulo?` Ganaste el título "${p.titulo}".`:''}${p.color?` Diste el último golpe: ¡el color ${cosaOf(p.color)?.n} es tuyo! Está en tu perfil.`:b.ultimo?` El último golpe fue de ${b.ultimo}.`:''}`:`${p.monedas?`Te llevas ${p.monedas} monedas de consuelo. `:''}Pueden volver a intentarlo cuantas veces quieran mientras la puerta siga abierta.`,b.estado=='gano'?'Salir':'Otra vez',()=>{const gana=b.estado=='gano';closeGame();if(!gana)abreJefe()});
  $('cx').textContent=top('dano','Más daño')+top('cura','Más curación')+top('rev','Más rescates')+(yo?`Tú hiciste ${Number(yo.dano).toLocaleString('es')} de daño.`:'');$('go2').hidden=b.estado=='gano';$('go2').textContent='Salir';$('go2').onclick=closeGame;call('estado',{},true)},
 /* ---------- dibujo ---------- */
 peligro(g,h,u){const J=g.J,L=J.c;this.fija(g,h);if(u<h.t0){const q=clamp((u-h.av)/(h.t0-h.av),0,1),A=.2+.16*(sin(u*18)>0),ay=(d,d2)=>{c.globalAlpha=A;blob(d,L);c.globalAlpha=.55;if(d2)blob(d2,L);c.globalAlpha=.95;line(d,3.4,J.l);c.globalAlpha=1};
   if(h.k=='c')for(const[x,y]of h.ps||[[h.x,h.y]]){ay(()=>el(x,y,h.r,h.r),()=>el(x,y,h.r*q,h.r*q));if(h.t0-u<.4&&!h.q)at(x,y-(h.t0-u)*1100,0,()=>J.bala(26,u))}
   const N=h.L||(h.x!=null?900:640);if(h.k=='o')at(h.ox,h.oy,0,()=>ay(()=>{c.moveTo(0,0);c.arc(0,0,N,h.a-h.am,h.a+h.am);c.closePath()},()=>{c.moveTo(0,0);c.arc(0,0,RJ+(AR-RJ)*q,h.a-h.am,h.a+h.am);c.closePath()}));
   if(h.k=='l'||h.k=='y')at(h.ox,h.oy,h.a,()=>ay(()=>c.rect(0,-h.w/2,N,h.w),()=>c.rect(0,-h.w/2*q,N,h.w*q)));
   if(h.k=='r'&&q>.2)at(h.ox,h.oy,0,()=>{for(const a of h.hu)if(a!=null){c.globalAlpha=.5;line(()=>{c.arc(0,0,RJ+36,a-h.hw,a+h.hw)},12,'#8ff0ae');c.globalAlpha=1}line(()=>el(0,0,RJ+12*q,RJ+12*q),6,L)});return}
  if(u>h.t1+.25)return;const v=clamp((u-h.t0)/(h.t1-h.t0),0,1),fi=clamp((h.t1+.25-u)/.25,0,1);
  if(h.k=='c')for(const[x,y]of h.ps||[[h.x,h.y]]){if(h.q){c.globalAlpha=.8*fi;blob(()=>el(x,y,h.r+sin(u*5)*3,h.r+cos(u*4)*3),L);blob(()=>el(x,y,h.r*.7,h.r*.66),g.b.jefe=='abismo'?'#120a30':J.l);for(let i=0;i<3;i++){const w=(u*1.3+i/3)%1;blob(()=>el(x+sin(i*4)*h.r*.5,y-w*30,7*(1-w),7*(1-w)),J.l)}c.globalAlpha=1}else{c.globalAlpha=fi;blob(()=>el(x,y,h.r*(1+v*.15),h.r*(1+v*.15)),luz(h.r*1.15,J.l,L+'44',x,y));line(()=>el(x,y,h.r*(1+v*.3),h.r*(1+v*.3)),7,J.l);c.globalAlpha=1}}
  if(h.k=='o')at(h.ox,h.oy,0,()=>{c.globalAlpha=fi*.9;blob(()=>{c.moveTo(0,0);c.arc(0,0,640,h.a-h.am,h.a+h.am);c.closePath()},luz(640,J.l,L+'55'));for(let i=0;i<7;i++){const d=RJ+(i+.5)*62,a=h.a+(azar(i+h.am)-.5)*h.am*1.5;at(cos(a)*d,sin(a)*d,0,()=>J.bala(18,u+i))}c.globalAlpha=1});
  if(h.k=='l'||h.k=='y'){const a=h.a+(h.k=='y'?h.om*(Math.min(u,h.t1)-h.t0):0);at(h.ox,h.oy,a,()=>{const N=h.L||(h.x!=null?900:640);c.globalAlpha=fi;if(g.b.jefe=='abismo'&&h.k=='l')conTinta('#03101f',()=>tent(h.x!=null?0:50,0,0,N-40,h.w*.6*fi,0,u*6,'#1c5f86','#ffb0dc',12));else{blob(()=>c.rect(0,-h.w/2,N,h.w),L+'aa');blob(()=>c.rect(0,-h.w*.28,N,h.w*.56),J.l);if(h.k=='l')for(let i=1;i<N/70;i++)at(i*70,sin(i*2)*8,-a,()=>J.bala(17*fi,u+i));else line(()=>{for(let i=0;i<=16;i++)c.lineTo(i*N/16,(chispa(i,24)-.5)*h.w*.9)},4,L)}c.globalAlpha=1})}
  if(h.k=='r'){const R1=RJ+h.v*(u-h.t0),arcos=[];const hu=h.hu.filter(a=>a!=null).map(a=>(a%(PI*2)+PI*2)%(PI*2)).sort((a,b)=>a-b);hu.forEach((a,i)=>{const s=hu[(i+1)%hu.length]+(i+1>=hu.length?PI*2:0);if(s-a>h.hw*2)arcos.push([a+h.hw,s-h.hw])});at(h.ox,h.oy,0,()=>{for(const[a,b]of arcos){line(()=>c.arc(0,0,R1,a,b),24,L+'99');line(()=>c.arc(0,0,R1,a,b),11,J.l)}})}
  if(h.k=='b'&&u<=h.t1){const q=RJ-10+h.v*(u-h.t0),x=h.ox+cos(h.a)*q,y=h.oy+sin(h.a)*q;if(x*x+y*y<(AR+10)**2)at(x,y-6,0,()=>J.bala(h.r,u))}},
 posJefe(g,t){const b={t:T,q:'',k:0,f:g.fase,z:g.za,x:clamp((g.x-g.je.x)/260,-1,1),y:clamp((g.y-g.je.y)/260,-1,1)};const S=this.activos(g,t),s=S[S.length-1];if(s){const u=t-s.ini;if(s.cansado){b.q='cansado';b.k=u}else if(u<s.t0){b.q='carga';b.k=u/s.t0}else if(u<s.t0+1){b.q='golpe';b.k=u-s.t0}else if(u<s.tf){b.q='carga';b.k=.55}}if(g.nf>0){b.q='carga';b.k=1;b.o=1}return b},
 menki(g,o,yo,t){const cl=yo?g.cl:o.clase,C=CLASES[cl],mu=yo?g.mu:o.caido,an=yo?Math.hypot(g.vx,g.vy)>25:o.an,A=mu?null:armado(g,o,cl,an),q=mu?'n':A.k,fa=A?A.fa:o.fa,x=o.x,y=o.y;if(!mu)this.mascota(g,yo?g.yid:o.id,x,y,fa<0?-1:1,t);blob(()=>el(x,y,22,9),'#0008');if(!yo&&!o.aqui)c.globalAlpha=.4;
  if(yo){c.globalAlpha=.9;line(()=>el(x,y,29,13),3.6,C.f);c.globalAlpha=1}if(yo&&g.inv&&(T*16|0)%2&&!mu)c.globalAlpha=.45;if(yo&&g.da)for(let i=1;i<4;i++){c.globalAlpha=.3-i*.07;pon(this.sprite(g,g.yid)(q),x-g.vx*i*.025,y+8-g.vy*i*.025,84,fa<0)}
  if(A){if(!yo&&!o.aqui)c.globalAlpha=.4;A.atras(yo?g.yid:o.id)}
  pon(this.sprite(g,yo?g.yid:o.id)(q),x,y+(mu?6:8),84,fa<0,mu?PI/2*.9:0);if(A)A.frente(yo?g.yid:o.id);c.globalAlpha=1;if(mu){at(x,y-56+sin(T*3)*4,0,()=>{form(()=>c.roundRect(-15,-14,30,24,9),'#fff',0,3);line(()=>{c.moveTo(0,-8);c.lineTo(0,5);c.moveTo(-6,-2);c.lineTo(6,-2)},4,'#e2504a')})}
  if(!mu&&g.prs.some(p=>p[1]===o))domo(x,y);
  if(yo&&(g.esc||g.inm)&&!mu){c.globalAlpha=.3+.1*sin(T*8);blob(()=>el(x,y-32,46,48),g.inm?'#ffe28a':'#8fc4ff');c.globalAlpha=1;line(()=>el(x,y-32,46,48),3,'#fff')}
  const hp=yo?g.hp:o.vida,mx=yo?g.max:o.max,Y=y-92;if(!mu){blob(()=>c.roundRect(x-27,Y,54,8,4),'#0a0612');blob(()=>c.roundRect(x-25,Y+1.5,Math.max(0,50*hp/mx),5,3),hp/mx>.5?'#58d86a':hp/mx>.25?'#ffc93a':'#ff5a4a')}c.font='800 13px "Baloo 2",sans-serif';c.textAlign='center';c.lineWidth=4;c.strokeStyle='#0a0612';const n=yo?'Tú':o.nombre;c.strokeText(n,x,Y-5);c.fillStyle=yo?'#ffe28a':'#fff';c.fillText(n,x,Y-5);
  if(yo&&g.rp>0&&g.rc){line(()=>c.arc(g.rc.x,g.rc.y-30,38,-PI/2,-PI/2+PI*2*g.rp),8,'#8ff0ae')}},
 draw(g){const t=this.t(g),J=g.J,z=g.z,pre=t<-3.2,te=g.te*(calm||!AJ.sacude?0:16),C=g.je=this.centro(g,t),b=this.posJefe(g,t),S=this.activos(g,t);
  blob(()=>c.rect(-V.vw/2-4,-4,V.vw+8,650),J.som);c.save();c.translate((R()-.5)*te,350+(R()-.5)*te);c.scale(z,z);c.translate(-g.camx,-g.camy);
  if(pre&&!g.aca){at(0,40,0,()=>J.fondo(T),1.25)}else{blob(()=>el(0,0,640,640),luz(640,J.c+'40',J.c+'00'));c.drawImage(g.piso,-492,-492);/* lo que sale del monstruo se recorta al borde de la arena */
   const zona=v=>{for(const s of S)for(const h of s.hz){const u=t-s.ini;if(u>=h.av&&u<h.t1+.25&&h.k!='b'&&(h.k=='c')==v)this.peligro(g,h,u)}};c.save();path(()=>el(0,0,AR+14,AR+14));c.clip();zona(false);c.restore();zona(true)}
  const fr=this.fruta(g,t);if(fr&&!pre){blob(()=>el(fr.x,fr.y,30+sin(T*5)*3,30+sin(T*5)*3),'#8ff0ae66');food(0,fr.x,fr.y-8+sin(T*4)*4,42,0)}
  /* todo lo que está de pie, de atrás hacia adelante */
  if(!pre)for(const[a,q]of g.prs)if(q&&a!==q){c.globalAlpha=.5+.2*sin(T*9);line(()=>{c.moveTo(a.x,a.y-26);c.quadraticCurveTo((a.x+q.x)/2,(a.y+q.y)/2-60,q.x,q.y-26)},7,'#8fc4ff');line(()=>{c.moveTo(a.x,a.y-26);c.quadraticCurveTo((a.x+q.x)/2,(a.y+q.y)/2-60,q.x,q.y-26)},2.4,'#fff');c.globalAlpha=1}
  const l=[{y:C.y+34,f:()=>this.jefe(g,b,t)}];if(!pre)l.push(...[...g.ot.values()].map(o=>({y:o.y,f:()=>this.menki(g,o,false,t)})),{y:g.y+.1,f:()=>this.menki(g,g,true,t)});l.sort((a,b)=>a.y-b.y);for(const q of l)q.f();
  for(const s of S)for(const h of s.hz){const u=t-s.ini;if(h.k=='b'&&u>=h.t0)this.peligro(g,h,u)}
  for(const p of g.pr){const q=p.t/p.m,x=entre(p.x,p.u,q),y=entre(p.y,p.v,q)-sin(q*PI)*22,a=Math.atan2(p.v-p.y,p.u-p.x);at(x,y,a,()=>{if(p.k=='tirador'){line(()=>{c.moveTo(-15,0);c.lineTo(12,0)},7);line(()=>{c.moveTo(-15,0);c.lineTo(12,0)},3,'#ffe28a');blob(()=>{c.moveTo(18,0);c.lineTo(8,-6);c.lineTo(8,6)},'#fff')}else{const f=CLASES[p.k].f;blob(()=>el(-8,0,18,8),f+'88');blob(()=>el(0,0,9,9),f);blob(()=>el(1,-1,4,4),'#fff')}})}
  for(const q of g.cola){if(q.t<0)continue;const v=q.t/q.m;if(q.k=='aro'){c.globalAlpha=1-v;line(()=>el(q.x,q.y,q.r*v,q.r*v*.8),9*(1-v)+2,q.f);c.globalAlpha=1}if(q.k=='tajo')at(q.x,q.y,q.a,()=>{c.globalAlpha=1-v;line(()=>c.arc(0,0,36,-1.1+(q.s>0?v:-v),1.1+(q.s>0?v:-v)),12,q.f);line(()=>c.arc(0,0,36,-1+(q.s>0?v:-v),1+(q.s>0?v:-v)),5,'#fff');c.globalAlpha=1});if(q.k=='corte')at(C.x,C.y-90,q.a,()=>{c.globalAlpha=1-v;blob(()=>{c.moveTo(-130,0);c.quadraticCurveTo(0,-14*(1-v),130,0);c.quadraticCurveTo(0,14*(1-v),-130,0)},'#fff');c.globalAlpha=1});if(q.k=='meteoro')at(C.x+260*(1-v),C.y-90-620*(1-v),0,()=>{const r=q.sup?74:44;blob(()=>{c.moveTo(-r*.8,-r*.4);c.lineTo(r*4,-r*7);c.lineTo(r*.7,r*.5)},'#b06cf288');form(()=>el(0,0,r,r),'#b06cf2',()=>{blob(()=>el(-r*.3,-r*.3,r*.5,r*.4),'#ecd6ff');blob(()=>el(r*.5,r*.5,r*.7,r*.6),'#6a2fb0')},4)})}
  for(const p of g.pt){c.globalAlpha=1-p.t/p.m;blob(()=>el(p.x,p.y,p.r,p.r),p.f)}c.globalAlpha=1;c.textAlign='center';for(const p of g.tx){c.globalAlpha=clamp((.95-p.t)*3,0,1);c.font=`800 ${p.z*(p.t<.1?1.3:1)}px "Baloo 2",sans-serif`;c.lineWidth=5;c.strokeStyle='#0a0612';c.strokeText(p.s,p.x,p.y-p.t*46);c.fillStyle=p.f;c.fillText(p.s,p.x,p.y-p.t*46)}c.globalAlpha=1;c.restore();
  /* penumbra: cuanto más avanza la pelea, más oscuro el borde */
  const W2=V.vw/2,ra=Math.hypot(W2,330),G2=c.createRadialGradient(0,340,ra*(g.fase>2?.36:.46),0,340,ra);G2.addColorStop(0,'#0000');G2.addColorStop(1,g.fase>2?'#14000acc':'#04020ac4');blob(()=>c.rect(-W2,0,V.vw,640),G2);if(g.fl||g.ro){c.globalAlpha=Math.max(g.fl*.8,g.ro*.28);blob(()=>c.rect(-W2,0,V.vw,640),g.fl?J.l:'#ff2a3a');c.globalAlpha=1}
  this.letras(g,t,pre)},
 jefe(g,b,t){const J=g.J,Q=g.je,ch=1-Q.hu,som=Math.max(.35,1-Q.h/500)*(Q.m=='portal'?ch:1),an=Q.m=='anda',ro=an?sin(t*8)*.035:Q.m=='embiste'?Q.dx*.2*sin(Q.q*PI):Q.m=='salto'?Q.dx*.14*cos(Q.q*PI):0,ap=Q.m=='salto'?1-.12*Math.abs(cos(Q.q*PI)):1;
  blob(()=>el(Q.x,Q.y+34,120*som,34*som),Q.hu&&Q.m=='hunde'?J.c+'88':'#000a');if(Q.hu)for(let i=0;i<3;i++)line(()=>c.ellipse(Q.x,Q.y+34,130*(.5+i*.25)*(.6+Q.hu*.5),36*(.5+i*.25)*(.6+Q.hu*.5),0,t*8+i*2,t*8+i*2+4.2),7,i%2?J.l:J.c);
  if(Q.m=='hunde'){c.save();path(()=>c.rect(Q.x-420,Q.y-520,840,558));c.clip()}
  at(Q.x,Q.y+44-Q.h-(an?Math.abs(sin(t*8))*7:0)+(Q.m=='hunde'?Q.hu*330:0),ro,()=>at(0,0,Q.m=='portal'?Q.hu*5:0,()=>{if(t<-3.5&&!g.aca)J.entra(b,clamp((t+9)/5.5,0,1));else if(g.aca&&g.b.estado=='gano'){const q=clamp(g.aca/4,0,1),s=(1-q)*9;if(q<1){at((R()-.5)*s*2,q*60,(R()-.5)*.05,()=>{c.globalAlpha=1-suave((q-.6)/.4);J.pinta({...b,q:'muere',z:1});c.globalAlpha=1},1-q*.25);for(let i=0;i<5;i++){const w=(g.aca*1.6+i/5)%1;blob(()=>el(sin(i*3+(g.aca*1.6+i/5|0)*2)*110,-60-azar(i+(g.aca*1.6+i/5|0))*190,60*w,60*w),`rgba(255,250,220,${1-w})`)}}for(let i=0;i<26;i++){const u=g.aca-1.2-i*.05;if(u<0)continue;const a=azar(i)*6.28,d=Math.min(u*2,1)*(130+azar(i+3)*170),y=Math.max(0,1-u*1.6);at(cos(a)*d,sin(a)*d*.6-y*170*(1-y)*4,u*3*y,()=>i%3?food([5,4,10,9,8][i%5],0,0,34,0):form(()=>el(0,0,13,13),'#ffd84a',0,3))}}else J.pinta(g.aca?{...b,q:'carga',k:.7+.3*sin(T*9),o:1}:b)},Q.m=='portal'?Math.max(.03,ch):1),.86,.86*ap);if(Q.m=='hunde')c.restore()},
 letras(g,t,pre){const J=g.J,W2=V.vw/2,W3=Math.min(V.vw-28,560),b=g.b,L=(s,x,y,z,f='#fff',al='center')=>{c.font=`800 ${z}px "Baloo 2","Trebuchet MS",sans-serif`;c.textAlign=al;c.lineWidth=5;c.strokeStyle='#07040d';c.strokeText(s,x,y);c.fillStyle=f;c.fillText(s,x,y)};
  if(pre&&!g.aca){const q=clamp((t+9)/.5,0,1)*clamp((-3.2-t)/.3,0,1);blob(()=>c.rect(-W2,0,V.vw,70*q),'#000');blob(()=>c.rect(-W2,640-70*q,V.vw,70),'#000');if(t>-4.9){const u=suave((t+4.9)/.5);c.globalAlpha=q;L(J.n.toUpperCase(),0,500,Math.min(72,V.vw/6)*(1.5-u*.5),J.c);L(J.t,0,536,Math.min(24,V.vw/17));c.globalAlpha=1}return}
  /* vida del monstruo */
  const v=clamp((b.vida-g.dan)/b.vida_max,0,1);g.vv=g.vv==null?v:g.vv+(v-g.vv)*.06;L(`${J.n}${g.fase>1?`, fase ${g.fase}`:''}`,0,28,21,J.l);blob(()=>c.roundRect(-W3/2,36,W3,17,8),'#0a0612');blob(()=>c.roundRect(-W3/2+3,39,Math.max(0,(W3-6)*g.vv),11,5),'#fff');blob(()=>c.roundRect(-W3/2+3,39,Math.max(0,(W3-6)*v),11,5),J.c);for(const q of[.33,.66])blob(()=>c.rect(-W3/2+W3*q-1,37,2.5,15),'#0a0612');L(mmss(Math.max(0,t)*1000),0,70,15,'#ffffffcc');
  /* compañeros */
  const gr=V.vw>1100?1.5:1;let y=gr>1?40:92;c.save();c.translate(-W2+12,0);c.scale(gr,gr);for(const o of g.ot.values()){const x=0,f=CLASES[o.clase].f;blob(()=>c.roundRect(x,y-12,102,22,8),'#0a0612aa');blob(()=>el(x+10,y-1,5,5),o.caido?'#ff5a4a':f);c.font='700 12px "Baloo 2",sans-serif';c.textAlign='left';c.fillStyle=o.caido?'#ff9db0':'#fff';let n=o.nombre;while(c.measureText(n).width>80)n=n.slice(0,-1);c.fillText(o.caido?n.slice(0,8)+' cayó':n,x+19,y+2);blob(()=>c.roundRect(x+19,y+5,78*clamp(o.vida/o.max,0,1),3,1.5),'#58d86a');y+=26}c.restore();
  if(g.aca){const q=clamp(g.aca*2-1,0,1);c.globalAlpha=q;L(b.estado=='gano'?'¡Victoria!':'Todos cayeron',0,300,Math.min(76,V.vw/8.5),b.estado=='gano'?'#ffe28a':'#ff8a9a');c.globalAlpha=1;return}
  if(t<0){const n=Math.ceil(-t);L(n,0,280,90+(1- -t%1)*24,J.l);L('Muévete para esquivar y síguelo. Atacas en automático al acercarte',0,320,Math.min(19,V.vw/21))}
  if(g.nf>0)L(g.fase==2?'¡Ahora sí se enojó!':'¡Está furioso!',0,230,Math.min(48,V.vw/9),J.c);else if(g.at<1.7&&g.avi&&t>0){const q=clamp((1.7-g.at)*3,0,1)*clamp(g.at*6,0,1);c.globalAlpha=q;L(g.avi,0,W2<400?Math.min(230,104+26*g.ot.size):104,Math.min(30,V.vw/14),g.avi[0]=='¡'&&g.ult?.cansado?'#ffe28a':'#fff');c.globalAlpha=1}
  if(g.mal>2)L('Sin conexión. Reintentando...',0,600,18,'#ffd27a');
  if(g.mu){L('Caíste',0,300,46,'#ff8a9a');L(b.prueba?'Práctica: te levantas en unos segundos':'Un compañero puede levantarte si se queda a tu lado',0,332,Math.min(18,V.vw/27));return}
  /* mi vida y mis botones */
  const w=Math.min(190,V.vw*.42);c.save();if(V.vw<620)c.translate((AJ.zurdo?-1:1)*(-W2+12+w/2),0);blob(()=>c.roundRect(-w/2,612,w,18,9),'#0a0612');blob(()=>c.roundRect(-w/2+3,615,Math.max(0,(w-6)*clamp(g.hp/g.max,0,1)),12,6),g.hp/g.max>.5?'#58d86a':g.hp/g.max>.25?'#ffc93a':'#ff5a4a');L(`${Math.max(0,Math.ceil(g.hp))} / ${g.max}`,0,627,14);c.restore();
  pintaMando({...g.m,h:0},[['a',g.C.a[0],g.ca/g.C.a[1],g.C.f],['b','Esquivar',g.cb/2.8],['c',g.su>=1?'¡SÚPER!':'Súper',1-g.su,g.su>=1?(paso(8)%2?'#ffe28a':'#fff'):'#fff']]);if(g.su>=1&&!tactil.matches){const[x,y,r]=lugar('palanca','c');L('Tecla L',x,y-r-8,13)}},
 dedo(g,id,x,y,on){if(g.mu||g.aca)return;mandoDedo(g.m,id,x,y,on,['a','b','c'])},
 tecla(g,k,on,rep){return mandoTecla(g.m,k,on,rep)}};
{const cierra=closeGame;closeGame=()=>{const j=cur?.id=='jefe';if(j){SJ=null;temaJefe=null;cur.on=false}cierra()}}

/* ---------- sonidos de la pelea ---------- */
Object.assign(SONIDOS,{
 risa(x,o,t){for(let i=0;i<9;i++){const p=(430-i*24)*(i%3==2?.8:1);SFX.nan(x,o,t+i*.15,p*.8,.13,.7);SFX.tono(x,o,t+i*.15,p*1.5,p*.9,.11,.06,'sawtooth')}SFX.golpe(x,o,t+1.3,190,.4,.5)},
 aviso(x,o,t){SFX.tono(x,o,t,196,185,.32,.12,'sawtooth');SFX.tono(x,o,t,277,262,.32,.09,'sawtooth')},
 impacto(x,o,t){SFX.golpe(x,o,t,120,.3,1.3,.6);SFX.tono(x,o,t,120,42,.22,.35)},barrido(x,o,t){SFX.golpe(x,o,t,520,.45,.8,.7);SFX.tono(x,o,t,90,160,.4,.14,'sawtooth')},
 dano(x,o,t){SFX.tono(x,o,t,300,80,.2,.32,'sawtooth');SFX.golpe(x,o,t,900,.1,.6)},
 escudo(x,o,t){[330,495,660].forEach((f,i)=>SFX.tono(x,o,t+i*.05,f,f*1.01,.5,.14,'triangle'));SFX.golpe(x,o,t,1800,.12,.3)},
 corte(x,o,t){SFX.golpe(x,o,t,3200,.09,.7,.8);SFX.tono(x,o,t,1500,500,.08,.08,'sawtooth')},
 proteger(x,o,t){const e=SFX.eco(x,o,.13,.3,.3,3000);SFX.campana(x,e,t,392,.9,.2,1);SFX.tono(x,o,t,180,420,.22,.2,'triangle');SFX.golpe(x,o,t,1400,.14,.4,.8);[784,1175].forEach((f,i)=>SFX.tono(x,e,t+.08+i*.07,f,f*1.005,.6,.09,'triangle'))},
 cura(x,o,t){[523,659,784,1047].forEach((f,i)=>SFX.tono(x,o,t+i*.07,f,f*1.01,.35,.13))},
 flecha(x,o,t){SFX.golpe(x,o,t,2300,.07,.55,1);SFX.tono(x,o,t,900,420,.08,.1,'triangle')},
 hechizo(x,o,t){SFX.tono(x,o,t,380,920,.18,.14,'triangle');SFX.tono(x,o,t+.05,760,1400,.16,.06)},
 candado(x,o,t){SFX.golpe(x,o,t,2600,.05,.8);SFX.golpe(x,o,t+.12,1300,.08,1);SFX.tono(x,o,t+.13,300,140,.14,.25)}});

/* ===== granja.js ===== */
/* Granja: 12 parcelas por jugador. El servidor decide el tiempo, cuánto sale y qué se puede robar; aquí solo se dibuja.
   SEMILLAS: [monedas, minutos] de cada comida; los mismos números están en _semilla() de 06-mundo.sql. */
const SEMILLAS=[[3,10],[5,20],[8,45],[12,90],[60,720],[250,1800],[10,60],[15,120],[20,180],[28,300],[90,1080]];
const largo=m=>m<60?m+' min':m%60?`${m/60|0} h ${m%60} min`:m/60+' h';
const falta=s=>s<60?s+' s':s<3600?Math.ceil(s/60)+' min':`${s/3600|0} h ${Math.floor(s%3600/60)} min`;

/* ---------- plantas: cada comida crece en su propia planta, cuadro a cuadro ----------
   p = crecimiento de 0 a 1. El suelo está en y=0; caben unos 210 de ancho y 230 de alto. */
const hoja=(x,y,a,l,w,f='#5aa845')=>at(x,y,a,()=>form(()=>{c.moveTo(0,0);c.quadraticCurveTo(-w,-l*.5,0,-l);c.quadraticCurveTo(w,-l*.5,0,0)},f,()=>line(()=>{c.moveTo(0,0);c.lineTo(0,-l*.8)},2,'#ffffff55'),2.6));
const tallo=(d,w,f)=>{line(d,w+6);line(d,w,f)};
const verde=['#5aa845','#6fc257'];
/* fruto que se hincha: primero es un botón verde, luego la comida pequeña y al final completa */
function fruto(i,x,y,s,p,n){const q=clamp((p-.5)/.45,0,1);if(q<=0)return;const v=p>=1?sin(paso(6)*.9+n)*.09:0;if(q<.3)form(()=>el(x,y,6+q*20,7+q*22),i==5?'#ffe28a':i==4||i==10?'#ff9dc0':'#a9d66a',0,2.4);else{if(p>=1&&RARA(i))blob(()=>el(x,y,s*.72,s*.72),'#fff3b0aa');food(i,x,y,s*(.35+q*.65),v)}}
const PLANTA=[
 /* manzano */(p,w)=>{const h=40+p*82;tallo(()=>{c.moveTo(0,4);c.quadraticCurveTo(-7,-h*.5,w,-h)},6+p*13,'#a0673a');if(p>.3)for(const[x,y,r]of[[-40,-6,36],[40,-4,36],[0,-34,44],[-4,4,38]])form(()=>el(x*p+w,-h+y*p,r*p,r*p*.86),verde[+(x>0)],0,3);return[[-42,-h+4,44],[42,-h+8,44],[2,-h-38,46]]},
 /* bollos en espigas */(p,w)=>{for(const s of[-1,0,1]){const h=(120-Math.abs(s)*22)*p;tallo(()=>{c.moveTo(s*14,4);c.quadraticCurveTo(s*24,-h*.5,s*46+w,-h)},5,'#d9b04a');hoja(s*24,-h*.35,s*.9+.3,40*p,9,'#c9c04a')}return[[-46,-104,46],[0,-128,52],[46,-104,46]]},
 /* enredadera de pizza */(p,w)=>{tallo(()=>{c.moveTo(0,4);c.bezierCurveTo(-80*p,-40*p,80*p,-90*p,w,-150*p)},7,'#4e9a3e');for(let i=0;i<5;i++)if(p>i*.14)hoja([-30,26,34,-6,4][i]*p,[-34,-62,-90,-118,-142][i]*p,[-1.2,1.1,1.4,-1,.6][i]+w*.01,38*p,16);line(()=>{c.moveTo(36*p,-90*p);c.arc(50*p,-94*p,9*p,PI,PI*3.2)},3,'#4e9a3e');return[[-52,-58,56],[54,-98,56],[-20,-146,54]]},
 /* árbol de muslos */(p,w)=>{const h=54+p*62;form(()=>{c.moveTo(-14*p-4,6);c.quadraticCurveTo(-4,-h*.5,-9+w,-h);c.lineTo(9+w,-h);c.quadraticCurveTo(8,-h*.5,16*p+4,6)},'#fff3df',()=>blob(()=>c.rect(3,-h,40,h+10),'#e0cba8'));for(let i=0;i<6;i++)hoja(w,-h,(i-2.5)*.52+sin(paso(5)*.5+i)*.04,74*p,14,verde[i%2]);return[[-46,-h+22,56],[46,-h+22,56],[0,-h+42,56]]},
 /* pastel: sube capa por capa sobre un caramelo */(p,w)=>{const h=46*Math.min(1,p*2);tallo(()=>{c.moveTo(0,4);c.lineTo(w*.4,-h)},13,'#fff');for(let i=0;i<4;i++)if(h>i*13)line(()=>{c.moveTo(-6,-2-i*13);c.lineTo(6,-10-i*13)},5,'#ff6f8f');for(const s of[-1,1])hoja(0,-12,s*1.25,46*p,13,'#ff9dc0');
  if(p<1){const n=p<.35?0:p<.55?1:p<.75?2:3;for(let i=0;i<n;i++)at(w*.5,-h-12-i*25,0,()=>form(()=>c.roundRect(-50+i*9,-14,100-i*18,28,8),['#e5b06a','#fff0d8','#ff91a9'][i],()=>blob(()=>c.rect(-60,2,120,14),['#c98a48','#f0d5ae','#e06a88'][i]),3.2));if(n==3)form(()=>el(w*.5,-h-82,9,9),'#a9d66a',0,3);return[]}return[[w*.5,-h-46,122]]},
 /* flor de luz ancestral */(p,w)=>{const h=30+p*48;blob(()=>el(0,-h,96*p,96*p),luz(Math.max(1,96*p),'rgba(255,230,120,.85)','rgba(255,220,100,0)',0,-h));tallo(()=>{c.moveTo(0,4);c.quadraticCurveTo(12,-h*.5,w,-h)},7+p*3,'#3a9fc4');for(const s of[-1,1])hoja(4,-h*.35,s*1.15,58*p,15,'#4fc0d8');const a=clamp((p-.3)/.7,0,1);for(let k=2;k--;)for(let i=0;i<7;i++)at(w,-h,(i-3)*(.17+a*.27)*(k?1.15:.8),()=>form(()=>{const L=(k?100:76)*p;c.moveTo(0,8);c.quadraticCurveTo(-24*p,-L*.5,0,-L);c.quadraticCurveTo(24*p,-L*.5,0,8)},k?'#8fd8f5':'#fff3c0',0,3));for(let i=0;i<5;i++){const q=(paso(8)/8*.5+i/5)%1;c.globalAlpha=1-q;estrella((azar(i)-.5)*150,-h-q*110,5+p*5,'#ffe28a',i);c.globalAlpha=1}return[[w,-h-34,108]]},
 /* helado: cactus de galleta */(p,w)=>{form(()=>c.roundRect(-21*p-3+w*.3,-104*p,42*p+6,104*p+8,20*p),'#8fdcc0',()=>{for(const x of[-10,4])line(()=>{c.moveTo(x*p,8);c.lineTo(x*p,-100*p)},3,'#5fb898')});for(const s of[-1,1])if(p>.35)tallo(()=>{c.moveTo(s*18*p,-34*p);c.quadraticCurveTo(s*48*p,-34*p,s*46*p,-66*p)},16*p,'#8fdcc0');return[[-46,-88,56],[46,-88,56],[w*.3,-132,62]]},
 /* maíz de tacos */(p,w)=>{tallo(()=>{c.moveTo(0,4);c.quadraticCurveTo(4,-70*p,w,-140*p)},10,'#79b848');for(let i=0;i<6;i++)if(p>i*.1)hoja(w*i/8,-(14+i*22)*p,(i%2?1:-1)*(1.15-i*.09)+w*.01,74*p,13,verde[i%2]);return[[-42,-72,56],[44,-96,56],[w,-142,58]]},
 /* sushi: arroz junto al agua */(p,w)=>{blob(()=>el(0,4,92,15),'#7fcdf0');line(()=>el(sin(paso(3))*6,4,50,7),2.4,'#fff');for(let i=-3;i<4;i++){const h=(118-Math.abs(i)*13)*p;tallo(()=>{c.moveTo(i*9,2);c.quadraticCurveTo(i*12,-h*.6,i*21+w,-h)},4,i%2?'#3f8f5a':'#64b56c')}return[[-48,-66,52],[48,-66,52],[w,-118,56]]},
 /* ramen: hongo tazón */(p,w)=>{tallo(()=>{c.moveTo(0,4);c.quadraticCurveTo(-6,-26*p,w*.5,-54*p)},14*p+4,'#fff0d8');for(const s of[-1,1])hoja(0,2,s*1.2,42*p,12);if(p<1){const r=66*p;form(()=>{c.moveTo(-r+w*.5,-56*p);c.lineTo(r+w*.5,-56*p);c.quadraticCurveTo(r*.8,-56*p+r*.85,w*.5,-56*p+r*.85);c.quadraticCurveTo(-r*.8,-56*p+r*.85,-r+w*.5,-56*p)},'#d8473f',()=>line(()=>{c.moveTo(-80,-44*p);c.lineTo(80,-44*p)},6,'#ffe3b8'));if(p>.4)for(let i=-3;i<4;i++)line(()=>{c.moveTo(i*r*.24,-56*p);c.quadraticCurveTo(i*r*.24+8,-56*p-20*p,i*r*.24+sin(paso(6)+i)*6,-56*p-40*p)},4,'#ffcf6b');return[]}return[[w*.5,-88,124]]},
 /* pitahaya */(p,w)=>{tallo(()=>{c.moveTo(0,4);c.lineTo(0,-66*p)},12,'#4e9a3e');for(let i=0;i<7;i++){const a=(i-3)*.5,l=92*p;tallo(()=>{c.moveTo(0,-62*p);c.quadraticCurveTo(sin(a)*l*.8,-62*p-Math.cos(a)*l*.9-20*p,sin(a)*l*1.05+w*.4,-62*p-Math.cos(a)*l*.35)},9*p+2,verde[i%2])}return[[-72,-78,56],[72,-78,56],[0,-140,66]]}];
function cultivo(p,i,n){ // p<0 = parcela vacía
 blob(()=>el(0,10,104,26),'#6b4226');form(()=>el(0,4,98,23),'#8a5a35',()=>{for(let k=-2;k<3;k++)line(()=>{c.moveTo(k*36-22,-22);c.quadraticCurveTo(k*36,4,k*36-14,30)},5,'#6f4527')},3.4);
 if(p<0)return;const w=Math.round(sin(paso(5)*.55+n)*3)*p;
 if(p<.12){const q=p/.12;form(()=>el(0,0,26,11),'#a06b42',0,3);if(q>.3){tallo(()=>{c.moveTo(0,-2);c.lineTo(0,-24*q)},4,'#6fc257');for(const s of[-1,1])hoja(0,-22*q,s*.9,22*q,8,'#8fd86a')}return}
 PLANTA[i](p,w).forEach(([x,y,s],k)=>fruto(i,x*(PLANTA[i].length>9?1:Math.min(1,p+.1)),y*Math.min(1,p+.02),s,p,n+k));
 if(p>=1)for(let k=0;k<3;k++){const q=(paso(8)/8*.7+k/3+n*.2)%1;c.globalAlpha=sin(q*PI);estrella((azar(k+n)-.5)*170,-30-azar(k+n+5)*140,12,'#fff6b8',q*2);c.globalAlpha=1}}

/* ---------- una granja en pantalla: la propia en el perfil y la ajena en la ficha ---------- */
const granjas={};let eligiendo=-1; // granjas[caja] = {g, t}
const avance=(x,p)=>{const s=(now()-x.t)/1000,f=Math.max(0,p.falta-s);return{f,p:p.total?clamp(1-f/p.total,0,1):1}};
function pintaGranja(box,g){const e=$(box);if(!g){delete granjas[box];e.replaceChildren();return}
 const n=granjas[box]={g,t:now()},ini=!e.querySelector('.campo')||e.dataset.de!=g.de;
 if(ini){e.dataset.de=g.de;e.innerHTML=`<h3>${g.mia?'Tu granja':'Su granja'}</h3><p class="note">${g.mia?'Toca una parcela para sembrar o cosechar. Los demás pueden robarte 15 minutos después de que madure.':'Si algo ya maduró hace rato, puedes llevarte uno de cada parcela.'}</p><div class="campo"><div class="cartel" hidden><span></span><small></small></div><div class="surcos">${[...Array(12).keys()].map(i=>`<button type="button" data-c="${i}"><span></span><small></small></button>`).join('')}</div></div><div class="semis"></div><p class="gmsg" role="status"></p><p class="note robos"></p><form class="fcar"><input maxlength="60" autocomplete="off" aria-label="Texto del cartel" placeholder="${g.mia?'Cartel para tus visitas':'Deja un cartel en su granja'}"><button>${g.mia?'Cambiar':'Dejar'}</button></form>`;
  [...e.querySelectorAll('.surcos button')].forEach((b,i)=>{b.prepend(vivo(lienzo(200),()=>{const x=granjas[box],p=x?.g.parcelas.find(p=>p.c==i);c.setTransform(.86,0,0,.86,100,176);const T0=T;T=performance.now()/1000;cultivo(p?avance(x,p).p:-1,p?.comida,i);T=T0}));b.onclick=()=>tocaParcela(box,i)});
  e.querySelector('form').onsubmit=async ev=>{ev.preventDefault();const t=ev.target.firstChild,r=await call('cartel',{p_de:granjas[box].g.de,p_texto:t.value});if(r){t.value='';sfx('feliz');pintaGranja(box,r.granja);dice(box,g.mia?'Cartel cambiado':'Dejaste tu cartel')}}}
 const k=e.querySelector('.cartel');k.hidden=!g.cartel;if(g.cartel){k.firstChild.textContent=g.cartel.texto;k.lastChild.textContent=g.cartel.autor==g.nombre?'':'Lo dejó '+g.cartel.autor}
 e.querySelector('.robos').textContent=g.robos.length?'Te robaron hace poco: '+g.robos.map(r=>`${r.nombre} (${FOODS[r.comida].n.toLowerCase()})`).join(', '):'';
 semisUi(box);relojGranja();return n}
const dice=(box,t)=>$(box).querySelector('.gmsg').textContent=t;
/* cada segundo: tiempos y qué botones se pueden tocar */
function relojGranja(){for(const box in granjas){const x=granjas[box];if(!$(box).offsetParent)continue;[...$(box).querySelectorAll('.surcos button')].forEach((b,i)=>{const p=x.g.parcelas.find(p=>p.c==i),a=p&&avance(x,p),ya=p&&!a.f,puede=x.g.mia?!p||ya:ya&&p.robable;
  b.children[1].textContent=p?FOODS[p.comida].n:x.g.mia?'Libre':'Vacía';b.children[2].textContent=!p?x.g.mia?eligiendo==i?'Elige semilla':'Sembrar':'':ya?x.g.mia?'¡Cosechar!':p.robable?'Robar 1':'Protegida':falta(Math.ceil(a.f));b.classList.toggle('lista',!!(ya&&puede)||eligiendo==i&&x.g.mia);b.disabled=!puede})}}
function semisUi(box){const x=granjas[box],d=$(box).querySelector('.semis');if(!x?.g.mia||eligiendo<0){d.replaceChildren();return}
 const l=ORDEN.filter(i=>me.semillas?.[i]>0);d.innerHTML=l.length?l.map(i=>`<button type="button" data-s="${i}">${FOODS[i].svg}${FOODS[i].n} (${me.semillas[i]}) ${largo(SEMILLAS[i][1])}</button>`).join(''):'<p class="note">No tienes semillas. Cómpralas en la <a href="#tienda">tienda</a>.</p>';
 for(const b of d.querySelectorAll('[data-s]'))b.onclick=async()=>{for(const q of d.querySelectorAll('button'))q.disabled=true;const r=await call('sembrar',{p_casilla:eligiendo,p_comida:+b.dataset.s});eligiendo=-1;if(r){sfx('cosecha');pintaGranja(box,r.granja);dice(box,`Sembraste ${FOODS[b.dataset.s].n.toLowerCase()}`)}else semisUi(box)}}
let ocupada=false;
async function tocaParcela(box,i){if(ocupada)return;const x=granjas[box],p=x.g.parcelas.find(p=>p.c==i);if(!p){eligiendo=eligiendo==i?-1:i;semisUi(box);return relojGranja()}
 ocupada=true;try{if(x.g.mia){const r=await call('cosechar',{p_casilla:i});if(r){sfx('cosecha');pintaGranja(box,r.granja);dice(box,`¡Cosechaste ${r.cosecha} de ${FOODS[r.comida].n.toLowerCase()}!${r.robado?` Te habían robado ${r.robado}.`:''}`)}}
 else{const r=await call('robar',{p_de:x.g.de,p_casilla:i});if(r){sfx('poder');pintaGranja(box,r.granja);dice(box,`Te llevaste 1 de ${FOODS[r.robo].n.toLowerCase()}. ¡Corre!`)}else pideDe(box,x.g.de)}}finally{ocupada=false}}
async function pideDe(box,de){try{const r=await rpc('granja',de?{p_de:de}:{});if(r.granja&&me&&(!de||visto?.id==de)){apply(r);pintaGranja(box,r.granja)}}catch{}}
const pideGranja=()=>{eligiendo=-1;pideDe('mihuerto')};
/* perfilUi avisa en cada cambio: si la cuenta de listos cambió, vuelve a pedirla */
let listosV=-1;function miGranja(){if(me.listos!==listosV){listosV=me.listos;if(granjas.mihuerto)pideDe('mihuerto')}if(eligiendo>=0)semisUi('mihuerto')}
function granjaDe(p){pintaGranja('suhuerto',null);if(!p.yo)pideDe('suhuerto',p.id)}

/* ---------- tienda de semillas ---------- */
$('semi').innerHTML=ORDEN.map(i=>`<li>${FOODS[i].svg}<b>${FOODS[i].n}</b><small>Tarda ${largo(SEMILLAS[i][1])}<br>${SEMILLAS[i][0]} monedas</small><small class="ten"></small><div class="two"><button data-i="${i}" data-n="1">1</button><button data-i="${i}" data-n="5">5</button></div></li>`).join('');
function semillasUi(){[...$('semi').children].forEach((li,k)=>{const i=ORDEN[k];li.querySelector('.ten').textContent=`Tienes ${me.semillas?.[i]||0}`;for(const b of li.querySelectorAll('button')){b.disabled=me.monedas<SEMILLAS[i][0]*b.dataset.n;b.setAttribute('aria-label',`Comprar ${b.dataset.n} de ${FOODS[i].n}`);b.textContent='Comprar '+b.dataset.n}})}
$('semi').onclick=async e=>{const b=e.target.closest('[data-i]');if(!b||b.disabled)return;b.disabled=true;const i=+b.dataset.i;if(await call('comprar_semilla',{p_comida:i,p_n:+b.dataset.n}))sfx('comprar'),say(`Semillas de ${FOODS[i].n.toLowerCase()}: tienes ${me.semillas[i]}`);if(me)semillasUi()};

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
/* el color de regalo se anuncia una sola vez en cada teléfono */
function regalo(){if(ls.get('menki-boreal'))return;ls.set('menki-boreal','1');const x=$('regalo');x.firstChild.replaceChildren(vivo(lienzo(200),t=>verEntero(t,{...me?.puesto,color:'boreal'},200,200)));x.hidden=false;
 const cierra=()=>{x.hidden=true;x.firstChild.replaceChildren()};$('regno').onclick=cierra;$('regsi').onclick=async()=>{cierra();await poner('color','boreal')}}
const poner=async(tipo,id)=>{if(await call('poner',{p_tipo:tipo,p_cosa:id}))sfx('feliz'),VIVOS[id]&&say(`${cosaOf(id).n}: tu perfil también cambió de tema`)};
let ptab='granja',cajon='cabeza';
function perfilUi(){if(!me||view!='perfil')return;chips($('ptabs'),[['granja',me.listos?`Granja (${me.listos})`:'Granja'],['logros','Logros'],['ropa','Ropa'],['foto','Foto'],['datos','Datos'],['sonido','Sonido']],ptab,v=>{ptab=v;perfilUi()});document.body.dataset.tema=temaDe(me.puesto);if(ptab=='granja')miGranja();for(const d of document.querySelectorAll('#perfil [data-t]'))d.hidden=d.dataset.t!=ptab;const p=yoP(),pu=me.puesto||{};avatar($('pav'),p);$('pnom').textContent=me.nombre+' '+bandera(p.pais);$('pnom').classList.toggle('admin',!!me.admin);$('ptit').textContent=me.titulo||'';insignias($('pinsi'),p.insignias);if(ptab=='logros')logrosUi();$('pfra').textContent=me.frase||'Escribe una frase para tu perfil';
 const a=me.avatar||(me.mochila?'mochila':'letra');chips($('ptipo'),[['letra','Letra'],['mochila','Mochila'],['menki','Mi Menki'],...(me.foto?[['foto','Mi foto']]:[])],a,v=>call('elegir_avatar',{p_avatar:v}));
 chips($('pefe'),[['','Ninguno'],...ROPA.filter(r=>r.tipo=='marco'&&tengo(r)&&yaHay(r)).map(r=>[r.id,r.n])],pu.marco||'',v=>poner('marco',v));
 /* guardarropa por secciones, igual que la tienda */
 const mia=ROPA.filter(r=>tengo(r)&&yaHay(r));chips($('ptipos'),Object.entries(TIPOS).filter(([k])=>k!='mascota'||yaHay(MASC[0])).map(([k,n])=>[k,`${n} (${mia.filter(r=>r.tipo==k).length})`]),cajon,v=>{cajon=v;perfilUi()});const l=mia.filter(r=>r.tipo==cajon);rejilla($('puesta'),l);$('sinropa').hidden=l.length>0}
function llenaPerfil(){if(!me)return;$('dnom').value=me.nombre;$('dpais').value=yoP().pais;$('dfra').value=me.frase||'';$('pmsg').textContent='';perfilUi()}
$('datos').onsubmit=async e=>{e.preventDefault();const b=$('dok');b.disabled=true;if(await call('editar_perfil',{p_nombre:$('dnom').value,p_pais:$('dpais').value,p_frase:$('dfra').value}))say('Perfil guardado'),sfx('feliz');b.disabled=false};
for(const[id,k]of[['vmus','m'],['vfx','s']]){$(id).value=VOL[k]*100;$(id).oninput=()=>ponVol(k,$(id).value/100);$(id).onchange=()=>sfx('atrapar',{i:2})}

/* ---------- ropa: la misma ficha sirve para la tienda y para el guardarropa ---------- */
function rejilla(ul,l){const k=l.map(r=>r.id).join();if(ul.dataset.k!==k){ul.dataset.k=k;ul.replaceChildren(...l.map(r=>{const li=document.createElement('li'),b=document.createElement('b'),x=document.createElement('button');b.textContent=r.n;x.dataset.r=r.id;
   if(r.tipo=='marco'){const i=document.createElement('i');i.className='av';li.append(i)}else if(r.tipo=='mascota')li.append(vivo(lienzo(220),t=>{c.setTransform(1,0,0,1,110,204);pintaMascota(r.id,t)}));else{const cerca=r.tipo=='cabeza'||r.tipo=='cara',k=lienzo(220);if(cerca)k.className='cerca';li.append(vivo(k,t=>me&&(cerca?verCara:verEntero)(t,{...me.puesto,[r.tipo]:r.id},220)))}li.append(b,x);return li}))}
 for(const x of ul.querySelectorAll('[data-r]')){const r=cosaOf(x.dataset.r),on=(me.puesto||{})[r.tipo]==r.id,t=tengo(r),z=!t&&candado(r);x.textContent=on?'Quitar':t?'Poner':z?faltaFase(r):r.mis?`${r.x} (llevas ${me.misiones_n||0})`:r.x||r.c+' monedas';x.disabled=!t&&(z||r.c<0||me.monedas<r.c);x.parentNode.classList.toggle('cerrada',z);x.className=on?'on':'';if(r.tipo=='marco')avatar(x.parentNode.firstChild,{...yoP(),puesto:{...me.puesto,marco:r.id}})}}
const tocaRopa=async e=>{const b=e.target.closest('[data-r]');if(!b||b.disabled)return;const r=cosaOf(b.dataset.r);b.disabled=true;if(tengo(r))await poner(r.tipo,me.puesto?.[r.tipo]==r.id?'':r.id);else if(await call('comprar_cosa',{p_cosa:r.id}))sfx('comprar'),say(`¡Es tuyo! ${r.n}`);if(me)ui()};
$('puesta').onclick=$('ropa').onclick=tocaRopa;
let pasillo='s',estante='cabeza';
function ropaUi(){chips($('tshop'),[['s','Semillas'],['m','Mochilas'],['r','Ropa y efectos'],...(yaHay(MASC[0])?[['p','Mascotas']]:[])],pasillo,v=>{pasillo=v;ropaUi()});$('packs').hidden=pasillo!='m';$('ropas').hidden=pasillo!='r'&&pasillo!='p';$('tipos').hidden=pasillo=='p';$('semis').hidden=pasillo!='s';semillasUi();
 const e=pasillo=='p'?'mascota':estante;chips($('tipos'),Object.entries(TIPOS).filter(([k])=>k!='mascota'),estante,v=>{estante=v;ropaUi()});
 rejilla($('ropa'),ROPA.filter(r=>r.tipo==e&&yaHay(r)&&(!r.temp||tengo(r)||enTemporada(r.temp))))}

/* ---------- ficha de otro jugador ---------- */
let visto=null;vivo($('fmenki'),t=>{if(!visto)return;verEntero(t,visto.puesto||{},346,330);c.setTransform(.6,0,0,.6,342,320);packOf(visto.mochila||'').draw(t,0)});
function ficha(p,puesto){visto=p;avatar($('fav'),p);$('fnom').textContent=p.nombre+' '+bandera(p.pais);$('fnom').classList.toggle('admin',!!p.admin);$('ftit').textContent=p.titulo||'';insignias($('finsi'),p.insignias);$('ffra').textContent=p.frase||'';$('fpts').textContent=`${enLinea(p)?'En línea. ':''}${puesto}.º lugar con ${p.pts} puntos`;$('reac').hidden=!!p.yo;$('rmsg').textContent='';$('ficha').dataset.tema=temaDe(p.puesto);granjaDe(p);if(!$('ficha').open)$('ficha').showModal();$('ficha').scrollTop=0}

/* ===== novedades.js ===== */
/* Antojo del día, racha, reacciones, salón de la fama y temporadas. */
/* ---------- temporadas: se activan solas por la fecha ---------- */
const hoyMD=()=>{const d=new Date();return String(d.getMonth()+1).padStart(2,'0')+String(d.getDate()).padStart(2,'0')};
const enTemporada=([a,b],h=hoyMD())=>a<=b?h>=a&&h<=b:h>=a||h<=b;
const TEMPORADAS=[{de:['1229','0103'],cae:'confeti',gorro:'fiesta',fuegos:1},{de:['1201','0106'],cae:'nieve',gorro:'navidad'},{de:['1015','1102'],cae:'hojas',gorro:'calabaza'},{de:['0207','0214'],cae:'corazones'},{de:['0320','0420'],cae:'petalos'}];
let TEMP=TEMPORADAS.find(t=>enTemporada(t.de));
function clima(){if(!TEMP||calm)return;const an=W/K,arriba=-H*.87/K,alto=H/K,tono={nieve:['#fff'],confeti:['#ffd84a','#ff6fa8','#5fe0d0'],hojas:['#e2703a','#f2b04a'],corazones:['#f0506e','#ff9db8'],petalos:['#ff8fb3','#ffd0df']}[TEMP.cae];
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
 $('rbtn').disabled=h;$('rbtn').textContent=h?'Vuelve mañana':'Recoger premio';$('rnota').textContent=(me.ropa||[]).includes('halo')?(!me.ropa.includes('aurora')?'A los 14 días seguidos ganas el color Aurora.':me.ropa.includes('furia')?'Ya ganaste los tres premios especiales.':'A los 30 días seguidos ganas Furia legendaria, el color que cambia de azul a verde.'):'A los 7 días seguidos ganas la Aureola de racha, que no se vende.'}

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

/* ===== logros.js ===== */
/* Logros, insignias, quién está en línea, liga, récords y resumen del mes.
   Las metas son las mismas de la tabla de logros en supabase/07-liga-y-jefe.sql: allá se cuentan y se pagan. */
const RANGOS=['Sin empezar','Bronce','Plata','Oro','Diamante','Madera'];
const LOGROS={
 dar:['Mano generosa','Dale de comer a Menki','🍽️',[10,100,500,2000,6000],'Menki'],
 pts:['Chef de campeonato','Suma puntos en total','⭐',[100,1000,6000,25000,80000],'Menki'],
 ancestral:['Banquete ancestral','Dale comidas ancestrales','🌟',[1,5,20,60,150],'Menki'],
 noche:['Antojo de medianoche','Aliméntalo entre las 12 y las 5 de la madrugada','🌙',[3,20,80,250,700],'Menki'],
 antojo:['Cumplecaprichos','Abre cofres del antojo del día','🎁',[1,5,15,40,90],'Menki'],
 dias:['De la casa','Entra a jugar en días distintos','📅',[3,10,30,90,200],'Menki'],
 racha:['Imparable','Llega a tantos días seguidos','🔥',[3,7,14,30,100],'Menki'],
 evoluciona:['Toque mágico','Dale la comida que lo hace evolucionar','✨',[1,2,4,8,15],'Menki'],
 titan:['Domador de titanes','Haz que llegue a Titán','👑',[1,2,3,5,8],'Menki'],
 jugar:['Viciado','Termina minijuegos','🎮',[5,40,150,500,1500],'Juegos'],
 jefes:['Terror de la jungla','Vence jefes de la jungla','🦍',[1,5,20,60,150],'Juegos'],
 jungla:['Sin mapa ni brújula','Metros en una sola partida de la jungla','🌴',[200,500,1000,2000,4000],'Juegos'],
 serpiente:['Fila india','Largo de tu fila en la serpiente','🐍',[8,16,26,40,60],'Juegos'],
 poker:['Cara de Menki','Gana manos de póker','🃏',[3,25,100,300,800],'Juegos'],
 sembrar:['Manos en la tierra','Siembra semillas','🌱',[3,30,120,400,1200],'Granja'],
 cosechar:['Cosecha gorda','Cosecha comidas','🧺',[10,100,400,1500,5000],'Granja'],
 robar:['Mano larga','Roba comida de otras granjas','🦝',[1,15,60,200,600],'Granja'],
 robar_anc:['El gran golpe','Roba comidas ancestrales','💎',[1,3,8,20,50],'Granja'],
 robado:['Buena gente','Te roban en tu granja','🥲',[1,10,40,120,300],'Granja'],
 cartel:['Poeta de granja','Escribe en carteles','🪧',[1,8,25,70,150],'Granja'],
 duelo:['Peleonero','Gana duelos','⚔️',[1,10,40,120,300],'Duelos'],
 sumo:['Yokozuna','Gana en Sumo de Menkis','🤼',[1,8,25,70,150],'Duelos'],
 pastel:['Repostería letal','Gana en Guerra de pasteles','🎂',[1,8,25,70,150],'Duelos'],
 menkibol:['Balón de oro','Gana en Menkibol','⚽',[1,8,25,70,150],'Duelos'],
 fruta:['Ladrón profesional','Gana en Roba la Ancestral','🍇',[1,8,25,70,150],'Duelos'],
 copas:['Rey de copas','Llega a tantas copas en la liga','🏆',[60,200,400,700,1200],'Duelos'],
 ropa:['Clóset lleno','Ten ropa y efectos','👒',[1,5,12,22,34],'Colección'],
 mochila:['Mochilero','Ten mochilas','🎒',[1,3,6,11,16],'Colección'],
 ahorro:['Alcancía','Junta monedas sin gastarlas','🐷',[100,300,800,2000,5000],'Colección'],
 gastar:['Se me fue la mano','Gasta monedas','💸',[100,1000,4000,12000,30000],'Colección'],
 reac:['Comentarista','Envía reacciones','💬',[3,25,100,300,800],'Colección'],
 querido:['Consentido del grupo','Recibe reacciones','💖',[3,25,100,300,800],'Colección'],
 podio:['Cliente del podio','Termina un mes entre los 3 primeros','🥇',[1,2,4,7,12],'Colección'],
 raid:['Cazamonstruos','Vence al jefe de fin de mes','🐲',[1,2,4,7,12],'Jefe de fin de mes'],
 raid_dano:['Pegada fuerte','Haz daño al jefe de fin de mes','💥',[5000,25000,80000,200000,500000],'Jefe de fin de mes'],
 raid_cura:['Ángel de la guarda','Cura a tus compañeros','💉',[500,3000,10000,30000,80000],'Jefe de fin de mes'],
 raid_rev:['No te mueras','Levanta compañeros caídos','🩹',[1,5,15,40,100],'Jefe de fin de mes'],
 raid_fin:['El golpe final','Da el último golpe al jefe','🗡️',[1,2,3,4,5],'Jefe de fin de mes']};
const medalla=(id,n,x='')=>{const i=document.createElement('i'),s=document.createElement('span'),l=LOGROS[id];i.className=`med n${n} ${x}`;s.textContent=l?.[2]||'';i.append(s);i.title=l?`${l[0]}, ${RANGOS[n]}`:'';i.setAttribute('role','img');i.setAttribute('aria-label',i.title);return i};
function insignias(box,l){const k=JSON.stringify(l||[]);if(box.dataset.k===k)return;box.dataset.k=k;box.replaceChildren(...(l||[]).filter(([id])=>LOGROS[id]).map(([id,n])=>medalla(id,n)))}

/* ---------- aviso al ganar uno nuevo ---------- */
let logrosDe='',logrosAntes=null;const logroCola=[];let logroT=0;
function nuevosLogros(){const l=me.logros||{};if(logrosDe!==token){logrosDe=token;logrosAntes={...l};return}for(const k in l)if(LOGROS[k]&&l[k]>(logrosAntes[k]||0))logroCola.push([k,l[k]]);logrosAntes={...l};if(!logroT&&logroCola.length)avisaLogro()}
const PAGOLOG=[0,10,20,40,80,150];
function avisaLogro(){const e=$('logro');if(!logroCola.length||!me){logroT=0;e.hidden=true;return}if(cur||SJ||DU||act?.n=='evolve'){e.hidden=true;logroT=setTimeout(avisaLogro,900);return}
 const[k,n]=logroCola.shift(),b=document.createElement('b'),s=document.createElement('small'),d=document.createElement('div');b.textContent=LOGROS[k][0];s.textContent=n==5?'Llegaste al rango máximo: ¡Madera!':`Logro de ${RANGOS[n]}, +${PAGOLOG[n]} monedas`;d.append(b,s);e.replaceChildren(medalla(k,n),d);e.hidden=false;e.style.animation='none';e.offsetWidth;e.style.animation='';sfx('fiesta');{let n=0;const v=setInterval(()=>{if(cur||SJ||DU)e.hidden=true;if(++n>12)clearInterval(v)},250)}logroT=setTimeout(avisaLogro,3400)}

/* ---------- pestaña del perfil ---------- */
let marcas=null,marcasT=0;
async function pideMarcas(){marcasT=now();const r=await call('logros',{},true);if(r?.marcas){marcas=r.marcas;if(view=='perfil')logrosUi()}}
function logrosUi(){if(now()-marcasT>15000)pideMarcas();const l=me.logros||{},M=marcas||{},pu=me.insignias||[],k=JSON.stringify([l,M,pu]),u=$('logros');if(u.dataset.k===k)return;u.dataset.k=k;
 const n=Object.values(l).filter(x=>x).length,N=Object.keys(LOGROS).length;$('lres').textContent=`Tienes ${n} de ${N} logros. Cada uno sube de Bronce a Plata, Oro, Diamante y, si de verdad te esfuerzas, Madera.`;
 let g='';u.replaceChildren();for(const id in LOGROS){const[t,d,,m,G]=LOGROS[id],v=l[id]||0,x=M[id]||0,meta=m[Math.min(v,4)];if(G!=g){g=G;const h=document.createElement('li');h.className='mes';h.textContent=g;u.append(h)}
  const li=document.createElement('li'),b=document.createElement('button'),q=document.createElement('div'),a=document.createElement('b'),s=document.createElement('small'),r=document.createElement('span'),i=document.createElement('i'),on=pu.includes(id);
  a.textContent=t;s.textContent=d;r.className='bar';i.style.width=(v>4?100:Math.min(100,x/meta*100))+'%';r.append(i);const f=document.createElement('em');f.textContent=v>4?`${RANGOS[5]}: ya no hay más`:`${v?RANGOS[v]+'. ':''}${x.toLocaleString('es')} de ${meta.toLocaleString('es')} para ${RANGOS[v+1]}`;q.append(a,s,r,f);
  b.type='button';b.append(medalla(id,v),q);b.disabled=!v;b.setAttribute('aria-pressed',on);b.className='n'+v;b.onclick=()=>ponInsignia(id,on);li.append(b);u.append(li)}}
async function ponInsignia(id,on){const l=(me.insignias||[]).filter(x=>x!=id);if(!on){if(l.length>=3)return say('Ya tienes 3 en tu perfil. Quita una primero.');l.push(id)}if(await call('poner_insignias',{p_ids:l}))sfx('feliz')}

/* ---------- en línea, liga, récords y resumen ---------- */
const enLinea=p=>!!ST?.linea?.includes(p.id);
const fila=(...t)=>{const li=document.createElement('li');for(const[e,x,k]of t){const n=document.createElement(e);n.textContent=x;if(k)n.className=k;li.append(n)}return li};
const RESU={dar:['Quien más lo alimentó','comidas'],robar:['La mano más larga','robos'],robado:['A quien más le robaron','robos'],duelo:['Quien ganó más duelos','duelos'],jugar:['Quien más jugó','partidas'],cosechar:['La mejor cosecha','comidas'],jungla:['Quien llegó más lejos en la jungla','metros'],gastar:['A quien se le fue la mano','monedas'],reac:['Quien más reaccionó','reacciones'],raid_dano:['Quien más le pegó al jefe','de daño']};
function ligaUi(){const l=ST.liga||[],k=JSON.stringify([l,ST.resumen,ST.records]),yo=l.find(p=>p.id==yoP()?.id),n=yo?.copas||0,r=rangoCopas(n),s=COPAS[r+1];$('miliga').textContent=`Tu liga: ${COPAS[r][1]} con ${n} ${n==1?'copa':'copas'}.${s?` Te faltan ${s[0]-n} para ${s[1]}.`:' No hay rango más alto que Madera.'}`;$('miliga').style.setProperty('--r',COPAS[r][2]);
 if($('liga').dataset.k===k)return;$('liga').dataset.k=k;$('liga').replaceChildren(...(l.length?l.slice(0,20).map((p,i)=>{const q=COPAS[rangoCopas(p.copas)],li=fila(['em',i+1+'.º'],['span',p.nombre],['small',`${q[1]}, ganó ${p.ganados} de ${p.jugados}`],['b',p.copas]);li.style.setProperty('--r',q[2]);if(p.id==yoP()?.id)li.className='me';return li}):[fila(['span','Todavía nadie ha jugado duelos este mes.'])]));
 const R=ST.records||{};$('recs').replaceChildren(...[['jungla','Jungla de Menki','m'],['serpiente','Serpiente','de largo']].map(([j,t,u])=>{const a=R[j]||[];return fila(['b',t],['span',a.length?a.slice(0,3).map((x,i)=>`${i+1}.º ${x.nombre}, ${x.n} ${u}`).join('. '):'Sin récord todavía'])}));
 const res=a=>(a||[]).filter(x=>RESU[x.clave]).map(x=>fila(['small',RESU[x.clave][0]],['b',x.nombre],['span',`${Number(x.n).toLocaleString('es')} ${RESU[x.clave][1]}`])),a=res(ST.resumen?.este),b=res(ST.resumen?.pasado);$('resu').replaceChildren(...(a.length?a:[fila(['span','Todavía no hay datos de este mes.'])]));$('resup').replaceChildren(...b);$('resut').hidden=!b.length}

/* ===== ajustes.js ===== */
/* Ajustes de cada teléfono (la tuerca): botones de los juegos, pantalla y vibración. Se guardan solo en este dispositivo. */
const AJ0={tam:1,opa:.9,zurdo:false,fija:false,acostar:false,completa:false,sacude:true,vibra:true,texto:0,lug:{},tb:{}};
const TAMAX=2.2; // hasta dónde pueden crecer los botones
const AJ={...AJ0};try{Object.assign(AJ,JSON.parse(ls.get('menki-ajustes')||'{}'))}catch{}
AJ.tam=clamp(+AJ.tam||1,.7,TAMAX);if(!AJ.tb||typeof AJ.tb!='object')AJ.tb={};AJ.opa=clamp(+AJ.opa||.9,.25,1);if(!AJ.lug||typeof AJ.lug!='object')AJ.lug={};
const guardaAj=()=>ls.set('menki-ajustes',JSON.stringify(AJ));

/* ---------- dónde va cada botón ----------
   Todo juego nuevo que use botones los declara aquí: así se pueden mover y agrandar sin hacer nada más.
   [lado (-1 izquierda, 1 derecha), distancia a ese borde, alto (0 arriba, 640 abajo), radio, nombre] */
const BOTONES={
 jungla:{l:[-1,50,552,44,'◀'],r:[-1,146,552,44,'▶'],s:[1,56,552,44,'Saltar'],x:[1,58,446,38,'Atacar']},
 palanca:{p:[-1,96,520,54,'Palanca'],a:[1,58,548,46,'Golpe'],b:[1,142,588,34,'Esquivar'],c:[1,56,446,34,'Súper']},
 pastel:{l:[-1,48,582,32,'◀'],r:[-1,124,582,32,'▶'],b:[1,142,588,34,'Saltar']}};
const NOMGR={jungla:'Jungla',palanca:'Duelos y jefe',pastel:'Pastelazos'};
/* cada juego recuerda un lugar para el teléfono parado y otro para el acostado */
const llaveB=(gr,k)=>gr+(V.vw>640?'-h-':'-v-')+k;
function lugar(gr,k){const[la,d,y,r]=BOTONES[gr][k],s=AJ.lug[llaveB(gr,k)],q=Math.min(AJ.tam,Math.max(1,V.vw/300)),R=Math.min(r*q*(AJ.tb[llaveB(gr,k)]||1),150),w=V.vw/2,l=s?s[0]:AJ.zurdo?-la:la,e=s?s[1]:d*q,h=s?s[2]:640-(640-y)*q;return[clamp(l*(w-e),R-w,w-R),clamp(h,R,640-R),R]}
/* de todos los botones que el dedo alcanza, el más cercano; de otra forma un botón tapaba al vecino */
function toque(gr,ks,x,y,ex=12){let m=1e9,q;for(const k of ks){const[u,v,r]=lugar(gr,k),d=Math.hypot(x-u,y-v)-r;if(d<ex&&d<m){m=d;q=k}}return q}

/* ---------- acostar la pantalla, pantalla completa y vibración ---------- */
const ANCHOS=['jungla','duelo','jefe','editor'],parado=matchMedia('(orientation:portrait)');let puseCompleta=false;
/* estos juegos piden el teléfono acostado: mientras esté parado sale el aviso, y la jungla espera */
const GIRAR=['jungla','duelo','jefe'],faltaGirar=()=>!!cur&&GIRAR.includes(cur.id)&&!AJ.acostar&&tactil.matches&&parado.matches;
function acomoda(){$('arena').classList.toggle('pide',faltaGirar());const on=!!(cur&&AJ.acostar&&tactil.matches&&parado.matches&&ANCHOS.includes(cur.id));for(const k of['arena','ajustes'])$(k).classList.toggle('girada',on);fitGame()}
parado.addEventListener('change',()=>acomoda());
function entraJuego(){acomoda();const d=document.documentElement;if(AJ.completa&&!document.fullscreenElement&&d.requestFullscreen)d.requestFullscreen({navigationUI:'hide'}).then(()=>puseCompleta=true).catch(()=>{})}
{const cierra=closeGame;closeGame=()=>{ED=null;$('edbar').hidden=true;$('arena').classList.remove('edita');cierra();acomoda();if(puseCompleta){puseCompleta=false;document.exitFullscreen?.().catch(()=>{})}}}
const VIB={malo:45,dano:70,estalla:[30,40,90],titan:[60,40,120],gloria:[40,40,80],nova:[40,40,80],medianoche:[50,60,90],rugido:60};
{const suena=sfx;sfx=(n,a)=>{if(VIB[n]&&AJ.vibra&&(cur?cur.on:view=='menki')&&!document.hidden)try{navigator.vibrate?.(VIB[n])}catch{}suena(n,a)}}

/* ---------- mover los botones: se arrastran sobre el mismo juego ---------- */
let ED=null; // {gr, id del dedo, k botón, dx, dy}
const grupoDe=()=>cur?.id=='jungla'?'jungla':cur?.id=='jefe'?'palanca':cur?.duelo?cur.modo=='pastel'?'pastel':'palanca':null;
const GE={free:1,init(){},step(){},draw(){const g=c.createLinearGradient(0,0,0,640);g.addColorStop(0,'#5b7fd0');g.addColorStop(1,'#c9dcff');blob(()=>c.rect(-V.vw/2,0,V.vw,640),g);carita(0,330,sin(T*2)*.04,.42)}};
/* los juegos de una sola persona se detienen mientras se cambian los ajustes */
const quieto=()=>(!!ED||$('ajustes').open||faltaGirar())&&!(cur?.duelo||cur?.id=='jefe');
function editaBotones(gr){$('ajustes').close();const propio=!cur;if(propio){abreArena({id:'editor',g:GE},'Mover botones')}ED={gr,propio};$('arena').classList.add('edita');$('edbar').hidden=false;edTexto();document.activeElement?.blur()}
function edTexto(){$('edt').textContent=`Arrastra para mover. Toca un botón para cambiar solo su tamaño, o el fondo para todos.`;$('eds').textContent=ED.s?({'◀':'Izquierda','▶':'Derecha'}[BOTONES[ED.gr][ED.s][4]]||BOTONES[ED.gr][ED.s][4]):'Todos'}
function listoEditor(){$('edbar').classList.remove('lejos');const p=ED?.propio;ED=null;guardaAj();$('edbar').hidden=true;$('arena').classList.remove('edita');if(p)closeGame();abreAjustes()}
function pintaEditor(){blob(()=>c.rect(-V.vw/2,0,V.vw,640),'#14102eaa');for(const k in BOTONES[ED.gr]){if(k=='p'&&!AJ.fija)continue;const[x,y,r]=lugar(ED.gr,k),on=ED.s==k;c.globalAlpha=Math.max(.45,AJ.opa);form(()=>el(x,y,r,r),on?'#ffe28a':'#fff',0,4);if(k=='p')form(()=>el(x,y,r*.46,r*.46),'#c9d3f5',0,3);c.globalAlpha=1;const n=BOTONES[ED.gr][k][4];txt(n,x,y+(k=='p'?r+20:6),n.length>1?r*.4:r*.7);c.setLineDash([7,7]);line(()=>el(x,y,r+7,r+7),3,on?'#ffe28a':'#ffffffaa');c.setLineDash([])}}
function dedoEditor(id,x,y,on){if(on==1){const l=Object.keys(BOTONES[ED.gr]).filter(k=>k!='p'||AJ.fija),k=toque(ED.gr,l,x,y,22);if(ED.k)return;ED.s=k||null;edTexto();if(!k)return;const[u,v]=lugar(ED.gr,k);Object.assign(ED,{id,k,dx:u-x,dy:v-y});$('edbar').classList.add('lejos');navigator.vibrate&&AJ.vibra&&navigator.vibrate(12)}
 else if(id!==ED.id||!ED.k)return;else if(on==2){const r=lugar(ED.gr,ED.k)[2],w=V.vw/2,u=clamp(x+ED.dx,r-w,w-r),v=clamp(y+ED.dy,r,640-r);AJ.lug[llaveB(ED.gr,ED.k)]=[u<0?-1:1,Math.round(u<0?u+w:w-u),Math.round(v)]}else{ED.k=ED.id=null;$('edbar').classList.remove('lejos');guardaAj()}}
$('edok').onclick=listoEditor;$('edre').onclick=()=>{for(const l of[AJ.lug,AJ.tb])for(const k in l)if(k.startsWith(ED.gr+(V.vw>640?'-h-':'-v-')))delete l[k];AJ.tam=1;ED.s=null;edTexto();guardaAj()};
for(const[id,d]of[['edmen',-.1],['edmas',.1]])$(id).onclick=()=>{if(ED.s){const k=llaveB(ED.gr,ED.s);AJ.tb[k]=clamp(Math.round(((AJ.tb[k]||1)+d)*10)/10,.6,2.5)}else AJ.tam=clamp(Math.round((AJ.tam+d)*10)/10,.7,TAMAX);guardaAj()};

/* ---------- panel ---------- */
const TUERCA='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round" aria-hidden="true"><path d="M10 2.800h4l.6 2.700 1.900 1.100 2.600-.9 2 3.500-2 1.800v2.200l2 1.800-2 3.500-2.600-.9-1.900 1.100-.6 2.700h-4l-.6-2.700-1.900-1.100-2.600.9-2-3.500 2-1.800V11l-2-1.800 2-3.500 2.600.9 1.900-1.100z"/><circle cx="12" cy="12.100" r="3.200"/></svg>';
for(const k of['aj','aj2','aj3']){const b=$(k);b.innerHTML=TUERCA+(k=='aj3'?'Más ajustes':'');if(k!='aj3')b.title='Ajustes',b.setAttribute('aria-label','Ajustes');b.onclick=()=>abreAjustes()}
const aplicaAj=()=>{document.body.dataset.tx=AJ.texto||''};aplicaAj();
/* al abrir la tuerca o el editor se sueltan los dedos: si no, un botón podía quedarse pegado */
function suelta(){if(!cur)return;for(const id of[...Object.keys(cur.de||{}),...Object.keys(cur.m?.bt||{}),cur.m?.id])if(id!=null)cur.g.dedo?.(cur,isNaN(id)?id:+id,0,0,0)}
function abreAjustes(){suelta();const gr=grupoDe(),D=$('ajustes');$('ajmov').replaceChildren(...(gr?[gr]:Object.keys(BOTONES)).map(k=>{const b=document.createElement('button');b.type='button';b.textContent=gr?'Mover los botones':NOMGR[k];b.onclick=()=>editaBotones(k);return b}));
 $('ajtam').value=AJ.tam*100;$('ajopa').value=AJ.opa*100;$('ajm').value=VOL.m*100;$('ajs').value=VOL.s*100;for(const x of D.querySelectorAll('[data-a]'))x.checked=!!AJ[x.dataset.a];
 $('ajcompl').hidden=!document.documentElement.requestFullscreen;$('ajvibl').hidden=!navigator.vibrate;$('ajacol').hidden=!tactil.matches;chips($('ajtx'),[[0,'Normal'],[1,'Grande'],[2,'Más grande']],AJ.texto,v=>{AJ.texto=v;guardaAj();aplicaAj();abreAjustes()});
 $('ajnota').textContent=cur?.duelo||cur?.id=='jefe'?'Ojo: esta partida es con más gente y no se detiene.':'';if(!D.open){D.showModal();D.scrollTop=0}}
$('ajtam').oninput=()=>{AJ.tam=$('ajtam').value/100;guardaAj()};$('ajopa').oninput=()=>{AJ.opa=$('ajopa').value/100;guardaAj()};
for(const[id,k]of[['ajm','m'],['ajs','s']]){$(id).oninput=()=>{ponVol(k,$(id).value/100);$(k=='m'?'vmus':'vfx').value=$(id).value};$(id).onchange=()=>sfx('atrapar',{i:2})}
$('ajustes').addEventListener('change',e=>{const k=e.target.dataset.a;if(!k)return;AJ[k]=e.target.checked;if(k=='zurdo')for(const b in AJ.lug)if(!b.startsWith('x'))AJ.lug[b][0]*=-1;guardaAj();if(k=='acostar')acomoda()});
$('ajre').onclick=()=>{Object.assign(AJ,AJ0,{lug:{},tb:{}});guardaAj();aplicaAj();acomoda();abreAjustes();say('Ajustes como al principio')};
$('acuesta').onclick=()=>{AJ.acostar=true;guardaAj();acomoda()};

/* ===== app.js ===== */
/* Pantallas, mochila, artefactos, ranking, sesión, instalación y reloj principal. */
let ST=null,me=null,S={hunger:60,emp:0},stage=0,preview=false,fps=24,sel=0,lastFeed=0,endAt=0,freeAt=0,coolAt=0,waitEvo=false;
let artEnd={},doradoAt=0;const queue=[];let act=null,sleepT=0;
const now=()=>Date.now(),active=k=>(artEnd[k]||0)>now();
const stageOf=t=>ST.etapas.reduce((a,x,i)=>t>=x?i:a,0);
const mult=()=>S.hunger>70?3:S.hunger>30?2:1,extraPts=()=>(doradoAt>now()?2:1)*(active('miel')?1.5:1);
const eatMs=()=>active('cuchara')||active('festin')?850:1750;
let sayT;let seVe=true;new IntersectionObserver(e=>{seVe=e[e.length-1].isIntersecting}).observe($('scene'));
/* si Menki está a la vista, habla ahí; si no, el aviso sale abajo */
const escena=()=>{const b=$('scene').getBoundingClientRect();return b.height>0&&Math.min(b.bottom,innerHeight)-Math.max(b.top,0)>b.height*.3};
let toT;const say=t=>{if(!escena()){$('toast').textContent=t;$('toast').hidden=false;clearTimeout(toT);toT=setTimeout(()=>$('toast').hidden=true,3200)}$('say').textContent=t;$('say').style.opacity=1;clearTimeout(sayT);sayT=setTimeout(()=>$('say').style.opacity=0,3400)};

/* ---------- hablar con el servidor ---------- */
async function call(fn,a,quiet){
 let r;try{r=await rpc(fn,a)}catch{if(!quiet)say('Sin conexión. Revisa tu internet e inténtalo otra vez.');return null}
 if(r.error){if(r.sesion===false)leave();else if(!quiet)say(r.error);return null}
 if(r.yo&&(me||r.token))apply(r);if(!/^(estado|misiones|visto)$/.test(fn))misionesPronto();return r}
function apply(r){
 const an=ST?.antojo;ST=r.igual?{...ST,...r}:r;me=r.yo;{const f=STAGES[stage];if(cuadraEtapas(ST.etapas.length)){let i=TODAS.indexOf(f);while(i>0&&!STAGES.includes(TODAS[i]))i--;stage=STAGES.indexOf(TODAS[i]);if(act?.n=='evolve')act=null}}if(an&&!an.cumplido&&ST.antojo?.cumplido&&an.dia==ST.antojo.dia){fiesta();say('¡Entre todos cumplieron el antojo!')}
 S.hunger=+r.hambre;S.emp=clamp((+r.empacho||0)/100,0,1);const t=now();endAt=t+r.fin*1000;freeAt=t+me.gratis_en*1000;doradoAt=t+(r.dorado||0)*1000;artEnd={};for(const k in me.arte)artEnd[k]=t+me.arte[k]*1000;
 /* lo que dieron los demás desde la última vez se ve en la pantalla (máximo 3 seguidas) */
 const top=ST.ultimas[0]?.id||1;if(lastFeed&&!r.igual)for(const f of ST.ultimas.filter(f=>f.id>lastFeed&&!f.yo).slice(0,3).reverse())if(queue.length<4)queue.push({i:f.comida,pts:f.pts,name:f.nombre,side:f.id%2?1:-1});
 if(r.evento)Object.assign(r.evento,{abre:t+r.evento.falta*1000,cierra:t+r.evento.queda*1000});lastFeed=Math.max(top,lastFeed||1);nuevosLogros();ui();if(me.reacciones?.length&&!$('app').hidden)llegan(me.reacciones);retosUi()}

/* ---------- mochila, artefactos y ranking ---------- */
$('foods').innerHTML=ORDEN.map(i=>`<button id="f${i}">${FOODS[i].svg}${FOODS[i].n}<small></small><b></b></button>`).join('');
$('odds').innerHTML=ORDEN.map(i=>[FOODS[i],i]).map(([f,i])=>`<tr><th scope="row"><span>${f.svg}${f.n}</span></th>${[SUERTE.gratis,SUERTE.lluvia,SUERTE.otros].map(w=>`<td>${String(w[i]).replace('.',',')}%</td>`).join('')}</tr>`).join('');
$('arts').innerHTML=ARTS.map(a=>`<button data-a="${a.id}">${a.svg}<span><b>${a.n}</b><small>${a.d}</small></span><em></em></button>`).join('');
const COIN='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#f3ba42" stroke="#4a2440" stroke-width="2"/><path d="M12 6v12M9 9q3-3 6 0t-6 6q3 3 6 0" fill="none" stroke="#a8691a" stroke-width="2" stroke-linecap="round"/></svg>';
$('coin').innerHTML=COIN;for(const x of document.querySelectorAll('.coin'))x.innerHTML=COIN;
const rows=new Map();
function rank(){
 const all=ST.ranking,seen=new Set();
 all.forEach((p,k)=>{let li=rows.get(p.id);seen.add(p.id);
  if(!li){li=document.createElement('li');li.innerHTML='<em></em><i class="av"></i><button class="nom"></button><small></small><svg viewBox="0 0 24 18" role="img" aria-label="Primer lugar"><path fill="#f0b53a" stroke="#4a2440" stroke-width="1.5" stroke-linejoin="round" d="m2 4 5 5 5-8 5 8 5-5-2 12H4z"/></svg><b></b>';
   li.children[2].onclick=()=>{const k=ST.ranking.findIndex(q=>q.id==p.id);if(k>=0)ficha(ST.ranking[k],k+1)};rows.set(p.id,li);$('rank').append(li)}
  li.className=(p.yo?'me ':'')+(k?'':'first ')+(k<(ST.premiados||1)?'win':'');li.style.transform=`translateY(${k*52}px)`;
  const[e,i,s,f,,b]=li.children;f.textContent=bandera(p.pais);f.title=p.pais?paisNombre(p.pais):'';e.textContent=k+1+'.º';avatar(i,p);s.textContent=p.nombre;s.classList.toggle('camp',!!p.campeon);s.classList.toggle('admin',!!p.admin);li.classList.toggle('linea',enLinea(p));i.title=enLinea(p)?'En línea':'';s.title=p.campeon?'Campeón del mes pasado':'';b.textContent=p.pts});
 for(const[id,li]of rows)if(!seen.has(id)){li.remove();rows.delete(id)}
 $('rank').style.height=all.length*52+'px';$('mine').textContent=`Vas en ${all.findIndex(p=>p.yo)+1}.º lugar de ${all.length}`;
 $('champ').textContent=ST.campeon?`Campeón del mes pasado: ${ST.campeon.nombre} (${ST.campeon.pts})`:''}
/* ---------- anuncios y premio ---------- */
let tab='rank';
/* cuántas cosas nuevas hay en cada parte de Grupo: los números van en cada burbuja y el punto rojo en el menú */
const enPanel=t=>tab==t&&$(PANEL[t]).offsetWidth>0;
function nuevoEvento(){const e=ST.evento;let n=(hayRegalo()?1:0)+(hayCofre()?1:0);if(e&&!e.ganado&&now()<e.cierra){const k=e.id+(now()>=e.abre?'abierto':'');if(enPanel('even'))ls.set('menki-evento',k);if(ls.get('menki-evento')!=k)n++}return n}
function nuevoSalon(){const m=ST.salon?.[0]?.mes||'';if(!m)return 0;if(ls.get('menki-salon')==null||enPanel('fama'))ls.set('menki-salon',m);return ls.get('menki-salon')<m?1:0}
function novedadesDe(n){let t=0;for(const k in n)t+=n[k];for(const b of document.querySelectorAll('.nv')){const v=String(n[b.dataset.n]||'');if(b.textContent!=v){b.textContent=v;b.title=v?v+(v=='1'?' cosa nueva':' cosas nuevas'):''}}
 document.body.classList.toggle('hay',t>0);document.querySelector('nav a.r').setAttribute('aria-label',t?`Grupo, ${t} ${t==1?'cosa nueva':'cosas nuevas'}`:'Grupo')}
function news(){const l=ST.anuncios||[],w=ST.premiados||1,win=w==1?'Gana el 1.º lugar':`Ganan los primeros ${w} lugares`;
 $('prize').textContent=ST.premio?`Premio: ${ST.premio}. ${win}.`:`${win} al terminar el mes.`;$('prize2').textContent=ST.premio||'Todavía no se ha anunciado';$('wins').textContent=win+' al terminar el mes.';
 const top=l[0]?.id||0;if(enPanel('anun')&&top)ls.set('menki-anuncio',top);const nuevos=l.filter(a=>a.id>+(ls.get('menki-anuncio')||0)).length;
 novedadesDe({anun:nuevos,even:nuevoEvento(),fama:nuevoSalon()});
 const nk=JSON.stringify(l);if($('news').dataset.k===nk)return;$('news').dataset.k=nk;
 $('news').replaceChildren(...(l.length?l.map(a=>{const li=document.createElement('li'),b=document.createElement('b'),p=document.createElement('p'),s=document.createElement('small');b.textContent=a.titulo;p.textContent=a.texto;s.textContent=new Date(a.cuando).toLocaleDateString('es',{day:'numeric',month:'long'});li.append(b,p,s);return li}):[Object.assign(document.createElement('li'),{textContent:'No hay anuncios por ahora.'})]))}
const PANEL={rank:'prank',liga:'pliga',anun:'panun',even:'peven',fama:'pfama',ulti:'pulti'};
function setTab(t){tab=t;for(const k in PANEL)$(PANEL[k]).hidden=k!=t;for(const b of document.querySelectorAll('[data-tab]'))b.setAttribute('aria-pressed',b.dataset.tab==t);if(me)news()}
/* en el teléfono, Grupo abre burbujas que suben desde el menú */
function burbujas(ver){const x=$('burb');if(ver==!x.hidden)return;x.hidden=!ver;document.querySelector('nav a.r').setAttribute('aria-expanded',ver);if(ver){sfx('poder',{vol:.5});x.querySelector('button').focus({preventScroll:true})}}
for(const b of document.querySelectorAll('[data-tab]'))b.onclick=()=>{setTab(b.dataset.tab);if($('burb').hidden)return;burbujas(false);if(view!='ranking')location.hash='ranking';else scrollTo(0,0)};
document.querySelector('nav a.r').onclick=e=>{e.preventDefault();burbujas($('burb').hidden)};$('burb').onclick=e=>{if(e.target===$('burb')||e.target===$('burb').firstChild)burbujas(false)};
addEventListener('keydown',e=>{if(e.key=='Escape')burbujas(false)});
$('irliga').onclick=()=>setTab('liga');setTab('rank');
/* juegos: solos o en línea */
let zona=ls.get('menki-zona')||'solo';function zonaUi(){chips($('ztab'),[['solo','Solitario'],['online','Online']],zona,v=>{zona=v;ls.set('menki-zona',v);zonaUi()});for(const d of document.querySelectorAll('[data-z]'))d.hidden=d.dataset.z!=zona}zonaUi();
let logK='';
function log(){const k=JSON.stringify(ST.ultimas.slice(0,5));if(k==logK)return;logK=k;$('log').replaceChildren(...(ST.ultimas.length?ST.ultimas.slice(0,5).map(f=>`${f.nombre}: ${f.n>1?f.n+' x ':''}${FOODS[f.comida].n.toLowerCase()} (+${f.pts})`):['Todavía nadie le ha dado de comer.']).map(t=>{const li=document.createElement('li');li.textContent=t;return li}))}
/* colores del paisaje: los de su fase y, si se está transformando, ya los de la que viene */
function fondoFase(){const f=STAGES[act?.n=='evolve'?act.to:stage].forma||'',d=$('scene').dataset;d.f=f;d.e=estadoMenki()||(TEMP?.fuegos&&!f?'nuevo':'')}
function ui(){
 if(!me)return;const t=+ST.total,E=ST.etapas,n=E[stage+1],a=E[stage],m=mult();
 $('stage').textContent=`Etapa ${stage+1} de ${preview?STAGES.length:E.length}: ${STAGES[stage].n}`;fondoFase();
 $('xt').textContent=preview?'vista previa':n?`${Math.min(t,n)}/${n}`:`${t}, al máximo`;$('xb').style.width=(preview||!n?100:clamp((t-a)/(n-a)*100,3,100))+'%';
 $('ht').textContent=m==3?'¡Muchísima! x3':m==2?'Normal x2':S.emp>.6?'¡Va a reventar! x1':S.emp>.12?'¡Empachado! x1':'Lleno x1';$('hb').style.width=S.hunger+'%';
 const k=me.bolsa.reduce((a,b)=>a+b,0);$('cap').textContent=k==1?'1 comida':k+' comidas';
 FOODS.forEach((f,i)=>{const b=$('f'+i);b.disabled=!me.bolsa[i];b.lastChild.textContent=me.bolsa[i]||0;b.querySelector('small').textContent=i==5?`${Math.ceil(60*extraPts())} a ${Math.ceil(150*extraPts())} pts`:`+${Math.ceil(f.v*m*(ST.antojo?.comida===i?2:1)*extraPts())} pts`;b.classList.toggle('anto',ST.antojo?.comida===i)});
 $('chest').disabled=me.cofre;$('chest').textContent=me.cofre?'Cofre abierto, vuelve mañana':'Abrir cofre diario';
 $('coins').textContent=me.monedas;for(const x of document.querySelectorAll('.coins'))x.textContent=me.monedas;$('user').textContent=me.nombre;$('user').classList.toggle('admin',!!me.admin);
 $('plays').textContent=me.restantes?`Hoy te quedan ${me.restantes} ${me.restantes==1?'partida':'partidas'} con premio completo.`:`Modo relax: puedes seguir jugando y ganar hasta ${ST.relax} comidas por partida.`;
 for(const b of $('stages').querySelectorAll('button'))b.setAttribute('aria-pressed',b.dataset.i==stage);
 for(const b of $('fps').querySelectorAll('button'))b.setAttribute('aria-pressed',b.dataset.f==fps);
 for(const b of $('games').children){const g=b.dataset.g,d=g==ST.juego_dia,n=!(me.jugados||[]).includes(g);b.classList.toggle('dia',d);b.lastChild.textContent=d?'Juego del día: muchas más monedas':n?'+5 monedas la primera vez hoy':''}
 $('adm').hidden=!me.admin;clock();rank();if(!ST.igual){news();log();salon();ligaUi();eventoUi()}nivelUi();novedades();if(view=='tienda'){shopUi();ropaUi()}if(view=='perfil')perfilUi();else document.body.dataset.tema=''}
const pad=x=>String(x).padStart(2,'0'),mmss=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return`${s/60|0}:${pad(s%60)}`};
function clock(){if(!me)return;const s=Math.max(0,(endAt-now())/1000|0);
 $('left').textContent=`${s/86400|0} d ${pad((s/3600|0)%24)}:${pad((s/60|0)%60)}:${pad(s%60)}`;
 $('next').textContent=me.bolsa.reduce((a,b)=>a+b,0)<20?`Comida gratis en ${mmss(freeAt-now())}`:'Gasta comida para recibir más gratis';
 for(const b of $('arts').children){const x=ARTS.find(q=>q.id==b.dataset.a),on=active(x.id);b.classList.toggle('on',on);b.disabled=on||!me.admin&&me.monedas<x.c;b.lastChild.textContent=on?mmss(artEnd[x.id]-now()):me.admin?'Gratis':x.c+' monedas'}
 const e=estadoMenki();$('estado').hidden=!e||waitEvo;if(e)$('estado').textContent=e=='dorado'?`Menki Dorado: puntos dobles, ${mmss(doradoAt-now())}`:ST.oscuro?`Menki Oscuro: ${ST.oscuro==1?'falta 1 comida':`faltan ${ST.oscuro} comidas`} para calmarlo (+40 monedas)`:'Menki Oscuro';
 relojGranja();relojEvento()}

/* ---------- alimentar, siempre de una en una ---------- */
async function give(i){
 if(!me||now()<coolAt||!me.bolsa[i])return;sel=i;const ms=eatMs();sfx('lanzar',{vol:ms<1000?.45:1});coolAt=now()+ms;
 const n=Math.min(me.bolsa[i],active('festin')?5:active('tenedor')?3:1),it={i,pts:'',name:me.nombre,side:0,n};
 if(P.sleep>.5)say('¡Lo despertaste con comida!');else if(S.emp>.12&&R()<.4)say(['¡Uf, ya no me cabe más!','Menki: ¡mi pancita!','Una más y reviento...','¿Otra? Bueno... la última'][R()*4|0]);sleepT=0;queue.unshift(it);me.bolsa[i]-=n;ui();
 $('cool').animate?.([{width:'0%'},{width:'100%'}],{duration:ms});$('foods').classList.add('wait');setTimeout(()=>$('foods').classList.toggle('wait',now()<coolAt-20),ms);
 const r=await call('alimentar',{p_comida:i});
 if(!r)return void call('estado',{},true);
 it.pts=r.gano;if(r.dorado_nuevo){fiesta();say('¡Despertaste a Menki Dorado! Todos ganan el doble por 1 hora')}else if(r.calmo){fiesta();say('¡Calmaste a Menki Oscuro! Ganaste 40 monedas extra')}else if(i==5)say(`¡Comida ancestral! Te dio ${r.gano} puntos y ${r.monedas} monedas`);
 if(it.done)parts.push({k:'txt',s:`+${r.gano}`,x:70,y:mouthY()-60,vx:10,vy:-60,l:0,m:1.3,r:30})}
FOODS.forEach((f,i)=>$('f'+i).onclick=()=>give(i));
$('chest').onclick=async()=>{if(await call('abrir_cofre'))sfx('comprar'),say('El cofre traía una pizza, un muslo y 10 monedas')};
$('arts').onclick=async e=>{const b=e.target.closest('[data-a]');if(!b||!me.admin&&me.monedas<ARTS.find(q=>q.id==b.dataset.a).c)return;const x=ARTS.find(q=>q.id==b.dataset.a);if(await call('comprar',{p_arte:x.id}))sfx('comprar'),say(`${x.n}: ${x.d.toLowerCase()}`)};
const pos=e=>{const b=cv.getBoundingClientRect();return[(e.clientX-b.left-W/2)/K,(e.clientY-b.top-H*.87)/K]};
cv.onpointermove=e=>{const[x,y]=pos(e);look={x,y,t:2.5}};
cv.onpointerdown=e=>{const[x,y]=pos(e);if(tocaRegalo(x,y))return;if(Math.abs(x)<190&&y>-480&&y<20)tocaFase(x,y)};

/* ---------- evolución: cada jugador ve todas, aunque no estuviera conectado ---------- */
const whoEvo=s=>ST.evos.find(e=>e.etapa==s)?.nombre;
function grow(){if(bailar&&!act&&!queue.length&&!waitEvo){bailar=false;return start('baile')}if(act||queue.length||waitEvo||preview||!ST)return;const s=stageOf(+ST.total);if(s>stage)evoluciona(stage+1);else if(s<stage){stage=s;ui()}}
function evolved(){if(preview)return say(`Vista previa: ${STAGES[stage].n}`);const w=whoEvo(stage);say(`${w==me.nombre?'¡Lo lograste! Hiciste':w?`¡${w} hizo`:'¡El grupo hizo'} evolucionar a Menki: ${STAGES[stage].n}!${STAGES[stage].forma=='titan'&&w==me.nombre?' Ganaste la Corona y el Manto del Titán':''}`);call('visto',{p_etapa:stage},true)}
function missed(){const s=stageOf(+ST.total);stage=Math.min(me.visto,s);waitEvo=stage<s;$('evo').hidden=!waitEvo;if(!waitEvo)return;
 const l=[];for(let k=stage+1;k<=s;k++)l.push(`${whoEvo(k)||'El grupo'} lo llevó a la etapa ${STAGES[k].n}`);$('evot').textContent=l.join('. ')+'.'}
$('evob').onclick=()=>{waitEvo=false;$('evo').hidden=true;queue.length=0;act=null;sleepT=0};

/* ---------- pantallas ---------- */
function route(){view=['menki','juegos','tienda','perfil','ranking'].includes(location.hash.slice(1))?location.hash.slice(1):'menki';document.body.dataset.v=view;burbujas(false);
 for(const a of document.querySelectorAll('nav a'))a.hash.slice(1)==view?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current');scrollTo(0,0);if(me)ui();if(me&&view=='menki')misionesPronto(300);if(view=='perfil'){if(me)pideGranja();llenaPerfil()}}
addEventListener('hashchange',route);route();

/* ---------- sesión ---------- */
{const s=$('pais'),g=navigator.language.split('-')[1]?.toUpperCase();s.add(new Option('Elige tu país',''));
 PAISES.forEach((l,k)=>{const o=document.createElement('optgroup');o.label=k?'Otros países':'Países de habla hispana y EE. UU.';o.append(...l.map(c=>[paisNombre(c),c]).sort((a,b)=>a[0].localeCompare(b[0],'es')).map(([n,c])=>new Option(n,c)));s.append(o)});
 $('dpais').innerHTML=s.innerHTML;if(PAISES.flat().includes(g))s.value=g}
let mode='new';
function setMode(m){mode=m;$('tnew').setAttribute('aria-pressed',m=='new');$('tin').setAttribute('aria-pressed',m=='in');$('send').textContent=m=='new'?'Crear cuenta y jugar':'Entrar';$('pass').autocomplete=m=='new'?'new-password':'current-password';$('paisl').hidden=m!='new';$('pais').required=m=='new';$('err').textContent=''}
$('tnew').onclick=()=>setMode('new');$('tin').onclick=()=>setMode('in');
$('mode').textContent=ONLINE?'Tu sesión queda guardada en este navegador. No olvides tu contraseña: nadie puede verla.':'Tu sesión queda guardada en este navegador. Versión de prueba: la cuenta solo existe en este dispositivo.';
$('lab').hidden=$('invitado').hidden=ONLINE;
/* solo en la copia de prueba: entrar de un toque, sin inventar usuario ni contraseña */
$('invitado').onclick=async()=>{const b=$('invitado');b.disabled=true;try{const id='u_invitado',ya=local.D.users[id],r=ya?null:await rpc('registrar',{p_nombre:'Invitado',p_clave:'invitado',p_pais:$('pais').value||'MX'});if(r?.error)$('err').textContent=r.error;else{token=ya?id:r.token;ls.set('menki-token',token);apply(r||await rpc('estado'));enter()}}finally{b.disabled=false}};
function enter(){$('auth').hidden=true;$('app').hidden=false;missed();ui();if(view=='perfil'){pideGranja();llenaPerfil()}fit();if(me.reacciones?.length)llegan(me.reacciones);misionesPronto(200);say('Toca una comida para dársela a Menki');if(!ls.get('menki-instalar')&&!installed())$('first').hidden=false;regalo();claimOld()}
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
STAGES.forEach((s,i)=>mk('stages',s.n,'i',i,()=>{if(act&&act.n=='evolve'||i==stage)return;waitEvo=false;$('evo').hidden=true;preview=true;evoluciona(i,{back:i==stageOf(+ST.total)});ui()}));
[12,24,60].forEach(f=>mk('fps',f+' fps','f',f,()=>{fps=f;ui()}));
const lab=async q=>{const r=await call('_prueba',{que:q});if(r)scrollTo(0,0);return r};
$('hungry').onclick=()=>{sleepT=0;lab('hambre')};$('gift').onclick=()=>lab('comida');$('rich').onclick=()=>lab('monedas');
$('full').onclick=()=>{sleepT=0;lab('lleno')};
$('dark').onclick=()=>lab('oscuro');$('gold').onclick=()=>lab('dorado');$('grow').onclick=async()=>{await lab('cosecha');pideGranja()};$('prem').onclick=()=>lab('furia');$('jotro').onclick=()=>lab('jefe');$('jabre').onclick=()=>lab('puerta');$('adme').onclick=()=>lab('admin');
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
 if(cur){if(cur.g.dom||!cur.on)animaVivos(n);const anda=cur.on&&!quieto();if(cur.g.dom){if(anda)stepGame(d);return}T+=d;if(anda)stepGame(d);const t=performance.now();if(cur)drawGame();tune(performance.now()-t);return}
 if(!me)return;animaVivos(n);if(view!='menki')return;
 if(active('cinta')||active('festin')){if(now()>=coolAt&&!waitEvo){const i=me.bolsa[sel]?sel:me.bolsa.findIndex(x=>x>0);if(i>=0)give(i)}}
 acc+=d;if(acc<.95/fps)return;const dt=Math.min(acc,.12);acc=0;step(dt);if(!seVe)return;const t=performance.now();draw();tune(performance.now()-t)}
/* Lo mismo si la pantalla va por debajo de 25 cuadros por segundo durante un rato. */
let tirones=0;function lento(s){tirones=clamp(tirones+(s>.04?1:-1),0,45);if(tirones==45){tirones=0;slow=40;tune(99)}}
/* Si el equipo dibuja lento de forma sostenida, baja la resolución del canvas. */
function tune(ms){slow=clamp(slow+(ms>13?1:-1),0,40);if(slow==40&&maxDPR>1){slow=0;maxDPR=maxDPR>1.5?1.5:1;fit();fitGame()}}
boot();requestAnimationFrame(loop);
