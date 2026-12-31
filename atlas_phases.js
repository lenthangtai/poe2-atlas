'use strict';
// Atlas stages: only draft edits in memory until Save; stage values are independent deep copies.
const stageActs16=['ACT 1','ACT 2','ACT 3','ACT 4–6','Early Endgame','Endgame','Late Endgame'];
const stageLevels16=['Cấp 1–23','Cấp 23–46','Cấp 46–65','Early Endgame','Endgame','Late Endgame'];
const phaseKeys16=['class','branch','nodes','passiveOptions','weaponNodes','level','budget','gear','gearPriority','gearRolls','skills','stats','note','link','sourceEquipment158','equipmentView158'];
const copy16=x=>JSON.parse(JSON.stringify(x));
const newPhaseId16=()=>'p'+crypto.randomUUID().replaceAll('-','').slice(0,17);
function snap16(src){const out={gearPriority:[],gearRolls:{},passiveOptions:{},weaponNodes:{},sourceEquipment158:{},equipmentView158:1};for(const k of phaseKeys16)if(src[k]!==undefined)out[k]=copy16(src[k]);return out}
function empty16(src){return {...snap16(blank()),class:src.class,branch:src.branch||'',gearPriority:[],gearRolls:{},link:src.link||''}}
function pack16(label,data){return {id:newPhaseId16(),label,day:'',data:snap16(data)}}
function template16(src,names){return names.map(label=>pack16(label,empty16(src)))}
function setupPhase16(b){
 if(Array.isArray(b.phases)&&b.phases.length){b.phases=b.phases.filter(p=>p&&p.data&&typeof p.label==='string'&&p.id).slice(0,24);}
 if(!Array.isArray(b.phases)||!b.phases.length){const old=Boolean(b.id||b.import_type||Object.keys(b.gear||{}).length||Object.keys(b.skills||{}).length||b.nodes?.length||b.note);
  const base=pack16('Build gốc',b);base.kind='base';b.phases=[base];
 }
 for(const p of b.phases){if(!['act','base','custom','level','date'].includes(p.kind))p.kind=/^ACT\b/i.test(p.label)?'act':p.label==='Build gốc'?'base':'custom';}
 const a=b.phases.find(p=>p.id===b.activePhase)||b.phases[0];b.activePhase=a.id;Object.assign(b,snap16(a.data));
}
function active16(){return build.phases?.find(p=>p.id===build.activePhase)}
function collectPhase16(){let p=active16();if(p)p.data=snap16(build);return build}
function switchPhase16(id,collect=true){
 if(!build.phases?.some(p=>p.id===id))return;
 if(collect)gather();
 build.activePhase=id;const phase=active16();Object.assign(build,snap16(phase.data));selected=new Set(build.nodes||[]);
 opts($('klass'),Object.keys(dbtree.classes),build.class);syncBranch();$('treeScope').value='common';current=null;target=null;path=[];applyBuild();if(treeShown())renderTree(true);drawPhase16();
}
function mark16(p){let d=p.data;return [Object.values(d.gear||{}).filter(Boolean).length,Object.values(d.skills||{}).filter(Boolean).length,(d.nodes||[]).length]}
function drawPhase16(){
 const box=$('phaseStrip'),p=active16();if(!box||!p)return;
 box.replaceChildren(...build.phases.map((v,i)=>{let b=btn(v.label,()=>switchPhase16(v.id),'phaseChip');b.dataset.phase=v.id;b.setAttribute('aria-pressed',String(v.id===p.id));b.title=v.label+(v.day?' · '+v.day:'');return b}));
 const m=mark16(p);set('phaseLead',p.label+(p.day?' · '+p.day:''));set('phasePosition','MỐC '+(1+build.phases.indexOf(p))+' / '+build.phases.length);
 set('phaseCounts',m[0]||m[1]||m[2]?m[0]+' món · '+m[1]+' nhóm kỹ năng · '+m[2]+' điểm passive':'Chưa chọn trang bị, kỹ năng hoặc điểm passive cho mốc này.');
 $('phaseEditLabel').value=p.label;$('phaseEditDay').value=p.day||'';
 $('phaseNext').disabled=p===build.phases.at(-1);$('phasePrev').disabled=p===build.phases[0];
 $('phaseBack').disabled=p===build.phases[0];$('phaseAhead').disabled=p===build.phases.at(-1);
 const existing=build.phases.map(v=>v.label.toLocaleLowerCase());
 const names=[...new Set([...stageLevels16,...stageActs16,'ACT 4','ACT 5','ACT 6'])].filter(s=>!existing.includes(s.toLocaleLowerCase()));
 opts($('phasePreset'),[['','Tự đặt tên'],...names],''); 
 requestAnimationFrame(()=>{let b=box.querySelector('[aria-pressed=true]');if(!b)return;if(b.offsetLeft<box.scrollLeft||b.offsetLeft+b.offsetWidth>box.scrollLeft+box.clientWidth)box.scrollLeft=b.offsetLeft-box.clientWidth/2+b.offsetWidth/2});
}
function shift16(dir){const arr=build.phases,i=arr.indexOf(active16());if(!arr[i+dir])return;[arr[i+dir],arr[i]]=[arr[i],arr[i+dir]];drawPhase16()}
function relativePhase16(dir){const p=build.phases[build.phases.indexOf(active16())+dir];if(p)switchPhase16(p.id)}
function initPhase16(){
 on('phaseFile',async()=>{
  const f=$('phaseImportFile').files?.[0];if(!f)throw Error('Chọn file PoB XML, TXT hoặc Atlas JSON trước.');
  if(build.phases.length>=24)throw Error('Build đã có 24 mốc.');
  if(f.size>600000)throw Error('File quá lớn; tối đa 600 KB cho một mốc.');
  const owner=build.phases, raw=await f.text(), result=await post('phase-file',{name:f.name,content:raw});
  if(build.phases!==owner)throw Error('Build đã đổi. Chọn lại file để nhập.');
  if(result.class!==build.class)throw Error('Class trong file ('+result.class+') không khớp build đang mở ('+build.class+').');
  gather();let label=($('phaseFileLabel').value.trim()||f.name.replace(/\.[^.]+$/,'')).slice(0,52)||'Bản nhập';const stem=label;
  for(let i=2;build.phases.some(v=>v.label.toLowerCase()===label.toLowerCase());i++)label=stem+' ('+i+')';
  const p=pack16(label,result);build.phases.push(p);switchPhase16(p.id,false);$('phaseImportFile').value='';$('phaseFileLabel').value='';
  $('phaseManage').open=false;say('Đã nhập một mốc từ file; bấm Lưu build để giữ.');});

 on('phasePrev',()=>relativePhase16(-1));on('phaseNext',()=>relativePhase16(1));
 on('phaseBack',()=>shift16(-1));on('phaseAhead',()=>shift16(1));
 on('phaseEditApply',()=>{gather();const p=active16(),name=$('phaseEditLabel').value.trim();if(!name)throw Error('Nhập tên mốc.');if(build.phases.some(x=>x!==p&&x.label.toLocaleLowerCase()===name.toLocaleLowerCase()))throw Error('Tên mốc đã tồn tại.');p.label=name;p.day=$('phaseEditDay').value;drawPhase16();say('Đã cập nhật mốc trong bản nháp.');});
 on('phaseAppend',()=>{if(build.phases.length>=24)throw Error('Mỗi build hỗ trợ tối đa 24 mốc.');const label=$('phaseNewLabel').value.trim()||$('phasePreset').value||$('phaseNewDay').value;if(!label)throw Error('Chọn mốc gợi ý, nhập tên hoặc ngày.');if(build.phases.some(x=>x.label.toLocaleLowerCase()===label.toLocaleLowerCase()))throw Error('Mốc này đã có trên thanh lộ trình.');gather();const p=pack16(label,$('phaseSeed').value==='clone'?build:empty16(build));p.day=$('phaseNewDay').value;p.kind=$('gmPhaseKind')?.value||'custom';build.phases.push(p);switchPhase16(p.id,false);$('phaseNewLabel').value='';$('phaseNewDay').value='';$('phaseManage').open=false;say('Đã thêm mốc, chưa lưu trên trình duyệt.');});
 $('phaseStrip').addEventListener('keydown',ev=>{if(ev.key==='ArrowLeft'||ev.key==='ArrowRight'){ev.preventDefault();relativePhase16(ev.key==='ArrowLeft'?-1:1);$('phaseStrip').querySelector('[aria-pressed=true]')?.focus()}});
 document.querySelector('[data-page=build]').addEventListener('input',ev=>{if(!active16()||ev.target.closest('#phaseBox'))return;requestAnimationFrame(refreshPhaseCount16)});
}
function refreshPhaseCount16(){
 const p=active16();if(!p||!$('phaseCounts'))return;const m=[Object.keys(savedFields('gear')).length,Object.keys(savedFields('skills')).length,selected.size];
 set('phaseCounts',m.some(x=>x)?m[0]+' món · '+m[1]+' nhóm kỹ năng · '+m[2]+' điểm passive':'Chưa chọn trang bị, kỹ năng hoặc điểm passive cho mốc này.');
}
function seedCyclone16(b){
 const stages=template16(b,stageLevels16);
 const baseNote='Mốc lên cấp tham khảo cấu trúc guide Ronarray. Phần chưa có dữ liệu được để trống để tự hoàn thiện.';
 stages.forEach((p,i)=>{p.data.level=[1,23,46][i]||1;p.data.note=baseNote;});
 stages[0].data.skills={'1':'Charged Slash'};stages[0].data.note='Guide dùng Charged Slash trong lúc lên cấp. Các ô trang bị và passive chưa được nhập.';
 stages.at(-1).data.skills={'1':'Cyclone','2':'Engage','3':'Berserk','4':'Parry'};stages.at(-1).data.gear={'Nhẫn 1':"Berek's Grip",'Thắt lưng':"Ryslatha's Coil"};
 stages.at(-1).data.note='Ví dụ cuối game: các tên món và kỹ năng này có trong guide Cyclone của Ronarray. Đây là một số lựa chọn tham khảo, không phải bộ trang bị bắt buộc hay toàn bộ bản xuất PoB.';
 b.phases=stages;b.activePhase=stages[0].id;
}