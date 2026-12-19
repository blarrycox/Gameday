const ROOT=require('path').join(__dirname,'..','..')+'/';
/* test only: a stand-in player runs your offense in the real field code */
const fs=require('fs');global.window={addEventListener(){},devicePixelRatio:1};global.ResizeObserver=class{observe(){}};global.requestAnimationFrame=()=>0;global.performance={now:()=>Date.now()};
const ld=s=>s.replace(/^window\.(\w+)=/m,'window.$1=global.$1=');for(const f of ['teams.js','world.js','engine.js'])eval(ld(fs.readFileSync(ROOT+''+f,'utf8')));
let src=fs.readFileSync(process.argv[3]||ROOT+'field.js','utf8');const ai=fs.readFileSync(process.env.AIF||require('path').join(__dirname,'ai_aim.js'),'utf8');
src=src.replace("/* ---------- loop + draw ---------- */",ai+"\n/* ---------- loop + draw ---------- */")
 .replace("    if(pl.pa&&t<.55)moveTo(p,MID-1.2,L-5.2,3,dt);else moveTo(p,MID,L-7.2,4.5,dt);\n   }","    if(pl.pa&&t<.55)moveTo(p,MID-1.2,L-5.2,3,dt);else moveTo(p,MID,L-7.2,4.5,dt);\n    if(st.ai)aiQB(t);\n   }")
 .replace("function runCarrier(p,dt){\n","function runCarrier(p,dt){\n if(st.ai)aiSteer(p);\n");
if(!/if\(st\.ai\)aiQB/.test(src)||!/if\(st\.ai\)aiSteer/.test(src))throw 'inject failed';
src=src.replace("'BROKEN TACKLE',t:.8,T:.8,k:'good',team:oT,mini:1};","'BROKEN TACKLE',t:.8,T:.8,k:'good',team:oT,mini:1};global.BRK=(global.BRK||0)+1;").replace("return finishRun(c,'tackle',d);","global.TKL=(global.TKL||0)+1;return finishRun(c,'tackle',d);");eval(ld(src));
const F=window.Field,FB=window.FBS,N=+process.argv[2]||600;const K={};let ad=0,ar=0,n=0,rt=[],td=0,big=0;
const pairs=[['lsu','uga'],['uga','lsu'],['tex','ala'],['osu','mich'],['ore','usc']];
for(let i=0;i<N;i++){const [a,b]=pairs[i%pairs.length];const A=FB.byId[a],B=FB.byId[b];const down=1+Math.floor(Math.random()*3),togo=down===1?10:1+Math.floor(Math.random()*10);
 F.setup({los:35,togo,down,off:{t:A,home:true},def:{t:B,home:false},runoff:18});F.state.ai=true;
 const pass=Math.random()<(togo<=2?.3:down===3&&togo>=6?.82:.55);const pool=F.PLAYS.filter(p=>pass?p.k==='pass':p.k==='run');const pl=pool[Math.floor(Math.random()*pool.length)];F.setPlay(pl);F.snap();F.state.qbT=2+Math.random()*.6;
 const st=F.state;let t=0;while(st.phase==='live'&&t<20){F.tick(1/60);t+=1/60}const r=st.res;if(!r)continue;K[r.kind]=(K[r.kind]||0)+1;
 if(r.kind==="pass"){(global.RAC=global.RAC||[]).push(Math.round(r.y-(st.catchY-35)));n++;ad+=st.catchY-35;ar+=r.y-(st.catchY-35)}if(r.kind==='run')rt.push(r.y);if((r.y||0)+35>=100)td++;if((r.y||0)>=20)big++}
const av=a=>(a.reduce((x,y)=>x+y,0)/a.length).toFixed(1),att=(K.pass||0)+(K.inc||0)+(K.int||0);
console.log('catch depth',(ad/n).toFixed(1),'after catch',(ar/n).toFixed(1),'per completion',((ad+ar)/n).toFixed(1),'| runs',av(rt),'| cmp%',(K.pass/att*100).toFixed(0),'int%',((K.int||0)/att*100).toFixed(1),'sack%',((K.sack||0)/(att+(K.sack||0))*100).toFixed(1),'| 20+ plays',big,'TD',td,'of',N);
const a=RAC.sort((x,y)=>x-y);console.log("RAC median",a[a.length>>1],"p75",a[Math.floor(a.length*.75)],"p90",a[Math.floor(a.length*.9)],"20+",a.filter(x=>x>=20).length,"/",a.length)

console.log('tackles',global.TKL,'broken',global.BRK)
