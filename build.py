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
out, menu = [], []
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
<section class="chapter" id="{cid}" style="--acc:{c['accent']}" data-n="{n}" data-term="{html.escape(c['term'])}" data-gloss="{html.escape(c['gloss'])}" data-title="{html.escape(c['title'])}">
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
    tl = f'<span class="m-try">{t["label"]}</span>' if t else ''
    menu.append(f'<li><a href="#{cid}" data-bg="{bg}" style="--acc:{c["accent"]}"><span class="m-n">{n}</span><span class="m-t">{c["title"]}{tl}</span><span class="m-k">{c["term"]}</span></a></li>')

mods = sorted(os.path.basename(p) for p in glob.glob(os.path.join(ROOT, 'assets', 'modules', '*.js')))
scripts = '\n'.join(['<script defer src="assets/core.js"></script>', '<script defer src="assets/fx.js"></script>'] +
                    [f'<script defer src="assets/modules/{m}"></script>' for m in mods])
page = (read('src/shell.html').replace('{{CHAPTERS}}', ''.join(out)).replace('{{MENU}}', ''.join(menu)).replace('{{SCRIPTS}}', scripts))
open(os.path.join(ROOT, 'index.html'), 'w', encoding='utf-8').write(page)
print(f'Built index.html: {total} chapters, {len(mods)} modules')
