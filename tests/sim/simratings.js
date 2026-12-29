/* does a rating matter in a SIMMED game? Each position group at 65, 80 and 95 (everybody else 80), computer against computer.
   node tests/sim/simratings.js [games] [src=path/to/engine.js]
   The team's offense and defense numbers are worked out from the lineup exactly like Dynasty does (Dyn.ratings). */
const ROOT=require('path').join(__dirname,'..','..')+'/',fs=require('fs');global.window={};
const N=+(process.argv[2]||2500),src=(process.argv.find(a=>a.startsWith('src='))||'').slice(4)||ROOT+'engine.js';
for(const f of [ROOT+'teams.js',ROOT+'world.js',src])eval(fs.readFileSync(f,'utf8'));
const E=window.CFB,F=window.FBS;global.FBS=F;global.CFB=E;
const G={QB:['QB'],RB:['RB','RB2'],'WR+slot':['WR1','WR2','SL'],TE:['TE'],'O-line':['OL1','OL2','OL3','OL4','OL5'],K:['K'],P:['P'],DE:['DE1','DE2'],DT:['DT1','DT2'],LB:['LB1','LB2'],'CB+nickel':['CB1','CB2','NB'],S:['S1','S2']};
const ALL=Object.values(G).flat(),avg=a=>a.reduce((x,y)=>x+y,0)/a.length;
function team(base,ks,v){const r={},o=k=>r[k].o;for(const k of ALL)r[k]={name:'P'+k+' '+base.ab+k,num:1,o:ks.includes(k)?v:80,a:'',nohurt:1};
 const off=o('QB')*.3+o('RB')*.12+avg(['WR1','WR2','SL'].map(o))*.25+o('TE')*.08+avg(G['O-line'].map(o))*.25;
 const def=avg(['DE1','DT1','DT2','DE2'].map(o))*.3+avg(G.LB.map(o))*.2+avg(G['CB+nickel'].map(o))*.3+avg(G.S.map(o))*.2;
 return {...base,o:Math.round(off),d:Math.round(def),roster:r,rosterSrc:null}}
const A=F.byId.lsu,B=F.byId.uga||F.teams.find(t=>t.id!=='lsu');
console.log('group      rating | win%  pts for/against | own cmp% yds/att sack% yds/carry | allowed cmp% yds/att sack% yds/carry');
for(const [g,ks] of Object.entries(G))for(const v of [65,80,95]){const s=[{},{}];let w=0;const add=(o,T)=>{for(const k of ['pts','cmp','att','py','sk','car','ry'])o[k]=(o[k]||0)+T[k]};
 for(let i=0;i<N;i++){const a=team(A,ks,v),b=team(B,[],80),q=E.newGame(i%2?a:b,i%2?b:a,{neutral:true});let n=0;while(!q.over&&n++<900)E.step();const me=q.T[i%2?0:1],op=q.T[i%2?1:0];add(s[0],me);add(s[1],op);w+=me.pts>op.pts?1:0}
 const f=o=>`${(100*o.cmp/o.att).toFixed(1)} ${(o.py/o.att).toFixed(2)} ${(100*o.sk/(o.att+o.sk)).toFixed(1)} ${(o.ry/o.car).toFixed(2)}`;
 console.log(g.padEnd(10),String(v).padStart(4),' |',(100*w/N).toFixed(0).padStart(3),' ',(s[0].pts/N).toFixed(1),(s[1].pts/N).toFixed(1),' |',f(s[0]),' |',f(s[1]))}
