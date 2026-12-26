const root='https://orlandocityscreening.top';
const services=['Help me decide','Pool screen repair','Pool cage rescreening','Patio & porch screening','New pool enclosures','Lanai screening','Storm damage screen repair'];
const routes=[
  "/",
  "/enclosure-planning/",
  "/lanai-screening/",
  "/locations/clermont/",
  "/locations/dr-phillips/",
  "/locations/kissimmee/",
  "/locations/lake-nona/",
  "/locations/orlando/",
  "/locations/oviedo/",
  "/locations/sanford/",
  "/locations/windermere/",
  "/locations/winter-garden/",
  "/locations/winter-park/",
  "/orlando-pool-screen-companies/",
  "/patio-porch-screening/",
  "/pool-enclosures/",
  "/pool-screen-cost/",
  "/pool-screen-price-tracker/",
  "/projects/",
  "/repair-or-rescreen/",
  "/rescreening/",
  "/screen-door-repair/",
  "/screen-mesh/",
  "/screen-repair/",
  "/storm-damage-screen-repair/"
];
const channels=['ChatGPT','Claude','Perplexity','Gemini','Copilot','Grok','Google organic','Other search','Direct','Paid','Referral','Social','Tagged','Unknown',
 'Florida Home Network','Trusoro','BestYell','TechTools','CityLocal Orlando','Near Me Orlando','Orlando Mom','This Is Florida',
 'The Florida Guide','SiteCity','NoSignupTools','FreeNoSignup','IgnLab','Zearches','SchemaFinder',
 'Central Florida Local','CityDesk Orlando','Orlando Family Magazine','WFTV','Morning Orlando','Wave Locals','Florida Does It','PITHE','CityCrown'];
const json=(data,status=200,extra={})=>Response.json(data,{status,headers:{'cache-control':'private, no-store','x-robots-tag':'noindex','X-Content-Type-Options':'nosniff',...extra}});
const fail=(status=400)=>json({ok:false},status);
const token=()=>crypto.randomUUID().replaceAll('-','');
const now=()=>Math.floor(Date.now()/1000);
const hash=async str=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(str))),x=>x.toString(16).padStart(2,'0')).join('');
const stmt=(env,sql,...args)=>env.DB.prepare(sql).bind(...args);
const str=(s,n)=>typeof s==='string'&&s.length<=n?s.trim():'';
// Reduce the edge hint to a service-area match. Never store the network city,
// coordinates, postal code or address. A matched network isn't a job location.
const listedPlaces=new Set(routes.filter(p=>p.startsWith('/locations/')).map(p=>p.split('/')[2]));
function visitArea(cf){
 const country=cf?.country,region=cf?.regionCode;
 if(!country||['XX','T1'].includes(country))return 'page';
 if(country!=='US')return 'area_other';
 if(!region)return 'page';
 if(region!=='FL')return 'area_other';
 const place=(cf.city||'').toLowerCase().trim().replaceAll('.','').replace(/\s+/g,'-').replace(/^doctor-/,'dr-');
 if(!place||['unknown','n/a','-'].includes(place))return 'page';
 return listedPlaces.has(place)?'area_match':'area_other';
}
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
// Compute the first instant of the current Eastern month, using the offset at
// its start. A DST transition later in March or November must not move it.
export function easternMonthStart(seconds){
 const fmt=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',hourCycle:'h23'});
 const parts=ms=>Object.fromEntries(fmt.formatToParts(ms).filter(p=>p.type!=='literal').map(p=>[p.type,Number(p.value)]));
 const local=parts(seconds*1000);
 const utc=Date.UTC(local.year,local.month-1,1);
 const a=parts(utc);
 return (utc+utc-Date.UTC(a.year,a.month-1,a.day,a.hour))/1000;
}
// A status change and its first confirmation are always committed together.
// Never manufacture a booking from a quote, tap, or even a direct win.
async function saveOutcome(env,write,kind,id,stage,t){
 const queries=[write];
 if(['Qualified','Quoted','Booked','Won'].includes(stage)){
  const source=kind==='form'?"SELECT id FROM leads WHERE id=? AND stage=? AND test=0":
   "SELECT e.id FROM events e JOIN calls c ON c.event_id=e.id WHERE e.id=? AND c.stage=? AND e.event='phone_click' AND e.test=0";
  queries.push(stmt(env,`INSERT INTO lead_milestones(kind,ref,qualified_at,booked_at)
   SELECT ?,?,?,? WHERE EXISTS (${source})
   ON CONFLICT(kind,ref) DO UPDATE SET booked_at=COALESCE(lead_milestones.booked_at,excluded.booked_at)`,
   kind,id,t,stage==='Booked'?t:null,id,stage));
 }
 const [result]=await env.DB.batch(queries);
 return result.meta.changes?json({ok:true}):fail(404);
}
function monthlyOutcomes(env,start,end){
 return stmt(env,`WITH outcomes AS (
   SELECT l.channel,l.landing,m.qualified_at,m.booked_at
     FROM lead_milestones m JOIN leads l ON l.id=m.ref
     WHERE m.kind='form' AND l.test=0 AND l.stage NOT IN ('Spam','Duplicate','New')
   UNION ALL
   SELECT e.channel,e.landing,m.qualified_at,m.booked_at
     FROM lead_milestones m JOIN events e ON e.id=m.ref JOIN calls c ON c.event_id=m.ref
     WHERE m.kind='call' AND e.event='phone_click' AND e.test=0 AND c.stage NOT IN ('Spam','Duplicate','Unverified')
  )
  SELECT channel,landing,
    SUM(CASE WHEN qualified_at BETWEEN ? AND ? THEN 1 ELSE 0 END) qualified,
    SUM(CASE WHEN booked_at BETWEEN ? AND ? THEN 1 ELSE 0 END) bookings
  FROM outcomes WHERE (qualified_at BETWEEN ? AND ?) OR (booked_at BETWEEN ? AND ?)
  GROUP BY channel,landing ORDER BY bookings DESC,qualified DESC,channel,landing`,
   start,end,start,end,start,end,start,end);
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
 if(path==='/api/inbox'){
  const offset=Number.isSafeInteger(d.offset)&&d.offset>=0?d.offset:0;
  const days=[7,28,90].includes(d.days)?d.days:28;
  const start=t-days*86400;
  const monthStart=easternMonthStart(t);
  const [leads,stats,taps,summary,phone,outcomes]=await env.DB.batch([
   stmt(env,'SELECT id,created,name,phone,service,city,message,channel,landing,page,campaign,stage,revenue_cents,notes,notification,h.recorded FROM leads LEFT JOIN handoffs h ON h.lead_id=leads.id WHERE test=0 ORDER BY created DESC,id LIMIT 51 OFFSET ?',offset),
   stmt(env,`WITH activity AS (
     SELECT e.channel,e.landing,e.event,COALESCE(NULLIF(e.session,''),e.id) sid,c.stage,c.revenue_cents,NULL AS recorded,
       e.created,e.id,e.placement
       FROM events e LEFT JOIN calls c ON e.id=c.event_id AND e.event='phone_click'
       WHERE e.test=0 AND e.created>=?
     UNION ALL
     SELECT l.channel,l.landing,'saved',COALESCE(NULLIF(l.session,''),l.id),l.stage,l.revenue_cents,h.recorded,
       l.created,l.id,NULL
       FROM leads l LEFT JOIN handoffs h ON l.id=h.lead_id
       WHERE l.test=0 AND l.stage NOT IN ('Spam','Duplicate') AND l.created>=?
   ), sessions AS (
     SELECT *,first_value(CASE WHEN event='visit' THEN placement END)
       OVER(PARTITION BY channel,landing,sid ORDER BY (event='visit') DESC,created,id) area
     FROM activity
   )
   SELECT channel,landing,count(DISTINCT CASE WHEN event='visit' THEN sid END) visits,sum(event='phone_click') taps,
     count(DISTINCT CASE WHEN area='area_match' THEN sid END) area_visits,
     count(DISTINCT CASE WHEN area='area_other' THEN sid END) other_visits,
     count(DISTINCT CASE WHEN area='area_match' AND event IN ('phone_click','estimate_click','estimate_start','saved') THEN sid END) area_intent,
     count(DISTINCT CASE WHEN event='calculator' THEN sid END) tools,
     count(DISTINCT CASE WHEN event='estimate_click' THEN sid END) estimate_clicks,
     count(DISTINCT CASE WHEN event='size_copy' THEN sid END) size_copies,
     count(DISTINCT CASE WHEN event='print_open' THEN sid END) print_opens,
     count(DISTINCT CASE WHEN event='estimate_start' THEN sid END) starts,sum(event='saved') forms,
     count(recorded) handoffs,
     count(CASE WHEN event='phone_click' AND stage IN ('Confirmed','Qualified','Quoted','Booked','Lost','Won') THEN 1 END) verified,
     count(CASE WHEN stage IN ('Qualified','Quoted','Booked','Won') THEN 1 END) qualified_pipeline,
     count(CASE WHEN stage='Booked' THEN 1 END) booked,
     count(CASE WHEN stage IN ('Quoted','Won') THEN 1 END) quoted_or_won,
     count(CASE WHEN stage='Won' THEN 1 END) won,
     sum(CASE WHEN stage='Won' THEN revenue_cents ELSE 0 END) cents
   FROM sessions GROUP BY channel,landing ORDER BY won DESC,handoffs DESC,verified DESC,forms DESC,visits DESC`,start,start),
   stmt(env,`SELECT e.id,e.created,e.page,e.placement,e.channel,e.campaign,c.stage,c.notes,c.revenue_cents
     FROM events e LEFT JOIN calls c ON c.event_id=e.id WHERE e.event='phone_click' AND e.test=0 AND e.created>=? ORDER BY e.created DESC LIMIT 100`,start),
   stmt(env,"SELECT count(*) won,coalesce(sum(revenue_cents),0) cents FROM leads WHERE test=0 AND stage='Won' AND created>=?",start),
   stmt(env,`SELECT count(*) confirmed,coalesce(sum(stage='Won'),0) won,coalesce(sum(CASE WHEN stage='Won' THEN revenue_cents ELSE 0 END),0) cents
     FROM calls JOIN events ON events.id=calls.event_id WHERE events.test=0 AND events.created>=? AND stage IN ('Confirmed','Qualified','Quoted','Booked','Lost','Won')`,start),
   monthlyOutcomes(env,monthStart,t)
  ]);
  return json({start,end:t,monthStart,outcomes:outcomes.results,leads:leads.results,stats:stats.results,taps:taps.results,summary:summary.results[0],phone:phone.results[0]});
 }
 if(path==='/api/call'){
  if(!['Unverified','Confirmed','Qualified','Quoted','Booked','Won','Lost','Duplicate','Spam'].includes(d.stage)||!Number.isSafeInteger(d.cents)||d.cents<0||d.cents>1e10||typeof d.notes!=='string'||d.notes.length>900)return fail();
  const id=str(d.id,32);
  const change=stmt(env,`INSERT INTO calls(event_id,stage,revenue_cents,notes,updated)
   SELECT id,?,?,?,? FROM events WHERE id=? AND test=0 AND event='phone_click'
   ON CONFLICT(event_id) DO UPDATE SET stage=excluded.stage,revenue_cents=excluded.revenue_cents,notes=excluded.notes,updated=excluded.updated`,
   d.stage,d.cents,d.notes,t,id);
  return saveOutcome(env,change,'call',id,d.stage,t);
 }
 if(path==='/api/update'){
  if(!['New','Contacted','Qualified','Quoted','Booked','Won','Lost','Duplicate','Spam'].includes(d.stage)||!Number.isSafeInteger(d.cents)||d.cents<0||d.cents>1e10||typeof d.notes!=='string'||d.notes.length>900)return fail();
  const id=str(d.id,16);
  const change=stmt(env,'UPDATE leads SET stage=?,revenue_cents=?,notes=? WHERE id=? AND test=0',d.stage,d.cents,d.notes,id);
  return saveOutcome(env,change,'form',id,d.stage,t);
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
 if(!['visit','phone_click','estimate_click','estimate_start','calculator','size_copy','print_open'].includes(d.event)||!['hero','header','estimate','footer','planner','form','page','tool'].includes(d.placement))return fail();
 if(!await limit(env,'event'+ip,180,60))return fail(429);
 const placement=d.event==='visit'?visitArea(r.cf):d.placement;
 await stmt(env,'INSERT INTO events VALUES (?,?,?,?,?,?,?,?,?,?)',token(),now(),d.event,placement,...attr,Number(attr[3]==='deployment-qa')).run();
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
    RETURNING attempted`,time,urlList.length,state?.attempted??-1,time-(state?.status===429?86400:3600)).first();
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
  // Preserve the service and area of legacy bookmarks without publishing clones.
  const old=path.match(/^\/locations\/([a-z-]+)\/([a-z-]+)\/?$/);
  if(old && ['GET','HEAD'].includes(r.method) && routes.includes('/locations/'+old[1]+'/') &&
    ['screen-repair','rescreening','patio-porch-screening','pool-enclosures','lanai-screening','storm-damage-screen-repair'].includes(old[2])){
   u.pathname='/'+old[2]+'/';
   u.searchParams.set('area',old[1]);
   return Response.redirect(u.href,301);
  }
  if(path.startsWith('/api/')){try{return await api(r,env,path,ctx)}catch{return fail(503)}}
  if(path==='/'+publicKey+'.txt'&&['GET','HEAD'].includes(r.method))
   return new Response(r.method==='HEAD'?null:publicKey,{headers:{'Content-Type':'text/plain; charset=utf-8','X-Robots-Tag':'noindex'}});
  if(r.method==='GET'&&path==='/sitemap.xml'&&!u.search)ctx.waitUntil(notifyIndex(env).catch(()=>{}));
  if(r.method==='GET'&&path==='/pool-screen-price-tracker/')return trackerLicense(await env.ASSETS.fetch(r));
  return env.ASSETS.fetch(r);
 }
};
