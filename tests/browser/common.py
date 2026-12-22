"""Shared setup for the Playwright browser tests.

Run a local server from the repo root first:  python3 -m http.server 8765
Env vars (all optional):
  GAMEDAY_URL   base URL of the game        (default http://localhost:8765)
  CHROME_PATH   a Chrome/Chromium binary     (default: Playwright's bundled Chromium)
  GAMEDAY_OUT   where screenshots are saved  (default tests/out)
  GD3D=1        play with the 3D players and stadium. Off by default: without a graphics chip 3D draws at a few frames a
                second, so most tests use the drawn field (what a phone without 3D gets). threeqa.py always uses 3D
  FONTS_DIR     a local node_modules/@fontsource folder to serve the game's fonts offline
"""
import os, asyncio, random
from playwright.async_api import async_playwright
BASE=os.environ.get('GAMEDAY_URL','http://localhost:8765').rstrip('/')
OUT=os.environ.get('GAMEDAY_OUT',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','out'))
os.makedirs(OUT,exist_ok=True)
_cp=os.environ.get('CHROME_PATH')
CHROME={'executable_path':_cp} if _cp else {}
CHROME3D=dict(CHROME)
if os.environ.get('GD3D')!='1':CHROME=dict(CHROME,args=['--disable-3d-apis'])
FONTS_DIR=os.environ.get('FONTS_DIR')
FD='http://fonts.local/'
def ff(fam,pkg,w,st):return f"@font-face{{font-family:'{fam}';font-style:{st};font-weight:{w};src:url({FD}{pkg}/files/{pkg}-latin-{w}-{st}.woff2) format('woff2')}}"
FONTCSS=''.join([ff('Permanent Marker','permanent-marker',400,'normal')]+[ff('Archivo Narrow','archivo-narrow',w,'normal') for w in (400,600,700)]+[ff('Barlow Condensed','barlow-condensed',w,st) for w in (600,700,800) for st in ('normal','italic')])
async def fonts(pg):
  """Serve the game's web fonts from FONTS_DIR when there is no internet; otherwise do nothing."""
  if not FONTS_DIR:return
  await pg.route('https://fonts.googleapis.com/**',lambda r:r.fulfill(status=200,content_type='text/css',body=FONTCSS))
  await pg.route('http://fonts.local/**',lambda r:r.fulfill(status=200,content_type='font/woff2',body=open(os.path.join(FONTS_DIR,r.request.url.split('fonts.local/')[1]),'rb').read()))
