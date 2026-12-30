/* Awards and the record book: every major college award, All-American and All-Conference teams,
   the weekly Heisman watch, and the league's record book (titles, program records, single-season and
   single-game records, rivalry series, draft picks). Works on the persistent rosters in dynasty.js. */
window.Awards=(function(){
const F=window.FBS,R=Math.random,D=()=>window.Dyn,S=()=>window.Season;
const n0=x=>x||0,f=n=>n0(n).toLocaleString('en-US');
/* every starter in the country with his season stats and a team-success factor */
function pool(L){
 const s=L.s,out=[];
 for(const t of F.teams){const u=D().lineup(L,t.id),st=s.stats[t.id]||{},r=s.rec[t.id],rk=S().rankOf(L,t.id),seen=new Set();
  const tf=.65+r.w/24+(rk&&rk<=10?.15:rk?.07:0)+(F.P4.includes(t.conf)||t.id==='nd'?.05:-.05);
  for(const [slot,p] of Object.entries(u)){if(p.walk||seen.has(p.id))continue;seen.add(p.id);out.push({p,slot,tid:t.id,conf:t.conf,q:st[D().nm(p)]||{},tf,o:p.o})}
  /* a starter who got hurt stays on the ballot with the numbers he put up (linemen have none, so they need to be playing) */
  const inj=L.ros[t.id].filter(p=>p.inj&&p.g!=='OL'&&!seen.has(p.id)),well=inj.length?Object.entries(D().lineup(L,t.id,true)):[];
  for(const p of inj){const q=st[D().nm(p)],e=well.find(x=>x[1]===p),slot=e?e[0]:p.g;if(!q||!q.gp)continue;seen.add(p.id);out.push({p,slot,tid:t.id,conf:t.conf,q,tf,o:p.o})}
  /* road to glory: your quarterback is on the ballot with the stats he put up */
  if(L.rtg&&L.rtg.team===t.id&&st[L.rtg.name]){const r=L.rtg;out.push({p:{id:'rtg',g:'QB',o:Math.round(r.ovr),y:r.yr||1,rtgName:r.name,aw:[]},slot:'QB',tid:t.id,conf:t.conf,q:st[r.name],tf,o:Math.round(r.ovr)})}}
 return out}
const grp=x=>x.p.g==='DL'?(x.slot.startsWith('DE')?'DE':'DT'):x.p.g;
function heis(x){const q=x.q,g=x.p.g;let v;
 if(g==='QB')v=(n0(q.py)/25+n0(q.ptd)*4.5-n0(q.int)*3+n0(q.ry)/16+n0(q.rtd)*4)*.98;
 /* tuned so winners split like the modern Heisman (2000-2025: about 80% QB, 12% RB, 8% WR): a back needs a
    2,000-yard, 25-touchdown kind of year on a top team, a receiver a historic one */
 else if(g==='RB')v=(n0(q.ry)/12+n0(q.rtd)*6+n0(q.recy)/12+n0(q.rtd2)*6)*1.08;
 else if(g==='WR'||g==='TE')v=(n0(q.recy)/5.8+n0(q.rtd2)*6.5+(g==='TE'?40:0))*.975;
 else return 0;return v*x.tf}
/* best-at-his-position awards: the player's numbers lead, team success counts about a third as much as for the Heisman */
const posv=x=>heis(x)/x.tf*(1+(x.tf-1)*.35);
const dsc=x=>{const q=x.q;return (n0(q.sk)*6+n0(q.tk)*.45+n0(q.dint)*8)*(.9+x.tf*.12)+x.o*.6};
const ol=x=>x.o*1.2+x.tf*7;
const kk=x=>{const q=x.q;return n0(q.fgm)*2-(n0(q.fga)-n0(q.fgm))*3+n0(q.lng)*.15+x.o*.3};
const pp=x=>{const q=x.q;return q.pnt?(q.pyd/q.pnt)*3+x.o*.2:x.o*.3};
function score(x){const g=x.p.g;return g==='QB'||g==='RB'||g==='WR'||g==='TE'?heis(x):g==='OL'?ol(x):g==='K'?kk(x):g==='P'?pp(x):dsc(x)}
function line(x){const q=x.q,g=x.p.g;
 if(g==='QB')return `${n0(q.cmp)}/${n0(q.att)}, ${f(q.py)} yds, ${n0(q.ptd)} TD, ${n0(q.int)} INT${n0(q.ry)>300?`, ${f(q.ry)} rush yds`:''}`;
 if(g==='RB')return `${n0(q.car)} car, ${f(q.ry)} yds, ${n0(q.rtd)} TD${n0(q.recy)>150?`, ${f(q.recy)} rec yds`:''}`;
 if(g==='WR'||g==='TE')return `${n0(q.rec)} rec, ${f(q.recy)} yds, ${n0(q.rtd2)} TD`;
 if(g==='OL')return `${x.o} overall · ${S().pct(L0.s.rec[x.tid])>=.75?'anchored a winner':'started every week'}`;
 if(g==='K')return `${n0(q.fgm)}/${n0(q.fga)} FG, long ${n0(q.lng)}`;
 if(g==='P')return q.pnt?`${(q.pyd/q.pnt).toFixed(1)} yds per punt`:'';
 return `${n0(q.tk)} tackle${(n0(q.tk))===1?'':'s'}, ${n0(q.sk)} sack${(n0(q.sk))===1?'':'s'}, ${n0(q.dint)} INT`}
let L0=null;
const fmt=x=>x?{nm:x.p.rtgName||D().nm(x.p),tid:x.tid,pos:x.p.g==='DL'?grp(x):x.p.g,line:line(x),pid:x.p.id}:null;
const top=(xs,fn,noise=0)=>xs.map(x=>[x,fn(x)*(1+(noise?(R()-.5)*noise:0))]).sort((a,b)=>b[1]-a[1]).map(a=>a[0]);
/* the whole awards slate */
function season(L){L0=L;const all=pool(L),gp=all.filter(x=>n0(x.q.gp)>=6||['OL'].includes(x.p.g)),by=g=>gp.filter(x=>x.p.g===g);
 const off=gp.filter(x=>['QB','RB','WR','TE'].includes(x.p.g)),def=gp.filter(x=>['DL','LB','CB','S'].includes(x.p.g));
 const H=top(off,heis,.12),/* voters aren't a formula: a little noise between close candidates */sr=x=>L.elig==='classic'?D().outOfElig(L,{...x.p,y:x.p.y+1}):x.p.y>=4;
 const A=(k,n,d,list)=>({k,n,d,win:fmt(list[0])});
 const out=[{k:'heisman',n:'Heisman Trophy',d:'Most outstanding player',win:fmt(H[0]),fin:H.slice(0,4).map(fmt)},
  A('maxwell','Maxwell Award','Best all-around player',top(off.slice().sort((a,b)=>heis(b)-heis(a)).slice(0,6),heis,.35)),
  A('camp','Walter Camp Award','Player of the year',top(off.slice().sort((a,b)=>heis(b)-heis(a)).slice(0,6),heis,.35)),
  A('obrien',"Davey O'Brien Award",'Best quarterback',top(by('QB'),posv,.12)),
  A('unitas','Johnny Unitas Golden Arm','Best senior quarterback',top(by('QB').filter(sr),posv,.12)),
  A('walker','Doak Walker Award','Best running back',top(by('RB'),posv,.12)),
  A('bilet','Biletnikoff Award','Best receiver',top(by('WR'),posv,.12)),
  A('mackey','John Mackey Award','Best tight end',top(by('TE'),posv,.12)),
  A('outland','Outland Trophy','Best interior lineman',top(gp.filter(x=>x.p.g==='OL'||x.slot.startsWith('DT')),x=>x.p.g==='OL'?ol(x):dsc(x)*.9,.1)),
  A('rimington','Rimington Trophy','Best center',top(gp.filter(x=>x.slot==='OL3'),ol,.08)),
  A('bednarik','Chuck Bednarik Award','Defensive player of the year',top(def,dsc,.08)),
  A('nagurski','Bronko Nagurski Trophy','Best defensive player',top(def,dsc,.12)),
  A('butkus','Butkus Award','Best linebacker',top(by('LB'),dsc,.05)),
  A('thorpe','Jim Thorpe Award','Best defensive back',top(gp.filter(x=>x.p.g==='CB'||x.p.g==='S'),dsc,.05)),
  A('hendricks','Ted Hendricks Award','Best defensive end',top(gp.filter(x=>x.slot.startsWith('DE')),dsc,.05)),
  A('groza','Lou Groza Award','Best kicker',top(by('K'),kk,.05)),
  A('guy','Ray Guy Award','Best punter',top(by('P'),pp,.05)),
  A('burlsworth','Burlsworth Trophy','Best player who started as a walk-on',top(gp.filter(x=>x.p.st===1),score))];
 /* first team, second team and freshman team, nationally and for every conference */
 const AA=teams(gp,true);L.s.aa=AA[0];L.s.aa2=AA[1];L.s.aaf=AA[2];L.s.aconf={};L.s.aconf2={};L.s.aconff={};
 for(const c of F.order)if(c!=='IND'){const T3=teams(gp.filter(x=>x.conf===c));L.s.aconf[c]=T3[0];L.s.aconf2[c]=T3[1];L.s.aconff[c]=T3[2]}
 return out.filter(a=>a.win)}
/* All-American / All-Conference first team */
/* two ends and two tackles on the defensive line, like the real teams */
const AAPOS=[['QB','QB',1],['RB','RB',2],['WR','WR',3],['TE','TE',1],['OL','OL',5],['DE','DE',2],['DT','DT',2],['LB','LB',3],['CB','CB',2],['S','S',2],['K','K',1],['P','P',1]];
const pg=x=>x.p.g==='DL'?grp(x):x.p.g;
/* redshirt freshmen count, as on the real freshman teams */
const fresh=x=>x.p.y===1||(x.p.y===2&&!!x.p.rs);
/* national voters rarely pick Group of 5 players: they need a clearly better season to make it */
const g5=x=>F.P4.includes(x.conf)||x.tid==='nd'?1:.86;
const tdl=x=>x.slot.startsWith('DT')?dsc(x)*1.25:dsc(x);/* tackles are judged against tackles, so fewer sacks still count */
function teams(xs,nat){const t1=[],t2=[],tf=[],sc=x=>(pg(x)==='DT'?tdl(x):score(x))*(nat?g5(x):1);
 for(const [lbl,g,n] of AAPOS){const r=top(xs.filter(y=>pg(y)===g),sc);
  r.slice(0,n).forEach(x=>t1.push({...fmt(x),slot:lbl}));r.slice(n,2*n).forEach(x=>t2.push({...fmt(x),slot:lbl}));
  r.filter(fresh).slice(0,n).forEach(x=>tf.push({...fmt(x),slot:lbl}))}
 return [t1,t2,tf]}
function team(xs){return teams(xs)[0]}
/* weekly Heisman watch */
/* fast: reads season stats directly instead of building every lineup */
function watch(L,n=5){L0=L;const s=L.s,all=[];
 for(const [tid,st] of Object.entries(s.stats)){const r=s.rec[tid],rk=S().rankOf(L,tid),tf=.65+r.w/24+(rk&&rk<=10?.15:rk?.07:0);
  for(const [nm,q] of Object.entries(st)){if(!['QB','RB','WR','TE'].includes(q.pos)||!q.gp)continue;all.push({nm,tid,q,tf,p:{g:q.pos}})}}
 const t=top(all,heis).slice(0,n),tot=t.reduce((a,x)=>a+heis(x),0)||1,prev=s.hw||[];
 return t.map((x,i)=>{const pi=prev.indexOf(x.nm);return {nm:x.nm,tid:x.tid,pos:x.p.g,line:line(x),share:heis(x)/tot,move:pi<0?'new':pi-i}})}
function snapshotWatch(L){if(!L.ros)return;L.s.hw=watch(L,10).map(x=>x.nm)}
/* ---------- record book ---------- */
function book(L){return L.rb=L.rb||{teams:{},ss:{},sg:{},riv:{}}}
const tm=(B,id)=>B.teams[id]=B.teams[id]||{w:0,l:0,natl:0,conf:0,cfp:0,bw:0,bl:0,heis:0,aa:0,r1:0,picks:0};
const SSK={py:'Passing yards',ptd:'Passing TD',ry:'Rushing yards',rtd:'Rushing TD',recy:'Receiving yards',rtd2:'Receiving TD',sk:'Sacks',dint:'Interceptions',tk:'Tackles'};
const SGK={py:'Passing yards',ry:'Rushing yards',recy:'Receiving yards',ptd:'Passing TD',sk:'Sacks'};
function pushTop(arr,e,n=5){if(arr.length>=n&&e.v<=arr[arr.length-1].v)return;arr.push(e);arr.sort((a,b)=>b.v-a.v);if(arr.length>n)arr.length=n}
/* ---------- real national and conference records: copied from World.REC on first use, then broken in your league ---------- */
const RKEYS={py:'Passing yards',ptd:'Passing TD',ry:'Rushing yards',rtd:'Rushing TD',recy:'Receiving yards',rtd2:'Receiving TD',sk:'Sacks',dint:'Interceptions',tk:'Tackles'};
const RGK={py:'Passing yards',ptd:'Passing TD',ry:'Rushing yards',recy:'Receiving yards'};
/* legacy for breaking a record: national season 30, career 40, single game 15; conference season 10, career 15 */
const RPTS={NAT:{s:30,c:40,g:15},CONF:{s:10,c:15},SCH:{s:4,c:6,g:2}},rpt=(sc,t)=>(sc==='NAT'?RPTS.NAT:/^S:/.test(sc)?RPTS.SCH:RPTS.CONF)[t]||0;
const RT={s:'single-season',c:'career',g:'single-game'};
function rbook(L){const B=book(L);if(!B.rec){B.rec={};for(const [sc,o] of Object.entries(window.World.REC)){const r=B.rec[sc]={};for(const t of ['s','c','g'])if(o[t]){r[t]={};for(const [k,e] of Object.entries(o[t]))if(e)r[t][k]={v:e[0],nm:e[1],sch:e[2],y:e[3],real:1}}}}
 /* the real-record table was corrected since this save copied it: refresh every mark still held by its real holder (league marks stay) */
 const rv=JSON.stringify(window.World.REC).length;if(B.recV!==rv){for(const [sc,o] of Object.entries(window.World.REC)){const r=B.rec[sc]||(B.rec[sc]={});for(const t of ['s','c','g']){if(!o[t])continue;r[t]=r[t]||{};
  for(const [k,e] of Object.entries(o[t])){const c=r[t][k];if(c&&!c.real)continue;if(e)r[t][k]={v:e[0],nm:e[1],sch:e[2],y:e[3],real:1};else delete r[t][k]}}}
  for(const sc in B.rec)if(sc.startsWith('S:'))delete B.rec[sc].sv;B.recV=rv}
 B.recLog=B.recLog||[];return B.rec}
const scName=sc=>sc==='NAT'?'FBS':/^S:/.test(sc)?(F.byId[sc.slice(2)]||{n:'school'}).n:F.confs[sc].n;
/* school records: every school keeps its own book. Seeded with the real national or conference marks a school's own player holds;
   every other mark is set in your league, then broken like the others. */
function sbook(L,tid){const R=rbook(L),k='S:'+tid,sr=window.World.SREC&&!F.byId[tid].cu&&window.World.SREC[tid],sv=sr?JSON.stringify(sr).length:0;if(R[k]&&R[k].sv===sv)return R[k];
 /* new book, or the real-record table changed since this save made it: (re)merge real marks; a league mark that already beat one stays */
 const r=R[k]||(R[k]={s:{},c:{},g:{}}),n=F.byId[tid]&&F.byId[tid].n;r.sv=sv;
 for(const t of ['s','c','g'])for(const kk in r[t]||{})if(r[t][kk].real)delete r[t][kk];
 for(const o of Object.values(window.World.REC))for(const t of ['s','c','g'])for(const [kk,e] of Object.entries(o[t]||{}))if(e&&e[2]===n&&(!r[t][kk]||e[0]>r[t][kk].v))r[t][kk]={v:e[0],nm:e[1],sch:e[2],y:e[3],real:1};
 if(sr)for(const t of ['s','c'])for(const [kk,e] of Object.entries(sr[t]||{}))if(e&&(!r[t][kk]||e[0]>r[t][kk].v))r[t][kk]={v:e[0],nm:e[1],sch:n,y:e[2],real:1};
 return r}
function recTxt(x){return `${x.nm} broke the ${scName(x.sc)} ${RT[x.t]} ${RKEYS[x.k].toLowerCase()} record: ${x.v.toLocaleString('en-US')} (old mark ${x.old.v.toLocaleString('en-US')}, ${x.old.nm}${x.old.y?', '+x.old.y:''})`}
function recCheck(L,g,G){const R=rbook(L),B=L.rb,s=L.s;
 G.T.forEach((TT,i)=>{const tid=i?g.h:g.a,opp=i?g.a:g.h,conf=F.byId[tid].conf;sbook(L,tid);const scopes=['NAT'].concat(R[conf]?[conf]:[],['S:'+tid]),st=s.stats[tid]||{},by={};
  for(const p of (L.ros&&L.ros[tid])||[])by[D().nm(p)]=p;
  for(const [nm,gp] of Object.entries(TT.pl)){const q=st[nm];if(!q)continue;const p=by[nm];let car=null;
   let carC=null,carS=null;/* conference career marks only count seasons played in that conference; school marks only seasons at that school */
   if(p){car={};carC={};carS={};for(const k in RKEYS){car[k]=q[k]||0;carC[k]=q[k]||0;carS[k]=q[k]||0}for(const c of p.cs||[]){const o=D().csObj(c),inC=F.byId[o.tid]&&F.byId[o.tid].conf===conf;for(const k in RKEYS){car[k]+=o[k]||0;if(inC)carC[k]+=o[k]||0;if(o.tid===tid)carS[k]+=o[k]||0}}}
   for(const sc of scopes){const sch=sc.startsWith('S:');for(const t of ['s','c','g']){const tab=R[sc][t];if(!tab)continue;
    for(const k in (sch?(t==='g'?RGK:RKEYS):tab)){const v=t==='s'?q[k]||0:t==='c'?(car?(sc==='NAT'?car[k]:sch?carS[k]:carC[k]):0):gp[k]||0,e=tab[k];
     /* an empty school mark: the first one is set quietly, not "broken" */
     if(!e){if(v>0)tab[k]={v,nm,tid,y:t==='c'?'active':s.year,pid:p?p.id:null};continue}
     if(!(v>e.v))continue;
     const mine=t==='g'?false:t==='c'?(p&&e.pid===p.id):(e.nm===nm&&e.tid===tid&&e.y===s.year);
     if(mine){e.v=v;if(p)for(const r of p.rb||[])if(r[1]===sc&&r[2]===t&&r[3]===k)r[4]=v;continue}
     const x={sc,t,k,v,nm,tid,y:s.year,wk:s.week,opp,old:{v:e.v,nm:e.nm,y:e.y}};tab[k]={v,nm,tid,y:t==='c'?'active':s.year,pid:p?p.id:null};
     /* school marks fall often: only your own school's go into the log and the season's list */
     if(!sch||tid===L.follow){B.recLog.push(x);if(B.recLog.length>300)B.recLog.shift();(s.recs=s.recs||[]).push(x)}
     if(p){p.rb=p.rb||[];const r=p.rb.find(r=>r[1]===sc&&r[2]===t&&r[3]===k);if(r)r[4]=v;else p.rb.push([s.year,sc,t,k,v])}}}}}})}
/* a finished career keeps its record under the years it was set */
function recClose(L,p,yrs){const R=L.rb&&L.rb.rec;if(!R)return;for(const sc in R){const e=R[sc].c&&Object.values(R[sc].c).find(e=>e.pid===p.id);if(e)for(const k in R[sc].c)if(R[sc].c[k].pid===p.id)R[sc].c[k].y=yrs}}
function recPts(p){let v=0;for(const r of p.rb||[])v+=rpt(r[1],r[2]);return v}
/* real legends get the same points for the records they still hold */
function realRecPts(name){let v=0;for(const [sc,o] of Object.entries(window.World.REC))for(const t of ['s','c','g'])for(const e of Object.values(o[t]||{}))if(e&&e[1].split(' / ').includes(name))v+=rpt(sc,t);return v}
/* after each game: single-game records and rivalry series */
function game(L,g,G){if(!L.ros)return;const B=book(L);recCheck(L,g,G);
 G.T.forEach((T,i)=>{const tid=i?g.h:g.a,opp=i?g.a:g.h;for(const [nm,p] of Object.entries(T.pl))for(const k in SGK){const v=p[k]||0;if(v>0)pushTop(B.sg[k]=B.sg[k]||[],{v,nm,tid,opp,y:L.s.year})}});
 if(g.riv){const k=World.rivKey(g.a,g.h),e=B.riv[k]=B.riv[k]||{n:g.riv,w:{},last:null},w=S().winner(g);e.w[w]=(e.w[w]||0)+1;e.last={y:L.s.year,w,s:[Math.max(g.as,g.hs),Math.min(g.as,g.hs)]}}}
/* after each season: program totals and single-season records */
function season2(L){if(!L.ros)return;const B=book(L),s=L.s;induct(L);
 for(const t of F.teams){const r=s.rec[t.id],e=tm(B,t.id);e.w+=r.w;e.l+=r.l}
 tm(B,s.champ).natl++;for(const id of Object.values(s.champs))tm(B,id).conf++;if(s.cfp)for(const id of s.cfp.seeds)tm(B,id).cfp++;
 for(const g of s.games)if(g.type==='bowl'&&g.played){tm(B,S().winner(g)).bw++;tm(B,S().winner(g)===g.a?g.h:g.a).bl++}
 const h=(s.awards||[]).find(a=>a.k==='heisman');if(h&&h.win)tm(B,h.win.tid).heis++;
 for(const x of s.aa||[])tm(B,x.tid).aa++;
 for(const [tid,st] of Object.entries(s.stats))for(const [nm,p] of Object.entries(st))for(const k in SSK){const v=p[k]||0;if(v>0)pushTop(B.ss[k]=B.ss[k]||[],{v,nm,tid,y:s.year})}
 /* best team seasons */
 for(const t of F.teams){const r=s.rec[t.id],ts=(s.ts||{})[t.id],ng=r.w+r.l,v=r.w*3-r.l*4+(s.champ===t.id?10:0)+(ts?(ts.pf-ts.pa)/ts.g/2:0);
  if(r.w>=11)pushTop(B.best=B.best||[],{v,tid:t.id,y:s.year,w:r.w,l:r.l,natl:s.champ===t.id,pf:ts?Math.round(ts.pf/ts.g):0,pa:ts?Math.round(ts.pa/ts.g):0},10)}
 /* coaches: career wins and titles */
 B.coach=B.coach||{};for(const t of F.teams){const c=L.coaches&&L.coaches[t.id];if(!c||c.me)continue;const e=B.coach[c.n+'|'+t.id]=B.coach[c.n+'|'+t.id]||{n:c.n,tid:t.id};e.w=c.cw||0;e.l=c.cl||0;e.natl=c.t||0}
 if(L.coach){const c=L.coach,e=B.coach.__me=B.coach.__me||{n:c.name,me:1};e.tid=L.follow;e.w=c.hist.reduce((a,h)=>a+h.w,0);e.l=c.hist.reduce((a,h)=>a+h.l,0);e.natl=c.troph.filter(x=>x.k==='natl').length}}
/* career records: added when a player's college career ends */
const CRK={py:'Passing yards',ptd:'Passing TD',ry:'Rushing yards',rtd:'Rushing TD',recy:'Receiving yards',sk:'Sacks',dint:'Interceptions',tk:'Tackles'};
function careerBook(L,p,tid){if(!p.cs)return;recClose(L,p,p.cs[0][0]+'–'+p.cs[p.cs.length-1][0]);const B=book(L),tot={};for(const c of p.cs){const o=D().csObj(c);for(const k in CRK)tot[k]=(tot[k]||0)+(o[k]||0)}
 const yrs=p.cs[0][0]+'–'+p.cs[p.cs.length-1][0];B.car=B.car||{};for(const k in CRK)if(tot[k]>0)pushTop(B.car[k]=B.car[k]||[],{v:tot[k],nm:D().nm(p),tid,y:yrs},5)}
function draftBook(L,picks){if(!L.ros)return;const B=book(L);for(const p of picks){const e=tm(B,p.tid);e.picks++;if(p.rd===1)e.r1++}
 B.first=B.first||[];if(picks[0])B.first.push({y:L.year,...picks[0]})}
/* ---------- legacy scores, legends and the Hall of Fame ---------- */
const AWV={heisman:100,heisf:20,aa:15,aa2:8,aaf:4,aconf:5,aconf2:2,aconff:1,maxwell:25,camp:25,obrien:20,unitas:15,walker:20,bilet:20,mackey:15,outland:20,rimington:12,bednarik:25,nagurski:22,butkus:20,thorpe:20,hendricks:15,groza:10,guy:8,burlsworth:10};
/* legacy: one formula for everyone, real or made up. Every honor counts in full, plus national titles and career production */
const prodC=q=>n0(q.py)/300+n0(q.ptd)*.7+n0(q.ry)/150+n0(q.rtd)+n0(q.recy)/100+n0(q.rtd2)+n0(q.td)+n0(q.tk)/12+n0(q.sk)*2+n0(q.dint)*3;
function legacyOf(h,nt,tot){let v=0;for(const [k,c] of Object.entries(h))v+=(AWV[k]||0)*c;return Math.round(v+nt*20+prodC(tot))}
function playerLegacy(p){const h={},tot={};for(const a of p.aw||[])h[a[1]]=(h[a[1]]||0)+1;for(const c of p.cs||[]){const o=D().csObj(c);for(const k of ['py','ptd','ry','rtd','recy','rtd2','tk','sk','dint'])tot[k]=(tot[k]||0)+(o[k]||0)}
 return legacyOf(h,p.nt||0,tot)+recPts(p)}
/* legends: full college careers (totals, awards, first-team All-America and first-team all-conference picks, titles) from Wikipedia */
const LEG_P=[
 ['Joe Burrow','LSU, Ohio State','QB','2016–19',{heisman:1,maxwell:1,camp:1,unitas:1,obrien:1,aa:1,aconf:1},1,{py:8852,ptd:78,ry:820,rtd:13}],
 ['Tim Tebow','Florida','QB','2006–09',{heisman:1,maxwell:2,obrien:1,heisf:2,aa:2,aconf:3},2,{py:9286,ptd:88,ry:2947,rtd:57}],
 ['Lamar Jackson','Louisville','QB','2015–17',{heisman:1,maxwell:1,camp:1,aa:1,aconf:2},0,{py:9043,ptd:69,ry:4132,rtd:50}],
 ['Baker Mayfield','Oklahoma, Texas Tech','QB','2013–17',{heisman:1,heisf:1,maxwell:1,camp:1,obrien:1,burlsworth:2,aa:2,aconf:3},0,{py:14607,ptd:131,ry:1083,rtd:21}],
 ['Vince Young','Texas','QB','2003–05',{maxwell:1,obrien:1,aa:1,aconf:1},1,{py:6040,ptd:44,ry:3127,rtd:37}],
 ['Barry Sanders','Oklahoma State','RB','1986–88',{heisman:1,maxwell:1,camp:1,aa:1,aconf:1},0,{ry:3556,rtd:48,recy:164,rtd2:1}],
 ['Herschel Walker','Georgia','RB','1980–82',{heisman:1,maxwell:1,camp:1,aa:3,aconf:3},1,{ry:5259,rtd:49,recy:243,rtd2:4}],
 ['Derrick Henry','Alabama','RB','2013–15',{heisman:1,maxwell:1,walker:1,camp:1,aa:1,aconf:1},1,{ry:3591,rtd:42,recy:285,rtd2:3}],
 ['Ricky Williams','Texas','RB','1995–98',{heisman:1,maxwell:1,camp:1,walker:2,aa:2,aconf:3},0,{ry:6592,rtd:75,recy:988,rtd2:4}],
 ['Ashton Jeanty','Boise State','RB','2022–24',{maxwell:1,walker:1,heisf:1,aa:2,aconf:2},0,{ry:4769,rtd:50,recy:862,rtd2:6}],
 ['DeVonta Smith','Alabama','WR','2017–20',{heisman:1,camp:1,maxwell:1,bilet:1,aa:1},2,{recy:3965,rtd2:46}],
 ['Larry Fitzgerald','Pittsburgh','WR','2002–03',{bilet:1,camp:1,heisf:1,aa:1,aconf:1},0,{recy:2677,rtd2:34}],
 ['Calvin Johnson','Georgia Tech','WR','2004–06',{bilet:1,aa:2,aconf:3},0,{recy:2927,rtd2:28}],
 ['Michael Crabtree','Texas Tech','WR','2007–08',{bilet:2,aa:2,aconf:2},0,{recy:3127,rtd2:41}],
 ['Desmond Howard','Michigan','WR','1989–91',{heisman:1,maxwell:1,camp:1,aa:1,aconf:2},0,{recy:2146,td:37}],
 ['Jeremiah Smith','Ohio State','WR','2024–26',{heisman:1,maxwell:1,camp:1,bilet:1,aa:1,aconf:2},1,{recy:4130,rtd2:47,rtd:2}],
 ['Charles Woodson','Michigan','CB','1995–97',{heisman:1,nagurski:1,camp:1,bednarik:1,thorpe:1,aa:2,aconf:3},1,{dint:18}],
 ['Ndamukong Suh','Nebraska','DT','2005–09',{nagurski:1,bednarik:1,outland:1,heisf:1,aa:1,aconf:2},0,{tk:215,sk:24,dint:4}],
 ['Luke Kuechly','Boston College','LB','2009–11',{nagurski:1,butkus:1,aa:3,aconf:3},0,{tk:532,sk:2.5,dint:7}],
 ['Chase Young','Ohio State','DE','2017–19',{nagurski:1,bednarik:1,hendricks:1,heisf:1,aa:1,aconf:1},0,{tk:98,sk:30.5}],
 ['Travis Hunter','Colorado, Jackson State','WR/CB','2022–24',{heisman:1,camp:1,bilet:1,bednarik:1,aa:2,aconf:2},0,{recy:2167,rtd2:24,tk:80,dint:9}]
].map(([n,s,p,yrs,h,nt,tot])=>({n,s,p,yrs,lg:legacyOf(h,nt,tot)+realRecPts(n),recs:realRecPts(n),legend:1}));
/* a coach's legacy: wins, national titles, and how often he won */
const coachLegacy=(w,l,natl)=>Math.round(w+natl*40+((w+l)?(w/(w+l)-.5)*100:0));
/* legends: real coaches (career records through 2025 from Wikipedia's coaching wins list; titles from the champions list) */
const LEG_C=[['Joe Paterno','Penn State',409,136,2],['Bobby Bowden','Florida State',377,129,2],['Bear Bryant','Alabama',323,85,6],['Brian Kelly','Notre Dame, LSU',297,109,0],['Nick Saban','LSU, Alabama',292,71,7],
 ['Mack Brown','Texas, North Carolina',288,155,1],['Frank Beamer','Virginia Tech',280,144,0],['LaVell Edwards','BYU',257,101,1],['Tom Osborne','Nebraska',255,49,3],['Lou Holtz','Notre Dame',249,132,1],
 ['Woody Hayes','Ohio State',238,72,3],['Bo Schembechler','Michigan',234,65,0],['Steve Spurrier','Florida, South Carolina',228,89,1],['Dabo Swinney','Clemson',187,53,2]].map(([n,s,w,l,t])=>({n,s,w,l,natl:t,lg:coachLegacy(w,l,t),legend:1}));
function legendsP(){return LEG_P}
/* Hall of Fame */
function hof(L,e){const B=book(L);(B.hof=B.hof||[]).push(e)}
/* Hall of Fame, real rules: only first-team All-Americans are eligible, 10 seasons after their last college season.
   Classes are small (the real Hall picks about a dozen a year from every level of football since 1869),
   so ours takes at most 4 players and 1 coach a year, best legacy first, and the rest stay on the ballot. Wait: 5 seasons. */
function playerDone(L,p,tid){const lg=playerLegacy(p),B=book(L);const e={n:D().nm(p),tid,pos:p.g,lg,y:L.year,aa:(p.aw||[]).filter(a=>a[1]==='aa').length};
 pushTop(B.pleg=B.pleg||[],{...e,v:lg},25);if(e.aa)(B.ballot=B.ballot||[]).push({...e,elig:L.year+5})}
function coachDone(L,c,tid){if(!c)return;const lg=coachLegacy(c.cw||0,c.cl||0,c.t||0);if(lg>=140)(book(L).cballot=book(L).cballot||[]).push({n:c.n,tid,lg,y:L.year,w:c.cw||0,l:c.cl||0,natl:c.t||0,elig:L.year+3})}
function induct(L){const B=book(L),y=L.year,cls=[];
 const ps=(B.ballot||[]).filter(e=>e.elig<=y&&e.lg>=160).sort((a,b)=>b.lg-a.lg).slice(0,4);
 for(const e of ps){hof(L,{t:'p',...e,y});cls.push(e)}B.ballot=(B.ballot||[]).filter(e=>!ps.includes(e));
 const cs=(B.cballot||[]).filter(e=>e.elig<=y&&e.lg>=180).sort((a,b)=>b.lg-a.lg).slice(0,1);
 for(const e of cs){hof(L,{t:'c',...e,y});cls.push(e)}B.cballot=(B.cballot||[]).filter(e=>!cs.includes(e));
 L.s.hofClass=cls}
return {sbook,RKEYS,RGK,RPTS,RT,rbook,recTxt,scName,recPts,induct,AWV,playerLegacy,coachLegacy,LEG_C,legendsP,playerDone,coachDone,hof,CRK,careerBook,season,watch,snapshotWatch,book,game,season2,draftBook,SSK,SGK,AAPOS,heis,pool};
})();
