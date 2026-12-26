// Node-only integration check of the form controller. No network calls.
const { readFileSync } = require('node:fs');
const { runInNewContext } = require('node:vm');
const assert = require('node:assert/strict');
const test = require('node:test');
const script = readFileSync('docs/assets/site.js','utf8');

function fixture(live, response, prefix='', pathname='/', origin='https://example.invalid',referrer='',search='',track=false,route='/screen-repair/') {
  const fields = {};
  const values = {website:'',service:'screen-repair',name:'Sample',phone:'4075550132',city:'Orlando',message:'Two roof panels'};
  for(const [key,value] of Object.entries(values)){
    fields[key] = {value,setCustomValidity(msg){this.error=msg},reportValidity(){}};
  }
  const option={textContent:'Pool screen repair'};
  Object.assign(fields.service,{selectedOptions:[option],querySelector:()=>option});
  const submit={disabled:true};
  const node=()=>({dataset:{},focus(){}});
  const nodes={'#lead-form':{dataset:{prefix,origin:'https://example.invalid',endpoint:live?'https://example.invalid/leads':''},
    elements:{namedItem:name=>fields[name]},querySelector:()=>submit,reset(){this.cleared=true}}};
  const posts=[];
  const listeners={};
  nodes['#lead-form'].addEventListener=(key,fn)=>{listeners[key]=fn};
  const phone={dataset:{placement:'hero'},addEventListener(key,fn){listeners['phone_'+key]=fn}};
  const context={
    document:{referrer,querySelector:key=>route.startsWith('/locations/')&&['#use','#explain','#recommend'].includes(key)?null:(nodes[key]??=node()),querySelectorAll:s=>s==='a.call'?[phone]:[],addEventListener(){},body:{dataset:{route}}},
    location:{origin,pathname,search,hostname:new URL(origin).hostname},window:{},URLSearchParams,URL,crypto:require('node:crypto').webcrypto,AbortController,setTimeout,clearTimeout,
    fetch:async (url,options)=>{posts.push(JSON.parse(options.body));return typeof response==='function'?response(url,options):{ok:true,json:async()=>response}}
  };
  if(track)context.window.navigator={};
  runInNewContext(script,context);
  const form=nodes['#lead-form'];
  return {submit,listeners,events:()=>context.window.dataLayer||[],send:()=>form.onsubmit({preventDefault(){}}),form,fields,posts,status:nodes['#status']};
}
test('directory visits, phone taps and estimates agree without storing referring URLs',async()=>{
 for(const [ref,qs,expected] of [
  ['','?utm_source=floridahomenetwork&utm_medium=referral&utm_campaign=listing','Florida Home Network'],
  ['https://orlando-city-screening-llc.bestyell.com/private','','BestYell'],
  ['https://techtools.cz/launchpad-api/private','','TechTools'],
  ['https://trusoro.com/b/private','','Trusoro'],
  ['https://www.theflguide.com/private','','The Florida Guide'],
  ['https://bestyell.com.example.com/private','','Referral'],
  ['https://notbestyell.com/private','','Referral'],
  ['https://sitecity.org/private','?utm_source=mail','Tagged'],
  ['https://www.wftv.com/private','','WFTV'],
  ['https://www.orlandofamilymagazine.com/private','','Orlando Family Magazine'],
  ['https://wftv.com.invalid/private','','Referral'],
  ['https://fakeorlandofamilymagazine.com/private','','Referral'],
  ['https://www.wftv.com/private','?gclid=private','Paid'],
  ['https://bestyell.com/private','?gclid=private','Paid']
 ]){
  const f=fixture(true,{ok:true,id:'qa'},'','/','https://example.invalid',ref,qs,true);
  f.listeners.phone_click();await f.send();
  assert.deepEqual(f.posts.map(r=>r.event),['visit','phone_click',undefined]);
  assert.ok(f.posts.every(p=>p.channel===expected&&p.session===f.posts[0].session));
  assert.ok(!JSON.stringify(f.posts).includes('private'));
 }
});
test('preview stays local',async()=>{
  const flow=fixture(false);
  await flow.send();assert.equal(flow.posts.length,0);assert.match(flow.status.textContent,/Nothing sent/);
});
test('city required and honeypot blocks automated posts',async()=>{
  const flow=fixture(true);
  flow.fields.city.value='   ';await flow.send();assert.ok(flow.fields.city.error);
  flow.fields.city.value='Orlando';flow.fields.website.value='bot';await flow.send();
  assert.equal(flow.posts.length,0);
});
test('one request for concurrent clicks, notes survive, receipt required',async()=>{
  const flow=fixture(true,{ok:true,id:'mock-1'});
  await Promise.all([flow.send(),flow.send()]);
  assert.equal(flow.posts.length,1);assert.equal(flow.posts[0].message,'Two roof panels');
  assert.equal(flow.posts[0].city,'Orlando');assert.match(flow.status.textContent,/mock-1/);
  assert.equal(flow.form.cleared,true);
  const failed=fixture(true,{ok:true});await failed.send();assert.ok(!failed.form.cleared);
  assert.match(failed.status.textContent,/couldn’t confirm/);
});
test('preview separates intent from saved requests and keeps user input out of events',async()=>{
  const flow=fixture(false);
  flow.listeners.phone_click();
  flow.listeners.input();
  await flow.send();
  const events=JSON.parse(JSON.stringify(flow.events()));
  assert.deepEqual(events,[
    {event:'phone_click',placement:'hero',page:'/screen-repair/'},
    {event:'estimate_start',placement:'form',page:'/screen-repair/'}
  ]);
});
test('only confirmed receipts count as saved requests',async()=>{
  const failed=fixture(true,{ok:true});
  await failed.send();
  assert.deepEqual(Array.from(failed.events(),x=>x.event),['visit']);
  const saved=fixture(true,{ok:true,id:'receipt-1'});
  await saved.send();
  assert.deepEqual(JSON.parse(JSON.stringify(saved.events())),[
    {event:'visit',placement:'page',page:'/screen-repair/'}, 
    {event:'estimate_saved',placement:'estimate',page:'/screen-repair/'}
  ]);
});
test('Pages project only posts inside its own deployment path and origin',async()=>{
  const prefix='/orlando-city-screening';
  const receipt={ok:true,id:'saved-1'};
  for (const path of ['/', '/other/',prefix+'-demo/']) {
    const preview=fixture(true,receipt,prefix,path);
    await preview.send();
    assert.equal(preview.posts.length,0);
  }
  const preview=fixture(true,receipt,prefix,prefix+'/','https://preview.invalid');
  await preview.send();
  assert.equal(preview.posts.length,0);
  const pages=fixture(true,receipt,prefix,prefix+'/pool-enclosures/');
  await pages.send();
  assert.equal(pages.posts.length,1);
  assert.equal(pages.posts[0].source,'orlando-city-screening');
  assert.match(pages.status.textContent,/saved-1/);
});
test('organic estimate credit excludes Maps, Gmail and paid clicks',async()=>{
 for(const [ref,qs,expected] of [
  ['https://www.google.com/search?q=private','','Google organic'],
  ['', '?utm_source=google&utm_medium=organic','Google organic'],
  ['https://morningorlando.com/private','','Morning Orlando'],
  ['https://homelifewave.com/private','','Wave Locals'],
  ['https://www.wavelocals.com/','','Wave Locals'],
  ['https://floridadoesit.com/','','Florida Does It'],
  ['https://pithegroup.com/','','PITHE'],
  ['https://citycrown.ai/','','CityCrown'],
  ['https://www.citydeskorlando.com/home-and-property/private','','CityDesk Orlando'],
  ['https://citydeskorlando.com.example.org/private','','Referral'],
  ['https://citydeskorlando.com/private','?gclid=private','Paid'],
  ['https://citycrown.ai.example.com/','','Referral'],
  ['https://morningorlando.com/','?gclid=private','Paid'],
  ['https://www.google.com/','','Google organic'],
  ['https://maps.google.com/','','Referral'],
  ['', '?utm_source=chatgpt.com','ChatGPT'],
  ['https://chatgpt.com/c/private','','ChatGPT'],
  ['https://www.perplexity.ai/search/private','','Perplexity'],
  ['https://claude.ai/chat/private','','Claude'],
  ['https://gemini.google.com/app/private','','Gemini'],
  ['https://copilot.microsoft.com/','','Copilot'],
  ['https://grok.com/','','Grok'],
  ['https://chatgpt.com.example.org/','','Referral'],
  ['https://chatgpt.com/','?utm_source=chatgpt.com&gclid=private','Paid'],
  ['https://claude.ai/','?utm_source=mail&utm_medium=email','Tagged'],
  ['https://www.google.com/maps/place/test','','Referral'],
  ['https://mail.google.com/','','Referral'],
  ['https://www.google.com/','?gclid=private','Paid'],
  ['https://google.com/','?utm_medium=email','Tagged'],
  ['https://www.google.com.example.com/','','Referral']
 ]){
  const f=fixture(true,{ok:true,id:'qa'},'','/','https://example.invalid',ref,qs);
  await f.send();assert.equal(f.posts[0].channel,expected);
  assert.ok(!JSON.stringify(f.posts).includes('private'));
 }
});

test('Local pages enable the form even without the generic planner and preserve the exact landing',async()=>{
 const route='/locations/winter-park/';
 const flow=fixture(true,{ok:true,id:'local'},'',route,'https://example.invalid','https://www.centralfloridalocal.com/listing','','',route);
 assert.equal(flow.submit.disabled,false);
 assert.equal(flow.fields.city.value,'Winter Park');
 await flow.send();
 assert.equal(flow.posts[0].landing,route);
 assert.equal(flow.posts[0].channel,'Central Florida Local');
 assert.equal(flow.posts[0].city,'Winter Park');
 assert.equal(flow.events().filter(x=>x.event==='visit').length,1);
});

test('confirmed receipt never erases edits made while the request is pending',async()=>{
 for (const duplicate of [false,true]) {
  let resolve;
  const flow=fixture(true,()=>new Promise(r=>{resolve=r}));
  const pending=flow.send();assert.equal(flow.submit.disabled,true);
  await flow.send();assert.equal(flow.posts.length,1);
  flow.fields.message.value='Changed while saving';
  flow.fields.service.value='rescreening';
  resolve(Response.json({ok:true,id:'synthetic-only',duplicate}));
  await pending;
  assert.equal(flow.form.cleared,undefined);
  assert.equal(flow.fields.message.value,'Changed while saving');
  assert.equal(flow.fields.service.value,'rescreening');
  assert.equal(flow.posts[0].message,'Two roof panels');
  assert.equal(flow.submit.disabled,false);
  assert.match(flow.status.textContent,/newer edits are still here and have not been sent/);
  assert.equal(Array.from(flow.events(),x=>x.event).filter(e=>e==='estimate_saved').length,duplicate?0:1);
 }
});
test('actual Worker and synthetic form retain input on lost receipt and deduplicate retry',async()=>{
 const {DatabaseSync}=await import('node:sqlite');
 const {default:worker}=await import('./worker.mjs');
 const db=new DatabaseSync(':memory:');db.exec(readFileSync('schema.sql','utf8'));
 const tasks=[],mail=[];
 const env={DB:{prepare(sql){const s=db.prepare(sql);return {bind(...a){return {first:()=>s.get(...a),run:()=>({meta:s.run(...a)}),batch:()=>s.columns().length?{results:s.all(...a)}:{meta:s.run(...a)}}}}},batch:async q=>q.map(s=>s.batch())},MAIL:{send:async msg=>mail.push(msg)},SALT:'synthetic-local-only',OWNER:'qa@example.invalid'};
 let attempt=0,firstId;
 const flow=fixture(true,async(url,opts)=>{
  const r=await worker.fetch(new Request('https://orlandocityscreening.top/api/leads',{method:'POST',headers:{origin:'https://orlandocityscreening.top','content-type':'application/json'},body:opts.body}),env,{waitUntil:p=>tasks.push(p)});
  const json=await r.clone().json();
  if(++attempt===1){assert.equal(r.status,201);firstId=json.id;throw new Error('mock transport lost response after server accepted')}
  assert.equal(r.status,200);assert.equal(json.duplicate,true);assert.equal(json.id,firstId);return r;
 });
 flow.fields.name.value='Site QA';
 await flow.send();assert.match(flow.status.textContent,/couldn’t confirm/);assert.equal(flow.form.cleared,undefined);assert.equal(flow.fields.message.value,'Two roof panels');
 await flow.send();assert.match(flow.status.textContent,new RegExp(firstId));assert.equal(flow.form.cleared,true);
 await Promise.all(tasks);
 assert.equal(db.prepare('SELECT COUNT(*) n FROM leads').get().n,1);
 assert.equal(mail.length,1);assert.equal(db.prepare('SELECT test FROM leads').get().test,1);
 assert.equal(Array.from(flow.events(),x=>x.event).filter(e=>e==='estimate_saved').length,0);
 db.close();
});
