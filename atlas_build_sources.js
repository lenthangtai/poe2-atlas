(()=>{'use strict';
const $=s=>document.querySelector(s),t=(a,b)=>window.atlasBuildText17?.(a,b)??a;
const e=(tag,text)=>{let el=document.createElement(tag);if(text!=null)el.textContent=text;return el};
const btn=(s,fn)=>{const b=e('button',s);b.type='button';b.addEventListener('click',fn);return b};
let box,data,load,attention,selection=null;
const nodeLink='https://mobalytics.gg/poe-2/builds/cyclone-duelist-build-leveling-starter';
function link(url,label){const a=e('a',label);a.href=url;a.rel='noreferrer noopener';a.target='_blank';return a}
function elText(vi,en){return t(vi,en)}
async function localCopy(b,info){
 if(!b||!dbtree.classes[b.class])throw Error(t('Class không có trong dữ liệu Atlas.','Class is not in the Atlas dataset.'));
 const branch=dbtree.classes[b.class][1].includes(b.branch)?b.branch:'';
 const raw=Array.isArray(b.nodes)?b.nodes:[],used=[...new Set(raw.filter(k=>nodeBy.has(k)&&[null,branch].includes(nodeBy.get(k)[7])))];
 const note=t('Nguồn: ','Source: ')+info.author+' · '+info.source+'\n'+t('Bản cây trong tệp: ','Tree version from file: ')+(info.patch||t('Chưa rõ','Unknown'))+' · '+used.length+'/'+raw.length+' passive IDs.';
 switchBuild({...blank(),title:b.title,class:b.class,branch,level:Number(b.level)||1,gear:b.gear||{},skills:b.skills||{},nodes:used,note,link:info.source||''});
 selectBuildPanel('gear');say(t('Đã mở bản sao nháp. Bấm Lưu build nếu muốn giữ.','Draft copy opened. Save Build to keep it.'));
}
function card(x){
 const a=e('article');a.className='bs18Card';a.append(e('h3',x.title),e('p',x.author+' · '+x.license+' · '+x.class+' / '+x.branch+' · Lv '+x.level));
 a.append(e('p',t('Bản cây: ','Tree version: ')+(x.patch||'—')+' · '+x.gear+' '+t('ô đồ','gear slots')+' · '+x.skills+' '+t('nhóm gem','gem groups')+' · '+x.matched+'/'+x.nodes+' '+t('passive khớp Atlas','matching passives')));
 const menu=e('div');menu.className='bs18Actions';const preview=btn(t('Xem build','Preview'),async()=>{try{const v=await get('build-source',{id:x.id});selection=v;previewData(a,v)}catch(err){attention.textContent=err.message}});
 menu.append(preview,link(x.source,t('Nguồn gốc','Source')));a.append(menu);return a;
}
function previewData(a,v){
 let old=a.querySelector('.bs18Details');if(old)old.remove();
 const panel=e('section');panel.className='bs18Details';
 panel.append(e('p',t('Đây là bản nguồn để tham khảo, không phải build meta tự động.','This is a source snapshot, not an automatic meta build.')));
 for(const [key,rows] of [[t('Trang bị','Equipment'),v.build.gear],[t('Kỹ năng','Skills'),v.build.skills]]){
  if(!rows||!Object.keys(rows).length)continue;
  const d=e('details');d.open=true;d.append(e('summary',key));const ul=e('ul');for(const [k,v] of Object.entries(rows))ul.append(e('li',k+' · '+v));d.append(ul);panel.append(d);
 }
 const copy=btn(t('Mở thành bản sao nháp','Open as draft copy'),async()=>{try{await localCopy(v.build,v)}catch(e){attention.textContent=e.message}});
 copy.className='primary';panel.append(copy);a.append(panel);
}
function importer(){
 const wrap=e('details');wrap.className='bs18Import';
 wrap.append(e('summary',t('Nhập bản bạn đã xuất từ nguồn khác','Import your exported build')));
 wrap.append(e('p',t('Dán mã PoB từ nút Copy Code hoặc chọn tệp PoB XML, TXT hay Atlas JSON. Mã chỉ gửi tới Atlas trên máy này; không quét website và không tự lưu.','Paste the PoB export from Copy Code, or select PoB XML, TXT, or Atlas JSON. Atlas reads it locally: nothing is crawled or auto-saved.')));
 wrap.append(link(nodeLink,t('Mở guide Cyclone để lấy mã PoB','Open Cyclone guide for PoB code')));
 const ta=e('textarea');ta.maxLength=600000;ta.rows=3;ta.placeholder=t('Dán mã PoB tại đây','Paste PoB code here');ta.setAttribute('aria-label',t('Mã PoB','PoB code'));
 const f=e('input');f.type='file';f.accept='.xml,.txt,.json,.pob';f.setAttribute('aria-label',t('Tệp xuất build','Build export file'));
 const inp=e('input');inp.maxLength=90;inp.placeholder=t('Tên bản nháp (tùy chọn)','Draft name (optional)');inp.setAttribute('aria-label',t('Tên bản nháp','Draft name'));
 const res=e('p');res.setAttribute('role','status');
 const imp=btn(t('Đọc và mở bản nháp','Read and open a draft'),async()=>{
  const file=f.files?.[0];let content=ta.value.trim();if(!content&&file){if(file.size>600000){res.textContent=t('Tệp quá 600 KB.','File exceeds 600 KB.');return}content=await file.text()}
  if(!content){res.textContent=t('Cần mã PoB hoặc tệp xuất.','Enter an export code or file.');return}
  try{imp.disabled=true;const name=inp.value.trim()||file?.name||t('Bản xuất cá nhân','Personal export');
   const b=await post('phase-file',{name,content});if(inp.value.trim())b.title=inp.value.trim();
   await localCopy(b,{author:t('Tệp người dùng','User export'),source:'',patch:''});
  }catch(err){res.textContent=err.message}finally{imp.disabled=false}
 });
 wrap.append(ta,f,inp,imp,res);return wrap;
}
function render(){
 if(!box)return;let s=e('h2',t('Build từ nguồn đã kiểm tra','Verified source builds'));attention=e('p');attention.setAttribute('role','status');
 box.replaceChildren(s,e('p',t('Bản nguồn lưu riêng. Xem dữ liệu thật rồi mở bản sao; không ghi đè build đã lưu.','Source snapshots are separate. Preview their data and open a copy; saved builds are not overwritten.')),attention);
 if(data?.length){let l=e('div');l.className='bs18Grid';l.append(...data.map(card));box.append(l)}
 else{attention.textContent=t('Chưa có build nguồn để mở.','No source snapshots available yet.')}
 box.append(importer());
}
function boot(){
 const home=$('[data-build-panel=library]');if(!home)return;
 box=e('section');box.id='buildSources18';home.prepend(box);render();
 const start=()=>{if(!home.hidden&&!load){load=get('build-sources').then(a=>{data=a;render()}).catch(x=>{attention.textContent=x.message;load=null})}};
 new MutationObserver(start).observe(home,{attributes:true,attributeFilter:['hidden']});start();
 document.addEventListener('atlas-build-language',render);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();