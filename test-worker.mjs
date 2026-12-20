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
test('Canonical host and old city redirects preserve attribution',async()=>{
 for(const [url,end] of [['https://www.orlandocityscreening.top/rescreening/','/rescreening/'],[host+'/locations/kissimmee/screen-repair/?utm_source=search','/screen-repair/?utm_source=search&area=kissimmee']]){
 const r=await worker.fetch(new Request(url),env,ctx);assert.equal(r.headers.get('location'),host+end)}
});
test('new landing pages retain organic attribution in the private report data',async()=>{
 for(const landing of ['/projects/','/pool-screen-price-tracker/']){
  const id=(await (await post('leads',{...data,landing,page:landing,message:'Test landing '+landing})).json()).id;
  const row=db.prepare('SELECT landing,page,channel FROM leads WHERE id=?').get(id);
  assert.equal(row.landing,landing);assert.equal(row.page,landing);assert.equal(row.channel,'Google organic');
 }
 await Promise.all(tasks);
});
