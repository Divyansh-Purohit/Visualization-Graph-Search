#!/usr/bin/env python3
"""Assemble the two Principles of Flight study pages from fragments.

Fragments:
  en/chNN.html, hi/chNN.html  -> chapter bodies (one <section class="chapter"> each)
  svg/NAME.svg                -> shared diagrams, referenced as <!--svg:NAME|caption-->
Topics inside a chapter are <div class="topic" id="..."><h3>Title</h3>...</div>.
"""
import re, pathlib, html

ROOT = pathlib.Path(__file__).resolve().parent
OUT = ROOT.parent

LANG = {
    "en": dict(file="Principles_of_Flight_Simple_English.html",
               other="Principles_of_Flight_Hinglish.html", other_label="हिं Hinglish version",
               title="Principles of Flight: Simple Notes (Ch 1–16)",
               sub="Easy explanations of every concept in chapters 1–16, with diagrams and interactive tools.",
               search="Search topics…", done="Done", progress="chapters done",
               index="Index", top="Top", dark="Dark mode", prev="Previous", next="Next"),
    "hi": dict(file="Principles_of_Flight_Hinglish.html",
               other="Principles_of_Flight_Simple_English.html", other_label="EN English version",
               title="Principles of Flight: Aasaan Notes (Ch 1–16)",
               sub="Chapter 1–16 ke saare concepts, simple Hinglish mein, diagrams aur interactive tools ke saath.",
               search="Topic dhoondo…", done="Ho gaya", progress="chapters complete",
               index="Index", top="Upar", dark="Dark mode", prev="Pichhla", next="Agla"),
}

CSS = r"""
:root{--bg:#f7f6f2;--card:#fff;--ink:#1c1c1e;--muted:#62666d;--line:#e3e0d9;--acc:#1d4ed8;--acc-soft:#e8eefc;
--key:#065f46;--key-soft:#e7f6ef;--tip:#92400e;--tip-soft:#fff6e5;--warn:#9f1239;--warn-soft:#fdecef;--side:280px;
--svg-ink:#1c1c1e;--svg-blue:#2563eb;--svg-red:#dc2626;--svg-green:#059669;--svg-orange:#d97706;--svg-grey:#9ca3af;--svg-fill:#e5e7eb}
body.dark{--bg:#121316;--card:#1b1d22;--ink:#e8e8ea;--muted:#a0a4ab;--line:#2d3038;--acc:#7aa2ff;--acc-soft:#1e2740;
--key:#6ee7b7;--key-soft:#13281f;--tip:#fbbf24;--tip-soft:#2a2210;--warn:#fda4af;--warn-soft:#2c1419;
--svg-ink:#e8e8ea;--svg-blue:#7aa2ff;--svg-red:#f87171;--svg-green:#34d399;--svg-orange:#fbbf24;--svg-grey:#6b7280;--svg-fill:#2d3038}
*{box-sizing:border-box}html{scroll-behavior:smooth;scroll-padding-top:16px}
body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.7 -apple-system,BlinkMacSystemFont,"Segoe UI",Inter,Roboto,sans-serif}
#side{position:fixed;top:0;left:0;bottom:0;width:var(--side);background:var(--card);border-right:1px solid var(--line);display:flex;flex-direction:column;z-index:20;transition:transform .25s}
#side header{padding:16px 16px 10px;border-bottom:1px solid var(--line)}
#side header b{display:block;font-size:1rem;line-height:1.3}
#side .bar{height:6px;background:var(--line);border-radius:4px;margin:10px 0 4px;overflow:hidden}
#side .bar i{display:block;height:100%;width:0;background:var(--key);transition:width .3s}
#side small{color:var(--muted);font-size:.78rem}
#q{width:100%;margin-top:10px;padding:8px 10px;border:1px solid var(--line);border-radius:8px;background:var(--bg);color:var(--ink);font:inherit;font-size:.9rem}
#toc{overflow-y:auto;padding:8px 6px 40px;flex:1}
#toc details{margin:2px 0}#toc summary{list-style:none;cursor:pointer;padding:6px 10px;border-radius:7px;font-weight:600;font-size:.9rem;display:flex;gap:8px;align-items:baseline}
#toc summary::-webkit-details-marker{display:none}
#toc summary:hover{background:var(--acc-soft)}#toc summary .n{color:var(--muted);min-width:22px;font-variant-numeric:tabular-nums}
#toc summary.done .n::after{content:" ✓";color:var(--key)}
#toc a{display:block;padding:3px 10px 3px 40px;font-size:.84rem;color:var(--muted);text-decoration:none;border-radius:6px;line-height:1.4}
#toc a:hover,#toc a.on{color:var(--acc);background:var(--acc-soft)}
#toc .hide{display:none}
#tools{display:flex;gap:6px;padding:10px 12px;border-top:1px solid var(--line);flex-wrap:wrap}
#tools button,#tools a{flex:1;font:inherit;font-size:.78rem;padding:6px 8px;border:1px solid var(--line);background:var(--bg);color:var(--ink);border-radius:7px;cursor:pointer;text-decoration:none;text-align:center;white-space:nowrap}
#menu{display:none;position:fixed;top:12px;left:12px;z-index:30;border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:8px;padding:8px 12px;font-size:1rem}
main{margin-left:var(--side);padding:40px 48px 120px;max-width:calc(var(--side) + 960px)}
.hero h1{font-size:2.1rem;line-height:1.2;margin:0 0 8px;letter-spacing:-.02em}.hero p{color:var(--muted);margin:0 0 24px}
.chgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px;margin-bottom:40px}
.chgrid a{display:block;padding:12px 14px;background:var(--card);border:1px solid var(--line);border-radius:12px;text-decoration:none;color:var(--ink);font-weight:600;font-size:.92rem;line-height:1.35}
.chgrid a span{display:block;color:var(--muted);font-weight:500;font-size:.78rem}
.chgrid a:hover{border-color:var(--acc)}
section.chapter{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:30px 36px 20px;margin:0 0 36px}
section.chapter>h2{font-size:1.75rem;margin:0 0 4px;letter-spacing:-.01em}
.chhead{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}
.chhead .tag{font-size:.75rem;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:var(--acc)}
.chhead label{font-size:.85rem;color:var(--muted);cursor:pointer;user-select:none}
.intro{color:var(--muted);font-size:1.02rem;margin:4px 0 8px}
.topic{border-top:1px dashed var(--line);padding-top:6px;margin-top:22px}
.topic>h3{font-size:1.2rem;margin:10px 0 8px;cursor:pointer;display:flex;gap:8px;align-items:baseline}
.topic>h3::before{content:"▾";color:var(--acc);font-size:.9rem;transition:transform .2s}
.topic.closed>h3::before{transform:rotate(-90deg)}
.topic.closed>*:not(h3){display:none}
h4{font-size:1.02rem;margin:16px 0 6px}
.box{border-radius:12px;padding:12px 16px;margin:12px 0;font-size:.96rem}
.box>b:first-child{display:block;margin-bottom:2px}
.key{background:var(--key-soft);border:1px solid color-mix(in srgb,var(--key) 30%,transparent)}.key>b:first-child{color:var(--key)}
.tip{background:var(--tip-soft);border:1px solid color-mix(in srgb,var(--tip) 30%,transparent)}.tip>b:first-child{color:var(--tip)}
.warn{background:var(--warn-soft);border:1px solid color-mix(in srgb,var(--warn) 30%,transparent)}.warn>b:first-child{color:var(--warn)}
.eq{font-family:ui-monospace,Menlo,monospace;background:var(--acc-soft);padding:8px 12px;border-radius:8px;display:inline-block;margin:6px 0;font-size:.95rem}
.analogy{border-left:4px solid var(--acc);padding:4px 0 4px 14px;margin:12px 0;font-style:italic;color:var(--ink)}
table{width:100%;border-collapse:collapse;font-size:.92rem;margin:10px 0}
th,td{text-align:left;padding:8px 10px;border-bottom:1px solid var(--line);vertical-align:top}
th{font-size:.76rem;text-transform:uppercase;letter-spacing:.05em;color:var(--muted)}
figure{margin:16px 0;text-align:center}figure svg{max-width:100%;height:auto}
figcaption{font-size:.84rem;color:var(--muted);margin-top:4px}
.sk{stroke:var(--svg-ink);fill:none;stroke-width:2}.sb{stroke:var(--svg-blue)}.sr{stroke:var(--svg-red)}.sg{stroke:var(--svg-green)}.so{stroke:var(--svg-orange)}.sgr{stroke:var(--svg-grey)}
.t{fill:var(--svg-ink);font-size:14px}.tb{fill:var(--svg-blue)}.tr{fill:var(--svg-red)}.tg{fill:var(--svg-green)}.to{fill:var(--svg-orange)}.tm{fill:var(--svg-grey)}
.fl{fill:var(--svg-fill)}.fb{fill:var(--svg-blue)}.fr{fill:var(--svg-red)}.fg{fill:var(--svg-green)}.fo{fill:var(--svg-orange)}.fk{fill:var(--svg-ink)}.nf{fill:none}.dash{stroke-dasharray:6 5}.thin{stroke-width:1.2}.thick{stroke-width:3.5}
svg text{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
ul,ol{padding-left:22px}li{margin:3px 0}
code{background:var(--acc-soft);padding:1px 6px;border-radius:5px;font-size:.88em}
.widget{border:1px solid var(--acc);border-radius:14px;padding:14px 18px;margin:16px 0;background:color-mix(in srgb,var(--acc-soft) 50%,var(--card))}
.widget .wt{font-weight:700;color:var(--acc);font-size:.92rem;margin-bottom:6px}
.widget input[type=range]{width:100%}
.widget .row{display:flex;gap:16px;flex-wrap:wrap;align-items:center;font-size:.92rem}
.widget button,.widget select{font:inherit;font-size:.88rem;padding:5px 12px;border-radius:8px;border:1px solid var(--line);background:var(--card);color:var(--ink);cursor:pointer}
.widget button:hover{border-color:var(--acc)}
.widget.quiz .qcard{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:10px 12px;margin:10px 0}
.widget.quiz .qq{margin-bottom:6px;line-height:1.5}
.widget.quiz .opt{display:block;width:100%;text-align:left;margin:5px 0;padding:7px 10px;line-height:1.4}
.widget.quiz .opt .ol{display:inline-block;width:1.4em;font-weight:700;color:var(--muted)}
.widget.quiz .opt:disabled{cursor:default;opacity:.75}
.widget.quiz .opt.ok{background:rgba(22,163,74,.16);border-color:#16a34a;opacity:1}
.widget.quiz .opt.bad{background:rgba(220,38,38,.14);border-color:#dc2626;opacity:1}
.widget.quiz .qexp{display:none;margin-top:6px;padding:8px 10px;border-radius:8px;background:var(--bg);font-size:.9rem;line-height:1.5}
.widget.quiz .qscore{flex:1}
.widget .hint{font-size:.82rem;color:var(--muted);margin-bottom:4px}
.widget .chips{gap:6px}
.widget .chips button{padding:3px 10px}

.widget .out{font-family:ui-monospace,Menlo,monospace;font-size:.92rem}
.widget svg{width:100%;height:auto;max-height:280px}
.chnav{display:flex;justify-content:space-between;margin-top:26px;font-size:.9rem}.chnav a{color:var(--acc);text-decoration:none}
mark{background:#fde68a;color:#000;border-radius:3px}
#totop{position:fixed;right:18px;bottom:18px;border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:999px;padding:8px 14px;cursor:pointer;font:inherit;font-size:.85rem;display:none}
@media(max-width:900px){#side{transform:translateX(-100%)}body.menu #side{transform:none;box-shadow:0 0 40px rgba(0,0,0,.3)}#menu{display:block}main{margin-left:0;padding:60px 16px 100px}section.chapter{padding:22px 18px}}
@media print{#side,#menu,#totop,#tools{display:none}main{margin:0}.topic.closed>*:not(h3){display:block}}
"""

JS = r"""
(function(){
const KEY='pof_done_'+document.documentElement.lang;
const done=new Set(JSON.parse(localStorage.getItem(KEY)||'[]'));
const chapters=[...document.querySelectorAll('section.chapter')];
function paint(){
  chapters.forEach(c=>{const cb=c.querySelector('.donecb');const on=done.has(c.id);if(cb)cb.checked=on;
    const s=document.querySelector('#toc summary[data-ch="'+c.id+'"]');if(s)s.classList.toggle('done',on);});
  document.querySelector('#side .bar i').style.width=(100*done.size/chapters.length)+'%';
  document.getElementById('pc').textContent=done.size+' / '+chapters.length;
}
document.querySelectorAll('.donecb').forEach(cb=>cb.addEventListener('change',e=>{
  const id=e.target.closest('section').id;e.target.checked?done.add(id):done.delete(id);
  localStorage.setItem(KEY,JSON.stringify([...done]));paint();}));
paint();
// collapse topics
document.querySelectorAll('.topic>h3').forEach(h=>h.addEventListener('click',()=>h.parentElement.classList.toggle('closed')));
document.getElementById('collapse').addEventListener('click',()=>{
  const all=[...document.querySelectorAll('.topic')];const anyOpen=all.some(t=>!t.classList.contains('closed'));
  all.forEach(t=>t.classList.toggle('closed',anyOpen));});
// dark
const DK='pof_dark';if(localStorage.getItem(DK)==='1')document.body.classList.add('dark');
document.getElementById('dark').addEventListener('click',()=>{document.body.classList.toggle('dark');localStorage.setItem(DK,document.body.classList.contains('dark')?'1':'0');});
// mobile menu
document.getElementById('menu').addEventListener('click',()=>document.body.classList.toggle('menu'));
document.querySelectorAll('#toc a').forEach(a=>a.addEventListener('click',()=>{document.body.classList.remove('menu');
  const t=document.querySelector(a.getAttribute('href'));if(t&&t.classList.contains('closed'))t.classList.remove('closed');}));
// search
const q=document.getElementById('q');
q.addEventListener('input',()=>{const v=q.value.trim().toLowerCase();
  document.querySelectorAll('#toc details').forEach(d=>{let any=false;
    d.querySelectorAll('a').forEach(a=>{const t=document.querySelector(a.getAttribute('href'));
      const hit=!v||a.textContent.toLowerCase().includes(v)||(t&&t.textContent.toLowerCase().includes(v));
      a.classList.toggle('hide',!hit);if(hit)any=true;});
    const chHit=d.querySelector('summary').textContent.toLowerCase().includes(v);
    d.classList.toggle('hide',!(any||chHit));if(v)d.open=any;});});
// scrollspy
const links=[...document.querySelectorAll('#toc a')];const map=new Map(links.map(a=>[a.getAttribute('href').slice(1),a]));
const io=new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting){links.forEach(l=>l.classList.remove('on'));
  const a=map.get(e.target.id);if(a){a.classList.add('on');a.closest('details').open=true;}}});},{rootMargin:'0px 0px -75% 0px'});
document.querySelectorAll('.topic').forEach(t=>io.observe(t));
const tt=document.getElementById('totop');window.addEventListener('scroll',()=>{tt.style.display=scrollY>800?'block':'none';});
tt.addEventListener('click',()=>scrollTo(0,0));
// widgets
document.querySelectorAll('.widget[data-w]').forEach(w=>{const f=WIDGETS[w.dataset.w];if(f)f(w);});
})();
"""

WIDGETS = (ROOT / "widgets.js").read_text() if (ROOT / "widgets.js").exists() else "const WIDGETS={};"


def svg_sub(m):
    name, _, cap = m.group(1).partition("|")
    p = ROOT / "svg" / f"{name}.svg"
    body = p.read_text() if p.exists() else f"<p><i>[missing diagram {name}]</i></p>"
    cap_html = f"<figcaption>{cap}</figcaption>" if cap else ""
    return f"<figure>{body}{cap_html}</figure>"


def build(lang):
    L = LANG[lang]
    frags = sorted((ROOT / lang).glob("ch*.html"))
    chapters = []
    for f in frags:
        t = f.read_text()
        t = re.sub(r"<!--svg:(.*?)-->", svg_sub, t)
        num = int(re.search(r"ch(\d+)", f.name).group(1))
        title = re.search(r"<h2>(.*?)</h2>", t).group(1)
        topics = re.findall(r'<div class="topic" id="([^"]+)">\s*<h3>(.*?)</h3>', t)
        chapters.append((num, title, topics, t))
    toc, grid, body = [], [], []
    for i, (num, title, topics, t) in enumerate(chapters):
        cid = f"ch{num}"
        links = "".join(f'<a href="#{tid}">{re.sub("<.*?>", "", tt)}</a>' for tid, tt in topics)
        toc.append(f'<details><summary data-ch="{cid}"><span class="n">{num}</span><span>{title}</span></summary>'
                   f'<a href="#{cid}"><b>↳ {title}</b></a>{links}</details>')
        grid.append(f'<a href="#{cid}"><span>Chapter {num}</span>{title}</a>')
        prev = f'<a href="#ch{chapters[i-1][0]}">← {L["prev"]}: {chapters[i-1][1]}</a>' if i else "<span></span>"
        nxt = f'<a href="#ch{chapters[i+1][0]}">{L["next"]}: {chapters[i+1][1]} →</a>' if i + 1 < len(chapters) else "<span></span>"
        t = t.replace("</section>", f'<div class="widget" data-w="quiz" data-ch="{num}"></div></section>', 1)
        t = t.replace("<!--chnav-->", f'<div class="chnav">{prev}{nxt}</div>')
        if "<!--chnav-->" not in t:
            t = t.replace("</section>", f'<div class="chnav">{prev}{nxt}</div></section>', 1) if 'class="chnav"' not in t else t
        t = t.replace("<h2>", f'<div class="chhead"><span class="tag">Chapter {num}</span>'
                      f'<label><input type="checkbox" class="donecb"> {L["done"]}</label></div><h2>', 1)
        body.append(t)
    page = f"""<!DOCTYPE html>
<html lang="{lang}"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{L['title']}</title><style>{CSS}</style></head>
<body>
<svg width="0" height="0" style="position:absolute"><defs>
<marker id="aK" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" class="fk"/></marker>
<marker id="aB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" class="fb"/></marker>
<marker id="aR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" class="fr"/></marker>
<marker id="aG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" class="fg"/></marker>
<marker id="aO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" class="fo"/></marker>
</defs></svg>
<button id="menu">☰ {L['index']}</button>
<nav id="side"><header><b>✈️ {L['title']}</b>
<div class="bar"><i></i></div><small><span id="pc"></span> {L['progress']}</small>
<input id="q" type="search" placeholder="{L['search']}"></header>
<div id="toc">{''.join(toc)}</div>
<div id="tools"><button id="dark">🌓 {L['dark']}</button><button id="collapse">⇕ Expand/Collapse</button><a href="{L['other']}">{L['other_label']}</a></div></nav>
<main><div class="hero"><h1>{L['title']}</h1><p>{L['sub']}</p></div>
<div class="widget" data-w="plane3d" id="planemap"></div>
<div class="chgrid">{''.join(grid)}</div>
{''.join(body)}
<p style="color:var(--muted);font-size:.8rem;text-align:center">Personal study notes based on the CAE Oxford ATPL "Principles of Flight" textbook (chapters 1–16).</p>
</main><button id="totop">↑ {L['top']}</button>
<script>const QUIZ={(ROOT / f'quiz_{lang}.json').read_text()};</script><script>{WIDGETS}</script><script>{JS}</script></body></html>"""
    (OUT / L["file"]).write_text(page)
    print(lang, len(chapters), "chapters,", len(page) // 1024, "KB ->", OUT / L["file"])


if __name__ == "__main__":
    for lg in ("en", "hi"):
        build(lg)
