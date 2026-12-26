'use strict';
const RF16=[['phys','Vật lý','Physical'],['fire','Lửa','Fire'],['cold','Băng','Cold'],['light','Sét','Lightning'],['chaos','Hỗn độn','Chaos']];
const roll16={slot:null,item:null,editing:null,match:null};
const sid16=()=>crypto.randomUUID().replaceAll('-','');
const rollRows16=i=>build.gearRolls?.[GEAR[i]]||[];
const rollsFor16=(i,txt)=>rollRows16(i).filter(v=>v.item===txt);
const equippedRoll16=(i,txt)=>rollsFor16(i,txt).find(x=>x.chosen);
function putRolls16(i,rows){
 build.gearRolls={...(build.gearRolls||{}),[GEAR[i]]:rows};
 $('gear').dispatchEvent(new Event('input',{bubbles:true}));
 $('gearRollsBoard16')?.replaceChildren(rollSummary16());
}
function rollSummary16(){
 const section=make('section',null,'rollSummary16');
 const head=append(make('div'),make('div','THỬ & SO SÁNH TRANG BỊ','eyebrow'),make('h3','Phiên bản chỉ số'));
 const items=GEAR.map((label,i)=>({label,i,txt:input16(i)?.value.trim()||''})).filter(v=>v.txt);
 const makeOpen=({label,i,txt})=>{const r=equippedRoll16(i,txt);return btn(label+' · '+txt+(r?' · '+r.label:''),()=>openRoll16(i,txt,matchRow16(txt)),'rollItem16')};
 section.append(head,make('p','Chọn một món đang mặc để lưu từng bản roll riêng. Số tự nhập không thay đổi chỉ số trong game hay dữ liệu của món gốc.','sub'));
 if(items.length)section.append(append(make('div',null,'rollItems16'),...items.map(makeOpen)));else section.append(make('p','Chọn món ở sơ đồ phía trên trước.','sub'));
 const compare=items.map(v=>({v,r:equippedRoll16(v.i,v.txt)})).filter(x=>x.r&&Object.keys(x.r.values||{}).length);
 if(compare.length){
  const table=drawTable(['Ô / Phiên bản','pDPS','eDPS','DPS phần đã nhập'],compare.map(({v,r})=>{const d=rollCalc16(r.values);return [v.label+' · '+r.label,fmt(d.phys),fmt(d.elem),fmt(d.total)]}));
  section.append(append(make('div',null,'tablewrap'),table));
 }
 return section;
}
function rollCalc16(v){
 const aps=v.aps>0?v.aps:null, per={};let partial=false;
 for(const [key] of RF16){
  const a=v[key+'Min'],b=v[key+'Max'];
  if(a!=null||b!=null){if(a!=null&&b!=null&&b>=a&&aps!=null)per[key]=(a+b)/2*aps;else partial=true;}
 }
 const elem=['fire','cold','light'].filter(k=>k in per), elemPartial=['fire','cold','light'].some(k=>(v[k+'Min']!=null||v[k+'Max']!=null)&&!(k in per));
 return {phys:per.phys??null,elem:elem.length&&!elemPartial?elem.reduce((a,k)=>a+per[k],0):null,total:!partial&&Object.keys(per).length?Object.values(per).reduce((a,b)=>a+b,0):null};
}
function knownRolls16(r){
 return (r?.mods||[]).flatMap((line,i)=>[...line.matchAll(/\((-?\d+(?:\.\d+)?)-(-?\d+(?:\.\d+)?)\)/g)].map((m,j)=>({key:i+':'+j,line,part:j,lo:Number(m[1]),hi:Number(m[2])}))).filter(x=>x.lo<=x.hi);
}
function rollDialog16(){
 let dlg=$('rollDialog16');if(dlg)return dlg;
 dlg=make('dialog',null,'rollDialog16');dlg.id='rollDialog16';dlg.setAttribute('aria-labelledby','rollTitle16');document.body.append(dlg);return dlg;
}
function openRoll16(i,item,r){
 if(!item)return;
 roll16.slot=i;roll16.item=item;roll16.match=r;
 const current=equippedRoll16(i,item)||rollsFor16(i,item)[0];roll16.editing=current?.id||null;drawRoll16();
 const dlg=rollDialog16();if(!dlg.open)dlg.showModal();
}
function ArraysafeBase17(ob){return Object.fromEntries(Object.entries(ob).filter(([k,x])=>/^(phys|fire|cold|light|chaos)(Min|Max)$|^(aps|crit)$/.test(k)&&typeof x==='number'&&Number.isFinite(x)&&x>=0));}
function drawRoll16(copyFrom=null){
 const {slot:i,item,match:r,editing}=roll16,d=rollDialog16(),list=rollsFor16(i,item),row=list.find(x=>x.id===editing)||copyFrom||{},values=row.values||{},picks=row.affixes||{};
 const name=make('h2',r?.name||item);name.dataset.l10nIgnore='1';name.id='rollTitle16';
 const close=btn('Đóng',()=>d.close()),header=append(make('header',null,'rollHead16'),append(make('div'),make('div',GEAR[i]+' · '+(active16()?.label||'Build'),'eyebrow'),name),close);
 const mode=make('div',null,'rollVersions16');
 list.forEach(v=>{const b=btn((v.chosen?'✓ ':'')+v.label,()=>{roll16.editing=v.id;drawRoll16()});b.dataset.testRoll=v.label;b.setAttribute('aria-pressed',String(v.id===editing));mode.append(b)});
 mode.append(btn('+ Phiên bản mới',()=>{roll16.editing=null;drawRoll16()}),btn('Sao chép bản đang xem',()=>{roll16.editing=null;drawRoll16({...row,label:(row.label||'Bản roll')+' (bản sao)'})}));
 const f=make('form',null,'rollForm16'),label=make('input');label.id='rollLabel16';label.maxLength=64;label.required=true;label.value=row.label||'';label.placeholder='Ví dụ: roll cao / đồ đang đeo';
 const dmg=make('div',null,'rollDamage16'),metric=make('output',null,'rollMetrics16');metric.id='rollMetrics16';const fields={};
 function num(key,name,lo,hi,value,all,step='any'){
  const ip=make('input');ip.type='number';ip.inputMode='decimal';ip.min=lo;ip.max=hi;ip.step=step;ip.value=value??'';ip.dataset.rollKey=key;
  all[key]=ip;return append(make('label',name),ip);
 }
 const refs=knownRolls16(r),aff=make('div',null,'rollAff16'),affFields={};
 const tt=(vi,en)=>text17(vi,en);
 for(const m of refs){
  const dup=refs.filter(x=>x.line===m.line).length>1,title=(m.line+(dup?' ['+(m.part+1)+']':''));
  const line=make('div',null,'rollAffLine17');line.dataset.l10nIgnore='1';
  const vi=translatedModifier17(m.line);
  if(vi&&buildLanguage17!=='en')line.append(make('b',vi),make('small',title));
  else line.append(make('b',title));
  const wrap=make('section',null,'rollAffRow17');
  const scale=Number.isInteger(m.lo)&&Number.isInteger(m.hi)?1:100;
  const midpoint=Math.round(((m.lo+m.hi)/2)*scale)/scale;
  const exact=num(m.key,'',m.lo,m.hi,picks[m.key],affFields),value=affFields[m.key];value.setAttribute('aria-label',tt('Số roll chính xác','Exact roll value')+' '+title);
  const precision=make('details',null,'rollPrecision17');
  precision.append(make('summary',tt('Số chính xác (tuỳ chọn)','Exact value (optional)')),exact);
  const slider=make('input');slider.type='range';slider.min=m.lo;slider.max=m.hi;slider.step=1/scale;slider.value=picks[m.key]??m.lo;
  slider.setAttribute('aria-label',tt('Chọn roll','Choose roll')+' '+title);slider.dataset.rangeRoll=m.key;
  const out=make('output',null,'rollChosen17'),presets=make('div',null,'rollPresets17');
  const buttonRows=[[m.lo,'Thấp','Low'],[midpoint,'Giữa','Mid'],[m.hi,'Cao','High']];
  const buttons=buttonRows.map(([v,label,en])=>{const b=btn(tt(label,en)+' '+fmt(v),()=>setval(v));b.dataset.rollPreset=String(v);return b});
  function display(){const n=value.valueAsNumber,safe=value.value!==''&&Number.isFinite(n)&&n>=m.lo&&n<=m.hi;
   if(safe)slider.value=n;
   out.textContent=safe?fmt(n):tt('Chưa chọn','Not set');
   buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(safe&&n===buttonRows[j][0])));
   wrap.classList.toggle('hasRoll17',safe);
  }
  function setval(v){value.value=v;display()}
  slider.oninput=()=>setval(slider.value);value.addEventListener('input',display);display();
  presets.append(...buttons,btn(tt('Bỏ chọn','Clear'),()=>setval(''),'rollClear17'));
  wrap.append(line,append(make('div',null,'rollScale17'),make('small',fmt(m.lo)),slider,make('small',fmt(m.hi)),out),presets,precision);
  aff.append(wrap);
 }
 const typed=all=>Object.fromEntries(Object.entries(all).filter(([,ip])=>ip.value!==''&&Number.isFinite(ip.valueAsNumber)).map(([k,ip])=>[k,ip.valueAsNumber]));
 function preview(){const out=rollCalc16(typed(fields));metric.textContent='pDPS: '+fmt(out.phys)+' · eDPS: '+fmt(out.elem)+' · DPS phần đã nhập: '+fmt(out.total)}
 const showDamage=[0,1,12,13,14].includes(i)&&(!r||['UniqueWeapons','BaseWeapons'].includes(r.group)||r.type==='Quiver');
 for(const [k,t,en] of RF16)dmg.append(num(k+'Min',tt(t+' · thấp nhất',en+' · minimum'),0,100000,values[k+'Min'],fields),num(k+'Max',tt(t+' · cao nhất',en+' · maximum'),0,100000,values[k+'Max'],fields));
 dmg.append(num('aps','Đòn đánh / giây',.001,100,values.aps,fields),num('crit','Chí mạng (%)',0,100,values.crit,fields),num('quality','Chất lượng (%)',0,100000,values.quality,fields));
 const damage=make('details',null,'rollDamageWrap16');damage.append(make('summary',text17('Chỉ số tự nhập (tùy chọn)','Optional manual stats')),make('p',text17('Dùng giá trị chính xác từ tooltip, sau roll và chất lượng. pDPS/eDPS = trung bình × đòn đánh/giây; không tính kỹ năng, chí mạng, buff hay DPS phép.','Use exact tooltip values after rolls and quality. pDPS/eDPS = average hit × attacks per second; excludes skill, crit, buffs and spell DPS.'),'sub'),dmg,metric);
 f.append(append(make('label','Tên phiên bản'),label));
 if(refs.length)f.append(make('h3',tt('Chọn giá trị roll','Pick a modifier roll')),make('p',tt('Bấm Thấp, Giữa, Cao hoặc kéo thanh. Chỉ hiện khoảng có trong dữ liệu món; không suy đoán dòng rare.','Choose Low, Mid, High or use the slider. Only sourced modifier ranges are offered.'),'sub'),aff);
 else f.append(make('p',tt('Món này chưa có khoảng roll đã xác minh. Chỉ số tùy chọn và ghi chú vẫn dùng được.','No verified roll range for this item. Custom stats and notes remain available.'),'sub'));
 if(showDamage){
  const base=r?.stats16&&ArraysafeBase17(r.stats16);
  if(base&&Object.keys(base).length){
   const labels={physMin:'Phys min',physMax:'Phys max',fireMin:'Fire min',fireMax:'Fire max',coldMin:'Cold min',coldMax:'Cold max',lightMin:'Lightning min',lightMax:'Lightning max',chaosMin:'Chaos min',chaosMax:'Chaos max',aps:'APS',crit:'Crit %'};
   const picks=append(make('div',null,'rollBase17'),make('strong',tt('Chỉ số nền có nguồn (không phải chỉ số sau roll)','Sourced base stats (not final roll)')));
   const datum=Object.entries(base).map(([key,v])=>btn(labels[key]+' '+fmt(v),()=>{fields[key].value=v;damage.open=true;preview()},'rollBaseValue17'));
   const all=btn(tt('Dùng tất cả chỉ số nền','Use all base values'),()=>{Object.entries(base).forEach(([k,v])=>fields[k].value=v);damage.open=true;preview()});all.dataset.rollBaseApply='all';
   picks.append(append(make('div',null,'rollPresets17'),...datum,all));
   const info=typeof r.source16==='string'?r.source16:r.source16?.url;
   picks.append(info&&keep(info)?link(tt('Nguồn chỉ số nền','Base stat source'),info):make('small',tt('Dữ liệu nền, không dự đoán chỉ số thực khi roll','Base data does not predict rolled item stats')));
   f.append(picks);
  }
  damage.open=Object.keys(values).length>0;f.append(damage);
 }
 const notes=make('textarea');notes.rows=2;notes.maxLength=1500;notes.value=row.notes||'';notes.placeholder='Dòng mod khác, thay đổi theo tình huống, nguồn…';f.append(append(make('label','Ghi chú chỉ số / dòng mod khác'),notes));
 for(const control of Object.values(fields))control.addEventListener('input',preview);preview();
 const save=make('button','Lưu bản roll và dùng','primary');save.type='submit';
 const actions=append(make('div',null,'rollActions16'),save);
 if(editing&&row.id)actions.append(btn(row.chosen?'Dùng chỉ số gốc':'Dùng bản roll đã lưu',()=>{putRolls16(i,rollRows16(i).map(x=>x.item!==item?x:{...x,chosen:x.id===editing&&!row.chosen}));drawRoll16()}));
 f.append(actions);f.addEventListener('submit',e=>{e.preventDefault();try{
  const all=rollRows16(i);if(!editing&&all.length>=10)throw Error('Tối đa 10 phiên bản trong một ô ở mỗi mốc.');
  if(!label.value.trim())throw Error('Nhập tên phiên bản.');
  if(list.some(x=>x.id!==editing&&x.label.toLocaleLowerCase()===label.value.trim().toLocaleLowerCase()))throw Error('Tên phiên bản đã có.');
  const v=showDamage?typed(fields):values;
  for(const [k] of RF16)if(v[k+'Min']!=null&&v[k+'Max']!=null&&v[k+'Min']>v[k+'Max'])throw Error('Sát thương tối thiểu không được vượt tối đa.');
  const id=editing||sid16(),entry={id,item,label:label.value.trim(),values:v,affixes:typed(affFields),notes:notes.value.trim(),chosen:true};
  const next=all.map(x=>x.id===editing?entry:x.item===item?{...x,chosen:false}:x);if(!editing)next.push(entry);
  putRolls16(i,next);roll16.editing=id;d.close();say('Đã đổi bản roll; bấm Lưu build để giữ trên máy.');
 }catch(err){say(err.message)}});
 const compare=list.length>1?append(make('div',null,'tablewrap'),drawTable(['Phiên bản lưu','pDPS','eDPS','DPS phần đã nhập'],list.map(entry=>{
  const c=rollCalc16(entry.values);return [(entry.chosen?'✓ ':'')+entry.label,fmt(c.phys),fmt(c.elem),fmt(c.total)];
 }))):make('div');
 if(editing&&row.id)actions.append(btn('Xóa bản roll',()=>{
  if(!window.confirm('Bỏ phiên bản «'+row.label+'» khỏi bản nháp?'))return;
  putRolls16(i,rollRows16(i).filter(x=>x.id!==editing));roll16.editing=null;drawRoll16();
 }));
 d.replaceChildren(header,make('p','Mỗi Set và mốc có dữ liệu riêng. Món gốc và các khoảng tham chiếu giữ nguyên.','sub'),mode,compare,f);
}
window.renderGearRoll16=(i,r,detail,gearDialog)=>{
 const item=itemText16(r), same=input16(i)?.value.trim()===item;
 detail.append(btn(same?'Phiên bản chỉ số':'Trang bị & chỉnh chỉ số',()=>{if(!same)setSlot16(i,item);gearDialog.close();openRoll16(i,item,r)},'rollLaunch16'));
};
function initRoll16(){
 const gear=$('gearBoard');if(!gear||$('gearRollsBoard16'))return;
 const zone=make('div');zone.id='gearRollsBoard16';gear.after(zone);
 let refresh=0;
 function draw(){cancelAnimationFrame(refresh);refresh=requestAnimationFrame(()=>{zone.replaceChildren(rollSummary16());
  for(const tile of gear.querySelectorAll('[data-gear-slot]')){
   const i=Number(tile.dataset.gearSlot),v=equippedRoll16(i,input16(i)?.value.trim()||'');
   tile.toggleAttribute('data-roll-active',Boolean(v));
   if(v&&!tile.title.includes(' · Roll:'))tile.title+=' · Roll: '+v.label;
  }
 });}
 new MutationObserver(draw).observe(gear,{childList:true});
 $('gear').addEventListener('input',draw);draw();
}
document.addEventListener('DOMContentLoaded',initRoll16,{once:true});

// Display translation only: values, game names, build data and IDs never change.
let buildLanguage17='both';
try{buildLanguage17=localStorage.getItem('atlas-build-language')||'both'}catch{}
if(!['both','vi','en'].includes(buildLanguage17))buildLanguage17='both';
function text17(vi,en){
 return buildLanguage17==='en'?en:buildLanguage17==='vi'||!en||vi===en?vi:vi+' / '+en;
}
window.atlasBuildText17=text17;
const dbText17=new Map(`
Build của tôi|My build
Build mới|New build
Lưu build|Save build
Build đã lưu|Saved build
Chọn để mở|Select a build
Tên build|Build name
Class|Class
Ascendancy|Ascendancy
Cấp nhân vật|Character level
Mục tiêu điểm passive|Passive point target
Chỉnh passive ở đây ↓|Edit passive tree ↓
Xuất JSON|Export JSON
Xuất passive CSV|Export passive CSV
Trang bị|Equipment
Kỹ năng|Skills
Passive|Passive tree
Chỉ số|Character stats
Thư viện|Library
Bộ trang bị|Loadout
Ưu tiên trang bị|Equipment priority
Chưa xếp ưu tiên. Mở một ô để đánh dấu.|No priority set. Open a slot to rank it.
Mũ|Helmet
Giáp thân|Body Armour
Giáp|Body Armour
Găng|Gloves
Giày|Boots
Dây chuyền|Amulet
Nhẫn trái|Left ring
Nhẫn phải|Right ring
Nhẫn 1|Ring 1
Nhẫn 2|Ring 2
Thắt lưng|Belt
Vũ khí|Weapon
Vũ khí 1|Main hand
Vũ khí 2 / khiên|Off hand / shield
Tay phụ|Off hand
Bộ vũ khí 2 · Tay chính|Set 2 · Main hand
Bộ vũ khí 2 · Tay phụ|Set 2 · Off hand
Bình máu|Life flask
Bình mana|Mana flask
Bùa 1|Charm 1
Bùa 2|Charm 2
Bùa 3|Charm 3
Bao tên|Quiver
Bao tên, Focus và ngọc|Quiver, Focus and jewels
THƯ VIỆN TRANG BỊ|ITEM LIBRARY
Tìm trang bị|Search equipment
Loại trang bị|Equipment type
Tất cả loại|All types
Trang bị món này|Equip this item
Tháo món|Unequip
Tạo phiên bản chỉ số|Create stat variant
Trang bị & chỉnh chỉ số|Equip and edit stats
Phiên bản chỉ số|Stat versions
Nhập tay đồ rare hoặc ghi chú trang bị|Enter rare item or gear note manually
Món tự tạo / chưa có trong thư viện|Custom item / not in library
Cây passive của build này|Build passive tree
Ghi chú|Notes
Chỉ số nhân vật & ghi chú|Character stats and notes
Link nguồn build|Build source URL
Nhập từ nhân vật|Enter character value
THỬ & SO SÁNH TRANG BỊ|COMPARE EQUIPMENT
Khoảng roll có trong dữ liệu món|Verified modifier ranges
Tên phiên bản|Version name
+ Phiên bản mới|+ New version
Sao chép bản đang xem|Clone current version
Sát thương vũ khí, tốc độ và chất lượng|Weapon damage, speed and quality
Ghi chú chỉ số / dòng mod khác|Stat notes / other modifiers
Lưu bản roll và dùng|Save and use version
Dùng chỉ số gốc|Use unmodified stats
Dùng bản roll đã lưu|Use saved version
Xóa bản roll|Delete version
Đóng|Close
Dừng ×|Close ×
Mốc trước|Previous stage
Mốc tiếp|Next stage
Quản lý mốc|Manage stage
Tạo ACT|Create ACT
Tạo mốc|Create milestone
Chọn ACT|Select ACT
Mốc tùy chọn|Custom milestone
Tên mốc|Stage name
Ngày (tùy chọn)|Date (optional)
Thêm mốc|Add stage
Sát thương Vật lý|Physical damage
Sinh lực|Life
Tinh thần|Spirit
Né tránh|Evasion
Lá chắn năng lượng|Energy Shield
Kháng lửa|Fire resistance
Kháng lạnh|Cold resistance
Kháng sét|Lightning resistance
Kháng hỗn độn|Chaos resistance
Chặn đòn|Block
Chính xác|Accuracy
Mức thấp|Low
Mức giữa|Middle
Mức cao|High
Số chính xác|Exact value
Đòn đánh / giây|Attacks per second
Chí mạng (%)|Critical chance (%)
Chất lượng (%)|Quality (%)
`.trim().split('\n').map(s=>s.split('|')));
const extraLabels17=[
 ["Quản lý mốc · thêm theo ACT, cấp hoặc ngày","Manage stages · add by Act, level or date"],
 ["Chỉnh mốc đang xem","Edit current stage"],["Áp dụng","Apply"],["← Đưa lên trước","← Move earlier"],["Đưa ra sau →","Move later →"],
 ["Gợi ý mốc","Suggested stages"],["Tên tùy chọn","Custom name"],["Dữ liệu ban đầu","Initial data"],["Mốc trống","Blank stage"],
 ["Sao chép mốc đang xem","Clone current stage"],["+ Thêm mốc","+ Add stage"],["Nhập một mốc từ file build","Import a build stage from a file"],["File build","Build file"],["Nhập thành mốc mới","Import as new stage"],
 ["Mốc tham khảo","Reference stages"],["Thư viện build cục bộ","Local build library"],["Đọc lại thư mục build","Rescan build folder"],["Xem danh mục hướng dẫn","Browse build guides"],
 ["LỘ TRÌNH BUILD","BUILD PROGRESSION"],["Chưa chọn trang bị, kỹ năng hoặc điểm passive cho mốc này.","No equipment, gems or passive points selected for this stage."],
 ["Chọn trang bị bằng hình ảnh","Pick equipment visually"],["TRANG BỊ UNIQUE","UNIQUE ITEM"],["Chi tiết","Details"],["Dùng tên này","Use this name"],
 ["Tìm gem","Find gems"],["Lọc loại gem","Filter gem types"],["Chọn cho nhóm này","Use in this group"],["Xem thêm","Show more"],["Dùng bản sao","Use a copy"],
 ["Kỹ năng chính","Main skill"],["Thêm nhóm","Add group"],["Support","Support gem"],["Đổi tên mốc","Rename stage"],["Tên mới","New name"],["Lưu tên","Save name"],["Hủy","Cancel"],
 ["Ghi chú ACT","Act notes"],["Loại mốc","Stage type"],["Tự đặt tên","Custom name"],
 ["Toàn cây","Whole tree"],["Vùng class","Class region"],["Cận cảnh","Zoom to branch"],["+ Chọn điểm","+ Allocate point"],["Bỏ chọn","Unallocate point"],["Gợi ý đường","Suggest path"],
 ["Bấm để xem chỉ số. Bấm đúp cùng một node để chọn nhanh một điểm; dùng Gợi ý đường để chọn cả tuyến.","Click to inspect. Double-click the same node to allocate one point; use Suggest path for a route."],
 ["Chưa chọn nhánh","No ascendancy selected"],["Mọi class","All classes"],["Cây chung","Shared tree"],
];
extraLabels17.forEach(([vi,en])=>dbText17.set(vi,en));
const siteLabels17=[
 ['Tổng quan','Overview'],['Cây passive','Passive tree'],['Tra cứu','Database'],['Thị trường','Market'],['Sổ tay','Notebook'],
 ['Mở cây passive','Open passive tree'],['Tra skill & vật phẩm','Look up gems and items'],['Mở thị trường','Open market'],['Mở mẫu Cyclone','Open Cyclone example'],
 ['Cập nhật từ GGG','Updates from GGG'],['TIN & BẢN VÁ','NEWS & PATCHES'],['NGUỒN DỮ LIỆU','DATA SOURCES'],
 ['Tra cứu PoE2','PoE2 database'],['Loại','Type'],['Nhóm','Category'],['Tìm nhanh','Quick search'],['Tất cả','All'],['Mọi nhóm','All categories'],['Skill và support','Skill & support gems'],
 ['Vật phẩm','Items'],['Class và Ascendancy','Class & ascendancy'],['Hướng dẫn build','Build guides'],['Dữ liệu gốc theo tab','Raw source tables'],
 ['THÔNG TIN CHI TIẾT','DETAILS'],['Chọn một kết quả','Select a result'],['Đóng chi tiết','Close details'],
 ['Tên gem','Gem name'],['Tên vật phẩm','Item name'],['Thông số skill / support','Skill / support stats'],['Chỉ số từng cấp có trong nguồn','Level-by-level stats from source'],
 ['Nguồn','Source'],['Chi tiết từ nguồn','Source details'],['Chưa có mô tả','No description available'],['Không có kết quả','No results'],
 ['Xem giá Divine','View price in Divine'],['Dùng làm skill 1','Use as skill 1'],['Dòng','Row'],['< Trước','< Previous'],['Sau >','Next >'],
 ['Chọn','Select'],['Xem thêm','Show more'],['Cài đặt','Settings'],['Mở','Open'],['Cấp','Level'],
 ['Tìm passive','Search passives'],['Nhánh chuyển chức','Ascendancy branch'],['Trang build','Build page'],['Cận cảnh nhánh','Zoom to ascendancy'],
 ['Ảnh điểm','Node icons'],['Hiện phần thưởng nhiệm vụ','Show campaign rewards'],
 ['Ghi chú craft','Craft notes'],['Chọn mục tiêu','Choose goal'],['Thêm ghi chú','Add note'],['Tạo mới','Create new'],['Lưu ghi chú','Save note'],
 ['Cập nhật','Update'],['Tìm giá','Find price'],
];
siteLabels17.forEach(([vi,en])=>dbText17.set(vi,en));
const modPatterns17=[
 [/^(.+?) to maximum Life$/i,'$1 Sinh lực tối đa'],
 [/^(.+?) to maximum Mana$/i,'$1 Mana tối đa'],
 [/^(.+?) to maximum Energy Shield$/i,'$1 Lá chắn năng lượng tối đa'],
 [/^(.+?) to (?:maximum )?Spirit$/i,'$1 Tinh thần'],
 [/^(.+?) to Maximum Power Charges$/i,'$1 giới hạn Power Charge'],
 [/^(.+?)% increased Cast Speed$/i,'Tăng $1% tốc độ niệm phép'],
 [/^(.+?)% increased Attack Speed$/i,'Tăng $1% tốc độ đánh'],
 [/^(.+?)% increased Physical Damage$/i,'Tăng $1% sát thương Vật lý'],
 [/^(.+?)% increased (Fire|Cold|Lightning|Chaos|Elemental) Damage$/i,(_,x,k)=>'Tăng '+x+'% sát thương '+element17(k)],
 [/^Adds (.+?) to (.+?) (Physical|Fire|Cold|Lightning|Chaos) Damage$/i,(_,a,b,k)=>'Thêm '+a+' đến '+b+' sát thương '+element17(k)],
 [/^(.+?)% to (all Elemental|Fire|Cold|Lightning|Chaos) Resistances?$/i,(_,a,k)=>a+'% kháng '+element17(k)],
 [/^(.+?)% to all Elemental Resistances per Power Charge$/i,'$1% kháng mọi Nguyên tố mỗi Power Charge'],
 [/^(.+?)% to Critical Hit Chance$/i,'$1% tỉ lệ chí mạng'],
 [/^(.+?)% to Critical Damage Bonus$/i,'$1% sát thương chí mạng cộng thêm'],
 [/^Leeches (.+?)% of Physical Damage as Life$/i,'Hút $1% sát thương Vật lý thành Sinh lực'],
 [/^(.+?) to Level of all Spell Skills$/i,'$1 cấp mọi kỹ năng Phép'],
 [/^(.+?) to Level of all Attack Skills$/i,'$1 cấp mọi kỹ năng Đòn đánh'],
 [/^Level (\S+) (.+)$/i,'$2 cấp $1'],
 [/^(.+?)% increased Immobilisation Buildup$/i,'Tăng $1% tích lũy Bất động'],
 [/^(.+?)% increased Movement Speed$/i,'Tăng $1% tốc độ di chuyển'],
 [/^(.+?) to (Strength|Dexterity|Intelligence)$/i,(_,a,k)=>a+' '+({strength:'Sức mạnh',dexterity:'Khéo léo',intelligence:'Trí tuệ'})[k.toLowerCase()]],
];
function element17(k){return ({physical:'Vật lý',fire:'Lửa',cold:'Băng',lightning:'Sét',chaos:'Hỗn độn',elemental:'Nguyên tố','all elemental':'mọi Nguyên tố'})[k.toLowerCase()]||k}
function translatedModifier17(s){
 if(typeof s!=='string')return '';
 for(const [r,v] of modPatterns17)if(r.test(s))return s.replace(r,v);
 return '';
}
const leaves17=new WeakMap();
const root17=()=>document.querySelector('[data-page=build]');
const surfaces17=()=>[document.getElementById('nav'),document.querySelector('.top'),...document.querySelectorAll('#main > [data-page]:not([hidden])'),document.getElementById('gearModal16'),document.getElementById('rollDialog16'),document.getElementById('gemSelectDialog'),document.getElementById('gmRename')].filter(Boolean);
const native17=e=>e&&e.closest('pre, code,#phaseStrip,#phaseLead,#rollTitle16,.g16name,.g16base,.g16card,.g16tools select option[value]:not([value=""]),.gmSlot strong,[data-test-roll],.rollItem16,.rollAffLine17,[data-l10n-ignore]');
const atlasAttributes=new WeakMap()
const atlasRules=new Set()
function atlasTranslate(raw,el){
 const known=dbText17.get(raw)
 if(known)return text17(raw,known)
 for(const rule of atlasRules){
  const en=rule(raw,el)
  if(en&&en!==raw)return text17(raw,en)
 }
 return null
}
function atlasAttributesFor(area){
 for(const el of area.querySelectorAll('[data-vi][data-en],[placeholder],[title],[aria-label],[data-level]')){
  if(native17(el))continue
  if(el.hasAttribute('data-vi')&&el.hasAttribute('data-en')&&!el.childElementCount){
   const value=navLabel29(el,text17(el.dataset.vi,el.dataset.en))
   if(el.textContent!==value)el.textContent=value
  }
  let state=atlasAttributes.get(el)
  if(!state)atlasAttributes.set(el,state={})
  for(const attr of ['placeholder','title','aria-label','data-level']){
   const val=el.getAttribute(attr)
   if(!val)continue
   const raw=state[attr]?.out===val?state[attr].raw:val
   const out=atlasTranslate(raw,el)??raw
   state[attr]={raw,out}
   if(val!==out)el.setAttribute(attr,out)
  }
 }
}
window.AtlasI18n={
 get language(){return buildLanguage17},
 text:text17,
 register(dict){for(const [vi,en] of Object.entries(dict))dbText17.set(vi,en);redrawLang17()},
 rule(fn){atlasRules.add(fn);redrawLang17();return ()=>atlasRules.delete(fn)},
 refresh:redrawLang17
}

function labelNodes17(area){
 atlasAttributesFor(area);
 const walker=document.createTreeWalker(area,NodeFilter.SHOW_TEXT),all=[];
 for(let n=walker.nextNode();n;n=walker.nextNode())if(!native17(n.parentElement))all.push(n);
 for(const n of all){
  const v=n.nodeValue.trim(),prior=leaves17.get(n),raw=prior&&n.nodeValue===prior.out?prior.raw:v;
  let next=null;
  if(n.parentElement.matches('[data-vi][data-en]'))continue;
  const known=atlasTranslate(raw,n.parentElement);if(known)next=known;
  else if(raw.startsWith('Xem chi tiết ')&&n.parentElement.matches('#catalogRes button')){
   const name=raw.slice('Xem chi tiết '.length);next=text17('Xem chi tiết','View details')+' · '+name;
  }
  else if(n.parentElement.matches('.g16detail li,#catalogDetail li,#catalogDetail dd')){const vi=translatedModifier17(raw);if(vi&&buildLanguage17!=='en')next=text17(vi,raw);else next=raw}
  if(next!=null){const out=n.nodeValue.replace(v,navLabel29(n.parentElement,next));leaves17.set(n,{raw,out});if(n.nodeValue!==out)n.nodeValue=out}
 }
}
let l10Timer17=0;
function redrawLang17(){if(l10Timer17)return;l10Timer17=requestAnimationFrame(()=>{l10Timer17=0;surfaces17().forEach(labelNodes17)})}
function initLang17(){
 if($('buildLang17'))return;document.documentElement.lang=buildLanguage17==='en'?'en':'vi';
 const control=make('select');control.id='buildLang17';control.add(new Option('Việt + English','both'));control.add(new Option('Tiếng Việt','vi'));control.add(new Option('English','en'));control.value=buildLanguage17;control.setAttribute('aria-label','Ngôn ngữ / Language');
 document.querySelector('.top')?.append(append(make('label','Ngôn ngữ / Language','buildLang17'),control));
 control.onchange=()=>{buildLanguage17=control.value;document.documentElement.lang=buildLanguage17==='en'?'en':'vi';try{localStorage.setItem('atlas-build-language',buildLanguage17)}catch{} document.dispatchEvent(new CustomEvent('atlas-build-language'));redrawLang17();};
 const o=new MutationObserver(recs=>{if(recs.some(r=>surfaces17().some(el=>el===r.target||el.contains(r.target))||[...r.addedNodes].some(n=>n.nodeType===1&&['rollDialog16','gearModal16','gemSelectDialog','gmRename'].includes(n.id))||r.type==='attributes'))redrawLang17()});
 o.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['hidden','data-vi','data-en','placeholder','title','aria-label','data-level']});redrawLang17();
}
document.addEventListener('DOMContentLoaded',initLang17,{once:true});

function navLabel29(el,value){
 return el.matches('#nav button')?value.replace(' / ','\n'):value
}
AtlasI18n.register({'Phạm vi':'Scope','Chế độ phân điểm':'Allocation mode','Cây chung + nhánh':'Tree + branch','Chỉ nhánh chuyển chức':'Ascendancy only','Chung / chuyển chức':'Shared + branch','Tên, hiệu ứng hoặc ID':'Name, effect or ID','Nhánh chuyển chức':'Ascendancy'})
const menu29=document.createElement('button')
menu29.id='menu29'
menu29.setAttribute('aria-controls','nav')
const nav29=document.getElementById('nav')
nav29.before(menu29)
function syncMenu29(){
 menu29.setAttribute('aria-expanded',String(nav29.classList.contains('open29')))
 menu29.textContent=(nav29.classList.contains('open29')?'×  ':'☰  ')+(nav29.querySelector('[data-view="'+location.hash.slice(1).replace(/[^a-z0-9]/gi,'')+'"]')||nav29.firstElementChild).textContent.replace('\n',' / ')
}
menu29.onclick=()=>{nav29.classList.toggle('open29');syncMenu29()}
nav29.addEventListener('click',()=>{nav29.classList.remove('open29');syncMenu29()})
new MutationObserver(syncMenu29).observe(nav29,{subtree:true,characterData:true,childList:true})
window.addEventListener('hashchange',syncMenu29)
syncMenu29()
