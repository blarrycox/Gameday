/* Quick challenges: drop into one situation late in a game and win it. A few minutes each, with your school, nothing saved
   except the hardest level you've beaten each one on (this device only, localStorage gd-ch). */
window.Chal=(()=>{
const $=id=>document.getElementById(id),esc=CFB.esc,LV=['Freshman','Varsity','All-American','Heisman'];
/* me/op = points by quarter. ball = yards from the goal line of whoever has it. d = what to expect, in one line */
const C=[
 {id:'drill',n:'Two-minute drill',d:'Down 4, no timeouts, 75 yards to go.',q:4,clock:90,me:[7,3,10,0],op:[7,7,10,0],mine:1,ball:25,tos:[0,2]},
 {id:'range',n:'Get in range',d:'Down 2. A field goal wins it.',q:4,clock:45,me:[7,7,6,0],op:[3,10,9,0],mine:1,ball:35,tos:[1,1]},
 {id:'fourth',n:'Fourth and season',d:'Fourth and 8, down 3. Go for it or kick a long one to tie.',q:4,clock:50,me:[0,14,3,7],op:[10,7,0,10],mine:1,ball:62,down:4,togo:8,tos:[1,1]},
 {id:'stand',n:'Goal line stand',d:'Up 4. They have third and goal at the 8.',q:4,clock:30,me:[7,7,3,7],op:[7,3,10,0],mine:0,ball:92,down:3,togo:8,tos:[2,2]},
 {id:'hold',n:'One more stop',d:'Up 3. Keep them out of field goal range.',q:4,clock:100,me:[10,7,3,7],op:[7,7,7,3],mine:0,ball:30,tos:[1,2]},
 {id:'backed',n:'Backed up',d:'Up 1 at your own 3, three minutes left. They have every timeout.',q:4,clock:180,me:[7,10,7,0],op:[7,7,3,6],mine:1,ball:3,tos:[1,3]},
 {id:'ot',n:'Overtime',d:'Tied after four quarters. Finish it.',ot:1,me:[7,7,3,7],op:[3,14,0,7],mine:0,ball:75,tos:[0,0]},
 {id:'back',n:'Two scores down',d:'Down 14 with five minutes left. You need two stops and two touchdowns.',q:4,clock:300,me:[7,3,0,0],op:[7,10,7,0],mine:1,ball:25,tos:[3,2]},
 {id:'upset',n:'Shock the world',d:'Tied going into the last eight minutes against a much better team.',q:4,clock:480,me:[7,0,10,0],op:[7,7,3,0],mine:1,ball:25,tos:[3,3],dog:1},
 {id:'hail',n:'Last play',d:'Down 5, 8 seconds left at their 35. One throw.',q:4,clock:8,me:[7,7,0,7],op:[10,3,7,6],mine:1,ball:65,tos:[0,1]}];
let done={};try{done=JSON.parse(localStorage.getItem('gd-ch')||'{}')||{}}catch(e){}
let me=null,diff=null;
const save=()=>{try{localStorage.setItem('gd-ch',JSON.stringify(done))}catch(e){}};
const sum=a=>a.reduce((x,y)=>x+y,0);
/* somebody about as good as you, or a lot better for the upset */
function foe(W,t,dog){const r=x=>x.o+x.d,mine=r(t),L=FBS.teams.filter(x=>x.id!==t.id).map(x=>Season.team(W,x.id)),want=mine+(dog?18:0);L.sort((a,b)=>Math.abs(r(a)-want)-Math.abs(r(b)-want));return L[Math.floor(Math.random()*(dog?5:10))]}
function start(id,quick){const c=C.find(x=>x.id===id),W=App.exWorld(),t=Season.team(W,me);
 App.startGame({A:foe(W,t,c.dog),H:t,user:1,qlen:900,diff,quick:quick===true,wx:'clear',night:1,chal:c})}
/* called by the game screen once the teams are set */
function begin(c){CFB.situation({q:c.q||4,clock:c.clock||0,ot:c.ot,poss:c.mine?1:0,ball:c.ball,down:c.down||1,togo:c.togo||10,qs:[c.op,c.me],tos:[c.tos[1],c.tos[0]],text:`${c.n}. ${c.d}`})}
function over(c,g){const won=g.T[1].pts>g.T[0].pts,b=done[c.id],up=won&&(b==null||g.diff>b);if(up){done[c.id]=g.diff;save()}return {won,up,txt:won?`Challenge beaten on ${LV[g.diff]}${up&&b!=null?`, up from ${LV[b]}`:''}.`:'Challenge failed. Give it another shot.'}}
function open(){if(me==null){me=App.homeTeam();diff=App.diff()}$('chT').innerHTML=App.teamOptions();$('chT').value=me;App.show('chal');paint()}
/* where the ball is, drawn: the drive always heads for the end zone it's trying to reach, the yellow line is the first down */
function strip(c){const at=y=>(10+(c.mine?y:100-y))/1.2,x=at(c.ball),e=at(100),f=at(Math.min(100,c.ball+(c.togo||10)));
 return `<div class="chf${c.mine?'':' op'}" aria-hidden="true"><i class="ln" style="left:${Math.min(x,e)}%;width:${Math.abs(e-x)}%"></i>${c.ball+(c.togo||10)<100?`<i class="fd" style="left:${f}%"></i>`:''}<svg viewBox="0 0 24 14" style="left:${x}%"><path d="M1 7c4-8 18-8 22 0-4 8-18 8-22 0z" fill="#8a4a1f" stroke="#fff" stroke-width="1.5"/><path d="M8 7h8M10 5v4M12 5v4M14 5v4" stroke="#fff" stroke-width="1.3"/></svg></div>`}
function paint(){const t=FBS.byId[me];$('chal').style.setProperty('--ch',t.c);for(const b of $('chD').children)b.setAttribute('aria-pressed',String(+b.dataset.v===diff));
 const n=C.filter(c=>done[c.id]!=null).length;$('chN').textContent=`${n} of ${C.length} beaten`;
 $('chL').innerHTML=C.map(c=>{const b=done[c.id];return `<div class="chc${b!=null?' ok':''}"><div class="chs"><b>${sum(c.me)}-${sum(c.op)}</b><span>${c.ot?'OT':Math.floor(c.clock/60)+':'+String(c.clock%60).padStart(2,'0')}</span></div><div class="cht"><h2>${esc(c.n)}</h2><p>${esc(c.d)}</p>${strip(c)}${b!=null?`<em>Beaten on ${LV[b]}</em>`:''}</div><div class="chb"><button class="go" data-ch="${c.id}">Play</button><button data-chq="${c.id}">Quick Call</button></div></div>`}).join('')}
$('mChal').addEventListener('click',open);
$('chT').addEventListener('change',e=>{me=e.target.value;paint()});
$('chD').addEventListener('click',e=>{const b=e.target.closest('button');if(b){diff=+b.dataset.v;paint()}});
$('chL').addEventListener('click',e=>{const b=e.target.closest('button');if(b)start(b.dataset.ch||b.dataset.chq,!!b.dataset.chq)});
return {C,open,begin,over,start,set:(t,d)=>{me=t;diff=d}};
})();
