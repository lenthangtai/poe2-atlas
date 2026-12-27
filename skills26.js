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
function icon(r,size){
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
}
function update(){
 const pool=rows.filter(r=>!cls||r.classes.includes(cls))
 for(const b of $s('skTypes').children){
  b.textContent=tr(...types[b.value])+' · '+pool.filter(x=>x.type===b.value).length
  b.setAttribute('aria-pressed',String(group===b.value))
 }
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
function renderSkills(){
 const top=make('div',null,'eyebrow'),title=make('h1',tr('Kỹ năng','Skills'))
 top.textContent='POE2  /  '+tr('THƯ VIỆN NGỌC','GEM LIBRARY')
 const filters=make('div',null,'skFilters')
 function control(text,field){const label=make('label',text);label.append(field);filters.append(label)}
 const classes=make('select');classes.id='skClass'
 classes.add(new Option(tr('Tất cả lớp','All classes'),''))
 for(const name of [...new Set(rows.flatMap(x=>x.classes))].sort())classes.add(new Option(name,name))
 classes.value=cls;classes.onchange=()=>{cls=classes.value;branch='';renderSkills()}
 control(tr('Lớp nhân vật','Class'),classes)
 if(group==='Class'){
  const branches=make('select');branches.id='skBranch';branches.add(new Option(tr('Mọi chuyên chức','All ascendancies'),''))
  const choices=Object.entries(dbtree?.classes||{}).filter(([name])=>!cls||name===cls).flatMap(([,v])=>v[1])
  const granted=rows.filter(x=>x.branch&&(!cls||x.classes.includes(cls))).map(x=>x.branch)
  for(const b of [...new Set([...choices,...granted])].sort())branches.add(new Option(b,b))
  branches.value=branch;branches.onchange=()=>{branch=branches.value;update()}
  control(tr('Chuyên chức','Ascendancy'),branches)
 }
 const q=make('input');q.type='search';q.id='skSearch';q.placeholder=tr('Tên, hiệu ứng, nguyên tố…','Name, effect, element…');q.value=query
 q.oninput=()=>{query=q.value;current=null;update()};control(tr('Tìm kỹ năng','Search skills'),q)
 const tabs=make('div',null,'actions');tabs.id='skTypes'
 for(const type of Object.keys(types)){const b=btn('',()=>{group=type;branch='';query='';renderSkills()});b.value=type;tabs.append(b)}
 const note=make('p',group==='Class'?tr('Kỹ năng do nút chuyên chức cấp. Xem tên nút và ID trong khung chi tiết.','Skills granted by ascendancy passives. Select a skill for the node name and ID.'):tr('Lọc theo gợi ý khắc ngọc của từng lớp. Ngọc dùng chung có thể xuất hiện ở nhiều lớp.','Filtered by class gemcutting recommendations. Shared gems can appear in several classes.'),'sub')
 page.replaceChildren(top,title,tabs,filters,note)
 page.insertAdjacentHTML('beforeend','<div id="skCount" aria-live="polite"></div><div class="skLayout"><div id="skList"></div><aside class="panel" id="skDetail"></aside></div><p class="sub">PoE2DB · Gemcutting / PoB Community POE2 · © Grinding Gear Games</p>')
 update()
}
async function loadSkills(){
 if(page.hidden||loading||rows)return
 loading=true
 page.textContent=tr('Đang tải…','Loading…')
 try{
  const res=await fetch('/skills26.json')
  if(!res.ok)throw Error()
  rows=await res.json()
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
