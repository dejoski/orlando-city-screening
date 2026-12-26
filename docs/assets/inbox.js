'use strict';
const el=id=>document.getElementById(id), notice=msg=>el('notice').textContent=msg;
let offset=0,view=0,metricsVersion=0;
let selectedQueue='all',selectedDays='28';
const dirty=new Set();
function discardEdits(){
 if(!dirty.size||confirm('Discard unsaved changes to these requests or calls?'))return true;
 el('queue').value=selectedQueue;
 el('days').value=selectedDays;
 return false;
}
function appendTaps(d,start){
 const older=el('older'),snapshot=view;
 d.taps.forEach(t=>card(t,true));
 older.hidden=!d.moreTaps;
 older.disabled=false;
 older.onclick=async()=>{
  const last=d.taps.at(-1);
  if(!last||older.disabled||snapshot!==view)return;
  older.disabled=true;
  try{
   const page=await post('taps',{start,before:{created:last.created,id:last.id}});
   if(snapshot!==view)return;
   notice('');
   appendTaps(page,start);
  }catch(err){
   if(snapshot===view){notice(err.message);older.disabled=false}
  }
 };
}
async function post(path,data={}){
 const r=await fetch('/api/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
 if(!r.ok)throw Error(r.status===429?'Try again in a few minutes.':r.status===401?'Please sign in with a fresh code.':'Request failed. Try again.');
 return r.json();
}
const stamp=t=>new Date(t*1000).toLocaleString('en-US',{timeZone:'America/New_York'});
function add(parent,tag,text){const x=document.createElement(tag);x.textContent=text;parent.append(x);return x}
function table(target,labels,rows){
 const host=el(target);host.replaceChildren();
 if(!rows.length){host.textContent='No activity in this period.';return}
 const t=add(host,'table',''),head=add(t,'tr','');
 labels.forEach(s=>add(head,'th',s));
 for(const row of rows){const tr=add(t,'tr','');row.forEach(v=>add(tr,'td',v))}
}
function card(l,phone=false){
 const item=el('card').content.cloneNode(true),q=s=>item.querySelector(s);
 const f=q('form'),b=q('form button'),msg=q('span');
 if(phone){
  q('h3').textContent=stamp(l.created);
  q('a').remove();q('.handoff').remove();
  q('p').textContent=l.channel+' '+l.campaign+' · '+l.page+' · '+l.placement;
  q('small').textContent='Tap '+l.id.slice(0,10);
  f.elements.stage.replaceChildren();
  for(const v of ['Unverified','Confirmed','Quoted','Won','Lost','Duplicate','Spam'])add(f.elements.stage,'option',v);
 }else{
 const copy=q('.copy'),record=q('.record'),note=q('.handoff small');
 function draw(){
  record.disabled=copy.disabled=['Duplicate','Spam'].includes(l.stage);
  record.textContent=l.recorded?'Undo sent status':'Mark as sent';
  note.textContent=l.recorded?'Marked sent '+stamp(l.recorded):'No handoff recorded';
 }
 draw();
 copy.onclick=async()=>{
  try{
   await navigator.clipboard.writeText(['Orlando City Screening · '+l.id,l.service,l.name+' · '+l.city,l.phone,l.message].filter(Boolean).join('\n'));
   note.textContent='Copied to clipboard. No message sent.';
  }catch{note.textContent='Select the customer details above to copy them.'}
 };
 record.onclick=async()=>{
  record.disabled=true;
  try{
   const r=await post('handoff',{id:l.id,sent:!l.recorded});
   l.recorded=r.recorded;draw();await refresh(true);
  }catch(e){draw();note.textContent=e.message}
 };
 item.querySelector('form').addEventListener('saved',draw);
 q('h3').textContent=l.name+' · '+l.city;
 q('a').textContent=l.phone;q('a').href='tel:+1'+l.phone;
 q('p').textContent=l.service+' · '+stamp(l.created)+'\n'+l.message;
 q('p+p').textContent=l.channel+' '+l.campaign+' · '+l.landing+' → '+l.page;
 q('small').textContent='Reference '+l.id+' · Alert '+l.notification;
 }
 f.elements.stage.value=l.stage||'Unverified';f.elements.revenue.value=l.revenue_cents/100;f.elements.notes.value=l.notes||'';
 let editVersion=0;
 f.oninput=()=>{editVersion++;dirty.add(f);msg.textContent='Unsaved changes'};
 f.onsubmit=async e=>{e.preventDefault();b.disabled=true;
 const values={id:l.id,stage:f.elements.stage.value,cents:Math.round(f.elements.revenue.value*100),notes:f.elements.notes.value};
 const submitted=editVersion;
 try{
  await post(phone?'call':'update',values);
  l.stage=values.stage;
  f.dispatchEvent(new Event('saved'));
  if(submitted===editVersion){dirty.delete(f);msg.textContent='Saved'}
  await refresh(true);
 }
 catch(err){msg.textContent=err.message}finally{b.disabled=false}};
 el(phone?'taps':'items').append(item);
}
async function refresh(metricsOnly=false){
 const snapshot=metricsOnly?view:++view;
 const version=++metricsVersion;
 if(!metricsOnly)el('report').inert=true;
 try{
 const d=await post('inbox',{offset,queue:el('queue').value,days:Number(el('days').value)});
 if(snapshot!==view)return;
 if(!metricsOnly){
  dirty.clear();
  selectedQueue=el('queue').value;selectedDays=el('days').value;
  el('taps').replaceChildren();if(!d.taps.length)el('taps').textContent='No phone taps during this period.';
  appendTaps(d,d.start);
  el('items').replaceChildren();if(!d.leads.length)el('items').textContent='No matching requests.';
  d.leads.slice(0,50).forEach(l=>card(l));el('prev').disabled=!offset;el('next').disabled=d.leads.length<=50;
 }
 if(version!==metricsVersion)return;
 el('auth').hidden=true;el('report').hidden=el('logout').hidden=false;notice('');
 const metrics=el('metrics');metrics.replaceChildren();
 for(const [name,value] of Object.entries({Visits:'visits','Phone taps':'taps','Form starts':'starts','Valid forms':'forms','Forms sent':'handoffs','Verified calls':d.phone.confirmed,Won:d.summary.won+d.phone.won,Revenue:(d.summary.cents+d.phone.cents)/100})){
  const count=typeof value==='string'?d.stats.reduce((n,r)=>n+r[value],0):value;
  add(add(metrics,'div',name),'strong',(name==='Revenue'?'$':'')+count.toLocaleString('en-US',name==='Revenue'?{minimumFractionDigits:2}:undefined));
 }
 const labels=['Source','Landing page','Visits','Taps','Starts','Valid forms','Forms sent','Verified calls','Quoted or won','Won','Revenue USD'];
 const rows=d.stats.map(r=>[r.channel,r.landing,r.visits,r.taps,r.starts,r.forms,r.handoffs,r.verified,r.quoted_or_won,r.won,(r.cents/100).toFixed(2)]);
 table('sources',labels,rows);
 const google=d.stats.filter(r=>r.channel==='Google organic');
 const sum=k=>google.reduce((n,r)=>n+r[k],0);
 const tally=(k,unit)=>sum(k)+' '+unit+(sum(k)===1?'':'s');
 el('organic').textContent=['Google organic',tally('visits','visit'),tally('forms','valid form'),tally('handoffs','form')+' sent',tally('verified','verified call'),sum('won')+' won','$'+(sum('cents')/100).toFixed(2)].join(' · ');
 const exportBtn=el('export');
 exportBtn.disabled=!rows.length;
 exportBtn.onclick=()=>{
  const period=[d.start,d.end].map(t=>new Date(t*1000).toISOString());
  const csv=[['From UTC','As of UTC',...labels],...rows.map(r=>[...period,...r])]
   .map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n');
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
  a.download='orlando-screening-'+period[0].slice(0,10)+'-to-'+period[1].slice(0,10)+'.csv';
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
 };
 }catch(err){if(snapshot!==view||version!==metricsVersion)return;el('auth').hidden=false;el('report').hidden=el('logout').hidden=true;notice(err.message)}
 finally{if(!metricsOnly&&snapshot===view)el('report').inert=false}
}
for(const key of ['login','verify'])el(key).onsubmit=async e=>{
 e.preventDefault();const f=e.target,b=f.querySelector('button');b.disabled=true;notice('Working…');
 try{await post(key,Object.fromEntries(new FormData(f)));
 if(key==='login'){notice('Check the registered inbox for a code valid for 10 minutes.');el('verify').elements.code.focus()}
 else{f.reset();await refresh()}}catch(err){notice(err.message)}finally{b.disabled=false}
};
el('logout').onclick=async()=>{try{await post('logout');location.reload()}catch(err){notice(err.message)}};
el('queue').onchange=el('days').onchange=el('refresh').onclick=()=>{if(discardEdits()){offset=0;refresh()}};
for(const id of ['prev','next'])el(id).onclick=()=>{if(!discardEdits())return;offset=Math.max(0,offset+(id==='next'?50:-50));el('prev').disabled=el('next').disabled=true;refresh();el('items').scrollIntoView()};
refresh();
