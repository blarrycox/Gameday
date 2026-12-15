const ROOT=require('path').join(__dirname,'..','..')+'/';
/* test only: the CPU offense drives against your called defense in the real field code; points per drive */
const fs=require('fs');global.window={addEventListener(){},devicePixelRatio:1};global.ResizeObserver=class{observe(){}};global.requestAnimationFrame=()=>0;global.performance={now:()=>Date.now()};global.setTimeout=(f)=>0;
const ld=s=>s.replace(/^window\.(\w+)=/m,'window.$1=global.$1=');for(const f of ['teams.js','world.js','engine.js','field.js'])eval(ld(fs.readFileSync(ROOT+''+f,'utf8')));
const F=window.Field,FB=window.FBS,N=+process.argv[2]||300,DC=process.argv[3]||'mix';
const pairs=[['lsu','uga'],['uga','lsu'],['tex','ala'],['osu','mich'],['ore','usc'],['unlv','lsu'],['lsu','unlv']];
let pts=0,res={td:0,fg:0,punt:0,to:0,downs:0},plays=0,yds=0,passA=0,comp=0,ints=0,sacks=0;
const calls=['zone','man','blitz','run','prevent'];
for(let d=0;d<N;d++){const [a,b]=pairs[d%pairs.length],A=FB.byId[a],B=FB.byId[b];let los=25,down=1,togo=10,k=0,out=null;
 while(k++<25&&!out){const dcall=DC==='mix'?calls[Math.floor(Math.random()*calls.length)]:DC;
  if(down===4){if(los>=62){if(Math.random()<Math.max(.3,.95-(117-los-17)*.012)){out='fg';pts+=3}else out='punt'}else if(togo<=2&&los>=45&&Math.random()<.5){}else{out='punt'}if(out)break}
  F.setup({los,togo:Math.min(togo,100-los),down,off:{t:A,home:true},def:{t:B,home:false},runoff:18,dcall});F.cpuRun();
  const st=F.state;let t=0;while(st.phase==='live'&&t<25){F.tick(1/60);t+=1/60}const r=st.res;if(!r){continue}plays++;
  if(st.play.k==='pass'){passA++;if(r.kind==='pass')comp++;if(r.kind==='int')ints++;if(r.kind==='sack')sacks++}
  if(r.kind==='int'||r.kind==='fumble'){out='to';break}
  const y=r.y||0;yds+=y;los+=y;if(los>=100){out='td';pts+=7;break}if(los<=0){out='to';pts-=2;break}
  if(y>=togo){down=1;togo=10}else{down++;togo-=y}}
 res[out||'downs']++}
console.log(DC,'pts/drive',(pts/N).toFixed(2),'yds/play',(yds/plays).toFixed(2),'plays/drive',(plays/N).toFixed(1),JSON.stringify(res),'cmp%',(comp/passA*100).toFixed(0),'int%',(ints/passA*100).toFixed(1),'sack%',(sacks/passA*100).toFixed(1))
