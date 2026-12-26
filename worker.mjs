const root='https://orlandocityscreening.top';
const services=['Help me decide','Pool screen repair','Pool cage rescreening','Patio & porch screening','New pool enclosures','Lanai screening','Storm damage screen repair'];
const routes=['/','/orlando-pool-screen-companies/','/pool-screen-price-tracker/','/projects/','/pool-enclosures/','/screen-repair/','/rescreening/','/storm-damage-screen-repair/','/patio-porch-screening/','/lanai-screening/','/pool-screen-cost/','/screen-mesh/','/screen-door-repair/','/repair-or-rescreen/','/enclosure-planning/','/locations/orlando/','/locations/kissimmee/','/locations/winter-park/','/locations/windermere/','/locations/lake-nona/','/locations/dr-phillips/','/locations/oviedo/','/locations/sanford/','/locations/winter-garden/','/locations/clermont/','/locations/orlando/screen-repair/','/locations/orlando/rescreening/','/locations/orlando/patio-porch-screening/','/locations/orlando/pool-enclosures/','/locations/orlando/lanai-screening/','/locations/orlando/storm-damage-screen-repair/','/locations/kissimmee/screen-repair/','/locations/kissimmee/rescreening/','/locations/kissimmee/patio-porch-screening/','/locations/kissimmee/pool-enclosures/','/locations/kissimmee/lanai-screening/','/locations/kissimmee/storm-damage-screen-repair/','/locations/winter-park/screen-repair/','/locations/winter-park/rescreening/','/locations/winter-park/patio-porch-screening/','/locations/winter-park/pool-enclosures/','/locations/winter-park/lanai-screening/','/locations/winter-park/storm-damage-screen-repair/','/locations/windermere/screen-repair/','/locations/windermere/rescreening/','/locations/windermere/patio-porch-screening/','/locations/windermere/pool-enclosures/','/locations/windermere/lanai-screening/','/locations/windermere/storm-damage-screen-repair/','/locations/lake-nona/screen-repair/','/locations/lake-nona/rescreening/','/locations/lake-nona/patio-porch-screening/','/locations/lake-nona/pool-enclosures/','/locations/lake-nona/lanai-screening/','/locations/lake-nona/storm-damage-screen-repair/','/locations/dr-phillips/screen-repair/','/locations/dr-phillips/rescreening/','/locations/dr-phillips/patio-porch-screening/','/locations/dr-phillips/pool-enclosures/','/locations/dr-phillips/lanai-screening/','/locations/dr-phillips/storm-damage-screen-repair/','/locations/oviedo/screen-repair/','/locations/oviedo/rescreening/','/locations/oviedo/patio-porch-screening/','/locations/oviedo/pool-enclosures/','/locations/oviedo/lanai-screening/','/locations/oviedo/storm-damage-screen-repair/','/locations/sanford/screen-repair/','/locations/sanford/rescreening/','/locations/sanford/patio-porch-screening/','/locations/sanford/pool-enclosures/','/locations/sanford/lanai-screening/','/locations/sanford/storm-damage-screen-repair/','/locations/winter-garden/screen-repair/','/locations/winter-garden/rescreening/','/locations/winter-garden/patio-porch-screening/','/locations/winter-garden/pool-enclosures/','/locations/winter-garden/lanai-screening/','/locations/winter-garden/storm-damage-screen-repair/','/locations/clermont/screen-repair/','/locations/clermont/rescreening/','/locations/clermont/patio-porch-screening/','/locations/clermont/pool-enclosures/','/locations/clermont/lanai-screening/','/locations/clermont/storm-damage-screen-repair/'];
const channels=['ChatGPT','Claude','Perplexity','Gemini','Copilot','Grok','Google organic','Other search','Direct','Paid','Referral','Social','Tagged','Unknown',
 'Florida Home Network','Trusoro','BestYell','TechTools','CityLocal Orlando','Near Me Orlando','Orlando Mom','This Is Florida',
 'The Florida Guide','SiteCity','NoSignupTools','FreeNoSignup','IgnLab','Zearches','SchemaFinder',
 'Morning Orlando','Wave Locals','Florida Does It','PITHE','CityCrown'];
const json=(data,status=200,extra={})=>Response.json(data,{status,headers:{'cache-control':'private, no-store','x-robots-tag':'noindex','X-Content-Type-Options':'nosniff',...extra}});
const fail=(status=400)=>json({ok:false},status);
const token=()=>crypto.randomUUID().replaceAll('-','');
const now=()=>Math.floor(Date.now()/1000);
const hash=async str=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(str))),x=>x.toString(16).padStart(2,'0')).join('');
const stmt=(env,sql,...args)=>env.DB.prepare(sql).bind(...args);
const str=(s,n)=>typeof s==='string'&&s.length<=n?s.trim():'';
const email=(env,subject,text)=>env.MAIL.send({to:env.OWNER,from:'desk@alerts.orlandocityscreening.top',subject,text});
async function limit(env,key,max,seconds){
 const time=now(),slot=Math.floor(time/seconds);
 const bucket=await hash(env.SALT+':'+key+':'+slot);
 const row=await stmt(env,'INSERT INTO quota VALUES (?,1,?) ON CONFLICT(bucket) DO UPDATE SET hits=hits+1 RETURNING hits',bucket,(slot+1)*seconds).first();
 return row.hits<=max;
}
async function notify(env,id,service,test){
 let status='failed';
 try{
  await email(env,(test?'[Test] ':'')+'Orlando City Screening | '+service,
    (test?'Site verification only. No callback needed.':'A new callback request has been saved.')+'\n\n'+service+'\nReference '+id+'\n\nOpen the private lead inbox\n'+root+'/inbox/');
  status='accepted';
 }catch(e){status='failed '+(/^[A-Z0-9_]+$/.test(e?.code)?e.code:'send')}
 await stmt(env,'UPDATE leads SET notification=? WHERE id=?',status,id).run();
}
async function submit(env,d,ip,attr,ctx){
 const name=str(d.name,90),city=str(d.city,90),raw=str(d.phone,24),phone=raw.replace(/\D/g,'').replace(/^1(?=\d{10}$)/,'');
 const message=str(d.message,900),service=d.service;
 if(name.length<2||city.length<2||!services.includes(service)||!/^\d{10}$/.test(phone)||!/^\+?[\d(). -]+$/.test(raw)||d.website||typeof d.message!=='string'||d.message.length>900||/https?:\/\//i.test(name+city))return fail();
 if(!await limit(env,'lead'+ip,12,600))return fail(429);
 const fingerprint=await hash(JSON.stringify([phone,city.toLowerCase(),service,message]));
 const id=token().slice(0,16),t=now(),test=Number(phone==='4075550132'&&name==='Site QA');
 const [write,read]=await env.DB.batch([
  stmt(env,`INSERT INTO leads(id,created,name,phone,city,service,message,channel,landing,page,campaign,session,fingerprint,test)
   SELECT ?,?,?,?,?,?,?,?,?,?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM leads WHERE fingerprint=? AND created>?)`,
   id,t,name,phone,city,service,message,...attr,fingerprint,test,fingerprint,t-600),
  stmt(env,'SELECT id FROM leads WHERE fingerprint=? AND created>? ORDER BY created DESC LIMIT 1',fingerprint,t-600)
 ]);
 const receipt=read.results[0]?.id;
 if(!receipt)return fail(503);
 const created=write.meta.changes===1;
 if(created)ctx.waitUntil(notify(env,id,service,test));
 return json({ok:true,id:receipt,duplicate:!created},created?201:200);
}
const sessionCookie=(value,age)=>({'Set-Cookie':'__Host-ocs='+value+'; Path=/; Max-Age='+age+'; HttpOnly; Secure; SameSite=Strict'});
// Queues apply to all form dates. Never narrow the period metrics or call log.
const queues=new Map([
 ['all','1'],
 ['new',"stage='New'"],
 ['alerts',"stage='New' AND notification<>'accepted'"],
 ['unsent',"stage IN ('New','Contacted') AND h.lead_id IS NULL"]
]);
function tapPage(env,start,before){
 const cursor=before?' AND (e.created,e.id)<(?,?)':'';
 return stmt(env,`SELECT e.id,e.created,e.page,e.placement,e.channel,e.campaign,c.stage,c.notes,c.revenue_cents
  FROM events e LEFT JOIN calls c ON c.event_id=e.id
  WHERE e.event='phone_click' AND e.test=0 AND e.created>=?${cursor}
  ORDER BY e.created DESC,e.id DESC LIMIT 101`,start,...(before?[before.created,before.id]:[]));
}
function tapResults(rows){
 return {taps:rows.slice(0,100),moreTaps:rows.length>100};
}
async function admin(env,r,path,d,ip){
 const t=now();
 if(path==='/api/login'){
  if(!await limit(env,'login'+ip,10,600))return fail(429);
  if(str(d.email,254).toLowerCase()===env.OWNER.toLowerCase()&&await limit(env,'send',3,600)){
   const code=token().slice(0,12);
   await stmt(env,'INSERT INTO auth VALUES (?,?,?)',await hash(env.SALT+code),'code',t+600).run();
   await email(env,'Orlando City Screening | Inbox sign-in','Your one-time inbox code is '+code+'. It expires in 10 minutes. Ignore this message if you did not request access.');
  }
  return json({ok:true});
 }
 if(path==='/api/verify'){
  if(!await limit(env,'verify'+ip,8,600))return fail(429);
  const key=await hash(env.SALT+str(d.code,12).toLowerCase());
  const used=await stmt(env,"DELETE FROM auth WHERE digest=? AND kind='code' AND expires>? RETURNING kind",key,t).first();
  if(!used)return fail(401);
  const sid=token(),age=86400;
  await stmt(env,'INSERT INTO auth VALUES (?,?,?)',await hash(sid),'session',t+age).run();
  return json({ok:true},200,sessionCookie(sid,age));
 }
 const sid=(r.headers.get('cookie')||'').match(/(?:^|; *)__Host-ocs=([a-f0-9]{32})(?:;|$)/)?.[1];
 if(!sid)return fail(401);
 const key=await hash(sid);
 if(!await stmt(env,"SELECT kind FROM auth WHERE digest=? AND kind='session' AND expires>?",key,t).first())return fail(401);
 if(path==='/api/logout'){
  await stmt(env,'DELETE FROM auth WHERE digest=?',key).run();
  return json({ok:true},200,sessionCookie('',0));
 }
 // Only manual, manager-confirmed handoffs. This endpoint never sends customer data.
 if(path==='/api/handoff'){
  const id=str(d.id,16);
  if(!/^[a-f0-9]{16}$/.test(id)||typeof d.sent!=='boolean')return fail();
  if(!d.sent){
   await stmt(env,'DELETE FROM handoffs WHERE lead_id=?',id).run();
   return json({recorded:null});
  }
  const [,read]=await env.DB.batch([
   stmt(env,"INSERT OR IGNORE INTO handoffs(lead_id,recorded) SELECT id,? FROM leads WHERE id=? AND test=0 AND stage NOT IN ('Spam','Duplicate')",t,id),
   stmt(env,"SELECT recorded FROM handoffs h JOIN leads l ON h.lead_id=l.id WHERE l.id=? AND l.test=0 AND l.stage NOT IN ('Spam','Duplicate')",id)
  ]);
  return read.results.length?json(read.results[0]):fail(404);
 }
 if(path==='/api/taps'){
  const {before,start}=d;
  // Keep the original period while paging. Reject expired or malformed cursors.
  if(!Number.isSafeInteger(start)||start<t-91*86400||start>t||
     !Number.isSafeInteger(before?.created)||before.created<start||before.created>t||
     typeof before.id!=='string'||!/^[a-f0-9]{32}$/.test(before.id))return fail();
  const [page]=await env.DB.batch([tapPage(env,start,before)]);
  return json(tapResults(page.results));
 }
 if(path==='/api/inbox'){
  const filter=queues.get(d.queue??'all');
  if(!filter)return fail();
  const offset=Number.isSafeInteger(d.offset)&&d.offset>=0?d.offset:0;
  const days=[7,28,90].includes(d.days)?d.days:28;
  const start=t-days*86400;
  const [leads,stats,taps,summary,phone]=await env.DB.batch([
   stmt(env,`SELECT id,created,name,phone,service,city,message,channel,landing,page,campaign,stage,revenue_cents,notes,notification,h.recorded FROM leads LEFT JOIN handoffs h ON h.lead_id=leads.id WHERE test=0 AND ${filter} ORDER BY created DESC,id LIMIT 51 OFFSET ?`,offset),
   stmt(env,`WITH activity AS (
     SELECT e.channel,e.landing,e.event,c.stage,c.revenue_cents,NULL AS recorded
       FROM events e LEFT JOIN calls c ON e.id=c.event_id AND e.event='phone_click'
       WHERE e.test=0 AND e.created>=?
     UNION ALL
     SELECT l.channel,l.landing,'saved',l.stage,l.revenue_cents,h.recorded
       FROM leads l LEFT JOIN handoffs h ON l.id=h.lead_id
       WHERE l.test=0 AND l.stage NOT IN ('Spam','Duplicate') AND l.created>=?
   )
   SELECT channel,landing,sum(event='visit') visits,sum(event='phone_click') taps,
     sum(event='estimate_start') starts,sum(event='saved') forms,
     count(recorded) handoffs,
     count(CASE WHEN event='phone_click' AND stage IN ('Confirmed','Quoted','Lost','Won') THEN 1 END) verified,
     count(CASE WHEN stage IN ('Quoted','Won') THEN 1 END) quoted_or_won,
     count(CASE WHEN stage='Won' THEN 1 END) won,
     sum(CASE WHEN stage='Won' THEN revenue_cents ELSE 0 END) cents
   FROM activity GROUP BY channel,landing ORDER BY won DESC,handoffs DESC,verified DESC,forms DESC,visits DESC`,start,start),
   tapPage(env,start),
   stmt(env,"SELECT count(*) won,coalesce(sum(revenue_cents),0) cents FROM leads WHERE test=0 AND stage='Won' AND created>=?",start),
   stmt(env,`SELECT count(*) confirmed,coalesce(sum(stage='Won'),0) won,coalesce(sum(CASE WHEN stage='Won' THEN revenue_cents ELSE 0 END),0) cents
     FROM calls JOIN events ON events.id=calls.event_id WHERE events.test=0 AND events.created>=? AND stage IN ('Confirmed','Quoted','Lost','Won')`,start)
  ]);
  return json({start,end:t,leads:leads.results,stats:stats.results,...tapResults(taps.results),summary:summary.results[0],phone:phone.results[0]});
 }
 if(path==='/api/call'){
  if(!['Unverified','Confirmed','Quoted','Won','Lost','Duplicate','Spam'].includes(d.stage)||!Number.isSafeInteger(d.cents)||d.cents<0||d.cents>1e10||typeof d.notes!=='string'||d.notes.length>900)return fail();
  const change=await stmt(env,`INSERT INTO calls(event_id,stage,revenue_cents,notes,updated)
   SELECT id,?,?,?,? FROM events WHERE id=? AND test=0 AND event='phone_click'
   ON CONFLICT(event_id) DO UPDATE SET stage=excluded.stage,revenue_cents=excluded.revenue_cents,notes=excluded.notes,updated=excluded.updated`,
   d.stage,d.cents,d.notes,now(),str(d.id,32)).run();
  return change.meta.changes?json({ok:true}):fail(404);
 }
 if(path==='/api/update'){
  if(!['New','Contacted','Quoted','Won','Lost','Duplicate','Spam'].includes(d.stage)||!Number.isSafeInteger(d.cents)||d.cents<0||d.cents>1e10||typeof d.notes!=='string'||d.notes.length>900)return fail();
  const result=await stmt(env,'UPDATE leads SET stage=?,revenue_cents=?,notes=? WHERE id=? AND test=0',d.stage,d.cents,d.notes,str(d.id,16)).run();
  return result.meta.changes?json({ok:true}):fail(404);
 }
 return fail(404);
}
async function api(r,env,path,ctx){
 if(r.method!=='POST')return fail(405);
 if(r.headers.get('origin')!==root||r.headers.get('content-type')?.split(';')[0]!=='application/json')return fail(403);
 if(!r.body||Number(r.headers.get('content-length'))>8192)return fail(413);
 const reader=r.body.getReader(),bytes=new Uint8Array(8192);let size=0;
 while(true){const {done,value}=await reader.read();if(done)break;if(size+value.length>bytes.length)return fail(413);bytes.set(value,size);size+=value.length}
 let d;
 try{d=JSON.parse(new TextDecoder().decode(bytes.subarray(0,size)))}catch{return fail()}
 if(!d||typeof d!=='object')return fail();
 const ip=r.headers.get('CF-Connecting-IP')||'local';
 if(!['/api/leads','/api/events'].includes(path))return admin(env,r,path,d,ip);
 const attr=[channels.includes(d.channel)?d.channel:'Unknown',routes.includes(d.landing)?d.landing:'/',routes.includes(d.page)?d.page:'/',/^[\w-]{1,64}$/.test(d.campaign||'')?d.campaign:'',/^[a-f0-9-]{36}$/.test(d.session||'')?d.session:''];
 if(path==='/api/leads')return submit(env,d,ip,attr,ctx);
 if(!['visit','phone_click','estimate_click','estimate_start','calculator'].includes(d.event)||!['hero','header','estimate','footer','planner','form','page','tool'].includes(d.placement))return fail();
 if(!await limit(env,'event'+ip,180,60))return fail(429);
 await stmt(env,'INSERT INTO events VALUES (?,?,?,?,?,?,?,?,?,?)',token(),now(),d.event,d.placement,...attr,Number(attr[3]==='deployment-qa')).run();
 if(Math.random()<0.02)ctx.waitUntil(env.DB.batch([stmt(env,'DELETE FROM quota WHERE expires<?',now()),stmt(env,'DELETE FROM auth WHERE expires<?',now()),stmt(env,'DELETE FROM events WHERE created<? AND NOT EXISTS(SELECT 1 FROM calls WHERE calls.event_id=events.id)',now()-86400*400)]));
 return json({ok:true});
}
// IndexNow receives only canonical paths compiled into this site, never request data.
const publicKey='1647f3b0d713d1f03c52b9dfd6ed54f8';
let checked=false;
async function notifyIndex(env){
 if(checked)return;
 const manifests=await env.ASSETS.fetch(new Request(root+'/assets/public-pages.json'));
 if(!manifests.ok)return;
 const current=await manifests.json();
 if(!routes.every(path=>/^[0-9a-f]{64}$/.test(current[path])))return;
 const state=await stmt(env,'SELECT * FROM discovery WHERE id=1').first();
 const previous=JSON.parse(state?.accepted||'{}');
 const urlList=routes.filter(path=>current[path]!==previous[path]).map(path=>root+path);
 if(!urlList.length){checked=true;return}
 const time=now();
 const lock=await stmt(env,`INSERT INTO discovery(id,attempted,status,submitted) VALUES(1,?,0,?)
    ON CONFLICT(id) DO UPDATE SET attempted=excluded.attempted,status=0,submitted=excluded.submitted
    WHERE discovery.attempted=? AND (discovery.status IN (200,202) OR discovery.attempted < ?)
    RETURNING attempted`,time,urlList.length,state?.attempted??-1,time-3600).first();
 if(!lock)return;
 let status=0;
 try{
  const res=await fetch('https://api.indexnow.org/indexnow',{method:'POST',headers:{'Content-Type':'application/json; charset=utf-8'},
    body:JSON.stringify({host:new URL(root).hostname,key:publicKey,urlList})});
  status=res.status;
 }catch{}
 const ok=status===200||status===202;
 await stmt(env,'UPDATE discovery SET accepted=?,status=? WHERE id=1 AND attempted=?',
  ok?JSON.stringify(current):(state?.accepted||'{}'),status,time).run();
 checked=ok;
}
// Stopgap until the next full asset publish: older tracker HTML lacks the Dataset license. Remove once the deployed page carries it.
const creator='"creator": {"@type": "Organization", "name": "Orlando City Screening website"},';
async function trackerLicense(res){
 if(res.status!==200||!(res.headers.get('content-type')||'').includes('text/html'))return res;
 const html=await res.text();
 if(html.includes('"license"')||!html.includes(creator))return new Response(html,res);
 const out=new Response(html.replace(creator,creator+' "license": "https://creativecommons.org/licenses/by/4.0/",'),res);
 out.headers.delete('content-length');out.headers.delete('etag');
 return out;
}
export default {
 async fetch(r,env,ctx){
  const u=new URL(r.url),path=u.pathname;
  if(u.origin!==root)return ['GET','HEAD'].includes(r.method)?Response.redirect(root+path+u.search,301):fail(403);
  if(path.startsWith('/api/')){try{return await api(r,env,path,ctx)}catch{return fail(503)}}
  if(path==='/'+publicKey+'.txt'&&['GET','HEAD'].includes(r.method))
   return new Response(r.method==='HEAD'?null:publicKey,{headers:{'Content-Type':'text/plain; charset=utf-8','X-Robots-Tag':'noindex'}});
  if(r.method==='GET'&&path==='/sitemap.xml'&&!u.search)ctx.waitUntil(notifyIndex(env).catch(()=>{}));
  if(r.method==='GET'&&path==='/pool-screen-price-tracker/')return trackerLicense(await env.ASSETS.fetch(r));
  return env.ASSETS.fetch(r);
 }
};
