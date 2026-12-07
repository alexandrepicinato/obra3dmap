import {postegridProxy} from './proxy.js';
export const PROXY_ROUTES=['/postegrid-map-config.php','/postegrid-map-proxy.php'];
// The URLs are compatibility routes; no PHP interpreter is involved on Pages.
export function createPagesHandler(proxy=postegridProxy){
 return {async fetch(request,env){
  const path=new URL(request.url).pathname;
  if(PROXY_ROUTES.includes(path)){
   const result=await proxy(request);
   return request.method==='HEAD'?new Response(null,{status:result.status,headers:result.headers}):result;
  }
  return env.ASSETS.fetch(request);
 }};
}
export default createPagesHandler();
