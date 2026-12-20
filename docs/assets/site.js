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
const area=new URLSearchParams(location.search).get('area');
if(area && /^(orlando|kissimmee|winter-park|windermere|lake-nona|dr-phillips|oviedo|sanford|winter-garden|clermont)$/.test(area))
  {
    field('city').value=area.split('-').map(s=>s[0].toUpperCase()+s.slice(1)).join(' ');
    // Carry an existing city hint to linked pages without copying visitor input.
    all('a[href]').forEach(link=>{
      const raw=link.getAttribute('href');
      if(!raw.startsWith('./')&&!raw.startsWith('../'))return;
      const url=new URL(raw,location.href);
      url.searchParams.set('area',area);
      link.href=url.href;
    });
  }

// Measurement hook only. Never send form contents or URL parameters to analytics.
function metric(event,placement){
  window.dataLayer=window.dataLayer||[];
  window.dataLayer.push({event,placement,page:document.body.dataset.route});
}
all('a.call').forEach(a=>a.addEventListener('click',()=>metric('phone_click',a.dataset.placement)));
const statusBox=$('#status');
const submit=form.querySelector('button');
const live=!!form.dataset.endpoint && location.origin===form.dataset.origin
  && (!form.dataset.prefix || location.pathname.startsWith(form.dataset.prefix+'/'));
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
  const data={name:value('name'),phone:value('phone'),city:value('city'),message:value('message'),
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
    if(!response.ok) throw new Error('request failed');
    const receipt=await response.json();
    if(receipt.ok!==true || !receipt.id) throw new Error('missing receipt');
    status('Your request was saved. Reference '+String(receipt.id)+'.');
    form.reset();
    metric('estimate_saved','estimate');
  }catch{
    status('We couldn’t confirm your request. Please call (407) 766-0202.');
  }finally{clearTimeout(timer);submit.disabled=false;}
};
submit.disabled=false;
form.addEventListener('input',()=>metric('estimate_start','form'),{once:true});
all('a[href="#estimate"]').forEach(a=>a.addEventListener('click',()=>{
  metric('estimate_click',a.closest('header')?'header':a.closest('.hero')?'hero':'planner');
}));
