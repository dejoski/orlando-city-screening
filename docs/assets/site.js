'use strict';
const $ = s => document.querySelector(s);
const all = s => [...document.querySelectorAll(s)];
const form = $('#lead-form');
const field = name => form.elements.namedItem(name);
const menu = $('#menu');
const toggle = $('#toggle');
const dropdown = $('.dropdown');
function closeMenu(){
  dropdown.open = false;
  menu.classList.remove('open');
  toggle.setAttribute('aria-expanded','false');
}
toggle.onclick = () => {
  if(menu.classList.contains('open')) closeMenu();
  else {
    menu.classList.add('open');
    toggle.setAttribute('aria-expanded','true');
    dropdown.querySelector('summary').focus({preventScroll:true});
  }
};
document.addEventListener('click', e => {
  if(!e.target.closest('#toggle') && (!menu.contains(e.target)||e.target.closest('a'))) closeMenu();
});
document.addEventListener('keydown', e => {
  if(e.key==='Escape'){
    if(menu.classList.contains('open')) toggle.focus();
    else if(dropdown.open) dropdown.querySelector('summary').focus();
    closeMenu();
  }
});
const gallery = all('.gallery button');
gallery.forEach(button=>button.onclick=()=>{
  gallery.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  const scene = $('#scene');
  scene.src=button.dataset.image;
  scene.alt=button.getAttribute('aria-label').slice(5);
});
if ($('#explain') && $('#use')) {
  const tips = {
    'screen-repair': $('#explain').textContent,
    'lanai-screening':'Count the open bays and mention any torn mesh or gaps along the door or the frame.',
    'storm-damage-screen-repair':'From the ground, note torn or missing panels. Mention bent rails or doors that no longer close separately.',
    'rescreening':'If several panels are sagging or splitting, compare a full rescreen with a series of repairs. Mention the height of the cage and whether the roof is worn too.',
    'patio-porch-screening':'For a covered outdoor space, count the openings between posts. Include any door you want to add and where it should open.',
    'pool-enclosures':'Plan around the whole deck, including seating and access to the yard. Rough deck dimensions and the stage of your pool project are a good start.'
  };
  const choices = all('[data-pick]');
  function choose(key){
    choices.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.pick===key)));
    $('#recommend').textContent=field('service').querySelector('option[value="'+key+'"]').textContent;
    $('#explain').textContent=tips[key];
    $('#use').dataset.service=key;
  }
  choices.forEach(b=>b.onclick=()=>choose(b.dataset.pick));
  choose(Object.hasOwn(tips, field('service').value)?field('service').value:'screen-repair');
  $('#use').onclick=()=>{
    field('service').value=$('#use').dataset.service;
    field('service').dispatchEvent(new Event('change',{bubbles:true}));
  };
}
const localCity=document.body.dataset.route.match(/^\/locations\/([a-z-]+)\/$/)?.[1];
const area=localCity || new URLSearchParams(location.search).get('area');
if(area && /^(orlando|kissimmee|winter-park|windermere|lake-nona|dr-phillips|oviedo|sanford|winter-garden|clermont)$/.test(area))
  {
    field('city').value=area.split('-').map(s=>s[0].toUpperCase()+s.slice(1)).join(' ');
    // Keep the service someone was reading about. Do not copy a referrer URL
    // or accept an arbitrary string as a service.
    if(localCity && document.referrer){
      const previous=new URL(document.referrer);
      const prefix=form.dataset.prefix||'';
      if(previous.origin===location.origin && previous.pathname.startsWith(prefix+'/')){
        const key=previous.pathname.slice(prefix.length).match(/^\/([a-z-]+)\/$/)?.[1];
        if(key&&[...field('service').options].some(o=>o.value===key)){
          field('service').value=key;
        }
      }
    }
    // Carry an existing city hint to linked pages without copying visitor input.
    all('a[href]').forEach(link=>{
      const raw=link.getAttribute('href');
      if(!raw.startsWith('./')&&!raw.startsWith('../'))return;
      if(raw.includes('locations/')||raw.includes('assets/'))return;
      const url=new URL(raw,location.href);
      url.searchParams.set('area',area);
      link.href=url.href;
    });
  }

// Session-scoped first landing only. No raw URLs, click IDs or contact fields in events.
function attribution(){
 const page=document.body.dataset.route;
 const info={page,landing:page,channel:'Unknown',session:'',campaign:''};
 if(!live)return info;
 try{
  const params=new URLSearchParams(location.search);
  const via=document.referrer?new URL(document.referrer):null;
  const ref=via?.hostname||'';
  const google=/^(www\.)?google\.(com|ca|co\.uk|com\.au|de|es|fr|it|com\.br|com\.mx|co\.in)$/.test(ref)
    && /^\/(search\/?|webhp|url)?$/.test(via.pathname);
  const paid=['gclid','gbraid','wbraid','msclkid','dclid'].some(k=>params.has(k))||/^(cpc|ppc|paid|paid_social|paid_search|display)$/i.test(params.get('utm_medium')||'');
  const raw=params.get('utm_campaign')||'';
  const campaign=/^[a-zA-Z0-9_-]{1,64}$/.test(raw)&&!/[0-9]{7}/.test(raw)?raw:'';
  let old;
  try{old=JSON.parse(sessionStorage.getItem('ocs'))}catch{}
  const fresh=old&&Date.now()-old.at<1800000&&!params.has('utm_source')&&!params.has('utm_medium');
  if(fresh&&(!ref||ref===location.hostname)&&(!paid||old.channel==='Paid')&&(!campaign||campaign===old.campaign)){
   Object.assign(info,{channel:old.channel,landing:old.landing,session:old.session,campaign:old.campaign});
  }else{
   info.session=crypto.randomUUID();info.campaign=campaign;
   // Classify only recognizable traffic. Never infer AI Overviews from Google Search.
   const tag=(params.get('utm_source')||'').trim().toLowerCase();
   const viaHost=tag||ref;
   const ai=[
     ['ChatGPT',/^(?:(?:www[.])?chatgpt[.]com|chat[.]openai[.]com|chatgpt)$/],
     ['Perplexity',/^(?:(?:www[.])?perplexity[.]ai|perplexity)$/],
     ['Claude',/^(?:(?:www[.])?claude[.]ai|claude)$/],
     ['Gemini',/^(?:gemini[.]google[.]com|gemini)$/],
     ['Copilot',/^(?:copilot[.]microsoft[.]com|copilot)$/],
     ['Grok',/^(?:(?:www[.])?grok[.]com|grok)$/]
   ].find(([,pattern])=>pattern.test(viaHost));
   // Only pass public directory labels to the inbox. Discard paths and query strings.
   const directory=[
     ['Florida Home Network','floridahomenetwork.com'],['Trusoro','trusoro.com'],
     ['BestYell','bestyell.com'],['TechTools','techtools.cz'],
     ['CityLocal Orlando','citylocalorlando.com'],['Near Me Orlando','nearmeorlando.com'],
     ['Orlando Mom','orlandomom.com'],['This Is Florida','thisisflorida.us'],
     ['The Florida Guide','theflguide.com'],['SiteCity','sitecity.org'],
     ['NoSignupTools','nosignuptools.com'],['FreeNoSignup','freenosignup.com'],
     ['IgnLab','launch.ignlab.net'],['Zearches','zearches.com'],['SchemaFinder','schemafinder.com'],
     ['Central Florida Local','centralfloridalocal.com'],['Morning Orlando','morningorlando.com'],['Wave Locals','wavelocals.com'],['Wave Locals','centralfloridawave.com'],['Wave Locals','homelifewave.com'],
     ['Florida Does It','floridadoesit.com'],['PITHE','pithegroup.com'],['CityCrown','citycrown.ai'],
     ['CityDesk Orlando','citydeskorlando.com']
   ].find(([,host])=>viaHost===host||viaHost.endsWith('.'+host)||(tag==='floridahomenetwork'&&host==='floridahomenetwork.com'));
   info.channel=paid?'Paid':ai?ai[0]:directory?directory[0]:tag==='google'&&params.get('utm_medium')?.toLowerCase()==='organic'?'Google organic':params.has('utm_source')||params.has('utm_medium')?'Tagged':!ref||ref===location.hostname?'Direct':
     google?'Google organic':
     /(^|\.)(bing|duckduckgo|yahoo|ecosia)\.(com|org)$/.test(ref)?'Other search':
     /(^|\.)(instagram|facebook|tiktok|pinterest)\.com$/.test(ref)?'Social':'Referral';
   info.first=true;
  }
  try{sessionStorage.setItem('ocs',JSON.stringify({...info,at:Date.now()}))}catch{}
 }catch{}
 return info;
}
function metric(event,placement){
 window.dataLayer=window.dataLayer||[];
 window.dataLayer.push({event,placement,page:document.body.dataset.route});
 if(!live||event==='estimate_saved'||!window.navigator)return;
 try{
  const payload=JSON.stringify({...source,event,placement});
  if(!window.navigator.sendBeacon?.('/api/events',new Blob([payload],{type:'application/json'})))
    fetch('/api/events',{method:'POST',headers:{'Content-Type':'application/json'},body:payload,keepalive:true}).catch(()=>{});
 }catch{}
}
all('a.call').forEach(a=>a.addEventListener('click',()=>metric('phone_click',a.dataset.placement)));
const statusBox=$('#status');
const submit=form.querySelector('button');
const live=!!form.dataset.endpoint && location.origin===form.dataset.origin
  && (!form.dataset.prefix || location.pathname.startsWith(form.dataset.prefix+'/'));
const source=attribution();
if(source.first)metric('visit','page');
if(!live) {
  submit.textContent='Review my request';
  $('.fine').textContent='Preview only. Review your request here without sending any details.';
}
function status(text){statusBox.textContent=text;statusBox.focus();}
form.oninput=e=>{e.target.setCustomValidity('');statusBox.textContent='';};
form.onchange=()=>{statusBox.textContent='';};
form.onsubmit=async e=>{
  e.preventDefault();
  if(submit.disabled || field('website').value) return;
  const selected=field('service').selectedOptions[0];
  const value=k=>field(k).value.trim();
  const data={...source,website:value('website'),name:value('name'),phone:value('phone'),city:value('city'),message:value('message'),
    service:selected.textContent,page:document.body.dataset.route,source:'orlando-city-screening'};
  for(const [key,valid,hint] of [
    ['name',data.name.length>=2,'Please enter your name.'],
    ['phone',/^[+(). 0-9-]+$/.test(data.phone)&&/^1?[0-9]{10}$/.test(data.phone.replace(/\D/g,'')),'Enter a 10-digit phone number.'],
    ['city',data.city.length>1,'Please enter your city.']
  ]) if(!valid){field(key).setCustomValidity(hint);field(key).reportValidity();return;}
  if(!live){
    status(['Your request preview · Nothing sent', data.service+' in '+data.city, data.name+' · '+data.phone,data.message].filter(Boolean).join('\n'));
    return;
  }
  submit.disabled=true;
  statusBox.textContent='Saving your request…';
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),15000);
  try{
    const response=await fetch(form.dataset.endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:controller.signal});
    if(response.status===429){status('Too many requests. Please wait a few minutes or call (407) 766-0202.');return;}
    if(!response.ok) throw new Error('request failed');
    const receipt=await response.json();
    if(receipt.ok!==true || !receipt.id) throw new Error('missing receipt');
    status('Your request was saved. Reference '+String(receipt.id)+'. Your details are in the site manager’s inbox for follow-up.');
    form.reset();
    if(!receipt.duplicate)metric('estimate_saved','estimate');
  }catch{
    status('We couldn’t confirm your request. Please call (407) 766-0202.');
  }finally{clearTimeout(timer);submit.disabled=false;}
};
submit.disabled=false;
form.addEventListener('input',()=>metric('estimate_start','form'),{once:true});
all('a[href$="#estimate"]').forEach(a=>a.addEventListener('click',()=>{
  metric('estimate_click',a.id==='use-panels'?'tool':a.closest('header')?'header':a.closest('.hero')?'hero':'planner');
}));
const usePanels=$('#use-panels');
if(localCity&&usePanels?.dataset?.scope){
  usePanels.addEventListener('click',e=>{
    e.preventDefault();
    const box=field('message');
    const note='Please price these screen repairs: '+usePanels.dataset.scope+'. Please confirm the visit minimum.';
    const value=box.value.split('\n').includes(note)?box.value:[note,box.value].filter(Boolean).join('\n');
    location.hash='estimate';
    if(value.length>box.maxLength){
      status('Your notes are unchanged. Shorten them before adding the example.');
      return;
    }
    field('service').value='screen-repair';
    box.value=value;
    statusBox.textContent='';
    field('name').focus({preventScroll:true});
  });
}

const calc=$('#calc');
if(calc?.dataset.calc){
 const result=calc.querySelector('output');
 const usd=x=>x.toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:2});
 function calculate(){
  const v=Object.fromEntries([...new FormData(calc)].map(([k,x])=>[k,Number(x)]));
  if(!calc.checkValidity()){result.textContent='Check each value to see your comparison.';return}
  if(!v.walls&&!v.roofs){result.textContent='Enter at least one damaged panel.';return}
  const repair=Math.max(v.minimum,v.side*v.walls+v.roof*v.roofs);
  const delta=Math.round((v.whole-repair)*100)/100;
  result.textContent='Panel repair '+usd(repair)+'\nFull rescreen '+usd(v.whole)+'\n'+(delta===0?'Both totals match.':(delta>0?'Repair':'Rescreening')+' costs '+usd(Math.abs(delta))+' less upfront.');
  return 'Compare repair and full rescreen: '+v.walls+' side and '+v.roofs+' roof panels damaged.';
 }
 calculate();
 let interacted=false;
 calc.oninput=()=>{
  if(!interacted){metric('calculator','tool');interacted=true}
  calculate();
 };
 calc.onsubmit=e=>{
  e.preventDefault();const note=calculate();if(!note)return;
  const box=field('message');
  if(!box.value.includes(note)){
   const combined=[note,box.value].filter(Boolean).join('\n');
   if(combined.length>box.maxLength){result.textContent='Your project notes are almost full. Shorten them first.';return}
   box.value=combined;
  }
  if(!interacted){metric('calculator','tool');interacted=true}
  metric('estimate_click','tool');location.hash='estimate';field('name').focus({preventScroll:true});
 };
}

// Local-only counters. The list enters the callback form only on explicit request.
const panelTool=$('#panel-tool');
if(panelTool?.id==='panel-tool'){
 let interacted=false;
 const counts={wall:0,roof:0,door:0};
 const result=panelTool.querySelector('output');
 const condition=$('#condition');
 const total=()=>counts.wall+counts.roof+counts.door;
 function update(){
   if(!interacted){metric('calculator','tool');interacted=true}
   result.textContent=total()?total()+' damaged opening'+(total()===1?'':'s')+' listed.':'Counts open for review.';
   if(condition.selectedIndex===3)result.textContent+=' Request a frame assessment first.';
 }
 panelTool.querySelectorAll('.counter').forEach(row=>{
   const part=row.dataset.part;
   const buttons=row.querySelectorAll('button');
   buttons.forEach((btn,i)=>btn.onclick=()=>{
     counts[part]=Math.max(0,Math.min(99,counts[part]+(i?1:-1)));
     row.querySelector('strong').textContent=counts[part];
     buttons[0].disabled=!counts[part];buttons[1].disabled=counts[part]===99;
     update();
   });
 });
 condition.onchange=update;
 let last='';
 $('#attach-list').onclick=()=>{
   const box=field('message');
   const note='Repair list: '+(total()?'wall '+counts.wall+', roof '+counts.roof+', door inserts '+counts.door:'panel count unknown')+'. '+condition.value+'.';
   const rest=last&&box.value.split('\n')[0]===last?box.value.slice(last.length).replace(/^\n/,''):box.value;
   const next=[note,rest].filter(Boolean).join('\n');
   if(next.length>box.maxLength){result.textContent='Shorten your notes before adding the list.';return}
   last=note;box.value=next;
   if(!field('service').value)field('service').value='screen-repair';
   if(!interacted){metric('calculator','tool');interacted=true}
  metric('estimate_click','tool');location.hash='estimate';field('name').focus({preventScroll:true});
 };
}
