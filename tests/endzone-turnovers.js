/* fumbles and interceptions in the end zones, on the real field code and in the sim.
   node tests/endzone-turnovers.js   (SRC=folder)   ends with "issues 0" */
const ROOT=(process.env.SRC||require('path').join(__dirname,'..'))+'/',fs=require('fs');
global.window={addEventListener(){},devicePixelRatio:1};global.ResizeObserver=class{observe(){}};global.requestAnimationFrame=()=>0;global.setTimeout=()=>0;
const ld=s=>s.replace(/^window\.(\w+)=/m,'window.$1=global.$1=');for(const f of ['teams.js','world.js','engine.js'])eval(ld(fs.readFileSync(ROOT+f,'utf8')));
let src=fs.readFileSync(ROOT+'field.js','utf8');src=src.replace('return {famOf,','return {_pick:(d,x,y)=>pick(d,x,y),_upd:dt=>looseUpd(dt),famOf,');eval(ld(src));
const E=window.CFB,F=window.Field,B=window.FBS.byId;let bad=0;const ck=(n,ok,x='')=>{if(!ok)bad++;console.log(ok?'ok   ':'ISSUE',n,ok?'':x)};
const setup=o=>{E.newGame({...B.lsu},{...B.uga},{user:0,qlen:900});const g=E.g;Object.assign(g,{kick:false,conv:false,poss:0,ball:95,down:1,togo:5,q:1,clock:500,drive:{team:0,start:25,plays:0,q:1,clock:500,ot:0}},o);return g};
let res=null;F.init({getContext:()=>null,parentElement:{getBoundingClientRect:()=>({width:0,height:0})},addEventListener(){}},{phase(p){},done(){}});
const line=los=>{setup({ball:los});F.setup({los,togo:Math.min(10,100-los),down:1,off:{t:E.off().t,home:false},def:{t:E.def().t,home:true},runoff:18},F.PLAYS.find(p=>p.k==='run'));const st=F._st();st.phase='live';st.t=3;return st};
const loose=(los,y,side)=>{const st=line(los),who=st.O.find(p=>p.pos==='RB'||p.rk==='RB')||st.O[6],ds=st.D[0];st.caught=false;st.carrier=null;
 for(const p of st.O.concat(st.D)){p.x=2;p.y=los;p.stun=0;p.fall=null}const b=side==='D'?ds:st.O.find(p=>p!==who);b.x=26;b.y=y;
 st.ball={state:'loose',x:26,y,vx:0,vy:0,h:0,vh:0,t0:0,by:null,who,forcer:ds,spin:0,rot:0};for(let i=0;i<20&&st.phase==='live';i++)F._upd(.017);return st.res};
let r=loose(95,104,'D');ck('defense falls on it in its own end zone: touchback',r&&r.newBall<=0&&/Touchback/.test(r.text),JSON.stringify(r));
let g=setup();E.userPlay(r);ck('... ball at the 20',g.poss===1&&g.ball===20,g.ball);
r=loose(95,104,'O');ck('offense falls on it there: touchdown',r&&r.kind==='run'&&r.y>=5&&/end zone/.test(r.text),JSON.stringify(r));
g=setup();E.userPlay(r);ck('... 6 points',g.T[0].pts===6&&g.conv,g.T[0].pts);
r=loose(3,-4,'D');ck("defense falls on it in the offense's end zone",r&&r.dtd===1,JSON.stringify(r));
g=setup({ball:3});E.userPlay(r);ck('... touchdown for the defense, then the try and a kickoff',g.T[1].pts>=6&&g.T[0].pts===0&&g.kick&&g.kickTo===0&&!g.conv,JSON.stringify([g.T[1].pts,g.kick,g.kickTo]));
g=setup({ball:3,poss:1});E.userPlay(r);ck('... when it is your defense you choose the try',g.T[0].pts===6&&g.conv&&g.poss===0,g.T[0].pts);
g=setup({ball:75,ot:1,otPoss:0,otFirst:0,q:4});E.userPlay({...r});ck('... in overtime it ends the game',g.over&&g.T[1].pts===6,g.over);
r=loose(3,-4,'O');ck('offense falls on it in its own end zone: still a safety',r&&!r.dtd&&r.kind==='run'&&3+r.y<=0,JSON.stringify(r));
r=loose(50,60,'D');ck('a midfield fumble is unchanged',r&&r.newBall===40&&!r.dtd,JSON.stringify(r));
let tb=0,out=0,wrong=0;for(let i=0;i<400;i++){const st=line(90),y=100.5+Math.random()*9;F._pick(st.D[0],26,y);const q=st.res,ret=+(/returned (\d+)/.exec(q.text)||[])[1];if(/Touchback/.test(q.text)){tb++;if(q.newBall!==0)wrong++}else{out++;if(q.newBall!==Math.max(1,Math.round(100-y+ret))||q.newBall<1)wrong++}}
ck('end zone picks: touchback, or where the return ends',!wrong&&tb>50&&out>20,`${tb} ${out} ${wrong}`);
g=setup();E.userPlay({kind:'int',newBall:0,secs:5,text:'x'});ck('... touchback at the 20',g.ball===20&&g.poss===1,g.ball);
/* the sim: what the log says is where the ball is */
let ti=0,tf=0,w=0;for(let i=0;i<60000;i++){const g=setup({ball:88+i%12,user:null,togo:2});const n=g.log.length;E.step();const t=g.log.slice(n).map(x=>x.text).join(' ');if(/INTERCEPTED|FUMBLES/.test(t)){const T=/Touchback/.test(t);if(T){/INTER/.test(t)?ti++:tf++;if(g.ball!==20||g.poss!==1)w++}else if(g.poss!==1||g.ball<1)w++}}
ck('sim: touchbacks go to the 20',!w&&ti>20&&tf>3,`${ti} ${tf} ${w}`);
console.log('issues',bad);process.exit(bad?1:0);
