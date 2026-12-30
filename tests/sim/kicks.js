/* Kicks you play: how often a well-played kick is good next to the sim's own chance, what wind and bad timing cost, punts, and blocks.
   node tests/sim/kicks.js   ends with "issues 0" */
const fs=require('fs'),D=__dirname+'/../../';global.window={addEventListener(){}};global.document={};const ld=f=>eval(fs.readFileSync(D+f,'utf8').replace(/^window\.(\w+)=/m,'window.$1=global.$1='));
for(const f of['teams.js','world.js','engine.js'])ld(f);window.Field={};ld('kick.js');const K=window.Kick,R=Math.random,n1=()=>Math.sqrt(-2*Math.log(1-R()))*Math.cos(6.2832*R()),N=30000;let bad=0;const ck=(n,v,a,b)=>{const ok=v>=a&&v<=b;if(!ok)bad++;console.log(ok?'ok   ':'ISSUE',n.padEnd(46),v.toFixed(1),`(${a} to ${b})`)};
const pct=d=>Math.min(.99,Math.max(.2,1.06-(d-17)*.0125)),fg=(d,mph,o)=>{let m=0,b=0;for(let i=0;i<N;i++){const w={mph,dir:R()<.5?-1:1},n=K.need(d),t=o.t+n1()*o.s,p=t<1?t:Math.max(.25,1-(t-1)*.55),r=K.fgResult({dist:d,pct:pct(d)+.05,wind:w},(o.lean?-K.drift(w,d):0)+n1()*o.a,p,Math.max(0,t-1));m+=!!r.made;b+=!!r.block}return [m/N*100,b/N*100]};
const good={t:.98,s:.05,a:.5,lean:1},lazy={t:.98,s:.05,a:.5},wild={t:.85,s:.2,a:1.5,lean:1};
for(const d of[25,35,45,55]){const p=pct(d)*100;ck(`${d} yards, played well (sim says ${p.toFixed(0)}%)`,fg(d,0,good)[0],p-7,p+8);ck(`${d} yards, sloppy`,fg(d,0,wild)[0],p-55,p+2)}
ck('45 yards, 14 mph, leaning into it',fg(45,14,good)[0],62,78);ck('45 yards, 14 mph, aimed down the middle',fg(45,14,lazy)[0],5,48);ck('blocked, normal time',fg(35,0,good)[1],.5,4);ck('blocked, waited .6 s too long',fg(35,0,{t:1.6,s:.01,a:0})[1],25,60);
let s=0,oob=0,tb=0;for(let i=0;i<N;i++){const r=K.puntResult({max:54,wind:{mph:0,dir:1}},0,.95+n1()*.04,0);s+=r.block?0:r.dist}ck('punt, straight and full',s/N,48,54);
s=0;let c=0;for(let i=0;i<N;i++){const r=K.puntResult({max:54,wind:{mph:0,dir:1}},44,.62+n1()*.04,0);if(!r.block&&r.oob)oob++}ck('soft punt at the corner goes out of bounds %',oob/N*100,85,100);
for(const [r,a,b] of[[.15,40,44],[.33,15,21],[.6,1,5]])ck(`block chance, off the ball in ${r} s`,K.jump(r)*100,a,b);
const E=window.CFB,B=window.FBS.byId;let blk=0,k=0,p2=0;for(let i=0;i<600;i++){const g=E.newGame(B.lsu,B.uga,{});let n=0;while(!g.over&&n++<900)E.step();for(const l of g.log){if(/field goal/.test(l.text)){k++;if(/BLOCKED/.test(l.text))blk++}if(/ punts? .*BLOCKED/.test(l.text))p2++}}
ck('sim: field goals blocked %',blk/k*100,.8,5);ck('sim: punts blocked per 100 games',p2/6,0.5,12);console.log('issues',bad);
