/* Road to Glory: practice alone can't win the job, and a transfer lands where he belongs on the depth chart.
   Runs the real functions cut out of hub.js.   node tests/rtg-battle.js   ends with "issues 0" */
const fs=require('fs'),path=require('path'),ROOT=process.env.SRC||path.join(__dirname,'..'),s=fs.readFileSync(path.join(ROOT,'hub.js'),'utf8');
const cut=n=>{const i=s.indexOf('function '+n+'('),j=s.indexOf('\nfunction ',i+5),k=s.slice(i,j<0?undefined:j);return k.replace(/\n(\/\*|const )[\s\S]*$/,'')};
const api=new Function('env',`with(env){${['rtgOvrCalc','rtgPractice','rtgOffseason','nextQB1','rtgTransfer'].map(cut).join('\n')}
return {rtgPractice,rtgTransfer,rtgOffseason}}`);
let bad=0;const ck=(n,ok,x='')=>{if(!ok)bad++;console.log(ok?'ok   ':'ISSUE',n,x)};
const mk=(ovr,q)=>{const A={acc:ovr,arm:ovr,read:ovr,spd:ovr},L={year:2027,follow:'lsu',coach:{},s:{year:2026,week:1},seen:{},ros:{uga:q==null?[]:[{g:'QB',o:q,y:2,id:1}],lsu:[]},rtg:{name:'A B',team:'lsu',att:A,ovr,qb1:80,yr:1,starter:false,trust:20,prac:{},seasons:[]}};
 const env={L,Dyn:{outOfElig:()=>false,nm:()=>'Joe Q',yr:()=>'JR'},S:{rtgQB1:()=>({o:env.camp??80})},T:id=>({id,n:id,c:'#000'}),Store:{save(){},later(){}},render(){},setTimeout:f=>f(),moment:(k,c,t,sub,l)=>{env.last=l.join(' ')},esc:x=>x,coachOf:()=>'Coach',Math,Object,console,PRAC:{acc:['Accuracy']},rtgCard(){}};
 return {L,env,api:api(env)}};
{let m=mk(70,80),hi=0;for(let w=1;w<30;w++){m.L.s.week=w;m.api.rtgPractice('acc');m.L.rtg.att.acc=70;m.L.rtg.ovr=70;hi=Math.max(hi,m.L.rtg.trust)}ck('29 weeks of practice behind a better quarterback: 69 and still QB2',!m.L.rtg.starter&&Math.round(hi)===69,hi)}
{let m=mk(82,80),w=0;while(!m.L.rtg.starter&&w<30){m.L.s.week=++w;m.api.rtgPractice('acc')}ck('as good as the starter: practice wins it',m.L.rtg.starter,`week ${w}`)}
{let m=mk(84,80);m.api.rtgTransfer('uga');ck('better than their quarterback: QB1',m.L.rtg.starter&&m.L.rtg.trust===100&&/QB1/.test(m.env.last),m.env.last);m.env.camp=86;m.api.rtgOffseason();ck('... and still QB1 next season',m.L.rtg.starter)}
{let m=mk(80,80);m.api.rtgTransfer('uga');ck('equal: QB1',m.L.rtg.starter)}
{let m=mk(75,null);m.api.rtgTransfer('uga');ck('nobody there: QB1',m.L.rtg.starter)}
{let m=mk(79,80);m.api.rtgTransfer('uga');ck('a point behind: QB2, close',!m.L.rtg.starter&&m.L.rtg.trust===62&&m.L.rtg.qb1===80&&/QB2/.test(m.env.last),m.L.rtg.trust)}
{let m=mk(65,85);m.api.rtgTransfer('uga');const t=m.L.rtg.trust;m.env.camp=90;m.api.rtgOffseason();ck('far behind: a long way to go, and it holds next season',t===10&&m.L.rtg.trust===10&&!m.L.rtg.starter&&!('xf' in m.L.rtg),`${t} ${m.L.rtg.trust}`)}
console.log('issues',bad);process.exit(bad?1:0);
