/* yearbooks: play whole seasons, then check every page. node tests/book-sim.js [seasons]   ends with "issues 0" */
global.window={};global.document={addEventListener(){}};const fs=require('fs'),D=__dirname+'/../';
for(const f of['teams','world','engine','season','dynasty','awards','news','book'])eval(fs.readFileSync(D+f+'.js','utf8').replace(/^window\.(\w+)=/m,'window.$1=global.$1='));
let bad=0;const no=(...a)=>{bad++;if(bad<20)console.log('ISSUE',...a)},S=window.Season,B=window.Book,F=window.FBS,Y=+process.argv[2]||4;
for(const [mode,team] of[['dynasty','lsu'],['season','kent']]){const L=S.newLeague({mode,follow:team,realism:2,coachName:'Test'});
 for(let i=0;i<Y;i++){let n=0;while(L.s.phase!=='done'&&n++<40)S.advance(L);const y=L.s.year,p=B.page(L,y);if(!p)no('no page',mode,y);else{
   if(p.old)no('page was rebuilt',y);if(p.me!==L.follow)no('wrong team');if(p.best.length<3)no('few plays',y,p.best.length);
   for(const b of p.best){if(!F.byId[b[1]]||b[2].length<12||/FLAG|undefined/.test(b[2])||b[3]<1)no('bad play',JSON.stringify(b))}
   const g=L.s.games.filter(g=>g.played&&(g.a===p.me||g.h===p.me)),w=g.filter(g=>S.winner(g)===p.me).length;if(p.win.length!==Math.min(4,w))no('wins',p.win.length,w);
   for(const x of p.win)if(!g.some(g=>g.wk===x[0]&&[g.as,g.hs].sort().join()===[x[2],x[3]].sort().join()))no('win not on the schedule',JSON.stringify(x));
   if(w!==p.h.me.w)no('record',w,p.h.me.w);if(i===0)console.log(mode,y,p.h.me.w+'-'+p.h.me.l,'\n '+p.best.map(b=>b[2]+(b[5]?' (TD)':'')).join('\n '),'\n ',p.win.map(x=>`${x[2]}-${x[3]} ${x[1]}${x[4]?' #'+x[4]:''} ${x[6]}`).join(' | '),'\n ',p.aa.length,'All-Americans',p.rec.length,'records')}
  S.nextSeason(L)}
 console.log(mode,'yearbooks',Math.round(JSON.stringify(L.yb).length/L.yb.length),'bytes a season,',L.yb.length,'kept');if(L.yb.length!==Y)no('kept',L.yb.length);
 const cut=JSON.parse(JSON.stringify(L));delete cut.yb;for(const h of cut.history){const p=B.page(cut,h.year);if(!p||!p.old)no('an older save has no page')}}
console.log('issues',bad);
