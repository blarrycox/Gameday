/* 3D players: one smooth body built in code (no model files), posed by a small skeleton and drawn by the graphics chip.
   field.js says where each player is and what he's doing; this file turns that into joints, light and shadows.
   Drawing only: nothing here can change a play. Phones without WebGL2 keep the drawn players in field.js.
   Units: the body is about 2.6 tall. x = his right, y = the way he faces, z = up */
window.Body=(()=>{
const PI=Math.PI,sin=Math.sin,cos=Math.cos,mn=Math.min,mx=Math.max,cl=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,k)=>a+(b-a)*k;
const EL=.62;/* how far above eye level the camera sits for the bodies, in radians: low enough to see faces and numbers */
const J={waist:1.42,neck:2.17,sx:.42,sz:2.0,elb:1.54,hx:.15,hz:1.27,knee:.7,ank:.13};
/* bones: 0 hips 1 chest 2 head 3/4 left arm 5/6 right arm 7-9 left leg 10-12 right leg 13 ball */
const NB=14;
/* ---- the mesh ---- */
function mesh(){
 const V=[],F=[];/* V: [x,y,z,b0,b1,w] F: [a,b,c,mat] */
 const loft=(R,n,ax)=>{const rows=R.map(r=>{const row=[];for(let i=0;i<n;i++){const a=i/n*PI*2,e=2/(r.e||2),c=cos(a),s=sin(a),u=Math.sign(c)*Math.pow(Math.abs(c),e),v=Math.sign(s)*Math.pow(Math.abs(s),e);
   const P=ax==='y'?[(r.x||0)+u*r.rx,r.t,(r.z||0)+v*r.ry]:[(r.x||0)+u*r.rx,(r.y||0)+v*r.ry,r.t];if(r.f)r.f(P);
   row.push(V.push([...P,...r.b])-1)}return row});
  const flip=ax==='y'?1:0,face=(a,b,c,m)=>F.push(flip?[a,c,b,m]:[a,b,c,m]);
  for(let k=0;k<rows.length-1;k++){const up=R[k+1].t>R[k].t;for(let i=0;i<n;i++){const j=(i+1)%n,a=rows[k][i],b=rows[k][j],c=rows[k+1][j],d=rows[k+1][i],m=R[k].m;up?(face(a,b,c,m),face(a,c,d,m)):(face(a,c,b,m),face(a,d,c,m))}}
  const cap=(r,row,end)=>{const c=V.push([r.x||0,ax==='y'?r.t:(r.y||0),ax==='y'?(r.z||0):r.t,...r.b])-1,up=(R[1].t>R[0].t)===end;for(let i=0;i<n;i++){const j=(i+1)%n;up?face(c,row[i],row[j],r.m):face(c,row[j],row[i],r.m)}};
  cap(R[0],rows[0],false);cap({...R[R.length-1],m:R[R.length-2].m},rows[rows.length-1],true)};
 const H=[0,0,0],C=[1,1,0],HC=k=>[0,1,k];
 /* hips and trunk: narrow waist, deep chest, shoulder pads that sit wide and square */
 loft([{t:1.08,rx:.13,ry:.11,m:1,b:H},{t:1.14,rx:.24,ry:.185,m:1,b:H},{t:1.24,rx:.275,ry:.21,y:-.015,m:1,b:H},{t:1.35,rx:.262,ry:.19,m:1,b:H},{t:1.42,rx:.25,ry:.178,m:10,b:HC(.35)},{t:1.455,rx:.255,ry:.182,m:0,b:HC(.5)},
  {t:1.56,rx:.28,ry:.195,m:0,b:HC(.85)},{t:1.7,rx:.335,ry:.225,m:0,b:C},{t:1.83,rx:.39,ry:.25,m:0,b:C,e:2.3},{t:1.93,rx:.455,ry:.262,m:0,b:C,e:2.6},{t:2.02,rx:.475,ry:.25,m:0,b:C,e:2.6},{t:2.09,rx:.43,ry:.215,m:0,b:C,e:2.4},{t:2.145,rx:.27,ry:.16,m:0,b:C},{t:2.17,rx:.15,ry:.13,m:2,b:C},{t:2.28,rx:.11,ry:.11,m:2,b:[1,2,.7]}],20);
 for(const [s,U,L,TH,SH,FT] of [[-1,3,4,7,8,9],[1,5,6,10,11,12]]){
  const x=s*J.sx,cu=[1,U,.55],u=[U,U,0],f=[L,L,0];
  /* pad cap over the shoulder, sleeve, arm, glove */
  loft([{t:2.14,x:s*.4,rx:.06,ry:.08,m:0,b:[1,U,.2]},{t:2.1,x:s*.42,rx:.14,ry:.16,m:0,b:[1,U,.25]},{t:2.02,x:s*.45,rx:.165,ry:.185,m:0,b:[1,U,.4]},{t:1.92,x:s*.45,rx:.155,ry:.175,m:0,b:[1,U,.6]},{t:1.84,x:s*.44,rx:.125,ry:.145,m:0,b:u},{t:1.72,x:s*.43,rx:.115,ry:.13,m:0,b:u},{t:1.7,x:s*.43,rx:.09,ry:.1,m:0,b:u}],12);
  loft([{t:1.78,x,rx:.085,ry:.1,m:9,b:u},{t:1.68,x,rx:.092,ry:.105,m:9,b:u},{t:1.6,x,rx:.08,ry:.088,m:9,b:[U,L,.15]},{t:1.54,x,rx:.074,ry:.08,m:9,b:[U,L,.5]},{t:1.46,x,rx:.084,ry:.084,m:9,b:[U,L,.9]},{t:1.38,x,rx:.082,ry:.08,m:9,b:f},{t:1.2,x,rx:.056,ry:.052,m:9,b:f},{t:1.16,x,rx:.056,ry:.058,m:7,b:f},{t:1.1,x,rx:.056,ry:.078,m:7,b:f},{t:1.02,x,rx:.05,ry:.08,m:7,b:f},{t:.95,x,rx:.032,ry:.055,m:7,b:f}],10);
  /* thigh, knee, calf, cleat */
  const hx=s*J.hx,t=[TH,TH,0],h=[SH,SH,0];
  loft([{t:1.33,x:hx,rx:.1,ry:.13,m:1,b:[0,TH,.35]},{t:1.24,x:s*.16,rx:.15,ry:.19,m:1,b:[0,TH,.6]},{t:1.12,x:s*.155,rx:.155,ry:.19,m:1,b:t},{t:.98,x:hx,rx:.14,ry:.168,m:1,b:t},{t:.84,x:hx,rx:.112,ry:.13,y:.01,m:1,b:t},{t:.75,x:hx,rx:.1,ry:.115,y:.015,m:1,b:[TH,SH,.25]},{t:.7,x:hx,rx:.098,ry:.116,y:.02,m:1,b:[TH,SH,.5]},{t:.63,x:hx,rx:.09,ry:.102,y:.012,m:1,b:[TH,SH,.85]},{t:.575,x:hx,rx:.09,ry:.1,m:5,b:h},
   {t:.5,x:hx,rx:.09,ry:.108,y:-.022,m:5,b:h},{t:.4,x:hx,rx:.08,ry:.094,y:-.022,m:5,b:h},{t:.26,x:hx,rx:.056,ry:.062,y:-.008,m:5,b:h},{t:.14,x:hx,rx:.05,ry:.056,m:5,b:[SH,FT,.5]},{t:.08,x:hx,rx:.05,ry:.056,m:6,b:[FT,FT,0]}],12);
  const ft=[FT,FT,0];loft([{t:-.105,x:hx,z:.07,rx:.03,ry:.04,m:6,b:ft},{t:-.075,x:hx,z:.068,rx:.055,ry:.066,m:6,b:ft},{t:0,x:hx,z:.075,rx:.06,ry:.075,m:6,b:ft},{t:.09,x:hx,z:.055,rx:.064,ry:.056,m:6,b:ft},{t:.18,x:s*.155,z:.045,rx:.07,ry:.046,m:6,b:ft},{t:.25,x:s*.155,z:.035,rx:.055,ry:.034,m:6,b:ft},{t:.28,x:s*.155,z:.03,rx:.025,ry:.018,m:6,b:ft}],10,'y')}
 /* helmet: a round shell, longer front to back, pushed in where the face is */
 {const B=[2,2,0],R=[],n=11;const dent=P=>{const x=P[0]/.215,y=P[1]/.255,z=(P[2]-2.4)/.235;if(y>.35&&z<.22&&z>-.95&&Math.abs(x)<.78){const k=mn(1,(y-.35)*2.4)*mn(1,(.22-z)*5)*mn(1,(.78-Math.abs(x))*4);P[1]-=.085*k}};
  for(let i=0;i<=n;i++){const a=-PI/2+.32+(PI-.36)*i/n;R.push({t:2.4+sin(a)*.235*(a<0?1.02:1),rx:cos(a)*.215,ry:cos(a)*.255,y:0,m:3,b:B,f:dent,e:2.1})}loft(R,22);
  /* facemask: bars bent around the front */
  const tube=(P,r)=>{const rows=P.map((p,i)=>{const q=P[mn(i+1,P.length-1)],o=P[mx(i-1,0)],d=[q[0]-o[0],q[1]-o[1],q[2]-o[2]],l=Math.hypot(...d)||1,D=d.map(v=>v/l),up=Math.abs(D[2])>.8?[1,0,0]:[0,0,1];
     const a=[D[1]*up[2]-D[2]*up[1],D[2]*up[0]-D[0]*up[2],D[0]*up[1]-D[1]*up[0]],al=Math.hypot(...a),A=a.map(v=>v/al),E=[D[1]*A[2]-D[2]*A[1],D[2]*A[0]-D[0]*A[2],D[0]*A[1]-D[1]*A[0]];
     return [0,1,2,3].map(k=>{const t=k*PI/2,c=cos(t)*r,s=sin(t)*r;return V.push([p[0]+A[0]*c+E[0]*s,p[1]+A[1]*c+E[1]*s,p[2]+A[2]*c+E[2]*s,2,2,0])-1})});
    for(let i=0;i<rows.length-1;i++)for(let k=0;k<4;k++){const j=(k+1)%4;F.push([rows[i][k],rows[i+1][k],rows[i+1][j],4],[rows[i][k],rows[i+1][j],rows[i][j],4])}};
  const bar=(z,w,d)=>[-1,-.72,-.36,0,.36,.72,1].map(q=>[q*w,.1+(d-.1)*Math.sqrt(1-Math.pow(Math.abs(q),2.6)),z]);
  tube(bar(2.37,.205,.32),.016);tube(bar(2.29,.2,.33),.016);tube(bar(2.21,.165,.3),.017);
  for(const x of [-.06,.06])tube([[x,.315,2.375],[x,.33,2.29],[x,.3,2.205]],.013)}
 /* the ball, centered on its own bone */
 {const B=[13,13,0],R=[];for(let i=0;i<=8;i++){const q=-1+2*i/8,r=.1*Math.pow(mx(0,1-q*q*.985),.75);R.push({t:q*.175,rx:r,ry:r,m:8,b:B})}loft(R,10)}
 /* smooth normals: every face adds to its corners */
 const N=V.map(()=>[0,0,0]);for(const [a,b,c] of F){const A=V[a],B=V[b],C2=V[c],u=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],v=[C2[0]-A[0],C2[1]-A[1],C2[2]-A[2]],n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];for(const i of [a,b,c])for(let k=0;k<3;k++)N[i][k]+=n[k]}
 /* corners shared by two materials are split so colors stay crisp */
 const map=new Map(),out=[],idx=[];for(const [a,b,c,m] of F)for(const i of [a,b,c]){const key=i*16+m;let q=map.get(key);if(q==null){q=out.length/11;map.set(key,q);const n=N[i],l=Math.hypot(...n)||1;out.push(V[i][0],V[i][1],V[i][2],n[0]/l,n[1]/l,n[2]/l,V[i][3],V[i][4],V[i][5],m,0)}idx.push(q)}
 return {v:new Float32Array(out),i:new Uint16Array(idx)}}
/* ---- shaders ---- */
const VS=`#version 300 es
precision highp float;precision highp int;
layout(location=0) in vec3 P;layout(location=1) in vec3 N;layout(location=2) in vec4 I;
uniform vec4 B[${NB*3}];uniform vec4 A;/* foot x,y on screen, size, depth */uniform vec4 Z;/* zoom, cx, cy */uniform vec2 S;/* screen */uniform vec3 K;/* bulk x, bulk y, belly */
uniform vec4 G;/* ground: x yd, y yd, yards per unit, shadow on */uniform vec4 Q;/* s, ox, camY, tilt */uniform vec2 L;/* shadow lean */
out vec3 vN;out vec3 vP;out vec3 vR;out float vZ;flat out int M;
vec3 tr(int b,vec4 p){return vec3(dot(B[b*3],p),dot(B[b*3+1],p),dot(B[b*3+2],p));}
void main(){vec3 p=P;int b0=int(I.x+.5),b1=int(I.y+.5);M=int(I.w+.5);
 if(b0<13){float hd=b0==2?0.:1.;p.x*=mix(1.,K.x,hd);p.y*=mix(1.,K.y,hd);if(b0<2&&p.y>0.)p.y+=K.z*exp(-pow((p.z-1.5)/.17,2.));}
 vec4 q=vec4(p,1.),n=vec4(N,0.);vec3 w=mix(tr(b0,q),tr(b1,q),I.z);vN=mix(tr(b0,n),tr(b1,n),I.z);vP=P;vR=N;vZ=w.z;
 vec2 e;float d;
 if(G.w>.5){vec2 g=G.xy+(w.xy+L*max(0.,w.z))*G.z;float fx=Q.y+g.x*Q.x,t=(g.y-Q.z)*Q.x/S.y,k=Q.w,gg=1.+k*.4,z=max(.35,1.+k*t);e=vec2(S.x*.5+(fx-S.x*.5)*gg/z,S.y-S.y*(1.+k)*t/z);d=.999;}
 else{e=vec2(A.x+w.x*A.z,A.y-(w.y*${sin(EL).toFixed(4)}+w.z*${cos(EL).toFixed(4)})*A.z);d=A.w+(w.y*${cos(EL).toFixed(4)}-w.z*${sin(EL).toFixed(4)})*.004;}
 e=Z.yz+(e-Z.yz)*Z.x;gl_Position=vec4(e.x/S.x*2.-1.,1.-e.y/S.y*2.,d,1.);}`;
const FS=`#version 300 es
precision highp float;precision highp int;
in vec3 vN;in vec3 vP;in vec3 vR;in float vZ;flat in int M;out vec4 o;
uniform vec3 C[11];uniform vec3 T;/* trim */uniform vec3 NC;/* number */uniform vec4 HS;/* helmet stripe, on */uniform vec4 X;/* digits, visor, matte */uniform float CAP;/* 0 player 1 cap 2 cap and stripes */uniform float SH;/* shadow strength, 0 = body */
uniform vec3 L1;uniform vec3 C1;uniform vec3 L2;uniform vec3 C2;uniform vec3 AS;uniform vec3 AG;uniform float WET;uniform sampler2D D;
float num(vec2 u){/* u: 0..1 across the number */if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)return 0.;float a=X.x,b=X.y,g;vec2 c;if(a<0.){if(u.x<.25||u.x>.75)return 0.;g=b;c=vec2((u.x-.25)*2.,u.y);}else{g=u.x<.5?a:b;c=vec2(fract(u.x*2.),u.y);}
 return texture(D,vec2((g+c.x)/10.,1.-c.y)).r;}
void main(){if(SH>0.){o=vec4(0.,0.,0.,SH);return;}
 if(CAP>.5&&M==4)discard;
 vec3 n=normalize(vN),V=vec3(0.,-${cos(EL).toFixed(4)},${sin(EL).toFixed(4)}),c=C[M];float gl=.12,pw=12.,ao=1.;
 if(M==0){/* jersey: folds, collar, sleeve stripes, numbers front and back */
  float ax=abs(vP.x);n=normalize(n+.13*vec3(sin(vP.z*31.+vP.x*9.),sin(vP.z*23.-vP.x*17.),0.)*smoothstep(1.95,1.5,vP.z));
  if(vP.z>2.135&&ax<.3)c=T;if(ax>.3&&vP.z<1.83&&vP.z>1.705&&(vP.z>1.795||vP.z<1.745))c=T;
  if(CAP>1.5)c=mix(vec3(.05),vec3(.93),step(.5,fract(vP.x*7.5)));
  bool bk=vP.y<0.;vec2 u=vec2((bk?vP.x:-vP.x)/(bk?.5:.42)+.5,(vP.z-(bk?1.57:1.6))/(bk?.4:.32));if(ax<.3){float k=num(u);c=mix(c,NC,smoothstep(.35,.6,k));}
  ao=mix(.72,1.,smoothstep(1.45,1.62,vP.z));if(ax>.2&&ax<.36&&vP.z<1.9&&vP.z>1.5)ao*=.86;}
 else if(M==1){float hx=abs(vP.x);if(abs(vR.x)>.86&&hx>.2&&vP.z<1.36&&vP.z>.6)c=mix(T,C[0],step(.05,distance(C[1],C[0])));ao=mix(.6,1.,smoothstep(1.3,1.0,vP.z)*.4+smoothstep(.02,.14,hx)*.6);n=normalize(n+.07*vec3(sin(vP.z*37.),0.,cos(vP.z*29.+hx*20.)));}
 else if(M==3&&CAP>.5){c=vP.z>2.43-.25*vP.y||vP.y>.2&&vP.z>2.4?C[3]:C[2];if(vP.y<.02&&vP.z>2.32&&vP.z<2.5)c=c==C[3]?c:vec3(.12,.08,.05);}
 else if(M==3){vec3 q=(vP-vec3(0.,0.,2.4))/vec3(.215,.255,.235);gl=X.w>.5?.12:.85;pw=X.w>.5?10.:46.;
  bool face=vP.y>.05&&q.z<.2-.12*q.x*q.x&&abs(q.x)<.74&&vR.y>-.2&&q.z>-1.1;
  if(face){if(X.z>.5&&q.z>-.38){c=vec3(.02,.025,.035);gl=1.1;pw=60.;}else{c=C[2]*(q.z>-.2?.62:.8);gl=.05;if(q.z>-.17&&q.z<-.02&&abs(abs(q.x)-.32)<.13)c=vec3(.05);if(q.z<-.62)c=C[3]*.55;}}
  else{if(HS.w>.5&&abs(vP.x)<.032&&vP.z>2.36)c=HS.xyz;vec2 e=vec2(vP.y+.01,vP.z-2.36);if(length(e)<.034&&abs(q.x)>.6)c*=.35;}}
 else if(M==4){gl=.5;pw=20.;}else if(M==2||M==9){gl=.18;pw=14.;}else if(M==6){gl=.3;}
 else if(M==5){if(vP.z>.535&&vP.z<.565)c=mix(c,T,.8);}
 else if(M==8){gl=.25;if(abs(vP.x)<.02&&vP.y>0.&&abs(vP.z)<.075)c=vec3(.95);if(abs(abs(vP.z)-.115)<.011)c=vec3(.92);}
 gl+=WET*.35;c*=mix(1.,.82,WET);
 float d1=max(0.,dot(n,L1)*.82+.18),d2=max(0.,dot(n,L2)),nv=max(0.,dot(n,V));
 vec3 amb=mix(AG,AS,n.z*.5+.5);
 float low=mix(.62,1.,smoothstep(0.,1.1,vZ));
 vec3 lit=c*(amb*low*ao+C1*d1*d1*mix(.8,1.,ao)+C2*d2*.5);
 vec3 h1=normalize(L1+V),h2=normalize(L2+V);
 lit+=C1*gl*pow(max(0.,dot(n,h1)),pw)+C2*gl*.8*pow(max(0.,dot(n,h2)),pw);
 lit+=(C1*.10+C2*.22)*pow(1.-nv,3.)*smoothstep(-.2,.6,n.z);
 lit*=mix(.62,1.,smoothstep(.0,.42,nv));
 lit=lit/(1.+max(vec3(0.),lit-.8)*.55);
 o=vec4(lit,1.);}`;
/* ---- skeleton math: 3x4 matrices, row by row ---- */
const mul=(a,b)=>{const o=new Float32Array(12);for(let r=0;r<3;r++){const i=r*4,x=a[i],y=a[i+1],z=a[i+2];for(let c=0;c<4;c++)o[i+c]=x*b[c]+y*b[4+c]+z*b[8+c]+(c===3?a[i+3]:0)}return o};
const RX=t=>{const c=cos(t),s=sin(t);return [1,0,0,0,0,c,-s,0,0,s,c,0]},RY=t=>{const c=cos(t),s=sin(t);return [c,0,s,0,0,1,0,0,-s,0,c,0]},RZ=t=>{const c=cos(t),s=sin(t);return [c,-s,0,0,s,c,0,0,0,0,1,0]};
const at=(x,y,z,r)=>{const o=Array.from(r);o[3]=x-(o[0]*x+o[1]*y+o[2]*z);o[7]=y-(o[4]*x+o[5]*y+o[6]*z);o[11]=z-(o[8]*x+o[9]*y+o[10]*z);return o};
const pt=(m,x,y,z)=>[m[0]*x+m[1]*y+m[2]*z+m[3],m[4]*x+m[5]*y+m[6]*z+m[7],m[8]*x+m[9]*y+m[10]*z+m[11]];
const axis=(x,y,t)=>{const c=cos(t),s=sin(t),k=1-c;return [c+x*x*k,x*y*k,y*s,0,x*y*k,c+y*y*k,-x*s,0,-y*s,x*s,c,0]};
/* joints, all in radians. Positive: swing forward, spread out, bend. tw+ turns the forearm out, tw- across the body */
const Z0={pp:0,pr:0,py:0,cp:0,cr:0,cy:0,hp:0,hy:0,la:.05,lo:.16,lt:-.1,le:.3,ra:.05,ro:.16,rt:-.1,re:.3,lh:.05,ls:.06,lk:.1,lf:0,rh:.05,rs:.06,rk:.1,rf:0},KEYS=Object.keys(Z0);
/* one stride: the knee folds as the leg comes through, straightens to land, and drives back */
function stride(f,k){const s=sin(f),c=cos(f);return {h:.22*k+.78*k*s,k:.22+k*(1.55*Math.pow(mx(0,cos(f+.35)),1.4)+.25*mx(0,-s)),a:k*(-.55*mx(0,-sin(f-.5))+.15*mx(0,c))}}
/* build all the bones for a pose. o: yaw (way he faces), fall {x,y,k}, hop */
function bones(J0,o){
 const r0=o.fall&&o.fall.k?mul(axis(-o.fall.y,o.fall.x,o.fall.k*1.5),RZ(o.yaw)):RZ(o.yaw),root=new Float32Array(r0);
 if(o.roll)root.set(mul(root,RY(o.roll)));
 const hip=mul(root,at(0,0,J.hz,mul(mul(RZ(J0.py),RY(J0.pr)),RX(J0.pp)))),ch=mul(hip,at(0,0,J.waist,mul(mul(RZ(J0.cy),RY(J0.cr)),RX(J0.cp)))),hd=mul(ch,at(0,0,J.neck,mul(RZ(J0.hy),RX(J0.hp))));
 const arm=(s,a,ot,tw,e)=>{const x=s*J.sx,U=mul(ch,at(x,0,J.sz,mul(mul(RY(-s*ot),RX(a)),RZ(-s*tw))));return [U,mul(U,at(x,0,J.elb,RX(e)))]};
 const leg=(s,h,ot,k,f)=>{const x=s*J.hx,T=mul(hip,at(x,0,J.hz,mul(RY(-s*ot),RX(h-J0.pp)))),S=mul(T,at(x,0,J.knee,RX(-k)));return [T,S,mul(S,at(x,0,J.ank,RX(f)))]};
 const [a1,a2]=arm(-1,J0.la,J0.lo,J0.lt,J0.le),[b1,b2]=arm(1,J0.ra,J0.ro,J0.rt,J0.re),[c1,c2,c3]=leg(-1,J0.lh,J0.ls,J0.lk,J0.lf),[d1,d2,d3]=leg(1,J0.rh,J0.rs,J0.rk,J0.rf);
 const M=[hip,ch,hd,a1,a2,b1,b2,c1,c2,c3,d1,d2,d3];
 /* stand him on the grass: whatever is lowest touches the ground */
 let z=9;const lo=(m,x,y,q,r)=>{z=mn(z,m[8]*x+m[9]*y+m[10]*q+m[11]-r)};
 for(const [f,s,sh] of [[c3,-1,c2],[d3,1,d2]]){lo(f,s*J.hx,-.08,.03,.03);lo(f,s*J.hx,.24,.03,.03);lo(sh,s*J.hx,.02,.7,.1)}
 if(o.fall||o.low){for(const [m,s] of [[a2,-1],[b2,1]]){lo(m,s*J.sx,0,1.02,.05);lo(m,s*J.sx,0,1.54,.07)}lo(hip,0,0,1.24,.2);lo(ch,.3,0,1.95,.24);lo(ch,-.3,0,1.95,.24);lo(hd,0,0,2.4,.23)}
 const up=-z+(o.hop||0);for(const m of M)m[11]+=up;return M}
/* ---- choose the pose. S describes the moment (see field.js); a.J keeps his joints between frames so moves flow into each other ---- */
const NONE={};
function pose(a,S,dt){
 const T=Object.assign({},Z0),sp=S.sp||0,k=cl(sp/7,0,1),set=o=>Object.assign(T,o);let legs=sp>.5?1:0,aL=legs,aR=legs,rate=13;
 const t=S.t||0,ph=S.ph||0,br=sin(t*2.1+(S.id||0))*.02;
 T.cp=-.06+br;T.hp=.04;
 if(S.fall){/* tackled: thrown the way he was hit, arms out to break the fall */legs=aL=aR=0;rate=16;const v=(S.id||0)%3;set({cp:.12,hp:.35,la:1.5+v*.35,lo:.5,le:.7,lt:.2,ra:2.1-v*.3,ro:.55,re:.6,rt:.2,lh:.35+v*.15,lk:.9,rh:-.1,rk:.4+v*.2,lf:-.5,rf:-.5,ls:.16,rs:.2,cy:(v-1)*.2});if(S.carry)set({ra:.5,ro:.1,re:2.1,rt:-.5})}
 else if(S.dive){/* tackling: stretched out, arms wrapping */legs=aL=aR=0;rate=20;const w=S.divT>.18?1:0;set({cp:.1,hp:.45,la:mix(2.1,1.65,w),lo:mix(.55,.15,w),lt:-.5,le:mix(.25,1.0,w),ra:mix(2.1,1.65,w),ro:mix(.55,.15,w),rt:-.5,re:mix(.25,1.0,w),lh:.15,lk:.55,rh:-.25,rk:.3,lf:-.6,rf:-.6,ls:.12,rs:.12})}
 else if(S.reach){/* going up for the ball */aL=aR=0;rate=24;const low=S.low;set(low?{la:1.35,ra:1.35,le:.35,re:.35,lo:-.05,ro:-.05,lt:.1,rt:.1,cp:-.2,hp:-.1}:{la:2.7,ra:2.7,le:.3,re:.3,lo:-.1,ro:-.1,lt:0,rt:0,cp:.12,hp:.55})}
 else if(S.thr!=null){/* the throw: load behind the ear, whip over the top, follow through across the body */aR=0;aL=0;rate=30;legs=sp>1.5?1:0;const h=S.thr;
  if(h<.22)set({ra:.15,ro:1.45,rt:1.5,re:1.75,la:1.3,lo:.35,le:.4,cy:-.55,cp:.08});else if(h<.5)set({ra:1.7,ro:.75,rt:.5,re:.35,la:.5,lo:.4,le:1.3,cy:.45,cp:-.22});else set({ra:.75,ro:-.25,rt:-.4,re:.5,la:.1,lo:.35,le:1.4,cy:.7,cp:-.38});
  if(!legs)set({lh:.55,lk:.25,rh:-.4,rk:.5,rf:-.4,ls:.1,rs:.1})}
 else if(S.qb){/* dropping back, ball at the chest */aL=aR=0;set({la:.62,lo:.05,lt:-.75,le:1.95,ra:.62,ro:.1,rt:-.7,re:1.95,cy:-.25,hy:.25});if(!legs)set({lh:.3,lk:.4,rh:-.08,rk:.42,ls:.16,rs:.16,cp:-.12})}
 else if(S.block){/* blocking and shoving: low, hands inside, feet chopping */aL=aR=0;const pu=.5+.5*sin(t*9+(S.id||0)*1.7),ch=sin(t*13+(S.id||0));legs=0;rate=16;set({pp:-.3,cp:-.2,hp:.4,la:1.45-.12*pu,ra:1.45-.12*(1-pu),lo:.08,ro:.08,le:.25+.6*pu,re:.25+.6*(1-pu),lt:-.1,rt:-.1,lh:.62+.16*ch,rh:.62-.16*ch,lk:.82+.12*ch,rk:.82-.12*ch,ls:.24,rs:.24,lf:-.05,rf:-.05})}
 else if(S.cele){const c=S.cele,q=S.ct;aL=aR=legs?0:0;
  if(c==='point')set({ra:2.95,ro:-.15,re:.05,rt:0,la:.3,le:.5,hp:.5,cp:.08});else if(c==='flex')set({la:.05,lo:1.45,lt:1.5,le:1.95,ra:.05,ro:1.45,rt:1.5,re:1.95,hp:.1,cp:.06,ls:.2,rs:.2});
  else if(c==='dance'){const w=sin(q*6);set({la:.9+.6*w,ra:.9-.6*w,lo:.5,ro:.5,le:1.5,re:1.5,cy:.3*w,lk:.4+.2*w,rk:.4-.2*w,lh:.2,rh:.2,ls:.2,rs:.2})}
  else if(c==='spike')set(q<.3?{ra:2.8,re:1.0,ro:-.2,cp:.15}:{ra:.6,re:.1,ro:.1,cp:-.4,hp:-.2});
  else if(c==='hips')set({la:-.35,lo:.75,lt:-1.1,le:1.75,ra:-.35,ro:.75,rt:-1.1,re:1.75,hp:-.3,cp:-.1});
  else if(c==='clap'){const w=mx(0,sin(q*11));set({la:1.35,ra:1.35,le:.9,re:.9,lt:-.35-.3*w,rt:-.35-.3*w,hp:.2})}
  else if(c==='fist'){set({ra:2.5+.35*sin(q*9),re:.6,ro:-.2,la:.3,le:.9,hp:.3})}
  else set({la:2.75,ra:2.75,lo:-.42,ro:-.42,le:.15,re:.15,lt:0,rt:0,hp:.5,cp:.1})}
 else if(S.three){/* down in a stance: tail up, hand in the grass, eyes up */const c=S.three===2,m=(S.id||0)%2;legs=aL=aR=0;set({pp:-1.02,cp:-.22,hp:1.05,la:c||m?1.32:.5,le:c||m?.05:1.25,lo:.02,ra:c||!m?1.32:.5,re:c||!m?.05:1.25,ro:.02,lt:0,rt:0,lh:.62,lk:1.32,rh:c?.62:.36,rk:c?1.32:1.3,ls:.27,rs:.27,lf:.35,rf:c?.35:-.1})}
 else if(S.ready==='o'){legs=aL=aR=0;set({pp:-.2,cp:-.18,hp:.3,lh:.62,lk:.62,rh:-.22,rk:.5,rf:-.35,la:.35,le:.6,ra:.1,re:.6,lo:.15,ro:.15})}
 else if(S.ready==='b'){legs=aL=aR=0;set({pp:-.42,cp:-.24,hp:.5,lh:.55,lk:.78,rh:.55,rk:.78,ls:.2,rs:.2,la:.95,ra:.95,le:.25,re:.25,lt:-.1,rt:-.1,lo:.1,ro:.1})}
 else if(S.ready==='q'){legs=aL=aR=0;set({cp:-.14,hp:.08,lh:.25,lk:.36,rh:.18,rk:.32,ls:.17,rs:.17,la:.75,ra:.75,le:.95,re:.95,lt:-.45,rt:-.45,lo:.04,ro:.04})}
 else if(S.ready==='d'){legs=aL=aR=0;const b=sin(t*2.6+(S.id||0)*2)*.05;set({pp:-.38,cp:-.2,hp:.48,lh:.62+b,lk:.88+b,rh:.42+b,rk:.88+b,ls:.24,rs:.24,la:.62,le:.85,ra:.62,re:.85,lo:.26,ro:.26,lt:-.2,rt:-.2})}
 if(S.carry&&!S.fall&&!S.qb&&S.thr==null){aR=0;const w=k*.16*sin(ph+PI);set({ra:.22+w,ro:.14,rt:-.55,re:2.12});if(S.stiff){aL=0;rate=22;set({la:1.45,lo:.5,le:.05,lt:0,cy:.25})}}
 /* run weights ease in and out; the held pose eases toward its target */
 const e=1-Math.exp(-dt*rate),e2=1-Math.exp(-dt*11);
 if(!a.J){a.J=Object.assign({},T);a.wl=legs;a.wL=aL;a.wR=aR;a.k=k;a.w=0;a.tn=0}
 for(const q of KEYS)a.J[q]+=(T[q]-a.J[q])*e;a.wl+=(legs-a.wl)*e2;a.wL+=(aL-a.wL)*e2;a.wR+=(aR-a.wR)*e2;a.k+=(k-a.k)*e2;
 const O=Object.assign({},a.J),K=a.k,bk=S.back?-1:1,A1=stride(bk*ph,K),A2=stride(bk*ph+PI,K),w=a.wl;
 O.lh=mix(O.lh,A1.h*(S.back?.6:1),w);O.lk=mix(O.lk,A1.k,w);O.lf=mix(O.lf,A1.a,w);O.rh=mix(O.rh,A2.h*(S.back?.6:1),w);O.rk=mix(O.rk,A2.k,w);O.rf=mix(O.rf,A2.a,w);
 const s=sin(ph)*bk;O.pp+=w*(-.13*K-.02)*bk;O.cp+=w*(-.2*K)*(S.back?1:1);O.hp+=w*.26*K;O.py+=w*.16*K*s;O.cy+=-w*.3*K*s;
 const ar=.95*K;O.la=mix(O.la,.12-ar*s,a.wL);O.le=mix(O.le,.55+1.05*K+.3*mx(0,-s),a.wL);O.lo=mix(O.lo,.14,a.wL);O.lt=mix(O.lt,-.22,a.wL);O.ra=mix(O.ra,.12+ar*s,a.wR);O.re=mix(O.re,.55+1.05*K+.3*mx(0,s),a.wR);O.ro=mix(O.ro,.14,a.wR);O.rt=mix(O.rt,-.22,a.wR);
 /* leaning into a cut, planting wide on a juke */
 const tn=S.lean||0;a.tn+=(tn-a.tn)*(1-Math.exp(-dt*12));O.ls+=mx(0,a.tn)*.8;O.rs+=mx(0,-a.tn)*.8;const dip=Math.abs(a.tn);O.lk+=dip*.7;O.rk+=dip*.7;O.lh+=dip*.35;O.rh+=dip*.35;
 O.cy+=S.twist||0;O.hy+=S.look||0;
 return {O,roll:a.tn*.75,bounce:w*K*.09*Math.abs(cos(ph))}}
/* ---- drawing ---- */
let gl=null,cv=null,pr=null,U={},nIdx=0,bad=false,list=[],E=null,inkF='';
function digits(font){const c=document.createElement('canvas');c.width=640;c.height=96;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,640,96);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='alphabetic';g.font=`800 104px ${font}`;
 for(let i=0;i<10;i++){const w=g.measureText(i).width;g.save();g.translate(i*64+32,86);g.scale(mn(1.25,54/w),1);g.fillText(i,0,0);g.restore()}
 gl.bindTexture(gl.TEXTURE_2D,U.tex);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,gl.RED,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)}
function build(){
 const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)&&!gl.isContextLost())throw new Error(gl.getShaderInfoLog(o));return o};
 pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS)&&!gl.isContextLost())throw new Error(gl.getProgramInfoLog(pr));
 U={};for(const n of ['B','A','Z','S','K','G','Q','L','C','T','NC','HS','X','SH','L1','C1','L2','C2','AS','AG','WET','D','CAP'])U[n]=gl.getUniformLocation(pr,n);
 const m=mesh();nIdx=m.i.length;const va=gl.createVertexArray();gl.bindVertexArray(va);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,m.v,gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,m.i,gl.STATIC_DRAW);
 [[0,3,0],[1,3,12],[2,4,24]].forEach(([l,n,o])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,44,o)});U.va=va;U.tex=gl.createTexture();inkF=''}
function start(){if(gl||bad)return !!gl;try{cv=document.createElement('canvas');cv.width=cv.height=4;gl=cv.getContext('webgl2',{alpha:true,antialias:true,stencil:true,premultipliedAlpha:true,powerPreference:'high-performance'});if(!gl)throw 0;build();
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true});cv.addEventListener('webglcontextrestored',()=>{try{build();lost=false;gen++}catch(x){bad=true;gl=null}})}catch(e){if(e&&e.message)console.warn('3D players off:',e.message);bad=true;gl=null}return !!gl}
let lost=false,gen=0;
const hx=new Map(),rgb=h=>{let r=hx.get(h);if(!r){let q=String(h||'#888888').replace('#','');if(q.length===3)q=q.split('').map(c=>c+c).join('');const n=parseInt(q,16)||0;r=[(n>>16&255)/255,(n>>8&255)/255,(n&255)/255];hx.set(h,r)}return r};
const nrm=v=>{const l=Math.hypot(...v);return v.map(q=>q/l)};
/* light for each time of day: the sun or the towers, the glow of the sky, and what bounces off the grass. sh: shadows [lean x, lean y, strength] */
const LIGHT={day:{L1:nrm([-.45,-.35,.85]),C1:[.82,.79,.72],L2:nrm([.7,.5,.4]),C2:[.22,.27,.34],AS:[.46,.5,.56],AG:[.2,.25,.16],sh:[[.52,.3,.34]]},
 gold:{L1:nrm([-.85,-.2,.42]),C1:[1.05,.74,.42],L2:nrm([.7,.5,.4]),C2:[.3,.24,.4],AS:[.36,.34,.42],AG:[.24,.2,.13],sh:[[1.7,.3,.3]]},
 dusk:{L1:nrm([-.5,-.5,.8]),C1:[.66,.64,.72],L2:nrm([.75,.45,.5]),C2:[.42,.36,.5],AS:[.36,.36,.48],AG:[.15,.18,.16],sh:[[.5,.35,.2],[-.6,.3,.16]]},
 night:{L1:nrm([-.5,-.55,.78]),C1:[.84,.86,.9],L2:nrm([.75,.35,.55]),C2:[.6,.66,.78],AS:[.36,.4,.47],AG:[.15,.2,.15],sh:[[.62,.42,.22],[-.66,.38,.18],[.5,-.34,.1]]}};
/* env: W,H,dpr,zoom,zx,zy,s,ox,camY,tilt,tod,wet,font */
function begin(e){if(!start()||lost||gl.isContextLost())return false;E=e;list.length=0;return true}
/* o: x,y (feet on screen), u (size), gx,gy (yards), dep, bones, kit colors, num, bulk, etc. */
function add(o){list.push(o)}
function flush(cx,sx,sy){
 if(!E)return;const e=E,w=Math.round(e.W*e.dpr),h=Math.round(e.H*e.dpr);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
 gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT|gl.STENCIL_BUFFER_BIT);
 if(list.length){if(inkF!==e.font){inkF=e.font;digits(e.font)}
  gl.activeTexture(gl.TEXTURE0);gl.useProgram(pr);gl.bindVertexArray(U.va);gl.bindTexture(gl.TEXTURE_2D,U.tex);gl.uniform1i(U.D,0);
  const li=LIGHT[e.tod]||LIGHT.night;for(const q of ['L1','C1','L2','C2','AS','AG'])gl.uniform3fv(U[q],li[q]);gl.uniform1f(U.WET,e.wet?1:0);
  gl.uniform2f(U.S,e.W,e.H);gl.uniform4f(U.Z,e.zoom,e.zx,e.zy,0);gl.uniform4f(U.Q,e.s,e.ox,e.camY,e.tilt);
  /* shadows first: each light lays one flat shadow, never darker where two players overlap */
  gl.disable(gl.DEPTH_TEST);gl.enable(gl.STENCIL_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.disable(gl.CULL_FACE);gl.stencilOp(gl.KEEP,gl.KEEP,gl.REPLACE);
  li.sh.forEach(([x,y,a],i)=>{if(e.lite&&i)return;gl.stencilMask(1<<i);gl.stencilFunc(gl.NOTEQUAL,255,1<<i);gl.uniform2f(U.L,x,y);gl.uniform1f(U.SH,a);
   for(const o of list){if(o.far&&i)continue;gl.uniform4fv(U.B,o.B);gl.uniform3f(U.K,o.bx,o.by,o.belly);gl.uniform4f(U.G,o.gx,o.gy,o.uy,1);gl.drawElements(gl.TRIANGLES,nIdx,gl.UNSIGNED_SHORT,0)}});
  gl.disable(gl.STENCIL_TEST);gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.uniform1f(U.SH,0);gl.uniform4f(U.G,0,0,1,0);
  const C=new Float32Array(33);
  for(const o of list){const k=o.kit,sk=rgb(o.skin);[k.j,k.pant,o.skin,k.hel,k.mask||'#c9cdd2',k.sock||k.j,o.shoe||'#f0f0ee',k.glove,'#8a4f24',o.sleeve||o.skin,k.trim].forEach((q,i)=>C.set(rgb(q),i*3));
   gl.uniform3fv(U.C,C);gl.uniform3fv(U.T,rgb(k.trim));gl.uniform3fv(U.NC,rgb(k.num));const st=k.str?rgb(k.str):sk;gl.uniform4f(U.HS,st[0],st[1],st[2],k.str?1:0);
   const n=o.num|0;gl.uniform4f(U.X,n>9?Math.floor(n/10)%10:-1,n%10,o.visor?1:0,k.matte?1:0);
   gl.uniform1f(U.CAP,o.cap||0);gl.uniform4fv(U.B,o.B);gl.uniform3f(U.K,o.bx,o.by,o.belly);gl.uniform4f(U.A,o.x,o.y,o.u,o.dep);gl.drawElements(gl.TRIANGLES,nIdx,gl.UNSIGNED_SHORT,0)}}
 cx.save();cx.setTransform(1,0,0,1,0,0);cx.drawImage(cv,sx||0,sy||0,w,h);cx.restore();E=null}
/* pack 13 bones plus the ball. ball: null, or {m: bone to ride, x,y,z, rx, rz} */
function pack(M,ball,bk){const B=new Float32Array(NB*12);M.forEach((m,i)=>B.set(m,i*12));
 if(ball){let m;if(ball.m!=null){m=mul(M[ball.m],[1,0,0,ball.x*bk,0,1,0,ball.y,0,0,1,ball.z]);m=mul(m,mul(RX(ball.rx||0),RY(ball.ry||0)))}else m=ball.at;B.set(m,13*12)}return B}
/* the ball by itself: in the air or bouncing. h: height, yaw: where it's headed, pit: nose up, spin */
const NOB=new Float32Array(NB*12);
function ball(h,yaw,pit,spin,k){const B=NOB.slice(),m=mul(mul(RZ(yaw),RX(-(PI/2-pit))),RZ(spin));for(const i of [0,1,2,4,5,6,8,9,10])m[i]*=k;m[11]=h;B.set(m,13*12);return B}
const SK=['#8d5a3b','#6f432a','#5a3522','#a86f4a','#e0ac86','#c98f66','#f0c4a0','#7b4b30'];
return {ok:start,gl:()=>start()&&!lost?gl:null,gen:()=>gen,begin,add,flush,pose,bones,pack,ball,pt,skin:n=>SK[n%SK.length],EL,cv:()=>cv,_mesh:()=>mesh()}})();
