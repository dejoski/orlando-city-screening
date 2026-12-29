import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import app,{expand} from './dist/guide.mjs';
for (const [name,id] of [['repair-or-rescreen','rescreen-cost-examples'],['projects','anchor-breakdown'],['pool-screen-price-tracker','panel-pair-results']]){
 const path='/'+name+'/';
 const expected=readFileSync('docs'+path+'index.html','utf8');
 const re=new RegExp('<section [^>]*id="'+id+'">[^]*?</section>');
 const previous=expected.replace(re,'');
 assert.notEqual(previous,expected);
 assert.equal(expand(path,previous),expected);
 assert.equal(expand(path,expected),expected);
 assert.equal(expand(path,'<main>Missing anchor</main>'),'<main>Missing anchor</main>');
 const req=new Request('https://orlandocityscreening.top'+path+'?utm_campaign=deployment-qa');
 globalThis.fetch=async()=>new Response(previous,{headers:{'Content-Type':'text/html','ETag':'v0'}});
 const r=await app.fetch(req);
 assert.equal(r.headers.has('etag'),false);
 assert.equal(await r.text(),expected);
 assert.equal(await (await app.fetch(new Request(req,{method:'POST'}))).text(),previous);
 assert.equal(await (await app.fetch(new Request(req.url.replace(path,'/api/')))).text(),previous);
 console.log('PASS',name);
}
