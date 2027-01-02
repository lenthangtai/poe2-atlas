'use strict';
// Verify exact frozen base plus the original overlay without a database or browser.
const assert=require('node:assert/strict'), fs=require('node:fs'), vm=require('node:vm'), path=require('node:path'),z=require('node:zlib'),{webcrypto}=require('node:crypto');
const root=path.resolve(__dirname,'..');
const ctx=vm.createContext({structuredClone,crypto:webcrypto,TextDecoder});
vm.runInContext(fs.readFileSync(path.join(root,'atlas_tree_patch101_data.js'),'utf8')+'\n'+fs.readFileSync(path.join(root,'atlas_tree_patch101.js'),'utf8')+'\nglobalThis.patch=AtlasPassive101;globalThis.delta=atlasTreePatchData101;',ctx);
const patch=ctx.patch,d=JSON.parse(JSON.stringify(ctx.delta));
const raw=Object.fromEntries(patch.keys.map(k=>[k,z.gunzipSync(fs.readFileSync(path.join(root,k+'.bin')))]));
const original=Object.fromEntries(Object.entries(raw).map(([k,v])=>[k,JSON.parse(v)]));
const normalized=o=>JSON.parse(JSON.stringify(o));
(async()=>{
 const after=normalized(await patch.load(raw));
 assert(patch.applied());
 const pr=new Map(original.tree.nodes.map(n=>[n[0],n])),nodes=new Map(after.tree.nodes.map(n=>[n[0],n]));
 assert.equal(pr.size,5443);assert.equal(nodes.size,5460);assert.equal(after.tree.nodes.length,5460);
 assert.deepEqual(after.tree.classes,original.tree.classes);
 const added=new Set(d.newRows.map(n=>n[0])),updated=new Map(d.statRows.map(x=>[x.id,x]));
 assert.equal(added.size,17);assert.equal(d.newRows.filter(n=>n[3]!=='Image').length,15);
 assert.equal(updated.size,39);assert.equal(d.statRows.filter(x=>x.former).length,17);
 assert.equal(Object.keys(d.nativeIds).length,17);
 assert.equal(d.nativeIds['16395'],'elemental38');
 assert.equal(d.nativeIds['49751'],'elemental48');
 assert.equal(d.nativeIds['59154'],'elemental64');
 const graphEdges=rows=>new Set(rows.flatMap(n=>n[6].map(j=>[n[0],j].sort((a,b)=>a-b).join(':'))));
 const oldGraph=graphEdges(original.tree.nodes),newGraph=graphEdges(after.tree.nodes);
 assert.equal(oldGraph.size,6441);assert.equal(newGraph.size,6462);
 assert.equal([...newGraph].filter(e=>!oldGraph.has(e)).length,22);
 assert.equal([...oldGraph].filter(e=>!newGraph.has(e)).length,1);
 assert(d.newRows.filter(n=>n[3]!=='Image').every(n=>n[2].length>0&&nodes.get(n[0])[6].length>0));
 for(const row of d.newRows){assert(!pr.has(row[0]));assert.equal(nodes.get(row[0])[1],row[1]);assert.equal(nodes.get(row[0])[3],row[3])}
 for(const [id,e]of updated){assert.equal(nodes.get(id)[1],e.name);assert.equal(nodes.get(id)[2],e.stats)}
 const edgeTouched=new Set(d.edgeAdd.concat(d.edgeRemove).flat());
 for(const [id,old]of pr){
  const now=nodes.get(id);assert(now,'No original ID removed');
  const expected=[...old],m=updated.get(id),v=d.visualNodes[id];
  if(m){expected[1]=m.name;expected[2]=m.stats}
  if(v){expected[4]=v[0];expected[5]=v[1]}
  if(d.resetIcon.includes(id))expected[8]=null;
  if(edgeTouched.has(id))expected[6]=now[6];
  assert.deepEqual(now,expected,'Unrelated row drift '+id);
 }
 for(const [a,b]of d.edgeAdd){assert(nodes.get(a)[6].includes(b));assert(nodes.get(b)[6].includes(a))}
 for(const [a,b]of d.edgeRemove){assert(!nodes.get(a)[6].includes(b));assert(!nodes.get(b)[6].includes(a))}
 assert(nodes.has(18849));assert(patch.retired(18849));assert.equal(nodes.get(18849)[6].length,0);
 assert(after.tree.nodes.every(n=>!n[6].includes(18849)));
 assert.deepEqual(nodes.get(13254),pr.get(13254));
 assert(!patch.retired(13254));
 // No new dangling reference or implicit decorative allocation.
 for(const id of added){const n=nodes.get(id);assert(n[6].every(j=>nodes.get(j)?.[6].includes(id)))}
 assert.equal(nodes.get(21855)[3],'Image');assert.equal(nodes.get(61529)[3],'Image');
 assert.equal(nodes.get(16395)[1],'Harmony of Elements');
 assert.equal(nodes.get(16395)[2],'+1% to all Maximum Elemental Resistances • 25% increased Exposure Effect');
 assert.equal(nodes.get(49751)[2],'15% increased Exposure Effect');
 assert.equal(nodes.get(59154)[2],'10% increased Elemental Damage');
 assert.equal(nodes.get(27417)[1],'Explosives Expert');
 assert.equal(nodes.get(9609)[1],"Prospero's Pact");
 assert.equal(nodes.get(39640)[2],'All Damage from Hits Contributes to Chill Magnitude • All Damage from Hits Contributes to Shock Chance');
 for(const [id,v]of Object.entries(d.visualNodes)){
  assert.deepEqual(after['visual-v15'].n[id],v);
  assert(v.slice(2,4).every(i=>i>=0&&Array.isArray(original['visual-v15'].rect[i])),'Only existing exact matching sprites');
 }
 for(const [id,v]of Object.entries(original['visual-v15'].n))if(!d.visualNodes[id])assert.deepEqual(after['visual-v15'].n[id],v);
 assert.deepEqual(after['visual-v15'].rect,original['visual-v15'].rect);
 for(const [k,v]of Object.entries(d.arcs))if(v)assert.deepEqual(after['visual-v15'].arc[k],v);else assert(!(k in after['visual-v15'].arc));
 const origRules=original['passive-rules-v19'],newRules=after['passive-rules-v19'];
 for(const [i,r]of Object.entries(origRules.by)){
  if(i!=='15622')assert.deepEqual(newRules.by[i],r,'Unrelated passive rule '+i);
 }
 const options=origRules.by['15622'].options;
 assert.deepEqual(newRules.by['15622'].options.map(x=>x.id),options.map(x=>x.id));
 for(let i=0;i<options.length;i++){
  const expected=structuredClone(options[i]);
  expected.stats=expected.stats.map(s=>s.replace(/and no Reservation$/,'and no base Reservation'));
  assert.deepEqual(newRules.by['15622'].options[i],expected)
 }
 assert.equal(newRules.by['23352'].classOptions['Abyssal Lich'].id,390);
 assert.equal(newRules.by['23352'].classOptions['Abyssal Lich'].name,'Rupture the Flesh');
 // Atomic fail-closed behavior when any input differs, not a partial update.
 const altered=structuredClone(raw);
 altered['visual-v15']=Buffer.from(JSON.stringify({...original['visual-v15'],qaDifferent:true}));
 const rejected=normalized(await patch.load(altered));
 assert.equal(patch.status(),'baseline-changed');
 assert.deepEqual(rejected.tree,original.tree);
 assert.deepEqual(rejected['passive-rules-v19'],origRules);
 assert(!patch.retired(18849));
 // Same known input reproducible again.
 const again=normalized(await patch.load(raw));
 assert.deepEqual(after,again);
 console.log('PASS tree delta',JSON.stringify({base:pr.size,current:nodes.size,added:added.size,real:15,stat:updated.size,renamed:17,edgesAdded:d.edgeAdd.length,edgesRemoved:d.edgeRemove.length,visual:d.visualNodes&&Object.keys(d.visualNodes).length,atomicFallback:true,legacyRetained:true,rulesPreserved:true}));
})().catch(e=>{console.error(e);process.exitCode=1});
