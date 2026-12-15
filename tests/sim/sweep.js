const ROOT=require('path').join(__dirname,'..','..')+'/';
global.window={};const fs=require('fs');
for(const f of ['teams.js','world.js','engine.js','season.js','dynasty.js','awards.js'])eval(fs.readFileSync(ROOT+''+f,'utf8'));
const S=window.Season;Object.assign(global,{Dyn:window.Dyn,Season:S,FBS:window.FBS,CFB:window.CFB,World:window.World,Awards:window.Awards});
const L=S.newLeague({mode:'season',follow:'lsu',realism:2});let mx=[],g5=0,n=0;
for(let y=0;y<8;y++){let k=0;while(L.s.phase!=='done'&&k++<40)S.advance(L);const by={};for(const a of L.s.awards)if(a.win){by[a.win.tid]=(by[a.win.tid]||0)+1}
 const top=Object.entries(by).sort((a,b)=>b[1]-a[1])[0];const ch=L.s.champ;mx.push(`${L.year}: most ${top[0]} ${top[1]}/${L.s.awards.length}, champ ${ch} won ${by[ch]||0}, schools ${Object.keys(by).length}`);
 const h=L.s.awards[0].win;if(!(FBS.P4.includes(FBS.byId[h.tid].conf)||h.tid==='nd'))g5++;n++;S.nextSeason(L)}
console.log(mx.join('\n'));console.log('G5 heisman',g5+'/'+n)
