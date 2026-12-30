/* Kicks you play yourself: field goals and punts seen from behind the kicker, and the rush when you go for a block.
   Kick.play({kind:'fg'|'punt', dist, need, ...}) resolves to what happened; app.js hands that to the engine, which keeps score.
   One button does it all (finger, mouse, keyboard or controller): press to snap, press again to kick. Drag, the arrows or the left stick aim. */
window.Kick=(function(){
const F=window.Field,R=Math.random,cl=(x,a,b)=>Math.max(a,Math.min(b,x)),$=i=>document.getElementById(i),esc=window.CFB.esc;
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const nrm=()=>Math.sqrt(-2*Math.log(1-R()))*Math.cos(6.2832*R());
/* half-width of the goal in yards, and how far off line a kicker of this quality is, so an aimed, well-timed kick goes in about as often as the sim says */
const HW=3.08;function spread(p){let lo=.2,hi=4;const P=z=>{let s=0;for(let i=0;i<60;i++){const x=z*(i+.5)/60;s+=Math.exp(-x*x/2)}return s*z/60*.79788};for(let i=0;i<24;i++){const m=(lo+hi)/2;if(P(m)<p)lo=m;else hi=m}return HW/lo}
const need=d=>cl(.5+(d-20)*.0105,.45,.92),drift=(w,d)=>w&&w.mph>=3?w.dir*w.mph*d*.006:0;
/* what a kick does. aim = yards left (-) or right (+) of center where it's pointed; p = the bar, 0 to 1; late = seconds past the top */
function fgResult(o,aim,p,late){const sd=spread(cl(o.pct,.25,.985))*(1+late*.8),x=aim+drift(o.wind,o.dist)+nrm()*sd,n=need(o.dist),short=p<n-.02,reach=o.dist*Math.min(1.25,p/n);
 if(R()<cl(.012+Math.max(0,late-.15)*.75,0,.9))return {block:1,x:0,reach:0};return {made:!short&&Math.abs(x)<HW,short,x,reach}}
const PD=p=>.42+.58*p;
function puntResult(o,aim,p,late){if(R()<cl(.006+Math.max(0,late-.25)*.7,0,.9))return {block:1,x:0,reach:0};
 let d=o.max*PD(p)+nrm()*2.6,x=aim*PD(p)+drift(o.wind,d)*.7+nrm()*1.8,oob=0;if(Math.abs(x)>26.6){d*=26.6/Math.abs(x);x=Math.sign(x)*26.8;oob=1}d=Math.max(12,Math.round(d));return {x,reach:d,dist:d,oob}}
/* going for the block: how fast you got off the ball */
const jump=r=>r<.2?.42:r<.28?.3:r<.36?.18:r<.46?.09:.03;

let live=null;
function play(o){return new Promise(res=>{
 const st=$('stage'),el=document.createElement('div'),rush=!!o.rush,fg=o.kind==='fg',w=o.wind||{mph:0,dir:1};el.className='kick kf';
 const title=rush?`Go for the block: ${fg?`${o.dist}-yard field goal`:'punt'}`:fg?`${o.dist}-yard field goal`:'Punt';
 el.innerHTML=`<canvas></canvas><div class="kfh"><b>${title}</b><span id="kMsg">${rush?'Press the moment the ball is snapped. Jump early and it\'s a flag':fg?'Line it up. Press to snap, press again in the green':'Pick a spot. Press to snap, press again to kick'}</span></div>${w.mph>=3?`<div class="kfw"><i style="transform:scaleX(${w.dir})"><svg viewBox="0 0 40 20" aria-hidden="true"><path d="M2 10h30M23 2l10 8-10 8" fill="none" stroke="currentColor" stroke-width="4"/></svg></i>${w.mph} mph</div>`:''}
  <div class="kfc">${rush?'':'<div class="kfb" aria-hidden="true"><i class="z"></i><i class="f"></i></div>'}<div class="kfr">${rush?'':'<button id="kL" aria-label="Aim left">◀</button>'}<button id="kGo">${rush?'Go':'Snap'}</button>${rush?'':'<button id="kR" aria-label="Aim right">▶</button>'}</div></div>`;
 st.appendChild(el);const cv=el.querySelector('canvas'),g=cv.getContext('2d'),msg=el.querySelector('#kMsg'),bar=el.querySelector('.f'),go=el.querySelector('#kGo');
 let Wp=0,Hp=0,dpr=1,f=0,hor=0,cx0=0;const cam={y:-10.5,z:3.1},ups=fg?o.dist:Math.max(30,o.toGoal+10+14);
 function size(){const r=el.getBoundingClientRect();Wp=r.width;Hp=r.height;dpr=Math.min(2,devicePixelRatio||1);cv.width=Wp*dpr;cv.height=Hp*dpr;cx0=Wp/2;hor=Hp*(Hp<420?.36:.4);f=Math.min(Math.max(Wp*1.25,Hp*.95),Hp*1.7)}size();
 const Pj=(x,y,z)=>{const d=Math.max(.6,y-cam.y),k=f/d;return [cx0+x*k,hor+(cam.z-(z||0))*k,k]};
 const lim=fg?9:48;let aim=0,hold=0,phase='aim',t0=0,p=0,late=0,out=null,ball=null,done=false,last=performance.now(),raf=0,snapAt=0,twitch=0,react=null,early=false,T0=performance.now();
 const rise=(o.clutch?.86:1)*(fg?1.02:1.1),n=fg?need(o.dist):0;
 if(!rush){const z=el.querySelector('.z');z.style.left=(fg?n*100:0)+'%';z.style.width=(fg?(1-n)*100:100)+'%';if(!fg)z.style.opacity=.35}
 else snapAt=performance.now()+1100+R()*1900,twitch=snapAt-500-R()*300;
 /* the men: your line seen from behind, theirs coming at you */
 const kitK=o.kitK,kitD=o.kitD,men=[],sk=i=>(i*7+3)%6,num=i=>[52,68,74,61,77,85,88][i%7];
 const lineY=fg?7:14;for(let i=0;i<7;i++)men.push({k:kitK,x:(i-3)*1.35,y:lineY,s:-1,big:i<5,i,num:num(i)});
 for(let i=0;i<8;i++)men.push({k:kitD,x:(i-3.5)*1.35,y:lineY+1.6,s:1,big:i%3<2,i:i+9,num:[91,95,44,9,98,55,24,33][i],r:1,sp:1.5+R()*1.4});
 if(fg)men.push({k:kitK,x:-.55,y:.3,s:0,holder:1,i:20,num:16});const kicker={k:kitK,x:fg?-1.6:0,y:fg?-2.4:-1.2,s:-1,kick:1,i:21,num:o.knum||47,lk:o.klk};men.push(kicker);
 const blk=men.filter(m=>m.r)[3+(R()*2|0)];
 const pose=(m,t)=>{let S={sx:0,sy:m.s||-1,bw:m.big?1.12:1,big:!!m.big,sk:m.lk?m.lk[0]:sk(m.i),skin:F.SKIN[m.lk?m.lk[0]:sk(m.i)],visor:m.lk?!!m.lk[1]:0,sleeve:m.lk?!!m.lk[2]:0};const run=m.go?performance.now()/90+m.i:0;
  if(m.holder)S=Object.assign(S,{sx:1,sy:0,legs:[[1.5,2.2,.05],[.3,1.9,.05]],hands:[[.1,.5,-.55],[-.1,.5,-.6]],lean:.35});
  else if(m.kick){const q=m.q||0;S.legs=q>0?[[-.9+q*2.1,q<.45?1.3:.15,.05],[-.05,.1,.05]]:m.go?[[Math.sin(run)*.7,.5,.08],[-Math.sin(run)*.7,.5,.08]]:[[.05,.12,.12],[-.05,.12,.12]];S.hands=q>0?[[.65,.1,-.1],[-.6,.35,.05]]:fg?[[.4,.12,-.6],[-.4,.12,-.6]]:[[.2,.45,-.25],[-.2,.45,-.25]];S.lean=q>0?-.12:.08}
  else if(m.go)S.legs=[[Math.sin(run)*.85,.7+Math.cos(run)*.5,.1],[-Math.sin(run)*.85,.7-Math.cos(run)*.5,.1]],S.hands=m.up?[[.25,.2,.75],[-.25,.2,.75]]:[[.35,.35,-.25],[-.35,.35,-.25]],S.lean=.25,S.hop=m.up||0;
  else if(m.eng)S.legs=[[.5,.9,.2],[.2,.8,.2]],S.hands=[[.3,.5,-.05],[-.3,.5,-.05]],S.lean=.4;
  else S.legs=[[.75,1.35,.2],[.65,1.3,.2]],S.hands=[[.3,.42,-.55],[-.25,.35,-.5]],S.lean=.75;return S};
 const quad=(a,b,c,d,col)=>{g.fillStyle=col;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.lineTo(c[0],c[1]);g.lineTo(d[0],d[1]);g.closePath();g.fill()};
 const day=o.day==='day',crowd=[];for(let i=0;i<900;i++)crowd.push([R(),R(),[o.home,'#e9e6df',o.home,o.away,'#20262c'][i%5],R()]);
 function field(){const sky=g.createLinearGradient(0,0,0,hor);if(day){sky.addColorStop(0,'#5fa3d8');sky.addColorStop(1,'#cfe6f3')}else{sky.addColorStop(0,'#0a1020');sky.addColorStop(1,'#26344a')}g.fillStyle=sky;g.fillRect(0,0,Wp,hor+2);
  /* the stands behind the end zone */
  const by=ups+14,a=Pj(-60,by,0),top=Pj(0,by,Math.max(13,ups*.28))[1],bh=a[1]-top;g.fillStyle=day?'#4a525a':'#1b222a';g.fillRect(0,top,Wp,bh);const cs=Math.max(1.6,Hp/300);for(const c of crowd){g.fillStyle=c[2];g.globalAlpha=.55+c[3]*.4;const yy=out&&out.made?Math.sin(performance.now()/110+c[3]*9)*cs:0;g.fillRect(c[0]*Wp,top+4+c[1]*(bh-8)+yy,cs,cs*1.3)}g.globalAlpha=1;
  g.fillStyle=o.home;g.fillRect(0,a[1]-Math.max(3,bh*.12),Wp,Math.max(3,bh*.12));
  g.fillStyle='#2f7d3b';g.fillRect(0,a[1],Wp,Hp-a[1]);
  const goal=fg?ups-10:o.toGoal+14,e=[Pj(-26.6,goal,0),Pj(26.6,goal,0),Pj(26.6,goal+10,0),Pj(-26.6,goal+10,0)];
  for(let y=Math.floor(-9/5)*5+goal%5;y<goal;y+=5){const y0=Math.max(-9.5,y),y1=Math.min(goal,y+5);if(y1<=y0)continue;if(Math.round((goal-y)/5)%2)quad(Pj(-26.6,y0),Pj(26.6,y0),Pj(26.6,y1),Pj(-26.6,y1),'#358843');
   const q=Pj(-26.6,y1),r=Pj(26.6,y1);g.strokeStyle='rgba(255,255,255,.72)';g.lineWidth=Math.max(1,q[2]*.1);g.beginPath();g.moveTo(q[0],q[1]);g.lineTo(r[0],r[1]);g.stroke()}
  quad(...e,o.home);g.strokeStyle='#fff';g.lineWidth=Math.max(1.5,e[0][2]*.25);g.beginPath();g.moveTo(e[0][0],e[0][1]);g.lineTo(e[1][0],e[1][1]);g.stroke();
  for(const sx of[-26.6,26.6]){const q=Pj(sx,-9),r=Pj(sx,goal+10);g.lineWidth=2;g.beginPath();g.moveTo(q[0],q[1]);g.lineTo(r[0],r[1]);g.stroke()}
  /* the goalposts */
  const py=goal+10,c0=Pj(0,py,0),k=c0[2],cb=Pj(0,py,3.33)[1],tp=Pj(0,py,13)[1],L=c0[0]-HW*k,Rr=c0[0]+HW*k,lw=Math.max(2.4,k*.24);g.lineCap='round';
  for(const [col,l] of[['rgba(0,0,0,.55)',lw+2.4],['#ffd21f',lw]]){g.strokeStyle=col;g.lineWidth=l;g.beginPath();g.moveTo(c0[0],c0[1]);g.lineTo(c0[0],cb);g.moveTo(L,tp);g.lineTo(L,cb);g.lineTo(Rr,cb);g.lineTo(Rr,tp);g.stroke()}
  if(w.mph>=3){const fl=Math.min(1,w.mph/16)*k*1.7*w.dir+k*.2*w.dir,wv=Math.sin(performance.now()/160)*k*.15;g.fillStyle='#ff5a1f';for(const x of[L,Rr]){g.beginPath();g.moveTo(x,tp);g.lineTo(x+fl,tp+k*.25+wv+(1-Math.min(1,w.mph/16))*k);g.lineTo(x,tp+k*.55);g.fill()}}}
 function aimArt(){if(rush||phase==='fly'||phase==='end')return;g.setLineDash([8,8]);g.strokeStyle='#ffd21f';g.lineWidth=3;g.beginPath();
  if(fg){const a=Pj(0,0,0),b=Pj(aim,ups,3.33);g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();g.setLineDash([]);g.fillStyle='#ffd21f';g.strokeStyle='#14181c';g.lineWidth=2;const s=Math.max(9,b[2]*.6);g.beginPath();g.moveTo(b[0],b[1]-s*2.2);g.lineTo(b[0]-s,b[1]-s*3.6);g.lineTo(b[0]+s,b[1]-s*3.6);g.closePath();g.fill();g.stroke()}
  else{const q=phase==='bar'?p:1,d=o.max*PD(q),x=aim*PD(q),k=Math.min(1,26.6/Math.max(.01,Math.abs(x)));const a=Pj(0,0,0),b=Pj(x*k,d*k,0);g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();g.setLineDash([]);const out2=k<1,tb=!out2&&d>=o.toGoal;g.strokeStyle=tb?'#ff6a5a':'#ffd21f';g.lineWidth=3.5;g.beginPath();g.ellipse(b[0],b[1],Math.max(10,b[2]*1.9),Math.max(4,b[2]*.75),0,0,7);g.stroke();
   const y=o.toGoal-d*k,tx=tb?'Touchback':out2?`Out at the ${Math.max(1,Math.round(y))}`:`${Math.round(d)} yards`;g.font=`800 ${Math.round(cl(Wp*.04,15,20))}px "Saira Condensed","Barlow Condensed",sans-serif`;g.textAlign='center';g.lineWidth=4;g.strokeStyle='rgba(0,0,0,.7)';const tX=cl(b[0],60,Wp-60),tY=b[1]-Math.max(14,b[2]*1.2);g.strokeText(tx,tX,tY);g.fillStyle='#fff';g.fillText(tx,tX,tY)}g.setLineDash([])}
 function draw(now){g.setTransform(dpr,0,0,dpr,0,0);field();const L=men.slice().sort((a,b)=>b.y-a.y);let shown=!ball;const drawBall=()=>{shown=true;const q=Pj(ball.x,ball.y,ball.z),s=Pj(ball.x,ball.y,0);g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.ellipse(s[0],s[1],Math.max(2,s[2]*.25),Math.max(1,s[2]*.09),0,0,7);g.fill();F._figs(a=>{a.set(g,dpr);a.football(q[0],q[1],Math.max(14,q[2]*.95),ball.rot||0);a.back()})};
  for(const m of L){if(!shown&&ball.y>m.y)drawBall();const q=Pj(m.x,m.y,0),u=q[2]*.78;if(q[1]>Hp+u*3)continue;g.fillStyle='rgba(0,0,0,.28)';g.beginPath();g.ellipse(q[0],q[1],u*.7,u*.2,0,0,7);g.fill();F._figs(a=>{a.set(g,dpr);g.save();g.translate(q[0],q[1]-(m.up||0)*u);try{a.figure({num:m.num},m.k,u,pose(m,now))}finally{g.restore();a.back()}})}
  if(!shown)drawBall();aimArt()}
 function finish(){if(done)return;done=true;cancelAnimationFrame(raf);removeEventListener('resize',size);removeEventListener('keydown',keys);live=null;el.remove();res(out)}
 function launch(now){phase='fly';t0=now;try{SFX.kick()}catch(e){}
  if(rush){const c=early?0:jump(react==null?9:react);out={early,block:!early&&R()<c?1:0,react};if(!out.block&&!early&&R()<(react!=null&&react<.36?.05:.02))out.rough=1;if(!out.block&&!early){const r=o.make();Object.assign(out,r)}}
  else out=(fg?fgResult:puntResult)(o,aim,p,late);
  if(rush)for(const m of men)if(m.r&&m!==blk)m.eng=1;
  const cue={early:'Offside. You jumped too soon',block:'BLOCKED!',rough:'You hit the kicker. Flag!'};out.txt=out.early?cue.early:out.block?cue.block:out.rough?cue.rough:'';if(out.block){blk.up=.9;blk.go=1;blk.y=Math.min(blk.y,2.6);blk.x=0;try{SFX.hit&&SFX.hit()}catch(e){}}
  const T=calm()?.7:out.block?1.1:fg?1.15+o.dist*.012:2.1;out.T=T;go.disabled=true}
 function press(){const now=performance.now();if(done)return;if(phase==='end')return finish();if(phase==='fly')return;if(now-T0<250)return;
  if(rush){if(phase!=='aim'&&phase!=='snap')return;if(react!=null||early)return;if(now<snapAt){early=true;phase='early';msg.textContent='You jumped early!';setTimeout(()=>launch(performance.now()),500);return}react=(now-snapAt)/1000;blk.go=1;msg.textContent=react<.28?'Great jump!':react<.4?'Good jump':'A step late';return}
  if(phase==='aim'){phase='bar';t0=now;go.textContent='Kick';msg.textContent=fg?'Press in the green':'Press for the distance you want';ball={x:0,y:lineY,z:.5,rot:0};try{SFX.catchS&&SFX.catchS()}catch(e){}}
  else if(phase==='bar'&&now-t0>140)launch(now)}
 function loop(now){if(done)return;if(!el.isConnected){done=true;removeEventListener('resize',size);removeEventListener('keydown',keys);live=null;return}const dt=Math.min(.05,(now-last)/1000);last=now;
  if(phase==='aim'||phase==='bar')aim=cl(aim+hold*dt*(fg?5:34),-lim,lim);
  if(rush&&phase==='aim'){if(twitch&&now>twitch&&now<twitch+130)men[2].x+=Math.sin(now/12)*.02;if(now>=snapAt){phase='snap';t0=now;ball={x:0,y:lineY,z:.5,rot:0};msg.textContent='Snap!';for(const m of men)if(m.r)m.go=1;blk.go=0}}
  if(phase==='bar'||phase==='snap'){const t=(now-t0)/1000,q=cl(t/.32,0,1);ball.y=lineY*(1-q);ball.z=fg?.5*(1-q)+.25:1.1+Math.sin(q*3.1)*.4;ball.rot=t*14*(1-q);if(q>=1)ball.rot=fg?Math.PI/2:.4;
   for(const m of men){if(m.r&&phase==='bar'){m.go=t<.25||m.sp>2.6;m.eng=!m.go;m.y=Math.max(m.sp>2.6?2.2:lineY+.7,m.y-dt*(m.sp>2.6?2.4:1.5))}else if(m.r&&m===blk&&react!=null)m.y=Math.max(2.2,m.y-dt*(8-react*9)),m.x*=1-dt*2;else if(m.r&&phase==='snap')m.y=Math.max(lineY+.6,m.y-dt*2);else if(!m.r&&!m.kick&&!m.holder)m.eng=1}
   if(phase==='bar'){p=t<rise?t/rise:Math.max(.25,1-(t-rise)*.55);late=Math.max(0,t-rise);bar.style.width=p*100+'%';bar.classList.toggle('ok',fg&&p>=n);if(late>.95)launch(now)}
   if(phase==='snap'){if(t>1.05){launch(now)}else if(t>.75)kicker.q=(t-.75)/.3*.5}
   if(fg&&t>.45&&phase==='bar'){kicker.go=0}}
  if(phase==='fly'){const t=(now-t0)/1000,T=out.T,q=cl(t/T,0,1);kicker.go=0;kicker.q=Math.min(1,.4+t*4);if(fg&&t<.2){kicker.x=-.5;kicker.y=-.5}
   if(out.early){ball=ball||null}else if(out.block){const c=cl(t/.18,0,1);ball={x:Math.sin(c*2)*(c<1?0:1.5*(t-.18)),y:c<1?2.4*c:2.4-(t-.18)*7,z:c<1?.3+1.9*c:Math.abs(2.2-(t-.18)*3.4),rot:t*16}}
   else if(ball){const D=fg?(out.made?o.dist+7:Math.max(12,out.reach)):out.reach,h=fg?Math.min(9,4+o.dist*.12):15,end=fg&&!out.short?3+HW:0;ball.y=D*q;ball.x=(fg?out.x*D/o.dist:out.x)*q*(.55+.45*q);ball.z=.3*(1-q)+4*h*q*(1-q)+end*q;ball.rot=fg?t*13:t*22}
   if(q>=1&&phase==='fly'){phase='end';t0=now;
    if(!out.txt)out.txt=fg?(out.made?'GOOD!':out.short?'Short!':out.x<0?'Wide left!':'Wide right!'):out.oob?'Out of bounds. No return':out.reach>=o.toGoal?'Touchback':`${out.reach} yards`;
    msg.textContent=out.txt;msg.className='big';go.disabled=false;go.textContent='Continue';if(out.made||out.block){try{SFX.roar&&SFX.roar(.9)}catch(e){}}}}
  if(phase==='end'&&now-t0>1500)return finish();
  if(!done){draw(now);raf=requestAnimationFrame(loop)}}
 const keys=e=>{if(/INPUT|SELECT|TEXTAREA/.test(e.target.tagName||''))return;if(e.key===' '||e.key==='Enter'){if(e.repeat)return;e.preventDefault();press()}else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();aim=cl(aim+(e.key==='ArrowLeft'?-1:1)*(fg?.4:1.6),-lim,lim)}};
 addEventListener('keydown',keys);addEventListener('resize',size);
 /* the button acts the moment it's touched; the click that follows is ignored */
 let tap=-1e9;go.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();tap=performance.now();press()});go.onclick=e=>{e.stopPropagation();if(performance.now()-tap>450)press()};
 for(const [id,d] of[['#kL',-1],['#kR',1]]){const b=el.querySelector(id);if(!b)continue;b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();b.setPointerCapture&&b.setPointerCapture(e.pointerId);hold=d;aim=cl(aim+d*(fg?.35:1.2),-lim,lim)});for(const k of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(k,()=>{hold=0})}
 let dx=null;cv.addEventListener('pointerdown',e=>{if(rush||phase==='end')return press();dx=[e.clientX,aim];cv.setPointerCapture&&cv.setPointerCapture(e.pointerId)});
 cv.addEventListener('pointermove',e=>{if(!dx||phase!=='aim'&&phase!=='bar')return;const k=fg?f/(ups-cam.y):f/(o.max-cam.y);aim=cl(dx[1]+(e.clientX-dx[0])/k*(fg?1:.9),-lim,lim)});for(const k of['pointerup','pointercancel'])cv.addEventListener(k,()=>{dx=null});
 live={el,press,stick:v=>{hold=Math.abs(v)>.2?v:0},get s(){return {phase,p,aim,need:n,out,snapAt,drift:drift(w,o.dist||0)}},aimTo:v=>{aim=cl(v,-lim,lim)}};
 raf=requestAnimationFrame(loop)})}
return {play,fgResult,puntResult,jump,need,drift,spread,HW,get live(){return live}};
})();
