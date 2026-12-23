/* whole Quick Call games (even teams): mixed calls, then each defense called every down. node tests/sim/quickgame.js [seconds] [quarter length] */
const fs=require('fs'),D=__dirname+'/../../';global.window={addEventListener(){},devicePixelRatio:1};global.ResizeObserver=class{observe(){}};global.requestAnimationFrame=()=>0;global.setTimeout=()=>0;
for(const f of['teams.js','world.js','engine.js','field.js'])eval(fs.readFileSync(D+f,'utf8').replace(/^window\.(\w+)=/m,'window.$1=global.$1='));
const E=window.CFB,F=window.Field,B=window.FBS.byId,secs=+process.argv[2]||40,Q=+process.argv[3]||300,ids=F.PLAYS.map(p=>p.id),t0=Date.now(),S={};
const FM={heavy:'f43',base:'f43',spread:'nickel',empty:'dime'},DC=['zone','man','blitz','run','prevent'];
const game=(key,opt)=>{const s=S[key]=S[key]||{g:0,me:0,opp:0,pl:0,yo:0,big:0,w:0},t={...B.uga,id:'uga'},g=E.newGame(t,{...t,id:'lsu',n:'LSU',ab:'LSU'},{user:opt.sim?null:1,qlen:Q,diff:opt.diff??2,neutral:true});E.setPens(true);F.newGame();let n=0;
 while(!g.over&&n++<900){if(!opt.sim&&E.userTurn()&&g.down<4){const id=ids[Math.random()*ids.length|0];const f=F.famOf(id);F.learn(id);E.coachPlay(F.PLAYS.find(p=>p.id===id),f)}
  else{if(!opt.sim&&E.cpuScrimmage()){g.dform=FM[E.persNow()]||'nickel';g.dcall=opt.d||DC[Math.random()*5|0]}E.step()}}
 s.g++;s.me+=g.T[1].pts;s.opp+=g.T[0].pts;s.w+=g.T[1].pts>g.T[0].pts;s.pl+=g.log.length;s.yo+=g.T[0].py+g.T[0].ry;for(const l of g.log){const m=/ for (\d+) yard/.exec(l.text);if(m&&+m[1]>=80&&/ · /.test(l.text)&&!/punt|field goal/.test(l.text))s.big++}};
const R=[['simmed both sides',{sim:1}],['mixed, Freshman',{diff:0}],['mixed, Varsity',{diff:1}],['mixed, All-American',{diff:2}],['mixed, Heisman',{diff:3}],...DC.map(d=>['always '+d,{d}])];
while(Date.now()-t0<secs*1000)for(const[k,o]of R)game(k,o);
console.log('games each',S['simmed both sides'].g,'quarter',Q);for(const[k,s]of Object.entries(S))console.log(k.padEnd(22),'you',(s.me/s.g).toFixed(1),'them',(s.opp/s.g).toFixed(1),'win',(s.w/s.g*100).toFixed(0)+'%','their yards',(s.yo/s.g).toFixed(0),'lines',(s.pl/s.g).toFixed(0),'80+ every',(s.g/s.big).toFixed(1));
