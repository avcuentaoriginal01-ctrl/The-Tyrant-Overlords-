/* Minijuegos. Al empezar, el servidor sortea el lote de comida (take lo va sacando) y al final se cobra lo atrapado (claim).
   Todo lo que se atrapa se recibe. Si se corta internet, queda pendiente y se cobra al volver.
   Los de canvas usan un campo de 640 de alto con x=0 en el centro; V.w es el ancho jugable. */
const gcv=$('gcv'),gctx=gcv.getContext('2d'),V={w:400,vw:400,k:1,d:1};
let cur=null,view='menki';const held={};
const fitGame=()=>{const w=gcv.clientWidth,h=gcv.clientHeight;if(!w||!h)return;V.d=Math.min(devicePixelRatio||1,maxDPR);gcv.width=w*V.d;gcv.height=h*V.d;V.k=h/640;V.vw=w/V.k;V.w=Math.min(V.vw,760)};
const gro=new ResizeObserver(fitGame);gro.observe(gcv);
let fx=[];
const pop=(x,y,t,n=6)=>{if(t)fx.push({t,x,y,vx:0,vy:-70,l:0,m:.9});for(let i=0;i<n&&fx.length<70;i++)fx.push({x,y,vx:(R()-.5)*260,vy:(R()-.7)*260,l:0,m:.5,r:3+R()*4})};
/* Poderes: cápsulas que aparecen de vez en cuando en los juegos de acción. */
const PW={iman:['#ff8d9c','¡Imán!'],reloj:['#8fd8ff','+5 s'],grande:['#ffd15c','¡Canasta gigante!'],escudo:['#a6e3b8','¡Escudo!'],rayo:['#ffe28a','¡Rayo!']};
const pwTick=(g,dt,types)=>(g.pw=(g.pw??5)-dt)<0?(g.pw=6+R()*4,types[R()*types.length|0]):null;
function power(k,x,y){at(x,y,sin(T*5)*.12,()=>{form(()=>el(0,0,27,27),PW[k][0],()=>blob(()=>el(-9,-11,9,6,-.5),'#fff9'));
 if(k=='iman'){line(()=>{c.moveTo(-10,-11);c.lineTo(-10,2);c.arc(0,2,10,PI,0,true);c.lineTo(10,-11)},8,'#c22f45');for(const s of[-1,1])blob(()=>c.rect(s*10-4,-15,8,6),'#fff')}
 if(k=='reloj'){form(()=>el(0,0,14,14),'#fff',0,3);line(()=>{c.moveTo(0,-8);c.lineTo(0,0);c.lineTo(6,3)},3)}
 if(k=='grande')line(()=>{c.moveTo(-14,0);c.lineTo(14,0);c.moveTo(-7,-7);c.lineTo(-14,0);c.lineTo(-7,7);c.moveTo(7,-7);c.lineTo(14,0);c.lineTo(7,7)},5);
 if(k=='escudo')form(()=>{c.moveTo(0,-15);c.quadraticCurveTo(8,-10,13,-10);c.quadraticCurveTo(13,8,0,16);c.quadraticCurveTo(-13,8,-13,-10);c.quadraticCurveTo(-8,-10,0,-15)},'#3f9d64',0,3);
 if(k=='rayo')form(()=>{c.moveTo(3,-17);c.lineTo(-11,3);c.lineTo(-1,3);c.lineTo(-4,17);c.lineTo(11,-4);c.lineTo(1,-4);c.closePath()},'#ff9426',0,3)},1+sin(T*6)*.06)}
const PEND='menki-partida';
const take=()=>cur.sacadas<cur.lote.length?{i:cur.lote[cur.sacadas],k:cur.sacadas++}:null;
function win(f,x,y){if(!f)return;if(cur.got.length>=cur.tope){if(x!==undefined)pop(x,y,'Tope relax',0);return}
 const i=f.i;cur.got.push(f.k);cur.won[i]++;ls.set(PEND,JSON.stringify({p_partida:cur.partida,p_tomadas:cur.got}));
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

 burbujas:{t:25,hint:'Revienta las burbujas con comida. Las oscuras con púas te quitan 3 segundos. El rayo las revienta todas y el reloj da más tiempo.',
  init(g){g.it=[];g.sp=0},
  step(g,dt){if((g.sp-=dt)<0){g.sp=.6+R()*.3;const q=R()<.25?null:take(),bad=!q,i=bad?-1:q.i;g.it.push({i,k:q?.k,r:bad?38:46-i*3,x:(R()*2-1)*(V.w/2-55),y:690,v:105+R()*60+Math.max(i,0)*16,o:R()*6})}
   const z=pwTick(g,dt,['rayo','reloj']);if(z)g.it.push({pw:z,i:-1,r:36,x:(R()*2-1)*(V.w/2-55),y:690,v:150,o:R()*6});
   for(let k=g.it.length;k--;){const b=g.it[k];b.y-=b.v*dt;if(b.y<-60)g.it.splice(k,1)}},
  draw(g){for(const b of g.it){const x=b.x+sin(T*2+b.o)*10,r=b.r;if(b.pw){power(b.pw,x,b.y);continue}
   if(b.i<0){for(let i=0;i<9;i++)at(x,b.y,i*PI/4.5+T,()=>blob(()=>{c.moveTo(-9,-r+4);c.lineTo(0,-r-13);c.lineTo(9,-r+4)},C.bs));form(()=>el(x,b.y,r,r),C.bk);line(()=>{c.moveTo(x-16,b.y-10);c.lineTo(x-5,b.y-4);c.moveTo(x+16,b.y-10);c.lineTo(x+5,b.y-4);c.moveTo(x-10,b.y+14);c.quadraticCurveTo(x,b.y+5,x+10,b.y+14)},4,'#fff')}
   else{blob(()=>el(x,b.y,r,r),'#d9d5ffaa');food(b.i,x,b.y,r*1.25,0);line(()=>el(x,b.y,r,r),3,'#7b78d8');blob(()=>el(x-r*.45,b.y-r*.5,r*.26,r*.15,-.6),'#fff')}}},
  tap(g,x,y){let best=-1,bd=1e9;g.it.forEach((b,k)=>{const d=Math.hypot(b.x+sin(T*2+b.o)*10-x,b.y-y);if(d<b.r+12&&d<bd){bd=d;best=k}});
   if(best<0)return;const b=g.it.splice(best,1)[0];if(b.pw){pop(b.x,b.y,PW[b.pw][1]);if(b.pw=='reloj')g.t+=5;else g.it=g.it.filter(q=>{if(q.pw||q.y>640)return true;if(q.i>=0)win(q,q.x,q.y);else pop(q.x,q.y,'');return false});return}if(b.i<0){g.t-=3;pop(b.x,b.y,'-3 s')}else win(b,b.x,b.y)}},

 vuelo:{t:60,hint:'Toca la pantalla o pulsa espacio para aletear. Recoge comida y no choques con las columnas. El escudo te salva de un golpe.',
  init(g){Object.assign(P,{ear:0,tilt:0,mouth:.35,eye:1,happy:0,sad:0,sleep:0,puff:0,lx:.6,ly:0});g.y=280;g.vy=-250;g.it=[];g.pi=[];g.sp=1;g.f=0;g.n=0;g.sh=0;g.inv=0;g.pw=9},
  step(g,dt){const s=185+(60-g.t)*1.6,X=-V.w*.24;g.vy+=1250*dt;g.y+=g.vy*dt;g.f=Math.max(0,g.f-dt*3);
   if((g.sp-=dt)<0){g.sp=330/s;g.n++;const gap=Math.max(185,240-g.n*3),y=130+R()*(470-gap/2-70),x=V.vw/2+60;g.pi.push({x,y:clamp(y,gap/2+40,560-gap/2),h:gap/2});const q=g.pi[g.pi.length-1];const add=(x,y)=>{const f=take();if(f)g.it.push({...f,x,y})};add(x,q.y+(R()-.5)*60);if(R()<.4)add(x+165,150+R()*300)}
   const z=pwTick(g,dt,['escudo']);if(z&&!g.sh)g.it.push({pw:z,x:V.vw/2+165,y:180+R()*240});g.inv=Math.max(0,g.inv-dt);
   for(const p of g.pi)p.x-=s*dt;if(g.pi[0]?.x<-V.vw/2-60)g.pi.shift();
   for(let k=g.it.length;k--;){const f=g.it[k];f.x-=s*dt;if(Math.hypot(f.x-X,f.y-g.y)<62){if(f.pw){g.sh=1;pop(f.x,f.y,PW.escudo[1])}else win(f,f.x,f.y);g.it.splice(k,1)}else if(f.x<-V.vw/2-50)g.it.splice(k,1)}
   const hit=g.pi.some(p=>{const dx=Math.max(Math.abs(p.x-X)-36,0),dy=Math.max(p.h-Math.abs(g.y-p.y),0);return Math.hypot(dx,dy)<29});
   if(hit&&!g.inv||g.y>572||g.y<-60){if(g.sh){g.sh=0;g.inv=1.8;g.y=clamp(g.y,60,500);g.vy=-420;pop(X,g.y,'¡Te salvó el escudo!')}else finish(g.y>572?'Menki aterrizó de panza.':'¡Choque! Menki está bien.')}},
  draw(g){for(const p of g.pi)for(const s of[-1,1]){const y0=p.y+s*p.h,far=s<0?-20:620;form(()=>c.rect(p.x-32,Math.min(y0,far),64,Math.abs(far-y0)),'#e98573',()=>blob(()=>c.rect(p.x+8,-20,40,680),'#c9606a'));form(()=>c.roundRect(p.x-40,s<0?y0-24:y0,80,24,8),'#ffd9a8')}
   ground();for(const f of g.it)f.pw?power(f.pw,f.x,f.y):food(f.i,f.x,f.y+sin(T*4+f.x*.02)*4,50,0);
   if(g.sh||g.inv&&(T*10|0)%2)line(()=>el(-V.w*.24,g.y,58,52),5,'#3f9d64');
   P.ear=.9-g.f*1.5;P.happy=0;at(-V.w*.24,g.y,clamp(g.vy/1500,-.3,.5),()=>{const q={hr:1,wing:.8,nf:4};ear(-1,q);ear(1,q);head(q)},.34)},
  tap(g){g.vy=-430;g.f=1}},

 torre:{t:60,hint:'Toca o pulsa espacio para soltar cada capa. Si la alineas perfecto, ganas comida extra; con 3 perfectas seguidas la torre se ensancha.',
  init(g){g.st=[{x:0,w:Math.min(210,V.w*.55),c:0}];g.a=0;g.cam=0;g.cut=[]},
  step(g,dt){g.a+=dt*(1.7+g.st.length*.07);g.cam+=((Math.max(0,g.st.length-8)*34)-g.cam)*Math.min(1,dt*6);for(const q of g.cut){q.vy+=1200*dt;q.y+=q.vy*dt;q.r+=dt*3}g.cut=g.cut.filter(q=>q.y<800)},
  pos:g=>sin(g.a)*Math.min(V.w/2-60,230),
  slab(x,y,w,i,r=0){const k=[['#e5a35a','#bd7434'],['#6cb04a','#4a8a33'],['#ffd15c','#e0a52e'],['#a5532c','#7b3a1e'],['#ee5a48','#c23a30']][i%5];at(x,y,r,()=>form(()=>c.roundRect(-w/2,-16,w,32,Math.min(12,w/2)),k[0],()=>blob(()=>c.rect(-w/2,5,w,14),k[1])))},
  draw(g){const Y=i=>575-i*34+g.cam;ground(592+g.cam);g.st.forEach((s,i)=>Y(i)<680&&this.slab(s.x,Y(i),s.w,s.c));for(const q of g.cut)this.slab(q.x,q.y+g.cam,q.w,q.c,q.r);const p=g.st[g.st.length-1];this.slab(this.pos(g),Y(g.st.length)-26,p.w,g.st.length)},
  tap(g){const p=g.st[g.st.length-1],n=g.st.length;let x=this.pos(g);const d=x-p.x,y=575-n*34;
   if(Math.abs(d)>=p.w-6){g.cut.push({x,y,w:p.w,c:n,vy:0,r:0});return finish(`Tu torre llegó a ${n-1} ${n==2?'capa':'capas'}.`)}
   if(Math.abs(d)<9){g.per=(g.per||0)+1;const wide=g.per%3==0;g.st.push({x:p.x,w:wide?Math.min(p.w+36,Math.min(210,V.w*.55)):p.w,c:n});if(wide)pop(p.x,y+g.cam-105,'¡Más ancha!');prize(1,p.x,y+g.cam-30);pop(p.x,y+g.cam-70,'¡Perfecto!',0)}
   else{g.per=0;const w=p.w-Math.abs(d);g.cut.push({x:x+Math.sign(d)*w/2,y,w:Math.abs(d),c:n,vy:0,r:0});g.st.push({x:p.x+d/2,w,c:n});if(n%2==0)prize(1,p.x,y+g.cam-30)}}},

 memoria:{t:60,dom:1,hint:'Al empezar verás todas las cartas un momento. Encuentra las 6 parejas antes de que acabe el tiempo. Cada pareja te da 2 comidas al azar.',
  init(g){const d=[0,1,2,3,4,5,0,1,2,3,4,5];for(let i=11;i;i--){const j=R()*(i+1)|0;[d[i],d[j]]=[d[j],d[i]]}g.open=[];g.ok=0;
   $('board').className='mem';$('board').innerHTML=d.map((_,i)=>`<button aria-label="Carta ${i+1}"><span></span></button>`).join('');
   g.peek=()=>{const B=[...$('board').children];g.lock=1;B.forEach((b,i)=>{b.classList.add('up');b.firstChild.innerHTML=FOODS[d[i]].svg});setTimeout(()=>{g.lock=0;B.forEach(b=>{b.classList.remove('up');b.firstChild.innerHTML=''})},1600)};
   [...$('board').children].forEach((b,i)=>b.onclick=()=>{if(cur!==g||!g.on||g.lock||b.classList.contains('up'))return;b.classList.add('up');b.firstChild.innerHTML=FOODS[d[i]].svg;b.setAttribute('aria-label',FOODS[d[i]].n);g.open.push([b,d[i],i]);
    if(g.open.length<2)return;const[p,q]=g.open;g.open=[];
    if(p[1]==q[1]){p[0].classList.add('ok');b.classList.add('ok');prize(2);if(++g.ok==6){prize(3);finish('¡Encontraste todas! Te llevas 3 comidas extra.')}}
    else{g.lock=1;setTimeout(()=>{g.lock=0;for(const z of[p,q]){z[0].classList.remove('up');z[0].firstChild.innerHTML='';z[0].setAttribute('aria-label',`Carta ${z[2]+1}`)}},650)}})},begin(g){g.peek()}},

 receta:{t:99,dom:1,free:1,hint:'Mira el orden en que se iluminan los ingredientes y repítelo. Cada ronda añade uno más y te da 2 comidas. Tienes una segunda oportunidad.',
  init(g){g.q=[];g.life=1;$('board').className='rec';$('board').innerHTML=`<p id="rl" role="status"></p>`+[0,1,2,3].map(i=>`<button aria-label="${FOODS[i].n}">${FOODS[i].svg}</button>`).join('');
   g.b=[...$('board').querySelectorAll('button')];const lit=(i,ms)=>{g.b[i].classList.add('lit');setTimeout(()=>g.b[i].classList.remove('lit'),ms)};
   g.next=again=>{if(cur!==g||!g.on)return;if(again!==true)g.q.push(R()*4|0);g.i=0;g.lock=1;$('rl').textContent=`Ronda ${g.q.length}: observa`;const v=Math.max(330,620-g.q.length*30);
    g.q.forEach((i,k)=>setTimeout(()=>cur===g&&g.on&&lit(i,v*.65),500+k*v));setTimeout(()=>{if(cur===g&&g.on){g.lock=0;$('rl').textContent='Tu turno'}},500+g.q.length*v)};
   g.b.forEach((b,i)=>b.onclick=()=>{if(cur!==g||!g.on||g.lock)return;lit(i,180);
    if(g.q[g.i]!=i&&g.life){g.life=0;g.lock=1;$('rl').textContent='¡Casi! Mira otra vez';setTimeout(()=>g.next(true),900);return}
    if(g.q[g.i]!=i)return finish(`Era ${FOODS[g.q[g.i]].n.toLowerCase()}. Completaste ${g.q.length-1} ${g.q.length==2?'ronda':'rondas'}.`);
    if(++g.i==g.q.length){prize(2);if(g.q.length==10)return finish('¡Receta perfecta! 10 rondas.');g.lock=1;$('rl').textContent='¡Bien!';setTimeout(g.next,600)}})},
  begin(g){g.next()}}};

const ic=(i,x,y,s,r=0)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s}) translate(-32 -32)">${FOODS[i].s}</g>`;
const bub=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#d9d5ff" fill-opacity=".6" stroke="#7b78d8" stroke-width="2"/>`;
const slab=(x,y,w,f)=>`<rect x="${x}" y="${y}" width="${w}" height="15" rx="6" fill="${f}" stroke="#2b2a63" stroke-width="2.5"/>`;
const LIST=[
 ['lluvia','Lluvia de comida','Atrapa todo lo que cae','#ffc9a3',ic(0,38,30,.5,-15)+ic(2,85,22,.5,20)+ic(5,142,34,.55)+ic(1,170,16,.4)+`<path d="M58 72h84q-6 34-20 36H78q-14-2-20-36z" fill="#d9934a" stroke="#2b2a63" stroke-width="3"/><rect x="52" y="64" width="96" height="12" rx="6" fill="#f0b368" stroke="#2b2a63" stroke-width="3"/>`],
 ['burbujas','Burbujas de Menki','Revienta y evita las púas','#bfe6f5',bub(50,60,32)+ic(3,50,60,.62)+bub(118,40,25)+ic(0,118,40,.5)+bub(158,82,20)+ic(4,158,82,.42)],
 ['vuelo','Vuelo de Menki','Aletea entre las columnas','#ffe2a6',`<g fill="#e98573" stroke="#2b2a63" stroke-width="3"><path d="M118-5h30v38h-30zM118 86h30v40h-30z"/><rect x="112" y="28" width="42" height="12" rx="5" fill="#ffd9a8"/><rect x="112" y="80" width="42" height="12" rx="5" fill="#ffd9a8"/></g><g stroke="#2b2a63" stroke-width="2.5"><path d="M38 44Q8 40 8 14q28 4 38 24zM72 44q30-4 30-30-28 4-38 24z" fill="#413a5c"/><path d="M40 46Q20 40 22 24q16 4 24 16zM70 46q20-6 18-22-16 4-24 16z" fill="#3aa3dd"/><ellipse cx="55" cy="62" rx="29" ry="25" fill="#8094e6"/></g><path d="M31 66q2-22 14-18 7 2 10 9 3-7 10-9 12-4 14 18-5 18-24 19-19-1-24-19z" fill="#fff"/><circle cx="45" cy="61" r="4.5" fill="#3a2130"/><circle cx="65" cy="61" r="4.5" fill="#3a2130"/><path d="M49 71q6 9 12 0z" fill="#97304f"/>`+ic(1,172,58,.45)],
 ['torre','Torre de sándwich','Suelta cada capa a tiempo','#ffd0cf',slab(56,93,88,'#e5a35a')+slab(58,78,82,'#6cb04a')+slab(62,63,78,'#ffd15c')+slab(62,48,70,'#a5532c')+slab(66,33,66,'#ee5a48')+slab(98,8,66,'#e5a35a')],
 ['memoria','Parejas','Pon a prueba tu memoria','#d6dcff',[0,1,2,3].map(i=>`<rect x="${14+i*45}" y="26" width="38" height="56" rx="8" fill="${i%2?'#fff':'#4a3fa3'}" stroke="#2b2a63" stroke-width="3"/>`).join('')+ic(4,78,54,.48)+ic(4,168,54,.48)],
 ['receta','La receta secreta','Repite la secuencia','#ffe3cd',[[0,62,30],[1,136,30],[2,62,82],[3,136,82]].map(([i,x,y])=>`<rect x="${x-32}" y="${y-22}" width="64" height="44" rx="10" fill="${i==1?'#ffd15c':'#fff'}" stroke="#2b2a63" stroke-width="3"/>`+ic(i,x,y,.52)).join('')]];
$('games').innerHTML=LIST.map(([id,n,d,bg,s])=>`<button data-g="${id}"><svg viewBox="0 0 200 114" preserveAspectRatio="xMidYMid slice" style="background:${bg}" aria-hidden="true">${s}</svg><b>${n}</b><small>${d}</small></button>`).join('');
$('games').onclick=e=>{const b=e.target.closest('[data-g]');if(b)openGame(b.dataset.g)};
$('won').innerHTML=FOODS.map((f,i)=>`<li title="${f.n}">${f.svg}<b id="w${i}">0</b></li>`).join('');

function openGame(id){
 const g=G[id];cur=Object.assign(Object.create(null),{id,g,t:g.t,on:false,won:[0,0,0,0,0,0],got:[],lote:[],tope:0,sacadas:0});fx=[];
 $('arena').hidden=false;document.body.classList.add('playing');$('gname').textContent=LIST.find(l=>l[0]==id)[1];
 gcv.hidden=!!g.dom;$('board').hidden=!g.dom;$('board').innerHTML='';FOODS.forEach((_,i)=>{$('w'+i).textContent=0;$('w'+i).parentNode.classList.remove('has')});
 $('clock').textContent=g.free?'':g.t+' s';fitGame();g.init(cur);const me0=cur;card(LIST.find(l=>l[0]==id)[1],g.hint+' '+$('plays').textContent,'Empezar',async()=>{if($('go').disabled)return;$('go').disabled=true;const r=await call('jugar',{},true);$('go').disabled=false;if(cur!==me0)return;
  if(!r)return void($('ct').textContent='No se pudo empezar. Revisa tu internet e inténtalo otra vez.');
  Object.assign(cur,{partida:r.partida,lote:r.lote,tope:r.tope});cur.on=true;$('card').hidden=true;document.activeElement?.blur();g.begin?.(cur)});
 if(!g.dom)drawGame()}
function card(h,t,b,f){$('ch').textContent=h;$('ct').textContent=t;$('go').textContent=b;$('go').onclick=f;$('card').hidden=false;$('go').focus({preventScroll:true})}
const listWon=w=>w.map((n,i)=>n?`${n} ${FOODS[i].n}`:'').filter(Boolean).join(', ');
function finish(msg='¡Se acabó el tiempo!'){if(!cur||!cur.on)return;cur.on=false;const g=cur,l=listWon(g.won);card(msg,l?`Guardando: ${l}...`:'Esta vez no ganaste comida. ¡Inténtalo otra vez!','Jugar otra vez',()=>openGame(g.id));
 if(l)claim({p_partida:g.partida,p_tomadas:g.got}).then(ok=>{if(cur===g)$('ct').textContent=ok?`Ya está en tu mochila: ${l}.${ok.extra?` Además ganaste ${ok.extra} ${ok.extra==1?'moneda':'monedas'}.`:''}`:`Ganaste ${l}. No hay internet: se guardará cuando vuelvas a entrar.`})}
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
