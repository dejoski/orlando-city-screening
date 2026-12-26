'use strict';
function panelCost(rate, counts) {
  const sum=counts.reduce((s,n)=>s+n,0);
  if(rate.quoteOnlyAt!=null&&sum>=rate.quoteOnlyAt)return {base:null,total:null,floor:null};
  const base=counts[0]*rate.lower+counts[1]*rate.side+counts[2]*rate.roof;
  const floor=(!rate.minimumThrough||sum<=rate.minimumThrough)&&sum?rate.minimum:0;
  return {base,total:Math.max(base,floor),floor};
}
function parseComparisonHash(hash, data) {
  const match=hash.match(/^#compare-(\d{4}-\d\d-\d\d)-(\d{1,2})-(\d{1,2})-(\d{1,2})$/);
  if(!match)return null;
  const index=data.findIndex(s=>s.date===match[1]);
  return index<0?null:{index,counts:match.slice(2).map(Number)};
}
if(typeof module!=='undefined')module.exports={panelCost,parseComparisonHash};
if(typeof document!=='undefined')(()=>{
  const one=s=>document.querySelector(s);
  const data=JSON.parse(one('#observations').textContent);
  const pick=one('#snapshot'), bars=one('#bars'), band=one('#band'), msg=one('#copy-state');
  const allCounts=Array.from(document.querySelectorAll('[data-count]'));
  const parts=['lower','side','roof'];
  const money=n=>'$'+n.toLocaleString('en-US');
  let counts=[0,1,1],previous='',used=false;
  function restoreComparison(){
    const saved=parseComparisonHash(location.hash,data);
    if(!saved)return false;
    pick.value=String(saved.index);
    counts=saved.counts;
    return true;
  }
  restoreComparison();
  function append(parent,tag,txt=''){
    const node=document.createElement(tag);node.textContent=txt;parent.append(node);return node;
  }
  const mix=()=>counts.map((n,i)=>n?n+' '+parts[i]:'').filter(Boolean).join(' + ');
  function show(trigger=true){
    msg.textContent='';
    const snapshot=data[Number(pick.value)];
    const numbers=snapshot.rates.map(r=>panelCost(r,counts));
    const totals=numbers.map(p=>p.total).filter(Number.isFinite),max=totals.length?Math.max(...totals):0;
    const hasPanels=counts.some(n=>n>0),excluded=numbers.length-totals.length;
    allCounts.forEach((row,i)=>{
      row.querySelector('strong').textContent=counts[i];
      const buttons=row.querySelectorAll('button');
      buttons[0].disabled=!counts[i];buttons[1].disabled=counts[i]>=99;
    });
    one('#scope').disabled=!hasPanels;
    one('#share').disabled=!hasPanels;
    band.textContent=!hasPanels?'Select panels':totals.length?money(Math.min(...totals))+'–'+money(max):'Quote required';
    one('#quick-price').textContent=band.textContent;
    one('#mix').textContent=mix()||'Add at least one damaged panel.';
    one('#eligible-count').textContent=hasPanels?totals.length+' of '+numbers.length+' price lists provide modeled totals.'+(excluded?' Quote required for excluded providers; request a written quote for extensive damage.':''):'';
    bars.replaceChildren();
    snapshot.rates.forEach((r,i)=>{
      const {base,total,floor}=numbers[i];
      const row=append(bars,'div');row.className='rate';
      const heading=append(row,'div');
      append(heading,'span',r.name);append(heading,'strong',total===null?'Quote required':hasPanels?(r.from?'From ':'')+money(total):'—');
      if(total===null){append(row,'small',r.quoteOnlyAt+'+ total panels require an on-site quote; excluded from the range.');return;}
      const rail=append(row,'div');rail.className='rail';
      append(rail,'i').style.width=(max?total/max*100:0)+'%';
      const line=counts.map((n,j)=>n?n+' × '+money(r[parts[j]]):'').filter(Boolean).join(' + ');
      append(row,'small',max?line+(base<floor?' → '+money(floor)+' minimum':''):'');
    });
    if(trigger&&!used){metric('calculator','tool');used=true}
  }
  allCounts.forEach((row,i)=>row.querySelectorAll('button').forEach((b,j)=>b.onclick=()=>{
    counts[i]=Math.max(0,Math.min(99,counts[i]+(j?1:-1)));show();
  }));
  document.querySelectorAll('[data-set]').forEach(b=>b.onclick=()=>{counts=b.dataset.set.split(',').map(Number);show()});
  pick.onchange=()=>show();
  one('#share').onclick=async()=>{
    const url=location.origin+location.pathname+'#compare-'+data[Number(pick.value)].date+'-'+counts.join('-');
    try{await navigator.clipboard.writeText(url);msg.textContent='Link copied. Only the date and counts are included.'}
    catch{msg.textContent='Copy this link: '+url}
  };
  one('#scope').onclick=()=>{
    const box=field('message');
    const note='Panel repair request: '+mix()+'. Please confirm repair options and visit minimum.';
    const rest=previous&&box.value.split('\n')[0]===previous?box.value.slice(previous.length).replace(/^\n/,''):box.value;
    const next=[note,rest].filter(Boolean).join('\n');
    if(next.length>box.maxLength){msg.textContent='Shorten your project details before adding these counts.';return}
    box.value=next;previous=note;
    field('service').value='screen-repair';
    metric('estimate_click','tool');
    location.hash='estimate';field('name').focus({preventScroll:true});
  };
  // Same-document links and browser history must restore the displayed example
  // without counting a calculator interaction or disturbing non-comparison anchors.
  globalThis.addEventListener?.('hashchange',()=>{
    if(restoreComparison())show(false);
  });
  show(false);
})();
