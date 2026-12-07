export const DEFAULT_GEO={lat:-26.9612,lng:-52.5348,altitude:0,rotation:0,scale:1,locked:false};
export function validGeo(g={}){const n=(k,lo,hi)=>{const v=g[k]===undefined?DEFAULT_GEO[k]:Number(g[k]);if(!Number.isFinite(v)||v<lo||v>hi)throw Error('Georreferenciamento inválido: '+k);return v;};return {lat:n('lat',-85,85),lng:n('lng',-180,180),altitude:n('altitude',-500,10000),rotation:n('rotation',-36000,36000),scale:n('scale',.001,1000),locked:g.locked===true};}
export function canTransform(geo,readOnly=false){return !geo.locked&&!readOnly;}
export function bearingTo(geo,lat,lng){const dx=(lng-geo.lng)*Math.cos(geo.lat*Math.PI/180),dy=lat-geo.lat;return Math.atan2(dx,dy)*180/Math.PI;}
export function rotationDelta(start,current){return ((current-start+540)%360)-180;}
