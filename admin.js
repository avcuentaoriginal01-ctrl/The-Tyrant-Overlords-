/* Panel de administración. Los permisos no dependen de esta página: el servidor revisa en cada acción que la cuenta sea admin. */
{
const $=i=>document.getElementById(i);let D=null,token=null,quien=null,mt;
try{token=localStorage.getItem('menki-token')}catch{}
const msg=t=>{$('msg').textContent=t;clearTimeout(mt);mt=setTimeout(()=>$('msg').textContent='',4500)};
async function rpc(fn,a){const h={'Content-Type':'application/json',apikey:SUPABASE_KEY};if(SUPABASE_KEY.startsWith('ey'))h.Authorization='Bearer '+SUPABASE_KEY;
 const r=await fetch(`${SUPABASE_URL}/rest/v1/rpc/${fn}`,{method:'POST',headers:h,body:JSON.stringify(a)});if(r.status==404)throw Error('Falta ejecutar 02-administracion.sql en Supabase.');if(!r.ok)throw Error('El servidor no respondió bien. Inténtalo otra vez.');return r.json()}
async function act(fn,a,ok){try{const r=await rpc(fn,{p_token:token,...a});if(r.error){msg(r.error);if(r.sesion===false)gate();return false}D=r;draw();if(ok)msg(ok);return true}
 catch(e){msg(e instanceof TypeError?'Sin conexión. Revisa tu internet.':e.message);return false}}
const gate=()=>{D=null;$('panel').hidden=true;$('out').hidden=true;$('login').hidden=false};
const mk=(t,x,c)=>{const e=document.createElement(t);if(x!=null)e.textContent=x;if(c)e.className=c;return e};
const pais=c=>{try{return new Intl.DisplayNames('es',{type:'region'}).of(c)}catch{return c}};
/* lo que se está escribiendo no se toca hasta guardarlo, aunque la página se actualice sola */
const sucio=new Set(),ETA=i=>/^e\d+$/.test(i),PRE=i=>i=='premio'||i=='premiados';
const set=(i,v)=>{if(document.activeElement!==$(i)&&!sucio.has(i))$(i).value=v},barra=()=>$('barra').hidden=!sucio.size,limpia=f=>{for(const i of[...sucio])if(f(i))sucio.delete(i);barra()};
addEventListener('input',e=>{const i=e.target.id;if(ETA(i)||PRE(i)){sucio.add(i);barra();if(ETA(i))marcaMal()}});
function marcaMal(){let a=0,mal=null;for(const i of campos()){const e=$('e'+i),v=+e.value,m=!(v>a);e.classList.toggle('mal',m);if(m&&!mal)mal=e;a=Math.max(a,v)}return mal}
/* qué casillas usa la base: 20 etapas (13-fases-y-mascotas.sql), 11 (10-ciel.sql) o las 10 de antes */
const campos=()=>({20:D.etapas.slice(1).map((_,i)=>i+1),11:[1,2,3,4,6,7,10,12,14,17]})[D.etapas.length]||[1,2,3,4,6,10,12,14,17];
function draw(){
 $('login').hidden=true;$('panel').hidden=false;$('out').hidden=false;
 set('premio',D.premio);set('premiados',D.premiados);{const u=campos();for(let i=1;i<20;i++){const e=$('e'+i),k=u.indexOf(i);e.disabled=k<0;e.parentNode.hidden=k<0;if(k>=0)set('e'+i,D.etapas[k+1])}}
 evento();extras();nuevo20();
 $('avance').textContent=`El grupo lleva ${D.total} puntos este mes y Menki está en la etapa ${D.etapa+1} de ${D.etapas.length}.`;
 $('anuncios').replaceChildren(...(D.anuncios.length?D.anuncios.map(a=>{const li=mk('li'),d=mk('div'),b=mk('button','Quitar');b.type='button';d.append(mk('b',a.titulo),mk('p',a.texto),mk('p',new Date(a.cuando).toLocaleDateString('es',{day:'numeric',month:'long'}),'note'));b.onclick=()=>act('admin_quitar_anuncio',{p_id:a.id},'Anuncio quitado');li.append(d,b);return li}):[mk('li','No hay anuncios.')]));
 list()}
/* fecha en la hora de este equipo, como la pide el campo */
const local=d=>new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,16);let evK=null,edita=null;const MES=Object.fromEntries([...$('evjefe').options].map(o=>[o.value,o.textContent.split(',')[0]])),nomJ=j=>MES[j]||MESN[j]||DIARIOS[j]||j;
function evento(){const e=D.evento,k=JSON.stringify(e||null);$('fevento').hidden=!('evento'in D);$('evquitar').hidden=!e||e.ganado;$('evestado').textContent=!e?'Todavía no has elegido el monstruo de este mes.':e.ganado?'Ya lo vencieron. Si guardas otro, será un evento nuevo.':`${nomJ(e.jefe)} ${new Date(e.desde)>new Date()?'llega':'está abierto desde'} el ${new Date(e.desde).toLocaleString('es',{day:'numeric',month:'long',hour:'numeric',minute:'2-digit'})}.`;
 if(evK===k||edita)return;evK=k;const u=new Date();$('evjefe').value=e?.jefe||'risas';$('evdesde').value=local(e?new Date(e.desde):new Date(u.getFullYear(),u.getMonth()+1,0,20,0))}
/* lo que llegó con 14-gran-final.sql; si todavía no se ejecuta, estas partes no se muestran */
const MESN={hidra:'Hidra',cerbero:'Cerbero',zorra:'Kitsune',fenixo:'Fénix Oscuro',camazotz:'Camazotz'},NUEVOS={gargola:'Gárgola',espanta:'Espantapájaros',chupa:'Chupacabras',oni:'Oni',slime:'Rey Gelatina'};
const COMIDAS=['Manzana','Bollo','Pizza','Muslo','Pastel','Ancestral','Helado','Taco','Sushi','Ramen','Fruta dragón','Carne asada','Galleta'],DIARIOS={minotauro:'Minotauro',franken:'Frankenstein',jinete:'Jinete sin Cabeza',ciclope:'Cíclope',llorona:'La Llorona',baba:'Baba Yagá',momia:'Rey Momia',yeti:'Yeti',lobo:'Hombre Lobo',reina:'Reina de Corazones',...NUEVOS},VISITAS={mercader:'Mercader viajero',chef:'Chef fantasma',estrellas:'Lluvia de estrellas',gato:'Gato de la suerte',hada:'Hada de las semillas',dragon:'Dragón dorado'},TIPOS={mascota:'Mascotas',color:'Colores de Menki',cabeza:'Cabeza',cara:'Cara',cuello:'Cuello',cuerpo:'Cuerpo',espalda:'Espalda',mochila:'Mochilas',marco:'Marcos'};
const op=(v,t)=>{const o=mk('option',t);o.value=v;return o},ant={};
/* solo se repinta si llegó algo distinto y nadie lo está cambiando */
const nuevo=(k,v,f)=>{v=JSON.stringify(v);if(ant[k]===v||f&&$(f).contains(document.activeElement))return false;ant[k]=v;return true};
const casillas=(id,todo,si)=>$(id).replaceChildren(...Object.entries(todo).map(([k,n])=>{const l=mk('label',null,'check'),i=mk('input');i.type='checkbox';i.value=k;i.checked=si.includes(k);l.append(i,' '+n);return l})),marcadas=id=>[...$(id).querySelectorAll('input:checked')].map(i=>i.value);
function extras(){$('factivos').hidden=!D.activos||!!D.calendario;$('fregalo').hidden=!D.cosas;$('fvisitas').hidden=!D.visitas;
 if(D.activos&&nuevo('act',D.activos))casillas('diarios',DIARIOS,D.activos);
 if(D.cosas){const g=D.jugadores.map(j=>[j.id,j.nombre]).sort((a,b)=>a[1].localeCompare(b[1]));if(nuevo('para',g,'rpara')){const v=$('rpara').value;$('rpara').replaceChildren(op('','Todos los jugadores'),...g.map(x=>op(...x)));$('rpara').value=g.some(x=>x[0]==v)?v:''}
  if(nuevo('cosas',D.cosas,'rcosa')){const v=$('rcosa').value,G=new Map,gr=(n,l)=>{const o=mk('optgroup');o.label=n;o.append(...l);return o};for(const[id,t,n]of D.cosas){if(!G.has(t))G.set(t,[]);G.get(t).push(op(id,n))}
   $('rcosa').replaceChildren(op('monedas','Monedas'),gr('Comida',COMIDAS.map((n,i)=>op('comida:'+i,n))),...[...G].map(([t,l])=>gr(TIPOS[t]||t,l)));$('rcosa').value=v||'monedas';cuantas()}}
 if(D.visitas){if(nuevo('vis',D.visitas)){$('vhoras').value=D.visitas.horas.join(', ');casillas('vquien',VISITAS,D.visitas.quien);$('vya').replaceChildren(op('','No, que lleguen solos'),...Object.entries(VISITAS).map(x=>op(...x)))}
  $('vestado').textContent=D.visita?`Ahora mismo está de visita: ${VISITAS[D.visita]||D.visita}.`:'Ahora mismo no hay nadie de visita.'}}
function cuantas(){const v=$('rcosa').value,c=v.startsWith('comida:'),m=v=='monedas';$('rnl').hidden=!c&&!m;$('rn').max=c?100:100000;if(!m&&!c)$('rn').value=1;else if(c&&+$('rn').value>100)$('rn').value=5}
$('rcosa').onchange=cuantas;
function list(){const q=$('buscar').value.trim().toLowerCase(),l=D.jugadores.filter(j=>j.nombre.toLowerCase().includes(q)&&(!$('inactivos').checked||j.dias>=7));
 $('cuantas').textContent=`(${D.jugadores.length})`;
 $('lista').replaceChildren(...(l.length?l.map(j=>{const li=mk('li'),d=mk('div');d.append(mk('b',j.nombre+(j.admin?' (administración)':'')),mk('p',`${pais(j.pais)}. ${j.dias<1?'Entró hoy':j.dias==1?'Entró hace 1 día':`Entró hace ${j.dias} días`}`,j.dias>=7?'old':'note'));li.append(d,mk('strong',j.pts+' pts'));
  if(j.foto){const f=mk('button','Quitar foto');f.type='button';f.onclick=()=>act('admin_quitar_foto',{p_id:j.id},`Se quitó la foto de ${j.nombre}`);li.append(f)}
  if(!j.admin){const b=mk('button','Eliminar');b.type='button';b.onclick=()=>{quien=j;$('quien').textContent=`Se borrará a ${j.nombre} con sus ${j.pts} puntos, que también se restan del crecimiento de Menki. No se puede deshacer.`;$('seguro').showModal()};li.append(b)}return li}):[mk('li','Ninguna cuenta coincide.')]))}
$('buscar').oninput=$('inactivos').onchange=list;$('no').onclick=()=>$('seguro').close();
$('si').onclick=()=>{$('seguro').close();act('admin_eliminar',{p_id:quien.id},`Se eliminó la cuenta de ${quien.nombre}`)};
const on=(id,f)=>$(id).onsubmit=async e=>{e.preventDefault();const b=e.submitter||$(id).querySelector('.main');if(b)b.disabled=true;await f();if(b)b.disabled=false};
const guardaPremio=async()=>{const v=[$('premio').value,$('premiados').value];if(!await act('admin_premio',{p_premio:v[0],p_premiados:+v[1]},'Premio guardado'))return false;if($('premio').value==v[0]&&$('premiados').value==v[1])limpia(PRE);return true};on('fpremio',guardaPremio);
const guardaEtapas=async()=>{const m=marcaMal();if(m){m.focus();msg('Cada etapa debe pedir más puntos que la anterior.');return false}const v=campos().map(i=>+$('e'+i).value);if(!await act('admin_etapas',{p_etapas:v},'Puntos guardados'))return false;if(campos().every((i,k)=>+$('e'+i).value==v[k]))limpia(ETA);return true};on('fetapas',guardaEtapas);
$('todo').onclick=async()=>{const b=$('todo'),s=[...sucio];b.disabled=true;let ok=true;if(s.some(PRE))ok=($('fpremio').reportValidity()&&await guardaPremio())&&ok;if(ok&&s.some(ETA))ok=($('fetapas').reportValidity()&&await guardaEtapas())&&ok;if(ok&&s.includes('cal'))ok=await guardaCal();if(ok)msg('Todo quedó guardado');b.disabled=false};
$('nada').onclick=()=>{sucio.clear();ant.cal=0;document.activeElement?.blur();draw();marcaMal();barra()};
addEventListener('beforeunload',e=>{if(sucio.size)e.preventDefault()});
on('fanuncio',async()=>{if(await act('admin_anunciar',{p_titulo:$('titulo').value,p_texto:$('texto').value},'Anuncio enviado'))$('titulo').value=$('texto').value=''});
on('fevento',()=>DIARIOS[$('evjefe').value]?msg('Ese monstruo es diario: márcalo en el calendario de abajo.'):act('admin_evento',{p_jefe:$('evjefe').value,p_desde:new Date($('evdesde').value).toISOString(),...(D.eventos&&{p_dif:+$('evdif').value,...(edita&&{p_id:edita})})},D.sobres?'Monstruo guardado. Ya sale en Eventos':'Monstruo guardado').then(ok=>{if(ok){edita=null;evK=null;draw()}}));
on('factivos',async()=>{const l=marcadas('diarios');if(l.length<2)return msg('Marca al menos 2 monstruos.');if(await act('admin_activos',{p_activos:l},'Monstruos guardados'))ant.act=0});
on('fregalo',()=>{const p=$('rpara'),q=$('rcosa'),c=q.selectedOptions[0].textContent,n=+$('rn').value,a=q.value=='monedas'?n+' monedas':q.value.startsWith('comida:')?n+' de '+c:c;return act('admin_regalar',{p_para:p.value||null,p_cosa:q.value,p_n:n},`Regalaste ${a} a ${p.value?p.selectedOptions[0].textContent:'todos'}`)});
on('fvisitas',async()=>{const h=[...new Set($('vhoras').value.split(/[^0-9]+/).filter(Boolean).map(Number))].sort((a,b)=>a-b),l=marcadas('vquien');if(!h.length||h.some(x=>x>21)||h.length>6)return msg('Escribe de 1 a 6 horarios, con números de 0 a 21.');if(!l.length)return msg('Marca al menos un visitante.');const y=$('vya').value;if(await act('admin_visitas',{p_horas:h,p_quien:l,p_ya:y||null},y?`${VISITAS[y]} ya llegó`:'Visitantes guardados'))$('vya').value=''});
$('evquitar').onclick=()=>act('admin_quitar_evento',{},'Evento quitado');
/* ---------- lo que llegó con 20-todo-en-uno.sql: cola de monstruos, calendario, dificultad, Probar y chat ---------- */
const probar=(j,d)=>open('index.html#probar='+j+(d?'.'+d:''),'menki-probar'),DIAS=['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'],fecha=d=>new Date(d).toLocaleString('es',{day:'numeric',month:'long',hour:'numeric',minute:'2-digit'});
const botP=(j,d)=>{const b=mk('button','Probar','pr');b.type='button';b.onclick=()=>probar(j,d());return b};
function nuevo20(){const si=!!D.calendario;$('fcal').hidden=$('fchat').hidden=!si;$('cola').hidden=!D.eventos;$('evdifl').hidden=$('evprobar').hidden=!si;if(!si)return;
 if(!$('evjefe').querySelector('[value=minotauro]')){const g=mk('optgroup');g.label='También los de cada día';g.append(...Object.entries(DIARIOS).map(x=>op(...x)));$('evjefe').append(...Object.entries(MESN).map(x=>op(...x)),g);if(D.evento){$('evjefe').value=D.evento.jefe;const x=(D.eventos||[]).find(x=>x.jefe==D.evento.jefe);if(x)$('evdif').value=x.dif}}
 pinDif();
 if(nuevo('cola',D.eventos))$('evlista').replaceChildren(...(D.eventos.length?D.eventos.map(e=>{const li=mk('li'),d=mk('div'),b=mk('button','Cambiar','pr'),q=mk('button','Quitar');b.type=q.type='button';d.append(mk('b',nomJ(e.jefe)),mk('p',(new Date(e.desde)>new Date()?'Llega el ':'Abierto desde el ')+fecha(e.desde)+'. Dificultad '+e.dif,'note'));b.onclick=()=>{edita=e.id;$('evjefe').value=e.jefe;$('evdesde').value=local(new Date(e.desde));$('evdif').value=e.dif;pinDif();$('fevento').scrollIntoView({behavior:'smooth'})};q.onclick=()=>act('admin_quitar_evento',{p_id:e.id},'Evento quitado');li.append(d,b,q);return li}):[mk('li','No hay ninguno programado.')]));
 if(!sucio.has('cal')&&nuevo('cal',D.calendario,'semana'))pinSem(D.calendario);
 if(nuevo('dif',D.dificultades,'difs')){const t=Object.entries(DIARIOS);$('difs').replaceChildren(...t.map(([j,n])=>{const li=mk('li'),l=mk('label'),s=mk('span',n),v=mk('b'),r=mk('input');r.type='range';r.min=1;r.max=100;r.value=D.dificultades?.[j]??50;v.textContent=r.value;r.oninput=()=>v.textContent=r.value;r.onchange=()=>act('admin_dificultad',{p_jefe:j,p_dif:+r.value},n+': dificultad '+r.value);l.append(s,v,r);li.append(l,botP(j,()=>r.value));return li}))}
 if(!chatP){chatP=1;pideChat()}
 $('fsobre').hidden=!D.sobres?.length;if(D.sobres&&nuevo('sobres',D.sobres))$('sobl').replaceChildren(...D.sobres.map(s=>{const li=mk('li'),d=mk('div'),b=mk('button',s.listo?'Marcar sin entregar':'Ya lo entregué','pr');b.type='button';const mes=new Date(+s.mes.slice(0,4),+s.mes.slice(5)-1,15).toLocaleDateString('es',{month:'long',year:'numeric'});d.append(mk('b',`${s.nombre}, ${mes}`),mk('p',s.tipo?`Pide: ${s.tipo}. ${s.listo?'Entregado.':'Pendiente.'}`:'Todavía no escribe lo que quiere.','note'));if(s.texto)d.append(mk('p',s.texto,'txs'));b.hidden=!s.tipo;b.onclick=()=>act('admin_sobre',{p_mes:s.mes,p_listo:!s.listo},s.listo?'Quedó pendiente':'Marcado como entregado');li.append(d,b);return li}))}
function pinSem(c){$('semana').replaceChildren(...DIAS.map((n,i)=>{const f=mk('fieldset'),m=mk('div',null,'marcas');const h=(new Date().getDay()+6)%7;f.append(mk('legend',n+(i==h?' (hoy)':i==(h+1)%7?' (mañana)':'')),m);m.id='dia'+(i+1);setTimeout(()=>casillas(m.id,DIARIOS,c[i+1]||[]));return f}))}
const pinDif=()=>$('evdifn').textContent=$('evdif').value;$('evdif').oninput=pinDif;$('evprobar').onclick=()=>probar($('evjefe').value,$('evdif').value);
/* semana sugerida: los 15 monstruos repartidos, tres por día y sin repetir días seguidos */
$('calsug').onclick=()=>{const l=Object.keys(DIARIOS),c={};for(let i=0;i<7;i++)c[i+1]=[0,1,2].map(k=>l[(i*3+k*7)%l.length]);pinSem(c);sucio.add('cal');barra();msg('Semana sugerida lista. Toca Guardar calendario.')};
$('semana').onchange=()=>{sucio.add('cal');barra()};
const guardaCal=async()=>{const c={};for(let i=1;i<8;i++){c[i]=marcadas('dia'+i);if(c[i].length<2||c[i].length>6){msg(DIAS[i-1]+': marca de 2 a 6 monstruos.');return false}}sucio.delete('cal');ant.cal=0;const ok=await act('admin_calendario',{p_semana:c},'Calendario guardado. Ya se ve en Eventos');if(!ok)sucio.add('cal');barra();return ok};on('fcal',guardaCal);
let chatP=0;async function pideChat(fn='chat_ver',a={}){try{const r=await rpc(fn,{p_token:token,...a});if(r.error)return msg(r.error);$('chatx').hidden=!r.chat.length;$('chatl').replaceChildren(...(r.chat.length?r.chat.map(m=>{const li=mk('li'),d=mk('div'),b=mk('button','Borrar');b.type='button';d.append(mk('b',m.nombre),mk('p',m.texto));b.onclick=()=>{b.disabled=true;pideChat('admin_chat_borrar',{p_id:m.id})};li.append(d,b);return li}):[mk('li','No hay mensajes.')]))}catch{}}
$('chatx').onclick=()=>$('segchat').showModal();$('chno').onclick=()=>$('segchat').close();$('chsi').onclick=()=>{$('segchat').close();pideChat('admin_chat_borrar',{p_id:null})};
setInterval(()=>{if(D?.calendario&&!document.hidden)pideChat()},30000);
on('login',async()=>{try{const r=await rpc('entrar',{p_nombre:$('nick').value,p_clave:$('pass').value});if(r.error)return msg(r.error);token=r.token;$('pass').value='';if(await act('admin_estado'))try{localStorage.setItem('menki-token',token)}catch{}}catch(e){msg(e instanceof TypeError?'Sin conexión. Revisa tu internet.':e.message)}});
$('out').onclick=()=>{token=null;gate()}; // sale del panel; la sesión del juego sigue abierta
if(!SUPABASE_URL)msg('Falta configurar Supabase en js/config.js.');else if(token)act('admin_estado');else gate();
setInterval(()=>{if(D&&!document.hidden&&!$('seguro').open)act('admin_estado')},30000);
}
