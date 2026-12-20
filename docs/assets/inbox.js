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
function card(l,phone=false){
 const item=el('card').content.cloneNode(true),q=s=>item.querySelector(s);
 const f=q('form'),b=q('button'),msg=q('span');
 if(phone){
  q('h3').textContent=stamp(l.created);
  q('a').remove();
  q('p').textContent=l.channel+' '+l.campaign+' · '+l.page+' · '+l.placement;
  q('small').textContent='Tap '+l.id.slice(0,10);
  f.elements.stage.replaceChildren();
  for(const v of ['Unverified','Confirmed','Quoted','Won','Lost','Duplicate','Spam'])add(f.elements.stage,'option',v);
 }else{
 q('h3').textContent=l.name+' · '+l.city;
 q('a').textContent=l.phone;q('a').href='tel:+1'+l.phone;
 q('p').textContent=l.service+' · '+stamp(l.created)+'\n'+l.message;
 q('p+p').textContent=l.channel+' '+l.campaign+' · '+l.landing+' → '+l.page;
 q('small').textContent='Reference '+l.id+' · Alert '+l.notification;
 }
 f.elements.stage.value=l.stage||'Unverified';f.elements.revenue.value=l.revenue_cents/100;f.elements.notes.value=l.notes;
 f.onsubmit=async e=>{e.preventDefault();b.disabled=true;
 try{await post(phone?'call':'update',{id:l.id,stage:f.elements.stage.value,cents:Math.round(f.elements.revenue.value*100),notes:f.elements.notes.value});msg.textContent='Saved';await refresh(true)}
 catch(err){msg.textContent=err.message}finally{b.disabled=false}};
 el(phone?'taps':'items').append(item);
}
async function refresh(metricsOnly=false){
 try{
 const d=await post('inbox',{offset,days:Number(el('days').value)});
 el('auth').hidden=true;el('report').hidden=el('logout').hidden=false;notice('');
 const metrics=el('metrics');metrics.replaceChildren();
 for(const [name,value] of Object.entries({Visits:'visits','Phone taps':'taps','Form starts':'starts','Saved forms':'forms','Verified calls':d.phone.confirmed,Won:d.summary.won+d.phone.won,Revenue:(d.summary.cents+d.phone.cents)/100})){
  const count=typeof value==='string'?d.stats.reduce((n,r)=>n+r[value],0):value;
  add(add(metrics,'div',name),'strong',(name==='Revenue'?'$':'')+count.toLocaleString('en-US'));
 }
 table('sources',['Source','Landing page','Visits','Taps','Starts','Forms'],d.stats.map(r=>[r.channel,r.landing,r.visits,r.taps,r.starts,r.forms]));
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
