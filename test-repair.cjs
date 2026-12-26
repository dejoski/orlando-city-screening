const test=require('node:test'), assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {compare,requestLine,merge}=require('./docs/assets/repair.js');
const html=readFileSync('docs/repair-or-rescreen/index.html','utf8');
const rates=JSON.parse(html.match(/id="repair-rates">(.*?)<\/script>/)[1]);
const v={lengthFt:30,widthFt:15,sides:1,roofs:1,layout:'long',side:null,roof:null,min:null,whole:null};
test('All 16 published geometry examples match the interactive calculator',()=>{
 const rows=readFileSync('docs/assets/orlando-rescreen-layouts.csv','utf8').trim().split('\n').slice(1);
 assert.equal(rows.length,16);
 const labels=new Set();
 for(const row of rows){
  const [date,l,w,layout,edge,run,height,wall,roof,area,low,high,from,to,source]=row.split(',');
  labels.add([l,w,layout].join());
  const a=compare({...v,lengthFt:+l,widthFt:+w,layout},rates);
  assert.equal(+run,2*(+l+ +w)-Number(edge));
  assert.equal(+wall,+run*height);assert.equal(+roof,+l*w);assert.equal(+area,+wall+ +roof);
  assert.equal(a.area,+area);
  assert.equal(Math.round(+from*100),Math.round(+low*100)*area);
  assert.equal(Math.round(+to*100),Math.round(+high*100)*area);
  assert.deepEqual(a.full,[Math.round(+from)*100,Math.round(+to)*100]);
  assert.ok(html.includes(source));
 }
 assert.equal(labels.size,16);
});
test('Panel minima, large jobs, user bids, missing prices and cents',()=>{
 const p=x=>compare({...v,...x},rates);
 const {panelCost}=require('./docs/assets/prices.js');
 for(let i=0;i<10;i++)for(let j=0;i+j<10;j++){
  const vals=rates.panels.map(r=>panelCost({...r,lower:0},[0,i,j]).total*100);
  assert.deepEqual(p({sides:i,roofs:j}).panels,(i+j)?[Math.min(...vals),Math.max(...vals)]:null);
 }
 assert.equal(p({sides:9}).panels,null);
 assert.deepEqual(p({sides:2,side:4567,roof:9811,min:20112}).panels,[20112,20112]);
 assert.deepEqual(p({sides:2,side:4567,roof:9811,min:0}).panels,[18945,18945]);
 assert.ok(p({side:57}).error);
 assert.ok(p({layout:'nope'}).error);
 assert.ok(p({sides:.5}).error);
 assert.ok(p({widthFt:0}).error);
 assert.deepEqual(p({whole:175512}).full,[175512,175512]);
});
test('Only include measurements by choice. Keep unrelated text and omit prices',()=>{
 const old=requestLine({...v,whole:100012},false);
 assert.doesNotMatch(old,/100012|30 × 15/);
 const next=requestLine({...v,roofs:4},true);
 const result=merge(old+'\nMy own words',old,next);
 assert.equal(result,next+'\nMy own words');
 assert.match(result,/4 roof/);assert.match(result,/30 × 15/);
 assert.equal(merge(result,next,next),result);
});
