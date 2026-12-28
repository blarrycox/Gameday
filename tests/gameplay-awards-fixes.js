/* late-game banners, kneeling, free plays, injured stars on the ballots, 4th-year players who may leave, Coach of the Year split.
   node tests/gameplay-awards-fixes.js [seasons]   (SRC=folder tests another copy of the game)   ends with "issues 0" */
const fs=require('fs'),path=require('path'),ROOT=process.env.SRC||path.join(__dirname,'..');global.window={};
for(const f of ['teams.js','world.js','engine.js','season.js','dynasty.js','awards.js'])eval(fs.readFileSync(path.join(ROOT,f),'utf8').replace('R=Math.random,D=','R=()=>Math.random(),D='));/* so a vote can be counted without luck */
Object.assign(global,{Dyn:window.Dyn,Season:window.Season,FBS:window.FBS,CFB:window.CFB,World:window.World,Awards:window.Awards});
const E=CFB,B=FBS.byId;let bad=0;const ck=(n,ok,x='')=>{if(!ok)bad++;console.log(ok?'ok   ':'ISSUE',n,x)};
const setup=o=>{E.newGame({...B.lsu},{...B.uga},{user:0,qlen:900});const g=E.g;Object.assign(g,{kick:false,conv:false,poss:0,ball:35,down:1,togo:10,q:1,clock:500,drive:{team:0,start:25,plays:0,q:1,clock:500,ot:0}},o);return g};
/* app.js info(): cut out of the page code and run as it is */
{const s=fs.readFileSync(path.join(ROOT,'app.js'),'utf8'),i=s.indexOf('function info(){'),body=s.slice(i,s.indexOf('\n}',i)+2);
 const info=new Function('E','backNow','PREF','cur',body+';return info')(E,()=>['RB',1],{},null);
 const at=(a,b,o)=>{const g=setup(Object.assign({q:4,clock:90},o));g.T[0].pts=a;g.T[1].pts=b;return info()};
 let r=at(20,24);ck('down 4 late: clutch',r.clutch===true&&r.trail===-4,`${r.clutch} ${r.trail}`);
 r=at(20,40);ck('down 20 late: not clutch',!r.clutch);r=at(20,24,{q:2});ck('2nd quarter: not clutch',!r.clutch)}
{const g=setup({ball:1});E.kneel();ck('kneel at your own 1 is not a safety',g.T[1].pts===0&&g.ball===1&&g.down===2,`${g.T[1].pts} ball ${g.ball}`);
 const h=setup({ball:30});E.kneel();ck('a normal kneel loses a yard',h.ball===29)}
{const src=fs.readFileSync(path.join(ROOT,'engine.js'),'utf8').replace('\nreturn {setPens','\nreturn {_ck:()=>cpuKneel(),setPens');
 let ok=src.includes('_ck:');if(ok){const w={};new Function('window','FBS',src)(Object.assign(w,{FBS}),FBS);const C=w.CFB,k=(a,b)=>{C.newGame({...B.lsu},{...B.uga},{user:null,qlen:900});Object.assign(C.g,{kick:false,poss:0,ball:30,down:1,togo:10,q:2,clock:20});C.g.T[0].pts=a;C.g.T[1].pts=b;return C._ck()};
  ck('end of the half: behind plays on, tied plays on, ahead kneels',!k(7,14)&&!k(7,7)&&k(14,7),`${k(7,14)} ${k(7,7)} ${k(14,7)}`)}else ck('could reach cpuKneel',false)}
{let h=0,n=4000,dec=0;for(let i=0;i<n;i++){const g=setup({});E.userPlay({kind:'run',y:12,secs:20,text:'x.',carrier:'A B',carrierPos:'RB',foul:'off'});const t=g.log.map(x=>x.text).join(' ');if(/declined/.test(t))dec++;if(/holding/.test(t))h++}
 ck('no holding after a declined offside',h===0&&dec===n,`${h} of ${n}`);
 h=0;for(let i=0;i<n;i++){const g=setup({});E.userPlay({kind:'run',y:12,secs:20,text:'x.',carrier:'A B',carrierPos:'RB'});if(/holding/.test(g.log.map(x=>x.text).join(' ')))h++}ck('holding still happens on ordinary plays',h>n*.02&&h<n*.05,`${h} of ${n}`)}
/* full seasons */
const N=+process.argv[2]||16;let g6=0,seen=0,miss=0,yr4=0,out4=0;const L=Season.newLeague({follow:'lsu',realism:2,mode:'dynasty'});
for(let y=0;y<N;y++){let gd=0;while(L.s.phase!=='done'&&gd++<40){Season.advance(L)}
 /* hurt the Heisman winner and count the votes again without luck: he still has to win */
 {const rn=Math.random,vote=()=>{Math.random=()=>.5;try{return Awards.season(L).find(a=>a.k==='heisman').win}finally{Math.random=rn}},x=vote(),p=L.ros[x.tid].find(p=>p.id===x.pid),was=p.inj;p.inj=3;seen++;const z=vote();if(z.pid!==x.pid||p.inj!==3){miss++;console.log('  was',JSON.stringify(x),'then',JSON.stringify(z))}p.inj=was}
 if(FBS.G6.includes(B[L.s.coy].conf))g6++;
 const ro=L.ros[L.follow],r=Dyn.atRisk(L);yr4+=r.filter(q=>q.p.y===4).length;out4+=r.filter(q=>Dyn.outOfElig(L,q.p)).length;
 Season.nextSeason(L)}
ck('a hurt star stays on the ballot',seen>0&&miss===0,`${miss} of ${seen} missing`);
ck('4th-year players can be on the "might transfer" list',yr4>0,String(yr4));ck('players out of eligibility never are',out4===0);
console.log(`Coach of the Year: Group of 6 ${g6} of ${N} (${Math.round(g6/N*100)}%, aim about 64%)`);
console.log('issues',bad);process.exit(bad?1:0);
