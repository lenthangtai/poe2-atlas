let atlasArt=true, artBusy=0, atlasDetailNo=0;
const $atlasArt=new Map();
function treeShown(){
 return view==='tree'||(view==='build'&&!$('buildTreeWrap').hidden&&$('buildTreeWrap').open);
}
function placeTree(v){
 const root=$(v==='build'?'buildTreeSlot':'treeHome');
 if($('treeWorkspace').parentElement!==root)root.append($('treeWorkspace'));
}
function artUrl(n){return '/art/passive/'+n}
function styleNodeArt(base,n){
 if(n[8]==null)return;
 const pic=make('img');pic.src=artUrl(n[8]);pic.alt='Biểu tượng '+n[1];
 base.append(append(make('div',null,'artlead'),pic));
}
function paintArt(n,x,y,r){
 const id=n[8];
 if(!atlasArt||id==null||r<3.75&&n[0]!==current)return;
 const double=n[0]===current?Math.max(14,r*1.15):r*1.06;
 if(s<.075&&n[0]!==current&&!['Keystone','Socket','Ascendancy','Class'].includes(n[3]))return;
 let img=$atlasArt.get(id);
 if(!img&&artBusy<10){
  img=new Image();$atlasArt.set(id,img);artBusy++;
  img.onload=()=>{artBusy--;if(treeShown())schedule()};img.onerror=()=>{artBusy--;img.bad=true;schedule()};
  img.src=artUrl(id)
 }
 if(img?.complete&&img.naturalWidth&&!img.bad){
  ctx.save();ctx.beginPath();ctx.arc(x,y,double,0,Math.PI*2);ctx.clip();
  ctx.drawImage(img,x-double,y-double,double*2,double*2);ctx.restore();
  ctx.beginPath();ctx.arc(x,y,double+.45,0,Math.PI*2);ctx.lineWidth=selected.has(n[0])?1.5:.6;ctx.strokeStyle=selected.has(n[0])?'#a5dcad':'#9f885b';ctx.stroke();
 }
}
const FIELDS={
 castTime:'Thời gian thi triển (giây)',cooldown:'Hồi chiêu (giây)',attackTime:'Thời gian tấn công (giây)',attackSpeed:'Hệ số tốc độ tấn công (giá trị nguồn)',
 critChance:'Tỉ lệ chí mạng (giá trị nguồn)',damageEffectiveness:'Hệ số hiệu quả sát thương (giá trị nguồn)',baseMultiplier:'Hệ số sát thương gốc (giá trị nguồn)',
 storedUses:'Lượt tích trữ',costMultiplier:'Hệ số chi phí (giá trị nguồn)',manaMultiplier:'Hệ số mana (giá trị nguồn)',levelRequirement:'Cấp yêu cầu',mana:'Mana',life:'Sinh lực',spirit:'Tinh thần',reservation:'Dự trữ',duration:'Thời gian hiệu lực'
};
const cleanMechanics=x=>String(x).replace(/\[([^|\]]+)\|([^\]]+)\]/g,'$2').replace(/\[([^|\[\]]+)\]/g,'$1');
function detailRows(pairs){
 const d=make('dl');
 for(const {label,value} of pairs){
  if(value==null||value==='')continue;
  append(d,make('dt',label),make('dd',cleanMechanics(value).replaceAll(' • ','\n• ')));
 }
 return d
}
function closeCatalogPane(){const p=document.getElementById('catalogDetail'); if(p?.dataset.open==='yes'){++atlasDetailNo;p.dataset.open='no';p.replaceChildren(make('h2','Chọn một kết quả'));}}
function variant(box,g){
 const rows=Object.entries(g.stats||{}).filter(([k])=>k in FIELDS&&(k!=='castTime'||g.tags?.includes('Spell'))).map(([k,v])=>({label:FIELDS[k],value:v}));
 if(g.weapons?.length)rows.push({label:'Vũ khí tương thích',value:g.weapons.join(' · ')});
 if(g.tags?.length)rows.push({label:'Nhóm kỹ năng',value:g.tags.join(' · ')});
 for(const [k,label] of [['requireSkillTypes','Yêu cầu nhóm'],['excludeSkillTypes','Loại trừ nhóm'],['addSkillTypes','Thêm nhóm']])if(g.support?.[k]?.length)rows.push({label,value:g.support[k].join(' · ')});
 rows.push({label:'Mã kỹ năng',value:g.internal});
 box.replaceChildren(detailRows(rows));
 if(g.levels?.length){
  const levels=make('details'), ds=make('div',null,'tablewrap');levels.append(make('summary','Chỉ số từng cấp có trong nguồn'));
  const ks=Object.keys(FIELDS).filter(k=>g.levels.some(z=>Object.hasOwn(z,k)));
  ds.append(drawTable(['Cấp gem',...ks.map(k=>FIELDS[k])],g.levels.map(z=>[z.level,...ks.map(k=>z[k]??'—')])));
  levels.append(ds);box.append(levels)
 }
}
async function showCatalogDetail(id){
 const own=++atlasDetailNo,box=$('catalogDetail');
 box.dataset.open='yes';box.replaceChildren(make('p','Đang đọc bản ghi trong SQLite…'));
 try{
  const a=await get('detail',{id});if(own!==atlasDetailNo)return;
  const close=btn('Đóng chi tiết',()=>{++atlasDetailNo;box.dataset.open='no';box.replaceChildren(make('h2','Chọn một kết quả'))});
  box.replaceChildren(); append(box,append(make('div',null,'heading'),make('span',a.grp,'chip'),close),make('h2',a.name));
  const media=catalogMediaGear16({...a,id});
  if(media){media.classList.add('g16catalogArtLead');box.append(media)}
  else if(a.art!=null){const pic=make('img');pic.src=artUrl(a.art);pic.alt='Biểu tượng '+a.name;box.append(append(make('div',null,'artlead'),pic));}
  if(a.fields?.length)box.append(detailRows(a.fields));
  else if(a.details)box.append(make('p',cleanMechanics(a.details)));
  if(a.kind==='gem'){
   append(box,make('h3','Thông số skill / support'));
   if(a.variants?.length){
    const out=make('div'); if(a.variants.length>1){
     const sel=make('select');sel.setAttribute('aria-label','Biến thể kỹ năng');
     opts(sel,a.variants.map((g,i)=>[String(i),g.internal]),'0');sel.onchange=()=>variant(out,a.variants[+sel.value]);box.append(sel);
    }
    variant(out,a.variants[0]);box.append(out);
    box.append(make('small','Thông số được đọc từ Path of Building · '+(a.stats_updated||'không ghi thời điểm')+'. Không tự suy ra chỉ số thiếu.'));
   }else{
    box.append(make('p','Bản ghi này chưa ghép được bộ số theo tên. Chỉ hiện các dữ kiện có trong bộ nguồn; không lấy số của gem khác.'));
   }
  }
  if(a.is_index)box.append(make('p','Bản ghi danh mục: tên, class, nhánh, tác giả và patch. Không phải bài hướng dẫn đầy đủ. Nhập bản xuất PoB được phép vào thư viện để xem cả trang bị, skill và passive.'));
  if(a.source)append(box,make('p','Nguồn: '+(new URL(a.source)).hostname,'sub'));
  box.scrollTop=0;
 }catch(err){if(own===atlasDetailNo)box.replaceChildren(make('p',err.message),btn('Đóng chi tiết',()=>box.dataset.open='no'))}
}
const GEAR_HELP=[
 ['Tay chính / tay phụ','Cận chiến: kiếm, rìu, chùy, giáo, dao găm. Tầm xa: cung và nỏ. Phép hoặc triệu hồi: wand, staff, sceptre. Khiên, focus hoặc bao tên tùy bộ vũ khí và điều kiện. Kiểm tra loại một tay/hai tay và yêu cầu của skill.'],
 ['Giáp, mũ, găng, giày','Nhóm phòng thủ vật lý (Armour), né tránh (Evasion), lá chắn năng lượng (Energy Shield) hoặc lai. Kiểm tra base và yêu cầu STR/DEX/INT. Giày có thể có tốc độ di chuyển, nhưng hãy đọc mod thực tế.'],
 ['Trang sức và đồ phụ','Nhẫn, dây chuyền, thắt lưng có thể bù kháng và chỉ số. Jewel nằm trong ổ trên cây. Charm có điều kiện kích hoạt; bình máu/mana và charm không phải cùng một slot.'],
 ['Dòng chỉ số và độ hiếm','Đọc Normal, Magic, Rare, Unique; xem implicit, explicit, cấp vật phẩm và yêu cầu đeo riêng. Unique không mặc định mạnh hơn rare, và một tên có thể đi kèm nhiều base/biến thể.'],
];
const ATTR_HELP=[
 ['STR · DEX · INT','Sức mạnh, Khéo léo và Trí tuệ. Theo dõi yêu cầu trang bị và gem. Atlas hiển thị chỉ số khởi đầu từ class; tổng hiện tại lấy từ nhân vật bạn nhập.'],
 ['Life · Mana · Spirit','Sinh lực, tài nguyên sử dụng kỹ năng và tài nguyên dành cho các hiệu ứng duy trì. Đọc đúng chi phí của từng gem; không lấy số từ một build khác.'],
 ['Armour · Evasion · Energy Shield · Block','Các lớp phòng thủ riêng, không cộng trực tiếp thành một tỷ lệ. Armour hữu ích trước một số sát thương trúng đòn tùy cơ chế; Evasion liên quan việc né và Energy Shield là một lớp hấp thụ riêng.'],
 ['Kháng nguyên tố và hỗn độn','Kiểm tra Fire, Cold, Lightning và Chaos riêng. Phân biệt kháng đang có, mức tối đa và phần vượt mức. Điền số sau khi thay trang bị.'],
 ['Accuracy · Crit · DPS','Độ chính xác, chí mạng và sát thương theo giây phụ thuộc skill và bối cảnh. Dùng đúng weapon set, buff và mục tiêu trước khi so hai con số. Atlas lưu giá trị, không giả lập DPS.']
];
async function refreshImports(force=false){
 const all=force?await post('import-refresh',{}):await get('build-imports'),out=$('importList');
 out.replaceChildren();
 if(!all.length){out.append(make('p','Chưa có file build đã nhập. Danh mục hướng dẫn nằm ở Tra cứu → Hướng dẫn build.','sub'));return;}
 for(const a of all){
  const b=a.build, row=make('article',null,'line');
  row.append(make('strong',b?.title||a.filename),make('p',(b?(b.class||'Chưa có class')+' · '+(b.branch||'Cây chung')+' · '+(b.nodes?.length||0)+' điểm · '+(b.import_type||'Build')+' · ':'')+a.filename));
  if(a.error)row.append(make('p','Lần đọc mới: '+a.error+(b?' · Vẫn giữ bản hợp lệ trước.':''),'sub'));
  if(b){
   const more=make('details');more.append(make('summary','Xem trang bị, skill và điểm đã nhập'));
   const rows=Object.entries(b.gear||{}).map(([label,value])=>({label,value}));
   for(const [key,value] of Object.entries(b.skills||{}))rows.push({label:'Nhóm skill '+key,value});
   rows.push({label:'Cấp',value:b.level||'Không có trong nguồn'},{label:'ID passive',value:Array.isArray(b.nodes)&&b.nodes.length?b.nodes.join(', '):'Không có ID explicit trong bản xuất'});
   more.append(detailRows(rows));
   const mods=Object.values(b.gear_text||{});
   if(mods.length){
    const detail=make('details');detail.append(make('summary','Dòng chỉ số trang bị từ PoB'));for(const item of mods.slice(0,35)){const text=make('pre',item,'importmods');detail.append(text)}more.append(detail);
   }
   row.append(more);
  }
  if(b)row.append(btn('Dùng bản sao',()=>{
   if(!dbtree.classes[b.class])throw Error('Class không khớp catalog; không đoán class thay bạn.');
   const branch=dbtree.classes[b.class][1].includes(b.branch)?b.branch:'';
   const used=Array.isArray(b.nodes)?b.nodes.filter(k=>nodeBy.has(k)&&[null,branch].includes(nodeBy.get(k)[7])):[];
   const next={...blank(),...b,id:undefined,branch,nodes:used,
    note:(b.note||'')+'\nNhập từ '+a.filename+'. Số điểm khớp dữ liệu cây: '+used.length+'. Kiểm tra khác biệt bản vá trước khi dùng.'};
   switchBuild(next);selectBuildPanel('tree');$('buildTreeWrap').open=true;placeTree('build');renderTree(true);
   say('Đã mở bản sao; bấm Lưu build để giữ riêng.')
  }));
  out.append(row)
 }
}
function initAtlasMore(){
 const controls=[['gearKinds',GEAR_HELP],['basicStats',ATTR_HELP]];
 for(const [id,items] of controls)$(id).replaceChildren(...items.map(([title,body])=>append(make('details'),make('summary',title),make('p',body))));
 on('inlineTree',()=>{selectBuildPanel('tree');placeTree('build');$('buildTreeWrap').open=true;requestAnimationFrame(fit);$('buildTreeWrap').scrollIntoView({behavior:'smooth',block:'start'})});
 $('buildTreeWrap').addEventListener('toggle',()=>{if(treeShown())requestAnimationFrame(fit)});
 on('scanImports',()=>refreshImports(true));
 on('guideCatalog',()=>{$('kind').value='guide';catOffset=0;$('group').replaceChildren();go('catalog')});
 on('artToggle',()=>{atlasArt=!atlasArt;$('artToggle').setAttribute('aria-pressed',String(atlasArt));set('artToggle',atlasArt?'Ảnh điểm':'Ảnh đã tắt');schedule()});
}

