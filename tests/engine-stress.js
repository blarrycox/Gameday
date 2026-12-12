global.window={};
eval(require('fs').readFileSync(require('path').join(__dirname,'..','teams.js'),'utf8'));
eval(require('fs').readFileSync(''+require('path').join(__dirname,'..','engine.js')+'','utf8'));
const E=window.CFB;
let issues={},add=(k,x)=>{(issues[k]=issues[k]||[]).push(x)};
let tot=0,ot=0,maxSteps=0,pts=[],plays=0,ties=0;
for(let n=0;n<3000;n++){
 const a=E.TEAMS[n%E.TEAMS.length],h=E.TEAMS[(n*7+3)%E.TEAMS.length];if(a===h)continue;
 const qlen=[300,480,900][n%3];
 const g=E.newGame(a,h,{user:null,qlen});
 let steps=0;
 while(!g.over&&steps<20000){
  E.step();steps++;
  if(!g.over&&!g.kick){
   if(!(g.ball>=1&&g.ball<=99))add('ball out of range',[g.ball,g.log.at(-1).text]);
   if(!(g.down>=1&&g.down<=4))add('bad down',[g.down]);
   if(!(g.togo>=1&&g.togo<=99)||g.ball+g.togo>100)add('bad togo',[g.togo,g.ball,g.log.at(-1).text]);
  }
  if(g.clock<0)add('neg clock',g.clock);
  if(g.T.some(t=>t.pts<0||Number.isNaN(t.pts)))add('bad score',1);
 }
 if(!g.over)add('never ended',[a.ab,h.ab,g.q,g.ot]);
 if(g.T[0].pts===g.T[1].pts)ties++;
 if(g.ot)ot++;
 maxSteps=Math.max(maxSteps,steps);
 // quarter sums
 for(const t of g.T){const s=t.qs.reduce((x,y)=>x+y,0);if(s!==t.pts)add('quarter sum mismatch',[s,t.pts])}
 // stat sanity
 for(const t of g.T){for(const [nm,p] of Object.entries(t.pl)){if(p.cmp>p.att)add('cmp>att',[nm,p.cmp,p.att])}
  const qbY=Object.values(t.pl).reduce((x,p)=>x+p.py,0);if(qbY!==t.py)add('team pass yds != qb sum',[qbY,t.py]);
  const rY=Object.values(t.pl).reduce((x,p)=>x+p.ry,0);if(rY!==t.ry)add('team rush yds != players',[rY,t.ry]);}
 pts.push(g.T[0].pts,g.T[1].pts);tot++;
}
pts.sort((a,b)=>a-b);
console.log('games',tot,'ties',ties,'OT',ot,'maxSteps',maxSteps,'avg pts',(pts.reduce((a,b)=>a+b)/pts.length).toFixed(1),'median',pts[pts.length>>1],'p95',pts[Math.floor(pts.length*.95)]);
for(const k in issues)console.log(k,issues[k].length,JSON.stringify(issues[k].slice(0,3)));
for(const q of [300,480,900]){let s=[],tds=0,ints=0,n=0;for(let i=0;i<800;i++){const g=E.newGame(E.TEAMS[i%E.TEAMS.length],E.TEAMS[(i+5)%E.TEAMS.length],{qlen:q});while(!g.over)E.step();s.push(...g.T.map(t=>t.pts));n++;for(const t of g.T){ints+=Object.values(t.pl).reduce((x,p)=>x+p.int,0)}}
console.log('qlen',q,'avg pts/team',(s.reduce((a,b)=>a+b)/s.length).toFixed(1),'INT/game',(ints/n).toFixed(2))}
