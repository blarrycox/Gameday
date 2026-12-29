/* A pass that comes down in a receiver's reach is never "overthrown", the man who goes for it is the man who gets it, breakups are visible,
   and an incomplete ball bounces and rolls. node tests/catch-bug.js [throws]   SRC=folder runs it on another copy. Must end "issues 0" */
const ROOT=(process.env.SRC||require('path').join(__dirname,'..'))+'/',fs=require('fs');
let sd=11;Math.random=()=>{sd=sd+0x6D2B79F5|0;let t=Math.imul(sd^sd>>>15,1|sd);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
global.window={addEventListener(){},devicePixelRatio:1};global.ResizeObserver=class{observe(){}};global.requestAnimationFrame=()=>0;global.performance={now:()=>0};global.setTimeout=()=>0;
const ld=s=>s.replace(/^window\.(\w+)=/m,'window.$1=global.$1=');for(const f of ['teams.js','world.js','engine.js','field.js'])eval(ld(fs.readFileSync(ROOT+f,'utf8')));
const F=window.Field,B=window.FBS.byId,R=Math.random,H=Math.hypot,N=+process.argv[2]||2500;let issues=0;const bad=(m)=>{issues++;if(issues<14)console.log('  ISSUE',m)};
const EL=s=>s.O.filter(p=>p.route),go=(id,o)=>{F.setup(Object.assign({los:35,togo:10,down:1,off:{t:B.lsu,home:true},def:{t:B.uga,home:false},runoff:18},o||{}));F.setPlay(F.PLAYS.find(p=>p.id===id));F.snap();return F.state};
const run=(s,f)=>{let t=0;while(s.phase==='live'&&t<20){f&&f(s);F.tick(1/60);t+=1/60}return s.res};
/* 1. one play by hand: the ball is led to a crossing receiver while another man is standing closer to the spot when it leaves */
{let wrong=0,n=0;for(let i=0;i<60;i++){const s=go('mesh');for(const d of s.D){d.x=d.pos[0]==='D'?d.x:2;d.y=95;d.stun=99}const a=s.O.find(p=>p.pos==='SL'),b=s.O.find(p=>p.pos==='WR2');for(let k=0;k<50;k++)F.tick(1/60);if(s.phase!=='live')continue;
  a.x=46;a.y=55;a.vx=-7.4;a.vy=0;a.route=[[4,55]];a.ri=0;a.stopped=false;b.x=36.5;b.y=57.6;b.vx=0;b.vy=7.5;b.route=[[36.5,99]];b.ri=0;b.stopped=false;for(const p of EL(s))if(p!==a&&p!==b){p.route=null}
  if(!F.throwSpot(37,55,null))continue;const T=s.ball.T;s.ball.tx=46-7.4*T;s.ball.ty=55;n++;const r=run(s,q=>{if(q.carrier)q.carrier.y=100});if(s.caught!==a&&!/drops|tipped/.test((r&&r.text)||'')&&!(s.caught&&s.grade&&/TIP/.test(s.grade.txt)))wrong++}
 console.log('led to the crosser, another man nearer at first:',n,'throws,',wrong,'went to the wrong man or nobody');if(wrong||n<40)bad('crosser throws went wrong '+wrong+' of '+n)}
/* 2. thousands of ordinary throws at the four levels */
{const c={n:0,inRange:0,ruled:0,sw:0,frozen:0,bu:0,buFar:0,roll:0,still:0,out:0,tip:0,wrongMan:0};
 for(let i=0;i<N;i++){F.setDiff(i%4);const pool=F.PLAYS.filter(p=>p.k==='pass'&&!p.trick),s=go(pool[i%pool.length].id,{los:20+i%60});const at=.9+R()*1.6;let last=null,prev=null,first=null,firstHeld=false;
  const r=run(s,q=>{const b=q.ball;if(b.state==='held'&&!q.carrier&&q.t>at){const e=EL(q),p=e[Math.floor(R()*e.length)];if(!p)return;let tx=p.x,ty=p.y;for(let k=0;k<4;k++){const T=H(tx-q.qb.x,ty-q.qb.y)/28;tx=p.x+p.vx*T;ty=p.y+p.vy*T}F.throwSpot(tx+(R()-.5)*3,ty+(R()-.5)*3,null);return}
   if(b.state==='air'&&!b.tip){if(b.target!==prev&&prev){c.sw++;first=prev}prev=b.target;const rem=b.T-(q.t-b.t0);last={e:EL(q).filter(p=>H(p.x-b.tx,b.ty>p.y?(b.ty-p.y)*.78:p.y-b.ty)<1.35).map(p=>p.name),rem,tip:b.tip};if(first&&first.stopped&&first.route&&first.ri<first.route.length&&!(first.route[first.ri-1]||[])[2]&&first!==b.target)firstHeld=true}
   if(q.carrier&&q.caught&&b.state==='held'&&b.by!==q.carrier)c.wrongMan++;if(q.carrier){q.carrier.x=-1}});
  if(!r||!last)continue;const t=r.text||'';c.n++;if(firstHeld)c.frozen++;
  if(last.rem<.03&&last.e.length&&/pass|inc|int/.test(r.kind)){c.inRange++;if(/overthrown|off target|no receiver/.test(t)){c.ruled++}}
  if(r.kind==='pass'&&s.caught&&r.target!==s.caught.name)c.wrongMan++;
  if(r.kind==='inc'){if(!F._deadTick)continue;const b=s.ball,near=s.D.some(d=>d.reach>0&&H(d.x-b.x,d.y-b.y)<2.1),x0=b.x,y0=b.y,h0=b.h;let hi=0,moved=0,bn=0,pv=b.vh;for(let k=0;k<240;k++){F._deadTick(1/60);moved=Math.max(moved,H(b.x-x0,b.y-y0));if(b.vh>pv+.5)bn++;pv=b.vh;hi=Math.max(hi,b.h);if(![b.x,b.y,b.h,b.rot].every(isFinite)){bad('ball went NaN');break}if(b.x<-7.5||b.x>61||b.y<-12.2||b.y>112.2)c.out++}
   if(b.state==='loose'&&moved>.4&&bn)c.roll++;else{c.still++;if(c.still<4)console.log('   did not bounce:',t,b.state,moved.toFixed(1),bn)}
   if(b.h>.4||H(b.vx,b.vy)>9)bad('ball still flying after 4 s: '+t);
   if(/broken up|knocked loose/.test(t)&&!/tipped/.test(t)){c.bu++;if(!near)c.buFar++}}}
 console.log(JSON.stringify(c));
 if(c.ruled)bad(c.ruled+' of '+c.inRange+' balls that came down in reach were ruled overthrown, off target or nobody there');
 if(c.frozen)bad('the first man stayed frozen on '+c.frozen+' plays');if(c.wrongMan)bad('catch credited to the wrong man '+c.wrongMan);
 if(!F._deadTick)bad('an incomplete ball just stops: no bounce');else{if(c.still)bad(c.still+' incomplete balls did not bounce');if(c.out)bad('ball left the stadium');if(c.buFar)bad(c.buFar+' of '+c.bu+' breakups with no defender near the ball')}}
/* 3. a defender a step away: the better he is, the more he breaks up */
{const rate=(ro,dO)=>{let k=0,n=0;F.setDiff(2);for(let i=0;i<900;i++){const s=go('mesh'),r=s.O.find(p=>p.pos==='WR1'),d=s.D.find(p=>p.pos==='CB1');for(const q of s.D)if(q!==d){q.y=95;q.x=50;q.stun=99}for(let j=0;j<40;j++)F.tick(1/60);if(s.phase!=='live')continue;for(const q of s.O)if(q!==r)q.route=null;
   r.o=ro;d.o=dO;r.x=20;r.y=50;r.vx=r.vy=0;r.route=[[20,50,1]];r.stopped=true;F.throwSpot(20,50,null);s.ball.tx=20;s.ball.ty=50;d.stun=99;d.x=21.2;d.y=50.3;const res=run(s,q=>{r.x=20;r.y=50;d.x=21.2;d.y=50.3;if(q.carrier)q.carrier.x=-1});n++;if(res&&res.kind==='inc')k++}return k/n};
 const a=rate(90,65),b=rate(80,80),c=rate(65,92);console.log('breakups from a step away: star receiver',(a*100).toFixed(0)+'%, even',(b*100).toFixed(0)+'%, star corner',(c*100).toFixed(0)+'%');if(!(a<b-.05&&b<c-.05))bad('ratings do not matter on a breakup from a step away')}
console.log('issues',issues);process.exit(0);
