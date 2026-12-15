const ROOT=require('path').join(__dirname,'..','..')+'/';
/* test only (WALL=1: the returner follows the wall instead of the AI cutting): an AI returner runs kickoff and punt returns in the real field code; average gain and blocking */
const fs=require('fs');global.window={addEventListener(){},devicePixelRatio:1};global.ResizeObserver=class{observe(){}};global.requestAnimationFrame=()=>0;global.performance={now:()=>Date.now()};global.setTimeout=(f)=>0;
const ld=s=>s.replace(/^window\.(\w+)=/m,'window.$1=global.$1=');for(const f of ['teams.js','world.js','engine.js'])eval(ld(fs.readFileSync(ROOT+f,'utf8')));
eval(ld(fs.readFileSync(process.argv[3]||ROOT+'field.js','utf8')));
const F=window.Field,FB=window.FBS,N=+process.argv[2]||400;
const pairs=[['lsu','uga'],['uga','lsu'],['tex','ala'],['osu','mich'],['unlv','lsu'],['lsu','unlv']];
for(const kind of ['ko','punt']){let g=[],td=0,blk=0;
 for(let i=0;i<N;i++){const [a,b]=pairs[i%pairs.length],A=FB.byId[a],B=FB.byId[b];
  F.ret({kind,catchY:kind==='ko'?Math.round(Math.random()*6):20+Math.round(Math.random()*15),off:{t:A,home:true},def:{t:B,home:false},kr:{name:'Kick Returner',num:9}});const st=F.state;const fol=process.env.WALL==='1';st.ai=!fol;
  let t=0;while(st.phase==='live'&&t<20){if(fol)st.steer=kind==='punt'&&t<1.3?26.665+st.retDir*15:kind==='ko'?26.665:st.carrier.x;F.tick(1/60);t+=1/60}const r=st.res;if(!r)continue;g.push(r.kind==="fumble"?0:r.td?100-st.los:r.gain);if(r.td)td++;blk+=st.D.filter(d=>d.engaged>0).length}
 g.sort((x,y)=>x-y);console.log(kind,'avg gain',(g.reduce((x,y)=>x+y,0)/g.length).toFixed(1),'median',g[g.length>>1],'p90',g[Math.floor(g.length*.9)],'TD',td,'of',g.length,'blocks/return',(blk/g.length).toFixed(1))}
