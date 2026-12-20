const test=require('node:test'), assert=require('node:assert/strict');
const {panelCost}=require('./docs/assets/prices.js');
const snapshots=require('./prices.json');
const historic=snapshots[0].rates;
const compare=(lower,side,roof)=>historic.map(r=>panelCost(r,[lower,side,roof]).total);
test('first published snapshot preserves minimums, mixed panels and roof totals',()=>{
 assert.equal(snapshots[0].date,'2026-12-20');
 assert.deepEqual(compare(0,1,0),[95,160,165]);
 assert.deepEqual(compare(0,1,1),[130,160,360]);
 assert.deepEqual(compare(0,0,2),[160,170,390]);
 assert.deepEqual(compare(3,0,0),[120,150,435]);
 assert.deepEqual(compare(0,0,0),[0,0,0]);
});
test('every observation applies the minimum once and only within its scope',()=>{
 for (const s of snapshots)for(const r of s.rates)
  for(let i=0;i<6;i++)for(let j=0;j<6;j++)for(let k=0;k<6;k++){
    const bill=panelCost(r,[i,j,k]);
    const base=r.lower*i+r.side*j+r.roof*k;
    const floor=i+j+k && i+j+k<=(r.minimumThrough??Infinity)?r.minimum:0;
    assert.equal(bill.total,Math.max(base,floor));
  }
});
