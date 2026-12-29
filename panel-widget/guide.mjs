// During the gap before the next full site build, serve the same additions
// on three existing HTML pages. These paths are on a Worker Custom Domain.
export function expand(path, html){
  const change=sections[path];
  if (!change || html.includes(change.marker)) return html;
  const anchor=html.indexOf('id="'+change.after+'"');
  if(anchor<0) return html;
  const end=html.indexOf('</section>',anchor);
  if(end<0) return html;
  return html.slice(0,end+10)+change.html+html.slice(end+10);
}
export default {async fetch(request){
  const path=new URL(request.url).pathname;
  const original=await fetch(request);
  if(!sections[path] || request.method!=='GET' || original.status!==200 ||
    !original.headers.get('content-type')?.includes('text/html')) return original;
  try {
    const html=await original.clone().text();
    const next=expand(path,html);
    if(next===html) return original;
    const headers=new Headers(original.headers);
    for(const name of ['Content-Length','Content-Encoding','ETag','Last-Modified','Content-MD5']) headers.delete(name);
    return new Response(next,{headers});
  } catch { return original; }
}};
