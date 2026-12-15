const ROOT=require('path').join(__dirname,'..','..')+'/';
global.window=global;global.localStorage={getItem(){return null},setItem(){},removeItem(){}};global.document={};
for(const f of ['teams','world','engine','season','dynasty','awards','news'])require(ROOT+''+f+'.js');
const S=Season,L=S.newLeague({mode:'season',follow:'lsu',realism:2,qlen:300});let n=0;while(L.s.phase!=='done'&&n++<40)S.advance(L);
const pre={};for(const t of FBS.teams){const p=L.ros[t.id].filter(p=>p.g==='QB'&&!Dyn.outOfElig(L,{...p,y:p.y+1})).sort((a,b)=>b.o-a.o)[0];pre[t.id]=p?p.o:0}
S.nextSeason(L);const d=[];let beat=0;for(const t of FBS.teams){const top=L.ros[t.id].filter(p=>p.g==='QB').sort((a,b)=>b.o-a.o)[0];d.push(top.o-pre[t.id])}
d.sort((a,b)=>a-b);console.log('mean',(d.reduce((a,b)=>a+b,0)/d.length).toFixed(1),'median',d[d.length>>1],'p25',d[d.length>>2],'p75',d[(d.length*3)>>2]);
