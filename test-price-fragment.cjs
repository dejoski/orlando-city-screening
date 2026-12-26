const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=process.env.OCS_FRAGMENT_SOURCE||__dirname;
const script=fs.readFileSync(path.join(root,'docs/assets/prices.js'),'utf8');
const html=fs.readFileSync(path.join(root,'docs/pool-screen-price-tracker/index.html'),'utf8');
const data=JSON.parse(html.match(/id="observations">(.*?)<\/script>/s)[1]);
const latest=data.at(-1),hasPool=latest.rates.some(r=>r.quoteOnlyAt===20);
const {parseComparisonHash}=require(path.join(root,'docs/assets/prices.js'));
function fixture(initial=''){
 const node=()=>({textContent:'',children:[],style:{},dataset:{},append(x){this.children.push(x)},replaceChildren(){this.children=[]},focus(){}});
 const nodes=Object.fromEntries(['observations','snapshot','bars','band','copy-state','scope','share','quick-price','mix','eligible-count'].map(k=>['#'+k,node()]));
 nodes['#observations'].textContent=JSON.stringify(data);nodes['#snapshot'].value=String(data.length-1);
 const counts=[0,1,1].map(()=>{const r=node(),s=node(),b=[node(),node()];r.querySelector=()=>s;r.querySelectorAll=()=>b;r.strong=s;r.buttons=b;return r});
 const samples=['0,1,0','0,0,2','0,1,1'].map(set=>({...node(),dataset:{set}}));
 const fields={message:{value:'Existing synthetic note',maxLength:900},service:{value:''},name:{focus(){}}},copied=[],metrics=[],events=[];
 const handlers=new Map();let history=[initial],cursor=0;const loc={origin:'https://screening.invalid',pathname:'/pool-screen-price-tracker/',hash:initial};
 const document={querySelector:s=>nodes[s],querySelectorAll:s=>s==='[data-count]'?counts:s==='[data-set]'?samples:[],createElement:node};
 vm.runInNewContext(script,{document,location:loc,navigator:{clipboard:{writeText:async t=>copied.push(t)}},field:k=>fields[k],metric:(...a)=>metrics.push(a),addEventListener:(name,fn)=>{const a=handlers.get(name)||[];a.push(fn);handlers.set(name,a)}});
 function fire(hash){const oldURL=loc.origin+loc.pathname+loc.hash;loc.hash=hash;const newURL=loc.origin+loc.pathname+hash;if(newURL===oldURL)return;events.push([oldURL,newURL]);for(const fn of handlers.get('hashchange')||[])fn({oldURL,newURL});}
 function navigate(hash){history=history.slice(0,cursor+1);history.push(hash);cursor++;fire(hash)}
 function back(){if(cursor>0)fire(history[--cursor])}
 function forward(){if(cursor<history.length-1)fire(history[++cursor])}
 function view(){return {date:data[Number(nodes['#snapshot'].value)].date,counts:counts.map(r=>Number(r.strong.textContent)),band:nodes['#band'].textContent,quick:nodes['#quick-price'].textContent,mix:nodes['#mix'].textContent,eligible:nodes['#eligible-count'].textContent,rows:nodes['#bars'].children.length}}
 return {nodes,counts,samples,fields,copied,metrics,events,loc,navigate,back,forward,view,rows:()=>nodes['#bars'].children.map(r=>({name:r.children[0].children[0].textContent,value:r.children[0].children[1].textContent,detail:r.children.at(-1).textContent}))};
}
const dec25='#compare-2026-12-25-0-0-2',latestMix='#compare-'+latest.date+'-0-1-1',large='#compare-'+latest.date+'-18-1-1';
const assertView=(f,date,counts,band)=>{const v=f.view();assert.equal(v.date,date);assert.deepEqual(v.counts,counts);assert.equal(v.band,band);assert.equal(v.quick,band)};
test('fresh link and same-tab navigation agree; browser history and Copy reflect selected date/counts',async()=>{
 let fresh=fixture(dec25);assertView(fresh,'2026-12-25',[0,0,2],'$160–$390');assert.deepEqual(fresh.metrics,[]);
 const f=fixture(latestMix);assertView(f,latest.date,[0,1,1],'$130–$360');assert.deepEqual(f.metrics,[]);
 f.navigate(dec25);assertView(f,'2026-12-25',[0,0,2],'$160–$390');assert.equal(f.loc.hash,dec25);
 await f.nodes['#share'].onclick();assert.equal(f.copied.at(-1),'https://screening.invalid/pool-screen-price-tracker/'+dec25);
 f.navigate(large);assertView(f,latest.date,[18,1,1],'$850–$2,970');assert.equal(f.loc.hash,large);assert.deepEqual(f.metrics,[]);
 if(hasPool){assert.match(f.view().eligible,/3 of 4/);assert.equal(f.rows().at(-1).value,'Quote required');assert.match(f.rows().at(-1).detail,/20\+ total panels/)}
 f.back();assertView(f,'2026-12-25',[0,0,2],'$160–$390');f.forward();assertView(f,latest.date,[18,1,1],'$850–$2,970');
 await f.nodes['#share'].onclick();assert.equal(f.copied.at(-1),'https://screening.invalid/pool-screen-price-tracker/'+large);
 assert.deepEqual(f.metrics,[]);assert.equal(f.events.length,4);
});
test('invalid, unavailable-date and non-comparison fragments leave values untouched and never emit interactions',async()=>{
 const f=fixture(dec25),before=f.view();
 for(const hash of ['#estimate','#history','#compare-2099-01-01-0-0-2','#compare-2026-12-25-0-0-100','#compare-2026-12-25--1-0-2','#compare-2026-12-25-0-0-2-junk','#compare-2026-12-25-0-0-%32','#compare-2026-12-25-0-0','#faq','']){
  f.navigate(hash);assert.deepEqual(f.view(),before);assert.equal(f.loc.hash,hash)
 }
 await f.nodes['#share'].onclick();assert.equal(f.copied.at(-1),'https://screening.invalid/pool-screen-price-tracker/'+dec25);assert.deepEqual(f.metrics,[]);
 const invalid=fixture('#compare-2026-12-25-0-0-100');assertView(invalid,latest.date,[0,1,1],'$130–$360');
});
test('zero/99 count links, real user interaction and CTA preserve their existing behavior',()=>{
 const f=fixture(dec25);f.navigate('#compare-'+latest.date+'-0-0-0');assertView(f,latest.date,[0,0,0],'Select panels');assert.equal(f.nodes['#scope'].disabled,true);assert.equal(f.nodes['#share'].disabled,true);
 f.navigate('#compare-'+latest.date+'-99-99-99');assert.deepEqual(f.view().counts,[99,99,99]);assert.ok(f.counts.every(x=>x.buttons[1].disabled));
 f.navigate(dec25);assert.deepEqual(f.metrics,[]);
 f.samples[2].onclick();assertView(f,'2026-12-25',[0,1,1],'$130–$360');assert.deepEqual(f.metrics,[['calculator','tool']]);
 f.navigate(large);assert.deepEqual(f.metrics,[['calculator','tool']]);
 f.nodes['#scope'].onclick();assert.equal(f.loc.hash,'estimate');assert.match(f.fields.message.value,/18 lower \+ 1 side \+ 1 roof/);assert.match(f.fields.message.value,/Existing synthetic note/);assert.equal(f.fields.service.value,'screen-repair');
 f.navigate('#estimate');assertView(f,latest.date,[18,1,1],'$850–$2,970');assert.deepEqual(f.metrics,[['calculator','tool'],['estimate_click','tool']]);
});
test('shared parser validates dates and integer count bounds',()=>{
 assert.deepEqual(parseComparisonHash(dec25,data),{index:data.findIndex(s=>s.date==='2026-12-25'),counts:[0,0,2]});
 assert.deepEqual(parseComparisonHash('#compare-'+latest.date+'-99-00-09',data),{index:data.length-1,counts:[99,0,9]});
 for(const h of ['#estimate','#history','#compare-2026-12-25-100-0-0','#compare-2099-01-01-0-0-0','#compare-2026-12-25-0-0--1'])assert.equal(parseComparisonHash(h,data),null);
});
