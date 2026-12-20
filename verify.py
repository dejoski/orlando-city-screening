"""Validate all public and legacy paths without any external services."""
from html.parser import HTMLParser
from urllib.parse import urlsplit
from xml.etree import ElementTree
from build import DOCS, ORIGIN, services, CITIES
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

pages=list(DOCS.rglob('index.html'))
assert len(pages)==(1+len(services))*(1+len(CITIES))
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
for page,anchor in links: assert anchor in ids[page],(page,anchor)
assert len(ElementTree.parse(DOCS/'sitemap.xml').getroot())==(len(titles) if ORIGIN else 0)
print(f'PASS · {len(titles)} primary pages, {len(pages)-len(titles)} legacy links, {len(links)} local anchors. Production metadata enabled: {bool(ORIGIN)}')
