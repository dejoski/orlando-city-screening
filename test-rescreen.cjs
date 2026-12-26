'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {estimate,parseSize,sizeCode,note,mergeNote}=require('./docs/assets/rescreen.js');
const base={long:30,wide:20,tall:8,solid:30,topArea:0,tier:1,low:1.25,high:1.85,bid:1740};
const calc=over=>estimate({...base,...over});
test('Orlando worksheet prices screened walls plus the roof, separating quote from rate examples',()=>{
 assert.deepEqual(calc(),{roof:600,wall:560,total:1160,from:1450,to:2146,perFoot:1.5});
 assert.equal(calc({solid:0}).wall,800);
 assert.equal(calc({topArea:705}).total,1265);
 assert.equal(calc({topArea:705}).from,1581);
 assert.equal(calc({wide:15}).from,1163);
 assert.equal(calc({wide:15}).to,1721);
 assert.equal(calc({bid:0}).perFoot,null);
 assert.equal(calc({solid:100}).total,600);
 for(const x of [{solid:101},{solid:-1},{high:.75},{low:NaN},{wide:0},{topArea:-1}])assert.ok(calc(x).error);
});
test('Every published size example agrees with the calculator and its rate tier',()=>{
 const html=readFileSync('docs/pool-screen-cost/index.html','utf8');
 const samples=[...html.matchAll(/<a href="#calc" data-example="([^"]+)">([^<]+)<\/a><small>([^<]+)<\/small>/g)];
 assert.equal(samples.length,8);
 for(const [,code,amount,area] of samples){
  const [long,wide,tall,solid,topArea,tier]=code.split(',').map(Number);
  const [,low,high]=html.match(new RegExp('value="'+tier+'" data-low="([^"]+)" data-high="([^"]+)"'));
  const a=calc({long,wide,tall,solid,topArea,tier,low:Number(low),high:Number(high)});
  assert.equal('$'+a.from.toLocaleString('en-US')+'–$'+a.to.toLocaleString('en-US'),amount);
  assert.equal(a.total.toLocaleString('en-US')+' sq ft',area);
 }
 assert.match(html,/name="tier"/);assert.match(html,/id="local-bid"/);assert.doesNotMatch(html,/name="bid"/);
 assert.match(html,/rescreen\.js/);assert.match(html,/rescreen\.css/);
});
test('Size links and lead notes omit private quote, contact and custom price fields',()=>{
 const example={...base,low:2.82,high:3.69,bid:7123,contact:'Confidential',topArea:777.7};
 assert.equal(sizeCode(example),'30-20-8-30-777.7-1');
 assert.deepEqual(parseSize('#size-'+sizeCode(example)),[30,20,8,30,777.7,1]);
 assert.doesNotMatch(note(example),/7123|Confidential|2\.82|3\.69/);
 assert.equal(mergeNote(note(base)+'\nExisting notes',note(base),note(example)),note(example)+'\nExisting notes');
 for(const h of ['#size-300-50-8-900-0-1','#size-20-30-8-10-0-1-extra','#size-20-10-8-0-0-4','#size-0-1-2-0-0-1','#size-1-1-2-0-0-1?x=123'])assert.equal(parseSize(h),null);
});
test('1350 valid cage combinations round trip and grow monotonically with roof or wall area',()=>{
 let count=0;
 for(let l=10;l<=38;l+=2)for(let w=6;w<=24;w+=2)for(let h of [8,10,16])for(let o of [0,l,2*l]){
  const v={...base,long:l,wide:w,tall:h,solid:o,tier:h===16?2:1};
  const a=estimate(v);assert.equal(a.total,l*w+(2*l+2*w-o)*h);
  assert.deepEqual(parseSize('#size-'+sizeCode(v)),[l,w,h,o,0,v.tier]);
  assert.ok(estimate({...v,topArea:l*w+10}).from>=a.from);
  assert.ok(estimate({...v,solid:o+1}).to<=a.to);count++;
 }
 assert.equal(count,1350);
});
