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
 evento();
 $('avance').textContent=`El grupo lleva ${D.total} puntos este mes y Menki está en la etapa ${D.etapa+1} de ${D.etapas.length}.`;
 $('anuncios').replaceChildren(...(D.anuncios.length?D.anuncios.map(a=>{const li=mk('li'),d=mk('div'),b=mk('button','Quitar');b.type='button';d.append(mk('b',a.titulo),mk('p',a.texto),mk('p',new Date(a.cuando).toLocaleDateString('es',{day:'numeric',month:'long'}),'note'));b.onclick=()=>act('admin_quitar_anuncio',{p_id:a.id},'Anuncio quitado');li.append(d,b);return li}):[mk('li','No hay anuncios.')]));
 list()}
/* fecha en la hora de este equipo, como la pide el campo */
const local=d=>new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,16);let evK=null;
function evento(){const e=D.evento,k=JSON.stringify(e||null);$('fevento').hidden=!('evento'in D);$('evquitar').hidden=!e||e.ganado;$('evestado').textContent=!e?'Todavía no has elegido el jefe de este mes.':e.ganado?'Ya lo vencieron. Si guardas otro, será un evento nuevo.':`${$('evjefe').querySelector(`[value=${e.jefe}]`).textContent.split(',')[0]} ${new Date(e.desde)>new Date()?'llega':'está abierto desde'} el ${new Date(e.desde).toLocaleString('es',{day:'numeric',month:'long',hour:'numeric',minute:'2-digit'})}.`;
 if(evK===k)return;evK=k;const u=new Date();$('evjefe').value=e?.jefe||'risas';$('evdesde').value=local(e?new Date(e.desde):new Date(u.getFullYear(),u.getMonth()+1,0,20,0))}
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
$('todo').onclick=async()=>{const b=$('todo'),s=[...sucio];b.disabled=true;let ok=true;if(s.some(PRE))ok=($('fpremio').reportValidity()&&await guardaPremio())&&ok;if(ok&&s.some(ETA))ok=($('fetapas').reportValidity()&&await guardaEtapas())&&ok;if(ok)msg('Todo quedó guardado');b.disabled=false};
$('nada').onclick=()=>{sucio.clear();document.activeElement?.blur();draw();marcaMal();barra()};
addEventListener('beforeunload',e=>{if(sucio.size)e.preventDefault()});
on('fanuncio',async()=>{if(await act('admin_anunciar',{p_titulo:$('titulo').value,p_texto:$('texto').value},'Anuncio enviado'))$('titulo').value=$('texto').value=''});
on('fevento',()=>act('admin_evento',{p_jefe:$('evjefe').value,p_desde:new Date($('evdesde').value).toISOString()},'Jefe guardado. Ya sale en Eventos'));
$('evquitar').onclick=()=>act('admin_quitar_evento',{},'Evento quitado');
on('login',async()=>{try{const r=await rpc('entrar',{p_nombre:$('nick').value,p_clave:$('pass').value});if(r.error)return msg(r.error);token=r.token;$('pass').value='';if(await act('admin_estado'))try{localStorage.setItem('menki-token',token)}catch{}}catch(e){msg(e instanceof TypeError?'Sin conexión. Revisa tu internet.':e.message)}});
$('out').onclick=()=>{token=null;gate()}; // sale del panel; la sesión del juego sigue abierta
if(!SUPABASE_URL)msg('Falta configurar Supabase en js/config.js.');else if(token)act('admin_estado');else gate();
setInterval(()=>{if(D&&!document.hidden&&!$('seguro').open)act('admin_estado')},30000);
}
