const ROOT=require('path').join(__dirname,'..','..')+'/';
global.window={};const fs=require('fs');
for(const f of ['teams.js','world.js','engine.js','season.js','dynasty.js','awards.js'])eval(fs.readFileSync(ROOT+''+f,'utf8'));
const S=window.Season,D=window.Dyn;Object.assign(global,{Dyn:D,Season:S,FBS:window.FBS,CFB:window.CFB,World:window.World,Awards:window.Awards});
const L=S.newLeague({mode:'season',follow:'lsu',realism:2});const q=window.FBS.teams.map(t=>D.lineup(L,t.id).QB.o).sort((a,b)=>a-b);
console.log('min',q[0],'p25',q[34],'med',q[68],'p75',q[102],'max',q.at(-1));console.log('engine default QB o',CFB.roster(window.FBS.teams[0]).QB.o)
