const ROOT=require('path').join(__dirname,'..','..')+'/';
global.window={};const fs=require('fs');
for(const f of ['teams.js','world.js','engine.js','season.js','dynasty.js','awards.js'])eval(fs.readFileSync(ROOT+''+f,'utf8'));
const S=window.Season,F=window.FBS;Object.assign(global,{Dyn:window.Dyn,Season:S,FBS:F,CFB:window.CFB,World:window.World,Awards:window.Awards});
const N=+process.argv[2]||10;
for(const [team,ovr] of [['ala',80],['ala',86],['ala',92],['lsu',86],['unlv',86],['unlv',92]]){let win=0,fin=0,top10=0;
 for(let i=0;i<N;i++){const L=S.newLeague({mode:'season',follow:team,realism:2});L.rtg={name:'Test Hero',num:9,style:'pocket',ovr,team,starter:true,att:{},prac:{},yr:1};
  let n=0;while(L.s.phase!=='done'&&n++<40)S.advance(L);
  const h=(L.s.awards||[]).find(a=>a.k==='heisman');if(h){if(h.win&&h.win.nm==='Test Hero')win++;if((h.fin||[]).some(x=>x.nm==='Test Hero'))fin++}}
 console.log(team,ovr,'won',win+'/'+N,'finalist',fin+'/'+N)}
{const L=S.newLeague({mode:'season',follow:'ala',realism:2});L.rtg={name:'Test Hero',num:9,style:'pocket',ovr:92,team:'ala',starter:true,att:{},prac:{},yr:1};let n=0;while(L.s.phase!=='done'&&n++<40)S.advance(L);
const h=(L.s.awards||[]).find(a=>a.k==='heisman');console.log(JSON.stringify(h&&h.win).slice(0,300));console.log(JSON.stringify(S.leaders(L,'py',400).find(x=>x.nm==='Test Hero')));console.log(JSON.stringify(S.leaders(L,'py',3).map(x=>[x.nm,x.tid,x.py,x.ptd])))}
