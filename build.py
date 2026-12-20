import os, json, html
OUT=os.path.expanduser('~/workspace/orlando-city-screening/docs')
PHONE='(407) 766-0202'; TEL='tel:+14077660202'
CITIES=[('Orlando','32837','Hunter\'s Creek, Lake Nona corridor and Dr. Phillips pool homes'),
('Kissimmee','34744','Buenaventura Lakes, Poinciana and vacation-rental pool decks'),
('Winter Park','32789','lakefront homes and older aluminum enclosures due for rescreening'),
('Windermere','34786','Isleworth and Butler Chain lake homes with large custom enclosures'),
('Lake Nona','32827','newer HOA communities where screen standards are strict'),
('Dr Phillips','32819','Bay Hill and Sand Lake pool homes'),
('Oviedo','32765','Alafaya corridor and Mitchell Hammock neighborhoods'),
('Sanford','32771','Lake Mary and Heathrow-area pool homes'),
('Winter Garden','34787','Horizon West and Stoneybrook communities'),
('Clermont','34711','South Lake hill-country pool homes')]
SERVICES=[
('pool-enclosures','Pool Enclosures','pool enclosure','Custom aluminum pool enclosures built to Florida wind code — measured, permitted where required, and screened with premium mesh.'),
('rescreening','Pool Rescreening','pool rescreening','Full rescreening of existing enclosures: old mesh out, spline replaced, every panel re-tensioned so it stays drum-tight.'),
('screen-repair','Screen Repair','screen repair','Torn panels, blown-out sections, sagging doors and pet damage repaired same-week in most cases.'),
('patio-porch-screening','Patio & Porch Screening','patio screening','Turn an open patio or porch into a bug-free room with framed screen walls and a proper screen door.'),
('lanai-screening','Lanai Screening','lanai screening','Lanai enclosures and rescreening that keep the view and lose the mosquitoes, no-see-ums and debris.'),
('storm-damage-screen-repair','Storm Damage Screen Repair','storm damage screen repair','Hurricane and storm-torn screens, bent frames and collapsed sections assessed free and repaired fast.')]
def slug(s): return s.lower().replace(' ','-')
def page(title,desc,body,path):
    schema={"@context":"https://schema.org","@type":"LocalBusiness","name":"Orlando City Screening","telephone":"+1-407-766-0202","address":{"@type":"PostalAddress","streetAddress":"2514 Albaca Dr","addressLocality":"Orlando","addressRegion":"FL","postalCode":"32837"},"aggregateRating":{"@type":"AggregateRating","ratingValue":"5.0","reviewCount":"39"},"areaServed":"Central Florida","foundingDate":"2015"}
    return f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{html.escape(title)}</title><meta name="description" content="{html.escape(desc)}">
<link rel="canonical" href="https://www.orlandocityscreening.com{path}">
<script type="application/ld+json">{json.dumps(schema)}</script>
<style>body{{font-family:system-ui,sans-serif;margin:0;color:#1f2937;line-height:1.6}}header{{background:#a21caf;color:#fff;padding:14px 20px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px}}header a{{color:#fde047;font-weight:800;text-decoration:none}}main{{max-width:860px;margin:auto;padding:24px 20px}}h1{{line-height:1.2}}.cta{{background:#fde047;padding:18px;border-radius:12px;margin:24px 0}}.cta a{{font-size:1.3em;font-weight:900;color:#86198f}}input,select,textarea{{width:100%;padding:10px;margin:6px 0 14px;border:1px solid #ccc;border-radius:8px}}button{{background:#a21caf;color:#fff;border:0;padding:14px 28px;border-radius:8px;font-weight:800;font-size:1.05em}}footer{{background:#1f2937;color:#fff;padding:20px;text-align:center}}footer a{{color:#fde047}}.links a{{display:inline-block;margin:4px 10px 4px 0}}</style></head>
<body><header><strong>Orlando City Screening</strong><span>★ 5.0 (39 Google reviews) · Since 2015</span><a href="{TEL}">Call {PHONE} — Free Estimate</a></header>
<main>{body}
<div class="cta"><strong>Free estimate.</strong> Call <a href="{TEL}">{PHONE}</a> or send the form — owner Vick answers.</div>
<form id="lead-form"><label>Name<input name="name" required></label><label>Phone<input name="phone" type="tel" required></label><label>City<input name="city"></label><label>What do you need?<select name="service">{''.join(f'<option>{s[1]}</option>' for s in SERVICES)}</select></label><label>Details<textarea name="details" rows="3"></textarea></label><input name="website" tabindex="-1" autocomplete="off" style="display:none"><button>Get My Free Estimate</button><p id="lead-msg" role="status"></p></form>
<script>document.getElementById('lead-form').addEventListener('submit',async e=>{{e.preventDefault();const f=e.target,m=document.getElementById('lead-msg');if(f.website.value)return;const d=Object.fromEntries(new FormData(f));d.source='orlando-city-screening';m.textContent='Sending…';try{{const r=await fetch('https://central-florida-well-pros-leads.dejanstajic12.workers.dev/leads',{{method:'POST',headers:{{'Content-Type':'application/json'}},body:JSON.stringify(d)}});if(!r.ok)throw 0;m.textContent='Got it — Vick will call you back. For faster service call (407) 766-0202.';f.reset();}}catch(_ ){{m.textContent='Something went wrong — please call (407) 766-0202.';}}}});</script>
</main><footer>Orlando City Screening · 2514 Albaca Dr, Orlando, FL 32837 · <a href="{TEL}">{PHONE}</a></footer></body></html>'''
urls=[]
def write(path,content):
    d=os.path.join(OUT,path.strip('/')); os.makedirs(d,exist_ok=True)
    open(os.path.join(d,'index.html'),'w').write(content); urls.append(path)
# home
svc_links=''.join(f'<a href="/{s[0]}/">{s[1]} in Orlando</a>' for s in SERVICES)
city_links=''.join(f'<a href="/locations/{slug(c[0])}/">Screening in {c[0]}</a>' for c in CITIES)
write('/',page('Pool Enclosures & Screen Repair Orlando FL | Orlando City Screening','Pool enclosures, rescreening and screen repair in Orlando & Central Florida. 5.0 stars, 39 Google reviews, since 2015. Free estimates: (407) 766-0202.',
f'''<h1>Pool Enclosures &amp; Screen Repair in Orlando, FL</h1><p>Orlando City Screening builds and repairs pool enclosures, lanais, patios and porches across Central Florida. Family-owned since 2015, rated <strong>5.0 stars across 39 Google reviews</strong>, with free estimates and owner Vick on every job.</p><h2>Services</h2><p class="links">{svc_links}</p><h2>Service areas</h2><p class="links">{city_links}</p>''','/'))
for s in SERVICES:
    links=''.join(f'<a href="/locations/{slug(c[0])}/{s[0]}/">{s[1]} in {c[0]}</a>' for c in CITIES)
    write(f'/{s[0]}/',page(f'{s[1]} Orlando FL | Orlando City Screening',f'{s[1]} in Orlando & Central Florida — {s[3]} Free estimate: {PHONE}.',
    f'<h1>{s[1]} in Orlando, FL</h1><p>{s[3]}</p><p>Serving Orlando and Central Florida since 2015 with a 5.0-star rating across 39 Google reviews. Every estimate is free and itemized — mesh type, panel count and hardware spelled out before work starts.</p><h2>{s[1]} by city</h2><p class="links">{links}</p>',f'/{s[0]}/'))
for c in CITIES:
    links=''.join(f'<a href="/locations/{slug(c[0])}/{s[0]}/">{s[1]} in {c[0]}</a>' for s in SERVICES)
    write(f'/locations/{slug(c[0])}/',page(f'Pool Enclosures & Screen Repair {c[0]} FL | Orlando City Screening',f'Pool enclosures, rescreening and screen repair in {c[0]}, FL {c[1]}. 5.0 stars, free estimates: {PHONE}.',
    f'<h1>Pool Enclosures &amp; Screen Repair in {c[0]}, FL</h1><p>We screen and repair enclosures across {c[0]} ({c[1]}) — {c[2]}. Free estimates, 5.0 stars across 39 Google reviews, family-owned since 2015.</p><h2>Services in {c[0]}</h2><p class="links">{links}</p>',f'/locations/{slug(c[0])}/'))
    for s in SERVICES:
        others=''.join(f'<a href="/locations/{slug(o[0])}/{s[0]}/">{s[1]} in {o[0]}</a>' for o in CITIES if o!=c)
        write(f'/locations/{slug(c[0])}/{s[0]}/',page(f'{s[1]} {c[0]} FL | Orlando City Screening',f'{s[2].capitalize()} in {c[0]}, FL {c[1]} — {s[3]} Free estimate: {PHONE}.',
        f'''<h1>{s[1]} in {c[0]}, FL</h1><p>{s[3]}</p><p>In {c[0]} ({c[1]}) that usually means {c[2]}. Orlando City Screening has served Central Florida since 2015 and holds a 5.0-star rating across 39 Google reviews. Estimates are free and itemized: mesh, panels, spline and hardware listed before any work starts, so the number you approve is the number you pay.</p><h2>What to expect</h2><p>Measure and inspect first, quote in writing, then schedule. Most repairs finish in one visit; full rescreens and new enclosures are scheduled around material and permitting where required. Call <a href="{TEL}">{PHONE}</a> with your {c[1]} address and a photo of the enclosure for the fastest quote.</p><h2>{s[1]} nearby</h2><p class="links">{others}</p>''',f'/locations/{slug(c[0])}/{s[0]}/'))
sm='<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+''.join(f'<url><loc>https://www.orlandocityscreening.com{u}</loc></url>' for u in urls)+'</urlset>'
open(os.path.join(OUT,'sitemap.xml'),'w').write(sm)
open(os.path.join(OUT,'robots.txt'),'w').write('User-agent: *\nAllow: /\nSitemap: https://www.orlandocityscreening.com/sitemap.xml\n')
print(len(urls),'pages')
