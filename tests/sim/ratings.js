/* test only: does a player's rating matter? Plays the same matchup with one position group at 65, 80 and 95 (everybody else as they are) and prints what changes.
   node tests/sim/ratings.js [plays]   (default 1500; about a minute) */
const {spawnSync}=require('child_process'),os=require('os'),path=require('path'),N=process.argv[2]||'1500',jobs=Math.max(1,os.cpus().length-1);
const G=[['QB','pass','qb=mid',['o:QB'],'completion %|yards per attempt|interception %'],
 ['Receivers','pass','qb=mid',['o:WR1','o:WR2','o:SL','o:TE'],'completion %|yards per attempt|broken up'],
 ['Corners','pass','qb=mid',['d:CB1','d:CB2','d:NB'],'completion %|yards per attempt|broken up'],
 ['Pass blocking','pass','qb=slow',['o:OL1','o:OL2','o:OL3','o:OL4','o:OL5'],'sacks per|pressure per|completion %'],
 ['One pass rusher','pass','qb=slow',['d:DE1'],'sacks per|pressure per|completion %'],
 ['Running back','run','rb=plain',['o:RB'],'yards per carry|10\\+|broken tackles'],
 ['Run blocking','run','rb=plain',['o:OL1','o:OL2','o:OL3','o:OL4','o:OL5'],'yards per carry|0 or less|10\\+'],
 ['Tackles (DT)','run','rb=plain',['d:DT1','d:DT2'],'yards per carry|0 or less|10\\+'],
 ['LB and S','run','rb=plain',['d:LB1','d:LB2','d:S1','d:S2'],'yards per carry|10\\+|broken tackles']];
for(const [name,mode,how,who,rows] of G){const T={};for(const v of [65,80,95]){const r=spawnSync(process.execPath,[path.join(__dirname,'realplay.js'),N,mode,how,'jobs='+jobs,...who.map(w=>w+'='+v)],{encoding:'utf8'});
  for(const l of r.stdout.split('\n')){const k=l.slice(0,30).trim();if(new RegExp('^('+rows+')').test(k))(T[k]=T[k]||[]).push(l.trim().split(/\s+/).pop())}}
 console.log(name.padEnd(17)+Object.entries(T).map(([k,v])=>k+' '+v.join(' / ')).join('   '))}
