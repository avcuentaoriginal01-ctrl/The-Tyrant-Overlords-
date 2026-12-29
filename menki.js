/* Menki: animación (step) y dibujo (draw). Se dibuja por piezas en un canvas; P guarda la pose actual. */
const cv=$('cv'),mctx=cv.getContext('2d');let c=mctx,W=1,H=1,K=1,DPR=1,T=0,maxDPR=2;
const fit=()=>{DPR=Math.min(devicePixelRatio||1,maxDPR);W=cv.clientWidth;H=cv.clientHeight;if(!W)return;cv.width=W*DPR;cv.height=H*DPR;K=Math.min(W/660,H*.87/600)};
const ro=new ResizeObserver(fit);ro.observe(cv);
const P={ear:0,headY:0,tilt:0,mouth:0,eye:1,happy:0,sad:0,sleep:0,aL:.3,aR:.3,sq:0,jump:0,puff:0,lx:0,ly:0};
const parts=[];let look={x:0,y:-200,t:0},blink=2,idle=4;
const start=(n,o={})=>{act={n,t:0,...o}};
const DUR={eat:1.75,love:1.3,wave:1.8,look:2,yawn:1.8,bubble:1.8,flap:1.3,evolve:3};
const g0=()=>STAGES[stage];
const mouthY=()=>stage?-(215*g0().bh+62*g0().hr-42*g0().hr)*g0().s:-135;
const puffOf=(k,x,y,n)=>{for(let i=0;i<n&&parts.length<90;i++)parts.push({k,x,y,vx:(R()-.5)*170,vy:-60-R()*130,l:0,m:.7+R()*.6,r:4+R()*5})};
function step(dt){
 T+=dt;scenePack(dt);
 const z={ear:sin(T*1.7)*.07,headY:0,tilt:sin(T*.9)*.025,mouth:0,eye:1,happy:0,sad:0,sleep:0,aL:.3+sin(T*2)*.04,aR:.3-sin(T*2)*.04,sq:sin(T*2.2)*.014,jump:0,puff:0,lx:0,ly:0};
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
   else if(t<1.3){if(!a.hit){a.hit=1;puffOf('crumb',0,mouthY(),9);if(a.f.pts==='')a.f.done=1;else parts.push({k:'txt',s:`+${a.f.pts}`,x:70,y:mouthY()-60,vx:10,vy:-60,l:0,m:1.3,r:30})}
    const q=sin(t*24);z.mouth=.16+q*.14;z.puff=.7+q*.3;z.happy=1;z.sq=q*.022;z.aL=z.aR=-.4;z.tilt=sin(t*12)*.05;if(R()<dt*8)puffOf('crumb',0,mouthY(),1)}
   else{const q=(t-1.3)/.45;z.happy=1;z.sq=sin(q*PI*3)*.07*(1-q);z.jump=sin(q*PI)*22;z.aL=z.aR=1.9;z.ear=-.18;if(!a.h){a.h=1;puffOf('heart',0,mouthY()-90,a.f.pts>8?9:3)}}}
  if(a.n=='love'){fast=18;z.happy=1;z.sad=0;z.mouth=.55;z.jump=Math.abs(sin(p*PI*2))*46;z.sq=-Math.cos(p*PI*4)*.05;z.aL=z.aR=2.3+sin(t*20)*.2;z.ear=sin(t*22)*.35}
  if(a.n=='wave'){z.aR=2.5+sin(t*11)*.35;z.mouth=.35;z.tilt=.09;z.happy=p>.5?1:0}
  if(a.n=='look'){z.lx=p<.5?-1:1;z.tilt=p<.5?-.1:.1;z.ear+=p<.5?.12:-.12}
  if(a.n=='yawn'){const q=sin(p*PI);z.mouth=q;z.eye=1-q;z.ear=-.2*q;z.aL=z.aR=.3+1.6*q;z.sq=-.04*q}
  if(a.n=='bubble'){z.mouth=.22;z.aL=z.aR=1;z.puff=1-p;if(t>.5&&!a.b){a.b=1;for(let i=0;i<4;i++)parts.push({k:'bub',x:0,y:mouthY(),vx:(R()-.5)*90,vy:-45-R()*30,l:-i*.12,m:3.5,r:12+R()*20})}}
  if(a.n=='flap'){fast=20;z.ear=sin(t*26)*.42;z.jump=sin(p*PI)*30;z.aL=z.aR=1.3;z.mouth=.3}
  if(a.n=='evolve'){fast=14;z.sad=0;z.eye=0;z.jump=sin(p*PI)*40;z.ear=-.2;z.aL=z.aR=1.6;z.sq=sin(t*30)*.03*(p<.5?p*2:0);
   if(p>.5&&!a.c){a.c=1;stage=a.to;puffOf('heart',0,-250,14);puffOf('spark',0,-220,26);evolved();ui()}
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
  blob(()=>{c.moveTo(-120,110);c.quadraticCurveTo(0,66,96,30);c.lineTo(130,-40);c.lineTo(130,120)},'#6072c92e')});
 for(const s of[-1,1])for(let i=0;i<3;i++)at(s*(103-i*7),26+i*21,s*(-1.05-i*.16),()=>form(()=>{c.moveTo(0,-19);c.quadraticCurveTo(10,4,0,13);c.quadraticCurveTo(-10,4,0,-19)},C.bk,0,2),g.nf<4?.7:1);
 face();
 if(g.old)at(0,-52,0,()=>{form(()=>{c.moveTo(0,-26);c.quadraticCurveTo(15,-6,0,18);c.quadraticCurveTo(-15,-6,0,-26)},C.au,()=>blob(()=>el(8,2,8,30),C.a2),2.6)});
 if(P.sad>.5)for(const s of[-1,1]){const q=(T*.7+(s>0?.5:0))%1;blob(()=>{const x=s*82,y=-26+q*46;c.moveTo(x,y-11);c.quadraticCurveTo(x+9,y+5,x,y+7);c.quadraticCurveTo(x-9,y+5,x,y-11)},'#59c1f0')}
 if(P.sleep>.6){const r=9+7*(1+sin(T*1.3));path(()=>el(16+r*.6,28+r*.4,r,r));c.fillStyle='#c9ecffbb';c.fill();line(()=>el(16+r*.6,28+r*.4,r,r),2,'#5aa9d8')}}
function tail(g,Wb,r){at(-Wb*.45,-34,r+sin(T*1.9)*.09,()=>form(()=>{c.moveTo(20,26);c.bezierCurveTo(-60,62,-150,52,-186,4);c.lineTo(-160,4);c.quadraticCurveTo(-204,-26,-212,-72);c.lineTo(-184,-52);c.quadraticCurveTo(-196,-92,-176,-128);c.quadraticCurveTo(-166,-100,-142,-98);c.bezierCurveTo(-80,-104,-30,-70,20,-44);c.closePath()},C.ta,()=>{blob(()=>{c.moveTo(30,-10);c.bezierCurveTo(-60,30,-120,10,-176,-40);c.lineTo(-230,80);c.lineTo(30,80)},C.ts);if(g.old)blob(()=>el(-200,-62,42,66,.3),C.bl)}),g.tail)}
function arm(s,g,Wb,Hb,a){at(s*Wb*.6,-Hb*.74,0,()=>{c.rotate(-a);
 for(let i=-1;i<2;i++)at(i*11,92+(i?0:5),-i*.35,()=>form(()=>{c.moveTo(-6,-6);c.quadraticCurveTo(-5,8,0,15);c.quadraticCurveTo(5,8,6,-6)},'#33203a',0,2));
 form(()=>el(0,80,21,20),C.ws);
 form(()=>{c.moveTo(-20,0);c.bezierCurveTo(-26,30,-32,52,-29,74);c.lineTo(-17,68);c.lineTo(-7,82);c.lineTo(4,69);c.lineTo(15,80);c.lineTo(28,70);c.bezierCurveTo(29,46,25,22,18,-4);c.quadraticCurveTo(0,-20,-20,0)},C.fur,()=>blob(()=>{c.moveTo(6,-20);c.quadraticCurveTo(16,40,6,90);c.lineTo(50,90);c.lineTo(50,-20)},C.dk))},s*g.lim,g.lim)}
function menki(g0){const n=STAGES[stage+1],g={...g0,lim:.62+.38*Math.min(g0.bh,1)},fat=preview||!n?.5:clamp((ST.total-ST.etapas[stage])/(ST.etapas[stage+1]-ST.etapas[stage]),0,1);
 const Hb=215*g.bh*(1-P.sleep*.32),Wb=112*(g.bw+fat*.12)*(1+P.sleep*.14);
 if(g.old)tail(g,Wb,.62);tail(g,Wb,0);
 const hy=-Hb-62*g.hr+P.headY+P.sleep*Hb*.42;
 at(0,hy,P.tilt,()=>{ear(-1,g);ear(1,g)});
 form(()=>{c.moveTo(-50,-Hb);c.bezierCurveTo(-Wb*.98,-Hb*.82,-Wb*1.22,-Hb*.08,-Wb*.55,-4);c.quadraticCurveTo(0,9,Wb*.55,-4);c.bezierCurveTo(Wb*1.22,-Hb*.08,Wb*.98,-Hb*.82,50,-Hb)},C.fur,()=>{
  blob(()=>el(-Wb*.8,-Hb*.62,20,50,.35),C.lt);blob(()=>{c.moveTo(Wb*.55,-Hb);c.quadraticCurveTo(Wb*1.05,-Hb*.3,Wb*.1,20);c.lineTo(Wb*2,20);c.lineTo(Wb*2,-Hb)},C.dk);
  blob(()=>el(0,-Hb*.42,Wb*.7,Hb*.46),C.wh);blob(()=>{c.ellipse(0,-Hb*.42,Wb*.7,Hb*.46,0,-.5,PI*.8);c.quadraticCurveTo(Wb*.42,-Hb*.12,Wb*.6,-Hb*.64)},C.ws)});
 if(g.rune){const s=g.old?(sin(T*3)>0?'#35c4f2':'#28aee0'):'#7f93e0';at(0,-Hb*.33,sin(T*2.2)*.02,()=>{line(()=>{c.moveTo(-26,-32);c.bezierCurveTo(-4,-58,34,-36,18,-8);c.bezierCurveTo(8,8,-22,6,-16,30);c.quadraticCurveTo(-4,44,18,30)},11,s);line(()=>{c.moveTo(18,30);c.quadraticCurveTo(32,20,30,8)},6,s)},g.bw*.85);if(g.old)for(const k of[-1,1])blob(()=>el(k*Wb*.52,-Hb*.36,6,11,k*.3),s)}
 for(const s of[-1,1])at(s*Wb*.7,-12,s*.12,()=>form(()=>el(0,0,43,26),C.fur,()=>{blob(()=>el(8,17,46,18),C.dk);blob(()=>el(0,8,25,15),C.ws)}),g.lim),at(s*Wb*.7,-30*g.lim,0,()=>{line(()=>{c.moveTo(-11,-3);c.lineTo(-10,8);c.moveTo(11,-3);c.lineTo(10,8)},3)},g.lim);
 if(g.scarf)at(0,-Hb+24,0,()=>{at(48,14,.25+sin(T*2.4)*.12,()=>form(()=>{c.moveTo(-8,-6);c.quadraticCurveTo(42,-12,62,28);c.quadraticCurveTo(44,24,36,38);c.quadraticCurveTo(14,30,-8,14)},C.sc,()=>blob(()=>el(20,34,50,18,.4),C.s2)));
  form(()=>{c.moveTo(-80,-26);c.quadraticCurveTo(0,24,80,-26);c.quadraticCurveTo(94,-2,72,16);c.quadraticCurveTo(0,50,-72,16);c.quadraticCurveTo(-94,-2,-80,-26)},C.sc,()=>{blob(()=>{c.moveTo(-90,18);c.quadraticCurveTo(0,34,90,2);c.lineTo(90,60);c.lineTo(-90,60)},C.s2)})});
 arm(-1,g,Wb,Hb,P.aL);arm(1,g,Wb,Hb,P.aR);
 if(g.scarf&&P.sleep<.5)at(0,-Hb+(g.gem?64:50),sin(T*2)*.06,()=>{if(g.gem){form(()=>el(0,0,28,30),C.au,()=>blob(()=>el(14,12,24,26),C.a2));form(()=>el(0,1,20,22),'#4cb8ec',()=>{blob(()=>el(7,10,18,16),'#2583c4');blob(()=>el(-7,-8,7,5,-.5),'#fff')},2.4)}else form(()=>c.roundRect(-14,-14,28,26,9),C.s2)});
 at(0,hy,P.tilt,()=>head(g),g.hr)}
const eggP=()=>{c.moveTo(0,-262);c.bezierCurveTo(72,-262,112,-150,112,-94);c.bezierCurveTo(112,-26,62,0,0,0);c.bezierCurveTo(-62,0,-112,-26,-112,-94);c.bezierCurveTo(-112,-150,-72,-262,0,-262)};
const ZZ=[[-130,-150],[-86,-128],[-56,-158],[-22,-130],[14,-160],[48,-130],[84,-156],[130,-132]];
function shell(top){c.save();path(()=>{ZZ.forEach(p=>c.lineTo(...p));c.lineTo(140,top?-300:20);c.lineTo(-140,top?-300:20);c.closePath()});c.clip();
 form(eggP,'#e6e9ff',()=>{blob(()=>{c.moveTo(60,-270);c.quadraticCurveTo(90,-90,-30,10);c.lineTo(140,10);c.lineTo(140,-270)},'#c3caf3');
  blob(()=>el(-74,-60,30,22,.4),C.fur);blob(()=>el(56,-46,36,26,-.3),C.fur);blob(()=>el(-14,-22,18,11),C.bl);blob(()=>el(-34,-214,26,16,-.5),C.fur);blob(()=>el(42,-196,17,12,.5),C.bl);blob(()=>el(-52,-178,10,26,.4),'#fff')},4);c.restore();
 c.save();path(eggP);c.clip();line(()=>ZZ.forEach(p=>c.lineTo(...p)),4);c.restore()}
function egg(){at(0,0,sin(T*2.4)*.035+P.tilt,()=>{const up=50+P.mouth*34-P.sleep*42+sin(T*2.2)*3;
 const g={hr:.55,wing:.45,nf:3};
 at(0,-138-up*.4,0,()=>{form(()=>el(0,0,97,78),C.fur,()=>{blob(()=>el(-34,8,36,40),C.wh);blob(()=>el(34,8,36,40),C.wh);blob(()=>el(0,50,60,40),C.wh)});eyes(34,-6,.8);mouth(17,.62)});
 shell(0);at(0,-up,P.mouth*-.09,()=>{at(0,-206,0,()=>{ear(-1,g);ear(1,g)});shell(1)})})}
function food(i,x,y,s,r){c.save();c.translate(x,y);c.rotate(r);c.drawImage(FOODS[i].img,-s/2,-s/2,s,s);c.restore()}
function draw(){
 c.setTransform(DPR*K,0,0,DPR*K,W/2*DPR,H*.87*DPR);c.clearRect(-2000,-2000,4000,4000);c.lineJoin=c.lineCap='round';
 const g=g0(),j=P.jump;
 blob(()=>el(0,2,(stage?155*g.bw:105)*g.s*(1-j/260),17*(1-j/260)),'#7d2f55');
 if(act&&act.n=='evolve'){const p=act.t/3,q=sin(p*PI);for(let i=0;i<14;i++)at(0,-210,i*PI/7+T*.5,()=>blob(()=>{c.moveTo(0,0);c.lineTo(-34,-470*q);c.lineTo(34,-470*q)},'#fffbe6'))}
 at(0,-j,0,()=>stage?menki(g):egg(),g.s*(1+P.sq),g.s*(1-P.sq));
 drawPack();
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
