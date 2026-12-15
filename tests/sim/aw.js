const ROOT=require('path').join(__dirname,'..','..')+'/';
global.window={};const fs=require('fs');
for(const f of ['teams.js','world.js','engine.js','season.js','dynasty.js','awards.js'])eval(fs.readFileSync(ROOT+''+f,'utf8'));
const S=window.Season;Object.assign(global,{Dyn:window.Dyn,Season:S,FBS:window.FBS,CFB:window.CFB,World:window.World,Awards:window.Awards});
for(const [team,ovr] of [['ala',75],['ala',95],['ulm',75],['ulm',95]]){const won={},py=[],ptd=[],rank=[];
 for(let i=0;i<6;i++){const L=S.newLeague({mode:'season',follow:team,realism:2});L.rtg={name:'Test Hero',num:9,style:'pocket',ovr,team,starter:true,att:{},prac:{},yr:1};
  let n=0;while(L.s.phase!=='done'&&n++<40)S.advance(L);const q=L.s.stats[team]['Test Hero'];py.push(q.py);ptd.push(q.ptd);
  const all=S.leaders(L,'py',999).map(x=>x.nm);rank.push(all.indexOf('Test Hero')+1);
  for(const a of L.s.awards||[])if(a.win&&a.win.nm==='Test Hero')won[a.k]=(won[a.k]||0)+1;
  if((L.s.aa||[]).some(x=>x.nm==='Test Hero'))won.aa=(won.aa||0)+1}
 const av=a=>Math.round(a.reduce((x,y)=>x+y,0)/a.length);console.log(team,ovr,'avg yds',av(py),'TD',av(ptd),'nat pass-yds rank',rank.join(','),'awards',JSON.stringify(won))}
