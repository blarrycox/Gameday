/* Coach's Phone (Dynasty, in The Drive look): the people in your program text you about things that really happened this
   week, and you answer from the thread. It takes the place of the to-do list. Every reply button does something real
   (they call the same actions as the pages do, through Hub.act). Texts are kept in L.tx (newest 140); L.txm remembers
   what was already sent this season. Classic look: none of this runs. */
window.Phone=(function(){
const F=FBS,S=Season,D=Dyn,esc=CFB.esc,T=id=>F.byId[id],Lg=()=>Hub.L;
const hash=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;h^=h>>>13;h=Math.imul(h,1274126177)>>>0;return (h^h>>>16)>>>0};
const on=()=>{const L=Lg();return !!L&&L.mode==='dynasty'&&!!L.ros&&Drive.on()};
const light=L=>(L.manage||'deep')==='light';

/* ---------- who's in your phone ---------- */
const FN=['Dana','Chris','Pat','Terry','Robin','Lee','Jamie','Morgan','Casey','Drew','Alex','Kerry','Reese','Jordan','Taylor','Sam'],
 LN=['Ortega','Hargrove','Tate','Whitfield','Boone','Castillo','Mercer','Nguyen','Pruitt','Okafor','Lindqvist','Ramsey','Delgado','Fontaine','Beckett','Sutter','Holloway','Vance'];
const made=(L,k)=>{const h=hash(k+(k==='ag'?L.coach.name:L.follow)+(L.coach.start||''));return FN[h%FN.length]+' '+LN[(h>>>8)%LN.length]};
const ROLE={oc:'offensive coordinator',dc:'defensive coordinator',tr:'head trainer',rd:'recruiting director',ad:'athletic director',ag:'your agent'};
function who(L,k){if((k==='oc'||k==='dc')&&L.staff&&L.staff[k])return L.staff[k].n;return made(L,k)}

/* ---------- sending ---------- */
function meta(L){const m=L.txm;if(m&&m.y===L.s.year&&m.t===L.follow)return m;
 return L.txm={y:L.s.year,t:L.follow,k:{},last:(m&&m.last)||{},sg:(L.rc&&L.rc.signed||[]).slice(),inj:{},first:1}}
/* one text. id makes sure it's sent once a season; o: {k contact key, n name, ro role, act what you can answer, x its data} */
function send(L,id,o,lines){const m=meta(L);if(m.k[id])return;m.k[id]=1;
 let i=hash(id+L.s.year+L.follow)%lines.length;const fam=id.split(':')[0];if(lines.length>1&&m.last[fam]===i)i=(i+1)%lines.length;m.last[fam]=i;
 const staff=!!ROLE[o.k],e={y:L.s.year,w:L.s.week,p:L.s.phase,k:staff?o.k+':'+L.follow:o.k,n:o.n||who(L,o.k),ro:o.ro||ROLE[o.k],t:lines[i].replace(/\s+/g,' ').trim()};if(o.act){e.a=o.act;if(o.x!=null)e.x=o.x}
 L.tx.push(e)}
const list=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a.at(-1);
const one=(k,a)=>a[hash(k)%a.length];
const wk=n=>n===1?'1 week':n+' weeks';

/* look at the week and text about what matters. Runs on every hub paint; each text goes out once */
function sync(){
 const L=Lg();if(!on()||!L.s||L.s.phase==='done'||L.retired)return;L.tx=L.tx||[];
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
/* the biggest individual game of the night, if it was a big one */
function star(L,g){const x=(L.stubs||[]).find(q=>q.y===L.s.year&&q.id===g.id);for(const b of (x&&x.b)||[]){const q=/^(.+?): ([\d,]+) (passing|rushing|receiving) yards/.exec(b);if(!q)continue;const v=+q[2].replace(/,/g,'');if(v>=({passing:350,rushing:170,receiving:150})[q[3]])return {n:q[1],v}}return null}

/* ---------- what you can still answer ---------- */
function replies(L,e){const s=L.s;if(e.r||!e.a||e.y!==s.year)return [];
 if(e.a==='ask'){const a=s.ask;return a&&!a.done&&a.pid===e.x?[['promise',"You'll get your snaps. I promise.",'Promise him snaps','Start him in half the games left'],['go',"I understand. I won't stand in your way.",'Let him go','He leaves the team now']]:[]}
 if(e.a==='hurt'){if(s.phase!=='reg'||s.week-e.w>1)return [];const R=(L.ros[L.follow]||[]).filter(p=>e.x.includes(p.id)&&D.canRush(p)).slice(0,2);return [['depth','','Check lineup',''],...R.map(p=>['rush:'+p.id,`Get ${D.nm(p)} ready. He's playing.`,`Rush ${D.nm(p)} back`,'He could get hurt again in his next two games'])]}
 if(e.a==='rec')return s.phase==='reg'&&s.week-e.w<=1?[['recruit','','Open recruiting','']]:[];
 return []}
function answer(L,e,k){
 if(k==='depth'||k==='recruit'){e.s=1;close();return Hub.act('tab',{v:k})}
 const o=replies(L,e).find(x=>x[0]===k);if(!o)return;e.r=o[1];
 if(e.a==='ask'){e.b=k==='promise'?["That's all I needed to hear. Thank you coach.","Okay. I'm holding you to that."][hash(e.x)%2]:"Thank you for everything coach. I'll clear out my locker.";Hub.act('ask',{v:k})}
 else if(k.startsWith('rush:')){e.b="Your call. I'll tape him up. Watch him the next two games.";Hub.act('rush',{pid:k.slice(5)})}
 paint()}

/* ---------- faces ---------- */
const BG=['#7fb2e5','#f0a08a','#9fd6a5','#e8c56a','#c9a7e8','#8fd3cf','#f2b8cf'],SK=['#f0c9a4','#e0ac82','#c68a5e','#8d5a3b','#5f3a26'],HR=['#17110e','#3a2216','#7a3b1c','#b9b4ae','#c99a4b'];
const face=(L,e,z)=>{const h=hash(e.n),tc=T(e.k.startsWith('c:')?e.k.slice(2):L.follow).c,hat=e.k[0]==='p'||/^(oc|dc|c):/.test(e.k),kid=/^[pr]:/.test(e.k),hc=HR[(h>>>9)%(kid?3:5)];
 return `<svg class="xtf" width="${z}" height="${z}" viewBox="0 0 46 46" aria-hidden="true"><path d="M0 0h46v46H0z" fill="${BG[h%7]}"/><path d="M5 46c1-10 8-14 18-14s17 4 18 14z" fill="${kid&&e.k[0]==='r'?'#fff':tc}"/><path d="M18 28h10v6q-5 4-10 0z" fill="${SK[(h>>>5)%5]}"/><ellipse cx="23" cy="21.500" rx="9.500" ry="11.500" fill="${SK[(h>>>5)%5]}"/>${hat&&!kid?`<path d="M12 18c0-10 5-13 11-13s11 4 11 12l6 2-5 1.500-23-.5z" fill="${tc}"/>`:[`<path d="M12 20c0-11 5-15 11-15s11 4 11 15c-3-7-19-7-22 0z" fill="${hc}"/>`,`<path d="M11.500 26c-2-15 4-21 11.500-21s13.500 6 11.500 21c-1-7-2-11-5-13-5 2-10 2-14 0-2 3-3 7-4 13z" fill="${hc}"/>`,`<path d="M13 17c1-9 5-11.500 10-11.500s9 2.500 10 11.500c-4-4-16-4-20 0z" fill="${hc}"/>`][(h>>>13)%3]}</svg>`};

/* ---------- the list on the season screen ---------- */
function threads(L){const by={};(L.tx||[]).forEach((e,i)=>{(by[e.k]=by[e.k]||[]).push(i)});
 return Object.entries(by).map(([k,a])=>{const E=a.map(i=>L.tx[i]),e=E.at(-1);return {k,e,i:a.at(-1),un:E.filter(x=>!x.s).length,ans:E.some(x=>x.a==='ask'&&replies(L,x).length)}}).filter(t=>t.e.y===L.s.year).sort((a,b)=>b.ans-a.ans||(b.un>0)-(a.un>0)||b.i-a.i)}
const unread=()=>on()?threads(Lg()).filter(t=>t.un||t.ans).length:0;
const when=(L,e)=>e.p&&e.p!=='reg'?'Postseason':e.w===L.s.week&&L.s.phase==='reg'?'This week':`Week ${e.w}`;
let all=false;
function card(foot){const L=Lg(),A=threads(L),n=unread(),lim=all?A.length:Math.max(5,n);/* new texts are never tucked under "older" */
 const rc=L.rc,left=rc&&L.s.phase==='reg'&&!light(L)?D.hoursMax(L)-D.hoursUsed(L):0;
 return `<section class="sheet todoc xt" style="--tc:${T(L.follow).c}"><header class="xth"><b>Your phone</b><span>${n?`${n} new`:'All caught up'}</span></header>
  ${A.length?A.slice(0,lim).map(t=>`<button class="xtr${t.un||t.ans?' un':''}" data-ph="${esc(t.k)}">${face(L,t.e,46)}<span class="xtt"><span class="xtn"><b>${esc(t.e.n)}</b><small>${when(L,t.e)}</small></span><span class="xtl">${t.e.r&&!t.e.b?'You: '+esc(t.e.r):esc(t.e.b||t.e.t)}</span>${t.ans?'<em>Needs an answer</em>':''}</span></button>`).join(''):'<p class="xte">No texts yet.</p>'}
  ${A.length>lim?`<button class="xtm" data-pha="1">${A.length-lim} older</button>`:''}
  ${left>0?`<div class="xtq"><span>${left} recruiting hour${left===1?'':'s'} left this week${rc.auto?'. Your staff uses what you leave.':''}</span><button data-act="tab" data-v="recruit">Recruit</button></div>`:''}${foot||''}</section>`}

/* ---------- a conversation ---------- */
let el=null,cur=null,back=null;
function close(){if(!el)return;el.remove();el=null;cur=null;document.removeEventListener('keydown',key);Hub.render();if(back){const b=[...document.querySelectorAll('[data-ph]')].find(x=>x.dataset.ph===back);if(b)b.focus({preventScroll:true})}}
function key(e){if(e.key==='Escape')close();else if(e.key==='Tab'&&el){const B=[...el.querySelectorAll('button')],i=B.indexOf(document.activeElement);if(e.shiftKey&&i<=0){e.preventDefault();B.at(-1).focus()}else if(!e.shiftKey&&i===B.length-1){e.preventDefault();B[0].focus()}}}
function open(k){const L=Lg();if(!(L.tx||[]).some(e=>e.k===k))return;if(el)el.remove();cur=back=k;el=document.createElement('div');el.className='xto';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.style.setProperty('--tc',T(L.follow).c);document.body.appendChild(el);document.addEventListener('keydown',key);
 el.addEventListener('click',e=>{if(e.target===el||e.target.closest('.xtx'))return close();const b=e.target.closest('[data-rp]');if(b)answer(Lg(),Lg().tx[+b.dataset.i],b.dataset.rp)});paint();el.querySelector('.xtx').focus({preventScroll:true})}
function paint(){if(!el)return;const L=Lg(),E=L.tx.map((e,i)=>({e,i})).filter(x=>x.e.k===cur),z=E.at(-1).e;let h='',lw='';
 for(const {e} of E){const l=`${e.y===L.s.year?'':e.y+', '}${when(e.y===L.s.year?L:{s:{}},e)}`;if(l!==lw){h+=`<div class="xtd">${l}</div>`;lw=l}h+=`<p class="xtb">${esc(e.t)}</p>${e.r?`<p class="xtb me">${esc(e.r)}</p>`:''}${e.b?`<p class="xtb">${esc(e.b)}</p>`:''}`;e.s=1}
 const R=E.flatMap(x=>replies(L,x.e).map(r=>({r,i:x.i}))).slice(-3);
 el.setAttribute('aria-label','Texts with '+z.n);
 el.innerHTML=`<div class="xtw"><header class="xtw1">${face(L,z,44)}<span><b>${esc(z.n)}</b><small>${esc(z.ro)}</small></span><button class="xtx">Close</button></header><div class="xtc" tabindex="-1">${h}</div>${R.length?`<div class="xtk">${R.map(({r,i})=>`<button data-rp="${r[0]}" data-i="${i}"><b>${esc(r[2])}</b>${r[3]?`<small>${esc(r[3])}</small>`:''}</button>`).join('')}</div>`:''}</div>`;
 const c=el.querySelector('.xtc');c.scrollTop=c.scrollHeight}
document.getElementById('hBody').addEventListener('click',e=>{const b=e.target.closest('[data-ph]');if(b)return open(b.dataset.ph);if(e.target.closest('[data-pha]')){all=true;Hub.render()}});
return {on,sync,card,unread,open,close,threads,replies};
})();
