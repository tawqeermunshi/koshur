#!/usr/bin/env python3
"""Builds index.html from src/shell.html and the chapter files in chapters/.

Each chapter file starts with one HTML comment holding its settings as JSON,
then an <h2> headline, then the chapter body. Chapters are numbered by file
name order. Run:  python3 build.py
"""
import glob, html, json, os, re

ROOT = os.path.dirname(os.path.abspath(__file__))
read = lambda p: open(os.path.join(ROOT, p), encoding='utf-8').read()

chapters = []
for path in sorted(glob.glob(os.path.join(ROOT, 'chapters', '*.html'))):
    raw = open(path, encoding='utf-8').read()
    m = re.match(r'\s*<!--\s*(\{.*?\})\s*-->\s*<h2>(.*?)</h2>(.*)', raw, re.S)
    if not m:
        raise SystemExit(f'{path}: needs a JSON comment, then an <h2>, then the body')
    meta = json.loads(m.group(1)); meta['headline'] = m.group(2); meta['body'] = m.group(3).strip()
    chapters.append(meta)

total = len(chapters)
ends = []
for i, c in enumerate(chapters):
    prev = chapters[i-1] if i else None; nxt = chapters[i+1] if i+1 < total else None
    p = f'<a class="cn-prev" href="#{prev["id"]}">&larr; {i:02d} {prev["title"]}</a>' if prev else '<span></span>'
    if nxt:
        n_ = f'<a class="cn-next" href="#{nxt["id"]}" style="--acc:{nxt["accent"]}"><span>Next &middot; {i+2:02d} / {total}</span><b>{nxt["title"]}</b><i>{nxt["term"]}, {nxt["gloss"]}</i></a>'
    else:
        n_ = '<a class="cn-next" href="#index"><span>The end</span><b>Back to the index</b><i>Pick any chapter again</i></a>'
    ends.append(f'<nav class="ch-next" aria-label="Chapter navigation">{n_}<div class="cn-row">{p}<a class="cn-ix" href="#index">All chapters</a></div></nav>')
out, menu, tiles = [], [], []
for i, c in enumerate(chapters, 1):
    n = f'{i:02d}'; cid = c['id']
    toc = []
    def sub(mm):
        toc.append(mm.group(1)); k = len(toc)
        return f'<h3 class="eyebrow rv" id="{cid}-{k}">{mm.group(1)}</h3>'
    body = re.sub(r'<h3 class="sub">(.*?)</h3>', sub, c['body'], flags=re.S)
    toc_html = ''.join(f'<li><a href="#{cid}-{k}">{t}</a></li>' for k, t in enumerate(toc, 1))
    img = c.get('image')
    if img:
        plate = f'<div class="op-img" style="background-image:url(&quot;{img["src"]}&quot;)" role="img" aria-label="{html.escape(img["label"])}"></div>'
        credit = f'<a class="op-credit" href="{img["page"]}">{html.escape(img["label"])}. Photo: {html.escape(img["author"])}, {img["licence"]}</a>'
    else:
        plate = '<div class="op-img op-type" aria-hidden="true"><span lang="ks" dir="rtl">کٲشُر</span></div>'; credit = ''
    fx = f'<canvas class="fx" data-fx="{c["fx"]}" aria-hidden="true"></canvas>' if c.get('fx') else ''
    letters = ''.join(f'<span class="ch" style="--i:{k}">{ch}</span>' for k, ch in enumerate(c['term']))
    t = c.get('try')
    try_link = f'<a class="op-try" href="#{t["target"]}"><i></i>Try it: {t["label"]}</a>' if t else ''
    out.append(f'''
<section class="chapter" id="{cid}" style="--acc:{c['accent']}" data-n="{n}" data-term="{html.escape(c['term'])}" data-gloss="{html.escape(c['gloss'])}" data-title="{html.escape(c['title'])}" data-bridge="{html.escape(c.get('bridge',''))}">
  <div class="opener">
    {plate}{fx}
    <div class="op-shade"></div>
    <div class="op-in">
      <span class="op-n"><b>{n}</b> / {total} &nbsp;·&nbsp; {c['title']}</span>
      <p class="op-term" aria-hidden="true">{letters}</p>
      <span class="op-gloss"><i>{c['term']}</i>, {c['gloss']}</span>
      <h2 class="op-title">{c['headline']}</h2>
      {try_link}
    </div>
    {credit}
  </div>
  <div class="ch-body">
    <aside class="ch-aside"><div class="ch-stick"><span class="a-n">{n}</span><span class="a-term">{c['term']}</span><span class="a-gloss">{c['gloss']}</span><ol class="a-toc">{toc_html}</ol></div></aside>
    <div class="ch-main">
{body}
    </div>
  </div>
</section>''')
    bg = img['src'] if img else ''
    tstyle = f'--acc:{c["accent"]};' + (f'background-image:url(&quot;{bg}&quot;)' if bg else '')
    tiles.append(f'<li><a class="tile{"" if bg else " no-img"}" href="#{cid}" style="{tstyle}"><span class="t-n">{n}</span><span class="t-b"><i>{c["term"]}</i><b>{c["title"]}</b><em>{c["headline"]}</em>' + (f'<span class="t-try">{t["label"]}</span>' if t else '') + '</span></a></li>')
    tl = f'<span class="m-try">{t["label"]}</span>' if t else ''
    menu.append(f'<li><a href="#{cid}" data-bg="{bg}" style="--acc:{c["accent"]}"><span class="m-n">{n}</span><span class="m-t">{c["title"]}{tl}</span><span class="m-k">{c["term"]}</span></a></li>')

import hashlib
def ver(rel):
    return hashlib.md5(open(os.path.join(ROOT, rel), 'rb').read()).hexdigest()[:8]
# ---- the film: the scroll-driven opening, one scene per chapter ----
film_cfg = json.loads(read('src/film.json'))
def scene(sid, n, title, term, gloss, fm, img, href, more):
    lines = ''.join(f'<p class="f-line">{html.escape(l)}</p>' for l in fm['lines'])
    pr = fm.get('prop', '')
    prop = '<div class="f-prop f-glyph" lang="ks" dir="rtl" aria-hidden="true">کٲشُر</div>' if pr == 'glyph' else (f'<div class="f-prop" data-clone="{pr}"></div>' if pr else '')
    pic = (f'<figure class="f-print{"" if pr else " big"}"><div style="background-image:url(&quot;{img["src"]}&quot;)" role="img" aria-label="{html.escape(img["label"])}"></div><figcaption><a href="{img["page"]}">{html.escape(img["label"])}. Photo: {html.escape(img["author"])}, {img["licence"]}</a></figcaption></figure>') if img else ''
    link = f'<a class="f-more" href="{href}">{more}</a>' if href else ''
    return (f'<article class="f-scene" data-n="{n}" data-title="{html.escape(title)}" data-wall="{fm["wall"]}" data-floor="{fm["floor"]}" data-ink="{fm["ink"]}">'
            f'<p class="f-term" aria-hidden="true">{term}</p><p class="f-gloss">{gloss}</p>{pic}{prop}<div class="f-lines">{lines}</div>{link}</article>')
fi = film_cfg['intro']; fe = film_cfg['end']
scenes = [scene('intro', '00', fi['title'], fi['term'], 'an open introduction to Kashmiri culture', fi, fi.get('image'), '', '')]
for i, c in enumerate(chapters, 1):
    if c.get('film'):
        scenes.append(scene(c['id'], f'{i:02d}', c['title'], c['term'], c['gloss'], c['film'], c.get('image'), '#' + c['id'], f'Read the chapter: {c["title"]} &rarr;'))
scenes.append(scene('end', f'{total:02d}', fe['title'], fe['term'], '', fe, None, '#' + chapters[0]['id'], 'Read the whole story &rarr;'))
film = '<section class="film home-only" id="top"><div class="f-stage"><div class="f-wall"></div><div class="f-floor"></div>' + ''.join(scenes) + '<div class="f-hint" aria-hidden="true">scroll</div></div></section>'

mods = sorted(os.path.basename(p) for p in glob.glob(os.path.join(ROOT, 'assets', 'modules', '*.js')))
scripts = '\n'.join([f'<script defer src="assets/core.js?v={ver("assets/core.js")}"></script>', f'<script defer src="assets/fx.js?v={ver("assets/fx.js")}"></script>', f'<script defer src="assets/film.js?v={ver("assets/film.js")}"></script>'] +
                    [f'<script defer src="assets/modules/{m}?v={ver("assets/modules/" + m)}"></script>' for m in mods])
page = (read('src/shell.html').replace('href="assets/koshur.css"', f'href="assets/koshur.css?v={ver("assets/koshur.css")}"').replace('{{CHAPTERS}}', ''.join(out)).replace('{{MENU}}', ''.join(menu)).replace('{{SCRIPTS}}', scripts).replace('{{CATALOG}}', ''.join(tiles)).replace('{{TOTAL}}', str(total)).replace('{{FILM}}', film))
open(os.path.join(ROOT, 'index.html'), 'w', encoding='utf-8').write(page)
print(f'Built index.html: {total} chapters, {len(mods)} modules')
