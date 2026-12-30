/* created players and schools through whole seasons. node tests/create-sim.js [seasons]   ends with "issues 0" */
const store={};global.localStorage={getItem:k=>store[k]||null,setItem:(k,v)=>{store[k]=String(v)}};
const el={addEventListener(){},classList:{add(){},remove(){}}};global.document={addEventListener(){},getElementById:()=>el};global.window={};const fs=require('fs'),D=__dirname+'/../';
const load=f=>eval(fs.readFileSync(D+f+'.js','utf8').replace(/^window\.(\w+)=/m,'window.$1=global.$1='));
for(const f of['teams','world','engine'])load(f);const HEL={};window.Field=global.Field={recolor:(id,h)=>{const o=HEL[id]||null;if(h)HEL[id]=h;else delete HEL[id];return o}};
for(const f of['season','dynasty','awards','news','book','create'])load(f);
let bad=0;const no=(...a)=>{bad++;if(bad<20)console.log('ISSUE',...a)},S=window.Season,F=window.FBS,C=window.Create,W=window.World,Y=+process.argv[2]||4,snap=()=>JSON.stringify([F.teams,W.STAD,W.RIV,HEL]);
const clean=snap(),G=['QB','QB','RB','WR','WR','OL','LB','CB','S','K','P','TE'],
 sch=[{id:'aub',n:'Frisco Tech',m:'Armadillos',ab:'FTS',c:'#0e7c86',c2:'#ff8a1f',hs:'main',ht:'second',st:'',sty:'air',p:5},{id:'nd',n:'North Pole',m:'Elves',ab:'ELF',c:'#0f5c3a',c2:'#ffffff',hs:'white',ht:'main',st:'The Workshop',sty:'power',p:1}],
 ply=G.map((g,i)=>({pid:'p'+i,fn:'Pal'+'abcdefghijkl'[i],ln:i%2?'De La Cruz':'Test',g,num:i*7,y:1+i%4,o:2+i%4,tid:i<9?'mine':i===9?'nd':'aub',sk:i%6,vis:i%2,slv:0}));
C._set({sch,ply});C.apply(sch);if(F.byId.aub.ab!=='FTS'||F.byId.nd.p!==28)no('not applied');if(W.rivalry('ala','aub').n!=='Rivalry game')no('Iron Bowl name kept');
for(const [mode,me] of[['dynasty','aub'],['season','nd']]){const L=S.newLeague({mode,follow:me,realism:2,coachName:'Me'}),all=()=>Object.values(L.ros).flat(),n0=all().length;
 if(new Set(Object.values(L.ros).map(r=>r.length)).size!==1)no('roster sizes changed');if(all().filter(p=>p.cu).length!==12)no('placed',all().filter(p=>p.cu).length);
 for(const id in L.ros){const R=L.ros[id];if(new Set(R.map(p=>p.n)).size!==R.length)no('two men with one number at',id);if(new Set(R.map(p=>p.id)).size!==R.length)no('ids')}
 for(let i=0;i<Y;i++){let n=0;while(L.s.phase!=='done'&&n++<40)S.advance(L);if(L.s.phase!=='done')no('season stuck');
  for(const id in L.ros){const N=L.ros[id].map(window.Dyn.nm);if(new Set(N).size!==N.length)no('two teammates share a name',id);if(N.some(x=>/undefined/.test(x)))no('bad name')}
  const st=L.s.stats[me],pal=Object.keys(st).filter(k=>/^Pal/.test(k));if(i===0){console.log(mode,me,F.byId[me].n,pal.map(k=>`${k} ${st[k].py||st[k].ry||st[k].recy||st[k].tk||0}`).join(', '));if(mode==='dynasty'&&!pal.length)no('no stats')}
  if(JSON.stringify(L).length>6e6)no('huge save');S.nextSeason(L)}
 const back=JSON.parse(JSON.stringify(L));C.apply([]);if(snap()!==clean)no('real schools not fully restored');C.apply(back.cs);if(F.byId.nd.n!=='North Pole')no('save did not bring the school back');C.apply(sch)}
C.apply([]);if(snap()!==clean)no('end: not restored');
const L=S.newLeague({mode:'season',follow:'lsu',made:'set'});if(L.ros.lsu.some(p=>p.cu))no('a follow-me player joined without a pick');
console.log('issues',bad);
