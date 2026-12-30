/* accept or decline: whole games with random answers, checking every spot, down and score, and that both answers do what the button says.
   node tests/sim/choices.js [games]   ends with "bad 0" */
const fs=require('fs'),D=__dirname+'/../../';global.window={addEventListener(){},devicePixelRatio:1};global.ResizeObserver=class{observe(){}};global.requestAnimationFrame=()=>0;
for(const f of['teams.js','world.js','engine.js','field.js'])eval(fs.readFileSync(D+f,'utf8').replace(/^window\.(\w+)=/m,'window.$1=global.$1='));
const E=window.CFB,F=window.Field,B=window.FBS.byId,ids=F.PLAYS,c={},ex=[];let bad=0,pts=0,w=0;const N=+process.argv[2]||1000;
for(let i=0;i<N;i++){const g=E.newGame(B.lsu,B.uga,{user:1,qlen:900,diff:1});E.setAsk(true);F.newGame();let n=0;
 while((!g.over||g.pend)&&n++<900){if(g.pend){const p=g.pend;c[p.t]=(c[p.t]||0)+1;c[p.best?'best=accept':'best=decline']=(c[p.best?'best=accept':'best=decline']||0)+1;if(ex.length<14)ex.push(`${p.t} on ${p.on} | yes: ${p.yes} | no: ${p.no} | best ${p.best?'yes':'no'}`);const yes=Math.random()<.5,want=yes?p.yes:p.no,pre=g.log.length;E.answer(yes);if(g.pend)bad++;if(/ball, /.test(want)&&!want.endsWith(E.ddText())){bad++;console.log('BAD button said',want,'got',E.ddText())}}
  else if(E.userTurn()&&g.down<4)E.coachPlay(ids[Math.random()*ids.length|0],0);else E.step();
  const f=E.takeFlag();if(f)c['F '+f.t+(f.no?' declined':'')]=(c['F '+f.t+(f.no?' declined':'')]||0)+1;
  if(!g.kick&&!g.over&&(g.ball<0||g.ball>100||g.togo<0||g.down>4||g.down<1)){bad++;console.log('BAD',g.ball,g.togo,g.down)}
  for(const T of g.T){const q=T.qs.reduce((a,b)=>a+b,0);if(q!==T.pts)bad++}}
 if(n>=900)bad++;pts+=g.T[1].pts;w+=g.T[1].pts>g.T[0].pts}
for(const k in c)c[k]=+(c[k]/N).toFixed(2);console.log(c,'bad',bad,'pts',pts/N,'win',w/N);console.log(ex.join('\n'));
