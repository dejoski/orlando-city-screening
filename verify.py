"""Validate all public and legacy paths without any external services."""
from html.parser import HTMLParser
from urllib.parse import urlsplit
from xml.etree import ElementTree
from build import DOCS, ORIGIN, BASE_URL, LEADS, PREFIX, services, CITIES, guides
import json
import re

class Links(HTMLParser):
    def __init__(self):
        super().__init__()
        self.urls = []
        self.ids = set()
    def handle_starttag(self, tag, attrs):
        attrs=dict(attrs)
        if 'id' in attrs:
            assert attrs['id'] not in self.ids
            self.ids.add(attrs['id'])
        for attr in ['href','data-image','src']:
            if attrs.get(attr):
                self.urls.append(attrs[attr])

pages=[p for p in DOCS.rglob('index.html') if p.parent.name!='inbox']
assert len(pages)==(1+len(services))*(1+len(CITIES))+len(guides)
ids={}
links=[]
titles=set()
descriptions=set()
redirects=[]
comparisons=[]
for page in pages:
    text=page.read_text()
    if 'http-equiv="refresh"' in text:
        assert 'name="robots" content="noindex"' in text
        _,city,service,_=page.relative_to(DOCS).parts
        assert service in services and f'url=../../../{service}/?area={city}"' in text
        redirects.append(page)
        continue
    description=re.search(r'<meta name="description" content="([^"]+)"',text)[1]
    assert description not in descriptions,(page,description)
    descriptions.add(description)
    parser=Links()
    parser.feed(text)
    ids[page.resolve()]=parser.ids
    for url in parser.urls:
        loc=urlsplit(url)
        if loc.scheme: continue
        dest=(page.parent/loc.path) if loc.path else page
        if dest.is_dir(): dest=dest/'index.html'
        assert dest.is_file(), (page,url)
        if re.match(r'compare-[0-9]',loc.fragment):
            assert dest.parent.name=='pool-screen-price-tracker'
            comparisons.append(loc.fragment)
        elif re.match(r'size-[0-9]',loc.fragment):
            assert dest.parent.name=='pool-screen-cost'
            assert re.fullmatch(r'size-[0-9]+-[0-9]+-(8|16)-[0-9]+-0-[12]',loc.fragment)
            sample=loc.fragment[5:].replace('-',',')
            assert f'data-example="{sample}"' in dest.read_text()
        elif loc.fragment: links.append((dest.resolve(),loc.fragment))
    title=re.search('<title>(.*?)</title>',text)[1]
    assert title not in titles
    titles.add(title)
    assert text.count('<h1>')==1 and text.count('id="lead-form"')==1
    assert 'aggregateRating' not in text and 'orlandocityscreening.com' not in text
    json.loads(re.search('<script type="application/ld[+]json">(.*?)</script>',text)[1])
    assert ('name="robots" content="noindex"' in text)==(not ORIGIN)
    assert ('rel="canonical"' in text)==bool(ORIGIN)
    if ORIGIN:
        route='/'+page.relative_to(DOCS).as_posix().removesuffix('index.html')
        assert f'rel="canonical" href="{BASE_URL}{route}"' in text
        assert f'data-origin="{ORIGIN}" data-prefix="{PREFIX}"' in text
        assert 'Review my request' not in text and LEADS
    assert text.count('href="tel:+14077660202"') == (3 if page.parent.name in ('projects','pool-screen-price-tracker','orlando-pool-screen-companies') else 4)
    assert len(re.findall(r'data-image="',text))==(0 if page.parent.name in ('projects','pool-screen-price-tracker','orlando-pool-screen-companies') or 'locations' in page.parts else 4)
    assert set(re.findall(r'data-pick="([^"]+)"',text))==(set() if 'locations' in page.parts else set(services))
for page,anchor in links: assert anchor in ids[page],(page,anchor)
sitemap=ElementTree.parse(DOCS/'sitemap.xml').getroot()
from build import slug
city_urls={BASE_URL+f'/locations/{slug(c)}/' for c in CITIES}
assert len(redirects)==len(CITIES)*len(services)
assert len(comparisons)>=len(CITIES)+3
from tracker import latest
for sample in comparisons:
    assert re.fullmatch('compare-'+latest['date']+r'(-[0-9]{1,2}){3}',sample)
for city in CITIES:
    citypath='locations/'+slug(city)+'/'
    html=(DOCS/citypath/'index.html').read_text()
    assert f'href="./{citypath}"' in (DOCS/'index.html').read_text()
    assert f'name="city" value="{city}"' in html
    assert 'HB 803' not in html and 'itemized in writing' not in html
    assert 'data-route="/'+citypath+'"' in html
    if ORIGIN:
        page,crumb=json.loads(re.search('<script type="application/ld[+]json">(.*?)</script>',html)[1])
        assert page['citation'] and len(crumb['itemListElement'])==2
        assert page['url']==BASE_URL+'/'+citypath
    assert '#compare-'+latest['date'] in html
assert 'id="repair-costs"' in (DOCS/'repair-or-rescreen/index.html').read_text()
if ORIGIN:
    routes=json.loads(re.search(r'const routes=(\[.*?\]);',(DOCS.parent/'worker.mjs').read_text(),re.S)[1])
    assert set(routes)==set(json.loads((DOCS/'assets/public-pages.json').read_text()))

expected=({BASE_URL+'/'}|{BASE_URL+'/'+k+'/' for k in [*services,*guides]}|city_urls) if ORIGIN else set()
assert len(sitemap)==len(expected)
assert {entry[0].text for entry in sitemap}==expected
assert not ORIGIN or BASE_URL+'/sitemap.xml' in (DOCS/'robots.txt').read_text()
print(f'PASS · {len(titles)} primary pages, {len(pages)-len(titles)} legacy links, {len(links)} local anchors. Production metadata enabled: {bool(ORIGIN)}')
from local import guide_faq,metadata
assert set(metadata)=={'',*services,*guides}
assert set(guide_faq)==set(guides)
assert len(set(x[1] for x in metadata.values()))==len(metadata)
for key in metadata:
    html=(DOCS/key/'index.html').read_text()
    assert html.count('id="panel-tool"')==int(key=='screen-repair')
    if key and ORIGIN:
        content,trail,faqnode=json.loads(re.search('<script type="application/ld[+]json">(.*?)</script>',html)[1])
        assert content['url']==BASE_URL+'/'+key+'/'
        assert trail['@type']=='BreadcrumbList' and trail['itemListElement'][-1]['item']==content['url']
        assert faqnode['@type']=='FAQPage' and faqnode['mainEntity'] and all(q['acceptedAnswer']['text'] for q in faqnode['mainEntity'])
print('PASS · unique descriptions, service and guide markup, single repair list')
from tracker import SLUG, history, price
import csv
with (DOCS/'assets/orlando-panel-prices.csv').open() as f:
    data=list(csv.DictReader(f))
assert len(data)==sum(len(s['rates']) for s in history)
for s in history:
    for r in s['rates']:
        row=next(x for x in data if x['observed']==s['date'] and x['provider']==r['name'])
        assert int(row['side_plus_roof_usd'])==price(r,[0,1,1])
        assert row['source']==r['url']
        assert row['quote_only_at_total_panels']==str(r.get('quoteOnlyAt') or '')
assert all(f'/{k}/' in (DOCS.parent/'worker.mjs').read_text() for k in [*services,*guides])
assert json.loads(re.search('<script type="application/json" id="observations">(.*?)</script>',(DOCS/SLUG/'index.html').read_text())[1])==history
print('PASS · every price observation matches the published CSV and the calculator')
from compare import SLUG as COMPARE,THREAD
compare=(DOCS/COMPARE/'index.html').read_text()
assert THREAD in (DOCS/'projects/index.html').read_text()
for rate in history[-1]['rates']:
    assert rate['url'] in compare and rate['name'] in compare
assert 'No public panel schedule verified.' in compare and 'id="bid-tool"' in compare

# The shared #estimate anchor handler already tracks links. This custom button
# has its own handler, so putting href="#estimate" on it would double count.
assert re.search(r'<button [^>]*id="ask-itemized"',compare)
from tracker import dollars
from local import combined_visit
for rate in history[-1]['rates']:
    two=price(rate,[1,0,1])
    trips=price(rate,[1,0,0])+price(rate,[0,0,1])
    assert f'<td>{dollars(two)}</td><td>{dollars(trips)}</td>' in combined_visit()
assert '930</td><td><a href="../pool-screen-cost/#size-30-15-8-30-0-1">$1,163–$1,721</a>' in (DOCS/'rescreening/index.html').read_text()

# One distinct door diagnostic guide, not a city/service template or a second backend.
from guides import DOOR_GUIDE_SOURCES
door=(DOCS/'screen-door-repair/index.html').read_text()
assert door.count('href="../screen-repair/#estimate"')>=3
assert 'value="screen-repair" selected' in door
assert 'Hardware-only service availability needs confirmation' in door
assert 'id="pool-barrier-safety"' in door and 'Prevent unsupervised access' in door
assert not any(p.parent.name=='screen-door-repair' for p in (DOCS/'locations').rglob('index.html'))
assert all(url in door for _,url in DOOR_GUIDE_SOURCES)
for linked in ('screen-repair','rescreening','screen-mesh'):
    assert 'href="../screen-door-repair/"' in (DOCS/linked/'index.html').read_text()
if ORIGIN:
    door_schema=json.loads(re.search('<script type="application/ld[+]json">(.*?)</script>',door)[1])[0]
    assert door_schema['@type']=='WebPage' and door_schema['citation']==[url for _,url in DOOR_GUIDE_SOURCES]
    assert BASE_URL+'/screen-door-repair/' in {entry[0].text for entry in sitemap}
print('PASS · door guide CTA, safety, cited WebPage, contextual links and no city clones')

cage=(DOCS/'pool-enclosures/index.html').read_text()
cost=cage.split('id="new-cage-cost">',1)[1].split('</section>',1)[0]
assert '$6,000–$9,000' in cost and '$10–$15' in cost
assert 'https://poolscreensorlando.com/services/screen-enclosure-installation/' in cost
from rescreen import RATES, SOURCE, money
area=20*30+8*(20+30+20)
assert SOURCE in cost and f'{area:,} sq ft' in cost and '–'.join(money(area*r) for r in RATES[1]) in cost
assert 'href="../pool-screen-cost/#size-30-20-8-30-0-1"' in cost and 'href="#estimate"' in cost
for linked in ('enclosure-planning','repair-or-rescreen'):
    assert 'href="../pool-enclosures/#new-cage-cost"' in (DOCS/linked/'index.html').read_text()
print('PASS · local installation vs rescreen scope, sources, dimensions and estimate link')

worksheet=(DOCS/'pool-screen-cost/index.html').read_text()
assert worksheet.count('data-example=')==11 and 'id="calc"' in worksheet
assert 'name="bid"' not in worksheet and 'id="local-bid"' in worksheet
assert 'rescreen.js?v=' in worksheet and 'rescreen.css?v=' in worksheet
print('PASS · area calculator, eight sample totals and links from the rescreening table')

# A local guide needs a real topic connection as well as a homepage entry.
# Use the final HTML, so changes in templates or relative paths cannot hide dead links.
from cities import EXAMPLES, CITY
assert set(CITIES)==set(CITY)
incoming={name:set() for name in CITIES}
for source,items in EXAMPLES.items():
    assert source in services or source in guides
    html=(DOCS/source/'index.html').read_text()
    for city,caption in items:
        target=f'../locations/{slug(city)}/'
        assert f'href="{target}"' in html and caption in html
        incoming[city].add(source)
for name,edges in incoming.items():
    assert len(edges)>=2, (name,edges)
    assert edges.intersection(services),(name,'no service link')
    page=(DOCS/'locations'/slug(name)/'index.html').read_text()
    selected=re.search('data-scope="([^"]+)"',page)[1]
    parts=zip(CITY[name][6],('lower','side','roof'))
    assert selected==', '.join(f'{count} {part} panel{"s" if count!=1 else ""}' for count,part in parts if count)
    assert 'id="use-panels" href="#estimate"' in page
for key in ['',*guides,*services]:
    html=(DOCS/key/'index.html').read_text()
    resources=re.search('<div class="wrap more resources">(.*?)</div>',html)[1]
    for other in guides:
        assert ('/'+other+'/' in resources)==(other!=key)
print(f'PASS · {sum(map(len,incoming.values()))} local example links, all guides reachable, estimate notes match examples')

with (DOCS/'assets/orlando-repair-visits.csv').open() as f:
    observed=list(csv.DictReader(f))
assert len(observed)==sum(len(s['rates'])*6 for s in history)
from itertools import combinations_with_replacement
panels=['lower','side','roof']
for sample in history:
    for r in sample['rates']:
        subset=[x for x in observed if x['observed']==sample['date'] and x['provider']==r['name']]
        assert len(subset)==6
        for a,b in combinations_with_replacement(panels,2):
            row=next(x for x in subset if (x['first_panel'],x['second_panel'])==(a,b))
            minimum=r['minimum']
            first=max(r[a],minimum)
            second=max(r[b],minimum)
            combined=max(r[a]+r[b],minimum if r['minimumThrough']!=1 else 0)
            expected=[first,second,first+second,combined,first+second-combined]
            assert [int(row[key]) for key in ['first_visit_usd','second_visit_usd','separate_total_usd','one_visit_usd','difference_usd']]==expected
            assert row['source']==r['url'] and row['starting_rates']==str(r['from'])
assert compare.count('data-pair=')==6 and 'id="two-visits"' in compare
print('PASS · all',len(observed),'two-panel price observations and sources')

repair=(DOCS/'repair-or-rescreen/index.html').read_text()
assert repair.count('id="repair-plan"')==1 and 'id="repair-rates"' in repair
assert 'id="wall-layouts"' in repair and 'orlando-rescreen-layouts.csv' in repair
assert 'id="use-comparison"' in repair and 'id="add-size"' in repair
assert 'href="#calc">Compare my costs' in repair and 'data-calc=' not in repair
assert repair.index('site.js?v=') < repair.index('assets/repair.js?v=')
if ORIGIN:
    data=json.loads(re.search('<script type="application/ld[+]json">(.*?)</script>',repair)[1])[0]['mainEntity']
    assert data['@type']=='Dataset' and data['distribution']['contentUrl']==BASE_URL+'/assets/orlando-rescreen-layouts.csv'
    assert data['citation'] in repair
print('PASS · repair comparison inputs, request controls, source and CSV markup')

from repair import examples
from rescreen import money
diagram=(DOCS/'assets/orlando-pool-cage-wall-layouts.svg').read_text()
ElementTree.fromstring(diagram)
assert 'orlando-pool-cage-wall-layouts.svg' in repair
assert repair.count('data-deck=')==4 and repair.count('data-shape=')==16
for l,w,layout,contact,run,area,low,high in examples():
    group=repair.split(f'data-deck="{l}x{w}"',1)[1].split('</ul>',1)[0]
    card=group.split(f'data-shape="{layout}"',1)[1].split('</li>',1)[0]
    assert f'{run} ft of screened walls' in card and f'{area:,} sq ft of mesh' in card
    assert f'{money(low)}–{money(high)}' in card
    assert card.count('stroke="#fecd78"')==dict(both=2,long=1,short=1,none=0)[layout]
    if (l,w)==(30,15):
        assert f'{money(low)}–{money(high)}' in diagram and f'{area:,} sq ft of mesh' in diagram
print('PASS · all 16 drawn plans and standalone vector match price and surface data')
