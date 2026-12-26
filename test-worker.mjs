import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
import worker, {easternMonthStart} from './worker.mjs';
const db=new DatabaseSync(':memory:');
db.exec(readFileSync('schema.sql','utf8'));
const calls=[],tasks=[],ctx={waitUntil:t=>tasks.push(t)};
const env={DB:{prepare(sql){const s=db.prepare(sql);return {bind(...a){return {first:()=>s.get(...a),run:()=>({meta:s.run(...a)}),batch:()=>s.columns().length?{results:s.all(...a)}:{meta:s.run(...a)}}}}},batch:async q=>q.map(s=>s.batch())},MAIL:{send:async m=>calls.push(m)},SALT:crypto.randomUUID(),OWNER:'example@example.org'};
const host='https://orlandocityscreening.top';
const post=(p,d,cookie='',origin=host)=>worker.fetch(new Request(host+'/api/'+p,{method:'POST',headers:{origin,cookie,'content-type':'application/json'},body:JSON.stringify(d)}),env,ctx);
const data={name:'Sample',city:'Orlando',phone:'407-555-0191',message:'Two panels',service:'Pool screen repair',page:'/screen-repair/',landing:'/rescreening/',channel:'Google organic'};
test('Cross-origin, honeypot, oversized and invalid requests fail',async()=>{
 for(const [key,value] of [['name',''],['phone','123'],['website','bot'],['service','none'],['message','x'.repeat(9000)]])assert.ok(!(await post('leads',{...data,[key]:value})).ok);
 assert.equal((await post('leads',data,'','https://example.com')).status,403);
});
test('A repeat submission gets the same receipt, only one notification, separate phone taps',async()=>{
 const a=await (await post('leads',data)).json(),b=await (await post('leads',data)).json();
 assert.ok(a.id&&b.duplicate);assert.equal(a.id,b.id);await Promise.all(tasks);assert.equal(calls.length,1);
 assert.ok((await post('events',{...data,event:'phone_click',placement:'hero'})).ok);
 assert.equal(db.prepare('select * from daily').get().phone_taps,1);
 assert.equal(db.prepare('select * from daily').get().saved_forms,1);
});
test('Owner-only access, single-use code, outcomes and logout',async()=>{
 assert.equal((await post('inbox',{})).status,401);
 await post('login',{email:'other@example.org'});assert.equal(calls.length,1);
 await post('login',{email:env.OWNER});
 const code=calls.at(-1).text.match(/[a-f0-9]{12}/)[0];
 const cookie=(await post('verify',{code})).headers.get('set-cookie').split(';')[0];
 assert.equal((await post('verify',{code})).status,401);
 const report=await (await post('inbox',{},cookie)).json();
 assert.equal(report.leads[0].landing,data.landing);assert.equal(report.stats[0].forms,1);
 assert.ok((await post('update',{stage:'Won',cents:20000,notes:'ok',id:report.leads[0].id},cookie)).ok);
 assert.equal((await (await post('inbox',{},cookie)).json()).summary.cents,20000);
 const tap=report.taps[0].id;
 assert.equal(report.phone.confirmed,0);
 for(const [stage,n] of [['Confirmed',1],['Won',1],['Duplicate',0]]){
  assert.ok((await post('call',{stage,cents:4250,notes:'call matched',id:tap},cookie)).ok);
  const r=await (await post('inbox',{},cookie)).json();
  assert.equal(r.phone.confirmed,n);assert.equal(r.phone.cents,stage==='Won'?4250:0);
 }
 await post('logout',{},cookie);assert.equal((await post('inbox',{},cookie)).status,401)
});
test('Canonical host redirects; city pages serve directly',async()=>{
 const r=await worker.fetch(new Request('https://www.orlandocityscreening.top/rescreening/'),env,ctx);
 assert.equal(r.headers.get('location'),host+'/rescreening/');
 const hosted={...env,ASSETS:{fetch:async()=>new Response('city page')}};
 const c=await worker.fetch(new Request(host+'/locations/kissimmee/?utm_source=search'),hosted,ctx);
 assert.equal(c.status,200);assert.equal(await c.text(),'city page');
 const manifest=JSON.parse(readFileSync('docs/assets/public-pages.json'));
 const cities=Object.keys(manifest).filter(p=>p.startsWith('/locations/'));
 assert.equal(cities.length,10);
 for(const city of cities)for(const key of ['screen-repair','rescreening','patio-porch-screening','pool-enclosures','lanai-screening','storm-damage-screen-repair']){
  const legacy=await worker.fetch(new Request(host+city+key+'/?utm_source=search'),hosted,ctx);
  assert.equal(legacy.status,301);
  assert.equal(legacy.headers.get('location'),host+'/'+key+'/?utm_source=search&area='+city.split('/')[2]);
 }
});
test('new landing pages retain organic attribution in the private report data',async()=>{
 for(const landing of ['/projects/','/pool-screen-price-tracker/','/locations/kissimmee/']){
  const id=(await (await post('leads',{...data,landing,page:landing,message:'Test landing '+landing})).json()).id;
  const row=db.prepare('SELECT landing,page,channel FROM leads WHERE id=?').get(id);
  assert.equal(row.landing,landing);assert.equal(row.page,landing);assert.equal(row.channel,'Google organic');
 }
 await Promise.all(tasks);
});
test('AI visits, call taps and saved estimates retain source and first landing',async()=>{
 const sample={...data,channel:'ChatGPT',landing:'/pool-screen-price-tracker/',message:'Price comparison'};
 for(const event of ['visit','phone_click'])assert.ok((await post('events',{...sample,event,placement:'hero'})).ok);
 const {id}=await (await post('leads',sample)).json();
 assert.equal(db.prepare('select channel from leads where id=?').get(id).channel,'ChatGPT');
 const row=db.prepare("select * from daily where channel='ChatGPT'").get();
 assert.deepEqual([row.landing,row.visits,row.phone_taps,row.saved_forms],['/pool-screen-price-tracker/',1,1,1]);
 await Promise.all(tasks);
});
test('directory channel survives the Worker and daily lead report',async()=>{
 const sample={...data,channel:'Florida Home Network',campaign:'listing',message:'Screen panel estimate from directory'};
 for(const event of ['visit','phone_click'])assert.ok((await post('events',{...sample,event,placement:'hero'})).ok);
 const {id}=await (await post('leads',sample)).json();
 assert.equal(db.prepare('select campaign from leads where id=?').get(id).campaign,'listing');
 const row=db.prepare('select * from daily where channel=?').get(sample.channel);
 assert.deepEqual([row.visits,row.phone_taps,row.saved_forms],[1,1,1]);
 await Promise.all(tasks);
});
test('IndexNow submits canonical pages once, confirms key and ignores query strings',async()=>{
 const requests=[],original=global.fetch;
 const manifest=JSON.parse(readFileSync('docs/assets/public-pages.json'));
 const hosted={...env,ASSETS:{fetch:async req=>req.url.endsWith('public-pages.json')?Response.json({...manifest,'/inbox/':'bad'}):new Response('ok')}};
 const get=async path=>{const r=await worker.fetch(new Request(host+path),hosted,ctx);await Promise.all(tasks);return r};
 try{
  global.fetch=async (url,options)=>{assert.equal(url,'https://api.indexnow.org/indexnow');requests.push(JSON.parse(options.body));return new Response('',{status:requests.length===1?429:202})};
  await get('/sitemap.xml?private');assert.equal(requests.length,0);
  await get('/sitemap.xml');await get('/sitemap.xml');assert.equal(requests.length,1);
  assert.equal(db.prepare('select status from discovery').get().status,429);
  db.exec("update discovery set attempted=unixepoch()-7200");
  await get('/sitemap.xml');assert.equal(requests.length,1);
  db.exec("update discovery set attempted=0,accepted='"+JSON.stringify({'/':manifest['/']})+"'");
  await get('/sitemap.xml');await get('/sitemap.xml');
  assert.equal(requests.length,2);assert.equal(requests[1].urlList.length,Object.keys(manifest).length-1);
  const {key,urlList}=requests[0];
  assert.equal(await (await get('/'+key+'.txt')).text(),key);
  assert.deepEqual(urlList.sort(),Object.keys(manifest).map(p=>host+p).sort());
  assert.equal(db.prepare('select status from discovery').get().status,202);
 }finally{global.fetch=original}
});
test('Manual handoffs persist through a sale without attributing duplicate leads or unverified taps',async()=>{
 const item={...data,channel:'Morning Orlando',message:'Handoff audit',landing:'/screen-repair/'};
 const {id}=await (await post('leads',item)).json();
 await Promise.all(tasks);
 const sent={id,sent:true};
 assert.equal((await post('handoff',sent)).status,401);
 await post('login',{email:env.OWNER});
 const code=calls.at(-1).text.match(/[a-f0-9]{12}/)[0];
 const cookie=(await post('verify',{code})).headers.get('set-cookie').split(';')[0];
 const count=calls.length;
 const mark=async sent=>post('handoff',{id,sent},cookie);
 const read=async()=> (await (await post('inbox',{days:28},cookie)).json());
 const stats=async()=> (await read()).stats.find(r=>r.channel===item.channel);
 assert.equal((await mark('true')).status,400);
 assert.equal((await post('handoff',{id:'aaaaaaaaaaaaaaaa',sent:true},cookie)).status,404);
 const {recorded}=await (await mark(true)).json();
 assert.ok(recorded);assert.equal((await (await mark(true)).json()).recorded,recorded);
 assert.equal((await read()).leads.find(l=>l.id===id).recorded,recorded);
 const outcome=stage=>post('update',{id,stage,notes:'Private',cents:17250},cookie);
 await outcome('Won');
 await post('events',{...item,event:'phone_click',placement:'header'});
 const tap=(await read()).taps.find(t=>t.channel===item.channel);
 const call=stage=>post('call',{id:tap.id,stage,cents:15000,notes:''},cookie);
 const v=async()=>{const r=await stats();return [r.forms,r.handoffs,r.verified,r.quoted_or_won,r.won,r.cents]};
 assert.deepEqual(await v(),[1,1,0,1,1,17250]);
 await call('Won');assert.deepEqual(await v(),[1,1,1,2,2,32250]);
 await call('Duplicate');assert.deepEqual(await v(),[1,1,0,1,1,17250]);
 for(const stage of ['Spam','Duplicate']){
  await outcome(stage);assert.equal((await mark(true)).status,404);
  assert.deepEqual(await v(),[0,0,0,0,0,0]);
 }
 await outcome('New');await mark(false);assert.deepEqual(await v(),[1,0,0,0,0,0]);
 assert.equal(calls.length,count);
});

test('Price tracker page always carries the Dataset license',async()=>{
 const creator='"creator": {"@type": "Organization", "name": "Orlando City Screening website"},';
 for(const body of [`<script>{${creator} "x": 1}</script>`,readFileSync('docs/pool-screen-price-tracker/index.html','utf8')]){
  const hosted={...env,ASSETS:{fetch:async()=>new Response(body,{headers:{'content-type':'text/html; charset=utf-8',etag:'"a"'}})}};
  const html=await (await worker.fetch(new Request(host+'/pool-screen-price-tracker/'),hosted,ctx)).text();
  assert.equal(html.split('"license": "https://creativecommons.org/licenses/by/4.0/"').length,2);
 }
});

test('Door guide serves its actual generated page and preserves landing attribution offline',async()=>{
 const route='/screen-door-repair/';
 const generated=readFileSync('docs'+route+'index.html','utf8');
 const hosted={...env,ASSETS:{fetch:async req=>{
   assert.equal(new URL(req.url).pathname,route);
   return new Response(generated,{headers:{'content-type':'text/html; charset=utf-8'}});
 }}};
 const got=await worker.fetch(new Request(host+route),hosted,ctx);
 assert.equal(got.status,200);assert.equal(await got.text(),generated);
 const session=crypto.randomUUID();
 assert.ok((await post('events',{event:'visit',placement:'page',channel:'Google organic',landing:route,page:route,campaign:'deployment-qa',session})).ok);
 const row=db.prepare('select landing,page,test from events where session=?').get(session);
 assert.deepEqual([row.landing,row.page,row.test],[route,route,1]);
 await Promise.all(tasks);
});

test('In-app engagement and export counts are distinct per session and exclude QA without inventing leads',async()=>{
 const attrs={channel:'Central Florida Local',landing:'/pool-screen-cost/',page:'/pool-screen-cost/',placement:'tool'};
 for(const session of [crypto.randomUUID(),crypto.randomUUID()]){
  for(const event of ['visit','calculator','estimate_click','estimate_start','size_copy','print_open']){
   for(const campaign of ['','','deployment-qa']){
    const response=await post('events',{...attrs,session:campaign?crypto.randomUUID():session,event,campaign});
    assert.equal(response.status,200);
   }
  }
 }
 const owner=await managerSession();
 const report=await (await post('inbox',{days:28},owner)).json();
 const summary=report.stats.find(s=>s.channel===attrs.channel&&s.landing===attrs.landing);
 for(const k of ['visits','tools','starts','estimate_clicks','size_copies','print_opens'])assert.equal(summary[k],2,k);
 for(const k of ['forms','verified','handoffs','won','taps'])assert.equal(summary[k],0,k);
 assert.ok(!('session' in summary));
});

// Reuse one in-memory manager session across report tests, just as the inbox does.
let ownerCookie;
async function managerSession(){
 if(ownerCookie)return ownerCookie;
 await post('login',{email:env.OWNER});
 const code=calls.at(-1).text.match(/[a-f0-9]{12}/)[0];
 const response=await post('verify',{code});
 assert.equal(response.status,200);
 ownerCookie=response.headers.get('set-cookie').split(';')[0];
 return ownerCookie;
}
test('Only coarse service area hints from the edge count, once per session, with unknowns and QA separate',async()=>{
 const attrs={channel:'This Is Florida',landing:'/screen-repair/',page:'/screen-repair/'};
 const place=(city,regionCode='FL')=>({country:'US',city,regionCode,postalCode:'99999',longitude:'1.23'});
 const visit=async(session,cf,campaign='')=>{
  const body={...attrs,session,event:'visit',placement:'page',campaign,city:'Orlando',area_match:true};
  const req=new Request(host+'/api/events',{method:'POST',headers:{origin:host,'content-type':'application/json'},body:JSON.stringify(body)});
  Object.defineProperty(req,'cf',{value:cf});
  assert.equal((await worker.fetch(req,env,ctx)).status,200);
 };
 const guides=Object.keys(JSON.parse(readFileSync('docs/assets/public-pages.json'))).filter(p=>p.startsWith('/locations/'));
 for(const p of guides){
  const session=crypto.randomUUID();
  const city=p.split('/')[2].replaceAll('-',' ').toUpperCase().replace('DR ','DR. ');
  await visit(session,place(city));await visit(session,place(city));
  const row=db.prepare("select * from events where session=?").get(session);
  assert.equal(row.placement,'area_match',city);
  assert.ok(!Object.values(row).includes("99999")&&!Object.values(row).includes("1.23")&&!Object.values(row).includes(city));
  if(p.includes('/orlando/')){
   for(const event of ['estimate_click','estimate_click','estimate_start','phone_click']){
    await post('events',{...attrs,session,event,placement:'hero'});
   }
  }
 }
 for(const cf of [place('Miami'),place('Orlando','OK'),{country:'GB'}])await visit(crypto.randomUUID(),cf);
 for(const cf of [undefined,{},place(null),{country:'US',city:'Orlando'},{country:'XX'}])await visit(crypto.randomUUID(),cf);
 await visit(crypto.randomUUID(),place('Orlando'),'deployment-qa');
 assert.equal((await post('events',{...attrs,event:'visit',placement:'area_match'})).status,400);
 const owner=await managerSession();
 const report=await (await post('inbox',{days:28},owner)).json();
 const s=report.stats.find(s=>s.channel===attrs.channel);
 assert.deepEqual([s.visits,s.area_visits,s.area_intent,s.other_visits,s.booked,s.qualified_pipeline,s.verified],[18,10,1,3,0,0,0]);
 assert.equal(s.visits-s.area_visits-s.other_visits,5);
 assert.ok(!JSON.stringify(s).includes('Orlando'));
});
test('Qualification and confirmed booking are explicit states, not triggered by a visit, saved inquiry or tap',async()=>{
 const attrs={...data,channel:'PITHE',message:'Scheduling test'};
 const {id}=await (await post('leads',attrs)).json();
 await Promise.all(tasks);
 await post('events',{...attrs,event:'phone_click',placement:'header'});
 const owner=await managerSession();
 const read=async()=> (await (await post('inbox',{},owner)).json());
 const tap=(await read()).taps.find(t=>t.channel===attrs.channel);
 const stages=async(a,b)=>{
  for(const [method,key,stage] of [['update',id,a],['call',tap.id,b]]){
   assert.equal((await post(method,{id:key,stage,cents:0,notes:''},owner)).status,200);
  }
  const report=await read(),s=report.stats.find(s=>s.channel===attrs.channel);
  assert.equal(report.phone.confirmed,report.stats.reduce((sum,row)=>sum+row.verified,0));
  return [s.qualified_pipeline,s.booked,s.verified,s.won,s.forms];
 };
 assert.deepEqual(await stages('New','Unverified'),[0,0,0,0,1]);
 assert.deepEqual(await stages('Qualified','Confirmed'),[1,0,1,0,1]);
 assert.deepEqual(await stages('Quoted','Qualified'),[2,0,1,0,1]);
 assert.deepEqual(await stages('Booked','Duplicate'),[1,1,0,0,1]);
 assert.deepEqual(await stages('Spam','Booked'),[1,1,1,0,0]);
 assert.deepEqual(await stages('Duplicate','Won'),[1,0,1,1,0]);
 assert.deepEqual(await stages('Lost','Lost'),[0,0,1,0,1]);
});

test('Month boundaries use Eastern time at month start, including spring and fall transitions',()=>{
 for(const [iso,expected] of [
   ['2027-01-01T04:59:59Z','2026-12-01T05:00:00Z'],
   ['2027-01-01T05:00:00Z','2027-01-01T05:00:00Z'],
   ['2026-03-20T18:00:00Z','2026-03-01T05:00:00Z'],
   ['2026-11-23T17:00:00Z','2026-11-01T04:00:00Z'],
   ['2026-07-31T22:00:00Z','2026-07-01T04:00:00Z']
 ])assert.equal(easternMonthStart(Date.parse(iso)/1000),Date.parse(expected)/1000);
});
test('Dated qualifications and bookings survive wins and repeat saves. Never infer a booking from a win.',async()=>{
 const owner=await managerSession(), channel='CityDesk Orlando',landing='/orlando-pool-screen-companies/';
 const item={...data,landing,page:landing,channel,message:'Monthly outcome test'};
 const {id}=await (await post('leads',item)).json();
 await Promise.all(tasks);
 const save=async(stage,ref=id,method='update')=>post(method,{id:ref,stage,cents:0,notes:''},owner);
 const read=async()=> (await post('inbox',{days:7},owner)).json();
 const count=async()=>{
  const report=await read();
  const row=report.outcomes.find(r=>r.channel===channel&&r.landing===landing);
  if(row)assert.deepEqual(Object.keys(row).sort(),['bookings','channel','landing','qualified']);
  return row?[row.qualified,row.bookings]:[0,0];
 };
 const stamp=()=>db.prepare('select qualified_at,booked_at from lead_milestones where ref=?').get(id);
 assert.deepEqual(await count(),[0,0]);
 assert.equal((await save('Qualified')).status,200);
 assert.deepEqual(await count(),[1,0]);
 assert.equal(stamp().booked_at,null);
 await save('Booked');const first=stamp();
 assert.ok(first.booked_at>=first.qualified_at);
 assert.deepEqual(await count(),[1,1]);
 await save('Won');await save('Booked');await save('Lost');
 assert.deepEqual(await count(),[1,1]);assert.deepEqual(stamp(),first);
 await save('Duplicate');assert.deepEqual(await count(),[0,0]);
 await save('Won');assert.deepEqual(await count(),[1,1]);
 const {monthStart}=await read();
 db.prepare("UPDATE leads SET created=? WHERE id=?").run(monthStart-40*86400,id);
 db.prepare('UPDATE lead_milestones SET qualified_at=? WHERE ref=?').run(monthStart-1,id);
 assert.deepEqual(await count(),[0,1]);
 await save('Booked');assert.deepEqual(await count(),[0,1]);
 await post('events',{...item,event:'phone_click',placement:'header'});
 const tap=(await read()).taps.find(x=>x.channel===channel);
 const call=stage=>save(stage,tap.id,'call');
 await call('Confirmed');assert.deepEqual(await count(),[0,1]);
 await call('Won');assert.deepEqual(await count(),[1,1]);
 await call('Booked');await call('Won');assert.deepEqual(await count(),[1,2]);
 await call('Spam');assert.deepEqual(await count(),[0,1]);
 await save('Spam');assert.deepEqual(await count(),[0,0]);
 assert.equal((await save('Booked','ffffffffffffffff')).status,404);
 assert.equal((await save('Booked','b'.repeat(32),'call')).status,404);
 const n=db.prepare("SELECT count(*) AS n FROM lead_milestones WHERE ref IN (?,?)").get('ffffffffffffffff','b'.repeat(32));
 assert.equal(n.n,0);
});

test('Two editorial referrals retain separate landing and estimate credit',async()=>{
 for(const channel of ['WFTV','Orlando Family Magazine']){
  const sample={...data,channel,landing:'/repair-or-rescreen/',page:'/repair-or-rescreen/',message:'Estimate source test '+channel};
  for(const event of ['visit','phone_click'])assert.ok((await post('events',{...sample,event,placement:'hero'})).ok);
  assert.ok((await post('leads',sample)).ok);
  const rows=db.prepare('SELECT * FROM daily WHERE channel=?').all(channel);
  assert.equal(rows.length,1);
  assert.deepEqual([rows[0].landing,rows[0].visits,rows[0].phone_taps,rows[0].saved_forms],[sample.landing,1,1,1]);
 }
 await Promise.all(tasks);
});
