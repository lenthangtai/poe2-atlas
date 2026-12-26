'use strict';
// The source download is local, digest-checked, and never written into the user's personal build on GET.
let source20=null;
function openOfficial20(id){
 const p=source20?.phases.find(x=>x.id===id);if(!p)return;
 const next={...blank(),...structuredClone(p.data),title:source20.title,phases:structuredClone(source20.phases),activePhase:p.id};
 switchBuild(next);go('build');selectBuildPanel('tree');
 $('buildTreeWrap').open=true;
 say('Đã mở bản nháp từ tệp xuất. Bấm Lưu build nếu muốn giữ.');
 requestAnimationFrame(()=>document.getElementById('phaseBox')?.scrollIntoView({block:'start',behavior:'smooth'}));
}
async function showOfficial20(open=false){
 const panel=$('mobaOfficial20');if(!panel)return;
 if(!source20)source20=await get('official-build');
 const h=make('h2','Cyclone / Charged Slash · Ronarray 1.0'),p=make('p','Cây passive lấy từ nút Download Build File trên Mobalytics ngày 21/12/2026. Bản nhập này chỉ điền cây, không tự điền kỹ năng hay trang bị.','sub');
 const trace=append(make('div',null,'actions'),link('Hướng dẫn gốc · Mobalytics ↗',source20.source),link('Cây gốc · GGG 1.0.0 ↗',source20.treeSource));
 const legend=make('p','Điểm chung và Ascendancy theo đúng file. File chỉ đánh dấu một bộ vũ khí (W1), không có danh sách riêng cho W2/W3; không suy từ màu trong bài viết.','sub');
 const data=source20.variants.map(a=>{
  const b=btn(a.empty?'Xem mốc không có cây':'Mở cây '+a.label,()=>openOfficial20(a.id),a.empty?'':'primary');b.dataset.mobaVariant=a.id;
  return [a.label,a.empty?'Không có cây trong file':a.main,a.asc,a.sets['1'],a.raw,b];
 });
 const table=append(make('div',null,'tablewrap'),drawTable(['Mốc nguồn','Cây chung','Nhánh','W1','Bản ghi gốc','Đọc cây'],data));
 panel.replaceChildren(make('div','BẢN XUẤT GỐC · LOCAL','eyebrow'),h,p,legend,trace,table);
 if(open)openOfficial20(source20.variants[0].id);
}
function initOfficial20(){
 const landing=$('mobaOpen20');if(!landing)return;
 landing.onclick=async()=>{try{if(!dbtree)throw Error('Chờ tải dữ liệu cây.');await showOfficial20(true)}catch(e){say(e.message)}};
 const library=document.querySelector('[data-planner=library]');
 library?.addEventListener('click',()=>{showOfficial20().catch(e=>{$('mobaOfficial20').replaceChildren(make('p',e.message))})});
}
document.addEventListener('DOMContentLoaded',initOfficial20,{once:true});
