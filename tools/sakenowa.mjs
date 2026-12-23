// さけのわデータ(https://muro.sakenowa.com/sakenowa-data/)を受け取り、アプリ用に小さくまとめて sakenowa.json に書く
import fs from 'node:fs';
const BASE='https://muro.sakenowa.com/sakenowa-data/api/';
const names=['brands','breweries','areas','flavor-charts','flavor-tags','brand-flavor-tags'];
const D={};
for(const p of names){
  const r=await fetch(BASE+p,{headers:{Origin:'https://masatkmr-crypto.github.io'}});
  if(!r.ok)throw new Error(p+' '+r.status);
  if(p==='brands')console.log('Access-Control-Allow-Origin:',r.headers.get('access-control-allow-origin'));
  D[p]=await r.json();
}
const pref=n=>n==='北海道'?n:/[都府県]$/.test(n)?n.slice(0,-1):'';
const W=new Map(D.breweries.breweries.map(x=>[x.id,x])),A=new Map(D.areas.areas.map(x=>[x.id,pref(x.name)]));
const C=new Map(D['flavor-charts'].flavorCharts.map(x=>[x.brandId,[1,2,3,4,5,6].map(i=>Math.round(x['f'+i]*1000)/1000)]));
const G=new Map(D['flavor-tags'].tags.map(x=>[x.id,x.tag])),H=new Map(D['brand-flavor-tags'].flavorTags.map(x=>[x.brandId,x.tagIds]));
const rows=D.brands.brands.filter(x=>x.name).map(x=>{const k=W.get(x.breweryId);return[x.name,k?.name||'',A.get(k?.areaId)||'',C.get(x.id)||0,(H.get(x.id)||[]).slice(0,5).map(i=>G.get(i)).filter(Boolean)]});
const charts=rows.filter(r=>r[3]).length;
console.log('銘柄',rows.length,'チャート',charts);
if(rows.length<1000||charts<500)throw new Error('件数が少なすぎるので書き換えません');
const head={credit:'さけのわデータを加工して利用しています',url:'https://sakenowa.com',date:new Date(Date.now()+9*36e5).toISOString().slice(0,10)};
fs.writeFileSync('sakenowa.json',JSON.stringify(head).slice(0,-1)+',"rows":[\n'+rows.map(r=>JSON.stringify(r)).join(',\n')+'\n]}\n');
