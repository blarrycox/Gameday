"""Practice field and the on-field moves, by touch: pocket arrows, pump fake, going up for a deep ball, the six running moves, the quarterback slide,
playing defense (switch, hit, swat, pick), tired backs, and that practice never touches a save. Fails on buttons that overlap, spill off the field or are too small.
  python3 tests/browser/movesqa.py [sizes] [drive|classic] [off|def|back]      pictures in tests/out/mv_*.png"""
import sys
from common import *
SZ={'phone':(390,844),'small':(360,640),'duoC':(466,678),'duoR':(669,950),'duoRL':(950,669),'ipadP':(820,1180),'ipadL':(1180,820),'lt':(1440,860),'phL':(844,390)}
BTN="""()=>{const st=document.querySelector('#stage').getBoundingClientRect(),sd=document.querySelector('#game .side').getBoundingClientRect(),B=[...document.querySelectorAll('#acts button')].filter(b=>b.getBoundingClientRect().width).map(b=>[b.textContent.trim()||b.id,b.getBoundingClientRect(),b]),bad=[];
 const cover=innerWidth<600?Math.min(st.bottom,sd.top>st.top+60?sd.top:1e9):st.bottom;
 for(const [n,r,b] of B){if(r.height<44||r.width<44)bad.push(n+' is small '+Math.round(r.width)+'x'+Math.round(r.height));if(r.left<st.left-1||r.right>st.right+1||r.bottom>cover+1)bad.push(n+' spills out');if(b.scrollWidth>b.clientWidth+1)bad.push(n+' text cut off');
  for(const [m,q] of B)if(m!==n&&r.left<q.right-1&&q.left<r.right-1&&r.top<q.bottom-1&&q.top<r.bottom-1)bad.push(n+' overlaps '+m)}
 return [bad,B.map(b=>b[0]).join('|'),Field.dMode()]}"""
async def run(b,n,look,parts):
  w,h=SZ[n];c=await b.new_context(viewport={'width':w,'height':h},has_touch=n!='lt',device_scale_factor=2);pg=await c.new_page();await fonts(pg);errs=[];bad=[]
  pg.on('pageerror',lambda e:errs.append(str(e)))
  await pg.goto(BASE+'/index.html');await pg.evaluate("l=>{localStorage.clear();localStorage.setItem('gd-pref',JSON.stringify({look:l,tips:{air:1,call:1,pocket:1,run:1,def:1,kick:1,dctl:1}}))}",look);await pg.reload();await pg.wait_for_timeout(700)
  shot=lambda k:pg.screenshot(path=f'{OUT}/mv_{n}_{look}_{k}.png')
  async def until(js,ms=6000):
    for i in range(ms//30):
      if await pg.evaluate(js):return True
      await pg.wait_for_timeout(30)
    return False
  async def chk(k,want,mode=None):
    r=await pg.evaluate(BTN)
    if mode and r[2]!=mode:return False  # the tackle or catch came first, and the buttons went with it: look again next play
    bad.extend(f'{k}: {x}' for x in r[0])
    for x in want.split('|'):
      if x not in r[1].split('|'):bad.append(f'{k}: no "{x}" button, saw {r[1]}')
    return True
  keys0=await pg.evaluate("Object.keys(localStorage).filter(k=>k!=='gd-pref'&&k!=='gd-q').sort().join()")
  await pg.click('#mPrac');
  if not await until("!!document.querySelector('.prc')&&!!document.querySelector('#call [data-p=iz]')"):bad.append('practice did not open')
  if await pg.evaluate("document.querySelector('#bC').textContent+document.querySelector('#acts').textContent.replace('Call a play','')"):bad.append('practice shows a clock or game buttons')
  if not await pg.query_selector('.prg'):await pg.click('[data-ps=set]')
  await pg.wait_for_timeout(250);await shot('setup')
  ov=await pg.evaluate("()=>{const c=document.querySelector('#call');return [...document.querySelectorAll('.prc *')].filter(e=>e.scrollWidth>e.clientWidth+2&&!/SELECT|OPTION|OPTGROUP/.test(e.tagName)).map(e=>e.className+e.textContent.slice(0,20)).concat(c.scrollWidth>c.clientWidth+2?['sheet is wider than its panel']:[])}")
  bad+= [f'practice setup spills: {x}' for x in ov]
  await pg.select_option('[data-pr=form]','dime');await pg.wait_for_timeout(120);await pg.select_option('[data-pr=cov]','man');await pg.wait_for_timeout(120);await pg.select_option('[data-pr=spot]','50');await pg.wait_for_timeout(120)
  r=await pg.evaluate("()=>[Field.state.info.dform,Field.state.info.pcov,Field.state.los]")
  if r[0]!='dime' or r[1]!='man' or r[2]!=50:bad.append(f'setup not used: {r}')
  await pg.click('[data-ps=set]');await pg.wait_for_timeout(150)
  tap=lambda s:pg.evaluate("s=>{const e=document.querySelector(s);if(e)e.click();return !!e}",s)
  async def play(p):
    if not await until("!!document.querySelector('#call [data-p=iz]')",9000):bad.append(f'no play sheet before {p}');return False
    await tap(f'#call [data-p={p}]');await pg.wait_for_timeout(60)
    if await pg.query_selector('#aCoach,#aDrive,#aTO,#pBack'):bad.append('practice shows game-only buttons')
    await tap('#aSnap');return True
  if 'off' in parts:
    # pocket: hold an arrow with one finger while the other aims; letting go of the arrow must not throw
    await play('dagger');await until("Field.inPocket()&&Field.state.t>.5");await chk('pocket','Pump fake|Scramble|Throw away|aL|aR');x0=await pg.evaluate("Field.state.qb.x")
    await pg.evaluate("""()=>{const A=document.querySelector('#aR'),c=document.querySelector('#stage canvas'),r=c.getBoundingClientRect(),P=(t,e,id,x,y)=>e.dispatchEvent(new PointerEvent(t,{bubbles:true,pointerId:id,clientX:x,clientY:y,isPrimary:id===1}));A.setPointerCapture=c.setPointerCapture=()=>{};
      P('pointerdown',A,1,5,5);P('pointerdown',c,2,r.left+r.width/2,r.top+r.height*.4);window.__up=()=>{P('pointerup',A,1,5,5)};window.__aimoff=()=>P('pointercancel',c,2,0,0)}""")
    await pg.wait_for_timeout(330);await shot('pocket');x1=await pg.evaluate("Field.state.qb.x");await pg.evaluate("__up()");await pg.wait_for_timeout(50)
    if x1-x0<.6:bad.append(f'arrow did not move the quarterback ({x0:.1f} to {x1:.1f})')
    if await pg.evaluate("Field.state.phase==='live'&&Field.state.ball.state==='air'"):bad.append('letting go of the arrow threw the ball')
    await tap('#aAway');await until("Field.phase==='pre'",9000)
    # pump fake keeps the ball
    await play('dagger');await until("Field.inPocket()&&Field.state.t>.6");await tap('#aPump')
    r=await pg.evaluate("()=>[Field.state.pumpN,Field.state.ball.state]")
    if r!=[1,'held']:bad.append(f'pump fake: {r}')
    # a receiver goes up for a deep one
    got=False
    for k in range(6):
      if k:await play('verts')
      if not await until("Field.inPocket()&&Field.state.t>1.15",4000):await until("Field.phase==='pre'",9000);continue
      await pg.evaluate("()=>{const s=Field.state,r=s.O.find(p=>p.pos==='WR1');Field.throwSpot(r.x,r.y+15,'touch')}")
      if await pg.evaluate("Field.canGo()"):
        if not got:await chk('air','Go up for it');await shot('air')
        got=True;await pg.evaluate("document.querySelector('#aGo').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))")
        if not await pg.evaluate("!Field.state.ball.goQ===false||Field.state.phase!=='live'"):bad.append('go up did nothing')
        await until("Field.phase==='pre'",9000);break
      await until("Field.phase==='pre'",9000)
    if not got:bad.append('never got a deep ball to go up for')
    # runs: all six moves
    for m,key in [('#aTruck','truckCd'),('#aHurd','hurdCd'),('#aDive','dv'),('#aJuke','jukeCd'),('#aSpin','spinCd'),('#aStiff','stiffCd')]:
      await play('iz')
      if not await until("Field.state.carrier&&Field.state.phase==='live'&&Math.hypot(Field.state.carrier.vx,Field.state.carrier.vy)>2.5&&document.querySelector('#aTruck')",5000):bad.append('never got the handoff');continue
      if m=='#aTruck':await chk('run','Juke|Spin|Stiff arm|Truck|Hurdle|Dive')
      r=await pg.evaluate("([m,k])=>{document.querySelector(m).click();const s=Field.state;return s.phase!=='live'||!!s[k]}",[m,key])
      if not r:bad.append(f'{m} did nothing')
      if m in('#aTruck','#aHurd'):await pg.wait_for_timeout(120);await shot(m[2:].lower())
      await until("Field.phase==='pre'",12000)
    # quarterback slides
    await play('dagger');await until("Field.inPocket()&&Field.state.t>.5");await tap('#aScr');await pg.wait_for_timeout(250);await chk('scramble','Slide|Truck');await tap('#aDive')
    r=await pg.evaluate("()=>Field.state.res&&[Field.state.res.kind,Field.state.res.slide]")
    if r!=['run',True]:bad.append(f'slide: {r}')
    await until("Field.phase==='pre'",9000)
    t=await pg.inner_text('.prc .sh span')
    if 'plays' not in t:bad.append(f'no practice tally: {t}')
    if not await pg.query_selector('#aAgain'):bad.append('no "Again" button')
    await shot('again')
  if 'def' in parts:
    # defense
    await pg.click('[data-ps=d]');await pg.wait_for_timeout(300);await tap('#aCtl');await pg.wait_for_timeout(300)
    if not await pg.evaluate("!!Field.state.ctl"):bad.append('Play defense did not give you a defender')
    await chk('before their snap','Just watch');await shot('dpre')
    # tap a defender to be him
    r=await pg.evaluate("""()=>{const s=Field.state,d=s.D.find(q=>q.pos==='S1'),p=Field._scr(d.x,d.y+.8),c=document.querySelector('#stage canvas'),r=c.getBoundingClientRect();c.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerId:7,clientX:r.left+p[0],clientY:r.top+p[1]}));return [s.ctl.pos,p,[r.width,r.height]]}""")
    if r[0]!='S1':bad.append(f'tapping a defender picked {r}')
    seen=set()
    for k in range(16):
      if seen>={'held','air','run'}:break
      if not await until("!!document.querySelector('#call [data-d=zone]')&&Field.phase==='pre'",9000):bad.append('defense sheet missing');break
      await tap('#call [data-d=zone]');await pg.wait_for_timeout(60)
      for i in range(120):
        m=await pg.evaluate("Field.dMode()")
        if m and m not in seen:
          await pg.wait_for_timeout(30)
          if await pg.evaluate("Field.dMode()")!=m:continue
          if not await chk('defense '+m,{'air':'Pick it|Swat|Switch','run':'Big hit|Switch','held':'Rush / hit|Switch'}[m],m):continue
          await shot('d_'+m);seen.add(m)
          a=await pg.evaluate("Field.state.ctl.pos");await tap('#aSw');z=await pg.evaluate("Field.state.ctl.pos")
          if a==z and await pg.evaluate("Field.state.phase==='live'"):bad.append('switch did not switch')
          await tap({'air':'#aSwat','run':'#aHit','held':'#aHit'}[m])
        if await pg.evaluate("Field.phase!=='live'"):break
        await pg.wait_for_timeout(25)
    if not seen>={'held','air','run'}:bad.append(f'only saw {seen} on defense')
  if await pg.evaluate("Object.keys(localStorage).filter(k=>k!=='gd-pref'&&k!=='gd-q').sort().join()")!=keys0:bad.append('practice wrote to storage')
  await pg.click('#quit');await pg.wait_for_timeout(200)
  if not await pg.is_visible('#menu'):bad.append('Menu button did not leave practice')
  names=[]
  if 'back' in parts:
    # tired backs in a real game
    r=await pg.evaluate("""()=>{App.pref.wd=false;const W=Season.newLeague({mode:'season',follow:'lsu'});App.startGame({A:Season.team(W,'uga'),H:Season.team(W,'lsu'),user:1,qlen:300,diff:2});const g=CFB.g;g.kick=false;g.poss=1;g.ball=20;g.down=1;g.togo=10;g.drive={team:1,start:20,plays:0,q:1,clock:300,ot:0};document.querySelectorAll('.venue,.ctoss').forEach(e=>e.remove());App._next();return !!g.T[1].t.roster.RB2}""")
    for k in range(9):
      if await until("!!document.querySelector('#call [data-p=iz],#fYes')",9000) and await pg.query_selector('#fYes'):await tap('#fYes')  # a flag asks first
      if not await until("!!document.querySelector('#call [data-p=iz]')",9000):bad.append('game: no play sheet');break
      await pg.evaluate("()=>{const g=CFB.g;g.down=1;g.togo=10;g.ball=20;g.clock=250}")
      await tap('#call [data-p=iz]');await pg.wait_for_timeout(40);names.append(await pg.evaluate("()=>[Field.state.O.find(p=>p.pos==='RB').rk,(document.querySelector('#pBack')||{}).textContent]"))
      if k==1:await shot('back')
      if k==3:
        a=names[-1][0];await tap('#pBack');z=await pg.evaluate("Field.state.O.find(p=>p.pos==='RB').rk")
        if a==z:bad.append('Back button did not swap')
      await tap('#aSnap');await until("Field.state.carrier&&document.querySelector('#aDive')",5000);await pg.wait_for_timeout(200);await tap('#aDive');await until("!Field.state||Field.phase!=='live'",9000);await pg.wait_for_timeout(1500)
    r=await pg.evaluate("()=>Object.values(CFB.g.T[1].pl).filter(p=>p.car).map(p=>[p.pos,p.car])")
    if len(r)<2:bad.append(f'second back never carried: {r} {names}')
  await c.close();return bad,errs,names
async def main():
  a=sys.argv[1:];S=[x for x in a if x in SZ] or [x for x in SZ if x!='small'];parts=[x for x in a if x in('off','def','back')] or ['off','def','back'];looks=[x for x in a if x in('drive','classic')] or ['drive']
  async with async_playwright() as p:
    b=await p.chromium.launch(**CHROME);ok=True
    for n in S:
      for l in looks:
        try:bad,errs,nm=await run(b,n,l,parts)
        except Exception as e:bad,errs,nm=[f'stopped: {str(e)[:300]}'],[],[]
        print(n,l,'OK' if not bad and not errs else 'FAIL',bad,errs[:3],flush=True);ok&=not bad and not errs
    await b.close();print('ALL OK' if ok else 'PROBLEMS');sys.exit(0 if ok else 1)
asyncio.run(main())
