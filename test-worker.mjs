import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
import worker from './worker.mjs';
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
 const c=await worker.fetch(new Request(host+'/locations/kissimmee/screen-repair/?utm_source=search'),hosted,ctx);
 assert.equal(c.status,200);assert.equal(await c.text(),'city page');
});
test('new landing pages retain organic attribution in the private report data',async()=>{
 for(const landing of ['/projects/','/pool-screen-price-tracker/']){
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

test('Inbox finds missed alerts across dates and reconciles every tap without changing totals',async()=>{
 await post('login',{email:env.OWNER});
 const code=calls.at(-1).text.match(/[a-f0-9]{12}/)[0];
 const cookie=(await post('verify',{code})).headers.get('set-cookie').split(';')[0];
 const inbox=async queue=>(await post('inbox',{queue,days:7},cookie)).json();
 assert.equal((await post('inbox',{queue:'unknown'},cookie)).status,400);
 const now=Math.floor(Date.now()/1000);
 const lead=db.prepare(`INSERT INTO leads(id,created,name,phone,city,service,message,channel,landing,page,campaign,session,fingerprint,stage,notification,test)
  VALUES (?,?,'Test','4075550191','Orlando','Pool screen repair','','Direct','/','/','','','',?,?,?)`);
 const missed='1111111111111111',pending='2222222222222222',sent='3333333333333333';
 for(const [id,stage,status,qa] of [[missed,'New','failed send',0],[pending,'New','pending',0],
  [sent,'Contacted','accepted',0],['4444444444444444','Spam','failed',0],['5555555555555555','New','failed',1]]){
  lead.run(id,now-9*86400,stage,status,qa);
 }
 const ids=async queue=>(await inbox(queue)).leads.map(l=>l.id);
 assert.deepEqual(await ids('alerts'),[missed,pending]);
 assert.ok((await ids('unsent')).includes(sent));
 assert.ok((await post('handoff',{id:sent,sent:true},cookie)).ok);
 assert.ok(!(await ids('unsent')).includes(sent));
 assert.ok((await post('update',{id:missed,stage:'Contacted',cents:0,notes:''},cookie)).ok);
 assert.deepEqual(await ids('alerts'),[pending]);
 assert.ok(!(await ids('new')).includes(missed));

 const insert=db.prepare("INSERT INTO events VALUES (?,?,'phone_click','hero','Direct','/','/','','',?)");
 const expected=Array.from({length:205},(_,i)=>i.toString(16).padStart(32,'0'));
 for(const id of expected)insert.run(id,now-10,0);
 insert.run('a'.repeat(32),now,1);
 insert.run('b'.repeat(32),now-8*86400,0);
 const full=await inbox('all'),filtered=await inbox('alerts');
 assert.deepEqual(filtered.stats,full.stats);
 assert.deepEqual(full.taps,filtered.taps);
 const more=before=>post('taps',{start:full.start,before},cookie);
 assert.equal((await post('taps',{})).status,401);
 assert.equal((await more({created:now,id:'oops'})).status,400);
 assert.equal((await more(null)).status,400);
 assert.equal(full.taps.length,100);
 assert.equal(full.moreTaps,true);
 insert.run('c'.repeat(32),now,0); // A newer event must not duplicate or skip any row.
 const all=[...full.taps];
 let page=full;
 while(page.moreTaps){
  const next=await more(page.taps.at(-1));
  assert.equal(next.status,200);
  page=await next.json();
  assert.ok(page.taps.length>0&&page.taps.length<=100);
  all.push(...page.taps);
  assert.ok(all.length<=300);
 }
 assert.equal(new Set(all.map(t=>t.id)).size,all.length);
 assert.deepEqual(all.filter(t=>expected.includes(t.id)).map(t=>t.id),expected.reverse());
 assert.ok(!all.some(t=>['a','b','c'].includes(t.id[0])&&t.id===t.id[0].repeat(32)));
 assert.equal(all.length,full.stats.reduce((n,row)=>n+row.taps,0));
 await post('logout',{},cookie);
});
