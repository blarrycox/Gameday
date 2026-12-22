/* how much each skill move is worth, with a test player using it at the right (or wrong) time. All-American unless DIFF=0..3.
   node tests/sim/moves.js [plays]   offense: pocket slide, roll out, pump fake, going up for it, truck, hurdle, dive.  defense: a controlled man who hits, picks, rushes */
const ROOT=require('path').join(__dirname,'..','..')+'/',fs=require('fs');
global.window={addEventListener(){},devicePixelRatio:1};global.ResizeObserver=class{observe(){}};global.requestAnimationFrame=()=>0;global.performance={now:()=>Date.now()};global.setTimeout=()=>0;
const ld=s=>s.replace(/^window\.(\w+)=/m,'window.$1=global.$1=');for(const f of ['teams.js','world.js','engine.js'])eval(ld(fs.readFileSync(ROOT+f,'utf8')));
let src=fs.readFileSync(ROOT+'field.js','utf8');const ai=fs.readFileSync(ROOT+'tests/sim/ai_smart.js','utf8').replace('function aiQB','function botQB').replace('function aiSteer','function botRun').replace(/function lane[\s\S]*?return m}\n/,'');
src=src.replace('/* ---------- loop + draw ---------- */',ai+'\n/* ---------- loop + draw ---------- */').replace('return {famOf,','return {botQB:t=>botQB(t),botRun:p=>botRun(p),near:(x,y)=>nearestD(x,y),goLeft:()=>goLeft(),elig:()=>elig(),famOf,');eval(ld(src));
const F=window.Field,B=window.FBS.byId,N=+process.argv[2]||500;F.setDiff(+(process.env.DIFF||2));
const pairs=[['lsu','uga'],['uga','lsu'],['tex','ala'],['osu','mich'],['ore','usc']],dt=1/60;
const one=o=>{const K={n:0,y:0,cmp:0,att:0,int:0,sack:0,fum:0,runs:0,ry:0,big:0};
 for(let i=0;i<N;i++){const [a,b]=pairs[i%5];F.newGame();F.setup({los:o.los||35,togo:10,down:1+i%3,off:{t:B[a],home:true},def:{t:B[b],home:false},runoff:18,...(o.info||{})});
  const pool=F.PLAYS.filter(p=>!p.trick&&(o.ids?o.ids.includes(p.id):p.k===(o.k||'pass')));F.setPlay(pool[i%pool.length]);F.snap();const s=F.state;s.qbT=(o.qbT||1.7)+Math.random()*.4;let t=0;
  while(s.phase==='live'&&t<20){if(s.ball.state==='held'&&!s.carrier&&s.play.k==='pass'){if(o.pocket)o.pocket(s,F,t);if(s.phase==='live'&&!s.carrier&&s.ball.state==='held')F.botQB(s.t)}
   else if(s.ball.state==='air'&&o.go&&F.canGo()&&F.goLeft()<=o.go())F.goUp();
   else if(s.carrier){F.botRun(s.carrier);if(o.run)o.run(s,F)}
   F.tick(dt);t+=dt}
  const r=s.res;if(!r)continue;K.n++;const y=r.y||0;if(r.kind==='int')K.int++;else K.y+=y;if(r.kind==='pass')K.cmp++;if(/pass|inc|int/.test(r.kind))K.att++;if(r.kind==='sack')K.sack++;if(r.kind==='fumble')K.fum++;if(r.kind==='run'){K.runs++;K.ry+=y}if(y>=20)K.big++}
 return K};
const show=(n,K)=>console.log(n.padEnd(26),'yds/play',(K.y/K.n).toFixed(2),'| cmp%',(100*K.cmp/(K.att||1)).toFixed(0),'int%',(100*K.int/(K.att||1)).toFixed(1),'sack%',(100*K.sack/K.n).toFixed(1),'fum%',(100*K.fum/K.n).toFixed(1),'20+%',(100*K.big/K.n).toFixed(0));
const near=(s,ahead)=>{let b=null,bd=99;for(const d of s.D){if(d.stun>0||d.engaged>s.t)continue;const k=Math.hypot(d.x-s.carrier.x,d.y-s.carrier.y);if(k<bd&&(!ahead||d.y>s.carrier.y-.5)){bd=k;b=d}}return [b,bd]};
const rushD=s=>{let b=null,bd=99;for(const d of s.D)if(d.role==='rush'){const k=Math.hypot(d.x-s.qb.x,d.y-s.qb.y);if(k<bd){bd=k;b=d}}return [b,bd]};
const W=process.argv[3]||'';const T=(n,o)=>{if(!W||n.includes(W))show(n,one(o))};
T('pass: stand still',{});
T('pass: slide from rush',{pocket:(s,F)=>{const [d,k]=rushD(s);F.pocket(k<3?(d.x>s.qb.x?-1:1):0)}});
T('pass: slide, wait longer',{qbT:2.6,pocket:(s,F)=>{const [d,k]=rushD(s);F.pocket(k<3?(d.x>s.qb.x?-1:1):0)}});
T('pass: slide, never set',{qbT:3.4,pocket:(s,F)=>{const [d,k]=rushD(s);F.pocket(k<3?(d.x>s.qb.x?-1:1):0)}});
T('pass: roll out right',{qbT:2.2,pocket:(s,F,t)=>F.pocket(t>.5?1:0)});
T('pass: pump, then throw',{pocket:(s,F,t)=>{if(!s.pumpN&&s.t>1.1)F.pump()}});
const deep=['verts','posts','fade','pashot','flood'];
T('deep: never go up',{ids:deep});T('deep: perfect',{ids:deep,go:()=>.02});T('deep: human timing',{ids:deep,go:()=>(Math.random()+Math.random()+Math.random()-1.5)*.22});T('deep: always early',{ids:deep,go:()=>.35});
const mv=(f,d)=>({k:'run',run:(s,F)=>{const [q,k]=near(s,1);if(k<(d||2.2))F[f]()}});
T('run: no moves',{k:'run'});for(const f of ['juke','spin','stiff','truck','hurdle'])T('run: '+f,mv(f));T('run: dive at contact',mv('dive',1.9));
T('run: tired back (20%)',{k:'run',info:{backE:.2}});
/* defense: your called zone against their offense, with one man controlled by a test player */
const def=(n,pos,fn)=>{if(W&&!n.includes(W))return;F.setCtl(pos);F.setCpuSpeed(1);const K={n:0,y:0,cmp:0,att:0,int:0,sack:0,fum:0,big:0};for(let i=0;i<N;i++){const [a,b]=pairs[i%5];F.setup({los:35,togo:10,down:1+i%3,off:{t:B[a],home:true},def:{t:B[b],home:false},runoff:18,dcall:'zone'});F.cpuRun();const s=F.state;let t=0;while(s.phase==='live'&&t<20){if(fn&&s.ctl)fn(s,F);F.tick(dt);t+=dt}
  const r=s.res;if(!r)continue;K.n++;const y=r.y||0;if(r.kind==='int')K.int++;else K.y+=y;if(r.kind==='pass')K.cmp++;if(/pass|inc|int/.test(r.kind))K.att++;if(r.kind==='sack')K.sack++;if(r.kind==='fumble')K.fum++;if(y>=20)K.big++}show(n,K)};
const chase=(s,x,y)=>{s.ctlT={x,y}},go=(s,F)=>{const c=s.carrier,d=s.ctl,b=s.ball;if(c){chase(s,c.x+c.vx*.3,c.y+c.vy*.3);if(Math.hypot(c.x-d.x,c.y-d.y)<2.6)F.bigHit()}else if(b.state==='air'){if(Math.hypot(b.tx-d.x,b.ty-d.y)<9){chase(s,b.tx,b.ty);if(Math.hypot(b.x-d.x,b.y-d.y)<2.6)F.playBall(s.want||'pick')}else s.ctlT=null}else s.ctlT=null};
def('defense: hands off','LB',null);def('defense: LB plays ball','LB',go);def('defense: swats','LB',(s,F)=>{s.want='swat';go(s,F)});def('defense: switches to ball','LB',(s,F)=>{const T=s.carrier||(s.ball.state==='air'?{x:s.ball.tx,y:s.ball.ty}:null);if(T&&Math.hypot(T.x-s.ctl.x,T.y-s.ctl.y)>7&&!(s.sw>s.t)){s.sw=s.t+.3;s.ctlT=null;F.switchD()}go(s,F)});
def('defense: DE rushes','DE',(s,F)=>{if(!s.carrier&&s.ball.state==='held'){chase(s,s.qb.x+1.5,s.qb.y);if(F.ctlBlocked())F.rushMove();else if(Math.hypot(s.qb.x-s.ctl.x,s.qb.y-s.ctl.y)<2.4)F.bigHit()}else go(s,F)});
def('defense: LB blitzes','LB',(s,F)=>{if(!s.carrier&&s.ball.state==='held'){chase(s,s.qb.x,s.qb.y);if(F.ctlBlocked())F.rushMove()}else go(s,F)});
