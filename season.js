/* League + season engine: yearly ratings from prestige (with a realism level), schedules,
   weekly sims, the Top 25, conference title games, the 12-team playoff and bowls. */
window.Season=(function(){
const F=window.FBS,E=window.CFB,R=Math.random;
const norm=(m,s)=>m+s*Math.sqrt(-2*Math.log(1-R()))*Math.cos(2*Math.PI*R());
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const REALISM=[
 {n:'Strict',sd:3.5,tip:'Blue bloods almost always on top'},
 {n:'Realistic',sd:5.5,tip:'Like real college football'},
 {n:'Balanced',sd:8,tip:'More surprise teams'},
 {n:'Wild',sd:11,tip:'Upsets everywhere'},
 {n:'Chaos',sd:15,tip:'Anyone can win it all'}];
const BOWLS=['Citrus Bowl','ReliaQuest Bowl','Alamo Bowl','Gator Bowl','Holiday Bowl','Music City Bowl','Las Vegas Bowl','Texas Bowl','Liberty Bowl',"Duke's Mayo Bowl",'Pop-Tarts Bowl','Sun Bowl','Pinstripe Bowl','Fenway Bowl','Military Bowl','Birmingham Bowl','Armed Forces Bowl','Independence Bowl','First Responder Bowl','Boca Raton Bowl','New Mexico Bowl','LA Bowl','Frisco Bowl','Myrtle Beach Bowl','Cure Bowl','Gasparilla Bowl',"Hawai'i Bowl",'Camellia Bowl','Bahamas Bowl','68 Ventures Bowl','Arizona Bowl','Famous Idaho Potato Bowl','New Orleans Bowl','Salute to Veterans Bowl','Rate Bowl','GameAbove Sports Bowl'];
const QF_BOWLS=['Rose Bowl','Fiesta Bowl','Cotton Bowl','Peach Bowl'],SF_BOWLS=['Orange Bowl','Sugar Bowl'];
const ROUND_N={reg:'Regular season',ccg:'Conference championships',cfp1:'CFP first round',bowl:'Bowl games',cfpq:'CFP quarterfinals',cfps:'CFP semifinals',cfpf:'National championship'};

/* ---------- league ---------- */
function newLeague(o){const L={v:1,mode:o.mode||'season',year:o.year||2026,realism:o.realism||2,follow:o.follow,qlen:o.qlen||300,dev:{},history:[],pres:{}};
 for(const t of F.teams)L.pres[t.id]=t.p;
 Dyn.init(L,o);if(window.Create&&Create.join)Create.join(L,o.made);
 startSeason(L);return L}
/* current prestige: starts at the program's historical level, then moves with results */
const P=(L,id)=>L.pres&&L.pres[id]!=null?L.pres[id]:F.byId[id].p;
const clampN=(x,a,b)=>Math.max(a,Math.min(b,x));
function updatePrestige(L){
 const s=L.s,fin=s.polls.at(-1),cfp=new Set(s.cfp?s.cfp.seeds:[]),champs=new Set(Object.values(s.champs)),out={},N=F.teams.length;
 /* judged against expectations: where the program finished (by end-of-season Elo) vs where its prestige ranked it */
 const byP=F.teams.map(t=>t.id).sort((a,b)=>P(L,b)-P(L,a)),byE=F.teams.map(t=>t.id).sort((a,b)=>s.rec[b].elo-s.rec[a].elo);
 const raw={};let mean=0;
 for(const t of F.teams){
  const p0=P(L,t.id),rank=fin.indexOf(t.id)+1,g6=F.G6.includes(t.conf);
  let d=(byP.indexOf(t.id)-byE.indexOf(t.id))/N*14+(rank?(26-rank)*.03:0)+(champs.has(t.id)?.4:0)+(cfp.has(t.id)?.7:0)+(s.champ===t.id?2:0);
  if(g6&&d>0&&p0>60)d*=.5;
  raw[t.id]=clampN(d,-6,6);mean+=raw[t.id]/N;
 }
 /* everyone drifts back toward their history; the traditional powers climb back faster after a bad stretch */
 for(const t of F.teams){
  const p0=P(L,t.id),p1=+clampN(p0+raw[t.id]-mean+(t.p-p0)*(t.p>p0&&t.p>=75&&t.id!==L.follow?.14:.08),10,99).toFixed(1);
  L.pres=L.pres||{};L.pres[t.id]=p1;out[t.id]=[p0,p1];
 }
 return out;
}
function rate(L){
 const sd=REALISM[L.realism-1].sd,S={};
 for(const t of F.teams){
  const dev=(L.dev[t.id]||0)*.5+norm(0,sd);L.dev[t.id]=+dev.toFixed(2);
  if(L.ros){const r=Dyn.ratings(L,t.id),no=norm(0,sd*.3),nd=norm(0,sd*.3);
   S[t.id]={str:+(((r.o+r.d)/2-50)/.42).toFixed(1),o:Math.round(r.o+no),d:Math.round(r.d+nd),no:+no.toFixed(2),nd:+nd.toFixed(2)};continue}
  const str=Math.max(5,Math.min(100,P(L,t.id)+dev)),b=50+str*.42,tilt=norm(0,2.5);
  S[t.id]={str:+str.toFixed(1),o:Math.round(b+tilt),d:Math.round(b-tilt)};
 }
 return S;
}
/* ---------- road to glory: your quarterback on the depth chart ---------- */
const meQB=me=>({name:me.name,num:me.num,o:Math.round(me.ovr),a:me.style==='dual'?'Dual threat':'Pocket passer',nohurt:1});
const qbOf=p=>p?{name:p.name,num:p.num,o:p.o,a:p.a}:null;
/* the program's best quarterback on the roster (the man you're chasing) */
function rtgQB1(L){const r=L.rtg;if(!r||!L.ros||!L.ros[r.team])return null;return L.ros[r.team].filter(p=>p.g==='QB').sort((a,b)=>b.o-a.o)[0]||null}
/* you take the snaps this week: you won the job, or QB1 is hurt and you're filling in */
function rtgStarts(L){const r=L.rtg;if(!r||r.done)return false;if(r.starter)return true;const q=rtgQB1(L);return !!(q&&q.inj>0)}
/* the backup goes in: when the starter gets hurt (the engine swaps him out) or in garbage time */
function rtgBench(G,side,r){const T=G.T[side];if(G.rtgIn)return;if(T.t.roster.QB.name===r.name){G.rtgIn='inj';return}
 const m=Math.abs(T.pts-G.T[1-side].pts);if(!G.ot&&((G.q===4&&G.clock<G.qlen*.6&&m>=24)||(G.q===4&&m>=31)||(G.q===3&&G.clock<G.qlen*.4&&m>=35))){CFB.subQB(side,meQB(r));G.rtgIn='garbage'}}
function team(L,id){const t=F.byId[id],r=L.s.R[id],me=L.rtg,mine=me&&!me.done&&me.team===id;
 if(L.ros){const q=Dyn.ratings(L,id),ro=Dyn.engineRoster(L,id);let o=q.o+r.no;
  if(mine){if(rtgStarts(L)){/* road to glory: you're the quarterback in every game your team plays, simmed or played */
    o+=(me.ovr-ro.QB.o)*.3;ro.QB={...meQB(me),b:qbOf(ro.QB)}}
   else ro.QB={...ro.QB,b:meQB(me)}}
  const ln=L.mode==='dynasty'?(id===L.follow?(L.staff?Dyn.lean(L):null):Dyn.aiLean(L,id)):null,sty=ln?ln.s:t.sty||'bal';
  return {...t,o:Math.round(o),d:Math.round(q.d+r.nd),roster:ro,sty,lean:Dyn.OSTY[sty][1],...(ln?{dsty:ln.d}:{})}}
 return {...t,o:r.o,d:r.d}}
/* ---------- the weekly game plan (Season and Dynasty): two things your team works on for this week's game ----------
   Those players play a few points above their ratings in that one game, more if it goes after a weak spot, less if it runs into a strength.
   Kept in L.s.plan={g:game id,k:[...]}, so it's gone when the week is */
const OLK=['OL1','OL2','OL3','OL4','OL5'];
const PLANS={
 run:{n:'Run it at them',s:'o',up:['RB','RB2','TE',...OLK],vs:['DT1','DT2','LB1','LB2'],w:'run defense',half:OLK},
 pass:{n:'Attack their secondary',s:'o',up:['WR1','WR2','SL'],vs:['CB1','CB2','NB','S1','S2'],w:'secondary'},
 prot:{n:'Protect the quarterback',s:'o',up:OLK,vs:['DE1','DE2'],w:'pass rush'},
 stop:{n:'Stop the run',s:'d',up:['DT1','DT2','LB1','LB2'],vs:['RB','RB2'],w:'running backs'},
 rush:{n:'Get to their quarterback',s:'d',up:['DE1','DE2'],vs:OLK,w:'offensive line'},
 cover:{n:'Cover their receivers',s:'d',up:['CB1','CB2','NB','S1','S2'],vs:['WR1','WR2','SL','TE'],w:'receivers'}};
const PLAN_UP={weak:8,ok:5,strong:2};
/* the opponent, group by group, next to the rest of their own lineup */
function scout(L,g){const op=g.a===L.follow?g.h:g.a,t=team(L,op),ro=t.roster;if(!ro)return null;
 const av=ks=>{const v=ks.map(k=>ro[k]&&ro[k].o).filter(x=>x);return v.reduce((a,b)=>a+b,0)/Math.max(1,v.length)},all=av(Object.keys(ro).filter(k=>!/^[KP]$/.test(k))),G={};
 for(const k in PLANS){const o=av(PLANS[k].vs),d=o-all;G[k]={o:Math.round(o),d,lv:d<=-2.5?'weak':d>=2.5?'strong':'ok'}}
 const s=Object.entries(ro).filter(([k,p])=>!/^(OL|K$|P$|RB2)/.test(k)&&p.o).sort((a,b)=>b[1].o-a[1].o)[0];
 return {op,t,G,star:s&&{k:s[0].replace(/\d$/,'').replace('SL','WR').replace('NB','CB'),n:s[1].name,o:s[1].o}}}
const planOK=L=>!L.rtg&&!!L.ros;
/* what your staff would pick: the softest spot on each side of the ball */
function staffPlan(L,g){const c=scout(L,g);if(!c)return [];return ['o','d'].map(s=>Object.keys(PLANS).filter(k=>PLANS[k].s===s).sort((a,b)=>c.G[a].d-c.G[b].d)[0])}
function planOf(L,g){if(!planOK(L)||!g||(g.a!==L.follow&&g.h!==L.follow))return [];const p=L.s.plan;if(p&&p.g===g.id)return p.k;return L.mode==='dynasty'&&L.manage==='light'?staffPlan(L,g):[]}
function togglePlan(L,g,k){const c=planOf(L,g).slice(),i=c.indexOf(k);if(i>=0)c.splice(i,1);else{if(c.length>=2)c.shift();c.push(k)}L.s.plan={g:g.id,k:c}}
/* t = your team for this game, with the plan worked in (a copy, so nobody's real rating moves) */
function withPlan(L,g,t){if(t.id!==L.follow||!t.roster)return t;const ks=planOf(L,g);if(!ks.length)return t;const c=scout(L,g),up={};
 for(const k of ks){const P=PLANS[k],b=PLAN_UP[c.G[k].lv];for(const q of P.up)up[q]=Math.max(up[q]||0,P.half&&P.half.includes(q)?b/2:b)}
 const ro={...t.roster};for(const q in up)if(ro[q]&&ro[q].o)ro[q]={...ro[q],o:Math.min(99,Math.round(ro[q].o+up[q]))};
 return {...t,roster:ro,plan:ks.map(k=>PLANS[k].n)}}
function startSeason(L){
 const s=L.s={year:L.year,week:1,phase:'reg',R:rate(L),rec:{},games:[],polls:[],champs:{},cfp:null,stats:{},log:[]};
 for(const t of F.teams){
  const r=s.R[t.id];
  const pp=P(L,t.id);s.rec[t.id]={w:0,l:0,cw:0,cl:0,pf:0,pa:0,elo:Math.round(1500+(pp-60)*8+(r.str-pp)*4+norm(0,18))};
 }
 schedule(L);
 s.polls.push(poll(L));
 if(L.ros)Dyn.startSeasonHook(L);
}

/* ---------- schedule ---------- */
/* weather by home state and time of year (neutral-site postseason games are mostly indoors or warm) */
const COLD=new Set(['MI','OH','IN','IL','WI','MN','IA','NE','ND','PA','NY','NJ','MA','CT','CO','WY','UT','ID','WA','OR','KS','MO','WV','MD','DE','VA','KY','NV','NM']);
const isCold=id=>COLD.has(World.ST[id]);
function wxFor(home,wk,neutral){if(neutral)return R()<.12?'rain':'clear';const sd=World.STAD&&World.STAD[home];if(sd&&/Dome$|Alamodome|Allegiant Stadium/.test(sd.n))return 'clear';/* indoor home stadiums */const st=World.ST[home],x=R(),sth=['TX','FL','LA','AL','MS','GA','SC','AZ','OK','AR'].includes(st);
 if(wk<=3&&sth&&x<.3)return 'heat';if(wk>=11&&COLD.has(st)&&x<.2)return 'snow';if(x<.14)return 'rain';if(x<.21)return 'wind';return 'clear'}
function schedule(L){
 const s=L.s,games=[],count={};
 for(const t of F.teams)count[t.id]=0;
 const has=new Set(),key=(a,b)=>a<b?a+'|'+b:b+'|'+a;
 const addG=(a,b,conf)=>{if(R()<.5)[a,b]=[b,a];games.push({a,h:b,conf,type:'reg'});count[a]++;count[b]++;has.add(key(a,b))};
 for(const c of F.order){
  const k=F.CONF_GAMES[c],ts=shuffle(F.confs[c].teams.map(t=>t.id)),n=ts.length;if(!k)continue;
  if(k>=n-1){for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)addG(ts[i],ts[j],c);continue}
  const prot=World.RIV.filter(r=>r[4]&&F.byId[r[0]].conf===c&&F.byId[r[1]].conf===c).map(r=>[r[0],r[1]]);
  /* order the ring so every protected rivalry sits side by side; the ring always schedules neighbors */
  const adj={};for(const [a,b] of prot){(adj[a]=adj[a]||[]).push(b);(adj[b]=adj[b]||[]).push(a)}
  const seen=new Set(),chains=[];
  for(const t0 of ts.filter(t=>adj[t]&&adj[t].length===1).concat(ts.filter(t=>adj[t]))){if(seen.has(t0))continue;const ch=[];let t=t0;
   while(t&&!seen.has(t)){seen.add(t);ch.push(t);t=(adj[t]||[]).find(x=>!seen.has(x))}chains.push(ch)}
  for(const t of ts)if(!seen.has(t))chains.push([t]);
  const ord=shuffle(chains).flat();
  for(let i=0;i<n;i++)for(let d=1;d<=Math.floor(k/2);d++){const j=(i+d)%n;if(!has.has(key(ord[i],ord[j])))addG(ord[i],ord[j],c)}
  if(k%2)for(let i=0;i<n/2;i++){const j=i+n/2;if(!has.has(key(ord[i],ord[j])))addG(ord[i],ord[j],c)}
 }
 /* ACC: 17 teams, so not everyone gets a ninth league game. 2026 is the transition year (five schools stay at eight);
    from 2027 one rotating school plays eight */
 {const acc=F.confs.ACC.teams.map(t=>t.id),eight=L.year===2026?['clem','gt','fsu','unc','bc']:[acc.slice().sort()[L.year%acc.length]];
  for(let tries=0;tries<60;tries++){const pool=shuffle(acc.filter(id=>!eight.includes(id))),added=[];
   while(pool.length>1){const a=pool.shift(),j=pool.findIndex(b=>!has.has(key(a,b)));if(j<0)continue;const b=pool.splice(j,1)[0];added.push([a,b])}
   if(added.length>=Math.floor((acc.length-eight.length)/2)||tries===59){for(const [a,b] of added)addG(a,b,'ACC');break}}}
 /* SEC and ACC schools must play at least one Power 4 non-conference opponent (two if they only play eight league games) */
 const P4ish=id=>F.P4.includes(F.byId[id].conf)||id==='nd';
 for(const c of ['SEC','ACC'])for(const t of F.confs[c].teams){const id=t.id,need=count[id]<9?2:1;
  const have=()=>games.filter(g=>!g.conf&&(g.a===id||g.h===id)&&P4ish(g.a===id?g.h:g.a)).length+World.RIV.filter(r=>r[4]&&(r[0]===id||r[1]===id)&&F.byId[r[0]].conf!==F.byId[r[1]].conf).length;
  if(have()>=need)continue;
  const opts=shuffle(F.teams.filter(o=>P4ish(o.id)&&o.conf!==c&&count[o.id]<12&&!has.has(key(id,o.id))).map(o=>o.id));
  for(const o of opts){if(have()>=need||count[id]>=12)break;if(count[o]<12)addG(id,o,null)}}
 /* protected non-conference rivalries (Clean, Old-Fashioned Hate, the Palmetto Bowl, Notre Dame-USC...) */
 for(const r of World.RIV){if(!r[4])continue;const [a,b]=r;if(F.byId[a].conf===F.byId[b].conf&&F.byId[a].conf!=='IND')continue;if(!has.has(key(a,b))&&count[a]<12&&count[b]<12)addG(a,b,null)}
 /* independents first, so they can find a full slate */
 for(const t of F.confs.IND.teams){
  const pool=shuffle(F.teams.filter(o=>o.conf!=='IND'&&o.id!==t.id).map(o=>o.id)).map(o=>[o,Math.abs(F.byId[o].p-t.p+norm(0,30))]).sort((x,y)=>x[1]-y[1]).map(x=>x[0]);
  for(const o of pool){if(count[t.id]>=12)break;if(count[o]<12&&!has.has(key(t.id,o)))addG(t.id,o,null)}
 }
 /* non-conference: fill everyone to 12 games */
 for(let pass=0;pass<40;pass++){
  const need=shuffle(F.teams.filter(t=>count[t.id]<12).map(t=>t.id)).sort((x,y)=>count[x]-count[y]);if(need.length<2)break;
  for(let i=0;i<need.length;i++){const a=need[i];if(count[a]>=12)continue;
   const opts=need.filter(b=>b!==a&&count[b]<12&&F.byId[b].conf!==F.byId[a].conf&&!has.has(key(a,b)));
   if(!opts.length)continue;
   const pa=F.byId[a].p;opts.sort((x,y)=>Math.abs(F.byId[x].p-pa+norm(0,25))-Math.abs(F.byId[y].p-pa+norm(0,25)));
   addG(a,opts[0],null)}
 }
 /* rare leftovers: give a short team a game against someone with room for a 13th (like Hawai'i's exemption) */
 for(const t of F.teams){if(count[t.id]>=12)continue;
  /* the real rule: a 13th game is allowed for a team that plays at Hawai'i, so the leftover goes to Honolulu first */
  if(t.id!=='haw'&&F.byId.haw&&count.haw<13&&!has.has(key(t.id,'haw'))){games.push({a:t.id,h:'haw',conf:null,type:'reg'});count[t.id]++;count.haw++;has.add(key(t.id,'haw'));continue}
  const o=shuffle(F.teams.filter(x=>x.conf!==t.conf&&x.id!==t.id&&count[x.id]<12&&!has.has(key(t.id,x.id))).map(x=>x.id)).sort((a,b)=>count[a]-count[b])[0];if(o)addG(t.id,o,null)}
 /* weeks: non-conference first, then conference */
 const busy={};let maxW=0;
 const SITES={'ou|tex':'Cotton Bowl, Dallas','fla|uga':'Jacksonville','army|navy':'Neutral site'};
 for(const g of games){const rv=World.rivalry(g.a,g.h);if(rv)g.riv=rv.n;const st=SITES[World.rivKey(g.a,g.h)];if(st){g.neutral=true;g.site=st}}
 /* rivalry games go last, so most land in rivalry week */
 const order=shuffle(games.filter(g=>!g.conf&&!g.riv)).concat(shuffle(games.filter(g=>g.conf&&!g.riv)),shuffle(games.filter(g=>g.riv)));
 for(const g of order){let w=1;while((busy[g.a]||new Set()).has(w)||(busy[g.h]||new Set()).has(w))w++;
  g.wk=w;(busy[g.a]=busy[g.a]||new Set()).add(w);(busy[g.h]=busy[g.h]||new Set()).add(w);maxW=Math.max(maxW,w)}
 games.forEach((g,i)=>{g.id='r'+i;g.wx=wxFor(g.h,g.wk,!!g.site)});
 s.games=games;s.regWeeks=maxW;
}

/* ---------- playing games ---------- */
function sim(L,g){
 const s=L.s,H=withPlan(L,g,team(L,g.h)),A=withPlan(L,g,team(L,g.a));
 if(!g.neutral){H.o+=1;H.d+=1}
 const qlen=900,G=E.newGame(A,H,{qlen,wx:g.wx,cold:isCold(g.h),neutral:!!g.neutral});
 const r=L.rtg,side=r&&!r.done&&(g.a===r.team||g.h===r.team)?(g.a===r.team?0:1):-1,bench=side>=0&&!rtgStarts(L);
 if(side>=0&&!bench&&!r.starter)G.rtgIn='fill';
 let n=0;while(!G.over&&n++<5000){E.step();if(bench)rtgBench(G,side,r)}
 return G;
}
/* road to glory after each of your team's games: how you played, and what it did for the coach's trust */
function rtgGame(L,g,G){const r=L.rtg,s=L.s,side=g.a===r.team?0:1,q=G.T[side].pl[r.name],won=winner(g)===r.team,opp=side?g.a:g.h;
 if(!q||!(q.att||q.car))return;
 const line=`${q.cmp}/${q.att}, ${q.py} yds, ${q.ptd} TD${q.int?`, ${q.int} INT`:''}${q.ry>=20?`, ${q.ry} rush yds`:''}`;
 r.apps=(r.apps||0)+1;if(r.starter)return;
 const why=G.rtgIn||'fill',gr=q.ptd*3+q.py/40+Math.max(0,q.ry)/25+q.rtd*3-q.int*4+(won?3:0),add=Math.round(clampN(why==='garbage'?2+gr*.4:6+gr,0,why==='garbage'?8:28));
 /* garbage time earns a look, not the job: only real snaps (an injury or a spot start) can win it */
 const t0=r.trust;r.trust=why==='garbage'?Math.max(t0,Math.min(65,t0+add)):t0+add;const was=r.trust>=70;if(was){r.starter=true;r.trust=100}
 r.last={y:s.year,w:s.week,why,line,opp,won,add:Math.round(r.trust-t0),job:was}}
function record(L,g,G){
 const s=L.s,[A,H]=G.T;if(L.ros)Dyn.injuries(L,g,G);
 /* game-by-game log for your players */
 if(g.a===L.follow||g.h===L.follow){const me=g.a===L.follow?0:1,T=G.T[me],opp=me?g.a:g.h;s.gl=s.gl||{};
  for(const [nm,p] of Object.entries(T.pl)){const v=E.KEYS.map(k=>p[k]||0);if(v.some(x=>x))(s.gl[nm]=s.gl[nm]||[]).push([s.week,opp,me?1:0,v])}}
 g.as=A.pts;g.hs=H.pts;g.ot=G.ot||0;g.played=true;
 const ra=s.rec[g.a],rh=s.rec[g.h],aw=g.as>g.hs;
 ra.pf+=g.as;ra.pa+=g.hs;rh.pf+=g.hs;rh.pa+=g.as;
 /* rivalry trophies and series: who holds it, the streak, the all-time series in this league */
 if(g.riv)try{const rv=World.rivalry(g.a,g.h);if(rv){const k=World.rivKey(g.a,g.h),RT=L.rivT=L.rivT||{},e=RT[k]=RT[k]||{n:rv.n,tr:rv.tr||'',w:{},h:null,st:0,log:[]},w=aw?g.a:g.h;
  e.w[w]=(e.w[w]||0)+1;if(e.h===w)e.st++;else{e.prev=e.h;e.h=w;e.st=1}e.log.push([s.year,w,Math.max(g.as,g.hs),Math.min(g.as,g.hs)]);if(e.log.length>12)e.log.shift();g.trW=w;g.trNew=e.st===1&&e.prev!=null}}catch(e){}
 if(aw){ra.w++;rh.l++}else{rh.w++;ra.l++}
 if(g.conf){if(aw){ra.cw++;rh.cl++}else{rh.cw++;ra.cl++}}
 /* elo with margin of victory */
 const ea=ra.elo,eh=rh.elo+(g.neutral?0:40),exp=1/(1+10**((eh-ea)/400)),m=Math.abs(g.as-g.hs),win=aw?ea:eh,lose=aw?eh:ea;
 const k=34*Math.log(m+1)*(2.2/((win-lose)*.001+2.2)),d=k*((aw?1:0)-exp);
 ra.elo=Math.round(ra.elo+d);rh.elo=Math.round(rh.elo-d);
 /* season player stats */
 for(const [ti,T] of [[g.a,A],[g.h,H]]){const st=s.stats[ti]=s.stats[ti]||{};
  for(const [nm,p] of Object.entries(T.pl)){let q=st[nm];if(!q){q=st[nm]={pos:p.pos,gp:0};for(const k2 of E.KEYS)q[k2]=0}q.gp++;
   for(const k2 of E.KEYS)q[k2]=k2==='lng'?Math.max(q[k2]||0,p[k2]||0):(q[k2]||0)+(p[k2]||0)}}
 if(L.ros){Awards.game(L,g,G);const ts=s.ts=s.ts||{};[[g.a,0],[g.h,1]].forEach(([id,i])=>{const T=G.T[i],O=G.T[1-i],x=ts[id]=ts[id]||{g:0,pf:0,pa:0,py:0,ry:0,pya:0,rya:0,to:0,tk:0,sk:0,fd:0};
  x.g++;x.pf+=T.pts;x.pa+=O.pts;x.py+=T.py;x.ry+=T.ry;x.pya+=O.py;x.rya+=O.ry;x.to+=T.to;x.tk+=O.to;x.sk+=O.sk;x.fd+=T.fd})}
 if(L.rtg&&!L.rtg.done&&(g.a===L.rtg.team||g.h===L.rtg.team))try{rtgGame(L,g,G)}catch(e){console.error(e)}
 if(window.News)try{News.game(L,g,G)}catch(e){console.error(e)}
 if(window.Book)try{Book.game(L,g,G)}catch(e){console.error(e)}
}
function weekGames(L,w){return L.s.games.filter(g=>g.wk===w)}
function myGame(L){return L.s.games.find(g=>g.wk===L.s.week&&!g.played&&(g.a===L.follow||g.h===L.follow))||null}
/* sim every unplayed game in the current week, then move on */
function advance(L){const s=L.s,prev=(s.polls[s.polls.length-1]||[]).slice(),wk=s.week,r=adv0(L);if(window.News)try{News.week(L,wk,prev)}catch(e){console.error(e)}return r}
function adv0(L){
 const s=L.s;
 for(const g of weekGames(L,s.week))if(!g.played)record(L,g,sim(L,g));
 const done=s.week;
 if(s.phase==='reg'){
  s.polls.push(poll(L));
  if(L.ros){Dyn.recruitWeek(L);if(window.News)try{News.recruits(L)}catch(e){}Dyn.heal(L);Awards.snapshotWatch(L)}
  if(s.week<s.regWeeks){s.week++;return}
  return startCCG(L);
 }
 if(s.phase==='ccg'){for(const g of weekGames(L,done))s.champs[g.conf]=g.as>g.hs?g.a:g.h;
  for(const c of F.order)if(!s.champs[c]&&c!=='IND')s.champs[c]=confStand(L,c)[0];
  s.polls.push(poll(L,true));
  /* awards are voted on before the bowls and the playoff, like the real ones: stats through championship week */
  s.awards=Awards.season(L);s.vote=1;
  return startPost(L)}
 if(L.ros)Dyn.heal(L);
 if(s.phase==='post1')return startQF(L);
 if(s.phase==='qf')return startSF(L);
 if(s.phase==='sf')return startF(L);
 if(s.phase==='final')return endSeason(L);
}
function winner(g){return g.as>g.hs?g.a:g.h}

/* ---------- standings + polls ---------- */
function pct(r){const n=r.w+r.l;return n?r.w/n:0}
function confStand(L,c){
 const s=L.s;return F.confs[c].teams.map(t=>t.id).sort((a,b)=>{const A=s.rec[a],B=s.rec[b];
  const ca=A.cw/(A.cw+A.cl||1),cb=B.cw/(B.cw+B.cl||1);if(cb!==ca)return cb-ca;
  const h2h=s.games.find(g=>g.played&&((g.a===a&&g.h===b)||(g.a===b&&g.h===a)));if(h2h)return winner(h2h)===a?-1:1;
  return pct(B)-pct(A)||B.elo-A.elo})
}
function score(L,id,final){const r=L.s.rec[id],t=F.byId[id];let v=r.elo+r.w*6-r.l*38+(r.l===0&&r.w>=3?25:0)+(F.P4.includes(t.conf)||id==='nd'?18:0);
 if(final&&Object.values(L.s.champs).includes(id))v+=22;return v}
function rankAll(L,final){return F.teams.map(t=>t.id).sort((a,b)=>score(L,b,final)-score(L,a,final))}
function poll(L,final){return rankAll(L,final).slice(0,25)}
function rankOf(L,id){const p=L.s.polls[L.s.polls.length-1]||[];const i=p.indexOf(id);return i<0?null:i+1}

/* ---------- postseason ---------- */
function startCCG(L){
 const s=L.s;s.phase='ccg';s.week=s.regWeeks+1;
 for(const c of F.order){if(c==='IND')continue;const st=confStand(L,c);
  s.games.push({id:'c'+c,a:st[1],h:st[0],conf:c,type:'ccg',name:`${F.confs[c].n} Championship`,neutral:true,wk:s.week})}
}
/* playoff committee rankings: results plus strength of schedule */
function sos(L,id){const gs=L.s.games.filter(g=>g.played&&(g.a===id||g.h===id));if(!gs.length)return 1500;return gs.reduce((a,g)=>a+L.s.rec[g.a===id?g.h:g.a].elo,0)/gs.length}
function cfpRank(L){return F.teams.map(t=>t.id).map(id=>[id,score(L,id,true)+(sos(L,id)-1500)*.35]).sort((a,b)=>b[1]-a[1]).map(x=>x[0])}
function startPost(L){
 const s=L.s,rank=cfpRank(L),ch=s.champs,field=new Set();
 F.P4.forEach(c=>field.add(ch[c]));
 field.add(rank.find(id=>F.G6.some(c=>ch[c]===id)));
 const nd=rank.indexOf('nd');if(nd>=0&&nd<12)field.add('nd');
 for(const id of rank){if(field.size>=12)break;field.add(id)}
 const seeds=[...field].sort((a,b)=>rank.indexOf(a)-rank.indexOf(b));
 s.cfp={seeds,rank:rank.slice(0,25)};
 s.phase='post1';s.week++;
 const r1=[[5,12],[6,11],[7,10],[8,9]];
 r1.forEach(([x,y],i)=>s.games.push({id:'p1'+i,a:seeds[y-1],h:seeds[x-1],type:'cfp1',name:`CFP First Round: No. ${y} at No. ${x}`,wk:s.week,slot:i}));
 /* bowls for everyone else with 6+ wins */
 /* bowls follow conference tie-ins, best available team on each side, then fill with anyone left */
 const elig=rank.filter(id=>!field.has(id)&&s.rec[id].w>=6),used=new Set();let b=0;
 const met=(a,x)=>s.games.some(g=>(g.a===a&&g.h===x)||(g.a===x&&g.h===a));
 for(const [name,sa,sb] of World.BOWLS){
  let a=elig.find(id=>!used.has(id)&&sa.includes(F.byId[id].conf));if(!a)a=elig.find(id=>!used.has(id));if(!a)break;
  let x=elig.find(id=>id!==a&&!used.has(id)&&sb.includes(F.byId[id].conf)&&F.byId[id].conf!==F.byId[a].conf&&!met(a,id));
  if(!x)x=elig.find(id=>id!==a&&!used.has(id)&&F.byId[id].conf!==F.byId[a].conf&&!met(a,id));if(!x)continue;
  used.add(a);used.add(x);s.games.push({id:'b'+b,a:x,h:a,type:'bowl',name,neutral:true,wk:s.week,wx:wxFor(a,20,true)});b++}
}
function startQF(L){
 const s=L.s,sd=s.cfp.seeds,w=i=>winner(s.games.find(g=>g.id==='p1'+i));
 const pairs=[[sd[0],w(3)],[sd[1],w(2)],[sd[2],w(1)],[sd[3],w(0)]],bowls=shuffle(QF_BOWLS.slice());
 s.phase='qf';s.week++;
 pairs.forEach(([h,a],i)=>s.games.push({id:'q'+i,a,h,type:'cfpq',name:`CFP Quarterfinal · ${bowls[i]}`,neutral:true,wk:s.week}));
}
function startSF(L){
 const s=L.s,w=i=>winner(s.games.find(g=>g.id==='q'+i)),b=shuffle(SF_BOWLS.slice());
 s.phase='sf';s.week++;
 s.games.push({id:'s0',a:w(3),h:w(0),type:'cfps',name:`CFP Semifinal · ${b[0]}`,neutral:true,wk:s.week});
 s.games.push({id:'s1',a:w(2),h:w(1),type:'cfps',name:`CFP Semifinal · ${b[1]}`,neutral:true,wk:s.week});
}
function startF(L){
 const s=L.s,w=i=>winner(s.games.find(g=>g.id==='s'+i));
 s.phase='final';s.week++;
 s.games.push({id:'f',a:w(1),h:w(0),type:'cfpf',name:'CFP National Championship',neutral:true,wk:s.week});
}
function endSeason(L){
 const s=L.s,f=s.games.find(g=>g.id==='f');s.champ=winner(f);s.phase='done';
 s.polls.push([s.champ].concat(rankAll(L,true).filter(id=>id!==s.champ)).slice(0,25));
 if(!s.vote)s.awards=Awards.season(L);/* a save from before the vote moved keeps working */
 if(window.News)try{News.season(L)}catch(e){console.error(e)}
 const pres=updatePrestige(L);
 if(L.ros){Dyn.afterSeason(L);Awards.season2(L)}
 const me=s.rec[L.follow],mg=s.games.filter(g=>g.played&&(g.a===L.follow||g.h===L.follow)&&g.type!=='reg'&&g.type!=='ccg');
 /* program history: every school's season line (year, wins, losses, final rank, flags 1 conf title 2 playoff 4 national title) */
 try{L.prog=L.prog||{};const fin=s.polls.at(-1)||[];for(const t of F.teams){const r=s.rec[t.id],fl=(Object.values(s.champs||{}).includes(t.id)?1:0)|(s.cfp&&s.cfp.seeds.includes(t.id)?2:0)|(s.champ===t.id?4:0);
  (L.prog[t.id]=L.prog[t.id]||[]).push([s.year,r.w,r.l,fin.indexOf(t.id)+1,fl])}
  /* your team's stars that year */
  const me=L.follow,st=s.stats&&s.stats[me];if(st){const top=k=>Object.entries(st).filter(([,p])=>(p[k]||0)>0).sort((a,b)=>b[1][k]-a[1][k])[0];const px=L.progX=L.progX||{},x=px[me+'|'+s.year]={stars:[]};
   const q=top('py'),rb=top('ry'),wr=top('recy');if(q)x.stars.push([q[0],'QB',`${q[1].py} pass yds, ${q[1].ptd} TD`]);if(rb)x.stars.push([rb[0],rb[1].pos||'RB',`${rb[1].ry} rush yds, ${rb[1].rtd} TD`]);if(wr)x.stars.push([wr[0],wr[1].pos||'WR',`${wr[1].recy} rec yds, ${wr[1].rtd2||0} TD`])}}catch(e){console.error(e)}
 L.history.push({year:s.year,champ:s.champ,runner:f.a===s.champ?f.h:f.a,score:[Math.max(f.as,f.hs),Math.min(f.as,f.hs)],top:s.polls.at(-1).slice(0,10),
  aw:(s.awards||[]).filter(a=>a.win).map(a=>[a.k,a.n,a.win.nm,a.win.tid,a.win.pos||'',a.win.line||'']),aa:(s.aa||[]).map(x=>[x.slot,x.nm,x.tid]),
  confChamps:{...s.champs},me:{w:me.w,l:me.l,rank:rankOf(L,L.follow),pres:pres[L.follow],post:mg.map(g=>({n:g.name,won:winner(g)===L.follow}))}});
 if(window.Book)try{Book.finish(L)}catch(e){console.error(e)}
}
function nextSeason(L){if(window.News)try{News.archive(L)}catch(e){}
 if(L.ros&&L.off&&!L.off.finished)autoOffseason(L);
 if(L.off)L.off={finished:true,carousel:L.off.carousel||[],took:L.off.took||null};
 if(L.ros)Dyn.uniqNames(L);
 L.year++;startSeason(L)}
/* dynasty offseason without the player making choices (used by tests and "sim the offseason") */
function autoOffseason(L){const o=L.off;
 if(o.ext)Dyn.extend(L,true);/* an offered extension is signed when the offseason is simmed */
 if(!o.filled){if(o.fired&&o.offers.length)Dyn.takeJob(L,o.offers[o.offers.length-1]);Dyn.fillOpenings(L)}
 if(L.staff&&L.mode==='dynasty')Dyn.staffAuto(L);
 if(!o.dep)Dyn.departures(L);
 if(!o.sd)Dyn.signingDay(L);
 o.finished=true}
/* ---------- awards ---------- */

/* ---------- leaders ---------- */
function leaders(L,k,n=10){
 const out=[];for(const [tid,st] of Object.entries(L.s.stats))for(const [nm,p] of Object.entries(st))if(p[k]>0)out.push({tid,nm,...p});
 return out.sort((a,b)=>b[k]-a[k]).slice(0,n);
}

/* projected playoff field from the current standings and poll (before selection) */
function project(L){
 const s=L.s;if(s.cfp)return s.cfp.seeds;
 const rank=rankAll(L,false),ch={};for(const c of F.order)if(c!=='IND')ch[c]=confStand(L,c)[0];
 const field=new Set();F.P4.forEach(c=>field.add(ch[c]));field.add(rank.find(id=>F.G6.some(c=>ch[c]===id)));
 const nd=rank.indexOf('nd');if(nd>=0&&nd<12)field.add('nd');
 for(const id of rank){if(field.size>=12)break;field.add(id)}
 return [...field].sort((a,b)=>rank.indexOf(a)-rank.indexOf(b));
}
const stars=p=>Math.max(1,Math.min(5,Math.round(p/20)));
return {rtgStarts,rtgBench,rtgQB1,meQB,cfpRank,isCold,wxFor,autoOffseason,prestige:P,stars,project,REALISM,ROUND_N,newLeague,PLANS,scout,staffPlan,planOf,planOK,togglePlan,withPlan,startSeason,nextSeason,team,weekGames,myGame,sim,record,advance,confStand,rankOf,rankAll,leaders,winner,pct};
})();
