/* league stat averages, season leaders and Heisman positions vs real college football.
   node tests/sim/realstats.js [seasons]   (season mode, every FBS team) */
const ROOT=require('path').join(__dirname,'..','..')+'/';
global.window={};const fs=require('fs');
for(const f of ['teams.js','world.js','engine.js','season.js','dynasty.js','awards.js'])eval(fs.readFileSync(ROOT+f,'utf8'));
const S=window.Season,F=window.FBS;Object.assign(global,{Dyn:window.Dyn,Season:S,FBS:F,CFB:window.CFB,World:window.World,Awards:window.Awards});
const Y=+process.argv[2]||6,L=S.newLeague({mode:'season',follow:'lsu',realism:2});
const tot={g:0},lead={},pos={},hl=[],K=['cmp','att','py','ptd','int','car','ry','rtd','sk','dint'];for(const k of K)tot[k]=0;
const LK={py:'Pass yds',ptd:'Pass TD',ry:'Rush yds',rtd:'Rush TD',recy:'Rec yds',rec:'Receptions',rtd2:'Rec TD',sk:'Sacks',dint:'INTs'};
for(let y=0;y<Y;y++){let k=0;while(L.s.phase!=='done'&&k++<40)S.advance(L);
 for(const t of Object.values(L.s.ts||{})){tot.g+=t.g;tot.pf=(tot.pf||0)+t.pf}
 const all=[];for(const [tid,st] of Object.entries(L.s.stats))for(const q of Object.values(st)){all.push(q);for(const k2 of K)tot[k2]+=q[k2]||0}
 for(const k2 in LK){const v=all.map(q=>q[k2]||0).sort((a,b)=>b-a);(lead[k2]=lead[k2]||[]).push([v[0],v[9]])}
 const h=L.s.awards.find(a=>a.k==='heisman').win;pos[h.pos]=(pos[h.pos]||0)+1;hl.push(`${L.year} ${h.pos} ${h.line}`);
 S.nextSeason(L)}
const pg=k=>(tot[k]/tot.g).toFixed(2);
console.log('per team per game: pts',pg('pf'),'cmp',pg('cmp'),'att',pg('att'),'cmp%',(100*tot.cmp/tot.att).toFixed(1),'pass yds',pg('py'),'YPA',(tot.py/tot.att).toFixed(2),'pass TD',pg('ptd'),'INT',pg('int'),'| car',pg('car'),'rush yds',pg('ry'),'YPC',(tot.ry/tot.car).toFixed(2),'rush TD',pg('rtd'),'| sacks',pg('sk'));
for(const k in LK){const a=lead[k],m=i=>Math.round(a.reduce((s,x)=>s+x[i],0)/a.length);console.log(`${LK[k].padEnd(11)} leader ${m(0)}  10th ${m(1)}`)}
console.log('Heisman by position',JSON.stringify(pos));console.log(hl.join('\n'));
