/* 3D stadium: the turf, the stands with every fan in his seat, goalposts and the video board, drawn by the graphics chip in the same
   camera the field already uses (field.js proj()), so everything on the grass lines up exactly. Shares body.js's drawing surface.
   Drawing only. Field units: yards. x across (0-53.3), y downfield, z up */
window.Bowl=(()=>{
const PI=Math.PI,W=53.3,MID=W/2;let gl=null,P={},key='',fk='',nS=0,nF=0,nG=0,va={},tex=null,btex=null,bk='',bad=false,texH=0;
const GV=`#version 300 es
precision highp float;layout(location=0) in vec3 p;uniform mat4 M;out vec2 g;void main(){g=p.xy;gl_Position=M*vec4(p,1.);}`;
const GF=`#version 300 es
precision highp float;in vec2 g;out vec4 o;uniform sampler2D T;uniform vec4 R;/* texture: x0,y0,w,h in yards */uniform vec4 L;/* los, first down, show los, show first */uniform vec4 X;/* wet, snow, turf(0 grass), night */uniform float t;
float h(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 u=(g-R.xy)/R.zw;vec3 c=vec3(.055,.07,.085);float w=max(fwidth(g.x),fwidth(g.y));
 if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.)c=texture(T,vec2(u.x,1.-u.y)).rgb;
 /* blades and clumps fade out before they get too small to see, so nothing shimmers */
 float a=smoothstep(.2,.04,w),b=smoothstep(.07,.015,w);
 float d=(n(g*vec2(3.1,2.2))-.5)*.10+(n(g*vec2(11.,6.))-.5)*.20*a+(n(g*vec2(46.,17.)+n(g*9.)*2.)-.5)*.34*b;d*=X.z>.5?.55:1.;d*=1.-X.y*.6;
 float line=smoothstep(.45,.8,min(c.r,min(c.g,c.b)));c*=1.+d*(1.-line*.55);
 /* soft light and dark where the grass lies different ways */
 c*=.97+.07*n(g*.23+3.);
 if(L.z>.5&&g.x>0.&&g.x<${W}){float q=abs(g.y-L.x);c=mix(c,vec3(.16,.46,1.),smoothstep(.16+w,.16-w*.2,q)*.92);}
 if(L.w>.5&&g.x>0.&&g.x<${W}){float q=abs(g.y-L.y);c=mix(c,vec3(1.,.82,.12),smoothstep(.16+w,.16-w*.2,q)*.95+.22*smoothstep(.75,.1,q));}
 if(X.x>.5){/* a wet sheen, with a few soft puddles where the grass is worn */float s=n(g*vec2(.12,.3)+11.)*.7+n(g*vec2(.4,1.1))*.3,m=smoothstep(.56,.86,s);c*=.9;c=mix(c,vec3(.34,.42,.46)*(.85+.3*n(g*vec2(5.,9.)+vec2(0.,t*2.5))),m*.42);}
 o=vec4(c,1.);}`;
const SV=`#version 300 es
precision highp float;layout(location=0) in vec3 p;layout(location=1) in vec3 n;layout(location=2) in vec3 c;layout(location=3) in vec3 k;uniform mat4 M;out vec3 vn;out vec3 vc;out vec3 vk;out float w;out float hz;void main(){vn=n;vc=c;vk=k;hz=p.z;gl_Position=M*vec4(p,1.);w=gl_Position.w;}`;
const SF=`#version 300 es
precision highp float;in vec3 vn;in vec3 vc;in vec3 vk;in float w;in float hz;out vec4 o;uniform sampler2D B;uniform vec3 S;uniform vec3 A;uniform vec3 L1;uniform vec3 fog;
void main(){vec3 n=normalize(vn),c=vc;float k=vk.z;
 if(k>2.5){o=vec4(texture(B,vk.xy).rgb*1.12,1.);return;}
 if(k>.5&&k<1.5){/* seating: steps, and stairs up the aisles */float r=fract(vk.x),f=fwidth(vk.x),q=smoothstep(.0,.0+f*1.5+.02,r-.62);c*=mix(1.,mix(.62,1.12,q),smoothstep(.8,.2,f));float a=abs(fract(vk.y/14.)-.5)*14.;if(a<.55)c=mix(vec3(.42,.44,.46),c*1.3,.35)*(r>.5?1.1:.8);}
 float d=max(0.,dot(n,L1));c*=A+S*d;c*=mix(.8,1.,smoothstep(0.,1.2,hz));o=vec4(mix(c,fog,clamp((w-1.7)*.22,0.,.35)),1.);}`;
/* one fan: a flat card with a head and shoulders cut out of it, standing up when there's something to stand up for */
const FV=`#version 300 es
precision highp float;layout(location=0) in vec2 q;layout(location=1) in vec4 s;/* seat x,y,z, seed */layout(location=2) in vec4 c;/* shirt, kind */uniform mat4 M;uniform vec4 E;/* excitement, wave y, wave on, time */uniform float N;out vec2 u;out vec3 col;out vec4 e;out float w;
float h(float x){return fract(sin(x*91.17)*4373.7);}
void main(){float a=h(s.w),b=h(s.w+3.1),stu=step(.5,c.w),keen=stu*.35+E.x*.36,up=step(a,keen);
 float wv=E.z*smoothstep(7.,0.,abs(s.y-E.y));up=max(up,step(.35,wv));
 float j=up*(.28+.5*abs(sin(E.w*(6.+b*2.)+b*6.3))*min(1.,E.x+stu*.15)+wv*.4);
 float fl=N*step(.9992-.004*min(1.,E.x),h(s.w*7.+floor(E.w*9.)));
 float hgt=1.25+up*.45,sway=sin(E.w*2.+b*6.3)*.05;u=vec2(q.x*2.-1.,q.y);col=c.rgb;e=vec4(a,b,up,fl);
 vec3 p=s.xyz+vec3((q.x-.5)*1.12+sway*q.y,q.y*hgt*.42,q.y*hgt+j);gl_Position=M*vec4(p,1.);w=gl_Position.w;}`;
const FF=`#version 300 es
precision highp float;in vec2 u;in vec3 col;in vec4 e;in float w;out vec4 o;uniform vec3 A;uniform vec3 S;uniform vec3 fog;
void main(){if(e.w>.5){float r=length((u-vec2(0.,.8))*vec2(1.,1.1));o=vec4(vec3(1.),1.-smoothstep(.12,.4,r));if(o.a<.3)discard;return;}
 vec3 sk=mix(vec3(.93,.74,.58),vec3(.36,.22,.14),step(.55,e.y)*(.4+.6*fract(e.x*7.))),c;
 float hd=length((u-vec2(0.,.79))*vec2(.95,1.35)),sh=max(abs(u.x)-(.62-.25*smoothstep(.45,.66,u.y)),u.y-.63),f=fwidth(u.x)+.001;
 float ar=1.;if(e.z>.5){float ax=abs(abs(u.x)-.62-.12*(u.y-.7));ar=max(ax-.1,max(.45-u.y,u.y-1.));}
 float al=max(1.-smoothstep(.215-f*.4,.215+f*.4,hd),max(1.-smoothstep(-f*.4,f*.4,sh),1.-smoothstep(-f*.4,f*.4,ar)));if(al<.25)discard;
 if(hd<.225){c=sk;if(u.y>.8+.04*step(.5,e.x))c=e.x<.45?col*.85:mix(vec3(.12,.08,.05),vec3(.5,.36,.2),fract(e.y*5.));}else if(ar<0.&&sh>0.)c=sk;else c=col*(.62+.55*u.y)*(1.-.18*smoothstep(.2,.6,abs(u.x)));
 c*=A+S*(.42+.4*u.y);o=vec4(mix(c,fog,clamp((w-1.7)*.22,0.,.35)),al);}`;
const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)&&!gl.isContextLost())throw new Error(gl.getShaderInfoLog(o));return o};
const prog=(v,f)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS)&&!gl.isContextLost())throw new Error(gl.getProgramInfoLog(p));
 const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS)||0;for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i);u[a.name]=gl.getUniformLocation(p,a.name)}return {p,u}};
const buf=(l,d,n,st)=>{gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);let o=0;for(const [loc,k,div] of l){gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,k,gl.FLOAT,false,n*4,o*4);if(div)gl.vertexAttribDivisor(loc,1);o+=k}};
function init(g){gl=g;key=fk=bk='';va={};P={g:prog(GV,GF),s:prog(SV,SF),f:prog(FV,FF)};
 va.g=gl.createVertexArray();gl.bindVertexArray(va.g);{/* small tiles: one huge sheet loses precision behind the camera and the yard lines would break */const G=[];for(let y=-36;y<150;y+=6)for(let x=-46;x<100;x+=12)for(const [i,j] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]])G.push(x+i*12,y+j*6,0);nG=G.length/3;buf([[0,3]],new Float32Array(G),3)}tex=gl.createTexture();btex=gl.createTexture()}
const rgb=h=>{let q=String(h||'#888888').replace('#','');if(q.length===3)q=q.split('').map(c=>c+c).join('');const n=parseInt(q,16)||0;return [(n>>16&255)/255,(n>>8&255)/255,(n&255)/255]};
/* the inside edge of the stands: a rectangle with rounded corners. each point: [x,y,nx,ny,distance along] */
const X0=-6.9,X1=W+6.9,Y0=-13.4,Y1=113.4,CR=7;
const PATH=(()=>{const o=[];let d=0,lx,ly;const add=(x,y,nx,ny)=>{if(lx!=null)d+=Math.hypot(x-lx,y-ly);o.push([x,y,nx,ny,d]);lx=x;ly=y};
 const arc=(cx,cy,a0)=>{for(let i=0;i<=6;i++){const a=a0+i/6*PI/2;add(cx+Math.cos(a)*CR,cy+Math.sin(a)*CR,Math.cos(a),Math.sin(a))}};
 arc(X1-CR,Y1-CR,0);arc(X0+CR,Y1-CR,PI/2);arc(X0+CR,Y0+CR,PI);arc(X1-CR,Y0+CR,PI*1.5);add(o[0][0],o[0][1],1,0);return o})();
/* cross-section going up and out from the wall: lower deck, the band with the school's name, upper deck */
const LO=20,UP=18,RUN=.98,RL=.52,RU=.74,Z0=1.35,D1=.5+LO*RUN,Z1=Z0+LO*RL,D2=D1-2.4,Z2=Z1+2.1,Z3=Z2+2.5,D3=D2+UP*RUN,Z4=Z3+UP*RU;
function stands(v){
 const V=[],hm=rgb(v.hc),con=v.day?[.46,.48,.5]:[.36,.39,.43],dark=[.05,.06,.075];
 const strip=(d0,z0,d1,z1,c,k,u0,u1)=>{const dl=Math.hypot(d1-d0,z1-z0)||1,na=-(z1-z0)/dl,nz=(d1-d0)/dl;for(let i=0;i<PATH.length-1;i++){const a=PATH[i],b=PATH[i+1],v4=[];for(const [p,d,z,u] of [[a,d0,z0,u0],[b,d0,z0,u0],[b,d1,z1,u1],[a,d1,z1,u1]])v4.push([p[0]+p[2]*d,p[1]+p[3]*d,z,p[2]*na,p[3]*na,nz,...c,u,p[4],k]);
   for(const j of [0,1,2,0,2,3])V.push(...v4[j])}};
 strip(0,0,0,Z0-.14,hm,0,0,0);strip(-.02,Z0-.14,-.02,Z0,[.93,.93,.9],0,0,0);strip(0,Z0,.5,Z0,con,0,0,0);
 strip(.5,Z0,D1,Z1,con,1,0,LO);strip(D1,Z1,D1,Z2,dark,0,0,0);strip(D1,Z2,D2,Z2,dark,0,0,0);
 strip(D2,Z2,D2,Z3,hm.map(c=>c*.9),0,0,0);strip(D2-.03,Z3-.2,D2-.03,Z3,[.9,.9,.88],0,0,0);strip(D2-.03,Z2,D2-.03,Z2+.2,[.9,.9,.88],0,0,0);
 strip(D2,Z3,D3,Z4,con,1,0,UP);strip(D3,Z4,D3,Z4+2.2,dark,0,0,0);
 /* goalposts: a bent base, the crossbar and two uprights */
 const box=(x0,y0,z0,x1,y1,z1,c,k=0)=>{const F=[[[0,0,0],[1,0,0],[1,0,1],[0,0,1],[0,-1,0]],[[1,1,0],[0,1,0],[0,1,1],[1,1,1],[0,1,0]],[[0,1,0],[0,0,0],[0,0,1],[0,1,1],[-1,0,0]],[[1,0,0],[1,1,0],[1,1,1],[1,0,1],[1,0,0]],[[0,0,1],[1,0,1],[1,1,1],[0,1,1],[0,0,1]]];
  for(const f of F){const n=f[4];for(const j of [0,1,2,0,2,3]){const q=f[j];V.push(q[0]?x1:x0,q[1]?y1:y0,q[2]?z1:z0,...n,...c,0,0,k)}}};
 const Yl=[.98,.8,.2];for(const [y,d] of [[110,1],[-10,-1]]){const r=.09,b=y+d*2.1;box(MID-.17,b-.17,0,MID+.17,b+.17,2.4,[.93,.93,.9]);box(MID-.15,b-.15,2.4,MID+.15,b+.15,3.15,Yl);box(MID-.13,Math.min(y,b)-.13,2.95,MID+.13,Math.max(y,b)+.13,3.22,Yl);box(MID-3.08,y-r,3.15,MID+3.08,y+r,3.4,Yl);for(const s of [-1,1])box(MID+s*3.08-r,y-r,3.15,MID+s*3.08+r,y+r,12.4,Yl);
  for(const x of [0,W])for(const yy of [d>0?100:0,y])box(x-.16,yy-.16,0,x+.16,yy+.16,.85,[1,.42,.08])}
 /* the video board, standing in the far end zone seats */
 {const y=Y1+7.6,z=6.4,h=6.2,w=13.5,q=[[-w,z,0,1],[w,z,1,1],[w,z+h,1,0],[-w,z+h,0,0]];box(MID-w-.5,y+.02,z-.5,MID+w+.5,y+.7,z+h+.5,[.06,.07,.09]);for(const x of [-9,9])box(MID+x-.3,y+.1,Z0+3,MID+x+.3,y+.6,z,[.2,.22,.25]);for(const j of [0,1,2,0,2,3]){const a=q[j];V.push(MID+a[0],y-.05,a[1],0,-1,0,1,1,1,a[2],a[3],3)}}
 /* fans */
 const F=[];let sd=1+(v.seed||7);const R=()=>(sd=(sd*16807)%2147483647)/2147483647,hc=v.hc,ac=v.ac,C2=v.hc2||'#e9e6df',cs=new Map(),col=h=>{let c=cs.get(h);if(!c){c=rgb(h);cs.set(h,c)}return c};
 const tot=PATH[PATH.length-1][4];
 const at=d=>{let i=0;while(i<PATH.length-2&&PATH[i+1][4]<d)i++;const a=PATH[i],b=PATH[i+1],k=(d-a[4])/((b[4]-a[4])||1);let nx=a[2]+(b[2]-a[2])*k,ny=a[3]+(b[3]-a[3])*k;const l=Math.hypot(nx,ny)||1;return [a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,nx/l,ny/l]};
 const row=(d,z,i,up)=>{for(let q=.4;q<tot;q+=1.02){const al=Math.abs(((q/14)%1)-.5)*14;if(al<.95)continue;const p=at(q),x=p[0]+p[2]*d,y=p[1]+p[3]*d;if(y<-24||R()<v.empty)continue;
   const left=p[2]<-.5,right=p[2]>.5,stu=!v.neutral&&!up&&((left&&y>14&&y<48)||(p[3]>.6&&Math.abs(x-MID)<24)),r=R();let c;
   if(stu&&p[3]>.6&&Math.abs(x-MID)<8&&i<8)c='#f4f2ec';else if(stu)c=r<.72?hc:C2;else if(v.neutral)c=(x<MID?r<.8:r<.12)?hc:r<.92?ac:'#e9e6df';else if(right&&!up&&y>40&&y<62)c=r<.8?ac:'#e9e6df';else c=r<.56?hc:r<.74?C2:r<.88?'#e9e6df':r<.94?'#2a3038':'#8d99a6';
   if(v.id==='ore'&&left)c=(Math.floor(i/3)+Math.floor((y+100)/6))%2?'#fee123':'#154733';if(v.white&&!stu)c=r<.93?'#f1efe9':hc;
   const b=.86+R()*.22,k=col(c);F.push(x+(R()-.5)*.25,y+(R()-.5)*.2,z,R()*97,k[0]*b,k[1]*b,k[2]*b,stu?1:0)}};
 for(let i=0;i<LO;i++)row(.5+(i+.55)*RUN,Z0+(i+.55)*RL,i,false);if(!v.lite)for(let i=0;i<UP;i++)row(D2+(i+.55)*RUN,Z3+(i+.55)*RU,i,true);
 const del=a=>{if(a)gl.deleteVertexArray(a)};del(va.s);del(va.f);for(const b of va.bs||[])gl.deleteBuffer(b);va.bs=[];
 va.s=gl.createVertexArray();gl.bindVertexArray(va.s);buf([[0,3],[1,3],[2,3],[3,3]],new Float32Array(V),12);va.bs.push(gl.getParameter(gl.ARRAY_BUFFER_BINDING));nS=V.length/12;
 va.f=gl.createVertexArray();gl.bindVertexArray(va.f);buf([[0,2]],new Float32Array([0,0,1,0,1,1,0,0,1,1,0,1]),2);va.bs.push(gl.getParameter(gl.ARRAY_BUFFER_BINDING));buf([[1,4,1],[2,4,1]],new Float32Array(F),8);va.bs.push(gl.getParameter(gl.ARRAY_BUFFER_BINDING));nF=F.length/8}
/* the field's tilted camera as one matrix, with height added so things can stand up. Matches proj() exactly at z=0 */
function cam(e){const k=e.tilt,g=1+k*.4,H=e.H,Wd=e.W,s=e.s,p0=1.18,q=(1+k)-p0*k,f=Math.sqrt(Math.max(.05,(g*g-q*q)/(k*k))),a=q/f,b=k,c=Wd/2,zf=e.zoom,ax=(1-zf)*(2*e.zx/Wd-1),ay=(1-zf)*(1-2*e.zy/H);
 const x=[g*s*2/Wd,0,0,g*(e.ox-c)*2/Wd],y=[0,(1+k)*s/H*2,(f*b-p0*a)*s/H*2,-(1+k)*e.camY*s/H*2],w=[0,k*s/H,-a*s/H,1-k*e.camY*s/H],R=[0,1,2,3].map(i=>[zf*x[i]+ax*w[i],zf*(y[i]-w[i])+ay*w[i],w[i]-(i===3?.55:0),w[i]]);
 return new Float32Array(R.flat())}
const LT={day:{A:[.62,.65,.7],S:[.62,.58,.5],fog:[.62,.7,.78]},gold:{A:[.5,.45,.48],S:[.85,.55,.28],fog:[.62,.45,.36]},dusk:{A:[.52,.48,.6],S:[.62,.5,.5],fog:[.3,.24,.36]},night:{A:[.52,.55,.63],S:[.72,.72,.7],fog:[.1,.13,.19]}};
/* e: the same frame settings body.js gets, plus: ground {key, make()->canvas, rect}, look, lines, crowd */
function draw(cx,e,sx,sy){
 const g=window.Body&&Body.gl();if(!g||bad)return false;
 try{if(gl!==g||Body.gen()!==init.gen){init(g);init.gen=Body.gen()}
 const w=Math.round(e.W*e.dpr),h=Math.round(e.H*e.dpr),cv=Body.cv();if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
 if(e.ground.key!==fk){const c=e.ground.make();gl.bindTexture(gl.TEXTURE_2D,tex);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  const an=gl.getExtension('EXT_texture_filter_anisotropic');if(an)gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,gl.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));c.width=c.height=1;fk=e.ground.key}
 if(e.house.key!==key){stands(e.house);key=e.house.key}
 if(e.board&&e.board.key!==bk){gl.bindTexture(gl.TEXTURE_2D,btex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,e.board.make());gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);bk=e.board.key}
 const M=cam(e),l=LT[e.tod]||LT.night,t=performance.now()/1000%600;
 gl.viewport(0,0,w,h);gl.stencilMask(255);gl.clearColor(...l.fog,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT|gl.STENCIL_BUFFER_BIT);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.disable(gl.STENCIL_TEST);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.activeTexture(gl.TEXTURE0);
 let q=P.g;gl.useProgram(q.p);gl.bindVertexArray(va.g);gl.bindTexture(gl.TEXTURE_2D,tex);gl.uniformMatrix4fv(q.u.M,false,M);gl.uniform1i(q.u.T,0);gl.uniform4fv(q.u.R,e.ground.rect);gl.uniform4f(q.u.L,e.los,e.fd,e.los!=null&&e.showLos?1:0,e.fd<100&&e.showLos!=null?1:0);gl.uniform4f(q.u.X,e.wet?1:0,e.snow?1:0,e.turf?1:0,e.tod==='night'?1:0);gl.uniform1f(q.u.t,t);gl.drawArrays(gl.TRIANGLES,0,nG);
 q=P.s;gl.useProgram(q.p);gl.bindVertexArray(va.s);gl.bindTexture(gl.TEXTURE_2D,btex);gl.uniformMatrix4fv(q.u.M,false,M);gl.uniform1i(q.u.B,0);gl.uniform3fv(q.u.S,l.S);gl.uniform3fv(q.u.A,l.A);gl.uniform3f(q.u.L1,-.4,-.5,.77);gl.uniform3fv(q.u.fog,l.fog);gl.drawArrays(gl.TRIANGLES,0,nS);
 if(nF){q=P.f;gl.useProgram(q.p);gl.bindVertexArray(va.f);gl.uniformMatrix4fv(q.u.M,false,M);gl.uniform4f(q.u.E,Math.min(2.6,e.rock||0),e.wave==null?-99:e.wave,e.wave==null?0:1,t);gl.uniform1f(q.u.N,e.tod==='night'||e.tod==='dusk'?(e.rock>0?1:.25):0);gl.uniform3fv(q.u.A,l.A);gl.uniform3fv(q.u.S,l.S);gl.uniform3fv(q.u.fog,l.fog);gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);gl.drawArraysInstanced(gl.TRIANGLES,0,6,nF);gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE)}
 if(gl.isContextLost())return false;
 cx.save();cx.setTransform(1,0,0,1,0,0);cx.globalCompositeOperation='copy';cx.drawImage(cv,sx||0,sy||0,w,h);cx.restore();return true}
 catch(x){console.warn('3D stadium off:',x&&x.message);bad=true;return false}}
return {draw,off:()=>bad,_n:()=>[nS,nF]}})();
