'use strict'
;(()=>{
const page=document.querySelector('[data-page="skills"]')
if(!page)return
const $s=id=>page.querySelector('#'+id)
const tr=(vi,en)=>AtlasI18n.text(vi,en)
const types={Skill:['Kỹ năng','Skills'],Spirit:['Ngọc Tinh thần','Spirit Gems'],Class:['Riêng chuyên chức','Ascendancy skills']}
const tags={Spell:'Phép',Minion:'Lính triệu hồi',AoE:'Diện rộng',Physical:'Vật lý',Duration:'Thời hạn',Repeatable:'Có thể lặp',Undead:'Xác sống',Bone:'Xương',Chaos:'Hỗn mang',Persistent:'Duy trì',Fire:'Lửa',Curse:'Lời nguyền',Projectile:'Đạn',Nova:'Tỏa tròn',Detonator:'Kích nổ',Channelling:'Vận sức',Cold:'Lạnh',Buff:'Cường hóa',Totem:'Vật tổ',Payoff:'Tận dụng trạng thái',Lightning:'Sét',Sustained:'Liên tục',Warcry:'Tiếng hét',Attack:'Đòn đánh',Chaining:'Nảy chuyền',Trigger:'Kích hoạt',Fragment:'Mảnh',Plant:'Thực vật',Mark:'Dấu ấn',Staged:'Tích tầng',Wind:'Gió',Sword:'Kiếm',Melee:'Cận chiến',Strike:'Đánh trực tiếp',Travel:'Di chuyển',Conditional:'Có điều kiện',Trap:'Bẫy',Hazard:'Hiểm họa',Remnant:'Tàn dư',Meta:'Kỹ năng chứa ngọc',Slam:'Đập đất',Blocking:'Đỡ đòn',Orb:'Quả cầu',Storm:'Bão',Companion:'Đồng hành',Grenade:'Lựu đạn',Ammunition:'Đạn dược',Merging:'Hợp nhất',Shapeshift:'Biến hình',Werewolf:'Người sói',Bear:'Gấu',Wyvern:'Rồng bay',Aura:'Hào quang',Invocation:'Gọi phép',Herald:'Sứ giả',Banner:'Cờ hiệu',Pack:'Bầy đàn',Command:'Ra lệnh',Bow:'Cung',Spear:'Giáo',Crossbow:'Nỏ','One Hand Sword':'Kiếm một tay','Two Hand Sword':'Kiếm hai tay',Dagger:'Dao găm',Claw:'Vuốt',Flail:'Chùy xích',None:'Tay không','One Hand Axe':'Rìu một tay','Two Hand Axe':'Rìu hai tay','One Hand Mace':'Chùy một tay','Two Hand Mace':'Chùy hai tay',Staff:'Trượng',Talisman:'Bùa thú'}
const translateTag=x=>tr(tags[x]||x,x)
let rows,loading=false,group='Skill',current,cls='',branch='',query=''
// Reuse the previously published art catalog without adding image bytes to the guide.
window.AtlasSkillCatalogArt=name=>rows?.find(r=>r.name===name)||null
function icon(r,size){
 if(!r.image&&(!Number.isInteger(r.art)||r.art<0||r.art>=512)){
  const note=make('small',tr('Chưa có ảnh chính xác','Exact game image unavailable'),'skNoArt')
  note.dataset.artUnavailable='1';note.style.cssText='display:block;max-width:8em;color:#b7c3b9;line-height:1.25;font-size:11px;flex:0 1 auto;white-space:normal'
  const granted=window.AtlasSkillGrantIcon?.(r.name,Math.min(size,42));
  if(granted){const box=make('span',null,'skgNoArtFallback');box.append(note,granted);return box;}
  return note
 }

 const el=document.createElement('span')
 el.className='skIcon';el.style.width=el.style.height=size+'px'
 if(r.image){el.style.backgroundImage='url('+r.image+')';el.style.backgroundSize='contain'}
 else{el.style.backgroundImage='url(./atlas_gems_art.png?v=17)';el.style.backgroundSize=16*size+'px '+32*size+'px';el.style.backgroundPosition=-(r.art%16)*size+'px '+-Math.floor(r.art/16)*size+'px'}
 return el
}
function field(title,value){
 const block=make('div',null,'skField')
 block.append(make('small',title),make('div',value))
 return block
}
function detail(r){
 current=r
 const aside=$s('skDetail');aside.replaceChildren()
 for(const b of $s('skList').children)b.setAttribute('aria-pressed',String(b.row===r))
 if(!r){aside.hidden=true;return}
 aside.hidden=false
 aside.append(icon(r,82),make('h2',r.name),make('p',tr(r.vi,r.en),'skEffect'))

 if(r.name==='Herald of Plague'){
  const box=make('section',null,'skField'),labels=(vi,en)=>tr(vi,en);
  box.dataset.patchSkill='herald-of-plague-101';
  box.append(make('h3',labels('Lan độc khi hạ địch · 1.0.1','Poison spread on kill · 1.0.1')));
  box.append(make('p',labels('Bật kỹ năng (giữ 30 Spirit) với vũ khí võ thuật. Khi chính bạn hạ một địch đang trúng độc, các hiệu ứng Poison của nó có thể lan sang địch gần đó. Chỉ đánh trúng hay gây độc chưa đủ.','Activate the skill using a martial weapon and reserve 30 Spirit. You must kill a poisoned enemy before its poisons can spread to nearby targets. A hit or an application of poison alone does not trigger the spread.')));
  const list=make('ul');for(const [lo,hi,count] of [[8,8,3],[9,16,4],[17,20,5]]){const range=lo===hi?String(lo):lo+'–'+hi;list.append(make('li',labels('Ngọc cấp '+range+': '+count+' mục tiêu gần đó.','Gem level '+range+': '+count+' nearby targets.')))}
  box.append(list,make('p',labels('Dọn quái: gây độc rồi hạ một mục tiêu giữa đám. Gặp boss đứng một mình: không có quái bị hạ ở gần để kích hoạt lan, nên đừng tính cơ chế này thành DPS đơn mục tiêu.','For packs, poison and kill a target among its neighbours. Against an isolated boss there is no nearby kill to trigger a spread: do not add this mechanic to single-target DPS.')));
  for(const [url,vi,en] of [['https://pathofexile2.com/community/post/24252','GGG: thay đổi 1.0.1','GGG: 1.0.1 changes'],['https://poe2db.tw/us/Herald_of_Plague','PoE2DB: bảng cấp ngọc','PoE2DB: levels table']]){
   const a=make('a',labels(vi,en));a.href=url;a.target='_blank';a.rel='noopener noreferrer';box.append(a,document.createTextNode(' '));}
  aside.append(box);
 }
 aside.append(field(tr('Lớp đang xem','Selected class'),cls||r.classes.join(' · ')))
 if(r.branch){
  aside.append(field(tr('Nhánh chuyên chức','Ascendancy'),r.branch),field(tr('Mở bằng nút trên cây','Granted by passive'),r.node+' · #'+r.id))
 }else{
  aside.append(field(tr('Bậc khắc ngọc','Gemcutting tier'),r.tier))
  if(group==='Spirit')aside.append(make('p',tr('Khắc bằng ngọc Spirit chưa cắt. Kiểm tra lượng Spirit còn trống trước khi bật.','Use an Uncut Spirit Gem. Check available Spirit before activation.'),'sub'))
 }
 aside.append(field(tr('Thuộc tính kỹ năng','Skill tags'),r.tags.map(translateTag).join(' · ')))
 if(r.weapons.length)aside.append(field(tr('Vũ khí theo dữ liệu PoB','Weapon types in PoB'),r.weapons.map(translateTag).join(', ')))
 if(matchMedia('(max-width:760px)').matches)aside.append(btn(tr('Về danh sách','Back to list'),()=>$s('skList').scrollIntoView({block:'start'})))
 document.dispatchEvent(new CustomEvent('atlas-skill-detail',{detail:{row:r,panel:aside}}))
}
function update(){
 const pool=rows.filter(r=>!cls||r.classes.includes(cls))
 for(const b of $s('skTypes').children){
  b.textContent=tr(...types[b.value])+' · '+pool.filter(x=>x.type===b.value).length
  b.setAttribute('aria-pressed',String(group===b.value))
 }
 for(const b of $s('skClass').querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.value===cls))
 for(const b of $s('skBranch')?.querySelectorAll('button')||[])b.setAttribute('aria-pressed',String(b.value===branch))
 const list=pool.filter(r=>r.type===group&&(!branch||r.branch===branch)&&match(query,r.index))
 const phrase=fold(query.trim())
 if(phrase){
  const rank=r=>fold(r.name)===phrase?0:fold(r.name).includes(phrase)?1:fold(r.index).includes(phrase)?2:3
  list.sort((a,b)=>rank(a)-rank(b))
 }
 const target=$s('skList')
 target.replaceChildren()
 for(const r of list){
  const b=btn('',()=>{detail(r);if(matchMedia('(max-width:760px)').matches)$s('skDetail').scrollIntoView({block:'start'})})
  b.row=r
  const text=make('span')
  text.append(make('strong',r.name),make('small',r.branch||tr('Bậc','Tier')+' '+r.tier),make('span',tr(r.vi,r.en),'skSummary'))
  b.append(icon(r,46),text);target.append(b)
 }
 $s('skCount').textContent=list.length?list.length+' '+tr('kết quả','results'):branch&&!query?tr('Chưa có nút cấp kỹ năng riêng cho chuyên chức này trong dữ liệu cây.','No skill-granting passive is listed for this ascendancy.'):tr('Không có kỹ năng phù hợp. Thử đổi bộ lọc.','No matching skills. Try another filter.')
 detail(list.includes(current)?current:list[0])
}
function renderSkills(focusFilter=null){
 const top=make('div',null,'eyebrow'),title=make('h1',tr('Kỹ năng','Skills'))
 top.textContent='POE2  /  '+tr('THƯ VIỆN NGỌC','GEM LIBRARY')
 const workspace=make('div',null,'skWorkspace')
 const sidebar=make('aside',null,'panel skFacet')
 sidebar.setAttribute('aria-label',tr('Bộ lọc kỹ năng','Skill filters'))
 const filters=make('div',null,'skFilters'),content=make('div',null,'skContent')
 function groupBox(id,label){
  const block=make('div',null,'skFacetGroup'),heading=make('h3',label,'skFacetHeading'),items=make('div',null,'skFacetTabs')
  heading.id=id+'Heading';items.id=id;items.setAttribute('role','group');items.setAttribute('aria-labelledby',heading.id)
  block.append(heading,items);sidebar.append(block);return items
 }
 function addFacet(parent,name,value,select,active){
  const b=btn(name,select);b.value=value;b.setAttribute('aria-pressed',String(active));parent.append(b);return b
 }
 const tabs=groupBox('skTypes',tr('Loại kỹ năng','Skill type'))
 for(const type of Object.keys(types))addFacet(tabs,tr(...types[type]),type,()=>{
  if(group===type)return;group=type;branch='';query='';renderSkills(['skTypes',type])
 },group===type)
 const classes=groupBox('skClass',tr('Lớp nhân vật','Class'))
 const classChoices=[['',tr('Tất cả lớp','All classes')],...[...new Set(rows.flatMap(x=>x.classes))].sort().map(n=>[n,n])]
 for(const [key,label] of classChoices)addFacet(classes,label,key,()=>{
  if(cls===key)return;cls=key;branch='';renderSkills(['skClass',key])
 },cls===key)
 if(group==='Class'){
  const branches=groupBox('skBranch',tr('Chuyên chức','Ascendancy'))
  const choices=Object.entries(dbtree?.classes||{}).filter(([name])=>!cls||name===cls).flatMap(([,v])=>v[1])
  const granted=rows.filter(x=>x.branch&&(!cls||x.classes.includes(cls))).map(x=>x.branch)
  const branchChoices=[['',tr('Mọi chuyên chức','All ascendancies')],...[...new Set([...choices,...granted])].sort().map(n=>[n,n])]
  if(!branchChoices.some(([key])=>key===branch))branch=''
  for(const [key,label] of branchChoices)addFacet(branches,label,key,()=>{
   if(branch===key)return;branch=key;update()
  },branch===key)
 }
 const q=make('input');q.type='search';q.id='skSearch';q.placeholder=tr('Tên, hiệu ứng, nguyên tố.','Name, effect, element.');q.value=query
 q.oninput=()=>{query=q.value;current=null;update()}
 const label=make('label',tr('Tìm kỹ năng','Search skills'));label.append(q);filters.append(label)
 const note=make('p',group==='Class'?tr('Kỹ năng do nút chuyên chức cấp. Xem tên nút và ID trong khung chi tiết.','Skills granted by ascendancy passives. Select a skill for the node name and ID.'):tr('Lọc theo gợi ý khắc ngọc của từng lớp. Ngọc dùng chung có thể xuất hiện ở nhiều lớp.','Filtered by class gemcutting recommendations. Shared gems can appear in several classes.'),'sub')
 content.append(filters,note)
 content.insertAdjacentHTML('beforeend','<div id="skCount" aria-live="polite"></div><div class="skLayout"><div id="skList"></div><aside class="panel" id="skDetail"></aside></div><p class="sub">PoE2DB · Gemcutting / PoB Community POE2 · © Grinding Gear Games</p>')
 workspace.append(sidebar,content);page.replaceChildren(top,title,workspace)
 update()
 if(focusFilter){
  const [id,key]=focusFilter
  ;[...($s(id)?.querySelectorAll('button')||[])].find(b=>b.value===key)?.focus({preventScroll:true})
 }
}
async function loadSkills(){
 if(page.hidden||loading||rows)return
 loading=true
 page.textContent=tr('Đang tải…','Loading…')
 try{
  const res=await fetch('/skills26.json')
  if(!res.ok)throw Error()
  const invalidRollDodge=new Set(["Navira's Fracturing","Ruzhan's Fury","Kelari's Deception","Kelari's Judgement","Ruzhan's Reckoning","Navira's Well","Navira's Oasis","Ruzhan's Gambit"])
   rows=(await res.json()).map(r=>invalidRollDodge.has(r.name)?{...r,image:null,art:null,missingArtReason:'Shared Roll Dodge art is not this granted skill.'}:r)
  const herald=rows.find(r=>r.name==='Herald of Plague');if(herald){herald.vi='Lan độc sang địch ở gần khi bạn hạ mục tiêu trúng độc.';herald.en='Kill a poisoned target to spread its poison to nearby enemies.'}
  // 1.0.1 made Detonate a spell; keep the original snapshot and unrelated rows intact.
  const detonate=rows.find(r=>r.name==='Detonate'&&r.type==='Skill')
  if(detonate){
   if(!detonate.tags.includes('Spell'))detonate.tags=[...detonate.tags,'Spell']
   detonate.vi='Kích bẫy quanh điểm ngắm';detonate.en='Trigger traps around a target location'
  }
  for(const r of rows)r.index=[r.name,r.vi,r.en,r.branch,r.node,r.id,...r.tags,...r.weapons,...r.tags.map(x=>tags[x]),...r.weapons.map(x=>tags[x])].join(' ')
  cls=typeof build!=='undefined'&&rows.some(r=>r.classes.includes(build?.class))?build.class:''
  renderSkills()
 }catch(err){rows=null;page.replaceChildren(btn(tr('Tải lại kỹ năng','Retry loading skills'),loadSkills));console.error(err)}
 finally{loading=false}
}
new MutationObserver(loadSkills).observe(page,{attributes:true,attributeFilter:['hidden']})
document.addEventListener('atlas-build-language',()=>{if(rows)renderSkills()})
loadSkills()
})()
