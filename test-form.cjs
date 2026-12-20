// Node-only integration check of the form controller. No network calls.
const { readFileSync } = require('node:fs');
const { runInNewContext } = require('node:vm');
const assert = require('node:assert/strict');
const test = require('node:test');
const script = readFileSync('docs/assets/site.js','utf8');

function fixture(live, response) {
  const fields = {};
  const values = {website:'',service:'screen-repair',name:'Sample',phone:'4075550132',city:'Orlando',message:'Two roof panels'};
  for(const [key,value] of Object.entries(values)){
    fields[key] = {value,setCustomValidity(msg){this.error=msg},reportValidity(){}};
  }
  const option={textContent:'Pool screen repair'};
  Object.assign(fields.service,{selectedOptions:[option],querySelector:()=>option});
  const submit={disabled:true};
  const node=()=>({dataset:{},focus(){}});
  const nodes={'#lead-form':{dataset:{origin:'https://example.invalid',endpoint:live?'https://example.invalid/leads':''},
    elements:{namedItem:name=>fields[name]},querySelector:()=>submit,reset(){this.cleared=true}}};
  const posts=[];
  const context={
    document:{querySelector:key=>nodes[key]??=node(),querySelectorAll:()=>[],addEventListener(){},body:{dataset:{route:'/screen-repair/'}}},
    location:{origin:'https://example.invalid',search:''},window:{},URLSearchParams,AbortController,setTimeout,clearTimeout,
    fetch:async (url,options)=>{posts.push(JSON.parse(options.body));return {ok:true,json:async()=>response}}
  };
  runInNewContext(script,context);
  const form=nodes['#lead-form'];
  return {send:()=>form.onsubmit({preventDefault(){}}),form,fields,posts,status:nodes['#status']};
}
test('preview stays local',async()=>{
  const flow=fixture(false);
  await flow.send();assert.equal(flow.posts.length,0);assert.match(flow.status.textContent,/Nothing sent/);
});
test('city required and honeypot blocks automated posts',async()=>{
  const flow=fixture(true);
  flow.fields.city.value='   ';await flow.send();assert.ok(flow.fields.city.error);
  flow.fields.city.value='Orlando';flow.fields.website.value='bot';await flow.send();
  assert.equal(flow.posts.length,0);
});
test('one request for concurrent clicks, notes survive, receipt required',async()=>{
  const flow=fixture(true,{ok:true,id:'mock-1'});
  await Promise.all([flow.send(),flow.send()]);
  assert.equal(flow.posts.length,1);assert.equal(flow.posts[0].message,'Two roof panels');
  assert.equal(flow.posts[0].city,'Orlando');assert.match(flow.status.textContent,/mock-1/);
  assert.equal(flow.form.cleared,true);
  const failed=fixture(true,{ok:true});await failed.send();assert.ok(!failed.form.cleared);
  assert.match(failed.status.textContent,/couldn’t confirm/);
});
