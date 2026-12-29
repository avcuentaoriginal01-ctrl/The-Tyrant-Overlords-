/* Pantallas, mochila, artefactos, ranking, sesión, instalación y reloj principal. */
let ST=null,me=null,S={hunger:60},stage=0,preview=false,fps=24,sel=0,lastFeed=0,endAt=0,freeAt=0,coolAt=0,waitEvo=false;
let artEnd={};const queue=[];let act=null,sleepT=0;
const now=()=>Date.now(),active=k=>(artEnd[k]||0)>now();
const stageOf=t=>ST.etapas.reduce((a,x,i)=>t>=x?i:a,0);
const mult=()=>S.hunger>70?3:S.hunger>30?2:1;
const eatMs=()=>active('cuchara')||active('festin')?850:1750;
let sayT;const say=t=>{$('say').textContent=t;$('say').style.opacity=1;clearTimeout(sayT);sayT=setTimeout(()=>$('say').style.opacity=0,3400)};

/* ---------- hablar con el servidor ---------- */
async function call(fn,a,quiet){
 let r;try{r=await rpc(fn,a)}catch{if(!quiet)say('Sin conexión. Revisa tu internet e inténtalo otra vez.');return null}
 if(r.error){if(r.sesion===false)leave();else if(!quiet)say(r.error);return null}
 if(r.yo&&(me||r.token))apply(r);return r}
function apply(r){
 ST=r;me=r.yo;S.hunger=+r.hambre;const t=now();endAt=t+r.fin*1000;freeAt=t+me.gratis_en*1000;artEnd={};for(const k in me.arte)artEnd[k]=t+me.arte[k]*1000;
 /* lo que dieron los demás desde la última vez se ve en la pantalla (máximo 3 seguidas) */
 const top=r.ultimas[0]?.id||1;if(lastFeed)for(const f of r.ultimas.filter(f=>f.id>lastFeed&&!f.yo).slice(0,3).reverse())if(queue.length<4)queue.push({i:f.comida,pts:f.pts,name:f.nombre,side:f.id%2?1:-1});
 lastFeed=Math.max(top,lastFeed||1);ui()}

/* ---------- mochila, artefactos y ranking ---------- */
$('foods').innerHTML=FOODS.map((f,i)=>`<button id="f${i}">${f.svg}${f.n}<small></small><b></b></button>`).join('');
$('odds').innerHTML=FOODS.map(f=>`<li>${f.svg}<span>${f.n}</span><i><u style="width:${f.w/38*100}%"></u></i><b>${f.w}%</b></li>`).join('');
$('arts').innerHTML=ARTS.map(a=>`<button data-a="${a.id}">${a.svg}<span><b>${a.n}</b><small>${a.d}</small></span><em></em></button>`).join('');
const COIN='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#f3ba42" stroke="#4a2440" stroke-width="2"/><path d="M12 6v12M9 9q3-3 6 0t-6 6q3 3 6 0" fill="none" stroke="#a8691a" stroke-width="2" stroke-linecap="round"/></svg>';
$('coin').innerHTML=COIN;
const rows=new Map();
function rank(){
 const all=ST.ranking,seen=new Set();
 all.forEach((p,k)=>{let li=rows.get(p.id);seen.add(p.id);
  if(!li){li=document.createElement('li');li.innerHTML='<em></em><i></i><span></span><small></small><svg viewBox="0 0 24 18" role="img" aria-label="Primer lugar"><path fill="#f0b53a" stroke="#4a2440" stroke-width="1.5" stroke-linejoin="round" d="m2 4 5 5 5-8 5 8 5-5-2 12H4z"/></svg><b></b>';
   let h=0;for(const x of p.nombre)h=(h*31+x.charCodeAt(0))>>>0;li.children[1].style.background=COLORS[h%COLORS.length];rows.set(p.id,li);$('rank').append(li)}
  li.className=(p.yo?'me ':'')+(k?'':'first ')+(k<(ST.premiados||1)?'win':'');li.style.transform=`translateY(${k*52}px)`;
  const[e,i,s,f,,b]=li.children;f.textContent=bandera(p.pais);f.title=p.pais?paisNombre(p.pais):'';e.textContent=k+1+'.º';if(i.dataset.p!==(p.mochila||'')||!i.firstChild){i.dataset.p=p.mochila||'';if(p.mochila){const m=new Image();m.src=thumb(p.mochila);m.alt=packOf(p.mochila).n;i.replaceChildren(m)}else i.textContent=[...p.nombre][0].toUpperCase()}s.textContent=p.nombre;b.textContent=p.pts});
 for(const[id,li]of rows)if(!seen.has(id)){li.remove();rows.delete(id)}
 $('rank').style.height=all.length*52+'px';$('mine').textContent=`Vas en ${all.findIndex(p=>p.yo)+1}.º lugar de ${all.length}`;
 $('champ').textContent=ST.campeon?`Campeón del mes pasado: ${ST.campeon.nombre} (${ST.campeon.pts})`:''}
/* ---------- anuncios y premio ---------- */
let tab='rank';
function news(){const l=ST.anuncios||[],w=ST.premiados||1,win=w==1?'Gana el 1.º lugar':`Ganan los primeros ${w} lugares`;
 $('prize').textContent=ST.premio?`Premio: ${ST.premio}. ${win}.`:`${win} al terminar el mes.`;$('prize2').textContent=ST.premio||'Todavía no se ha anunciado';$('wins').textContent=win+' al terminar el mes.';
 const top=l[0]?.id||0;if(tab=='anun'&&top)ls.set('menki-anuncio',top);const nuevos=l.filter(a=>a.id>+(ls.get('menki-anuncio')||0)).length;
 $('nuevo').textContent=nuevos||'';document.body.classList.toggle('hay',nuevos>0);
 $('news').replaceChildren(...(l.length?l.map(a=>{const li=document.createElement('li'),b=document.createElement('b'),p=document.createElement('p'),s=document.createElement('small');b.textContent=a.titulo;p.textContent=a.texto;s.textContent=new Date(a.cuando).toLocaleDateString('es',{day:'numeric',month:'long'});li.append(b,p,s);return li}):[Object.assign(document.createElement('li'),{textContent:'No hay anuncios por ahora.'})]))}
function setTab(t){tab=t;$('trank').setAttribute('aria-pressed',t=='rank');$('tanun').setAttribute('aria-pressed',t=='anun');$('prank').hidden=t!='rank';$('panun').hidden=t!='anun';if(me)news()}
$('trank').onclick=()=>setTab('rank');$('tanun').onclick=()=>setTab('anun');setTab('rank');
function log(){$('log').replaceChildren(...(ST.ultimas.length?ST.ultimas.slice(0,5).map(f=>`${f.nombre}: ${f.n>1?f.n+' x ':''}${FOODS[f.comida].n.toLowerCase()} (+${f.pts})`):['Todavía nadie le ha dado de comer.']).map(t=>{const li=document.createElement('li');li.textContent=t;return li}))}
function ui(){
 if(!me)return;const t=+ST.total,E=ST.etapas,n=E[stage+1],a=E[stage],m=mult();
 $('stage').textContent=`Etapa ${stage+1} de 5: ${STAGES[stage].n}`;
 $('xt').textContent=preview?'vista previa':n?`${Math.min(t,n)} / ${n}`:`${t}, al máximo`;$('xb').style.width=(preview||!n?100:clamp((t-a)/(n-a)*100,3,100))+'%';
 $('ht').textContent=m==3?'¡Muchísima! x3':m==2?'Normal x2':'Lleno x1';$('hb').style.width=S.hunger+'%';
 const k=me.bolsa.reduce((a,b)=>a+b,0);$('cap').textContent=k==1?'1 comida':k+' comidas';
 FOODS.forEach((f,i)=>{const b=$('f'+i);b.disabled=!me.bolsa[i];b.lastChild.textContent=me.bolsa[i];b.querySelector('small').textContent=i==5?'30 a 100 pts':`+${f.v*m} pts`});
 $('chest').disabled=me.cofre;$('chest').textContent=me.cofre?'Cofre abierto, vuelve mañana':'Abrir cofre diario';
 $('coins').textContent=me.monedas;$('user').textContent=me.nombre;
 $('plays').textContent=me.restantes?`Hoy te quedan ${me.restantes} ${me.restantes==1?'partida':'partidas'} con premio completo.`:`Modo relax: puedes seguir jugando y ganar hasta ${ST.relax} comidas por partida.`;
 for(const b of $('stages').querySelectorAll('button'))b.setAttribute('aria-pressed',b.dataset.i==stage);
 for(const b of $('fps').querySelectorAll('button'))b.setAttribute('aria-pressed',b.dataset.f==fps);
 $('adm').hidden=!me.admin;clock();rank();news();shopUi();log()}
const pad=x=>String(x).padStart(2,'0'),mmss=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return`${s/60|0}:${pad(s%60)}`};
function clock(){if(!me)return;const s=Math.max(0,(endAt-now())/1000|0);
 $('left').textContent=`${s/86400|0} d ${pad((s/3600|0)%24)}:${pad((s/60|0)%60)}:${pad(s%60)}`;
 $('next').textContent=me.bolsa.reduce((a,b)=>a+b,0)<20?`Comida gratis en ${mmss(freeAt-now())}`:'Gasta comida para recibir más gratis';
 for(const b of $('arts').children){const x=ARTS.find(q=>q.id==b.dataset.a),on=active(x.id);b.classList.toggle('on',on);b.disabled=on||me.monedas<x.c;b.lastChild.textContent=on?mmss(artEnd[x.id]-now()):x.c+' monedas'}}

/* ---------- alimentar, siempre de una en una ---------- */
async function give(i){
 if(!me||now()<coolAt||!me.bolsa[i])return;sel=i;const ms=eatMs();coolAt=now()+ms;
 const n=Math.min(me.bolsa[i],active('festin')?5:active('tenedor')?3:1),it={i,pts:'',name:me.nombre,side:0,n};
 if(P.sleep>.5)say('¡Lo despertaste con comida!');sleepT=0;queue.unshift(it);me.bolsa[i]-=n;ui();
 $('cool').animate?.([{width:'0%'},{width:'100%'}],{duration:ms});$('foods').classList.add('wait');setTimeout(()=>$('foods').classList.toggle('wait',now()<coolAt-20),ms);
 const r=await call('alimentar',{p_comida:i});
 if(!r)return void call('estado',{},true);
 it.pts=r.gano;if(i==5)say(`¡Comida ancestral! Te dio ${r.gano} puntos y ${r.monedas} monedas`);
 if(it.done)parts.push({k:'txt',s:`+${r.gano}`,x:70,y:mouthY()-60,vx:10,vy:-60,l:0,m:1.3,r:30})}
FOODS.forEach((f,i)=>$('f'+i).onclick=()=>give(i));
$('chest').onclick=async()=>{if(await call('abrir_cofre'))say('El cofre traía una pizza, un muslo y 10 monedas')};
$('arts').onclick=async e=>{const b=e.target.closest('[data-a]');if(!b||me.monedas<ARTS.find(q=>q.id==b.dataset.a).c)return;const x=ARTS.find(q=>q.id==b.dataset.a);if(await call('comprar',{p_arte:x.id}))say(`${x.n}: ${x.d.toLowerCase()}`)};
const pos=e=>{const b=cv.getBoundingClientRect();return[(e.clientX-b.left-W/2)/K,(e.clientY-b.top-H*.87)/K]};
cv.onpointermove=e=>{const[x,y]=pos(e);look={x,y,t:2.5}};
cv.onpointerdown=e=>{const[x,y]=pos(e);if(Math.abs(x)<190&&y>-480&&y<20&&!act){sleepT=0;start('love');puffOf('heart',x,y,3)}};

/* ---------- evolución: cada jugador ve todas, aunque no estuviera conectado ---------- */
const whoEvo=s=>ST.evos.find(e=>e.etapa==s)?.nombre;
function grow(){if(act||queue.length||waitEvo||preview||!ST)return;const s=stageOf(+ST.total);if(s>stage)start('evolve',{to:stage+1});else if(s<stage){stage=s;ui()}}
function evolved(){if(preview)return say(`Vista previa: ${STAGES[stage].n}`);const w=whoEvo(stage);say(`${w==me.nombre?'¡Lo lograste! Hiciste':w?`¡${w} hizo`:'¡El grupo hizo'} evolucionar a Menki: ${STAGES[stage].n}!`);call('visto',{p_etapa:stage},true)}
function missed(){const s=stageOf(+ST.total);stage=Math.min(me.visto,s);waitEvo=stage<s;$('evo').hidden=!waitEvo;if(!waitEvo)return;
 const l=[];for(let k=stage+1;k<=s;k++)l.push(`${whoEvo(k)||'El grupo'} lo llevó a la etapa ${STAGES[k].n}`);$('evot').textContent=l.join('. ')+'.'}
$('evob').onclick=()=>{waitEvo=false;$('evo').hidden=true;queue.length=0;act=null;sleepT=0};

/* ---------- pantallas ---------- */
function route(){view=['menki','juegos','ranking'].includes(location.hash.slice(1))?location.hash.slice(1):'menki';document.body.dataset.v=view;
 for(const a of document.querySelectorAll('nav a'))a.hash.slice(1)==view?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current');scrollTo(0,0)}
addEventListener('hashchange',route);route();

/* ---------- sesión ---------- */
{const s=$('pais'),g=navigator.language.split('-')[1]?.toUpperCase();s.add(new Option('Elige tu país',''));
 PAISES.forEach((l,k)=>{const o=document.createElement('optgroup');o.label=k?'Otros países':'Países de habla hispana y EE. UU.';o.append(...l.map(c=>[paisNombre(c),c]).sort((a,b)=>a[0].localeCompare(b[0],'es')).map(([n,c])=>new Option(n,c)));s.append(o)});
 if(PAISES.flat().includes(g))s.value=g}
let mode='new';
function setMode(m){mode=m;$('tnew').setAttribute('aria-pressed',m=='new');$('tin').setAttribute('aria-pressed',m=='in');$('send').textContent=m=='new'?'Crear cuenta y jugar':'Entrar';$('pass').autocomplete=m=='new'?'new-password':'current-password';$('paisl').hidden=m!='new';$('pais').required=m=='new';$('err').textContent=''}
$('tnew').onclick=()=>setMode('new');$('tin').onclick=()=>setMode('in');
$('mode').textContent=ONLINE?'Tu sesión queda guardada en este navegador. No olvides tu contraseña: nadie puede verla.':'Tu sesión queda guardada en este navegador. Versión de prueba: la cuenta solo existe en este dispositivo.';
$('lab').hidden=ONLINE;
function enter(){$('auth').hidden=true;$('app').hidden=false;missed();ui();fit();say('Toca una comida para dársela a Menki');if(!ls.get('menki-instalar')&&!installed())$('first').hidden=false;claimOld()}
function leave(){me=null;ST=null;token=null;lastFeed=0;queue.length=0;act=null;preview=false;ls.del('menki-token');ls.set('menki-tiene','1');if(cur)closeGame();setMode('in');$('app').hidden=true;$('auth').hidden=false}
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
let polled=0;const refresh=()=>{if(me&&!cur&&!document.hidden){polled=now();call('estado',{},true)}};
setInterval(()=>{if(document.hidden||!me||cur)return; // en segundo plano o jugando no se gasta batería ni datos
 clock();if(now()-polled>=back.every-50||freeAt<now()&&now()-polled>3000)refresh()},1000);
document.addEventListener('visibilitychange',refresh);addEventListener('online',refresh);
let pingT;back.live(()=>{clearTimeout(pingT);pingT=setTimeout(refresh,400+R()*600)});
let last=0,acc=0,slow=0;
function loop(n){requestAnimationFrame(loop);const d=Math.min((n-last)/1000,.1);last=n;
 if(cur){if(cur.g.dom){if(cur.on)stepGame(d);return}T+=d;if(cur.on)stepGame(d);const t=performance.now();if(cur)drawGame();tune(performance.now()-t);return}
 if(view!='menki'||!me)return;
 shop(n);
 if(active('cinta')||active('festin')){if(now()>=coolAt&&!waitEvo){const i=me.bolsa[sel]?sel:me.bolsa.findIndex(x=>x>0);if(i>=0)give(i)}}
 acc+=d;if(acc<.95/fps)return;const dt=Math.min(acc,.12);acc=0;step(dt);const t=performance.now();draw();tune(performance.now()-t)}
/* Si el equipo dibuja lento de forma sostenida, baja la resolución del canvas. */
function tune(ms){slow=clamp(slow+(ms>13?1:-1),0,40);if(slow==40&&maxDPR>1){slow=0;maxDPR=maxDPR>1.5?1.5:1;fit();fitGame()}}
boot();requestAnimationFrame(loop);
