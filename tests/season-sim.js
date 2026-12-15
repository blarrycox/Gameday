global.window={};const fs=require('fs'),path=require('path');
for(const f of ['teams.js','world.js','engine.js','season.js','dynasty.js','awards.js'])eval(fs.readFileSync(path.join(__dirname,'..',f),'utf8'));
const S=window.Season,F=window.FBS;Object.assign(global,{Dyn:window.Dyn,Season:S,FBS:F,CFB:window.CFB,World:window.World,Awards:window.Awards});
console.log('teams',F.teams.length);
const N=+process.argv[2]||30,lvl=+process.argv[3]||2;
let champs={},playoffConf={},g6in=0,ndIn=0,t0=Date.now(),issues=[],sizes=[],rutgers=0,bowls=0,undefeated=0;
const L=S.newLeague({follow:'lsu',realism:lvl});
for(let y=0;y<N;y++){
 const s=L.s;
 // check schedule: every team 11-12 games, no dup, no self
 const cnt={};for(const g of s.games){cnt[g.a]=(cnt[g.a]||0)+1;cnt[g.h]=(cnt[g.h]||0)+1;if(g.a===g.h)issues.push('self game')}
 for(const t of F.teams)if(!(cnt[t.id]>=11&&cnt[t.id]<=(t.id==='haw'?13:12)))issues.push('games '+t.id+' '+cnt[t.id]);
 let guard=0;while(s.phase!=='done'&&guard++<40)S.advance(L);
 if(s.phase!=='done')issues.push('season did not finish '+s.phase);
 champs[s.champ]=(champs[s.champ]||0)+1;
 for(const id of s.cfp.seeds){const c=F.byId[id].conf;playoffConf[c]=(playoffConf[c]||0)+1;if(F.G6.includes(c))g6in++;if(id==='nd')ndIn++}
 if(s.cfp.seeds.length!==12)issues.push('cfp size '+s.cfp.seeds.length);
 if(new Set(s.cfp.seeds).size!==12)issues.push('cfp dup');
 for(const c of F.P4)if(!s.cfp.seeds.includes(s.champs[c]))issues.push('missing P4 champ '+c);
 if(s.polls[s.polls.length-2].indexOf('rutg')===0)rutgers++;
 bowls+=s.games.filter(g=>g.type==='bowl').length;
 undefeated+=F.teams.filter(t=>s.rec[t.id].l===0).length;
 if(s.games.some(g=>!g.played))issues.push('unplayed game');
 sizes.push(JSON.stringify(L).length);
 S.nextSeason(L);
}
const top=Object.entries(champs).sort((a,b)=>b[1]-a[1]);
console.log('seasons',N,'realism',S.REALISM[lvl-1].n,'ms/season',Math.round((Date.now()-t0)/N));
console.log('champions',top.map(([k,v])=>`${F.byId[k].ab}:${v}(${F.byId[k].p})`).join(' '));
console.log('playoff spots by conf',JSON.stringify(playoffConf),'G6/yr',(g6in/N).toFixed(2),'ND in',ndIn);
console.log('avg bowls',(bowls/N).toFixed(1),'unbeaten/yr',(undefeated/N).toFixed(2),'save KB',Math.round(sizes.at(-1)/1024),'history',L.history.length);
console.log('issues',issues.length,issues.slice(0,8));
// upset rates by strength gap (one more season)
{const L2=S.newLeague({follow:'lsu',realism:lvl});const b={};for(let y=0;y<10;y++){const s=L2.s;let gd=0;while(s.phase!=='done'&&gd++<40)S.advance(L2);
 for(const g of s.games){const d=s.R[g.h].str-s.R[g.a].str+(g.neutral?0:3),fav=d>=0?g.h:g.a,gap=Math.min(40,Math.floor(Math.abs(d)/10)*10);b[gap]=b[gap]||[0,0];b[gap][0]++;if(S.winner(g)===fav)b[gap][1]++}
 S.nextSeason(L2)}
console.log('favorite win % by strength gap',Object.entries(b).map(([k,[n,w]])=>`${k}+:${Math.round(w/n*100)}% (${n})`).join('  '))}
{const L3=S.newLeague({follow:'lsu',realism:2});for(let y=0;y<25;y++){let gd=0;while(L3.s.phase!=='done'&&gd++<40)S.advance(L3);S.nextSeason(L3)}
 const moves=F.teams.map(t=>[t.ab,t.p,Math.round(L3.pres[t.id])]).sort((a,b)=>(b[2]-b[1])-(a[2]-a[1]));
 console.log('25-yr prestige risers',moves.slice(0,6).map(m=>m.join(':')).join(' '),'| fallers',moves.slice(-6).map(m=>m.join(':')).join(' '));
 const top=F.teams.map(t=>[t.ab,Math.round(L3.pres[t.id])]).sort((a,b)=>b[1]-a[1]).slice(0,10);console.log('top prestige after 25 yrs',top.map(m=>m.join(':')).join(' '))}
