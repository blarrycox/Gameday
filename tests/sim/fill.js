const ROOT=require('path').join(__dirname,'..','..')+'/';
global.window=global;global.localStorage={getItem(){return null},setItem(){},removeItem(){}};global.document={};
for(const f of ['teams','world','engine','season','dynasty','awards','news'])require(ROOT+''+f+'.js');
const S=Season,L=S.newLeague({mode:'season',follow:'lsu',realism:2,qlen:300});
L.rtg={name:'Test Guy',num:12,style:'pocket',stars:4,ovr:76,att:{acc:77,arm:78,spd:70,read:77},team:'lsu',qb1:0,starter:false,trust:30,prac:{},yr:1,seen:{}};
const q1=S.rtgQB1(L);q1.inj=2;console.log('starts while hurt',S.rtgStarts(L),'QB in team()',S.team(L,'lsu').roster.QB.name,'b',S.team(L,'lsu').roster.QB.b.name);
S.advance(L);console.log('after wk1 last',JSON.stringify(L.rtg.last),'trust',Math.round(L.rtg.trust));
Dyn.heal&&0;q1.inj=0;console.log('healed starts',S.rtgStarts(L),'QB',S.team(L,'lsu').roster.QB.name,'b',S.team(L,'lsu').roster.QB.b.name);
