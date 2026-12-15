const ROOT=require('path').join(__dirname,'..','..')+'/';
// node harness: Road to Glory backup playing time and fill-in starts, simmed seasons
global.window=global;global.localStorage={getItem(){return null},setItem(){},removeItem(){}};global.document={};
for(const f of ['teams','world','engine','season','dynasty','awards','news'])require(ROOT+''+f+'.js');
const S=Season;let tot={apps:0,garb:0,inj:0,fill:0,won:0,games:0};
for(let k=0;k<6;k++){const id=['ala','uga','lsu','ohst','tex','ore'][k]||'ala';const t=FBS.byId[id]?id:'ala';
 const L=S.newLeague({mode:'season',follow:t,realism:2,qlen:300});
 L.rtg={name:'Test Guy',num:12,style:'pocket',stars:4,ovr:74,att:{acc:75,arm:76,spd:68,read:75},team:t,qb1:0,starter:false,trust:20,prac:{},yr:1,seen:{}};
 const q1=S.rtgQB1(L);L.rtg.qb1=q1.o;const why={};let n=0;
 while(L.s.phase==='reg'&&n++<20){S.advance(L);const r=L.rtg;if(r.last&&r.last.w===L.s.week-1){why[r.last.why]=(why[r.last.why]||0)+1}}
 const st=(L.s.stats[t]||{})['Test Guy'];
 console.log(t,'QB1',q1.o,'apps',L.rtg.apps||0,JSON.stringify(why),'trust',Math.round(L.rtg.trust),'starter',L.rtg.starter,st?`${st.cmp}/${st.att} ${st.py}y ${st.ptd}td gp${st.gp}`:'no stats');
}
