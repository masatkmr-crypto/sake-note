// さけのわデータ(https://muro.sakenowa.com/sakenowa-data/)を受け取り、アプリ用に小さくまとめて sakenowa.json に書く
import fs from 'node:fs';
const BASE='https://muro.sakenowa.com/sakenowa-data/api/';
const names=['brands','breweries','areas','flavor-charts','flavor-tags','brand-flavor-tags','rankings'];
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
// 人気：[全国の順位, 県の順位]。なければ 0。点数は全国と県でものさしが違い、比べられないので使わない
const R=new Map();
for(const x of D.rankings.overall)R.set(x.brandId,[x.rank,0]);
for(const a of D.rankings.areas)for(const x of a.ranking){const o=R.get(x.brandId);const k=A.get(a.areaId)?x.rank:0;if(o)o[1]=k;else R.set(x.brandId,[0,k])}
console.log('人気',D.rankings.yearMonth,'のべ',R.size);
const rows=D.brands.brands.filter(x=>x.name).map(x=>{const k=W.get(x.breweryId);return[x.name,k?.name||'',A.get(k?.areaId)||'',C.get(x.id)||0,(H.get(x.id)||[]).slice(0,5).map(i=>G.get(i)).filter(Boolean),...(R.has(x.id)?[R.get(x.id)]:[])]});
const charts=rows.filter(r=>r[3]).length;
console.log('銘柄',rows.length,'チャート',charts);
if(rows.length<1000||charts<500)throw new Error('件数が少なすぎるので書き換えません');
const head={credit:'さけのわデータを加工して利用しています',url:'https://sakenowa.com',ranking:String(D.rankings.yearMonth||''),date:new Date(Date.now()+9*36e5).toISOString().slice(0,10)};
fs.writeFileSync('sakenowa.json',JSON.stringify(head).slice(0,-1)+',"rows":[\n'+rows.map(r=>JSON.stringify(r)).join(',\n')+'\n]}\n');
