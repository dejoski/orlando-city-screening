import os
import csv,itertools,subprocess,pathlib,json
from playwright.sync_api import sync_playwright
folder=pathlib.Path('panel-widget')
base='https://orlandocityscreening.top/pool-screen-widget/'
def render(url):
    js="import app from './panel-widget/dist/worker.mjs'; const r=await app.fetch(new Request("+json.dumps(url)+")); console.log(JSON.stringify([r.status,Object.fromEntries(r.headers),await r.text()]));"
    return json.loads(subprocess.check_output(['node','--input-type=module','-e',js]))
pages={url:render(url) for url in (base,base+'embed/')}
def route(r):
    status,h,b=pages[r.request.url]
    r.fulfill(status=status,headers=h,body=b)
day=json.loads(pathlib.Path('prices.json').read_text())[-1]['date']
rows=[r for r in csv.DictReader(open('docs/assets/orlando-repair-visits.csv')) if r['observed']==day]
seen=set()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get("CHROME"),args=['--no-sandbox','--disable-gpu'])
    tab=b.new_page(permissions=['clipboard-write','clipboard-read'])
    errors=[]
    tab.on('pageerror',lambda e:errors.append(str(e)))
    tab.route(base+'**',route)
    tab.goto(base)
    for w in [1366,810,390,350,320]:
        tab.set_viewport_size({'width':w,'height':930})
        tab.locator('iframe').scroll_into_view_if_needed()
        frame=tab.frames[-1]
        frame.wait_for_selector('tbody tr',timeout=3000)
        size=frame.evaluate('[document.documentElement.scrollWidth,innerWidth,document.querySelector("main").offsetHeight,innerHeight]')
        print(w,size)
        assert size[0]<=size[1] and size[2]<=size[3]
        assert tab.evaluate('document.documentElement.scrollWidth <= innerWidth')
        if w==1366:tab.screenshot(path='panel-widget/dist/preview.png',full_page=True)
        if w==350:tab.locator('iframe').screenshot(path='panel-widget/dist/mobile.png')
    names=['lower','side','roof']
    for i,j in itertools.combinations_with_replacement(names,2):
        frame.select_option('#a',label=i.title())
        frame.select_option('#b',label=j.title())
        for t in frame.locator('tbody tr').all():
            name,*vals=t.locator('th,td').all_inner_texts()
            name=name.rstrip('*')
            row=next(r for r in rows if r['first_panel']==i and r['second_panel']==j and r['provider']==name)
            assert vals==['$'+row[k] for k in ('one_visit_usd','separate_total_usd','difference_usd')]
            seen.add((i,j,name))
        assert frame.locator('#more').get_attribute('href').endswith('#compare-'+day+'-'+'-'.join(str([i,j].count(k)) for k in names))
    assert len(seen)==len(rows)
    for k in ['link','html']:
        tab.locator('#'+k).click()
        assert tab.evaluate('navigator.clipboard.readText()')==tab.locator('textarea').input_value()
    assert not errors,errors
    print('All provider comparisons and six links verified. Clipboard copy verified.')
