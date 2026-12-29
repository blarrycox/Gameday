/* the weekly game plan and the quick challenges, in numbers. node tests/sim/plans.js [seconds] [plan|chal]
   plan: your simmed games with no plan, the staff's plan (soft spots) and the worst plan (their strengths)
   chal: how often each challenge is won calling sensible random plays the way Quick Call does, by level */
const fs=require('fs'),D=__dirname+'/../../';const el=new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>'':el,apply:()=>el,set:()=>true});
global.window={addEventListener(){},devicePixelRatio:1};global.document={getElementById:()=>el,documentElement:el,querySelector:()=>el};global.localStorage={getItem:()=>null,setItem(){}};global.ResizeObserver=class{observe(){}};global.requestAnimationFrame=()=>0;global.setTimeout=()=>0;
for(const f of['teams','world','engine','field','season','dynasty','awards','news','chal']){try{eval(fs.readFileSync(D+f+'.js','utf8').replace(/^window\.(\w+)=/m,'window.$1=global.$1='))}catch(e){console.log(f,e.message)}}
const E=CFB,S=Season,secs=+process.argv[2]||40,what=process.argv[3]||'all',R=Math.random;
if(what!=='chal'){const X={none:[0,0,0],staff:[0,0,0],worst:[0,0,0]},t0=Date.now();let n=0;const T=['lsu','duke','troy','iowa','ttu','navy','ucf','kent'];
 while(Date.now()-t0<secs*(what==='all'?500:1000)){const L=S.newLeague({mode:n%2?'season':'dynasty',follow:T[n++%8],realism:2,coachName:'T'}),me=L.follow;
  for(const g of L.s.games.filter(g=>g.a===me||g.h===me)){const c=S.scout(L,g),K=Object.keys(S.PLANS),bad=['o','d'].map(s=>K.filter(k=>S.PLANS[k].s===s).sort((a,b)=>c.G[b].d-c.G[a].d)[0]);
   for(const [k,p] of [['none',[]],['staff',S.staffPlan(L,g)],['worst',bad]])for(let i=0;i<12;i++){L.s.plan={g:g.id,k:p};const G=S.sim(L,g),u=G.T[g.a===me?0:1],o=G.T[g.a===me?1:0],x=X[k];x[0]++;x[1]+=u.pts>o.pts;x[2]+=u.pts-o.pts}}}
 for(const k in X)console.log(k.padEnd(6),X[k][0],'games  win',(100*X[k][1]/X[k][0]).toFixed(1)+'%','margin',(X[k][2]/X[k][0]).toFixed(1))}
if(what!=='plan'){const W=S.newLeague({mode:'season',follow:'lsu'}),t=S.team(W,'lsu'),r=x=>x.o+x.d,all=FBS.teams.filter(x=>x.id!=='lsu').map(x=>S.team(W,x.id)),t0=Date.now(),X={};
 const pick=(want)=>all.slice().sort((a,b)=>Math.abs(r(a)-want)-Math.abs(r(b)-want))[R()*6|0],P=Field.PLAYS.filter(p=>!p.trick),DC=Object.keys(E.DC);
 while(Date.now()-t0<secs*(what==='all'?500:1000))for(const c of Chal.C)for(let d=0;d<4;d++){const k=c.id+d,x=X[k]=X[k]||[0,0,0],g=E.newGame(pick(r(t)+(c.dog?18:0)),t,{user:1,qlen:900,diff:d});Chal.begin(c);let n=0;
  while(!g.over&&n++<400){const dn=g.T[1].pts-g.T[0].pts;
   if(E.userConv()){E.convert(false);continue}if(E.userKick()){E.kickoff(dn<0&&g.clock<100&&R()<.8);continue}
   if(E.userTurn()){if(dn>0&&g.clock<120&&g.down<4&&!(g.ball<4)&&!g.ot){E.kneel();continue}
    if(!g.ot&&dn<0&&dn>=-3&&g.ball>=66&&(g.clock<25||g.down===4)||g.ot&&g.down===4){E.userFG();continue}
    if(g.down===4&&(dn>0||g.clock>180&&g.togo>4)&&!g.ot){E.userPunt();continue}
    g.hurry=dn<0;const f=P.filter(p=>dn<0?p.k==='pass':dn>0?p.k==='run':1),pl=f[R()*f.length|0];E.coachPlay(pl,0);if(dn<0&&!g.ot&&g.tos[1]&&g.lastRun>10&&g.clock<120)E.timeout(1);continue}
   g.dcall=DC[R()*DC.length|0];E.step();if(dn<0&&g.tos[1]&&g.lastRun>15&&g.clock<200)E.timeout(1)}
  x[0]++;x[1]+=g.T[1].pts>g.T[0].pts;x[2]+=g.over?0:1}
 console.log('challenge wins, random sensible calls: Freshman Varsity All-American Heisman');for(const c of Chal.C)console.log(c.n.padEnd(18),[0,1,2,3].map(d=>(100*X[c.id+d][1]/X[c.id+d][0]).toFixed(0).padStart(4)+'%').join(' '),'  runs',X[c.id+'0'][0],[0,1,2,3].some(d=>X[c.id+d][2])?'NEVER ENDED':'')}
