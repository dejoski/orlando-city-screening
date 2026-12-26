// Offline site regression. Chromium sees only local fixtures and simulated receipts.
// Set OCS_BROWSER_TEST=1 with Playwright and Chromium available to exercise it.
const test=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync,existsSync}=require('node:fs');
const {resolve,extname,sep}=require('node:path');
const root=resolve(__dirname,'docs');
const host='https://screening.invalid';
const url=path=>host+path;
const pages=Object.keys(JSON.parse(readFileSync(root+'/assets/public-pages.json','utf8')));
const active=process.env.OCS_BROWSER_TEST==='1';
const type={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'application/javascript','.svg':'image/svg+xml','.woff':'font/woff','.webp':'image/webp'};
async function fixture(browser,width){
 const context=await browser.newContext({viewport:{width,height:850},reducedMotion:'reduce',serviceWorkers:'block'});
 const posts=[],events=[],errors=[],page=await context.newPage();
 page.setDefaultTimeout(4000);
 page.on('pageerror',e=>errors.push(e.message));
 await context.route('**/*',async route=>{
  const req=route.request(),u=new URL(req.url());
  if(u.origin!==host){errors.push('Unexpected external resource: '+u.hostname);return route.abort()}
  if(req.method()==='POST'){
   if(u.pathname==='/api/leads')posts.push(req.postDataJSON());
   else if(u.pathname==='/api/events')events.push(req.postDataJSON());
   else errors.push('Unexpected POST');
   return route.fulfill({status:200,json:{ok:true,id:'fixture-only'}});
  }
  const path=resolve(root,'.'+u.pathname+(u.pathname.endsWith('/')?'index.html':''));
  if(!path.startsWith(root+sep)||!existsSync(path)){errors.push('Missing asset '+u.pathname);return route.abort()}
  const ext=extname(path);
  const body=ext==='.html'?readFileSync(path,'utf8').replaceAll('https://orlandocityscreening.top',host):readFileSync(path);
  return route.fulfill({body,contentType:type[ext]});
 });
 return {context,page,posts,events,errors};
}
async function fits(page,where){
 const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
 assert.ok(overflow<=1,where+' exceeds the viewport by '+overflow+'px');
}
for(const width of [375,1366])test('Local examples to estimates at '+width+'px without sending any mail',{skip:!active,timeout:160000},async()=>{
 const {chromium}=require('playwright');
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true});
 const links=[];
 for(const path of pages){
  const html=readFileSync(root+path+'index.html','utf8');
  const panel=html.match(/<aside class="wrap local-cases".*?<\/aside>/)?.[0]||'';
  for(const m of panel.matchAll(/href="\.\.(\/locations\/[a-z-]+\/)"/g))links.push([path,m[1]]);
 }
 assert.equal(new Set(links.map(l=>l[1])).size,10);
 const f=await fixture(browser,width);
 const {page,context,posts,errors,events}=f;
 try{
  for(const [from,to] of links){
   await page.goto(url(from+'?utm_medium=organic&utm_source=google&utm_campaign=deployment-qa'));
   await fits(page,from);
   const selector='aside.local-cases a[href="..'+to+'"]';
   await page.locator(selector).click();
   await page.waitForURL(url(to));
   await fits(page,to);
   const city=to.split('/')[2].split('-').map(s=>s[0].toUpperCase()+s.slice(1)).join(' ');
   const input=k=>page.locator('#lead-form [name="'+k+'"]');
   assert.equal(await input('city').inputValue(),city);
   const service=from.split('/')[1];
   const recognized=await page.locator('#lead-form option[value="'+service+'"]').count();
   assert.equal(await input('service').inputValue(),recognized?service:'screen-repair');
   assert.equal(await input('message').inputValue(),'');
   await input('message').fill('Keep my note.');
   const link=page.locator('#use-panels');
   const counts=await link.getAttribute('data-scope');
   const count=posts.length;
   await link.click();await link.click();
   assert.equal(posts.length,count);
   const message=await input('message').inputValue();
   assert.ok(message.includes(counts)&&message.endsWith('Keep my note.'));
   assert.equal(message.split(counts).length,2);
   assert.equal(await input('service').inputValue(),'screen-repair');
   await input('name').fill('Site QA');await input('phone').fill('4075550132');
   await page.locator('#lead-form button[type="submit"]').click();
   await page.getByText(/Reference fixture-only/).waitFor();
   assert.equal(posts.length,count+1);
   const r=posts.at(-1);
   assert.deepEqual([r.landing,r.page,r.channel,r.city,r.campaign,r.service,r.message],
    [from,to,'Google organic',city,'deployment-qa','Pool screen repair',message]);
   assert.equal(events.filter(e=>e.session===r.session&&e.event==='visit').length,1);
   assert.ok(events.some(e=>e.session===r.session&&e.event==='estimate_click'&&e.placement==='tool'));
   assert.ok(!events.some(e=>'message' in e||'phone' in e||'name' in e||'city' in e));
  }
  await page.goto(url('/locations/kissimmee/?utm_campaign=deployment-qa'));
  const notes=page.locator('#lead-form textarea');
  await notes.fill('x'.repeat(900));await page.locator('#use-panels').click();
  assert.equal(await notes.inputValue(),'x'.repeat(900));
  assert.match(await page.locator('#status').textContent(),/unchanged/);
  await page.locator('main a[href*="screen-door-repair/"]').first().click();
  await page.waitForURL(url('/screen-door-repair/?area=kissimmee'));
  await page.locator('.hero a[href$="#estimate"]').click();
  await page.waitForURL(url('/screen-repair/?area=kissimmee#estimate'));
  assert.equal(await page.locator('#lead-form [name="city"]').inputValue(),'Kissimmee');
  assert.ok(events.some(e=>e.page==='/screen-door-repair/'&&e.event==='estimate_click'));
  assert.deepEqual(errors,[]);
  console.log(links.length+' paths verified at '+width+'px');
 }finally{await context.close();await browser.close()}
});

test('One vs two visits shows six accurate pairs, a private print view and an editable estimate',{skip:!active,timeout:60000},async()=>{
 const {chromium}=require('playwright');
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true});
 const {panelCost}=require('./docs/assets/prices.js');
 const latest=require('./prices.json').at(-1);
 const {page,context,posts,errors}=await fixture(browser,360);
 try{
  await page.goto(url('/orlando-pool-screen-companies/?utm_campaign=deployment-qa#two-visits'));
  const choices=page.locator('#pair-select option'),visible=page.locator('[data-pair]:visible');
  assert.equal(await choices.count(),6);
  assert.equal(await visible.getAttribute('data-pair'),'0-1-1');
  for(const opt of await choices.all()){
   const id=await opt.getAttribute('value'),counts=id.split('-').map(Number);
   await page.selectOption('#pair-select',id);
   assert.equal(await visible.count(),1);
   await fits(page,id);
   const rows=visible.locator('tbody tr');
   assert.equal(await rows.count(),latest.rates.length);
   for(const row of await rows.all()){
    const label=await row.locator('a').textContent();
    const r=latest.rates.find(r=>label.startsWith(r.name));
    const both=panelCost(r,counts).total;
    const separate=counts.reduce((sum,n,i)=>sum+n*panelCost(r,[0,1,2].map(k=>+(i===k))).total,0);
    const actual=await row.locator('td').allTextContents();
    assert.deepEqual(actual,[separate,both,separate-both].map(n=>'$'+n.toLocaleString('en-US')));
   }
   assert.ok((await visible.locator('a.textlink').getAttribute('href')).endsWith('#compare-'+latest.date+'-'+id));
  }
  await page.locator('#bid-example').click();
  await page.evaluate(()=>{window.print=()=>{}});
  await page.locator('#print-pair').click();await page.emulateMedia({media:'print'});
  assert.equal(await page.locator('#lead-form').isVisible(),false);
  assert.equal(await page.locator('#bid-tool').isVisible(),false);
  assert.equal(await visible.count(),1);
  assert.equal(await visible.locator('tbody tr:visible').count(),latest.rates.length);
  await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')));await page.emulateMedia({media:'screen'});
  await visible.locator('.textlink').click();
  await page.waitForURL(url('/pool-screen-price-tracker/#compare-'+latest.date+'-0-0-2'));
  assert.equal(await page.locator('#mix').textContent(),'2 roof');
  await page.locator('#scope').click();
  assert.match(await page.locator('#lead-form textarea').inputValue(),/2 roof/);
  assert.equal(posts.length,0);
  assert.deepEqual(errors,[]);
 }finally{await context.close();await browser.close()}
});

test('Private monthly view and CSV stay separate from landing-date counts on mobile',{skip:!active,timeout:30000},async()=>{
 const {chromium}=require('playwright');
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true});
 const {page,context,posts,errors}=await fixture(browser,375);
 try{
  const report={start:1797724800,monthStart:1796101200,end:1798243200,leads:[],taps:[],
    summary:{won:0,cents:0},phone:{won:0,cents:0,confirmed:0},stats:[],
    outcomes:[{channel:'Google organic',landing:'/screen-repair/',qualified:2,bookings:1},
              {channel:'CityDesk Orlando',landing:'/pool-screen-price-tracker/',qualified:1,bookings:0}]};
  await page.route(host+'/api/inbox',route=>route.fulfill({json:report}));
  await page.goto(url('/inbox/'));
  await page.locator('#month').waitFor();
  assert.match(await page.locator('#month-title').innerText(),/December 2026/i);
  assert.deepEqual(await page.locator('#progress strong').allTextContents(),['3 / 5','1 / 2']);
  assert.equal(await page.locator('#export').isDisabled(),true);
  await page.locator('#month summary').click();await fits(page,'Private report');
  const [d]=await Promise.all([page.waitForEvent('download'),page.locator('#export-month').click()]);
  const rows=readFileSync(await d.path(),'utf8').split('\r\n');
  assert.equal(rows.length,3);assert.match(rows[2],/"CityDesk Orlando","\/pool-screen-price-tracker\/","1","0"/);
  assert.ok(!rows[0].includes('phone')&&!rows[0].includes('notes'));
  assert.deepEqual(errors,[]);assert.deepEqual(posts,[]);
 }finally{await context.close();await browser.close()}
});

test('Compare damage and size, edit without stale counts, keep bids private and attribute the actual request',{skip:!active,timeout:60000},async()=>{
 const {chromium}=require('playwright');
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true});
 try{
  for(const width of [320,375,1366]){
   const {page,context,posts,errors,events}=await fixture(browser,width);
   const route='/repair-or-rescreen/';
   await page.goto(url(route+'?utm_medium=organic&utm_source=google&utm_campaign=deployment-qa'));
   const input=k=>page.locator('#lead-form [name="'+k+'"]');
   const plan=k=>page.locator('#repair-plan [name="'+k+'"]');
   const use=page.locator('#use-comparison'),msg=input('message');
   await page.getByRole('link',{name:'Compare my costs'}).click();
   const selector=page.locator('#deck-size');
   for(const choice of await selector.locator('option').all()){
    const code=await choice.getAttribute('value');
    await selector.selectOption(code);
    const plans=page.locator('#deck-plans ul:visible');
    assert.equal(await plans.count(),1);
    assert.equal(await plans.getAttribute('data-deck'),code);
    assert.equal(await plans.locator('li').count(),4);
    await fits(page,'wall layouts '+code+' at '+width);
   }
   assert.equal(await plan('lengthFt').inputValue(),'30');
   assert.equal(await plan('widthFt').inputValue(),'15');
   await page.locator('#deck-plans ul:visible [data-load-layout="none"]').click();
   assert.equal(await plan('lengthFt').inputValue(),'40');
   assert.equal(await plan('widthFt').inputValue(),'20');
   assert.equal(await plan('layout').inputValue(),'none');
   await selector.selectOption('30x15');
   await page.locator('#deck-plans ul:visible [data-load-layout="long"]').click();
   assert.equal(await page.locator('#add-size').isChecked(),false);
   assert.equal(posts.length,0);
   await fits(page,'initial comparison '+width);
   assert.equal(await page.locator('#whole-total').innerText(),'$1,163–$1,721');
   await plan('sides').fill('1');await plan('roofs').fill('1');
   assert.equal(await page.locator('#panel-total').innerText(),'$130–$360');
   await plan('layout').selectOption('short');
   assert.equal(await page.locator('#whole-total').innerText(),'$1,313–$1,943');
   await page.locator('#add-size').check();
   await use.click();
   assert.equal(posts.length,0);
   assert.match(await msg.inputValue(),/30 × 15 ft, house along width/);
   await msg.fill((await msg.inputValue())+'\nKeep my existing notes.');
   await plan('sides').fill('3');
   await page.locator('#own-prices summary').click();
   await page.locator('#side-price').fill('43.21');
   assert.equal(await use.isDisabled(),true);
   await page.locator('#roof-price').fill('62.10');
   await page.locator('#whole-price').fill('1826.50');
   assert.equal(await page.locator('#panel-total').innerText(),'$191.73');
   assert.match(await page.locator('#gap-copy').innerText(),/1,634\.77/);
   await page.locator('#deck-plans ul:visible [data-load-layout="none"]').click();
   assert.match(await page.locator('#layout-status').innerText(),/unchanged/);
   assert.equal(await page.locator('#whole-price').inputValue(),'1826.50');
   assert.equal(await plan('layout').inputValue(),'short');
   assert.equal(await page.locator('#add-size').isChecked(),true);
   await fits(page,'written bids '+width);
   await use.click();await use.click();
   const text=await msg.inputValue();
   assert.equal(text.split('Torn panels:').length,2);
   assert.match(text,/3 side, 1 roof/);
   assert.doesNotMatch(text,/1 side, 1 roof|43\.21|62\.10|1826/);
   assert.ok(text.endsWith('Keep my existing notes.'));
   assert.equal(await input('service').inputValue(),'screen-repair');
   await input('name').fill('Site QA');await input('city').fill('Orlando');await input('phone').fill('4075550132');
   await page.locator('#lead-form button[type="submit"]').click();
   await page.getByText(/Reference fixture-only/).waitFor();
   assert.equal(posts.length,1);
   assert.deepEqual([posts[0].channel,posts[0].landing,posts[0].message],['Google organic',route,text]);
   assert.equal(events.filter(e=>e.event==='calculator').length,1);
   assert.doesNotMatch(JSON.stringify([...posts,...events]),/43\.21|62\.10|1826\.50/);
   assert.ok(events.some(e=>e.event==='estimate_click'&&e.placement==='tool'));
   await page.locator('#clear-prices').click();
   await plan('sides').fill('0');await plan('roofs').fill('0');await page.locator('#add-size').uncheck();
   await msg.fill('x'.repeat(900));await use.click();
   assert.equal(await msg.inputValue(),'x'.repeat(900));assert.match(await page.locator('#scope-state').innerText(),/Shorten/);
   await msg.fill('');await use.click();
   assert.equal(await input('service').inputValue(),'rescreening');
   assert.doesNotMatch(await msg.inputValue(),/30 × 15|Torn panels/);
   assert.deepEqual(errors,[]);
   await context.close();
  }
 }finally{await browser.close()}
});
