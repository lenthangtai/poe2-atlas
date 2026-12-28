'use strict'
;(()=>{
 const root=document.querySelector('[data-page="guides"]')
 if(!root)return
 const t=(vi,en)=>AtlasI18n.text(vi,en)
 const el=(tag,text,cls)=>make(tag,text,cls)
 const box=(cls,...xs)=>append(el('div',null,cls),...xs)
 const link=(url,name)=>{const x=el('a',name+' ↗');x.href=url;x.target='_blank';x.rel='noopener noreferrer';return x}
 const names={'Vũ khí 1':'Main hand','Vũ khí 2 / khiên':'Off hand','Bộ vũ khí 2 · Tay phụ':'Set 2 off hand','Bộ vũ khí 2 · Tay chính':'Set 2 main hand','Giáp':'Body armour','Mũ':'Helmet','Thắt lưng':'Belt','Găng':'Gloves','Giày':'Boots','Dây chuyền':'Amulet','Nhẫn 1':'Ring 1','Nhẫn 2':'Ring 2','Bình máu':'Life flask','Bình mana':'Mana flask'}
 let feed,skillMap={},opened=null,backY=0,filter='',branch='',mode='',q='',limit=24,loading=false,prev=null
 const selectedPhase=new Map()
 const lang=(vi,en)=>{const div=box('languages28');if(AtlasI18n.language!=='en')div.append(el('div',vi,'vi28'));if(AtlasI18n.language!=='vi'&&(vi!==en||AtlasI18n.language==='en'))div.append(el('div',en,'en28'));return div}
 const phrases38={'Campaign Example':'Ví dụ trong cốt truyện','Alternative':'Phương án khác','New Supports':'Ngọc hỗ trợ mới','Later Campaign':'Cuối cốt truyện','Early Leveling':'Đầu giai đoạn lên cấp','RedMaps':'Bản đồ đỏ','Campaign respec':'Phân lại điểm trong cốt truyện','Level':'Cấp','Twink Poison Burst Arrow Character':'Nhân vật phụ dùng Poisonburst Arrow','Campaign End Character':'Kết thúc cốt truyện','Post-Campaign Start':'Vừa hoàn thành cốt truyện','BV Swap':'Chuyển sang Blade Vortex','Step':'Bước','New Supports':'Ngọc hỗ trợ mới','Late':'Giai đoạn cuối','Mid':'Giai đoạn giữa',
  'Legacy / Ignore for now':'Bản cũ, tạm bỏ qua','Work in Progress':'Đang hoàn thiện','Early/Mid Mapping':'Đầu và giữa giai đoạn bản đồ','End End-Game':'Cuối game nâng cao','Uber Endgame':'Cuối game cấp cao','Early Endgame':'Đầu giai đoạn bản đồ','Mid Endgame':'Giữa giai đoạn bản đồ','Late Endgame':'Cuối game nâng cao','Endgame':'Cuối game','Early Campaign':'Đầu cốt truyện','Campaign Variant':'Bản cốt truyện','Campaign':'Cốt truyện','Early Maps':'Bản đồ đầu tiên','Starting Maps':'Bắt đầu chạy bản đồ','Early Mapping':'Bắt đầu chạy bản đồ','Early Waystones':'Đá dẫn đường đầu tiên','Red Maps':'Bản đồ đỏ','Yellow Maps':'Bản đồ vàng','White Maps':'Bản đồ trắng','Maps':'Bản đồ','Mapping':'Chạy bản đồ','Atlas Progression':'Tiến trình Atlas','League Starter':'Khởi đầu mùa','Starter':'Khởi đầu','Levelling':'Lên cấp','Leveling':'Lên cấp','Low Budget':'Chi phí thấp','Medium Budget':'Chi phí vừa','Mid Budget':'Chi phí vừa','High Budget':'Chi phí cao','Budget':'Tiết kiệm','High Investment':'Đầu tư cao','Mid Investment':'Đầu tư vừa','Full screen':'Toàn màn hình','Default':'Mặc định','Interlude Acts':'Các hồi chuyển tiếp','Interludes':'Các hồi chuyển tiếp','Interlude':'Hồi chuyển tiếp','End of Act':'Cuối hồi','Later Acts':'Các hồi sau','Acts':'Các hồi','Act':'Hồi','Stage':'Giai đoạn','Midgame':'Giữa game','Early':'Giai đoạn đầu','Final Form':'Bản hoàn chỉnh','Archive':'Lưu trữ','Aspirational':'Mục tiêu dài hạn','Build Idea':'Ý tưởng build','Main Build':'Build chính','Swap to':'Chuyển sang','Swap':'Chuyển đổi','No Jewel':'Không dùng ngọc cây','High-end':'Cao cấp','Speed':'Tốc độ','Low Life':'Máu thấp','Tri-elemental':'Ba nguyên tố','Evasion':'Né tránh','Rage Stacker':'Tích Nộ','Shrine Buffs':'Hiệu ứng đền','3rd Asc':'Chuyển chức lần 3','Auto Aura Build':'Build hào quang tự động','Spear':'Giáo','Melee':'Cận chiến','December Version':'Tháng 12','Version':'Phiên bản'
 }
 const patterns38=new RegExp('\\b('+Object.keys(phrases38).sort((a,b)=>b.length-a.length).join('|')+')\\b','gi')
 const terms38=new Map(Object.entries(phrases38).map(([k,v])=>[k.toLowerCase(),v]))
 const labels39={
 'Huge AoE Setup':'Bản đánh diện rộng','CI version (oracle)':'Oracle dùng Chaos Inoculation','Explody version':'Bản gây nổ','Tank Version':'Bản chống chịu','Final Leveling Build':'Giai đoạn cuối cốt truyện','Endgame build':'Bản cuối game','"BUDGET" SETUP ~25 DIV':'Bản khoảng 25 Divine Orb',
 'Juiced Expedition':'Expedition tăng độ khó','T15+ Tank DPS':'T15+ thiên về chống chịu và sát thương','1900+ Str Setup':'Bộ 1.900+ Sức mạnh','170% MS Squire T16+':'Squire T16+ với 170% tốc độ di chuyển','Squire Giant Blood':'Squire dùng Giant Blood','Squire (2x Brutus)':'Squire dùng hai Brutus','Living Spark Mage-$$':'Pháp sư Living Spark · chi phí $$','My Character Ninja Link':'Nhân vật của tác giả trên poe.ninja','Easy T15s':'Chạy T15 cơ bản','AFK Simu':'Simulacrum ít thao tác','CoA Comet':'Kích hoạt Comet bằng CoA','T15 (20Div)':'T15 · 20 Divine','Giga (100+ Div)':'Đầu tư trên 100 Divine','Main':'Bản chính','High Rarity':'Tăng độ hiếm vật phẩm','⭐MINMAXED⭐':'⭐Tối ưu chỉ số⭐','STR FACEBREAKER':'Facebreaker tích Sức mạnh','STR BRUTUS with Warcry':'Brutus tích Sức mạnh với tiếng hét','Lightning BRUTUS':'Brutus hệ sét','GIGA Olrovasara':'Olrovasara đầu tư cao','(Live) Current Setup - 22nd Dec':'Bộ đang dùng ngày 22 tháng 12','Glacial 1-22':'Hệ lạnh cấp 1–22','Stormwave 22+':'Stormwave từ cấp 22','Earthquake Alt':'Biến thể Earthquake','Sunder Alt':'Biến thể Sunder','Cheap':'Ít vốn','God Tier':'Cấu hình cao cấp','Live PoB!':'PoB hiện tại','BiS':'Trang bị tối ưu','Before 1st ascendency':'Trước lần chuyển chức đầu','After 1st ascendency':'Sau lần chuyển chức đầu','Current Character':'Nhân vật hiện tại','Cheapeast':'Ít vốn nhất','Ancient Chinese Technique':'Kỹ thuật cổ Trung Hoa','T15 Blasting':'Chạy nhanh T15','Autobomber Clear Update':'Cập nhật dọn quái tự động','BuyList':'Danh sách cần mua','Current 1000d':'Bản hiện tại 1.000 Divine','Current In-Game Character':'Nhân vật đang chơi','Uber Arbiter':'Arbiter độ khó cao','23+ Unarmed':'Tay không từ cấp 23','85 Update':'Cập nhật cấp 85','90 Update':'Cập nhật cấp 90','Min Max (outdated)':'Tối ưu chỉ số (đã cũ)','Mid':'Mức trung bình','1st Ascendancy':'Chuyển chức lần 1','2nd Ascendancy':'Chuyển chức lần 2','Spark Culler':'Dùng Spark kết liễu','Dagger Culler':'Dùng dao găm kết liễu','new':'Bản mới','Late Atlas':'Cuối Atlas','LIVE - Surround Setup':'Bộ Surround đang dùng','41 (Embitter Null Trap Pivot)':'Cấp 41 đổi sang Null Trap với Embitter','EndOfCampaign':'Cuối cốt truyện','MidMaps':'Giữa giai đoạn bản đồ','LateMaps':'Cuối giai đoạn bản đồ','HollowFormVariant':'Biến thể Hollow Form','~50 WH pivot permafrost':'Khoảng cấp 50 đổi WH sang Permafrost','1.0 with mageblood & svalin gem':'1.0 dùng Mageblood và ngọc Svalin','Triple Djinn w/ Dominion Anoint (main setup)':'Bản chính dùng ba Djinn và xức dầu Dominion','Fire/Sand Pre Dominion':'Lửa và cát trước Dominion','Cold / Sand':'Lạnh và cát','Oil Prince':'Bộ đầu tư lớn (Oil Prince)','Ward-Stacking (Expen$sive!)':'Tích Ward (chi phí cao)','Deep Late Game':'Cuối game nâng cao','1 Div Poison Variant':'Biến thể độc · 1 Divine','Zoo':'Đội hình thú đồng hành','My Character Snapshot':'Bản lưu nhân vật tác giả','Leaving Town':'Rời thị trấn','The Rust King':'Vua Gỉ Sét','Trial of the Sekhemas':'Thử thách Sekhemas','Trials of Chaos':'Thử thách Hỗn mang','First Tier Pinnacles':'Trùm cuối bậc đầu','Surround':'Bao vây','High':'Mức cao','Medium':'Mức vừa','League Start':'Khởi đầu mùa','Live PoB':'PoB hiện tại','Old Pobs':'Các bản PoB cũ','0.5 Updated':'Đã cập nhật 0.5','Imported':'Bản đã nhập','Hybrid Sniper + Vaal Guard':'Kết hợp Sniper và Vaal Guard','Timeless + Darkness Unique Jewel Setup':'Bộ ngọc độc nhất Timeless và Darkness','BIS':'Trang bị tối ưu','Main Build 36-To-Maps':'Bản chính từ cấp 36 đến bản đồ','Leveling up to level 16 with crossbow':'Lên cấp bằng nỏ đến cấp 16','Start of Yellow - Initial Red Maps':'Từ đầu bản đồ vàng đến đầu bản đồ đỏ','Level 90 Lower Budget':'Cấp 90 ít vốn','End End-Game':'Cuối game nâng cao','Mid-Late Endgame':'Giữa đến cuối giai đoạn bản đồ','Mid-High Budget Earthshatter Swap LVL 95':'Đổi sang Earthshatter cấp 95 với vốn vừa đến cao','Act 4 + Tree Respec':'Hồi 4 và phân lại cây điểm','Budget Friendly':'Phù hợp ít vốn','Campaign End / Early Maps':'Cuối cốt truyện và đầu bản đồ','Fresh out of Campaign 67 - Stampede Titan Switch':'Cấp 67 sau cốt truyện, chuyển sang Titan Stampede','CURRENT ENDGAME CHAR':'Nhân vật cuối game hiện tại','High-End Mega DPS Mega Tank':'Bản cao cấp thiên về sát thương và chống chịu'
 }
 Object.assign(labels39,{
  '295% Ms AOE Caged God':'Caged God diện rộng · 295% tốc độ di chuyển',
  'Squire: 2x Brutus':'Squire dùng hai Brutus','Squire: Giant Blood':'Squire dùng Giant Blood',
  'Squire: Caged God':'Squire dùng Caged God','1.5m DPS 236% ms Brutus':'Brutus · 1,5 triệu DPS · 236% tốc độ di chuyển',
  '1800% DMG Immortal Knight':'Immortal Knight · 1.800% sát thương',
  '1400% DMG 3x Stat Stacker':'Tích cả ba thuộc tính · 1.400% sát thương',
  '1.25m DPS Rage Stacker':'Tích Nộ · 1,25 triệu DPS','2x Shrine Buffs':'Hai hiệu ứng đền thờ'
 })
 function phaseVi38(s){
  if(/^Shield swap lvl 98$/i.test(s))return 'Đổi sang khiên ở cấp 98'
  const raw=s.trim()
  if(Object.hasOwn(labels39,raw))return labels39[raw]
  if(/^\d+d$/i.test(raw))return raw.slice(0,-1)+' Divine'
  return raw.replace(/^Act (One|Two|Three|Four|Five|Six)$/i,(_,n)=>'Hồi '+('one two three four five six'.split(' ').indexOf(n.toLowerCase())+1))
   .replace(/\bAct(?=\d)/gi,'Hồi ').replace(/\bDay\s*(?=\d)/gi,'Ngày ').replace(/\bWeek\s*(?=\d)/gi,'Tuần ')
   .replace(/\b(end|mid)[ -]game\b/gi,'$1game').replace(/\bA([1-6])\b/g,'Hồi $1').replace(/\b(?:levels?|lvl|lv)\.?\s*(?=~?\d)/gi,'Cấp ')
   .replace(/End of Campaign/gi,'Cuối cốt truyện').replace(/Late Maps|Late Mapping/gi,'Cuối giai đoạn bản đồ').replace(/Late Campaign/gi,'Cuối cốt truyện')
   .replace(/Pre-Ascendency/gi,'Trước chuyển chức').replace(/Before 3rd Ascension/gi,'Trước chuyển chức lần 3').replace(/Pre[- ]/g,'Trước ').replace(/Post-/g,'Sau ')
   .replace(/\bVariant\b/gi,'Biến thể').replace(/\bCheap\b/gi,'Ít vốn').replace(/\bWIP\b/g,'Đang hoàn thiện').replace(/NERFED/gi,'Đã giảm sức mạnh')
   .replace(/\bUpdate\b/gi,'Cập nhật').replace(/\bMaces\b/gi,'Chùy').replace(/\bSwords\b/gi,'Kiếm').replace(/\bBeyond\b/gi,'về sau').replace(/\bClear\b/gi,'Dọn quái')
   .replace(patterns38,v=>terms38.get(v.toLowerCase()))
 }
 function phaseName(s){return t(phaseVi38(s),s)}
 function choice(label,values,value,change){
  const x=el('select')
  for(const [k,v] of values)x.add(new Option(v,k))
  x.value=value;x.onchange=()=>change(x.value)
  return append(el('label',label),x)
 }
 const hasPoints51=a=>!!(a.nodes?.length||Object.values(a.weaponNodes||{}).some(ids=>ids.length))
 const allocated51=x=>x.phases?.some(a=>a.trees?a.trees.some(hasPoints51):hasPoints51(a))
 const level=x=>allocated51(x)?t('Có điểm passive','Allocated tree'):x.phases?t('Có tệp xuất','Local export'):x.skills.length?t('Có ngọc · Chưa có điểm cây','Gems · No tree allocation'):t('Chỉ mục','Index only')
 let art43={ids:{},imgs:[],art:{},gear:{},unique:{}}
 const weapon43={'One Hand Mace':'Chùy một tay','Two Hand Mace':'Chùy hai tay','One Hand Sword':'Kiếm một tay','Two Hand Sword':'Kiếm hai tay','One Hand Axe':'Rìu một tay','Two Hand Axe':'Rìu hai tay',Bow:'Cung',Spear:'Giáo',Crossbow:'Nỏ',Dagger:'Dao găm',Claw:'Vuốt',Flail:'Chùy xích',Staff:'Trượng',Talisman:'Bùa thú',Shield:'Khiên',Wand:'Đũa phép',Sceptre:'Quyền trượng',Quiver:'Bao tên',Focus:'Pháp khí'}
 function gearPic43(target,name){
  const src=(art43.gear[name]||art43.unique[name])?.[1]
  if(!src)return
  const img=el('img',null,'gear43')
  img.src=src;img.alt=name;img.loading='lazy';img.onerror=()=>img.remove()
  target.prepend(img)
 }
 const terms56={'maximum life':'máu tối đa','maximum mana':'năng lượng tối đa','maximum energy shield':'khiên năng lượng tối đa','maximum charges':'số lần tích trữ tối đa','fire resistance':'kháng lửa','cold resistance':'kháng lạnh','chaos resistance':'kháng hỗn mang','lightning resistance':'kháng sét','all elemental resistances':'tất cả kháng nguyên tố','armour':'giáp','evasion rating':'né tránh','accuracy rating':'độ chính xác','movement speed':'tốc độ di chuyển','attack speed':'tốc độ đánh','cast speed':'tốc độ thi triển','physical damage':'sát thương vật lý','cold damage':'sát thương lạnh','fire damage':'sát thương lửa','lightning damage':'sát thương sét','chaos damage':'sát thương hỗn mang','elemental damage':'sát thương nguyên tố','spell damage':'sát thương phép','strength':'sức mạnh','dexterity':'khéo léo','intelligence':'trí tuệ','all attributes':'mọi thuộc tính','critical hit chance':'tỉ lệ chí mạng','critical damage bonus':'sát thương chí mạng cộng thêm','rarity of items found':'độ hiếm của vật phẩm tìm được','mana regeneration rate':'tốc độ hồi năng lượng','spirit':'tinh thần (Spirit)','energy shield':'khiên năng lượng','stun threshold':'ngưỡng choáng','level of all melee skills':'cấp mọi kỹ năng cận chiến','level of all spell skills':'cấp mọi kỹ năng phép','level of all projectile skills':'cấp mọi kỹ năng đạn đạo','level of all minion skills':'cấp mọi kỹ năng triệu hồi'}
 function translate56(line){
  if(/^\d+% reduced Attribute Requirements$/i.test(line))return 'Giảm '+line.split(' ')[0]+' yêu cầu thuộc tính'
  const s=line.toLowerCase()
  let m=s.match(/^([+-]?[\d.]+%?) (to|increased|reduced) (.+)$/)
  if(m&&terms56[m[3]])return ({to:'',increased:'Tăng ',reduced:'Giảm '})[m[2]]+m[1]+' '+terms56[m[3]]
  m=s.match(/^adds ([\d.]+) to ([\d.]+) (\w+ damage)( to attacks| to spells)?$/)
  if(m&&terms56[m[3]])return 'Thêm '+m[1]+'–'+m[2]+' '+terms56[m[3]]+(m[4]===' to attacks'?' cho đòn đánh':m[4]?' cho phép thuật':'')
  m=s.match(/^([\d.]+) (life|mana) regeneration per second$/)
  if(m)return 'Hồi '+m[1]+(m[2]==='life'?' máu':' năng lượng')+' mỗi giây'
  return (typeof passiveStats25!=='undefined'&&passiveStats25[line])||line
 }
 function loadout77(body,p){
  const grid=body.querySelector(':scope > .gear56,:scope > .items46')
  if(!grid||!grid.children.length)return
  const slots=new Map(),cards=[...grid.children]
  for(const card of cards){
   const key=card.dataset.slot77
   if(!key)return
   if(!slots.has(key))slots.set(key,[])
   slots.get(key).push(card)
  }
  const frame=box('loadout77'),board=box('board77'),controls=box('controls77')
  const all=btn(t('Xem tất cả','Show all'),()=>pick(null))
  const caption=el('strong')
  controls.append(caption,all)
  const pane=box('pane77',controls)
  grid.before(frame);frame.append(board,pane);pane.append(grid)
  grid.classList.add('grid77')
  const buttons=new Map()
  const layout={'Vũ khí 1':[1,1,1,3],'Vũ khí 2 / khiên':[5,1,1,3],'Mũ':[3,1],'Giáp':[3,2,1,2],'Dây chuyền':[4,1],'Nhẫn 1':[2,2],'Nhẫn 2':[4,2],'Găng':[2,3],'Giày':[4,3],'Thắt lưng':[3,4],'Bình 1':[1,5],'Bình 2':[5,5],'Bình máu':[1,5],'Bình mana':[5,5],'Bộ vũ khí 2 · Tay chính':[1,4],'Bộ vũ khí 2 · Tay phụ':[5,4]}
  const flasks={'Bình 1':'Flask 1','Bình 2':'Flask 2'}
  const label=key=>t(key,names[key]||flasks[key]||key)
  function pick(key){
   for(const [k,rows] of slots){
    buttons.get(k).setAttribute('aria-pressed',String(k===key))
    for(const card of rows){
     card.hidden=!!key&&key!==k
     if(card.tagName==='DETAILS')card.open=k===key
    }
   }
   grid.classList.toggle('all77',!key)
   caption.textContent=key?label(key):t('Tất cả trang bị','All equipment')
   all.setAttribute('aria-pressed',String(!key))
   grid.scrollTop=0
  }
  for(const [k,rows] of slots){
   const name=rows[0].dataset.name77
   const button=btn('',()=>pick(k),'item77')
   const charm=k.match(/^Charm\s*([1-3])$/)
   const [col,row,w=1,h=1]=layout[k]||(charm?[Number(charm[1])+1,5]:[])
   if(col){button.style.gridColumn=col+' / span '+w;button.style.gridRow=row+' / span '+h}
   button.title=label(k)+' · '+name
   button.setAttribute('aria-label',button.title)
   gearPic43(button,name)
   if(!button.firstChild&&p.items?.[k]?.base)gearPic43(button,p.items[k].base)
   const fallback=el('span',name.split(/\s+/).map(s=>s[0]).join('').slice(0,3),'initial77')
   button.append(fallback)
   if(rows.length>1)button.append(el('small','×'+rows.length))
   const gems=p.items?.[k]?.sockets||[]
   if(gems.length){
    const strip=box('gems77')
    for(const id of gems){
     const g=art43.sockets?.[id]
     if(g?.art){const pic=el('img');pic.src=g.art;pic.alt=g.name;strip.append(pic)}
    }
    button.append(strip)
   }
   board.append(button);buttons.set(k,button)
  }
  pick(slots.has('Vũ khí 1')?'Vũ khí 1':slots.keys().next().value)
 }

 function gear56(body,p){
  const grid=box('gear56')
  for(const [slot,opts] of Object.entries(p.details)){
   for(const [i,opt] of opts.entries()){
    const [name,...lines]=opt.split('\n'),card=box('slot56'),heading=box('head56')
    card.dataset.slot77=slot;card.dataset.name77=name
    gearPic43(heading,name)
    heading.append(box('name56',el('small',t(slot,names[slot]||slot)),el('b',name),el('small',range56(p.slotLevels?.[slot]?.[i]))))
    heading.append(priceTag49(name))
    card.append(heading)
    for(const line of lines.filter(Boolean)){
     const stat=line.replace(/^\d+\. /,'')
     card.append(lang(translate56(stat),stat))
    }
    grid.append(card)
   }
  }
  body.append(grid)
 }
 function equipment43(body,x,p,groups){
  const campaign=!p&&x.url.endsWith('/lenek-flaming-warrior')&&groups.some(g=>g[0]==='Rolling Slam')
  const grid=box('weapons43'),bases=new Set()
  const baseNames=Object.keys(art43.gear)
  if(p){
   for(const opts of Object.values(p.details))for(const opt of opts){
    const name=opt.split('\n')[0],base=art43.unique[name]?.[0]||name
    if(art43.gear[base])bases.add(base)
   }
  }else{
   if(campaign)body.append(el('p',t('Hồi 1 · Chọn một chùy hai tay hoặc hai chùy một tay. Dùng Rolling Slam rồi Boneshatter để dọn quái. Khi gặp trùm, dùng Infernal Cry trước Perfect Strike.','Act 1 · Equip a two-handed mace or dual wield two one-handed maces. Clear with Rolling Slam into Boneshatter. Use Infernal Cry before Perfect Strike on bosses.')))
   const attacks=groups.filter(g=>skillMap[g[0]]?.type!=='Spirit'&&skillMap[g[0]]?.weapons?.length<=5)
   const types=new Set(attacks.flatMap(g=>skillMap[g[0]].weapons))
   for(const type of types){
    const matches=attacks.filter(g=>skillMap[g[0]]?.weapons?.includes(type)).map(g=>g[0])
    const base=baseNames.find(n=>art43.gear[n][0]===type)
    if(!base||!weapon43[type])continue
    const card=box('equip43',el('b',t(weapon43[type],type)),el('small',base),el('div',matches.join(' · ')))
    gearPic43(card,base);grid.append(card);bases.add(base)
   }
   if(grid.childElementCount)body.append(el('small',t('Vũ khí tương thích theo từng kỹ năng. Ảnh và tên phôi chỉ là ví dụ, không bắt buộc dùng cùng lúc.','Compatible weapons by skill. Bases shown are examples, not a required loadout.')),grid)
   for(const n of x.gear||[]){
    const card=box('equip43',el('b',n),el('small',t('Được nhắc trong bài, chưa xác định ô','Referenced in guide, slot unverified')))
    gearPic43(card,n);body.append(card)
   }
   if(!x.facts?.slots?.length)body.append(el('small',t('Bản lưu chưa có danh sách từng ô. Chọn Equipment trên bài gốc và kiểm tra đúng giai đoạn.','No saved slot list. Check Equipment at the matching stage in the guide.')))
  }
  return [...bases].filter(n=>/^[a-zA-Z0-9 '’-]+$/.test(n))
 }
 function extra43(body,x,p,bases){
  if(p){
   for(const [label,ids] of [[t('Điểm chung','Shared'),p.nodes],...Object.entries(p.weaponNodes).map(([k,v])=>['W'+k,v])]){
    if(!ids.length)continue
    const list=el('details',null,'nodes43')
    list.append(el('summary',label+' · '+ids.length))
    for(const id of ids){
     const n=nodeBy.get(+id)
     const row=box('equip43',el('b',(n?passiveTitle25(n):t('Chưa khớp','Unmatched'))+' · #'+id))
     if(n)row.append(passiveInfo25(n))
     list.append(row)
    }
    body.append(list)
   }
  }else{
   if(x.url.endsWith('/lenek-flaming-warrior')&&!view44.get(x.url))body.append(el('p',t('Lộ trình chuyển chức trong bài đi từ Smith of Kitava sang Titan khi trang bị đã bù đủ kháng nguyên tố. Bảng ngọc trên đây thuộc Hồi 1.','The guide transitions from Smith of Kitava to Titan once gear covers elemental resistances. The gems above are for Act 1.')))
   body.append(el('p',t('Chưa có ID điểm cho bảng ngọc này. Trong bài gốc, chọn Passive Tree rồi chọn đúng hồi hoặc mức đầu tư.','No node IDs saved for this setup. In the source select Passive Tree and match the act or budget.')))
   if(x.phases)body.append(el('small',t('Chọn một tệp theo cấp ở đầu trang để xem trang bị và từng điểm.','Select a level snapshot above for gear and individual nodes.')))
   if(feed.archives?.[x.url])body.append(el('small',t('Có cây phiên bản cũ trong Bản lưu Path of Building bên dưới.','See the older tree in the Path of Building archive below.')))
  }
  body.append(link(x.url,x.planner?'Maxroll':t('Đối chiếu trang bị và cây trên Mobalytics','Check equipment and tree on Mobalytics')))
  const panel=box('filter43',el('h4',t('Bộ lọc vật phẩm','Loot filter')),el('small',t('Bản lưu chưa có bộ lọc của tác giả. Atlas tạo bộ lọc riêng, chỉ tô sáng và vẫn hiện mọi món.','No author filter in this snapshot. Atlas highlights the following items and keeps all drops visible.')))
  const targets=[...bases,'Exalted Orb','Divine Orb',"Lesser Jeweller's Orb","Greater Jeweller's Orb","Perfect Jeweller's Orb"]
  panel.append(el('p',targets.join(' · ')),btn(t('Tải bộ lọc Atlas','Download Atlas filter')+' (.filter)',()=>{
   const rules=targets.map(n=>'Show\r\n    BaseType == "'+n+'"\r\n    SetBorderColor 246 192 84\r\n    SetFontSize 43\r\n')
   download('Atlas-'+x.url.split('/').pop().split('?')[0]+'.filter',rules.join('\r\n')+'\r\nShow\r\n','text/plain')
  }),el('small',t('PC · Mở phần Bộ lọc vật phẩm trong cài đặt game, mở thư mục lọc, chép tệp vào rồi tải lại và chọn Atlas.','PC · Open the item filter folder from game settings, copy in the file, refresh and select Atlas.')))
  body.append(panel)
 }

 function skillName47(name){
  return /^Spectre(:|$)/.test(name)?'Bind Spectre':/^Companion(:|$)/.test(name)?'Tame Beast':name
 }
 function icon(name){
  name=skillName47(name)
  const a={...skillMap[name],art:skillMap[name]?.art??art43.art[name]},span=el('span',null,'gem28')
  span.title=name
  const src=art43.imgs[art43.ids[name]]
  if(src)span.style.backgroundImage='url('+src+')'
  else if(a?.image)span.style.backgroundImage='url('+a.image+')'
  else if(Number.isInteger(a?.art)){span.style.backgroundImage='url(./atlas_gems_art.png)';span.style.backgroundSize='576px 1152px';span.style.backgroundPosition=-(a.art%16)*36+'px '+-Math.floor(a.art/16)*36+'px'}
  else span.textContent='◆'
  return span
 }
 function range56(a){
  if(!Array.isArray(a)||a.length!==2||!a.every(Number.isFinite))return ''
  return t('Cấp nhân vật ','Character level ')+a[0]+(a[1]===100?'+':'–'+a[1])
 }
 const actions88={
  'Raise Shield':['Gi? khi s?p tr?ng ??n c? th? ch?n. N?u ??ch ? g?n, th? ngay sau khi ch?n ?? ph?n ??n b?ng khi?n.','Hold against blockable hits. Release just after blocking at close range to bash the attacker.'],
  'Skeletal Warrior':['Duy tr? l?nh x??ng c?n chi?n ph?a tr??c. ??ng sau ch?ng khi thi tri?n ph?p.','Keep melee skeletons on the front line and cast from behind them.'],
  'Parry':['??a khi?n nh? l?n ngay tr??c ??n t?i ?? ?? v? ph?n c?ng. T?n c?ng ti?p khi ??i th? m?t th?ng b?ng.','Ready your buckler or targe before a hit. Follow up while the attacker is off balance.'],
  'Shred':['D?ng ??n ??u ?? lao ??n m?c ti?u ? xa trong d?ng s?i. ??nh h?t chu?i n?u an to?n ?? ??n cu?i tr?ng hai l?n.','Close the gap with the first wolf swipe. Finish the sequence when safe for a double hit.'],
  'Rend':['H?a r?ng v? qu?t vu?t qua nh?m ??ch. N?u c? Power Charge, k? n?ng ti?u hao m?t ?i?m ?? t?ng s?t th??ng s?t.','Sweep a pack with wyvern claws. An available Power Charge is spent for extra lightning damage.'],
  'Sigil of Power':['??t ?n ? n?i c? th? ??ng thi tri?n ph?p. Ti?u hao mana trong v?ng ?? t?ng s?c m?nh ph?p cho ng??i ??ng trong ??.','Place the sigil where you can stand and cast. Spend mana inside it to strengthen the spell buff for those in the area.'],
  'Mace Strike':['??nh th??ng b?ng ch?y khi ? g?n m?c ti?u.','Use the basic mace attack in melee range.'],
  'Crossbow Shot':['Ng?m m?c ti?u v? b?n ??n th??ng b?ng n?.','Aim and fire a standard crossbow bolt.']
 }
 function skillInfo88(name){
  const key=skillName47(name),pair=actions88[key]
  return skillMap[key]||(pair&&{vi:pair[0],en:pair[1]})
 }
 function rotation86(body,x,p,web,groups,variant){
  const name=p?.step?.name||web?.name||p?.name||variant?.label
  const active=new Set(groups.map(g=>g[0]))
  const has=(...names)=>names.every(n=>active.has(n))
  const panel=box('rotation86')
  const head=el('h3',t('Cách ra đòn và ghi chú','Skill rotation and notes')+(name?' · '+phaseName(name):''))
  body.append(head,panel)
  const guide=x.facts?.notes||[]
  const stage=web?.notes||x.webStages?.[p?.name]?.notes
  if(stage)panel.append(el('strong',t('Ghi chú của mốc này','Stage notes')),lang(...stage))
  if(guide.length){
   panel.append(el('strong',t('Lưu ý chung từ bài hướng dẫn','Guide summary')))
   for(const pair of guide)panel.append(lang(...pair))
  }
  const rows=[]
  function step(title,combo,vi,en){
   const line=box('combo88',el('strong',title))
   combo.split(' → ').forEach((skill,i)=>{
    if(i)line.append(el('span','→'))
    line.append(box('chip88',icon(skill),el('b',skill.replace(': {0}',''))))
   })
   rows.push(box('notes35',line,lang(vi,en)))
  }
  const clear=t('Dọn quái','Clear'),boss=t('Đánh boss','Boss'),setup=t('Chuẩn bị','Setup'),trigger=t('Kích hoạt','Trigger')
  if(has('Rolling Slam','Boneshatter'))step(clear,'Rolling Slam → Boneshatter','Lao vào rìa nhóm quái bằng Rolling Slam. Khi thấy dấu sắp choáng trên mục tiêu, dùng Boneshatter để tạo sóng đánh lan.','Roll into the edge of a pack. Use Boneshatter on an enemy marked as primed for stun to hit the surrounding pack.')
  else if(has('Leap Slam','Boneshatter'))step(clear,'Leap Slam → Boneshatter','Nhảy vào nhóm quái. Chọn mục tiêu có dấu sắp choáng rồi đánh Boneshatter.','Leap into the pack and use Boneshatter on a target primed for stun.')
  if(has('Infernal Cry','Perfect Strike'))step(boss,'Infernal Cry → Perfect Strike','Chờ boss đánh xong, dùng Infernal Cry rồi giữ Perfect Strike. Thả phím đúng lúc vũ khí lóe sáng.','Wait for an opening, use Infernal Cry, then hold Perfect Strike and release as the weapon flashes.')
  if(has('Shield Wall')){
   const hit=['Leap Slam','Sunder','Infernal Cry','Shield Charge'].find(n=>has(n))
   if(hit)step(boss,'Shield Wall → '+hit,'Dựng tường sát mục tiêu. Dùng '+hit+' gần tường để phá các đoạn tường và gây sát thương quanh chúng.','Place the wall beside the target. Use '+hit+' near the wall to shatter the segments and damage nearby enemies.')
  }
  if(has('Sunder'))step(clear,'Sunder','Lùi ra để quái tụ thành hàng rồi đánh dọc theo hàng quái.','Back up to line up enemies and send Sunder down the line.')
  if(has('Earthshatter','Ancestral Cry'))step(boss,'Earthshatter → Ancestral Cry','Đánh Earthshatter để tạo gai gần boss. Khi boss còn đứng cạnh gai, dùng Ancestral Cry để kích nổ.','Create spikes close to the boss with Earthshatter. Use Ancestral Cry while the boss is still beside them.')
  else if(has('Forge Hammer','Sunder'))step(boss,'Forge Hammer','Dùng Forge Hammer khi mục tiêu đứng yên. Quay lại Sunder khi cần dọn quái phụ.','Use Forge Hammer while the target stays still. Switch back to Sunder for adds.')
  if(has('Ferocious Roar','Ancestral Cry')&&x.url.endsWith('/lenek-flaming-warrior'))step(setup,'Ferocious Roar → Ancestral Cry','Gầm bằng Ferocious Roar trước khi dùng Ancestral Cry để tránh ngắt biến hình.','Use Ferocious Roar first so the transformation is not interrupted.')
  if(has('Contagion')){
   const hit=['Essence Drain','Viper Strike'].find(n=>has(n))
   if(hit)step(clear,'Contagion → '+hit,'Chọn quái yếu giữa đám, đặt Contagion rồi dùng '+hit+' lên cùng mục tiêu. Hạ nó trước khi hiệu ứng hết để lan sát thương hỗn mang theo thời gian.','Apply Contagion to a weak enemy inside the pack and hit it with '+hit+'. Kill it before Contagion expires to spread chaos damage over time.')
  }
  if(has('Frost Bomb'))step(setup,'Frost Bomb','Đặt ở nơi địch sắp dừng. Đánh khi các nhịp của quả cầu đã làm giảm kháng nguyên tố của địch.','Place the orb where enemies will stop. Attack after its pulses apply Elemental Exposure.')
  if(has('Snap'))step(trigger,'Snap','Chờ địch bị đóng băng, sốc hoặc thiêu đốt rồi dùng Snap. Ưu tiên nhóm địch cùng chịu một trạng thái để vụ nổ lan sang chúng.','Use Snap on a frozen, shocked or ignited target. Pick a group sharing that ailment so the blast spreads.')
  if(has('Cast on Critical'))step(trigger,'Cast on Critical','Bật kỹ năng duy trì và chừa đủ Spirit. Đánh chí mạng để tích năng lượng. Phép gắn bên trong tự thi triển khi đủ năng lượng.','Reserve Spirit and enable the skill. Critical hits build energy to trigger the socketed spells automatically.')
  if(rows.length)panel.append(el('strong',t('Gợi ý thao tác theo bộ ngọc hiện tại','Suggested actions for these gems')),...rows)
  const ongoing=[...active].filter(n=>skillMap[skillName47(n)]?.tags?.includes('Persistent'))
  if(active.size){
   const list=box('skills88')
   for(const skill of active){
    const data=skillInfo88(skill)
    const card=box('skill88',box('chip88',icon(skill),el('b',skill.replace(': {0}',''))))
    if(ongoing.includes(skill))card.append(el('small',t('Duy trì · Kiểm tra Spirit','Persistent · Check Spirit')))
    if(data?.vi&&data?.en)card.append(lang(data.vi,data.en))
    else card.append(el('small',t('Chưa có mô tả đã xác minh cho kỹ năng này.','Verified skill description unavailable.')))
    list.append(card)
   }
   panel.append(el('strong',t('Công dụng từng kỹ năng','What each skill does')),list)
  }
  if(!rows.length&&!stage)panel.append(el('small',t('Chưa xác minh thứ tự dùng kỹ năng riêng cho mốc này.','No verified rotation for this stage yet.')))
  panel.append(link(web?.url||x.url,t('Đối chiếu bài gốc','Check original guide')))
 }

 function gemLine(g,level,levels,quality,weapon,ranges){

  const item=skillInfo88(g[0]),text=box('gemText28',el('b',g[0].replace(': {0}','')))
  if(range56(ranges?.[0]))text.append(el('small',range56(ranges[0])))
  if(weapon)text.append(el('small',t('Bộ vũ khí '+weapon,'Weapon set '+weapon)))
  if(level)text.append(el('small',t('Cấp ngọc '+level,'Gem level '+level)+(quality?.[0]?' · '+quality[0]+'%':'')))
  text.append(priceTag49(g[0]))
  if(item)text.append(lang(item.vi,item.en))
  if(g.length>1){
   const links=el('details',null,'links31')
   const summary=el('summary',null,'sup28')
   g.slice(1).forEach((name,j)=>summary.append(append(el('span',null,'support43'),icon(name),el('span',name+(range56(ranges?.[j+1])?' · '+range56(ranges[j+1]):'')+(levels?.[j+1]?' · Lv '+levels[j+1]:'')+(quality?.[j+1]?' · '+quality[j+1]+'%':'')))))
   links.append(summary)
   for(const name of g.slice(1)){
    const active=skillMap[name],effect=effects31[name]
    const kind=effect?t('Ngọc hỗ trợ','Support gem'):active?t('Kỹ năng gắn kèm','Linked skill'):t('Ngọc gắn kèm','Linked gem')
    const row=box('linked31',icon(name),el('small',kind),el('b',name))
    row.append(priceTag49(name))
    if(effect)row.append(lang(...effect))
    else if(active)row.append(lang(active.vi,active.en))
    else row.append(el('small',t('Chưa xác minh hiệu ứng của phiên bản này.','Effect unverified for this version.')))
    links.append(row)
   }
   text.append(links)
  }
  return box('gemLine28',icon(g[0]),text)
 }
 const selections46=new Map()
 const statNames46={
  maximum_life:'Máu tối đa',maximum_mana:'Năng lượng tối đa',fire_damage_resistance:'Kháng lửa',cold_damage_resistance:'Kháng lạnh',lightning_damage_resistance:'Kháng sét',chaos_damage_resistance:'Kháng hỗn mang',resist_all_elements:'Kháng mọi nguyên tố',energy_shield:'Khiên năng lượng',movement_velocity:'Tốc độ di chuyển',additional_strength:'Sức mạnh',additional_dexterity:'Khéo léo',additional_intelligence:'Trí tuệ',minion_skill_gem_level:'Cấp ngọc kỹ năng triệu hồi',attack_speed:'Tốc độ đánh',spirit_from_equipment:'Tinh thần từ trang bị',physical_damage:'Sát thương vật lý',item_found_rarity:'Độ hiếm vật phẩm tìm thấy',flask_amount_to_recover:'Lượng hồi từ bình',charges_used:'Số lần tích trữ tiêu hao',mana_regeneration_rate:'Tốc độ hồi năng lượng',critical_strike_chance:'Tỉ lệ chí mạng',armour:'Giáp',evasion_rating:'Né tránh',charm_slots:'Ô bùa',cast_speed:'Tốc độ thi triển',accuracy_rating:'Độ chính xác',spell_damage:'Sát thương phép',flask_gain_X_charges_every_minute:'Số điểm tích trữ bình nhận mỗi phút'
 }
 function stat46(k,value){
  const stem=k.replace(/^(local_|base_)/,'').replace(/_[+%]+$/,'')
  const en=stem.replaceAll('_',' ')
  const dmg=stem.match(/^(attack_)?(minimum|maximum)_added_(physical|fire|cold|lightning|chaos)_damage$/)
  const vi=statNames46[stem]||(dmg?'Sát thương '+({physical:'vật lý',fire:'lửa',cold:'lạnh',lightning:'sét',chaos:'hỗn mang'})[dmg[3]]+' cộng thêm '+(dmg[2]==='minimum'?'tối thiểu':'tối đa')+(dmg[1]?' cho đòn đánh':''):en)
  return t(vi,en)+' · '+value+(k.endsWith('%')?'%':'')
 }
 function socket47(id){
  const data=art43.sockets?.[id]
  if(!data)return el('small',id)
  const details=el('details',null,'socket47'),summary=el('summary')
  const img=el('img');img.width=32;img.height=32;img.src=data.art;img.alt='';img.loading='lazy'
  summary.append(img,el('span',data.name),priceTag49(data.name));details.append(summary)
  let bonded=false
  for(const [bond,vi,en,a,b] of data.lines){
   if(bond&&!bonded){details.append(el('strong',t('Liên kết','Bonded')));bonded=true}
   details.append(el('small',t(vi,en)),el('div',t(a,b)))
  }
  if(!data.lines.length&&data.mods.length){
   details.append(el('small',t('Hiệu ứng tùy loại trang bị','Effects vary by equipment type')))
   for(const [vi,en] of data.mods)details.append(el('div',t(vi,en)))
  }
  if(!data.lines.length&&!data.mods.length)details.append(el('small',t('Xem chỉ số trên món đồ bên dưới.','See the item modifiers below.')))
  return details
 }
 function itemGrid46(p){
  const grid=box('items46')
  for(const [slot,item] of Object.entries(p.items)){
   const card=el('details',null,'slot46'),head=el('summary'),match=art43.matched?.[item.unique]
   const name=match||item.base
   card.dataset.slot77=slot;card.dataset.name77=name
   gearPic43(head,name)
   head.append(el('small',t(slot,names[slot]||slot)),el('b',name),el('small',(item.rarity||'')+' · iLvl '+(item.ilvl||'—')+' · '+t('Chất lượng','Quality')+' '+(item.quality||0)+'%'))
   if(match)head.append(priceTag49(match,item.base))
   card.append(head)
   if(item.unique)card.append(el('small',(match?t('Đối chiếu theo chỉ số','Matched by modifiers'):t('Ảnh phôi · Chưa khớp tên Unique','Base art · Unmatched unique'))+' · '+item.unique+' · '+item.base))
   if(item.sockets.length){
    const visual=box('socketStrip47')
    for(const id of item.sockets){
     const gem=art43.sockets?.[id]
     if(!gem)continue
     const img=el('img');img.alt=img.title=gem.name;img.src=gem.art;img.loading='lazy'
     visual.append(img)
    }
    head.append(visual)
    for(const socket of item.sockets)card.append(socket47(socket))
   }
   for(const [kind,stats] of Object.entries(item.stats)){
    const vi={explicit:'Dòng hiện',implicit:'Dòng sẵn có',enchant:'Phù phép',rune:'Ngọc gắn',crafted:'Chế tác',fractured:'Dòng khóa'}[kind]
    card.append(el('small',vi?t(vi,kind):kind))
    for(const [k,val] of Object.entries(stats)){const line=el('div',stat46(k,val));line.title=k;card.append(line)}
   }
   grid.append(card)
  }
  return grid
 }

 function maxPhase46(x,i,choice47){
  const p=x.phases[i],state=choice47||selections46.get(x.url+'#'+i)||{}
  const tree=p.trees[state.trees||0],step=p.steps[state.steps||0],set=p.sets[state.sets||0]
  const gear={},details={},items={...set.items}
  for(const [id,j] of Object.entries(tree.jewels))items['Jewel #'+id]=j
  for(const [slot,item] of Object.entries(items)){
   gear[slot]=art43.matched?.[item.unique]||item.base
   const lines=[item.base]
   if(item.unique)lines.push('Unique · '+item.unique)
   if(item.ilvl)lines.push('iLvl '+item.ilvl+' · '+(item.rarity||'')+' · '+t('Chất lượng','Quality')+' '+(item.quality||0)+'%')
   for(const socket of item.sockets)lines.push(t('Gắn kèm','Socket')+' · '+(art43.sockets?.[socket]?.name||socket))
   for(const [group,stats] of Object.entries(item.stats))for(const [k,val] of Object.entries(stats)){
    lines.push(group+' · '+stat46(k,val))
   }
   details[slot]=[lines.join('\n')]
  }
  return {...p,...tree,...step,name:p.name,details,gear,items,step,set,tree}
 }
 function maxOptions46(body,x){
  const i=selectedPhase.get(x.url)??0,p=x.phases[i],key=x.url+'#'+i
  const state=selections46.get(key)||{}
  const panel=box('choices46')
  if(p.steps.length>1){
   const steps=box('stages44 steps47')
   const normal=name=>name.trim().toLowerCase().replace(/\s+/g,' ')
   p.steps.forEach((v,j)=>{
    const b=btn(phaseName(v.name||p.name),()=>{
     const next={...state,steps:j}
     for(const k of ['sets','trees']){
      const matches=p[k].map((opt,index)=>normal(opt.name)===normal(v.name)?index:-1).filter(n=>n>=0)
      if(v.name&&matches.length===1)next[k]=matches[0]
     }
     selections46.set(key,next);paintDetails()
     root.querySelector('.steps47').scrollIntoView({block:'nearest'})
    })
    b.setAttribute('aria-pressed',String((state.steps||0)===j));steps.append(b)
   })
   body.append(el('strong',t('Bước nâng ngọc','Gem step')),steps)
  }
  for(const [field,label] of [['steps',t('Bước nâng ngọc','Gem step')],['sets',t('Bộ trang bị','Equipment set')],['trees',t('Cây passive','Passive tree')]]){
   const options=p[field].map((v,j)=>[String(j),(j+1)+' · '+phaseName(v.name||p.name)])
   if(field==='steps')continue
   const tabs=tabs78(label,options,String(state[field]||0),v=>{
    state[field]=+v;selections46.set(key,state);paintDetails()
    root.querySelector('[data-tabs="'+field+'"]')?.scrollIntoView({block:'nearest'})
   },field)
   panel.append(box('pick78',el('strong',label),tabs))
  }
  body.append(panel,el('small',t('Nút giai đoạn đổi ngọc và chọn đồ, cây trùng tên nếu có. Bạn có thể chỉnh riêng từng mục.','Stage buttons match gear and trees by exact name. Adjust each selection independently.')),link(x.planner,'Maxroll Planner'))
 }

 function defaultPhase51(x){return Math.max(0,x.phases?.findIndex(hasPoints51)??0)}
 function stage(x){if(x.planner)return maxPhase46(x,selectedPhase.get(x.url)??0);return x.phases?.[Number(selectedPhase.get(x.url)??defaultPhase51(x))]}
 function steps48(x){
  return x.phases.flatMap((profile,i)=>profile.steps.map((v,j)=>{
   const snapshot=selections46.get(x.url+'#'+i)||{}
   const active=(selectedPhase.get(x.url)??0)===i&&(snapshot.steps||0)===j
   const pick={steps:j},missing=[]
   for(const k of ['sets','trees']){
    const opts=profile[k]
    const matches=opts.map((o,n)=>o.name&&o.name.trim().toLowerCase()===v.name.trim().toLowerCase()?n:-1).filter(n=>n>=0)
    if(active)pick[k]=snapshot[k]||0
    else if(matches.length===1)pick[k]=matches[0]
    else if(opts.length===1)pick[k]=0
    else missing.push(k)
   }
   const entry=maxPhase46(x,i,pick)
   if(missing.includes('sets')){
    entry.gear={};entry.details={};entry.set=null
   }
   if(missing.includes('trees')){
    entry.nodes=[];entry.weaponNodes={};entry.tree=null
    for(const k of Object.keys(entry.details))if(k.startsWith('Jewel #')){delete entry.details[k];delete entry.gear[k]}
   }
   entry.name=profile.name+' · '+(v.name||String(j+1))
   entry.active48=active
   return entry
  }))
 }
 function draft(x,preview=null){
  const chosen=stage(x)
  const sample=preview?.suggestion
  const web=preview?.web
  const arr=preview?.steps48?steps48(x):x.planner?x.phases.map((_,i)=>maxPhase46(x,i)):web?Object.values(x.webStages):sample?paths44.map((_,i)=>({name:'Atlas · '+t('Hồi ','Act ')+(i+1),groups:i===0?x.skills:[],nodes:paths44.slice(0,i+1).flat()})):chosen?x.phases:[{name:t('Bảng ngọc công khai','Public gems'),groups:x.skills}]
  const phases=arr.map(a=>{
   const groups=a.groups.map(g=>g.join(' + '))
   const note=[(x.provider||'Mobalytics')+' · '+x.author+' · '+(chosen?x.exported:x.date),x.title,x.url,
    web?[a.url,...a.groups.map((g,i)=>g[0]+(a.levels[i]?' · '+a.levels[i]:'')+(a.weapons?.[i]?' · Set '+a.weapons[i]:''))].join('\n'):sample?t('Điểm mẫu Atlas, không phải điểm tác giả. Chỉ Hồi 1 có bảng ngọc đã xác minh.','Atlas example, not the author allocation. Only Act 1 has verified gems.'):chosen?t('Dữ liệu từ tệp xuất, kiểm tra giới hạn cấp và lựa chọn trang bị.','Export snapshot. Verify level ranges and gear options.'):t('Chỉ có nhóm kỹ năng công khai. Chưa nhập trang bị và cây passive.','Public skill groups only. No gear or passive tree imported.'),
    ...(x.planner?[x.planner,t('Bộ đồ','Gear')+' · '+(a.set?.name||'—'),t('Cây','Tree')+' · '+(a.tree?.name||'—'),...a.groups.map((g,j)=>g.map((name,k)=>name+' '+(a.levels[j]?.[k]||'')+(a.quality[j]?.[k]?' / '+a.quality[j][k]+'%':'')).join(' + '))]:[]),
    ...(chosen&&!x.planner&&a.level===1&&!/^lvl\s*1\b/i.test(a.name)?[t('Tác giả chưa ghi cấp nhân vật. Hãy điều chỉnh cấp 1 mặc định theo nhân vật của bạn.','Character level unspecified. Replace the level 1 default with your current level.')]:[]),
    ...groups.slice(SKILLS.length).map(v=>'+ '+v),...Object.entries(a.details||{}).map(([k,v])=>k+'\n'+v.join('\n'))].join('\n')
   const data={...blank(),class:a.class||x.class,branch:a.branch||x.branch,level:a.level||1,skills:Object.fromEntries(groups.slice(0,SKILLS.length).map((v,i)=>[String(i+1),v.slice(0,300)])),gear:a.gear||{},nodes:a.nodes||[],weaponNodes:a.weaponNodes||{},note:note.slice(0,10000),link:x.url}
   return {...pack16(phaseName(a.name).slice(0,60),structuredClone(data)),kind:'custom'}
  })
  prev=structuredClone(gather())
  const active=phases[preview?.steps48?arr.findIndex(a=>a.active48):x.planner?(selectedPhase.get(x.url)??0):web?arr.indexOf(web):sample?preview.act-1:chosen?x.phases.indexOf(chosen):0]
  switchBuild({...blank(),...structuredClone(active.data),title:((active.data.branch||x.branch)+' · '+x.title).slice(0,100),phases,activePhase:active.id})
  if(preview&&!web&&!preview.steps48){go('tree');renderTree(true)}else{go('build');selectBuildPanel('skills')}
  const restore=$('restore28');restore.hidden=false
  say(t('Đã mở bản nháp độc lập. Bấm Lưu build để giữ.','Independent draft opened. Save to keep it.'))
 }
 function patch65(x){
  if(x.planner)return x.patch||''
  const version=x.title?.match(/^\[?(\d+\.\d+(?:\.\d+)?)\b(?=\]|\s|:|$)/)?.[1]
  return version&&!(x.patch===version||x.patch?.startsWith(version+' ')||x.patch?.startsWith(version+'.'))?version:x.patch||version||''
 }
 function version65(x){
  const v=patch65(x)
  return v&&x.patch&&v!==x.patch?t('Bài gốc '+v+' · Danh mục '+x.patch,'Guide '+v+' · Catalog '+x.patch):v||'—'
 }
 function complete65(x){
  return !x.planner&&x.phases?.length&&x.phases.every(p=>hasPoints51(p)&&!p.missing&&p.groups?.length&&Object.keys(p.gear||{}).length)
 }
 function status35(x){
  if(/^\(Outdated\)/i.test(x.title))return el('div',t('Tác giả đánh dấu bài này đã cũ. Kiểm tra lại trước khi áp dụng.','Marked outdated by the author. Check before using.'),'warning35')
  const labels={
   discouraged:['Tác giả không khuyến nghị cho 1.0','Author advises against using this in 1.0'],
   broken:['Cơ chế chính đã thay đổi ở 1.0','Core interaction changed in 1.0'],
   retired:['Tác giả đã ngừng cập nhật','No longer maintained by the author'],
   conflict:['Tiêu đề và mô tả không khớp','Title and description disagree'],
   changed:['Tác giả đã đổi build đầu mùa','Author switched league starters']
  }
  const pair=labels[x.facts?.warning]
  return pair?el('div',t(...pair),'warning35'):null
 }
 function archived37(x){
  const stages=feed.archives[x.url],wrap=box('archive37',el('h3',t('Bản lưu Path of Building','Path of Building archive')))
  const translations={'Leaving Town':'Rời thị trấn','The Rust King':'Vua Gỉ Sét','Trial of the Sekhemas':'Thử thách Sekhemas','Trials of Chaos':'Thử thách Hỗn mang','Interludes':'Chuyển hồi','Endgame Defensive Respec':'Đổi điểm phòng thủ cuối game','White Maps':'Bản đồ trắng','Yellow Maps':'Bản đồ vàng','Red Maps':'Bản đồ đỏ','First Tier Pinnacles':'Trùm cuối bậc đầu','Late Endgame':'Cuối game nâng cao','Surround':'Bao vây'}
  const slots={'Weapon 1':'Vũ khí chính','Weapon 2':'Tay phụ','Weapon 1 Swap':'Vũ khí chính bộ 2','Weapon 2 Swap':'Tay phụ bộ 2',Helmet:'Mũ','Body Armour':'Giáp thân',Boots:'Giày',Belt:'Thắt lưng',Gloves:'Găng',Amulet:'Dây chuyền'}
  const stageLabel=s=>s.version.replace('_','.')+' · '+t(translations[s.title]||s.title.replace(/^Act /,'Hồi ').replace(/^Lv /,'Cấp '),s.title)
  const pane=box('stage37')
  const render=index=>{
   selectedPhase.set('archive:'+x.url,index)
   const s=stages[index],atlas=feed.archiveAtlas[s.version]
   pane.replaceChildren(link('https://pobb.in/'+s.source,t('Tệp PoB của tác giả','Author’s PoB')))
   const head=el('h4',t('Cây passive','Passive tree')+' · '+s.nodes.length)
   const points=box('points37'),plot=el('canvas')
   plot.width=1100;plot.height=700
   plot.setAttribute('aria-label',head.textContent)
   const ctx=plot.getContext('2d'),ids=new Set(s.nodes)
   const bounds=[0,1].map(i=>s.nodes.map(n=>atlas[n][i]))
   const min=bounds.map(v=>Math.min(...v)),span=bounds.map((v,i)=>Math.max(...v)-min[i])
   const scale=Math.min(1030/Math.max(span[0],1),630/Math.max(span[1],1))
   const coords=n=>[0,1].map(i=>(atlas[n][i]-min[i]-span[i]/2)*scale+(i?350:550))
   const buttons=new Map()
   function draw(focus){
    ctx.clearRect(0,0,1100,700)
    ctx.strokeStyle='#ac905c';ctx.lineWidth=2.5
    for(const n of ids)for(const m of atlas[n][4])if(ids.has(m)){
     ctx.beginPath();ctx.moveTo(...coords(n));ctx.lineTo(...coords(m));ctx.stroke()
    }
    for(const n of ids){
     ctx.beginPath();ctx.arc(...coords(n),focus===n?12:5,0,Math.PI*2)
     ctx.fillStyle=focus===n?'white':['#f2cb78','#ff8888','#78d49a','#7dcfff'][s.sets.findIndex(g=>g.includes(n))+1];ctx.fill()
    }
   }
   function highlight(n){
    for(const [id,b] of buttons)b.classList.toggle('focus37',id===n)
    draw(n)
   }
   const stat=v=>lang(passiveStats25[v]||translatedModifier17(v)||v,v)
   for(const n of ids){
    const [,,name,stats]=atlas[n],b=btn('',()=>highlight(n))
    const sets=s.sets.flatMap((g,i)=>g.includes(n)?['W'+(i+1)]:[])
    b.append(el('small','#'+n+' '+sets.join(' ')),lang(passiveNames25[name]||name,name))
    for(const v of stats)b.append(stat(v))
    buttons.set(n,b);points.append(b)
   }
   plot.onclick=e=>{
    const r=plot.getBoundingClientRect()
    let chosen=null,best=26
    for(const n of ids){
     const [a,b]=coords(n),dist=Math.hypot(a-(e.clientX-r.left)*1100/r.width,b-(e.clientY-r.top)*700/r.height)
     if(dist<best){chosen=n;best=dist}
    }
    if(chosen!==null){highlight(chosen);buttons.get(chosen).scrollIntoView({block:'nearest'})}
   }
   draw()
   pane.append(head,el('small',t('Sơ đồ gần đúng. Chọn điểm hoặc tên để đối chiếu. Vàng là điểm chung, đỏ là bộ 1, xanh lá là bộ 2, xanh dương là bộ 3.','Approximate layout. Select a point or name. Gold is shared, red is set 1, green is set 2, blue is set 3.')),box('tree37',plot,points))
   const items=el('details')
   items.append(el('summary',t('Trang bị và ngọc cây','Equipment and jewels')+' · '+Object.keys(s.gear).length),el('small',t('Khoảng trong ngoặc là giới hạn chỉ số, không phải giá trị thực tế.','Parentheses show modifier ranges, not exact rolls.')))
   for(const [slot,lines] of Object.entries(s.gear)){
    const d=el('details'),vi=slots[slot]||slot.replace('Jewel','Ngọc').replace('Ring','Nhẫn').replace('Flask','Bình').replace('Charm','Bùa')
    d.append(el('summary',t(vi,slot)+' · '+lines[0]))
    gearPic43(d.firstChild,art43.unique[lines[0]]?lines[0]:lines[1])
    for(const v of lines.slice(1))d.append(stat(v))
    items.append(d)
   }
   const gems=el('details')
   gems.append(el('summary',t('Nhóm kỹ năng','Skill groups')+' · '+s.groups.length))
   for(const g of s.groups)gems.append(gemLine(g))
   pane.append(items,gems)
  }
  const start=selectedPhase.get('archive:'+x.url)??0
  wrap.append(el('p',t('Tệp cũ chỉ để tra cứu. Các mốc dưới đây không được nhập vào cây 1.0.','Historical reference only. These stages are excluded from 1.0 imports.'),'sub'),tabs78(t('Mốc trong tệp','Archived stage'),stages.map((s,i)=>[i,stageLabel(s)]),start,v=>render(+v),'archive'),pane)
  render(start)
  return wrap
 }

 function questPanel36(x){
  const section=box('quest36',el('h3',t('Phần thưởng nhiệm vụ','Quest rewards')))
  const key='atlas-quests36:'+x.url
  let done=new Set()
  try{done=new Set(JSON.parse(localStorage.getItem(key)||'[]'))}catch{}
  const summary=el('p',null,'sub'),state=el('small',t('Lưu riêng theo bài trên trình duyệt này. Các lựa chọn chưa ghi rõ cần kiểm tra trong game.','Saved per guide in this browser. Check unspecified choices in game.'))
  section.append(summary,state)
  const groups=new Map(),rows=[]
  function refresh(){
   const count=rows.filter(r=>r.check.checked).length
   summary.textContent=t('Đã đánh dấu','Marked complete')+' · '+count+' / '+rows.length
   for(const [act,{head,details}] of groups){
    const entries=rows.filter(r=>r.act===act)
    head.textContent=(act==='Interlude'?t('Chuyển hồi','Interlude'):t('Hồi '+act.slice(4),act))+' · '+entries.filter(r=>r.check.checked).length+'/'+entries.length
   }
  }
  for(const id of x.quests36){
   const [act,place,...rewards]=feed.questData36.rows[id]
   if(!groups.has(act)){
    const details=el('details'),head=el('summary')
    details.open=!groups.size
    details.append(head);section.append(details);groups.set(act,{details,head})
   }
   const check=el('input');check.type='checkbox'
   const token=act+'|'+place
   check.checked=done.has(token)
   check.onchange=()=>{
    if(check.checked)done.add(token);else done.delete(token)
    try{localStorage.setItem(key,JSON.stringify([...done]))}catch{state.textContent=t('Không thể lưu trên trình duyệt này.','Browser storage unavailable.')}
    refresh()
   }
   const label=el('label'),text=box('reward36',el('b',place))
   for(const rid of rewards)text.append(lang(...feed.questData36.labels[rid]))
   label.append(check,text);groups.get(act).details.append(label);rows.push({act,check})
  }
  refresh()
  return section
 }
 const view44=new Map()
 const paths44=[
 [3936,13397,1207,38323,5710,58528,45363],
 [38646,1913,36709,63393,7721],
 [22928,27373,51369,56061,6544],
 [23570,41031,54232,16168,55478,48006],
 [6529,32416,53443,59767],
 [18742,62732]]
 const tips44=[
 ['Đánh cận chiến và gây choáng. Ưu tiên chùy có sát thương vật lý cao.','Focus on melee damage and stun. Look for a high physical damage mace.'],
 ['Tăng giáp và hồi máu. Tìm giáp thân có giáp cao, giày có tốc độ di chuyển.','Add armour and life regeneration. Look for high armour on the chest and movement speed on boots.'],
 ['Thêm sát thương lửa từ sát thương vật lý. Giữ chùy có sát thương vật lý tốt, bù kháng bằng nhẫn.','Gain extra fire damage from physical damage. Keep a strong physical mace and cover resistances on rings.'],
 ['Tăng diện tích đòn đánh. So sánh sát thương mỗi đòn khi đổi chùy.','Increase attack area. Compare damage per hit when replacing the mace.'],
 ['Tăng hiệu quả giáp thân và diện tích đánh. Kiểm tra giáp thân trước khi lấy Sturdy Metal.','Improve body armour and attack area. Check chest armour before taking Sturdy Metal.'],
 ['Tăng ngưỡng choáng và hồi máu. Kiểm tra máu và kháng trên giáp, nhẫn và thắt lưng trước khi chạy bản đồ.','Improve stun threshold and regeneration. Check life and resistances on armour, rings and belt before mapping.']]
 function tabs44(body,x,p){
  const lenek=x.url.endsWith('/lenek-flaming-warrior')
  const variants=x.variants||[],acts=variants.filter(v=>/^Act [1-6]$/i.test(v))
  const options=x.phases?[...(x.skills.length?[[-1,t('Bảng ngọc web','Web gems')]]:[]),...x.phases.map((a,i)=>[i,phaseName(a.name)])]:(acts.length||x.webStages)?variants.map((v,i)=>[i,t(phaseVi38(v),v)]):[]
  const index=x.phases?(selectedPhase.get(x.url)??(x.planner?0:defaultPhase51(x))):view44.get(x.url)??0
  const webKey=view44.get(x.url)
  const extra=!p&&typeof webKey==='string'?x.webStages?.[webKey]:null
  const label=extra?webKey:x.phases?(String(index).startsWith('act:')?index.slice(4):p?.name||''):variants[index],act=acts.includes(label)?Number(label.slice(4)):0
  if(x.phases&&!x.planner&&acts.length){
   if(options[0]?.[0]===-1)options.push(options.shift())
   for(const a of acts)if(!x.phases.some(ph=>ph.name===a))options.push(['act:'+a,t(phaseVi38(a),a)])
  }
  if(options.length){
   const bar=box('stages44')
   for(const [i,name] of options){
    const b=btn(name,()=>{
     if(x.phases){selectedPhase.set(x.url,i);view44.delete(x.url)}else view44.set(x.url,i)
     paintDetails();root.querySelector('.stages44').scrollIntoView({block:'nearest'})
    })
    b.dataset.stage=String(i)
    b.setAttribute('aria-pressed',String(i===index))
    if(!x.phases&&x.webStages?.[variants[i]]){b.title=t('Đã lưu nhóm ngọc','Saved gem setup');b.append(el('span',' · '+x.webStages[variants[i]].groups.length+' ◆'))}
    bar.append(b)
   }
   body.append(bar)
  }
  const more=Object.entries(x.webStages||{}).filter(([k,v])=>v.unassigned||x.phases)
  if(more.length){
   const row=box('stages44 refs48')
   for(const [k,v] of more){
    const button=btn(phaseName(v.name),()=>{
     if(x.phases)selectedPhase.set(x.url,-1)
     view44.set(x.url,k);paintDetails();root.querySelector('.refs48').scrollIntoView({block:'nearest'})
    })
    button.setAttribute('aria-pressed',String(k===webKey&&!p))
    row.append(button)
   }
   const ref=el('details',null,'web75')
   ref.open=!!extra
   ref.append(el('summary',t('So sánh bảng ngọc từ bài gốc','Compare original gem setups')),el('small',t('Chỉ có ngọc. Chọn mốc ở trên để xem cả trang bị và cây.','Gems only. Select a variant above for gear and passives.')),row)
   body.append(ref)
  }
  const suggestion=!p&&lenek&&act&&!x.webStages?.[label]
  if(suggestion)body.append(box('tip44',el('b',t('Gợi ý Atlas · Hồi '+act,'Atlas suggestion · Act '+act)),lang(...tips44[act-1])))
  return {act,suggestion,options,index,label,extra}
 }
 function tree44(body,x,p,stage){
  const start=dbtree.classes[p?.class||x.class]?.[0]
  if(!nodeBy.has(start))return
  const steps=stage.suggestion?paths44.slice(0,stage.act):[]
  const ids=new Set(p?[...p.nodes,...Object.values(p.weaponNodes||{}).flat()]:steps.flat())
  const active=new Set([start,...ids]),fresh=new Set(steps.at(-1)||[])
  const chosen=[...active].map(id=>nodeBy.get(id)).filter(Boolean)
  const panel=box('map44'),info=box('info44'),tools=box('tools44')
  const title=p&&!ids.size?t('Nguồn chưa phân điểm','No allocation in source'):p?t('Điểm từ tệp build','Exported nodes'):steps.length?t('Lộ trình mẫu Atlas · Không phải cây của Lenek','Atlas example · Not Lenek’s allocation'):t('Cây lớp nhân vật · Chưa có điểm từ tác giả','Class tree · No author allocation available')
  panel.append(el('b',title),tools)
  if(steps.length)panel.append(el('small',t('Vàng là điểm đã đi qua, xanh là điểm thêm ở hồi này.','Gold shows previous points, green shows additions this act.')))
  const canvas=el('canvas')
  canvas.width=1400;canvas.height=800
  canvas.setAttribute('aria-label',title)
  panel.append(canvas,info);body.append(panel)
  const snapshot={class:p?.class||x.class,branch:p?.branch||x.branch,nodes:p?.nodes||steps.flat(),weaponNodes:p?.weaponNodes||{},passiveOptions:p?.passiveOptions||{}}
  const renderer=guideRenderer45(canvas,snapshot,start)
  const side=box('side75'),summary=box('summary75'),tabs=box('tabs75')
  const map=box('board75')
  canvas.before(map)
  map.append(canvas,side)
  side.append(tabs,summary,info)
  function chooseTab75(detail){
   info.hidden=!detail;summary.hidden=detail
   Array.from(tabs.children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===Number(detail))))
  }
  tabs.append(btn(t('Tổng','Summary'),()=>chooseTab75(false)),btn(t('Chi tiết','Details'),()=>chooseTab75(true)))
  const stat=(name,count)=>summary.append(box('stat75',el('span',name),el('strong',String(count))))
  stat(t('Tổng nút đã chọn','Distinct nodes'),ids.size)
  const common75=new Set(snapshot.nodes)
  const asc75=[...common75].filter(id=>nodeBy.get(id)?.[7]).length
  stat(t('Điểm chung','Shared'),common75.size-asc75)
  stat(t('Chuyên chức','Ascendancy'),asc75)
  for(const [key,list] of Object.entries(snapshot.weaponNodes))if(list.length)stat(t('Bộ vũ khí ','Weapon set ')+key,new Set(list).size)
  const kinds=new Map()
  for(const id of ids){
   const n=nodeBy.get(id)
   if(!n)continue
   if(!kinds.has(n[3]))kinds.set(n[3],[])
   kinds.get(n[3]).push(n)
  }
  const labels={Notable:'Nút lớn',Keystone:'Nút then chốt',Jewel:'Ô ngọc',Small:'Nút nhỏ',Attribute:'Thuộc tính',Ascendancy:'Chuyên chức'}
  for(const [kind,nodes] of kinds){
   const part=el('details')
   part.append(el('summary',t(labels[kind]||kind,kind)+' · '+nodes.length))
   part.ontoggle=()=>{
    if(part.open&&part.children.length===1)for(const n of nodes)part.append(btn(renderer.info(n)[0],()=>center(n)))
   }
   summary.append(part)
  }
  summary.append(el('small',t('Mở nhóm và chọn nút để xem trên cây.','Expand a group and select a node to locate it.')))
  chooseTab75(false)

  let cx,cy,z,shown=[],drag,focus=start,queued=false
  const pending=new WeakSet()
  function fit(){
   const coords=renderer.positions(chosen)
   const bounds=i=>[Math.min(...coords.map(v=>v[i])),Math.max(...coords.map(v=>v[i]))]
   const [l,r]=bounds(0),[u,d]=bounds(1)
   cx=(l+r)/2;cy=(u+d)/2;z=Math.min(1200/Math.max(3400,r-l),640/Math.max(2100,d-u));draw()
  }
  function refresh(){
   if(queued||!canvas.isConnected)return
   queued=true;requestAnimationFrame(()=>{queued=false;if(canvas.isConnected)draw()})
  }
  if(p&&!x.planner&&x.phases.length>1&&ids.size){
   const choices=x.phases.flatMap((a,i)=>a!==p&&hasPoints51(a)?[[String(i),phaseName(a.name)]]:[])
   const delta=box('compare60')
   function compare(value){
    delta.replaceChildren()
    fresh.clear()
    const prior=x.phases[value]
    if(prior){
     const old=new Set([...prior.nodes,...Object.values(prior.weaponNodes||{}).flat()])
     for(const id of ids)if(!old.has(id))fresh.add(id)
     const removed=[...old].filter(id=>!ids.has(id))
     delta.append(el('small',t('Gộp các bộ vũ khí. Chọn điểm để xem trên cây.','All weapon sets combined. Select a node to locate it.')))
     for(const [label,list] of [[t('Điểm thêm','Added nodes'),[...fresh]],[t('Điểm bỏ','Removed nodes'),removed]]){
      const section=el('details'),row=box('stages44')
      section.append(el('summary',label+' · '+list.length),row)
      for(const id of list){
       const n=nodeBy.get(id)
       if(n)row.append(btn(n[1]+' · #'+id,()=>center(n)))
      }
      delta.append(section)
     }
     const groups=a=>a.groups.map(g=>g.join(' + '))
     for(const [label,a,b] of [[t('Nhóm ngọc mới','New gem links'),p,prior],[t('Nhóm ngọc cũ','Previous gem links'),prior,p]]){
      const other=new Set(groups(b)),lines=groups(a).filter(g=>!other.has(g))
      if(lines.length)delta.append(el('b',label),...lines.map(g=>el('div',g)))
     }
    }
    draw()
   }
   if(choices.length)panel.insertBefore(box('compare60',el('strong',t('So sánh với mốc','Compare with')),tabs78(t('So sánh với mốc','Compare with'),[['',t('Tắt so sánh','Off')],...choices],'',compare,'compare'),delta),map)
  }
  function socket88(target,allocated){
   const key=allocated?'JewelFrameAllocated':'JewelFrameUnallocated'
   const rect=visual15?.rect[visual15.frame?.[key]]
   if(!rect)return
   const src='/tree-art/ggg-'+visual15.sheets[rect[0]]+'.webp'
   const im=image15(src)||art15.get(src)
   const thumb=el('canvas',null,'socket88')
   thumb.width=thumb.height=80
   thumb.setAttribute('role','img')
   thumb.setAttribute('aria-label',t('Khung ô ngọc','Jewel socket frame'))
   target.prepend(thumb)
   const drawFrame=()=>thumb.getContext('2d').drawImage(im,...rect.slice(1),0,0,80,80)
   if(im.naturalWidth)drawFrame()
   else im.addEventListener('load',drawFrame,{once:true})
  }
  const jewels51=new Map()
  const masteries=box('stages44')
  for(const [set,points] of Object.entries({0:snapshot.nodes,...snapshot.weaponNodes}))for(const id of points){
   const n=nodeBy.get(id)
   if(n&&rule19(n).isOnlyWeaponSet)masteries.append(btn((set==='0'?t('Chung','Shared'):t('Bộ vũ khí ','Weapon set ')+set)+' · '+n[1],()=>center(n)))
  }
  for(const marker of p?.markers||[]){
   const n=nodeBy.get(marker.id)
   if(n?.[3]!=='Image')continue
   const label=t('Biểu tượng cụm · Không tính điểm','Cluster icon · No point cost')
   masteries.append(btn(marker.name+' · '+label,()=>{
    ;[cx,cy]=renderer.positions([n])[0];z=.42;focus=marker.id
    chooseTab75(true);info.replaceChildren(el('b',marker.name+' · #'+marker.id),el('div',label));draw()
   }))
  }
  if(masteries.childElementCount)panel.insertBefore(masteries,map)
  const sockets59={...p?.tree?.jewels}
  for(const node of chosen)if(node[3]==='Jewel'&&!sockets59[node[0]])sockets59[node[0]]={}
  if(Object.keys(sockets59).length){
   const row=box('stages44 jewels51')
   for(const [key,item] of Object.entries(sockets59)){
    const id=Number(key),node=nodeBy.get(id),slot='Jewel #'+key,name=p?.gear?.[slot]||item.base||t('Ô ngọc chưa rõ loại','Unspecified jewel')
    const activeSlot=ids.has(id)&&node
    const b=btn(name+' · #'+key+(activeSlot?'':' · '+t('Chưa phân điểm','Unallocated')),()=>center(node))
    b.disabled=!node
    if(item.base||p?.gear?.[slot])gearPic43(b,art43.unique[name]?name:item.base||name)
    if(!b.querySelector('img'))socket88(b,!!activeSlot)
    const img=b.querySelector('img')
    if(activeSlot&&img){img.loading='eager';img.addEventListener('load',refresh,{once:true});jewels51.set(id,img)}
    row.append(b)
   }
   panel.append(el('b',t('Ngọc trên cây · Chọn để xem vị trí','Tree jewels · Select to locate')),row)
  }
  function draw(){
   shown=renderer.render(cx,cy,z,focus,fresh)
   if(jewels51.size){
    const ctx=canvas.getContext('2d')
    ctx.save()
    for(const [n,x,y,r] of shown){
     const img=jewels51.get(n[0])
     if(!img?.naturalWidth)continue
     const d=Math.max(10,Math.min(r,40))
     ctx.beginPath();ctx.arc(x,y,d,0,Math.PI*2);ctx.fillStyle='#100f0e';ctx.fill()
     ctx.strokeStyle=n[0]===focus?'#fff4b8':'#d6ab57';ctx.lineWidth=2;ctx.stroke()
     ctx.drawImage(img,x-d,y-d,d*2,d*2)
    }
    ctx.restore()
   }
   for(const img of art15.values())if(!img.complete&&!pending.has(img)){
    pending.add(img);img.addEventListener('load',refresh,{once:true})
   }
  }
  function inspect(n){
   chooseTab75(true)
   focus=n[0];const [title,stats]=renderer.info(n)
   info.replaceChildren(el('b',title+' · #'+focus),stats)
   if(n[3]==='Jewel'){
    const image=jewels51.get(focus)
    if(image)info.prepend(image.cloneNode())
    else socket88(info,ids.has(focus))
    if(!sockets59[focus]?.base&&!p?.gear?.['Jewel #'+focus])info.append(el('small',t('Nguồn chỉ ghi vị trí ô, chưa xác định viên ngọc.','Only the socket location is known.')))
   }
   if(p?.tree?.jewels?.[focus]){
    const slot='Jewel #'+focus
    info.append(el('b',p.gear[slot]+' · '+(ids.has(focus)?t('Đã phân điểm','Allocated'):t('Chưa phân điểm','Unallocated'))))
    for(const line of p.details[slot][0].split('\n').slice(1))info.append(el('div',line))
   }
   draw()
  }
  function center(n){[cx,cy]=renderer.positions([n])[0];z=.42;inspect(n)}
  function hit(e){
   const x=e.offsetX*canvas.width/canvas.clientWidth,y=e.offsetY*canvas.height/canvas.clientHeight
   let best=Infinity,found
   for(const [n,a,b,r] of shown){
    const d=Math.hypot(a-x,b-y)
    if(d<Math.max(16,r+6)&&d<best){found=n;best=d}
   }
   return found
  }
  if(!visual15)init15().then(()=>{if(canvas.isConnected)fit()})
  canvas.onwheel=e=>{e.preventDefault();zoom(e.deltaY<0?1.14:1/1.14)}
  function zoom(k){z=Math.max(.015,Math.min(1.8,z*k));draw()}
  tools.append(btn('−',()=>zoom(.75)),btn('+',()=>zoom(1.33)),btn(t('Vừa khung','Fit'),fit),el('small',t('Kéo để di chuyển · Chọn điểm xem chỉ số','Drag to pan · Select a node for stats')+' · '+ids.size))
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,cx,cy]}
  canvas.onpointermove=e=>{if(drag){cx=drag[2]-(e.clientX-drag[0])*1400/canvas.clientWidth/z;cy=drag[3]-(e.clientY-drag[1])*800/canvas.clientHeight/z;draw()}}
  canvas.onpointercancel=()=>drag=null
  canvas.onpointerup=e=>{
   if(!drag)return
   const moved=Math.hypot(e.clientX-drag[0],e.clientY-drag[1]);drag=null
   if(moved>6)return
   const n=hit(e);if(n)inspect(n)
  }
  canvas.addEventListener('pointermove',e=>{if(!drag){const n=hit(e);canvas.title=n?renderer.info(n)[0]:''}})
  tools.append(btn(t('Tâm cây','Center'),()=>{cx=cy=0;z=.22;draw()}),btn(t('Toàn cây','Full tree'),()=>{cx=cy=0;z=.032;draw()}))
  if(canvas.requestFullscreen)tools.append(btn('⛶',()=>canvas.requestFullscreen()))
  fit();inspect(chosen.at(-1));chooseTab75(false)
  if(steps.length||p){
   const list=box('stages44')
   for(const id of steps.at(-1)||[...ids].filter(id=>['Notable','Keystone','Jewel'].includes(nodeBy.get(id)?.[3]))){
    const n=nodeBy.get(id);if(n)list.append(btn(renderer.info(n)[0],()=>center(n)))
   }
   panel.append(list)
  }
 }

 function gear46(body,d){
  const grid=box('weapons43'),bases=[]
  const tips={
   'Talisman':['Dùng dạng gấu để gầm và tạo điện tích.','Enter Bear Form to generate charges with Ferocious Roar.'],
   'Amor Mandragora':['Tăng thời gian hiệu ứng kỹ năng và làm chậm địch ở gần.','Extends skill effects and hinders nearby enemies.'],
   'One Hand Mace ×2 / Two Hand Mace':['Chọn hai chùy một tay hoặc một chùy hai tay để gây sát thương.','Use paired one-handed maces or one two-handed mace for damage.'],
   'Corona of the Red Sun':['Trang bị trước Avatar of Fire để duy trì hút máu khi đánh bằng lửa.','Equip before Avatar of Fire to preserve leech with fire hits.'],
   "Xoph's Blood":['Chỉ hoàn điểm Avatar of Fire khi đã đeo dây chuyền này.','Refund Avatar of Fire only after equipping the amulet.'],
   'Cloak of Flame':['Chuyển '+(d.level===95?61:50)+'% sát thương vật lý nhận vào thành lửa. Bù đủ kháng lửa.','Converts '+(d.level===95?61:50)+'% of incoming physical damage to fire. Cap fire resistance.'],
   'Rare Body Armour':['Ưu tiên máu, giáp và hiệu ứng áp dụng giáp lên sát thương nguyên tố.','Prioritise life, armour and armour applying to elemental hits.'],
   'Molten Tenet':['Một phần giáp giúp giảm sát thương lửa. Địch ở gần cũng được cộng sát thương lửa.','Armour mitigates part of incoming fire damage. Nearby enemies also gain fire damage.'],
   'Heart of the Well':['Ưu tiên sát thương lửa cộng thêm và tăng kháng tối đa.','Look for extra fire damage and higher maximum resistances.'],
   "Pale Sovereign's Demand":['Tìm Greater Molten Affinity. Cần 5 món có dòng thuộc nhóm Fire.','Look for Greater Molten Affinity with five equipped items carrying Fire modifiers.']
  }
  for(const [slot,name] of Object.entries(d.gear)){
   const label=d.url.includes("lenek-flaming-warrior")&&slot==='Vũ khí 1'?t('Bộ 1 · Tạo điện tích','Set 1 · Charges'):slot.startsWith('Bộ vũ khí')?t('Bộ 2 · Sát thương','Set 2 · Damage'):t(slot,names[slot]||slot)
   const card=box('equip43',el('small',label),el('b',name))
   const types=name==='Talisman'?['Talisman']:name.startsWith('One Hand Mace')?['One Hand Mace','Two Hand Mace']:[]
   if(types.length){
    for(const type of types){
     const base=Object.keys(art43.gear).find(n=>art43.gear[n][0]===type)
     if(base){gearPic43(card,base);bases.push(base)}
    }
    card.append(el('small',t('Ảnh minh họa loại vũ khí','Example weapon art')))
   }else gearPic43(card,name)
   card.append(priceTag49(name))
   if(tips[name])card.append(el('p',t(...tips[name])))
   grid.append(card)
  }
  if(grid.childElementCount)body.append(grid)
  else body.append(el('p',t('Chưa có danh sách đồ theo ô cho mốc này.','No verified items by slot for this stage.')))
  return bases
 }

 const cache49=new Map()
 function prices49(body,x,p,web,groups,other){
  const normalize=s=>s.normalize('NFKC').replace(/[’‘]/g,"'").trim().toLowerCase()
  const requests=new Map()
  function add(name,where,base=''){
   if(!name)return
   const key=normalize(name)+'|'+normalize(base)
   if(!requests.has(key))requests.set(key,{name,where:new Map(),base})
   const row=requests.get(key)
   row.where.set(where,(row.where.get(where)||0)+1)
  }
  const slotLabel=k=>t(k,names[k]||k)
  if(p?.items){
   for(const [slot,item] of Object.entries(p.items)){
    const unique=art43.matched?.[item.unique]
    if(unique)add(unique,slotLabel(slot),item.base)
    for(const id of item.sockets)add(art43.sockets?.[id]?.name,slotLabel(slot))
   }
  }else{
   if(p?.details&&!web){
    for(const [slot,opts] of Object.entries(p.details))for(const [i,opt] of opts.entries()){
     const range=range56(p.slotLevels?.[slot]?.[i])
     add(opt.split('\n')[0],slotLabel(slot)+(range?' · '+range:''))
    }
   }else for(const [slot,name] of Object.entries(web?.gear||p?.gear||{}))add(name,slotLabel(slot))
   if(!p&&!web&&!other)for(const n of x.gear||[])add(n,t('Bài hướng dẫn','Guide'))
  }
  for(const g of groups)g.forEach((n,j)=>add(n,j?g[0]:t('Kỹ năng','Skill')))
  const wrap=box('price49'),rows=box('rows49'),help=el('small',t('Giá tham khảo mỗi món. Đồ hiếm có dòng riêng cần định giá thủ công. Mỗi phôi Unique có giá riêng.','Price per item. Check rolled rares manually. Unique bases are priced separately.'))
  const selector=el('select')
  for(const opt of $('league').options)selector.add(new Option(opt.text,opt.value))
  selector.value=$('league').value
  selector.setAttribute('aria-label',t('Giải đấu','League'))
  const status=el('strong','…'),fold=el('details',null,'quotes49')
  fold.open=true;fold.append(append(el('summary'),status),rows)
  const refresh=btn(t('Đọc lại giá','Reload prices'),()=>loadPrices(true))
  wrap.append(box('controls49',selector,refresh),help,fold)
  body.append(el('h3',t('Giá trang bị và ngọc','Gear and gem prices')),wrap)
  let turn=0
  async function loadPrices(force=false){
   const league=selector.value,token=++turn
   rows.replaceChildren();status.textContent='…'
   try{
    let cached=cache49.get(league)
    if(force||!cached||Date.now()-cached.at>60000){
     cached={at:Date.now(),data:get('build-prices',{league,reload:force?1:0})};cache49.set(league,cached)
    }
    const response=await cached.data
    if(turn!==token)return
    const index=new Map()
    for(const q of response.items){
     const key=normalize(q.name.split(' · ')[0])
     if(!index.has(key))index.set(key,[])
     index.get(key).push(q)
    }
    const prices=new Map(),unknown=[]
    for(const {name,where,base} of requests.values()){
     const matches=index.get(normalize(name))||[]
     const exact=base?matches.filter(q=>normalize(q.name.split(' · ')[1]||'')===normalize(base)):matches
     const loc=[...where].map(([k,count])=>k+(count>1?' ×'+count:'')).join(' · ')
     if(!exact.length)unknown.push(name+(base?' · '+base:''))
     for(const q of exact){
      const row=box('quote49')
      const when=new Date(q.captured),age=Date.now()-when
      const key=btn(q.name,()=>{
       $('league').value=league;$('marketGroup').value='';$('marketQ').value=q.name;marketOffset=0
       go('market');market()
      })
      const price=el('b',new Intl.NumberFormat(AtlasI18n.language==='en'?'en-US':'vi-VN',{maximumSignificantDigits:6}).format(q.divine)+' Divine')
      const date=el('small',when.toLocaleString(AtlasI18n.language==='en'?'en-GB':'vi-VN')+' · '+q.mode)
      if(age>86400000){date.className='old49';date.append(' · '+t('Cũ hơn 24 giờ','Over 24h old'))}
      row.append(box('',key,el('small',loc)),box('',price,date))
      rows.append(row)
      prices.set(normalize(name)+'|'+normalize(base),exact.length>1?t('Nhiều phôi','Multiple bases'):price.textContent)
     }
    }
    status.textContent=t('Có giá','Priced')+' · '+rows.childElementCount+' / '+league
    for(const e of body.querySelectorAll('[data-quote49]')){
     const quote=prices.get(normalize(e.dataset.quote49)+'|'+normalize(e.dataset.base49||''))
     e.textContent=quote||'';e.hidden=!quote
    }
    if(unknown.length){
     const missing=el('details',null,'unpriced49')
     missing.append(el('summary',t('Chưa có giá khớp','No matching quote')+' · '+unknown.length),el('p',unknown.join(' · ')))
     rows.append(missing)
    }
   }catch(err){if(token===turn){status.textContent=t('Không đọc được giá. Hãy thử lại.','Prices unavailable. Retry.');cache49.delete(league)}}
  }
  selector.onchange=()=>loadPrices()
  loadPrices()
 }
 function priceTag49(n,base=''){
  const e=el('small',null,'priceTag49');e.dataset.quote49=n;e.dataset.base49=base;e.hidden=true;return e
 }

 function portrait75(target,cls){
  if(/^(warrior|huntress|ranger|mercenary|duelist|sorceress|witch|monk|shadow|druid)$/i.test(cls))
   target.style.setProperty('--art75','url("background-'+cls.toLowerCase()+'.webp")')
 }
 function tabs78(label,entries,value,change,key){
  const row=box('tabs78')
  row.dataset.tabs=key
  row.setAttribute('role','group')
  row.setAttribute('aria-label',label)
  for(const [id,name] of entries){
   const button=btn(name,()=>{
    if(button.getAttribute('aria-pressed')==='true')return
    for(const peer of row.children)peer.setAttribute('aria-pressed',String(peer===button))
    change(String(id))
    const active=root.querySelector('[data-tabs="'+key+'"] button[aria-pressed=true]')
    active?.focus({preventScroll:true})
   })
   button.dataset.value=String(id)
   button.setAttribute('aria-pressed',String(String(value)===String(id)))
   row.append(button)
  }
  row.onkeydown=e=>{
   const i=[...row.children].indexOf(e.target)
   if(i<0)return
   const n=row.children.length
   const j={ArrowRight:(i+1)%n,ArrowLeft:(i+n-1)%n,Home:0,End:n-1}[e.key]
   if(j===undefined)return
   e.preventDefault();row.children[j].focus()
  }
  return row
 }
 function stageMenu75(bar,key){
  const entries=[...bar.querySelectorAll('button[data-stage]')]
  return tabs78(t('Đổi mốc build','Change build variant'),entries.map(b=>[b.dataset.stage,b.textContent]),entries.find(b=>b.getAttribute('aria-pressed')==='true')?.dataset.stage,v=>{
   entries.find(b=>b.dataset.stage===v)?.click()
   root.querySelector('[data-section75="'+key+'"]')?.scrollIntoView({block:'start'})
  },key)
 }
 function detail(x){
  const p=stage(x),body=el('article',null,'panel detail28')
  body.append(el('div',x.class+' · '+(p?.branch||x.branch||'—')+' · '+version65(x),'eyebrow'),el('h2',x.focus||x.title),lang(x.vi||x.title,x.title),el('p',x.author+' · '+(x.date||x.exported),'sub'),link(x.url,x.planner?'Maxroll':t('Nguồn Mobalytics','Mobalytics source')))
  if(x.planner)body.querySelector('.languages28')?.remove()
  if(!x.planner){
   const input=el('input'),note=el('small'),upload=el('details')
   input.type='file';input.accept='.build,.zip'
   input.setAttribute('aria-label',t('Tệp build của bài này','Export for this guide'))
   note.setAttribute('role','status')
   upload.append(el('summary',t('Nhập cây, ngọc và trang bị từ Mobalytics','Import tree, gems and gear from Mobalytics')),el('p',t('Chọn Download Build File tại nguồn rồi mở tệp .build hoặc .zip ở đây. Mốc trùng tên sẽ dùng bản mới. Build cá nhân vẫn giữ nguyên.','Use Download Build File at the source, then select the .build or .zip here. New stages replace matching names. Personal builds stay unchanged.')),input,note)
   input.onchange=async()=>{
    const file=input.files[0]
    if(!file)return
    input.disabled=true
    try{
     if(file.size>12000000)throw Error()
     note.textContent=t('Đang khớp điểm…','Matching nodes…')
     const bytes=new Uint8Array(await file.arrayBuffer()),chunks=[]
     for(let i=0;i<bytes.length;i+=16384)chunks.push(String.fromCharCode(...bytes.subarray(i,i+16384)))
     const res=await fetch('/api/guide-export',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({url:x.url,data:btoa(chunks.join('')),zip:/[.]zip$/i.test(file.name)})})
     if(!res.ok)throw Error()
     const result=await res.json()
     feed=await get('guides28')
     const guide=feed.items.find(g=>g.url===x.url)
     selectedPhase.set(x.url,guide.phases.findIndex(a=>a.name===result.first))
     paint()
     say(t('Đã nhập số mốc','Imported stages')+' · '+result.count)
    }catch{note.textContent=t('Kiểm tra đúng bài, định dạng và kích thước tối đa 12 MB.','Check guide, file format and 12 MB size limit.')}
    finally{input.disabled=false;input.value=''}
   }

  }
  const hero=box('hero75')
  portrait75(hero,x.class)
  for(const n of [...body.children])if(n.tagName!=='DETAILS')hero.append(n)
  body.prepend(hero)
  const v44=tabs44(body,x,p)
  const bar=body.querySelector(':scope > .stages44:not(.refs48)')
  if(bar){
   const heading=el('h3',t('Các mốc build','Build variants'),'variants75')
   bar.before(heading)
   bar.classList.add('main75')
   const active=bar.querySelector('[aria-pressed=true]')
   if(active)heading.append(el('small',active.textContent))
  }
  const warning=status35(x)
  if(warning)body.append(warning)
  if(x.planner)maxOptions46(body,x)
  else if(x.phases){
   const picker75=el('details',null,'web75')
   picker75.append(el('summary',t('Thông tin bản xuất','Export information')))
   body.append(picker75)
   picker75.append(el('p',t('Tệp cục bộ và bảng ngọc trên web có thể khác phiên bản.','The local export and web setup may differ.')+' '+t('Ngày tệp','File date')+' '+x.exported,'sub'))
  }
  const other44=!!v44.extra||(!p&&v44.act>1)||(!x.phases&&v44.options.length&&v44.index!==0)
  const web=!p?x.webStages?.[v44.label]:null
  const groups=web?.groups||(other44?[]:p?.groups||x.skills)
  if(web){
   body.append(link(web.url,phaseName(web.name)),el('small',t('Đã đối chiếu nhóm ngọc với bài gốc. Chưa có ID điểm passive.','Gem links checked against the guide. Passive IDs unavailable.')))
   if(web.capacity)body.append(el('p',t('Sức chứa ngọc hỗ trợ','Support gem capacity')+' · '+web.capacity))
  }
  const facts=p||other44?null:x.facts
  if(facts?.overview?.length){
   body.append(el('h3',t('Tổng quan','Overview')),el('p',t('Các tên được tác giả nhắc trong phần giới thiệu','Names mentioned in the author’s introduction'),'sub'),el('p',facts.overview.join(' · ')))
  }
  if(groups.length||p){
   const importBtn=btn(web?t('Nhập các mốc đã xác minh','Import verified stages'):p?t('Mở các mốc trong Build của tôi','Open stages in My build'):t('Mở bản nháp kỹ năng','Open skill draft'),()=>draft(x,web?{web}:null),'primary')
   body.append(importBtn,el('p',web?t('Nhập ngọc và trang bị từng mốc, chưa có điểm cây.','Imports gems and gear by stage without passive allocations.'):p?t('Nhập cây, đồ và ngọc từ tệp.','Imports exported tree, gear and gems.'):t('Chỉ điền lớp, chuyên chức và ngọc đang hiển thị. Không tự thêm đồ hoặc điểm passive.','Imports the displayed class, ascendancy and gems only. No guessed gear or passives.'),'sub'))
   if(p&&!x.planner&&p.level===1&&!/^lvl\s*1\b/i.test(p.name))body.append(el('small',t('Tệp chưa ghi cấp nhân vật. Khi nhập, hãy đổi cấp 1 mặc định theo nhân vật của bạn.','Level not provided. After import, change the level 1 default to match your character.')))
   if(x.planner&&x.phases.some(a=>a.steps.length>1)){
    const total=x.phases.reduce((n,a)=>n+a.steps.length,0)
    if(total<=24)body.append(btn(t('Nhập tất cả '+total+' bước ngọc','Import all '+total+' gem steps'),()=>draft(x,{steps48:true}),'import48'),el('small',t('Giữ cấu hình đang xem. Các bước khác dùng cây và đồ cùng tên hoặc bộ duy nhất của giai đoạn. Ô chưa khớp được để trống.','Keeps the current setup. Other steps use matching names or the only tree and gear set in their profile. Ambiguous slots stay empty.')))
   }
   if(groups.length>SKILLS.length||x.phases?.some(a=>a.groups?.length>SKILLS.length))body.append(el('p',t('Trình chỉnh sửa có 16 nhóm. Nhóm dư nằm trong ghi chú.','The editor has 16 groups. Extras go into notes.'),'sub'))
  }
  if(x.variants.length&&!v44.options.length){
   const details=el('details',null,'variants38')
   details.append(el('summary',t('Các mốc và biến thể','Stages and variants')+' · '+x.variants.length),el('p',t('Danh sách theo thứ tự bài nguồn. Các tên này không thay đổi bảng ngọc bên dưới.','Listed in source order. These labels do not change the gem setup below.'),'sub'))
   const list=el('ol')
   for(const name of x.variants)list.append(append(el('li'),lang(phaseVi38(name),name)))
   details.append(list);body.append(details)
  }
  rotation86(body,x,p,web,groups,v44)
  const startGems75=body.childElementCount
  body.append(el('h3',t('Kỹ năng và ngọc gắn kèm','Skills and linked gems')+' · '+groups.length))
  if(other44&&!web)body.append(el('p',t('Chưa có bảng ngọc riêng cho '+phaseVi38(v44.label)+'.','No saved gem setup for '+v44.label+'.')))
  if(other44&&!web&&x.skills.length){
   const ref=el('details',null,'variants38')
   ref.append(el('summary',x.url.endsWith('/lenek-flaming-warrior')?t('So sánh với ngọc Hồi 1','Compare with Act 1 gems'):t('Xem bảng ngọc đã lưu riêng','View separately saved gems')))
   for(const g of x.skills)ref.append(gemLine(g))
   body.append(ref)
  }
  if(groups.some(g=>g.length>1)){
   const toggle=btn('',()=>{
    const expanded=toggle.getAttribute('aria-expanded')!=='true'
    for(const link of body.querySelectorAll('.links31'))link.open=expanded
    toggle.setAttribute('aria-expanded',String(expanded))
    toggle.textContent=expanded?t('Thu gọn ngọc gắn kèm','Collapse linked gems'):t('Xem hiệu ứng ngọc gắn kèm','Show linked gem effects')
   })
   toggle.textContent=t('Xem hiệu ứng ngọc gắn kèm','Show linked gem effects')
   toggle.setAttribute('aria-expanded','false')
   body.append(toggle,el('p',t('Hiệu ứng tham khảo theo dữ liệu Path of Building. Bản cũ có thể khác.','Effects reference Path of Building data. Older patches may differ.'),'sub'))
  }
  groups.forEach((g,i)=>body.append(gemLine(g,web?.levels[i]??p?.levels?.[i]?.[0],p?.levels?.[i],p?.quality?.[i],web?.weapons?.[i],p?.ranges?.[i])))
  const gems75=[...body.children].slice(startGems75)
  const gear75=body.childElementCount
  body.append(el('h3',t('Trang bị','Equipment')+(x.planner?' · '+phaseName(p.set.name||p.name):'')))
  const bases43=web?gear46(body,web):equipment43(body,other44?{...x,gear:[],facts:null}:x,p,groups)

  if(v44.suggestion&&other44)for(const base of ['Wooden Club','Felled Greatclub']){
   bases43.push(base)
   const item=box('equip43',el('b',t('Ví dụ loại chùy','Example mace type')+' · '+base));gearPic43(item,base);body.append(item)
  }
  if(x.planner)body.append(itemGrid46(p))
  else if(p)gear56(body,p)
  if(p && x.url.endsWith('/sargetwo-the-best-monk-leveling-guide') && !Object.keys(p.details||{}).length){
   const late=/Maps|HollowForm|EndOfCampaign/.test(p.name)
   const swap=/WhirlingAssault/.test(p.name)
   const notes=box('gear56 advice88')
   const tip=(name,vi,en)=>notes.append(box('slot56',el('b',name),el('p',t(vi,en))))
   body.append(el('h4',t('Gợi ý từ bài viết của SargeTwo · Tệp build không ghi từng ô','SargeTwo’s guide notes · No individual slots in the export')))
   if(!late){
    tip(t('Phòng thủ','Defence'),'Ưu tiên máu và kháng nguyên tố. Đầu chiến dịch có thể mặc đồ giáp dù đã lấy Hollow Palm.','Stack life and elemental resistances. Armour bases work early even with Hollow Palm.')
    tip(t('Sát thương','Damage'),'Tìm dòng cộng sát thương trực tiếp cho đòn đánh. Nâng cấp Talisman thường xuyên.','Look for flat damage added to attacks. Keep upgrading your Talisman.')
   }
   tip('Whirling Assault',late||swap?'Khi chuyển sang Whirling Assault, dùng trường côn tốt cấp 45.':'Sau khi lấy Hollow Palm, có thể bỏ trường côn cho đến lúc chuyển sang Whirling Assault.',late||swap?'Equip a strong level 45 quarterstaff for the Whirling Assault swap.':'Once you take Hollow Palm, you can skip quarterstaves until the Whirling Assault switch.')
   if(late||swap){
    tip('Sleek Jacket','Mốc cấp 51, cân nhắc chế áo có cả né tránh và khiên năng lượng.','At level 51, consider crafting a chest with both evasion and energy shield.')
    tip(t('Mũ và giày','Helmet and boots'),'Chọn phôi thuần khiên năng lượng.','Choose pure energy shield bases.')
    tip(t('Găng tay','Gloves'),'Dùng phôi thuần khiên năng lượng. Sau khi lấy Way of the Stonefist, có thể đổi loại phôi.','Start with energy shield gloves. Any base works after Way of the Stonefist.')
   }
   body.append(notes)
  }
  if(p)loadout77(body,p)
  prices49(body,x,p,web,groups,other44)
  const equipment75=body.children[gear75]
  body.append(...gems75)
  const passive75=el('h3',t('Cây passive','Passive tree'))
  body.append(passive75)
  for(const [key,h] of [['gear',equipment75],['gems',gems75[0]],['passive',passive75]]){
   h.dataset.section75=key
   if(bar?.querySelectorAll('[data-stage]').length>1)h.after(stageMenu75(bar,key))
  }
  if(p?.questFlags?.length)body.append(el('small',t('Số lựa chọn nhiệm vụ trong tệp','Quest flags in export')+' · '+p.questFlags.length))
  if(p?.branchInfo){
   const declared=p.branchInfo.declared
   body.append(el('div',p.branchInfo.shared?t('Mốc này chứa điểm của nhiều chuyên chức. Cây '+p.branch+' dùng chung trang bị và ngọc của mốc gốc.','This stage has multiple ascendancies. The '+p.branch+' tree shares gear and gems with the original stage.'):t('Tệp khai báo '+declared+' nhưng các điểm chuyên chức thuộc '+p.branch+'. Cây hiển thị theo điểm trong tệp.','The file declares '+declared+' but allocates '+p.branch+' nodes. The tree follows the allocation.'),'warning35'))
  }
  if(p?.startConflicts?.length){
   const from=p.startConflicts.join(', ')
   body.append(el('div',t('Tệp ghi nhánh '+p.branch+' nhưng có điểm bắt đầu của '+from+'. Cây dùng nhánh đã khai báo và bỏ qua điểm bắt đầu mâu thuẫn.','The export declares '+p.branch+' but includes a '+from+' starting marker. The tree uses the declared branch and skips the conflicting marker.'),'warning35'))
  }
  if(p?.missing){
   const note=el('details',null,'warning35')
   note.append(el('summary',t('Số điểm không tự phân','Unallocated source nodes')+' · '+p.missing))
   if(p.skippedBranches?.length){
    note.append(el('p',t('Các điểm sau thuộc chuyên chức khác nên không được thêm vào cây hiện tại.','These nodes belong to a different ascendancy and were excluded from this tree.')))
    const excluded={"AscendancyDruid2Small7": [1855, "Shaman", "Tăng 20% lượng máu và năng lượng hồi từ bình."], "AscendancyDruid2Notable7": [16204, "Shaman", "Mỗi ô bùa (Charm) để trống cho thêm 40 Spirit."], "AscendancyDruid2Small8": [33824, "Shaman", "Tăng 10% giáp, né tránh và khiên năng lượng."], "AscendancyDruid2Notable8": [42253, "Shaman", "Kích hoạt hiệu ứng Liên kết (Bonded) trên Rune và Idol."]}
    for(const id of p.skippedBranches){
     const [num,branch,vi]=excluded[id]||[],node=nodeBy.get(num)
     if(!node||node[7]!==branch){note.append(el('div',id));continue}
     note.append(box('slot56',el('b',branch+' · '+node[1]+' #'+num),el('div',t(vi,node[2])),el('small',id)))
    }
   }
   if(p.missing>(p.skippedBranches?.length||0))note.append(el('p',t('Một số điểm không khớp với dữ liệu cây hiện tại. Hãy kiểm tra phiên bản build trước khi phân điểm.','Some nodes could not be matched. Check the build version before allocating points.')))
   body.append(note)
  }
  if(facts?.slots?.length){
   const viTerms={'wand':'Đũa phép','ring':'Nhẫn','rings':'Nhẫn','amulet':'Dây chuyền','belt':'Thắt lưng','boots':'Giày','gloves':'Găng','helmet':'Mũ','helm':'Mũ','body armour':'Giáp thân','chest':'Giáp thân','shield':'Khiên','quiver':'Bao tên','bow':'Cung','staff':'Trượng','weapon':'Vũ khí','focus':'Pháp khí','crossbow':'Nỏ','sceptre':'Quyền trượng','jewel':'Ngọc','jewels':'Ngọc','+levels':'+cấp','+level':'+cấp','spell damage':'sát thương phép','cast speed':'tốc độ thi triển','attack speed':'tốc độ đánh','critical hit chance for spells':'tỉ lệ chí mạng phép','critical hit chance':'tỉ lệ chí mạng','crit chance':'tỉ lệ chí mạng','crit damage':'sát thương chí mạng','maximum life':'máu tối đa','maximum mana':'năng lượng tối đa','life regeneration':'hồi máu','mana regeneration':'hồi năng lượng','energy shield':'khiên năng lượng','movement speed':'tốc độ di chuyển','elemental resistance':'kháng nguyên tố','elemental resistances':'kháng nguyên tố','chaos resistance':'kháng hỗn mang','resistances':'kháng','rarity':'độ hiếm','accuracy':'độ chính xác','evasion':'né tránh','armour':'giáp','physical damage':'sát thương vật lý','elemental damage':'sát thương nguyên tố','spirit':'tinh thần','strength':'sức mạnh','dexterity':'khéo léo','intelligence':'trí tuệ','mana':'năng lượng','life':'máu'}
   const sheet=box('gearSheet30',el('h4',t('Chỉ số được đề cập theo vị trí','Stats mentioned by slot')))
   for(const [slot,...stats] of facts.slots)sheet.append(lang(viTerms[slot]+' — '+stats.map(k=>viTerms[k]||k).join(', '),slot+' — '+stats.join(', ')))
   body.querySelector('.price49').previousElementSibling.before(sheet)
  }
  if(facts?.treeTags?.length)body.append(el('p',t('Đề cập trong phần cây passive','Mentioned in the passive section')+' · '+facts.treeTags.join(' · ')))
  if(x.planner)body.append(el('p',phaseName(p.tree.name||p.name)+' · '+t('Điểm chung','Shared nodes')+' '+p.nodes.length+' · '+Object.entries(p.weaponNodes).filter(([,v])=>v.length).map(([k,v])=>'W'+k+' '+v.length).join(' · '),'treeLabel47'))
  tree44(body,x,p,v44)
  if(p||v44.suggestion){
   const open=btn(p?t('Điền cây và ngọc từ tệp','Load tree and gems from export'):t('Mở cây mẫu Atlas · Hồi '+v44.act,'Open Atlas example · Act '+v44.act),()=>draft(x,v44),'primary fill45')
   body.append(open,el('p',t('Mở bản nháp riêng. Chỉ ghi vào thư viện khi bạn lưu.','Opens a separate draft. Save to keep it in your library.'),'sub'))
   if(v44.suggestion&&v44.act>1)body.append(el('small',t('Mốc này chưa có ngọc xác minh. Chọn Hồi 1 trong bản nháp để xem nhóm ngọc đã lưu.','This stage has no verified gems. Select Act 1 in the draft to see saved links.')))
  }
  extra43(body,web?{...x,url:web.url}:x,p,bases43)
  if(feed.archives?.[x.url])body.append(archived37(x))
  if((!p||v44.act)&&(!v44.options.length||v44.act||x.phases)&&x.quests36?.length&&feed.questData36){
   const quests=v44.act?x.quests36.filter(id=>feed.questData36.rows[id][0]==='Act '+v44.act):x.quests36
   if(quests.length)body.append(questPanel36({...x,quests36:quests}))
  }
  return body
 }
 const byId=id=>root.querySelector('#'+id)
 let libraryView
 const trail32=[]
 function paintDetails(){
  const x=feed.items.find(r=>r.url===opened)
  if(!x)return
  const article=detail(x)
  const back=btn(t('← Thư viện build','← Build library'),()=>{
   opened=null
   root.watch75?.disconnect()
   if(libraryView&&libraryView.revision===feed.revision&&libraryView.locale===AtlasI18n.language)
    root.replaceChildren(...libraryView.nodes)
   else paint()
   libraryView=null
   window.scrollTo(0,backY)
  })
  back.dataset.back88='1'
  article.prepend(btn(t('← Quay lại thư viện build','← Back to build library'),()=>back.click(),'back88'))
  const jumps=box('actions',back)
  if(trail32.length)jumps.append(btn(t('← Bài trước','← Previous guide'),()=>{
   const old=trail32.pop()
   opened=old.url;paintDetails();window.scrollTo(0,old.y)
  }))
  const related=(x.facts?.links||[]).map(url=>feed.items.find(row=>row.url===url)).filter(Boolean)
  if(related.length){
   const section=box('related32',el('h3',t('Bài được tác giả liên kết','Guides linked by the author')))
   for(const row of related){
    const open=btn('',()=>{
     trail32.push({url:opened,y:scrollY})
     opened=row.url;paintDetails();window.scrollTo(0,0)
    })
    open.append(el('small',row.class+' · '+row.author+' · '+row.date),lang(row.vi,row.title))
    section.append(open)
   }
   article.append(section)
  }
  jumps.className='toc75'
  jumps.append(el('strong',t('Mục lục','Table of contents')))
  const heads=[...article.querySelectorAll('h3')]
  const buttons=heads.map((h,i)=>{
   const jump=btn((i+1)+'. '+h.firstChild.textContent.split(' · ')[0],()=>h.scrollIntoView({block:'start'}))
   jumps.append(jump)
   return jump
  })
  const reader=box('reader29',article)
  root.replaceChildren(box('layout75',jumps,reader))
  const refresh75=()=>{
   if(!reader.isConnected)return
   const i=Math.max(0,heads.findLastIndex(h=>h.getBoundingClientRect().top<innerHeight*.34))
   buttons.forEach((b,j)=>b.setAttribute('aria-current',i===j?'location':'false'))
  }
  if(root.watch75)root.watch75.disconnect()
  root.watch75=new IntersectionObserver(refresh75,{rootMargin:'0px 0px -66% 0px'})
  heads.forEach(h=>root.watch75.observe(h))
  refresh75()
 }
 function cards(){
  const target=byId('results28'),rows=feed.items.filter(x=>(!filter||x.class===filter)&&(!branch||x.branch===branch||x.phases?.some(p=>p.branch===branch))&&(!mode||({noTree:!allocated51(x),moTree:!x.planner&&allocated51(x),allocated:allocated51(x),maxroll:x.planner,moba:!x.planner,linked:x.webStages,start:x.starter,end:x.endgame,export:x.phases,guide:x.facts?.notes?.length,gear:x.phases||x.facts?.slots?.length,quests:x.quests36?.length,archive:feed.archives?.[x.url],covered65:complete65(x),patch:/^1[.]0(?:[. ]|$)/.test(patch65(x))})[mode])&&match(q,[x.title,x.vi,x.class,x.branch,x.author,patch65(x),x.provider||"Mobalytics",...Object.values(x.webStages||{}).flatMap(v=>[...v.groups.flat(),...Object.values(v.gear||{})]),x.planner?x.phases.flatMap(p=>[p.name,...p.steps.flatMap(v=>[v.name,...v.groups.flat()])]).join(" "):"",...x.variants.flatMap(v=>[v,phaseVi38(v)]),...x.skills.flat(),...(x.planner?[]:(x.phases||[]).flatMap(a=>[a.name,...a.groups.flat(),...Object.values(a.gear||{})])),...x.skills.map(g=>skillMap[g[0]]?.vi||''),...(x.facts?.notes||[]).flat(),...(x.gear||[])].join(' ')))
  byId('count28').textContent=rows.length+' / '+feed.items.length+' build'
  target.replaceChildren()
  for(const x of rows.slice(0,limit)){
   const b=btn('',()=>{
    trail32.length=0
    libraryView={revision:feed.revision,locale:AtlasI18n.language,nodes:[...root.childNodes]}
    backY=scrollY;opened=x.url;paintDetails();window.scrollTo(0,0)
   })
   b.dataset.guide=x.url
   portrait75(b,x.class)
   b.append(el('span',x.planner?'Maxroll':'Mobalytics','provider75'))
   const icons=box('icons29')
   const preview=x.planner?x.phases[0].steps[0].groups:x.phases?.find(p=>p.groups.length)?.groups||x.skills
   for(const g of preview.slice(0,5)){const glyph=icon(g[0]);glyph.title=g[0];icons.append(glyph)}
   b.append(icons)
   b.append(el('small',x.class+' · '+(x.branch||'—')+' · '+version65(x)),lang(x.vi||x.title,x.title),el('small',x.author+' · '+(x.date||x.exported)),el('span',x.phases?x.phases.length+' '+t('giai đoạn','stages'):level(x)+' · '+x.skills.length+' '+t('nhóm','groups'),'level28'))
   if(x.phases&&!x.planner){
    const count=fn=>x.phases.filter(fn).length+'/'+x.phases.length
    b.append(el('small',t('Cây','Tree')+' '+count(hasPoints51)+' · '+t('Đồ','Gear')+' '+count(p=>Object.keys(p.gear||{}).length)+' · '+t('Ngọc','Gems')+' '+count(p=>p.groups.length),'level28'))
   }
   if(x.webStages)b.append(el('small',Object.keys(x.webStages).length+' '+t('bảng ngọc đã đối chiếu','verified gem setups'),'level28'))
   if(x.facts?.notes?.length)b.append(el('small',t('Có hướng dẫn cách chơi','Gameplay notes'),'level28'))
   if(feed.archives?.[x.url])b.append(el('small',t('Bản lưu PoB','PoB archive')+' · '+feed.archives[x.url].length))

  const warning=status35(x)
   if(warning)b.append(warning)
   target.append(b)
  }
  byId('next28').hidden=limit>=rows.length
 }
 function paint(){
  if(opened&&feed.items.some(x=>x.url===opened)){paintDetails();return}
  root.replaceChildren()
  const all=feed.items
  const tools=box('actions',btn(t('Đọc lại dữ liệu','Reload data'),()=>load(true)),btn(t('Xóa bộ lọc','Reset filters'),()=>{q=filter=branch=mode='';limit=24;paint()}),link('https://mobalytics.gg/poe-2/builds','Mobalytics'))
  root.append(el('div','ATLAS  /  MOBALYTICS  +  MAXROLL','eyebrow'),el('h1',t('Thư viện build','Build library')),tools,
   el('p',t('Bản chụp công khai','Public snapshot')+' · '+new Date(feed.checked).toLocaleString('vi-VN')+' · '+t('Chọn một build để đọc tóm tắt và xem bảng ngọc.','Open a build to read the summary and gem setup.'),'sub'))
  if(feed.errors.length)root.append(el('p',t('Không đọc được','Could not read')+' '+feed.errors.join(', ')))
  const vals=a=>[['',t('Tất cả','All')],...[...new Set(a.filter(Boolean))].sort().map(x=>[x,x])]
  const input=el('input');input.type='search';input.placeholder=t('Tên, tác giả, kỹ năng…','Name, author, skill…');input.value=q;input.oninput=()=>{q=input.value;limit=24;cards()}
  root.append(box('inputrow panel',choice(t('Lớp','Class'),vals(all.map(x=>x.class)),filter,v=>{filter=v;branch='';paint()}),choice(t('Chuyên chức','Ascendancy'),vals(all.filter(x=>!filter||x.class===filter).flatMap(x=>[x.branch,...(x.phases||[]).map(p=>p.branch).filter(Boolean)])),branch,v=>{branch=v;cards()}),choice(t('Loại','Type'),[['',t('Tất cả','All')],['noTree',t('Chưa có điểm passive','No passive allocation')],['moTree',t('Mobalytics · Có cây và ngọc','Mobalytics · Tree and gems')],['covered65',t('Mobalytics · Mỗi mốc có cây, đồ và ngọc','Mobalytics · Tree, gear and gems at every stage')],['allocated',t('Có điểm passive','Allocated tree')],['start',t('Đầu mùa','Starter')],['end',t('Cuối game','Endgame')],['patch','1.0'],['archive',t('Có cây PoB cũ','Archived PoB tree')],['quests',t('Có phần thưởng nhiệm vụ','Quest rewards')],['guide',t('Có hướng dẫn cách chơi','Gameplay notes')],['gear',t('Có chỉ số theo ô','Gear stats by slot')],['linked',t('Có bảng ngọc theo biến thể','Variant gem setups')],['maxroll','Maxroll'],['moba','Mobalytics'],['export',t('Có tệp xuất','Local export')]],mode,v=>{mode=v;cards()}),append(el('label',t('Tìm kiếm','Search')),input)))
  root.insertAdjacentHTML('beforeend','<p id="count28"></p><div id="results28"></div><button id="next28"></button>')
  byId('next28').textContent=t('Xem thêm','More');byId('next28').onclick=()=>{limit+=24;cards()}
  cards()
 }
 async function load(force=false){
  if(loading||root.hidden)return
  loading=true
  try{
   const result=await get('guides28',force?{reload:1}:{})
   if(!feed){const [res,art]=await Promise.all([fetch('/skills26.json'),fetch('/buildArt43.json').then(r=>r.json()).catch(()=>null)]);if(art)art43=art;skillMap=Object.fromEntries((await res.json()).map(x=>[x.name,x]))}
   if(force||feed?.revision!==result.revision){feed=result;paint()}
  }catch(e){say(e.message);if(!feed)root.replaceChildren(btn(t('Tải lại','Retry'),()=>load(true)))}
  finally{loading=false}
 }
 document.getElementById('nav').addEventListener('click',event=>{
  if(opened&&event.target.closest('[data-view="guides"]'))root.querySelector('[data-back88]')?.click()
 })
 document.addEventListener('atlas-build-language',()=>{if(feed)paint()})
 new MutationObserver(()=>load()).observe(root,{attributes:true,attributeFilter:['hidden']})
 $('restore28').onclick=()=>{if(prev){switchBuild(prev);prev=null;$('restore28').hidden=true}}
 setInterval(()=>{if(!document.hidden)load()},60000)
 load()
})()
// Support data 31
const effects31={
 "Charge Profusion II": [
  "Khi tạo điểm tích lũy, có cơ hội nhận thêm điểm cùng loại và có cơ hội nhận thêm điểm ngẫu nhiên.",
  "Charge generation can yield an extra matching charge and a random one."
 ],
 "Charged Mark": [
  "Khi dấu ấn kích hoạt, tạo vùng đất nhiễm điện dưới mục tiêu.",
  "Activating the mark creates shocked ground under the target."
 ],
 "Close Combat II": [
  "Càng đứng gần mục tiêu, đòn tấn công càng gây nhiều sát thương.",
  "Attack hits deal more damage at close range."
 ],
 "Cooldown Recovery II": [
  "Rút ngắn thời gian chờ giữa các lần dùng. Không áp dụng cho kỹ năng của lính.",
  "Faster cooldown recovery, excluding minion skills."
 ],
 "Deadly Poison II": [
  "Giảm sát thương trực tiếp để tăng sức mạnh độc.",
  "Trades hit damage for stronger poison."
 ],
 "Deliberation": [
  "Tăng sát thương nhưng làm chậm di chuyển khi dùng kỹ năng.",
  "Trades movement speed during use for damage."
 ],
 "Innervate": [
  "Gây sốc hoặc điện giật để tạm nhận thêm sát thương sét.",
  "Shock or Electrocute to gain lightning damage briefly."
 ],
 "Lightning Attunement": [
  "Thêm sát thương sét nhưng giảm sát thương lạnh và lửa.",
  "Adds lightning at the expense of cold and fire damage."
 ],
 "Multishot I": [
  "Bắn thêm đạn nhưng giảm sát thương, tốc độ đánh và tốc độ thi triển.",
  "Fires extra projectiles at reduced damage, attack speed and cast speed."
 ],
 "Overabundance I": [
  "Tăng giới hạn tồn tại đồng thời nhưng rút ngắn thời gian hiệu lực.",
  "Raises the simultaneous limit at the cost of duration."
 ],
 "Rapid Attacks I": [
  "Tăng tốc độ đánh.",
  "Speeds up attacks."
 ],
 "Rapid Attacks II": [
  "Tăng tốc độ đánh.",
  "Speeds up attacks."
 ],
 "Swift Affliction II": [
  "Tăng sát thương theo thời gian nhưng giảm thời gian hiệu lực.",
  "Higher damage over time with shorter duration."
 ],
 "Conceal": [
  "Nhận Bóng tối khi kỹ năng đưa bạn vào trạng thái ẩn thân.",
  "Gain Darkness on entering Stealth through this skill."
 ],
 "Cold Attunement": [
  "Thêm sát thương lạnh nhưng giảm sát thương lửa và sét.",
  "Adds cold at the expense of fire and lightning damage."
 ],
 "Concentrated Area": [
  "Thu hẹp vùng tác dụng để tăng sát thương diện rộng.",
  "Trades coverage for higher area damage."
 ],
 "Considered Casting": [
  "Phép tự thi triển đánh trúng mạnh hơn nhưng thi triển chậm hơn.",
  "Self-cast spells hit harder but take longer to cast."
 ],
 "Controlled Destruction": [
  "Phép đánh trúng gây thêm sát thương nhưng không thể chí mạng.",
  "Improves spell hit damage but prevents critical hits."
 ],
 "Elemental Focus": [
  "Tăng sát thương nguyên tố nhưng mất khả năng gây trạng thái nguyên tố.",
  "Improves elemental damage but disables elemental ailments."
 ],
 "Eternal Mark": [
  "Dấu ấn được giữ lại sau lần kích hoạt đầu tiên.",
  "The first activation preserves the mark."
 ],
 "Freeze": [
  "Đòn đánh trúng dễ đóng băng mục tiêu hơn.",
  "Hits freeze enemies more effectively."
 ],
 "Harmonic Remnants II": [
  "Có thể nhặt tàn dư từ xa hơn.",
  "Extends Remnant pickup range."
 ],
 "Heightened Curse": [
  "Tăng hiệu lực lời nguyền.",
  "Strengthens curses."
 ],
 "Ice Bite I": [
  "Đóng băng mục tiêu để tạm thời nhận thêm sát thương lạnh.",
  "Freezing an enemy briefly adds cold damage."
 ],
 "Last Gasp": [
  "Lính có khả năng hồi sinh tiếp tục chiến đấu một lúc sau khi nhận đòn chí tử.",
  "Reviving minions keep fighting briefly after lethal damage."
 ],
 "Magnified Area I": [
  "Mở rộng vùng tác dụng.",
  "Expands the affected area."
 ],
 "Magnified Area II": [
  "Mở rộng vùng tác dụng.",
  "Expands the affected area."
 ],
 "Minion Mastery": [
  "Cộng một cấp cho kỹ năng lính có cấp độ.",
  "Adds one level to levelled minion skills."
 ],
 "Muster": [
  "Càng có nhiều loại lính bất tử có thể hồi sinh, lính bất tử được hỗ trợ càng gây nhiều sát thương.",
  "A wider variety of reviving undead boosts supported undead damage."
 ],
 "Rapid Casting I": [
  "Rút ngắn thời gian thi triển phép.",
  "Speeds up spellcasting."
 ],
 "Rapid Casting II": [
  "Rút ngắn thời gian thi triển phép.",
  "Speeds up spellcasting."
 ],
 "Rising Tempest": [
  "Tăng sát thương nguyên tố theo số hệ nguyên tố của kỹ năng đã dùng trong 8 giây qua.",
  "Scales elemental damage with distinct skill elements used in the last eight seconds."
 ],
 "Ritualistic Curse": [
  "Mở rộng vùng nguyền rủa nhưng lời nguyền có hiệu lực chậm hơn.",
  "Curses cover more ground but apply later."
 ],
 "Spell Cascade": [
  "Phép lan sang hai bên vùng nhắm theo một trục ngẫu nhiên.",
  "Repeats the spell on both sides along a random axis."
 ],
 "Zenith I": [
  "Tăng sát thương phép khi còn trên 90% năng lượng tối đa. Không áp dụng cho phép của lính.",
  "Boosts spell damage above 90% mana. Excludes minion spells."
 ],
 "Abundant Remnants II": [
  "Kỹ năng tạo thêm tàn dư.",
  "Generates extra Remnants."
 ],
 "Ancestral Call II": [
  "Đòn Strike tự sử dụng nhận cường hóa tổ tiên sau mỗi vài giây.",
  "Self-used strikes periodically gain an Ancestral Boost."
 ],
 "Armour Break III": [
  "Phá giáp theo sát thương vật lý. Phá hoàn toàn có cơ hội nhận điểm Bền bỉ.",
  "Physical damage breaks armour. A full break can grant an Endurance Charge."
 ],
 "Brutality I": [
  "Tăng sát thương vật lý và loại bỏ các loại sát thương khác.",
  "Boosts physical damage and disables other damage types."
 ],
 "Brutality II": [
  "Tăng sát thương vật lý và loại bỏ các loại sát thương khác.",
  "Boosts physical damage and disables other damage types."
 ],
 "Efficiency II": [
  "Giảm chi phí dùng kỹ năng. Không áp dụng cho kỹ năng giữ chỗ Tinh thần.",
  "Cuts costs except for skills that reserve Spirit."
 ],
 "Elemental Armament I": [
  "Tăng sát thương nguyên tố của đòn tấn công trúng đích.",
  "Boosts elemental attack hit damage."
 ],
 "Elemental Armament II": [
  "Tăng sát thương nguyên tố của đòn tấn công trúng đích.",
  "Boosts elemental attack hit damage."
 ],
 "Fire Attunement": [
  "Thêm sát thương lửa nhưng giảm sát thương lạnh và sét.",
  "Adds fire at the expense of cold and lightning damage."
 ],
 "Heavy Swing": [
  "Tăng sát thương vật lý cận chiến nhưng đánh chậm hơn.",
  "Trades melee attack speed for physical damage."
 ],
 "Heft": [
  "Tăng mức sát thương vật lý tối đa của mỗi lần đánh trúng.",
  "Raises the upper bound of physical hit damage."
 ],
 "Impact Shockwave": [
  "Đòn đánh cận chiến loại Strike hoặc đòn gió tạo dư chấn gây sát thương khi làm choáng nặng.",
  "Melee strikes and wind attacks trigger an aftershock on Heavy Stun."
 ],
 "Lifetap": [
  "Dùng máu thay năng lượng để trả chi phí. Không dùng cho kỹ năng giữ chỗ Tinh thần.",
  "Spend life instead of mana. Excludes Spirit reservations."
 ],
 "Meat Shield II": [
  "Lính chịu ít sát thương hơn nhưng cũng gây ít sát thương hơn.",
  "Minions take and deal less damage."
 ],
 "Prolonged Duration I": [
  "Kéo dài thời gian hiệu lực.",
  "Extends the effect duration."
 ],
 "Prolonged Duration II": [
  "Kéo dài thời gian hiệu lực.",
  "Extends the effect duration."
 ],
 "Rage I": [
  "Đòn cận chiến trúng đích giúp tích Nộ.",
  "Melee hits build Rage."
 ],
 "Rage III": [
  "Đánh cận chiến trúng đích để tích Nộ. Tăng tốc đánh khi Nộ chưa đầy.",
  "Melee hits build Rage. Attack faster below maximum Rage."
 ],
 "Raging Cry": [
  "Tiếng hét tạo Nộ dựa trên tổng sức mạnh quái được tính.",
  "Warcries generate Rage based on counted monster Power."
 ],
 "Tireless": [
  "Đòn đánh được cường hóa có cơ hội không tiêu hao lượt cường hóa.",
  "Empowered attacks can preserve an empowerment use."
 ],
 "Close Combat I": [
  "Càng đứng gần mục tiêu, đòn tấn công càng gây nhiều sát thương.",
  "Attack hits deal more damage at close range."
 ],
 "Cooldown Recovery I": [
  "Rút ngắn thời gian chờ giữa các lần dùng. Không áp dụng cho kỹ năng của lính.",
  "Faster cooldown recovery, excluding minion skills."
 ],
 "Deadly Poison I": [
  "Giảm sát thương trực tiếp để tăng sức mạnh độc.",
  "Trades hit damage for stronger poison."
 ],
 "Multishot II": [
  "Bắn thêm đạn nhưng giảm sát thương, tốc độ đánh và tốc độ thi triển.",
  "Fires extra projectiles at reduced damage, attack speed and cast speed."
 ],
 "Overabundance II": [
  "Tăng giới hạn tồn tại đồng thời nhưng rút ngắn thời gian hiệu lực.",
  "Raises the simultaneous limit at the cost of duration."
 ],
 "Swift Affliction I": [
  "Tăng sát thương theo thời gian nhưng giảm thời gian hiệu lực.",
  "Higher damage over time with shorter duration."
 ],
 "Chaos Mastery": [
  "Cộng một cấp cho kỹ năng hỗn mang có cấp độ.",
  "Adds one level to levelled chaos skills."
 ],
 "Cold Mastery": [
  "Cộng một cấp cho kỹ năng lạnh có cấp độ.",
  "Adds one level to levelled cold skills."
 ],
 "Fire Mastery": [
  "Cộng một cấp cho kỹ năng lửa có cấp độ.",
  "Adds one level to levelled fire skills."
 ],
 "Harmonic Remnants I": [
  "Có thể nhặt tàn dư từ xa hơn.",
  "Extends Remnant pickup range."
 ],
 "Ice Bite II": [
  "Đóng băng mục tiêu để tạm thời nhận thêm sát thương lạnh.",
  "Freezing an enemy briefly adds cold damage."
 ],
 "Lightning Mastery": [
  "Cộng một cấp cho kỹ năng sét có cấp độ.",
  "Adds one level to levelled lightning skills."
 ],
 "Physical Mastery": [
  "Cộng một cấp cho kỹ năng vật lý có cấp độ.",
  "Adds one level to levelled physical skills."
 ],
 "Abundant Remnants I": [
  "Kỹ năng tạo thêm tàn dư.",
  "Generates extra Remnants."
 ],
 "Ancestral Call I": [
  "Đòn Strike tự sử dụng nhận cường hóa tổ tiên sau mỗi vài giây.",
  "Self-used strikes periodically gain an Ancestral Boost."
 ],
 "Armour Break II": [
  "Phá giáp theo sát thương vật lý. Phá hoàn toàn có cơ hội nhận điểm Bền bỉ.",
  "Physical damage breaks armour. A full break can grant an Endurance Charge."
 ],
 "Pure Brutality": [
  "Tăng sát thương vật lý và loại bỏ các loại sát thương khác.",
  "Boosts physical damage and disables other damage types."
 ],
 "Efficiency I": [
  "Giảm chi phí dùng kỹ năng. Không áp dụng cho kỹ năng giữ chỗ Tinh thần.",
  "Cuts costs except for skills that reserve Spirit."
 ],
 "Meat Shield I": [
  "Lính chịu ít sát thương hơn nhưng cũng gây ít sát thương hơn.",
  "Minions take and deal less damage."
 ],
 "Rage II": [
  "Đòn cận chiến trúng đích giúp tích Nộ.",
  "Melee hits build Rage."
 ]
}
