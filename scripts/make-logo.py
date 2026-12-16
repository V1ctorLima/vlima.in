"""Regenerate .github/assets/logo-{light,dark}.svg (text as outlines, IBM Plex Mono).

Needs `npm install` (for the Fontsource files) and `pip install fonttools brotli`.
"""
import os, sys
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
FS=os.path.join(ROOT,'node_modules/@fontsource/ibm-plex-mono/files/')
def font(w): return TTFont(FS+f'ibm-plex-mono-latin-{w}-normal.woff2')
def text_path(f, s, x, y, size, spacing=0):
    cmap=f.getBestCmap(); gs=f.getGlyphSet(); upm=f['head'].unitsPerEm; sc=size/upm
    pen=SVGPathPen(gs, ntos=lambda v: ("%.1f" % v).rstrip("0").rstrip(".")); cx=x
    for ch in s:
        g=cmap[ord(ch)]
        tp=TransformPen(pen,(sc,0,0,-sc,cx,y)); gs[g].draw(tp)
        cx+=gs[g].width*sc+spacing
    return pen.getCommands(), cx
def build(theme):
    if theme=='light':
        bg,dot,ink,accent,muted,marker,tile_fg='#ffffff','#d5dbe8','#0f172a','#1f4fd8','#5b6478','#ffe066','#ffffff'
    else:
        bg,dot,ink,accent,muted,marker,tile_fg='#0c1018','#1f2735','#e7ebf3','#7d9dff','#9aa4b8','#ffe066','#0c1018'
    W,H=720,200
    f6,f4=font(600),font(400)
    # tile with section sign
    # measure § width
    gs=f6.getGlyphSet(); cm=f6.getBestCmap(); upm=f6['head'].unitsPerEm
    size=64; w=gs[cm[ord('§')]].width*size/upm
    tx,ty,ts=48,52,96
    secp,_=text_path(f6,'§',tx+(ts-w)/2,ty+ts/2+22,size)
    word_size=52
    # marker behind ".in"
    vx=172; vy=112
    vlima,after=text_path(f6,'vlima',vx,vy,word_size)
    dotin,end=text_path(f6,'.in',after,vy,word_size)
    tag,_=text_path(f4,'Field notes on detection engineering',vx+2,vy+40,17)
    tag2,_=text_path(f4,'& security automation',vx+2,vy+64,17)
    dots=''
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" role="img" aria-label="vlima.in">
  <rect width="{W}" height="{H}" rx="16" fill="{bg}"/>
  <defs><pattern id="d" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="12" cy="12" r="1.2" fill="{dot}"/></pattern></defs>
  <rect width="{W}" height="{H}" rx="16" fill="url(#d)"/>
  <rect x="{tx}" y="{ty}" width="{ts}" height="{ts}" rx="14" fill="{accent}"/>
  <path fill="{tile_fg}" d="{secp}"/>
  <rect x="{after-2:.1f}" y="{vy-24}" width="{end-after+6:.1f}" height="20" fill="{marker}" opacity="{0.95 if theme=='light' else 0.3}"/>
  <path fill="{ink}" d="{vlima}"/>
  <path fill="{accent}" d="{dotin}"/>
  <path fill="{muted}" d="{tag}"/>
  <path fill="{muted}" d="{tag2}"/>
</svg>
'''
import os
out=os.path.join(ROOT,'.github','assets'); os.makedirs(out,exist_ok=True)
for t in ('light','dark'):
    open(f'{out}/logo-{t}.svg','w').write(build(t))
