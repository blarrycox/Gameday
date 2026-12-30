/* The on-field football next to real football. A test player runs your offense (or the computer runs its offense at your defense) on the real field code.
   node tests/sim/realplay.js [plays per job] [mode] [key=value ...]
   modes: pass   test quarterbacks: quick (throws about 1.3-1.8 s), mid (1.7-2.2), slow (2.1-2.6)
          run    a plain runner and one who uses his moves
          cpu    the computer's offense against your called defense, nobody controlled
          game   whole games, drive by drive: points and win rate
          all    pass + run + cpu
   keys:  diff=0,1,2,3  qb=slow,quick  src=path/to/field.js  seed=1  json=file  cov=C0  ids=slants,verts  o=+10 (your offense's ratings, every player)  d=-10
          a key like o:WR1=95 or d:DE1=60 sets one player's rating. jobs=3 processes at once */
const ROOT=require('path').join(__dirname,'..','..')+'/',fs=require('fs'),cp=require('child_process');
const A=process.argv.slice(2),KV={};const pos=A.filter(a=>{const i=a.indexOf('=');if(i<0)return true;KV[a.slice(0,i)]=a.slice(i+1);return false});
const N=+pos[0]||1500,MODE=pos[1]||'all';
/* ---------- one job ---------- */
function job(J){
 let sd=(J.seed*7919+J.diff*104729+J.tag.length*31+J.tag.charCodeAt(0)*17)>>>0;Math.random=()=>{sd=sd+0x6D2B79F5|0;let t=Math.imul(sd^sd>>>15,1|sd);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 global.window={addEventListener(){},devicePixelRatio:1};global.ResizeObserver=class{observe(){}};global.requestAnimationFrame=()=>0;let clk=0;global.performance={now:()=>clk};global.setTimeout=()=>0;
 const ld=s=>s.replace(/^window\.(\w+)=/m,'window.$1=global.$1=');for(const f of ['teams.js','world.js','engine.js'])eval(ld(fs.readFileSync(ROOT+f,'utf8')));
 let src=fs.readFileSync(J.src||ROOT+'field.js','utf8');src=src.replace('return {famOf,','return {_x:{nearestD:(x,y)=>nearestD(x,y),elig:()=>elig(),arcFor:(d,k,y)=>arcFor(d,k,y),goLeft:()=>goLeft(),steer:v=>{st.steer=v}},famOf,');eval(ld(src));
 const F=window.Field,X=F._x,B=window.FBS.byId,R=Math.random,H=Math.hypot,W=53.33,cl=(x,a,b)=>Math.max(a,Math.min(b,x)),rnd=(a,b)=>a+R()*(b-a),nrm=()=>{let u=0;for(let i=0;i<6;i++)u+=R();return(u-3)/.707};
 F.setDiff(J.diff);F.setCtl&&F.setCtl(null);
 const pairs=[['lsu','uga'],['uga','lsu'],['tex','ala'],['osu','mich'],['ore','usc'],['ala','tex'],['mich','osu'],['usc','ore']];
 const T=id=>{const t=B[id];if(!J.over)return t;return t};
 /* rating experiments: give copies of the rosters new numbers */
 const tweak=(t,side)=>{const o=J.over&&J.over[side];if(!o)return t;const ro=JSON.parse(JSON.stringify(t.roster||window.CFB.roster(t)));for(const k in ro){if(!ro[k]||typeof ro[k]!=='object')continue;const v=o[k]!=null?o[k]:o['*'];if(v!=null)ro[k].o=v}
  for(const k in o)if(k!=='*'&&k!=='team'&&!ro[k])ro[k]={name:'T. Test',num:70,o:o[k]};const c=Object.assign({},t,{roster:ro});if(o.team!=null){c.o=o.team;c.d=o.team}return c};
 const K={n:0,drop:0,att:0,cmp:0,int:0,yds:0,sack:0,away:0,td:0,fum:0,scr:0,inc:{},ab:{},tt:{},press:0,pAtt:0,pCmp:0,cAtt:0,cCmp:0,rush:{},sep:{},sepSum:0,sepN:0,yac:[],bu:0,buDeep:0,deepN:0,car:[],ybc:[],yacr:[],brk:0,tkl:0,sy:0,syc:0,cov:{},rushWin:{},mil:0,by:{}};
 const bump=(o,k,a)=>{const q=o[k]||(o[k]=[0,0,0,0]);for(let i=0;i<a.length;i++)q[i]+=a[i]};
 const abk=a=>a<0?'behind':a<5?'0-4':a<10?'5-9':a<15?'10-14':a<20?'15-19':a<30?'20-29':a<40?'30-39':'40+';
 /* the test quarterback: scans like a person, leads his man, misses his aim by about a yard */
 function qb(s,t){const q=s.qb;if(t<.6)return;let best=null,bs=-1e9,bo=0,bl=0;
  for(const p of X.elig()){const d0=H(p.x-q.x,p.y-q.y),a=X.arcFor(d0,null,p.y),tm=d0/a.spd+(a.lob?.12:0),tx=cl(p.x+p.vx*tm,.5,W-.5),ty=p.y+p.vy*tm;let m=99,ln=99;
   for(const d of s.D){if(d.role==='rush')continue;const k=H(d.x+d.vx*tm*.7-tx,d.y+d.vy*tm*.7-ty)-tm*1.2;if(k<m)m=k;const sx=q.x+(tx-q.x)*.22,sy=q.y+(ty-q.y)*.22,vx=tx-sx,vy=ty-sy,u=cl(((d.x-sx)*vx+(d.y-sy)*vy)/(vx*vx+vy*vy||1),0,1);ln=Math.min(ln,H(d.x-sx-u*vx,d.y-sy-u*vy))}
   const sc=cl(m,-2,4)*1.3+Math.min(ln,3)*.8+cl(ty-s.los,-2,22)*.16;if(sc>bs){bs=sc;best=p;bo=m+1.2;bl=ln}}
  if(!best)return;const pr=X.nearestD(q.x,q.y)[1];if(pr<2.2&&s._pt==null)s._pt=t+rnd(.1,.4);const press=s._pt!=null&&t>=s._pt,ok=bo>1.9&&bl>1.6;
  const go=()=>{let tx=best.x,ty=best.y;for(let i=0;i<4;i++){const d=H(tx-q.x,ty-q.y),a=X.arcFor(d,null,ty),tm=d/a.spd+(a.lob?.12:0);tx=best.x+best.vx*tm;ty=best.y+best.vy*tm;/* he knows a curl stops: he throws to the spot, not past it */const rt=best.route,e=rt&&rt[rt.length-1];if(best.stopped){tx=best.x;ty=best.y}else if(e&&e[2]){let x=best.x,y=best.y,l=0;for(let j=best.ri;j<rt.length;j++){l+=H(rt[j][0]-x,rt[j][1]-y);x=rt[j][0];y=rt[j][1]}if(l<best.spd*tm){tx=x;ty=y}}}const a=R()*6.283,m=Math.abs(nrm())*(J.aim||1);s._aim=best;F.throwSpot(tx+Math.cos(a)*m,ty+Math.sin(a)*m)};
  if((t>=s._qt&&ok)||(press&&t>.9&&bo>1.4&&bl>1.2))return go();
  if(t>=s._qt+1.1||(press&&t>1.2)){const r=R();if((bo>1.2&&bl>1)||r<.2)go();else if(r<.6&&!s._sc){s._sc=1;F.scramble()}else F.throwAway()}}
 /* the test runner: looks for the most open lane; a good one also cuts, trucks, spins or jukes the man in front of him, most of the time on time */
 function runner(s,smart){const p=s.carrier;if(s.hand&&s.t<s.hand.at+.45&&s.steerDefault!=null){X.steer(s.steerDefault)}else if((s._st=(s._st||0)-1/60)<=0){s._st=smart?.12:.2;let best=p.x,bs=-1e9;
   for(let dx=-6;dx<=6;dx+=1.5){const lx=cl(p.x+dx,1.5,W-1.5),ly=p.y+4;let room=9;for(const d of s.D){if(d.stun>0||d.engaged>s.t)continue;const k=H(d.x+(smart?d.vx*.25:0)-lx,d.y+(smart?d.vy*.25:0)-ly);if(k<room)room=k}const sc=room-Math.abs(dx)*.18;if(sc>bs){bs=sc;best=lx}}X.steer(best)}
  let near=null,nd=99;for(const d of s.D){if(d.stun>0||d.engaged>s.t||d.y<p.y-1)continue;const k=H(d.x-p.x,d.y-p.y);if(k<nd){nd=k;near=d}}
  if(near&&s._mv!==near){if(smart?nd<2.4:nd<1.6){s._mv=near;if(R()<(smart?.6:.3)){const r=R();if(!smart||r<.45)F.juke();else if(r<.65)F.spin();else if(r<.85)F.stiff();else(p.wt||0)>205?F.truck():F.hurdle()}}}}
 function play(o){
  F.setup(Object.assign({los:o.los,togo:o.togo,down:o.down,off:{t:o.A,home:true},def:{t:o.B,home:false},runoff:18},o.info||{}));const s=F.state;
  if(J.cov&&!o.cpu){s.cov=J.cov}
  if(o.cpu)F.cpuRun();else{const pool=F.PLAYS.filter(p=>!p.trick&&(J.ids?J.ids.includes(p.id):o.k==='pass'?p.k==='pass':p.k==='run'));F.setPlay(pool[Math.floor(R()*pool.length)]);if(R()<.5&&F.setFlip)F.setFlip(true);F.snap()}
  if(s.phase!=='live')return s.res;s._qt=o.qt;let t=0,rel=null,air=0,pr=false,tgt=null,ybc=null,seps=99,hadPass=s.play.k==='pass',tEnd=0,rushN=s.D.filter(d=>d.role==='rush').length;const stun=new Map();
  while(s.phase==='live'&&t<25){
   const bs=s.ball.state;
   if(!o.cpu){if(s.carrier){for(const p of s.D)if(!s.caught&&!s.carrier.fall);runner(s,o.smart)}else if(hadPass&&bs==='held'&&s.ball.by===s.qb)qb(s,s.t)}
   if(hadPass&&!s.carrier&&s.ball.state==='held'&&!pr){for(const d of s.D)if(d.role==='rush'&&!(d.stun>0)&&H(d.x-s.qb.x,d.y-s.qb.y)<2.1){pr=true;break}}
   if(s.ball.state==='air'&&rel==null){rel=s.t;air=s.ball.ty-s.los}
   if(s.ball.state==='air'&&s.ball.target){tgt=s.ball.target;seps=X.nearestD(tgt.x,tgt.y)[1]}
   if(s.carrier&&ybc==null&&!s.caught&&s.carrier!==s.qb)for(const d of s.D)if(!(d.stun>0)&&!(d.engaged>s.t)&&H(d.x-s.carrier.x,d.y-s.carrier.y)<1.55){ybc=s.carrier.y-s.los;break}
   for(const d of s.D)stun.set(d,d.stun||0);const c0=s.carrier;
   F.tick(1/60);t+=1/60;clk+=16.7;
   if(c0)for(const d of s.D)if((d.stun||0)>(stun.get(d)||0)+.5&&s.carrier===c0&&s.phase==='live')K.brk++}
  const r=s.res;if(!r){K.hang=(K.hang||0)+1;return null}const y=r.y||0;if(/undefined|NaN|null|\[object/.test((r.text||'')+(s.fumNote||''))){console.error('BROKEN WORDS:',r.text,s.fumNote||'');process.exitCode=1}if(/brought down/.test(r.text||''))K.tkl++;K.n++;
  if(hadPass){const id=s.play.id;
   if(r.kind==='run'||(r.kind==='fumble'&&rel==null)){K.scr++;K.drop++;if(pr)K.press++;return r}
   K.drop++;if(pr)K.press++;bump(K.rush,rushN>=6?'6+':rushN,[1,pr?1:0,r.kind==='sack'?1:0]);bump(K.cov,s.cov,[1,pr?1:0,r.kind==='sack'?1:0]);
   if(r.kind==='sack'){K.sack++;return r}if(r.away){K.away++;return r}
   const ok=r.kind==='pass'||(r.kind==='fumble'&&s.caught),it=r.kind==='int';K.att++;if(ok)K.cmp++;if(it)K.int++;if(ok)K.yds+=y;if(ok&&y+s.los>=100)K.td++;
   bump(K.ab,abk(air),[1,ok?1:0,it?1:0]);bump(K.tt,rel<1.6?'<1.6':rel<2?'1.6-2':rel<2.5?'2-2.5':rel<3?'2.5-3':'3+',[1,ok?1:0,it?1:0]);bump(K.by,id,[1,ok?1:0,it?1:0,ok?y:0]);
   if(pr){K.pAtt++;if(ok)K.pCmp++}else{K.cAtt++;if(ok)K.cCmp++}
   if(seps<98){K.sepSum+=seps;K.sepN++;bump(K.sep,seps<.8?'<0.8':seps<1.8?'0.8-1.8':seps<3?'1.8-3':'3+',[1,ok?1:0,it?1:0])}
   if(ok)K.yac.push(Math.round(y-(s.catchY-s.los)));
   const tx=r.text||'',w=ok?'caught':it?'picked':/broken up|swatted/.test(tx)?'broken up':/drops/.test(tx)?'dropped':/overthrown|off target/.test(tx)?'missed':/no receiver/.test(tx)?'nobody there':/tipped/.test(tx)?'tipped':'other';K.inc[w]=(K.inc[w]||0)+1;
   if(air>=20){K.deepN++;if(w==='broken up'||it)K.buDeep++}
  }else if(r.kind!=='pen'){K.car.push(y);if(ybc==null)ybc=y;K.ybc.push(Math.min(y,ybc));if(r.kind==='fumble')K.fum++;if(o.togo<=2&&o.down>=3){K.sy++;if(y>=o.togo)K.syc++}}
  return r}
 const cache={},team=(id,side)=>cache[id+side]||(cache[id+side]=tweak(B[id],side));
 if(J.mode==='game'){let w=0,l=0,ti=0,pf=0,pa=0,g=0;
  for(let i=0;i<J.n;i++){const [a,b]=pairs[i%8];F.newGame();const sc=[0,0];
   const drive=u=>{let los=25+Math.floor(R()*8),down=1,togo=10,k=0;while(k++<22){if(down===4){if(los>=64){if(R()<Math.max(.3,.97-(117-los-17)*.011))sc[u]+=3;return}if(!(togo<=2&&los>=50))return}
     const pass=R()<(togo<=2?.3:down===3&&togo>=6?.85:.5),q=[1.5,1.95,2.35][Math.floor(R()*3)],dc=['zone','man','blitz','run','prevent'][Math.floor(R()*4.4)];
     const r=u===0?play({A:team(a,'o'),B:team(b,'d'),los,togo:Math.min(togo,100-los),down,k:pass?'pass':'run',qt:q+rnd(-.25,.25),smart:R()<.6}):play({A:team(b,'o'),B:team(a,'d'),los,togo:Math.min(togo,100-los),down,cpu:1,info:{dcall:dc}});
     if(!r)continue;if(r.kind==='int'||r.kind==='fumble')return;const y=r.y||0;los+=y;if(los>=100){sc[u]+=7;return}if(los<=0){sc[1-u]+=2;return}if(y>=togo){down=1;togo=10}else{down++;togo-=y;if(down>4)return}}};
   for(let d=0;d<11;d++){drive(0);drive(1)}g++;pf+=sc[0];pa+=sc[1];sc[0]>sc[1]?w++:sc[0]<sc[1]?l++:ti++}
  return {game:{g,w,l,ti,pf,pa}}}
 for(let i=0;i<J.n;i++){if(i%50===0)F.newGame();const [a,b]=pairs[i%8],los=20+Math.floor(R()*35);let down=1+Math.floor(R()*3),togo=down===1?10:1+Math.floor(R()*10);if(J.mode==='run'&&R()<.15){down=3;togo=1+Math.floor(R()*2)}
  const o={A:team(a,'o'),B:team(b,'d'),los,togo,down,k:J.mode==='run'?'run':'pass',smart:J.tag==='moves'||J.tag==='slow',qt:rnd(...({quick:[1.3,1.8],mid:[1.7,2.2],slow:[2.1,2.6]}[J.tag]||[1.7,2.2]))};
  if(J.mode==='cpu'){o.cpu=1;o.info={dcall:['zone','man','blitz','run','prevent'][Math.floor(R()*4.4)],want:J.tag==='cpuRun'?'run':'pass'}}
  play(o)}
 return K}
if(process.env.RP_JOB){const J=JSON.parse(process.env.RP_JOB);fs.writeSync(1,JSON.stringify(job(J)));process.exit(0)}
/* ---------- run the jobs side by side and print ---------- */
const diffs=(KV.diff||'2').split(',').map(Number),over={};for(const k in KV){const m=/^([od])(?::(\w+))?$/.exec(k);if(m){(over[m[1]]=over[m[1]]||{})[m[2]||'*']=+KV[k]}}
const JOBS=[];const add=(mode,tags)=>{for(const d of diffs)for(const t of tags)JOBS.push({mode,tag:t,diff:d,n:N,seed:+(KV.seed||1),src:KV.src,cov:KV.cov,ids:KV.ids?KV.ids.split(','):null,over:Object.keys(over).length?over:null,aim:+(KV.aim||1)})};
if(/pass|all/.test(MODE))add('pass',(KV.qb||'quick,slow').split(','));if(/run|all/.test(MODE))add('run',(KV.rb||'plain,moves').split(','));if(/cpu|all/.test(MODE))add('cpu',['cpuPass','cpuRun']);if(/game/.test(MODE))for(let k=0;k<+(KV.split||1);k++)for(const d of diffs)JOBS.push({mode:'game',tag:'game',diff:d,n:N,seed:+(KV.seed||1)+k*97,src:KV.src,over:Object.keys(over).length?over:null,aim:+(KV.aim||1)});
const out=[];let run=0,q=JOBS.slice();
(async()=>{await new Promise(done=>{const next=()=>{if(!q.length&&!run)return done();while(run<+(KV.jobs||4)&&q.length){const J=q.shift();run++;const c=cp.spawn(process.execPath,[__filename],{env:Object.assign({},process.env,{RP_JOB:JSON.stringify(J)})});let s='';c.stdout.on('data',d=>s+=d);c.stderr.on('data',d=>process.stderr.write(d));c.on('close',()=>{run--;try{out.push([J,JSON.parse(s)])}catch(e){console.log('job failed',J.tag,J.diff,s.slice(0,200))}next()})}};next()});
 const DN=['Freshman','Varsity','All-American','Heisman'],p=(a,b,f=1)=>b?(100*a/b).toFixed(f)+'%':'-',avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0,med=a=>a.length?a.slice().sort((x,y)=>x-y)[a.length>>1]:0,of=(a,f)=>p(a.filter(f).length,a.length);
 out.sort((a,b)=>JOBS.indexOf(a[0])-JOBS.indexOf(b[0]));if(KV.json)fs.writeFileSync(KV.json,JSON.stringify(out));
 const row=(n,real,f,L)=>console.log('  '+n.padEnd(30)+String(real).padEnd(14)+L.map(([J,k])=>String(f(k)).padStart(13)).join(''));
 const head=(t,L)=>console.log('\n'+t+'\n  '+''.padEnd(30)+'real'.padEnd(14)+L.map(([J])=>(J.tag+' '+DN[J.diff].slice(0,5)).padStart(13)).join(''));
 const P=out.filter(([J])=>J.mode==='pass'||J.tag==='cpuPass');if(P.length){head('PASSING',P);
  row('completion %','61',k=>p(k.cmp,k.att+k.away),P);row('  without throwaways','',k=>p(k.cmp,k.att),P);row('yards per attempt','7.3',k=>(k.yds/(k.att+k.away)).toFixed(2),P);row('yards per catch','11.9',k=>(k.yds/k.cmp).toFixed(1),P);row('interception %','2.5',k=>p(k.int,k.att+k.away),P);row('sacks per dropback','6.0%',k=>p(k.sack,k.drop),P);row('pressure per dropback','31%',k=>p(k.press,k.drop),P);row('clean pocket cmp','71%',k=>p(k.cCmp,k.cAtt),P);row('pressured cmp','49%',k=>p(k.pCmp,k.pAtt),P);
  const ab={behind:'78/.8','0-4':'75/1.2','5-9':'69/1.7','10-14':'56/2.8','15-19':'52/4','20-29':'40/5','30-39':'31/5.5','40+':'26/9'};for(const a in ab)row('  air '+a+'  cmp/int',ab[a],k=>k.ab[a]?`${(100*k.ab[a][1]/k.ab[a][0]).toFixed(0)}/${(100*k.ab[a][2]/k.ab[a][0]).toFixed(1)}(${k.ab[a][0]})`:'-',P);
  for(const [a,r] of [['<1.6','78'],['1.6-2','78'],['2-2.5','70'],['2.5-3','64'],['3+','50']])row('  out in '+a+' s cmp',r,k=>k.tt[a]?`${(100*k.tt[a][1]/k.tt[a][0]).toFixed(0)}(${k.tt[a][0]})`:'-',P);
  for(const a of ['<0.8','0.8-1.8','1.8-3','3+'])row('  defender '+a+' yd cmp/int','',k=>k.sep[a]?`${(100*k.sep[a][1]/k.sep[a][0]).toFixed(0)}/${(100*k.sep[a][2]/k.sep[a][0]).toFixed(0)}(${k.sep[a][0]})`:'-',P);
  row('average separation','2.9',k=>(k.sepSum/k.sepN).toFixed(2),P);for(const [w,r] of [['broken up','12-13%'],['dropped','4-5%'],['missed',''],['nobody there',''],['tipped','']])row('  '+w,r,k=>p(k.inc[w]||0,k.att),P);row('deep (20+): defended','19-28%',k=>p(k.buDeep,k.deepN),P);
  row('after the catch avg / median','5.2 / 3',k=>avg(k.yac).toFixed(1)+' / '+med(k.yac),P);for(const [a,r] of [['4','28/6.1%'],['5','38/7.4%'],['6+','45/8.6%']])row('  '+a+' rush: pressure/sack',r,k=>k.rush[a]?`${(100*k.rush[a][1]/k.rush[a][0]).toFixed(0)}/${(100*k.rush[a][2]/k.rush[a][0]).toFixed(1)}(${k.rush[a][0]})`:'-',P)}
 const Q=out.filter(([J])=>J.mode==='run'||J.tag==='cpuRun');if(Q.length){head('RUNNING',Q);row('yards per carry','5.1',k=>avg(k.car).toFixed(2),Q);row('median','3',k=>med(k.car),Q);row('0 or less','17%',k=>of(k.car,y=>y<=0),Q);row('10+','14%',k=>of(k.car,y=>y>=10),Q);row('20+','4%',k=>of(k.car,y=>y>=20),Q);row('40+','1.0%',k=>of(k.car,y=>y>=40),Q);row('3rd/4th and 1-2','72.5%',k=>p(k.syc,k.sy),Q);row('before / after contact','2.3 / 2.0',k=>avg(k.ybc).toFixed(1)+' / '+(avg(k.car)-avg(k.ybc)).toFixed(1),Q);row('broken tackles','8.5%',k=>p(k.brk,k.brk+k.tkl),Q);row('fumbles','~1%',k=>p(k.fum,k.car.length),Q)}
 const G=out.filter(([J])=>J.mode==='game');if(G.length){const m={};for(const [J,o] of G){const g=o.game,q=m[J.diff]||(m[J.diff]={g:0,w:0,l:0,ti:0,pf:0,pa:0});for(const k in q)q[k]+=g[k]}console.log('\nWHOLE GAMES');for(const d in m){const q=m[d];console.log('  '+DN[d].padEnd(14),'you',(q.pf/q.g).toFixed(1),'them',(q.pa/q.g).toFixed(1),'win',p(q.w+q.ti/2,q.g),'of',q.g)}}
 const hang=out.reduce((n,[,k])=>n+(k.hang||0),0);if(hang)console.log('PLAYS THAT NEVER ENDED',hang)})();
