import os,re,html
BASE=os.path.expanduser('~/workspace/orlando-city-screening/top-deploy')
CITIES=[('Orlando','32837',"Hunter's Creek and Dr. Phillips pool homes"),('Kissimmee','34744','Buenaventura Lakes and vacation-rental pool decks'),('Winter Park','32789','lakefront homes with older aluminum enclosures'),('Windermere','34786','Butler Chain lake homes with large custom enclosures'),('Lake Nona','32827','newer HOA communities with strict screen standards'),('Dr Phillips','32819','Bay Hill and Sand Lake pool homes'),('Oviedo','32765','Alafaya corridor neighborhoods'),('Sanford','32771','Lake Mary and Heathrow-area pool homes'),('Winter Garden','34787','Horizon West and Stoneybrook communities'),('Clermont','34711','South Lake pool homes')]
SERVICES=[('pool-enclosures','Pool Enclosures'),('rescreening','Pool Rescreening'),('screen-repair','Screen Repair'),('patio-porch-screening','Patio & Porch Screening'),('lanai-screening','Lanai Screening'),('storm-damage-screen-repair','Storm Damage Screen Repair')]
def slug(s): return s.lower().replace(' ','-')
urls=[l.strip() for l in open('/tmp/urls.txt')]
for svc,label in SERVICES:
    tpl=open(f'{BASE}/{svc}/index.html').read()
    for city,zipc,hook in CITIES:
        path=f'/locations/{slug(city)}/{svc}/'
        t=tpl
        t=re.sub(r'<title>[^<]*</title>',f'<title>{label} {city} FL | Orlando City Screening</title>',t)
        t=re.sub(r'<meta name="description" content="[^"]*">',f'<meta name="description" content="{label} in {city}, FL {zipc} — free estimate, 5.0 stars across 39 Google reviews, since 2015. Call (407) 766-0202.">',t)
        t=re.sub(r'<link rel="canonical" href="[^"]*">',f'<link rel="canonical" href="https://orlandocityscreening.top{path}">',t)
        t=t.replace('./assets/','../../assets/').replace('../assets/','../../assets/')
        t=re.sub(r'<h1>.*?</h1>',f'<h1>{label} in {city}, FL</h1>',t,count=1,flags=re.S)
        others=''.join(f'<a href="/locations/{slug(o[0])}/{svc}/">{label} in {o[0]}</a> · ' for o in CITIES if o[0]!=city)
        inject=f'<section class="wrap pad"><h2>{label} in {city} ({zipc})</h2><p>Serving {hook}. Free, itemized estimates — mesh, panels and hardware spelled out before work starts. Call <a href="tel:+14077660202">(407) 766-0202</a>.</p><p>{others}</p><p><a href="/{svc}/">{label} overview</a> · <a href="/locations/{slug(city)}/">All screening services in {city}</a></p></section>'
        t=t.replace('<section id="estimate">',inject+'<section id="estimate">',1)
        d=f'{BASE}{path}'; os.makedirs(d,exist_ok=True); open(d+'index.html','w').write(t); urls.append('https://orlandocityscreening.top'+path)
for city,zipc,hook in CITIES:
    tpl=open(f'{BASE}/rescreening/index.html').read(); path=f'/locations/{slug(city)}/'
    t=re.sub(r'<title>[^<]*</title>',f'<title>Pool Enclosures & Screen Repair {city} FL | Orlando City Screening</title>',tpl)
    t=re.sub(r'<link rel="canonical" href="[^"]*">',f'<link rel="canonical" href="https://orlandocityscreening.top{path}">',t)
    t=t.replace('./assets/','../assets/')
    t=re.sub(r'<h1>.*?</h1>',f'<h1>Pool Enclosures &amp; Screen Repair in {city}, FL</h1>',t,count=1,flags=re.S)
    links=''.join(f'<a href="/locations/{slug(city)}/{s}/">{l} in {city}</a> · ' for s,l in SERVICES)
    inject=f'<section class="wrap pad"><h2>Services in {city} ({zipc})</h2><p>{hook.capitalize()}. Free estimates: <a href="tel:+14077660202">(407) 766-0202</a>.</p><p>{links}</p></section>'
    t=t.replace('<section id="estimate">',inject+'<section id="estimate">',1)
    d=f'{BASE}{path}'; os.makedirs(d,exist_ok=True); open(d+'index.html','w').write(t); urls.append('https://orlandocityscreening.top'+path)
# internal links from live service pages -> city pages
for svc,label in SERVICES:
    p=f'{BASE}/{svc}/index.html'; t=open(p).read()
    if 'Service areas' not in t:
        links=''.join(f'<a href="/locations/{slug(c[0])}/{svc}/">{label} in {c[0]}</a> · ' for c in CITIES)
        t=t.replace('<section id="estimate">',f'<section class="wrap pad"><h2>Service areas</h2><p>{links}</p></section><section id="estimate">',1)
        open(p,'w').write(t)
sm='<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+''.join(f'<url><loc>{u}</loc></url>' for u in urls)+'</urlset>'
open(f'{BASE}/sitemap.xml','w').write(sm)
print(len(urls),'urls')
