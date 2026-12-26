'use strict';
const el=id=>document.getElementById(id), notice=msg=>el('notice').textContent=msg;
let offset=0;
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
function configureExport(id,start,end,labels,rows,name){
 const button=el(id);
 button.disabled=!rows.length;
 button.onclick=()=>{
  const period=[start,end].map(t=>new Date(t*1000).toISOString());
  const csv=[['From UTC','As of UTC',...labels],...rows.map(r=>[...period,...r])]
   .map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n');
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
  a.download=name+'-'+period[0].slice(0,10)+'-to-'+period[1].slice(0,10)+'.csv';
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
 };
}
function monthly(d){
 el('month').hidden=!Array.isArray(d.outcomes);
 if(el('month').hidden)return;
 const display=new Date(d.monthStart*1000).toLocaleDateString('en-US',{month:'long',year:'numeric',timeZone:'America/New_York'});
 el('month-title').textContent=display+' · Eastern time';
 const host=el('progress');host.replaceChildren();
 for(const [key,title,goal] of [['qualified','Newly qualified',5],['bookings','Bookings recorded',2]]){
  const total=d.outcomes.reduce((n,r)=>n+r[key],0);
  const organic=d.outcomes.filter(r=>r.channel==='Google organic').reduce((n,r)=>n+r[key],0);
  const item=add(host,'div',title);
  add(item,'strong',total+' / '+goal);
  const bar=add(item,'progress','');
  bar.max=goal;bar.value=Math.min(goal,total);bar.setAttribute('aria-label',title+' toward monthly goal');
  add(item,'small',organic+' from Google organic');
 }
 const labels=['Source','First landing','First qualifications','First bookings'];
 const rows=d.outcomes.map(r=>[r.channel,r.landing,r.qualified,r.bookings]);
 table('outcome-rows',labels,rows);
 configureExport('export-month',d.monthStart,d.end,labels,rows,'orlando-first-confirmations');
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
  for(const v of ['Unverified','Confirmed','Qualified','Quoted','Booked','Won','Lost','Duplicate','Spam'])add(f.elements.stage,'option',v);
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
 f.onsubmit=async e=>{e.preventDefault();b.disabled=true;
 try{await post(phone?'call':'update',{id:l.id,stage:f.elements.stage.value,cents:Math.round(f.elements.revenue.value*100),notes:f.elements.notes.value});l.stage=f.elements.stage.value;f.dispatchEvent(new Event('saved'));msg.textContent='Saved';await refresh(true)}
 catch(err){msg.textContent=err.message}finally{b.disabled=false}};
 el(phone?'taps':'items').append(item);
}
async function refresh(metricsOnly=false){
 try{
 const d=await post('inbox',{offset,days:Number(el('days').value)});
 el('auth').hidden=true;el('report').hidden=el('logout').hidden=false;notice('');
 const metrics=el('metrics');metrics.replaceChildren();
 for(const [name,value] of Object.entries({Visits:'visits','Area matches':'area_visits','Local interest':'area_intent','Used a calculator':'tools','Estimate clicks':'estimate_clicks','Phone taps':'taps','Form starts':'starts','Valid forms':'forms','Forms sent':'handoffs','Verified calls':d.phone.confirmed,'Qualified or further':'qualified_pipeline',Booked:'booked',Won:d.summary.won+d.phone.won,Revenue:(d.summary.cents+d.phone.cents)/100})){
  const count=typeof value==='string'?d.stats.reduce((n,r)=>n+(r[value]??0),0):value;
  add(add(metrics,'div',name),'strong',(name==='Revenue'?'$':'')+count.toLocaleString('en-US',name==='Revenue'?{minimumFractionDigits:2}:undefined));
 }
 const labels=['Source','Landing page','Visits','Area matches','Other areas','Area unknown','Local interest','Calculator sessions','Estimate clicks','Size links copied','Print opens','Taps','Starts','Valid forms','Forms sent','Verified calls','Qualified or further','Currently booked','Quoted or won','Won','Revenue USD'];
 const rows=d.stats.map(r=>[r.channel,r.landing,r.visits,r.area_visits??0,r.other_visits??0,r.visits-(r.area_visits??0)-(r.other_visits??0),r.area_intent??0,r.tools??0,r.estimate_clicks??0,r.size_copies??0,r.print_opens??0,r.taps,r.starts,r.forms,r.handoffs,r.verified,r.qualified_pipeline??0,r.booked??0,r.quoted_or_won,r.won,(r.cents/100).toFixed(2)]);
 table('sources',labels,rows);
 const google=d.stats.filter(r=>r.channel==='Google organic');
 const sum=k=>google.reduce((n,r)=>n+(r[k]??0),0);
 const tally=(k,unit)=>sum(k)+' '+unit+(sum(k)===1?'':'s');
 el('organic').textContent=['Google organic',tally('visits','visit'),sum('area_visits')+' area matches',tally('tools','calculator session'),tally('forms','valid form'),tally('handoffs','form')+' sent',tally('verified','verified call'),sum('qualified_pipeline')+' qualified or further',sum('booked')+' currently booked',sum('won')+' won','$'+(sum('cents')/100).toFixed(2)].join(' · ');
 const total=k=>d.stats.reduce((n,r)=>n+(r[k]??0),0);
 const matched=total('area_visits'),other=total('other_visits');
 el('local-summary').textContent='Approximate area · '+matched+' matches · '+other+' outside listed places · '+(total('visits')-matched-other)+' unknown. Of the matching sessions, '+total('area_intent')+' showed interest by phone or form.';
 configureExport('export',d.start,d.end,labels,rows,'orlando-screening');
 monthly(d);
 if(!metricsOnly){
  el('taps').replaceChildren();if(!d.taps.length)el('taps').textContent='No phone taps during this period.';
  d.taps.forEach(t=>card(t,true));
  el('items').replaceChildren();if(!d.leads.length)el('items').textContent='No requests yet.';
  d.leads.slice(0,50).forEach(l=>card(l));el('prev').disabled=!offset;el('next').disabled=d.leads.length<=50;
 }
 }catch(err){el('auth').hidden=false;el('report').hidden=el('logout').hidden=true;notice(err.message)}
}
for(const key of ['login','verify'])el(key).onsubmit=async e=>{
 e.preventDefault();const f=e.target,b=f.querySelector('button');b.disabled=true;notice('Working…');
 try{await post(key,Object.fromEntries(new FormData(f)));
 if(key==='login'){notice('Check the registered inbox for a code valid for 10 minutes.');el('verify').elements.code.focus()}
 else{f.reset();await refresh()}}catch(err){notice(err.message)}finally{b.disabled=false}
};
el('logout').onclick=async()=>{try{await post('logout');location.reload()}catch(err){notice(err.message)}};
el('days').onchange=()=>refresh();el('refresh').onclick=()=>refresh();
for(const id of ['prev','next'])el(id).onclick=()=>{offset+=id==='next'?50:-50;refresh();el('items').scrollIntoView()};
refresh();
