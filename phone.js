/* Coach's Phone (Dynasty, in The Drive look): the people in your program text you about things that really happened this
   week, and you answer from the thread. It takes the place of the to-do list. Replies are two kinds: outlined buttons with a
   note do something real (the same actions as the pages, through Hub.act); the rest are just talk, and asking a question
   gets an answer from the real numbers. Talk never changes the game. Texts are kept in L.tx (newest 140); L.txm remembers
   what was already sent this season. Classic look: none of this runs.
   Road to Glory gets the same phone from the quarterback's side: rtgSync() writes the texts (head coach, quarterbacks coach,
   teammates from the real roster) and rtalk() the answers. The quarterbacks coach's weekly text is this week's practice. */
window.Phone=(function(){
const F=FBS,S=Season,D=Dyn,esc=CFB.esc,T=id=>F.byId[id],Lg=()=>Hub.L;
const hash=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;h^=h>>>13;h=Math.imul(h,1274126177)>>>0;return (h^h>>>16)>>>0};
const on=()=>{const L=Lg();return !!L&&(L.mode==='dynasty'||!!L.rtg&&!L.rtg.done)&&!!L.ros&&Drive.on()};
const light=L=>(L.manage||'deep')==='light';

/* ---------- who's in your phone ---------- */
const FN=['Dana','Chris','Pat','Terry','Robin','Lee','Jamie','Morgan','Casey','Drew','Alex','Kerry','Reese','Jordan','Taylor','Sam'],
 LN=['Ortega','Hargrove','Tate','Whitfield','Boone','Castillo','Mercer','Nguyen','Pruitt','Okafor','Lindqvist','Ramsey','Delgado','Fontaine','Beckett','Sutter','Holloway','Vance'];
const made=(L,k)=>{const h=hash(k+(k==='ag'?L.coach.name:L.follow)+(L.coach.start||''));return FN[h%FN.length]+' '+LN[(h>>>8)%LN.length]};
const ROLE={oc:'offensive coordinator',dc:'defensive coordinator',tr:'head trainer',rd:'recruiting director',ad:'athletic director',ag:'your agent',hc:'head coach',qc:'quarterbacks coach'};
function who(L,k){if(k==='hc'){const c=L.coaches&&L.coaches[L.follow];if(c&&!c.me&&c.n)return c.n}if((k==='oc'||k==='dc')&&L.staff&&L.staff[k])return L.staff[k].n;return made(L,k)}

/* ---------- sending ---------- */
function meta(L){const m=L.txm;if(m&&m.y===L.s.year&&m.t===L.follow)return m;
 return L.txm={y:L.s.year,t:L.follow,k:{},last:(m&&m.last)||{},sg:(L.rc&&L.rc.signed||[]).slice(),inj:{},first:1}}
/* one text. id makes sure it's sent once a season; o: {k contact key, n name, ro role, act what you can answer, x its data} */
function send(L,id,o,lines){const m=meta(L);if(m.k[id])return;m.k[id]=1;
 let i=hash(id+L.s.year+L.follow)%lines.length;const fam=id.split(':')[0];if(lines.length>1&&m.last[fam]===i)i=(i+1)%lines.length;m.last[fam]=i;
 const staff=!!ROLE[o.k],e={y:L.s.year,w:L.s.week,p:L.s.phase,k:staff?o.k+':'+L.follow:o.k,n:o.n||who(L,o.k),ro:o.ro||ROLE[o.k],t:lines[i].replace(/\s+/g,' ').trim(),f:fam};if(o.act){e.a=o.act;if(o.x!=null)e.x=o.x}
 L.tx.push(e)}
const list=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a.at(-1);
const one=(k,a)=>a[hash(k)%a.length];
const wk=n=>n===1?'1 week':n+' weeks';

/* look at the week and text about what matters. Runs on every hub paint; each text goes out once */
function sync(){
 const L=Lg();if(!on()||!L.s||L.s.phase==='done'||L.retired)return;L.tx=L.tx||[];if(L.rtg)return rtgSync(L);
 const s=L.s,me=L.follow,m=meta(L),w=s.week,r=s.rec[me],rk=S.rankOf(L,me),mg=S.myGame(L),ros=L.ros[me]||[],W=s.phase+w;
 /* your latest game: Sim plays it and moves to the next week in one go, so look back a week (or over an off week) */
 const pl=s.games.filter(g=>g.played&&g.wk<=w&&g.wk>=w-2&&(g.a===me||g.h===me)).sort((a,b)=>b.wk-a.wk)[0],reg=s.phase==='reg';
 const gp=r.w+r.l;
 /* athletic director: the goals, then how it's going */
 if(reg&&s.ad&&s.ad.goals.length){const g=s.ad.goals,a=g[0].txt,b=g[1]&&!(g[1].k==='bowl'&&g[0].v<=6)?g[1].txt.replace(' (6 wins)',''):'';const low=x=>x.charAt(0).toLowerCase()+x.slice(1);
  if(w<=2)send(L,'goals',{k:'ad'},[`Big year ahead. What I need from you: ${low(a)}${b?` and ${low(b)}`:''}. The rest is on your coaching page.`,`Two things the board will ask me about in December. ${a}. ${b||'Keep the locker room together'}. Go get it.`,`No long speech. ${a}${b?` and ${low(b)}`:''}. I'll handle the boosters.`]);
  const wg=g.find(x=>x.k==='wins');if(wg&&pl&&r.w===wg.v)send(L,'met',{k:'ad'},[`${r.w} wins. That's the number we talked about in August. Well done.`,`You hit the win goal. Everything from here is extra credit.`]);
  const rg=g.find(x=>x.k==='riv');if(rg&&mg&&(mg.a===rg.o||mg.h===rg.o))send(L,'rvg',{k:'ad'},[`I don't care about the record this week. Beat ${T(rg.o).n}.`,`My phone has been ringing since Sunday. Everybody wants to talk about ${T(rg.o).n}. Win this one.`]);
  const sec=L.coach&&L.coach.sec;if(sec!=null&&sec<35&&w<=2)send(L,'hot',{k:'ad'},[`I'll be straight with you. Some people wanted a change this winter. I told them to wait. Win some games.`,`You know where things stand. This year has to look different from last year.`]);
  let ls=null;try{ls=D.liveSec(L)}catch(e){}if(ls&&gp>=5){if(ls.proj<25)send(L,'cold',{k:'ad'},[`We need to talk about the direction of this program. I'm getting calls I don't want to get.`,`I can only hold people off for so long. We need wins and we need them now.`]);else if(ls.proj>=88&&ls.now<88)send(L,'warm',{k:'ad'},[`Whatever you're doing, keep doing it. You'll never have to wonder where you stand with me.`,`The board is thrilled. When the season's over we'll talk about your contract.`])}
 }
 if(reg&&pl&&r.w===6&&S.winner(pl)===me)send(L,'bowl',{k:'ad'},[`Six wins. We're going bowling. I'll start looking at hotels.`,`Bowl eligible. The players earned that one.`]);
 if(s.phase==='post1'&&s.cfp&&s.cfp.seeds.includes(me)){const sd=s.cfp.seeds.indexOf(me)+1;send(L,'cfp',{k:'ad'},[`We're in! No. ${sd} seed. The whole campus is outside right now.`,`No. ${sd} seed in the College Football Playoff. I've waited my whole career to send that text.`])}
 else if(s.phase==='post1'&&mg&&mg.type==='bowl')send(L,'bwl',{k:'ad'},[`${mg.name} it is. Good trip for the kids. Let's finish the right way.`,`Pack your bags. We're playing ${T(mg.a===me?mg.h:mg.a).n} in the ${mg.name.replace(/^the /i,'')}.`]);
 if(mg&&mg.type==='ccg')send(L,'ccg',{k:'ad'},[`Playing for a conference championship. This is why we hired you.`,`One more win and there's a new banner in the stadium. Let's go get it.`]);
 /* results that people talk about */
 if(pl){const o=pl.a===me?pl.h:pl.a,h=pl.h===me,us=h?pl.hs:pl.as,th=h?pl.as:pl.hs,P=s.polls[Math.max(0,Math.min(pl.wk-1,s.polls.length-1))]||[],ro=P.indexOf(o)+1,rm=P.indexOf(me)+1,n=T(o).n;
  if(us>th&&ro&&ro<=10)send(L,'big:'+pl.id,{k:'ad'},[`No. ${ro} ${n}!! I lost my voice in the second half. Enjoy tonight.`,`I've watched the last play eleven times. What a win over ${n}.`,`Beating No. ${ro} ${n} changes what people think of this place.`]);
  else if(us<th&&rm&&rm<=15&&!ro)send(L,'bad:'+pl.id,{k:'ad'},[`That can't happen. Not to ${n}. Tell me you have a plan for this week.`,`I'm not going to pretend I slept. ${th}-${us} to ${n}. Fix it.`]);
  if(us>th){const L1=star(L,pl);if(L1){const p=ros.find(x=>D.nm(x)===L1.n);if(p)send(L,'star:'+pl.id,{k:'p:'+p.id,n:L1.n,ro:`Your ${p.g}`},[`${L1.v} yards!! Coach the line was unbelievable tonight. Dinner's on me for all five of them.`,`Told you I was ready 😤 ${L1.v} yards. Keep feeding me.`,`Best night of my life. ${L1.v} yards and we got the W. Thank you for trusting me coach.`,`My mom has called me six times. She says to tell you thank you. ${L1.v} yards!!`])}}
 }
 /* coordinators: one scouting text a week, taking turns; both before a big game */
 if(mg&&L.staff){const o=mg.a===me?mg.h:mg.a,tO=T(o),tM=T(me),ro=S.rankOf(L,o),big=!reg||(ro&&ro<=10)||!!mg.riv,X=D.aiStaff(L,o);
  let star='';try{const u=D.lineup(L,o),dp=Object.values(u).filter(p=>p&&!p.walk&&/^(DL|LB|CB|S|EDGE|DE|DT)$/.test(p.g)).sort((a,b)=>b.o-a.o)[0],op=Object.values(u).filter(p=>p&&!p.walk&&/^(QB|RB|WR|TE)$/.test(p.g)).sort((a,b)=>b.o-a.o)[0];star={d:dp&&{n:D.nm(dp),g:dp.g},o:op&&{n:D.nm(op),g:op.g}}}catch(e){star={}}
  if(w%2||big){const d=tM.o-tO.d,sty=one('s'+W+o,{blitz:[`They blitz a ton. I want the ball out fast.`,`Expect blitzes all night. Quick throws and screens.`,`They'll send everybody. One good block and it's a touchdown.`],soft:[`They'll give us the short stuff all day. Take it.`,`They don't give up big plays. We'll have to march.`,`They play way off. Slants and hitches will be open.`]}[X.dc.sty]||['']);const who1=star.d?one('d'+W+o,[`Find ${star.d.n}, their ${star.d.g}, before every snap.`,`Their ${star.d.g}, ${star.d.n}, is a problem. Run away from him.`,`${star.d.n} at ${star.d.g} is the best player they have.`,`I'm building the plan around ${star.d.n}, their ${star.d.g}.`,`Keep an eye on ${star.d.n}. He's their best ${star.d.g} and he never comes off the field.`]):'';
   send(L,'oc:'+W,{k:'oc'},d>=4?[`We can move it on ${tO.n}. Let's be aggressive early. ${sty}`,`Watched all their tape. They can't cover us. ${sty||who1}`,`I like our matchups this week. ${who1} ${sty}`]:d<=-4?[`${tO.n} is good on defense. We'll have to be patient. ${sty||who1}`,`This is the best front we'll see for a while. ${who1} ${sty}`,`Tough one. I'd lean on short throws and stay out of third and long. ${sty}`]:[`Pretty even when we have the ball. ${who1} ${sty}`,`We'll get chances on ${tO.n}. Can't waste them. ${sty||who1}`,`Nothing fancy this week. ${who1} ${sty}`])}
  if(!(w%2)||big){const d=tM.d-tO.o,sty=one('t'+W+o,{air:[`They line up four and five wide. Nickel and Dime.`,`They'll throw it 45 times. Keep extra DBs out there.`,`Spread team. If we're in the 4-3 they'll pick on it.`],power:[`They want to run it down our throat. I'd live in the 4-3.`,`Two tight ends, downhill, all day. Load the box.`,`They're going to run until we stop it. Goal line if we have to.`]}[X.oc.sty]||['']);const who2=star.o?one('o'+W+o,[`Everything goes through ${star.o.n}, their ${star.o.g}.`,`${star.o.n} is the guy. Best ${star.o.g} we'll see this month.`,`I want two sets of eyes on ${star.o.n}, their ${star.o.g}.`,`Their ${star.o.g}, ${star.o.n}, touches it when it matters.`,`I keep rewinding ${star.o.n}'s tape. That ${star.o.g} is real.`]):'';
   send(L,'dc:'+W,{k:'dc'},d>=4?[`Our guys should win up front against ${tO.n}. Let me bring pressure. ${who2}`,`I'm not worried about their offense. ${sty||who2}`,`We can turn these guys over. ${who2} ${sty}`]:d<=-4?[`${tO.n} can score on anybody. We need to mix it up on them. ${who2}`,`I've barely slept. ${who2} ${sty}`,`If we hold them under 28 I'll be happy. ${sty||who2}`]:[`Fair fight when they have the ball. ${who2} ${sty}`,`${who2||`${tO.n} is balanced.`} Win first down and we're fine. ${sty}`,`${sty||who2} Other than that, just tackle.`])}
  if(mg.riv&&reg){const c=L.coaches[o];if(c&&!c.me)send(L,'riv:'+W,{k:'c:'+o,n:c.n,ro:`${tO.n} head coach`},[`Looking forward to Saturday. We've been looking forward to it since last year.`,`See you Saturday. Bring a good jacket, it's a long ride home after a loss.`,`Good luck this week. You'll need some.`,`Hope your guys are healthy. I don't want any excuses after this one.`])}
 }
 /* trainer: who got hurt, who's back */
 const fresh=(s.inj||[]).filter(x=>s.week-x.wk<=1&&ros.some(p=>p.id===x.id&&p.inj)&&!m.k['in:'+x.id+':'+x.wk]);
 if(fresh.length&&(reg||mg)){fresh.forEach(x=>m.k['in:'+x.id+':'+x.wk]=1);
  const tx=fresh.slice(0,4).map(x=>{const p=ros.find(q=>q.id===x.id);return `${x.nm} (${x.g}${x.t?', '+x.t.charAt(0).toLowerCase()+x.t.slice(1):''}) is ${p.se||p.inj>=20?'done for the season':'out '+wk(p.inj)}`}),more=fresh.length>4?` Plus ${fresh.length-4} more on the report.`:'';
  if(!light(L))send(L,'hurt:'+W+fresh[0].id,{k:'tr',act:'hurt',x:fresh.map(x=>x.id)},[`Injury update. ${tx.join('. ')}.${more}`,`Just left the training room. ${tx.join('. ')}.${more}`,`Not the news you want. ${tx.join('. ')}.${more}`]);
  else send(L,'hurt:'+W+fresh[0].id,{k:'tr'},[`Injury update. ${tx.join('. ')}.${more} The staff already moved the backups up.`])}
 {const now={};for(const p of ros)if(p.inj)now[p.id]=D.nm(p);const back=Object.keys(m.inj).filter(i=>!now[i]&&ros.some(p=>p.id===+i&&!p.rush)).map(i=>ros.find(p=>p.id===+i)).filter(p=>p.o>=66);
  if(back.length&&(reg||mg))send(L,'back:'+W+back[0].id,{k:'tr'},[`Good news for once. ${list(back.slice(0,4).map(D.nm))} ${back.length>1?'are':'is'} cleared to play.`,`${list(back.slice(0,4).map(D.nm))} practiced full speed today. Good to go.`]);m.inj=now}
 /* recruiting */
 const rc=L.rc;if(rc){const nw=rc.signed.filter(i=>!m.sg.includes(i)).map(i=>rc.pool.find(r=>r.id===i)).filter(Boolean).sort((a,b)=>b.st-a.st||b.o-a.o);m.sg=rc.signed.slice();
  for(const q of nw.slice(0,2)){const st=T(me).n;send(L,'cm:'+q.id,{k:'r:'+q.id,n:D.nm(q),ro:`${q.st}-star ${q.g}, ${q.hs}`},[`Coach, I'm committing. I'm coming to ${st}. 🏈`,`I talked to my family last night and we all agree. It's ${st}. I'm in.`,`I'm shutting down my recruitment. You were real with me the whole time. Let's work.`,`Tell everybody. I'm coming to ${st}!!`,`It's done coach. I just called the other schools. ${st} all the way.`,`Save me a number. I'm coming.`,`Coach it's me. I'm in. My dad cried 😂`,`Been dreaming about this since I was a kid. ${st}, let's go.`])}
  if(nw.length>2)send(L,'cmx:'+W,{k:'rd'},[`Busy day. ${nw.length} commitments this week, including ${list(nw.slice(2,5).map(D.nm))}.`]);
  if(reg&&!light(L)){const B=D.board(L).filter(q=>!q.cm);
   const cl=B.filter(q=>q.ui>=82&&q.ui>q.ai).sort((a,b)=>b.st-a.st||b.ui-a.ui)[0],lo=B.filter(q=>q.ai>q.ui&&q.ai>=60&&q.ait&&T(q.ait)).sort((a,b)=>b.st-a.st||b.ai-a.ai)[0];
   if(!B.length&&w<=3)send(L,'empty',{k:'rd',act:'rec'},[`Your board is empty. Pick some targets and I'll get people on the road.`]);
   else if(cl&&!m.k['cl:'+cl.id])send(L,'cl:'+cl.id,{k:'rd',act:'rec'},[`${D.nm(cl)} is close. The ${cl.st}-star ${cl.g}. Keep hours on him and I think we get him.`,`Just got off the phone with ${D.nm(cl)}'s high school coach. We're the leader. Don't let up.`,`${D.nm(cl)} is about ready to pick us. Another week or two.`,`Really good call with ${D.nm(cl)} tonight. He asked about jersey numbers.`,`${D.nm(cl)}'s family loves us. Let's close it.`]);
   else if(lo&&w%2===0)send(L,'lo:'+lo.id,{k:'rd',act:'rec'},[`Heads up, ${T(lo.ait).n} passed us for ${D.nm(lo)}. More hours or we lose him.`,`${D.nm(lo)} visited ${T(lo.ait).n} and came home happy. We need to call him.`,`Bad week with ${D.nm(lo)}. ${T(lo.ait).n} has the lead now.`,`${D.nm(lo)} just posted a photo from ${T(lo.ait).n}. We're behind on that one.`,`We're second for ${D.nm(lo)} right now. ${T(lo.ait).n} is working hard. Do we want to push?`]);
   if((w===6||w===11)&&D.classRank){let c=0;try{c=D.classRank(L,me)}catch(e){}if(c&&c<=25)send(L,'cr:'+w,{k:'rd'},[`Class ranking came out. We're No. ${c} in the country.`,`No. ${c} class in the country as of this morning. Keep it rolling.`])}}}
 /* a backup who wants to play */
 const ask=s.ask;if(ask&&!ask.done&&ask.wk>=w-1){const p=ros.find(x=>x.id===ask.pid);if(p)send(L,'ask:'+ask.pid,{k:'p:'+p.id,n:ask.nm,ro:`${ask.g}, backup`,act:'ask',x:ask.pid},[`Coach, can we talk? I came here to play and I'm watching from the sideline. If that isn't going to change I have to look at other schools.`,`I've done everything you asked. I still don't get on the field. I'm thinking about transferring.`,`I'm not trying to cause problems. But I need to play, coach. If it's not here then it's somewhere else.`])}
 /* your agent: schools that are watching */
 let wt=[];try{wt=D.watching(L)}catch(e){}for(const id of wt.slice(0,2))send(L,'wt:'+id,{k:'ag'},[`Don't react to this. ${T(id).n} asked about you. Their coach is in trouble. Keep winning.`,`Quiet call from ${T(id).n} today. Nothing official. We'll talk after the season.`,`${T(id).n} has you on their list. I told them you're focused on your team.`]);
 if(m.first)delete m.first;
 if(L.tx.length>140)L.tx.splice(0,L.tx.length-140);
}
/* ---------- Road to Glory: texts to the quarterback ---------- */
const FOCUS={acc:['Accuracy',"Let's work on accuracy.",'accuracy'],arm:['Arm strength',"I want to throw deep balls.",'arm strength'],read:['Film study',"Let's watch film.",'reading defenses'],spd:['Footwork',"Let's work on my feet.",'footwork']};
const STY={blitz:['They blitz a lot. Get the ball out.','Expect blitzes all night. Know your hot route.'],soft:["They'll give you the short throws. Take them.","They play way off. Be patient and take what's there."]};
const an=n=>(n>=80&&n<90||n===8||n===11||n===18?'an ':'a ')+n;
const PN={DL:'lineman',LB:'linebacker',CB:'corner',S:'safety'};
const best=(L,id,g)=>((L.ros||{})[id]||[]).filter(p=>p.g===g&&!p.walk).sort((a,b)=>b.o-a.o);
const foe=L=>{const g=S.myGame(L);return g?(g.a===L.follow?g.h:g.a):null};
function rtgSync(L){
 const r=L.rtg,s=L.s,me=r.team,m=meta(L),w=s.week,reg=s.phase==='reg',W=s.phase+w,mg=S.myGame(L),o=foe(L),st=S.rtgStarts(L),t=T(me),rec=s.rec[me];
 const fit=a=>a.find(p=>!p.inj)||a[0],wr=fit(best(L,me,'WR')),rb=fit(best(L,me,'RB')),ol=fit(best(L,me,'OL')),qb=S.rtgQB1(L);
 const mate=(id,p,ro,lines)=>{if(p)send(L,id,{k:'p:'+p.id,n:D.nm(p),ro},lines)};
 const WRo='Your receiver',RBo='Your running back',OLo='Your lineman',QBo=()=>r.starter?'Backup quarterback':'Starting quarterback';
 /* camp */
 if(reg&&w<=2){
  if(r.starter)send(L,'camp',{k:'hc'},r.yr>1?[`This is your team now. I need you to lead it, not just play for it.`,`Another year. They all look at you first when things go wrong. Get used to it.`]:[`The job is yours. Be the first one in the building and the last one out.`,`I told the team this morning. You're our quarterback. See you Saturday.`]);
  else{send(L,'camp',{k:'hc'},[`${qb?D.nm(qb):'The other guy'} is starting the year. That can change. Practice like the job is yours.`,`You're number two right now. One play and you're in, so know the whole plan.`]);
   if(qb&&!qb.inj)mate('campq',qb,QBo(),[`Hey, heard a lot about you. I've got the job, but I'll help with whatever you need.`,`No hard feelings either way. Let's make each other better. Film at 6 if you want in.`])}
  if(st)mate('campo',ol,OLo,[`We've got you this year. Nobody touches you.`,`Rule number one. You buy the line dinner every time we keep you clean.`])}
 /* the job */
 if(m.st===false&&r.starter){send(L,'job',{k:'hc'},[`You earned it. You're my starter from here on.`,`Come by my office tomorrow. It's your team now.`]);if(qb)mate('jobq',qb,'Backup quarterback',[`Congrats man. You were better than me this month. I'll be ready if you need me.`,`Not how I wanted it to go, but you deserve it. Go win us some games.`])}
 m.st=!!r.starter;
 if(!r.starter&&st&&mg){send(L,'fill:'+W,{k:'hc'},[`${qb?D.nm(qb):'Our starter'} can't go. You're starting against ${T(o).n}. You know more than you think you do.`,`You're up this week. Don't try to win it all on one play.`]);if(qb)mate('fillq:'+W,qb,QBo(),[`It's your show until I'm back. Take the easy throws.`,`Hurts to watch, but I like our chances with you. Trust the guys around you.`])}
 if(!r.starter&&!st&&r.trust>=55)send(L,'close',{k:'hc'},[`You're close. Keep stacking good weeks.`,`I've been watching you in practice. It's getting hard to keep you on the sideline.`]);
 /* this week's practice, from the quarterbacks coach */
 if(reg&&!r.prac[s.year+'-'+w]){
  if(mg){let q=null;try{q=Object.values(D.lineup(L,o)).filter(p=>p&&!p.walk&&/^(DL|LB|CB|S)$/.test(p.g)).sort((a,b)=>b.o-a.o)[0]}catch(e){}
   let sty='';try{sty=one('s'+W+o,STY[D.aiStaff(L,o).dc.sty]||[''])}catch(e){}
   const nm=q?one('d'+W+o,[`Know where ${D.nm(q)} is on every snap. He's their best ${PN[q.g]}.`,`${D.nm(q)}, their ${PN[q.g]}, is the one who can wreck a game.`,`Their ${PN[q.g]}, ${D.nm(q)}, is really good.`,{DL:`${D.nm(q)} lives in the backfield. Have a plan for when he gets there.`,LB:`Don't throw over the middle until you've found ${D.nm(q)}.`,CB:`I wouldn't test ${D.nm(q)}. Throw at the other corner.`,S:`Look ${D.nm(q)} off before you throw deep. He's their safety and he's fast.`}[q.g]]):'';
   send(L,'prac:'+w,{k:'qc',act:'prac',x:w},[`Watched ${T(o).n} all morning. ${nm} ${sty} What do you want to work on?`,`${T(o).n} film is ready for you. ${sty||nm} What are we drilling this week?`,`Got a plan for ${T(o).n}. ${nm} What do you want to work on first?`,`${T(o).n} up next. ${sty} ${nm} Your pick, what are we working on?`])}
  else if(!s.games.some(g=>g.wk===w&&(g.a===me||g.h===me)))send(L,'prac:'+w,{k:'qc',act:'prac',x:w},[`Off week. Good time to get better. What do you want to work on?`,`No game Saturday, so we get extra time. What are we working on?`])}
 /* your last game */
 const pl=s.games.filter(g=>g.played&&g.wk<=w&&g.wk>=w-2&&(g.a===me||g.h===me)).sort((a,b)=>b.wk-a.wk)[0];
 if(pl){const h=pl.h===me,us=h?pl.hs:pl.as,th=h?pl.as:pl.hs,op=h?pl.a:pl.h,n=T(op).n,P=s.polls[Math.max(0,Math.min(pl.wk-1,s.polls.length-1))]||[],ro=P.indexOf(op)+1,rm=P.indexOf(me)+1,won=us>th;
  const line=nm=>{const x=((s.gl||{})[nm]||[]).find(q=>q[0]===pl.wk);return k=>x?x[3][CFB.KEYS.indexOf(k)]||0:0},my=line(r.name),py=my('py'),td=my('ptd')+my('rtd'),it=my('int'),wy=wr?line(D.nm(wr))('recy'):0,la=r.last;
  if(!r.starter&&la&&la.y===s.year&&la.w===pl.wk&&!la.job){const z=/^(\d+)\/(\d+), (-?\d+)/.exec(la.line)||[0,0,0,0],good=+z[2]>0&&z[1]/z[2]>=.5&&+z[3]>=20;send(L,'rel:'+pl.id,{k:'qc'},good?[`Good work when your number got called. ${la.line}. The staff noticed.`,`${la.line}. That's how you earn more of it.`]:[`${la.line}. Not your best. Forget it and get back to work.`,`Tough spot to come in cold. ${la.line}. We'll clean it up this week.`])}
  else if(my('att')>=12){
   if(wy>=100&&(py>=250||won))mate('gw:'+pl.id,wr,WRo,[`${wy} yards for me, ${py} for you. We should do that every week.`,`${wy} yards!! Keep throwing it my way 😤`,`You put every ball right on me tonight. ${wy} yards. I owe you one.`]);
   else if(py>=300||td>=4)mate('go:'+pl.id,ol,OLo,[`${py} yards and I don't think your jersey got dirty. You're welcome 😂`,`${td} touchdown${td===1?'':'s'} tonight. I had the best view in the house.`]);
   else if(it>=3)mate('gi:'+pl.id,ol,OLo,[`Forget it. Everybody has one of those. We still want you back there.`,`${it} picks happens to the best of them. Next one's ours.`]);
   else if(won&&td>=2&&!it)send(L,'gc:'+pl.id,{k:'hc'},[`Clean game. No interceptions. That's how you win a lot of games.`,`${td} touchdowns and nothing to clean up. Do that again.`]);
   else if(!won)send(L,'gl:'+pl.id,{k:'hc'},[`Losing to ${n} is on me, not you. We'll be better.`,`Head up. They're all going to look at you on Monday. Show them how to handle it.`,`We had chances against ${n}. Watch the film, then let it go.`])}
  if(won&&ro&&ro<=10)mate('big:'+pl.id,rb,RBo,[`WE JUST BEAT NO. ${ro} ${n.toUpperCase()}!! Nobody's sleeping tonight.`,`No. ${ro} ${n}. Down. I'm still shaking.`]);
  else if(!won&&rm&&rm<=15&&!ro)send(L,'bad:'+pl.id,{k:'hc'},[`We can't lose to ${n}. Nobody in this building is happy, me included. Be here early.`,`${th}-${us} to ${n}. I want to see how this team answers. Start with you.`])}
 /* big weeks */
 if(mg&&mg.riv&&reg)mate('rv:'+w,rb,RBo,[`It's ${T(o).n} week. I don't care about anything else.`,`My whole family is coming Saturday. We are not losing to ${T(o).n}.`,`Been waiting for ${T(o).n} all year. Give me the ball.`]);
 if(mg&&mg.type==='ccg')send(L,'ccg',{k:'hc'},[`Conference championship. This is what you came here for.`,`One more win and there's a banner with your name all over it.`]);
 if(s.phase==='post1'&&s.cfp&&s.cfp.seeds.includes(me)){const sd=s.cfp.seeds.indexOf(me)+1;send(L,'cfp',{k:'hc'},[`We're in. No. ${sd} seed. Get your rest, because it only gets harder.`,`Playoff. No. ${sd} seed. Everybody in the country is watching you now.`])}
 else if(mg&&mg.type==='bowl')send(L,'bwl',{k:'hc'},[`${mg.name}, against ${T(o).n}. Let's send the seniors out right.`,`Pack a bag. We've got ${T(o).n} in the ${mg.name.replace(/^the /i,'')}.`]);
 if(reg&&pl&&rec.w===6&&S.winner(pl)===me)send(L,'bowl',{k:'hc'},[`Six wins. We're going to a bowl game. Don't stop now.`,`Bowl eligible. You had a lot to do with that.`]);
 /* the Heisman race */
 if(reg&&w>=6&&!m.k.hz1){let i=-1;try{i=Awards.watch(L,5).findIndex(x=>x.nm===r.name)}catch(e){}
  if(i===0)send(L,'hz1',{k:'hc'},[`People are going to ask you about the Heisman all week. Talk about the team.`,`You're the favorite for the Heisman. I'm proud of you. Now forget I said it.`]);
  else if(i>0)mate('hz',wr,WRo,[`You see the Heisman list?? No. ${i+1}! I'm telling everybody that's my quarterback.`,`No. ${i+1} in the Heisman race. Remember me when you're in New York 😂`])}
 /* a teammate you throw to, or who blocks for you, gets hurt */
 const key=[...best(L,me,'WR').slice(0,3),...best(L,me,'TE').slice(0,1),...best(L,me,'RB').slice(0,1),...best(L,me,'OL').slice(0,2)];
 /* one of these a week: with two hurt at once, the second one texts next week (not on the next repaint) */
 const hit=m.hw===W?null:(s.inj||[]).filter(x=>w-x.wk<=1).map(x=>key.find(p=>p.id===x.id&&p.inj)).filter(p=>p&&!m.k['hp:'+p.id])[0];
 if(hit&&(reg||mg))m.hw=W,mate('hp:'+hit.id,hit,{WR:WRo,TE:'Your tight end',RB:RBo,OL:OLo}[hit.g],hit.se||hit.inj>=20?[`I'm done for the year. Hardest text I've ever sent. Keep it going for me.`,`Season's over for me. Win it anyway.`]:[`Doctor says ${wk(hit.inj)}. I hate this. Win some games for me.`,`I'm out ${wk(hit.inj)}. Don't get too used to throwing to somebody else.`].slice(hit.g==='OL'||hit.g==='RB'?0:0,hit.g==='OL'||hit.g==='RB'?1:2));
 if(m.first)delete m.first;
 if(L.tx.length>140)L.tx.splice(0,L.tx.length-140);
}
const low=r=>Object.entries(r.att).sort((a,b)=>a[1]-b[1])[0];
const RASK={
 job(L){const r=L.rtg,v=Math.round(r.trust);return v>=69&&r.ovr<r.qb1?`You've done all you can in practice. Show me in a game, or get as good as the guy ahead of you. He's about a ${r.qb1}.`:v>=60?`Really close. I'm at about ${v} out of 100 with you. Get me to 70 and it's yours.`:v>=40?`You're getting there. Call it ${v} out of 100. At 70 I'm making the change.`:`You've got a ways to go. I'd say ${v} out of 100, and I need 70. Win the practices first.`},
 need(L){return {acc:'Hit the easy ones. Your accuracy is what I worry about.',arm:"I need the deep ball. Defenses don't respect it yet.",read:'Study. You see it a half second late sometimes.',spd:'Work on your feet. You need to escape when it breaks down.'}[low(L.rtg)[0]]},
 weak(L){const a=low(L.rtg),b=Object.entries(L.rtg.att).sort((x,y)=>y[1]-x[1])[0];return `${FOCUS[a[0]][2].replace(/^./,c=>c.toUpperCase())}. You're ${an(Math.round(a[1]))} there. Your best is ${FOCUS[b[0]][2]}, ${an(Math.round(b[1]))}.`},
 cb(L,e,p){const o=foe(L),c=o&&best(L,o,'CB')[0];if(!c)return "Nobody. No game this week. Want to throw?";return `${D.nm(c)}. ${c.o>=p.o+3?"He's good. Put it where only I can get it.":c.o<=p.o-3?"He can't run with me. Look my way early.":"It'll be a fight all night. I like my chances."}`},
 line(L){const o=foe(L);if(!o)return "No game this week, so yes. All the time you want.";const av=(id,g,n)=>{const a=best(L,id,g).filter(p=>!p.inj).slice(0,n);return a.reduce((x,p)=>x+p.o,0)/(a.length||1)},d=av(L.follow,'OL',5)-av(o,'DL',4);return d>=3?"All day. Their front isn't as good as us.":d<=-3?"I won't lie, their front is nasty. Get it out quick.":"Enough. Just don't hold it forever."},
 legs(L,e,p){const x=((L.s.gl||{})[D.nm(p)]||[]).at(-1),c=x?x[3][CFB.KEYS.indexOf('car')]||0:0;return c>=18?`${c} carries last time out. I'm sore, but I'm fine. Give me more.`:c?`Only ${c} carries last time out. I'm fresh. Hand it to me.`:"Fresh. Hand it to me."},
 film(L){const o=foe(L);if(!o)return "Nothing this week. Get some sleep.";let q='';try{q=(STY[D.aiStaff(L,o).dc.sty]||[])[0]||''}catch(e){}return q||`${T(o).n} mixes it up. Look at the safeties before every snap and you'll be fine.`}};
function rtalk(L,e){const k=e.k,f=e.f||'',v=hash(e.t)%2,p=(a,b)=>v?a:b,r=L.rtg;
 if(k.startsWith('hc:'))return [/^(bad|gl)$/.test(f)?["I'll be better.","I know you will. Get some sleep."]:p(["I won't let you down.","I know. That's why I texted you and not somebody else."],["I'm ready, coach.","Good. Show me."]),r.starter?['What do you need from me?',RASK.need]:['How close am I to starting?',RASK.job]];
 if(k.startsWith('qc:'))return [p(['Thanks coach.','Get some rest. See you at 6.'],["I'll be there early.","I'll have the coffee on."]),["What's my weak spot?",RASK.weak]];
 if(!k.startsWith('p:'))return [];const q=((L.ros||{})[L.follow]||[]).find(x=>x.id===+k.slice(2));
 if(f==='hp')return [['Get healthy. We need you.',"I'll be back. Save me a spot."],["We'll win it for you.","You better 😤"]];
 if(!q)return [['Appreciate you.','Always.']];
 const A=q.g==='WR'||q.g==='TE'?[p(["I'm looking for you first.","That's what I like to hear."],["Let's throw after practice.","I'll be there."]),["Who's covering you this week?",RASK.cb]]:q.g==='OL'?[p(["Dinner's on me.","Bring your wallet. We eat a lot."],['I trust you guys.','We know. Get us some points.']),['Will I have time to throw?',RASK.line]]:q.g==='RB'?[p(["Let's go get it.","Yes sir!!"],["I'll get you the ball.","That's all I ask."]),['How are your legs?',RASK.legs]]:[p(['Appreciate you, man.','Any time.'],["Let's push each other.","Deal."]),['What do you see on film?',RASK.film]];
 return A.map(([a,b])=>[a,typeof b==='function'?(l,x)=>b(l,x,q):b])}
/* the biggest individual game of the night, if it was a big one */
function star(L,g){const x=(L.stubs||[]).find(q=>q.y===L.s.year&&q.id===g.id);for(const b of (x&&x.b)||[]){const q=/^(.+?): ([\d,]+) (passing|rushing|receiving) yards/.exec(b);if(!q)continue;const v=+q[2].replace(/,/g,'');if(v>=({passing:350,rushing:170,receiving:150})[q[3]])return {n:q[1],v}}return null}

/* ---------- what you can still answer ---------- */
function replies(L,e){const s=L.s;if(e.r||!e.a||e.y!==s.year)return [];
 if(e.a==='ask'){const a=s.ask;return a&&!a.done&&a.pid===e.x?[['promise',"You'll get your snaps. I promise.",'Promise him snaps','Start him in half the games left'],['go',"I understand. I won't stand in your way.",'Let him go','He leaves the team now']]:[]}
 if(e.a==='hurt'){if(s.phase!=='reg'||s.week-e.w>1)return [];const R=(L.ros[L.follow]||[]).filter(p=>e.x.includes(p.id)&&D.canRush(p)).slice(0,2);return [['depth','','Check lineup',''],...R.map(p=>['rush:'+p.id,`Get ${D.nm(p)} ready. He's playing.`,`Rush ${D.nm(p)} back`,'He could get hurt again in his next two games'])]}
 if(e.a==='prac')return L.rtg&&s.phase==='reg'&&e.x===s.week&&!L.rtg.prac[s.year+'-'+s.week]?Object.entries(FOCUS).map(([k,v])=>['prac:'+k,v[1],v[0],`You're ${an(Math.round(L.rtg.att[k]))} now`]):[];
 if(e.a==='rec')return s.phase==='reg'&&s.week-e.w<=1?[['recruit','','Open recruiting','']]:[];
 return []}
/* ---------- just talk: the newest text in a thread can always be answered. [what you say, what they say back] ---------- */
const GRP={QB:'quarterback',RB:'running back',WR:'receiver',TE:'tight end',OL:'the offensive line',DL:'the defensive line',LB:'linebacker',CB:'corner',S:'safety'};
/* your thinnest spot on one side of the ball, from the lineup you'd play today */
function thin(L,off){const by={};for(const p of Object.values(D.lineup(L,L.follow)))if(p&&GRP[p.g]&&/^(QB|RB|WR|TE|OL)$/.test(p.g)===off)(by[p.g]=by[p.g]||[]).push(p.o||60);
 const a=Object.entries(by).map(([g,v])=>[g,v.reduce((x,y)=>x+y,0)/v.length]).sort((x,y)=>x[1]-y[1]);return a.length?[GRP[a[0][0]],GRP[a.at(-1)[0]]]:null}
const ASK={
 co(L,e){const t=thin(L,e.k.startsWith('oc'));return t?`Honestly? ${t[0].replace(/^./,c=>c.toUpperCase())}. That's our thinnest spot. I feel best about ${t[1]}.`:"Staying healthy. We'll be ready."},
 tr(L){const h=(L.ros[L.follow]||[]).filter(p=>p.inj).sort((a,b)=>b.o-a.o);return h.length?`${h.length===1?'Just':h.length+' guys. The big ones:'} ${list(h.slice(0,3).map(p=>`${D.nm(p)} (${p.g}, ${p.se||p.inj>=20?'season':wk(p.inj)})`))}.`:'Nobody. Everyone on the roster can go.'},
 ad(L){const x=D.liveSec(L);if(!x)return "You worry about the games. I'll worry about the rest.";const v=x.proj;return v>=75?"Very. Nobody here is thinking about anyone else.":v>=50?"You're fine. Keep winning and it won't come up.":v>=30?"It's been discussed. I'd like to win a few and make it go away.":"Not safe. I won't lie to you. We have to win."},
 rd(L){const q=L.rc?D.board(L).filter(r=>!r.cm).sort((a,b)=>b.ui-a.ui)[0]:null;return q?`${D.nm(q)}, the ${q.st}-star ${q.g}${q.ait&&T(q.ait)&&q.ai>q.ui?`. But ${T(q.ait).n} is ahead of us right now`:". He likes us more than anyone else on the board"}.`:"Nobody's on the board right now. I need names to chase."}};
const GOOD=/^(met|warm|bowl|cfp|bwl|ccg|big)$/,BAD=/^(hot|cold|bad)$/;
function talk(L,e){if(L.rtg)return rtalk(L,e);const k=e.k,f=e.f||'',v=hash(e.t)%2,p=(a,b)=>v?a:b;
 if(/^(oc|dc):/.test(k))return [p(['Love it. Get them ready.',"Yes sir. We'll be ready."],['Sounds good. I trust you.',"Appreciate that, coach. See you at practice."]),['What worries you about us?',ASK.co]];
 if(e.a==='hurt'&&replies(L,e).some(r=>r[0].startsWith('rush:')))return [['No risks. Sit them.',"Good. That's what I'd have told you."]];
 if(k.startsWith('tr:'))return [p(['Thanks. Keep me posted.','Will do.'],['Good work. Take care of them.',"Always do."]),["Who's hurt right now?",ASK.tr]];
 if(k.startsWith('rd:'))return [p(['Good work. Keep at it.',"On my way to the airport now."],['Keep me in the loop.',"You'll hear it first."]),["Who's our best shot?",ASK.rd]];
 if(k.startsWith('ag:'))return [["I'm happy where I am.","Understood. I'll keep it polite and keep it quiet."],['Keep listening.',"That's my job. We'll talk after the season."]];
 if(k.startsWith('ad:'))return GOOD.test(f)?[['The players earned it.',"They did. So did you."],["We're not done yet.","That's why I hired you."]]:[BAD.test(f)?["I'll fix it.","I hope so. I'm in your corner, but I need help."]:["We'll be ready.","That's what I wanted to hear."],['How safe is my job?',ASK.ad]];
 if(k.startsWith('r:'))return [['Welcome to the family!',"Let's gooo 🔥"],["Can't wait to coach you.","Me either. I'm already working out."]];
 if(k.startsWith('c:'))return [['Good luck Saturday.',"You too. May the best team win."],["We'll let the scoreboard talk.","It usually does. 😏"]];
 if(k.startsWith('p:')&&!e.a)return [['You earned it. Enjoy tonight.',"Yes sir!!"],['Proud of you. Film at 7 tomorrow.',"I'll be there at 6:30."]];
 return []}
/* every button under a conversation: things that need doing first, otherwise something to say back */
function choices(L,E){const R=E.flatMap(x=>replies(L,x.e).map(r=>({r,i:x.i}))).slice(-4),z=E.at(-1),room=3-R.length;
 if(z.e.y!==L.s.year||z.e.r||z.e.a==='ask'||R.length>3)return R; /* answering the trainer without rushing anyone means you're sitting them */
 return R.concat(talk(L,z.e).map((t,n)=>({r:['say'+n,t[0],t[0],''],i:z.i,say:1})).slice(-Math.max(1,room)))}

function answer(L,e,k){
 if(/^say\d$/.test(k)){const t=talk(L,e)[+k[3]];if(!t||e.r)return;e.r=t[0];try{e.b=typeof t[1]==='function'?t[1](L,e):t[1]}catch(x){e.b='Let me get back to you on that.'}Store.later('auto',L);return paint()}
 if(k==='depth'||k==='recruit'){e.s=1;close();return Hub.act('tab',{v:k})}
 const o=replies(L,e).find(x=>x[0]===k);if(!o)return;e.r=o[1];
 if(e.a==='ask'){e.b=k==='promise'?["That's all I needed to hear. Thank you coach.","Okay. I'm holding you to that."][hash(e.x)%2]:"Thank you for everything coach. I'll clear out my locker.";Hub.act('ask',{v:k})}
 else if(k.startsWith('rush:')){e.b="Your call. I'll tape him up. Watch him the next two games.";Hub.act('rush',{pid:k.slice(5)})}
 else if(k.startsWith('prac:')){const r=L.rtg,f=k.slice(5),a0=r.att[f];Hub.act('prac',{v:f});e.b=`${['Good work today.','Better already.','That was a good session.'][hash(e.t)%3]} ${FOCUS[f][0]} is up ${(r.att[f]-a0).toFixed(1)}. You're ${an(r.ovr)} overall.`}
 Store.later('auto',L);paint()}

/* ---------- faces ---------- */
const BG=['#7fb2e5','#f0a08a','#9fd6a5','#e8c56a','#c9a7e8','#8fd3cf','#f2b8cf'],SK=['#f0c9a4','#e0ac82','#c68a5e','#8d5a3b','#5f3a26'],HR=['#17110e','#3a2216','#7a3b1c','#b9b4ae','#c99a4b'];
const face=(L,e,z)=>{const h=hash(e.n),tc=T(e.k.startsWith('c:')?e.k.slice(2):L.follow).c,hat=e.k[0]==='p'||/^(oc|dc|c|hc|qc):/.test(e.k),kid=/^[pr]:/.test(e.k),hc=HR[(h>>>9)%(kid?3:5)];
 return `<svg class="xtf" width="${z}" height="${z}" viewBox="0 0 46 46" aria-hidden="true"><path d="M0 0h46v46H0z" fill="${BG[h%7]}"/><path d="M5 46c1-10 8-14 18-14s17 4 18 14z" fill="${kid&&e.k[0]==='r'?'#fff':tc}"/><path d="M18 28h10v6q-5 4-10 0z" fill="${SK[(h>>>5)%5]}"/><ellipse cx="23" cy="21.500" rx="9.500" ry="11.500" fill="${SK[(h>>>5)%5]}"/>${hat&&!kid?`<path d="M12 18c0-10 5-13 11-13s11 4 11 12l6 2-5 1.500-23-.5z" fill="${tc}"/>`:[`<path d="M12 20c0-11 5-15 11-15s11 4 11 15c-3-7-19-7-22 0z" fill="${hc}"/>`,`<path d="M11.500 26c-2-15 4-21 11.500-21s13.500 6 11.500 21c-1-7-2-11-5-13-5 2-10 2-14 0-2 3-3 7-4 13z" fill="${hc}"/>`,`<path d="M13 17c1-9 5-11.500 10-11.500s9 2.500 10 11.500c-4-4-16-4-20 0z" fill="${hc}"/>`][(h>>>13)%3]}</svg>`};

/* ---------- the list on the season screen ---------- */
function threads(L){const by={};(L.tx||[]).forEach((e,i)=>{(by[e.k]=by[e.k]||[]).push(i)});
 return Object.entries(by).map(([k,a])=>{const E=a.map(i=>L.tx[i]),e=E.at(-1);return {k,e,i:a.at(-1),un:E.filter(x=>!x.s).length,ans:E.some(x=>x.a==='ask'&&replies(L,x).length)}}).filter(t=>t.e.y===L.s.year).sort((a,b)=>b.ans-a.ans||(b.un>0)-(a.un>0)||b.i-a.i)}
const unread=()=>on()?threads(Lg()).filter(t=>t.un||t.ans).length:0;
const when=(L,e)=>e.p&&e.p!=='reg'?'Postseason':e.w===L.s.week&&L.s.phase==='reg'?'This week':`Week ${e.w}`;
let all=false;
const row=(L,t,now)=>`<button class="xtr${t.un||t.ans?' un':''}" data-ph="${esc(t.k)}"${now?' aria-current="true"':''}>${face(L,t.e,46)}<span class="xtt"><span class="xtn"><b>${esc(t.e.n)}</b><small>${when(L,t.e)}</small></span><span class="xtl">${t.e.r&&!t.e.b?'You: '+esc(t.e.r):esc(t.e.b||t.e.t)}</span>${t.ans?'<em>Needs an answer</em>':''}</span></button>`;
function card(foot){const L=Lg(),A=threads(L),n=unread(),lim=all?A.length:Math.max(5,n);/* new texts are never tucked under "older" */
 const rc=L.rc,left=rc&&L.s.phase==='reg'&&!light(L)?D.hoursMax(L)-D.hoursUsed(L):0;
 return `<section class="sheet todoc xt" style="--tc:${T(L.follow).c}"><header class="xth"><b>Your phone</b><span>${n?`${n} new`:'All caught up'}</span></header>
  ${A.length?A.slice(0,lim).map(t=>row(L,t)).join(''):'<p class="xte">No texts yet.</p>'}
  ${A.length>lim?`<button class="xtm" data-pha="1">${A.length-lim} older</button>`:''}
  ${left>0?`<div class="xtq"><span>${left} recruiting hour${left===1?'':'s'} left this week${rc.auto?'. Your staff uses what you leave.':''}</span><button data-act="tab" data-v="recruit">Recruit</button></div>`:''}${foot||''}</section>`}

/* ---------- a conversation ---------- */
let el=null,cur=null,back=null;
function close(){if(!el)return;el.remove();el=null;Drive.cover();cur=null;document.removeEventListener('keydown',key);Hub.render();if(back){const b=[...document.querySelectorAll('[data-ph]')].find(x=>x.dataset.ph===back);if(b)b.focus({preventScroll:true})}}
function key(e){if(e.key==='Escape')close();else if(e.key==='Tab'&&el){const B=[...el.querySelectorAll('button')].filter(b=>b.offsetParent),i=B.indexOf(document.activeElement);if(e.shiftKey&&i<=0){e.preventDefault();B.at(-1).focus()}else if(!e.shiftKey&&i===B.length-1){e.preventDefault();B[0].focus()}}}
function open(k){const L=Lg();if(!(L.tx||[]).some(e=>e.k===k))return;if(el)el.remove();cur=back=k;el=document.createElement('div');el.className='xto';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.style.setProperty('--tc',T(L.follow).c);document.body.appendChild(el);Drive.cover(T(L.follow).c);document.addEventListener('keydown',key);
 el.addEventListener('click',e=>{if(e.target===el||e.target.closest('.xtx'))return close();const o=e.target.closest('[data-ph]');if(o){cur=back=o.dataset.ph;paint();const n=el.querySelector('[aria-current]');if(n)n.focus({preventScroll:true});return}const b=e.target.closest('[data-rp]');if(b)answer(Lg(),Lg().tx[+b.dataset.i],b.dataset.rp)});paint();el.querySelector('.xtx').focus({preventScroll:true})}
function paint(){if(!el)return;const L=Lg(),E=L.tx.map((e,i)=>({e,i})).filter(x=>x.e.k===cur),z=E.at(-1).e;let h='',lw='';
 for(const {e} of E){const l=`${e.y===L.s.year?'':e.y+', '}${when(e.y===L.s.year?L:{s:{}},e)}`;if(l!==lw){h+=`<div class="xtd">${l}</div>`;lw=l}h+=`<p class="xtb">${esc(e.t)}</p>${e.r?`<p class="xtb me">${esc(e.r)}</p>`:''}${e.b?`<p class="xtb">${esc(e.b)}</p>`:''}`;e.s=1}
 const R=choices(L,E);
 el.setAttribute('aria-label','Texts with '+z.n);
 const nv=el.querySelector('.xtv'),nt=nv?nv.scrollTop:0;
 /* wide screens (open Duo, iPad, laptop, a phone on its side): every conversation down the left side */
 el.innerHTML=`<div class="xtw"><nav class="xtv" aria-label="Conversations"><b>Your phone</b>${threads(L).map(t=>row(L,t,t.k===cur)).join('')}</nav><div class="xtp"><header class="xtw1">${face(L,z,44)}<span><b>${esc(z.n)}</b><small>${esc(z.ro)}</small></span><button class="xtx">Close</button></header><div class="xtc" tabindex="-1">${h}</div>${R.length?`<div class="xtk">${R.map(({r,i,say})=>`<button${say?' class="say"':''} data-rp="${r[0]}" data-i="${i}"><b>${esc(r[2])}</b>${r[3]?`<small>${esc(r[3])}</small>`:''}</button>`).join('')}</div>`:''}</div></div>`;
 el.querySelector('.xtv').scrollTop=nt;const c=el.querySelector('.xtc');c.scrollTop=c.scrollHeight}
document.getElementById('hBody').addEventListener('click',e=>{const b=e.target.closest('[data-ph]');if(b)return open(b.dataset.ph);if(e.target.closest('[data-pha]')){all=true;Hub.render()}});
return {on,sync,card,unread,open,close,threads,replies};
})();
