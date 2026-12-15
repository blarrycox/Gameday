const ROOT=require('path').join(__dirname,'..','..')+'/';
global.window={};const fs=require('fs');
for(const f of ['teams.js','world.js','engine.js','season.js','dynasty.js','awards.js'])eval(fs.readFileSync(ROOT+''+f,'utf8'));
const S=window.Season,D=window.Dyn;Object.assign(global,{Dyn:D,Season:S,FBS:window.FBS,CFB:window.CFB,World:window.World,Awards:window.Awards});
for(const tm of ['lsu','ala','ulm']){const res=[];for(let i=0;i<3;i++){const L=S.newLeague({mode:'dynasty',follow:tm,realism:2,coachName:'X'});L.manage='light';L.rc.auto=true;L.staffAuto=true;
 let k=0;while(L.s.phase==='reg'&&k++<20)S.advance(L);const cr=D.classRanks(L);{const sg=L.rc.pool.filter(r=>L.rc.signed.includes(r.id));res.push(`${sg.length}/${L.rc.slots} rank ${cr.findIndex(x=>x.id===tm)+1} stars ${(sg.reduce((a,r)=>a+r.st,0)/Math.max(1,sg.length)).toFixed(1)} top25 ${cr.slice(0,3).map(x=>x.id+":"+x.n).join(",")}`)}}
 console.log(tm,res.join(' | '))}
