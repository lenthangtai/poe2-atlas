(()=>{
 const native=window.fetch.bind(window),cache=new Map()
 const load=k=>{
  if(!cache.has(k))cache.set(k,native('./'+k+'.bin').then(async r=>{
   if(!r.ok)throw Error(k)
   return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).json()
  }).catch(e=>{cache.delete(k);throw e}))
  return cache.get(k)
 }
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
  if(['tree','guides28','meta','refresh','tiers','news','fx','gear-catalog'].includes(k))return load(k)
  if(k==='item-icon')return (await load('gear-catalog')).filter(e=>e.name===q.name).map(e=>({art:e.art,label:e.name}))
  if(k==='market'||k==='build-prices'){
   const league=q.league||(await load('meta')).league
   const m=(await load('market'))[league]
   if(!m)throw Error('Unknown league')
   if(m.parts&&!m.items.length)m.items=(await Promise.all(m.parts.map(load))).flat()
   const priceGroups=(await load('quotes').catch(()=>({})))[league]||{}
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
