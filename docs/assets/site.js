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
// One shared index for the inline image, expanded view and touch gestures.
const gallery = all('.gallery button');
if (gallery.length) {
  const viewer = $('#lightbox');
  const scene = $('#scene');
  const large = $('#large');
  let index=0;
  let opener;
  function show(i) {
    index=(i+gallery.length)%gallery.length;
    const current=gallery[index];
    const {image,alt,title}=current.dataset;
    gallery.forEach(b=>b.setAttribute('aria-pressed',String(b===current)));
    scene.src=image;
    scene.alt=alt;
    $('#position').textContent=title+', '+(index+1)+' of '+gallery.length;
    if(viewer.open){
      large.src=image;
      large.alt=alt;
      $('#photo-title').textContent=title+' · '+(index+1)+' / '+gallery.length;
    }
  }
  gallery.forEach((b,i)=>b.onclick=()=>show(i));
  all('[data-move]').forEach(b=>b.onclick=()=>show(index+Number(b.dataset.move)));
  all('[data-show]').forEach(b=>b.onclick=()=>{
    opener=menu.contains(b) && menu.classList.contains('open') ? toggle : b;
    closeMenu();
    viewer.showModal();
    show(index);
    $('#dismiss').focus({preventScroll:true});
    metric('gallery_open',menu.contains(b)?'menu':'hero');
  });
  $('#dismiss').onclick=()=>viewer.close();
  viewer.addEventListener('click',e=>{
    if(e.target!==viewer) return;
    const r=viewer.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) viewer.close();
  });
  viewer.onclose=()=>opener?.focus({preventScroll:true});
  viewer.addEventListener('keydown',e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();
      show(index+(e.key==='ArrowLeft'?-1:1));
    }
  });
  for(const img of [scene,large]){
    let start;
    img.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null;},{passive:true});
    img.addEventListener('touchend',e=>{
      if(!start)return;
      const dx=e.changedTouches[0].clientX-start.clientX;
      const dy=e.changedTouches[0].clientY-start.clientY;
      if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5)show(index-Math.sign(dx));
      start=null;
    },{passive:true});
  }
}
const tips = {
  'screen-repair': $('#explain').textContent,
  'rescreening':'When several sections split or sag, compare a full rescreen with panel repairs. Mention whether the roof mesh is worn too.',
  'patio-porch-screening':'Count the openings between posts and decide where a door should go. Mention any steps, railings or other obstacles.',
  'pool-enclosures':'Think about the whole deck, including room for chairs and a path to the yard. Rough dimensions and the stage of your pool project help us plan.',
  'lanai-screening':'Tell us if the gaps run along the edge of the mesh or under a door. Count the openings and point out any damage to the frame.',
  'storm-damage-screen-repair':'From the ground, check for missing panels and bent rails. Mention any shift in the frame so we can look beyond the mesh.'
};
const choices = all('[data-pick]');
const mobileGuide = $('#mobile-guide');
function choose(key){
  mobileGuide.value=key;
  choices.forEach(b=>{
    const selected=b.dataset.pick===key;
    b.setAttribute('aria-pressed',String(selected));
    if(selected){
      const samePage=document.body.dataset.route==='/'+key+'/';
      $('#learn').href=samePage?'#planning':b.dataset.path;
      $('#learn').textContent=samePage?'Project notes':'Service details';
      $('#guide-image').src=b.dataset.photo;
    }
  });
  $('#recommend').textContent=field('service').querySelector('option[value="'+key+'"]').textContent;
  $('#explain').textContent=tips[key];
  $('#use').dataset.service=key;
}
mobileGuide.onchange=()=>{
  choose(mobileGuide.value);
  metric('guide_select',mobileGuide.value);
};
choices.forEach(b=>b.onclick=()=>{
  choose(b.dataset.pick);
  metric('guide_select',b.dataset.pick);
});
choose(Object.hasOwn(tips,field('service').value)?field('service').value:'screen-repair');
$('#use').onclick=()=>{
  field('service').value=$('#use').dataset.service;
  field('service').dispatchEvent(new Event('change',{bubbles:true}));
};
const examples={
  'screen-repair':'One lower wall panel has a tear along the edge.',
  'rescreening':'Our single-story cage has brittle mesh on the roof and both sides.',
  'patio-porch-screening':'We have a covered porch with three open sides and want a door to the yard.',
  'pool-enclosures':'We need a new enclosure around the pool and seating area.',
  'lanai-screening':'Two sections on our lanai are loose near the door.',
  'storm-damage-screen-repair':'Two panels above the pool came loose in the wind.'
};
function example(){
  field('message').placeholder=examples[field('service').value]||'Tell us what needs work and where it is.';
}
field('service').onchange=example;
example();
const area=new URLSearchParams(location.search).get('area');
if(area && /^(orlando|kissimmee|winter-park|windermere|lake-nona|dr-phillips|oviedo|sanford|winter-garden|clermont)$/.test(area))
  field('city').value=area.split('-').map(s=>s[0].toUpperCase()+s.slice(1)).join(' ');

// Measurement hook only. Never send form contents or URL parameters to analytics.
function metric(event,placement){
  window.dataLayer=window.dataLayer||[];
  window.dataLayer.push({event,placement,page:document.body.dataset.route});
}
all('a.call').forEach(a=>a.addEventListener('click',()=>metric('phone_click',a.dataset.placement)));
const statusBox=$('#status');
const submit=form.querySelector('button');
const live=!!form.dataset.endpoint && location.origin===form.dataset.origin;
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
    example();
    metric('estimate_saved','estimate');
  }catch{
    status('We couldn’t confirm your request. Please call (407) 766-0202.');
  }finally{clearTimeout(timer);submit.disabled=false;}
};
submit.disabled=false;

all('a[href="#estimate"]').forEach(a=>a.addEventListener('click',()=>{
  const area=a.closest('header,section,footer');
  metric('estimate_click',area?.id||(area?.classList.contains('hero')?'hero':area?.tagName.toLowerCase())||'other');
}));
form.addEventListener('input',()=>metric('estimate_start','form'),{once:true});
