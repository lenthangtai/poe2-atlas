(()=>{
 const native=window.fetch.bind(window),cache=new Map()
 const snapshotTimes=new Map()
 const snapshot=async(k,force=false)=>{
  if(!force&&Date.now()-(snapshotTimes.get(k)||0)<300000&&cache.has(k))return cache.get(k)
  const old=cache.get(k)
  const pending=native('./'+k+'.bin?refresh='+Date.now(),{cache:'no-store'}).then(async r=>{
   if(!r.ok)throw Error(k)
   const data=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).json()
   if(k==='guides28'&&!data.items?.length)throw Error(k)
   return data
  })
  cache.set(k,pending);snapshotTimes.set(k,Date.now())
  try{return await pending}catch(error){
   if(cache.get(k)===pending){
    snapshotTimes.delete(k)
    if(old)cache.set(k,old);else cache.delete(k)
   }
   if(old&&!force)return old
   throw error
  }
 }
 let passiveBundle101;
 const passiveKeys101=new Set(typeof AtlasPassive101==='object'?AtlasPassive101.keys:[])
 const loadPassive101=k=>{
  if(!passiveBundle101)passiveBundle101=Promise.all([...passiveKeys101].map(async key=>{
   const r=await native('./'+key+'.bin');
   if(!r.ok)throw Error(key);
   return [key,await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()];
  })).then(rows=>AtlasPassive101.load(Object.fromEntries(rows)));
  // If another part is temporarily unavailable, retain the original per-asset fallback.
  // The promise remains rejected until reload, so one missing asset never causes a retry loop.
  return passiveBundle101.then(data=>data[k]).catch(()=>loadBase(k));
 }
 const loadBase=k=>{
  if(!cache.has(k))cache.set(k,native('./'+k+'.bin').then(async r=>{
   if(!r.ok)throw Error(k)
   return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).json()
  }).catch(e=>{cache.delete(k);throw e}))
  return cache.get(k)
 }
 const load=k=>passiveKeys101.has(k)?loadPassive101(k):loadBase(k)
 const src=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src'),waiting=new WeakMap()
 Object.defineProperty(HTMLImageElement.prototype,'src',{...src,set(v){
  waiting.set(this,v)
  const m=String(v).match(/^\/art\/(item|passive|base)\/([a-z0-9.]+)$/)
  if(m)load(m[1]).then(a=>{if(waiting.get(this)===v&&a[m[2]])src.set.call(this,a[m[2]])})
  else src.set.call(this,String(v).replace(/^\/tree-art\//,'./').replace(/^\/atlas_gems_art/,'./atlas_gems_art'))
 }})
 const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replaceAll('đ','d')
 async function api(k,q,opt){
  if(['builds','notes','journal'].includes(k)){
   const key='poe2-atlas-v1:'+k,all=JSON.parse(localStorage.getItem(key)||'[]')
   if(!opt?.body)return all
   const row=JSON.parse(opt.body);row.id||=Date.now();row.updated=new Date().toISOString()
   localStorage.setItem(key,JSON.stringify([row,...all.filter(x=>x.id!==row.id)]))
   return row
  }
  if(opt?.body)throw Error('Chức năng này cần bản cục bộ / Local server required')
  if(k==='guides28')return snapshot(k,q.reload==='1')
  if(k==='news'||k==='forge-watch')return snapshot(k)
  if(['tree','meta','refresh','tiers','fx','gear-catalog'].includes(k))return load(k)
  if(k==='item-icon')return (await load('gear-catalog')).filter(e=>e.name===q.name).map(e=>({art:e.art,label:e.name}))
  if(k==='market'||k==='build-prices'){
   const league=q.league||(await load('meta')).league
   const m=(await load('market'))[league]
   if(!m)throw Error('Unknown league')
   if(m.parts&&!m.items.length)m.items=(await Promise.all(m.parts.map(load))).flat()
   const priceGroups=(await snapshot('quotes',q.reload==='1').catch(err=>{if(q.reload==='1')throw err;return {}}))[league]||{}
   const merged=new Map()
   for(const row of m.items){
    if(!merged.has(row.grp))merged.set(row.grp,[])
    merged.get(row.grp).push(row)
   }
   const feeds=[...m.feeds]
   for(const [grp,quotes] of Object.entries(priceGroups)){
    const old=merged.get(grp)||[]
    if(!quotes.length||Date.parse(quotes[0].captured)<Math.max(0,...old.map(i=>Date.parse(i.captured)||0)))continue
    const art=new Map(old.map(i=>[i.name,i.info]))
    merged.set(grp,quotes.map(i=>({...i,info:art.get(i.name)||{}})))
    const name='ninja:'+grp+':'+league,idx=feeds.findIndex(f=>f.name===name)
    feeds[idx<0?feeds.length:idx]={name,captured:quotes[0].captured,details:quotes.length+' · '+grp}
   }
   const groups=[...merged.keys()].sort()
   const items=groups.flatMap(g=>merged.get(g))
   if(k==='build-prices')return {league,items:items.filter(i=>i.divine>0).map(({info,...r})=>r)}
   const a=items.filter(i=>(!q.group||i.grp===q.group)&&norm(i.name).includes(norm(q.q)))
   return {...m,groups,feeds,total:a.length,items:a.slice(+q.offset||0,(+q.offset||0)+50)}
  }
  if(k==='detail')return (await load('lookup')).details[q.id]
  if(k==='search'){
   const rows=(await load('lookup')).rows.filter(e=>(!q.kind||e.kind===q.kind)&&(!q.catalogOnly||e.grp!=='Skill'))
   const a=rows.filter(e=>(!q.group||e.grp===q.group)&&norm(q.q).split(/\s+/).every(w=>norm(e.name+' '+e.details+' '+e.id).includes(w)))
   return {items:a.slice(+q.offset||0,(+q.offset||0)+60),total:a.length,groups:[...new Set(rows.map(e=>e.grp))].sort().map(grp=>({grp}))}
  }
  if(k==='catalog')return {items:[],total:0}
  if(k==='build-imports')return []
  throw Error('Dùng bản cục bộ cho chức năng này / Available locally')
 }
 window.fetch=async (path,opt)=>{
  if(typeof path!=='string'||!path.startsWith('/'))return native(path,opt)
  const u=new URL(path,location.href),k=u.pathname.split('/').pop()
  try{
   if(path.startsWith('/api/'))return Response.json(await api(k,Object.fromEntries(u.searchParams),opt))
   if(k.endsWith('.json'))return Response.json(await load(k.slice(0,-5)))
   return native('./'+k,opt)
  }catch(e){return Response.json({error:e.message},{status:400})}
 }
})()
