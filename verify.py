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
for page in pages:
    text=page.read_text()
    parser=Links()
    parser.feed(text)
    ids[page.resolve()]=parser.ids
    for url in parser.urls:
        loc=urlsplit(url)
        if loc.scheme: continue
        dest=(page.parent/loc.path) if loc.path else page
        if dest.is_dir(): dest=dest/'index.html'
        assert dest.is_file(), (page,url)
        if loc.fragment: links.append((dest.resolve(),loc.fragment))
    if 'locations' in page.parts:
        assert 'noindex' in text and 'http-equiv="refresh"' in text
        continue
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
    assert text.count('href="tel:+14077660202"') == 4
    assert len(re.findall(r'data-image="',text))==4
    assert set(re.findall(r'data-pick="([^"]+)"',text))==set(services)
for page,anchor in links: assert anchor in ids[page],(page,anchor)
sitemap=ElementTree.parse(DOCS/'sitemap.xml').getroot()
expected={BASE_URL+'/'}|{BASE_URL+'/'+k+'/' for k in [*services,*guides]} if ORIGIN else set()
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
        content,trail=json.loads(re.search('<script type="application/ld[+]json">(.*?)</script>',html)[1])
        assert content['url']==BASE_URL+'/'+key+'/'
        assert trail['@type']=='BreadcrumbList' and trail['itemListElement'][-1]['item']==content['url']
print('PASS · unique descriptions, service and guide markup, single repair list')
