/* penalties: the rules, one case at a time, then whole games on the real field with a test player on offense, checking every spot and down.
   node tests/sim/flags.js [games]   ends with "issues 0" */
const ROOT=require('path').join(__dirname,'..','..')+'/',fs=require('fs');
global.window={addEventListener(){},devicePixelRatio:1};global.ResizeObserver=class{observe(){}};global.requestAnimationFrame=()=>0;global.setTimeout=()=>0;
const ld=s=>s.replace(/^window\.(\w+)=/m,'window.$1=global.$1=');for(const f of ['teams.js','world.js','engine.js'])eval(ld(fs.readFileSync(ROOT+f,'utf8')));
let src=fs.readFileSync(ROOT+'field.js','utf8');const ai=fs.readFileSync(ROOT+'tests/sim/ai_smart.js','utf8').replace('function aiQB','function botQB').replace('function aiSteer','function botRun').replace(/function lane/g,'function laneB').replace(/\blane\(/g,'laneB(');
src=src.replace('/* ---------- loop + draw ---------- */',ai+'\n/* ---------- loop + draw ---------- */').replace('return {famOf,','return {botQB:t=>botQB(t),botRun:p=>botRun(p),famOf,');eval(ld(src));
const E=window.CFB,F=window.Field,B=window.FBS.byId;let bad=0;const no=(...a)=>{bad++;if(bad<20)console.log('ISSUE',...a)};
/* ---- the rules ---- */
const rnd=Math.random;
const t=(name,set,r,want)=>{E.newGame({...B.lsu},{...B.uga},{user:0,qlen:300});const g=E.g;Object.assign(g,{kick:false,conv:false,poss:0,ball:35,down:1,togo:10,q:1,clock:200,drive:{team:0,start:25,plays:0,q:1,clock:250,ot:0}},set);
 Math.random=()=>.99;E.userPlay(Object.assign({secs:20,text:'x.'},r));Math.random=rnd;const got={ball:g.ball,down:g.down,togo:g.togo,poss:g.poss,pen:[g.T[0].peny||0,g.T[1].peny||0].join(),att:g.T[0].att,q:g.q,fd:g.T[0].fd,pts:g.T[0].pts};
 for(const k in want)if(String(got[k])!==String(want[k]))no(name,k,'got',got[k],'want',want[k])};
t('false start',{},{kind:'pen'},{ball:30,down:1,togo:15,pen:'5,0',att:0});
t('false start, own 4',{ball:4},{kind:'pen'},{ball:2,down:1,togo:12,pen:'2,0'});
t('offside, incomplete',{down:3,togo:10},{kind:'inc',y:0,foul:'off'},{ball:40,down:3,togo:5,pen:'0,5',att:0});
t('offside, short yardage',{down:3,togo:4},{kind:'inc',y:0,foul:'off'},{ball:40,down:1,togo:10,fd:1});
t('offside, picked off',{},{kind:'int',y:0,newBall:40,foul:'off'},{ball:40,down:1,togo:5,poss:0,att:0});
t('offside, fumble',{},{kind:'fumble',y:0,newBall:40,foul:'off'},{ball:40,poss:0});
t('offside, sack on 4th',{down:4,togo:8},{kind:'sack',y:-7,foul:'off'},{ball:40,down:4,togo:3,poss:0});
t('offside declined, first down',{},{kind:'pass',y:22,target:'A',targetPos:'WR1',foul:'off'},{ball:57,down:1,togo:10,pen:'0,0',att:1});
t('offside declined, touchdown',{},{kind:'pass',y:65,target:'A',targetPos:'WR1',foul:'off'},{pts:6,pen:'0,0'});
t('offside, short gain',{},{kind:'run',y:3,carrier:'A',carrierPos:'RB',foul:'off'},{ball:40,down:1,togo:5});
t('offside at the 4',{ball:96,togo:4,down:2},{kind:'inc',y:0,foul:'off'},{ball:98,down:2,togo:2});
t('roughing, incomplete',{down:3,togo:18},{kind:'inc',y:0,foul:'rgh'},{ball:50,down:1,togo:10,att:0,pen:'0,15'});
t('roughing, picked off',{},{kind:'int',y:0,newBall:40,foul:'rgh'},{ball:50,down:1,poss:0,att:0});
t('roughing, catch for 12',{togo:10},{kind:'pass',y:12,target:'A',targetPos:'WR1',foul:'rgh'},{ball:62,down:1,togo:10,att:1,pen:'0,15'});
t('roughing, catch for 2 on 3rd and 25',{down:3,togo:25},{kind:'pass',y:2,target:'A',targetPos:'WR1',foul:'rgh'},{ball:52,down:1,togo:10});
t('roughing near the goal',{ball:80},{kind:'pass',y:10,target:'A',targetPos:'WR1',foul:'rgh'},{ball:95,down:1,togo:5});
t('roughing, touchdown stands',{ball:80},{kind:'pass',y:20,target:'A',targetPos:'WR1',foul:'rgh'},{pts:6,pen:'0,0'});
t('no half ends on a defensive foul',{q:4,clock:3},{kind:'inc',y:0,foul:'rgh'},{q:4,ball:50});
t('a tacked-on foul too',{q:2,clock:3},{kind:'pass',y:12,target:'A',targetPos:'WR1',foul:'rgh'},{q:2,ball:62});
t('turned off: the foul is ignored',{nopen:true,down:2},{kind:'inc',y:0,foul:'off'},{ball:35,down:3,pen:'0,0'});
t('turned off: no false start',{nopen:true},{kind:'pen'},{ball:35,down:1,togo:10,pen:'0,0'});
/* ---- whole games ---- */
const N=+process.argv[2]||60,ids=['lsu','uga','tex','ala','osu','mich','ore','usc'],C={},P={snaps:0,pass:0,pens:0,yds:0,pts:0};
const wrap=k=>{C[k]=(C[k]||0)+1};
function game(on,i){E.newGame({...B[ids[i%8]]},{...B[ids[(i+3)%8]]},{user:0,qlen:900});E.setPens(on);F.setDiff(2);F.newGame();const g=E.g;let n=0;
 while(!g.over&&n++<700){E.takeFlag();const cpu=E.cpuScrimmage(),me=E.userTurn()&&g.down<4;
  if(!cpu&&!me)E.step();
  else{F.setCtl(i%3===0?'DE':'off');const inf={los:g.ball,togo:g.togo,down:g.down,off:{t:E.off().t,home:g.poss===1},def:{t:E.def().t,home:g.poss===0},runoff:18,pens:on&&!g.ot};if(cpu){inf.dcall='zone';inf.dform='nickel';inf.pers='base'}
   const cards=F.setup(inf);if(cpu)F.cpuRun();else{const pool=F.PLAYS.filter(p=>!p.trick&&(rnd()<.52?p.k==='pass':p.k==='run'));F.setPlay(pool[Math.floor(rnd()*pool.length)]);F.snap()}const s=F.state;s.qbT=s.qbT||1.8+rnd()*.5;let q=0;
   while(s.phase==='live'&&q++<1500){if(!cpu){if(s.play.k==='pass'&&s.ball.state==='held'&&!s.carrier)F.botQB(s.t);else if(s.carrier)F.botRun(s.carrier)}else if(s.ctl){s.ctlT={x:s.qb.x,y:s.qb.y};if(F.ctlBlocked())F.rushMove();else if(Math.hypot(s.qb.x-s.ctl.x,s.qb.y-s.ctl.y)<2.6)F.bigHit()}F.tick(1/60)}
   const r=s.res;if(!r){no('play never ended',s.play.id);break}P.snaps++;if(/pass|inc|int/.test(r.kind))P.pass++;if(r.kind==='pen')wrap('false start');if(r.foul==='off')wrap('free play'+(cpu?' (theirs)':''));if(r.foul==='rgh')wrap('roughing'+(cpu&&s.ctl?' (you)':''));
   if(!on&&(r.foul||r.kind==='pen'))no('flag with penalties off');E.userPlay(r)}
  const f=E.takeFlag();if(f){wrap('= '+f.t+(f.no?' declined':''));if(!on)no('flag with penalties off',f.t)}
  if(!g.over&&!g.kick&&!g.conv&&!g.pendRet&&g.ot<3&&!(g.ball>=1&&g.ball<=99&&g.down>=1&&g.down<=4&&g.togo>=1&&g.ball+g.togo<=100))no('spot',g.ball,g.down,g.togo,(g.log.at(-1)||{}).text)}
 if(!g.over)no('game never ended');for(const T of g.T){P.pens+=T.pen||0;P.yds+=T.peny||0;P.pts+=T.pts}}
for(let i=0;i<N;i++)game(true,i);
const G=N*2;console.log(`${N} games: ${(P.pens/G).toFixed(1)} penalties for ${(P.yds/G).toFixed(0)} yards a team, ${(P.pts/G).toFixed(1)} points, ${(P.snaps/N).toFixed(0)} played snaps`);
for(const k of Object.keys(C).sort())console.log(' ',k.padEnd(34),(C[k]/N).toFixed(2),'a game');
for(let i=0;i<Math.ceil(N/6);i++)game(false,i);
console.log('issues',bad);process.exit(bad?1:0);
