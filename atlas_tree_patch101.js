'use strict';
// Original Atlas migration logic. It works only on the three exact previous
// public snapshots together. It never updates saved builds, source exports or art.
const AtlasPassive101=(()=>{
 const data=atlasTreePatchData101;
 const keys=['tree','visual-v15','passive-rules-v19'];
 const former=new Map(data.statRows.filter(x=>x.former).map(x=>[x.id,x.former]));
 const added=new Set(data.newRows.map(n=>n[0]));
 const legacy=new Set(data.retired);
 const uncertain=new Set(data.sourceOnly);
 let status='pending';
 const official='https://github.com/grindinggear/poe2-skilltree-export/blob/'+data.official+'/data.json';
 const check=(ok,message)=>{if(!ok)throw Error(message)};
 const text=x=>new TextDecoder().decode(x);
 const sha=async bytes=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(x=>x.toString(16).padStart(2,'0')).join('');
 function apply(original){
  const pack=structuredClone(original);
  const tree=pack.tree, visual=pack['visual-v15'], rules=pack['passive-rules-v19'];
  const by=new Map(tree.nodes.map(n=>[n[0],n]));
  check(by.size===5443&&tree.nodes.length===by.size,'Tree base changed');
  for(const row of data.newRows){
   check(!by.has(row[0]),'Duplicate new ID');
   const next=structuredClone(row);tree.nodes.push(next);by.set(next[0],next);
  }
  for(const edit of data.statRows){
   const node=by.get(edit.id);check(node&&!added.has(edit.id),'Missing prior ID');
   if(edit.former)check(node[1]===edit.former,'Prior node name changed');
   node[1]=edit.name;node[2]=edit.stats;
  }
  const adjust=(pair,value)=>{
   const [a,b]=pair, n=by.get(a),m=by.get(b);
   check(n&&m&&a!==b,'Invalid topology ID');
   for(const [row,neighbor] of [[n,b],[m,a]]){
    if(value&&!row[6].includes(neighbor))row[6].push(neighbor);
    if(!value)row[6]=row[6].filter(x=>x!==neighbor);
   }
  };
  for(const edge of data.edgeRemove)adjust(edge,false);
  for(const edge of data.edgeAdd)adjust(edge,true);
  for(const id of legacy){
   const node=by.get(id);check(!!node,'Missing retained legacy ID');
   // A stored 1.0.0 selection must stay readable, but cannot start or end a current route.
   for(const other of [...node[6]])adjust([id,other],false);
   for(const row of tree.nodes)check(!row[6].includes(id),'Legacy edge remains');
  }
  for(const [id,v] of Object.entries(data.visualNodes)){
   const node=by.get(+id);check(!!node,'Unknown visual ID');
   node[4]=v[0];node[5]=v[1];
   for(const i of v.slice(2,4))check(i===-1||Array.isArray(visual.rect[i]),'Unknown existing sprite reference');
   visual.n[id]=[...v];
  }
  for(const id of data.resetIcon){check(by.has(id),'Unknown former icon');by.get(id)[8]=null}
  for(const [edge,center] of Object.entries(data.arcs)){
   if(center)visual.arc[edge]=[...center];else delete visual.arc[edge];
  }
  const options=rules.by['15622'].options;
  check(options.length===data.choiceIds.length&&options.every(x=>data.choiceIds.includes(x.id)),'Choice set changed');
  for(const option of options){
   const pos=option.stats.findIndex(s=>s.endsWith('and no Reservation'));
   check(pos>=0,'Expected previous choice wording missing');
   option.stats[pos]=option.stats[pos].replace(/and no Reservation$/,'and no base Reservation');
  }
  rules.meta={...rules.meta,atlasDelta101:{official:data.official,preview:data.preview}};
  check(tree.nodes.length===5460&&tree.nodes.length===by.size,'Unexpected result size');
  return pack;
 }
 async function load(bytes){
  // Always return a coherent unmodified bundle if the base no longer matches.
  const original=Object.fromEntries(keys.map(k=>[k,JSON.parse(text(bytes[k]))]));
  try{
   const hashes=await Promise.all(keys.map(k=>sha(bytes[k])));
   if(!keys.every((k,i)=>hashes[i]===data.expected[k])){status='baseline-changed';return original}
   const patched=apply(original);status='applied';return patched;
  }catch(error){status='not-applied';return original}
 }
 function note(id,lang){
  if(status!=='applied')return '';
  if(legacy.has(id))return lang('Điểm cũ từ 1.0.0, đã bỏ trong 1.0.1. Giữ ID nếu build đã lưu có nó; không cấp điểm mới và không tự chuyển sang điểm khác.','Removed in 1.0.1. The 1.0.0 ID is preserved in saved builds; no new allocation or automatic replacement.');
  if(uncertain.has(id))return lang('ID từ dữ liệu PoB đã lưu, chưa tìm thấy trong bản xuất GGG 1.0.1. Không tự xóa hoặc coi là điểm GGG đã xác minh.','Existing PoB-derived ID not found in the GGG 1.0.1 export. Retained without claiming official verification.');
  if(former.has(id))return lang('ID giữ nguyên, trước 1.0.1 mang tên '+former.get(id)+'. Kiểm tra lại ý định phân điểm của build cũ.','Same ID, previously '+former.get(id)+' before 1.0.1. Review the intended allocation of older builds.');
  if(added.has(id))return lang('Điểm bổ sung từ bản xuất 1.0.1 của GGG. Một số điểm dùng khung đơn giản khi thiếu đúng sprite có sẵn.','Added from the GGG 1.0.1 export. A plain frame is used where the matching sprite is unavailable.');
  return '';
 }
 function summary(lang){
  return status==='applied'
   ?lang('Cây 1.0 + dữ liệu thay đổi 1.0.1 đã đối chiếu GGG. ID và lộ trình người dùng được giữ riêng; không tự chuyển điểm cũ.','Tree 1.0 + reviewed GGG 1.0.1 delta. Saved IDs and source routes stay separate; no automatic remapping.')
   :lang('Chưa áp dụng dữ liệu chênh lệch 1.0.1 (bản gốc thay đổi hoặc chưa tải). Kiểm tra dữ liệu nguồn.','1.0.1 delta not applied (base changed or not loaded). Check the source snapshot.');
 }
 return Object.freeze({keys:Object.freeze(keys),load,official,summary,note,
  applied:()=>status==='applied',status:()=>status,
  retired:id=>status==='applied'&&legacy.has(id),
  namesVi:Object.freeze({...data.namesVi}),statsVi:Object.freeze({...data.statsVi})});
})();
