function aimT(r){const qb=st.qb;let tx=r.x,ty=r.y;for(let i=0;i<4;i++){const d=hyp(tx-qb.x,ty-qb.y),a=arcFor(d,null,ty),T=d/a.spd+(a.lob?.12:0);tx=r.x+r.vx*T;ty=r.y+r.vy*T}
 const e=+(process.env.AIMERR||1),a=R()*Math.PI*2,m=Math.abs(norm(0,e));throwSpot(tx+Math.cos(a)*m,ty+Math.sin(a)*m)}
/* how clear the throwing lane is: closest coverage defender to the ball's path (ignoring the first fifth near the QB) */
function lane(qb,r){const T=hyp(r.x-qb.x,r.y-qb.y)/25,tx=r.x+r.vx*T,ty=r.y+r.vy*T,sx=qb.x+(tx-qb.x)*.22,sy=qb.y+(ty-qb.y)*.22,vx=tx-sx,vy=ty-sy,L2=vx*vx+vy*vy||1;let m=99;
 for(const d of st.D){if(d.role==='rush')continue;const u=clamp(((d.x-sx)*vx+(d.y-sy)*vy)/L2,0,1),k=hyp(d.x-sx-u*vx,d.y-sy-u*vy);if(k<m)m=k}return m}
function openAt(qb,r){const d0=hyp(r.x-qb.x,r.y-qb.y),A=arcFor(d0,null,r.y),T=d0/A.spd+(A.lob?.12:0),tx=clamp(r.x+r.vx*T,.5,W-.5),ty=r.y+r.vy*T;let m=99;for(const d of st.D){if(d.role==='rush')continue;const k=hyp(d.x+d.vx*T*.7-tx,d.y+d.vy*T*.7-ty)-T*1.2;if(k<m)m=k}return [m,ty-st.los]}
function aiQB(t){const qb=st.qb;if(st.play.k!=='pass'||st.ball.state!=='held'||st.ball.by!==qb||st.carrier||t<.6)return;
 let best=null,bs=-1e9,bsep=0,bl=0;for(const p of elig()){const [sep,dy]=openAt(qb,p),ln=lane(qb,p),sc=clamp(sep,-2,4)*1.3+Math.min(ln,3)*.8+clamp(dy,-2,22)*.16;if(sc>bs){bs=sc;best=p;bsep=sep+1.2;bl=ln}}
 if(!best)return;const [,pr0]=nearestD(qb.x,qb.y);if(pr0<2.2&&st.pressT==null)st.pressT=t+rand(.1,.4);const press=st.pressT!=null&&t>=st.pressT,ok=bsep>1.9&&bl>1.6;
 
 if((t>=st.qbT&&ok)||(press&&t>.9&&bsep>1.4&&bl>1.2)){aimT(best);return}
 if(t>=st.qbT+1.1||(press&&t>1.2)){const r=R();if((bsep>1.2&&bl>1)||r<.2)aimT(best);else if(r<.6&&!st.scr){st.scr=1;scramble()}else throwAway();return}}
/* CPU ball carriers cut away from the nearest tackler in front of them */
function aiSteer(p){
 if(st.hand&&st.t<st.hand.at+.55&&st.steerDefault!=null){st.steer=st.steerDefault;return}
 if((st.aiT=(st.aiT||0)-1/60)>0)return;st.aiT=.2;
 /* look 4 yards ahead in a few lanes and take the one with the most room; straight ahead wins ties */
 let best=p.x,bs=-1e9,near=99;
 for(let dx=-5;dx<=5;dx+=1.25){const lx=clamp(p.x+dx,1.5,W-1.5),ly=p.y+4;let room=9;
  for(const d of st.D){if(d.stun>0||d.engaged>st.t)continue;const k=hyp(d.x-lx,d.y-ly);if(k<room)room=k;const k2=hyp(d.x-p.x,d.y-p.y);if(k2<near)near=k2}
  const sc=room-Math.abs(dx)*.18;if(sc>bs){bs=sc;best=lx}}
 st.steer=best;
 if(near<1.6&&st.jukeCd<=0&&!st.aj){st.aj=1;if(R()<.3)juke()}else if(near>3)st.aj=0}
