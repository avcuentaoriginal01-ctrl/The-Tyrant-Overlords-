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
const set=(i,v)=>{if(document.activeElement!==$(i))$(i).value=v};
function draw(){
 $('login').hidden=true;$('panel').hidden=false;$('out').hidden=false;
 set('premio',D.premio);set('premiados',D.premiados);for(let i=1;i<5;i++)set('e'+i,D.etapas[i]);
 $('avance').textContent=`El grupo lleva ${D.total} puntos este mes y Menki está en la etapa ${D.etapa+1} de 5.`;
 $('anuncios').replaceChildren(...(D.anuncios.length?D.anuncios.map(a=>{const li=mk('li'),d=mk('div'),b=mk('button','Quitar');b.type='button';d.append(mk('b',a.titulo),mk('p',a.texto),mk('p',new Date(a.cuando).toLocaleDateString('es',{day:'numeric',month:'long'}),'note'));b.onclick=()=>act('admin_quitar_anuncio',{p_id:a.id},'Anuncio quitado');li.append(d,b);return li}):[mk('li','No hay anuncios.')]));
 list()}
function list(){const q=$('buscar').value.trim().toLowerCase(),l=D.jugadores.filter(j=>j.nombre.toLowerCase().includes(q)&&(!$('inactivos').checked||j.dias>=7));
 $('cuantas').textContent=`(${D.jugadores.length})`;
 $('lista').replaceChildren(...(l.length?l.map(j=>{const li=mk('li'),d=mk('div');d.append(mk('b',j.nombre+(j.admin?' (administración)':'')),mk('p',`${pais(j.pais)}. ${j.dias<1?'Entró hoy':j.dias==1?'Entró hace 1 día':`Entró hace ${j.dias} días`}`,j.dias>=7?'old':'note'));li.append(d,mk('strong',j.pts+' pts'));
  if(j.foto){const f=mk('button','Quitar foto');f.type='button';f.onclick=()=>act('admin_quitar_foto',{p_id:j.id},`Se quitó la foto de ${j.nombre}`);li.append(f)}
  if(!j.admin){const b=mk('button','Eliminar');b.type='button';b.onclick=()=>{quien=j;$('quien').textContent=`Se borrará a ${j.nombre} con sus ${j.pts} puntos, que también se restan del crecimiento de Menki. No se puede deshacer.`;$('seguro').showModal()};li.append(b)}return li}):[mk('li','Ninguna cuenta coincide.')]))}
$('buscar').oninput=$('inactivos').onchange=list;$('no').onclick=()=>$('seguro').close();
$('si').onclick=()=>{$('seguro').close();act('admin_eliminar',{p_id:quien.id},`Se eliminó la cuenta de ${quien.nombre}`)};
const on=(id,f)=>$(id).onsubmit=async e=>{e.preventDefault();const b=e.submitter||$(id).querySelector('.main');b.disabled=true;await f();b.disabled=false};
on('fpremio',()=>act('admin_premio',{p_premio:$('premio').value,p_premiados:+$('premiados').value},'Premio guardado'));
on('fetapas',()=>act('admin_etapas',{p_etapas:[1,2,3,4].map(i=>+$('e'+i).value)},'Puntos guardados'));
on('fanuncio',async()=>{if(await act('admin_anunciar',{p_titulo:$('titulo').value,p_texto:$('texto').value},'Anuncio enviado'))$('titulo').value=$('texto').value=''});
on('login',async()=>{try{const r=await rpc('entrar',{p_nombre:$('nick').value,p_clave:$('pass').value});if(r.error)return msg(r.error);token=r.token;$('pass').value='';if(await act('admin_estado'))try{localStorage.setItem('menki-token',token)}catch{}}catch(e){msg(e instanceof TypeError?'Sin conexión. Revisa tu internet.':e.message)}});
$('out').onclick=()=>{token=null;gate()}; // sale del panel; la sesión del juego sigue abierta
if(!SUPABASE_URL)msg('Falta configurar Supabase en js/config.js.');else if(token)act('admin_estado');else gate();
setInterval(()=>{if(D&&!document.hidden&&!$('seguro').open)act('admin_estado')},30000);
}
