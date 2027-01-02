/* Panel de administración. Los permisos no dependen de esta página: el servidor revisa en cada acción que la cuenta sea admin. */
{
const $=i=>document.getElementById(i);let D=null,token=null,quien=null,mt;
try{token=localStorage.getItem('menki-token')}catch{}
const msg=t=>{$('msg').textContent=t;clearTimeout(mt);mt=setTimeout(()=>$('msg').textContent='',4500)};
async function rpc(fn,a){const h={'Content-Type':'application/json',apikey:SUPABASE_KEY};if(SUPABASE_KEY.startsWith('ey'))h.Authorization='Bearer '+SUPABASE_KEY;
 const r=await fetch(`${SUPABASE_URL}/rest/v1/rpc/${fn}`,{method:'POST',headers:h,body:JSON.stringify(a)});if(r.status==404)throw Error('Falta ejecutar 02-administracion.sql en Supabase.');if(!r.ok)throw Error('El servidor no respondió bien. Inténtalo otra vez.');return r.json()}
async function act(fn,a,ok){try{const r=await rpc(fn,{p_token:token,...a});if(r.error){msg(r.error);if(r.sesion===false)gate();return false}D=r;draw();if(ok)msg(ok);return true}
 catch(e){msg(e instanceof TypeError?'Sin conexión. Revisa tu internet.':e.message);return false}}
const gate=()=>{D=null;for(const k in ant)delete ant[k];$('panel').hidden=true;$('out').hidden=true;$('login').hidden=false};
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
 evento();extras();nuevo20();agenda30();resumen();
 $('avance').textContent=`El grupo lleva ${D.total} puntos este mes y Menki está en la etapa ${D.etapa+1} de ${D.etapas.length}.`;
 $('anuncios').replaceChildren(...(D.anuncios.length?D.anuncios.map(a=>{const li=mk('li'),d=mk('div'),b=mk('button','Quitar');b.type='button';d.append(mk('b',a.titulo),mk('p',a.texto),mk('p',new Date(a.cuando).toLocaleDateString('es',{day:'numeric',month:'long'}),'note'));b.onclick=()=>act('admin_quitar_anuncio',{p_id:a.id},'Anuncio quitado');li.append(d,b);return li}):[mk('li','No hay anuncios.')]));
 list()}
/* fecha en la hora de este equipo, como la pide el campo */
const local=d=>new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,16);let evK=null,edita=null;const MES=Object.fromEntries([...$('evjefe').options].map(o=>[o.value,o.textContent.split(',')[0]])),nomJ=j=>MES[j]||MESN[j]||DIARIOS[j]||DIVINO[j]||j;
function evento(){const e=D.evento,k=JSON.stringify(e||null);$('fevento').hidden=!('evento'in D);$('evquitar').hidden=!e||!!D.eventos;$('evestado').textContent=!e?'Todavía no has elegido el monstruo de este mes.':e.ganado?'Ya lo vencieron. Si guardas otro, será un evento nuevo.':`${nomJ(e.jefe)} ${new Date(e.desde)>new Date()?'llega':'está abierto desde'} el ${new Date(e.desde).toLocaleString('es',{day:'numeric',month:'long',hour:'numeric',minute:'2-digit'})}.`;
 if(evK===k||edita)return;evK=k;const u=new Date();$('evjefe').value=e?.jefe||'risas';$('evdesde').value=local(e?new Date(e.desde):new Date(u.getFullYear(),u.getMonth()+1,0,20,0))}
/* lo que llegó con 14-gran-final.sql; si todavía no se ejecuta, estas partes no se muestran */
const MESN={hidra:'Hidra',cerbero:'Cerbero',zorra:'Kitsune',fenixo:'Fénix Oscuro',camazotz:'Camazotz'},NUEVOS={gargola:'Gárgola',espanta:'Espantapájaros',chupa:'Chupacabras',oni:'Oni',slime:'Rey Gelatina'};
const COMIDAS=['Manzana','Bollo','Pizza','Muslo','Pastel','Ancestral','Helado','Taco','Sushi','Ramen','Fruta dragón','Carne asada','Galleta','Mole','Fruta estelar','Banquete divino'],DIARIOS={minotauro:'Minotauro',franken:'Frankenstein',jinete:'Jinete sin Cabeza',ciclope:'Cíclope',llorona:'La Llorona',baba:'Baba Yagá',momia:'Rey Momia',yeti:'Yeti',lobo:'Hombre Lobo',reina:'Reina de Corazones',...NUEVOS},VISITAS={mercader:'Mercader viajero',chef:'Chef fantasma',estrellas:'Lluvia de estrellas',gato:'Gato de la suerte',hada:'Hada de las semillas',dragon:'Dragón dorado'},TIPOS={mascota:'Mascotas',color:'Colores de Menki',cabeza:'Cabeza',cara:'Cara',cuello:'Cuello',cuerpo:'Cuerpo',espalda:'Espalda',mochila:'Mochilas',marco:'Marcos'};
const op=(v,t)=>{const o=mk('option',t);o.value=v;return o},ant={};
/* solo se repinta si llegó algo distinto y nadie lo está cambiando */
const nuevo=(k,v,f)=>{v=JSON.stringify(v);if(ant[k]===v||f&&$(f).contains(document.activeElement))return false;ant[k]=v;return true};
const casillas=(id,todo,si)=>$(id).replaceChildren(...Object.entries(todo).map(([k,n])=>{const l=mk('label',null,'check'),i=mk('input');i.type='checkbox';i.value=k;i.checked=si.includes(k);l.append(i,' '+n);return l})),marcadas=id=>[...$(id).querySelectorAll('input:checked')].map(i=>i.value);
function extras(){$('factivos').hidden=!D.activos||!!D.calendario;$('fregalo').hidden=!D.cosas;$('fvisitas').hidden=!D.visitas;
 if(D.activos&&nuevo('act',D.activos))casillas('diarios',DIARIOS,D.activos);
 if(D.cosas){const g=D.jugadores.map(j=>[j.id,j.nombre]).sort((a,b)=>a[1].localeCompare(b[1]));if(nuevo('para',g,'rpara')){const v=$('rpara').value;$('rpara').replaceChildren(op('','Todos los jugadores'),...g.map(x=>op(...x)));$('rpara').value=g.some(x=>x[0]==v)?v:''}
  if(nuevo('cosas',D.cosas,'rcosa')){const v=$('rcosa').value,G=new Map,gr=(n,l)=>{const o=mk('optgroup');o.label=n;o.append(...l);return o};for(const[id,t,n]of D.cosas){if(!G.has(t))G.set(t,[]);G.get(t).push(op(id,n))}
   $('rcosa').replaceChildren(op('monedas','Monedas'),gr('Comida',COMIDAS.map((n,i)=>op('comida:'+i,n))),...[...G].map(([t,l])=>gr(TIPOS[t]||t,l)));$('rcosa').value=v||'monedas';cuantas()}}
 if(D.visitas){if(nuevo('vis',D.visitas)){$('vhoras').value=D.visitas.horas.join(', ');$('vazar').checked=D.visitas.azar!==false;casillas('vquien',VISITAS,D.visitas.quien);if(!$('vya').children.length)$('vya').append(...Object.entries(VISITAS).map(x=>op(...x)))}
  $('vestado').textContent=D.visita?`Ahora mismo está de visita: ${VISITAS[D.visita]||D.visita}.`:'Ahora mismo no hay nadie de visita.';semanaV()}}
function cuantas(){const v=$('rcosa').value,c=v.startsWith('comida:'),m=v=='monedas';$('rnl').hidden=!c&&!m;$('rn').max=c?100:100000;if(!m&&!c)$('rn').value=1;else if(c&&+$('rn').value>100)$('rn').value=5}
$('rcosa').onchange=cuantas;
function list(){const q=$('buscar').value.trim().toLowerCase(),l=D.jugadores.filter(j=>j.nombre.toLowerCase().includes(q)&&(!$('inactivos').checked||j.dias>=7));
 $('cuantas').textContent=`(${D.jugadores.length})`;if(!nuevo('lista',l))return;
 $('lista').replaceChildren(...(l.length?l.map(j=>{const li=mk('li'),d=mk('div');d.append(mk('b',j.nombre+(j.admin?' (administración)':'')),mk('p',`${pais(j.pais)}. ${j.dias<1?'Entró hoy':j.dias==1?'Entró hace 1 día':`Entró hace ${j.dias} días`}`,j.dias>=7?'old':'note'));li.append(d,mk('strong',j.pts+' pts'));
  const o=mk('details',null,'ops');o.append(mk('summary','Opciones'));if(j.foto){const f=mk('button','Quitar foto');f.type='button';f.onclick=()=>act('admin_quitar_foto',{p_id:j.id},`Se quitó la foto de ${j.nombre}`);o.append(f)}
  if(!j.admin){const b=mk('button','Eliminar');b.type='button';b.onclick=()=>{quien=j;$('quien').textContent=`Se borrará a ${j.nombre} con sus ${j.pts} puntos, que también se restan del crecimiento de Menki. No se puede deshacer.`;$('seguro').showModal()};o.append(b)}if(o.children.length>1)li.append(o);return li}):[mk('li','Ninguna cuenta coincide.')]))}
$('buscar').oninput=$('inactivos').onchange=list;$('no').onclick=()=>$('seguro').close();
$('si').onclick=()=>{$('seguro').close();act('admin_eliminar',{p_id:quien.id},`Se eliminó la cuenta de ${quien.nombre}`)};
const on=(id,f)=>$(id).onsubmit=async e=>{e.preventDefault();const b=e.submitter||$(id).querySelector('.main');if(b)b.disabled=true;await f();if(b)b.disabled=false};
const guardaPremio=async()=>{const v=[$('premio').value,$('premiados').value];if(!await act('admin_premio',{p_premio:v[0],p_premiados:+v[1]},'Premio guardado'))return false;if($('premio').value==v[0]&&$('premiados').value==v[1])limpia(PRE);return true};on('fpremio',guardaPremio);
const guardaEtapas=async()=>{const m=marcaMal();if(m){ir('menki');m.focus();msg('Cada etapa debe pedir más puntos que la anterior.');return false}const v=campos().map(i=>+$('e'+i).value);if(!await act('admin_etapas',{p_etapas:v},'Puntos guardados'))return false;if(campos().every((i,k)=>+$('e'+i).value==v[k]))limpia(ETA);return true};on('fetapas',guardaEtapas);
$('todo').onclick=async()=>{const b=$('todo'),s=[...sucio];b.disabled=true;let ok=true;if(s.some(PRE))ok=(valida('fpremio','inicio')&&await guardaPremio())&&ok;if(ok&&s.some(ETA))ok=(valida('fetapas','menki')&&await guardaEtapas())&&ok;if(ok&&s.includes('cal'))ok=await guardaCal();if(ok)msg('Todo quedó guardado');b.disabled=false};
$('nada').onclick=()=>{sucio.clear();ant.cal=0;document.activeElement?.blur();draw();marcaMal();barra()};
addEventListener('beforeunload',e=>{if(sucio.size)e.preventDefault()});
on('fanuncio',async()=>{if(await act('admin_anunciar',{p_titulo:$('titulo').value,p_texto:$('texto').value},'Anuncio enviado'))$('titulo').value=$('texto').value=''});
on('fevento',()=>DIARIOS[$('evjefe').value]?msg('Ese monstruo es diario: márcalo en el calendario.'):act('admin_evento',{p_jefe:$('evjefe').value,p_desde:new Date($('evdesde').value).toISOString(),...(D.eventos&&{p_dif:+$('evdif').value,...(edita&&{p_id:edita})})},D.sobres?'Monstruo guardado. Ya sale en Eventos':'Monstruo guardado').then(ok=>{if(ok)sueltaEv()}));
on('factivos',async()=>{const l=marcadas('diarios');if(l.length<2)return msg('Marca al menos 2 monstruos.');if(await act('admin_activos',{p_activos:l},'Monstruos guardados'))ant.act=0});
on('fregalo',()=>{const p=$('rpara'),q=$('rcosa'),c=q.selectedOptions[0].textContent,n=+$('rn').value,a=q.value=='monedas'?n+' monedas':q.value.startsWith('comida:')?n+' de '+c:c;return act('admin_regalar',{p_para:p.value||null,p_cosa:q.value,p_n:n},`Regalaste ${a} a ${p.value?p.selectedOptions[0].textContent:'todos'}`)});
/* ---------- visitantes: cada uno con su fecha y hora (25-visitantes.sql), traer ahora y al azar ---------- */
const cuandoV=d=>{const t=new Date(d).toLocaleString('es',{weekday:'long',day:'numeric',month:'long',hour:'numeric',minute:'2-digit'});return t[0].toUpperCase()+t.slice(1)},campoV=(id,n)=>{const i=mk('input');i.type='datetime-local';i.id=id;i.setAttribute('aria-label','Fecha y hora de '+n);return i};
$('vfilas').append(...Object.entries(VISITAS).map(([k,n])=>{const l=mk('label',n);l.append(campoV('v-'+k,n));return l}));
function semanaV(){const si=!!D.programa;$('vprog').hidden=$('vazarl').hidden=!si;if(!si||!nuevo('prog',D.programa))return;
 $('vlista').replaceChildren(...(D.programa.length?D.programa.map(v=>{const li=mk('li'),d=mk('div'),b=mk('button','Cambiar','pr'),q=mk('button','Quitar'),n=VISITAS[v.tipo]||v.tipo;b.type=q.type='button';d.append(mk('b',n),mk('p',cuandoV(v.cuando)+(v.cada?'. Se repite cada semana.':''),'note'));
  b.onclick=()=>{const f=mk('form',null,'plano cambia'),i=campoV('vc'+v.id,n),c=mk('label',null,'check'),x=mk('input'),g=mk('button','Guardar','pr'),z=mk('button','Cancelar');x.type='checkbox';x.checked=v.cada;c.append(x,' Cada semana');z.type='button';i.required=true;i.value=local(new Date(v.cuando));z.onclick=()=>{f.remove();d.hidden=b.hidden=q.hidden=false};f.append(mk('b',n),i,c,g,z);
   f.onsubmit=async e=>{e.preventDefault();g.disabled=true;ant.prog=0;if(!await act('admin_visita_poner',{p_lista:[{tipo:v.tipo,desde:new Date(i.value).toISOString()}],p_cada:x.checked,p_id:v.id},n+': fecha cambiada')){ant.prog=JSON.stringify(D?.programa);g.disabled=false}};d.hidden=b.hidden=q.hidden=true;li.append(f);i.focus()};
  q.onclick=async()=>{q.disabled=true;await act('admin_visita_quitar',{p_id:v.id},n+' ya no vendrá'+(v.cada?'':' ese día'));q.disabled=false};li.append(d,b,q);return li}):[mk('li','Nadie tiene fecha todavía.')]))}
on('fvsem',async()=>{const l=Object.keys(VISITAS).filter(k=>$('v-'+k).value).map(k=>({tipo:k,desde:new Date($('v-'+k).value).toISOString()}));if(!l.length)return msg('Ponle fecha y hora al menos a un visitante.');
 if(await act('admin_visita_poner',{p_lista:l,p_cada:$('vcada').checked},l.length==1?'Visita guardada':l.length+' visitas guardadas'))$('vlimpia').onclick()});
$('vlimpia').onclick=()=>{for(const k in VISITAS)$('v-'+k).value='';$('vcada').checked=false};
/* uno por día desde mañana, a horas en que suele haber gente */
$('vsug').onclick=()=>{const u=new Date();Object.keys(VISITAS).forEach((k,i)=>$('v-'+k).value=local(new Date(u.getFullYear(),u.getMonth(),u.getDate()+1+i,[20,15,21,14,19,20][i],0)));msg('Semana sugerida lista. Cambia lo que quieras y toca Guardar visitas.')};
on('fvya',()=>{const y=$('vya').value;return act('admin_visitas',{p_horas:D.visitas.horas,p_quien:D.visitas.quien,p_ya:y},`${VISITAS[y]} ya llegó`)});
on('fvazar',async()=>{const t=$('vhoras').value.trim(),h=[...new Set(t.split(/[\s,]+/).filter(Boolean).map(Number))].sort((a,b)=>a-b),l=marcadas('vquien');if(!h.length||h.some(x=>!Number.isInteger(x)||x<0||x>21)||h.length>6)return msg('Escribe de 1 a 6 horas en punto, de 0 a 21, separadas por comas.');if(!l.length)return msg('Marca al menos un visitante.');await act('admin_visitas',{p_horas:h,p_quien:l,...(D.programa&&{p_azar:$('vazar').checked})},'Llegadas al azar guardadas')});
$('evquitar').onclick=()=>act('admin_quitar_evento',{},'Evento quitado');
/* solo dice que lo quitó si de verdad ya no está en la lista */
async function quitaEv(e){if(!await act('admin_quitar_evento',{p_id:e.id}))return;if(D.eventos.some(x=>x.id==e.id))return msg(e.ganado||e.fin?'No se pudo quitar. Falta ejecutar 24-numero-uno.sql en Supabase.':'No se pudo quitar. Inténtalo otra vez.');if(edita==e.id)sueltaEv();msg(`${nomJ(e.jefe)} ya no sale en Eventos`)}
function sueltaEv(){edita=null;evK=null;$('evtit').textContent='Programar otro monstruo';$('evcancela').hidden=true;$('evmas').open=false;if(D)draw()}
$('evcancela').onclick=sueltaEv;
/* ---------- secciones y resumen ---------- */
const SECS=['inicio','monstruos','jugadores','avisos','menki'];let sec=SECS.includes(location.hash.slice(1))?location.hash.slice(1):'inicio';
function ir(s){const otra=s!=sec;sec=s;for(const x of SECS)$('s-'+x).hidden=x!=s;for(const b of document.querySelectorAll('#secs [data-ir]'))b.setAttribute('aria-pressed',b.dataset.ir==s);if(otra){history.replaceState(null,'','#'+s);scrollTo(0,0)}}
for(const b of document.querySelectorAll('#secs [data-ir]'))b.onclick=()=>ir(b.dataset.ir);ir(sec);
const valida=(f,s)=>{if($(f).checkValidity())return true;ir(s);return $(f).reportValidity()};
/* lo importante de un vistazo; cada ficha lleva a su sección */
function resumen(){if(D.agenda)return resumen30();const l=D.eventos||(D.evento?[D.evento]:[]),e=l.find(x=>!x.ganado&&!x.fin),pen=(D.sobres||[]).filter(s=>s.tipo&&!s.listo).length,viejo=l.filter(x=>x.ganado||x.fin).length,hoy=D.calendario?.[(new Date().getDay()+6)%7+1],ab=e&&new Date(e.desde)<=new Date();
 const F=[['jugadores','Jugadores',D.jugadores.length,D.jugadores.filter(j=>j.dias<1).length+' entraron hoy'],['menki','Menki','Etapa '+(D.etapa+1),D.total+' puntos este mes'],['monstruos','Monstruo del mes',e?nomJ(e.jefe):'Ninguno',e?(ab?'Abierto desde el ':'Llega el ')+new Date(e.desde).toLocaleString('es',{day:'numeric',month:'long',hour:'numeric',minute:'2-digit'}):viejo?'El anterior ya terminó':'Toca para programarlo']];
 if(hoy)F.push(['monstruos','Monstruos de hoy',hoy.length,hoy.map(j=>DIARIOS[j]||j).join(', ')]);if(D.visitas){const s=D.programa?.find(v=>new Date(v.cuando)>new Date());F.push(['menki','Visitante',D.visita?VISITAS[D.visita]||D.visita:'Nadie',s?`Sigue ${VISITAS[s.tipo]}: ${cuandoV(s.cuando)}`:'por ahora'])};F.push(['avisos','Anuncios activos',D.anuncios.length,D.anuncios[0]?.titulo||'Escribe uno']);
 for(const b of document.querySelectorAll('#secs [data-ir]')){const n=b.dataset.ir=='inicio'?pen:b.dataset.ir=='monstruos'?viejo:0;b.lastChild.textContent=n||''}
 if(nuevo('res',F))$('resumen').replaceChildren(...F.map(([s,t,v,d])=>{const b=mk('button');b.type='button';b.append(mk('span',t),mk('b',v),mk('small',d));b.onclick=()=>ir(s);return b}))}
/* ---------- lo que llegó con 20-todo-en-uno.sql: cola de monstruos, calendario, dificultad, Probar y chat ---------- */
const probar=(j,d)=>open('index.html#probar='+j+(d?'.'+d:''),'menki-probar'),DIAS=['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'],fecha=d=>new Date(d).toLocaleString('es',{day:'numeric',month:'long',hour:'numeric',minute:'2-digit'});
const botP=(j,d)=>{const b=mk('button','Probar','pr');b.type='button';b.onclick=()=>probar(j,d());return b};
function nuevo20(){const si=!!D.calendario;$('fcal').hidden=$('fchat').hidden=!si;$('cola').hidden=!D.eventos;$('evdifl').hidden=true;$('evprobar').hidden=!si;if(!si)return;
 if(!$('evjefe').querySelector('[value=minotauro]')){const g=mk('optgroup');g.label='También los de cada día';g.append(...Object.entries(DIARIOS).map(x=>op(...x)));$('evjefe').append(...Object.entries(MESN).map(x=>op(...x)),g);if(D.evento){$('evjefe').value=D.evento.jefe;const x=(D.eventos||[]).find(x=>x.jefe==D.evento.jefe);if(x)$('evdif').value=x.dif}}
 pinDif();
 if(nuevo('cola',D.eventos))$('evlista').replaceChildren(...(D.eventos.length?D.eventos.map(e=>{const li=mk('li'),d=mk('div'),b=mk('button','Cambiar','pr'),q=mk('button','Quitar');b.type=q.type='button';const ya=e.ganado||e.fin;d.append(mk('b',nomJ(e.jefe)),mk('p',e.ganado?'Ya lo vencieron. Sigue en Eventos hasta que lo quites o pasen 2 días del cierre.':e.fin?'Ya terminó. Sigue en Eventos hasta que lo quites o pasen 2 días.':(new Date(e.desde)>new Date()?'Llega el ':'Abierto desde el ')+fecha(e.desde),'note'));b.hidden=ya;b.onclick=()=>{edita=e.id;$('evjefe').value=e.jefe;$('evdesde').value=local(new Date(e.desde));$('evdif').value=e.dif;pinDif();$('evtit').textContent='Cambiando a '+nomJ(e.jefe);$('evcancela').hidden=false;$('evmas').open=true;$('evmas').scrollIntoView({behavior:'smooth',block:'center'})};q.onclick=async()=>{q.disabled=true;await quitaEv(e);q.disabled=false};li.append(d,b,q);return li}):[mk('li','No hay ninguno programado.')]));
 if(!sucio.has('cal')&&nuevo('cal',D.calendario,'semana'))pinSem(D.calendario);
 if(nuevo('dif',D.dificultades,'difs')){const t=Object.entries(DIARIOS);$('difs').replaceChildren(...t.map(([j,n])=>{const li=mk('li');li.append(mk('b',n),botP(j,()=>100));return li}))}
 if(!chatP){chatP=1;pideChat()}
 $('fsobre').hidden=!D.sobres?.length;if(D.sobres&&nuevo('sobres',D.sobres))$('sobl').replaceChildren(...D.sobres.map(s=>{const li=mk('li'),d=mk('div'),b=mk('button',s.listo?'Marcar sin entregar':'Ya lo entregué','pr');b.type='button';const mes=new Date(+s.mes.slice(0,4),+s.mes.slice(5)-1,15).toLocaleDateString('es',{month:'long',year:'numeric'});d.append(mk('b',`${s.nombre}, ${mes}`),mk('p',s.tipo?`Pide: ${s.tipo}. ${s.listo?'Entregado.':'Pendiente.'}`:'Todavía no escribe lo que quiere.','note'));if(s.texto)d.append(mk('p',s.texto,'txs'));b.hidden=!s.tipo;b.onclick=()=>act('admin_sobre',{p_mes:s.mes,p_listo:!s.listo},s.listo?'Quedó pendiente':'Marcado como entregado');li.append(d,b);return li}))}
function pinSem(c){$('semana').replaceChildren(...DIAS.map((n,i)=>{const f=mk('details',null,'plega'),m=mk('div',null,'marcas dentro'),h=(new Date().getDay()+6)%7,u=mk('summary'),r=mk('small');f.name='dia';u.append(mk('b',n+(i==h?' (hoy)':i==(h+1)%7?' (mañana)':'')),r);f.append(u,m);m.id='dia'+(i+1);r.id='res'+(i+1);setTimeout(()=>{casillas(m.id,DIARIOS,c[i+1]||[]);resDia(i+1)});return f}))}
const resDia=i=>{const l=marcadas('dia'+i),r=$('res'+i);r.textContent=l.map(j=>DIARIOS[j]).join(', ')||'Ninguno';r.className=l.length<2||l.length>6?'old':''};
const pinDif=()=>$('evdifn').textContent=$('evdif').value;$('evdif').oninput=pinDif;$('evprobar').onclick=()=>probar($('evjefe').value,$('evdif').value);
/* semana sugerida: los 15 monstruos repartidos, tres por día y sin repetir días seguidos */
$('calsug').onclick=()=>{const l=Object.keys(DIARIOS),c={};for(let i=0;i<7;i++)c[i+1]=[0,1,2].map(k=>l[(i*3+k*7)%l.length]);pinSem(c);sucio.add('cal');barra();msg('Semana sugerida lista. Toca Guardar calendario.')};
$('semana').onchange=e=>{sucio.add('cal');barra();resDia(e.target.closest('.marcas').id.slice(3))};
const guardaCal=async()=>{const c={};for(let i=1;i<8;i++){c[i]=marcadas('dia'+i);if(c[i].length<2||c[i].length>6){ir('monstruos');$('dia'+i).parentNode.open=true;msg(DIAS[i-1]+': marca de 2 a 6 monstruos.');return false}}sucio.delete('cal');ant.cal=0;const ok=await act('admin_calendario',{p_semana:c},'Calendario guardado. Ya se ve en Eventos');if(!ok)sucio.add('cal');barra();return ok};on('fcal',guardaCal);
let chatP=0;async function pideChat(fn='chat_ver',a={}){try{const r=await rpc(fn,{p_token:token,...a});if(r.error)return msg(r.error);$('chatx').hidden=!r.chat.length;$('chatl').replaceChildren(...(r.chat.length?r.chat.map(m=>{const li=mk('li'),d=mk('div'),b=mk('button','Borrar');b.type='button';d.append(mk('b',m.nombre),mk('p',m.texto));b.onclick=()=>{b.disabled=true;pideChat('admin_chat_borrar',{p_id:m.id})};li.append(d,b);return li}):[mk('li','No hay mensajes.')]))}catch{}}
$('chatx').onclick=()=>$('segchat').showModal();$('chno').onclick=()=>$('segchat').close();$('chsi').onclick=()=>{$('segchat').close();pideChat('admin_chat_borrar',{p_id:null})};
setInterval(()=>{if(D?.calendario&&!document.hidden)pideChat()},30000);
on('login',async()=>{try{const r=await rpc('entrar',{p_nombre:$('nick').value,p_clave:$('pass').value});if(r.error)return msg(r.error);token=r.token;$('pass').value='';if(await act('admin_estado'))try{localStorage.setItem('menki-token',token)}catch{}}catch(e){msg(e instanceof TypeError?'Sin conexión. Revisa tu internet.':e.message)}});
$('out').onclick=()=>{token=null;gate()}; // sale del panel; la sesión del juego sigue abierta
if(!SUPABASE_URL)msg('Falta configurar Supabase en js/config.js.');else if(token)act('admin_estado');else gate();
setInterval(()=>{if(D&&!document.hidden&&!$('seguro').open)act('admin_estado')},30000);

/* ---------- agenda (base 30): el jefe del mes, el de la semana y los del día, con día de inicio y de fin. Lo que no se elige sale solo ---------- */
function agenda30(){const si=!!D.agenda;$('agenda').hidden=!si;if(!si)return;$('fevento').hidden=$('factivos').hidden=true;$('calt').textContent='Cada día de la semana';$('calauto').hidden=!D.dias_propios;$('calest').hidden=false;$('calest').textContent=D.dias_propios?'Ahora se usa tu calendario. Lo que pongas arriba con fechas tiene prioridad.':'Ahora está en automático: van rotando 3 cada día. Si guardas este calendario, se usa el tuyo.';
 if(!nuevo('agenda',[D.agenda,D.meses,D.semanas,D.del_dia,D.hoy]))return;
 const nom=o=>Object.fromEntries(Object.entries(o).map(([k])=>[k,nomJ(k)])),sem=Object.fromEntries([...Object.keys(MES).filter(k=>!DIARIOS[k]&&!MESN[k]),...Object.keys(MESN)].map(k=>[k,1]));
 $('agenda').replaceChildren(
  tarjeta30('mes','Jefe del mes','Los divinos. Siempre hay uno activo.',nom(DIVINO),D.meses),
  tarjeta30('semana','Jefe de la semana','Cambia cada lunes.',nom(sem),D.semanas),
  tarjeta30('dia','Monstruos del día','Los que pongas aquí salen primero esos días; si son menos de 3, se completa con otros.',nom(DIARIOS),null))}
const DIVINO={serff:'Serff',beth:'Beth',flouwp:'Flouwp',romstom:'Romstom',yggdra:'Yggdra',astrea:'Astrea',luis:'Luis',quien:'¿Quién soy?'};
/* las fechas vienen como 2027-01-31; se leen al mediodía para que el huso horario no las mueva */
const fe30=(d,m='long')=>new Date(d+'T12:00').toLocaleDateString('es',{day:'numeric',month:m}),rango30=(a,b)=>a==b?'Solo el '+fe30(a):`Del ${fe30(a)} al ${fe30(b)}`;
function tarjeta30(tipo,tit,nota,lista,turno){const f=mk('form',null,'agd'),sel=mk('select'),a=mk('input'),z=mk('input'),g=mk('button','Guardar','main'),can=mk('button','Cancelar cambio'),pr=mk('button','Probar','pr'),ul=mk('ul'),de=mk('details',null,'plega'),su=mk('summary','Elegir con fechas'),di=mk('div',null,'dentro'),pa=mk('div',null,'par'),ro=mk('div',null,'row2');let edi=null;
 const mia=D.agenda.filter(x=>x.tipo==tipo).sort((x,y)=>x.desde<y.desde?-1:1),lab=(t,e)=>{const l=mk('label',t);l.append(e);return l},limpia=()=>{edi=null;su.textContent='Elegir con fechas';can.hidden=true;a.value=D.hoy;z.value=''};
 sel.append(...Object.entries(lista).map(x=>op(...x)));a.type=z.type='date';a.required=z.required=true;a.min=z.min=D.hoy;a.value=D.hoy;can.type=pr.type='button';can.hidden=true;can.onclick=limpia;pr.onclick=()=>probar(sel.value);a.onchange=()=>{z.min=a.value||D.hoy;if(z.value&&z.value<a.value)z.value=a.value};
 f.append(mk('h2',tit),mk('p',nota,'note'));
 if(turno?.length){const s=turno.slice(1);f.append(mk('p',`Ahora: ${nomJ(turno[0].jefe)}, hasta el ${fe30(turno[0].hasta)}${turno[0].auto?' (automático)':''}`,'ahora'));if(s.length)f.append(mk('p','Siguen: '+s.map(x=>`${nomJ(x.jefe)} (${fe30(x.desde,'short')})`).join(', '),'note'))}else if(tipo=='dia')f.append(mk('p','Hoy: '+(D.del_dia||[]).map(nomJ).join(', '),'ahora'));
 ul.append(...mia.map(x=>{const li=mk('li'),d=mk('div'),b=mk('button','Cambiar','pr'),q=mk('button','Quitar');b.type=q.type='button';d.append(mk('b',nomJ(x.jefe)),mk('p',rango30(x.desde,x.hasta)+(x.desde<=D.hoy?'. Activo ahora':''),'note'));
  b.onclick=()=>{edi=x.id;sel.value=x.jefe;a.min=x.desde<D.hoy?x.desde:D.hoy;a.value=x.desde;z.value=x.hasta;su.textContent='Cambiando a '+nomJ(x.jefe);can.hidden=false;de.open=true;a.focus()};q.onclick=async()=>{q.disabled=true;await act('admin_agenda_quitar',{p_id:x.id},nomJ(x.jefe)+' ya no está en la agenda');q.disabled=false};li.append(d,b,q);return li}));
 if(mia.length)f.append(ul);pa.append(lab('Empieza',a),lab('Termina',z));ro.append(g,can,pr);di.append(lab('Monstruo',sel),pa,ro);de.append(su,di);f.append(de);
 f.onsubmit=async e=>{e.preventDefault();if(z.value<a.value)return msg('El día en que termina va después del día en que empieza.');g.disabled=true;await act('admin_agenda',{p_tipo:tipo,p_jefe:sel.value,p_desde:a.value,p_hasta:z.value,...(edi&&{p_id:edi})},nomJ(sel.value)+': '+rango30(a.value,z.value).toLowerCase());g.disabled=false};return f}
$('calauto').onclick=async()=>{sucio.delete('cal');ant.cal=0;await act('admin_calendario',{p_semana:null},'Calendario en automático');barra()};
function resumen30(){const m=D.meses[0],s=D.semanas[0],pen=(D.sobres||[]).filter(s=>s.tipo&&!s.listo).length,v=D.programa?.find(v=>new Date(v.cuando)>new Date()),F=[['jugadores','Jugadores',D.jugadores.length,D.jugadores.filter(j=>j.dias<1).length+' entraron hoy'],['menki','Menki','Etapa '+(D.etapa+1),D.total+' puntos este mes'],['monstruos','Jefe del mes',nomJ(m.jefe),'Hasta el '+fe30(m.hasta)],['monstruos','Jefe de la semana',nomJ(s.jefe),'Hasta el '+fe30(s.hasta)],['monstruos','Monstruos de hoy',D.del_dia.length,D.del_dia.map(nomJ).join(', ')]];
 if(D.visitas)F.push(['menki','Visitante',D.visita?VISITAS[D.visita]||D.visita:'Nadie',v?`Sigue ${VISITAS[v.tipo]}: ${cuandoV(v.cuando)}`:'por ahora']);F.push(['avisos','Anuncios activos',D.anuncios.length,D.anuncios[0]?.titulo||'Escribe uno']);if(D.sobres)F.push(['inicio','Sobres',pen,pen?'por entregar':'Nada pendiente']);
 if(nuevo('res',F))$('resumen').replaceChildren(...F.map(([s,t,v,d])=>{const b=mk('button');b.type='button';b.append(mk('span',t),mk('b',v),mk('small',d));b.onclick=()=>ir(s);return b}))}
}
