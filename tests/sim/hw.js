const ROOT=require('path').join(__dirname,'..','..')+'/';
global.window={};const fs=require('fs');
for(const f of ['teams.js','world.js','engine.js','season.js','dynasty.js','awards.js'])eval(fs.readFileSync(ROOT+''+f,'utf8'));
const S=window.Season,F=window.FBS;Object.assign(global,{Dyn:window.Dyn,Season:S,FBS:F,CFB:window.CFB,World:window.World,Awards:window.Awards});
const P4=new Set(['SEC','B10','B12','ACC']);let p4=0,n=0;const rows=[];
const L=S.newLeague({mode:'season',follow:'lsu',realism:2});
for(let y=0;y<12;y++){let k=0;while(L.s.phase!=='done'&&k++<40)S.advance(L);const h=L.s.awards.find(a=>a.k==='heisman');const w=h.win,t=F.byId[w.tid];
 const rec=L.s.rec[w.tid];n++;if(P4.has(t.conf)||w.tid==='nd')p4++;rows.push(`${L.year} ${w.nm} ${t.ab} ${t.conf} ${w.pos} ${rec.w}-${rec.l} ${w.line}`);S.nextSeason(L)}
console.log(rows.join('\n'));console.log('P4/ND winners',p4+'/'+n);console.log(Object.keys(F.confs).join(','))
