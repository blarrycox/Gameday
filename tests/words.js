/* play-by-play wording: no "undefined" or "NaN" in any line, from simmed games, Quick Call plays or fumbles on the field.   node tests/words.js [games] */
const ROOT=require('path').join(__dirname,'..')+'/',fs=require('fs');
global.window={addEventListener(){},devicePixelRatio:1};global.ResizeObserver=class{observe(){}};global.requestAnimationFrame=()=>0;global.setTimeout=()=>0;
const ld=s=>s.replace(/^window\.(\w+)=/m,'window.$1=global.$1=');for(const f of ['teams.js','world.js','engine.js'])eval(ld(fs.readFileSync(ROOT+f,'utf8')));
eval(ld(fs.readFileSync(ROOT+'field.js','utf8').replace('return {famOf,','return {_loose:c=>{const d=st.D[0];d.x=c.x;d.y=c.y+1;loose(c,d)},famOf,')));
const E=window.CFB,F=window.Field,A=window.FBS.byId,ids=Object.keys(A),bad=new Set(),R=n=>Math.random()*n|0,W=/undefined|NaN|\bnull\b|\[object/;let lines=0,fum=0,ol=0;
for(let i=0;i<(+process.argv[2]||150);i++){const a=ids[R(ids.length)],h=ids[R(ids.length)];if(a===h)continue;E.newGame(A[a],A[h],{user:null,qlen:900});let k=0;while(!E.g.over&&k++<900)E.step();for(const l of E.g.log){lines++;if(W.test(l.text))bad.add(l.text)}}
for(let i=0;i<1500;i++){F.newGame();F.setup({los:15+R(80),togo:10,down:1,off:{t:A.lsu,home:true},def:{t:A.uga,home:false},runoff:18});F.setPlay(F.PLAYS.find(p=>p.id==='iz'));F.snap();const s=F.state;let t=0,did=0;
 while(s.phase==='live'&&t<20){if(!did&&s.carrier&&t>.8){did=1;F._loose(s.carrier);fum++}F.tick(1/60);t+=1/60}
 const x=(s.res&&s.res.text||'')+(s.fumNote||'');if(/a lineman/.test(x))ol++;if(W.test(x))bad.add(x)}
console.log(lines,'lines read,',fum,'fumbles,',ol,'fallen on by a lineman');for(const b of bad)console.log('BROKEN:',b);console.log('issues',bad.size);process.exit(bad.size?1:0);
