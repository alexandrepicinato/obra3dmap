/** Snapshot inside the map render event so the WebGL buffer is still available. */
export function mapFrameBlob(map,{timeout=8000}={}){
 if(!map?.getCanvas) return Promise.reject(Error('Abra o mapa 3D antes de salvar uma captura.'));
 return new Promise((resolve,reject)=>{
  let done=false,renderQueued=false;
  const cleanup=()=>{clearTimeout(timer);map.off('idle',queueRender);map.off('render',capture);};
  const finish=(error,blob)=>{if(done)return;done=true;cleanup();error?reject(error):resolve(blob);};
  const capture=()=>{try{const c=map.getCanvas();if(!c.width||!c.height)throw Error('O mapa ainda não está pronto para captura.');c.toBlob(blob=>blob?finish(null,blob):finish(Error('Não foi possível gerar a captura PNG.')),'image/png');}catch(e){finish(Error(e.name==='SecurityError'?'O provedor do mapa bloqueou a captura da imagem. Tente outra base de mapa.':e.message));}};
  const queueRender=()=>{if(done||renderQueued)return;renderQueued=true;map.once('render',capture);map.triggerRepaint();};
  const timer=setTimeout(()=>finish(Error('O mapa ainda está carregando. Aguarde e tente salvar a captura novamente.')),timeout);
  try{if(typeof map.loaded==='function'&&!map.loaded())map.once('idle',queueRender);else queueRender();}catch(e){finish(e);}
 });
}
function sourceCredits(map){
 const credits=map.getContainer()?.querySelector('.maplibregl-ctrl-attrib-inner')?.textContent?.trim();
 if(credits)return credits;
 const texts=[];for(const source of Object.values(map.getStyle()?.sources||{})){if(!source.attribution)continue;const doc=new DOMParser().parseFromString(source.attribution,'text/html');const t=doc.body.textContent.trim();if(t&&!texts.includes(t))texts.push(t);}return texts.join(' · ');
}
export async function saveMapCapture(map,{layer,filename='mapa-3d.png'}={}){
 if(!map?.getCanvas)throw Error('O mapa 3D ainda não está disponível neste navegador.');
 const selected=!!layer?.selected;
 try{
  if(selected)layer.setSelected(false);
  const blob=await mapFrameBlob(map),bitmap=await createImageBitmap(blob);
  let output;
  try{
   const canvas=document.createElement('canvas');canvas.width=bitmap.width;
   const ratio=Math.max(1,Math.min(3,bitmap.width/(map.getCanvas().clientWidth||bitmap.width)));
   const font=Math.round(12*ratio),pad=Math.round(10*ratio),lineHeight=Math.round(font*1.5);
   const ctx=canvas.getContext('2d');if(!ctx)throw Error('Não foi possível preparar a imagem da captura.');
   ctx.font=`${font}px sans-serif`;const words=sourceCredits(map).split(/\s+/),lines=[];let line='';for(const word of words){const next=line?line+' '+word:word;if(ctx.measureText(next).width>canvas.width-2*pad&&line){lines.push(line);line=word;}else line=next;}if(line)lines.push(line);
   canvas.height=bitmap.height+(lines.length?pad*2+lineHeight*lines.length:0);
   ctx.drawImage(bitmap,0,0);if(lines.length){ctx.fillStyle='#ffffff';ctx.fillRect(0,bitmap.height,canvas.width,canvas.height-bitmap.height);ctx.fillStyle='#425a53';ctx.font=`${font}px sans-serif`;ctx.textBaseline='top';lines.forEach((text,i)=>ctx.fillText(text,pad,bitmap.height+pad+i*lineHeight));}
   output=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('Não foi possível gerar o arquivo PNG.')),'image/png'));
  }finally{bitmap.close();}
  const url=URL.createObjectURL(output),a=document.createElement('a');a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);return output;
 }finally{if(selected&&layer?.map?.getLayer(layer.id))layer.setSelected(true);}
}
