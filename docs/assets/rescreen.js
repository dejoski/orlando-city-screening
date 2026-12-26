'use strict';
(function(){
 const dimensions=['long','wide','tall','solid','topArea','tier'];
 function sizeCode(v){
   return dimensions.map(k=>Number(v[k])).join('-');
 }
 function parseSize(h){
   const m=/^#size-([0-9]{1,3}(?:\.[0-9])?)-([0-9]{1,3}(?:\.[0-9])?)-([0-9]{1,2}(?:\.[0-9])?)-([0-9]{1,4}(?:\.[0-9])?)-([0-9]{1,6}(?:\.[0-9])?)-([012])$/.exec(h);
   if(!m)return null;
   const [l,w,t,s,r,k]=m.slice(1).map(Number);
   if(l<1||l>300||w<1||w>300||t<1||t>50||s>2*(l+w)||r>200000||r>0&&r<1)return null;
   return [l,w,t,s,r,k||1];
 }
 function estimate(v){
   const {long,wide,tall,solid,topArea,low,high,bid}=v;
   if(![long,wide,tall,solid,topArea,low,high,bid].every(Number.isFinite)||long<1||wide<1||tall<1||solid<0||topArea<0||bid<0||low<=0||high<=0)return {error:'Check the dimensions and rates.'};
   const full=2*(long+wide), length=Math.round((full-solid)*10)/10;
   if(length<0)return {error:'Unscreened length exceeds the '+Number(full.toFixed(1))+' ft perimeter.'};
   if(high<low)return {error:'The high rate must be at least the low rate.'};
   const wall=Math.round(length*tall*100)/100,roof=topArea||Math.round(long*wide*100)/100;
   const total=Math.round((wall+roof)*100)/100;
   const cost=rate=>Math.round(Math.round(total*100)*Math.round(rate*100)/10000);
   return {wall,roof,total,from:cost(low),to:cost(high),perFoot:bid?bid/total:null};
 }
 function note(v){
   return 'Rescreen planning: '+v.long+' × '+v.wide+' ft, '+v.tall+' ft walls, '+v.solid+' ft unscreened. '+
   (v.topArea?'Roof and upper ends '+v.topArea+' sq ft. ':'Please verify the roof area. ')+
   (v.tier===2?'Two stories. ':v.tier===1?'One story. ':'')+'Please confirm mesh, access and pricing.';
 }
 function mergeNote(original,previous,next){
   const remaining=previous&&original.split('\n')[0]===previous?original.slice(previous.length).replace(/^\n/,''):original;
   return [next,remaining].filter(Boolean).join('\n');
 }
 if(typeof module!=='undefined')module.exports={estimate,parseSize,sizeCode,note,mergeNote};
 if(typeof document==='undefined')return;
 const id=x=>document.getElementById(x);
 const sheet=id('calc'),get=k=>k==='bid'?id('local-bid'):sheet.elements.namedItem(k);
 const buttons=[id('size-link'),id('worksheet-print'),sheet.querySelector('button[type="submit"]')];
 const ft=x=>x.toLocaleString('en-US',{maximumFractionDigits:2})+' sq ft';
 const cash=x=>'$'+x.toLocaleString('en-US'), rate=x=>'$'+x.toFixed(2);
 const standardTip=id('share-note').textContent;
 let last='',used=false,editedHeight=false;
 function countUse(){
   if(!used){metric('calculator','tool');used=true}
 }
 function render(){
   const tier=Number(get('tier').value),preset=get('tier').selectedOptions[0].dataset;
   const v=Object.fromEntries([...dimensions,'bid'].map(k=>[k,Number(get(k).value)]));
   id('custom-band').hidden=!!tier;
   for(const key of ['low','high']){
     get(key).disabled=!!tier;get(key).required=!tier;
     v[key]=Number(tier?preset[key]:get(key).value);
   }
   id('rate-source').hidden=!tier;
   id('share-note').textContent=standardTip;
   const a=sheet.checkValidity()?estimate(v):{error:'Check each field for a valid measurement or price.'};
   buttons.forEach(b=>b.disabled=!!a.error);
   id('price-heading').textContent=tier===1?'One-story example':tier===2?'Two-story example':'Your rates';
   id('quote-result').hidden=true;
   if(a.error){
     id('range').textContent='Check inputs';id('area-copy').textContent=a.error;
     id('wall-ft').textContent=id('top-ft').textContent='—';id('roof-share').style.width='0%';
     id('note').textContent='';return null;
   }
   id('range').textContent=cash(a.from)+(a.from===a.to?'':'–'+cash(a.to));
   id('area-copy').textContent=ft(a.total)+' of mesh · '+rate(v.low)+(v.low===v.high?'':'–'+rate(v.high))+' per sq ft';
   id('top-ft').textContent=ft(a.roof);id('wall-ft').textContent=ft(a.wall);
   id('roof-share').style.width=100*a.roof/a.total+'%';
   id('note').textContent=(v.topArea?'Using your roof and upper-end measurements.':'Using the flat roof footprint.')+' Confirm mesh and access with the estimator.';
   if(a.perFoot!==null){
     id('quote-result').hidden=false;
     id('quote-result').textContent='Your bid works out to '+rate(a.perFoot)+' per sq ft. Check the scope and material before comparing.';
   }
   id('print-size').textContent=note(v);
   return v;
 }
 function preset(values){
   dimensions.forEach((k,i)=>{get(k).value=k==='topArea'&&!values[i]?'':values[i]});
   // Pasting a different size must not silently carry over a private bid.
   get('bid').value='';editedHeight=false;
   if(values[4])id('bid-inputs').open=true;
   render();
 }
 function openSize(){
   const vals=parseSize(location.hash);
   if(!vals)return;
   preset(vals);
   sheet.scrollIntoView({block:'start'});
 }
 sheet.oninput=e=>{
   if(e.target===get('tall'))editedHeight=true;
   if(e.target===get('tier')&&get('tier').value!=='0'&&!editedHeight){
     get('tall').value=get('tier').value==='2'?'16':'8';
   }
   countUse();render();
 };
 document.querySelectorAll('[data-example]').forEach(el=>el.addEventListener('click',e=>{
   e.preventDefault();countUse();
   const values=el.dataset.example.split(',').map(Number);
   preset(values);
   if(el.tagName==='A')sheet.scrollIntoView({block:'start'});
 }));
 id('size-link').onclick=async()=>{
   const v=render();if(!v)return;
   const url=location.origin+location.pathname+'#size-'+sizeCode(v);
   try{await navigator.clipboard.writeText(url);id('share-note').textContent='Size link copied. Your bid and custom rates are excluded.';metric('size_copy','tool')}
   catch{id('share-note').textContent='Copy this size link '+url}
 };
 id('worksheet-print').onclick=()=>{if(render()){metric('print_open','tool');window.print()}};
 sheet.onsubmit=e=>{
   e.preventDefault();
   const v=render();if(!v)return;
   const msg=field('message'),line=note(v),next=mergeNote(msg.value,last,line);
   if(next.length>msg.maxLength){id('share-note').textContent='Shorten your project notes first. Your text is unchanged.';return}
   msg.value=next;last=line;field('service').value='rescreening';
   countUse();metric('estimate_click','tool');location.hash='estimate';field('name').focus({preventScroll:true});
 };
 render();openSize();window.addEventListener('hashchange',openSize);
})();
