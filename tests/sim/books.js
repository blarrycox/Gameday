/* playbooks. node tests/sim/books.js [seconds] [engine|field|all]
   engine: every style against balanced at even ratings in simmed games (win %, points, pass share, yards)
   field:  the computer running each style on the real field, and a test player running the option plays */
const fs=require('fs'),D=__dirname+'/../../';global.window={addEventListener(){},devicePixelRatio:1};global.ResizeObserver=class{observe(){}};global.requestAnimationFrame=()=>0;global.setTimeout=()=>0;
for(const f of['teams.js','world.js','engine.js','field.js'])eval(fs.readFileSync(D+f,'utf8').replace(/^window\.(\w+)=/m,'window.$1=global.$1='));
const E=window.CFB,F=window.Field,secs=+process.argv[2]||30,what=process.argv[3]||'all',R=Math.random,S=Object.keys(F.BOOKS),LEAN={air:.1,spread:.04,bal:0,power:-.1,option:-.26};
const ros=()=>{const r={};let i=0;for(const k of ['QB','RB','RB2','WR1','WR2','SL','TE','OL1','OL2','OL3','OL4','OL5','K','P','DE1','DE2','DT1','DT2','LB1','LB2','CB1','CB2','NB','S1','S2'])r[k]={name:'P'+k+' X'+k,num:++i,o:80,a:['Pocket passer','Dual threat','Field general'][R()*3|0],nohurt:1};return r};
const tm=(id,sty)=>({...window.FBS.byId[id],o:80,d:80,roster:ros(),sty,lean:LEAN[sty]});
if(what!=='field'){const t0=Date.now(),X={};while(Date.now()-t0<secs*500)for(const s of S){const x=X[s]=X[s]||{n:0,w:0,p:0,q:0,att:0,car:0,py:0,ry:0,oa:0,to:0,qr:0},i=x.n%2,a=tm('lsu',s),b=tm('uga','bal'),g=E.newGame(i?a:b,i?b:a,{neutral:true});let n=0;while(!g.over&&n++<900)E.step();
  const me=g.T[i?0:1],op=g.T[i?1:0];x.n++;x.w+=me.pts>op.pts;x.p+=me.pts;x.q+=op.pts;for(const k of['att','car','py','ry'])x[k]+=me[k]||0}
 console.log('SIMMED vs balanced, even ratings');for(const s of S){const x=X[s],f=k=>(x[k]/x.n).toFixed(1);console.log(s.padEnd(8),'games',x.n,'win',(100*x.w/x.n).toFixed(1)+'%','pts',f('p'),'allowed',f('q'),'pass share',(100*x.att/(x.att+x.car)).toFixed(0)+'%','pass yds',f('py'),'rush yds',f('ry'),'yds/car',(x.ry/x.car).toFixed(2))}}
if(what!=='engine'){
 const run=(info,go)=>{F.setup(info);go();const s=F.state;let t=0;while(s.phase==='live'&&t<25){hook&&hook(s);F.tick(1/60);t+=1/60}return s};let hook=null;
 const sec=secs*(what==='all'?500:1000)/(S.length+4);
 console.log('FIELD, computer offense');for(const s of S){const t0=Date.now();let pts=0,dr=0,pl=0,pa=0,car=0,ry=0,pitch=0,opt=0,oy=0,fum=0;while(Date.now()-t0<sec){let los=25,down=1,togo=10,k=0;dr++;while(k++<30){if(down===4){if(los>=62)pts+=3*.75;break}
   const st=run({los,togo:Math.min(togo,100-los),down,off:{t:tm('lsu',s),home:true},def:{t:tm('uga','bal'),home:false},runoff:18,dcall:['zone','man','blitz','run','prevent'][R()*4.4|0]},()=>F.cpuRun()),r=st.res;if(!r)continue;pl++;if(st.play.k==='pass')pa++;else{car++;ry+=r.y||0}if(st.play.opt){opt++;oy+=r.y||0;if(st.pitched)pitch++}
   if(r.kind==='int'||r.kind==='fumble'){fum++;break}const y=r.y||0;los+=y;if(los>=100){pts+=7;break}if(los<=0){pts-=2;break}if(y>=togo){down=1;togo=10}else{down++;togo-=y}}}
  console.log(s.padEnd(8),'drives',dr,'pts/drive',(pts/dr).toFixed(2),'pass share',(100*pa/pl).toFixed(0)+'%','yds/run',(ry/car).toFixed(2),opt?`option ${(oy/opt).toFixed(2)} pitched ${(100*pitch/opt).toFixed(0)}%`:'')}
 console.log('FIELD, test player (All-American)');for(const [id,mode] of [['iz',''],['oz',''],['keep',''],['iso',''],['triple','keep'],['triple','read'],['speed','keep'],['speed','read']]){const t0=Date.now();let n=0,y=0,neg=0,big=0,td=0;F.setDiff&&F.setDiff(2);
  hook=st=>{const c=st.carrier;if(!c)return;if(mode==='read'&&F.canPitch()){let k=9;for(const d of st.D)if(!(d.engaged>st.t)&&!(d.stun>0))k=Math.min(k,Math.hypot(d.x-c.x,d.y-c.y));if(k<(+process.env.PK||2.8))return F.pitch()}
   if(st.hand&&st.t<st.hand.at+.45&&st.steerDefault!=null)return;if(((st._k=(st._k||0)+1)%8))return;let best=c.x,bs=-1e9;for(let dx=-5;dx<=5;dx+=1.25){const lx=Math.max(1.5,Math.min(51.8,c.x+dx)),ly=c.y+4;let room=9;for(const d of st.D)if(!(d.stun>0)&&!(d.engaged>st.t))room=Math.min(room,Math.hypot(d.x-lx,d.y-ly));const sc=room-Math.abs(dx)*.18;if(sc>bs){bs=sc;best=lx}}st.steer=best};
  while(Date.now()-t0<sec*.5){if(n%30===0)F.newGame();const st=run({los:30,togo:10,down:1,off:{t:tm('lsu','bal'),home:true},def:{t:tm('uga','bal'),home:false},runoff:18},()=>{F.setPlay(F.PLAYS.find(p=>p.id===id));F.snap()}),r=st.res;if(!r)continue;n++;y+=r.y||0;neg+=(r.y||0)<=0;big+=(r.y||0)>=10}
  console.log((id+' '+mode).padEnd(12),n,'plays',(y/n).toFixed(2),'yds','0 or less',(100*neg/n).toFixed(0)+'%','10+',(100*big/n).toFixed(0)+'%')}}
