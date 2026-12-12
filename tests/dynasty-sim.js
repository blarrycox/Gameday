global.window={};const fs=require('fs'),path=require('path');
for(const f of ['teams.js','world.js','engine.js','season.js','dynasty.js','awards.js'])eval(fs.readFileSync(path.join(__dirname,'..',f),'utf8'));
const S=window.Season,D=window.Dyn,F=window.FBS;Object.assign(global,{Dyn:D,Season:S,FBS:F,CFB:window.CFB,World:window.World,Awards:window.Awards});
const Y=+process.argv[2]||10,team=process.argv[3]||'lsu',bot=process.argv[4]!=='staff';/* 'staff' = no test bot, your staff recruits */
const t0=Date.now();
const L=S.newLeague({mode:'dynasty',follow:team,realism:2,coachName:'Test Coach'});
let issues=[],champs={},ovrs=[];
for(let y=0;y<Y;y++){
 const s=L.s;
 // simple recruiting AI for the test: put top fits on the board and spread hours
 let g=0;
 while(s.phase!=='done'&&g++<40){
  if(bot&&s.phase==='reg'&&L.rc){const rc=L.rc;if(rc.board.length<12){for(const r of rc.pool){if(rc.board.length>=12)break;if(!r.cm&&r.st>=3&&r.st<=4&&D.fit(L,r)>=.9)D.addBoard(L,r.id)}}
   const b=D.board(L);for(const r of b)D.setHours(L,r.id,0);for(const r of b.slice(0,5))D.setHours(L,r.id,20)}
  S.advance(L)}
 if(s.phase!=='done')issues.push('season stuck '+s.phase);
 champs[F.byId[s.champ].ab]=(champs[F.byId[s.champ].ab]||0)+1;
 for(const t of F.teams){const n=L.ros[t.id].length;if(n<40||n>52)issues.push(`roster size ${t.ab} ${n}`)}
 const r=D.ratings(L,L.follow);ovrs.push(Math.round(r.ovr));
 const signed=L.rc.signed.length,late=(L.off.signedIn||[]).filter(p=>p.late).length;
 if(y===0){const top=F.teams.map(t=>[t.ab,Math.round(D.ratings(L,t.id).ovr)]).sort((a,b)=>b[1]-a[1]);console.log('team ovr top',top.slice(0,5).join(' '),'bottom',top.slice(-3).join(' '))}
 const h=L.coach.hist.at(-1);
 console.log(s.year,F.byId[L.follow].ab,`${h.w}-${h.l}`,'rank',h.rank||'-','sec',h.sec,'signed',signed,'late',late,'lost',L.rc.lost.length,'teamOvr',Math.round(r.ovr),'heisman',(s.awards[0].win||{}).nm,F.byId[(s.awards[0].win||{}).tid]?.ab,'offers',L.off.offers.length,L.off.fired?'FIRED':'');
 if(y%3===2){const top=F.teams.map(t=>[t.ab,Math.round(D.ratings(L,t.id).ovr)]).sort((a,b)=>b[1]-a[1]);console.log('   league top',top.slice(0,4).join(' '),'median',top[69][1],'bottom',top.at(-1).join(' '))}
 S.nextSeason(L);
}
const json=JSON.stringify(L);
console.log('years',Y,'ms/yr',Math.round((Date.now()-t0)/Y),'save KB',Math.round(json.length/1024),'trophies',L.coach.troph.length,L.coach.troph.slice(0,6).map(x=>x.y+' '+x.t).join(' | '));
console.log('champs',JSON.stringify(champs));
console.log('issues',issues.length,issues.slice(0,5));
