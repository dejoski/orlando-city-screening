const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const history=require('./prices.json'),{panelCost}=require('./docs/assets/prices.js');
const last=history.at(-1),pool=last.rates.find(r=>r.name==='Poolside Screen Repair');
const original=(r,c)=>{const sum=c.reduce((s,n)=>s+n,0),base=c[0]*r.lower+c[1]*r.side+c[2]*r.roof,floor=(!r.minimumThrough||sum<=r.minimumThrough)&&sum?r.minimum:0;return {base,total:Math.max(base,floor),floor};};
test('New dated four-provider snapshot and quote-only threshold preserve the original models across 17,576 cases',()=>{
 assert.equal(last.date,'2026-12-26');assert.equal(last.rates.length,4);assert.equal(pool.quoteOnlyAt,20);
 let tested=0,masked=0;
 for(let i=0;i<=25;i++)for(let j=0;j<=25;j++)for(let k=0;k<=25;k++){
   const c=[i,j,k],sum=i+j+k;
   for(const r of last.rates.filter(x=>x!==pool))assert.deepEqual(panelCost(r,c),original(r,c));
   for(const s of history.slice(0,-1))for(const r of s.rates)assert.deepEqual(panelCost(r,c),original(r,c));
   const p=panelCost(pool,c);
   if(sum>=20){assert.deepEqual(p,{base:null,total:null,floor:null});masked++}else assert.deepEqual(p,original(pool,c));
   const numeric=last.rates.map(r=>panelCost(r,c).total).filter(Number.isFinite);
   assert.equal(numeric.length,sum>=20?3:4);assert.ok(numeric.every(n=>Number.isFinite(n)&&n>=0));
   if(sum)assert.ok(numeric.every(n=>n>0));
   tested++;
 }
 assert.equal(tested,17576);assert.equal(masked,16036);
 assert.equal(panelCost(pool,[19,0,0]).total,950);assert.equal(panelCost(pool,[20,0,0]).total,null);
 assert.equal(panelCost(pool,[18,1,0]).total,985);assert.equal(panelCost(pool,[18,1,1]).total,null);
 assert.equal(panelCost(pool,[99,99,99]).total,null);
 assert.equal(panelCost(pool,[0,1,0]).total,100);assert.equal(panelCost(pool,[0,0,1]).total,110);assert.equal(panelCost(pool,[0,1,1]).total,195);
 assert.equal(panelCost(pool,[0,1,0]).total+panelCost(pool,[0,0,1]).total-panelCost(pool,[0,1,1]).total,15);
 console.log(tested+' cases / '+masked+' quote-only exclusions');
});
const script=fs.readFileSync('docs/assets/prices.js','utf8'),html=fs.readFileSync('docs/pool-screen-price-tracker/index.html','utf8');
function fixture(hash='',data=history){
 const node=()=>({textContent:'',children:[],style:{},dataset:{},append(x){this.children.push(x)},replaceChildren(){this.children=[]},focus(){}});
 const nodes=Object.fromEntries(['observations','snapshot','bars','band','copy-state','scope','share','quick-price','mix','eligible-count'].map(k=>['#'+k,node()]));
 nodes['#observations'].textContent=JSON.stringify(data);nodes['#snapshot'].value=String(data.length-1);
 const counts=[0,1,1].map(()=>{const q=node(),strong=node(),buttons=[node(),node()];q.querySelector=()=>strong;q.querySelectorAll=()=>buttons;q.buttons=buttons;return q});
 const samples=['0,1,0','0,0,2','0,1,1'].map(set=>({...node(),dataset:{set}}));
 const location={hash,origin:'https://screening.invalid',pathname:'/pool-screen-price-tracker/'},copied=[],metrics=[],fields={message:{value:'Synthetic note',maxLength:900},service:{value:''},name:{focus(){}}};
 const document={querySelector:s=>nodes[s],querySelectorAll:s=>s==='[data-count]'?counts:s==='[data-set]'?samples:[],createElement:node};
 vm.runInNewContext(script,{document,location,navigator:{clipboard:{writeText:async t=>{copied.push(t)}}},field:k=>fields[k],metric:(...a)=>metrics.push(a)});
 return {nodes,counts,samples,location,copied,metrics,fields,rows:()=>nodes['#bars'].children.map(r=>({name:r.children[0].children[0].textContent,value:r.children[0].children[1].textContent,detail:r.children.at(-1).textContent,rail:r.children.find(x=>x.className==='rail')}))};
}
test('actual tracker renders 19 / 20 quote-only, excludes null from band, historical switch and CTA/share unchanged',async()=>{
 assert.match(html,/<script defer src="\.\.\/assets\/prices\.js\?v=3">/);
 assert.match(html,/4 of 4 price lists provide modeled totals/);
 let f=fixture('#compare-2026-12-26-19-0-0');
 assert.equal(f.rows().at(-1).value,'$950');assert.match(f.nodes['#eligible-count'].textContent,/4 of 4/);
 f.counts[0].buttons[1].onclick();
 assert.equal(f.rows().at(-1).value,'Quote required');assert.equal(f.rows().at(-1).rail,undefined);assert.match(f.rows().at(-1).detail,/20\+ total panels.*excluded from the range/);
 assert.equal(f.nodes['#band'].textContent,'$800–$2,900');assert.equal(f.nodes['#quick-price'].textContent,'$800–$2,900');
 assert.match(f.nodes['#eligible-count'].textContent,/3 of 4.*Quote required/);assert.equal(f.nodes['#mix'].textContent,'20 lower');
 assert.equal(f.nodes['#scope'].disabled,false);assert.equal(f.nodes['#share'].disabled,false);
 await f.nodes['#share'].onclick();assert.deepEqual(f.copied,['https://screening.invalid/pool-screen-price-tracker/#compare-2026-12-26-20-0-0']);
 f.nodes['#scope'].onclick();assert.match(f.fields.message.value,/20 lower/);assert.match(f.fields.message.value,/Synthetic note/);assert.equal(f.fields.service.value,'screen-repair');assert.equal(f.location.hash,'estimate');
 assert.deepEqual(f.metrics,[['calculator','tool'],['estimate_click','tool']]);
 f.nodes['#snapshot'].value='1';f.nodes['#snapshot'].onchange();
 assert.equal(f.rows().length,3);assert.match(f.nodes['#eligible-count'].textContent,/3 of 3/);
 assert.doesNotMatch(f.nodes['#eligible-count'].textContent,/Quote required/);assert.equal(f.nodes['#band'].textContent,'$800–$2,900');
 f=fixture('#compare-2026-12-26-0-0-0');assert.equal(f.nodes['#band'].textContent,'Select panels');assert.equal(f.nodes['#scope'].disabled,true);assert.equal(f.nodes['#share'].disabled,true);
 assert.equal(f.nodes['#eligible-count'].textContent,'');
 f.samples[2].onclick();assert.equal(f.rows().at(-1).value,'$195');assert.equal(f.nodes['#band'].textContent,'$130–$360');assert.match(f.nodes['#eligible-count'].textContent,/4 of 4/);
 f=fixture('#compare-2026-12-26-18-1-1');assert.equal(f.rows().at(-1).value,'Quote required');assert.match(f.nodes['#eligible-count'].textContent,/3 of 4/);
 f=fixture('#compare-2026-12-26-20-0-0',[{date:last.date,rates:[pool]}]);assert.equal(f.nodes['#band'].textContent,'Quote required');assert.equal(f.nodes['#scope'].disabled,false);
});
