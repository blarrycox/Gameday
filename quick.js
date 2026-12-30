/* Quick Call: you pick the play (and the defense), the engine runs it, and the ball moves across a drive chart. No players on screen.
   app.js owns the game flow: next() asks show() to play out whatever just happened, then turn() to ask for the next call.
   Works in every mode; you can go back and forth between this and the field between any two plays. */
window.Quick=(function(){
const E=window.CFB,F=window.Field,$=i=>document.getElementById(i),esc=E.esc;
const A=()=>App._q,ALLW=[['Quick',['slants','mesh','smash','stick','bubble','screen','hot','curlflat','rpo']],['Deep',['verts','posts','dagger','flood','pashot','pa','fade','boot','outs']],['Run',['iz','oz','power','toss','counter','draw','keep','qbpower','sneak']],['Trick',['flea','hbpass','hooklat','reverse']]];
/* the first tab is your own playbook */
let W=ALLW;const books=()=>{const B=F.BOOKS[F.bookOf(T(E.g.poss))];W=[['Playbook',B.sig],...ALLW]};
const DEF=[['zone','Zone','Keep it in front of you'],['man','Man','Tight, but one miss is a big play'],['blitz','Blitz','Sacks and picks, or a long one'],['run','Stop the run','Load the box'],['prevent','Prevent','Give up short, stop the bomb']];
const COACH_D={heavy:'f43',base:'f43',spread:'nickel',empty:'dime'},ORD=['','1st','2nd','3rd','4th'];
let G=null,seen=0,was=null,segs=[],drv=null,tab=0,busy=false,tok=0,rush=false,wake=null,said='';
const me=()=>E.g.user,T=i=>E.g.T[i].t,fast=()=>A().PREF.qs===2;
/* your team always goes left to right */
const X=(b,p)=>8.333+(p===me()?b:100-b)*.83333;
const reduce=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- on and off ---------- */
function begin(){const s=$('stage');$('game').classList.add('qc');document.body.classList.remove('inplay');F.clear();F.sleep(true);F.setCover(0);
 let v=s.querySelector('.qcv');if(!v){v=document.createElement('div');v.className='qcv';v.innerHTML='<div class="qcf" id="qcf" role="img"></div><div class="qcr" id="qcr" role="status" aria-live="polite"></div>';s.prepend(v);v.addEventListener('pointerdown',hurry)}
 v.style.setProperty('--qh',T(me()==null?1:me()).c);v.style.setProperty('--qa',T(me()==null?0:1-me()).c);
 stop();sync();if(G!==E.g){G=E.g;segs=[];drv=null;said='';tab=0}}
function hide(){stop();$('game').classList.remove('qc');const v=document.querySelector('#stage .qcv');if(v)v.remove();F.sleep(false)}
function stop(){tok++;busy=false;rush=false;if(wake){const w=wake;wake=null;w()}}
/* everything up to now has been seen: nothing to play out */
function sync(){seen=E.g.log.length;mark()}
function mark(){const g=E.g;was={poss:g.poss,ball:g.ball,togo:g.togo,down:g.down,live:!g.kick&&!g.conv&&!g.pendRet,pts:g.T.map(t=>t.pts)}}
/* a tap on the chart (or a button on a controller) hurries the play along */
function hurry(){if(!busy)return;rush=true;if(wake){const w=wake;wake=null;w()}}
const wait=ms=>new Promise(r=>{if(rush)return r();const t=setTimeout(()=>{if(wake===f)wake=null;r()},fast()?ms*.45:ms),f=()=>{clearTimeout(t);r()};wake=f});

/* ---------- the chart ---------- */
function newSegs(){const g=E.g;if(g.drive!==drv){drv=g.drive;segs=[];if(drv&&!g.kick&&!g.conv&&drv.team===g.poss&&drv.start!==g.ball)segs.push({a:drv.start,b:g.ball,p:g.poss,c:'old'})}}
function chart(ball,line){const el=$('qcf');if(!el)return;const g=E.g,u=me()==null?1:me(),nm=t=>esc(t.n.length>11?t.ab:t.n);
 let h=`<div class="qe l"><b>${nm(T(u))}</b></div><div class="qe r"><b>${nm(T(1-u))}</b></div>`;for(let i=10;i<100;i+=10)h+=`<div class="ql" style="left:${8.333+i*.8333}%"><u>${i>50?100-i:i}</u></div>`;
 if(line)h+=`<div class="qls" style="left:${X(line.ball,line.poss)}%"></div>`+(line.ball+line.togo<100?`<div class="qtg" style="left:${X(line.ball+line.togo,line.poss)}%"></div>`:'');
 const S=segs.slice(-9),n=S.length;S.forEach((s,i)=>{const a=X(s.a,s.p),b=X(s.b,s.p);h+=`<div class="qs ${s.c}${i<n-1?' o':''}" style="left:${Math.min(a,b)}%;width:${Math.max(.6,Math.abs(b-a))}%;top:${9+i*8.8}%"></div>`});
 if(ball)h+=`<div class="qb" style="left:${X(ball.b,ball.p)}%;top:${9+Math.min(8,ball.on?n-1:n)*8.8}%"></div>`;
 el.innerHTML=h;el.setAttribute('aria-label',g.kick||g.over?'Drive chart':`${T(g.poss).n} ball, ${E.ddText()}`)}
/* the result bar: a number, what happened, and a smaller line under it */
function res(num,txt,sub,cls,nc,col){const r=$('qcr');if(!r)return;r.className='qcr '+(cls||'');r.style.background=col||'';r.innerHTML=`<b class="${nc||''}">${esc(String(num))}</b><p><span>${esc(txt)}</span>${sub?`<small>${esc(sub)}</small>`:''}</p>`}

/* ---------- play out what just happened ---------- */
function show(cb){const g=E.g;if(G!==g)begin();if(g.log.length<=seen)return false;const N=g.log.slice(seen),w=was,k=++tok;seen=g.log.length;busy=true;rush=false;lock();
 play(N,w,k).catch(e=>console.error(e)).then(()=>{if(k!==tok)return;busy=false;rush=false;cb()});return true}
async function play(N,w,k){const g=E.g,dead=()=>k!==tok,fl=E.takeFlag(),mine=w.poss===me();
 const e=N.find(l=>/ · |^FLAG/.test(l.text))||N.find(l=>l.kind!=='info')||N[0],full=e.text,txt=full.replace(/^[^·]*? · /,''),rest=N.filter(l=>l!==e&&!/^TOUCHDOWN|^FINAL/.test(l.text)).map(l=>l.text).join(' ');
 const tdL=N.find(l=>/^TOUCHDOWN/.test(l.text)),line=w.live?w:null;
 /* kickoffs, extra points, timeouts */
 if(!w.live||!/ · |^FLAG/.test(full)){const good=/is good|is GOOD/.test(txt),bad=/no good|NO GOOD|stopped|short/i.test(txt);newSegs();if(!g.kick&&!g.conv)chart({b:g.ball,p:g.poss},null);res('',N.map(l=>l.text.replace(/^[^·]*? · /,'')).join(' '),'',bad?'to':'');said='';
  if(good)F.callOut&&SFX.roar&&SFX.roar(.4);await wait(/^Timeout|^End/.test(full)?500:900);return}
 const flag=/^FLAG/.test(full),pick=/INTERCEPTED/.test(txt),fum=/FUMBLES/.test(txt),kick=/ punts | field goal /i.test(txt)&&!/fake/i.test(txt);
 const loss=/loss of (\d+)/.exec(txt),gain=/for (\d+) yard/.exec(txt),pass=/ pass | sacked /.test(txt),inc=/incomplete|spikes it/.test(txt),same=g.poss===w.poss&&!g.kick&&!g.conv;
 let y=flag?0:loss?-loss[1]:gain?+gain[1]:same&&!inc?g.ball-w.ball:0;if(tdL&&!pick&&!fum&&!kick)y=100-w.ball;
 const who=txt.split(/ pass | runs | carries | sacked | FUMBLES| takes a | spikes /)[0],col=T(w.poss).c;
 if(g.drive===drv||segs.length===0||drv){/* keep the chart for the drive this play belongs to */}
 if(flag){const same2=g.poss===w.poss?g.ball:100-g.ball;segs.push({a:w.ball,b:same2,p:w.poss,c:'pen'});chart({b:same2,p:w.poss,on:1},line);const m=/^FLAG: (.*?), (\S+?)\. (.*)$/.exec(full)||[];
  res('Flag',m[1]?`${m[1]} on ${(g.T.find(t=>t.t.ab===m[2])||{t:{n:m[2]}}).t.n}`:full.replace(/^FLAG: /,''),m[3]||'','fl');if(fl&&!fl.said)F.callOut(fl.k);await wait(1300);return}
 if(kick){const b=g.poss===w.poss?g.ball:100-g.ball,fg=/field goal/i.test(txt),good=/GOOD/.test(txt)&&!/no good/i.test(txt);chart({b:fg?100:Math.max(0,Math.min(100,b)),p:w.poss},null);res(fg&&good?'+3':'',txt,rest,fg?(good?'td':'to'):'','',fg&&good?col:'');try{SFX.kick()}catch(x){}if(fg&&good)SFX.roar&&SFX.roar(.6);await wait(fg?1400:1100);return}
 /* the snap */
 if(w.live&&!/takes a knee|spikes it|fake/i.test(txt)){res('',pass?`${who} drops back`:`Handoff to ${who}`.replace(/^Handoff to (.*)$/,(m,n)=>n===E.sh(E.nm(T(w.poss),'QB'))?`${n} keeps it`:m),said);chart({b:w.ball,p:w.poss},line);await wait(y>=40?620:380);if(dead())return}
 if(pick||fum){const ret=pick?+(/returned (\d+)/.exec(txt)||[0,0])[1]:0,end=g.poss===w.poss?g.ball:100-g.ball,at=Math.max(1,Math.min(100,end+ret));segs.push({a:w.ball,b:at,p:w.poss,c:'neg'});chart({b:at,p:w.poss,on:1},line);
  F.callOut(pick?'int':'fum');SFX.roar&&SFX.roar(w.poss===0?.9:.2);res('',`${pick?'Intercepted':'Fumble'}! ${T(1-w.poss).n} ball`,txt.replace('INTERCEPTED','intercepted').replace('FUMBLES','fumbles'),'to','',T(1-w.poss).c);await wait(1700);return}
 const seg={a:w.ball,b:w.ball,p:w.poss,c:y<0?'neg':pass?'':'run'},long=y>=40;segs.push(seg);
 const talk=long?['He\'s got a step',`${pass?'He':who} is in the open field`,'Nobody\'s going to catch him','30, 20, 10...']:null;
 if(long){$('qcf').classList.add('hot');F.callOut('room');SFX.crowd&&SFX.crowd(w.poss===1?1:.4)}
 if(!inc&&!rush&&!reduce()&&y)await new Promise(R=>{const T0=(long?700+y*17:220+Math.abs(y)*16)*(fast()?.45:1),s=performance.now(),f=()=>{if(dead()||rush)return R();const q=Math.min(1,(performance.now()-s)/T0),v=y*(long?q:1-(1-q)*(1-q)),n=Math.round(v),at=w.ball+v;seg.b=at;chart({b:at,p:w.poss,on:1},line);
   const i=talk?(at>70?3:at>50?2:v>30?1:v>14?0:-1):-1;res((n>0?'+':'')+n,i<0?(pass?(y<0?'He\'s in trouble':'Caught'):'Finds a crease'):i===3&&!tdL?'Somebody finally runs him down':talk[i],'','',n<0?'neg':n>=20?'big':'');q<1?requestAnimationFrame(f):R()};f()});
 if(dead())return;seg.b=w.ball+y;chart({b:w.ball+y,p:w.poss,on:1},line);$('qcf').classList.remove('hot');
 if(tdL){res(y>=60?y:'',`Touchdown, ${T(w.poss).n}!`,txt+(y>=99?' The longest play there is.':''),'td','',col);F.callOut('td');SFX.roar&&SFX.roar(w.poss===1?1:.25);await wait(y>=60?2400:1500);return}
 const down=/Turnover on downs|SAFETY/.test(rest);res(inc?'0':(y>0?'+':'')+y,txt,rest,down?'to':'',y<0?'neg':y>=20?'big':'');
 if(/ sacked /.test(txt))F.callOut('sack');else if(w.down>=3&&y>=w.togo)F.callOut('first');else if(pass&&y>=15&&!long)F.callOut('catch');
 await wait(down?1500:y>=20?450:120)}

/* ---------- ask for the next call ---------- */
const auto=(ms,f)=>{const k=++tok;busy=true;rush=false;lock();wait(ms).then(()=>{if(k!==tok)return;busy=false;f();A().next()})};
function lock(){const c=$('call');if(c)c.classList.toggle('qbusy',busy)}
function turn(){const g=E.g,q=A();newSegs();mark();lock();
 if(!$('qcr').textContent)res('',`${T(0).n} at ${T(1).n}`,g.rtg?'You call the plays and the defense. Your coach makes the kicking calls.':'Pick a play and it runs. Pick a defense when they have the ball.');
 const go=f=>{if(busy)return;f();q.next()};
 if(!g.kick&&!g.conv&&!g.pendRet)chart({b:g.ball,p:g.poss},{ball:g.ball,poss:g.poss,togo:g.togo});
 if(g.rtg){/* you're the quarterback: the coach makes the kicking calls */
  if(E.userConv()||E.userKick()){panel('');bar();return auto(350,()=>E.step())}
  if(E.userTurn()&&g.down===4){const k=[g.q,g.clock,g.ball,g.togo].join(':');if(g.c4k!==k){g.c4k=k;g.c4=E.fourthCall()}if(g.c4!=='go'){panel(`<p class="cpu">4th and ${g.togo}. The coach sends out the ${/fg/.test(g.c4)?'field goal unit':'punt team'}.</p>`);bar();return auto(900,()=>E.doFourth(g.c4))}}}
 if(E.userConv()){panel(`<p class="cpu">Touchdown! Kick the extra point or go for two?</p><div class="qdef"><button class="go" data-x="xp">Kick it<small>${g.T[g.poss].pts} becomes ${g.T[g.poss].pts+1}</small></button><button data-x="two">Go for 2<small>One play from the 3</small></button></div>`);bar();
  return click(b=>b.dataset.x&&go(()=>E.convert(b.dataset.x==='two')))}
 /* you kick it deep by itself, unless you're behind late and might want it back */
 if(E.userKick()){const d=g.T[g.user].pts-g.T[1-g.user].pts;if(d<0&&g.q===4&&g.clock<300&&!g.ot){panel('<p class="cpu">Your kickoff. You\'re behind, so you can try to get it right back.</p><div class="qdef"><button class="go" data-x="deep">Kick deep</button><button data-x="on">Onside kick</button></div>');bar();return click(b=>b.dataset.x&&go(()=>E.kickoff(b.dataset.x==='on')))}
  panel('');bar();return auto(250,()=>E.kickoff(false))}
 if(E.userTurn())return offense(go);
 if(E.cpuScrimmage())return defense(go);
 const bk=E.blockChance();if(bk&&g.c4s!==g.c4x.k){panel(`<p class="cpu">${bk==='fg'?`They're lining up a ${117-g.ball}-yard field goal.`:'They\'re punting.'}</p><div class="qdef"><button class="go" data-x="safe">Play it safe</button><button data-x="blk">Go for the block<small>Sometimes it works, sometimes it's a flag</small></button></div>`);bar();return click(b=>b.dataset.x&&go(()=>{said='';if(b.dataset.x==='blk')E.rushKick(bk);else E.step()}))}
 panel(g.kick||g.conv||g.pendRet?'':`<p class="cpu">${g.poss===g.user?'Two-point shootout: your offense goes for two.':'They\'re deciding what to do on 4th down.'}</p>`);bar();
 auto(g.kick||g.conv||g.pendRet?250:600,()=>E.step())}
function coachD(call){const g=E.g;g.dform=g.ball>=97?'gl':COACH_D[E.persNow()]||'nickel';if(call)g.dcall=call}
const panel=h=>{const c=$('call');c.classList.remove('flipd');c.onclick=null;c.innerHTML=h};
const click=f=>{$('call').onclick=e=>{const b=e.target.closest('button');if(b&&!busy)f(b)}};
/* clock and speed buttons under the calls */
function extras(off){const g=E.g,late=!g.ot&&(g.q===2||g.q===4)&&g.clock<=300;
 return `<div class="prefs">${off&&!g.rtg&&late?`<button data-u="kneel">Kneel</button>${g.down<4?'<button data-u="spike">Spike</button>':''}`:''}${off&&!g.ot?`<button data-u="hurry" aria-pressed="${!!g.hurry}">No huddle: ${g.hurry?'on':'off'}</button>`:''}<button data-u="speed" aria-pressed="${fast()}">Speed: ${fast()?'fast':'normal'}</button></div>`}
function util(b,go){const g=E.g,u=b.dataset.u;if(!u)return false;said='';
 if(u==='kneel')go(()=>E.kneel());else if(u==='spike')go(()=>E.spike());else if(u==='hurry'){g.hurry=!g.hurry;b.setAttribute('aria-pressed',String(g.hurry));b.textContent=`No huddle: ${g.hurry?'on':'off'}`}
 else if(u==='speed'){const P=A().PREF;P.qs=fast()?1:2;A().save();b.setAttribute('aria-pressed',String(fast()));b.textContent=`Speed: ${fast()?'fast':'normal'}`}return true}
function offense(go){books();const g=E.g,q=A(),fg=117-g.ball,four=g.down===4,late=!g.ot&&(g.q===2||g.q===4)&&g.clock<=60;
 const sp=!g.rtg&&(four||late&&fg<=60||g.down===3&&fg<=45)?`<div class="sec"><div class="pb qsp">${fg<=60?`<button class="sp" data-s="fg"><span>Field goal</span><small>${fg} yards, ${Math.round(E.fgPct(fg)*100)}%</small></button>`:''}${four&&!g.ot?`<button class="sp" data-s="punt"><span>Punt</span><small>Flip the field</small></button>`:''}${four&&(fg<=60||!g.ot)?`<button class="sp" data-s="${fg<=52?'fakefg':'fakep'}"><span>Fake it</span><small>Need ${g.togo}</small></button>`:''}</div></div>`:'';
 const draw=()=>{panel(sp+q.sitTxt()+`<div class="qtabs" role="group" aria-label="Kind of play">${W.map((t,i)=>`<button data-t="${i}" aria-pressed="${i===tab}">${t[0]}</button>`).join('')}</div><div class="sec"><div class="pb${tab===4?' two':''}">${W[tab][1].map(id=>F.PLAYS.find(p=>p.id===id)).map(p=>`<button data-p="${p.id}">${q.art(p)}<span>${esc(p.n)}</span>${q.famTxt(p)}</button>`).join('')}</div></div>`+extras(true));
  click(b=>{const d=b.dataset;if(d.t!=null){tab=+d.t;return draw()}if(util(b,go))return;
   if(d.s)return go(()=>{said='';d.s==='fakefg'||d.s==='fakep'?E.fake(d.s==='fakep'?'punt':'fg'):E.doFourth(d.s)});
   if(d.p){const p=F.PLAYS.find(x=>x.id===d.p);go(()=>{said=p.n;q.coach(p)})}})};
 pickTab=d=>{tab=(tab+d+W.length)%W.length;draw();return $('call').querySelector('.pb [data-p]')};draw();bar()}
let pickTab=null,simT=-1e9;
function defense(go){coachD();const g=E.g;panel(`<p class="qpers">${A().persLine()}</p>${A().wiseTxt()}<div class="qdef">${DEF.map(d=>`<button data-d="${d[0]}" class="${g.dcall===d[0]?'on':''}">${d[1]}<small>${d[2]}</small></button>`).join('')}</div>`+extras(false));pickTab=null;
 click(b=>{if(util(b,go))return;if(b.dataset.d)go(()=>{coachD(b.dataset.d);said=`Your call: ${DEF.find(d=>d[0]===b.dataset.d)[1]}`;E.step();E.noteD(b.dataset.d)})});bar()}
/* the row under the chart: sim ahead, timeout, or go play it yourself */
function bar(){const g=E.g,off=g.poss===g.user&&!g.kick,q=A();q.acts(`<button id="${off?'qSim':'qSkip'}">${off?'Sim this drive':'Skip to my ball'}</button>${g.user!==null&&!g.ot&&g.tos[g.user]>0&&!g.kick&&!g.rtg?`<button id="aTO">Timeout · ${g.tos[g.user]}</button>`:''}<button id="qField">On the field</button>`);
 $(off?'qSim':'qSkip').onclick=()=>{const t=performance.now();if(t-simT<600)return;simT=t;sim(off)};/* a double tap on Skip must not sim your own drive too */$('qField').onclick=()=>q.set(false);
 if($('aTO'))$('aTO').onclick=()=>{if(busy)return;if(E.timeout(g.user)){SFX.whistle&&SFX.whistle();seen=g.log.length;q.render();res('',`Timeout, ${T(g.user).n}`,`${g.tos[g.user]} left`);mark();$('aTO').remove()}}}
/* sim the rest of your drive, or their whole possession */
function sim(off){const g=E.g;stop();const n0=g.log.length,h=g.half;let n=0;const mineNow=()=>E.userTurn(),stopAt=()=>g.over||(g.q===3&&!h);
 while(n++<400&&!stopAt()){if(off?!mineNow()&&!E.userConv():mineNow())break;if(g.poss!==g.user&&!g.kick&&!g.conv)coachD();E.step()}
 const L=g.log.slice(n0),big=L.filter(l=>l.kind==='td'||l.kind==='to'||l.kind==='fg'||/ punts |field goal/.test(l.text)),last=big.find(l=>/^TOUCHDOWN/.test(l.text))||big.pop();
 E.takeFlag();sync();segs=[];drv=null;said='';A().next();if(!g.over&&$('qcr'))res('',last?last.text.replace(/^[^·]*? · /,'').replace(/^TOUCHDOWN (.*)!$/,(m,a)=>'Touchdown, '+(g.T.find(t=>t.t.n.toUpperCase()===a)||{t:{n:a}}).t.n+'!'):off?'Drive over':'Your ball',`${g.T[0].t.ab} ${g.T[0].pts}, ${g.T[1].t.ab} ${g.T[1].pts}`)}
return {begin,hide,stop,sync,show,turn,hurry,sim,get busy(){return busy},tabBy:d=>pickTab&&!busy&&$('call').querySelector('.qtabs')?pickTab(d):null}
})();
