let plannerTab='gear', fiatRate=null; const gearCache=new Map(); let gearRev=0;
const buildTabs=[['gear','Trang bị'],['skills','Kỹ năng'],['tree','Passive'],['stats','Chỉ số'],['library','Thư viện']];
const presets={ 'Vũ khí 1':'⚔','Vũ khí 2 / khiên':'◈','Bộ vũ khí 2 · Tay chính':'⚔','Bộ vũ khí 2 · Tay phụ':'◈','Mũ':'♜','Giáp':'▦','Găng':'✦','Giày':'⬙','Dây chuyền':'◇','Nhẫn 1':'○','Nhẫn 2':'○','Thắt lưng':'▰','Bao tên':'▲','Focus':'✧','Jewel 1':'◆','Jewel 2':'◆','Bình máu':'✚','Bình mana':'✚','Charm 1':'✦','Charm 2':'✦','Charm 3':'✦'};
const gearTiles=['Mũ','Dây chuyền','Vũ khí 1','Giáp','Vũ khí 2 / khiên','Găng','Thắt lưng','Giày','Nhẫn 1','Nhẫn 2','Bộ vũ khí 2 · Tay chính','Bộ vũ khí 2 · Tay phụ'];
function selectBuildPanel(p){
 if(!buildTabs.some(x=>x[0]===p))p='gear';plannerTab=p;
 $$('[data-build-panel]').forEach(e=>e.hidden=e.dataset.buildPanel!==p);
 $$('[data-planner]').forEach(e=>e.setAttribute('aria-current',String(e.dataset.planner===p)));
 if(p==='tree'){placeTree('build');$('buildTreeWrap').open=true;requestAnimationFrame(()=>fit('class'))}
 if(p==='stats')updateBasics();
}
function drawProfile(d){
 const box=$('plannerProfile');if(!box||!d)return;
 opts($('buildClass'),Object.keys(dbtree.classes),build.class);
 opts($('buildAsc'),[['','Chưa chọn'],...d[1]],build.branch);
 const icon=nodeBy.get(d[0])?.[8];const title=make('strong',build.class+(build.branch?' · '+build.branch:''));const sub=make('small','Cấp '+(Number($('level').value)||build.level||1)+' · '+selected.size+' điểm đã chọn');
 if(icon!=null){const im=make('img');im.src='/art/passive/'+icon;im.alt='Biểu tượng '+build.class;box.replaceChildren(im,append(make('div'),title,sub))}
 else box.replaceChildren(append(make('div'),title,sub))
}
function metric(name,value,sub){return append(make('article',null,'miniMetric'),make('small',name),make('b',value),make('small',sub))}
function updateBasics(){
 if(!dbtree?.classes[build.class])return;
 const d=dbtree.classes[build.class],stat=savedFields('stats');
 const ns=['STR','DEX','INT'], labels=['Sức mạnh','Khéo léo','Trí tuệ'];
 const contribution=[
  x=>'+'+fmt(x*2)+' Sinh lực tối đa',
  x=>'Tăng độ chính xác', 
  x=>'+'+fmt(x*2)+' Mana tối đa'
 ];
 const tiles=ns.map((name,i)=>{
  const b=d[i+2], v=stat[name+' hiện tại'], n=Number(v);
  return metric(name+' · '+labels[i],fmt(b)+' khởi đầu',v&&Number.isFinite(n)?'Hiện tại '+fmt(n)+' · '+contribution[i](n):'Nhập tổng từ nhân vật để so sánh')
 });
 const basics=['Life','Mana','Spirit','Armour','Evasion','Energy Shield','Fire Res','Cold Res','Lightning Res','Chaos Res','Block','Accuracy'];
 const names=['Sinh lực','Mana','Tinh thần','Giáp','Né tránh','Lá chắn năng lượng','Kháng lửa','Kháng lạnh','Kháng sét','Kháng hỗn độn','Chặn đòn','Chính xác'];
 const nums=basics.map((k,i)=>metric(names[i],stat[k]||'—',stat[k]?'Giá trị đã nhập':'Chưa nhập từ game'));
 $('characterBasics').replaceChildren(append(make('div',null,'basicGrid'),...tiles),make('p','Đóng góp STR và INT tính theo hệ số gốc thông thường, không phải Life/Mana tổng sau passive hoặc trang bị. DEX tăng Accuracy.','sub'),append(make('div',null,'basicGrid compact'),...nums));
}
async function fillGear(){
 const holder=$('gearBoard');if(!holder)return;
 const currentId=++gearRev;
 const values=savedFields('gear');
 let list=[];
 for(const slot of gearTiles){
  const label=values[slot];const tile=btn('',()=>{selectBuildPanel('gear');const ip=[...$('gear').querySelectorAll('input')].find(e=>e.dataset.key===slot);ip?.scrollIntoView({block:'center'});ip?.focus()},'gearTile');
  const pic=make('span',presets[slot]||'◇','iconTile');tile.append(pic,append(make('span'),make('small',slot),make('b',label||'Chưa chọn')));list.push(tile);
  if(label){
   const name=label.trim();
   if(!gearCache.has(name))gearCache.set(name,get('item-icon',{name}).catch(()=>[]));
   void gearCache.get(name).then(results=>{
    if(currentId!==gearRev||results.length!==1)return;
    const im=make('img');im.src='/art/item/'+results[0].art;im.alt=results[0].label;pic.replaceChildren(im);
   });
  }
 }
 holder.replaceChildren(...list);
}
function updatePlanner(){void fillGear();updateBasics()}
function updateFxCard(fx){
 fiatRate=fx?.usd_vnd??null;
 const feed=fx?.feed||{};
 $('fiatLive').replaceChildren(make('strong',fiatRate?'1 USD ≈ '+fmt(fiatRate)+' VND':'Chưa có tỷ giá'),make('span',fx?.override?' · tỷ giá nhập tay':feed.asof?' · Frankfurter · dữ liệu '+feed.asof:''));
 calcFx();
}
function calcFx(){
 const n=$('fxCalculator').valueAsNumber;
 set('fxConverted',fiatRate&&Number.isFinite(n)&&n>=0?cash(n*fiatRate,'VND'):'—');
}
function initPlanner(){
 $('plannerTabs').replaceChildren(...buildTabs.map(([k,label])=>{const b=btn(label,()=>selectBuildPanel(k));b.dataset.planner=k;return b}));
 const gear=$('gear'), stats=$('stats');
 gear.addEventListener('input',debounce(fillGear,180));stats.addEventListener('input',updateBasics);
 $('level').addEventListener('input',()=>{if(dbtree?.classes[build.class])drawProfile(dbtree.classes[build.class])});
 $('fxCalculator').addEventListener('input',calcFx);
 on('buildClass',()=>{$('klass').value=$('buildClass').value;$('klass').dispatchEvent(new Event('change'));summary();updateBasics()},'change');
 on('buildAsc',()=>{$('asc').value=$('buildAsc').value;$('asc').dispatchEvent(new Event('change'));summary()},'change');
}
let currentTier='mobalytics',tierRows=[],tierToken=0;
async function loadTiers(){
 const t=++tierToken;
 const data=await get('tiers');if(t!==tierToken)return;
 tierRows=data;renderTiers();
}
function renderTiers(){
 if(!tierRows.length)return;
 const selected=tierRows.find(x=>x.id===currentTier)||tierRows[0];currentTier=selected.id;
 $('tierSources').replaceChildren(...tierRows.map(x=>{const b=btn(x.label,()=>{currentTier=x.id;renderTiers()});b.setAttribute('aria-current',String(x.id===currentTier));return b}));
 const c=$('tierClass').value;
 opts($('tierClass'),[['','Mọi class'],...new Set(selected.rows.map(x=>x.class).filter(Boolean))],c);
 const rows=selected.rows.filter(x=>!$('tierClass').value||$('tierClass').value===x.class);
 const p=$('tierBoard');
 p.replaceChildren(append(make('div',null,'heading'),append(make('div'),make('h2',selected.label),make('span',selected.patch?'Patch '+selected.patch:'Patch chưa xác nhận','chip')),link('Xem nguồn gốc ↗',selected.url)),make('p',selected.context),make('p',(selected.date?'Ngày dữ liệu / kiểm tra '+selected.date+' · ':'')+selected.origin,'sub'));
 if(rows.length)p.append(append(make('div',null,'tablewrap'),drawTable(['Tier','Class','Ascendancy','Build','Ghi chú'],rows.map(x=>[x.tier,x.class,x.ascendancy,x.build||'—',x.note]))));
 else p.append(make('p','Không có xếp hạng đã kiểm chứng để hiển thị cho nguồn hoặc class này.'));
}
function initTiers(){
 on('tierClass',renderTiers,'change');
 on('tierRefresh',()=>loadTiers());
}
