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
 const KEY='menki-demo-3',ETAPAS=[0,80,220,600,1500],PLAYS=20,RELAX=3,GRATIS=15,VAL=[1,2,3,5,20,0],COIN=[1,1,2,3,8,15];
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
 function eat(name,id,i,n){let h=hunger(),g=0;for(let k=0;k<n;k++){g+=i==5?30+(R()*71|0):VAL[i]*(h>70?3:h>30?2:1);h=Math.max(0,h-1-(i==5?28:VAL[i])/4)}
  D.hunger=h;D.hAt=Date.now();return g}
 function score(name,id,i,n,g){ETAPAS.forEach((x,k)=>{if(k&&total()>=x&&!D.evos[k])D.evos[k]=name});D.feeds.unshift({id:++D.fid,nombre:name,comida:i,n,pts:g,uid:id});D.feeds.length=Math.min(D.feeds.length,12)}
 function friend(i=Math.min(pick(),3)){const f=D.fr[R()*D.fr.length|0],g=eat(f[0],0,i,1);f[1]+=g;score(f[0],'',i,1,g)}
 function state(id){const u=D.users[id],t=Date.now();
  if(u.day!=today()){u.day=today();u.plays=0}
  if(sum(u.bag)>=20)u.freeAt=t;else{let k=Math.floor((t-u.freeAt)/1000/GRATIS);if(k>0){u.freeAt+=k*GRATIS*1000;for(k=Math.min(k,20-sum(u.bag));k-->0;)u.bag[pick()]++;put()}}
  if(t>friendAt){if(friendAt){friend();put()}friendAt=t+6000+R()*7000}
  const n=new Date(),arte={};for(const k in u.art)if(u.art[k]>t)arte[k]=Math.ceil((u.art[k]-t)/1000);
  return{yo:{nombre:u.name,bolsa:[...u.bag],monedas:u.coins,visto:u.seen,cofre:u.chest==today(),mochilas:u.packs||[],mochila:u.pack||'',admin:false,restantes:Math.max(0,PLAYS-u.plays),gratis_en:Math.max(1,Math.ceil(GRATIS-(t-u.freeAt)/1000)),arte},
   hambre:hunger(),etapas:ETAPAS,relax:RELAX,premio:'Una pizza familiar',premiados:1,anuncios:[{id:1,titulo:'¡Bienvenidos!',texto:'Aquí saldrán los anuncios del grupo.',cuando:new Date().toISOString()}],total:total(),fin:(new Date(n.getFullYear(),n.getMonth()+1,1)-n)/1000|0,evos:Object.entries(D.evos).map(([e,nombre])=>({etapa:+e,nombre})),
   ranking:[...Object.entries(D.users).map(([k,x])=>({id:k,nombre:x.name,pais:x.pais,mochila:x.pack||'',pts:x.pts,yo:k==id})),...D.fr.map(([nombre,pts])=>({id:'s_'+nombre,nombre,pais:{Luna:'MX',Dani:'CO',Leo:'AR',Sofi:'PE',Nico:'CL',Vale:'ES',Iker:'GT'}[nombre],pts,yo:false}))].sort((a,b)=>b.pts-a.pts),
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
  jugar(id){const u=D.users[id];state(id);const tope=u.plays++<PLAYS?60:RELAX,partida=++D.fid+'-'+Date.now(),lote=Array.from({length:60},()=>pick());D.games={[partida]:{lote,tope}};return{...state(id),partida,lote,tope}},
  cobrar(id,a){const g=D.games[a.p_partida],u=D.users[id];if(!g)return{error:'Esa partida ya se cobró.'};delete D.games[a.p_partida];const t=[...new Set(a.p_tomadas)].slice(0,g.tope);for(const k of t)u.bag[g.lote[k]]++;const extra=t.length/5|0;u.coins+=extra;return{...state(id),cobradas:t.length,extra}},
  abrir_cofre(id){const u=D.users[id];if(u.chest==today())return{error:'Ya abriste el cofre de hoy.'};u.chest=today();u.bag[2]++;u.bag[3]++;u.coins+=10;return state(id)},
  comprar(id,a){const u=D.users[id],x=ARTS.find(q=>q.id==a.p_arte);if(!x)return{error:'Ese artefacto no existe.'};if(on(u,x.id))return{error:'Ese artefacto ya está activo.'};if(u.coins<x.c)return{error:'Te faltan monedas: dale de comer a Menki para ganar más.'};u.coins-=x.c;u.art[x.id]=Date.now()+x.t*1000;return state(id)},
  comprar_mochila(id,a){const u=D.users[id],p=PACKS.find(q=>q.id==a.p_mochila);u.packs=u.packs||[];if(!p||u.packs.includes(p.id))return{error:'Ya tienes esa mochila.'};if(u.coins<p.c)return{error:'Te faltan monedas para esa mochila.'};u.coins-=p.c;u.packs.push(p.id);u.pack=p.id;return state(id)},
  usar_mochila(id,a){const u=D.users[id];if(a.p_mochila&&!(u.packs||[]).includes(a.p_mochila))return{error:'Todavía no tienes esa mochila.'};u.pack=a.p_mochila;return state(id)},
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
