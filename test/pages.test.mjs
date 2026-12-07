import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import handler,{createPagesHandler,PROXY_ROUTES} from '../worker/pages.js';
test('Pages encaminha HTML, assets e 404 ao binding ASSETS sem passar pelo relay',async()=>{
 let proxyCalls=0;const seen=[];const local=createPagesHandler(()=>{proxyCalls++;throw Error('Proxy indevido');});
 for(const path of ['/','/index.html','/app.js?v=1.1.1','/vendor/pmtiles.js','/nao-existe']){
  const req=new Request('https://app.pages.dev'+path),res=await local.fetch(req,{ASSETS:{async fetch(request){seen.push(request);return new Response('asset',{status:path==='/nao-existe'?404:200});}}});
  assert.equal(seen.at(-1),req);assert.equal(res.status,path==='/nao-existe'?404:200);
 }
 assert.equal(proxyCalls,0);
});
test('Pages intercepta apenas as duas rotas de compatibilidade do mapa',async()=>{
 const seen=[];const local=createPagesHandler(async request=>{seen.push(new URL(request.url).pathname);return new Response('proxy');});
 for(const path of PROXY_ROUTES){const res=await local.fetch(new Request('https://app.pages.dev'+path),{ASSETS:{fetch(){throw Error('Asset indevido');}}});assert.equal(await res.text(),'proxy');}
 await local.fetch(new Request('https://app.pages.dev/sub/postegrid-map-config.php'),{ASSETS:{fetch:()=>new Response('404',{status:404})}});
 assert.deepEqual(seen,PROXY_ROUTES);
});
test('Pages preserva o status e os headers do relay em HEAD e suprime o corpo',async()=>{
 const local=createPagesHandler(async()=>new Response('config',{status:200,headers:{'Content-Type':'text/javascript; charset=utf-8','Cache-Control':'no-store'}}));
 const res=await local.fetch(new Request('https://app.pages.dev/postegrid-map-config.php',{method:'HEAD'}),{});
 assert.equal(res.status,200);assert.equal(res.headers.get('Cache-Control'),'no-store');assert.match(res.headers.get('Content-Type'),/javascript/);assert.equal(await res.text(),'');
});
test('Pages rejeita método e byte range inválidos antes de qualquer chamada externa',async()=>{
 const post=await handler.fetch(new Request('https://app.pages.dev/postegrid-map-config.php',{method:'POST'}),{});assert.equal(post.status,405);
 const invalid=await handler.fetch(new Request('https://app.pages.dev/postegrid-map-proxy.php?offset=-1&length=1'),{});assert.equal(invalid.status,400);
});
test('artefato Pages inclui Worker com fallback, arquivos locais e rotas só para mapa',()=>{
 assert.deepEqual(JSON.parse(fs.readFileSync('pages/_routes.json')), {version:1,include:PROXY_ROUTES,exclude:[]});
 const code=fs.readFileSync('pages/_worker.js','utf8');assert.match(code,/ASSETS\.fetch/);
 assert.ok(!fs.readdirSync('pages').some(name=>name.endsWith('.php')));
 const html=fs.readFileSync('pages/index.html','utf8');assert.match(html,/viabilityPanel/);assert.match(html,/importDialog/);assert.match(html,/v=1\.1\.1/);
 for(const name of ['app.js','style.css','404.html','vendor/maplibre-gl.js','vendor/pmtiles.js','vendor/basemaps.js'])assert.ok(fs.statSync('pages/'+name).isFile());
});
