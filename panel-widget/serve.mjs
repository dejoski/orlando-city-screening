const root='/pool-screen-widget/';
export default {async fetch(request){
  const url=new URL(request.url);
  const embedded=url.pathname===root+'embed/';
  if (!embedded && url.pathname!==root) return new Response('Not found',{status:404});
  if(!['HEAD','GET'].includes(request.method)) return new Response(null,{status:405,headers:{Allow:'GET, HEAD'}});
  const headers={
    'Content-Type':'text/html; charset=utf-8',
    'Content-Security-Policy':"default-src 'none'; base-uri 'none'; form-action 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; frame-src 'self'; frame-ancestors "+(embedded?"*":"'none'"),
    'Referrer-Policy':'no-referrer',
    'X-Content-Type-Options':'nosniff',
    'Cache-Control':'public, max-age=300'
  };
  if(embedded)headers['X-Robots-Tag']='noindex';
  return new Response(request.method==='HEAD'?null:embedded?widget:share,{headers});
}};
