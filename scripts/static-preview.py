"""Turn the Gatsby build into a static, relative-path preview that works under any URL prefix."""
import os, re, sys, shutil
src, dst = sys.argv[1], sys.argv[2]
shutil.rmtree(dst, ignore_errors=True)
os.makedirs(dst)

JS = r"""<script>(function(){
var d=document.documentElement;
document.querySelectorAll('.theme-toggle').forEach(function(b){b.addEventListener('click',function(){
 var n=d.dataset.theme==='dark'?'light':'dark';d.dataset.theme=n;try{localStorage.setItem('theme',n)}catch(e){}});});
var bar=document.querySelector('.reading-progress__bar'),body=document.getElementById('article-body');
var links=[].slice.call(document.querySelectorAll('.toc__item'));
function onScroll(){
 if(bar&&body){var r=body.getBoundingClientRect(),t=r.height-innerHeight;bar.style.transform='scaleX('+(t>0?Math.min(1,Math.max(0,-r.top/t)):1)+')';}
 var cur=null;links.forEach(function(li){var a=li.querySelector('a'),el=document.getElementById(decodeURIComponent(a.getAttribute('href').slice(1)));
  if(el&&el.getBoundingClientRect().top-120<=0)cur=li;});
 links.forEach(function(li,i){li.classList.toggle('is-active',cur?li===cur:i===0)});
}
addEventListener('scroll',onScroll,{passive:true});onScroll();
})();</script>"""

def rel(target, page_dir):
    # target is a root path like /blog/ or /static/x.woff2
    path, frag = (target.split('#', 1) + [''])[:2]
    if path.endswith('/') or path == '':
        path = path + 'index.html'
    r = os.path.relpath(path.lstrip('/') or 'index.html', page_dir or '.')
    return r + ('#' + frag if frag else '')

for root, _, files in os.walk(src):
    for f in files:
        sp = os.path.join(root, f)
        relp = os.path.relpath(sp, src)
        if relp.startswith(('page-data', '~partytown', '_gatsby')) or f.endswith(('.map', '.LICENSE.txt', '.js', '.json', '.xml', '.woff')):
            continue
        dp = os.path.join(dst, relp)
        os.makedirs(os.path.dirname(dp), exist_ok=True)
        if f.endswith('.html'):
            page_dir = os.path.dirname(relp)
            h = open(sp, encoding='utf-8').read()
            # drop Gatsby runtime and analytics scripts, keep the inline theme script (first <script> with localStorage)
            h = re.sub(r'<script(?![^>]*>\(function\(\)\{try\{var t=localStorage)[^>]*>.*?</script>', '', h, flags=re.S)
            h = re.sub(r'<link[^>]+rel="(?:preload|prefetch|modulepreload)"[^>]*>', '', h)
            def srcset(v):
                out = []
                for part in re.split(r',\s*', v.strip()):
                    url, _, size = part.partition(' ')
                    out.append((rel(url, page_dir) if url.startswith('/') else url) + (' ' + size if size else ''))
                return ','.join(out)
            h = re.sub(r'((?:data-)?(?:href|src|srcSet|srcset))="(/[^"]*)"', lambda m: f'{m[1]}="' + (
                srcset(m[2]) if m[1].lower().endswith('srcset') else rel(m[2], page_dir)) + '"', h)
            # gatsby-image leaves lazy images in data-src/data-srcset for its runtime, which is stripped
            h = re.sub(r'\sdata-(src|srcset)="', r' \1="', h)
            up = '../' * (len(page_dir.split('/')) if page_dir else 0)
            h = h.replace('url(/', 'url(' + up)
            h = h.replace('</head>', '<style>[data-main-image]{opacity:1 !important}[data-placeholder-image]{opacity:0 !important}</style></head>')
            h = h.replace('</body>', JS + '</body>')
            open(dp, 'w', encoding='utf-8').write(h)
        elif f.endswith('.css'):
            c = open(sp, encoding='utf-8').read()
            c = re.sub(r'url\(/', 'url(', c)
            open(dp, 'w', encoding='utf-8').write(c)
        else:
            shutil.copy2(sp, dp)
print(sum(len(fs) for _, _, fs in os.walk(dst)), 'files')
