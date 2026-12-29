import os
from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as p:
  b=p.chromium.launch(executable_path=str(Path("headless").resolve()),args=['--no-sandbox','--disable-gpu'])
  t=b.new_page()
  def resource(route):
    path=Path('docs')/route.request.url.split('.top/')[1].split('?')[0]
    if path.is_dir():path=path/'index.html'
    if path.exists(): route.fulfill(path=str(path))
    else:route.abort()
  t.route('**/*',resource)
  for name,anchor in [('projects','anchor-breakdown'),('pool-screen-price-tracker','panel-pair-results'),('repair-or-rescreen','rescreen-cost-examples')]:
    t.goto('https://orlandocityscreening.top/'+name+'/#'+anchor)
    for width in [320,390,1200]:
      t.set_viewport_size({'width':width,'height':900})
      t.locator('#'+anchor).evaluate("e=>e.scrollIntoView({block:'start',behavior:'instant'})")
      print(name,width,t.evaluate('document.documentElement.scrollWidth'),t.locator('#'+anchor).evaluate("e=>e.scrollWidth"))
      assert t.locator('#'+anchor).evaluate("e=>e.scrollWidth<=e.clientWidth+1")
      if width==390:t.screenshot(path='panel-widget/dist/'+name+'.png')
