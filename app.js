'use strict';
const $=id=>document.getElementById(id), $$=s=>Array.from(document.querySelectorAll(s));
const make=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e};
const set=(id,text)=>$(id).textContent=text;
const append=(el,...children)=>{el.append(...children);return el};
const keep=(s)=>{try{const u=new URL(s);return u.protocol==='https:'&&!u.username&&!u.password?u.href:''}catch{return ''}};
const fmt=x=>x===null||x===undefined?'—':new Intl.NumberFormat('vi-VN',{maximumSignificantDigits:8}).format(x);
const cash=(x,c)=>x==null?'—':new Intl.NumberFormat('vi-VN',{style:'currency',currency:c,maximumFractionDigits:c==='VND'?0:4}).format(x);
const fold=x=>String(x).toLowerCase().replaceAll('đ','d').normalize('NFD').replace(/\p{M}/gu,'');
const match=(q,str)=>fold(q).trim().split(/\s+/).every(t=>fold(str).includes(t));
const date=()=>{const d=new Date(), x=new Date(d.getTime()-d.getTimezoneOffset()*60000);return x.toISOString().slice(0,10)};
const get=(p,q={})=>req(p+(Object.keys(q).length?'?'+new URLSearchParams(q):''));
const post=(p,d)=>req(p,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(d)});
async function req(p,opt){const r=await fetch('/api/'+p,opt),j=await r.json();if(!r.ok)throw Error(j.error||('HTTP '+r.status));return j}
let noteTimer;function say(text){set('toast',text);$('toast').hidden=false;clearTimeout(noteTimer);noteTimer=setTimeout(()=>$('toast').hidden=true,4300)}
function on(id,task,type='click'){const e=$(id);e.addEventListener(type,async ev=>{try{await task(ev)}catch(err){say(err.message)}})}
function btn(label,task,cls){const b=make('button',label,cls);b.type='button';b.onclick=async()=>{try{await task()}catch(err){say(err.message)}};return b}
function link(label,ur){const u=keep(ur);if(!u)return make('span',label);const a=make('a',label);a.href=u;a.target='_blank';a.rel='noopener noreferrer';return a}
function opts(el,values,current){el.replaceChildren(...values.map(x=>Array.isArray(x)?new Option(x[1],x[0]):new Option(x)));if(values.some(x=>(Array.isArray(x)?x[0]:x)===current))el.value=current}
function debounce(fn,ms=200){let t;return (...a)=>{clearTimeout(t);t=setTimeout(()=>Promise.resolve(fn(...a)).catch(e=>say(e.message)),ms)}}
function download(name,text,mime){const u=URL.createObjectURL(new Blob([text],{type:mime})),a=make('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),2000)}
const csv=rows=>'\ufeff'+rows.map(row=>row.map(v=>{let t=String(v??'');if(typeof v==='string'&&/^[\t\r\n =+\-@]/.test(t))t="'"+t;return '"'+t.replaceAll('"','""')+'"'}).join(',')).join('\r\n');
const STAGES=[['Cấp 1–23','Làm quen đòn chủ lực, nâng vũ khí khi tụt sát thương; kiểm tra yêu cầu gem.'],['Cấp 23–46','Cập nhật gem theo lộ trình, giữ đủ Life và kháng trong campaign.'],['Cấp 46–65','Hoàn thiện bộ gem và chuẩn bị trang bị trước khi vào bản đồ.'],['Early Endgame','Ưu tiên kháng, vũ khí và độ ổn định; ghi ngân sách theo slot.'],['Endgame','So sánh biến thể và Weapon Set với hướng dẫn theo đúng patch.']];
const GEAR=['Vũ khí 1','Vũ khí 2 / khiên','Mũ','Giáp','Găng','Giày','Dây chuyền','Nhẫn 1','Nhẫn 2','Thắt lưng','Bình máu','Bình mana','Bộ vũ khí 2 · Tay chính','Bộ vũ khí 2 · Tay phụ','Bao tên','Focus','Jewel 1','Jewel 2','Charm 1','Charm 2','Charm 3','Nhẫn 3','Charm 4','Charm 5','Charm 6','Bộ vũ khí 3 · Tay chính','Bộ vũ khí 3 · Tay phụ'];
const EXTRA_GEAR146=GEAR.slice(21);
const STATS=['Life','Mana','Spirit','Armour','Evasion','Energy Shield','Fire Res','Cold Res','Lightning Res','Chaos Res','DPS ghi tay','STR hiện tại','DEX hiện tại','INT hiện tại','Block','Accuracy','Critical Chance','Movement Speed'];
const SKILLS=Array.from({length:16},(_,i)=>String(i+1));
const SOURCE='https://mobalytics.gg/poe-2/builds/cyclone-duelist-build-leveling-starter';
let meta, dbtree, view, nodeBy=new Map(), adjacent=new Map(), selected=new Set(), current=null, visible=[], vis=new Set(), target=null, path=[], $canvas=$('canvas'),ctx=$canvas.getContext('2d');
let W=640,H=450,s=.04,ox=0,oy=0,frame=0,pointers=new Map(), moved=false;
let build={},notesId=null,catOffset=0,marketOffset=0,catalogToken=0,marketToken=0,detailsRequest=0;
const blank=()=>({title:'Build mới',class:'Duelist',branch:'Master at Arms',nodes:[],passiveOptions:{},weaponNodes:{},level:1,budget:0,gear:{},skills:{},stats:{},note:'',link:''});
const allowed=n=>nodeAllowed19(n)||(printableNodes19(n)&&selected.has(n[0]));
const validView=v=>!!v&&$$('[data-page]').some(el=>el.dataset.page===v);
function go(v,history=true){
 if(!validView(v))v=validView('home')?'home':document.querySelector('[data-page]')?.dataset.page;if(view==='catalog'&&v!=='catalog')closeCatalogPane();view=v;
 $$('[data-page]').forEach(e=>e.hidden=e.dataset.page!==v);
 $$('[data-view]').forEach(e=>e.setAttribute('aria-current',String(e.dataset.view===v)));
 if(history&&location.hash!=='#'+v){location.hash=v;window.scrollTo(0,0)}
 if(v==='home'&&meta)news().catch(e=>say(e.message));
 if((v==='tree'||v==='build')&&dbtree){placeTree(v);renderTree(false);requestAnimationFrame(fit)}
 if(v==='build'&&dbtree){selectBuildPanel(plannerTab);applyBuild();updatePlanner();loadBuilds().catch(e=>say(e.message));refreshImports().catch(e=>say(e.message))}
 if(v==='tier')loadTiers().catch(e=>say(e.message));
 if(v==='catalog')catalog().catch(e=>say(e.message));
 if(v==='market'){market().catch(e=>say(e.message));journal().catch(e=>say(e.message))}
 if(v==='notes')notes().catch(e=>say(e.message));
}
document.getElementById('nav').addEventListener('click',e=>{
 const button=e.target.closest('[data-view]')
 if(button&&validView(button.dataset.view))go(button.dataset.view)
})
new MutationObserver(()=>{
 if(view&&!validView(view))go('home')
}).observe(document.getElementById('main'),{childList:true});
$$('[data-jump]').forEach(e=>e.onclick=()=>go(e.dataset.jump));
const routedPage=()=>window.AtlasReaderLinks?.page(location.hash)??(location.hash.slice(1)||'home');
window.addEventListener('hashchange',()=>{const v=routedPage();if(v!==view)go(v,false)});
function mountFields(id,keys,prefix,list){
 const holder=$(id);
 for(const k of keys){
  const l=make('label',prefix?prefix+k:k),ip=make('input');ip.maxLength=300;ip.dataset.key=k;
  if(list)ip.setAttribute('list',list); if(id==='stats')ip.placeholder='Nhập từ nhân vật';l.append(ip);holder.append(l);
  if(list)ip.addEventListener('input',debounce(()=>suggest(ip,list),210));
 }
}
async function suggest(ip,list){
 const query=ip.value.split('+').at(-1).trim(), token=++detailsRequest;
 if(query.length<2)return;
 const j=await get('search',{kind:list==='gemOptions'?'gem':'item',q:query});if(token!==detailsRequest)return;
 $(list).replaceChildren(...[...new Set(j.items.map(a=>a.name))].slice(0,15).map(a=>new Option(a)));
}
// Conditional slots are source-preserving planner entries, not a guarantee of equip legality.
function canonicalGearSlot146(k){return ({'Ring3':'Nhẫn 3','Ring 3':'Nhẫn 3','Charm4':'Charm 4','Charm5':'Charm 5','Charm6':'Charm 6','Charm1':'Charm 1','Charm2':'Charm 2','Charm3':'Charm 3','Bình 1':'Bình máu','Bình 2':'Bình mana','Weapon3':'Bộ vũ khí 3 · Tay chính','Offhand3':'Bộ vũ khí 3 · Tay phụ'})[k]||k}
function normalizeExtraGear146(v){
 const out={...(v||{})};
 for(const [key,value] of Object.entries(v||{})){
  const slot=canonicalGearSlot146(key);if(slot===key)continue;
  if(out[slot]&&out[slot]!==value){say('Hai tên trùng ô '+slot+' có dữ liệu khác nhau; dùng ô chuẩn, kiểm tra ghi chú nguồn.');continue}
  if(!out[slot])out[slot]=value;delete out[key]
 }
 return out
}
function ringUnlocked146(){return build?.class==='Huntress'&&build?.branch==='Ritualist'&&(selected instanceof Set?selected.has(34785):build.nodes?.includes(34785))}
function thirdWeaponUnlocked158(){return build?.class==='Duelist'&&build?.branch==='Master at Arms'&&(selected instanceof Set?selected.has(50042):build.nodes?.includes(50042))}
function thirdWeaponSlot158(slot){return slot==='Bộ vũ khí 3 · Tay chính'||slot==='Bộ vũ khí 3 · Tay phụ'}
function slotInfo146(slot){
 if(thirdWeaponSlot158(slot))return thirdWeaponUnlocked158()?'Manifold Master đã chọn (+1 bộ vũ khí).':'Ô từ nguồn · Bộ vũ khí 3 cần Manifold Master; không xác nhận đang đeo hợp lệ.';
 if(slot==='Nhẫn 3')return ringUnlocked146()?'Unfurled Finger đã chọn (+1 Ring Slot).':'Giữ dữ liệu nguồn · Cần Unfurled Finger của Ritualist để đeo nhẫn thứ 3.';
 return 'Giữ ô nguồn có điều kiện · POE2 1.0 cho tối đa 6 Charm, nhưng cần đủ ô thực từ trang bị/rune/passive. Không xác nhận đang đeo hợp lệ.'
}
function syncConditionalGear146(values,replace=false){
 const holder=$('gear');if(!holder)return;
 const v=normalizeExtraGear146(values);
 for(const slot of EXTRA_GEAR146){
  let field=[...holder.querySelectorAll('input[data-key]')].find(e=>e.dataset.key===slot);
  const show=Boolean(v[slot])||slot==='Nhẫn 3'&&ringUnlocked146()||thirdWeaponSlot158(slot)&&(thirdWeaponUnlocked158()||EXTRA_GEAR146.some(k=>thirdWeaponSlot158(k)&&Boolean(v[k])));
  if(replace&&field){field.closest('label')?.remove();field=null}
  if(show&&!field){
   mountFields('gear',[slot],'','gearOptions');
   field=[...holder.querySelectorAll('input[data-key]')].find(e=>e.dataset.key===slot);
   if(field){field.value=v[slot]||'';field.closest('label').classList.add('gearConditional146');field.closest('label').title=slotInfo146(slot)}
  }else if(!show&&field&&!field.value.trim())field.closest('label')?.remove();
  else if(field)field.closest('label').title=slotInfo146(slot)
 }
}
function savedFields(id){return Object.fromEntries([...$(id).querySelectorAll('input')].map(e=>[e.dataset.key,e.value.trim()]).filter(a=>a[1]))}
function writeFields(id,v){
 if(id==='gear'){
  v=normalizeExtraGear146(v);syncConditionalGear146(v,true);
  for(const field of $('gear').querySelectorAll('input[data-key^="Jewel #"]'))field.closest('label').remove()
  const sockets=new Set([...(build.nodes||[]),...Object.values(build.weaponNodes||{}).flat()].filter(n=>nodeBy.get(n)?.[3]==='Jewel').map(n=>'Jewel #'+n))
  for(const slot of Object.keys(v||{}))if(/^Jewel #[0-9]+$/.test(slot))sockets.add(slot)
  mountFields('gear',sockets,'','gearOptions')
 }
 for(const i of $(id).querySelectorAll('input'))i.value=v?.[i.dataset.key]||''}
function gather(){
 build={...build,title:$('buildTitle').value||'Build mới',level:Number($('level').value)||1,budget:Number($('budget').value)||0,gear:savedFields('gear'),skills:savedFields('skills'),stats:savedFields('stats'),note:$('buildNote').value,link:$('buildLink').value,nodes:[...selected]};return collectPhase16()
}
function summary(){
 const data=dbtree?.classes[build.class];if(!data)return;
 drawProfile(data);
 const main=[...selected].filter(k=>printableNodes19(nodeBy.get(k))&&cost19(nodeBy.get(k)));const n=main.filter(k=>branch19(nodeBy.get(k))==null).length, a=main.length-n;
 set('buildSummary',build.class+' · '+(build.branch||'Chưa chọn nhánh')+' | STR '+data[2]+' · DEX '+data[3]+' · INT '+data[4]+' | '+n+' điểm chung, '+a+' điểm nhánh');
}
function applyBuild(){
 $('buildTitle').value=build.title;$('level').value=build.level;$('budget').value=build.budget||'';$('buildLink').value=build.link||'';$('buildNote').value=build.note||'';
 writeFields('gear',build.gear);writeFields('skills',build.skills);writeFields('stats',build.stats);summary();updatePlanner();drawPhase16();
}
function switchBuild(next){
 build=next;setupPhase16(build);selected=new Set(next.nodes||[]);opts($('klass'),Object.keys(dbtree.classes),build.class);syncBranch();$('treeScope').value='common';target=null;current=null;applyBuild();if(treeShown())renderTree(true)
}
function syncBranch(){
 opts($('asc'),[['','Chưa chọn'],...dbtree.classes[build.class][1]],build.branch);build.branch=$('asc').value;
 $('treeScope').options[1].disabled=!build.branch;
 if(!build.branch)$('treeScope').value='common';
}
async function loadBuilds(){
 const j=await get('builds');
 opts($('savedBuild'),[['','Chọn để mở'],...j.map(b=>[String(b.id),b.title+' · '+b.class])],build.id?String(build.id):'');
 $('savedBuild').onchange=()=>{const b=j.find(x=>String(x.id)===$('savedBuild').value);if(b){switchBuild(b);say('Đã mở '+b.title)}};
}
async function saveBuild(){const b=await post('builds',gather());build.id=b.id;summary();await loadBuilds();say('Đã lưu build trên trình duyệt')}
on('saveBuild',saveBuild);on('treeSave',saveBuild);
on('newBuild',()=>{switchBuild(blank());$('savedBuild').value='';say('Build mới chưa lưu')});
on('starter',()=>{const b=blank();b.title='Cyclone / Charged Slash · Duelist';b.skills={1:'Cyclone',2:'Charged Slash',3:'Herald of Blood',4:'Parry'};b.link=SOURCE;b.note='Mẫu ghi nhớ dựa vào guide Ronarray 1.0; không phải bản sao. Chọn điểm và trang bị theo mốc build hiện tại.';seedCyclone16(b);switchBuild(b);go('build')});
on('exportBuild',()=>download('poe2-build.json',JSON.stringify({...gather(),atlasBackupVersion:1},null,2),'application/json'));
function currentPassiveRows164(){
 const phase=active16(),rows=[['Class','Nhánh','ID','Passive','Loại','Chỉ số','Mốc','ID mốc','Phạm vi']];
 // Export actual memberships even when a node is shared by two weapon sets.
 // An equipment variant alone does not allocate passives.
 for(const [scope,ids] of [['common',selected],...['1','2','3'].map(k=>['set'+k,build.weaponNodes?.[k]||[]])]){
  for(const id of new Set(ids)){
   const n=nodeBy.get(id);
   rows.push([build.class,n?(branch19(n)||'Cây chung'):'',id,n?nodeName19(n):'',n?n[3]:'',n?nodeStats19(n):'',phase?.label||'',phase?.id||'',scope]);
  }
 }
 return rows;
}
on('exportNodes',()=>{
 // csv() protects ordinary formula prefixes. Also handle non-ASCII leading whitespace.
 const rows=currentPassiveRows164().map(r=>r.map(v=>typeof v==='string'&&!/^[\t\r\n =+\-@]/.test(v)&&/^[\s\u0000-\u001f\ufeff]+[=+\-@]/u.test(v)?"'"+v:v));
 download('poe2-passive.csv',csv(rows),'text/csv;charset=utf-8');
});
on('klass',()=>{build.class=$('klass').value;build.branch='';selected=new Set([...selected].filter(k=>branch19(nodeBy.get(k))==null));syncBranch();$('treeScope').value='common';target=null;current=null;renderTree(true)},'change');
on('asc',()=>{build.branch=$('asc').value;selected=new Set([...selected].filter(k=>[null,build.branch].includes(branch19(nodeBy.get(k)))));syncBranch();$('treeScope').value='common';target=null;current=null;renderTree(true)},'change');
on('treeScope',()=>{target=null;current=null;renderTree(true)},'change');
on('quest14',()=>rewards19(),'change');
on('passiveWeapon19',()=>{weaponScope19=$('passiveWeapon19').value;target=null;path=[];showNode();showNodes();schedule()},'change');
on('nodeQ',debounce(()=>showNodes(),90),'input');
on('passiveBack',()=>$('nodeQ').focus());
// The existing result button still owns map centring and preview; never spend points here.
on('nodeList',ev=>{
 if(!$('passiveHits').hidden&&ev.target.closest('button[data-passive-id]')){
  const info=$('nodeInfo');info.focus({preventScroll:true});info.scrollIntoView({block:'nearest'});
 }
});
function scoped(){return false}
function rootNode(branch=null){
 return branch?dbtree.nodes.find(n=>n[3]==='Ascendancy'&&branch19(n)===branch)?.[0]:dbtree.classes[build.class]?.[0];
}
function renderTree(reset){
 visible=dbtree.nodes.filter(showVisible19);vis=new Set(visible.map(n=>n[0]));layout13();$('fitBranch').disabled=!mapBranch13;
 if(!vis.has(current))current=($('treeScope').value==='branch'?rootNode(build.branch):rootNode())??visible[0]?.[0]??null;
 target=null;path=[];showNode();showNodes();summary();rewards19();
 if(reset)fit();else schedule();
}
function treeSummary75(detail=false){
 const side=document.querySelector('.treeinfo')
 if(!side||!window.AtlasI18n&&typeof AtlasI18n==='undefined')return
 const t=(a,b)=>AtlasI18n.text(a,b)
 let tabs=$('treeTabs75'),summary=$('treeSummary75')
 if(!tabs){
  tabs=make('div',null,'tabs75');tabs.id='treeTabs75'
  summary=make('div');summary.id='treeSummary75'
  tabs.dataset.l10nIgnore='';summary.dataset.l10nIgnore=''
  side.prepend(tabs,summary)
  tabs.append(btn('',()=>{side.classList.add('totals75');treeSummary75();side.scrollTop=0}),btn('',()=>{treeSummary75(true);side.scrollTop=0}))
 }
 if(detail)side.classList.remove('totals75')
 const active=side.classList.contains('totals75')
 tabs.children[0].textContent=t('Tổng','Summary')
 tabs.children[1].textContent=t('Chi tiết','Details')
 tabs.children[0].setAttribute('aria-pressed',String(active))
 tabs.children[1].setAttribute('aria-pressed',String(!active))
 summary.hidden=!active
 if(!active)return
 const ids=new Set([...selected,...Object.values(build.weaponNodes||{}).flat()])
 const stat=(name,value)=>{const row=make('div',null,'stat75');row.append(make('span',name),make('strong',String(value)));summary.append(row)}
 summary.replaceChildren()
 stat(t('Tổng nút đã chọn','Distinct nodes'),ids.size)
 const asc75=[...selected].filter(id=>branch19(nodeBy.get(id))).length
 stat(t('Điểm chung','Shared'),selected.size-asc75)
 stat(t('Chuyên chức','Ascendancy'),asc75)
 for(const [k,v] of Object.entries(build.weaponNodes||{}))if(v.length)stat(t('Bộ vũ khí ','Weapon set ')+k,new Set(v).size)
 const kinds=new Map()
 for(const id of ids){
  const n=nodeBy.get(id)
  if(!n)continue
  if(!kinds.has(n[3]))kinds.set(n[3],[])
  kinds.get(n[3]).push(n)
 }
 const labels={Small:'Nút nhỏ',Notable:'Nút lớn',Keystone:'Nút then chốt',Jewel:'Ô ngọc',Attribute:'Thuộc tính',Ascendancy:'Chuyên chức'}
 for(const [kind,nodes] of kinds){
  const group=make('details')
  group.append(make('summary',t(labels[kind]||kind,kind)+' · '+nodes.length))
  group.ontoggle=()=>{
   if(group.open&&group.children.length===1)for(const n of nodes)group.append(passiveButton25(n))
  }
  summary.append(group)
 }
 if(!ids.size)summary.append(make('p',t('Chọn điểm trên cây để xem thống kê.','Allocate nodes to see a breakdown.')))
}

function counts(){
 treeSummary75()
 refreshPhaseCount16();treeWeapon19();
 const c=dbtree.classes[build.class];const count=[...selected].filter(x=>vis.has(x)&&cost19(nodeBy.get(x))).length;
 set('treeStats','STR '+c[2]+' · DEX '+c[3]+' · INT '+c[4]+' · '+count+' đã chọn ở vùng đang xem · '+selected.size+' tổng'+(build.budget?' / '+build.budget+' mục tiêu':''));
}
function routeTo(id){return route19(id)}
function allocate16(node,remove=false){allocateOne19(node,remove)}
let tap16=null;
function canvasClick16(n,a,e){
 const prev=tap16,stamp=performance.now(),touch=e.pointerType==='touch',scope=[view,build.class,build.branch,build.activePhase,$('treeScope').value].join('|');
 tap16={id:n[0],x:a.x,y:a.y,stamp,scope,kind:e.pointerType};
 focus(n,false);
 if(!prev||prev.id!==n[0]||prev.scope!==scope||prev.kind!==e.pointerType||stamp-prev.stamp>(touch?425:500)||Math.hypot(a.x-prev.x,a.y-prev.y)>(touch?18:8))return;
 tap16=null;if(allowed(n)&&!routePicked19(n[0])){allocate16(n);if(routePicked19(n[0]))say('Đã chọn '+nodeName19(n)+'.');}
}
function showNode(){
 counts();const base=$('nodeInfo');base.replaceChildren();
 const n=nodeBy.get(current);
 markPassiveHit();
 $('nodePeek').hidden=!allowed(n);if(allowed(n))set('nodePeek',AtlasI18n.text('Xem','View')+' '+passiveTitle25(n)+' ↓');if(n)lead15(base,n);
 if(!n){const heading=make('h2','Chưa có dữ liệu nhánh');heading.id='passiveDetailTitle';append(base,heading,make('p','Bản snapshot không có node riêng cho nhánh này. Bạn vẫn có thể dùng cây chung.'));return}
 append(base,make('span',(branch19(n)||'Cây chung')+' · #'+n[0],'chip'),make('h2',passiveTitle25(n)),passiveInfo25(n,true));
 if(n[3]==='Jewel')window.atlasJewel100?.(base,n[0],build,selected.has(n[0])||weaponsActive19(n[0]).length>0);
 base.querySelector('h2').id='passiveDetailTitle';
 const alt=classAlt19(n);if(alt?.name)base.append(make('p','Hiệu ứng '+(branch19(n)||build.class)+' · #'+alt.id+' (giữ ID gốc trên cây).','sub'));
 const g=gateBy19(n);if(g)base.append(make('p',g,'sub'));
 if(rule19(n).isFreeAllocate)base.append(make('p','Không tốn điểm thụ động theo nguồn PoB.','sub'));
 addChoices19(base,n,(selected.has(n[0])||weaponsActive19(n[0]).length>0)&&!g);
 if(!allowed(n))return;
 if(weaponScope19!=='0'&&(branch19(n)||selected.has(n[0])&&!weaponHas19(weaponScope19,n[0]))){base.append(make('p',branch19(n)?'Điểm chuyển chức dùng chế độ Chung / chuyển chức.':'Điểm chung đã áp dụng cho tất cả bộ vũ khí.','sub'));return;}
 const picked=weaponScope19==='0'?selected.has(n[0]):weaponHas19(weaponScope19,n[0]);
 append(base,append(make('div',null,'actions'),btn(picked?'Bỏ chọn':'＋ Chọn điểm',()=>allocate16(n,picked),'primary'),btn('Gợi ý đường',()=>{target=n[0];path=routeTo(target);showNode();schedule()})));
 if(target===n[0]){
  const plan=path.filter(k=>allowed(nodeBy.get(k))&&!routePicked19(k));
  append(base,make('p',path.length?'Tuyến gợi ý: '+plan.reduce((t,k)=>t+cost19(nodeBy.get(k)),0)+' điểm mới. Kiểm tra ngân sách trong game.':'Không tìm được đường liên tục từ điểm đầu.'));
  if(plan.length)append(base,btn('Chọn thêm '+plan.length+' điểm',()=>{allocatePath19(plan);const end=current;refreshTree19();current=end;showNode()}))
 }
}
function focus(n,move){
 treeSummary75(true)
 current=n[0];target=null;path=[];
 if(move){const p=pos13(n);s=Math.max(s,W<600?.28:.34);ox=W/2-s*p[0];oy=H/2-s*p[1]}
 showNode();schedule()
}
function markPassiveHit(){
 for(const b of $('passiveHits').querySelectorAll('button[data-passive-id]')){
  if(String(current)===b.dataset.passiveId)b.setAttribute('aria-current','true');
  else b.removeAttribute('aria-current');
 }
}
function showNodes(){
 const q=$('nodeQ').value.trim();const root=nodeBy.get(current);
 let a=visible.filter(printableNodes19);
 if(q){
  const exact=/^#(\d+)$/.exec(q),terms=fold(q).split(/\s+/);
  a=exact?a.filter(n=>String(n[0])===exact[1]):a.filter(n=>passiveMatch25(n,terms));
  if(!exact&&/^\d+$/.test(q)){const i=a.findIndex(n=>String(n[0])===q);if(i>0)a.unshift(a.splice(i,1)[0]);}
 }
 else if(root){const p=pos13(root),dist=n=>{const q=pos13(n);return (q[0]-p[0])**2+(q[1]-p[1])**2};a.sort((x,y)=>dist(x)-dist(y))}
 const hits=$('passiveHits'),list=$('nodeList'),home=q?hits:$('nodeInfo').parentElement;
 if(list.parentElement!==home)home.append($('nodeListTitle'),list);
 hits.hidden=!q;$('passiveBack').hidden=!q;
 set('nodeListTitle',q?a.length+' '+AtlasI18n.text('điểm khớp · hiện tối đa 32','matches · showing up to 32'):AtlasI18n.text('Điểm gần mục đang xem','Nearby passives'));
 list.replaceChildren(...a.slice(0,q?32:12).map(passiveButton25));
 if(q){list.scrollTop=0;markPassiveHit();}
}
function fit(mode){camera15(mode)}
let lastW=0,lastH=0;
new ResizeObserver(()=>{
 const r=$canvas.getBoundingClientRect();if(!treeShown()||!r.width||!r.height)return;
 if(Math.abs(r.width-lastW)<=1&&Math.abs(r.height-lastH)<=1)return;
 const wasReady=!!lastW&&!!lastH;lastW=r.width;lastH=r.height;
 if(!wasReady||!$canvas.dataset.camera){fit();return;}
 const cx=(W/2-ox)/s,cy=(H/2-oy)/s,ratio=Math.min(r.width,r.height)/Math.min(W,H);
 W=r.width;H=r.height;s*=ratio;ox=W/2-cx*s;oy=H/2-cy*s;
 const px=Math.min(devicePixelRatio||1,2);$canvas.width=Math.round(W*px);$canvas.height=Math.round(H*px);ctx.setTransform(px,0,0,px,0,0);schedule();
}).observe($canvas);
function schedule(){if(!frame&&treeShown())frame=requestAnimationFrame(draw)}
function radius(n){return radius15(n)}
function draw(){draw15()}
function zoom(f,x=W/2,y=H/2){
 const z=Math.max(.0001,Math.min(6,s*f)),a=z/s;ox=x-(x-ox)*a;oy=y-(y-oy)*a;s=z;schedule()
}
const relative=e=>{const r=$canvas.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top}};
function dist(a,b){return Math.hypot(a.x-b.x,a.y-b.y)}
$canvas.addEventListener('wheel',e=>{e.preventDefault();tap16=null;const a=relative(e);zoom(Math.exp(-e.deltaY*.0015),a.x,a.y)},{passive:false});
$canvas.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button!==0)return;const a=relative(e);if(!pointers.size)moved=false;else{moved=true;tap16=null;}pointers.set(e.pointerId,{...a,start:a});$canvas.setPointerCapture(e.pointerId)});
$canvas.addEventListener('pointermove',e=>{
 const old=pointers.get(e.pointerId);if(!old)return;const a=relative(e);
 if(dist(a,old.start)>5){moved=true;tap16=null;}
 const other=[...pointers.entries()].find(([id])=>id!==e.pointerId)?.[1];
 if(other){const u={x:(a.x+other.x)/2,y:(a.y+other.y)/2};ox+=(a.x-old.x)/2;oy+=(a.y-old.y)/2;zoom(dist(a,other)/Math.max(1,dist(old,other)),u.x,u.y)}
 else if(moved){ox+=a.x-old.x;oy+=a.y-old.y;schedule()}
 pointers.set(e.pointerId,{...a,start:old.start})
});
$canvas.addEventListener('pointerup',e=>{
 if(!pointers.has(e.pointerId))return;const a=relative(e);
 if(!moved&&pointers.size===1){const found=hit15(a,e.pointerType==='touch');if(found)canvasClick16(found,a,e);else tap16=null}else tap16=null;
 pointers.delete(e.pointerId)
});
$canvas.addEventListener('pointercancel',()=>{tap16=null});
for(const evt of ['pointercancel','lostpointercapture'])$canvas.addEventListener(evt,e=>pointers.delete(e.pointerId));
on('nodePeek',()=>$('nodeInfo').scrollIntoView({behavior:'smooth',block:'start'}));on('fit',()=>fit('all'));on('fitClass',()=>fit('class'));on('fitBranch',()=>fit('branch'));on('zoomIn',()=>zoom(1.45));on('zoomOut',()=>zoom(1/1.45));
function pagebar(id,off,total,n,call){
 $(id).replaceChildren();if(total<=n)return;
 const prev=btn('‹ Trước',()=>call(Math.max(0,off-n))),next=btn('Sau ›',()=>call(off+n));
 prev.disabled=off===0;next.disabled=off+n>=total;append($(id),prev,make('span',fmt(off+1)+'–'+fmt(Math.min(total,off+n))+' / '+fmt(total),'sub'),next)
}
function drawTable(head,rows){
 let t=make('table'),thead=make('thead'),tr=make('tr'),body=make('tbody');
 for(const h of head){const c=make('th',h);c.scope='col';tr.append(c)}thead.append(tr);t.append(thead,body);
 for(const row of rows){const tr=make('tr');for(const x of row){const td=make('td');if(x instanceof Node)td.append(x);else td.textContent=x??'';tr.append(td)}body.append(tr)}
 return t
}
async function catalog(){
 const t=++catalogToken, kind=$('kind').value, group=$('group').value;
 $('searchLabel').hidden=kind==='raw'; const out=$('catalogRes');
 if(kind==='raw'){
  const j=await get('catalog',{sheet:group||'Nguon',offset:catOffset});if(t!==catalogToken)return;
  const cur=j.sheets.includes(group)?group:'Nguon';opts($('group'),j.sheets,cur);
  let cols=[...new Set(j.rows.flatMap(r=>Object.keys(r.vals)))].sort((a,b)=>a.length-b.length||a.localeCompare(b));
  const panel=make('div',null,'panel tablewrap');panel.append(drawTable(['Dòng',...cols],j.rows.map(r=>[r.r,...cols.map(c=>r.vals[c]||'')])));out.replaceChildren(panel);
  pagebar('catalogPager',catOffset,j.total,60,x=>{catOffset=x;catalog().catch(e=>say(e.message))});return
 }
 const j=await get('search',{catalogOnly:1,kind,group,q:$('lookupQ').value,offset:catOffset});if(t!==catalogToken)return;
 opts($('group'),[['','Mọi nhóm'],...j.groups.map(x=>x.grp)],group);
 out.replaceChildren(make('p',fmt(j.total)+' kết quả trong bản chụp','sub'));
 for(const a of j.items){
  const art=append(make('article',null,'panel'),make('span',a.grp,'chip'),make('h3',a.name),make('p',a.details||'Không có thêm mô tả trong nguồn này.'));
  if(typeof mountCatalogGearImage16==='function')mountCatalogGearImage16(art,a);
  const actions=make('div',null,'actions');actions.append(btn('Xem chi tiết '+a.name,()=>showCatalogDetail(a.id)));if(a.kind==='item')actions.append(btn('Xem giá Divine',()=>{$('marketQ').value=a.name;$('marketGroup').replaceChildren();marketOffset=0;go('market')}));
  if(a.grp==='Skill')actions.append(btn('Dùng làm skill 1',()=>{build.skills={...build.skills,1:a.name};applyBuild();go('build');say('Đã điền skill 1; nhớ lưu build.')}));
  art.addEventListener('click',e=>{if(!e.target.closest('button,a'))showCatalogDetail(a.id)});art.append(actions);out.append(art)
 }
 pagebar('catalogPager',catOffset,j.total,60,x=>{catOffset=x;catalog().catch(e=>say(e.message))});
}
on('kind',()=>{catOffset=0;$('group').replaceChildren();return catalog()},'change');on('group',()=>{catOffset=0;return catalog()},'change');lookupQ.addEventListener('input',closeCatalogPane);on('lookupQ',debounce(()=>{catOffset=0;return catalog()}),'input');
function acquisition42(name,group){
 const rows=[]
 const put=(v,e,a,b)=>rows.push([v,e,a,b])
 const random=(a,b)=>put('Rơi ngẫu nhiên','Random drop',a,b)
 const farm=(a,b)=>put('Cách kiếm','How to obtain',a,b)
 const jew=name.match(/^(Lesser|Greater|Perfect) Jeweller's Orb$/)
 if(jew){
  const tier=jew[1],lv={Lesser:25,Greater:45,Perfect:65}[tier]
  if(tier==='Lesser'){
   put('Hồi 3 · Một lần mỗi nhân vật','Act 3 · Once per character','Vào Sandswept Marsh, tìm dấu Orok Campfire. Hạ Garkam và Ranbu, the Pale Shaman. Mở giỏ Basket cạnh đống lửa để lấy Orb.','In Sandswept Marsh, locate Orok Campfire. Defeat Garkam and Ranbu, the Pale Shaman, then open the Basket beside the fire.')
  }
  random('Cấp rơi '+lv+'. '+(lv===25?'Nếu đã mở giỏ, hãy tiếp tục hạ quái ở khu vực cấp 25 trở lên.':lv===45?'Hạ quái ở các khu vực cuối cốt truyện cấp 45 trở lên hoặc chạy bản đồ.':'Chạy bản đồ Atlas cấp khu vực 65 trở lên. Đây là loại hiếm, không bảo đảm rơi sau mỗi bản đồ.'),'Drop level '+lv+'. '+(lv===25?'After collecting the basket, kill monsters in level 25+ areas.':lv===45?'Clear level 45+ campaign areas or maps.':'Clear Atlas maps in level 65+ areas. This rare drop is not guaranteed per map.'))
  put('Mục tiêu','Target','Đặt số ô hỗ trợ thành '+({25:3,45:4,65:5}[lv])+'. Không cần dùng lần lượt các bậc thấp hơn.','Sets support sockets to '+({25:3,45:4,65:5}[lv])+'. Lower tiers are not required first.')
 }else if(name==="Artificer's Orb"||name==="Artificer's Shard"){
  farm('Nhặt vũ khí hoặc giáp có ô gắn Rune, đưa vào Salvage Bench để tháo dỡ. Gom 10 Artificer’s Shard thành 1 Orb. Trang bị sẽ bị tiêu hủy.','Salvage unwanted socketed weapons or armour at the Salvage Bench. Ten Artificer’s Shards form an orb. Salvaging destroys the gear.')
 }else if(['Orb of Transmutation','Regal Orb','Orb of Chance','Transmutation Shard','Regal Shard','Chance Shard'].includes(name)){
  const [v,e,k]=name.includes('Regal')?['hiếm (vàng)','rare','Regal']:name.includes('Chance')?['độc nhất (cam)','unique','Chance']:['phép (xanh)','magic','Transmutation']
  farm('Đến Una ở trại hồi 1, chọn Disenchant và đưa món '+v+' không cần giữ. Kiểm tra phần nhận trước khi xác nhận vì món sẽ mất. Gom 10 '+k+' Shard để tạo 1 Orb.','Visit Una in the act 1 camp and disenchant unwanted '+e+' equipment. Check the preview first because the item is consumed. Collect 10 '+k+' Shards for one orb.')
 }else if(name==='Fracturing Orb'){
  farm('Ở Atlas, kiểm tra điểm Hidden Scars. Khi đã phân điểm, tìm quái Cleansed trong khu vực cấp 75 trở lên. Ưu tiên The Immured Fury nếu gặp.','On the Atlas, check Hidden Scars. With the node allocated, hunt Cleansed monsters in level 75+ areas. Prioritise The Immured Fury if encountered.')
 }else if(name==='Breach Splinter'||name==='Breachstone'){
  farm(name==='Breachstone'?'Săn trùm Breach. Đá có thể rơi khi hạ trùm, không phải phần thưởng cố định.':'Mở Breach trên bản đồ, hạ quái trong vùng đang mở và nhặt các mảnh rơi ra.',name==='Breachstone'?'Defeat Breach bosses for a chance at a stone.':'Open a Breach in a map, clear monsters in the expanding area and collect dropped splinters.')
 }else if(name.startsWith('Simulacrum')){
  farm('Tìm bản đồ có Delirium, đi qua gương và tiếp tục hạ quái trong sương. Thu thập 300 Simulacrum Splinter để ghép Simulacrum.','Enter the mirror in a Delirium map and kill enemies in the fog. Collect 300 Simulacrum Splinters to form a Simulacrum.')
 }else if(/^(Cowardly|Deadly|Victorious) Fate$/.test(name)){
  farm('Hoàn thành Trial of Chaos đủ 10 vòng. Hạ trùm cuối thử thách để nhận mảnh Fate tương ứng. Kiểm tra tên vì có ba mảnh khác nhau.','Complete a ten-round Trial of Chaos. The final trial boss determines the Fate fragment. Check which of the three you received.')
 }else if(/^(Chaos Orb|Exalted Orb|Divine Orb|Orb of Alchemy|Orb of Augmentation|Vaal Orb|Orb of Annulment)$/.test(name)){
  random('Hạ quái và mở rương khi đi cốt truyện hoặc chạy Atlas. Ưu tiên bản đồ đông quái mà bạn dọn nhanh. Không có số lần chạy bảo đảm nhận được món này.','Kill enemies and open chests during progression or mapping. Choose dense maps you can clear efficiently. No fixed number of runs guarantees a drop.')
 }else if(/^(Greater|Perfect) (Regal Orb|Chaos Orb|Exalted Orb|Orb of Transmutation|Orb of Augmentation)$/.test(name)){
  random('Ưu tiên chạy bản đồ Atlas cấp cao. Kiểm tra đúng tiền tố '+name.split(' ')[0]+'. Cấp dòng tối thiểu trên thẻ là điều kiện của dòng được tạo, không phải cấp khu vực rơi.','Prioritise high-level Atlas maps and check the '+name.split(' ')[0]+' prefix. Minimum modifier level describes the crafted modifier, not the drop area.')
 }else if(group==='Essence'||group==='Essences'){
  farm('Tìm quái bị nhốt trong tinh thể Essence trên bản đồ. Xem tên Essence, phá tinh thể rồi hạ quái được giải phóng. Một số biến thể cần cơ chế nâng cấp riêng.','Find a trapped Essence monster in a map. Inspect the essence, break the crystal and kill the freed monster. Special variants can require additional steps.')
 }else if(group==='Ritual'&&name.startsWith('Omen')){
  farm('Hoàn thành các bàn thờ Ritual trên bản đồ. Mở bảng phần thưởng và dùng Tribute để đổi nếu thấy đúng Omen.','Complete Ritual altars in maps. Check the rewards and spend Tribute if this Omen appears.')
 }else if(group==='SoulCores'||name.startsWith('Soul Core of ')){
  farm('Kiểm tra phần thưởng Trial of Chaos trước khi tiếp tục từng vòng. Soul Core cụ thể phụ thuộc phần thưởng xuất hiện.','Inspect the Trial of Chaos rewards between rounds. The specific Soul Core offered varies.')
 }else if(group==='Abyss'||/ (Jawbone|Rib|Collarbone|Cranium)$/.test(name)){
  put('Nguồn theo nhóm','Category source','Tìm Abyss trên bản đồ, đi theo khe nứt, diệt các đợt quái và kiểm tra phần thưởng cuối khe. Chưa xác nhận nguồn riêng của biến thể này.','Follow Abyss cracks, clear the waves and inspect the final rewards. The exact source of this variant has not been confirmed.')
 }
 if(jew||group==='Orb'||group==='Currency'||group==='Essence'||group==='Essences'){
  put('Trao đổi','Exchange','Nếu chơi giải cho phép giao dịch, tìm tên “'+name+'” ở ô I Want trong Currency Exchange. Kiểm tra tỷ lệ và phí vàng trước khi đặt lệnh.','In trade leagues, search for “'+name+'” under I Want in Currency Exchange. Review the ratio and gold fee before placing an order.')
 }
 if(!rows.length)put('Chưa xác minh nguồn rơi','Drop location unverified','Tra tên “'+name+'” trên trang giao dịch PoE 2 nếu giải cho phép. Kiểm tra đúng loại và phiên bản trước khi mua.','Search for “'+name+'” on PoE 2 Trade if your league permits trading. Verify the base and variant before buying.')
 return rows
}

function marketItem41(a,fx,league){
 const info=a.info||{},t=(v,e)=>AtlasI18n.text(v,e)
 const art=()=>{
  const frame=make('span',null,'marketArt41')
  if(info.art){
   const img=make('img');img.alt='';img.src=info.art;img.loading='lazy'
   img.onerror=()=>frame.replaceChildren(make('span','◇'))
   frame.append(img)
  }else frame.textContent='◇'
  return frame
 }
 const [name,...base]=a.name.split(' · ')
 const launch=btn('',()=>{
  const d=make('dialog',null,'marketDialog41')
  d.setAttribute('aria-labelledby','marketTitle41')
  const close=btn('×',()=>d.close(),'close41')
  close.setAttribute('aria-label',t('Đóng','Close'))
  const title=make('h2',name);title.id='marketTitle41'
  const sub=append(make('div'),make('small',a.grp+' · '+league),title)
  if(base.length)sub.append(make('div',base.join(' · ')))
  if(info.level)sub.append(make('small',t('Cấp yêu cầu','Required level')+' '+info.level))
  d.append(close,append(make('div',null,'head41'),art(),sub))
  const data=make('div',null,'metrics41')
  for(const [k,v] of [[t('Divine mỗi món','Divine per item'),fmt(a.divine)],[a.mode==='Trao đổi'?t('Khối lượng','Volume'):t('Tin rao','Listings'),fmt(a.depth)]]){
   data.append(append(make('div'),make('small',k),make('strong',v)))
  }
  d.append(data)
  const qty=make('input');qty.type='number';qty.min=1;qty.step=1;qty.value=1;qty.max=1000000
  const total=make('output')
  qty.oninput=()=>{
   const n=qty.valueAsNumber
   if(!qty.validity.valid||!Number.isInteger(n)||a.divine==null){total.textContent='—';return}
   const div=n*a.divine,usd=div*fx.usd_divine
   total.textContent=fmt(div)+' Divine'+(fx.usd_divine?' · '+t('Giả định','Estimate')+' '+cash(usd,'USD')+(fx.usd_vnd?' · '+cash(usd*fx.usd_vnd,'VND'):''):'')
  }
  qty.oninput()
  d.append(append(make('div',null,'calc41'),append(make('label',t('Số lượng','Quantity')),qty),total))
  const stats=make('div',null,'stats41')
  for(const [bond,vi,en,v,e] of info.lines||[]){
   const line=make('div')
   if(bond)line.append(make('small',t('Khi có liên kết','Bonded')))
   if(vi||en)line.append(make('b',t(vi,en)))
   line.append(make('div',t(v,e)));stats.append(line)
  }
  for(const mod of info.mods||[]){
   const en=mod.replace(/\[([^\]]+)\]/g,(_,x)=>x.split('|').pop())
   const vi=passiveStats25[en]||translatedModifier17(en)
   stats.append(make('div',vi?t(vi,en):en))
  }
  if(stats.childElementCount)d.append(make('h3',t('Công dụng và chỉ số tham khảo','Uses and reference stats')),stats)
  else {
   const tips={
    LineageSupportGems:['Ngọc hỗ trợ dòng dõi. Kiểm tra kỹ năng tương thích trước khi mua.','Lineage support gem. Check compatibility with the target skill before buying.'],
    PrecursorTablets:['Dùng cho bản đồ Atlas. Đối chiếu loại cơ chế và độ hiếm khi so giá.','For Atlas mapping. Compare the same mechanic and rarity.'],
    Ritual:['Vật phẩm Ritual. Kiểm tra điều kiện kích hoạt của từng Omen trước khi chế đồ.','Ritual item. Check each Omen’s trigger before crafting.'],
    Abyss:['Vật phẩm Abyss. Kiểm tra yêu cầu và hiệu ứng cụ thể trên món được rao.','Abyss item. Check requirements and effects on the listed item.'],
    Fragments:['Kiểm tra bộ mảnh và nơi sử dụng trước khi mua.','Check the required fragment set and encounter before buying.']
   }
   if(tips[a.grp])d.append(make('b',t('Thông tin chung của nhóm','Category information')),make('p',t(...tips[a.grp])))
   d.append(make('p',t('Chưa có mô tả riêng cho món này.','No item description available.')))
  }
  const obtain=make('section',null,'obtain42')
  obtain.append(make('h3',t('Kiếm ở đâu và bằng cách nào','Where and how to obtain')))
  for(const [v,e,a1,b1] of acquisition42(a.name,a.grp)){
   const row=make('div')
   row.append(make('b',t(v,e)))
   if(AtlasI18n.language!=='en')row.append(make('p',a1))
   if(AtlasI18n.language!=='vi')row.append(make('p',b1))
   obtain.append(row)
  }
  d.append(obtain)
  d.append(make('small',t('Dữ liệu giá','Price snapshot')+' · '+new Date(a.captured).toLocaleString('vi-VN')+' · '+a.mode),link(t('Nguồn giá ↗','Price source ↗'),a.source))
  d.addEventListener('close',()=>d.remove(),{once:true})
  d.onclick=e=>{if(e.target===d&&!d.matches(':hover'))d.close()}
  document.body.append(d);d.showModal()
 },'marketBtn41')
 launch.dataset.l10nIgnore=''
 const text=append(make('span'),make('b',name))
 if(base.length)text.append(make('small',base.join(' · ')))
 launch.append(art(),text,make('span','›'))
 return launch
}

async function market(background=false){
 const t=++marketToken, league=$('league').value, group=$('marketGroup').value;
 const j=await get('market',{league,group,q:$('marketQ').value,offset:marketOffset});if(t!==marketToken)return;
 opts($('marketGroup'),[['','Mọi nhóm'],...j.groups],group);
 set('marketStatus',fmt(j.total)+' kết quả · Bản chụp '+meta.captured+(j.feeds.length?' · '+j.feeds.map(f=>f.details+' ('+f.captured+')').join(' / '):' · chưa đồng bộ API trong phiên này'));
 const fx=j.rates;
 updateFxCard(fx);
 if(!background){
 $('fxVND').value=fx.override||'';$('fxDiv').value=fx.usd_divine||'';$('fxReason').value=fx.source||'';
 set('fxInfo',fx.updated?'Giả định lưu lúc '+fx.updated+' · '+fx.source:'Chưa có giả định tỷ giá');
 }
 refreshStatus(league).catch(()=>{});
 const rows=j.items.map(a=>{
  const us=a.divine!=null&&fx.usd_divine?a.divine*fx.usd_divine:null;
  return [marketItem41(a,fx,league),a.grp,fmt(a.divine),us==null?'Chưa có mốc':cash(us,'USD'),us==null?'Chưa có mốc':cash(fx.usd_vnd?us*fx.usd_vnd:null,'VND'),a.mode,fmt(a.depth),append(make('span'),link('Nguồn ↗',a.source),make('small',' '+new Date(a.captured).toLocaleString('vi-VN')))];
 });
 $('marketRes').replaceChildren(drawTable(['Vật phẩm','Nhóm','Divine / món','USD giả định','VND giả định','Loại giá','KL / tin rao','Nguồn & thời điểm'],rows));if(!rows.length)$('marketRes').append(make('p','Không có giá khớp trong nguồn đang lưu.'));
 pagebar('marketPager',marketOffset,j.total,50,x=>{marketOffset=x;market().catch(e=>say(e.message))});
}
on('league',()=>{marketOffset=0;$('marketGroup').replaceChildren();$('gggHistory').hidden=true;return market()},'change');on('marketGroup',()=>{marketOffset=0;return market()},'change');on('marketQ',debounce(()=>{marketOffset=0;return market()}),'input');
for(const [id,which] of [['syncNinja','ninja'],['syncGGG','ggg']])on(id,async()=>{const b=$(id);b.disabled=true;set('marketStatus','Đang đọc '+which+'…');try{const p=await post('sync',{which,league:$('league').value,group:$('marketGroup').value||'Currency'});say(p.detail)}catch(e){say(e.message)}finally{b.disabled=false;await market()}});
on('gggView',async()=>{const box=$('gggHistory');if(!box.hidden){box.hidden=true;return}const j=await get('ggg',{league:$('league').value});box.hidden=false;box.className='tablewrap';box.replaceChildren(make('p',j.count?j.count+' cặp lịch sử · hiển thị 40 cặp đầu':'Chưa có dữ liệu giờ tải từ GGG.'));if(j.count)box.append(drawTable(['Cặp (mã GGG)','Khối lượng','Tỷ lệ thấp','Tỷ lệ cao'],j.markets.slice(0,40).map(a=>[(a.market_pair||[]).map(x=>x.split('/').at(-1)).join(' ↔ '),JSON.stringify(Object.values(a.volume_traded||{})),JSON.stringify(Object.values(a.lowest_ratio||{})),JSON.stringify(Object.values(a.highest_ratio||{}))])))});

async function refreshStatus(league){
 const j=await get('refresh',{league});if(view!=='market'||$('league').value!==league)return;
 const rows=j.status.map(a=>{
  const label=a.name.startsWith('ggg')?'GGG · lịch sử giờ':a.name.split(':')[1];
  return append(make('div',null,'line'),make('strong',label),make('small',' · '+(a.captured?'Đã nhận '+a.captured:'Chưa cập nhật, dùng dữ liệu lưu')+(a.error?' · '+a.error:'')+(a.attempt?' · Kiểm tra '+a.attempt:'')))
 });
 $('refreshStatus').replaceChildren(make('p','Máy tự cập nhật từng nhóm khi server còn chạy. Giờ UTC.','sub'),...rows)
}
function published117(status){
 const t=(vi,en)=>window.AtlasI18n?.text(vi,en)??vi
 const base='https://github.com/lenthangtai/poe2-atlas/'
 const sha=/^[a-f0-9]{8,40}$/i.test(status.commit||'')?status.commit:''
 const stamp=Date.parse(status.attempt)
 let panel=$('published117')
 if(!panel){
  panel=make('section',null,'panel')
  panel.id='published117'
  const news=$('newsStatus')
  const root=news.closest('article,section')||news.parentElement
  root.before(panel)
 }
 const title=make('h2',t('Phiên bản đang xem','Version on this page'))
 const current=sha?link('GitHub · '+sha.slice(0,8)+' ↗',base+'commit/'+sha):make('span',t('Chưa có mã phiên bản','Version ID unavailable'))
 const history=link(t('Lịch sử triển khai','Deployment history')+' ↗',base+'actions/workflows/atlas.yml')
 panel.replaceChildren(title,append(make('div',null,'actions'),current,history))
 if(Number.isFinite(stamp)){
  const local=new Intl.DateTimeFormat(t('vi','en')==='en'?'en-GB':'vi-VN',{timeZone:'Asia/Ho_Chi_Minh',dateStyle:'short',timeStyle:'medium'}).format(stamp)
  panel.append(make('p',t('Lần tạo dữ liệu','Snapshot generated')+' · '+local+' (UTC+7)','sub'))
 }
 panel.append(make('small',t('Lịch cập nhật dữ liệu dự kiến lúc 09:17 và 21:17 giờ Việt Nam. Dữ liệu có thể đổi dù mã phiên bản giữ nguyên.','Scheduled data refreshes at 09:17 and 21:17 Vietnam time. Data may change without a new commit.')))
}
async function news(){
 const j=await get('news');
 published117(j.status)
 set('newsStatus',j.status.captured?'Tin Steam chính thức · cập nhật '+j.status.captured+(j.status.error?' · '+j.status.error:''):(j.status.error||'Đang chờ đồng bộ tin lần đầu. Bạn có thể mở thẳng trang bản vá chính thức.'));
 $('newsList').replaceChildren(...j.items.slice(0,8).map(a=>append(make('div',null,'line'),link(a.title,a.url),make('small',' · '+a.date.slice(0,10)))));
}
setInterval(()=>{if(document.hidden||!meta)return;if(view==='market')market(true).catch(()=>{});if(view==='home')news().catch(()=>{});if(view==='tier')loadTiers().catch(()=>{})},60000);
const val=id=>$(id).value;
const optional=id=>val(id)===''?null:Number(val(id));
on('storeFx',async()=>{await post('rates',{usd_vnd:optional('fxVND'),usd_divine:optional('fxDiv'),source:val('fxReason')});say('Đã lưu giả định; không phải báo giá RMT');await market()});
let jsaved=[];
async function journal(){
 jsaved=await get('journal');$('logList').replaceChildren(...jsaved.slice(0,15).map(j=>append(make('article',null,'line'),make('strong',j.day+' · '+j.item+' ×'+fmt(j.qty)),make('p',j.league+' · '+fmt(j.divine)+' Divine · '+cash(j.usd,'USD')+' · '+cash(j.vnd,'VND')),make('small',(j.source||'Nhập tay')+(j.note?' · '+j.note:'')))));
}
on('storeLog',async()=>{await post('journal',{day:val('logDay'),league:val('league'),item:val('logItem'),qty:optional('logQty'),divine:optional('logDiv'),usd:optional('logUsd'),vnd:optional('logVnd'),source:val('logSrc'),note:val('logNote')});$('logItem').value='';say('Đã lưu nhật ký');await journal()});
on('exportLog',async()=>{await journal();download('poe2-nhat-ky.csv',csv([['Ngày','League','Vật phẩm','SL','Tổng Divine','Tổng USD','Tổng VND','Nguồn','Ghi chú'],...jsaved.map(r=>[r.day,r.league,r.item,r.qty,r.divine,r.usd,r.vnd,r.source,r.note])]),'text/csv;charset=utf-8')});
const CRAFT={
 weapon:['Chọn base tương thích skill và nhóm vũ khí; so attack speed, sát thương gốc và yêu cầu cấp.','Chọn ưu tiên: sát thương phẳng, % tăng sát thương, tốc độ đánh hoặc chỉ số bổ trợ theo build.','Kiểm tra item level, prefix/suffix và điều kiện của nguyên liệu. So giá mua base / đồ có sẵn với ngân sách.','Chốt giới hạn thử trước khi dùng nguyên liệu; so tooltip và DPS thật sau mỗi thay đổi.'],
 defence:['Chọn base Armour, Evasion hoặc Energy Shield theo build và yêu cầu chỉ số.','Xác định món cần Life/ES và kháng nào còn thiếu; kiểm tra bảng chỉ số nhân vật khi thay món.','Giữ một kết quả dùng được trước khi thử bước có thể mất mod; đọc điều kiện nguyên liệu.','Dừng khi đạt mốc phòng thủ hoặc ngân sách, không chase roll tối đa nếu không cần.'],
 jewel:['Xác định slot, yêu cầu cấp và mục tiêu: kháng, stat cho gem hoặc modifier chủ lực.','So implicit của base với phần thiếu trên nhân vật trước khi chọn explicit.','Kiểm tra ảnh hưởng, trạng thái và loại nguyên liệu tương thích; không dùng cùng quy trình cho mọi base.','So giá mua món hoàn chỉnh với chi phí craft theo giới hạn đã đặt.']
};
function craft(){const l=make('ol');CRAFT[val('craftGoal')].forEach(s=>l.append(make('li',s)));$('craftSteps').replaceChildren(l)}
on('craftGoal',craft,'change');
on('storeCraft',async()=>{let title=$('craftGoal').selectedOptions[0].textContent;const body='Ngân sách: '+(val('craftBudget')||'chưa đặt')+' Divine\n'+CRAFT[val('craftGoal')].map((t,i)=>(i+1)+'. '+t).join('\n');await post('notes',{title:'Craft · '+title,body});say('Đã lưu kế hoạch craft vào sổ tay')});
async function notes(){
 const j=await get('notes');$('noteList').replaceChildren(...j.map(n=>btn(n.title,()=>{notesId=n.id;$('noteTitle').value=n.title;$('noteBody').value=n.body})));
}
on('noteNew',()=>{notesId=null;$('noteTitle').value='';$('noteBody').value='';$('noteTitle').focus()});
on('noteSave',async()=>{let a=await post('notes',{id:notesId,title:val('noteTitle'),body:val('noteBody')});notesId=a.id;await notes();say('Đã lưu ghi chú')});
async function start(){
 controls15();setup15();initAtlasMore();mountFields('gear',GEAR.slice(0,21),'','gearOptions');mountFields('skills',SKILLS,'Skill / nhóm ','gemOptions');mountFields('stats',STATS,'','');initPlanner();initTiers();initPhase16();
 $('logDay').value=date();craft();
 $('guideStages').replaceChildren(...STAGES.map(a=>append(make('div',null,'line'),make('strong',a[0]),make('p',a[1]))));
 document.querySelector('[data-page=build]').addEventListener('input',()=>{if(dbtree&&build.class)gather()});
 const data=await Promise.all([get('meta'),get('tree'),loadRules19()]);source19();[meta,dbtree]=data;
 for(const n of dbtree.nodes)nodeBy.set(n[0],n);
 for(const n of dbtree.nodes){if(!adjacent.has(n[0]))adjacent.set(n[0],new Set());for(const k of n[6]){if(k===n[0]||!nodeBy.has(k))continue;adjacent.get(n[0]).add(k);if(!adjacent.has(k))adjacent.set(k,new Set());adjacent.get(k).add(n[0])}}
 $('metrics').replaceChildren(...[['Điểm passive',meta.nodes],['Skill & support',meta.counts.gem],['Bản ghi vật phẩm',meta.counts.item],['Dòng giá Divine',meta.prices]].map(a=>append(make('article',null,'panel metric'),make('b',fmt(a[1])),make('span',a[0]))));
 const primary=[{B:'GGG · API Currency Exchange',C:'https://www.pathofexile.com/developer/docs/reference#currencyexchange',D:'API lịch sử theo giờ'},{B:'Grinding Gear Games · tree export',C:'https://github.com/grindinggear/poe2-skilltree-export',D:'Dữ liệu cây gốc'}];
 $('sources').replaceChildren(...[...primary,...meta.sources].map(s=>append(make('div',null,'line'),link(s.B||'Mở nguồn',s.C),make('small',' · '+(s.D||'Chưa ghi thời điểm')))));
 set('state','● GitHub Pages · Dữ liệu tĩnh · POE2 1.0');switchBuild(blank());go(routedPage(),false);
}
start().catch(e=>{set('state','Không nạp được dữ liệu');say(e.message)});



// Portable Atlas backup: trusted schema only; no account lookup, network import or implicit Save.
(() => {
 const max = 4 * 1024 * 1024;
 const tr=(vi,en)=>typeof window.atlasBuildText17==='function'?window.atlasBuildText17(vi,en):vi;
 const bad=p=>{throw Error(tr('Tệp Atlas không hợp lệ tại ','Invalid Atlas backup at ')+p)};
 const plain=x=>x!==null&&typeof x==='object'&&!Array.isArray(x)&&Object.getPrototypeOf(x)===Object.prototype;
 const int=(v,lo,hi)=>Number.isSafeInteger(v)&&v>=lo&&v<=hi;
 const str=(v,n)=>typeof v==='string'&&v.length<=n&&!v.includes('\0');
 const asKeys=(o,keys,p)=>{if(!plain(o)||Object.keys(o).some(k=>!keys.includes(k)))bad(p)};
 const map=(o,limit,key,val,p)=>{if(!plain(o)||Object.keys(o).length>limit||!Object.entries(o).every(([k,v])=>key(k)&&val(v)))bad(p)};
 const nodenum=n=>int(n,0,0x7fffffff);
 const nodeKey=k=>/^\d{1,10}$/.test(k)&&nodenum(Number(k));
 const ns=x=>Array.isArray(x)&&x.length<=8192&&x.every(nodenum)&&new Set(x).size===x.length;
 const slot=k=>GEAR.includes(k)||/^Jewel #\d{1,10}$/.test(k);
 const id=k=>typeof k==='string'&&/^[a-zA-Z0-9:_-]{1,100}$/.test(k);
 function checkRoll(r,p){
  asKeys(r,['id','item','label','values','affixes','notes','chosen'],p);
  if(!id(r.id)||!str(r.item,300)||!str(r.label,64)||!str(r.notes,1500)||typeof r.chosen!=='boolean')bad(p);
  map(r.values,13,k=>/^(aps|crit|quality|(phys|fire|cold|light|chaos)(Min|Max))$/.test(k),Number.isFinite,p+'.values');
  map(r.affixes,100,k=>/^\d{1,4}:\d{1,3}$/.test(k),Number.isFinite,p+'.affixes');
  return true;
 }
 function data(d,p,root=false){
  const fields=['class','branch','level','budget','gear','gearPriority','gearRolls','skills','stats','nodes','passiveOptions','weaponNodes','note','link','sourceEquipment158','equipmentView158'];
  asKeys(d,root?[...fields,'title','id','updated','created','phases','activePhase','atlasBackupVersion']:fields,p);
  if(!str(d.class,100)||!Object.hasOwn(dbtree.classes,d.class)||!str(d.branch,100)||(d.branch&&!dbtree.classes[d.class][1].includes(d.branch)))bad(p+'.class/branch');
  if(!int(d.level,1,100)||!int(d.budget,0,200)||!ns(d.nodes)||!str(d.note,20000)||!str(d.link,2048))bad(p+'.level/budget/nodes/note/link');
  if(d.link){let u;try{u=new URL(d.link)}catch{bad(p+'.link')}if(!['https:','http:'].includes(u.protocol)||u.username||u.password)bad(p+'.link')}
  map(d.gear,128,slot,v=>str(v,512),p+'.gear');map(d.skills,SKILLS.length,k=>SKILLS.includes(k),v=>str(v,1024),p+'.skills');
  map(d.stats,STATS.length,k=>STATS.includes(k),v=>str(v,512),p+'.stats');
  if(d.weaponNodes!==undefined)map(d.weaponNodes,3,k=>/^[123]$/.test(k),ns,p+'.weaponNodes');
  if(d.passiveOptions!==undefined)map(d.passiveOptions,8192,nodeKey,nodenum,p+'.passiveOptions');
  if(d.gearPriority!==undefined&&(!Array.isArray(d.gearPriority)||d.gearPriority.length>128||!d.gearPriority.every(slot)))bad(p+'.gearPriority');
  if(d.gearRolls!==undefined)map(d.gearRolls,128,slot,rows=>Array.isArray(rows)&&rows.length<=10&&rows.every(r=>checkRoll(r,p+'.gearRolls')),p+'.gearRolls');
  if(d.equipmentView158!==undefined&&!int(d.equipmentView158,1,3))bad(p+'.equipmentView158');
  if(d.sourceEquipment158!==undefined){const s=d.sourceEquipment158;asKeys(s,['stage','name','index','profileId','variantId'],p+'.sourceEquipment158');
   for(const k of ['stage','name','profileId','variantId'])if(k in s&&!str(s[k],512))bad(p+'.sourceEquipment158.'+k);
   if(s.index!=null&&!int(s.index,0,1000))bad(p+'.sourceEquipment158.index');}
 }
 function parse(raw){
  if(!dbtree?.classes)throw Error(tr('Dữ liệu cây chưa sẵn sàng.','Wait for the passive tree.'));
  let b;try{b=JSON.parse(raw.replace(/^\uFEFF/,''))}catch{bad('JSON')}
  data(b,'build',true);
  if(b.atlasBackupVersion!==undefined&&b.atlasBackupVersion!==1)bad('atlasBackupVersion');
  if(!str(b.title,100)||!b.title.trim()||!Array.isArray(b.phases)||b.phases.length<1||b.phases.length>24)bad('title/phases');
  const ids=new Set();
  for(const [i,ph] of b.phases.entries()){
   const p='phases['+i+']';asKeys(ph,['id','label','day','kind','data'],p);
   if(!id(ph.id)||ids.has(ph.id)||!str(ph.label,100)||!ph.label.trim()||ph.day!==undefined&&(!str(ph.day,10)||ph.day&&!/^\d{4}-\d{2}-\d{2}$/.test(ph.day))||ph.kind!==undefined&&!['act','base','custom','level','date'].includes(ph.kind))bad(p);
   ids.add(ph.id);data(ph.data,p+'.data');
  }
  if(!ids.has(b.activePhase))bad('activePhase');
  // An intact native export repeats the selected stage on the root. Never silently discard conflicting data.
  const current=b.phases.find(p=>p.id===b.activePhase).data;
  const same=(a,z)=>a===z||(Array.isArray(a)&&Array.isArray(z)&&a.length===z.length&&a.every((v,i)=>same(v,z[i])))||
   (plain(a)&&plain(z)&&Object.keys(a).length===Object.keys(z).length&&Object.keys(a).every(k=>Object.hasOwn(z,k)&&same(a[k],z[k])));
  for(const k of Object.keys(current))if(Object.hasOwn(b,k)&&!same(current[k],b[k]))bad('activePhase.'+k);
  // Imported builds never inherit save IDs or local jewel-cache keys of unrelated drafts.
  const remap=new Map([...ids].map(v=>[v,newPhaseId16()]));for(const ph of b.phases)ph.id=remap.get(ph.id);
  b.activePhase=remap.get(b.activePhase);delete b.id;delete b.updated;delete b.created;delete b.atlasBackupVersion;
  return b;
 }
 const trigger=document.createElement('button'),pick=document.createElement('input'),panel=document.createElement('section'),message=document.createElement('p'),open=document.createElement('button'),cancel=document.createElement('button');
 trigger.id='atlasBackupPick';pick.id='atlasBackupFile';pick.type='file';pick.accept='.json,application/json';pick.hidden=true;
 panel.id='atlasBackupPreview';panel.hidden=true;message.setAttribute('role','status');panel.dataset.l10nIgnore='1';trigger.dataset.l10nIgnore='1';
 for(const b of [trigger,open,cancel])b.type='button';
 open.id='atlasBackupOpen';open.className='primary';cancel.id='atlasBackupCancel';
 function labels(){trigger.textContent=tr('Nhập bản sao lưu Atlas JSON','Import Atlas JSON backup');open.textContent=tr('Mở thành bản nháp mới','Open as new draft');cancel.textContent=tr('Hủy','Cancel')}
 const insert=() => {labels();$('exportBuild').after(trigger,pick);$('exportBuild').parentElement.after(panel);panel.append(message,open,cancel)};
 let pending=null,seq=0;
 const clear=()=>{seq++;pending=null;pick.value='';panel.hidden=true;open.hidden=true};
 trigger.addEventListener('click',()=>{clear();pick.click()});cancel.addEventListener('click',()=>{clear();trigger.focus()});
 pick.addEventListener('change',async()=>{
  const token=++seq,f=pick.files?.[0];pending=null;panel.hidden=true;open.hidden=true;if(!f)return;
  try{
   if(!f.size||f.size>max)throw Error(tr('Tệp phải nhỏ hơn hoặc bằng 4 MiB.','File must be 1 byte to 4 MiB.'));
   const next=parse(await f.text());if(token!==seq)return;pending=next;
   message.textContent=next.title+' · '+next.phases.length+' '+tr('mốc. Mở sẽ thay bản nháp đang hiển thị. Các build đã lưu giữ nguyên.','stages. Opening replaces the current draft only. Saved builds stay unchanged.');
   open.hidden=false;
  }catch(err){if(token!==seq)return;message.textContent=err.message;}
  panel.hidden=false;
 });
 open.addEventListener('click',()=>{if(!pending)return;const next=pending;clear();switchBuild(next);$('savedBuild').value='';go('build');selectBuildPanel('gear');say(tr('Đã mở bản sao mới, chưa lưu.','New copy opened; not saved.'))});
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',insert,{once:true});else insert();document.addEventListener('atlas-build-language',labels);
})();
