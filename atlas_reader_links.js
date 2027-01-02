'use strict';
// Versioned public catalogue identifiers. No source URLs, titles or personal data in links.
;(()=>{
 const enabled=!!document.querySelector('script[src*="pages-runtime.js"]');
 const hex=/^[a-f0-9]{64}$/;
 const sharePrefix='#guides?';
 function parse(hash){
  if(!enabled||typeof hash!=='string'||!hash.startsWith(sharePrefix))return null;
  const invalid={valid:false};
  if(hash.length>220)return invalid;
  const params=new URLSearchParams(hash.slice(sharePrefix.length)),kind=params.get('kind');
  const fields=kind==='guide'?['v','g','kind']:kind==='phase-v1'?['v','g','kind','s']:null;
  if(!fields||[...params.keys()].length!==fields.length||fields.some(k=>params.getAll(k).length!==1)||params.get('v')!=='1')return invalid;
  const g=params.get('g'),s=params.get('s');
  if(!hex.test(g||'')||(kind==='phase-v1'&&!hex.test(s||'')))return invalid;
  return {valid:true,kind,g,s};
 }
 const page=hash=>parse(hash)?'guides':hash.slice(1)||'home';
 function fragment(g,s=null){
  if(!hex.test(g)||s!==null&&!hex.test(s))return null;
  return sharePrefix+'v=1&g='+g+'&kind='+(s===null?'guide':'phase-v1&s='+s);
 }
 // Preserve array order and every raw JSON field; object insertion order is not identity.
 function canonical(v){
  if(v===null||typeof v!=='object')return JSON.stringify(v);
  if(Array.isArray(v))return '['+v.map(canonical).join(',')+']';
  return '{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canonical(v[k])).join(',')+'}';
 }
 async function hash(text){
  try{
   const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text));
   return [...new Uint8Array(bytes)].map(n=>n.toString(16).padStart(2,'0')).join('');
  }catch{return null}
 }
 const publicURL=url=>{
  try{const u=new URL(url);return typeof url==='string'&&u.protocol==='https:'&&!u.username&&!u.password}catch{return false}
 };
 function buildIndex(items,eligible){
  if(!enabled||!globalThis.crypto?.subtle||!Array.isArray(items))return null;
  // Hash raw phase content before the existing renderer cleans preview-only gems.
  // Promises hold only digests after completion, not duplicated phase payloads.
  const entries=items.filter(x=>x&&publicURL(x.url)).map(x=>({
   url:x.url,id:hash(x.url),
   phases:(Array.isArray(x.phases)?x.phases:[]).map((p,i)=>eligible(x,p)?{i,id:hash(canonical(p))}:null).filter(Boolean)
  }));
  const ready=Promise.all(entries.map(async x=>({x,g:await x.id})));
  async function uniqueGuide(g){
   const found=(await ready).filter(row=>row.g===g);
   return found.length===1?found[0].x:null;
  }
  async function uniqueStage(entry,s){
   const found=(await Promise.all(entry.phases.map(async p=>({p,s:await p.id})))).filter(row=>row.s===s);
   return found.length===1?found[0].p:null;
  }
  async function forGuide(url){
   const entry=entries.find(x=>x.url===url);
   const g=entry&&await entry.id;
   return g&&await uniqueGuide(g)?{entry,g}:null;
  }
  return Object.freeze({
   async guide(url){const v=await forGuide(url);return v?fragment(v.g):null},
   async phase(url,i){const v=await forGuide(url);const p=v?.entry.phases.find(x=>x.i===i);const s=p&&await p.id;
    return v&&s&&await uniqueStage(v.entry,s)?fragment(v.g,s):null},
   async resolve(route){
    if(!route?.valid)return null;
    const entry=await uniqueGuide(route.g);if(!entry)return null;
    if(route.kind==='guide')return {url:entry.url,index:null};
    const p=await uniqueStage(entry,route.s);
    return p?{url:entry.url,index:p.i}:null;
   }
  });
 }
 window.AtlasReaderLinks=Object.freeze({enabled,parse,page,buildIndex});
})();
