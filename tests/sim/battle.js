/* The coaching battle in Quick Call: does leaning on one kind of play get punished, does the answer pay, does mixing your defense matter, do halftime adjustments help?
   node tests/sim/battle.js [games per row] */
const fs=require('fs'),D=__dirname+'/../../';global.window={addEventListener(){},devicePixelRatio:1};global.ResizeObserver=class{observe(){}};global.requestAnimationFrame=()=>0;global.setTimeout=()=>0;
for(const f of['teams.js','world.js','engine.js','field.js'])eval(fs.readFileSync(D+f,'utf8').replace(/^window\.(\w+)=/m,'window.$1=global.$1='));
const E=window.CFB,F=window.Field,B=window.FBS.byId,N=+process.argv[2]||1200,P=F.PLAYS.filter(p=>p.id!=='sneak'&&!p.trick),R=Math.random,pick=a=>a[R()*a.length|0],by=k=>P.filter(p=>E.kindOf(p)===k),DC=Object.keys(E.DC);
const mix=()=>pick(P),lean=k=>()=>R()<.8?pick(by(k)):mix(),answer=k=>()=>{const s=E.sitting();return s?pick(by(pick(s.c))):lean(k)()};
function row(name,off,def,adj,diff=1){let y=0,n=0,w=0,u=0,o=0,sit=0,oy=0,on=0;for(let i=0;i<N;i++){const h=i%2,g=E.newGame(B[h?'uga':'lsu'],B[h?'lsu':'uga'],{user:1,qlen:900,diff});F.newGame();let q=0,half=0;
  while(!g.over&&q++<900){if(g.q===3&&!half){half=1;if(adj){E.oppAdjust();const H=E.halfNotes();if(adj!=='they')E.adjust(1,Object.keys(H).sort((a,b)=>H[b][0]-H[a][0]).slice(0,2))}}
   if(E.userTurn()&&g.down<4){const p=off(),f=F.famOf(p.id);F.learn(p.id);if(E.sitting())sit++;const a=g.T[1].py+g.T[1].ry;E.coachPlay(p,f);y+=g.T[1].py+g.T[1].ry-a;n++}
   else if(E.cpuScrimmage()){g.dcall=def();const a=g.T[0].py+g.T[0].ry;E.step();oy+=g.T[0].py+g.T[0].ry-a;on++;E.noteD(g.dcall)}else E.step()}
  u+=g.T[1].pts;o+=g.T[0].pts;w+=g.T[1].pts>g.T[0].pts}
 console.log(name.padEnd(38),`${(y/n).toFixed(2)} yds/play  sat on ${(sit/n*100).toFixed(0).padStart(2)}%  they get ${(oy/on).toFixed(2)}  ${(u/N).toFixed(1)}-${(o/N).toFixed(1)}  win ${(w/N*100).toFixed(0)}%`)}
const dm=()=>pick(DC);
row('mix it up',mix,dm);for(const k of['in','out','quick','deep','pa']){row(`mostly ${k}`,lean(k),dm);row(`mostly ${k}, then the answer`,answer(k),dm)}
for(const d of DC)row(`mix, always ${d}`,mix,()=>d);
row('mix, adjust at halftime',mix,dm,'both');row('mix, only they adjust',mix,dm,'they');
for(const d of[0,1,2,3])row(`mix + answers, level ${d}`,()=>{const s=E.sitting();return s&&R()<.7?pick(by(pick(s.c))):mix()},dm,'both',d);
