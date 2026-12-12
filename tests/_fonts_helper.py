import asyncio, random
from playwright.async_api import async_playwright
FD='http://fonts.local/'
def ff(fam,pkg,w,st):return f"@font-face{{font-family:'{fam}';font-style:{st};font-weight:{w};src:url({FD}{pkg}/files/{pkg}-latin-{w}-{st}.woff2) format('woff2')}}"
FONTCSS=''.join([ff('Permanent Marker','permanent-marker',400,'normal')]+[ff('Archivo Narrow','archivo-narrow',w,'normal') for w in (400,600,700)]+[ff('Barlow Condensed','barlow-condensed',w,st) for w in (600,700,800) for st in ('normal','italic')])
SIZES={'phone':(400,860),'duo_open':(860,900),'laptop':(1440,860)}
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for name,(w,h) in SIZES.items():
      pg=await b.new_page(viewport={'width':w,'height':h},device_scale_factor=1)
      await pg.route('https://fonts.googleapis.com/**',lambda r:r.fulfill(status=200,content_type='text/css',body=FONTCSS))
      await pg.route('http://fonts.local/**',lambda r:r.fulfill(status=200,content_type='font/woff2',body=open('/tmp/fonts/node_modules/@fontsource/'+r.request.url.split('fonts.local/')[1],'rb').read()))
      errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
      await pg.goto('http://localhost:8765/index.html');await pg.wait_for_timeout(3200)
      await pg.screenshot(path=f'/tmp/r_{name}_menu.png')
      await pg.click('#mEx');await pg.wait_for_timeout(400)
      if name=='phone': await pg.screenshot(path=f'/tmp/r_{name}_setup.png')
      await pg.click('#start')
      cpu_shot=False
      for i in range(160):
        await pg.wait_for_timeout(250)
        if await pg.evaluate("!!document.querySelector('#call .pb [data-p]')") and await pg.evaluate('Field.phase')=='pre': break
        if not cpu_shot and await pg.evaluate("!!document.querySelector('#call [data-d]')"):
          await pg.wait_for_timeout(300);await pg.screenshot(path=f'/tmp/r_{name}_def.png');cpu_shot=True
        s=await pg.query_selector('#aSkip')
        if s and await s.is_visible() and cpu_shot: await s.click()
      await pg.screenshot(path=f'/tmp/r_{name}_call.png')
      await (await pg.query_selector('#call button[data-p="mesh"]')).click();await pg.wait_for_timeout(300)
      await pg.screenshot(path=f'/tmp/r_{name}_pre.png')
      await pg.click('#aSnap');await pg.wait_for_timeout(1400)
      await pg.screenshot(path=f'/tmp/r_{name}_live.png')
      await pg.keyboard.press('2');await pg.wait_for_timeout(900)
      await pg.screenshot(path=f'/tmp/r_{name}_after.png')
      print(name,errs)
      await pg.close()
    await b.close()
asyncio.run(main())
