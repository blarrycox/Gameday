/* The world: game recaps, headlines and a social feed, written from templates after every game and week.
   Stored per season in L.s.news (newest last). Social handles are made up. */
window.News=(function(){
const F=window.FBS,R=Math.random,S=()=>window.Season,T=id=>F.byId[id];
const pick=a=>a[Math.floor(R()*a.length)];
const CAP=260;
const f=n=>(n||0).toLocaleString('en-US');
function push(L,it){const s=L.s,a=s.news=s.news||[];it.id=(s.nid=(s.nid||0)+1);it.wk=s.week;it.ph=it.ph||s.phase;a.push(it);
 /* over the cap: drop the oldest social post, then the oldest minor story */
 if(a.length>CAP){let i=a.findIndex(x=>x.type==='social'&&(x.pri||1)<2);if(i<0)i=a.findIndex(x=>(x.pri||1)<2);if(i<0)i=a.findIndex(x=>(x.pri||1)<3);a.splice(i<0?0:i,1)}}
const rk=(L,id)=>{const r=S().rankOf(L,id);return r?`No. ${r} `:''};
const nm=id=>T(id).n,ab=id=>T(id).ab;
const recTxt=(L,id)=>{const r=L.s.rec[id];return r?`${r.w}-${r.l}${T(id).conf!=='IND'&&r.cw+r.cl>0?` (${r.cw}-${r.cl} ${F.confs[T(id).conf].n})`:''}`:''};
/* best player lines from one team's box score */
function leaders(TT){const pl=Object.entries(TT.pl||{});const top=(k)=>pl.filter(([,p])=>(p[k]||0)>0).sort((a,b)=>b[1][k]-a[1][k])[0];
 const qb=top('py'),rb=top('ry'),wr=top('recy'),dv=pl.map(([n,p])=>[n,p,(p.tk||0)+(p.sk||0)*3+(p.dint||0)*4]).sort((a,b)=>b[2]-a[2])[0];
 return {qb:qb&&{n:qb[0],y:qb[1].py,td:qb[1].ptd||0,int:qb[1].int||0,c:qb[1].cmp||0,a:qb[1].att||0},rb:rb&&{n:rb[0],y:rb[1].ry,td:rb[1].rtd||0,car:rb[1].car||0},
  wr:wr&&{n:wr[0],y:wr[1].recy,td:wr[1].rtd2||0,rec:wr[1].rec||0},dv:dv&&dv[2]>0&&{n:dv[0],tk:dv[1].tk||0,sk:dv[1].sk||0,int:dv[1].dint||0}}}
const sur=n=>n.split(' ').slice(-1)[0];
function lineQB(q){return `${q.n} threw for ${f(q.y)} yards${q.td?` and ${q.td} touchdown${q.td>1?'s':''}`:''}${q.int?`, with ${q.int} interception${q.int>1?'s':''}`:''}`}
function lineRB(r){return `${r.n} ran for ${f(r.y)} yards${r.td?` and ${r.td} score${r.td>1?'s':''}`:''} on ${r.car} ${(r.car)===1?'carry':'carries'}`}
function lineWR(w){return `${w.n} caught ${w.rec} passes for ${f(w.y)} yards${w.td?` and ${w.td} touchdown${w.td>1?'s':''}`:''}`}
function lineDV(d){const bits=[];if(d.tk)bits.push(`${d.tk} tackle${(d.tk)===1?'':'s'}`);if(d.sk)bits.push(`${d.sk} sack${d.sk>1?'s':''}`);if(d.int)bits.push(`${d.int} interception${d.int>1?'s':''}`);return `${d.n} led the defense with ${bits.join(', ')}`}

/* ---------- after every game ---------- */
function game(L,g,G){
 const s=L.s,w=g.as>g.hs?g.a:g.h,l=w===g.a?g.h:g.a,ws=Math.max(g.as,g.hs),ls=Math.min(g.as,g.hs),m=ws-ls;
 const rw=S().rankOf(L,w),rl=S().rankOf(L,l),me=g.a===L.follow||g.h===L.follow,post=g.type&&g.type!=='reg';
 const upset=rl&&(!rw||rw>rl+8),notable=me||post||upset||(rw&&rl)||(g.riv&&(rw||rl||m<=7))||(rw&&rw<=10&&m<=10);
 if(!notable)return;
 const wi=w===g.a?0:1,WT=G.T[wi],LT=G.T[1-wi],qs=i=>(G.T[i].qs||[]).slice(0,3).reduce((a,b)=>a+b,0);
 const w3=qs(wi),l3=qs(1-wi),comeback=l3-w3>=8,ot=(G.T[0].qs||[])[4]+(G.T[1].qs||[])[4]>0||g.ot;
 const site=g.neutral?(g.site?` in ${g.site}`:' at a neutral site'):w===g.h?' at home':' on the road';
 const RW=rk(L,w),RL=rk(L,l),WN=nm(w),LN=nm(l);
 let t;
 if(g.name&&/Championship|National/.test(g.name)&&g.type==='final')t=`${WN} wins the national championship`;
 else if(upset)t=pick([`Upset: ${RW}${WN} stuns ${RL}${LN}`,`${RW||'Unranked '}${WN} knocks off ${RL}${LN}`,`${LN} goes down: ${WN} pulls the upset`]);
 else if(ot)t=`${RW}${WN} outlasts ${RL}${LN} in overtime, ${ws}-${ls}`;
 else if(comeback)t=pick([`${RW}${WN} rallies past ${RL}${LN}`,`Comeback: ${WN} erases a ${l3-w3}-point deficit`]);
 else if(g.riv)t=pick([`${WN} wins the ${g.riv}`,`${g.riv}: ${WN} ${ws}, ${LN} ${ls}`]);
 else if(m>=28)t=pick([`${RW}${WN} routs ${LN} ${ws}-${ls}`,`${WN} rolls past ${LN}`]);
 else if(m<=3)t=pick([`${RW}${WN} edges ${RL}${LN} ${ws}-${ls}`,`${WN} survives ${LN}`]);
 else t=pick([`${RW}${WN} beats ${RL}${LN} ${ws}-${ls}`,`${WN} tops ${LN}`]);
 if(g.name&&g.type!=='reg'&&g.type!=='final'&&!/^Week/.test(g.name))t=`${g.name}: ${t}`;
 const LW=leaders(WT),LLz=leaders(LT),p=[];
 p.push(`${RW}${WN} ${upset?'stunned':ot?'outlasted':comeback?'came back to beat':m>=28?'routed':m<=3?'held off':'beat'} ${RL}${LN} ${ws}-${ls}${site}${g.name&&g.type!=='reg'?` in the ${g.name}`:''}.${comeback?` It trailed by ${l3-w3} going into the fourth quarter.`:''}${ot?' It took overtime.':''}`);
 const star=[LW.qb&&LW.qb.y>=150&&lineQB(LW.qb),LW.rb&&LW.rb.y>=60&&lineRB(LW.rb),LW.wr&&LW.wr.y>=70&&lineWR(LW.wr)].filter(Boolean);
 if(star.length)p.push(star.join('. ')+'.');
 if(LW.dv&&(LW.dv.sk||LW.dv.int||LW.dv.tk>=9))p.push(lineDV(LW.dv)+'.');
 const lstar=LLz.qb&&LLz.qb.y>=200?lineQB(LLz.qb):LLz.rb&&LLz.rb.y>=90?lineRB(LLz.rb):null;
 if(lstar)p.push(`For ${LN}, ${lstar}.`);
 if(!post)p.push(`${WN} moves to ${recTxt(L,w)}. ${LN} falls to ${recTxt(L,l)}.`);
 const pri=me?3:(post||(upset&&rl<=10)||(rw&&rl&&rw<=10&&rl<=10))?3:(rw&&rl)||upset||g.riv?2:1;
 push(L,{type:'recap',t,b:p.join(' '),tm:[w,l],pri,me,score:`${ab(w)} ${ws}, ${ab(l)} ${ls}`,
  facts:!(me||pri>=3)?null:{w:WN,l:LN,ws,ls,rw,rl,riv:g.riv||null,name:g.name||null,site:site.trim(),comeback:comeback?l3-w3:0,ot:!!ot,lw:LW,ll:LLz,recW:recTxt(L,w),recL:recTxt(L,l)}});
 social(L,{w,l,ws,ls,m,me,upset,comeback,ot,LW,rw,rl,riv:g.riv});
}
/* ---------- the social feed ---------- */
function social(L,x){const posts=[],W=nm(x.w),Lo=nm(x.l),wa=ab(x.w),la=ab(x.l),sc=`${x.ws}-${x.ls}`,mine=L.follow;
 const fan=id=>`@${ab(id).replace(/[^A-Za-z]/g,'')}Nation`;
 if(x.me){const won=x.w===mine,me=won?x.w:x.l,opp=won?x.l:x.w;
  posts.push({h:fan(me),tid:me,b:won?pick([`LET'S GOOOO ${ab(me)}!!! ${sc} 🔥`,`Never in doubt. ${ab(me)} ${sc}. Book it.`,`That's a statement win. ${ab(opp)} wanted no part of us today.`,`${sc}. Somebody check on ${ab(opp)} fans 😂`]):
   pick([`Not our day. ${sc}. Back to work Monday.`,`I need to lie down after that one. ${ab(opp)} ${sc}.`,`Fire up the film room. That was ugly.`,`We'll be back. Still believe in this team.`])});
  posts.push({h:fan(opp),tid:opp,b:won?pick([`Rough one. ${ab(me)} was the better team today.`,`Can we fire the whole staff now? Asking for a friend.`,`${sc}... I'm going to bed.`]):pick([`WHAT A WIN! ${sc} over ${ab(me)}!`,`Told y'all. ${ab(opp)} different this year.`])});
  const st=x.w===mine&&x.LW&&(x.LW.qb&&x.LW.qb.td>=3?`${sur(x.LW.qb.n)}: ${f(x.LW.qb.y)} yards, ${x.LW.qb.td} TD. Heisman talk incoming.`:x.LW.rb&&x.LW.rb.y>=130?`${sur(x.LW.rb.n)} went off for ${f(x.LW.rb.y)} on the ground.`:x.LW.wr&&x.LW.wr.y>=130?`${sur(x.LW.wr.n)} had ${f(x.LW.wr.y)} receiving yards. Uncoverable.`:null);
  if(st)posts.push({h:'@TheStatSheet',b:st})}
 if(x.upset)posts.push({h:'@CFBTicker',b:pick([`UPSET ALERT 🚨 ${x.rw?'No. '+x.rw+' ':''}${W} takes down No. ${x.rl} ${Lo}, ${sc}.`,`${Lo} falls! ${W} wins ${sc}. Chaos is back.`,`There goes ${Lo}'s playoff resume. ${W} ${sc}.`])});
 else if(x.comeback)posts.push({h:'@CFBTicker',b:`${W} trailed by ${x.comeback} in the 4th and won ${sc}. Unreal.`});
 else if(x.ot&&!x.me)posts.push({h:'@CFBTicker',b:`${W} survives ${Lo} in OT, ${sc}.`});
 else if(x.riv&&!x.me)posts.push({h:'@RivalryWeekly',b:`${x.riv} goes to ${W}, ${sc}.`});
 for(const q of posts)push(L,{type:'social',h:q.h,b:q.b,tm:q.tid?[q.tid]:[x.w,x.l],pri:x.me?2:1});
}
/* ---------- after each week: polls, the Heisman race, records, title games, the playoff field ---------- */
function week(L,wk,prev){
 const s=L.s,now=s.polls[s.polls.length-1]||[];
 if(prev&&now.length&&prev.length&&now[0]&&now[0]!==prev[0]&&s.phase!=='done')push(L,{type:'head',t:`${nm(now[0])} takes over No. 1`,b:`${nm(now[0])} (${recTxt(L,now[0])}) is the new No. 1 in the poll${prev[0]?`, replacing ${nm(prev[0])}`:''}.`,tm:[now[0]],pri:3});
 if(prev&&prev.length){let best=null,bd=0;now.slice(0,25).forEach((id,i)=>{const pi=prev.indexOf(id);const d=(pi<0?26:pi+1)-(i+1);if(d>bd){bd=d;best=[id,i+1,pi<0?null:pi+1]}});
  if(best&&bd>=6)push(L,{type:'head',t:`${nm(best[0])} climbs to No. ${best[1]}`,b:`${nm(best[0])} jumps ${best[2]?bd+' spots':'into the Top 25'} to No. ${best[1]} after moving to ${recTxt(L,best[0])}.`,tm:[best[0]],pri:2})}
 const hw=s.hw||[];if(hw.length&&(!s.hwPrev||s.hwPrev[0]!==hw[0])&&s.phase==='reg'&&wk>=4){
  const top=(window.Awards&&Awards.watch?Awards.watch(L,3):[]);const x=top[0];
  if(x)push(L,{type:'head',t:`Heisman race: ${x.nm} takes the lead`,b:`${x.nm} (${nm(x.tid)} ${x.pos}) is the new Heisman favorite: ${x.line}.${top[1]?` ${top[1].nm} of ${nm(top[1].tid)} is next.`:''}`,tm:[x.tid],pri:2});
  s.hwPrev=hw.slice()}
 for(const r of (s.recs||[]).filter(r=>r.wk===wk&&!r.news)){r.news=1;push(L,{type:'head',t:`${r.nm} breaks the ${window.Awards.scName(r.sc)} ${window.Awards.RT[r.t]} ${window.Awards.RKEYS[r.k].toLowerCase()} record`,b:window.Awards.recTxt(r)+'.',tm:[r.tid],pri:r.sc==='NAT'?3:2})}
 if(s.phase==='ccg'||Object.keys(s.champs||{}).length&&!s.champNews){if(Object.keys(s.champs||{}).length){s.champNews=1;
  const p4=F.P4.map(c=>s.champs[c]).filter(Boolean);
  push(L,{type:'head',t:'Conference champions crowned',b:F.order.filter(c=>s.champs[c]).map(c=>`${F.confs[c].n}: ${nm(s.champs[c])}`).join(' · ')+'.',tm:p4,pri:2})}}
  if(s.vote&&!s.awNews)awardsNews(L);
 try{stories(L,wk)}catch(e){console.error(e)}
 if(s.cfp&&s.cfp.seeds&&!s.cfpNews){s.cfpNews=1;const sd=s.cfp.seeds;
  push(L,{type:'head',t:`Playoff field set: ${nm(sd[0])} is the No. 1 seed`,b:`The 12-team bracket: ${sd.map((id,i)=>`${i+1}. ${nm(id)}`).join(', ')}.${sd.includes(L.follow)?` ${nm(L.follow)} is in as the No. ${sd.indexOf(L.follow)+1} seed.`:''}`,tm:sd.slice(0,4),pri:3})}
}
/* storylines around your team: rivalry trophies, a freshman QB taking over, the injury bug, the hot seat, schools calling */
function stories(L,wk){const s=L.s,me=L.follow,D=window.Dyn,done=s.stl=s.stl||{};const once=(k,it)=>{if(done[k])return;done[k]=1;push(L,Object.assign({type:'head',me:1},it))};
 /* trophies that changed hands this week (yours, or between two ranked teams) */
 for(const g of s.games.filter(g=>g.wk===wk&&g.played&&g.trNew)){const e=(L.rivT||{})[window.World.rivKey(g.a,g.h)];if(!e)continue;const mine=g.a===me||g.h===me,rk=id=>S().rankOf(L,id);
  if(!mine&&!(rk(g.a)&&rk(g.h)))continue;const w=g.trW,l=w===g.a?g.h:g.a;
  once('tr'+wk+g.a,{t:`${nm(w)} takes back the ${e.tr||e.n}`,b:`${nm(w)} beat ${nm(l)} ${Math.max(g.as,g.hs)}-${Math.min(g.as,g.hs)}${e.tr?` and the ${e.tr} changes hands`:''}. The series in this league: ${nm(w)} ${e.w[w]||0}, ${nm(l)} ${e.w[l]||0}.`,tm:[w,l],pri:mine?3:2})}
 if(s.phase!=='reg')return;
 /* next week: your rivalry game, with the trophy on the line */
 const ng=s.games.find(g=>g.wk===wk+1&&(g.a===me||g.h===me)&&g.riv);
 if(ng){const e=(L.rivT||{})[window.World.rivKey(ng.a,ng.h)],op=ng.a===me?ng.h:ng.a;
  once('rv'+(wk+1),{t:`Rivalry week: ${ng.riv}`,b:e&&e.h?`${e.tr?`The ${e.tr} is on the line. `:''}${nm(e.h)} ${e.st===1?'won it last time':(e.tr?'has held it ':'has won ')+e.st+' straight'}. Series in this league: ${nm(me)} ${e.w[me]||0}, ${nm(op)} ${e.w[op]||0}.`:`${nm(me)} and ${nm(op)} meet for the first time in this league${ng.riv?', '+ng.riv:''}. ${'Bragging rights for a year.'}`,tm:[me,op],pri:3})}
 if(!L.ros||!D)return;
 /* a freshman quarterback takes over */
 try{const u=D.lineup(L,me),q=u.QB;if(q){if(s.qbPrev&&s.qbPrev!==q.id&&q.y===1)once('fqb'+q.id,{t:`Freshman ${D.nm(q)} takes over at quarterback`,b:`${nm(me)} hands the offense to a true freshman. ${D.nm(q)} (${q.o} ovr) gets the start${wk>1?' the rest of the way':''}.`,tm:[me],pri:3});s.qbPrev=q.id}}catch(e){}
 /* the injury bug */
 try{const out=(L.ros[me]||[]).filter(p=>p.inj&&p.o>=75);if(out.length>=3)once('inj'+Math.floor(wk/3),{t:`Injury bug hits ${nm(me)}`,b:`${out.length} key players are out: ${out.slice(0,4).map(p=>`${D.nm(p)} (${p.g})`).join(', ')}. The depth chart gets a test.`,tm:[me],pri:2})}catch(e){}
 /* hot seat and schools calling (Dynasty) */
 if(L.mode==='dynasty')try{const ls=D.liveSec(L);if(ls&&ls.proj<30&&wk>=5)once('hot',{t:`The heat is on ${L.coach.name}`,b:`${nm(me)} is ${recTxt(L,me)} and the athletic director has gone quiet. Job security is heading for ${ls.proj}/100.`,tm:[me],pri:3});
  const w=D.watching(L);if(w.length&&wk>=8)once('watch',{t:`${nm(w[0])} has eyes on ${L.coach.name}`,b:`With ${nm(me)} at ${recTxt(L,me)}, ${w.map(nm).join(' and ')} ${w.length>1?'are':'is'} said to be watching. Their coach${w.length>1?'es are':' is'} on the hot seat.`,tm:[me,...w],pri:2})}catch(e){}
}
/* ---------- end of the season ---------- */
function season(L){const s=L.s;
 if(!s.awNews)awardsNews(L);
 if(s.champ)push(L,{type:'social',h:'@CFBTicker',b:`${nm(s.champ)} is your ${s.year} national champion. 🏆`,tm:[s.champ],pri:2});
}
/* the awards are handed out after championship week, before the bowls */
function awardsNews(L){const s=L.s;s.awNews=1;
 const h=(s.awards||[]).find(a=>a.k==='heisman');if(h&&h.win)push(L,{type:'head',t:`${h.win.nm} wins the Heisman Trophy`,b:`${h.win.nm}, ${nm(h.win.tid)}'s ${h.win.pos}, won the ${s.year} Heisman Trophy: ${h.win.line}.`,tm:[h.win.tid],pri:3});
 const oth=(s.awards||[]).filter(a=>a.k!=='heisman'&&a.win).slice(0,8);if(oth.length)push(L,{type:'head',t:'Awards night',b:oth.map(a=>`${a.n}: ${a.win.nm} (${ab(a.win.tid)})`).join(' · ')+'.',tm:[],pri:2});
}

/* ---------- recruiting: big commitments and every commit to your school ---------- */
function recruits(L){const rc=L.rc;if(!rc||!rc.pool)return;const D=window.Dyn;let n=0;
 rc.pool.forEach((r,i)=>{if(!r.cm||r.nw)return;r.nw=1;const rank=i+1,mine=r.cm===L.follow,name=D.nm(r),st='⭐'.repeat(r.st);
  if((r.st===5||rank<=40)&&n<5){n++;push(L,{type:'head',t:`${r.st}-star ${r.g} ${name} commits to ${nm(r.cm)}`,b:`The No. ${rank} recruit in the class, a ${r.st}-star ${r.g} from ${r.hs}, picks ${nm(r.cm)}${r.soft?'. It is a soft commitment, so other schools will keep calling':''}.`,tm:[r.cm],pri:mine?3:2})}
  if(mine&&r.st>=3)push(L,{type:'social',h:`@${ab(r.cm).replace(/[^A-Za-z]/g,'')}Nation`,b:pick([`${st} ${r.g} ${name} is IN! Welcome to ${ab(r.cm)}.`,`Big get. ${name} (${r.g}, ${r.hs}) commits to ${ab(r.cm)} ${st}`,`The class keeps growing: ${name}, ${r.st}-star ${r.g}.`]),tm:[r.cm],pri:2})})}
/* ---------- injuries: stars out a month or more, and your starters ---------- */
function injury(L,p,tid,w){const D=window.Dyn,mine=tid===L.follow,star=p.o>=86;if(!(star&&w>=4)&&!(mine&&w>=2))return;
 const name=D.nm(p),out=w>=20?'is out for the season':`will miss about ${w} week${(w)===1?'':'s'}`;
 push(L,{type:'head',t:`${nm(tid)}'s ${name} ${w>=20?'out for the season':`out ${w} week${(w)===1?'':'s'}`}`,b:`${nm(tid)} ${p.g} ${name} (${p.o} overall) ${out} with ${p.injT?(/^[aeiou]/i.test(p.injT)?'an ':'a ')+p.injT.toLowerCase().replace(/^re-injured: /,'re-injured '):'an injury'}.`,tm:[tid],pri:mine?3:2})}
/* ---------- the offseason: coaching carousel and the NFL Draft ---------- */
function carousel(L,log){const moves=log.filter(x=>x.from),fills=log.filter(x=>!x.from&&!x.coord||x.coord&&!log.some(y=>y.from===x.to));
 for(const m of moves.slice(0,6))push(L,{type:'head',t:`${nm(m.to)} hires ${m.n} away from ${nm(m.from)}`,b:`${nm(m.to)} hired ${m.n}, who went ${m.line} at ${nm(m.from)} last season.`,tm:[m.to,m.from],pri:2,ph:'off'});
 const all=log.filter(x=>x.to);if(all.length)push(L,{type:'head',t:`Coaching carousel: ${new Set(all.map(x=>x.to)).size} new head coaches`,b:all.slice(0,14).map(x=>`${nm(x.to)}: ${x.n}`).join(' · ')+(all.length>14?' · and more':'')+'.',tm:[],pri:2,ph:'off'})}
function draft(L,picks){if(!picks||!picks.length)return;const a=picks[0],me=picks.filter(x=>x.tid===L.follow);
 push(L,{type:'head',t:`${a.nm} goes No. 1 in the NFL Draft`,b:`The ${a.nfl} took ${nm(a.tid)} ${a.g} ${a.nm} with the first pick. ${picks.slice(1,5).map(x=>`${x.pk}. ${x.nm} (${ab(x.tid)})`).join(', ')}.`,tm:[a.tid],pri:3,ph:'off'});
 if(me.length)push(L,{type:'head',t:`${nm(L.follow)} has ${me.length} player${me.length>1?'s':''} drafted`,b:me.slice(0,10).map(x=>`Round ${x.rd}, pick ${x.pk}: ${x.nm} (${x.g}) to the ${x.nfl}`).join('. ')+'.',tm:[L.follow],pri:3,ph:'off'})}
/* ---------- past seasons: keep each season's biggest stories ---------- */
function archive(L){const s=L.s;if(!s||!s.news||!s.news.length)return;const top=s.news.filter(x=>x.type!=='social'&&((x.pri||1)>=3||x.me)).slice(-45).map(x=>({t:x.t,b:x.b,tm:x.tm,wk:x.wk,ph:x.ph,score:x.score,story:x.story||undefined,me:x.me||undefined,pri:x.pri,type:x.type}));
 const A=L.newsArch=L.newsArch||[];A.push({y:s.year,items:top});while(A.length>10)A.shift()}
/* ---------- a full story by Claude for a big game (only where the viewer can ask Claude) ---------- */
let samp;function sampler(){if(samp===undefined){samp=null;try{window.claude&&claude.use&&claude.use('sample').then(x=>{samp=x||null}).catch(()=>{samp=null})}catch(e){samp=null}}return samp}
function storyPrompt(it,L){const x=it.facts||{},q=v=>v?JSON.stringify(v):'none';
 return `You are a college football beat writer for a fictional video game league. Write a game story of about 220 words: a headline on the first line, then 3 or 4 short paragraphs. Use only these facts; do not invent quotes from real people, stats, injuries or names that are not listed. You may describe the atmosphere in general terms. Plain text, no markdown.
Season ${L.s.year}. Winner: ${x.w} (${x.rw?'ranked No. '+x.rw:'unranked'}), ${x.ws} point${(x.ws)===1?'':'s'}, record now ${x.recW}. Loser: ${x.l} (${x.rl?'ranked No. '+x.rl:'unranked'}), ${x.ls} point${(x.ls)===1?'':'s'}, record now ${x.recL}. Site: ${x.site}. ${x.name?'Game: '+x.name+'.':''} ${x.riv?'Rivalry: '+x.riv+'.':''} ${x.comeback?'The winner trailed by '+x.comeback+' entering the fourth quarter.':''} ${x.ot?'Went to overtime.':''}
Winner's leaders: passing ${q(x.lw&&x.lw.qb)}, rushing ${q(x.lw&&x.lw.rb)}, receiving ${q(x.lw&&x.lw.wr)}, defense ${q(x.lw&&x.lw.dv)}.
Loser's leaders: passing ${q(x.ll&&x.ll.qb)}, rushing ${q(x.ll&&x.ll.rb)}, receiving ${q(x.ll&&x.ll.wr)}.`}
async function story(it,L,onText){const sp=sampler();if(!sp)throw {code:'none'};const r=await sp(storyPrompt(it,L),{onText:onText?(e=>onText(e.text)):undefined,modelTier:'quick'});it.story=r.text;return r.text}
sampler();
return {game,week,season,recruits,injury,carousel,draft,archive,push,story,sampler,canWrite:()=>!!sampler()};
})();
