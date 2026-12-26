'use strict';
function bidTotal(raw){
  if(raw.length!==3||raw.some(v=>!/^\d+(?:\.\d{1,2})?$/.test(v)||Number(v)>999999))return null;
  const [sub,min,extras]=raw.map(v=>Math.round(Number(v)*100));
  return Math.max(sub,min)+extras;
}
if(typeof module!=='undefined')module.exports={bidTotal};
if(typeof document!=='undefined')(()=>{
  const tool=document.querySelector('#bid-tool');
  const boxes=Array.from(tool.querySelectorAll('fieldset'));
  const status=tool.querySelector('output');
  const usd=c=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(c/100);
  let measured=false;
  function update(){
    const [a,b]=boxes.map(box=>{
      const fields=[...box.querySelectorAll('input')];
      const cost=fields.every(field=>field.validity.valid)?bidTotal(fields.map(field=>field.value)):null;
      box.querySelector('strong').textContent=cost===null?'—':usd(cost);
      return cost;
    });
    status.textContent=a===null||b===null?'Complete both quotes with amounts of $0–$999,999.':
      a===b?'Both quotes total '+usd(a)+'.':'Quote '+(a<b?'A':'B')+' is '+usd(Math.abs(a-b))+' lower.';
  }
  tool.addEventListener('input',()=>{
    update();
    if(!measured){metric('calculator','tool');measured=true}
  });
  function set(values){
    tool.querySelectorAll('input').forEach((el,i)=>el.value=values[i]);
    update();
  }
  tool.querySelector('#bid-example').onclick=()=>set([110,160,25,175,0,0]);
  tool.querySelector('#bid-clear').onclick=()=>{
    set(['',0,0,'',0,0]);status.textContent='Enter both subtotals to compare.';tool.querySelector('input').focus()
  };
  const add=document.querySelector('#ask-itemized');
  add.hidden=false;
  add.addEventListener('click',e=>{
    const message=field('message');
    const question=document.querySelector('#question-text').textContent;
    const next=message.value.includes(question)?message.value:[question,message.value].filter(Boolean).join('\n');
    const feedback=document.querySelector('#bid-feedback');
    if(next.length>message.maxLength){
      e.preventDefault();
      feedback.textContent='Shorten your project description before adding the question.';
      return;
    }
    feedback.textContent='';
    message.value=next;
    field('service').value='screen-repair';
    metric('estimate_click','tool');
    location.hash='estimate';
    field('name').focus({preventScroll:true});
  });
  tool.hidden=false;
})();

if(typeof document!=='undefined')(()=>{
  const select=document.querySelector('#pair-select'),print=document.querySelector('#print-pair');
  if(!select||!print)return;
  let used=false;
  function update(){
    for(const group of document.querySelectorAll('[data-pair]'))group.hidden=group.dataset.pair!==select.value;
  }
  select.onchange=()=>{
    update();
    if(!used){metric('calculator','tool');used=true}
  };
  update();
  document.querySelector('#pair-label').hidden=false;
  print.hidden=false;
  print.onclick=()=>{
    metric('print_open','tool');
    document.body.classList.add('print-trip');
    window.print();
  };
  window.addEventListener('afterprint',()=>document.body.classList.remove('print-trip'));
})();
