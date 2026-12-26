'use strict';
(function(){
 // Money is in cents. Keep quoted amounts out of the request, URL and analytics.
 function compare(v,rates){
   const {lengthFt:l,widthFt:w,layout,sides:s,roofs:r,side,roof,min,whole}=v;
   const edge={both:l+w,long:l,short:w,none:0}[layout];
   if(!Number.isFinite(edge)||![l,w].every(x=>x>=1&&x<=300&&Number.isInteger(x*10))||
      ![s,r].every(x=>Number.isInteger(x)&&x>=0&&x<=250))return {error:'Check the dimensions and whole panel counts.'};
   const wallRun=Math.round((2*(l+w)-edge)*10)/10;
   const area=Math.round((l*w+wallRun*8)*100)/100;
   const full=whole!==null?[whole,whole]:rates.mesh.map(rate=>Math.round(Math.round(area*100)*rate/10000)*100);
   const manual=[side,roof,min].some(x=>x!==null);
   let panels=null;
   if(s+r){
     if(manual){
       if((s&&side===null)||(r&&roof===null))return {error:'Add a price for each damaged panel type or clear the quote amounts.'};
       const total=Math.max(min||0,(side||0)*s+(roof||0)*r);
       if(!total)return {error:'Use a positive repair price or clear the quote amounts.'};
       panels=[total,total];
     }else if(s+r<10){
       const totals=rates.panels.map(p=>100*Math.max(p.side*s+p.roof*r,
        !p.minimumThrough||s+r<=p.minimumThrough?p.minimum:0));
       panels=[Math.min(...totals),Math.max(...totals)];
     }
   }
   return {wallRun,area,full,manual,panels};
 }
 function requestLine(v,include){
   const type=v.sides+v.roofs>0?'Please compare panel repair with a full rescreen.':'Please quote a full rescreen.';
   const damage=v.sides+v.roofs>0?' Torn panels: '+v.sides+' side, '+v.roofs+' roof.':'';
   const walls={long:'house along length',short:'house along width',both:'house on two adjacent sides',none:'freestanding'};
   return type+damage+(include?' Approx. '+v.lengthFt+' × '+v.widthFt+' ft, '+walls[v.layout]+'. Please verify height and roof shape.':'');
 }
 function merge(original,previous,next){
   const lines=original.split('\n');
   if(previous&&lines[0]===previous)lines.shift();
   if(lines[0]===next)return lines.join('\n');
   const rest=lines.join('\n');
   return rest?next+'\n'+rest:next;
 }
 if(typeof module!=='undefined')module.exports={compare,requestLine,merge};
 if(typeof document==='undefined')return;
 const el=id=>document.getElementById(id);
 const plan=el('repair-plan'),rates=JSON.parse(el('repair-rates').textContent),cta=el('use-comparison');
 const usd=c=>'$'+(c/100).toLocaleString('en-US',{minimumFractionDigits:c%100?2:0,maximumFractionDigits:2});
 const range=arr=>usd(arr[0])+(arr[0]===arr[1]?'':'–'+usd(arr[1]));
 const bids=['side','roof','min','whole'];
 let last='',used=false;
 function track(){if(!used){used=true;metric('calculator','tool')}}
 function render(){
   const v=Object.fromEntries([...new FormData(plan)].map(([k,val])=>[k,k==='layout'?val:Number(val)]));
   for(const k of bids){
     const input=el(k+'-price');
     v[k]=input.value===''?null:Math.round(Number(input.value)*100);
   }
   const a=plan.checkValidity()?compare(v,rates):{error:'Check the highlighted fields. Use whole numbers for panel counts.'};
   el('scope-state').textContent='Review the details before sending. Quote amounts stay private.';
   el('panel-label').textContent=a.manual&&a.panels?'Your repair quote':'One repair visit';
   el('whole-label').textContent=v.whole===null?'Full rescreen':'Your full rescreen quote';
   cta.disabled=!!a.error;
   el('gap-copy').textContent='';
   if(a.error){
     el('whole-total').textContent=el('panel-total').textContent='—';
     el('math-copy').textContent=a.error;
     return null;
   }
   const any=v.sides+v.roofs>0;
   el('panel-total').textContent=a.panels?range(a.panels):any?'Get a volume quote':'Enter torn panels';
   el('whole-total').textContent=range(a.full);
   el('math-copy').textContent=a.wallRun+' ft of walls × 8 ft + '+Number((v.lengthFt*v.widthFt).toFixed(2)).toLocaleString('en-US')+' sq ft of roof = '+a.area.toLocaleString('en-US')+' sq ft of mesh.';
   if(any&&!a.panels)el('gap-copy').textContent='For 10 or more panels, volume discounts may apply. Use a written quote to compare totals.';
   else if(a.panels&&a.manual&&v.whole!==null){
     const diff=a.full[0]-a.panels[0];
     el('gap-copy').textContent=!diff?'Your two totals match.':(diff>0?'Repair':'Rescreening')+' costs '+usd(Math.abs(diff))+' less upfront.';
   }
   el('price-notes').textContent=a.manual&&a.panels&&v.whole!==null?'Confirm both bids cover the same mesh and access costs.':'Examples use other providers’ prices. Orlando City Screening quotes separately.';
   cta.textContent=any?'Ask for both estimates':'Ask for a rescreen estimate';
   return v;
 }
 plan.addEventListener('input',()=>{track();render()});
 plan.addEventListener('submit',e=>e.preventDefault());
 el('clear-prices').onclick=()=>{bids.forEach(k=>{el(k+'-price').value=''});render()};
 cta.onclick=()=>{
   const v=render();if(!v)return;
   const box=field('message'),line=requestLine(v,el('add-size').checked);
   const next=merge(box.value,last,line);
   if(next.length>box.maxLength){el('scope-state').textContent='Shorten the existing project notes first. Your text is unchanged.';return}
   box.value=next;last=line;
   field('service').value=v.sides+v.roofs>0?'screen-repair':'rescreening';
   track();metric('estimate_click','tool');location.hash='estimate';field('name').focus({preventScroll:true});
 };
 const chooser=el('deck-size');
 const showLayout=()=>{
   el('layout-status').textContent='';
   for(const list of document.querySelectorAll('#deck-plans [data-deck]'))list.hidden=list.dataset.deck!==chooser.value;
 };
 for(const choice of document.querySelectorAll('[data-load-layout]')){
   choice.hidden=false;
   choice.onclick=()=>{
     const [l,w]=choice.closest('[data-deck]').dataset.deck.split('x');
     const kind=choice.dataset.loadLayout;
     // An amount quoted for one enclosure should never follow a different plan.
     if(el('whole-price').value!==''||el('whole-price').validity.badInput){
       el('layout-status').textContent='Your full rescreen quote is still in the calculator. Remove that amount before loading another layout. Your entries are unchanged.';
       el('own-prices').open=true;
       return;
     }
     el('layout-status').textContent='';
     plan.elements.namedItem('lengthFt').value=l;
     plan.elements.namedItem('widthFt').value=w;
     plan.elements.namedItem('layout').value=kind;
     el('add-size').checked=false;
     track();render();
     location.hash='calc';
     plan.elements.namedItem('lengthFt').focus({preventScroll:true});
   };
 }
 chooser.onchange=showLayout;
 el('pick-deck').hidden=false;
 showLayout();
 render();
})();
