/* does skill beat button mashing? A runner who never uses a move, one who mashes one button all the way, and one who waits for the
   tackler and reacts like a person (a quarter second late, give or take). All four levels.   node tests/sim/feel.js [plays] [0..3] */
const ROOT=require('path').join(__dirname,'..','..')+'/',fs=require('fs');
global.window={addEventListener(){},devicePixelRatio:1};global.ResizeObserver=class{observe(){}};global.requestAnimationFrame=()=>0;global.performance={now:()=>Date.now()};global.setTimeout=()=>0;
const ld=s=>s.replace(/^window\.(\w+)=/m,'window.$1=global.$1=');for(const f of ['teams.js','world.js','engine.js'])eval(ld(fs.readFileSync(ROOT+f,'utf8')));
let src=fs.readFileSync(ROOT+'field.js','utf8');const ai=fs.readFileSync(ROOT+'tests/sim/ai_smart.js','utf8').replace('function aiQB','function botQB').replace('function aiSteer','function botRun').replace(/function lane[\s\S]*?return m}\n/,'');
src=src.replace('/* ---------- loop + draw ---------- */',ai+'\n/* ---------- loop + draw ---------- */').replace('return {famOf,','return {botQB:t=>botQB(t),botRun:p=>botRun(p),near:(x,y)=>nearestD(x,y),goLeft:()=>goLeft(),elig:()=>elig(),famOf,');eval(ld(src));
const F=window.Field,B=window.FBS.byId,N=+process.argv[2]||500;F.setDiff(process.argv[3]==null?2:+process.argv[3]);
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

const near=s=>{let b=null,bd=99;for(const d of s.D){if(d.stun>0||d.engaged>s.t)continue;const k=Math.hypot(d.x-s.carrier.x,d.y-s.carrier.y);if(k<bd&&d.y>s.carrier.y-.6){bd=k;b=d}}return [b,bd]};
const g=()=>Math.random()+Math.random()+Math.random()-1.5;
/* sees him coming at about 3.4 yards, presses about a quarter of a second later */
const person=f=>(s,F)=>{const [d,k]=near(s);if(s._at==null&&d&&k<3.4)s._at=s.t+.25+g()*.12;if(s._at!=null&&s.t>=s._at){f(s,F);s._at=k>3.4?null:s.t+.6}};
const M={juke:(s,F)=>F.juke(),spin:(s,F)=>F.spin(),stiff:(s,F)=>F.stiff(),truck:(s,F)=>F.truck(),hurdle:(s,F)=>F.hurdle()};
const line=(n,K)=>console.log(n.padEnd(22),'yds/run',(K.y/K.n).toFixed(2).padStart(6),'20+%',(100*K.big/K.n).toFixed(1).padStart(5),'fumble%',(100*K.fum/K.n).toFixed(1));
console.log('level',['Freshman','Varsity','All-American','Heisman'][process.argv[3]==null?2:+process.argv[3]]);
line('no moves',one({k:'run'}));
for(const k in M){line('mash '+k,one({k:'run',run:M[k]}));line('person, '+k,one({k:'run',run:person(M[k])}))}
const all=Object.values(M);line('mash everything',one({k:'run',run:(s,F)=>all.forEach(f=>f(s,F))}));
line('person, mixes them',one({k:'run',run:person((s,F)=>all[Math.floor(Math.random()*4)](s,F))}));
