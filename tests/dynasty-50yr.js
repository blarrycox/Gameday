global.window={};const fs=require('fs');
for(const f of ['teams.js','world.js','engine.js','season.js','dynasty.js','awards.js'])eval(fs.readFileSync(''+require('path').join(__dirname,'..')+'/'+f,'utf8'));
const S=window.Season,D=window.Dyn,F=window.FBS;Object.assign(global,{Dyn:D,Season:S,FBS:F,CFB:window.CFB,World:window.World,Awards:window.Awards});
const LZ=(()=>{eval(fs.readFileSync(require('path').join(__dirname,'..','lz.js'),'utf8'));return LZString})();
const L=S.newLeague({mode:'dynasty',follow:'tul',realism:2,coachName:'Fifty'});const t0=Date.now();let issues=[];
for(let y=0;y<50;y++){let g=0;while(L.s.phase!=='done'&&g++<40)S.advance(L);if(L.s.phase!=='done')issues.push('stuck');
 for(const t of F.teams){const n=L.ros[t.id].length;if(n<40||n>52)issues.push('ros '+t.ab+n)}
 if(y%10===9){const top=F.teams.map(t=>[t.ab,D.ratings(L,t.id).ovr]).sort((a,b)=>b[1]-a[1]);const pr=F.teams.map(t=>[t.ab,Math.round(S.prestige(L,t.id))]).sort((a,b)=>b[1]-a[1]);
  console.log(L.s.year,'coach at',F.byId[L.follow].ab,'top ovr',top.slice(0,3).join(' '),'median',top[69][1],'| top prestige',pr.slice(0,5).join(' '),'| hist len',L.history.length)}
 S.nextSeason(L)}
const j=JSON.stringify(L);console.log('50 yrs ms/yr',Math.round((Date.now()-t0)/50),'raw KB',Math.round(j.length/1024),'packed KB',Math.round(LZ.compressToUTF16(j).length*2/1024),'issues',issues.length,issues.slice(0,3));
console.log('career',L.coach.teams.map(id=>F.byId[id].ab).join('>'),L.coach.hist.reduce((a,h)=>a+h.w,0)+'-'+L.coach.hist.reduce((a,h)=>a+h.l,0),'trophies',L.coach.troph.length);
