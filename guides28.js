'use strict'
;(()=>{
 const root=document.querySelector('[data-page="guides"]')
 if(!root)return
 const t=(vi,en)=>AtlasI18n.text(vi,en)
 const el=(tag,text,cls)=>make(tag,text,cls)
 const box=(cls,...xs)=>append(el('div',null,cls),...xs)
 const link=(url,name)=>{const x=el('a',name+' ↗');x.href=url;x.target='_blank';x.rel='noopener noreferrer';return x}
 const names={'Vũ khí 1':'Main hand','Vũ khí 2 / khiên':'Off hand','Bộ vũ khí 2 · Tay phụ':'Set 2 off hand','Bộ vũ khí 2 · Tay chính':'Set 2 main hand','Giáp':'Body armour','Mũ':'Helmet','Thắt lưng':'Belt','Găng':'Gloves','Giày':'Boots','Dây chuyền':'Amulet','Nhẫn 1':'Ring 1','Nhẫn 2':'Ring 2','Nhẫn 3':'Ring 3','Ring3':'Ring 3','Ring 3':'Ring 3','Charm 4':'Charm 4','Charm 5':'Charm 5','Charm 6':'Charm 6','Bình máu':'Life flask','Bình mana':'Mana flask'}
 let feed,skillMap={},opened=null,backY=0,filter='',branch='',mode='',q='',limit=24,loading=false,prev=null,source127=''
 const selectedPhase=new Map()
 const readerLinks=window.AtlasReaderLinks;
 let shareIndex=null,sharedView=null,shareMemory=null,shareSerial=0;
 const readerShared=()=>!!sharedView||!!readerLinks?.parse(location.hash);
 const phaseLocked=()=>sharedView?.status==='ready'&&sharedView.route.kind==='phase-v1';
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
 const stageStats105=a=>{
  const range=values=>{
   const lo=values.length?Math.min(...values):0,hi=values.length?Math.max(...values):0
   return {any:hi>0,label:hi===0?'—':lo===hi?String(hi):lo+'–'+hi}
  }
  return [
   range((a.trees||[a]).map(tree=>new Set([...(tree.nodes||[]),...Object.values(tree.weaponNodes||{}).flat()].map(String)).size)),
   range(a.sets?a.sets.map(set=>Object.values(set.items||{}).filter(Boolean).length):[Object.values(a.gear||{}).filter(Boolean).length]),
   range((a.steps||[a]).map(step=>step.groups?.length||0))
  ]
 }
 const allocated51=x=>x.phases?.some(a=>a.trees?a.trees.some(hasPoints51):hasPoints51(a))
 function summary105(x){
  const stats=x.phases.map(stageStats105)
  return [t('Cây','Tree'),t('Đồ','Gear'),t('Ngọc','Gems')].map((label,i)=>label+' '+stats.filter(row=>row[i].any).length+'/'+stats.length).join(' · ')
 }
 function compare105(x,bar){
  const drawer=el('details',null,'compare105')
  drawer.append(el('summary',t('So sánh dữ liệu từng mốc','Compare stage data')+' · '+x.phases.length))
  drawer.append(el('small',t('Chọn một hàng để mở mốc. Số nút tính cả hai bộ vũ khí, mỗi ID chỉ tính một lần. Khoảng số thể hiện các cấu hình trong mốc. Dấu — nghĩa là chưa có dữ liệu.','Choose a row to open a stage. Nodes count unique IDs across both weapon sets. Ranges cover variants within a stage. A dash means no data.')))
  const head=box('row105')
  for(const title of [t('Mốc','Stage'),t('Nút cây','Nodes'),t('Ô đồ','Gear slots'),t('Nhóm ngọc','Gem groups')])head.append(el('b',title))
  drawer.append(head)
  for(const [i,a] of phaseRefs128(x)){
   const tab=bar.querySelector('[data-stage="'+i+'"]')
   if(!tab)continue
   const row=btn('',()=>tab.click(),'row105');row.disabled=phaseLocked()
   row.setAttribute('aria-pressed',tab.getAttribute('aria-pressed'))
   row.append(el('span',tab.textContent))
   for(const stat of stageStats105(a))row.append(el('span',stat.label,stat.any?'present105':''))
   drawer.append(row)
  }
  return drawer
 }
 const level=x=>allocated51(x)?t('Có điểm passive','Allocated tree'):x.phases?t('Có tệp xuất','Local export'):Object.keys(x.webStages||{}).length?t('Có bảng ngọc nguồn đã lưu','Saved source gem tables'):x.skills.length?t('Ngọc tổng quan · Chưa xác minh mốc','Overview gems · stage unverified'):t('Chỉ mục','Index only')
 let art43={ids:{},imgs:[],art:{},gear:{},unique:{}}
 const weapon43={'One Hand Mace':'Chùy một tay','Two Hand Mace':'Chùy hai tay','One Hand Sword':'Kiếm một tay','Two Hand Sword':'Kiếm hai tay','One Hand Axe':'Rìu một tay','Two Hand Axe':'Rìu hai tay',Bow:'Cung',Spear:'Giáo',Crossbow:'Nỏ',Dagger:'Dao găm',Claw:'Vuốt',Flail:'Chùy xích',Staff:'Trượng',Talisman:'Bùa thú',Shield:'Khiên',Wand:'Đũa phép',Sceptre:'Quyền trượng',Quiver:'Bao tên',Focus:'Pháp khí'}
 function gearPic43(target,name){
  const src=(art43.gear[name]||art43.unique[name])?.[1],proof=art43.gearArtEvidence145?.[name]
  if(!src){
   if(proof?.missing){target.dataset.gearArtMissing145='exact-variant';target.title=[target.title,t('Chưa có ảnh đúng biến thể trong kho hiện tại.','No verified image for the exact variant in the current library.')].filter(Boolean).join(' · ')}
   return
  }
  const img=el('img',null,'gear43')
  img.src=src;img.alt=name;img.loading='lazy';img.onerror=()=>img.remove()
  if(proof&&!proof.missing){
   img.dataset.gearArtName145=proof.currentName
   img.dataset.gearArtMeta145=proof.metadata
   img.title=proof.sourceName!==proof.currentName?t('Tên trong nguồn: '+proof.sourceName+' · Tên game 1.0: '+proof.currentName+' · Cùng ID/ảnh gốc, không đổi chỉ số nguồn.','Source name: '+proof.sourceName+' · Game 1.0 name: '+proof.currentName+' · Same base ID/art, source stats unchanged.'):t('Ảnh đúng vật phẩm: ','Exact game item art: ')+proof.currentName
  }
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
 const equipmentViews158=new Map()
 const weaponGroup158=slot=>{
  const k=canonicalGearSlot146(slot)
  if(k==='Vũ khí 1'||k==='Vũ khí 2 / khiên')return 1
  const m=k.match(/^Bộ vũ khí ([23]) · Tay (?:chính|phụ)$/)
  return m?Number(m[1]):0
 }
 const loadoutIndex158=(p,state={})=>{
  const selected=state.sets,source=p.equipment158?.active
  return Number.isInteger(selected)&&p.sets?.[selected]?selected:Number.isInteger(source)&&p.sets?.[source]?source:0
 }
 const weaponKeys158=p=>[...new Set([...Object.keys(p?.details||{}),...Object.keys(p?.items||{}),...Object.keys(p?.gear||{})])]
 const weaponGroups158=p=>[...new Set(weaponKeys158(p).map(weaponGroup158).filter(Boolean))].sort((a,b)=>a-b)
 const viewKey158=(x,p)=>JSON.stringify([x.url,p?.phaseIndex158??(x.phases?.includes(p)?x.phases.indexOf(p):null),p?.sourceVariantId||p?.coverage133?.nativeStageRawName147||p?.name||p?.url||'',p?.setIndex158??null])
 function weaponView158(x,p){
  const sets=weaponGroups158(p),key=viewKey158(x,p),old=equipmentViews158.get(key)
  return sets.includes(old)?old:sets[0]||0
 }
 function projectEquipment158(p,view){
  if(!p)return p
  const keep=key=>!weaponGroup158(key)||weaponGroup158(key)===view
  const copy={...p,weaponView158:view}
  for(const k of ['gear','details','items','slotLevels'])if(p[k])copy[k]=Object.fromEntries(Object.entries(p[k]).filter(([slot])=>keep(slot)))
  return copy
 }
 function equipmentPicker158(body,x,p,web){
  const current=p||web
  if(!current)return current
  const panel=box('equipmentTabs158'),phase=x.planner?x.phases[selectedPhase.get(x.url)??0]:null
  if(phase?.sets?.length){
   const state=selections46.get(x.url+'#'+(selectedPhase.get(x.url)??0))||{},index=loadoutIndex158(phase,state)
   const name=t('Bộ trang bị nguồn','Source equipment loadout')
   panel.append(el('strong',name),tabs78(name,phase.sets.map((s,i)=>[String(i),'Set '+(i+1)+(s.name?' · '+phaseName(s.name):'')+' · '+Object.keys(s.items||{}).length]),String(index),v=>{
    selections46.set(x.url+'#'+(selectedPhase.get(x.url)??0),{...state,sets:Number(v)});paintDetails()
    root.querySelector('[data-tabs="equipment-loadout158"] [aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'nearest'})
   },'equipment-loadout158'))
   const active=phase.equipment158?.active
   panel.append(el('small',Number.isInteger(active)&&phase.sets[active]?t('Bộ tác giả lưu đang chọn: Set ','Saved source selection: Set ')+(active+1):t('Nguồn lưu có các bộ riêng; chưa xác minh bộ mặc định của tác giả.','Source records these distinct loadouts; the author’s default selection is unverified.')))
   panel.append(el('small',t('Mỗi tab thay toàn bộ bộ đồ của nguồn trong mốc này; không lấy món từ tab hoặc mốc khác.','Each tab replaces the complete source loadout within this stage; no items from other tabs or stages.')))
  }
  const sets=weaponGroups158(current),view=weaponView158(x,current)
  if(sets.length){
   const name=t('Bộ vũ khí trong bộ trang bị đang chọn','Weapon sets within the selected loadout')
   panel.append(el('strong',name),tabs78(name,sets.map(i=>[String(i),'Set '+i+' · '+t('Vũ khí','Weapons')]),String(view),v=>{
    equipmentViews158.set(viewKey158(x,current),Number(v));paintDetails()
    root.querySelector('[data-tabs="equipment-weapon158"] [aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'nearest'})
   },'equipment-weapon158'))
   panel.append(el('small',t('Chỉ đổi hai ô tay của bộ vũ khí. Giáp, trang sức và bình dùng chung; không cộng chỉ số vũ khí của hai set. Bảng ngọc và cây vẫn là dữ liệu toàn mốc, không đổi theo tab vũ khí.','Only the hands change. Armour, jewellery and flasks are shared; weapon statistics from different sets are not combined. The gem list and tree still show the recorded stage, not a filtered weapon view.')))
   if(sets.includes(3))panel.append(el('small',t('Set 3 được ghi trong nguồn. Cần Manifold Master để mở khóa bộ vũ khí thứ ba; đây không phải xác nhận cấu hình hợp lệ.','Set 3 is recorded by the source. Manifold Master unlocks the third weapon set; this is not validation of an equip-legal setup.')))
   const absent=[1,2,3].filter(i=>!sets.includes(i))
   if(absent.length)panel.append(el('small',t('Nguồn không ghi món ở Set ','No source weapon item recorded for Set ')+absent.join(', ')))
  }else panel.append(el('small',t('Nguồn chưa có vũ khí theo ô cho cấu hình này; không tạo Set giả.','No weapon item is recorded for this setup; no invented sets.')))
  body.append(panel)
  return projectEquipment158(current,view)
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
  const layout={'Vũ khí 1':[1,1,1,3],'Vũ khí 2 / khiên':[5,1,1,3],'Mũ':[3,1],'Giáp':[3,2,1,2],'Dây chuyền':[4,1],'Nhẫn 1':[2,2],'Nhẫn 2':[4,2],'Nhẫn 3':[2,4],'Ring3':[2,4],'Ring 3':[2,4],'Găng':[2,3],'Giày':[4,3],'Thắt lưng':[3,4],'Bình 1':[1,5],'Bình 2':[5,5],'Bình máu':[1,5],'Bình mana':[5,5],'Bộ vũ khí 2 · Tay chính':[1,4],'Bộ vũ khí 2 · Tay phụ':[5,4]}
  const flasks={'Bình 1':'Flask 1','Bình 2':'Flask 2'}
  const label=key=>t(canonicalGearSlot146(key),names[canonicalGearSlot146(key)]||flasks[key]||(weaponGroup158(key)===3?(key==='Offhand3'?'Set 3 off hand':'Set 3 main hand'):key))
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
   const charm=k.match(/^Charm\s*([1-6])$/)
   const hand=weaponGroup158(k)?(/tay phụ|Offhand|khiên/i.test(k)?[5,1,1,3]:[1,1,1,3]):null
   const [col,row,w=1,h=1]=hand||layout[k]||(charm?(Number(charm[1])<=3?[Number(charm[1])+1,5]:[Number(charm[1])-2,6]):[])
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
  pick([...slots.keys()].find(k=>weaponGroup158(k)===p.weaponView158 && weaponGroup158(k))||slots.keys().next().value)
 }

 let forgeRequest109
 const statLabels109={
  base_maximum_life:'+ to maximum Life',base_maximum_mana:'+ to maximum Mana',local_energy_shield:'+ to maximum Energy Shield',
  'local_energy_shield_+%':'% increased Energy Shield','local_attack_speed_+%':'% increased Attack Speed',
  'local_physical_damage_+%':'% increased Physical Damage','local_armour_+%':'% increased Armour',
  'local_evasion_rating_+%':'% increased Evasion Rating','base_item_found_rarity_+%':'% increased Rarity of Items found',
  additional_strength:'+ to Strength',additional_dexterity:'+ to Dexterity',additional_intelligence:'+ to Intelligence',
  'base_chaos_damage_resistance_%':'+% to Chaos Resistance','base_fire_damage_resistance_%':'+% to Fire Resistance',
  'base_cold_damage_resistance_%':'+% to Cold Resistance','base_lightning_damage_resistance_%':'+% to Lightning Resistance'
 }
 const pattern109=s=>s.toLowerCase().replace(/\d+(?:\.\d+)?/g,'').replace(/[()—–\s]/g,'')
 function craft109(card,name,lines,item){
  const group=art43.bases109?.[name]
  if(!group||item?.unique||art43.unique[name])return
  const panel=el('details',null,'craft109'),body=box('options109')
  panel.append(el('summary',t('Cách chế tác phôi này','Craft this base')),body)
  card.append(panel)
  panel.ontoggle=async()=>{
   if(!panel.open||body.dataset.ready)return
   body.textContent=t('Đang tải chỉ số…','Loading modifiers…')
   let d
   try{
    forgeRequest109??=fetch('/forge.json').then(r=>{if(!r.ok)throw Error();return r.json()})
    d=await forgeRequest109
   }catch{
    forgeRequest109=null;body.textContent=t('Đóng và mở lại để thử tải.','Close and reopen to retry.');return
   }
   const pool=d.mods[group]||[],families=new Map(),level=Number(item?.ilvl)||0
   const goals=new Set(lines.map(l=>pattern109(l.replace(/^\d+\. /,''))))
   for(const key of Object.keys(item?.stats?.explicit||{}))if(statLabels109[key])goals.add(pattern109(statLabels109[key]))
   for(const r of pool){
    const [kind,,min,side,stat,weight,family]=r
    if(kind!=='normal'||!+weight||!family||!['1','2'].includes(side))continue
    const id=JSON.stringify([family,side,pattern109(stat)])
    if(!families.has(id))families.set(id,{hit:goals.has(pattern109(stat)),tiers:[]})
    families.get(id).tiers.push(r)
   }
   body.replaceChildren()
   if(!families.size){body.textContent=t('Chưa xác minh dòng thường.','No verified regular modifiers.');return}
   const text=r=>t(d.vi[r[4]]||translate56(r[4]),r[4])
   const side=r=>r[3]==='1'?t('Tiền tố','Prefix'):t('Hậu tố','Suffix')
   body.append(el('b',name+' · '+(level?'iLvl '+level:t('Chưa rõ cấp phôi','Unknown item level'))))
   body.append(el('small',t('★ Cùng dạng chỉ số trong build. Đối chiếu giá trị và cấp phôi trước khi dùng.','★ Matches a stat type in the build. Check the roll and item level first.')))
   const entries=[...families.values()].sort((a,b)=>Number(b.hit)-Number(a.hit))
   const result=box('target109'),choice=el('select')
   choice.setAttribute('aria-label',t('Chỉ số muốn chế tác','Target modifier'))
   for(const [i,f] of entries.entries()){
    f.tiers.sort((a,b)=>a[2]-b[2])
    const first=f.tiers[0]
    choice.add(new Option((f.hit?'★ ':'')+side(first)+' · '+text(first),i))
   }
   function show(){
    const {tiers}=entries[+choice.value],first=tiers[0]
    const available=tiers.filter(r=>!level||r[2]<=level)
    result.replaceChildren(el('strong',side(first)+' · '+t('Cấp phôi tối thiểu ','Minimum item level ')+first[2]))
    if(!available.length)result.append(el('p',t('Cấp phôi thấp hơn yêu cầu. Chọn phôi khác trước khi dùng Orb.','Item level too low. Choose another base before rolling.')))
    else{
     const tiersBox=el('details')
     tiersBox.append(el('summary',t('Các mức có thể roll','Possible tiers')+' · '+available.length))
     for(const r of [...available].reverse())tiersBox.append(el('div','iLvl '+r[2]+' · '+r[1]+' · '+text(r)))
     result.append(el('div',text(available.at(-1))),tiersBox)
     for(const [orb,vi,en] of [
      ['Orb of Transmutation','Phôi trắng → xanh. Thử dòng đầu.','Normal → Magic. Try the first modifier.'],
      ['Orb of Augmentation','Đồ xanh còn đúng loại ô trống.','Magic with a free slot of the correct type.'],
      ['Regal Orb','Đồ xanh → vàng. Giữ dòng cũ và thêm một dòng.','Magic → Rare. Keep existing rolls and add one.'],
      ['Exalted Orb','Đồ vàng còn đúng loại ô trống.','Rare with a free slot of the correct type.']
     ])result.append(material(orb,t(vi,en)))
     result.append(el('small',t('Các Orb trên roll ngẫu nhiên. Kiểm tra nhóm dòng trùng và loại ô trống.','These Orbs roll randomly. Check modifier conflicts and open slots.')))
    }
    const ess=pool.filter(r=>r[0]==='essence'&&r[3]===first[3]&&r[6]===first[6]&&pattern109(r[4])===pattern109(first[4])&&d.items[r[1]]?.[1]?.startsWith('Upgrades a Magic item to a Rare'))
    if(ess.length){
     result.append(el('b',t('Thay Regal bằng Essence trên đồ xanh để đảm bảo dạng dòng này','Use an Essence instead of Regal on Magic gear to guarantee this modifier type')))
     for(const r of ess)result.append(material(r[1],text(r)))
    }
   }
   function material(n,description){
    const row=box('material109')
    if(d.art[n]){const img=el('img');img.src=d.art[n];img.alt=n;img.width=30;img.height=30;row.append(img)}
    row.append(box('',el('b',n),el('div',description)))
    return row
   }
   body.append(choice,result)
   choice.onchange=show;show();body.dataset.ready='1'
  }
 }
 function gear56(body,p){
  const grid=box('gear56')
  for(const [slot,opts] of Object.entries(p.details)){
   for(const [i,opt] of opts.entries()){
    const [name,...lines]=opt.split('\n'),card=box('slot56'),heading=box('head56')
    card.dataset.slot77=slot;card.dataset.name77=name
    gearPic43(heading,name)
    heading.append(box('name56',el('small',t(canonicalGearSlot146(slot),names[canonicalGearSlot146(slot)]||slot)),el('b',name),el('small',range56(p.slotLevels?.[slot]?.[i]))))
    heading.append(priceTag49(name))
    card.append(heading)
    const proof=art43.gearArtEvidence145?.[name];
    if(proof?.currentName&&proof.currentName!==name)card.append(el('small',t('Tên trong game 1.0: ','Game 1.0 name: ')+proof.currentName,'gearArtNotice147'));
    else if(proof?.missing)card.append(el('small',t('Chưa có ảnh đúng biến thể','Exact variant image not available'),'gearArtNotice147'));
    for(const line of lines.filter(Boolean)){
     const stat=line.replace(/^\d+\. /,'')
     card.append(lang(translate56(stat),stat))
    }
    craft109(card,name,lines)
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
  const panel=box('filter43',el('h4',t('Bộ lọc vật phẩm','Loot filter')))
  const refs=Object.entries(x.authorFilters||{}).filter(([u])=>/^https:\/\/www\.(?:filterblade\.xyz\/\?|pathofexile\.com\/(?:item-filter\/|account\/view-profile\/[^/]+\/item-filters))/.test(u))
  if(refs.length){
   panel.append(el('strong',t('Bộ lọc từ bài gốc','Filters from the guide')))
   for(const [i,[url,title]] of refs.entries()){
    const host=url.includes('filterblade.xyz/')?'FilterBlade':url.includes('/view-profile/')?t('Hồ sơ Path of Exile','Path of Exile profile'):'Path of Exile'
    const label=title||t('Bộ lọc ','Filter ')+(i+1)
    panel.append(append(el('p'),link(url,host+' · '+label)))
   }
   panel.append(el('small',t('Kiểm tra phiên bản và độ nghiêm ngặt trước khi theo dõi. Bộ lọc của tác giả có thể ẩn vật phẩm.','Check the version and strictness before following. Author filters may hide drops.')))
  }else panel.append(el('small',t('Chưa có liên kết bộ lọc tác giả trong bản lưu.','No author filter link in the saved guide.')))
  panel.append(el('h4',t('Tải bộ lọc Atlas','Download Atlas filter')),el('small',t('Atlas chỉ tô sáng các món dưới đây và vẫn hiện mọi vật phẩm.','Atlas highlights the following items and keeps all drops visible.')))
  const targets=[...bases,'Exalted Orb','Divine Orb',"Lesser Jeweller's Orb","Greater Jeweller's Orb","Perfect Jeweller's Orb"]
  panel.append(el('p',targets.join(' · ')),btn(t('Tải bộ lọc Atlas','Download Atlas filter')+' (.filter)',()=>{
   const rules=targets.map(n=>'Show\r\n    BaseType == "'+n+'"\r\n    SetBorderColor 246 192 84\r\n    SetFontSize 43\r\n')
   download('Atlas-'+x.url.split('/').pop().split('?')[0]+'.filter',rules.join('\r\n')+'\r\nShow\r\n','text/plain')
  }),el('small',t('PC · Mở phần Bộ lọc vật phẩm trong cài đặt game, mở thư mục lọc, chép tệp vào rồi tải lại và chọn Atlas.','PC · Open the item filter folder from game settings, copy in the file, refresh and select Atlas.')))
  body.append(panel)
 }

 // Match legacy grantedEffectId via the shared PoB gameId. Family artwork never changes gem mechanics.
 const legacy113={
  "Oisins Oath": [
    "Oisin's Oath",
    ""
  ],
  "AncestralCallThree": [
    "Ancestral Call III",
    ""
  ],
  "PersistenceThree": [
    "Prolonged Duration III",
    ""
  ],
  "Morrigans Insight": [
    "Morrigan's Insight",
    ""
  ],
  "Supportfasterattackplayer": [
    "Rapid Attacks I",
    "Martial Tempo"
  ],
  "Supportconcentratedeffectplayer": [
    "Concentrated Area",
    "Concentrated Effect"
  ],
  "Supportweaponelementaldamageplayer": [
    "Elemental Armament I",
    "Primal Armament"
  ],
  "Supportincreasedareaofeffectplayer": [
    "Magnified Area I",
    "Magnified Effect"
  ],
  "Supportslowerprojectilesplayer": [
    "Heavy Projectiles I",
    "Deceleration"
  ],
  "Supportmultipleprojectilesplayer": [
    "Multishot I",
    "Scattershot"
  ],
  "Supportimpetusplayer": [
    "Boundless Energy I",
    "Impetus"
  ],
  "Supportglaciationplayer": [
    "Freeze",
    "Glaciation"
  ],
  "Moredurationsupportplayer": [
    "Prolonged Duration I",
    "Persistence"
  ],
  "Supportinhibitorplayer": [
    "Charge Inhibitor",
    "Inhibitor"
  ],
  "Supportstripawayplayer": [
    "Potent Exposure",
    "Strip Away"
  ],
  "Supportchancetoshockplayer": [
    "Shock",
    "Conduction"
  ],
  "Supportcooldownreductionplayer": [
    "Cooldown Recovery I",
    "Ingenuity"
  ],
  "Supportmultiplechargesplayer": [
    "Charge Profusion I",
    "Profusion"
  ],
  "Lessdurationsupportplayer": [
    "Compressed Duration I",
    "Fast Forward"
  ],
  "Prolongeddurationsupportplayertwo": [
    "Prolonged Duration II",
    ""
  ],
  "Compresseddurationsupportplayertwo": [
    "Compressed Duration II",
    ""
  ],
  "Supportchancetobleedplayer": [
    "Bleed I",
    "Lacerate"
  ],
  "Supportoverpowerplayer": [
    "Stun I",
    "Overpower"
  ]
}
 const oldArt114={"Blind II": "Blinding Potency", "Inexorable Critical II": "Avowed Inexorable Critical", "Overcharge": "Overamplification", "Blind I": "Surprise Attack", "Cold Penetration": "Elemental Penetration", "Ambush": "Find Weakness", "Inexorable Critical I": "Inexorable Critical", "Lightning Penetration": "Elemental Penetration", "Rupture": "Compound Fracture"}
 const family113={
  "Projectile Acceleration I": "Projectile Acceleration",
  "Remnant Potency I": "Remnant Potency",
  "Ancestral Call III": "Ancestral Call I",
  "Unleash 2": "Unleash",
  "Living Lightning": "Living Lightning I",
  "Remnant Potency II": "Remnant Potency",
  "Prolonged Duration III": "Prolonged Duration I",
  "Elemental Armament III": "Elemental Armament I",
  "Projectile Acceleration III": "Projectile Acceleration",
  "Accelerated Growth II": "Accelerated Growth",
  "Nova Projectiles I": "Nova Projectiles",
  "Rapid Attacks III": "Rapid Attacks I",
  "Bidding III": "Bidding I",
  "Durability": "Durability I",
  "Jagged Ground I": "Jagged Ground",
  "Fresh Clip II": "Fresh Clip",
  "Upheaval I": "Upheaval",
  "Pin I": "Pin",
  "Thrill Of The Kill": "Thrill of the Kill I",
  "Mark For Death": "Mark for Death I",
  "Stun III": "Stun I",
  "Brutality III": "Brutality I",
  "Armour Break I": "Armour Break",
  "Mark of Siphoning": "Mark of Siphoning I",
  "Mark Of Siphoning": "Mark of Siphoning I",
  "Ambrosia": "Ambrosia I",
  "Rapid Casting III": "Rapid Casting I",
  "Profanity I": "Profanity"
}
 function cleanGroups113(result){
  function clean(groups){
   for(const group of groups||[]){
    while(group.length>1&&/^preview\d+-gem-x\s+\S+$/.test(group.at(-1)))group.pop()
   }
  }
  for(const guide of result.items){
   clean(guide.skills)
   for(const phase of guide.phases||[]){
    clean(phase.groups)
    for(const step of phase.steps||[])clean(step.groups)
   }
   for(const stage of Object.values(guide.webStages||{}))clean(stage.groups)
  }
  return result
 }
 function support113(n){return legacy113[n]?.[0]||n}
 function skillName47(name){
  return /^Spectre(:|$)/.test(name)?'Bind Spectre':/^Companion(:|$)/.test(name)?'Tame Beast':name
 }
 function icon(name){
  name=skillName47(support113(name))
  const a={...skillMap[name],art:skillMap[name]?.art??art43.art[name]},span=el('span',null,'gem28')
  span.title=name
  const family=family113[name]||oldArt114[name]
  if(family&&art43.ids[name]==null)span.title=name+' · '+t('Ảnh cùng nhóm','Family icon')+' · '+family
  const src=art43.imgs[art43.ids[name]??art43.ids[family]]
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
  'Raise Shield':['Giữ khi sắp trúng đòn có thể chặn. Nếu địch ở gần, thả ngay sau khi chặn để phản đòn bằng khiên.','Hold against blockable hits. Release just after blocking at close range to bash the attacker.'],
  'Skeletal Warrior':['Để lính xương cận chiến đứng tuyến đầu. Đứng sau chúng để thi triển phép.','Keep melee skeletons on the front line and cast from behind them.'],
  'Parry':['Giơ khiên nhỏ ngay trước khi đòn đánh chạm tới. Phản công khi đối thủ mất thăng bằng.','Ready your buckler or targe before a hit. Follow up while the attacker is off balance.'],
  'Shred':['Trong dạng sói, dùng đòn đầu để lao tới mục tiêu ở xa. Nếu an toàn, đánh hết chuỗi để đòn cuối trúng hai lần.','Close the gap with the first wolf swipe. Finish the sequence when safe for a double hit.'],
  'Rend':['Hóa rồng và quét vuốt qua nhóm địch. Nếu có Power Charge, kỹ năng tiêu hao một điểm để tăng sát thương sét.','Sweep a pack with wyvern claws. An available Power Charge is spent for extra lightning damage.'],
  'Sigil of Power':['Đặt ấn ở vị trí bạn có thể đứng thi triển phép. Tiêu hao năng lượng trong vòng để tăng sức mạnh phép thuật cho người đứng trong đó.','Place the sigil where you can stand and cast. Spend mana inside it to strengthen the spell buff for those in the area.'],
  'Mace Strike':['Đứng gần mục tiêu và dùng đòn đánh thường của chùy.','Use the basic mace attack in melee range.'],
  'Crossbow Shot':['Nhắm vào mục tiêu và bắn một phát đạn thường bằng nỏ.','Aim and fire a standard crossbow bolt.']
 }
 function skillInfo88(name){
  const key=skillName47(name),pair=actions88[key]
  return skillMap[key]||(pair&&{vi:pair[0],en:pair[1]})
 }
 const notes102={
 "(Only for Longer Fights)": "Chỉ khi giao tranh kéo dài",
 "(Optional)": "Tùy chọn",
 "(Optional) Rampage through packs": "Tùy chọn dùng Rampage xuyên đàn quái",
 "1 - 2 Totems": "1–2 vật tổ",
 "1-15": "1–15",
 "16-35 Boss": "Boss cấp 16–35",
 "2 to 3 times": "2 đến 3 lần",
 "2x": "2 lần",
 "2x Brutality - 3x Deception - Fracturing": "Brutality 2 lần → Deception 3 lần → Fracturing",
 "2x Shockwave": "Shockwave 2 lần",
 "2x Totem": "2 vật tổ",
 "2x for single target": "2 lần cho một mục tiêu",
 "2x to regain rage": "2 lần để hồi Nộ",
 "3 Fury > Slam": "3 Fury → Slam",
 "35-55 Boss": "Boss cấp 35–55",
 "3x Slash & Twister": "Slash và Twister 3 lần",
 "3x for Rage": "3 lần để tích Nộ",
 "4x": "4 lần",
 "55> Boss": "Boss sau cấp 55",
 "A1: Basic Pre rake Rotation": "Hồi 1 · Trước khi có Rake",
 "A1: Cull Combo": "Hồi 1 · Chuỗi kết liễu",
 "A1: Early Frenzy": "Hồi 1 · Tích Frenzy sớm",
 "A2: Bossing": "Hồi 2 · Đánh boss",
 "AOE": "Diện rộng",
 "Act 1": "Hồi 1",
 "Act 1 - 2": "Hồi 1–2",
 "Act 1 - 2 Clearing": "Hồi 1–2 · Dọn quái",
 "Act 1 Bossing": "Hồi 1 · Đánh boss",
 "Act 1 Clear": "Hồi 1 · Dọn quái",
 "Act 1 Step 1 & 2": "Hồi 1 · Bước 1 và 2",
 "Act 1 Step 3": "Hồi 1 · Bước 3",
 "Act 2": "Hồi 2",
 "Act 2 & 3": "Hồi 2 và 3",
 "Act 2 Bosses": "Hồi 2 · Đánh boss",
 "Act 2 Bossing": "Hồi 2 · Đánh boss",
 "Act 2 Clear": "Hồi 2 · Dọn quái",
 "Act 2+": "Từ Hồi 2",
 "Act 3": "Hồi 3",
 "Act 3+ Bossing": "Từ Hồi 3 · Đánh boss",
 "Act 3+ Clearing": "Từ Hồi 3 · Dọn quái",
 "Act 4 - 6": "Hồi 4–6",
 "Act I": "Hồi 1",
 "Act1 Step 1 & 2": "Hồi 1 · Bước 1 và 2",
 "Advanced Single Target": "Đơn mục tiêu nâng cao",
 "AoE and Single target DMG": "Sát thương diện rộng và đơn mục tiêu",
 "Aoe Dmg": "Sát thương diện rộng",
 "Aoe dmg": "Sát thương diện rộng",
 "Apocalyptic Buffs": "Hiệu ứng cường hóa Apocalyptic",
 "Apply DoTs": "Áp sát thương theo thời gian",
 "Armour Break & Shock": "Phá giáp và gây sốc",
 "As the Boss Spawns": "Ngay khi boss xuất hiện",
 "BOSSING": "Đánh boss",
 "BOSSING: Final": "Đánh boss · Cuối",
 "Basic Clear": "Dọn quái cơ bản",
 "Basic Clearing": "Dọn quái cơ bản",
 "Basic Single Target": "Đơn mục tiêu cơ bản",
 "Before the Boss Spawns": "Trước khi boss xuất hiện",
 "Bells": "Chuông",
 "Bigger Packs": "Đàn quái lớn",
 "Boss": "Boss",
 "Bosses": "Boss",
 "Bosses/Rares": "Boss và quái hiếm",
 "Bosses/rares": "Boss và quái hiếm",
 "Bossing": "Đánh boss",
 "Bossing A3 Onwards": "Đánh boss từ Hồi 3",
 "Buff": "Cường hóa",
 "Buff on abysses and breaches": "Cường hóa tại Abyss và Breach",
 "Build Combo": "Tích combo",
 "Build Freeze": "Tích đóng băng",
 "CLEAR": "Dọn quái",
 "CLEARING": "Dọn quái",
 "Calamity for 25+ seconds": "Duy trì Calamity ít nhất 25 giây",
 "Cancel Animation": "Hủy động tác",
 "Cancel BS": "Hủy động tác Boneshatter",
 "Cast 3x in a row": "Thi triển liên tiếp 3 lần",
 "Cast Brutality at the start of the fight": "Dùng Brutality khi bắt đầu giao tranh",
 "Cast two Kelaris Brutality at the start of the fight": "Dùng Kelari’s Brutality hai lần lúc vào trận",
 "Charge": "Tích lực",
 "Charged Spears + Normal x2": "Giáo tích lực và 2 đòn thường",
 "Charged Staff": "Charged Staff",
 "Clear": "Dọn quái",
 "Clear Rampart/Arjuns": "Dọn quái với Rampart hoặc Arjun",
 "Clear Ratha's": "Dọn quái với Ratha",
 "Clearing": "Dọn quái",
 "Clearing Packs": "Dọn đàn quái",
 "Clearing djinn skills": "Kỹ năng Djinn dọn quái",
 "Cluster": "Cụm",
 "Combo → Charges": "Combo → Điểm tích lũy",
 "Command skill combo": "Chuỗi kỹ năng ra lệnh",
 "Consume Freeze": "Tiêu thụ đóng băng",
 "Consume Frenzy": "Tiêu thụ Frenzy",
 "Contagion": "Contagion",
 "Corpses": "Xác quái",
 "Cull": "Kết liễu",
 "Deal AoE and Single target dmg": "Gây sát thương diện rộng và đơn mục tiêu",
 "Debuff": "Làm suy yếu",
 "Debuff enemies with intimidation": "Gây Intimidate lên kẻ địch",
 "Debuffs": "Hiệu ứng bất lợi",
 "Defensive Skills": "Kỹ năng phòng thủ",
 "Defensive skill": "Kỹ năng phòng thủ",
 "Defensive skill & Parry debuff": "Kỹ năng phòng thủ và hiệu ứng Parry",
 "Defensive skills": "Kỹ năng phòng thủ",
 "Destroy Frost Walls": "Phá Frost Wall",
 "Disengage Frenzy": "Dùng Disengage để lấy Frenzy",
 "Djinns Bossing": "Djinn đánh boss",
 "Djinns Clearing": "Djinn dọn quái",
 "During Freeze": "Khi địch đang đóng băng",
 "ES recovery": "Hồi khiên năng lượng",
 "Early": "Đầu giai đoạn",
 "Early Act 1": "Đầu Hồi 1",
 "Early Clear": "Dọn quái đầu game",
 "Early Single Target": "Đơn mục tiêu đầu game",
 "Early Vaal Guard": "Vaal Guard đầu game",
 "Either or": "Chọn một trong hai",
 "Empowered Furious Slam": "Furious Slam được cường hóa",
 "Entangle for Critical Weakness": "Dùng Entangle gây Critical Weakness",
 "Essence Drain": "Essence Drain",
 "Explode": "Kích nổ",
 "Explosive Grenades": "Lựu đạn nổ",
 "Explosive Spam": "Liên tục kích nổ",
 "Falling Thunder": "Falling Thunder",
 "Ferocious Roar generates Rage, and when charged activates the Ancestors buff.": "Ferocious Roar tạo Nộ và kích hoạt cường hóa Ancestors khi đã tích đủ.",
 "Filler": "Dùng xen kẽ",
 "Finish off enemies": "Kết liễu kẻ địch",
 "Fire LA into Rods": "Bắn Lightning Arrow vào các cọc",
 "Fist of War if possible": "Dùng Fist of War nếu có thể",
 "Flash": "Chớp sáng",
 "Flash Grenade": "Lựu đạn choáng",
 "Freeze Boss": "Đóng băng boss",
 "Freeze Enemies": "Đóng băng kẻ địch",
 "Frost Bomb": "Frost Bomb",
 "Frost Wall": "Frost Wall",
 "Frostbolt": "Frostbolt",
 "Frostbolt Clearing": "Dọn quái bằng Frostbolt",
 "Frostbomb": "Frost Bomb",
 "Frozen Locus": "Frozen Locus",
 "Fury until Dead": "Dùng Fury đến khi địch chết",
 "Fury x3": "Fury 3 lần",
 "Generate Rage": "Tạo Nộ",
 "Get Buffs": "Nhận cường hóa",
 "Glacial Cascade": "Glacial Cascade",
 "Glacial Lance": "Glacial Lance",
 "Glory & Ancestors": "Glory và Ancestors",
 "Group of Enemies": "Nhóm địch",
 "Hammertime": "Dùng búa",
 "Hell Yeah": "Tung đòn",
 "Hit Locus": "Đánh vào Locus",
 "Infusions Generator": "Tạo Infusion",
 "Infusions Spender": "Tiêu Infusion",
 "Keep Buff Up": "Duy trì cường hóa",
 "Keep casting": "Tiếp tục thi triển",
 "Kelari's Brutality": "Kelari’s Brutality",
 "L22+ Clear": "Dọn quái từ cấp 22",
 "L22+ Single Target": "Đơn mục tiêu từ cấp 22",
 "Late": "Cuối giai đoạn",
 "Late & Min-Max": "Cuối game và tối ưu",
 "Late Clear": "Dọn quái cuối game",
 "Late Reavers & Vaal Guard": "Reavers và Vaal Guard cuối game",
 "Later Single Target": "Đơn mục tiêu về sau",
 "Leap on Boss or Mace Strike": "Nhảy vào boss hoặc dùng Mace Strike",
 "Level 14 Single Target": "Đơn mục tiêu cấp 14",
 "Main clearing skills": "Kỹ năng dọn quái chính",
 "Maintain": "Duy trì",
 "Mapping": "Chạy bản đồ",
 "Mark": "Đánh dấu",
 "Mark Until Stun, Then Remark": "Đánh dấu đến khi choáng rồi đánh dấu lại",
 "Maul / Fury of the Mountain for Rage": "Maul hoặc Fury of the Mountain để tích Nộ",
 "Maul x2 / Slam Repeat": "Maul 2 lần → Slam rồi lặp lại",
 "Max Wither": "Tích tối đa Wither",
 "Mid": "Giữa giai đoạn",
 "Mid Reavers & Vaal Guard": "Reavers và Vaal Guard giữa game",
 "Mid Wasps": "Wasps giữa game",
 "Min-Max": "Tối ưu chỉ số",
 "Minion setup": "Thiết lập lính triệu hồi",
 "More Raging Spirits": "Gọi thêm Raging Spirits",
 "More Spears": "Thêm giáo",
 "More raging spirits": "Gọi thêm Raging Spirits",
 "On Many Fissures / On Boss Stun": "Khi có nhiều khe nứt hoặc boss bị choáng",
 "On Primed": "Khi mục tiêu sắp choáng",
 "On Spawn": "Khi xuất hiện",
 "On Target": "Nhắm vào mục tiêu",
 "On cooldown": "Dùng ngay khi hồi xong",
 "On tanky rares": "Khi gặp quái hiếm trâu máu",
 "Once Every 1 Min": "Mỗi phút một lần",
 "POISONBURST UNTIL 100% PLAGUEBEARER": "Dùng Poisonburst đến khi Plague Bearer đạt 100%",
 "Parry smaller attacks": "Đỡ các đòn nhẹ bằng Parry",
 "Pew Pew Pew": "Bắn liên tục",
 "Place Mortar": "Đặt Mortar",
 "Pop Spikes": "Kích nổ gai",
 "Pounce": "Pounce",
 "Pounce on Rares": "Dùng Pounce lên quái hiếm",
 "Pounce to Mark": "Dùng Pounce để đánh dấu",
 "Power Charges": "Điểm Power Charge",
 "Pre-Cast": "Thi triển trước",
 "Pre-Stack & Maintain": "Tích trước và duy trì",
 "Pre-buff before boss fight": "Cường hóa trước trận boss",
 "Pre-cast": "Thi triển trước",
 "Pre-cast before fight": "Thi triển trước giao tranh",
 "Pre-cast before fight & Keep up at all times": "Thi triển trước và duy trì suốt trận",
 "Pre-cast before fight starts": "Thi triển trước khi vào trận",
 "Pre-emptive": "Chủ động dùng trước",
 "Pre-stack": "Tích trước",
 "Pre-use": "Dùng trước",
 "Preplace": "Đặt sẵn",
 "Preplace to lower Res and Shock": "Đặt sẵn để giảm kháng và gây sốc",
 "Prime": "Đưa địch đến ngưỡng kích hoạt",
 "Proc Bhatair's every second Calamity Cast": "Kích hoạt Bhatair sau mỗi hai lần dùng Calamity",
 "Quarterstaff": "Côn",
 "Quick Single Target": "Đơn mục tiêu nhanh",
 "Quickly Stack Rods": "Nhanh chóng đặt nhiều cọc",
 "Raging Spirits": "Raging Spirits",
 "Rake": "Rake",
 "Rake Spam": "Dùng Rake liên tục",
 "Rake for Big Bleed": "Dùng Rake gây chảy máu mạnh",
 "Rampage on tanky mobs": "Dùng Rampage lên quái nhiều máu",
 "Rampage!": "Rampage",
 "Rare Monster Packs": "Đàn quái hiếm",
 "Rares": "Quái hiếm",
 "Rares & Bosses": "Quái hiếm và boss",
 "Reapply Bleed after 4s": "Gây lại chảy máu sau 4 giây",
 "Refresh": "Làm mới",
 "Reload": "Nạp đạn",
 "Repeat": "Lặp lại",
 "Repeat Until Stunned": "Lặp đến khi choáng",
 "Repeatedly": "Dùng liên tiếp",
 "Rest of Map": "Phần còn lại của bản đồ",
 "Roll To Spawn": "Lăn để triệu hồi",
 "Roll to Spawn": "Lăn để triệu hồi",
 "Run around Boss": "Chạy quanh boss",
 "Ruzhan attack": "Đòn đánh của Ruzhan",
 "SINGLE TARGET": "Đơn mục tiêu",
 "Shater Frozen Enemies": "Phá tan địch bị đóng băng",
 "Shock": "Gây sốc",
 "Shoot Frozen Mob": "Bắn quái đóng băng",
 "Shoot Gun": "Bắn súng",
 "Shoot More Gun": "Tiếp tục bắn",
 "Shoot until Frozen": "Bắn đến khi đóng băng",
 "Single Target": "Đơn mục tiêu",
 "Single Target Forge Hammer": "Đơn mục tiêu với Forge Hammer",
 "Single Target Late": "Đơn mục tiêu cuối game",
 "Single Target Perfect Strike": "Đơn mục tiêu với Perfect Strike",
 "Single Target Very Early": "Đơn mục tiêu đầu game",
 "Single TargetFrostbolt Single target": "Đơn mục tiêu với Frostbolt",
 "Skill Rotation": "Chuỗi kỹ năng",
 "Skills to cast during fight": "Kỹ năng dùng trong giao tranh",
 "Slam": "Đập mạnh",
 "Spam": "Dùng liên tục",
 "Spam LA into LR/TS": "Bắn liên tục Lightning Arrow vào LR/TS",
 "Spam cast for Raging Spirits": "Thi triển liên tục để gọi Raging Spirits",
 "Spam cast to summon Raging Spirits": "Thi triển liên tục để triệu hồi Raging Spirits",
 "Spawn Mirage Archer": "Triệu hồi Mirage Archer",
 "Spear Twister": "Spear Twister",
 "Spearfield Spam": "Dùng Spearfield liên tục",
 "Spears": "Giáo",
 "Spend": "Tiêu điểm",
 "Spend Infusions": "Tiêu Infusion",
 "Stack 20": "Tích 20 cộng dồn",
 "Stack Max Rods": "Đặt tối đa số cọc",
 "Start of Map": "Khi vào bản đồ",
 "Storm Wave": "Storm Wave",
 "Stun": "Gây choáng",
 "Supplement": "Hỗ trợ thêm",
 "Supplement for Difficult Packs or Rares": "Dùng thêm cho nhóm khó hoặc quái hiếm",
 "Supplemental Clear": "Hỗ trợ dọn quái",
 "Tempest Bell": "Tempest Bell",
 "To Stun": "Để gây choáng",
 "Totem": "Vật tổ",
 "Trigger Hammer": "Kích hoạt búa",
 "USE ACTIVE AT 100%": "Dùng kỹ năng chủ động khi đạt 100%",
 "Until 30 Rage": "Đến khi có 30 Nộ",
 "Until Primed": "Đến khi sắp choáng",
 "Use": "Sử dụng",
 "Use Blood of the Warrior": "Dùng Blood of the Warrior",
 "Use GS to Spawn": "Dùng GS để triệu hồi",
 "Use Only on Frozen Boss": "Chỉ dùng khi boss đóng băng",
 "Use any of these if needed": "Chọn kỹ năng cần thiết",
 "Use for mobility": "Dùng để di chuyển",
 "Use on cooldown": "Dùng ngay khi hồi xong",
 "Use on cooldown to give minions onslaught": "Dùng khi hồi xong để cấp Onslaught cho lính",
 "Use on larger packs": "Dùng với đàn lớn",
 "Use until Boss is frozen": "Dùng đến khi boss đóng băng",
 "Use when charged up together for bosses, or alternating for clearing.": "Đánh boss thì tích đủ rồi dùng cùng lúc. Dọn quái thì dùng luân phiên.",
 "Volcano & Flamewall": "Volcano và Flame Wall",
 "WILD PROTECTOR & MINIONS": "Wild Protector và lính triệu hồi",
 "Walking Calamity": "Walking Calamity",
 "When Off CD": "Khi hồi xong",
 "Whenever Perfect Strike is unsafe": "Khi không an toàn để dùng Perfect Strike",
 "Whenever Possible (Always on Stun)": "Dùng bất cứ khi nào có thể, luôn dùng khi địch choáng",
 "Whispering Ice Thunderstorm Swap Bossing": "Đánh boss bằng cách đổi giữa Whispering Ice và Thunderstorm",
 "You won't believe this": "Bất ngờ đấy",
 "repeat": "Lặp lại",
 "x2": "2 lần",
 "x3": "3 lần",
 "x4": "4 lần"
}
 function rotations102(panel,p,active){
  const entries=p?.rotations
  if(!entries?.length)return
  const section=box('rotations102'),bar=box('stages44'),content=box('steps102')
  const translate=s=>t(notes102[s]||s,s)
  const portraits={'Kelari / Sand Explode Teleport':'Kelari, the Tainted Sands','Navira / Ground Burst':'Navira, the Last Mirage','Ruzhan / Flame Runes':'Ruzhan, the Blazing Sword'}
  const render=index=>{
   content.replaceChildren()
   Array.from(bar.children).forEach((b,i)=>b.setAttribute('aria-pressed',String(index===i)))
   entries[index][1].forEach(([note,skills],i)=>{
    const item=box('cast102',el('strong',t('Bước ','Step ')+(i+1)))
    const row=box('combo88')
    for(const skill of skills){
     const roll=skill==='Dodge Roll'
     const name=roll?t('Lăn né','Dodge Roll'):skill
     const chip=box('chip88',roll?el('span','↻','roll102'):icon(portraits[skill]||skill),el('b',name))
     if(portraits[skill])chip.append(el('small',t('Ảnh Djinn','Djinn portrait')))
     if(!roll&&!active.has(skill))chip.append(el('small',t('Ngoài nhóm chính đang xem','Outside current main groups')))
     row.append(chip)
    }
    item.append(row)
    if(note)item.append(lang(notes102[note]||note,note))
    content.append(item)
   })
  }
  entries.forEach(([title],i)=>bar.append(btn(translate(title),()=>render(i))))
  section.append(el('strong',t('Chuỗi kỹ năng của tác giả','Author skill rotations')+' · Maxroll · '+phaseName(p.name)),bar,el('small',t('Chuỗi áp dụng cho hồ sơ này. Đối chiếu mốc cấp độ và kỹ năng từ trang bị. Các biểu tượng cùng bước được tác giả xếp chung.','These rotations belong to this profile. Check level requirements and skills granted by equipment. Icons in one step follow the author’s grouping.')),content)
  render(0)
  panel.append(section)
 }
 const tactics104={
 "charged-slash-eviscerate-knight-build-guide": [
  "Bloodied Blade,Charged Slash",
  "Dùng Bloodied Blade để vào Ready Stance rồi tung ngay Charged Slash giữa nhóm quái. Đạn sét sẽ nảy giữa các mục tiêu.",
  "Enter Ready Stance with Bloodied Blade, then fire Charged Slash in a pack so the lightning projectiles can chain."
 ],
 "cyclone-invoker-build-guide": [
  "Cyclone,Elemental Expression,Blood Rage",
  "Khi đã có Hinekora’s Sight, xoay Cyclone xuyên nhóm quái để kích hoạt Elemental Expression. Giữ đường xoay sát mục tiêu còn sống.",
  "With Hinekora’s Sight equipped, spin through packs with Cyclone to trigger Elemental Expression. Keep your path close to survivors."
 ],
 "earthquake-titan-twink-leveling-guide": [
  "Earthquake",
  "Đặt Earthquake ở nơi quái tụ đông. Tận dụng vùng chấn động rộng để vừa dọn đường vừa di chuyển qua các khu vực cốt truyện.",
  "Place Earthquake under clustered enemies. Use the wide impact area to clear a path as you move through the campaign."
 ],
 "earthshatter-titan-build-guide": [
  "Earthshatter,Sunder",
  "Đánh Earthshatter quanh cùng mục tiêu để các vùng dư chấn chồng lên nhau. Xen kẽ Sunder để phá giáp.",
  "Aim successive Earthshatter spikes around one target for overlapping aftershocks. Weave in Sunder to break armour."
 ],
 "eclipse-blade-of-night-assassin": [
  "Eclipse,Blade of Night,Shadow Assault",
  "Tích Bóng tối để kéo dài thời gian duy trì Eclipse. Dùng Blade of Night khi dọn quái và chuyển sang Shadow Assault khi đánh trùm.",
  "Build Darkness to sustain Eclipse. Clear with Blade of Night and switch to Shadow Assault against bosses."
 ],
 "eviscerate-master-at-arms-build-guide": [
  "Engage,Eviscerate",
  "Cầm Greentusk ở tay chính, dùng Engage để lấy điểm Frenzy. Dùng Eviscerate tiêu điểm để lướt chém, rồi quay lại Engage khi hết điểm.",
  "Equip Greentusk in the main hand and gain Frenzy charges with Engage. Spend them on Eviscerate and repeat Engage when empty."
 ],
 "freezing-trap-infiltrator": [
  "Shroud,Freezing Trap",
  "Lướt tới mép nhóm quái bằng Shroud, rải Freezing Trap trên đường chúng tiến tới rồi lướt ra khỏi tầm đánh.",
  "Use Shroud to reach the edge of a pack, scatter Freezing Traps in its path and dash back out of reach."
 ],
 "ice-shot-acolyte-of-chayula-build-guide": [
  "Ice Shot,Snipe",
  "Khi lên cấp, bắn Ice Shot vào nhóm quái. Khi mục tiêu khỏe bị đóng băng, tận dụng thời gian đó để ngắm Snipe.",
  "While levelling, use Ice Shot on packs. Aim Snipe during the freeze window on tougher targets."
 ],
 "lundaras-manastacker-infernalist": [
  "Tornado,Demon Form,Archmage",
  "Khi có Lundara’s Gale, dùng Tornado tạo thêm lốc nhỏ và di chuyển trong Demon Form. Chú ý năng lượng vì build dùng nguồn này cho cả sát thương lẫn phòng thủ.",
  "With Lundara’s Gale, cast Tornado for extra twisters and reposition in Demon Form. Watch mana because this setup uses it for both damage and defence."
 ],
 "rain-of-arrows-master-at-arms": [
  "Rain of Arrows,Herald of Blood",
  "Đặt Rain of Arrows trên đường quái di chuyển để giữ chúng trong vùng tên. Herald of Blood giúp dọn nhóm đông. Theo dõi máu khi dùng Blood Price.",
  "Lead packs with Rain of Arrows to keep them in the impact zone. Herald of Blood helps clear dense groups. Watch life when using Blood Price."
 ],
 "sandstorm-knight-build-guide": [
  "Sandblast,Summon Squire",
  "Dùng Summon Squire và trang bị Doryani’s Prototype cho tùy tùng theo cấu hình tác giả. Di chuyển sát nhóm quái để vùng Sandblast đi qua chúng.",
  "Give the summoned squire Doryani’s Prototype in the author’s setup. Move close to enemies so the travelling Sandblast storm passes over them."
 ],
 "shrapnel-and-dart-trap-infiltrator-build-guide": [
  "Shrapnel Trap,Dart Traps",
  "Dùng Dart Traps với Target: Maligaro’s Workshop để gây độc. Đặt Shrapnel Trap tại cùng vị trí để tận dụng sát thương hỗn mang cộng thêm cho Impale.",
  "Use Dart Traps with Target: Maligaro’s Workshop to poison enemies. Place Shrapnel Trap in the same area to benefit from added chaos damage on Impales."
 ],
 "spellcaster-twink-leveling-build-guide": [
  "Firebolt,Ember Fusillade,Spirits of Solerai",
  "Khi dùng The Dusk Vigil, lấy Firebolt để dọn đường và Ember Fusillade để dồn sát thương lên trùm. Để Spirits of Solerai xử lý quái sót.",
  "With The Dusk Vigil, rely on Firebolt for packs and Ember Fusillade for boss damage. Spirits of Solerai finish stragglers."
 ],
 "the-dagger-shadow-leveling-guide": [
  "Shroud,Viper Strike,Blade of Night",
  "Dùng Shroud tiếp cận trong trạng thái ẩn thân rồi chọn Viper Strike hoặc Blade of Night để tấn công. Dùng lại Shroud để đổi vị trí.",
  "Approach in stealth with Shroud, then strike with Viper Strike or Blade of Night. Use Shroud again to reposition."
 ],
 "thorns-ritualist": [
  "Thorns",
  "Build phản sát thương khi bị đánh. Ưu tiên giữ khả năng sống sót khi tiếp cận nhóm quái. Cơ chế này không đòi hỏi chuỗi bấm kỹ năng cố định.",
  "Thorns retaliates when you are hit. Prioritize surviving incoming hits as you approach a pack. This mechanic needs no fixed button sequence."
 ]
}
 function rotation86(body,x,p,web,groups,variant){
  const name=p?.step?.name||web?.name||p?.name||variant?.label
  const active=new Set(groups.map(g=>g[0]))
  const has=(...names)=>names.every(n=>active.has(n))
  const panel=box('rotation86')
  const head=el('h3',variant?.unverified?(web?.unassigned?t('Cách dùng ngọc tham khảo · chưa gắn mốc','Gem reference gameplay · stage unassigned'):t('Tổng quan bài hướng dẫn · chưa xác minh mốc','Guide overview · stage unverified')):t('Tổng quan · Cách dùng kỹ năng','Overview · Using your skills')+(name?' · '+phaseName(name):''))
  body.append(head,panel)
  rotations102(panel,p,active)
  const tactic=x.planner&&!p?.rotations?.length&&tactics104[x.url.split('?')[0].split('/').pop()]
  if(tactic){
   const [keys,vi,en]=tactic
   const card=box('tip103 tactic104',el('b',t('Cách chơi chính · Tóm tắt từ Maxroll','Core gameplay · Maxroll summary')),lang(vi,en))
   const matches=keys.split(',').filter(k=>active.has(k))
   if(matches.length){
    const icons=box('combo88')
    for(const k of matches)icons.append(box('chip88',icon(k),el('span',k)))
    card.append(icons)
   }
   card.append(el('small',t('Hướng dẫn chung cho build. Xem danh sách bên dưới để biết kỹ năng đã có tại mốc này.','Build-wide advice. Check the list below for skills available at this stage.')))
   panel.append(card)
  }
  if(active.size){
   const strip=box('combo88 shortcuts97')
   for(const skill of active){
    const chip=btn('',()=>{const card=panel.querySelectorAll('.skill88')[Array.from(active).indexOf(skill)];card?.focus();card?.scrollIntoView({block:'center'})},'chip88')
    chip.append(icon(skill),el('span',skill.replace(': {0}','')))
    strip.append(chip)
   }
   panel.append(el('strong',t('Chọn kỹ năng để xem công dụng','Select a skill to see its effect')),strip)
  }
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
  const slug=x.url.split('/').pop()
  if(slug==='ruetoo-whirling-assault-squire-knight'){
   if(has('Summon Squire','Holyflame Link'))step(setup,'Summon Squire → Holyflame Link','Đầu bản đồ, gọi Squire và nối Holyflame Link với lính. Di chuyển cùng lính để nó đánh bằng Whirling Assault nếu đã gắn kỹ năng này cho Squire.','Summon your Squire and link it with Holyflame Link at map entry. Move with the Squire while it attacks using Whirling Assault if socketed.')
   if(has('Engage','Freezing Mark'))step(boss,'Engage → Freezing Mark','Với hai Greentusk ở bộ 1, dùng Engage để đặt hiệu ứng Parried lên mục tiêu mạnh. Gán Freezing Mark cho bộ 2 và dùng ngay sau đó để trở về bộ chính.','With two Greentusks in set one, use Engage to apply Parried to a tough target. Assign Freezing Mark to set two and cast it next to switch back.')
  }
  if(slug==='deadrabbit-doom-toads-bloodmage'){
   if(has('Elemental Weakness'))step(trigger,'Elemental Weakness','Khi đã gắn Doedre’s Undoing và Imminent Doom, liên tục đặt Elemental Weakness lên cụm địch. Lời nguyền kích hoạt cả hai hiệu ứng sát thương. Theo dõi máu vì Blood Mage dùng máu để thi triển.','With Doedre’s Undoing and Imminent Doom linked, repeatedly curse clustered enemies with Elemental Weakness to trigger both damage effects. Watch your life as Blood Mage spends it to cast.')
   if(has('Mana Remnants','Archmage'))step(setup,'Mana Remnants → Archmage','Dành 30 Spirit cho Mana Remnants và 90 cho Archmage trước khi tính giảm chi phí duy trì. Nhặt tàn dư để hồi năng lượng cho lớp phòng thủ Mind Over Matter.','Budget 30 Spirit for Mana Remnants and 90 for Archmage before reservation modifiers. Collect remnants to replenish the mana used by Mind Over Matter.')
  }
  if(slug==='whirling-blades-assassin-endgame-build'&&has('Whirling Blades','Remnants of Kalguur','Explosive Transmutation','Eclipse')){
   step(clear,'Whirling Blades → Remnants of Kalguur → Explosive Transmutation','Lướt qua đàn quái để hạ hoặc bất động chúng. Di chuyển qua tàn dư Runic Ward rơi ra để kích nổ tự động. Hai hiệu ứng sau không cần bấm mỗi lần.','Dash through packs to kill or immobilise enemies. Move over dropped Runic Ward remnants to trigger explosions automatically. The last two effects require no repeated casts.')
   step(trigger,'Eclipse','Với dao có dòng kích hoạt Engulf in Darkness khi kỹ năng Chaos đánh trúng, nhặt tiếp tàn dư Darkness để duy trì Eclipse. Ưu tiên đường lướt đi qua tàn dư.','With a dagger that triggers Engulf in Darkness on Chaos skill hits, keep collecting Darkness remnants to sustain Eclipse. Route each dash through nearby drops.')
  }
  if(slug==='screamhearts-shadow-daggers-build-guide'&&has('Whirling Blades','Viper Strike'))step(boss,'Whirling Blades → Viper Strike','Lướt qua mục tiêu mạnh nhiều lần bằng Whirling Blades để tích Impale. Sau đó dùng Viper Strike rút các cộng dồn cùng lúc, dồn sát thương vào đòn gây độc.','Pass through a tough target repeatedly with Whirling Blades to stack Impales. Use Viper Strike to extract the stacks together for a stronger poison hit.')
  if(slug==='fgkorbyn21-eviscerate-duelist'&&has('Engage','Eviscerate')){
   step(boss,has('Whispers of the Damned')?'Engage → Whispers of the Damned → Eviscerate':'Engage → Eviscerate','Nếu dùng Greentusk ở bộ 3, giới hạn Engage ở bộ đó. Nhắm vào địch và dùng Engage lấy Frenzy Charge, sau đó tung Eviscerate. Nếu có Whispers of the Damned, bật ngay trước đòn kết thúc.','With Greentusk in set three, restrict Engage to that set. Target an enemy with Engage to gain Frenzy Charges, then spend them on Eviscerate. If available, activate Whispers of the Damned just before the finisher.')
   if(has('Tear Through Reality'))step(t('Di chuyển','Movement'),'Tear Through Reality','Sau khi dọn xong, nhảy sang nhóm tiếp theo bằng kỹ năng từ Benevolence.','After clearing a pack, use the movement skill granted by Benevolence to jump to the next one.')
  }
  if(slug==='edc-blackflame-infernalist-league-starter-to-endgame'){
   if(has('Essence Drain','Orb of Storms','Ember Fusillade'))step(boss,'Essence Drain → Orb of Storms → Ember Fusillade'+(has('Living Bomb')?' → Living Bomb':''),'Đặt hiệu ứng sát thương theo thời gian, thả cầu tại vị trí boss rồi bắn Ember Fusillade. Khi đã có Living Bomb, dùng ở cuối chuỗi trước khi lặp lại.','Apply the damage over time effect, drop the orb on the boss, then fire Ember Fusillade. Once Living Bomb is available, add it at the end before repeating.')
   if(has('Dark Effigy','Contagion','Essence Drain'))step(trigger,'Dark Effigy','Đặt vật tổ cạnh nhóm đã trúng Contagion và Essence Drain để nó bắn vào các mục tiêu chịu sát thương hỗn mang theo thời gian.','Place the effigy near enemies affected by Contagion and Essence Drain so it can target foes taking chaos damage over time.')
  }
  if(slug==='cyclone-duelist-build-leveling-starter'){
   if(has('Bloodied Blade','Charged Slash'))step(clear,'Bloodied Blade → Charged Slash','Mở giao tranh bằng Bloodied Blade rồi dùng Charged Slash xuyên qua đội hình địch. Tiếp tục dùng bộ này nếu chưa có trang bị cho Cyclone.','Open with Bloodied Blade and direct Charged Slash through the pack. Keep this setup until your Cyclone gear is ready.')
   if(has('Cyclone','Herald of Blood'))step(clear,'Herald of Blood → Cyclone','Bật Herald of Blood. Nếu giày chưa có Bat Idol, dùng Sevira’s Devotion thay Brutality II cho Herald. Xoáy qua vũng máu do quái phát nổ để nhận Blood Stance.','Enable Herald of Blood. Without Bat Idol in your boots, link Sevira’s Devotion instead of Brutality II to the Herald. Spin through blood pools from exploding enemies to gain Blood Stance.')
   if(has('Blade Conduit','Cyclone'))step(boss,'Blade Conduit → Cyclone','Tạo vùng đất gây sốc dưới chân boss rồi dùng Cyclone trong vùng đó.','Lay shocked ground under the boss and follow with Cyclone inside it.')
  }
  if(x.url.endsWith('/gloomswarm-ritualist')&&has("Queen's Procession")){
   step(setup,'Ritual Sacrifice',"Chỉ dùng ở cuối game. Hoàn tất chuỗi nhiệm vụ Ritual và hạ Bodach bản nhiệm vụ. Lấy Mysterious Rites trên cây Atlas Ritual, dùng Ritual Tablet để tìm Queen’s Ritual. Hạ Queen of the Mists ở bàn tế rồi dùng Ritual Sacrifice lên xác để mở Devotion to the King.","Endgame only. Finish the Ritual quest chain and defeat quest Bodach. Allocate Mysterious Rites on the Ritual Atlas tree and run maps with Ritual Tablets until a Queen’s Ritual appears. Kill the Queen of the Mists at the altar and cast Ritual Sacrifice on her corpse to unlock Devotion to the King.")
   step(clear,"Queen's Procession","Lấy Devotion to the King rồi giữ Sprint chạy sát đàn quái. Queen’s Procession tự đánh liên tục trong vùng quanh bạn. Khi đang chạy, đòn đánh của quái không ngắt Sprint và không gây choáng nặng.","Allocate Devotion to the King and sprint close to packs. Queen’s Procession repeatedly hits nearby targets. During Sprint, monster hits cannot interrupt your run or inflict Heavy Stun.")
   if(has("Siren's Scales"))step(t('Chống tự gây choáng','Stun prevention'),"Siren's Scales","Queen’s Procession cũng đánh trúng chính bạn. Kết hợp giáp với Siren’s Scales từ Nightscale để giảm sát thương tự nhận. Nếu thanh choáng vẫn tăng, ngừng chạy đủ 4 giây để thanh này có thể về lại mức ban đầu.","Queen’s Procession also hits you. Combine Armour with Nightscale’s Siren’s Scales to mitigate those hits. If stun still builds up, stop sprinting for four seconds to allow it to clear.")
   if(has('Rend'))step(t('Tăng sát thương sét','Lightning buff'),"Queen's Procession → Rend","Đeo Fellflight và chạy để tích Power Charge. Dùng Rend ở bộ vũ khí thứ hai để tiêu điểm và nhận thêm sát thương sét. Arvil’s Wheel giúp kéo dài hiệu ứng này.","Sprint with Fellflight equipped to build Power Charges. Spend them with Rend on weapon set two for extra lightning damage. Arvil’s Wheel extends the buff.")
  }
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
    card.tabIndex=-1
    card.style.scrollMarginTop='150px'
    const linked=groups.filter(g=>g[0]===skill&&g.length>1)
    if(ongoing.includes(skill))card.append(el('small',t('Duy trì · Kiểm tra Spirit','Persistent · Check Spirit')))
    if(data?.vi&&data?.en)card.append(lang(data.vi,data.en))
    else card.append(el('small',t('Chưa có mô tả đã xác minh cho kỹ năng này.','Verified skill description unavailable.')))
    for(const g of linked){
     const details=el('details')
     details.append(el('summary',t('Ngọc gắn kèm','Linked gems')+' · '+(g.length-1)))
     for(const gem of g.slice(1).map(support113)){
      details.append(box('chip88',icon(gem),el('b',gem)))
      const info=skillInfo88(gem),pair=effects31[gem]
      if(pair)details.append(lang(...pair))
      else if(info?.vi&&info?.en)details.append(lang(info.vi,info.en))
     }
     card.append(details)
    }
    list.append(card)
   }
   panel.append(el('strong',t('Công dụng từng kỹ năng','What each skill does')),list)
  }
  const equipped=new Set(groups.flat())
  const mentions=[...new Set(x.facts?.overview||[])].filter(n=>!equipped.has(n))
  if(mentions.length){
   const refs=el('details')
   refs.append(el('summary',t('Tác giả còn nhắc đến','Also mentioned by the author')+' · '+mentions.length),el('p',t('Các mục này có thể thuộc mốc khác của bài gốc.','These references may belong to another stage of the guide.'),'sub'))
   const cards=box('skills88')
   for(const n of mentions){
    const data=skillInfo88(n),pair=effects31[n],header=box('chip88',el('b',n))
    const glyph=icon(n)
    if(glyph.style.backgroundImage)header.prepend(glyph)
    else gearPic43(header,n)
    const entry=box('reference97',header)
    if(pair)entry.append(lang(...pair))
    else if(data?.vi&&data?.en)entry.append(lang(data.vi,data.en))
    cards.append(entry)
   }
   refs.append(cards)
   panel.append(refs)
  }
  if(!rows.length&&!stage&&!p?.rotations?.length)panel.append(el('small',t('Chưa xác minh thứ tự dùng kỹ năng riêng cho mốc này.','No verified rotation for this stage yet.')))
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
   g.slice(1).map(support113).forEach((name,j)=>summary.append(append(el('span',null,'support43'),icon(name),el('span',name+(range56(ranges?.[j+1])?' · '+range56(ranges[j+1]):'')+(levels?.[j+1]?' · Lv '+levels[j+1]:'')+(quality?.[j+1]?' · '+quality[j+1]+'%':'')))))
   links.append(summary)
   for(const raw of g.slice(1)){
    const name=support113(raw),previous=legacy113[raw]?.[1]
    const active=skillMap[name],effect=effects31[name]
    const kind=name==='Hypothermia'?t('Kỹ năng gắn kèm','Linked skill'):effect?t('Ngọc hỗ trợ','Support gem'):active?t('Kỹ năng gắn kèm','Linked skill'):t('Ngọc gắn kèm','Linked gem')
    const row=box('linked31',icon(name),el('small',kind),el('b',name))
    if(oldArt114[name])row.append(el('small',t('Hiệu ứng bản cũ · Ảnh cùng mã ở bản mới','Legacy effect · Current icon for the same ID')+' · '+oldArt114[name]))
    if(previous)row.append(el('small',t('Tên cũ','Former name')+' · '+previous+' · '+t('Hiệu ứng và giá theo tên hiện tại','Effect and price use the current name')))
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
   head.append(el('small',t(canonicalGearSlot146(slot),names[canonicalGearSlot146(slot)]||(weaponGroup158(slot)===3?(slot==='Offhand3'?'Set 3 off hand':'Set 3 main hand'):slot))),el('b',name),el('small',(item.rarity||'')+' · iLvl '+(item.ilvl||'—')+' · '+t('Chất lượng','Quality')+' '+(item.quality==null?'—':item.quality+'%')))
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
   craft109(card,item.base,[],item)
   grid.append(card)
  }
  return grid
 }

 function maxPhase46(x,i,choice47){
  const p=x.phases[i],state=choice47||selections46.get(x.url+'#'+i)||{}
  const setIndex158=loadoutIndex158(p,state),tree=p.trees[state.trees||0],step=p.steps[state.steps||0],set=p.sets[setIndex158]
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
  return {...p,...tree,...step,name:p.name,details,gear,items,step,set,tree,setIndex158,phaseIndex158:i}
 }
 function maxOptions46(body,x){
  const i=selectedPhase.get(x.url)??0,p=x.phases[i],key=x.url+'#'+i
  const state=selections46.get(key)||{}
  const panel=box('choices46')
  if(p.steps.length>1){
   const steps=box('stages44 steps47')
   const normal=name=>name.trim().toLowerCase().replace(/\s+/g,' ')
   optionRefs128(p.steps).forEach(([j,v])=>{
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
   const options=optionRefs128(p[field]).map(([j,v])=>[String(j),(j+1)+' · '+phaseName(v.name||p.name)])
   if(field==='steps'||field==='sets')continue
   const tabs=tabs78(label,options,String(state[field]||0),v=>{
    state[field]=+v;selections46.set(key,state);paintDetails()
    root.querySelector('[data-tabs="'+field+'"]')?.scrollIntoView({block:'nearest'})
   },field)
   panel.append(box('pick78',el('strong',label),tabs))
  }
  body.append(panel,el('small',t('Nút giai đoạn đổi ngọc và chọn đồ, cây trùng tên nếu có. Bạn có thể chỉnh riêng từng mục.','Stage buttons match gear and trees by exact name. Adjust each selection independently.')),link(x.planner,'Maxroll Planner'))
 }

 function defaultPhase51(x){return Math.max(0,x.phases?.findIndex(hasPoints51)??0)}
 function stage(x){
  if(x.planner)return maxPhase46(x,selectedPhase.get(x.url)??0);
  if(!x.phases?.length)return;
  let value=selectedPhase.get(x.url)
  if(typeof value==='string'&&(value.startsWith('listed:')||value.startsWith('act:'))){
   const name=value.slice(value.indexOf(':')+1),i=x.phases.findIndex(p=>p.name===name);if(i>=0){value=i;selectedPhase.set(x.url,i);view44.delete(x.url)}
  }else if(value===undefined&&typeof view44.get(x.url)==='number'){
   const name=x.variants?.[view44.get(x.url)],i=x.phases.findIndex(p=>p.name===name);if(i>=0){value=i;selectedPhase.set(x.url,i);view44.delete(x.url)}
  }
  return x.phases[Number(value??defaultPhase51(x))]
 }
 function steps48(x){
  return phaseRefs128(x).flatMap(([i,profile])=>optionRefs128(profile.steps).map(([j,v])=>{
   const snapshot=selections46.get(x.url+'#'+i)||{}
   const active=(selectedPhase.get(x.url)??0)===i&&(snapshot.steps||0)===j
   const pick={steps:j},missing=[]
   for(const k of ['sets','trees']){
    const opts=profile[k]
    const matches=opts.map((o,n)=>o.name&&o.name.trim().toLowerCase()===v.name.trim().toLowerCase()?n:-1).filter(n=>n>=0)
    if(active)pick[k]=k==='sets'?loadoutIndex158(profile,snapshot):snapshot[k]||0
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
  if(readerShared())return;
  const overview=preview?.overview===true;const chosen=overview?null:stage(x)
  const sample=preview?.suggestion
  const web=preview?.web,webRef=!!web?.unassigned
  const sourceOrder=phaseRefs128(x)
  const arr=overview?[{name:t('Ngọc tổng quan · chưa xác minh mốc','Overview gems · stage unverified'),groups:x.skills||[]}]:preview?.steps48?steps48(x):x.planner?sourceOrder.map(([i])=>maxPhase46(x,i)):webRef?[web]:web?orderGemStages127(Object.entries(x.webStages).filter(([,v])=>!v.unassigned)).map(([,v])=>v):sample?paths44.map((_,i)=>({name:'Atlas · '+t('Hồi ','Act ')+(i+1),groups:[],nodes:paths44.slice(0,i+1).flat()})):chosen?sourceOrder.map(([,a])=>a):[{name:t('Ngọc tổng quan · chưa xác minh mốc','Overview gems · stage unverified'),groups:x.skills||[]}];
  const phases=arr.map(a=>{
   const groups=a.groups.map(g=>g.map(support113).join(' + '))
   const note=[(x.provider||'Mobalytics')+' · '+x.author+' · '+(chosen?x.exported:x.date),x.title,x.url,
    overview?t('Ngọc tổng quan của build, chưa xác minh theo mốc. Cấp 1 chỉ là mặc định chỉnh sửa. Không có trang bị hoặc passive được xác minh.','Guide-level overview gems, not verified for any stage. Level 1 is an editor default. No verified equipment or passives.'):web?[a.url,webRef?t('Bảng ngọc tham khảo đã lưu nhưng chưa khớp mốc của tác giả; không nhập cây và trang bị.','Saved gem reference; not matched to an author variant. Gear and tree excluded.'):'',...a.groups.map((g,i)=>g[0]+(a.levels?.[i]?' · '+a.levels[i]:'')+(a.weapons?.[i]?' · Set '+a.weapons[i]:''))].join('\n'):sample?t('Cây mẫu Atlas, không phải cây tác giả. Không tự ghép bảng ngọc hoặc trang bị vào mốc mẫu.','Atlas example tree, not author allocation. No gems or gear inferred for sample stages.'):chosen?t('Dữ liệu từ tệp xuất, kiểm tra giới hạn cấp và lựa chọn trang bị.','Export snapshot. Verify level ranges and gear options.'):t('Ngọc tổng quan của build, chưa xác minh theo mốc. Chưa nhập trang bị và cây passive.','Guide-level gem references, not verified by stage. Gear and passives missing.'),
    ...(x.planner&&!overview?[x.planner,t('Bộ đồ','Gear')+' · '+(a.set?.name||'—'),t('Cây','Tree')+' · '+(a.tree?.name||'—'),...a.groups.map((g,j)=>g.map((name,k)=>support113(name)+' '+(a.levels[j]?.[k]||'')+(a.quality[j]?.[k]?' / '+a.quality[j][k]+'%':'')).join(' + '))]:[]),
    ...(x.sourceImport133?.kind==='public-moba-planner-file'?[t('Bản xuất planner Mobalytics đúng biến thể: dữ kiện có ghi; các thông số đồ là mục tiêu, không xác nhận roll hiện có/cấp nhân vật hợp lệ.','Exact Mobalytics planner variant: recorded facts only; gear targets are not guaranteed player rolls or proof of level-legal allocation.'),a.sourceVariantId||'',a.sourceWarning||'']:[]),
    ...(x.sourceImport133?.kind==='public-author-template'?[a.template156==='route-only'?t('Cây passive toàn bộ lộ trình, không có cấp phân bổ hay ngọc/đồ ghép mốc.','Full planned route, no allocation level or paired gems/gear.'):a.template156==='skill-interval'?t('Ngọc theo khoảng cấp mục tiêu nguồn, không nhập cây/đồ của mốc khác.','Source target skill interval only; no other stage tree/gear imported.'):t('Mẫu của tác giả chưa ghi cấp nhân vật; chỉ số đồ là khoảng mục tiêu, không phải roll thực tế.','Authored template with no observed character level; gear stats are target ranges, not actual rolls.')]:[]),
    ...(x.sourceImport133?.kind==='public-native-build'?[t('Bản xuất Endgame: dữ kiện đã ghi; không giả định cấp support, nhóm vũ khí, lựa chọn thuộc tính hay roll.','Native Endgame snapshot: recorded facts only, with no assumed support levels, weapon groups, attribute choices or rolls.')]:[]),
    ...(x.sourceImport133?.kind==='public-planner-share'?[t('Từ planner công khai: phôi đồ và ngọc như nguồn ghi; chưa có affix, roll hoặc chất lượng hỗ trợ.','Public planner share: source bases and gems; missing affixes, rolls or support quality remain unknown.'),...a.groups.map((g,j)=>g[0]+(a.levels?.[j]?.[0]?' · Lv '+a.levels[j][0]:'')+(a.weapons?.[j]?' · Set '+a.weapons[j]:''))]:[]),
    ...(chosen&&!x.planner&&a.level===1&&!/^lvl\s*1\b/i.test(a.name)?[t('Tác giả chưa ghi cấp nhân vật. Hãy điều chỉnh cấp 1 mặc định theo nhân vật của bạn.','Character level unspecified. Replace the level 1 default with your current level.')]:[]),
    ...groups.slice(SKILLS.length).map(v=>'+ '+v),...Object.entries(a.details||{}).map(([k,v])=>k+'\n'+v.join('\n'))].join('\n')
   const sourceEquipment158=overview||webRef||sample?{}:{stage:a.name||'',name:a.set?.name||(!a.set?'':('Set '+((a.setIndex158??0)+1))),index:a.setIndex158,profileId:a.equipment158?.profileId||'',variantId:a.equipment158?.variantIds?.[a.setIndex158]||a.sourceVariantId||''}
   const data={...blank(),sourceEquipment158,equipmentView158:weaponView158(x,a)||1,class:a.class||x.class,branch:a.branch||x.branch,level:overview||webRef||x.sourceImport133?.kind==='public-author-template'?1:a.level||1,skills:Object.fromEntries(groups.slice(0,SKILLS.length).map((v,i)=>[String(i+1),v.slice(0,300)])),gear:overview||webRef?{}:normalizeExtraGear146(a.gear||{}),nodes:overview||webRef?[]:a.nodes||[],weaponNodes:overview||webRef?{}:a.weaponNodes||{},passiveOptions:overview||webRef?{}:a.passiveOptions||{},note:note.slice(0,10000),link:x.url}
   const label=(webRef?t('Ngọc tham khảo · ','Gem reference · '):'')+phaseName(a.name),sourceLabel=typeof a.name==='string'?a.name:''
   const storedLabel=overview?t('Ngọc tổng quan (chưa xác minh)','Overview gems (unverified)').slice(0,60):((chosen&&x.sourceImport133?.kind==='public-moba-planner-file'||(web&&!webRef||chosen)&&label.length>60)&&sourceLabel.length>0&&sourceLabel.length<=60)?sourceLabel:label.slice(0,60)
   return {...pack16(storedLabel,structuredClone(data)),kind:'custom'}
  })
  if(x.planner)phases.forEach((phase,i)=>{
   const jewels=arr[i]?.tree?.jewels
   if(jewels&&Object.keys(jewels).length)try{
    localStorage.setItem('atlas-jewels-'+phase.id,JSON.stringify({url:x.url,jewels,gear:Object.fromEntries(Object.entries(arr[i].gear).filter(([k])=>k.startsWith('Jewel #')))}))
   }catch{say(t('Không lưu được chi tiết ngọc trên trình duyệt này.','Could not store jewel details in this browser.'))}
  })
  prev=structuredClone(gather())
  const selected=overview?0:preview?.steps48?arr.findIndex(a=>a.active48):x.planner?sourceOrder.findIndex(([i])=>i===(selectedPhase.get(x.url)??0)):web?arr.indexOf(web):sample?preview.act-1:chosen?arr.indexOf(chosen):0
  const active=phases[Math.max(0,selected)]
  switchBuild({...blank(),...structuredClone(active.data),title:((overview?t('Ngọc tổng quan','Overview gems'):webRef?t('Ngọc tham khảo','Gem reference'):active.data.branch||x.branch)+' · '+x.title).slice(0,100),phases,activePhase:active.id})
  if(preview&&!web&&!preview.steps48&&!overview){go('tree');renderTree(true)}else{go('build');selectBuildPanel('skills')}
  const restore=$('restore28');restore.hidden=false
  say(t('Đã mở bản nháp độc lập. Bấm Lưu build để giữ.','Independent draft opened. Save to keep it.'))
 }
 function patch65(x){
  if(x.coverage133?.patchKnown===true&&x.coverage133.patchLabel)return x.coverage133.patchLabel;
  if(x.coverage133?.patchKnown===false&&x.planner)return '';
  if(x.planner)return x.patch||''
  const version=x.title?.match(/^\[?(\d+\.\d+(?:\.\d+)?)\b(?=\]|\s|:|$)/)?.[1]
  return version&&!(x.patch===version||x.patch?.startsWith(version+' ')||x.patch?.startsWith(version+'.'))?version:x.patch||version||''
 }
 function version65(x){
  const v=patch65(x)
  if(x.coverage133?.patchKnown===false&&x.planner)return t('Phiên bản nguồn chưa xác minh','Source patch unverified');
  if(x.coverage133?.patchKnown===true&&v)return v;
  return v&&x.patch&&v!==x.patch?t('Bài gốc '+v+' · Danh mục '+x.patch,'Guide '+v+' · Catalog '+x.patch):v||'—'
 }
 const stageReady118=p=>!p.template156&&(p.trees||[p]).some(tree=>hasPoints51(tree)&&!tree.missing)&&
  (p.sets||[p]).some(set=>Object.values(set.items||set.gear||{}).some(Boolean))&&
  (p.steps||[p]).some(step=>step.groups?.some(g=>g[0]))
 function ready118(x){return x.sourceImport133?.kind!=='public-author-template'&&!!x.phases?.length&&x.phases.every(stageReady118)}
 function gear118(x){
  return x.facts?.slots?.some(row=>row.length>1)||x.phases?.some(p=>p.sets?
   p.sets.some(s=>Object.values(s.items||{}).some(Boolean)):Object.values(p.details||{}).some(v=>v?.length))
 }
 function coverage118(all){
  const panel=box('coverage118'),bar=box('actions')
  const rows=all.filter(x=>matchesAncestor127(x,filter,branch)&&sourceMatch127(x))
  const complete=rows.filter(ready118).length,trees=rows.filter(allocated51).length
  for(const [key,label,count] of [
   ['',t('Tất cả','All'),rows.length],['ready118',t('Đủ ba mục ở từng mốc','All three at every stage'),complete],
   ['partial118',t('Cây có sẵn, cần đối chiếu','Tree available, check stages'),trees-complete],
   ['noTree',t('Thiếu điểm passive','No passive points'),rows.length-trees]]){
   const button=btn(label+' · '+count,()=>{mode=key;limit=24;paint()})
   button.dataset.coverage=key
   button.setAttribute('aria-pressed',String(mode===key))
   bar.append(button)
  }
  panel.append(bar,el('small',t('Đếm theo lớp và chuyên chức trước khi tìm kiếm. Mỗi mốc đã nhập cần có ít nhất một cây khớp ID, một món đồ và một nhóm kỹ năng. Các cấu hình trong cùng mốc có thể khác nhau.','Counts use class and ascendancy before text search. Each imported stage needs a tree with matching IDs, an item and a skill group. These can belong to different variants within a stage.')))
  return panel
 }
 function complete65(x){
  return sourceId133(x)==='moba'&&x.phases?.length&&x.phases.every(p=>hasPoints51(p)&&!p.missing&&p.groups?.length&&Object.keys(p.gear||{}).length)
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
 function reference122(body,x,p){
  const cobra=p.name==='Cobra Lash'&&x.url.endsWith('/viper-strike-contagion-chayula-kevlar-peterson')
  const archive=p.name==='Archive'&&x.url.endsWith('/lightning-caster-leveling')
  if(!cobra&&!archive)return
  const panel=box('author120 reference122',el('h4',t('Cách chơi tham khảo','Gameplay reference')))
  panel.append(lang('Tệp xuất thiếu nhóm ngọc ở mốc này. Các kỹ năng bên dưới chỉ để đối chiếu, không được đưa vào bản nháp hay bảng giá của mốc.','The export has no gem groups here. These examples stay out of the stage’s draft and price list.'))
  function line(names,vi,en){
   const row=box('actions')
   for(const n of names)row.append(box('chip88',icon(n),el('b',n)))
   panel.append(row,lang(vi,en))
  }
  if(cobra){
   line(['Viper Strike','Cobra Lash'],'Gợi ý của Atlas cho nhóm quái đứng gần nhau. Đâm bằng Viper Strike để gây độc thường lên một mục tiêu, sau đó nhắm Cobra Lash vào chính địch đó để đạn nảy và lan độc. Nếu chỉ có độc hoại tử, đạn không lan loại độc này.','Atlas example for clustered enemies. Apply a regular poison with Viper Strike, then aim Cobra Lash at that enemy to chain and spread it. Necrotic Poison cannot be spread this way.')
   line(['Pestilent Volley','Blade of Night'],'Hai lựa chọn dọn quái tác giả đề cập. Dùng Pestilent Volley khi cần lùi ra khỏi đám đông. Nếu có thể đánh úp, dùng Blade of Night để lao vào chém nhiều mục tiêu.','Two clearing options from the guide. Pick Pestilent Volley to retreat from a pack, or ambush with Blade of Night to dash in and sweep several targets.')
   panel.append(link('https://poe2db.tw/us/Cobra_Lash','PoE2DB · Cobra Lash'))
  }else{
   line(['Orb of Storms','Spark'],'Đây là cách lên cấp trong bài gốc. Khi có ngọc kỹ năng bậc 5, học Orb of Storms. Đặt cầu gần nhóm địch rồi dùng Spark trong vùng của cầu.','This is the guide’s levelling rotation. Learn Orb of Storms with a tier 5 skill gem. Place the orb near a pack and cast Spark inside its area.')
   line(['Arc'],'Nếu có thêm ngọc kỹ năng bậc 5, dùng Arc khi đã tích 2–3 Lightning Infusion để dồn sát thương. Muốn xem ngọc gắn kèm khi vào bản đồ, chọn mốc Early Mapping.','With a spare tier 5 gem, use Arc for burst after building up two or three Lightning Infusions. Open Early Mapping for the actual mapping links.')
  }
  panel.append(link(x.url,x.author+' · Mobalytics'))
  body.append(panel)
 }
 function squire121(body,x,p){
  if(!x.url.endsWith('/mattjestic-squire-knight-build')||!p?.name.startsWith('Squire: ')||Object.keys(p.gear||{}).length)return
  const panel=box('author120 squire121',el('h4',p.name),box('chip88',icon('Summon Squire'),el('b','Summon Squire')))
  panel.append(lang('Mở bảng kỹ năng, chọn Summon Squire rồi trang bị riêng cho tùy tùng. Chỉ dùng vũ khí võ thuật cận chiến, trừ Talisman. Gắn đòn cận chiến, tiếng hét hoặc dấu ấn. Tùy tùng không dùng được kỹ năng do trang bị cấp.','Open Summon Squire in the Skills panel to equip the companion separately. Use melee martial weapons excluding Talismans. Socket melee attacks, warcries or marks. Equipment-granted skills are unavailable to the Squire.'))
  panel.append(lang('Kiểm tra yêu cầu thuộc tính của từng ngọc. Mỗi ngọc cho tùy tùng 25 điểm ở từng thuộc tính mà ngọc yêu cầu, tăng lên 50 nếu chỉ yêu cầu một thuộc tính.','Check each socketed gem’s requirements. The Squire gains 25 in each required attribute, or 50 if the gem requires only one attribute.'))
  panel.append(link('https://poe2db.tw/us/Summon_Squire','PoE2DB · Summon Squire'))
  const weapon={'Squire: 2x Brutus':["Brutus' Lead Sprinkler",'Morning Star','Brutus_Lead_Sprinkler'],'Squire: Caged God':['Pillar of the Caged God','Long Quarterstaff','Pillar_of_the_Caged_God']}[p.name]
  if(weapon){
   const [name,base,slug]=weapon,dual=base==='Morning Star'
   const card=box('equip43',el('b',(dual?'2 × ':'')+name),el('small',base))
   gearPic43(card,name)
   card.append(lang('Đối chiếu theo tên biến thể. Tệp xuất không xác nhận từng ô đồ. Giá dưới đây tính cho một món bản thường.','Inferred from the variant name. The export does not specify equipped slots. Quotes are per standard item.'))
   card.append(dual?lang('Ưu tiên Sức mạnh để tăng sát thương lửa cộng thêm cho đòn đánh. Kiểm tra yêu cầu của cả hai chùy trong bảng tùy tùng. Đừng tính Molten Shower như một kỹ năng chủ động của Squire.','Prioritise Strength for added fire damage to attacks. Check both maces in the companion panel. Do not count Molten Shower as an active Squire skill.'):lang('Mỗi 10 Sức mạnh tăng 10% sát thương vũ khí. Mỗi 10 Khéo léo tăng 1% tốc độ đánh. Mỗi 10 Trí tuệ tăng 1% vùng tác dụng của đòn đánh. Chọn ngọc theo thuộc tính còn thiếu.','Every 10 Strength adds 10% increased weapon damage. Every 10 Dexterity gives 1% increased attack speed. Every 10 Intelligence gives 1% increased attack area. Choose gems to address the missing attribute.'))
   const quote=priceTag49(name,base)
   quote.dataset.squire121=dual?'2':'1'
   card.append(quote,link('https://poe2db.tw/us/'+slug,'PoE2DB · '+name))
   panel.append(card)
  }else if(p.name==='Squire: Giant Blood'){
   panel.append(lang('Giant’s Blood là nút passive. Nút cho phép cầm rìu, kiếm hoặc chùy hai tay bằng một tay, nhưng nhân ba yêu cầu thuộc tính vũ khí và giảm một nửa máu vốn có từ Sức mạnh. Kiểm tra ai đang sở hữu nút trước khi đổi đồ. Tệp này không xác nhận vũ khí cụ thể.','Giant’s Blood is a keystone. It allows one-handed use of two-handed axes, swords and maces, triples weapon attribute requirements and halves inherent life from Strength. Check who has the keystone before swapping gear. No specific weapon is confirmed.'))
   panel.append(link('https://poe2db.tw/us/Giants_Blood','PoE2DB · Giant’s Blood'))
  }
  panel.append(link(x.url,'Mobalytics · '+x.author))
  body.append(panel)
 }
 function author120(body,x,p){
  squire121(body,x,p)
  const monk=x.url.endsWith('/sargetwo-the-best-monk-leveling-guide')
  const slam=x.url.endsWith('/earthshatter-warrior-league-starter')
  if(!p||(!monk&&!slam)||Object.keys(p.gear||{}).length)return
  const panel=box('author120',el('h4',t('Gợi ý từ bài gốc','Guide recommendations')+' · '+phaseName(p.name)))
  panel.append(el('small',t('Tác giả nêu tiêu chí chọn đồ. Phôi có nhãn minh họa do Atlas chọn để tra chế tác, không được nhập vào build.','The author gives gear priorities. Atlas examples illustrate crafting and are excluded from imports.')))
  const grid=box('examples120')
  function item(base,vi,en,exact=false){
   const row=box('equip43',el('small',exact?t('Phôi tác giả nêu','Author’s base'):t('Phôi minh họa','Example base')),el('b',base),lang(vi,en))
   gearPic43(row,base)
   craft109(row,base,[])
   grid.append(row)
  }
  function use(names,vi,en){
   const list=box('actions')
   for(const n of names)list.append(box('chip88',icon(n),el('b',n)))
   panel.append(list,lang(vi,en))
  }
  if(monk){
   const early=/^Act[1-4]$/.test(p.name)
   if(p.name==='Act1')use(['Killing Palm','Falling Thunder','Frost Bomb'],'Kết liễu bằng Killing Palm để tích điểm Power rồi dùng Falling Thunder. Khi gặp trùm, đặt Frost Bomb để làm lạnh và giảm kháng lạnh của nó.','Finish enemies with Killing Palm to fuel Falling Thunder. Against bosses, open with Frost Bomb for chill and Cold Exposure.')
   if(p.name==='Act2')use(['Falling Thunder','Siphoning Strike'],'Từ cấp 22, khi trùm bị sốc, dùng Siphoning Strike để đổi sốc lấy điểm Power. Dùng Falling Thunder rồi kiểm tra sốc trước khi lặp lại.','From level 22, consume Shock on a boss with Siphoning Strike to gain Power Charges. Use Falling Thunder and check for Shock again before repeating.')
   if(['Act3','Act4'].includes(p.name))use(['Rend','Oil Barrage'],'Từ cấp 31, đánh trúng trùm bằng Rend trước khi bắn Oil Barrage gắn Retreat II. Đòn cận chiến kích hoạt điều kiện tăng sát thương đạn.','From level 31, hit the boss with Rend before firing Oil Barrage linked to Retreat II. The melee hit enables the projectile damage bonus.')
   if(p.groups.some(g=>g[0]==='Hollow Form'&&g.includes('Whirling Assault')))use(['Hollow Form','Whirling Assault','Rend','Oil Barrage'],'Trong biến thể này, Whirling Assault được gắn vào Hollow Form. Khi đánh trùm, dùng Rend trước Oil Barrage để kích hoạt điều kiện của Retreat II.','This variant links Whirling Assault to Hollow Form. For bosses, hit with Rend before Oil Barrage to meet the Retreat II condition.')
   if(!early&&p.groups.some(g=>g[0]==='Whirling Assault'))use(['Whirling Assault','Rend'],'Sau khi đổi vũ khí ở cấp 45, dùng Whirling Assault dọn nhóm quái. Xen kẽ Rend nếu nhóm quái còn sống sau lượt đầu.','After the level 45 weapon swap, clear packs with Whirling Assault. Weave in Rend if the first pass leaves survivors.')
   item('Nettle Talisman','Tiếp tục nâng cấp Talisman khi lên cấp, kể cả khi đã đổi sang trường côn để dọn quái.','Keep upgrading the Talisman as you level, including after the switch to a quarterstaff for clearing.')
   if(p.name==='Act1'||!early)item('Wrapped Quarterstaff','Dùng trường côn lúc đầu. Khi đã lấy Hollow Palm, có thể tạm ngừng nâng côn. Chuẩn bị côn mạnh phù hợp cấp 45 trước khi đổi sang Whirling Assault.','Start with a quarterstaff. Pause upgrades while using Hollow Palm. Secure a strong level 45 staff before switching to Whirling Assault.')
   if(early)item('Iron Ring','Trong chiến dịch, ưu tiên máu và kháng còn thiếu. Tìm thêm sát thương cộng thẳng cho đòn đánh khi có thể.','Prioritise life and missing resistances during the campaign. Add flat attack damage where possible.')
   else{
    item('Sleek Jacket','Từ cấp 51, tác giả hướng đến áo kết hợp né tránh và khiên năng lượng. Khi đổi áo, kiểm tra lại máu và kháng.','Around level 51, the author targets a hybrid evasion and energy shield chest. Recheck life and resistances after the swap.',true)
    item('Gold Circlet','Ở giai đoạn sau, ưu tiên mũ thuần khiên năng lượng.','Prioritise a pure energy shield helmet later on.')
    item('Silk Slippers','Chọn giày có phôi thuần khiên năng lượng cho giai đoạn sau.','Look for a pure energy shield boot base later on.')
    item('Adorned Wraps','Ưu tiên găng thuần khiên năng lượng cho tới khi có Way of the Stonefist. Sau đó linh hoạt hơn khi chọn phôi.','Prefer energy shield gloves until Way of the Stonefist, then consider other bases.')
   }
  }else{
   if(p.name==='1')use(['Rolling Slam','Boneshatter'],'Dùng Rolling Slam gắn Rapid Attacks I để đưa địch đến ngưỡng choáng. Tiếp theo dùng Boneshatter gắn Impact Shockwave để đánh lan.','Prime enemies for stun with Rolling Slam and Rapid Attacks I. Follow with Boneshatter and Impact Shockwave for area damage.')
   if(p.name==='22')use(['Earthshatter','Infernal Cry'],'Tạo gai bằng Earthshatter rồi dùng Infernal Cry để phá gai khi chưa có cơ chế tự kích hoạt. Kiểm tra Warcaller’s Bellow khi mở chuyên chức.','Create spikes with Earthshatter and break them with Infernal Cry until automated. Check Warcaller’s Bellow when ascending.')
   item('Felled Greatclub','Tìm tăng sát thương vật lý theo phần trăm, sát thương cộng thẳng vật lý, lửa hoặc sét, tốc độ đánh và cấp kỹ năng cận chiến.','Look for increased physical damage, flat physical, fire or lightning damage, attack speed and melee skill levels.')
   item('Full Plate','Áo, mũ và giày ưu tiên máu, giáp, kháng và sức mạnh.','For body armour, helmet and boots, prioritise life, armour, resistances and strength.')
   item('Doubled Gauntlets','Tìm tốc độ đánh, cấp kỹ năng cận chiến và sát thương cộng thẳng. Bù máu, kháng và sức mạnh khi cần.','Seek attack speed, melee levels and flat damage. Fill life, resistance and strength gaps.')
   item('Iron Ring','Dùng nhẫn để bù thuộc tính còn thiếu, máu và kháng. Nếu thiếu năng lượng, cân nhắc hút năng lượng trên nhẫn hoặc găng.','Use rings to fill attribute, life and resistance gaps. Consider mana leech on rings or gloves if sustain is poor.')
  }
  panel.append(grid,link(x.url,x.author+' · Mobalytics'))
  body.append(panel)
 }
 function gaps119(x,p,bar){
  const index=x.phases.indexOf(p)
  if(index<0||stageReady118(p))return
  const panel=box('gaps119',el('strong',t('Dữ liệu còn thiếu ở mốc này','Missing data for this stage')))
  const columns=[
   [a=>(a.trees||[a]).some(r=>hasPoints51(r)&&!r.missing),t('Điểm passive','Passive points')],
   [a=>stageStats105(a)[1].any,t('Trang bị','Equipment')],
   [a=>(a.steps||[a]).some(s=>s.groups?.some(g=>g[0])),t('Nhóm kỹ năng','Skill groups')]
  ]
  for(const [has,title] of columns){
   if(has(p))continue
   const line=box('gap119',el('b',title))
   if(has===columns[0][0]&&stageStats105(p)[0].any){
    const count=p.skippedBranches?.length
    line.append(el('span',count&&p.startConflicts?.length?t('Đã bỏ qua '+count+' nút thuộc '+p.startConflicts.join(', ')+' trên cây '+p.branch+'.','Skipped '+count+' nodes from '+p.startConflicts.join(', ')+' on the '+p.branch+' tree.'):t('Có điểm chưa khớp với cây hiện tại.','Some points do not match the current tree.')))
   }else line.append(el('span',t('Mốc này không có dữ liệu trong bản nhập.','No data in this imported stage.')))
   const refs=x.phases.map((a,i)=>({a,i})).filter(({a})=>a.class===p.class&&a.branch===p.branch&&has(a))
   const near=[refs.filter(r=>r.i<index).at(-1),refs.find(r=>r.i>index)].filter(Boolean)
   if(!near.length)line.append(el('small',t('Không có mốc cùng chuyên chức để đối chiếu.','No matching stage for this ascendancy.')))
   for(const {a,i} of near){
    const tab=bar.querySelector('[data-stage="'+i+'"]')
    if(!tab)continue
    const jump=btn(t('Xem riêng','View separately')+' · '+phaseName(a.name),()=>tab.click())
    jump.dataset.reference=String(i)
    line.append(jump)
   }
   panel.append(line)
  }
  panel.append(link(x.url,t('Kiểm tra bài gốc','Check the original guide')))
  return panel
 }
 function restoreStage127(key,val){
  const b=[...root.querySelectorAll(key==='stage'?'.main75 button':'.refs48 button')].find(x=>x.dataset[key]===val)
  b?.focus({preventScroll:true});b?.scrollIntoView({block:'nearest',inline:'nearest'})
 }
 // Source order remains the authority whenever a label does not establish comparable progression.
 function progressionMark128(raw,gemRef=false){
  const s=String(raw||'').normalize('NFKC').toLowerCase().replace(/[‐‑‒–—]/g,'-').replace(/^\s*[^a-z0-9(]+/,'').trim()
  if(!s)return null
  if(gemRef){
   const g=s.match(/^(.*[·•].*)[·•]\s*(?:lv\.?|lvl\.?|level|cấp)\s*(\d{1,2})\s*$/i)
   if(g)return {axis:'gem:'+g[1].trim(),rank:+g[2]}
  }
  // Day / week is a separate diary track, not an Act, even with an Act in parentheses.
  const diary=s.match(/^(day|week)\s*(\d+(?:[.]\d+)?)(?=\b|$)/)
  if(diary)return {axis:'diary',rank:+diary[2]*(diary[1]==='week'?7:1)}
  const stage=s.match(/^(?:spear\s+)?(?:stage|step)\s*(\d{1,2})\b/)
  if(stage)return {axis:'numbered-stage',rank:+stage[1]}
  const lv=s.match(/\b(?:lvl?|levels?)\.?\s*~?\s*(\d{1,3})(?=\b)(?:\s*(?:-|~|to)\s*(\d{1,3}))?/i)
  const bare=s.match(/^\(?~?\s*(\d{1,3})\s*(?:(?:-|~|to)\s*(\d{1,3})|\+)(?=\b|\s|\)|$)/)
  const num=lv||bare
  const level=num&&+num[1]>=1&&+num[1]<=100&&(!num[2]||+num[2]<=100)?+num[1]:null
  const range=level!==null&&!!(num[2]||/\+/.test(num[0]+s.slice(num.index+num[0].length,num.index+num[0].length+1)))
  const hasLevel=level!==null
  const a=s.match(/\b(?:acts?\s*(?:([1-6])\b|(one|two|three|four|five|six)\b)|a([1-6])\b)/)
  if(a){
   const n=+a[1]||+a[3]||['one','two','three','four','five','six'].indexOf(a[2])+1
   const prefix=s.slice(0,a.index).trim().replace(/[(:·•-]+$/g,'').trim()
   // Alternate leveling paths can coexist (e.g. Wolf vs ordinary Acts); keep their own track.
   const track=/\b(?:wolf|crossbow|bow|mace|sword|quarterstaff|twink|minion)\b/.test(prefix)?'alt:'+prefix.replace(/\blevel(?:ing|ling)?\b/g,'').trim():'timeline'
   const step=s.match(/\bstep\s*(\d{1,2})\b/)
   return {axis:track,rank:100+n*10,sub:hasLevel?level:step?+step[1]:null,subAxis:hasLevel?'level':step?'step':null,act:true}
  }
  const between=s.match(/\binterludes?\s*([1-3])?\b/)
  if(between)return {axis:'timeline',rank:between[1]?174+Number(between[1]):174,explicit:true}
  const end=/\bend\s*[- ]?game\b/.test(s),maps=/\b(?:maps?|mapping|atlas|waystones?)\b/.test(s),campaign=/\b(?:campaign|leveling|levelling)\b/.test(s)
  let rank=null
  if(end){
   if(/\brespec\b/.test(s))return null
   if(/^budget\s+end[- ]?game\b/.test(s))return {axis:'investment',rank:10}
   rank=/\b(?:uber|giga|hyper|mirror|aspirational|min.?max(?:ed)?|deep late)\b/.test(s)?640:/\bmid\s*[-/]?\s*late\b/.test(s)?625:/\bearly\s*[-/]?\s*mid\b/.test(s)?605:/\b(?:late|optim(?:ized|ised)|end\s+end)\b/.test(s)?630:/\bmid\b/.test(s)?615:/\b(?:early|starter|start of|entering|pre-)\b/.test(s)?600:620
  }else if(campaign){
   // Generic "Campaign ... Swap" or "Campaign Variant" names are alternative loadouts without a dated checkpoint.
   if(!hasLevel&&!/\b(?:early|mid|late|final|post|start|progression|end)\b/.test(s)&&!/^(?:campaign|level(?:l)?ing)$/.test(s)){
    if(/^(?:leveling|levelling)\b/.test(s))return {axis:'timeline',rank:85,explicit:true}
    return {axis:'campaign-unspecified',rank:85}
   }
   rank=/\b(?:end\s+of|end|late|final|post)\b/.test(s)?170:/\bmid\b/.test(s)?95:/\b(?:early|start)\b/.test(s)?70:85
  }else if(maps){
   if(/\bmin[- /]?max(?:ed)?\b/.test(s))return {axis:'timeline',rank:640,explicit:true}
   // A label such as "41-Maps" states the approach to maps, not a completed mapping loadout.
   if(/^\(?\s*\d{1,3}\s*(?:-|to)\s*maps\b/.test(s))return {axis:'timeline',rank:170,explicit:true}
   rank=/\b(?:entering|fresh|start(?:ing)?(?:\s+of)?|early|white)\b/.test(s)?300:/\b(?:yellow|mid)\b/.test(s)?350:/\b(?:red|late)\b/.test(s)?400:325
  }else if(!hasLevel&&/^(?:early|mid|late)(?:[- ]?game)?(?:\s|$)/.test(s)){
   rank=/^early/.test(s)?300:/^mid/.test(s)?615:630
  }else if(/\b(?:aspirational|min[- ]?max(?:ed)?|final form)\b/.test(s)&&!hasLevel){
   rank=640
  }
  // Explicit character levels should not be confused with a planner's default character level (often 100 at Act 1).
  if(rank!==null)return {axis:'timeline',rank,sub:hasLevel?level:null,subAxis:hasLevel?'level':null,explicit:true,level:hasLevel?level:null}
  if(hasLevel)return {axis:'character-level',rank:level,range}
  const tier=s.match(/^t(?:ier)?\s*(\d{1,2})(?:\s*[-+]\s*(\d{1,2}))?(?=\b|$)/);if(tier&&+tier[1]>=1&&+tier[1]<=18)return {axis:'map-tier',rank:+tier[1]}
  return null
 }
 function markedStages128(entries,name=x=>x[1]?.name??x[1],gemRef=false){
  const all=entries.map((entry,index)=>({entry,index,mark:progressionMark128(name(entry),gemRef)}))
  // Clearly labelled leveling ranges and mapping/endgame make one path when no Act labels are present.
  // Never infer which Act a level belongs to or treat bare damage/price numbers as level.
  const acts=all.filter(v=>v.mark?.act),levels=all.filter(v=>v.mark?.axis==='character-level')
  if(!acts.length)for(const v of all.filter(v=>v.mark?.axis==='campaign-unspecified'))v.mark={axis:'timeline',rank:85}
  const timeline=all.filter(v=>v.mark?.axis==='timeline')
  const canMerge=levels.length>1&&levels.every(v=>v.mark.range&&v.mark.rank<=65)&&timeline.some(v=>v.mark.rank>=300)&&!acts.length
  // When there are only labelled level checkpoints before Act 3+, a full ladder starting at level 1 is earlier, without inventing specific Act ranges.
  const startsAtOne=acts.length>0&&Math.min(...acts.map(v=>v.mark.rank))>=130&&levels.length>1&&levels.some(v=>v.mark.rank===1)&&levels.every(v=>v.mark.range&&v.mark.rank<=30)
  const postCampaign=timeline.length>0&&levels.length>1&&levels.every(v=>v.mark.rank>=85)&&timeline.every(v=>v.mark.rank<300)
  const numericTimeline=!acts.length&&levels.length>0&&timeline.some(v=>v.mark.level!=null)&&timeline.every(v=>v.mark.level!=null||v.mark.rank>=620)&&[...levels,...timeline.filter(v=>v.mark.level!=null)].length>=3
  if(numericTimeline){
   for(const v of levels)v.mark={...v.mark,axis:'timeline',rank:200+v.mark.rank}
   for(const v of timeline.filter(v=>v.mark.level!=null))v.mark={...v.mark,rank:200+v.mark.level,sub:null,subAxis:null}
  }else if(canMerge||startsAtOne){
   for(const v of levels)v.mark={...v.mark,axis:'timeline',rank:20+v.mark.rank/100}
  }else if(postCampaign){
   for(const v of levels)v.mark={...v.mark,axis:'timeline',rank:580+v.mark.rank/100}
  }
  return all
 }
 function orderedStages128(entries,name=x=>x[1]?.name??x[1],gemRef=false){
  const all=markedStages128(entries,name,gemRef),groups=new Map()
  for(const row of all){
   if(!row.mark)continue
   const g=groups.get(row.mark.axis)||[];g.push(row);groups.set(row.mark.axis,g)
  }
  const out=all.slice()
  // Stable insertion moves only a checkpoint that is demonstrably earlier than a comparable predecessor.
  // Unknown names and other tracks retain their own source-relative order, rather than trading slots with the timeline.
  const insert=(rows,less)=>{
   for(const item of rows){
    const pos=out.indexOf(item),prior=out.slice(0,pos).find(v=>less(item,v))
    if(prior){out.splice(pos,1);out.splice(out.indexOf(prior),0,item)}
   }
  }
  for(const [axis,group] of groups){
   insert(group,(a,b)=>b.mark?.axis===axis&&a.mark.rank<b.mark.rank)
   const peer=out.filter(v=>v.mark?.axis===axis&&v.mark.subAxis&&v.mark.sub!==null)
   insert(peer,(a,b)=>b.mark?.axis===axis&&a.mark.rank===b.mark.rank&&a.mark.subAxis===b.mark.subAxis&&b.mark.sub!==null&&a.mark.sub<b.mark.sub)
  }
  return out.map(v=>v.entry)
 }
 function orderGemStages127(entries){return orderedStages128(entries,entry=>entry[1]?.name,true)}
 function phaseRefs128(x){return orderedStages128((x.phases||[]).map((a,i)=>[i,a]))}
 function variantRefs128(x){return orderedStages128((x.variants||[]).map((a,i)=>[i,a]))}
 function optionRefs128(items){return orderedStages128(items.map((a,i)=>[i,a]))}
 function tabs44(body,x,p){
  const lenek=x.url.endsWith('/lenek-flaming-warrior')
  const variants=x.variants||[],acts=variants.filter(v=>/^Act [1-6]$/i.test(v))
  let sourceOptions=x.phases?[...(!x.indexOnly133&&x.skills.length?[[-1,'']]:[]),...x.phases.map((a,i)=>[i,a.name])]:[...(!x.indexOnly133&&x.skills.length&&variants.length?[[-1,'']]:[]),...variants.map((v,i)=>[i,v])]
  const index=x.phases?(selectedPhase.get(x.url)??(x.planner?0:defaultPhase51(x))):view44.get(x.url)??0
  const webKey=view44.get(x.url)
  const extra=!p&&typeof webKey==='string'?x.webStages?.[webKey]:null
  const label=extra?webKey:x.phases?(String(index).startsWith('act:')?String(index).slice(4):String(index).startsWith('listed:')?String(index).slice(7):p?.name||''):variants[index]||'',act=acts.includes(label)?Number(label.slice(4)):0
  if(x.phases&&!x.planner){
   if(acts.length&&sourceOptions[0]?.[0]===-1)sourceOptions.push(sourceOptions.shift())
   for(const v of [...new Set(variants)])if(!x.phases.some(ph=>ph.name===v))sourceOptions.push([(acts.includes(v)?'act:':'listed:')+v,v])
  }
  const statusFor=(i,raw)=>{
   if(i===-1)return 'overview'
   if(x.phases&&typeof i==='number'&&x.phases[i])return 'export'
   if(x.webStages?.[raw]&&!x.webStages[raw].unassigned)return 'web'
   return 'missing'
  }
  const options=orderedStages128(sourceOptions,e=>e[1]).map(([i,raw])=>[i,i===-1?t('Ngọc tổng quan · không theo mốc','Overview gems · no stage'):phaseName(raw),statusFor(i,raw)])
  if(options.length){
   const bar=box('stages44')
   bar.setAttribute('role','group')
   bar.setAttribute('aria-label',t('Mốc build','Build stages'))
   for(const [i,name,status] of options){
    const b=btn(name,()=>{
     if(phaseLocked())return;
     if(x.phases){selectedPhase.set(x.url,i);view44.delete(x.url)}else view44.set(x.url,i)
     paintDetails();restoreStage127('stage',String(i))
    })
    b.dataset.stage=String(i);b.dataset.stageCoverage=status;b.disabled=phaseLocked()
    b.setAttribute('aria-pressed',String(i===index))
    if(status==='missing'){b.title=t('Chỉ nhãn từ bài gốc; chưa có cấu hình mốc','Source label only; no saved variant setup');b.append(el('small',' · '+t('Chưa nhập','Not imported'),'stageMissing138'))}
    if(status==='overview')b.title=t('Chỉ nhóm ngọc tổng quan; không suy ra cấu hình mốc','Guide-level gem references only; no inferred variant')
    if(!x.phases&&status==='web'&&x.webStages?.[variants[i]]){b.title=t('Đã lưu nhóm ngọc','Saved gem setup');b.append(el('span',' · '+x.webStages[variants[i]].groups.length+' ◆'))}
    bar.append(b)
   }
   body.append(bar)
   if(x.phases?.length>1)body.append(compare105(x,bar))
   if(p&&x.phases){const gaps=gaps119(x,p,bar);if(gaps)body.append(gaps)}
  }
  const more=orderGemStages127(Object.entries(x.webStages||{}).filter(([k,v])=>v.unassigned||x.phases))
  if(more.length){
   const row=box('stages44 refs48')
   row.setAttribute('role','group')
   row.setAttribute('aria-label',t('Bảng ngọc gốc theo cấp','Source gem setups by level'))
   for(const [k,v] of more){
    const button=btn(phaseName(v.name),()=>{
     if(phaseLocked())return;
     if(x.phases)selectedPhase.set(x.url,-1)
     view44.set(x.url,k);paintDetails();restoreStage127('webStage',k)
    })
    button.dataset.webStage=k;button.disabled=phaseLocked()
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
 window.atlasJewel100=async(parent,id,b,allocated)=>{
  const slot='Jewel #'+id,holder=box('personal100')
  parent.append(holder)
  const missing=()=>holder.append(el('p',t('Ô này dành cho ngọc trên cây passive. Hiệu ứng phụ thuộc vào viên đã gắn. Chưa có chỉ số của viên này trong bản lưu.','This socket takes a passive tree jewel. Its effect depends on the inserted jewel. No matching stats are saved for this socket.')))
  try{
   const source=JSON.parse(localStorage.getItem('atlas-jewels-'+b.activePhase)||'null')
   if(!source?.jewels?.[id]||source.url!==b.link||!b.gear?.[slot]||source.gear[slot]!==b.gear[slot])return missing()
   if(!Object.keys(skillMap).length||!art43.imgs.length){
    const [skills,art]=await Promise.all(['/skills26.json','/buildArt43.json'].map(u=>fetch(u).then(r=>r.json())))
    skillMap=Object.fromEntries(skills.map(v=>[v.name,v]));art43=art
   }
   const groups=Object.values(b.skills||{}).filter(Boolean).map(line=>line.split(' + '))
   holder.append(el('small',t('Ngọc từ bản nhập Maxroll · lưu trên trình duyệt này','Imported Maxroll jewel · saved in this browser')))
   gearPic43(holder,art43.matched?.[source.jewels[id].unique]||b.gear[slot])
   jewel100(holder,b,{...b,groups,tree:{jewels:source.jewels}},id,allocated)
  }catch{missing()}
 }
 // StatLookups.lua uses 1-based stat values. Thresholds checked against PoE2DB Pale Sovereign's Demand.
 const jewelSkills101=[null, "Cast on Critical", "Cast on Dodge", "Blink", "Dread Banner", "Attrition", "Elemental Conflux", "Charge Regulation", "Alchemist's Boon", "Reaper's Invocation", "Sacrifice", "Archmage", "Berserk", "Flicker Strike", "Temporal Chains", "Flameblast", "Skeletal Brute", "Skeletal Cleric", "Eye of Winter", "Lightning Conduit", "Spiral Volley", "Ancestral Warrior Totem", "Soul Offering", "Hammer of the Gods", "Siege Cascade", "Plasma Blast", "Cluster Grenade", "Magnetic Salvo", "Gathering Storm", "Firestorm", "Ball Lightning", "Bone Offering", "Skeletal Storm Mage", "Seismic Cry", "Hexblast", "Whirling Assault", "Supercharged Slam", "Comet", "Shattering Palm", "Stampede", "Hailstorm Rounds", "Galvanic Rounds", "Shockchain Arrow", "Emergency Reload", "Tornado Shot", "Frost Wall", "Despair", "Lightning Warp", "Rain of Arrows", "Sunder", "Skeletal Reaver", "Siege Ballista", "Volcanic Fissure", "Mana Tempest", "Oil Grenade", "Charged Staff", "Detonating Arrow", "Fireball", "Dark Effigy", "Stormblast Bolts", "Mantra of Destruction", "Ice Shot", "Hand of Chayula", "Blasphemy", "Cast on Shock", "Cast on Freeze", "Cast on Ignite", "Barrier Invocation", "Lingering Illusion", "Cast on Minion Death", "Defiance Banner", "Time of Need", "Elemental Invocation", "Shard Scavenger", "Overwhelming Presence", "Herald of Plague", "Combat Frenzy", "Leap Slam", "Detonate Dead", "Sniper's Mark", "Flammability", "Hypothermia", "Conductivity", "Vulnerability", "Earthshatter", "Wave of Frost", "Artillery Ballista", "Voltaic Grenade", "Siphoning Strike", "Gas Arrow", "Profane Ritual", "Shield Wall", "Explosive Shot", "Glacial Bolt", "Storm Wave", "Freezing Mark", "Voltaic Mark", "Raise Zombie", "Arc", "Incinerate", "Barrage", "Skeletal Frost Mage", "Wind Blast", "Ice Strike", "Gas Grenade", "Pain Offering", "Tempest Flurry", "Bonestorm", "Toxic Growth", "Solar Orb", "Electrocuting Arrow", "Snap", "Perfect Strike", "Resonating Shield", "Molten Blast", "Rapid Shot", "Ice Shards", "Shockburst Shards", "Freezing Salvo", "Arctic Armour", "Herald of Ash", "Herald of Ice", "Herald of Thunder", "Plague Bearer", "Ghost Dance", "Mana Remnants", "Magma Barrier", "Raging Spirits", "Wind Dancer", "Grim Feast", "Scavenged Plating", "War Banner", "Withering Presence", "Shield Charge", "Enfeeble", "Armour Breaker", "Shockwave Totem", "Infernal Cry", "Orb of Storms", "Essence Drain", "Frostbolt", "Skeletal Arsonist", "Flash Grenade", "Staggering Palm", "Tempest Bell", "Bone Cage", "Stormcaller Arrow", "Snipe", "Vine Arrow", "Ember Fusillade", "High Velocity Rounds", "Incendiary Shot", "Vaulting Impact", "Ice Nova", "Spark", "Falling Thunder", "Lightning Arrow", "Frost Bomb", "Earthquake", "Contagion", "Skeletal Sniper", "Skeletal Sniper", "Flame Wall", "Boneshatter", "Rolling Slam", "Escape Shot", "Glacial Cascade", "Killing Palm", "Explosive Grenade", "Frozen Locus", "Unearth", "Poisonburst Arrow", "Lightning Rod", "Fragmentation Rounds", "Armour Piercing Rounds", "Permafrost Bolts", "Rapid Assault", "Disengage", "Blood Hunt", "Whirling Slash", "Spearfield", "Lightning Spear", "Glacial Lance", "Twister", "Explosive Spear", "Thunderous Leap", "Herald of Blood", "Whirlwind Lance", "Primal Strikes", "Fangs of Frost", "Wind Serpent's Fury", "Rake", "Bloodhound's Mark", "Companion", "Spear of Solaris", "Storm Lance", "Elemental Sundering", "Trinity", "Trail of Caltrops", "Herald of Blood", "Spectre", "Companion", "Convalescence", "Cull The Weak", "Ravenous Swarm", "Iron Ward", "Fortifying Cry", "Forge Hammer", "Ancestral Cry", "Toxic Domain", "Ice-Tipped Arrows", "Frost Darts", "Mortar Cannon", "Projected Mirage", "Siphon Elements", "Cast on Elemental Ailment", "Elemental Weakness", "Rolling Magma", "Tornado", "Volcano", "Wolf Pack", "Pounce", "Rampage", "Thunderstorm", "Furious Slam", "Ferocious Roar", "Spell Totem", "Wing Blast", "Oil Barrage", "Flame Breath", "Entangle", "Fury of the Mountain", "Cross Slash", "Lunar Assault", "Devour", "Thrashing Vines", "Lunar Blessing", "Arctic Howl", "Briarpatch", "Eternal Rage", "Savage Fury", "Walking Calamity", "Barkskin", "Feral Invocation", "Living Bomb", "Soul Extraction", "Viper Strike", "Earthrend", "Blade Plunge", "Arcane Parry", "Bloodied Blade", "Sand Scour", "Cyclone", "Engage", "Rending Dash", "Perforate", "Charged Slash", "Haemorrhage", "Echoing Strikes", "Worldcutter", "Slicing Winds", "Eviscerate", "Rain of Steel", "Intimidate", "Seething Metal", "Blade Conduit", "Shroud", "Poison Trap", "Fire Trap", "Concussive Trap", "Freezing Trap", "Electrocution Trap", "Blood Rage", "Detonate", "Ethereal Knives", "Pestilent Volley", "Blade of Night", "Shadow Assault", "Shadow Extraction", "Whirling Blades", "Null Trap", "Cluster Trap", "Whispers of the Damned", "Contingency Plan", "Blade Vortex", "Viper's Bite", "Cobra Lash", "Scrap Collector", "Grim Bargain", "Cloak of Darkness", "Eclipse", "Jagged Edge", "Nightmare", "Duplicity", "Gladiator's Prowess", "Skewer", "Shock and Awe", "Sandblast", "Spirits of Solerai", "Rhoa Mount", "Molten Forge", "Weaver's Trap"]
 const affinities101={
 "lesser3": [
  "Lesser Fulmination Affinity",
  "Lightning",
  [
   [
    "10% sát thương sét",
    "Lightning damage +10%"
   ],
   [
    "+12% kháng sét",
    "Lightning resist +12%"
   ],
   [
    "+1% kháng sét tối đa",
    "Lightning resist cap +1%"
   ]
  ]
 ],
 "lesser5": [
  "Lesser Impact Affinity",
  "Physical",
  [
   [
    "12% sát thương vật lý",
    "Physical damage +12%"
   ],
   [
    "20% tích lũy choáng",
    "Stun buildup +20%"
   ],
   [
    "Đòn mở đầu gây Crush",
    "Crush on opening blows"
   ]
  ]
 ],
 "lesser8": [
  "Lesser Anima Affinity",
  "Mana",
  [
   [
    "+30 năng lượng tối đa",
    "Maximum mana +30"
   ],
   [
    "Hồi dần 8% sát thương nhận vào thành năng lượng",
    "Mana recoup 8%"
   ],
   [
    "20% tốc độ tái tạo năng lượng",
    "Mana regeneration rate +20%"
   ]
  ]
 ],
 "lesser10": [
  "Lesser Elusion Affinity",
  "Evasion",
  [
   [
    "12% né tránh",
    "Evasion +12%"
   ],
   [
    "+100 né tránh",
    "Evasion +100"
   ],
   [
    "Nhận Deflection bằng 12% né tránh",
    "12% of evasion added as deflection"
   ]
  ]
 ],
 "lesser11": [
  "Lesser Aegis Affinity",
  "Energy Shield",
  [
   [
    "12% khiên năng lượng tối đa",
    "Maximum ES +12%"
   ],
   [
    "+50 khiên năng lượng tối đa",
    "Maximum ES +50"
   ],
   [
    "Bắt đầu nạp lại khiên nhanh hơn 8%",
    "ES recharge starts 8% faster"
   ]
  ]
 ],
 "lesser13": [
  "Lesser Agility Affinity",
  "Speed",
  [
   [
    "4% tốc độ dùng kỹ năng",
    "Skill speed +4%"
   ],
   [
    "2% tốc độ di chuyển",
    "Move speed +2%"
   ],
   [
    "8% tốc độ hồi chiêu",
    "Cooldown recovery +8%"
   ]
  ]
 ],
 "lesser15": [
  "Lesser Assault Affinity",
  "Attack",
  [
   [
    "8% sát thương tấn công",
    "Attack damage +8%"
   ],
   [
    "2% tốc độ đánh",
    "Attack speed +2%"
   ],
   [
    "8% hiệu suất chi phí đòn đánh",
    "Attack cost efficiency +8%"
   ]
  ]
 ],
 "lesser17": [
  "Lesser Defiance Affinity",
  "Resistance",
  [
   [
    "+8% mọi kháng nguyên tố",
    "All elemental resists +8%"
   ],
   [
    "14% ngưỡng chịu trạng thái nguyên tố",
    "Elemental ailment threshold +14%"
   ],
   [
    "+11% kháng hỗn mang",
    "Chaos resist +11%"
   ]
  ]
 ],
 "medium12": [
  "Moderate Lancing Affinity",
  "Physical",
  [
   [
    "Gây Maim 4 giây khi rút Impale",
    "Impale extraction inflicts Maim for 4s"
   ],
   [
    "12% sát thương vật lý",
    "Physical damage +12%"
   ],
   [
    "12% hiệu lực Impale",
    "Impale magnitude +12%"
   ],
   [
    "+3 giới hạn Impale trên mục tiêu",
    "Impale cap +3"
   ],
   [
    "50% cơ hội vượt ngưỡng rút thêm một Impale",
    "50% surpassing chance of one extra extraction"
   ]
  ]
 ],
 "medium17": [
  "Moderate Leadership Affinity",
  "Minion",
  [
   [
    "Lính tăng 12% máu tối đa",
    "Minion life +12%"
   ],
   [
    "Lính giảm thêm 15% sát thương vật lý nhận vào",
    "Minions gain 15% additional physical damage reduction"
   ],
   [
    "Lính hồi 1% máu tối đa mỗi giây",
    "Minion life regeneration 1% per second"
   ],
   [
    "Lính có +11% kháng hỗn mang",
    "Minion chaos resist +11%"
   ],
   [
    "12% hiệu suất giữ chỗ cho kỹ năng triệu hồi",
    "Minion reservation efficiency +12%"
   ]
  ]
 ],
 "medium19": [
  "Moderate Bond Affinity",
  "Minion",
  [
   [
    "Bạn đồng hành tăng 5% tốc chạy",
    "Companion speed +5% (movement)"
   ],
   [
    "Bạn đồng hành có +22% mọi kháng nguyên tố",
    "Companion elemental resists +22%"
   ],
   [
    "Bạn đồng hành tăng 30% máu tối đa",
    "Companion life +30%"
   ],
   [
    "18% hiệu suất giữ chỗ cho kỹ năng bạn đồng hành",
    "Companion reservation efficiency +18%"
   ],
   [
    "Khi bạn đồng hành hồi sinh, bạn hồi 15% máu tối đa trong 4 giây",
    "Companion revival restores 15% of your life over 4s"
   ]
  ]
 ],
 "medium20": [
  "Moderate Adjuration Affinity",
  "Minion",
  [
   [
    "Lính tăng 20% sát thương khi dùng kỹ năng ra lệnh",
    "Minion command damage +20%"
   ],
   [
    "Mỗi cộng dồn Puppet Master kéo dài thêm 20%",
    "Puppet Master duration +20%"
   ],
   [
    "35% cơ hội vượt ngưỡng nhận một cộng dồn Puppet Master khi ra lệnh",
    "Commands have 35% surpassing chance to add a Puppet Master stack"
   ],
   [
    "Lính tăng 12% sát thương kỹ năng ra lệnh",
    "Minion command damage +12%"
   ],
   [
    "+1 giới hạn cộng dồn Puppet Master",
    "Puppet Master stack cap +1"
   ]
  ]
 ],
 "medium23": [
  "Moderate Hunger Affinity",
  "Life",
  [
   [
    "33% lượng máu hút",
    "Life leech amount +33%"
   ],
   [
    "4% máu tối đa",
    "Maximum life +4%"
   ],
   [
    "Hồi 2% máu tối đa khi hạ địch",
    "Restore 2% life per kill"
   ],
   [
    "30% sát thương khi đang hút máu",
    "Damage +30% during life leech"
   ],
   [
    "Hút máu nhanh hơn 12%",
    "Life leech is 12% faster"
   ]
  ]
 ],
 "medium25": [
  "Moderate Anima Affinity",
  "Mana",
  [
   [
    "12% hiệu suất tiêu hao năng lượng",
    "Mana cost efficiency +12%"
   ],
   [
    "4% năng lượng tối đa",
    "Maximum mana +4%"
   ],
   [
    "8% sát thương trừ vào năng lượng trước máu",
    "8% of damage hits mana first"
   ],
   [
    "8% tốc độ hồi năng lượng",
    "Mana recovery rate +8%"
   ],
   [
    "Khi năng lượng thấp vẫn được tính là đầy năng lượng",
    "Low mana also counts as full"
   ]
  ]
 ],
 "medium29": [
  "Moderate Elusion Affinity",
  "Evasion",
  [
   [
    "Nhận Deflection bằng 16% né tránh",
    "16% of evasion added as deflection"
   ],
   [
    "16% né tránh",
    "Evasion +16%"
   ],
   [
    "Chặn thêm 1% sát thương của đòn được Deflect",
    "Deflected hits lose another 1% damage"
   ],
   [
    "30% né tránh từ giáp thân",
    "Body armour evasion +30%"
   ],
   [
    "Khi Deflect, hồi máu bằng 2% tổng né tránh của trang bị trong 4 giây",
    "Deflection restores life equal to 2% of equipped evasion over 4s"
   ]
  ]
 ],
 "medium47": [
  "Moderate Siege Affinity",
  "Caster",
  [
   [
    "12% diện tích phép",
    "Spell area +12%"
   ],
   [
    "4% tốc độ thi triển",
    "Cast speed +4%"
   ],
   [
    "Kỹ năng diện rộng có 20% cơ hội đẩy lùi khi trúng",
    "Area hits have 20% knockback chance"
   ],
   [
    "12% sát thương phép diện rộng",
    "Area spell damage +12%"
   ],
   [
    "30% diện tích phép nếu gần đây chưa thi triển phép",
    "Spell area +30% without recent spell casts"
   ]
  ]
 ],
 "medium59": [
  "Moderate Liturgy Affinity",
  "Curse",
  [
   [
    "12% hiệu suất tiêu hao năng lượng cho lời nguyền",
    "Curse mana cost efficiency +12%"
   ],
   [
    "12% diện tích lời nguyền",
    "Curse area +12%"
   ],
   [
    "+1 giới hạn lời nguyền",
    "Curse limit +1"
   ],
   [
    "12% hiệu lực lời nguyền",
    "Curse strength +12%"
   ],
   [
    "Có Arcane Surge khi đứng trên đất bị nguyền",
    "Cursed ground grants Arcane Surge"
   ]
  ]
 ],
 "greater4": [
  "Greater Entropy Affinity",
  "Chaos",
  [
   [
    "11% hiệu lực Withered",
    "Withered effect +11%"
   ],
   [
    "+17% kháng hỗn mang",
    "Chaos resist +17%"
   ],
   [
    "+1% kháng hỗn mang tối đa",
    "Chaos resist cap +1%"
   ],
   [
    "Nhận thêm 11% sát thương dưới dạng hỗn mang",
    "11% extra damage as chaos"
   ],
   [
    "37% hiệu lực Decay gây ra",
    "Decay inflicted +37%"
   ],
   [
    "Kháng hỗn mang của địch trong vùng hiện diện bằng 0",
    "Enemies in your presence have zero chaos resistance"
   ],
   [
    "+1 cấp mọi kỹ năng hỗn mang",
    "Chaos skill levels +1"
   ]
  ]
 ],
 "greater6": [
  "Greater Leadership Affinity",
  "Minion",
  [
   [
    "Lính có +20% mọi kháng nguyên tố",
    "Minion elemental resists +20%"
   ],
   [
    "Lính tăng 16% máu tối đa",
    "Minion life +16%"
   ],
   [
    "Lính tăng 18% sát thương",
    "Minion damage +18%"
   ],
   [
    "Lính hồi sinh nhanh hơn 12%",
    "Minion revival speed +12%"
   ],
   [
    "Lính sống thêm 4 giây sau khi máu về 0",
    "Minions survive for 4s at zero life"
   ],
   [
    "6% hiệu suất giữ chỗ kỹ năng triệu hồi",
    "Minion reservation efficiency +6%"
   ],
   [
    "Lính có trạng thái Gigantic",
    "Minions gain Gigantic"
   ]
  ]
 ],
 "greater8": [
  "Greater Anima Affinity",
  "Mana",
  [
   [
    "+60 năng lượng tối đa",
    "Maximum mana +60"
   ],
   [
    "Hồi dần 20% sát thương nhận vào thành năng lượng",
    "Mana recoup 20%"
   ],
   [
    "12% sát thương trừ vào năng lượng trước máu",
    "12% of damage hits mana first"
   ],
   [
    "3% tốc độ tái tạo năng lượng mỗi 10% năng lượng thiếu",
    "Mana regeneration rate +3% per 10% unfilled mana"
   ],
   [
    "6% năng lượng tối đa",
    "Maximum mana +6%"
   ],
   [
    "20% tốc độ hồi năng lượng",
    "Mana recovery rate +20%"
   ],
   [
    "Nhận Arcane Surge 8 giây sau khi tiêu tổng cộng 100% năng lượng tối đa",
    "8s Arcane Surge per full mana pool spent"
   ]
  ]
 ],
 "greater15": [
  "Greater Assault Affinity",
  "Attack",
  [
   [
    "16% sát thương tấn công",
    "Attack damage +16%"
   ],
   [
    "16% hiệu suất chi phí đòn đánh",
    "Attack cost efficiency +16%"
   ],
   [
    "20% chính xác",
    "Accuracy +20%"
   ],
   [
    "12% diện tích đòn đánh",
    "Attack area +12%"
   ],
   [
    "Tăng 1% tốc đánh cho mỗi đòn đã dùng gần đây, tối đa 12%",
    "Recent attacks add 1% attack speed each, capped at 12%"
   ],
   [
    "Miễn choáng nhẹ trong khi tấn công",
    "Light stun immunity during attacks"
   ],
   [
    "+1 cấp mọi kỹ năng tấn công",
    "Attack skill levels +1"
   ]
  ]
 ],
 "medium30": [
  "Moderate Aegis Affinity",
  "Energy Shield",
  [
   [
    "Khiên năng lượng bắt đầu nạp lại nhanh hơn 12%",
    "12% faster start of energy shield recharge"
   ],
   [
    "Tăng 16% khiên năng lượng tối đa",
    "16% increased maximum energy shield"
   ],
   [
    "Cộng 20% khiên năng lượng tối đa vào ngưỡng chịu trạng thái bất lợi",
    "Add 20% of maximum energy shield to ailment threshold"
   ],
   [
    "Cộng 20% khiên năng lượng tối đa vào ngưỡng choáng",
    "Add 20% of maximum energy shield to stun threshold"
   ],
   [
    "Hồi dần 10% sát thương vật lý nhận vào thành khiên năng lượng",
    "Recoup 10% of physical damage taken as energy shield"
   ]
  ]
 ],
 "greater17": [
  "Greater Defiance Affinity",
  "Resistance",
  [
   [
    "+12% mọi kháng nguyên tố",
    "+12% to all elemental resistances"
   ],
   [
    "Tăng 20% ngưỡng chịu trạng thái bất lợi nguyên tố",
    "20% increased elemental ailment threshold"
   ],
   [
    "+1% mọi kháng tối đa",
    "+1% to all maximum resistances"
   ],
   [
    "Giảm 30% thời gian trạng thái bất lợi trên bạn",
    "30% reduced ailment duration on you"
   ],
   [
    "Lời nguyền không thể hạ kháng nguyên tố của bạn",
    "Curses cannot lower your elemental resistances"
   ],
   [
    "Tăng 33% kháng nguyên tố",
    "33% increased elemental resistances"
   ],
   [
    "Nhận 5% sát thương vật lý từ đòn trúng dưới dạng sát thương của một nguyên tố ngẫu nhiên",
    "Take 5% of physical hit damage as damage of a random element"
   ]
  ]
 ]
}
 function jewel100(info,x,p,id,allocated){
  const slot='Jewel #'+id,j=p.tree.jewels[id]
  const panel=box('jewel100')
  info.append(panel)
  panel.append(el('b',[p.class||x.class,p.branch||x.branch,p.step?.name||p.name].filter(Boolean).join(' · ')))
  panel.append(el('strong',(art43.matched?.[j.unique]||p.gear[slot]||j.base)+' · '+(allocated?t('Đã phân điểm','Allocated'):t('Chưa phân điểm · Chỉ xem trước','Unallocated · Preview only'))))
  const skills=[...new Set(p.groups.map(g=>g[0]))].map(name=>({name,tags:skillMap[skillName47(name)]?.tags||[]}))
  const match=tags=>skills.filter(s=>tags.every(k=>s.tags.includes(k))&&(!s.tags.includes('Minion')||tags.includes('Minion')||tags.includes('Companion')))
  const rules={
   debuff_time_passed:['Hiệu ứng bất lợi trên bạn hết hạn nhanh hơn','Faster expiry of debuffs on you'],
   shade_maximum_life:['Máu tối đa của Shade','Shade maximum life'],
   'surpassing_chance_%_to_extract_up_to_an_additional_impale_stack':['Cơ hội vượt ngưỡng rút thêm một Impale','Surpassing chance for an extra Impale extraction'],
   ambushing_skill_damage:['Sát thương kỹ năng Ambushing','Ambushing skill damage','Ambushing'],
   empowered_attack_damage:['Sát thương đòn đánh được cường hóa','Damage with empowered attacks','Attack'],
   hit_damage_freeze_multiplier:['Tích lũy đóng băng','Freeze buildup'],
   projectile_chance_to_chain_1_extra_time_from_terrain:['Cơ hội đạn nảy thêm một lần từ địa hình','Chance of one extra projectile chain from terrain','Projectile'],
   'ailment_threshold_+_from_%_maximum_energy_shield':['Phần khiên năng lượng tối đa cộng vào ngưỡng chịu trạng thái','Maximum energy shield added to ailment threshold'],
   recoup_speed:['Tốc độ hồi phục dần từ sát thương nhận vào','Recoup speed'],
   damage_taken_goes_to_life_over_4_seconds:['Sát thương nhận vào được hồi dần thành máu','Damage recouped as life'],
   'leech_%_is_instant':['Phần hút được nhận ngay','Instant portion of leech'],
   'damaging_ailments_deal_damage_+%_faster':['Trạng thái gây sát thương tác động nhanh hơn','Faster damage from damaging ailments'],
   'glory_generation_+%_for_banners':['Tốc độ tạo Glory cho chiến kỳ','Glory generation for banners','Banner'],
   skill_cost_life_instead_of_mana:['Chi phí năng lượng kỹ năng chuyển sang máu','Skill mana cost converted to life'],
   hit_damage_pin_multiplier:['Tích lũy ghim chân','Pin buildup'],
   local_historic_abyss_jewel_conquered_attribute_passives_grant_all_attributes:['Mỗi nút thuộc tính bị chinh phục cộng thêm mọi thuộc tính','All attributes per conquered attribute node'],
   local_historic_abyss_jewel_conquered_small_passives_grant_physical_damage:['Sát thương vật lý trên mỗi nút nhỏ bị chinh phục','Physical damage per conquered small passive'],
   sand_disk_area_of_effect:['Diện tích hiệu ứng của đĩa cát','Sand Disk area of effect'],
   reduce_enemy_cold_resistance:['Xuyên kháng lạnh của địch','Cold resistance penetration'],
   sword_damage:['Sát thương khi dùng kiếm','Sword damage','Sword'],
   dagger_damage:['Sát thương khi dùng dao găm','Dagger damage','Dagger'],
   trap_damage:['Sát thương bẫy','Trap damage','Trap'],
   body_armour_evasion_rating:['Né tránh từ giáp thân','Body armour evasion'],
   mana_cost_efficiency:['Hiệu suất tiêu hao năng lượng','Mana cost efficiency'],
   spell_critical_strike_chance:['Tỉ lệ chí mạng của phép','Spell critical chance','Spell'],
   spear_critical_strike_multiplier:['Sát thương chí mạng của giáo','Spear critical damage bonus','Spear'],
   ignite_effect:['Hiệu lực thiêu đốt','Ignite magnitude'],
   poison_duration:['Thời gian nhiễm độc','Poison duration'],
   quarterstaff_attack_speed:['Tốc độ đánh với côn','Quarterstaff attack speed','Quarterstaff'],
   energy_shield_recharge_rate:['Tốc độ nạp lại khiên năng lượng','Energy shield recharge rate'],
   shock_duration:['Thời gian sốc','Shock duration'],
   ailment_chance:['Cơ hội gây trạng thái bất lợi','Ailment chance'],
   maximum_chaos_damage_resistance:['Kháng hỗn mang tối đa','Maximum chaos resistance'],
   damage_removed_from_mana_before_life:['Sát thương trừ vào năng lượng trước máu','Damage taken from mana before life'],
   additional_strength:['Sức mạnh cộng thêm','Additional strength'],
   additional_intelligence:['Trí tuệ cộng thêm','Additional intelligence'],
   crossbow_attack_speed:['Tốc độ đánh với nỏ','Crossbow attack speed','Crossbow'],
   reload_speed:['Tốc độ nạp đạn','Reload speed'],
   charm_duration:['Thời gian hiệu lực bùa','Charm duration'],
   shock_chance:['Cơ hội gây sốc','Shock chance'],
   totem_damage:['Sát thương vật tổ','Totem damage','Totem'],
   warcry_speed:['Tốc độ hô chiến','Warcry speed','Warcry'],
   armour_break_amount:['Lượng giáp phá được','Armour break amount'],
   blind_effect:['Hiệu lực làm mù','Blind effect'],
   placing_traps_cooldown_recovery:['Tốc độ hồi chiêu đặt bẫy','Trap placement cooldown recovery','Trap'],
   triggered_spell_spell_damage:['Sát thương phép được kích hoạt','Triggered spell damage','Spell','Trigger'],
   minion_resummon_speed:['Tốc độ triệu hồi lại lính','Minion resummon speed','Minion'],
   maximum_energy_shield_from_body_armour:['Khiên năng lượng từ giáp thân','Energy shield from body armour'],
   local_non_unique_item_explicit_prefix_mod_magnitudes:['Hiệu lực tiền tố trên chính viên ngọc','Prefix magnitude on this non-unique jewel'],
   local_non_unique_item_explicit_suffix_mod_magnitudes:['Hiệu lực hậu tố trên chính viên ngọc','Suffix magnitude on this non-unique jewel'],
   local_jewel_small_passive_in_radius_effect:['Hiệu lực nút nhỏ trong bán kính','Effect of small passives in radius'],
   local_jewel_notable_passive_in_radius_effect:['Hiệu lực nút lớn trong bán kính','Effect of notables in radius'],
   body_armour_permyriad_to_gain_as_physical_thorns_damage:['Giáp trên áo chuyển thành sát thương gai vật lý cộng thêm','Body armour rating gained as physical thorns damage'],
   minion_life_regeneration_rate_per_minute:['Máu tối đa lính hồi mỗi giây','Minion maximum life regenerated per second','Minion'],
   'damage_+%_while_shapeshifted':['Sát thương khi biến hình','Damage while shapeshifted'],
   'damage_+%_while_using_charm':['Sát thương trong thời gian dùng bùa','Damage during charm effect'],
   'damage_+%_while_in_presence_of_companion':['Sát thương khi trong vùng hiện diện của bạn đồng hành','Damage in companion presence'],
   'skill_speed_+%_while_shapeshifted':['Tốc độ dùng kỹ năng khi biến hình','Skill speed while shapeshifted'],
   'damage_+%_against_enemies_with_fully_broken_armour':['Sát thương lên địch bị phá giáp hoàn toàn','Damage against enemies with fully broken armour'],
   companion_damage:['Sát thương của bạn đồng hành','Companion damage','Companion'],
   attack_critical_strike_chance:['Tỉ lệ chí mạng khi tấn công','Attack critical hit chance','Attack'],
   crossbow_damage:['Sát thương khi dùng nỏ','Crossbow damage','Crossbow'],
   hazard_damage:['Sát thương vùng nguy hiểm','Hazard damage','Hazard'],
   block_chance:['Tỉ lệ đỡ đòn','Block chance'],
   shock_effect:['Hiệu lực sốc','Shock magnitude'],
   energy_generated:['Năng lượng tích cho kỹ năng kích hoạt','Energy generated for trigger skills'],
   ailment_threshold:['Ngưỡng chịu trạng thái bất lợi','Ailment threshold'],
   'damage_+%_to_rare_and_unique_enemies':['Sát thương lên kẻ địch hiếm và độc nhất','Damage against rare and unique enemies'],
   chance_to_fork_extra_projectile:['Cơ hội tạo thêm đạn khi phân nhánh','Chance for an extra projectile when forking','Projectile'],
   local_jewel_can_allocate_passives_from_int_start:['Cho phép phân điểm từ vị trí xuất phát Trí tuệ','Allows allocation from the Intelligence starting point'],
   local_jewel_can_allocate_passives_from_dex_start:['Cho phép phân điểm từ vị trí xuất phát Khéo léo','Allows allocation from the Dexterity starting point'],
   elemental_damage:['Sát thương nguyên tố','Elemental damage'],
   skill_effect_duration:['Thời gian hiệu lực kỹ năng','Skill effect duration','Duration'],
   critical_hit_damaging_ailment_effect:['Hiệu lực trạng thái gây sát thương từ đòn chí mạng','Magnitude of damaging ailments from critical hits'],
   unique_jewel_grants_x_voices_jewel_sockets:['Số ô ngọc bổ sung','Additional jewel sockets'],
   thorns_critical_strike_chance:['Tỉ lệ chí mạng cơ bản của sát thương gai','Base thorns critical hit chance'],
   'add_%_maximum_energy_shield_to_stun_threshold':['Phần khiên năng lượng tối đa cộng vào ngưỡng choáng','Maximum energy shield added to stun threshold'],
   maximum_rage:['Nộ tối đa','Maximum rage'],
   slow_potency:['Hiệu lực làm chậm','Slow magnitude'],
   spirit:['Tinh thần','Spirit'],
   skill_speed:['Tốc độ sử dụng kỹ năng','Skill speed'],
   cooldown_speed:['Tốc độ hồi chiêu','Cooldown recovery rate'],
   attack_critical_strike_multiplier:['Sát thương chí mạng của đòn tấn công','Attack critical damage bonus','Attack'],
   resist_all_elements:['Kháng mọi nguyên tố','All elemental resistances'],
   global_armour_evasion_energy_shield:['Giáp, né tránh và khiên năng lượng','Armour, evasion and energy shield'],
   life_leech_amount:['Lượng máu hút được','Life leech amount'],
   bow_damage:['Sát thương khi dùng cung','Bow damage','Bow'],
   local_unique_jewel_nearby_disconnected_passives_can_be_allocated:['Cho phép lấy điểm trong phạm vi mà không cần đường nối','Allows allocating nearby passives without connecting them'],
   local_jewel_can_allocate_passives_from_str_start:['Có thể phân điểm từ vị trí xuất phát Sức mạnh','Allows allocation from the Strength starting point'],
   attack_damage:['Sát thương đòn tấn công','Attack damage','Attack'],
   attack_speed:['Tốc độ đánh','Attack speed','Attack'],
   spell_damage:['Sát thương phép','Spell damage','Spell'],
   cast_speed:['Tốc độ thi triển','Cast speed','Spell'],
   minion_damage:['Sát thương của lính triệu hồi','Minion damage','Minion'],
   minion_attack_and_cast_speed:['Tốc độ đánh và thi triển của lính','Minion attack and cast speed','Minion'],
   minion_elemental_resistance:['Kháng nguyên tố của lính','Minion elemental resistance','Minion'],
   minion_critical_strike_multiplier:['Sát thương chí mạng của lính','Minion critical damage bonus','Minion'],
   minion_critical_strike_chance:['Tỉ lệ chí mạng của lính','Minion critical hit chance','Minion'],
   spell_critical_strike_multiplier:['Sát thương chí mạng của phép','Spell critical damage bonus','Spell'],
   critical_strike_multiplier:['Sát thương khi đánh chí mạng','Critical damage bonus'],
   critical_strike_chance:['Tỉ lệ chí mạng','Critical hit chance'],
   maximum_energy_shield:['Khiên năng lượng tối đa','Maximum energy shield'],
   maximum_mana:['Năng lượng tối đa','Maximum mana'],
   maximum_life:['Máu tối đa','Maximum life'],
   evasion_rating:['Chỉ số né tránh','Evasion rating'],
   physical_damage_reduction_rating:['Giáp','Armour'],
   movement_velocity:['Tốc độ di chuyển','Movement speed'],
   mana_regeneration_rate:['Tốc độ hồi năng lượng','Mana regeneration rate'],
   presence_area:['Diện tích vùng hiện diện','Presence area'],
   skill_area_of_effect:['Diện tích hiệu ứng kỹ năng','Skill area of effect','AoE'],
   projectile_speed:['Tốc độ bay của đạn','Projectile speed','Projectile'],
   projectile_damage:['Sát thương đạn đạo','Projectile damage','Projectile'],
   melee_damage:['Sát thương cận chiến','Melee damage','Melee'],
   spear_damage:['Sát thương khi dùng giáo','Damage with spears','Spear'],
   energy_shield_delay:['Giảm thời gian chờ nạp lại khiên năng lượng','Reduced energy shield recharge delay'],
   ailment_effect:['Hiệu lực trạng thái bất lợi','Ailment effect'],
   poison_effect:['Hiệu lực độc','Poison magnitude'],
   thorns_damage:['Sát thương phản đòn gai','Thorns damage'],
   you_cannot_be_hindered:['Miễn hiệu ứng cản trở (Hinder)','Cannot be Hindered'],
   'attack_speed_+%_if_rare_or_unique_enemy_nearby':['Tăng tốc độ đánh khi ở gần kẻ địch hiếm hoặc độc nhất','Increased attack speed near a rare or unique enemy','Attack'],
   local_jewel_can_allocate_passives_from_strint_start:['Cho phép phân điểm từ vị trí xuất phát Sức mạnh và Trí tuệ','Allows allocation from the Strength and Intelligence starting location'],
   lightning_damage_resistance:['Kháng sét','Lightning resistance'],
   'add_%_maximum_energy_shield_to_ailment_threshold':['Phần khiên năng lượng tối đa cộng vào ngưỡng chịu trạng thái bất lợi','Maximum energy shield added to ailment threshold'],
   impale_magnitude:['Hiệu lực xuyên xiên (Impale)','Impale magnitude'],
   energy_shield_from_focus:['Khiên năng lượng từ Focus đang trang bị','Energy shield from equipped Focus'],
   gain_x_rage_on_melee_hit:['Nộ nhận khi đánh trúng cận chiến','Rage gained on melee hit','Melee','Attack'],
   'maximum_mana_%_gained_on_kill':['Hồi năng lượng tối đa khi hạ địch','Maximum mana recovered on kill'],
   'recover_%_maximum_life_on_kill':['Hồi máu tối đa khi hạ địch','Maximum life recovered on kill'],
   'melee_damage_+%_if_youve_dealt_projectile_attack_hit_recently':['Tăng sát thương cận chiến khi gần đây đã đánh trúng bằng đòn tấn công đạn đạo','Increased melee damage after hitting with a projectile attack recently','Melee']
  }
  for(const [key,vi] of Object.entries({fire:'lửa',cold:'lạnh',lightning:'sét',physical:'vật lý',chaos:'hỗn mang'})){
   rules[key+'_damage']=['Sát thương '+vi,key+' damage',key[0].toUpperCase()+key.slice(1)]
   rules['non_skill_base_all_damage_%_to_gain_as_'+key]=['Nhận thêm sát thương dưới dạng '+vi,'Gain damage as extra '+key+' damage']
  }
  function showTags(parent,tags,heading){
   const list=box('combo88')
   parent.append(el('small',heading+' · '+tags.join(' + ')),list)
   for(const s of match(tags))list.append(box('chip88',icon(s.name),el('span',s.name)))
   if(!list.childElementCount)list.append(el('small',t('Chưa tìm thấy kỹ năng có đủ thẻ ở mốc này.','No matching skill tags found at this stage.')))
  }
  const raw=el('details')
  raw.append(el('summary',t('Chỉ số gốc của ngọc','Raw jewel stats')))
  let known=0
  for(const [group,stats] of Object.entries(j.stats||{}))for(const [key,value] of Object.entries(stats)){
   raw.append(el('div',key+' · '+value))
   const stem=key.replace(/^base_/,'').replace(/_[+%_-]+$/,'')
   const rule=rules[stem]
   if(key==='unique_jewel_specific_skill_level_+_level'){
    const code=stats['unique_jewel_specific_skill_level_+_skill'],name=jewelSkills101[code]
    if(name){
     known+=2
     const hits=skills.filter(s=>skillName47(s.name)===skillName47(name))
     const card=box('effect100 prism101',box('chip88',icon(name),el('b','+'+value+' '+t('cấp','levels')+' · '+name)))
     card.append(el('small',hits.length?t('Khớp kỹ năng chính trong mốc này','Matches a main skill at this stage'):t('Không thấy kỹ năng chính trùng tên ở mốc này. Kiểm tra kỹ năng do trang bị cấp.','No matching main skill in this stage. Check skills granted by gear.')))
     for(const hit of hits)card.append(el('span',hit.name))
     panel.append(card)
    }else panel.append(el('small',t('Chưa xác định kỹ năng được cộng cấp','Unknown skill receiving levels')+' · #'+code))
   }
   const selection=key.match(/^unique_jewel_conquerors_demand_(lesser|medium|greater)_affinity_selection$/)
   if(selection){
    const a=affinities101[selection[1]+value]
    if(a){
     known++
     const [name,tag,steps]=a
     const vi={Lightning:'Sét',Physical:'Vật lý',Mana:'Năng lượng',Evasion:'Né tránh','Energy Shield':'Khiên năng lượng',Speed:'Tốc độ',Attack:'Tấn công',Resistance:'Kháng',Minion:'Lính triệu hồi',Life:'Máu',Caster:'Thi triển phép',Curse:'Lời nguyền',Chaos:'Hỗn mang'}
     const card=box('effect100 affinity101',el('b',name),el('small',t('Thẻ trên trang bị · '+vi[tag],'Equipment tag · '+tag)))
     steps.forEach(([v,e],i)=>card.append(box('tier101',el('strong',t((i+1)+' món',(i+1)+(i?' items':' item'))),lang(v,e))))
     panel.append(card)
    }
   }
   if(key.startsWith('unique_jewel_grants_notable_hash_')&&!nodeBy.has(+value)){
    panel.append(box('missing103',el('b',t('Nút lớn chưa xác định','Unmatched notable')+' #'+value),lang('Cây hiện tại không có mã này. Khi mua Megalomaniac, kiểm tra cả tên các nút trên ngọc và phiên bản cây của tác giả.','This ID is absent from the current tree. Check the notable names on Megalomaniac and the author’s tree version before trading.')))
   }
   if(key.startsWith('unique_jewel_grants_notable_hash_')&&nodeBy.has(+value)){
    const node=nodeBy.get(+value)
    panel.append(box('effect100',el('b',t('Cấp nút lớn','Grants notable')+' · '+node[1]),passiveInfo25(node)))
    known++
   }
   if(key.includes('conquerors_demand_lesser_affinity_selection')){
    panel.append(box('effect100',el('b',"Pale Sovereign’s Demand · Affinity"),lang('Đếm số món đang mặc có ít nhất một dòng đúng thẻ yêu cầu. Một món có nhiều dòng cùng thẻ vẫn chỉ tính một lần cho mỗi Affinity. Kiểm tra thẻ trên ngọc trong game trước khi đổi trang bị. Các số bên dưới là mã lựa chọn.','Count equipped items with at least one modifier matching the required tag. Multiple matching modifiers on one item count once per affinity. Check the jewel tags in game before swapping gear. The numbers below are option IDs.'),link('https://poe2db.tw/us/Pale_Sovereigns_Demand','PoE2DB · Affinity')))
   }
   if(key.endsWith('around_keystone_hash')){
    const keyNode=nodeBy.get(+value)
    if(keyNode?.[3]!=='Keystone')panel.append(box('missing103',lang('Bản xuất thiếu mã nút trung tâm hợp lệ. Kiểm tra tên Keystone trên From Nothing trước khi mua để mở đúng cụm nút.','The export lacks a valid keystone ID. Check the keystone name on From Nothing before buying it to access the intended cluster.')))
    if(keyNode?.[3]==='Keystone')known++
    panel.append(box('effect100',el('b','From Nothing · '+(keyNode?.[3]==='Keystone'?keyNode[1]:t('Chưa rõ nút trung tâm','Unknown keystone'))),lang('Có thể dùng điểm để lấy các nút trong phạm vi quanh nút then chốt chỉ định mà không cần đường nối. Không thể dùng hiệu ứng này để lấy chính nút trung tâm.','Spend points on passives around the designated keystone without a connecting path. The keystone itself is excluded.'),link('https://poe2db.tw/us/From_Nothing','PoE2DB · From Nothing')))
   }
   if(key==='local_unique_jewel_alternate_tree_seed'){
    panel.append(box('missing103',lang('Khi đối chiếu ngọc, kiểm tra cả mã seed và biến thể Keystone. Các số dưới đây là mã của bản xuất, không phải điểm cộng.','Check both seed and keystone variant. The following numbers are export IDs, not bonuses.'),el('small',t('Phiên bản cây','Tree version')+' · '+(stats.local_unique_jewel_alternate_tree_version??'—')+' / Keystone · '+(stats.local_unique_jewel_alternate_tree_keystone??'—'))))
   }
   if(key==='local_unique_jewel_alternate_tree_seed')panel.append(box('effect100',el('b','Timeless Jewel · Seed '+value),lang('Ngọc thay đổi các nút trong bán kính theo mã seed. Kiểm tra từng nút trong game trước khi chọn.','Passives in range change with the seed. Check the transformed nodes in game before allocating.')))
   if(key==='local_jewel_effect_base_radius'){
    known++
    if(group!=='explicit'||!j.stats.implicit?.local_jewel_effect_base_radius)panel.append(el('small',t('Bán kính gốc trên cây','Original tree radius')+' · '+value))
   }
   if(key==='local_jewel_display_radius_change'||key==='local_jewel_variable_ring_radius_value'){
    const ring=key.includes('ring_radius')
    const size=(ring?[null,['rất nhỏ','very small'],['nhỏ','small'],['trung bình nhỏ','medium-small'],['trung bình','medium'],['trung bình lớn','medium-large'],['lớn','large'],['rất lớn','very large'],['khổng lồ','massive']]:[null,['trung bình','medium'],['lớn','large'],['rất lớn','very large']])[value]
    if(size){
     known++
     panel.append(box('effect100',el('b',ring?t('Chỉ áp dụng cho nút trên vành '+size[0],'Only passives on the '+size[1]+' ring'):t('Bán kính sau nâng cấp · '+size[0],'Upgraded radius · '+size[1]))))
    }
   }
   if(value===1&&['apply_blind_on_hit_while_ruby_sapphire_socketed','apply_debilitate_on_hit_while_emerald_sapphire_socketed'].includes(key)){
    known++
    const blind=key.includes('blind')
    panel.append(box('effect100',el('b',blind?t('Gây mù khi đánh trúng','Blind on hit'):t('Gây suy yếu khi đánh trúng','Debilitate on hit')),lang('Cần gắn cả '+(blind?'Ruby':'Emerald')+' và Sapphire trên cây. Xác nhận hai ô đã phân điểm trước khi tính hiệu ứng.','Requires both '+(blind?'Ruby':'Emerald')+' and Sapphire on the tree. Check both sockets are allocated.')))
   }
   if(!rule)continue
   known++
   const [vi,en,...tags]=rule
   const flag=key==='you_cannot_be_hindered'||key.startsWith('local_jewel_can_allocate_passives_from_')
   const amount=key.includes('permyriad')?value/100+'%':key.includes('per_minute')?value/60+'%':String(value)+(key.includes('%')?'%':'')
   const line=box('effect100',el('b',(flag?'':amount+' ? ')+t(vi,en)))
   if(group==='notablePassives'||group==='smallPassives')line.prepend(el('small',group==='notablePassives'?t('Trên từng nút lớn trong phạm vi · Cần phân điểm','Per allocated notable in radius'):t('Trên từng nút nhỏ trong phạm vi · Cần phân điểm','Per allocated small passive in radius')))
   if(tags.length)showTags(line,tags,t('Kỹ năng có thẻ phù hợp','Matching skill tags'))
   if(stem.includes('projectile_attack_hit_recently'))showTags(line,['Projectile','Attack'],t('Đòn cần đánh trúng trước','Hit first with'))
   panel.append(line)
  }
  if(raw.childElementCount===1){
   if(j.base==='Emerald'&&j.rarity==='rare'&&match(['Attack']).length){
    const tip=box('tip103',el('b',t('Atlas gợi ý · Tác giả chưa ghi chỉ số','Atlas suggestion · No author stats')),lang('Có thể tìm Emerald tăng tốc độ đánh để ra đòn nhanh hơn hoặc tăng sát thương đòn tấn công để đánh mạnh hơn. So sánh trên kỹ năng chính trước khi đổi.','Look for attack speed for faster attacks or attack damage for stronger hits. Compare your main skill before swapping.'))
    showTags(tip,['Attack'],t('Đối chiếu kỹ năng','Compare skills'))
    panel.append(tip)
    return
   }
   panel.append(el('p',t('Bản xuất không ghi chỉ số của viên ngọc này.','The export contains no stats for this jewel.')))
   return
  }
  if(known<raw.childElementCount-1||!known){
   raw.open=true
   panel.append(el('small',t('Có chỉ số chưa giải mã. Xem dữ liệu gốc bên dưới.','Some effects are unresolved. See the original data below.')))
  }
  panel.append(raw,el('small',t('Đối chiếu theo thẻ kỹ năng chính của mốc này. Kiểm tra vũ khí, điều kiện kích hoạt và chuyển đổi sát thương trước khi tính DPS.','Matches use main skill tags for this stage. Check weapons, trigger conditions and damage conversion before estimating DPS.')))
 }
 const passiveKeyNotes148={"52":["Zealot's Oath","Energy Shield does not Recharge","Life regeneration dư hồi ES, nhưng tắt Recharge ES. Kiểm tra nguồn Life regeneration và điều kiện hồi thật.","Excess life regeneration recovers ES while ES recharge is disabled. Check life regeneration and recovery conditions."],"9085":["Crimson Assault","Base Bleeding Duration is 1 second","Bleeding được Aggravated, mạnh hơn nhưng thời gian gốc rất ngắn. Cần kiểm tra tốc độ tái gây Bleed, không chỉ một đòn đơn lẻ.","Bleeds become aggravated and stronger but have a short base duration. Check reapplication rather than isolated hits only."],"11230":["Ritual Cadence","Invocation Skills cannot gain Energy while Triggering Spells","Đổi Invocation sang nhịp kích hoạt định kỳ và ngừng nhận Energy lúc đang kích hoạt. Kiểm tra tốc nạp/tiêu Energy theo dòng gốc.","Changes invocation cadence and disables energy gain while triggering. Check energy generation and spending under these rules."],"14540":["Unwavering Stance","Movement Speed bonus from Sprinting is halved","Chống Light Stun và giảm Heavy Stun buildup khi sprint, nhưng giảm bonus tốc chạy nước rút. Đọc đúng điều kiện sprint.","Prevents light stuns and reduces sprint heavy-stun buildup, but halves sprint movement bonus. Check the sprint condition."],"14793":["Embrace the Night","You have no Spirit","Bỏ Spirit để dùng Nightguard reservation theo sát thương nhận vào. Kiểm tra skill cần Spirit và thời gian giải phóng Nightguard.","Removes Spirit and introduces damage-driven Nightguard reservation. Check Spirit skills and reservation duration."],"16498":["Indomitable Will","maximum Mana to your Stun or Ailment Threshold instead","Đổi nguồn ES sang Mana của các modifier ngưỡng choáng/ailment chỉ định; không chuyển mọi chỉ số ES.","Those threshold modifiers use mana instead of ES; it is not a conversion of all ES stats."],"18684":["Avatar of Fire","Deal no Non-Fire Damage","Chuyển một phần sát thương sang lửa và cấm gây hệ còn lại. Kiểm tra sát thương chuyển đổi trước khi cộng nguồn vật lý/băng/sét/hỗn mang.","Converts part of damage to fire and forbids non-fire damage. Check conversion before counting other damage sources."],"19288":["Glancing Blows","Chance to Evade is Unlucky","Đổi phép thử Evasion thành Unlucky và Deflect thành Lucky. Đánh giá hai nguồn phòng thủ riêng, không cộng tỉ lệ thẳng.","Makes evasion unlucky and deflection lucky. Evaluate them separately rather than adding percentages."],"25100":["Oasis","Cannot use Charms","Bỏ toàn bộ Charm để tăng recovery từ Flask. Kiểm tra nguồn kháng trạng thái thay thế.","Gives up charms for flask recovery. Check alternative ailment protection."],"25520":["Resonance","Gain Power Charges instead of Frenzy Charges","Đổi vòng nhận điện tích. Kiểm tra cả loại Charge tạo ra và skill tiêu Charge; không cộng nguồn cũ hai lần.","Rotates which charges are gained. Check generation against charge-consuming skills; don't double count the old charge type."],"28492":["Iron Reflexes","Converts all Evasion Rating to Armour","Chuyển toàn bộ Evasion sang Armour. Đừng tính lại Evasion đó như một lớp né độc lập.","Converts all evasion to armour. Do not count that evasion again as a separate avoidance layer."],"32349":["Giant's Blood","Triple Attribute requirements of Martial Weapons","Cho kiếm/rìu/chùy hai tay vào một tay nhưng nhân ba yêu cầu thuộc tính Martial Weapon và giảm Life vốn có từ Strength. Kiểm tra từng bộ vũ khí.","Allows two-handed axes, maces and swords in one hand, with triple martial weapon requirements and reduced inherent strength life. Check each set."],"33255":["Emergency Aid","Companions use your Life Flasks","Companion dùng bình máu của bạn khi Low Life. Kiểm tra lượng charge còn cho chính nhân vật.","Companions use your life flasks at low life. Check charges available to your character."],"33369":["Vaal Pact","Cannot Recover Life other than from Leech","Mạnh lượng Leech nhưng chậm hơn; bỏ mọi hồi Life không phải Leech. Kiểm tra hit/leech liên tục, không dựa vào bình hoặc regen.","Increases leech amount while slowing it and forbids other life recovery. Check sustained hits/leech, not flasks or regeneration."],"33404":["Eternal Youth","Life Recharges instead of Energy Shield","Đổi Recharge từ ES sang Life và giảm hồi máu bằng bình. Không áp cách hồi ES cũ sau khi lấy nút.","Moves recharge from ES to life and reduces life flask recovery. Do not assume ES still recharges normally."],"33420":["Trarthan Ingenuity","consuming 10 Mana Flask charges","Grenade dùng được với Martial Weapon tay chính nhưng tiêu charge Mana Flask. Kiểm tra charge đủ trong lượt boss dài.","Allows grenades with main-hand martial weapons but costs mana flask charges. Check long-fight charge sustain."],"33979":["Conduit","Allies in your Presence gain that Charge instead","Điện tích sẽ chuyển sang đồng minh trong Presence thay vì nhân vật. Kiểm tra skill của bạn có cần tự tiêu Charge không.","Charges are given to allies in Presence instead of you. Check whether your own skills need to spend charges."],"34497":["Heartstopper","Take 50% more Damage over Time","Giảm DoT vừa bắt đầu nhưng tăng DoT đã kéo dài. Kiểm tra cách thoát vùng nguy hiểm và hồi phục dài hạn.","Reduces newly started DoT but increases prolonged DoT. Check escape and sustained recovery."],"37484":["Primal Hunger","No Rage effect","Tăng giới hạn và khả năng tái tạo Rage khi tiêu, nhưng bỏ hiệu ứng Rage tự thân. Cần cơ chế tiêu Rage phù hợp.","Raises maximum and regeneration after spending rage but removes its inherent effect. Check rage-spending mechanics."],"39935":["Necromantic Talisman","apply to your Minions instead of you","Bonus amulet chuyển sang minion thay vì bạn. Không tính modifier amulet cho cả hai đối tượng.","Amulet bonuses go to minions instead of you. Do not count them for both recipients."],"41861":["Trusted Kinship","two Companions of different types","Cho hai Companion khác loại, ưu đãi reservation Companion và giảm hiệu suất skill còn lại. Kiểm tra tổng Spirit.","Allows two different companions, improving their reservation efficiency while penalising others. Check total Spirit."],"42680":["Blackflame Covenant","Ignite inflicted with Fire Spells deals Chaos Damage","Fire Spell chuyển sát thương sang Chaos; Ignite từ Fire Spell gây Chaos. Phân biệt loại gem, loại damage thực tế và điều kiện Ignite.","Fire spells convert to chaos and their ignites deal chaos damage. Distinguish gem tags, actual damage and ignite conditions."],"44017":["Resolute Technique","Never deal Critical Hits","Tăng Accuracy nhưng cấm crit. Không đầu tư crit để tính DPS cho cấu hình này.","Doubles accuracy but prohibits critical hits. Do not count crit scaling for this setup."],"45202":["Ancestral Bond","Totems reserve 75 Spirit each","Đổi từ chi phí Charge sang dành riêng Spirit và tăng giới hạn Totem. Tính đủ Spirit cho các Totem đang dùng, không chỉ nhìn giới hạn.","Totems trade their charge requirement for Spirit reservation and a higher limit. Check Spirit for the actual totems in use."],"45918":["Mind Over Matter","All Damage is taken from Mana before Life","Mana chịu sát thương trước Life, nhưng hồi Mana bị giảm. Kiểm tra tốc hồi, Mana pool và chi phí skill đồng thời.","Damage is taken from mana before life, with reduced mana recovery. Check mana pool, recovery and skill costs together."],"46742":["Elemental Equilibrium","Create Lightning Infusion Remnants instead of Fire","Đổi vòng ba loại Infusion Remnants; không phải thêm cả ba cùng lúc. Kiểm tra chuỗi tạo/tiêu loại Remnant cụ thể.","Rotates the three infusion remnant types rather than adding all three. Check the exact generation/spending sequence."],"47759":["Whispers of Doom","Double Activation Delay of Curses","Cho thêm Curse nhưng gấp đôi độ trễ kích hoạt. Tính thời gian kích hoạt chứ không xem nguyền có hiệu lực ngay.","Allows an additional curse but doubles activation delay. Account for timing rather than immediate application."],"49363":["Wildsurge Incantation","have 75% less duration","Storm/Plant Spell đổi sát thương và chi phí lấy duration thấp hơn. Kiểm tra skill đúng thẻ và nhịp làm mới hiệu ứng.","Changes damage and cost of storm/plant spells at much shorter durations. Check tags and refreshing cadence."],"49547":["Scarred Faith","You cannot Recover Energy Shield to above Armour","ES phục hồi bằng cơ chế Recoup chỉ định, không Recharge/regen và giới hạn theo Armour. Kiểm tra cả giáp và nguồn giảm vật lý.","Uses the specified recoup mechanism, forbids ES recharge/regeneration and caps ES recovery by armour. Check armour and physical prevention."],"51749":["Blood Magic","Skill Mana Costs Converted to Life Costs","Chi phí Mana thành chi phí Life và không còn Mana. Kiểm tra hồi máu cùng chi phí từng lần dùng skill, không dùng phép tính Mana cũ.","Mana costs become life costs and mana is removed. Check life recovery and skill costs instead of the old mana budget."],"55048":["Pain Attunement","Hits against you have 50% more Critical Damage Bonus","Bonus sát thương có điều kiện bị hit khi Low Life, đổi lại nhận crit mạnh hơn. Không xem bonus luôn bật.","Damage is conditional on being hit at low life; incoming critical damage is stronger. Do not assume permanent uptime."],"55208":["Arcane Archery","less bonuses gained from Equipped Wand","Cho cầm Wand cùng Bow nhưng giảm hiệu lực bonus từ Wand. Kiểm tra trang bị và hiệu lực thực trong bộ vũ khí.","Allows a wand alongside a bow with reduced wand bonuses. Check the actual weapon set and effective bonuses."],"56349":["Chaos Inoculation","Maximum Life is 1","Máu tối đa thành 1, miễn Chaos và Bleeding. Phòng thủ phải dựa vào nguồn khác, ví dụ ES; kiểm tra cơ chế hồi phục.","Maximum life becomes one with chaos and bleeding immunity. Other defences, such as ES, and recovery become essential."],"56605":["Bulwark","Dodge Roll cannot Avoid Damage","Đổi né sát thương khi lăn thành giảm sát thương Hit lúc lăn. Không mặc định miễn nhiễm đòn đánh; xem đúng thời điểm lăn.","Rolls can no longer avoid damage and instead reduce hits during the roll. Do not treat rolling as immunity."],"57513":["Eldritch Battery","Mana Costs are Doubled","Chuyển ES tối đa sang Mana tối đa, đồng thời gấp đôi chi phí Mana. Kiểm tra tài nguyên và phòng thủ sau chuyển đổi.","Converts maximum ES to mana and doubles mana costs. Recheck resources and defences after conversion."],"59451":["Withering Disintegration","You deal no Damage over Time","Mục tiêu bị Wither của bạn nhận thêm Chaos Hit damage, nhưng nhân vật không gây Damage over Time. Không cộng phần DoT của Essence Drain hoặc Poison.","Targets affected by your Wither also take increased chaos hit damage, but you deal no damage over time. Do not count the DoT portions of Essence Drain or poison."],"61942":["Lord of the Wilds","non-Unique Sceptre while wielding a Talisman","Cho dùng Sceptre không Unique cùng Talisman, đổi lại giảm Spirit và hiệu suất dành riêng của non-minion skills. Kiểm tra đúng loại Sceptre.","Allows a non-unique sceptre alongside a talisman, at reduced Spirit and non-minion reservation efficiency. Check the precise item type."],"64601":["Hollow Palm Technique","both of your hand slots are empty","Điều kiện hai ô tay trống; sát thương không vũ khí dựa cấp skill, tốc đánh/crit có công thức theo Evasion/ES trên giáp. Không mặc định cùng bonus vũ khí.","Requires both hand slots empty. Unarmed damage uses skill level, while attack speed/crit scale from equipped armour evasion/ES. Do not assume weapon bonuses."]};

 const passiveRoles148=[
  ['offense','Sát thương / chuyển đổi','Damage & conversion','Các dòng liên quan sát thương hoặc chuyển đổi. So sánh loại damage thực, không cộng phần damage nhận vào.','Damage or conversion modifiers; check actual damage type and do not count incoming damage as output.',/\b(?:damage (?:with|from|converted|as|penetrates)|(?:increased|reduced|more|less) (?:\w+ ){0,5}damage|deal(?:s|t)? (?:\d+% )?(?:\w+ ){0,3}damage|penetrates?\b|as extra \w+ damage)\b/i],
  ['crit','Chí mạng','Critical strikes','Kiểm tra tỉ lệ và hệ số crit riêng; chỉ hiệu lực khi đúng đối tượng/điều kiện của dòng.','Check critical chance and bonus separately, with the stated target/condition.',/\bcritical (?:hit|strike|damage|chance)|\bcritical hits?\b|\bcritically\b/i],
  ['speed','Tốc đánh / thi triển','Attack & cast speed','Đọc đúng tốc độ đánh, thi triển hoặc action speed; không xem mọi dạng tốc độ là một.','Distinguish attack, cast and action speed; they are not interchangeable.',/\b(?:attack|cast|action) speed\b/i],
  ['ailment','Trạng thái / DoT','Ailments & DoT','Kiểm tra nguồn gây trạng thái, magnitude, duration và điều kiện mục tiêu.','Check ailment generation, magnitude, duration and target requirements.',/\b(?:ailments?|bleed(?:ing|s)?|poison(?:ed|s)?|ignite(?:d|s)?|shock(?:ed|s)?|freeze|frozen|chill|electrocut(?:e|ion|ed)|stun|daze|hinder|blind|maim|damage over time|withere?d?|corrupted blood|decay)\b/i],
  ['defense','Phòng thủ','Defences','Đọc giáp, né tránh, ES, kháng, block và damage taken riêng; không mặc định cap hoặc miễn nhiễm.','Read armour, evasion, ES, resistance, block and damage taken separately; do not assume caps or immunity.',/\b(?:armour|evasion|energy shield|resistances?|block(?:ed|ing)?|deflect(?:ed|ing|ion)?|damage taken|take [\d.]+% (?:less|more) damage|maximum life|damage reduction|guard|stun threshold|ailment threshold|immune|immunity)\b/i],
  ['recovery','Hồi phục / hút','Recovery & leech','Phân biệt phục hồi máu, ES, Mana, Leech, Recharge và flask; đọc mọi hạn chế.','Distinguish life, ES, mana, leech, recharge and flask recovery; read restrictions.',/\b(?:recover(?:y|ed|s)?|regenerat(?:e|ion|ing)|leech(?:ed|ing)?|recoup(?:ed|ing)?|recharge(?:s|d)?|flasks?|gain \d+ life|life on kill)\b/i],
  ['resource','Tài nguyên / chi phí','Resources & costs','Kiểm tra chi phí kỹ năng, Mana, Spirit, Charge, Rage và hiệu suất reservation; không suy ra đủ tài nguyên chỉ từ nút.','Check skill costs, mana, Spirit, charges, rage and reservation efficiency; nodes alone do not prove sustain.',/\b(?:mana|spirit|reserv(?:e|es|ation|ed)|rage|(?:frenzy|power|endurance) charges?|costs?|energy\b(?! shield)|glory|valour|nightguard|flask charges?)\b/i],
  ['minion','Minion / Companion','Minions & companions','Dòng dành cho lính hoặc đồng minh không mặc định áp dụng lên nhân vật; đối chiếu đúng người nhận hiệu ứng.','Modifiers for minions or allies do not automatically affect your character; check who receives them.',/\b(?:minions?|companions?|allies|totems?|squire)\b/i],
  ['weapon','Vũ khí / kiểu đòn','Weapon & attack conditions','Kiểm tra loại vũ khí trong chính bộ đang hoạt động và điều kiện đòn; không dùng bonus của bộ khác.','Check the weapon type in the active set and attack condition; do not carry over another set’s bonuses.',/\b(?:weapon|wield(?:ing)?|swords?|axes|axe|maces?|bows?|crossbows?|spears?|quarterstaves|quarterstaff|daggers?|flails?|unarmed|main hand|off hand|dual wield|one.hand(?:ed)?|two.hand(?:ed)?|martial|shield|parr(?:y|ied|ying))\b/i],
  ['attribute','Thuộc tính','Attributes','Đọc Strength, Dexterity, Intelligence thực đã chọn; nguồn thiếu lựa chọn không được tự gán.','Read the actual selected attributes; do not guess choices missing from the export.',/\b(?:strength|dexterity|intelligence|attributes?)\b/i],
  ['utility','Hỗ trợ / cơ động','Utility & movement','Đối chiếu phạm vi, cooldown, duration, movement và điều kiện kích hoạt; không mặc định uptime 100%.','Check area, cooldown, duration, movement and activation; do not assume full uptime.',/\b(?:movement speed|sprint(?:ing)?|dodge roll|area of effect|cooldown|duration|range|remnants?|presence|knockback|projectile speed|chain(?:s|ing)?|pierce|fork|skill level|grants? skill|trigger(?:s|ed|ing)?|curse|mark|warcry|aura|herald)\b/i]
 ];
 function passiveEffect148(snapshot,n){
  const id=+n[0],rule=rule19(n)||{},baseStats=String(n[2]||'').split(/\s*•\s*/).filter(Boolean);
  const classAlt=rule.classOptions?.[snapshot.branch]||rule.classOptions?.[snapshot.class]||null;
  const choices=rule.attributes?(rules19?.attributes||[]):(rule.options||[]);
  const hasChoice=Object.prototype.hasOwnProperty.call(snapshot.passiveOptions||{},id),want=hasChoice?snapshot.passiveOptions[id]:null;
  const selectedChoice=hasChoice?choices.find(o=>o.id!=null&&String(o.id)===String(want)):null;
  const choiceState=choices.length?(selectedChoice?'exact':hasChoice?'unmatched':'missing'):(hasChoice?'unmatched':'none');
  const effect=selectedChoice||classAlt||null;
  let lines=selectedChoice?(Array.isArray(selectedChoice.stats)?selectedChoice.stats:[]):(classAlt?.stats?.length?classAlt.stats:baseStats);
  const unresolved=choiceState==='missing'||choiceState==='unmatched';
  if(!Array.isArray(lines))lines=String(lines||'').split(/\s*•\s*/);
  lines=lines.filter(Boolean);
  return {id,n,rule,baseName:n[1],name:effect?.name||n[1],branch:effect?.branch||n[7]||'',kind:n[3],lines,effect,choices,selectedChoice,want,choiceState,unresolved,hasChoice};
 }
 function passiveRequirements148(row){
  const rule=row.rule||{},out=[],nodeLabel=id=>{const n=nodeBy.get(+id);return (n?.[1]||t('Nút','Node'))+' #'+id};
  if(rule.isOnlyWeaponSet)out.push([t('Chỉ thuộc bộ vũ khí','Weapon-set-only node'),t('Metadata giới hạn node này theo bộ vũ khí.','Metadata restricts this node to a weapon set.')]);
  if(rule.isFreeAllocate)out.push([t('Không tốn điểm theo metadata','Free allocation in metadata'),t('Không dùng số ID để suy ra tổng điểm tiêu.','Do not infer spent points from raw ID count.')]);
  if(rule.unlockConstraint?.ascendancy)out.push([t('Yêu cầu chuyên chức','Ascendancy prerequisite'),rule.unlockConstraint.ascendancy]);
  if(rule.unlockConstraint?.nodes?.length)out.push([t('Nút điều kiện','Required nodes'),rule.unlockConstraint.nodes.map(nodeLabel).join(' · ')]);
  if(rule.parent)out.push([t('Nút cha','Parent node'),nodeLabel(rule.parent)]);
  if(rule.variantRequirement){const v=rule.variantRequirement;out.push([t('Biến thể điều kiện','Required variant'),nodeLabel(v.nodeId)+(v.effectId?' · '+t('Mã hiệu ứng','Effect ID')+' #'+v.effectId:'')])}
  if(row.selectedChoice?.gate?.length)out.push([t('Điều kiện lựa chọn đã ghi','Recorded choice prerequisites'),row.selectedChoice.gate.map(nodeLabel).join(' · ')]);
  return out;
 }
 function passiveRoleCodes148(row){
  if(row.unresolved)return row.rule.attributes?['attribute']:['unresolved'];
  if(row.kind==='Jewel')return ['jewel'];
  if(['Class','Ascendancy','Image'].includes(row.kind))return ['marker'];
  const joined=row.lines.join(' • ');
  const outputLines=row.lines.filter(s=>!/\b(?:damage taken|take (?:[\d.]+% )?(?:less|more) damage|hits? (?:against you|you take)|enemies? (?:deal|hit you)|armour also applies|evasion rating also grants)\b/i.test(s)).join(' • ');
  const matches=passiveRoles148.filter(r=>r[5].test(r[0]==='offense'?outputLines:joined)).map(r=>r[0]);
  if(!matches.length)matches.push('other');
  return matches;
 }
 function passiveRelated148(row,skills){
  if(row.unresolved||!row.lines.length||!skills.length)return [];
  // Only mention directly shared tag words. This is a cross-reference, never an assertion of synergy.
  const direct=[['Minion',/\bminions?\b/i],['Companion',/\bcompanions?\b/i],['Totem',/\btotems?\b/i],['Trap',/\btraps?\b/i],['Grenade',/\bgrenades?\b/i],['Attack',/\battacks?\b/i],['Spell',/\bspells?\b/i],['Melee',/\bmelee\b/i],['Projectile',/\bprojectiles?\b/i],['Sword',/\bswords?\b/i],['Bow',/\bbows?\b/i],['Crossbow',/\bcrossbows?\b/i],['Spear',/\bspears?\b/i],['Quarterstaff',/\bquarterstaf(?:f|ves)\b/i],['Mace',/\bmaces?\b/i],['Axe',/\baxes?\b/i],['Dagger',/\bdaggers?\b/i],['Flail',/\bflails?\b/i],['Curse',/\bcurses?\b/i],['Mark',/\bmarks?\b/i],['Aura',/\bauras?\b/i],['Warcry',/\bwarcr(?:y|ies)\b/i],['Herald',/\bheralds?\b/i],['Channelling',/\bchannell?ing\b/i],['Fire',/\bfire damage\b/i],['Cold',/\bcold damage\b/i],['Lightning',/\blightning damage\b/i],['Chaos',/\bchaos damage\b/i],['Physical',/\bphysical damage\b/i]];
  const tags=new Set();
  for(const s of row.lines){
   // Avoid matching attack/spell words that describe incoming damage or an allied actor.
   if(/\b(?:against you|damage (?:you|taken)|hits? you take|enemies? that hit you|enemies? deal)\b/i.test(s))continue;
   const allied=/\b(?:minions?|companions?|allies|totems?)\b/i.test(s);
   for(const [tag,re] of direct){
    if(allied&&['Attack','Spell','Melee','Projectile','Fire','Cold','Lightning','Chaos','Physical'].includes(tag))continue;
    if(re.test(s))tags.add(tag);
   }
  }
  return skills.map(s=>({name:s.name,tags:s.tags.filter(tag=>tags.has(tag))})).filter(s=>s.tags.length);
 }
 const passiveNoteArtImages148=new Map();
 function passiveNoteIcon148(row){
  const wrap=box('passiveIcon148');wrap.dataset.passiveArt='pending';
  const missing=()=>{wrap.dataset.passiveArt='missing';wrap.replaceChildren(el('small',t('Chưa có ảnh','No image')))};
  function paint(){
   const n=row.n,meta=visual15?.n?.[row.id];
   let key=null;
   if(row.kind==='Jewel')key=visual15?.frame?.JewelFrameAllocated;
   else if(!['Class','Ascendancy','Image'].includes(row.kind))key=row.effect?.icon?.[0]??meta?.[2];
   const rect=key!=null&&key>=0?visual15?.rect?.[key]:null;
   let src=rect?'/tree-art/ggg-'+visual15.sheets[rect[0]]+'.webp':null;
   if(!src&&n[8]!=null&&!['Class','Ascendancy','Image'].includes(row.kind))src='/art/passive/'+n[8];
   if(!src){missing();return}
   const canvas=el('canvas');canvas.width=canvas.height=64;canvas.setAttribute('role','img');canvas.setAttribute('aria-label',row.name);canvas.title=row.name+' · #'+row.id;wrap.replaceChildren(canvas);
   let img=passiveNoteArtImages148.get(src);
   if(!img){img=new Image();passiveNoteArtImages148.set(src,img);img.src=src}
   const draw=()=>{if(!img.naturalWidth){missing();return}
    try{const ctx=canvas.getContext('2d');ctx.clearRect(0,0,64,64);
     if(rect){ctx.save();ctx.beginPath();ctx.arc(32,32,31,0,Math.PI*2);ctx.clip();const scale=Math.min(60/rect[3],60/rect[4]);const w=rect[3]*scale,h=rect[4]*scale;ctx.drawImage(img,rect[1],rect[2],rect[3],rect[4],(64-w)/2,(64-h)/2,w,h);ctx.restore()}
     else ctx.drawImage(img,0,0,img.naturalWidth,img.naturalHeight,0,0,64,64);
     wrap.dataset.passiveArt='loaded';wrap.dataset.artSource=src;wrap.dataset.artRect=rect?String(key):'item';
    }catch{missing()}
   };
   if(img.complete)draw();else{img.addEventListener('load',draw,{once:true});img.addEventListener('error',missing,{once:true})}
  }
  if(visual15)paint();else init15().then(()=>{if(wrap.isConnected)paint()});
  return wrap;
 }

 function passiveStageNotes148(x,p,stage,snapshot,ids,locate,canvas){
  const wrapper=box('passiveStage148'),guidePatch=x.patch||t('Chưa ghi phiên bản','Patch unrecorded');
  wrapper.dataset.passiveStage148=String(p?.sourceVariantId||p?.name||stage?.name||'none');
  wrapper.dataset.passiveTreeVariant=String(p?.tree?.name||p?.name||stage?.name||'none');
  wrapper.dataset.passiveSource=p?'export':stage.suggestion?'atlas-example':'unavailable';
  const sets=new Map([['0',new Set((snapshot.nodes||[]).map(Number))],...Object.entries(snapshot.weaponNodes||{}).map(([key,a])=>[key,new Set((a||[]).map(Number))])]);
  const known=[],unknown=[];
  for(const v of ids){const id=Number(v),node=nodeBy.get(id);if(!node){unknown.push(v);continue}
   const row=passiveEffect148(snapshot,node);row.scope=[...sets].filter(([,s])=>s.has(id)).map(([key])=>key);
   row.roles=passiveRoleCodes148(row);row.requirements=passiveRequirements148(row);
   known.push(row);
  }
  const scopeName=k=>k==='0'?t('Chung','Shared'):t('Bộ vũ khí ','Weapon set ')+k;
  const unresolved=known.filter(r=>r.unresolved),unselectedAttr=unresolved.filter(r=>r.rule.attributes).length,unselectedOther=unresolved.length-unselectedAttr;
  const idSet148=new Set([...ids].map(Number));const sourceOnlyChoices=Object.keys(snapshot.passiveOptions||{}).filter(k=>!idSet148.has(+k));
  const nativeMissing148=Array.isArray(p?.sourceMissingNativeIds)?p.sourceMissingNativeIds:[],excluded148=Array.isArray(p?.skippedBranches)?p.skippedBranches:[],importMissing148=Math.max(Number(p?.missing)||0,nativeMissing148.length,excluded148.length);
  const branches=known.filter(r=>r.branch&&!['Class','Ascendancy','Image'].includes(r.kind));
  wrapper.dataset.nDistinct=String(ids.size);wrapper.dataset.nKnown=String(known.length);wrapper.dataset.nMissing=String(unknown.length);wrapper.dataset.nUnresolved=String(unresolved.length);
  wrapper.append(el('h4',t('Ghi chú cây Passive theo mốc','Stage-specific passive notes')),lang(
   'Đọc các nút đúng ID trong mốc này, gồm bộ vũ khí và lựa chọn được ghi. Nhóm bên dưới giải thích cơ chế theo dữ liệu nút, không phải lời khuyên được tác giả xác nhận hoặc kết quả DPS.',
   'Inspect exact node IDs in this stage, including weapon sets and recorded choices. Groups explain node mechanics; they are neither author-verified advice nor DPS results.'
  ));
  if(!ids.size){
   wrapper.append(box('pnoteWarning148',el('strong',t('Nguồn chưa cung cấp điểm Passive cho mốc này','No source passive allocation for this stage')),lang('Không có danh sách điểm để phân tích. Cây và thông tin kỹ năng có thể xem riêng, nhưng không tự suy ra tuyến đi từ class hoặc tên build.','No allocation list is available to analyse. You can inspect the class tree and gems separately, but no route is inferred from the build name or class.')));
   const bar=box('passiveQuick148',el('strong',t('Ghi chú Passive','Passive notes')),el('small',t('Mốc này chưa có điểm nguồn.','No source points in this stage.')));
   bar.append(btn(t('Xem chi tiết','See details'),()=>wrapper.scrollIntoView({block:'start'})));
   return {quick:bar,detail:wrapper};
  }
  const sourceLabel=p?t('Các ID đã nhập từ bản xuất','Imported export IDs'):t('Lộ trình mẫu Atlas (không phải tác giả)','Atlas example, not author allocation');
  const metric=(label,number)=>box('pnoteMetric148',el('small',label),el('strong',String(number)));
  const summary=box('pnoteMetrics148',metric(t('ID trên cây đã nhập','Distinct imported IDs'),ids.size),metric(t('Có metadata','Matched metadata'),known.length),metric(t('Chuyên chức','Ascendancy nodes'),branches.length),metric(t('Lựa chọn chưa rõ','Unresolved choices'),unresolved.length));
  const variant=p?.tree?.name,stageLabel=p?.name||stage?.name||t('Mốc mẫu Atlas','Atlas sample');
  wrapper.append(el('small',t('Mốc đang xem','Current stage')+': '+phaseName(String(stageLabel))+(variant?' · '+t('Biến thể cây','Tree variant')+': '+phaseName(String(variant)):'')),el('small',sourceLabel+' · '+t('Phiên bản nguồn','Source patch')+': '+guidePatch+(p?.version?' · '+t('Phiên bản tệp','Export version')+': '+p.version:'')+' · GGG/PoB '+(rules19?.meta?.patch||'—')),summary);
  if(Number.isFinite(p?.sourceCounts?.uniqueAll)&&p.sourceCounts.uniqueAll!==ids.size)wrapper.append(el('small',t('Tệp gốc báo','Native export reports')+' '+p.sourceCounts.uniqueAll+' '+t('ID khác nhau; sau nhập hiện có','distinct IDs; imported stage has')+' '+ids.size+'. '+t('Đối chiếu cảnh báo nguồn.','Check provenance warnings.')));
  const weaponSummary=box('pnoteScopes148');
  for(const [key,set] of sets){if(!set.size&&key!=='0')continue;weaponSummary.append(metric(scopeName(key),set.size))}
  const repeated=known.filter(r=>r.scope.length>1);
  if(repeated.length)weaponSummary.append(metric(t('Trùng nhiều bộ','IDs shared by lists'),repeated.length));
  wrapper.append(weaponSummary,el('small',t('Đếm ID, không phải điểm đã tiêu. ID trùng nhiều danh sách chỉ tính một lần tổng. Không xác nhận đường nối, yêu cầu vũ khí hay đủ cấp.','Counts are IDs, not spent points. An ID in several lists counts once overall. Connectivity, weapon eligibility and level requirements are not validated.')));
  if(unresolved.length||unknown.length||importMissing148||!p||!rules19){
   const msg=box('pnoteWarning148');
   if(!p)msg.append(lang('Đây chỉ là tuyến mẫu do Atlas tạo. Không dùng để khẳng định tác giả đã cộng những điểm này.','This is an Atlas example. It is not evidence that the author allocated these nodes.'));
   if(!rules19)msg.append(lang('Chưa tải được bảng điều kiện/lựa chọn. Chỉ đọc dữ liệu node gốc, không xác nhận hiệu ứng biến thể.','The choice/prerequisite table is unavailable. Only base node data is shown; variant effects are unverified.'));
   if(unresolved.length)msg.append(el('strong',t('Chưa rõ lựa chọn: ','Unresolved selections: ')+unresolved.length),lang('Trong '+unselectedAttr+' nút thuộc tính và '+unselectedOther+' nút lựa chọn khác, tệp chưa ghi hoặc mã chưa khớp. Không tự cộng Strength/Dexterity/Intelligence hay hiệu ứng khác; mở từng nút để xem phương án có thật.','For '+unselectedAttr+' attribute and '+unselectedOther+' other choice nodes, a selection is absent or not matched. No attribute or alternative effect is assumed; expand individual nodes to inspect actual options.'));
   if(importMissing148)msg.append(lang('Tệp/chuyển đổi nguồn còn '+importMissing148+' mã chưa khớp hoặc đã loại; xem cảnh báo nguồn trước khi dùng mốc này.','The source/import has '+importMissing148+' unmatched or excluded IDs; read its provenance warning before using this stage.'));
   if(unknown.length)msg.append(lang('ID chưa có trong cây hiện tại: '+unknown.join(', '),'IDs missing from the current tree: '+unknown.join(', ')));
   wrapper.append(msg);
  }
  const mainSkills=[];
  for(const group of p?.groups||[]){
   if(!Array.isArray(group)||typeof group[0]!=='string')continue;
   const raw=group[0],lookup=skillMap?.[raw]||skillMap?.[skillName47(raw)];
   if(lookup&&Array.isArray(lookup.tags)&&!mainSkills.some(y=>y.name===lookup.name))mainSkills.push({name:lookup.name,tags:lookup.tags});
  }
  const roleLabels=Object.fromEntries(passiveRoles148.map(r=>[r[0],r]));
  const roleTitle=code=>({unresolved:t('Lựa chọn chưa rõ','Unresolved choice'),jewel:t('Ô ngọc','Jewel socket'),marker:t('Mốc / điểm xuất phát','Marker/start'),other:t('Hiệu ứng khác','Other effects')}[code]||t(roleLabels[code]?.[1]||code,roleLabels[code]?.[2]||code));
  const typeName=kind=>t({Keystone:'Nút then chốt',Notable:'Nút lớn',Small:'Nút nhỏ',Attribute:'Thuộc tính',Jewel:'Ô ngọc',Ascendancy:'Mốc chuyên chức',Class:'Điểm xuất phát',Image:'Biểu tượng'}[kind]||kind,kind);
  const score=row=>(row.kind==='Keystone'?100:row.branch&&row.kind==='Notable'?90:row.kind==='Notable'?70:row.unresolved?60:row.kind==='Jewel'?45:row.kind==='Attribute'?20:10);
  const ordered=[...known].sort((a,b)=>score(b)-score(a)||a.name.localeCompare(b.name)||a.id-b.id);
  const counts=new Map();
  for(const row of known)for(const role of row.roles)counts.set(role,(counts.get(role)||0)+1);
  const roleCodes=[...counts.keys()].sort((a,b)=>(counts.get(b)-counts.get(a)));
  const exactText=(target,line)=>{
   const p=el('p',null,'pnoteLine148');p.dataset.statEn=line;
   const vi=passiveStats25?.[line],language=AtlasI18n.language;
   if(language!=='en'&&vi&&vi!==line)p.append(el('span',vi,'pnoteVi148'));
   p.append(el('span',line,'pnoteEn148'));target.append(p);
  };
  function card(row,{compact=false}={}){
   const c=box('pnoteNode148'),head=box('pnoteNodeHead148'),identity=box('pnoteNodeIdentity148'),roleChip=box('pnoteTags148');
   c.dataset.passiveNoteId=String(row.id);c.dataset.passiveNoteScope=row.scope.join(',');c.dataset.passiveNoteChoice=row.choiceState;c.dataset.passiveNoteKind=row.kind;
   identity.append(el('strong',row.name),el('small',typeName(row.kind)+' · #'+row.id+(row.branch?' · '+row.branch:'')));
   if(row.baseName!==row.name)identity.append(el('small',t('Nút gốc','Base node')+': '+row.baseName));
   if(row.scope.length)identity.append(el('small',row.scope.map(scopeName).join(' · ')));
   head.append(passiveNoteIcon148(row),identity);
   const centerButton=btn(t('Xem trên cây','Locate node'),()=>{locate(row.n);canvas.scrollIntoView({block:'center',behavior:'auto'})},'pnoteLocate148');
   centerButton.setAttribute('aria-label',t('Xem nút ','Locate node ')+row.name+' #'+row.id);head.append(centerButton);c.append(head);
   if(row.roles.length){for(const code of row.roles)roleChip.append(el('span',roleTitle(code)));c.append(roleChip)}
   if(row.choiceState==='exact')c.append(el('small',t('Lựa chọn tệp nguồn','Source choice')+': '+row.selectedChoice.name+' · #'+row.selectedChoice.id,'pnoteExact148'));
   if(row.unresolved)c.append(el('strong',row.choiceState==='unmatched'?t('Mã lựa chọn chưa khớp','Unmatched choice ID')+' · #'+row.want:t('Nguồn chưa ghi lựa chọn','No choice recorded'),'pnoteMissing148'));
   const stats=box('pnoteStats148');
   if(row.unresolved&&row.lines.length)stats.append(el('small',t('Mô tả nút gốc, không tính là hiệu ứng đã chọn','Base-node text, not a chosen effect')));
   if(row.lines.length)for(const line of row.lines)exactText(stats,line);
   else stats.append(el('small',row.kind==='Jewel'?t('Đây là vị trí ô ngọc; hiệu ứng phụ thuộc ngọc gắn.','This is a socket; effects depend on the jewel inserted.'):t('Metadata không có dòng stat riêng.','No separate stat text in metadata.')));
   c.append(stats);
   if(!row.unresolved){
    const km=passiveKeyNotes148[row.id],joined=row.lines.join(' • ');
    if(row.kind==='Keystone'&&km&&row.baseName===km[0]&&joined.toLowerCase().includes(km[1].toLowerCase()))
     c.append(box('pnoteMechanic148',el('strong',t('Lưu ý cơ chế','Mechanic note')),lang(km[2],km[3])));
    else if(row.kind==='Keystone')
     c.append(box('pnoteMechanic148',lang('Đọc toàn bộ các dòng vì nút then chốt có thể thay đổi cơ chế hoặc thêm đánh đổi. Không chỉ nhìn một con số tăng sát thương.','Read every line: a keystone can alter mechanics or introduce a trade-off, not just a damage increase.')));
    else if(!compact){
     const noteRole=row.roles.find(code=>roleLabels[code]);
     if(noteRole){const role=roleLabels[noteRole];c.append(el('small',t(role[3],role[4]),'pnoteMechanicMini148'))}
    }
    if(row.lines.some(s=>/\b(?:if|while|when|unless|recently|against|per |on hit|on kill|cannot|never|instead|only|at low life|at full life)\b/i.test(s)))
     c.append(el('small',t('Có điều kiện hoặc đánh đổi trong các dòng trên. Không mặc định hiệu lực luôn bật.','The lines include a condition or trade-off. Do not assume permanent uptime.'),'pnoteConditional148'));
    const links=passiveRelated148(row,mainSkills);
    if(links.length){
     const hint=box('pnoteSkillMatch148',el('small',t('Đối chiếu từ khóa thẻ với skill nguồn (không xác nhận tương tác)','Shared tag words in source skills (not an interaction guarantee)')));
     for(const s of links.slice(0,6))hint.append(el('span',s.name+' · '+s.tags.join('/')));
     if(links.length>6)hint.append(el('small','+'+(links.length-6)+' '+t('kỹ năng khác','other skills')));
     c.append(hint)
    }
   }
   if(row.requirements.length){
    const requirements=el('details',null,'pnoteSub148');requirements.append(el('summary',t('Điều kiện theo metadata','Metadata requirements')+' · '+row.requirements.length));
    for(const [label,value] of row.requirements)requirements.append(box('pnoteReq148',el('b',label),el('span',value)));
    requirements.append(el('small',t('Đây là điều kiện của node, không phải xác nhận bản xuất hợp lệ.','These are node prerequisites, not a validation of the build export.')));c.append(requirements);
   }
   if(row.choices.length){
    const choices=el('details',null,'pnoteSub148');choices.append(el('summary',t('Các lựa chọn thật','Available recorded choices')+' · '+row.choices.length));
    for(const option of row.choices){
     const line=box('pnoteOption148');line.dataset.optionId=String(option.id);line.classList.toggle('current148',row.selectedChoice?.id===option.id);
     line.append(el('strong',(row.selectedChoice?.id===option.id?'✓ ':'')+option.name+' · #'+option.id));
     for(const stat of option.stats||[])exactText(line,stat);
     if(option.gate?.length)line.append(el('small',t('Điều kiện','Prerequisite')+': '+option.gate.map(id=>(nodeBy.get(+id)?.[1]||t('Nút','Node'))+' #'+id).join(' · ')));
     choices.append(line)
    }
    choices.append(el('small',t('Chỉ xem lựa chọn. Ghi chú không phân bổ hoặc sửa cây cá nhân.','Read-only choices. Notes do not allocate or edit a personal tree.')));c.append(choices);
   }
   if(row.kind==='Jewel'){
    const item=p?.tree?.jewels?.[row.id],label=p?.gear?.['Jewel #'+row.id]||item?.base;
    c.append(el('small',label?t('Ngọc nguồn','Source jewel')+': '+label:t('Chỉ thấy vị trí ô; chưa có tên ngọc trong nguồn.','Socket location only; source jewel is unspecified.')));
   }
   return c;
  }
  const details=el('details',null,'pnoteList148');details.append(el('summary',t('Tra cứu mọi nút trong mốc','Inspect every stage node')+' · '+known.length));
  const search=el('input');search.type='search';search.placeholder=t('Tìm tên, ID hoặc stat…','Search name, ID or stat…');search.setAttribute('aria-label',search.placeholder);
  const scopeSelect=el('select');scopeSelect.setAttribute('aria-label',t('Lọc theo bộ/loại nút','Filter by scope/type'));
  for(const [value,label] of [['all',t('Tất cả phạm vi','All scopes')],['0',scopeName('0')],...([...sets.keys()].filter(k=>k!=='0').map(k=>[k,scopeName(k)])),['branch',t('Chuyên chức','Ascendancy')],['keystone',t('Nút then chốt','Keystones')],['notable',t('Nút lớn','Notables')],['unresolved',t('Lựa chọn chưa rõ','Unresolved choices')],['jewel',t('Ô ngọc','Jewel sockets')]])scopeSelect.append(new Option(label,value));
  const roleSelect=el('select');roleSelect.setAttribute('aria-label',t('Lọc theo cơ chế','Filter by mechanic'));roleSelect.append(new Option(t('Tất cả nhóm cơ chế','All mechanic groups'),'all'));
  for(const code of roleCodes)roleSelect.append(new Option(roleTitle(code)+' · '+counts.get(code),code));
  const filters=box('pnoteFilters148',search,scopeSelect,roleSelect),result=box('pnoteGrid148'),label=el('strong',null,'pnoteCount148'),pages=box('pnotePages148');
  details.append(filters,label,result,pages);let page=0;const pageSize=24;
  function render(){
   if(!details.open)return;
   const key=search.value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replaceAll('đ','d').trim();
   const terms=key.split(/\s+/).filter(Boolean),scope=scopeSelect.value,role=roleSelect.value;
   const all=ordered.filter(row=>{
    if(scope!=='all'&&((scope==='branch'&&!row.branch)||(scope==='keystone'&&row.kind!=='Keystone')||(scope==='notable'&&row.kind!=='Notable')||(scope==='jewel'&&row.kind!=='Jewel')||(scope==='unresolved'&&!row.unresolved)||(/^\d+$/.test(scope)&&!row.scope.includes(scope))))return false;
    if(role!=='all'&&!row.roles.includes(role))return false;
    const hay=[row.id,row.name,row.baseName,row.branch,row.kind,...row.lines,...row.lines.map(s=>passiveStats25?.[s]||''),...row.choices.map(o=>o.name)].join(' ').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replaceAll('đ','d');
    if(/^#?\d+$/.test(key))return row.id===Number(key.replace('#',''));
    return terms.every(v=>hay.includes(v));
   });
   const max=Math.max(1,Math.ceil(all.length/pageSize));page=Math.max(0,Math.min(page,max-1));label.textContent=all.length+' / '+known.length+' · '+t('Trang','Page')+' '+(page+1)+' / '+max;
   result.replaceChildren(...all.slice(page*pageSize,(page+1)*pageSize).map(r=>card(r)));
   if(!all.length)result.append(el('p',t('Không có node phù hợp','No matching node')));
   const before=btn(t('← Trước','← Previous'),()=>{page--;render()}),after=btn(t('Sau →','Next →'),()=>{page++;render()});before.disabled=page===0;after.disabled=page+1>=max;
   pages.replaceChildren(before,after);details.dataset.filteredCount=String(all.length);details.dataset.page=String(page+1);
  }
  details.addEventListener('toggle',render);for(const sel of [scopeSelect,roleSelect])sel.addEventListener('change',()=>{page=0;render()});
  search.addEventListener('input',()=>{page=0;render()});
  const buckets=box('pnoteRoleChips148');
  for(const code of roleCodes){const b=btn(roleTitle(code)+' · '+counts.get(code),()=>{roleSelect.value=code;scopeSelect.value='all';search.value='';page=0;details.open=true;render();details.scrollIntoView({block:'start'})});b.dataset.passiveRole=code;b.title=roleLabels[code]?t(roleLabels[code][3],roleLabels[code][4]):roleTitle(code);buckets.append(b)}
  const roles=box('pnoteRole148',el('h5',t('Nhóm hiệu ứng trong mốc','Mechanic groups in this stage')),el('small',t('Đếm node có dòng liên quan, không cộng %; một node có thể thuộc nhiều nhóm. Bấm nhóm để xem đúng node.','Counts related nodes, not summed percentages; one node may appear in multiple groups. Select a group to inspect them.')),buckets);
  wrapper.append(roles);
  const keyRows=ordered.filter(row=>row.kind==='Keystone'||row.branch&&row.kind==='Notable');
  if(keyRows.length){
   const focus=box('pnoteKey148',el('h5',t('Nút then chốt và chuyên chức cần đọc kỹ','Keystones and ascendancy effects to inspect')+' · '+keyRows.length));
   const highlight=box('pnoteGrid148',...keyRows.slice(0,6).map(row=>card(row,{compact:true})));focus.append(highlight);
   if(keyRows.length>6)focus.append(btn(t('Mở danh sách để lọc Keystone / Chuyên chức','Open list to filter keystones / ascendancy'),()=>{scopeSelect.value='all';roleSelect.value='all';search.value='';page=0;details.open=true;render();details.scrollIntoView({block:'start'})}));
   wrapper.append(focus);
  }
  if(sourceOnlyChoices.length){
   const other=el('details',null,'pnoteSub148');other.append(el('summary',t('Lựa chọn nguồn ngoài danh sách ID','Source choices outside the allocated ID list')+' · '+sourceOnlyChoices.length));
   other.append(lang('Có thể là lựa chọn thưởng nhiệm vụ hoặc dữ liệu nguồn ngoài cây. Không tự cộng thành điểm passive.','May be quest rewards or ancillary source data. They are not added to passive counts.'));
   for(const key of sourceOnlyChoices){
    const n=nodeBy.get(+key);
    if(!n){other.append(el('p','#'+key+' · '+t('Không có metadata node','No node metadata')+' · #'+snapshot.passiveOptions[key]));continue}
    const row=passiveEffect148(snapshot,n),line=box('pnoteOption148',el('strong',row.name+' · #'+row.id));
    line.append(el('small',t('Mã lựa chọn nguồn','Source choice ID')+' #'+row.want));
    if(row.selectedChoice)for(const s of row.selectedChoice.stats||[])exactText(line,s);
    else line.append(el('small',t('Chưa xác định hiệu ứng đã chọn','Selected effect not verified')));
    other.append(line)
   }
   wrapper.append(other)
  }
  wrapper.append(details,el('small',t('Nguồn metadata: bản xuất cây GGG/PoB của Atlas; so sánh đúng tooltip trong game khi khác phiên bản. Không ghi thay đổi vào build.','Metadata: Atlas GGG/PoB tree export; compare in-game tooltips when versions differ. No build changes are saved.')));
  const quick=box('passiveQuick148',el('strong',t('Ghi chú Passive theo mốc','Stage passive notes')),el('small',known.length+' '+t('node khớp','matched nodes')+' · '+unresolved.length+' '+t('lựa chọn chưa rõ','unresolved choices')),btn(t('Xem giải thích + tìm từng nút','See mechanics and search nodes'),()=>wrapper.scrollIntoView({block:'start'})));
  return {quick,detail:wrapper};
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
  if(p&&typeof AtlasPassive101==='object'){
   const rule=el('small',t('Phiên bản nguồn: ','Source patch: ')+version65(x)+'. '+AtlasPassive101.summary(t)+' '+t('Hiển thị bản ghi ID nguồn theo dữ liệu cây hiện hành, không mô phỏng phiên bản lịch sử.','Displays source IDs using the effective tree data, not a historical simulation.'),'sub')
   rule.dataset.guideTreeRules=AtlasPassive101.status();panel.append(rule)
  }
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
  const scoped=Object.values(snapshot.weaponNodes).some(list=>list.length)
  stat(scoped?t('Nút đã chọn (mọi bộ)','Distinct nodes (all sets)'):t('Tổng nút đã chọn','Distinct nodes'),ids.size)
  if(scoped){const label=el('small',t('Hợp các phạm vi nguồn, không phải cây đang hoạt động của một bộ vũ khí.','Union of recorded scopes, not the active allocation of one weapon set.'),'sub');label.dataset.treeUnion='1';summary.append(label)}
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
     const groups=a=>a.groups.map(g=>g.map(support113).join(' + '))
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
    if(art43.matched?.[item.unique])b.append(priceTag49(name,item.base))
    const img=b.querySelector('img')
    if(activeSlot&&img){img.loading='eager';img.addEventListener('load',refresh,{once:true});jewels51.set(id,img)}
    row.append(b)
   }
   panel.append(el('b',t('Ngọc trên cây · Chọn để xem tác dụng và vị trí','Tree jewels · Select to locate')),row)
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
   if(p?.tree?.jewels?.[focus])jewel100(info,x,p,focus,ids.has(focus))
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
  const notes148=passiveStageNotes148(x,p,stage,snapshot,ids,center,canvas);
  panel.insertBefore(notes148.quick,map);panel.append(notes148.detail);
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
  const slotLabel=k=>k.startsWith('Jewel #')?t('Ngọc cây '+k.slice(6),k):t(k,names[k]||k)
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
  for(const e of body.querySelectorAll('[data-squire121]'))for(let j=0;j<Number(e.dataset.squire121);j++)add(e.dataset.quote49,t('Tham khảo Squire','Squire reference'),e.dataset.base49)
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
      const label=box('quoted108',key)
      gearPic43(label,name)
      if(!label.querySelector('img')){
       const socket=Object.values(art43.sockets||{}).find(s=>s.name===name)
       if(socket?.art){
        const img=el('img',null,'gear43');img.src=socket.art;img.alt=name;img.loading='lazy';label.prepend(img)
       }else if(skillMap[skillName47(name)]||art43.ids[name]!=null)label.prepend(icon(name))
      }
      const description=box('',label,el('small',loc))
      if([...where.keys()].some(v=>/^(Jewel|Ngọc cây) #/.test(v))){
       description.append(el('small',t('Giá chung của ngọc. So sánh kỹ năng, nút và chỉ số trước khi mua.','General jewel price. Check skill, passives and rolls before buying.')))
      }
      row.append(description,box('',price,date))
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
     missing.append(el('summary',t('Chưa có giá khớp','No matching quote')+' · '+unknown.length))
     const list=el('ul',null,'missing108')
     for(const title of unknown)list.append(el('li',title))
     missing.append(list)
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
  if(phaseLocked())return el('small',t('Mốc đã khóa theo liên kết','Snapshot pinned by link'),'sub')
  const entries=[...bar.querySelectorAll('button[data-stage]')]
  return tabs78(t('Đổi mốc build','Change build variant'),entries.map(b=>[b.dataset.stage,b.textContent]),entries.find(b=>b.getAttribute('aria-pressed')==='true')?.dataset.stage,v=>{
   entries.find(b=>b.dataset.stage===v)?.click()
   root.querySelector('[data-section75="'+key+'"]')?.scrollIntoView({block:'start'})
  },key)
 }
 function detail(x){
  const p=stage(x),body=el('article',null,'panel detail28')
  body.append(el('div',x.class+' · '+(p?.branch||x.branch||'—')+' · '+version65(x),'eyebrow'),el('h2',x.focus||x.title),lang(x.vi||x.title,x.title),el('p',x.author+' · '+(x.date||x.exported),'sub'),link(x.url,t('Nguồn ','Source ')+providerName133(x)))
  if(sourceId133(x)==='poeninja'){
   const note=box('warning35 observedCharacter155',el('strong',t('Ảnh chụp nhân vật tại nguồn','Observed character snapshot')));
   note.append(lang('Bản ghi phản ánh nhân vật tại thời điểm quan sát, không phải toàn bộ tiến trình của tác giả. Không tự thêm mốc leveling khi thiếu dữ liệu.','This record reflects a character at the observed time, not a complete authored progression. Missing leveling stages are not invented.'));
   const metadata=x.metadata133||{};
   const observed=metadata.sourceSnapshot;
   if(typeof observed==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(observed))note.append(el('p',t('Ngày ghi nhận: ','Observed date: ')+observed,'sub'));
   if(typeof metadata.sourceCaptureNote155==='string'&&metadata.sourceCaptureNote155.length<=240)note.append(el('p',t('Ghi chú nguồn (tiếng Anh): ','Source note: ')+metadata.sourceCaptureNote155,'sub'));
   const refs=Array.isArray(metadata.referenceLinks155)?metadata.referenceLinks155.filter(r=>r&&typeof r.label==='string'&&r.label.length<=240&&typeof r.url==='string'&&/^https:\/\/pathofexile2\.com\/(?:build\/[A-Za-z0-9]{6,20}|en\/community\/post\/[0-9]+)$/.test(r.url)):[];
   if(refs.length){const d=el('details');d.append(el('summary',t('Tham chiếu tác giả · không nhập thành mốc','Author references · not imported as stages')),...refs.map(r=>box('sub',link(r.url,r.label))));note.append(d)}
   body.append(note)
  }
  if(x.sourceImport133?.kind==='public-author-template'||p?.template156){
   const n=box('warning35 sourceTemplate157',el('strong',t('Mẫu build của tác giả · không phải nhân vật đã đo','Author build template · not a measured character')));
   n.append(lang('Chỉ xem cây, nhóm ngọc và trang bị được ghi đúng mốc nguồn. Không ghép cây cuối game với ngọc đầu game. Khoảng cấp và chỉ số mục tiêu không xác nhận cấp thực tế, roll hay DPS.','Use only trees, gem groups and equipment recorded at the selected source stage. A late tree is never paired with early gems. Target levels and modifiers do not verify actual character level, rolls or DPS.'));
   const note=x.metadata133?.sourceNote156;if(typeof note==='string'&&note.length<=1000)n.append(el('small',note));
   body.append(n)
  }
  if(x.planner)body.querySelector('.languages28')?.remove()
  if(!readerShared()&&sourceId133(x)==='moba'&&!x.indexOnly133){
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
     feed=cleanGroups113(await get('guides28'))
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
  const web=!p?x.webStages?.[v44.label]:null,webRef133=!!web?.unassigned
  const summaryOnly133=!p&&!web&&!x.indexOnly133
  const other44=!p&&!web||webRef133
  const groups=x.indexOnly133?[]:(p?.groups||web?.groups||[])
  const overviewGroups133=!x.indexOnly133&&!groups.some(g=>g[0])?(x.skills||[]).filter(g=>g[0]):[]
  const slots=p?.details||(!webRef133?web?.gear:null)||{};
  const nodeIds=p?new Set([...p.nodes||[],...Object.values(p.weaponNodes||{}).flat()].filter(n=>nodeBy.has(+n))):new Set();
  body.workflow133={kind:x.indexOnly133?'index':p?'export':webRef133?'webref':web?'web':'summary',rawLabel:web?.name||p?.name||v44.label||'',index:v44.index,webKey:v44.extra?view44.get(x.url):null,step:p?.step?.name,set:p?.set?.name,tree:p?.tree?.name,branch:p?.branch||x.branch,gearCount:Object.values(slots).filter(v=>Array.isArray(v)?v.some(Boolean):Boolean(v)).length,gemCount:webRef133?0:groups.filter(g=>g[0]).length,referenceGemRefs:webRef133?groups.filter(g=>g[0]).length:0,summaryOnly:summaryOnly133,summaryGemRefs:overviewGroups133.length,nodeCount:nodeIds.size,missing:p?.missing||0,suggestion:v44.suggestion,publicShare:!!(p&&x.sourceImport133?.kind==='public-planner-share'),publicNative:!!(p&&x.sourceImport133?.kind==='public-native-build'),nativeCharacter155:!!(p&&sourceId133(x)==='poeninja'),template156:p?.template156||(p&&x.sourceImport133?.kind==='public-author-template'?'snapshot':''),sourceLevelProvenance156:p?.sourceLevelProvenance156,mobaNative143:!!(p&&x.sourceImport133?.kind==='public-moba-planner-file'),sourceWarning:p?.sourceWarning,sourceLevelRange:p?.sourceLevelRange,sourceCounts:p?.sourceCounts,sourceVariantId:p?.sourceVariantId,sourceMissing:p?.sourceMissing};
  if(x.indexOnly133){
   const note=box('warning35 indexSource133',el('strong',t('Chỉ có thông tin bài gốc','Source listing only')),lang('Đã xác minh tiêu đề, lớp và nguồn. Chưa nhập build, ngọc hỗ trợ, trang bị hoặc ID passive. Các kỹ năng dưới đây chỉ được nhắc trong nguồn.','Title, class and source checked. No imported build, supports, gear or passive IDs. Skills below are references only.'));
   const refs=box('combo88');
   for(const g of x.skills||[])if(g[0])refs.append(box('chip88',icon(g[0]),el('span',g[0])));
   if(refs.childElementCount)note.append(refs);note.append(link(x.url,t('Đọc bài gốc trên ','Read on ')+providerName133(x)));body.append(note)
  }
  if(summaryOnly133)body.append(box('warning35 missingStage138',el('strong',t('Chưa có cấu hình xác minh cho mốc này','No verified setup for this stage')),lang('Đây là nhãn giai đoạn được ghi từ bài gốc. Ngọc giới thiệu chung không phải cấu hình của mốc đang chọn; không tự điền trang bị, cấp hoặc điểm passive.','This is a stage label from the guide. Overview gems are not the selected variant; gear, level and passive points are not inferred.'),link(x.url,t('Kiểm tra bài gốc','Check the original guide'))));
  if(webRef133)body.append(box('warning35 missingStage138',el('strong',t('Bảng ngọc tham khảo · chưa gắn mốc','Source gem reference · stage unassigned')),lang('Nhóm ngọc trong bảng này đã được lưu, nhưng chưa khớp với mốc tác giả. Không tự nhập trang bị hoặc điểm passive từ bảng khác.','The gem table was saved but not matched to an author variant. No equipment or passive allocation is borrowed from another table.')));
  if(web){
   body.append(link(web.url,phaseName(web.name)),el('small',t('Đã đối chiếu nhóm ngọc với bài gốc. Chưa có ID điểm passive.','Gem links checked against the guide. Passive IDs unavailable.')))
   if(web.capacity)body.append(el('p',t('Sức chứa ngọc hỗ trợ','Support gem capacity')+' · '+web.capacity))
  }
  const facts=summaryOnly133?x.facts:null
  if(!readerShared()&&(groups.length||p)){
   const importBtn=btn(webRef133?t('Mở bản nháp ngọc tham khảo','Open gem reference draft'):web?t('Nhập các mốc ngọc đã xác minh','Import verified gem stages'):t('Mở các mốc trong Build của tôi','Open stages in My build'),()=>draft(x,web?{web}:null),'primary')
   body.append(importBtn,el('p',webRef133?t('Chỉ đưa bảng ngọc tham khảo này vào một bản nháp, không gán mốc hoặc sao chép đồ và cây khác.','Drafts this gem reference only, without assigning an author stage or copying gear or tree.'):web?t('Chỉ nhập các bảng đã khớp mốc; có trang bị nếu nguồn ghi, chưa có điểm cây.','Imports matched stage data, with equipment only where recorded; no passive allocation.'):t('Nhập các dữ kiện thật có trong từng mốc của tệp; phần thiếu vẫn trống.','Imports only data actually present in each exported stage; missing fields remain empty.'),'sub'))
   if(p&&!x.planner&&p.level===1&&!/^lvl\s*1\b/i.test(p.name))body.append(el('small',t('Tệp chưa ghi cấp nhân vật. Khi nhập, hãy đổi cấp 1 mặc định theo nhân vật của bạn.','Level not provided. After import, change the level 1 default to match your character.')))
   if(x.planner&&x.phases.some(a=>a.steps.length>1)){
    const total=x.phases.reduce((n,a)=>n+a.steps.length,0)
    if(total<=24)body.append(btn(t('Nhập tất cả '+total+' bước ngọc','Import all '+total+' gem steps'),()=>draft(x,{steps48:true}),'import48'),el('small',t('Giữ cấu hình đang xem. Các bước khác dùng cây và đồ cùng tên hoặc bộ duy nhất của giai đoạn. Ô chưa khớp được để trống.','Keeps the current setup. Other steps use matching names or the only tree and gear set in their profile. Ambiguous slots stay empty.')))
   }
   if(groups.length>SKILLS.length||x.phases?.some(a=>a.groups?.length>SKILLS.length))body.append(el('p',t('Trình chỉnh sửa có 16 nhóm. Nhóm dư nằm trong ghi chú.','The editor has 16 groups. Extras go into notes.'),'sub'))
  }
  if(x.variants.length&&!v44.options.length){
   const details=el('details',null,'variants38')
   details.append(el('summary',t('Các mốc và biến thể','Stages and variants')+' · '+x.variants.length),el('p',t('Sắp theo mốc rõ ràng; biến thể không xác định thứ tự giữ nguyên thứ tự nguồn. Các tên này không thay đổi bảng ngọc bên dưới.','Explicit progression is ordered; other variants keep source order. These labels do not change the gem setup below.'),'sub'))
   const list=el('ol')
   for(const [,name] of variantRefs128(x))list.append(append(el('li'),lang(phaseVi38(name),name)))
   details.append(list);body.append(details)
  }
  if(!x.indexOnly133)rotation86(body,x,p,web,groups,{...v44,unverified:summaryOnly133||webRef133})
  const startGems75=body.childElementCount
  body.append(el('h3',(webRef133?t('Bảng ngọc tham khảo · chưa gắn mốc','Gem reference · stage unassigned'):t('Kỹ năng và ngọc gắn kèm của mốc','Skills and linked gems for this stage'))+' · '+groups.length))
  if(!groups.length)body.append(el('p',t('Chưa có nhóm ngọc được xác minh cho mốc đang xem.','No verified gem groups for the selected stage.')))
  if(p&&!groups.length)reference122(body,x,p)
  if(overviewGroups133.length){
   const ref=el('details',null,'variants38 overviewGems138');ref.open=true
   ref.append(el('summary',t('Ngọc tổng quan của build · Chưa xác minh theo mốc','Guide-level overview gems · Stage unverified')+' · '+overviewGroups133.length),
    lang('Các nhóm tham khảo này thuộc phần giới thiệu chung. Không phải nhóm ngọc, cấp, bộ vũ khí hay cấu hình của mốc đang chọn. Không tính vào dữ liệu/giá mốc.','These references belong to the guide overview. They do not establish the selected stage’s gems, levels, weapon sets or setup, and are excluded from stage counts and prices.'))
   for(const g of overviewGroups133)ref.append(gemLine(g))
   if(!readerShared())ref.append(btn(t('Mở bản nháp ngọc tổng quan (không theo mốc)','Open overview gem draft (no stage)'),()=>draft(x,{overview:true}),'overviewDraft138'),el('small',t('Bản nháp độc lập chỉ chứa ngọc; trang bị, điểm passive và cấp thật chưa xác minh.','Independent gem-only draft; gear, passive points and actual character level are unverified.')))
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
  const assignment=groups.map((_,i)=>web?.weapons?.[i]??p?.weapons?.[i])
  const assigned=assignment.filter(v=>[1,2,3].includes(v)).length
  if((p||web)&&groups.length&&(assigned||weaponGroups158(p||web).length>1||Object.values(p?.weaponNodes||{}).filter(a=>a.length).length>1)){
   const unknown=assigned<groups.length?t(' Nhóm không ghi bộ: chưa xác minh, không có nghĩa là dùng chung.',' Unspecified groups are unverified, not necessarily shared.'):''
   const scope=el('small',t('Nguồn ghi bộ vũ khí cho '+assigned+'/'+groups.length+' nhóm ngọc.','Source records weapon assignments for '+assigned+'/'+groups.length+' gem groups.')+unknown+t(' Tab trang bị không lọc nhóm ngọc.',' Equipment tabs do not filter gems.'),'sub')
   scope.dataset.weaponScopeCount=String(assigned);scope.dataset.weaponScopeTotal=String(groups.length);body.append(scope)
  }
  groups.forEach((g,i)=>body.append(gemLine(g,web?.levels[i]??p?.levels?.[i]?.[0],p?.levels?.[i],p?.quality?.[i],assignment[i],p?.ranges?.[i])))
  const gems75=[...body.children].slice(startGems75)
  const gear75=body.childElementCount
  body.append(el('h3',t('Trang bị','Equipment')+(x.planner?' · '+phaseName(p.set.name||('Set '+(p.setIndex158+1))):'')))
  if(p&&Object.keys(p.gear||{}).some(k=>EXTRA_GEAR146.includes(canonicalGearSlot146(k))))body.append(box('warning35 sourceConditional146',el('strong',t('Ô trang bị có điều kiện của bản xuất','Conditional equipment slots in the export')),lang('Giữ nguyên nhẫn thứ 3 hoặc Charm 4–6 khi bản xuất ghi. Nhẫn 3 cần Unfurled Finger của Ritualist. Bản 1.0 cho tối đa 6 Charm; số ô thực tùy trang bị, rune và passive. Không mặc định mọi ô trong bản kế hoạch đều đeo hợp lệ.','Preserves recorded Ring 3 or Charms 4–6. Ring 3 requires Ritualist’s Unfurled Finger. Patch 1.0 permits up to six charms, but actual capacity depends on gear, runes and passives. A planner export is not proof of legal equipment.'),link('https://pathofexile2.com/community/post/683/comment/1569','GGG · 1.0')))
  if(p&&x.sourceImport133?.kind==='public-moba-planner-file')body.append(lang('Tên đồ/phôi và các dòng số thực sự có ghi trong tệp nguồn là mục tiêu của bản hướng dẫn; không phải roll được bảo đảm trên nhân vật của bạn. Ô và chỉ số thiếu vẫn không xác minh.','Item/base names and recorded numerical source stats are guide targets, not guaranteed rolls on your character. Missing slots and stats remain unverified.'))
  if(p)author120(body,x,p)
  const equipment158=equipmentPicker158(body,x,p,web&&!webRef133?web:null)
  body.workflow133.weaponView=equipment158?.weaponView158||null;body.workflow133.weaponViews=weaponGroups158(p||(!webRef133?web:null))
   const bases43=p?equipment43(body,x,equipment158,groups):web&&!webRef133?gear46(body,equipment158):[]
  const generalGear138=el('details',null,'guideGearRef138')
  if(!p&&(!web||webRef133)){
   body.append(el('p',t('Chưa có trang bị theo từng ô đã xác minh cho mốc này. Không lấy trang bị từ mốc khác.','No verified equipment by slot for this stage. No equipment is borrowed from other variants.')))
   if(!x.indexOnly133&&(x.gear?.length||facts?.slots?.length)){
    generalGear138.append(el('summary',t('Trang bị tác giả đề cập chung · không xác định mốc','Gear mentioned in the guide · stage unverified')))
    for(const n of x.gear||[]){const item=box('equip43',el('b',n),el('small',t('Tham khảo chung, chưa có vị trí/mốc','Guide reference, slot/stage unverified')));gearPic43(item,n);generalGear138.append(item)}
    body.append(generalGear138)
   }
  }
  if(x.planner)body.append(itemGrid46(equipment158))
  else if(p)gear56(body,equipment158)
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
  if(p)loadout77(body,equipment158)
  if(p||(web&&!webRef133)){if(weaponGroups158(p||web).length>1)body.append(el('small',t('Giá tham khảo bên dưới gồm các món đã ghi trong toàn bộ bộ trang bị nguồn, kể cả bộ vũ khí khác.','The price reference below covers the entire recorded source loadout, including other weapon sets.')));prices49(body,x,p,web,groups,other44);}else body.append(el('h3',t('Giá trang bị và ngọc','Gear and gem prices')),el('p',t('Chưa có cấu hình đúng mốc để tính giá.','No verified stage loadout to price.')))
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
   const sheet=box('gearSheet30',el('h4',t('Chỉ số đề cập chung · không xác định mốc','Guide-wide stats · stage unverified')))
   for(const [slot,...stats] of facts.slots)sheet.append(lang(viTerms[slot]+' — '+stats.map(k=>viTerms[k]||k).join(', '),slot+' — '+stats.join(', ')))
   if(generalGear138.isConnected||body.contains(generalGear138))generalGear138.append(sheet)
  }
  if(facts?.treeTags?.length)body.append(el('p',t('Tác giả đề cập chung · Không phải điểm passive của mốc','Guide mentions · Not the allocation for this stage')+' · '+facts.treeTags.join(' · ')))
  if(x.planner)body.append(el('p',phaseName(p.tree.name||p.name)+' · '+t('Điểm chung','Shared nodes')+' '+p.nodes.length+' · '+Object.entries(p.weaponNodes).filter(([,v])=>v.length).map(([k,v])=>'W'+k+' '+v.length).join(' · '),'treeLabel47'))
  if(nodeIds.size)tree44(body,x,p,v44)
  else{
   const empty148={class:p?.class||x.class,branch:p?.branch||x.branch,nodes:[],weaponNodes:{},passiveOptions:p?.passiveOptions||{}};
   body.append(passiveStageNotes148(x,p,{...v44,suggestion:false},empty148,new Set(),()=>{},null).detail)
   if(v44.suggestion){
    const sample=el('details',null,'sampleTree138');sample.append(el('summary',t('Xem riêng cây mẫu của Atlas (không phải cây tác giả)','View Atlas sample tree (not the author allocation)')),lang('Cây minh họa độc lập; không có ngọc hoặc trang bị của tác giả.','Independent example tree; no author gems or equipment.'))
    sample.addEventListener('toggle',()=>{if(sample.open&&!sample.querySelector('canvas'))tree44(sample,x,null,v44)});body.append(sample)
   }
  }
  if(!readerShared()&&(p||v44.suggestion)){
   const open=btn(p?t('Mở bản nháp từ dữ liệu có trong tệp','Open draft from recorded export data'):t('Mở cây mẫu Atlas · Hồi '+v44.act,'Open Atlas example · Act '+v44.act),()=>draft(x,v44),'primary fill45')
   body.append(open,el('p',t('Mở bản nháp riêng. Chỉ ghi vào thư viện khi bạn lưu.','Opens a separate draft. Save to keep it in your library.'),'sub'))
   if(v44.suggestion)body.append(el('small',t('Đây là cây mẫu Atlas, không tự gắn ngọc hoặc đồ của tác giả vào bất kỳ hồi nào.','This is an Atlas sample, with no author gems or gear assigned to any act.')))
  }
  if(p)extra43(body,x,p,bases43)
  if(!readerShared()&&feed.archives?.[x.url])body.append(archived37(x))
  if(!readerShared()&&(!p||v44.act)&&(!v44.options.length||v44.act||x.phases)&&x.quests36?.length&&feed.questData36){
   const quests=v44.act?x.quests36.filter(id=>feed.questData36.rows[id][0]==='Act '+v44.act):x.quests36
   if(quests.length)body.append(questPanel36({...x,quests36:quests}))
  }
  return body
 }
 const byId=id=>root.querySelector('#'+id)
 let libraryView
 const trail32=[]
 // A reader-first workflow: original UI, existing source data and actions only.
 const trackKey133='atlas-build-reader-tracks-v1';
 function trackRead133(){
  try{const v=JSON.parse(localStorage.getItem(trackKey133));return v&&typeof v==='object'&&!Array.isArray(v)?v:{}}catch{return {}}
 }
 function trackWrite133(v){
  try{localStorage.setItem(trackKey133,JSON.stringify(v));libraryView=null;return true}catch{return false}
 }
 function trackChoice133(x,meta){
  const label=meta.rawLabel||'';
  return {kind:meta.kind,rawLabel:label,stageIndex:meta.index,webKey:meta.webKey||null,step:meta.step||null,set:meta.set||null,tree:meta.tree||null}
 }
 function trackingStage133(x,meta){
  return JSON.stringify([meta.kind,meta.rawLabel||String(meta.index??''),meta.webKey||'',meta.step||'',meta.set||'',meta.tree||''])
 }
 function applyTrackedChoice133(x,c){
  if(readerShared())return;
  if(!c||typeof c!=='object')return;
  if(c.webKey&&Object.hasOwn(x.webStages||{},c.webKey)){
   if(x.phases){selectedPhase.set(x.url,-1);view44.set(x.url,c.webKey)}
   else{const i=x.variants?.indexOf(c.rawLabel);view44.set(x.url,i>=0?i:c.webKey)}
   return
  }
  if(x.phases){
   const found=x.phases.findIndex(p=>p.name===c.rawLabel);
   if(found>=0){
    selectedPhase.set(x.url,found);view44.delete(x.url);
    if(x.planner){
     const st={},p=x.phases[found];
     for(const [field,old] of [['steps',c.step],['sets',c.set],['trees',c.tree]]){
      const j=p[field].findIndex(v=>v.name===old);if(j>=0)st[field]=j;
     }
     selections46.set(x.url+'#'+found,st)
    }
   }else if(c.stageIndex===-1){
    selectedPhase.set(x.url,-1);view44.delete(x.url)
   }else if(typeof c.stageIndex==='string'&&((c.stageIndex.startsWith('act:')&&x.variants?.includes(c.stageIndex.slice(4)))||(c.stageIndex.startsWith('listed:')&&x.variants?.includes(c.stageIndex.slice(7))))){
    selectedPhase.set(x.url,c.stageIndex);view44.delete(x.url)
   }
  }else{
   if(c.stageIndex===-1)view44.set(x.url,-1);else{const i=x.variants?.indexOf(c.rawLabel);if(i>=0)view44.set(x.url,i)}
  }
 }
 function trackedPanel133(all){
  const saved=trackRead133();
  const rows=all.filter(x=>saved[x.url]?.choice).sort((a,b)=>(saved[b.url]?.updated||0)-(saved[a.url]?.updated||0));
  if(!rows.length)return null;
  const panel=box('trackedPanel133 panel',el('h3',t('Build đang theo dõi','Tracked builds')+' · '+rows.length),el('small',t('Mở lại mốc đã xem; chỉ lưu trên trình duyệt này.','Resume the last viewed variant; saved in this browser only.')));
  const strip=box('trackedList133');
  for(const x of rows){
   const r=saved[x.url],choice=r.choice;
   const open=btn('',()=>{trail32.length=0;libraryView={revision:feed.revision,locale:AtlasI18n.language,nodes:[...root.childNodes]};backY=scrollY;applyTrackedChoice133(x,choice);opened=x.url;paintDetails();window.scrollTo(0,0)},'trackedBuild133');
   open.dataset.trackedGuide=x.url;
   const stageName=choice.rawLabel?phaseName(choice.rawLabel):t('Bảng đang xem','Current setup');
   open.append(el('b',t(x.vi||x.title,x.title)),el('small',x.class+' · '+stageName),el('span',t('Tiếp tục →','Resume →')));
   strip.append(open)
  }
  panel.append(strip);return panel
 }
 function readerTracking133(x,meta,quick){
  const stageKey=trackingStage133(x,meta),wrap=box('trackWrap133'),button=btn('',toggle,'trackToggle133');
  const tasks=box('trackTasks133'),s=el('small','','trackMsg133');s.setAttribute('role','status');
  function rememberCurrent(){
   if(readerShared())return;
   const all=trackRead133(),r=all[x.url];
   if(r){all[x.url]={...r,choice:trackChoice133(x,meta),updated:Date.now()};trackWrite133(all)}
  }
  function toggle(){
   const all=trackRead133();
   if(all[x.url])delete all[x.url];
   else all[x.url]={choice:trackChoice133(x,meta),updated:Date.now(),checked:{}};
   if(!trackWrite133(all)){s.textContent=t('Trình duyệt không cho lưu dữ liệu theo dõi.','Browser storage is unavailable.');return}
   render()
  }
  function render(){
   const r=trackRead133()[x.url];
   button.textContent=r?t('★ Đang theo dõi build','★ Tracking build'):t('☆ Theo dõi build','☆ Track build');
   button.setAttribute('aria-pressed',String(!!r));tasks.replaceChildren();
   if(!r){tasks.hidden=true;return}
   tasks.hidden=false;
   const active=Array.isArray(r.checked?.[stageKey])?r.checked[stageKey]:[];
   const available=quick.filter(row=>row.count>0);
   const progress=el('strong',active.filter(k=>available.some(o=>o.key===k)).length+' / '+available.length);
   progress.setAttribute('aria-live','polite');
   tasks.append(box('trackProgress133',el('b',t('Checklist mốc hiện tại','Current variant checklist')),progress));
   for(const q of quick){
    const label=el('label',null,'trackTask133'),input=el('input');
    input.type='checkbox';input.disabled=q.count===0;input.checked=q.count>0&&active.includes(q.key);
    input.onchange=()=>{
     const all=trackRead133(),r=all[x.url];if(!r)return;
     const rows=new Set(Array.isArray(r.checked?.[stageKey])?r.checked[stageKey]:[]);
     if(input.checked)rows.add(q.key);else rows.delete(q.key);
     all[x.url]={...r,checked:{...r.checked,[stageKey]:[...rows]},updated:Date.now(),choice:trackChoice133(x,meta)};
     if(!trackWrite133(all)){s.textContent=t('Không lưu được.','Could not save.');return}
     progress.textContent=available.filter(o=>rows.has(o.key)).length+' / '+available.length;
    };
    label.append(input,document.createTextNode(q.name+(q.count===0?' · '+t('Thiếu dữ liệu','Data missing'):'')));tasks.append(label)
   }
   tasks.append(el('small',t('Đánh dấu đã xem hoặc chuẩn bị trong game. Không kiểm tra tài khoản game, không tự sửa Build của tôi.','Mark what you have reviewed or prepared in-game. Not synced to the game and does not edit My build.')));
  }
  rememberCurrent();render();wrap.append(button,tasks,s);return wrap
 }
 // The link is an exact public record, not a saved MyBuild or a source import.
 function phaseShareEligible(x,p){
  if(x.planner||x.indexOnly133||x.sourceImport133?.kind==='public-author-template'||!p||p.trees||p.steps||p.sets||!stageReady118(p))return false;
  const ids=[...(p.nodes||[]),...Object.values(p.weaponNodes||{}).flat()];
  return ids.length>0&&typeof nodeBy!=='undefined'&&ids.every(i=>nodeBy.has(+i));
 }
 function shareMaps(){return [selectedPhase,view44,selections46,equipmentViews158]}
 function resetShareMaps(){for(const map of shareMaps())map.clear()}
 function shareStatus(){
  root.watch75?.disconnect();
  const pending=sharedView?.status==='pending';
  const section=el('section',null,'panel');section.id='atlasSharedStatus';
  section.dataset.shareState=pending?'pending':'unavailable';
  const msg=el('p',pending?t('Đang kiểm tra liên kết với dữ liệu công khai…','Checking the link against the public catalogue…'):
   t('Liên kết không hợp lệ hoặc mốc không còn khả dụng. Atlas không tự chọn build hay mốc khác.','The link is invalid or the snapshot is no longer available. Atlas will not choose a different guide or stage.'));
  msg.setAttribute('role','status');
  section.append(el('h2',t('Liên kết build công khai','Public build link')),msg,box('actions',
   btn(t('← Về thư viện','← Back to library'),()=>{location.hash='guides'}),
   btn(t('Kiểm tra lại dữ liệu','Recheck catalogue'),()=>load(true))));
  root.replaceChildren(section)
 }
 function syncReaderShare(){
  const route=readerLinks?.parse(location.hash),serial=++shareSerial;
  if(!route){
   if(!sharedView&&!shareMemory)return;
   if(shareMemory)shareMaps().forEach((map,i)=>{map.clear();for(const [k,v] of shareMemory[i])map.set(k,v)});
   shareMemory=null;sharedView=null;opened=null;libraryView=null;trail32.length=0;
   root.watch75?.disconnect();
   if(feed&&!root.hidden)paint();
   return;
  }
  if(!shareMemory)shareMemory=shareMaps().map(map=>[...map.entries()]);
  resetShareMaps();opened=null;libraryView=null;trail32.length=0;backY=0;
  sharedView={route,status:'pending'};
  if(!route.valid||feed&&!shareIndex){sharedView.status='unavailable';shareStatus();return}
  shareStatus();
  if(!feed||!shareIndex)return; // load() will revalidate after the catalogue arrives.
  const index=shareIndex,hash=location.hash;
  index.resolve(route).then(match=>{
   if(serial!==shareSerial||hash!==location.hash||index!==shareIndex)return;
   const guide=match&&feed.items.find(x=>x.url===match.url);
   if(!guide||route.kind==='phase-v1'&&!phaseShareEligible(guide,guide.phases?.[match.index])){
    sharedView.status='unavailable';shareStatus();return
   }
   sharedView.status='ready';sharedView.url=match.url;sharedView.index=match.index;opened=match.url;
   if(match.index!==null)selectedPhase.set(match.url,match.index);
   paintDetails();
  }).catch(()=>{
   if(serial===shareSerial&&hash===location.hash){sharedView.status='unavailable';opened=null;shareStatus()}
  })
 }
 function shareControls(x,meta){
  if(!readerLinks?.enabled||!shareIndex)return null;
  const index=shareIndex,wrap=box('readerShareLink133 panel');
  wrap.dataset.shareViewer=readerShared()?(phaseLocked()?'phase-v1':'guide'):'ordinary';
  if(readerShared()){
   wrap.append(el('strong',phaseLocked()?t('Xem công khai · mốc đã khóa','Public view · exact snapshot pinned'):t('Xem công khai · chỉ khóa bài hướng dẫn','Public view · guide only')),
    el('p',t('Chỉ đọc trong phiên này. Không đổi build cá nhân hay checklist.','Read-only in this session. Your personal builds and checklists are unchanged.'),'sub'));
  }
  const guideBtn=btn(t('Sao chép link bài','Copy guide link'),()=>copy(guideHash));guideBtn.dataset.shareCopy='guide';
  const stageBtn=btn(t('Sao chép link đúng mốc','Copy exact stage link'),()=>copy(stageHash));stageBtn.dataset.shareCopy='phase-v1';
  guideBtn.disabled=stageBtn.disabled=true;
  const output=el('input');output.type='text';output.readOnly=true;output.hidden=true;output.id='atlasShareURL';
  output.setAttribute('aria-label',t('Liên kết công khai để sao chép','Public link to copy'));
  output.style.width='100%';output.style.minWidth='0';output.style.maxWidth='100%';
  const status=el('p',null,'sub');status.setAttribute('role','status');
  const row=box('actions',guideBtn,stageBtn);
  const exactStatus=el('small',t('Link mốc chỉ dùng dữ liệu cây, ngọc và đồ đã xác minh; không xác nhận DPS hoặc mọi ô đồ.','Exact-stage links require recorded tree, gems and gear; they do not verify DPS or every equipment slot.'),'sub');
  let guideHash=null,stageHash=null,browse=null,viewNote=null;
  if(phaseLocked()){
   browse=btn(t('Xem các mốc khác (chỉ đọc)','Browse other stages (read-only)'),()=>{if(guideHash)location.hash=guideHash});browse.disabled=true;browse.dataset.shareBrowse='1';row.append(browse)
  }
  if(readerShared())row.append(btn(t('Kiểm tra lại dữ liệu','Recheck catalogue'),()=>load(true)));
  const limits=el('p',t('Link bài chỉ giữ bài hướng dẫn. Link đúng mốc giữ bản ghi nguồn, không khóa phiên bản game và không lưu bộ vũ khí đang xem. Không phải mô phỏng lịch sử.','The guide link identifies the guide only. The exact-stage link pins the source record, not the game version or selected weapon view. It is not a historical simulation.'),'sub')
  limits.dataset.shareLimits='1';wrap.append(row,exactStatus,limits)
  if(meta.weaponViews?.length>1&&meta.weaponView){
   viewNote=el('p',t('Đang xem đồ Set '+meta.weaponView+'. Link không lưu lựa chọn bộ.','Viewing gear Set '+meta.weaponView+'. The link does not save this selection.'),'sub')
   viewNote.dataset.shareWeaponView=String(meta.weaponView);wrap.append(viewNote)
  }
  wrap.append(output,status);
  function copy(fragment){
   if(!fragment)return;
   const url=new URL(location.href);url.search='';url.hash=fragment;output.value=url.href;output.hidden=false;output.focus();output.select();
   const manual=t('Nếu không tự sao chép, chọn và sao chép link bên trên.','If automatic copy is unavailable, copy the selected link above.');
   status.textContent=manual;
   if(navigator.clipboard?.writeText)navigator.clipboard.writeText(output.value).then(()=>{
    if(wrap.isConnected)status.textContent=t('Đã sao chép link.','Link copied.')
   }).catch(()=>{});
  }
  const phaseIndex=meta.kind==='export'&&Number.isInteger(meta.index)&&meta.index>=0&&phaseShareEligible(x,x.phases?.[meta.index])?meta.index:null;
  Promise.all([index.guide(x.url),phaseIndex!==null?index.phase(x.url,phaseIndex):null]).then(([g,s])=>{
   if(!wrap.isConnected||index!==shareIndex)return;
   guideHash=g;stageHash=s;guideBtn.disabled=!g;stageBtn.disabled=!s;if(browse)browse.disabled=!g;
   if(s&&viewNote)viewNote.textContent=t('Đang xem đồ Set '+meta.weaponView+'. Người mở link mốc sẽ bắt đầu từ Set '+meta.weaponViews[0]+'; chọn lại bộ cần so sánh.','Viewing gear Set '+meta.weaponView+'. An exact-stage recipient starts with Set '+meta.weaponViews[0]+'; select the set to compare.');
   if(!s)exactStatus.textContent=t('Mốc này chưa đủ dữ liệu hoặc không có định danh độc nhất; chỉ chia sẻ link bài.','This stage lacks complete data or a unique identity; share the guide link only.');
  }).catch(()=>{});
  return wrap
 }
 function buildReader133(article,x,layout,reader,jumps){
  const meta=article.workflow133||{},top=box('readerQuick133'),rail=box('readerNav133'),stageLine=box('readerStage133'),stageSelect=el('select');
  const hero=article.querySelector(':scope > .hero75')||article;
  const overview=article.querySelector(':scope > .rotation86')?.previousElementSibling;
  const end=article.querySelector(':scope > .atlas115');
  const quest=article.querySelector(':scope > .quest36');
  const sections=[['overview',t('Tổng quan','Overview'),hero],['gameplay',t('Cách chơi','Gameplay'),overview],['gear',t('Trang bị','Equipment'),article.querySelector('[data-section75=gear]')],['gems',t('Kỹ năng','Skills'),article.querySelector('[data-section75=gems]')],['passive',t('Cây passive','Passive tree'),article.querySelector('[data-section75=passive]')],['quests',t('Nhiệm vụ','Quests'),quest],['endgame',t('Endgame','Endgame'),end]].filter(row=>row[2]);
  function jump(key){
   const target=sections.find(row=>row[0]===key)?.[2];
   if(!target)return;
   const y=target.getBoundingClientRect().top+scrollY-top.getBoundingClientRect().height-12;
   window.scrollTo({top:Math.max(0,y),behavior:'auto'});
  }
  const navButtons=sections.map(([key,name])=>{
   const b=btn(name,()=>jump(key));
   b.dataset.readerSection=key;b.setAttribute('aria-label',name);rail.append(b);return b
  });
  const currentSection=()=>{
   const threshold=top.getBoundingClientRect().bottom+24;
   return sections.filter(row=>row[2].getBoundingClientRect().top<=threshold).at(-1)?.[0]||'overview'
  };
  const refresh=()=>{
   if(!top.isConnected)return;
   const key=currentSection();
   for(const b of navButtons)b.setAttribute('aria-current',b.dataset.readerSection===key?'location':'false');
  };
  const options=[];

  for(const [selector,key,title] of [['button[data-stage]','stage',t('Mốc build','Build variants')],['button[data-web-stage]','webStage',t('Bảng ngọc gốc · chỉ ngọc','Source setups · gems')]]){
   const found=[...jumps.querySelectorAll(selector)];
   if(!found.length)continue;
   const group=el('optgroup');group.label=title;
   for(const b of found){
    const value=key+':'+b.dataset[key],opt=el('option',b.textContent);
    opt.value=value;options.push({value,button:b,group:key});group.append(opt)
   }
   stageSelect.append(group);
  }
  const selected=options.find(v=>v.group==='webStage'&&v.button.getAttribute('aria-pressed')==='true')||options.find(v=>v.button.getAttribute('aria-pressed')==='true');
  const sourceActive=meta.rawLabel?phaseName(meta.rawLabel):t('Bảng lưu chung','Saved setup');
  if(!selected&&options.length){
   const opt=el('option',sourceActive);opt.value='';opt.disabled=true;stageSelect.prepend(opt);stageSelect.value=''
  }else if(selected)stageSelect.value=selected.value;
  const label=el('label',null,'readerStageLabel133');label.append(el('small',t('Giai đoạn / biến thể','Stage / variant')));
  function switchStage(value){
   if(phaseLocked())return;
   const oldKey=currentSection(),v=options.find(o=>o.value===value);
   if(!v)return;
   v.button.click();
   requestAnimationFrame(()=>{
    const newTop=root.querySelector('.readerQuick133');
    newTop?.workflowJump133?.(oldKey);newTop?.querySelector('select')?.focus({preventScroll:true});
   })
  }
  if(options.length){
   stageSelect.setAttribute('aria-label',t('Chọn mốc dùng chung','Select shared build stage'));
   stageSelect.onchange=()=>switchStage(stageSelect.value);stageSelect.disabled=phaseLocked();
   label.append(stageSelect);
   const siblings=selected?options.filter(v=>v.group===selected.group):[];
   const j=siblings.indexOf(selected);
   const prev=btn('‹',()=>switchStage(siblings[j-1]?.value)),next=btn('›',()=>switchStage(siblings[j+1]?.value));
   prev.title=prev.getAttribute('aria-label')||t('Mốc trước','Previous stage');prev.setAttribute('aria-label',prev.title);
   next.title=t('Mốc tiếp','Next stage');next.setAttribute('aria-label',next.title);
   prev.disabled=phaseLocked()||j<=0;next.disabled=phaseLocked()||j<0||j>=siblings.length-1;
   stageLine.append(prev,label,next)
  }else{label.append(el('b',sourceActive));stageLine.append(label)}
  const focus=btn('',()=>{
   layout.classList.toggle('readerFocus133');if(layout.classList.contains('readerFocus133')){layout.classList.remove('readerTocOpen133');top.querySelector('.readerTocBtn133')?.setAttribute('aria-expanded','false')}syncFocus();
   if(!readerShared())try{localStorage.setItem('atlas-reader-focus133',String(layout.classList.contains('readerFocus133')))}catch{}
  },'readerFocusBtn133');
  function syncFocus(){
   const on=layout.classList.contains('readerFocus133');focus.textContent=on?t('Thoát tập trung','Exit focus'):t('Tập trung','Focus mode');focus.setAttribute('aria-pressed',String(on))
  }
  if(!readerShared())try{layout.classList.toggle('readerFocus133',localStorage.getItem('atlas-reader-focus133')==='true')}catch{}
  syncFocus();
  const back=btn(t('← Thư viện','← Library'),()=>jumps.querySelector('[data-back88]')?.click(),'readerBack133');
  const menu=btn('☰',()=>{
   const show=layout.classList.toggle('readerTocOpen133');menu.setAttribute('aria-expanded',String(show));
   if(show){layout.classList.remove('readerFocus133');syncFocus();if(!readerShared())try{localStorage.setItem('atlas-reader-focus133','false')}catch{};requestAnimationFrame(()=>jumps.scrollIntoView({block:'start'}))}
   else requestAnimationFrame(()=>top.scrollIntoView({block:'start'}))
  },'readerTocBtn133');
  menu.title=t('Mở hoặc đóng mục lục đầy đủ','Show or hide full table of contents');menu.setAttribute('aria-label',menu.title);menu.setAttribute('aria-expanded','false');
  const closeToc=btn(t('Ẩn mục lục ×','Hide contents ×'),()=>menu.click(),'readerTocClose133');jumps.prepend(closeToc);
  const modeRow=box('readerMode133',back,menu,el('span',x.class+' · '+(meta.branch||x.branch||'—'),'readerClass133'),focus);
  top.append(modeRow,stageLine,rail);top.workflowJump133=jump;reader.prepend(top);
  const sharing=shareControls(x,meta);if(sharing)top.after(sharing);
  const quick=[
   {key:'gear',name:t('Trang bị','Equipment'),count:meta.gearCount||0,unit:t('ô có dữ liệu','known slots')},
   {key:'gems',name:t('Kỹ năng','Skills'),count:meta.gemCount||0,unit:t('nhóm ngọc','gem groups')},
   {key:'passive',name:t('Cây passive','Passive tree'),count:meta.nodeCount||0,unit:t('nút từ bản xuất','exported nodes')}
  ];
  const cards=box('readerCoverage133');
  for(const v of quick){
   const card=btn('',()=>jump(v.key),'coverageCard133');
   card.dataset.readerCoverage=v.key;card.dataset.count=String(v.count);
   card.append(el('b',v.name),el('strong',v.count>0?v.count+' '+v.unit:t('Chưa có','Missing')),el('small',v.count>0?t('Xem đúng mốc đã chọn','View selected variant'):v.key==='passive'&&meta.suggestion?t('Chỉ cây mẫu Atlas','Atlas example only'):t('Nguồn chưa có dữ liệu riêng ở mốc này','No saved source data for this variant')));
   cards.append(card)
  }
  const data=box('readerData133',el('b',meta.kind==='webref'?t('Bảng ngọc tham khảo · chưa gắn mốc','Gem reference · stage unassigned'):t('Dữ liệu của mốc đang xem','Data for the selected variant')),el('small',meta.kind==='export'?t('Từ bản xuất đúng mốc; không đảm bảo đủ mọi ô.','From the selected export; not a completeness guarantee.'):meta.kind==='web'?t('Bảng gốc đã khớp mốc; không lấy cây từ mốc khác.','Saved setup matched to this stage; no borrowed allocation.'):meta.kind==='webref'?t('Đã lưu bảng tham khảo nhưng không có dữ liệu xác minh theo mốc.','Saved gem reference but no stage-specific allocation.'):t('Chỉ mục/tóm tắt đã lưu; chưa xác minh cấu hình mốc này.','Listing or overview only; no verified setup for this stage.'),'readerSource133'),cards);
  if(meta.summaryOnly)data.append(el('small',meta.summaryGemRefs?t('Có '+meta.summaryGemRefs+' nhóm ngọc tổng quan của build, chưa xác minh theo mốc. Trang bị và cây passive cũng chưa có dữ liệu mốc.','There are '+meta.summaryGemRefs+' guide-level overview gem groups, not verified by stage. Equipment and passive allocations for this stage are also missing.'):t('Không có dữ liệu trang bị, ngọc hoặc passive riêng cho mốc đang chọn.','No stage-specific equipment, gems or passive allocations are saved.'),'readerMissing133'));
  else if(meta.summaryGemRefs)data.append(el('small',t('Mốc này chưa có ngọc xác minh. '+meta.summaryGemRefs+' nhóm ngọc tổng quan được hiển thị riêng bên dưới, không gộp vào mốc.','No verified gems for this stage. '+meta.summaryGemRefs+' overview groups are shown separately below and are excluded from this stage.'),'readerMissing133'));
  if(meta.referenceGemRefs)data.append(el('small',t(meta.referenceGemRefs+' nhóm ngọc trong bảng tham khảo chưa gắn với một mốc.','The '+meta.referenceGemRefs+' gem groups belong to an unassigned reference table.'),'readerMissing133'));
  if(meta.publicShare)data.append(el('small',t('Từ chia sẻ planner công khai: giữ đúng phôi/vị trí trang bị, cấp ngọc chính và tên ngọc hỗ trợ đã ghi; chưa có dòng trang bị, roll, cấp/chất lượng hỗ trợ nếu nguồn không cung cấp.','From a public planner share: known gear bases/slots, active gem levels and support names only; no assumed item modifiers, rolls, support levels or quality.'),'readerSourceLimits135'));
  if(meta.mobaNative143){
   const info=box('mobaNative143',lang('Bản xuất planner Mobalytics đúng biến thể: giữ tên đồ, các dòng số được ghi, ngọc chính/hỗ trợ và điểm nguồn. Các dòng trang bị là mục tiêu bản hướng dẫn; không bảo đảm roll hiện có hoặc điểm hợp lệ ở cấp nhân vật. Không tự bổ sung lựa chọn thuộc tính.','Exact Mobalytics planner variant: recorded item names, numerical stats, active/support links and source nodes. Item stats are guide targets, not guaranteed player rolls or level-legal allocations. Unrecorded attribute choices are not inferred.'));
   if(meta.sourceVariantId){info.dataset.sourceVariantId=String(meta.sourceVariantId)}
   if(Number.isInteger(meta.sourceCounts?.gearStatLines))info.append(el('small',t('Dòng chỉ số trang bị thực sự ghi trong nguồn: ','Numerical item stat lines recorded in source: ')+meta.sourceCounts.gearStatLines))
   if(typeof meta.sourceWarning==='string'&&meta.sourceWarning){
    const [lo,hi]=Array.isArray(meta.sourceLevelRange)?meta.sourceLevelRange:[null,null];
    const vi=lo===1&&hi===22&&Number.isInteger(meta.sourceCounts?.uniqueAll)?'Lưu ý: bản xuất nguồn có '+meta.sourceCounts.uniqueAll+' ID điểm passive khác nhau dưới nhãn Lv1–22. Đây là bản kế hoạch; không chứng minh đủ điểm hợp lệ ở cấp 22.':lo===30&&hi==null?'Lưu ý: nhãn Lv30+ không cho biết cấp thực tế của nhân vật trong bản xuất.':'Cảnh báo từ bản xuất nguồn: '+meta.sourceWarning;
    info.prepend(box('warning35 nativeLevelWarning143',lang(vi,meta.sourceWarning)))
   }
   data.append(info)
  }
  if(meta.template156){
   const note=meta.template156==='route-only'?t('Toàn bộ lộ trình passive của mẫu; nguồn chưa ghi cấp phân bổ, ngọc hoặc đồ cùng mốc. Cấp 1 trong MyBuild là mặc định chỉnh sửa.','Full authored passive route; source allocation levels, paired gems and gear are not supplied. MyBuild level 1 is an editor default.'):meta.template156==='skill-interval'?t('Nhóm ngọc theo khoảng cấp mục tiêu của nguồn, không ghép cây và đồ mốc khác. Cấp mục tiêu không phải cấp nhân vật thực tế.','Gem groups for the source target interval; no borrowed tree or gear. Target level is not an observed character level.'):t('Cấu hình mẫu không xác minh cấp nhân vật, roll thực tế hoặc DPS.','Authored template; actual character level, item rolls and DPS are unverified.');
   data.append(el('small',note,'readerSourceLimits135'));
   const rg=meta.sourceLevelRange;if(Array.isArray(rg)&&rg.length===2&&rg.every(Number.isInteger)&&rg[0]>0&&rg[0]<=rg[1]&&rg[1]<=100)data.append(el('small',t('Khoảng cấp mục tiêu: ','Target level interval: ')+rg[0]+'–'+rg[1]+' · '+t('không phải cấp nhân vật','not observed character level'),'readerSourceLimits135'));
   const cap=meta.sourceCounts?.editorGemCapacity;if(Number.isInteger(cap)&&cap>0&&meta.gemCount>cap)data.append(el('small',t('Nguồn có '+meta.gemCount+' nhóm ngọc; MyBuild hỗ trợ '+cap+' nhóm. Xem nhóm còn lại ở bảng nguồn.','The source contains '+meta.gemCount+' gem groups; MyBuild supports '+cap+'. See source groups for the remainder.'),'readerMissing133'))
  }
  if(meta.nativeCharacter155)data.append(el('small',t('Bản xuất nhân vật: chỉ sử dụng điểm passive, liên kết ngọc và các dữ kiện được ghi. Không giả định trang bị, cấp ngọc hoặc lựa chọn thuộc tính khi nguồn thiếu.','Character export: only recorded passive allocations, gem links and other supplied facts are used. Missing equipment, gem levels and attribute choices are not assumed.'),'readerSourceLimits135'));
  else if(meta.publicNative)data.append(el('small',t('Bản xuất nhân vật cuối game của nguồn: giữ dữ kiện được ghi, không tự suy ra mốc leveling, roll hay lựa chọn không được xuất.','Native endgame snapshot: recorded facts only; no invented leveling stages, rolls or unexported choices.'),'readerSourceLimits135'));
  if(meta.missing)data.append(el('small',t('Điểm không khớp trong bản xuất: ','Unmatched exported nodes: ')+meta.missing,'readerMissing133'));
  const sourceHeader=[...article.children].slice(0,[...article.children].indexOf(hero)).filter(n=>['P','DETAILS'].includes(n.tagName));
  hero.after(data,...sourceHeader,...(readerShared()?[]:[readerTracking133(x,meta,quick)]));
  // Shared readers never register a personal tracking widget.
  return {refresh,jump}
 }


 function paintDetails(){
  const x=feed.items.find(r=>r.url===opened)
  if(!x)return
  const article=detail(x)
  const back=btn(t('← Thư viện build','← Build library'),()=>{
   if(readerShared()){location.hash='guides';return}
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
  if(!readerShared()&&related.length){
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
  if(!readerShared())article.append(atlas115(x))
  jumps.className='toc75'
  jumps.append(el('strong',t('Mục lục','Table of contents')))
  const heads=[...article.querySelectorAll('h3')]
  const buttons=heads.map((h,i)=>{
   const jump=btn((i+1)+'. '+h.firstChild.textContent.split(' · ')[0],()=>h.scrollIntoView({block:'start'}))
   jumps.append(jump)
   return jump
  })
  const reader=box('reader29',article)
  const layout=box('layout75',jumps,reader)
  const stages=article.querySelector(':scope > .main75'),refs=article.querySelector(':scope > .web75 .refs48')
  if(stages||refs){
   layout.classList.add('stageLayout127')
   const rail=box('stageRail127')
   if(stages){
    rail.append(el('h4',t('Mốc build','Build stages')),stages)
   }
   if(refs){
    const ref=refs.closest('details')
    rail.append(el('h4',t('Bảng ngọc gốc','Source gem setups')),el('small',t('Chỉ xem ngọc','Gems only')),refs)
    ref?.remove()
   }
   const tocLabel=jumps.querySelector(':scope > strong')
   jumps.insertBefore(rail,tocLabel)
   rail.onkeydown=e=>{
    const group=e.target.closest('[role=group]');if(!group)return
    const buttons=[...group.querySelectorAll('button')],i=buttons.indexOf(e.target),n=buttons.length
    const key={ArrowUp:(i+n-1)%n,ArrowDown:(i+1)%n,ArrowLeft:(i+n-1)%n,ArrowRight:(i+1)%n,Home:0,End:n-1}[e.key]
    if(i>=0&&key!==undefined){e.preventDefault();buttons[key]?.focus()}
   }
  }
  layout.classList.add('readerEnhanced133');
  const newReader=buildReader133(article,x,layout,reader,jumps);
  root.replaceChildren(layout)
  const refresh75=()=>{
   if(!reader.isConnected)return
   const i=Math.max(0,heads.findLastIndex(h=>h.getBoundingClientRect().top<innerHeight*.34))
   buttons.forEach((b,j)=>b.setAttribute('aria-current',i===j?'location':'false'));newReader.refresh()
  }
  if(root.watch75)root.watch75.disconnect()
  root.watch75=new IntersectionObserver(refresh75,{rootMargin:'0px 0px -66% 0px'})
  heads.forEach(h=>root.watch75.observe(h))
  refresh75()
 }
 function mapping116(video){
  const panel=box('mapping116',el('h4',t('Trước khi mở bản đồ','Before opening a map')))
  panel.append(lang('Đặt Waystone vào Map Device, xem số lượt hồi sinh, ô Tablet và cảnh báo điểm Atlas bị vô hiệu. Bảng bên dưới chỉ là mốc minh họa từ nguồn hướng dẫn, chưa xác minh đủ mọi số trên 1.0.1. Đừng dùng thay cho tooltip của chính viên đá.','Insert the Waystone in your Map Device. Check revives, Tablet slots and any disabled Atlas bonuses. The table below contains guide examples, not fully verified 1.0.1 counts. Do not substitute it for the actual stone preview.'))
  const choices=box('actions'),readout=box('risk116')
  readout.setAttribute('aria-live','polite')
  const limits=[[0,5,0],[2,4,1],[4,2,2],[5,1,2],[6,0,3]]
  for(const [mods,lives,slots] of limits){
   const b=btn(t(mods+' dòng',mods+' mods'),()=>{
    for(const child of choices.children)child.setAttribute('aria-pressed',String(child===b))
    readout.replaceChildren(el('strong',t('Hồi sinh (mốc tham khảo)','Revives (reference only)')+' · '+lives),el('strong',t('Ô Tablet (tham khảo)','Tablet slots (reference)')+' · '+slots))
    readout.append(lives===0?lang('Chết một lần là hết lượt theo bảng này. Đổi đá nếu đang làm nhiệm vụ quan trọng hoặc chưa quen trùm.','This setup allows no deaths. Switch stones for important quests or unfamiliar bosses.'):lives<3?lang('Ít lượt thử lại. Kiểm tra các dòng tăng sát thương, tốc độ quái và giảm hồi phục trước khi thêm Tablet.','Limited retries. Check enemy damage, speed and recovery penalties before adding a Tablet.'):lang('Phù hợp để học đường đi. Các bản đồ đặc biệt có thể giới hạn lượt riêng.','Useful for learning a route. Special maps may have separate restrictions.'))
   })
   b.dataset.mods=String(mods);choices.append(b)
  }
  choices.firstChild.click()
  panel.append(choices,readout,el('small',t('Đọc số lượt hồi sinh và ô Tablet thật trên Map Device với mọi viên đá, nhất là đá 1/3 dòng. Master và map đặc biệt có thể thay đổi điều kiện.','Read actual revivals and slots on the Map Device for every stone, including 1/3 modifiers. Masters and special maps may change the rules.')),link('https://mgn.gg/poe2/endgame','MGN · Atlas 1.0'))
  function note(vi,en,rows,sec){
   const d=el('details')
   d.append(el('summary',t(vi,en)))
   for(const [label,a,b] of rows)d.append(el('h5',label),lang(a,b))
   d.append(video(sec));panel.append(d)
  }
  note('Thiếu đá, săn mảnh hoặc chuẩn bị đánh trùm','Waystone shortage, fragments and bosses',[
   [t('Sắp hết đá','Low on stones'),'Giữ một viên dự phòng ở bậc bạn chạy ổn. Kiểm tra Doryani trước khi ghép ba viên cùng bậc ở Forgemaster’s Bench. Nếu chỉ còn ba viên, cân nhắc chạy từng viên để tìm thêm đá thay vì đổi lấy một lần thử duy nhất.','Keep a spare at a tier you can clear. Check Doryani before combining three equal tiers at the Forgemaster’s Bench. With only three left, running them separately gives you more attempts to rebuild your supply.'],
   ['Crisis Fragment · Origin Cradle · Origin Spark','Khi săn mảnh, xem dòng tăng rơi Waystone trên chính viên đá. GGG 1.0 xác nhận không cộng dòng cùng tên trên Tablet vào cơ hội rơi mảnh. Trước khi đi, kiểm tra phần thưởng của nút trên Atlas.','For fragments, inspect Waystone drops on the stone itself. GGG 1.0 excludes the equivalent Tablet bonus from fragment chances. Check the Atlas node reward before committing.'],
   ['Burning Monolith → Origin Tower','Đánh Arbiter of Ash ở Burning Monolith trước. Với Arbiter of Divinity, kiểm tra nhiệm vụ ở Origin Tower sau khi hoàn thành hai Halls. Chọn đá ít dòng nguy hiểm và luyện kỹ năng né trên trùm thường trước.','Face the Arbiter of Ash at the Burning Monolith first. After both Halls, check the Origin Tower quest for the Arbiter of Divinity. Choose manageable modifiers and practice dodging on regular bosses.']
  ],185)
  note('Chọn cơ chế theo điểm mạnh của build','Match mechanics to your build',[
   ['Ritual','Nếu trụ được trong vòng nhỏ, hạ địch gần bàn thờ rồi kích hoạt để đánh lại và kiếm Tribute. Xem hết phần thưởng trước khi tiêu. Cân nhắc hoãn mua món đắt nếu có lựa chọn Defer.','If you can survive in tight spaces, kill nearby enemies and activate the altar to fight them again for Tribute. Review rewards before spending and consider deferring expensive offers.'],
   ['Breach','Hợp với kỹ năng diện rộng. Dọn chỗ đứng và đường rút trước khi mở. Di chuyển theo mép vùng mở rộng, ưu tiên nhóm đông. Quay vào trong nếu bị ép sát tường.','Best with area damage. Clear an escape route before opening. Follow the expanding edge toward dense packs and move inward if trapped against terrain.'],
   ['Expedition','Đọc từng Remnant trước khi chốt dây nổ. Bỏ qua miễn nhiễm loại sát thương chính của bạn. Chọn đường nổ đi qua phần thưởng hữu ích trước rồi đến các nhóm quái cần đào.','Read each Remnant before detonating. Skip immunity to your main damage type. Route explosives through helpful rewards before the packs you want to unearth.'],
   ['Delirium','Phù hợp khi vừa chạy vừa dọn quái. Định hướng trước khi qua gương, bám theo sương và tránh quay lại nhặt đồ lẻ giữa lượt. Nếu thường xuyên tụt lại, thử bậc thấp hơn.','Plan a route before passing through the mirror. Clear while moving with the fog and avoid doubling back for minor drops mid-run. Drop a tier if you regularly fall behind.'],
   ['Abyss','Dọn khu vực rồi bám theo vết nứt. Khi vết nứt dừng, tập trung sát thương vào nhóm quái xuất hiện. Giữ kỹ năng di chuyển để thoát vòng vây.','Clear nearby enemies and follow the fissure. When it stops, focus the emerging pack. Save a movement skill to escape if surrounded.']
  ],441)
  panel.append(link('https://mobalytics.gg/poe-2/guides/endgame-overview',t('Mobalytics · Cơ chế bản đồ','Mobalytics · Map mechanics')),link('https://pathofexile2.com/community/patch-notes',t('GGG · Kiểm tra thay đổi phiên bản','GGG · Check patch changes')))
  return panel
 }

 // Step illustrations are original, schematic diagrams, not captures of a particular Atlas seed.
 function atlasFieldGuide125(i){
  const rows=[
   [['Thiết bị bản đồ sau chiến dịch','Post-campaign map device'],['Chọn ô nối được từ vị trí của bạn; mở bản đồ dễ và hoàn thành mục tiêu.','Pick a connected node you can reach, open an easy map and finish its objective.'],['Atlas mở đường sang ô kế tiếp.','The Atlas opens the route to an adjacent node.'],'start tower gate','catalog','Danh mục vật phẩm','Item catalogue'],
   [['Kho đá và thiết bị bản đồ','Waystone stash and map device'],['Đọc bậc đá và các dòng trên viên đá; đối chiếu với phòng thủ của build trước khi mở.','Read the tier and modifiers on the stone; check them against your defences before opening the map.'],['Bạn hoàn thành bản đồ, còn đá cho lượt sau và biết dòng nào cần tránh.','You finish the map, have a stone for your next run and know which modifiers to avoid.'],'stone lens portal','craft','Hướng dẫn chế tác','Crafting guide'],
   [['Burning Monolith và các cổng của pháo đài','The Burning Monolith and its gateways'],['Đọc mục tiêu tại Monolith, lần theo các nhánh nhiệm vụ và đem vật phẩm nhiệm vụ về đúng nơi được đánh dấu.','Read the Monolith objective, follow its quest branches and return the quest items to the marked location.'],['Nhật ký xác nhận tiến độ hoặc hiển thị bước mở trận đánh tiếp theo.','The quest log confirms progress or gives the next boss objective.'],'gate shard monolith','build','Kiểm tra trang bị','Review equipment'],
   [['Khu trung tâm của pháo đài','The central Precursor fortress'],['Theo dõi hai Halls trong nhật ký; chuẩn bị bình và kháng trước khi mở trận.','Track both Halls in the quest log, and prepare flasks and resistances before the encounter.'],['Sau khi hoàn tất các yêu cầu, kiểm tra mục tiêu Arbiter đang hiện trong game.','After completing the requirements, check the active Arbiter objective in game.'],'hall hall crown','build','Kiểm tra phòng thủ','Review defences'],
   [['The Last Bastion · cơ chế Conquerors','The Last Bastion · Conquerors mechanic'],['Nếu chơi cơ chế này, đọc mục tiêu của phe, kiểm tra quân nhu rồi chọn pháo đài phù hợp.','If playing this mechanic, read your faction objective, check supplies and select a suitable fortress.'],['Giao diện phe ghi nhận kết quả. Đây là nhánh tùy chọn, không phải điều kiện bắt buộc để farm.','The faction interface records the result. This is an optional branch, not a prerequisite for farming.'],'banner crate castle','guides','Mở thư viện build','Open build library'],
   [['Các ô có biểu tượng cơ chế trên Atlas','Mechanic icons on the Atlas'],['Chạy vài lượt cùng bậc và cùng cơ chế. Ghi thời gian, số lần chết và vật phẩm giữ lại.','Run a few maps of the same tier and mechanic. Record time, deaths and the loot you keep.'],['Chọn cơ chế mà build dọn ổn định; không mặc định cơ chế cho nhiều đồ nhất cũng cho lời nhất.','Choose what your build clears reliably. More drops need not mean better returns per minute.'],'fork clock loot','notes','Ghi kết quả chạy map','Record map results'],
   [['Nhiệm vụ của các Atlas Master','Atlas Master missions'],['Hilda: săn quái. Doryani: thanh tẩy ô nhiễm. Jado: tìm cổ vật. Chọn mục tiêu hợp cách chơi.','Hilda: hunt monsters. Doryani: cleanse corruption. Jado: uncover artefacts. Pick what suits your playstyle.'],['Đọc tiến độ nhiệm vụ và xem phần thưởng của đúng Master trước khi đầu tư thêm.','Check that Master’s mission progress and rewards before investing further.'],'beast nexus relic','notes','Lưu lựa chọn Master','Save Master notes']
  ];
  const [where,how,when,symbols,dest,viLink,enLink]=rows[i];
  const tips=[[["Bắt đầu từ ô đã mở; ô nhìn thấy chưa chắc đi được.","Start at an unlocked node. A visible node may still be unreachable."],["Theo các đường nối đang mở để hướng đến tháp.","Follow connected maps towards the tower."],["Đọc biểu tượng và thông tin mục tiêu ở đầu đường vừa mở.","Inspect the icon and objective at the end of the newly revealed route."]],[["Chọn bậc phù hợp nội lực hiện tại, không chỉ bậc cao nhất bạn có.","Use a tier you can complete, not simply the highest tier you own."],["Đặc biệt chú ý dòng làm giảm hồi phục hoặc chống lại nguồn sát thương chính của bạn.","Watch for modifiers that impair recovery or counter your main damage type."],["Xem lại viên đá và ô bản đồ đã chọn trước khi kích hoạt.","Review the selected stone and map node before activating them."]],[["Xem tên cổng trong nhật ký thay vì dựa vào hình dạng biểu tượng.","Use the gateway name in the quest log, not just the shape of its icon."],["Kiểm tra vật phẩm nhiệm vụ vừa nhặt để biết cần quay lại đâu.","Inspect the quest item you collected for its return destination."],["Quay lại địa điểm nhiệm vụ khi đã đủ yêu cầu hiển thị.","Return to the quest location once the displayed requirements are met."]],[["Tìm The Patriarch Halls bằng tên trong nhật ký.","Look for The Patriarch Halls by name in your quest log."],["The Matriarch Halls là địa điểm khác: kiểm tra riêng tiến độ của nó.","The Matriarch Halls is a separate location. Check its progress separately."],["Hai dấu mốc dẫn về mục tiêu chung; sơ đồ không quy định thứ tự mở từng Hall.","The two milestones lead to the same objective; the diagram does not require a particular order."]],[["Xem bạn đang theo phe nào trước khi chọn nhiệm vụ.","Check your active faction before choosing a mission."],["Xem quân và tài nguyên hiện có trước khi cam kết cho một lượt đánh.","Inspect your troops and supplies before committing them."],["Kiểm tra mục tiêu và phần thưởng của pháo đài đã chọn.","Read the objective and reward for the fortress you selected."]],[["Chọn một cơ chế mỗi lần thử để việc so sánh dễ hơn.","Test one mechanic at a time to make comparisons easier."],["Đo cả thời gian dọn đồ, không chỉ thời gian chiến đấu.","Include time spent sorting loot, not just combat time."],["So sánh đồ thực sự giữ hoặc bán với thời gian đã dùng.","Compare what you actually keep or sell with the time spent."]],[["Hilda hướng tới săn quái vật nguy hiểm.","Hilda focuses on hunting dangerous monsters."],["Doryani hướng tới thanh tẩy vùng bị ô nhiễm.","Doryani focuses on cleansing corruption."],["Jado hướng tới khám phá cổ vật.","Jado focuses on uncovering artefacts."]]][i];
  const labels=[
   [['Khởi điểm','Start'],['Tháp','Tower'],['Cổng','Gateway']],
   [['Bậc đá','Tier'],['Dòng trên đá','Modifiers'],['Mở map','Open map']],
   [['Cổng đá','Gateway'],['Mảnh ghép','Fragments'],['Monolith','Monolith']],
   [['Patriarch','Patriarch'],['Matriarch','Matriarch'],['Arbiter','Arbiter']],
   [['Chọn phe','Faction'],['Quân nhu','Supplies'],['Pháo đài','Fortress']],
   [['Cơ chế','Mechanic'],['Thời gian','Time'],['Đồ giữ lại','Kept loot']],
   [['Hilda','Hilda'],['Doryani','Doryani'],['Jado','Jado']]
  ][i];
  const icons={
   start:'<path d="m16 2 11 12-11 16L5 14Z"/><circle cx="16" cy="14" r="3"/>',
   tower:'<path d="M7 28h18l-2-14 3-4V4h-5v4h-3V4h-4v4h-3V4H6v6l3 4Z"/><path d="M14 28v-7q2-4 4 0v7"/>',
   gate:'<path d="M4 28V14L16 3l12 11v14h-6V15l-6-6-6 6v13Z"/>',
   stone:'<path d="m6 12 5-8 13 2 4 10-9 12L6 23Z"/><path d="m15 7-3 13 9-7-4 12"/>',
   lens:'<circle cx="13" cy="13" r="9"/><path d="m20 20 9 9M10 10h6m-6 5h5"/>',
   portal:'<ellipse cx="16" cy="16" rx="10" ry="13"/><path d="M19 8q-12 3-6 13 4 6 8-2"/>',
   shard:'<path d="m5 15 6-12 4 9-7 12Zm12 6 6-12 5 8-8 12Z"/>',
   monolith:'<path d="m12 6 6-4 5 6 2 19H8Z"/><path d="m17 8-2 16m-9 5h22"/>',
   hall:'<path d="m3 12 13-8 13 8Zm2 15h22M8 14v10m5-10v10m6-10v10m5-10v10"/>',
   crown:'<path d="m4 9 8 6 4-10 4 10 8-6-3 14H7Zm4 18h16"/>',
   banner:'<path d="M6 29V3m1 2q7-4 12 0l8 1-3 7 3 4-9-1q-4-4-11 0"/>',
   crate:'<path d="m4 12 12-7 12 7v13l-12 5-12-5Zm0 0 12 5 12-5M16 17v13M9 10l13 5"/>',
   castle:'<path d="M4 28V6h5v4h3V6h7v4h3V6h6v22Zm9 0v-8q3-6 6 0v8"/>',
   fork:'<path d="M16 28V17L7 9m9 8 10-8M3 8h6V3m14 0v6h6"/>',
   clock:'<circle cx="16" cy="17" r="11"/><path d="M16 9v8l6 4M12 2h8"/>',
   loot:'<path d="m3 13 5-5h17l4 5v14H3Zm0 2h26m-16 0v6h6v-6"/>',
   beast:'<path d="m4 6 8 5 5-4 4 3 7-5-2 12-5 6-5 4-6-4-3-6Z"/><path d="m10 16 3 2m7-2-2 2"/>',
   nexus:'<path d="M15 2 6 15l6 13 12-4 4-11Z"/><path d="m16 8-5 8 6 6 5-8Z"/>',
   relic:'<path d="M9 3h14l-3 7q11 10 2 17H10Q1 20 12 10Zm2 23h11M11 7h10m-9 9h8"/>'
  };
  const figure=el('figure',null,'field125'),board=el('div',null,'board125'),legend=el('figcaption',null,'key125');
  figure.setAttribute('aria-label',t('Sơ đồ bước '+(i+1),'Diagram for step '+(i+1)));
  const ns='http://www.w3.org/2000/svg';
  const hint=box('hint125');hint.hidden=true;hint.setAttribute('aria-live','polite');
  symbols.split(' ').forEach((sym,j)=>{
   const cell=el('button',null,'tile125'),ico=document.createElementNS(ns,'svg');
   ico.setAttribute('viewBox','0 0 32 32');ico.setAttribute('aria-hidden','true');ico.innerHTML=icons[sym];
   cell.type='button';cell.title=t(...tips[j]);cell.setAttribute('aria-expanded','false');cell.onclick=()=>{const show=cell.getAttribute('aria-expanded')!=='true';board.querySelectorAll('.tile125').forEach(b=>b.setAttribute('aria-expanded','false'));cell.setAttribute('aria-expanded',String(show));hint.replaceChildren();if(show)hint.append(lang(...tips[j]));hint.hidden=!show};
   cell.append(ico,lang(...labels[j]));board.append(cell);
   if(j===0||j===1){const sep=el('span',i===6?'·':(i===3&&j===0?'+':'→'),'sep125');sep.setAttribute('aria-hidden','true');board.append(sep)}
  });
  legend.append(lang('Sơ đồ minh họa · không phải vị trí cố định trên Atlas.','Illustration · not fixed Atlas coordinates.'));
  figure.append(board,hint,legend);
  const guide=box('fieldSteps125'); [['Đi đâu','Where',where],['Làm gì','Action',how],['Khi nào chuyển bước','Ready when',when]].forEach(([vi,en,val])=>{
   const card=box('');card.append(el('strong',t(vi,en)),lang(...val));guide.append(card);
  });
  const jump=el('a',t(viLink,enLink));jump.href='#'+dest;jump.className='jump125';jump.title=t('Mở mục này trong Atlas Rèn Đồ','Open this section inside the Atlas planner');
  const wrap=box('fieldWrap125',figure,guide,jump);return wrap;
 }
 // Atlas 1.0/1.0.1 — original walkthrough, not a copy of third-party guide prose.
 const endgameFacts131={
  ggg:['https://pathofexile2.com/community/post/683/comment/1831','GGG · 1.0'],
  patch:['https://pathofexile2.com/community/post/24252','GGG · 1.0.1'],
  maps:['https://poe2db.tw/us/Map_Boss','PoE2DB · Map Boss'],
  stones:['https://poe2db.tw/us/Waystones','PoE2DB · Waystone'],
  powerful:['https://poe2db.tw/us/Powerful_Map_Boss','PoE2DB · Powerful Map Boss'],
  precursors:['https://poe2db.tw/us/Legacy_of_the_Precursors','PoE2DB · Legacy of the Precursors'],
  sovereign:['https://poe2db.tw/us/The_Sovereign_of_Silas','PoE2DB · The Sovereign of Silas'],
  masters:['https://poe2db.tw/us/Atlas_Masters','PoE2DB · Atlas Masters'],
  tree:['https://poe2db.tw/us/Atlas_passive_skill','PoE2DB · Atlas Passive'],
  ritual:['https://poe2db.tw/us/Ritual','PoE2DB · Ritual'],
  abyss:['https://poe2db.tw/us/Abyss','PoE2DB · Abyss'],
  expedition:['https://poe2db.tw/us/Expedition','PoE2DB · Expedition'],
  breach:['https://poe2db.tw/us/Breach','PoE2DB · Breach'],
  delirium:['https://poe2db.tw/us/Delirium','PoE2DB · Delirium'],
  keywords:["https://poe2db.tw/us/Keywords","PoE2DB · Revival availability"],
  monolith:["https://poe2db.tw/us/The_Burning_Monolith","PoE2DB · Burning Monolith (level 74)"],
  origin:["https://poe2db.tw/us/The_Origin_Tower","PoE2DB · Origin Tower (level 79)"],
  keys:["https://poe2db.tw/us/Pinnacle_Keys","PoE2DB · Pinnacle Keys"],
  core:["https://poe2db.tw/us/Origin_Core","PoE2DB · Origin Core"],
  castles:["https://pathofexile2.com/news/13210","GGG · Faction castle data"],
  hotfix:["https://pathofexile2.com/community/post/25208","GGG · 1.0.1 Hotfix 3"],
  maji:["https://poe2db.tw/us/Legacy_of_the_Maji","PoE2DB · Legacy of the Maji"],
  abyssal:["https://poe2db.tw/us/Abyssal_Power","PoE2DB · Abyssal Power"],
  grandexp:["https://poe2db.tw/us/The_Grand_Expedition","PoE2DB · The Grand Expedition"],
  keepers:["https://poe2db.tw/us/Keepers_of_the_Flame","PoE2DB · Keepers of the Flame"],
  reflection:["https://poe2db.tw/us/Strange_Reflection","PoE2DB · Strange Reflection"],
  simulacrum:["https://poe2db.tw/us/Simulacrum","PoE2DB · Simulacrum"],
  fate:["https://poe2db.tw/us/Fate_of_the_Vaal","PoE2DB · Fate of the Vaal"],
  patch0c:["https://pathofexile2.com/news/12865","GGG · 1.0.0c"],
  hotfix5:["https://pathofexile2.com/community/post/26966","GGG · 1.0.1 Hotfix 5 (Temple)"],
  hotfix6:["https://pathofexile2.com/community/post/33477","GGG · 1.0.1 Hotfix 6 (Ritual)"],
  hotfix9:["https://pathofexile2.com/community/post/36526","GGG · 1.0.1 Hotfix 9 (Castle War)"],
  hotfix10:["https://pathofexile2.com/community/post/39171","GGG · 1.0.1 Hotfix 10 (Enemy troops)"],
  hotfix8:["https://pathofexile2.com/community/post/35082","GGG · 1.0.1 Hotfix 8 (Sevira)"],
  extra:["https://poe2db.tw/us/Extra_Content","PoE2DB · Extra Content"],
  azmeri:["https://poe2db.tw/us/Azmeri_Spirit","PoE2DB · Azmeri Spirit"],
  circle:["https://poe2db.tw/us/Summoning_Circle","PoE2DB · Summoning Circle"],
  corr:["https://poe2db.tw/us/Corrupted_Nexus","PoE2DB · Corrupted Nexus"],
  citadel:["https://poe2db.tw/us/Citadel","PoE2DB · Citadel"],
  city:["https://poe2db.tw/us/City","PoE2DB · City"],
  factionevent:["https://pathofexile2.com/news/30150","GGG · Faction event 26/12/2026"]
 };
 const endgamePlans131=[
  {
   goal:['Mục tiêu: từ nhân vật vừa xong Act 6 đến Atlas đã mở, có đường đi và còn Waystone để chạy tiếp.','Goal: move from a completed Act 6 campaign to an open Atlas, with a route and spare Waystones.'],
   steps:[
    ["a","Nhận nhiệm vụ đầu Endgame","Start the Endgame quest","Mở World Map Act 6 và đến Ziggurat Refuge. Gặp Doryani để bắt đầu Legacy of the Precursors, nhận Book of Specialisation và kiểm tra Map Device. Dùng sách; nhận Waystone miễn phí từ Doryani trước khi vào map.","Travel to the Ziggurat Refuge from the Act 6 world map. Speak to Doryani for Legacy of the Precursors, receive and use the Book of Specialisation, inspect the Map Device and claim the free Waystone."],
    ['b','Chuẩn bị nhân vật','Prepare your character','Mở bảng Character. Ưu tiên kháng lửa, băng, sét tiến đến 75% (giới hạn mặc định), bổ sung máu hoặc Energy Shield, giày tốc chạy, bình hồi phục, Charm chống trạng thái và kỹ năng đánh boss. Kiểm tra kháng Chaos riêng.','Open the Character panel. Aim towards 75% fire, cold and lightning resistance (default cap), adequate life or Energy Shield, movement-speed boots, flasks, ailment charms and a way to kill bosses. Check chaos resistance separately.'],
    ['c','Mở map đầu tiên','Open the first map','Mở Map Device, chọn ô kề vị trí xuất phát có đường nối đang khả dụng. Đặt Waystone bậc thấp, đã nhận diện, đọc các dòng trên đá và số lượt hồi sinh, rồi kích hoạt. Vào cổng; đừng dùng hết đá dự phòng ngay lượt đầu.','Open the Map Device, select a reachable node connected to your starting location, insert an identified low-tier Waystone, check its modifiers and revival allowance, and activate. Enter the portal; keep a spare stone.'],
    ['d','Hoàn thành ô bản đồ','Complete a map node','Tìm boss và hạ nó; kiểm tra thông báo Map Complete hoặc mục tiêu riêng của bản đồ. Không cần giết hết mọi quái thường chỉ để nối đường. Quay lại Atlas, xác nhận đường sang ô kế tiếp đã mở.','Find the boss and defeat it; check the completion notice or the map-specific objective. You do not need to kill every ordinary monster simply to travel. Return to the Atlas and verify the next connection is open.'],
    ["map-return","Báo cáo map đầu và nhận mục tiêu Tower","Report the first map and obtain the Tower objective","Khi đã hoàn thành map đầu, trở lại Ziggurat Refuge và nói chuyện với Doryani. Nếu không thấy Tower theo nhiệm vụ, kiểm tra đoạn hội thoại còn thiếu. Đây là bước riêng trước khi tìm Precursor Tower.","Once the first map is complete, return to the Refuge and talk to Doryani. If the Tower objective does not appear, check for unfinished dialogue. This precedes travelling to a Precursor Tower."],
    ["e","Mở Tháp và vùng sương mù","Reveal the fog with a Tower","Sau map đầu, về gặp Doryani trước khi đi Precursor Tower được đánh dấu. Hoàn thành Tower, gặp Doryani theo nhật ký và bật Precursor Beacon. Từ vùng vừa mở, tìm Ancient Gateway; vị trí từng map và đường đi thuộc Atlas riêng của bạn.","After your first map, speak to Doryani before following the marked Precursor Tower. Complete the Tower, speak to Doryani as prompted, and activate the Precursor Beacon. Find the Ancient Gateway in the newly revealed area; exact connections depend on your own Atlas."],
    ["f","Các nhánh song song (không bắt buộc)","Parallel branches (optional)","Ghé Hilda’s Campsite ở tây nam để mở Master, tìm Corrupted Nexus hoặc anomaly map. Nếu chơi Conquerors, gặp Varric tại Refuge rồi đánh dấu The Last Bastion ở phía đông. Có thể đi các nhánh này, farm hoặc làm cơ chế trước khi đánh Arbiter; không phải điều kiện mở Arbiter.","Visit Hilda’s Campsite southwest of the start, a Corrupted Nexus or an anomaly map to progress Masters. In Conquerors, meet Varric at the Refuge and mark the Last Bastion to the east. These branches and farming can advance before the Arbiters and are not prerequisites for them."]
   ],
   ready:['Đã hạ được boss map thường, mở đường đến Gateway hoặc Tower và giữ được đá cho lượt sau. Không cần đợi hoàn thiện toàn bộ trang bị.','You can defeat regular map bosses, have a route to a Gateway or Tower, and retain stones for the next run. Perfect gear is not required.'],
   traps:[['Thiếu sát thương hoặc bị chết liên tục: lùi bậc đá, chỉnh kháng/cơ chế hồi phục và thử lại trên map thường.','If damage or survival is poor, lower the tier, adjust resistances and recovery, and practise on ordinary maps.'],['Map chưa mở đường: xem mục tiêu còn thiếu; ở Tower, boss chết chưa đủ nếu Beacon chưa kích hoạt.','If the path stays closed, inspect unfinished objectives. At a Tower, boss death alone is not enough until the Beacon is activated.']],
   refs:["ggg","maps","precursors","stones"]
  },
  {
   goal:['Mục tiêu: tăng bậc Waystone ổn định, không bị cạn đá; chỉ thêm độ khó khi phần thưởng đáng với rủi ro.','Goal: climb Waystone tiers without exhausting your supply; add difficulty only for worthwhile rewards.'],
   steps:[
    ["a","Hiểu bậc đá và cấp quái","Understand tiers and area levels","Waystone T1 mở khu cấp 65; T6=70, T11=75, T14=78, T15=79, T16=80 theo dữ liệu đá. Cấp thật có thể tăng bởi modifier. Lên bậc khi đã ổn định, không dùng T15/T16 chỉ vì có đá.","A T1 Waystone opens level 65; T6=70, T11=75, T14=78, T15=79 and T16=80 in base stone data. Modifiers may raise the actual area level. Climb only when current tiers are stable."],
    ["same-tier","Giữ đá cùng bậc: mục tiêu Rare cuối","Sustain the current tier: final Rare","Sau khi mở đường bằng cách hạ boss, nếu còn sức hãy dọn các Rare trong map. Tooltip Map Objective Waystone Drops ghi Rare cuối có cơ hội rơi đá bằng bậc map đang chạy; tách điều này khỏi cơ hội nâng bậc từ Powerful Boss cuối. Dùng thêm modifier trên đá chỉ khi build xử lý được.","After opening the route by defeating the boss, clear remaining Rares if safe. Map Objective Waystone Drops lists a chance for the final Rare to drop an equal-tier stone. This is separate from the higher-tier chance on the final Powerful Boss. Add stone modifiers only when the build can handle them."],
    ['b','Chọn Powerful Map Boss để lên bậc','Target Powerful Map Bosses to climb','Đọc tooltip ô Atlas và tìm Powerful Map Boss. Boss Powerful cuối cùng trong map mới có cơ hội rơi Waystone cao hơn bậc đang chạy; không phải bảo đảm. Dòng tăng cơ hội rơi Waystone giúp cơ hội này. Nếu đã có Overseer Tablet, kiểm tra có thể dùng cho ô mục tiêu hay không.','Inspect the Atlas node for a Powerful Map Boss. Only the final Powerful boss can drop a higher-tier stone; the chance is not guaranteed. Waystone-drop modifiers can help. If available, check whether an Overseer Tablet can affect the target map.'],

    ['c','Sửa đá vừa đủ, đừng cố sáu dòng','Craft stones to a safe modifier count','Đá Normal có thể dùng Transmutation rồi Augmentation để lấy dòng Magic; Orb of Alchemy nâng Normal thành Rare. Chỉ thêm dòng khi kiểm tra được rủi ro: giảm hồi phục, giảm sát thương thực tế, quái mạnh hoặc gây trạng thái. Càng nhiều dòng thì số lượt hồi sinh thông thường càng giảm.','Use Transmutation and Augmentation to turn a normal stone into a magic one; Alchemy upgrades a normal stone to rare. Add further modifiers only after checking recovery penalties, damage counters, dangerous monsters and ailments. More modifiers generally reduce revivals.'],
    ["d","Chèn Tablet tại Map Device","Insert Tablets at the Map Device","Dùng Tablet phù hợp: Irradiated tăng cấp khu, Overseer hướng đến Powerful Boss, loại khác thêm cơ chế. Số ô và số lượt hồi sinh phải lấy từ Map Device hiện tại. Nếu map đã thất bại, tooltip hiện hành không cho chèn Tablet khi thử lại; các bản đồ riêng có thể có luật khác.","Choose Tablets for your goal: Irradiated for area level, Overseer for Powerful Bosses, and league Tablets for mechanics. Read slots and revivals in the live Map Device. Current map-node data disables Tablets on retrying failed maps; special areas can have separate rules."],
    ["fail-retry","Map thường thất bại: mất những gì?","What is lost after a normal map fails?","Map thường có thể mở lại; dữ liệu Map Node ghi rõ thử lại không còn nội dung bổ sung, Essence, Shrine, Strongbox, trạng thái Corrupted và ô Tablet. Đây không phải hoàn lại lượt farm ban đầu. Sáu map đặc biệt không cho làm lại nếu chết; xem cảnh báo dưới các tab.","An ordinary failed map may be reopened, but current Map Node text removes extra content, Essences, Shrines, Strongboxes, corruption and Tablet use on retry. It does not restore the original run. Six special maps cannot be redone upon death; see the warning under these tabs."],
    ['e','Giữ nguồn dự phòng','Maintain a reserve','Khóa lại vài viên bạn chạy chắc tay. Khi thiếu đá, xem hàng của Doryani và cân nhắc Forgemaster’s Bench: ba viên cùng bậc để ghép lên bậc tiếp theo. Tránh đổi toàn bộ kho lấy chỉ một lượt thử.','Keep several stones at a reliable tier. If running low, inspect Doryani’s stock and consider combining three equal-tier stones at the Forgemaster’s Bench. Do not turn your entire reserve into a single attempt.'],
    ['f','Tăng độ khó sau khi đã ổn định','Increase difficulty after stable clears','Khi đã chạy đều bậc hiện tại, chọn một map trùm mạnh để thử bậc cao hơn. Dành đá đơn giản cho mục tiêu nhiệm vụ quan trọng. T15/T16, corruption và nhiều dòng mạnh là giai đoạn đầu tư sau khi nhân vật đã đủ sức; xem yêu cầu tên khu trực tiếp thay vì mặc định mọi map cùng điều kiện.','After repeatable clears, test the next tier on a powerful boss. Reserve manageable stones for important quests. Treat T15/T16, corruption and difficult modifiers as later investments; read the named area’s actual entry requirement.'],
    ["fragments","Săn mảnh Pinnacle đúng nguồn","Farm Pinnacle fragments with the right bonus","GGG 1.0: Ancient, Faded, Weathered Crisis Fragment, Origin Cradle và Origin Spark tăng tỷ lệ theo dòng Waystone-found trên chính viên Waystone. Dòng Waystones trên Tablet không còn tăng cơ hội rơi các mảnh này; Ancient Modifier cũng không xuất hiện ở City Biomes.","GGG 1.0: the drop chances of the three Crisis Fragments and Origin Cradle/Spark use the Waystone-found bonus on the stone itself, not the Tablet version of that bonus. City biomes no longer roll Ancient Modifiers."]
   ],
   ready:['Chạy liên tiếp được vài map ở bậc hiện tại, không cạn đá và đã biết những modifier nào build của mình không xử lý được.','You can complete several maps at your current tier, retain spare stones and identify modifiers your build cannot handle.'],
   traps:[['Không có Waystone cao hơn sau khi hạ boss là bình thường: đây là cơ hội rơi, không phải phần thưởng chắc chắn mỗi lượt.','A higher-tier stone is not a guaranteed boss reward.'],['Map chết rồi chạy lại có thể mất Tablet/cơ chế bổ sung; đừng đánh giá lợi nhuận mà bỏ chi phí đá, craft và lượt thất bại.','A failed map may lose its optional content or Tablet access. Include stones, crafting and failed attempts in your cost estimate.']],
   refs:["powerful","stones","maps","ggg","keywords","tree"]
  },
  {
   goal:['Mục tiêu nhiệm vụ Legacy of the Precursors: đi qua Ancient Gateway, hoàn thành cả hai Enigma Chamber và mở trận Arbiter of Ash tại Burning Monolith.','Story target: cross the Ancient Gateway, finish both Enigma Chambers and unlock the Arbiter of Ash at the Burning Monolith.'],
   steps:[
    ["a","Mở Ancient Gateway","Unlock Ancient Gateway","Dò đường từ Tower đến Ancient Gateway. Dùng đủ bốn cần gạt, đến bệ trung tâm, gọi và nói với Doryani, rồi bật Precursor Beacon. Quay lại Atlas để xác nhận lối vào pháo đài.","Reach Ancient Gateway from the revealed Tower. Activate four levers, go to the central platform, summon and speak with Doryani, then activate the Precursor Beacon. Verify fortress access on the Atlas."],
    ['b','Tới Burning Monolith','Reach the Burning Monolith','Trong pháo đài, đến Burning Monolith theo tên khu. Nói chuyện với Doryani để nhận hướng đi Western Gateway và Eastern Gateway. Khi chọn mỗi ô, đọc bậc Waystone tối thiểu hiển thị.','Inside the fortress, locate the Burning Monolith by name. Speak to Doryani for the western and eastern gateway objectives. Read the entry-tier requirement on each target node.'],
    ["c","Nhánh Tây: Western Enigma Chamber","Western route: Western Enigma Chamber","Gạt đủ bốn cần ở Western Gateway, hạ Precursor Separator ở bệ trung tâm, đi thang máy và bật Beacon. Vào Western Enigma Chamber; thắng Count Geonor. Quay về Ancient Enigma, nhặt Ancient Crisis Fragment theo nhật ký.","Activate four levers in Western Gateway, defeat Precursor Separator, take the elevator and activate the Beacon. Enter Western Enigma Chamber and defeat Count Geonor. Return to the Ancient Enigma and collect the quest's Ancient Crisis Fragment."],
    ["d","Nhánh Đông: Eastern Enigma Chamber","Eastern route: Eastern Enigma Chamber","Gạt đủ bốn cần ở Eastern Gateway, hạ Precursor Refiner, đi thang máy và bật Beacon. Vào Eastern Enigma Chamber thắng Doryani, Royal Thaumaturge; trở lại Ancient Enigma nhặt Weathered Crisis Fragment. Chọn nhánh theo các đường đã mở.","Activate four levers in Eastern Gateway, defeat Precursor Refiner, take the elevator and activate the Beacon. Defeat Doryani, Royal Thaumaturge at Eastern Enigma Chamber, then return to the Ancient Enigma for Weathered Crisis Fragment. Follow whichever route is available."],
    ["missing-fragment","Nếu đã hạ boss nhưng chưa lấy mảnh","If a quest fragment was missed","Nhật ký riêng có hướng dẫn mở instance mới của Western hoặc Eastern Enigma bằng Waystone nếu đã thắng nhưng còn thiếu vật phẩm. Làm đúng mục tiêu quest, không mua phiên bản Pinnacle Key cùng tên.","The quest has explicit instructions to create a new instance of the relevant Western or Eastern Enigma with a Waystone if the boss was defeated but the quest item is missing. Follow that objective, not a bought Pinnacle Key of the same name."],
    ["e","Mở trận và đánh Arbiter of Ash","Unlock and defeat the Arbiter of Ash","Về Burning Monolith với hai mục tiêu Enigma đã hoàn tất. Theo Doryani để kích hoạt Sealed Passageway và vào arena. Dữ liệu khu nhiệm vụ ghi cấp 74, không nhận/mất XP và hồi sinh không giới hạn. Đọc tooltip khi vào; giữ kỹ năng né cho dấu hiệu tấn công lớn.","Return to the Burning Monolith after both Enigma objectives. Follow Doryani's instructions to activate the Sealed Passageway and fight. Quest-area data lists level 74, no XP gain/loss and unlimited revivals. Check the area tooltip and save dodges for major attacks."],
    ["f","Hoàn tất sự kiện sau trận","Finish the post-boss objective","Sau khi thắng, tương tác Fourth Edict, dùng thang máy đi lên; triệu hồi và nói chuyện với Doryani. Nếu nhật ký yêu cầu trở xuống, dùng lại thang máy. Bám mục tiêu tiếp theo tại Origin Tower; không rời đi khi còn việc ở Monolith.","After the kill, inspect the Fourth Edict, ascend using the elevator, summon and speak to Doryani. If the quest directs you below, use the elevator again. Confirm the Origin Tower objective before leaving the Monolith."],
    ["citadels","Săn bộ 3 Crisis Fragment tại Citadel","Farm three Crisis Fragments at Citadels","Để đánh lại Ash, dò City và các Citadel trên Atlas. Dùng Waystone T15+ theo tooltip: Iron (Ezomyte) → Ancient; Copper (Faridun) → Faded; Stone (Vaal) → Weathered. Mỗi loại cho một mảnh tương ứng, dòng Waystone-drop trên đá tạo cơ hội nhận thêm. Đừng nhầm mảnh farm với bộ 2 mảnh quest Enigma.","For repeat Ash, find the cities and their Citadels. The listed requirement is T15+: Iron (Ezomyte) gives Ancient, Copper (Faridun) gives Faded, Stone (Vaal) gives Weathered. Waystone drop chance on the stone can yield more fragments. Do not confuse these repeat keys with the two quest Enigma fragments."],
    ["city-power","City và Fragments of Precursor Power","Cities and Fragments of Precursor Power","Nếu có sức mạnh đánh boss, dọn thêm ô City trước khi vào Citadel: cứ hai map trong City sẽ nạp Fragment of Precursor Power cho Citadel gần nhất. Hạ Citadel Boss để đổi các Fragment thành modifier ở map ngoài City gần đó. Boss có trạng thái Pinnacle of Power mạnh gấp đôi Effectiveness, rơi gấp đôi Crisis Fragment và thêm Lineage Support; đọc tooltip trước khi mạo hiểm.","When ready for bosses, clear more City nodes before their Citadel: each pair of completed City maps adds a Fragment of Precursor Power to the nearest Citadel. Defeat its boss to apply the associated modifiers to nearby non-City maps. Pinnacle of Power bosses have double Effectiveness and Crisis Fragment drops, plus an extra Lineage Support. Check the actual node first."],
    ["repeat-ash","Phân biệt trận cốt truyện và đánh lại","Distinguish story and repeat Ash","Tuyến nhiệm vụ trên dùng 2 mảnh Ancient và Weathered. Danh mục Pinnacle Keys còn có 3 mảnh Ancient/Faded/Weathered gắn cửa Burning Monolith để đánh lại; tách chúng khỏi Quest Items cùng tên. Kiểm tra cửa/trận đang mở và không mua mảnh thứ ba thay cho quest. Ba chìa Calamity Primary, Secondary và Tertiary cũng có tooltip dùng tại cửa Burning Monolith; xem đúng cửa và điều kiện trong game.","The storyline above uses two quest fragments, Ancient and Weathered. The separate repeat Pinnacle Key entries are Ancient, Faded and Weathered Crisis Fragments for the Burning Monolith door; distinguish them from identically named Quest Items. Check the door and encounter before buying a key. Primary, Secondary and Tertiary Calamity Fragments are also listed for a Monolith door; read the specific door and condition in game."]
   ],
   ready:['Legacy of the Precursors đã xác nhận Arbiter of Ash và chỉ mục tiêu tiếp theo tại Origin Tower.','Legacy of the Precursors has recorded the Arbiter of Ash kill and points you towards the Origin Tower.'],

   traps:[['Mảnh không nhặt được: kiểm tra đã trực tiếp hạ boss của nhánh nhiệm vụ và hoàn thành tương tác Ancient Enigma. Dữ liệu phiên bản có thể khác giữa trận cốt truyện và trận farm.','If a fragment cannot be claimed, verify participation in the quest boss kill and the Ancient Enigma interaction. Story and repeat-boss entry requirements can differ.'],['Đừng mua nhầm vật phẩm farm Arbiter để thay cho một mục tiêu nhiệm vụ chưa làm. Đọc tên chính xác trong nhật ký và trên Map Device.','Do not substitute a repeat-boss fragment for unfinished story progression. Check the exact item and area names in the quest and Map Device.']],
   refs:["precursors","stones","ggg","monolith","keys","citadel","city"]
  },
  {
   goal:['Mục tiêu: lấy đủ Origin Spark và Origin Cradle, hợp thành Origin Core, thắng Arbiter of Divinity và trả nhiệm vụ cuối tuyến Precursor.','Goal: obtain Origin Spark and Origin Cradle, create an Origin Core, defeat the Arbiter of Divinity and turn in the Precursor storyline.'],
   steps:[
    ['a','Nhận nhiệm vụ tại Origin Tower','Accept the Origin Tower objective','Sau Arbiter of Ash, theo đường nhiệm vụ đến Origin Tower. Khám phá khu, gọi Doryani và nói chuyện để nhận hai Halls. Đây là hai mục tiêu riêng, không phải một map có hai tên.','After the Arbiter of Ash, follow the quest to the Origin Tower. Explore, summon Doryani and take the two Hall objectives. They are separate areas.'],
    ['b','Patriarch Halls: lấy Origin Spark','Patriarch Halls: obtain Origin Spark','Mở The Patriarch Halls bằng Waystone phù hợp yêu cầu. Hạ Phyx, Sentinel of the Spark; tương tác Ancient Curiosity và nhặt Origin Spark. Kiểm tra vật phẩm nằm trong kho trước khi rời.','Open The Patriarch Halls with a Waystone meeting its requirement. Defeat Phyx, Sentinel of the Spark, activate the Ancient Curiosity and collect the Origin Spark before leaving.'],
    ["c","Matriarch Halls: lấy Origin Cradle","Matriarch Halls: obtain Origin Cradle","Thắng Phya, Sentinel of the Cradle ở The Matriarch Halls, kích hoạt Ancient Curiosity và nhặt Origin Cradle. Cả hai Halls thuộc sáu map GGG 1.0 nêu không được làm lại khi chết; chọn đá an toàn, đừng nhầm với luật hồi sinh của trận Divinity.","Defeat Phya, Sentinel of the Cradle in The Matriarch Halls; activate the Ancient Curiosity and collect Origin Cradle. Both Halls are among the six maps GGG 1.0 says cannot be redone upon death. Choose safe stones and do not assume Divinity's revival rules apply."],
    ["missed-origin","Thiếu vật phẩm dù đã thắng Hall","If a Hall victory did not grant its quest item","Nếu bạn đã hạ boss hợp lệ mà chưa nhặt Spark hoặc Cradle, đọc mục tiêu Ancient Curiosity; quest có thể hướng dẫn mở instance Hall tương ứng bằng Waystone. Đây là hướng dẫn thu vật phẩm sau khi thắng, không có nghĩa được làm lại map đã mất vì chết.","If you defeated the Hall boss but missed Spark or Cradle, check the Ancient Curiosity objective. The quest may direct you to create a new instance of the appropriate Hall with a Waystone. This recovery after a victory does not mean a Hall lost through death can be redone."],
    ['d','Chế tạo Origin Core','Create the Origin Core','Đưa cả hai vật phẩm về Doryani tại Origin Tower. Đặt chúng vào Precursor Reactor, kích hoạt và nhặt Origin Core sau khi nhận mục tiêu mới. Nếu thiếu vật phẩm, kiểm tra từng Hall đã ghi nhận phần thưởng.','Return with both items to Doryani at the Origin Tower. Insert them in the Precursor Reactor, activate it, and collect the Origin Core when prompted. If an item is missing, verify that Hall’s reward objective.'],
    ["e","Mở và đánh Arbiter of Divinity","Open and defeat the Arbiter of Divinity","Leo tháp và đặt Origin Core. Dữ liệu khu nhiệm vụ Origin Tower: cấp 79, không nhận/mất XP, hồi sinh không giới hạn. Kiểm tra Master Doryani và Head of the Snake trước nếu đang học Pinnacle; không mặc định mọi trận farm đều cùng luật.","Ascend the tower and place Origin Core. The Origin Tower quest area is level 79, has no XP gain/loss and unlimited revivals. Check Doryani and Head of the Snake if learning Pinnacles; do not assume repeat fights share every rule."],
    ["f","Trả nhiệm vụ, kiểm tra điểm và phần mở khóa","Turn in the quest and inspect unlocks","Sau thắng Divinity, nói với Doryani ở tháp, về Ziggurat Refuge rồi gặp Doryani theo nhật ký. Nhận và dùng sách/Phần thưởng Atlas nếu hiện; danh mục quest gồm Vanquisher’s Book of Knowledge V. Kiểm tra số điểm Core thực nhận, đừng mặc định đã đầy 75.","After Divinity, speak to Doryani in the tower, return to Ziggurat Refuge and talk to him as prompted. Claim any displayed Atlas reward/book; the quest data includes Vanquisher’s Book of Knowledge V. Verify how many Core points you actually received rather than assuming all 75."],
    ["repeat-divinity","Origin Core để farm lại Divinity","Origin Core for repeat Divinity","Origin Core có bản Pinnacle Keys giao dịch riêng, khác bản Quest Items. Dữ liệu công thức tại The Origin Tower ghi 1 Origin Spark + 1 Origin Cradle cho 1 Origin Core; đọc đúng loại item và điều kiện cửa trước khi đầu tư.","Origin Core has a separate tradeable Pinnacle Key version and a Quest Items version. Current recipe data at The Origin Tower lists one Origin Spark plus one Origin Cradle for one Core. Check the item variant and encounter door before investing."]
   ],
   ready:['Quest đã hoàn tất hoặc hiện đúng phần thưởng cuối. Bạn đã mở đường đến phần farm Pinnacle boss và có thể tiếp tục thu các điểm Atlas còn thiếu.','The quest is marked complete or has its final reward ready. You can pursue repeatable Pinnacle bosses and missing Atlas points.'],
   traps:[['Có Spark mà thiếu Cradle (hoặc ngược lại): quay đúng Hall, không lặp sai map. Nếu NPC không nhận, kiểm tra mục tiêu Ancient Curiosity.','If one item is missing, return to its specific Hall and inspect the Ancient Curiosity objective.'],['Bản đồ Hall và trận trùm Origin Tower không dùng chung luật hồi sinh. Hãy đọc cảnh báo mỗi khu thay vì áp quy tắc của trận Divinity cho toàn tuyến.','The Hall maps and the Origin Tower fight do not necessarily share revival rules; inspect each warning.']],
   refs:["precursors","stones","ggg","origin","core","keys"]
  },
  {
   goal:['Nhánh Conquerors of Wraeclast (league): mở căn cứ, xây đội, giải cứu các Commander, hoàn thành The Sovereign of Silas và mở chiến tranh phe toàn Atlas. Nên khởi động nhánh này từ đầu Endgame.','Conquerors league branch: establish a stronghold, build an army, free commanders, finish The Sovereign of Silas and unlock faction conquest. Start it early.'],
   steps:[
    ['a','Gặp Varric và chiếm Last Bastion','Meet Varric and claim The Last Bastion','Trong league Conquerors, gặp Varric ở Ziggurat Refuge. Theo dấu nhiệm vụ về lâu đài bỏ hoang phía đông, nối các map tới The Last Bastion và nhận quyền căn cứ. Nếu chơi ngoài league này, kiểm tra có nhiệm vụ tương ứng hay không.','In Conquerors, meet Varric in the Ziggurat Refuge, follow the quest east to the abandoned Last Bastion and claim the stronghold. Check availability if playing outside this league.'],
    ['b','Chọn phe và xây đội quân','Choose a faction and build an army','Giao diện phe cho chọn Ezomyte, Karui hoặc Maraketh. Đọc kiểu lính và công trình trước khi chốt; chọn theo lối chơi, không theo lời đồn vật phẩm độc quyền. Dành War Supplies cho tuyển quân và nâng sản xuất cần thiết, kiểm tra vàng trước khi chi.','Choose Ezomyte, Karui or Maraketh after comparing units and buildings. Select for the way you play, not alleged exclusive loot. Reserve War Supplies for recruitment and useful production upgrades, and check gold costs.'],
    ["supplies-recruit","Thu Supplies, Gold và tuyển Veteran/Elite","Collect supplies, gold and Veteran/Elite troops","Trong map Endgame, hạ boss và tìm checkpoint để hiện Supplies cùng nội dung map. Sau Conquerors Mission, mở cache cuối trận (Gold dành cho chủ map). Bản 1.0.0c giảm nửa Gold tuyển/nâng lính Endgame. Tìm Recruitment Outpost trên Atlas: với lính bạn tuyển, Veteran có thêm 50% Army Power, Elite thêm 100% so với chuẩn. Không nhầm với thưởng sát thương và máu của quân địch sau Hotfix 10. Chừa quân dự phòng, đừng chỉ nhìn tổng vàng.","After defeating the Endgame map boss and discovering checkpoints, check the revealed Supplies. Open the cache after a Conquerors Mission; its gold is reserved for the map owner. Patch 1.0.0c halved endgame recruitment/upgrade gold costs. Find Recruitment Outposts: your recruited Veterans have 50% more Army Power, Elites 100% more. Distinguish this from enemy damage and life bonuses after Hotfix 10. Keep troop reserves instead of watching gold alone."],
    ["c","Thắng Besieged Village","Win the Besieged Village","Dùng Enemy Power hiển thị làm mốc tham khảo; kiểm phẩm chất Veteran/Elite của quân địch nếu có (xem cảnh báo Hotfix 10). Hạ lính, chỉ huy và Bortol, Raider Captain; theo quest lấy Hutch Key và mở Treasury khi mục tiêu yêu cầu; có thể diễn ra sau khi trở về Last Bastion.","Use the displayed Enemy Power as a baseline; check enemy Veteran/Elite ranks where present (see the Hotfix 10 warning). Defeat the troops, enemy commander and Bortol, Raider Captain; follow the quest to take the Hutch Key and loot the Treasury when prompted, including on return to Last Bastion."],

    ["d","Ba lâu đài, trở về căn cứ","Three castles, then return to the stronghold","Hạ các Castle Lords của Rathmire Castle, Lazarin Castle và Morukoa Castle ở bất kỳ thứ tự cho phép. Về The Last Bastion theo nhật ký trước khi đến Frozen Lake; không bỏ qua bước hội thoại và kho thưởng của căn cứ.","Defeat the three Castle Lords of Rathmire, Lazarin and Morukoa in any available order. Return to The Last Bastion when prompted before the Frozen Lake; do not skip the stronghold dialogue and treasury."],
    ["frozen","Frozen Lake: Warlords và giải cứu Commander","Frozen Lake: warlords and commander rescue","Đánh lính và từng Warlord: Eldra (Rathmire), Rithva (Lazarin), Laukoto (Morukoa). Nhặt Vault Key tương ứng, mở Vault, loot Treasury, thả tù nhân và gặp Althea, Vandros, Castrian; nhận đủ Signets theo quest.","Defeat the troops and each warlord: Eldra at Rathmire, Rithva at Lazarin and Laukoto at Morukoa. Loot the corresponding Vault Key, open the vault, claim the treasury, free the prisoner, then speak to Althea, Vandros and Castrian; collect the quest Signets."],
    ['e','Giao map cho Commander','Delegate maps to commanders','Khi giải cứu và mở được Commander, cấp quân và Waystone rồi chọn hàng đợi map bằng giao diện riêng. Ưu tiên những nhiệm vụ đủ sức mạnh và còn quân dự phòng, theo dõi kết quả sau khi bạn chạy map khác. Patch 1.0.1 giảm chi phí power và cho hàng đợi tự chạy tiếp khi lại đủ điều kiện.','Once commanders are unlocked, assign troops, Waystones and maps through their panel. Queue feasible missions and retain reserves while you run other maps. Patch 1.0.1 reduces power costs and lets stalled queues resume automatically when eligible.'],
    ["f","Thu ba Signet và mở Sanguar Sanctuary","Collect three signets and open Sanguar Sanctuary","Giữ Sevira’s First, Second và Third Signet, thắng trận lính của Sevira, đến Sanguar Sanctuary. Mở Treasury khi yêu cầu, gọi Varric và đưa Signets cho Bloodbound Guardians. Nếu mất mảnh quest, nhật ký cho phép nói với Varric để thu hồi. Đến gặp Sevira, chứng kiến và nói với Althea trước trận.","Keep the three quest Signets, defeat Sevira’s army and enter Sanguar Sanctuary. Loot the treasury when prompted, summon Varric and hand the Signets to the Bloodbound Guardians. If a quest Signet is missing, the quest directs you to recover it from Varric. Approach Sevira, witness Althea and speak to her before the fight."],
    ["sevira-fight","Sevira: luật chiến đấu 1.0.1","Sevira: 1.0.1 encounter rules","Hạ Sevira, Sovereign of Silas. GGG 1.0.1 tăng máu boss 50%, thêm Corrupted Blood vào một số skill, chỉnh sát thương; hồi sinh không giới hạn và không thể tạm dừng trong trận. Kiểm tra giải/chống Corrupted Blood và đòn boss. Hotfix 8 sửa cấp Sevira tăng 1 sau lần hạ đầu tiên; cũng chỉnh sát thương Oriana và Eldra. Sau trận lấy Sanguar Vault Key, vào Treasury và kiểm tra Golden Crown.","Defeat Sevira, Sovereign of Silas. GGG 1.0.1 raises her life by 50%, adds Corrupted Blood to some skills and revises damage; the fight has unlimited revivals and cannot be paused. Prepare Corrupted Blood mitigation and watch boss attacks. Hotfix 8 fixes the one-level increase after Sevira's first kill and adjusts Oriana and Eldra damage. Afterwards collect the Sanguar Vault Key and investigate the Golden Crown in the treasury."],
    ["sovereign-turn-in","Trả nhiệm vụ và nhận Forgemark","Turn in and claim the Forgemark","Nói với Althea trong Sanctuary, nhận lựa chọn thưởng hiển thị (Sovereign Iron, Undying Hide hoặc Eternal Gold); về Last Bastion và lấy kho Treasury cuối. Chỉ sau khi quest ghi hoàn thành mới đánh dấu xong tuyến cốt truyện.","Speak to Althea within the Sanctuary and claim the reward choice shown (Sovereign Iron, Undying Hide or Eternal Gold); return to Last Bastion and loot the final treasury. Mark the story complete only when the quest confirms it."],
    ["g","Siege, ảnh hưởng phe và phần thưởng","Siege, faction influence and rewards","Sau quest, kiểm tra phe sở hữu, lực lượng, đường và thưởng của thành. Chiếm thành có thể mở điểm xuất phát mới. Patch 1.0.1 có Reattempt Battle khôi phục quân khi thử lại sau khi quân bị hạ. Trạng thái thành dùng chung khác bản đồ Atlas cá nhân của bạn.","After the quest, check ownership, troop strength, route and current rewards. Capturing castles can open new starting locations. Patch 1.0.1 adds Reattempt Battle, restoring troops for a retry after a wipe. Shared faction castle state differs from your personal Atlas."],
    ["siege-units-hf9","Kiểm quân sau trận: Poleaxe và Bloodbound Archer","After battle: check Poleaxes and Bloodbound Archers","Từ Hotfix 9, một lính Execratus Poleaxe tử trận chỉ có 80% cơ hội hồi sinh, trước đây là 100%. Kiểm số quân còn lại trước khi đánh thành tiếp. Một Bloodbound Archer không còn áp dụng Siphoning Shot lên mọi đơn vị địch đứng thẳng hàng; đừng xếp một cung thủ để phủ cả hàng. Đây là thay đổi cho lính, không phải số lượt hồi sinh của người chơi.","A slain Execratus Poleaxe now has an 80% revive chance, down from 100%. Check your surviving troops before the next siege. One Bloodbound Archer can no longer apply Siphoning Shot to every enemy unit lined up with it; do not rely on one archer to cover a whole line. These are army-unit changes, not a change to player revivals."],
    ["sanguar-craft","Kho Conquerors và vật liệu Sanguar","Conquerors treasuries and Sanguar materials","Chiếm thành hoặc hoàn tất nhiệm vụ, mở Treasury theo mục tiêu. Bản 1.0.0c đổi Crimson Copper/Leather/Silver thành Sanguar Resin/Thread/Oil. Đọc công dụng từng vật phẩm trước khi dùng: hệ Reforging có thể thay modifier không mong muốn thành modifier fractured ngẫu nhiên, không bảo đảm trúng dòng cần. Không đánh đồng ba tên cũ với vật liệu mới.","On victory, claim the relevant Treasury. In 1.0.0c Crimson Copper/Leather/Silver were renamed to Sanguar Resin/Thread/Oil. Read each item’s actual crafting restrictions: reforging replaces unwanted modifiers with random fractured modifiers, not a guaranteed desired roll. Distinguish legacy names and the current materials."],
    ["faction-live","Xem chiến tranh phe đang diễn ra","Check the current faction war","Mở giao diện phe trong game và kiểm tra thành có thể tấn công, chủ sở hữu, yêu cầu Siege Weapon trên popup, biểu tượng ngai vàng minimap. GGG cung cấp API công khai trạng thái thành; nguồn đó có lịch sử chiếm, phe sở hữu, cờ Blood Moon/đang bị tấn công. Sự kiện 26/12/2026: Karui chiếm Weapon of Mass Corruption, Weylin Acropolis bị phá và vùng corruption tại đó có 100% monster effectiveness. Đây là sự kiện đã ghi nhận, không phải dự báo tình trạng thành hôm nay.","Check the in-game faction panel for eligible targets, ownership, siege-weapon requirements and the throne minimap icon. GGG's public castle-state API reports ownership, capture times and flags such as Blood Moon/under attack. On 26 Dec 2026, Karui won the Weapon of Mass Corruption and Weylin Acropolis became a corruption zone with 100% monster effectiveness. This is a dated event, not a prediction of current ownership."],
    ["beckon","Farm Warlords và đánh lại Sevira (T15+)","Repeat Warlords and Sevira (T15+)","GGG 1.0.1: Beckon Warlord chỉ khả dụng trên map T15 trở lên. Tách khỏi ba trận Frozen Lake cốt truyện; đủ bậc không bảo đảm thấy nút ngay. Lượt đánh lại cần bộ Signets giao dịch tương ứng, không phải mảnh quest cũ. Nếu đủ điều kiện không hiện, kiểm tra hotfix và tiến độ.","GGG 1.0.1 restricts Beckon Warlord to maps of tier 15 or above. This is separate from the three Frozen Lake story fights; tier alone does not guarantee a Beckon prompt. Rematches require the corresponding tradeable Signets, not old quest items. Check quest progress and hotfixes if the eligible control is missing."]
   ],
   ready:['Varric đã mở căn cứ; nhánh nâng cao hoàn thành khi The Sovereign of Silas được trả và giao diện chiến tranh phe xuất hiện. Bạn vẫn có thể chạy map thường trong lúc tuyển quân.','Varric has established the base. The advanced branch is complete when The Sovereign of Silas is turned in and the faction-war panel becomes available. Ordinary mapping can run in parallel.'],
   traps:[['Không thấy Conquerors: kiểm tra league, nhật ký và chính NPC Varric ở Refuge. Không giả định mọi nhân vật Standard có cùng cơ chế của challenge league.','If Conquerors is absent, check the league, quest and Varric at the Refuge; do not assume every Standard character has the challenge-league mechanic.'],['Đừng chi hết tài nguyên vào nâng công trình, bỏ quên lính hoặc giao map quá sức cho Commander. Đọc chi phí và thưởng trong game; đánh giá phẩm chất lính địch ngoài con số Enemy Power hiển thị.','Do not spend all resources on buildings, neglect troops or queue missions beyond a commander’s strength. Read the in-game costs and rewards; assess enemy troop ranks as well as the displayed Enemy Power.']],
   refs:["ggg","patch","sovereign","keys","castles","hotfix","patch0c","hotfix8","hotfix9","hotfix10","factionevent"]
  },
  {
   goal:['Chọn một cơ chế khớp build, mở cây điểm riêng và tăng lợi nhuận thực sau khi trừ chi phí. Thử một cơ chế mỗi lượt để thấy nguyên nhân thành công hoặc thất bại.','Choose a mechanic your build can handle, unlock its separate tree and improve returns after costs. Test one mechanic at a time.'],
   steps:[
    ['a','Ritual — build trụ tốt trong phạm vi nhỏ','Ritual — confined-area survivability','Tìm ô có bàn thờ. Hạ quái trong vòng, kích hoạt Altar để đánh lại lấy Tribute. Làm các bàn thờ còn lại, xem Favours trước khi tiêu; dùng Defer cho món chưa đủ Tribute nếu có lợi. Hotfix 6 sửa lỗi Couch Co-op cho người không sở hữu instance Reroll Ritual; chủ instance là người thao tác. Theo mục tiêu Aoife/Caer Tarth, dùng điểm Ritual để tối ưu cơ chế, không cộng nhầm vào cây chính.','Find an altar map. Kill enemies inside the ring, activate the altar and defeat the revived enemies for Tribute. Inspect all Favours, defer worthwhile items if necessary. Hotfix 6 prevents non-instance owners from incorrectly rerolling Ritual rewards in couch co-op. Follow Aoife/Caer Tarth and use the Ritual tree.'],
    ["ritual-story","Ritual: Legacy of the Maji","Ritual: Legacy of the Maji","Nói Aoife, hoàn thành mọi Ritual trong một map, đến Caer Tarth. Dùng Tribute để lấy An Audience with the King; dùng vật phẩm mở Crux of Nothingness trên Atlas, đánh King in the Mists. Về Caer Tarth với Head of the King và theo quest Incomplete Effigy.","Speak to Aoife, complete all Rituals in one map, then travel to Caer Tarth. Spend Tribute to obtain An Audience with the King, use it to reveal Crux of Nothingness and defeat the King in the Mists. Return to Caer Tarth with Head of the King and follow the Incomplete Effigy objective."],
    ["ritual-bodach","Ritual: mở Bodach, boss cuối tuyến","Ritual: unlock the Bodach","Đặt Head of the King vào Effigy, chọn 5 map bằng Effigy; hoàn thành Ritual trong Rite of the Nameless maps. Trả các bộ phận quest vào Effigy, làm Rite of the Nameless, vào vùng Darkness và hạ The Bodach. Về nói Aoife để hoàn tất.","Place the Head on the Effigy, select five maps with it and complete Rituals in the Rite of the Nameless maps. Return the required quest body parts, perform the rite, enter the Darkness and defeat the Bodach. Speak to Aoife to finish."],
    ['b','Breach — build dọn diện rộng','Breach — wide area clear','Dọn vùng quanh điểm mở Breach, kích hoạt rồi di chuyển cùng vùng lan, ưu tiên nhóm đông nhưng giữ lối thoát. Đừng đứng lại nhặt từng món trong lúc cơ chế còn hoạt động. Theo NPC/nhiệm vụ Breach để mở khu và cây điểm riêng; giữ Catalysts và phần thưởng phục vụ trang bị.','Clear the room before activating Breach, move with its expanding zone, target dense packs and keep escape space. Avoid stopping for minor loot during the encounter. Follow the Breach quest and separate tree; inspect catalysts and equipment-related rewards.'],
    ["breach-story","Breach: Keepers of the Flame / Hive Colony","Breach: Keepers of the Flame / Hive Colony","Ổn định Breach, đánh Hiveborn, gặp Ailith, đến Monastery of the Keepers. Nhận Wombgift và nuôi trong Genesis Tree; hoàn thành 5 lần Stabilise Breaches, nhận Breachstone mở Breach City rồi làm Hive Colony. Theo Ailith vượt Hive Fortress, thắng It That Was Esh và It That Was Tul.","Stabilise a Breach, defeat the Hiveborn and meet Ailith at the Monastery. Grow her Wombgift in the Genesis Tree, complete five Breach stabilisations, obtain the Breachstone to reveal Breach City and advance Hive Colony. Follow Ailith through Hive Fortress and defeat It That Was Esh and It That Was Tul."],
    ["breach-xesht","Breach: từ Breachlord Sac đến Xesht","Breach: Breachlord Sac to Xesht","Về Monastery, tìm lối kín sau Genesis Tree, nhận Breachlord Sac và đưa cho Dreamer theo nhật ký. Vào Twisted Domain cùng Ailith, thắng Xesht, We That Are One, quay lại trả quest cho Dreamer/Ailith.","Return to the Monastery, find the hidden path beyond Genesis Tree and obtain the Breachlord Sac. Give it to the Dreamer as directed, enter the Twisted Domain with Ailith, defeat Xesht, We That Are One, and return to turn in the quest."],
    ['c','Expedition — đọc điều kiện từng Remnant','Expedition — read every Remnant','Xem phần mô tả của Remnants trước khi đặt dây nổ. Chọn đường phủ phần thưởng phù hợp và tránh dòng miễn nhiễm với sát thương chính của build; Remnant đã kích hoạt ảnh hưởng các đợt sau. Sau khi dọn xong, nhặt tài nguyên, kiểm tra NPC/Logbook và nhánh Expedition.','Read Remnants before placing explosives. Route towards relevant rewards, avoid immunity to your main damage type, and account for preceding Remnant effects. Collect rewards, inspect Logbooks and pursue the Expedition quest/tree.'],
    ["expedition-story","Expedition: Grand Expedition và bốn Logbook","Expedition: Grand Expedition and four logbooks","Gặp Farrow tại Refuge, đến Ruins of Kingsmarch, nói Dannig/Makoru. Dùng từng Logbook quest trên Atlas mở đảo, cứu Gwennen rồi lần lượt theo nhiệm vụ hạ Medved, Vorana, Uhtred và Olroth. Mỗi vòng trở về Kingsmarch nhận Logbook/nói đúng NPC trước khi mở đảo kế.","Find Farrow in the Refuge and travel to Ruins of Kingsmarch to meet Dannig and Makoru. Use the quest logbooks on the Atlas to reveal islands. Rescue Gwennen and progress through Medved, Vorana, Uhtred and Olroth, returning to Kingsmarch to obtain the next logbook and dialogue each time."],
    ["expedition-aberration","Expedition: Triskelion và The Aberration","Expedition: Triskelion and the Aberration","Sau Olroth, lấy Shattered Triskelion từ Dannig, theo quest nhận The Triskelion Reforged. Gặp Makoru trên Aurora May đi Verisium Crater/Fallen Star. Mở Barrier bằng Triskelion Flame, kiểm tra Meteor, đánh The Aberration. Đừng áp dụng quy tắc 3 điểm Pinnacle chung cho Expedition (GGG 1.0 ngoại lệ).","After Olroth, recover the Shattered Triskelion from Dannig and obtain the Reforged version. Speak to Makoru aboard Aurora May to reach the Verisium Crater/Fallen Star. Dispel the barrier with the Triskelion Flame, investigate the meteor and defeat the Aberration. Expedition is exempt from the generic three-point Pinnacle change in 1.0."],
    ["d","Delirium — build vừa chạy vừa dọn quái","Delirium — mobile clearing","Định hướng trước khi qua Mirror, vừa di chuyển vừa dọn quái, giảm bậc/cường độ nếu địch quá trâu. Theo dữ liệu 1.0, vật liệu anoint amulet tên Liquid Emotions; xem Decanter of Madness. Đừng dùng hướng dẫn Distilled Emotions cũ cho toàn bộ hệ này.","Plan your route through the Mirror and clear while staying mobile. Lower tier or intensity if enemies become too durable. Current data calls the amulet-anointment materials Liquid Emotions; use the Decanter of Madness rather than assuming older Distilled Emotions guides still apply."],
    ["delirium-story","Delirium: Strange Reflection / Grand Mirror","Delirium: Strange Reflection / Grand Mirror","Cứu Elder Madox, đến Withered Willow, lấy Delirium Tablet; thắng 5 Delirious Map Bosses. Quay lại nhận Liquid Emotions/amulet và anoint tại Decanter. Tìm Grand Mirror, hạ hai Twinned Delirious Bosses và tương tác Strange Mirror để tiến quest.","Free Elder Madox, visit Withered Willow, receive Delirium Tablet and defeat five Delirious Map Bosses. Return for Liquid Emotions and amulet anointment at the Decanter. Investigate the Grand Mirror, defeat the twinned bosses and use the Strange Mirror to progress."],
    ["delirium-raven","Delirium: Simulacrum và Raven Trickster","Delirium: Simulacrum and Raven Trickster","Vào Simulacrum of Delusion theo quest, sống qua thử thách, tương tác Mirror và lấy Raven’s Reflection. Về Willow, đặt Reflection vào Mirror, vào Paracosm, thắng Raven Trickster rồi báo Madox. Vật phẩm Simulacrum farm có tooltip dùng lên một map ít nhất 100% Deliriousness; không nhầm với arena quest.","Enter the quest's Simulacrum of Delusion, survive its challenge, interact with the Mirror and collect Raven’s Reflection. Return to the Willow, place the Reflection in its mirror, enter the Paracosm, defeat the Raven Trickster and report to Madox. The repeat Simulacrum item targets a map with at least 100% Deliriousness; distinguish it from the quest arena."],
    ['e','Abyss — build xử lý từng đợt quái','Abyss — controlled pack clearing','Theo vết nứt tới các điểm Abyss; hạ đám quái khi vết nứt dừng. Không lao vào hai cơ chế cùng lúc nếu hồi phục yếu. Nhặt xương/vật liệu chế tác và tiến độ Abyss; khi mở khu vực Depths hoặc boss theo nhiệm vụ, đọc điều kiện vào và chuẩn bị riêng.','Follow the fissure to its Abyss encounters and clear each pack. Avoid overlapping mechanics if recovery is weak. Collect bone/crafting rewards and Abyss progress; inspect entry conditions for later Depths or boss encounters.'],
    ["abyss-story","Abyss: Abyssal Power / các Abyssal Wounds","Abyss: Abyssal Power / Abyssal Wounds","Gặp Lurking Creature tại Well of Souls; đóng Northern Wounds, vào Dark Domain hạ Vandroth, Blackblooded Enslaver. Tiếp tục Southern và Eastern Wounds theo nhật ký, vào Lightless Void và hạ Tasgul, Swallower of Light, nhặt Kulemak’s Invitation.","Meet the Lurking Creature in the Well of Souls, close Northern Wounds and defeat Vandroth, Blackblooded Enslaver in the Dark Domain. Follow the Southern and Eastern Wounds objectives, enter the Lightless Void, defeat Tasgul, Swallower of Light and collect Kulemak’s Invitation."],
    ["abyss-kulemak","Abyss: Vessel of Kulemak","Abyss: Vessel of Kulemak","Mang Kulemak’s Invitation về Well of Souls, nói Lurking Creature. Thắng Vessel of Kulemak rồi quay về báo nhiệm vụ. Đây là Pinnacle cuối tuyến Abyss; không dừng checklist ở mở Abyssal Depths.","Bring Kulemak’s Invitation to the Well of Souls and speak to the Lurking Creature. Defeat the Vessel of Kulemak and report back. This is the Abyss storyline's Pinnacle encounter, not merely opening Abyssal Depths."],

    ["f","Vaal Temple — Fate of the Vaal","Vaal Temple — Fate of the Vaal","Triệu hồi Doryani và Alva, cấu hình đường/phòng với Temple Console và vào Atziri’s Temple. Tìm Xipocado, Royal Architect; muốn mở Royal Access Chamber, quest yêu cầu thắng Architect trong Temple cấp 75 trở lên. Dùng Xipocado’s Console để đặt phòng hạn chế và Royal Access Chamber khi đủ điều kiện.","Summon Doryani and Alva, configure the rooms using the Temple Console and enter Atziri’s Temple. Defeat Xipocado, Royal Architect; the quest requires a level 75+ Temple kill to open the Royal Access Chamber. Use Xipocado’s Console to place restricted rooms and the chamber when eligible."],
    ["temple-atziri","Temple: đánh Atziri và The Fell Serpent","Temple: Atziri and the Fell Serpent","Dùng Royal Access Chamber đến phòng Atziri, gặp Doryani, thắng Atziri, the Red Queen. Vào Cradle, theo Atziri và thắng Atziri, the Fell Serpent; lấy Medallion mở Atziri’s Vault. Lưu ý Hotfix 5: hiệu ứng mới của Secrets of the Ancients tăng ô Restricted Room theo Terraforming Research Room đang bị tạm tắt, chưa thấy GGG bật lại tính đến 31/12/2026. Không xây lộ trình dựa trên ô thưởng này.","Use the Royal Access Chamber to reach Atziri, speak to Doryani and defeat Atziri, the Red Queen. Enter the Cradle and defeat Atziri, the Fell Serpent; collect the Medallion to open Atziri’s Vault. Hotfix 5 temporarily disables the new Secrets of the Ancients restricted-room placement effect tied to Terraforming Research Rooms; no re-enable was found through 31 Dec 2026. Do not plan around that bonus."],
    ["league-points","Điểm thưởng Pinnacle và cây từng cơ chế","Pinnacle rewards and separate mechanic trees","GGG 1.0 giảm thưởng khi thắng League Pinnacle Boss từ 6 xuống 3 điểm cây tương ứng; Expedition không đổi. Đọc các điều kiện mở khóa trên từng node; các bước Ritual/Breach/Delirium/Expedition/Abyss/Temple độc lập. Không cần hoàn thành mọi nhánh trước khi farm một nhánh.","GGG 1.0 changes league Pinnacle rewards from six to three points in the corresponding tree, except Expedition. Inspect individual node prerequisites; Ritual, Breach, Delirium, Expedition, Abyss and Temple routes are independent. You do not need to finish them all before farming one."],
    ["extra-essence","Essence: giải phóng quái, lấy nguyên liệu craft","Essence: release monsters and craft","Tìm tinh thể giam quái, rê/chạm xem các Essence và rủi ro trước khi phá phong ấn. Dọn vùng xung quanh, giải phóng rồi hạ quái để lấy Essence; nâng cấp độ khó bằng cây chỉ sau khi đủ sức. Dò Edict's Aftermath, Essence Dowsing để ưu tiên loại Essence, Crystalline Overgrowth (khu 70+, sau một Gateway) cho các mục tiêu cao hơn. Không giả định Vaal Orb luôn nâng Essence.","Find crystallised monsters and inspect their Essence types and risk before releasing them. Clear nearby packs and defeat the released monster for the crafting rewards. Inspect Edict's Aftermath and Essence Dowsing to target essences; Crystalline Overgrowth applies in level 70+ areas after a gateway. Raise difficulty only when stable; a Vaal Orb is not a guaranteed upgrade."],
    ["extra-strongbox","Strongbox: chọn thùng, đọc modifier, mở thưởng","Strongbox: choose, prepare and loot","Tìm thùng, đọc loại và modifier trước khi mở. Nếu thùng cho phép craft, cân nhắc Transmutation/Augmentation/Alchemy tùy độ hiếm và ngân sách; chuẩn bị né hoặc chống hiệu ứng nguy hiểm khi mở. Hạ toàn bộ pack bảo vệ để lấy đồ; Cartographer's Strongbox cho Waystone, Treasured Caches tăng cơ hội gặp Strongbox nhưng thêm pack. Một số thùng mở lại được, không áp dụng mặc định mọi thùng.","Identify the box type and modifiers before opening. If crafting is allowed, choose Transmutation/Augmentation/Alchemy for the rarity and budget. Prepare for ambush effects, defeat guarding packs and collect rewards. Cartographer's Strongboxes drop Waystones; Treasured Caches adds a Strongbox chance and more guards. Some reopen effects apply only to eligible boxes."],
    ["extra-shrine","Shrine: nhận buff tạm thời rồi tận dụng map","Shrine: claim a temporary buff and keep clearing","Khi thấy Shrine, dọn tất cả quái đang hưởng hiệu ứng quanh nó, rồi tương tác để nhận buff. Xem icon và thời gian thật; chạy phần map khó khi buff hữu ích còn tác dụng. Scattered Relics ưu tiên Shrine; đừng nhầm buff Shrine là chỉ số nhân vật vĩnh viễn. Patch 1.0.1 có thêm Romira's Swarming/Reaping cho hệ Vampiric Shrine.","Defeat the monsters worshipping a Shrine, then interact to gain its temporary effect. Read the buff icon and duration and use it for the harder remaining packs. Scattered Relics targets Shrine content. Do not treat this temporary buff as permanent character stats. 1.0.1 adds Romira's Swarming and Reaping to the Vampiric Shrine system."],
    ["extra-rogue","Rogue Exile: đấu đối thủ dùng skill/trang bị","Rogue Exile: encounter a hostile character","Gặp Rogue Exile, đánh như mục tiêu riêng: dọn quái thường trước, giữ khoảng trống né skill và đừng chồng cơ chế khác khi chưa quen. Fellow Outcasts tăng cơ hội gặp và rơi thêm Waystone; Well-equipped Opponents chọn thiên hướng Strength/Dexterity/Intelligence; Legendary Duels (70+, sau Gateway) nhắm nhóm Unique. Không coi một món Unique cụ thể là phần thưởng chắc chắn.","Treat a hostile Rogue Exile as a focused fight: clear ordinary packs, keep dodge space and avoid overlapping mechanics until familiar. Fellow Outcasts targets Exiles and extra Waystones; Well-equipped Opponents chooses an attribute focus; Legendary Duels (70+, after a Gateway) targets unique types. No specific unique drop is guaranteed."],
    ["extra-azmeri","Azmeri Spirit: dẫn wisp và tăng thưởng","Azmeri Spirit: follow wisps and improve rewards","Tiếp cận wisp Azmeri; wisp chạy qua quái thường/Magic để Influence và nhập vào Rare/Unique thành Possessed. Đi theo tuyến đến mục tiêu, tránh bị chặn bởi nhiều pack mạnh cùng lúc. Tìm Delwyn's Tracking. On the Wind (1.0.1, có điều kiện 70+/Gateway) còn có lựa chọn giam spirit tự nhiên trong brambles đến khi thả. Đọc hiệu ứng hiện tại trước khi chạy.","Approach an Azmeri wisp; it influences ordinary/magic monsters and possesses a rare or unique target. Follow thoughtfully and avoid stacking dangerous packs. Check Delwyn's Tracking. On the Wind in 1.0.1 includes a brambles option for natural spirits, unlocked under its level/Gateway rules. Read the current option before mapping."],
    ["extra-circle","Summoning Circle: gọi boss và kích hoạt Rune","Summoning Circle: summon bosses and reactivate runes","Dọn khu vực Circle và bật checkpoint trước. Tương tác Circle gọi boss, hạ boss. Nếu map có thêm Circle, tìm Reactivation Rune thay vì tìm nhiều vòng riêng; kích hoạt Rune rồi quay lại vòng. GGG 1.0: Rune chỉ tạo checkpoint khi checkpoint của Circle đã kích hoạt. Xem Blood on the Stones/Energised Runes nếu muốn tăng nội dung và rủi ro.","Clear the circle and activate its checkpoint first. Interact to summon and defeat the boss. Additional circles in the same map become Reactivation Runes; use those and return to the circle. In 1.0 the Rune checkpoint requires the Circle checkpoint to be activated. Review Blood on the Stones/Energised Runes for optional difficulty and extra content."],
    ["corruption-route","Corrupted Nexus → Cleansed: farm nhóm riêng","Corrupted Nexus → Cleansed: separate farm route","Tìm vùng Corruption trên Atlas, lần theo đến Corrupted Nexus, hạ Corrupted Boss và báo Doryani theo quest. Các map lân cận đã có Coalesced Corruption chuyển thành Cleansed; kiểm tra modifier mới trước khi mở. Healing the Land cho cơ hội mục tiêu Fracturing Orb ở Cleansed từ cấp 75+ theo cây. Đừng mua đá cao chỉ để chạy Nexus: ưu tiên hoàn thành an toàn.","Find a corruption region and route to its Corrupted Nexus. Defeat the Corrupted Boss and report to Doryani if prompted. Nearby nodes with Coalesced Corruption become Cleansed; inspect their changed modifiers. The Healing the Land passive can target Fracturing Orb rewards in level 75+ Cleansed areas. Use a safe stone rather than forcing high tiers."],
    ["sanguar-content","Nội dung Sanguar mới ở 1.0.1","New Sanguar content in 1.0.1","Nếu gặp biến thể Sanguar, đọc kỹ modifier quái: 1.0.1 thêm Essence of the Sanguar, Bloodbound Essence và modifier Sanguar cho boss được Circle triệu hồi. Cùng patch thay Armaments of Evil (Abyss) thành lựa chọn cho Rare Tier 5: một Desecrated Modifier, cơ hội 10% có hai, hoặc socket tối đa. Mở tooltip từng lựa chọn, không giả định được nhận cả ba.","Inspect Sanguar monster modifiers when those variants appear: 1.0.1 adds Essence of the Sanguar, Bloodbound Essence, and a Sanguar modifier on bosses summoned by its circle. That patch also changes Abyss Armaments of Evil to a choice for Tier 5 Rares: one Desecrated modifier, a 10% chance of two, or maximum sockets. Inspect the selected option; they are not all granted together."],
    ['g','Đo kết quả rồi đầu tư có chủ đích','Measure runs before investing','Ghi ít nhất vài lượt tương đương: bậc map, loại Tablet, chi phí đá/craft, thời gian từ mở đến cất đồ, lần chết và số vật phẩm thực nhận. So sánh theo thời gian và chi phí; tập trung điểm cây cơ chế đã chứng minh phù hợp thay vì nâng đồng loạt.','Record several comparable runs: tier, Tablets, map/crafting cost, opening-to-stashing time, deaths and actual retained loot. Compare costs and time; specialise in the tree that fits your build rather than upgrading everything at once.']
   ],
   ready:['Đã hoàn thành mục tiêu mở cơ chế bạn chọn và có lượt farm ổn định; mở thêm cơ chế khi đã kiểm soát rủi ro và chi phí.','You have unlocked your chosen mechanic and can clear it reliably; add another once risk and cost are under control.'],
   traps:[['Nhiều vật phẩm trên đất không đồng nghĩa nhiều giá trị. Loại món, mức có thể bán và thời gian nhặt mới cho thấy hiệu quả.','More drops do not automatically mean better value; consider what can be used or sold and the time spent looting.'],['Điểm riêng của Ritual/Breach/Expedition/Abyss/Delirium/Temple không phải điểm Core Atlas. Đọc tiêu đề cây và mục tiêu mở khóa.','Mechanic-tree points are not Core Atlas points. Check the selected tree and its unlock objective.']],
   refs:["ggg","patch","ritual","maji","abyss","abyssal","expedition","grandexp","breach","keepers","delirium","reflection","simulacrum","fate","hotfix5","hotfix6","extra","azmeri","circle","corr","tree","keywords"]
  },
  {
   goal:['Mục tiêu: thu điểm Atlas chính, mở và dùng đúng Master; tăng phần thưởng từ những loại map mình đã dọn ổn định. Master có thể phát triển song song ngay từ bước 1.','Goal: collect core Atlas points, unlock the appropriate Atlas Master and improve rewards from maps you already clear. Master progression can run in parallel from step 1.'],
   steps:[
    ["a","Phân biệt ba hệ thống điểm","Distinguish three progression systems","Core Atlas 1.0 đầy ở 75 điểm. Điểm chỉ từ map đánh dấu trong pháo đài hoặc quest; số điểm sẵn có nhiều hơn nhu cầu nên phần lớn map thưởng là tùy chọn. GGG đã bỏ cơ chế tự hoàn thành map pháo đài để cấp điểm. Cây từng cơ chế và Master có tiến độ riêng.","Core Atlas 1.0 caps at 75 points. Only marked fortress maps and quest objectives grant these points; there are more points available than needed, so most such maps are optional. Automatic fortress-map completion for points was removed. League trees and Masters progress separately."],
    ['b','Thu điểm ở ô có icon và ưu tiên duy trì đá','Collect marked rewards and sustain stones','Rê/chạm ô Atlas, đọc phần thưởng điểm, điều kiện để có Ancient Modifier và yêu cầu map; xử lý các ô dễ trên đường làm nhiệm vụ trước. Khi thiếu đá, xem Eons of Domination, Eons of Contamination và Eons of Escalation trên cây thật để tận dụng thưởng Waystone theo điểm mạnh build.','Inspect Atlas node tooltips for point rewards, ancient modifiers and actual requirements. Do reachable easy objectives along your quest route first. For stone sustain, inspect the Eons of Domination, Contamination and Escalation nodes and select bonuses suited to your build.'],
    ["c","Hilda — săn 4 Great Beast và Powerful Boss","Hilda — four Great Beasts and powerful bosses","Đến trại Hilda tây nam, nhận Hilda’s Hunting. Săn bốn Great Beasts được đánh dấu và về báo cáo để mở các hàng Master. Mighty Prey (T1) có 25% cơ hội nâng boss thành Powerful, giúp leo Waystone nhưng tăng độ khó.","Visit Hilda's camp southwest of the start and accept Hilda’s Hunting. Hunt four marked Great Beasts and report to unlock Master rows. Mighty Prey (T1) gives a 25% chance to upgrade a boss to Powerful, useful for tiers but harder to defeat."],
    ['d','Doryani — Corruption Nexus và hồi sinh','Doryani — corruption and revivals','Tìm Corrupted Nexus và hoàn thành mục tiêu thanh tẩy để mở Doryani’s Science. Mở các hàng lựa chọn theo nhiệm vụ. Stitch the Flesh cho thêm một lượt hồi sinh map trong giới hạn sáu; dùng khi học map. Đọc kỹ Head of the Snake: đây là lựa chọn đánh Pinnacle không hồi sinh, không phải nâng an toàn.','Complete a Corruption Nexus objective to unlock Doryani’s Science. Advance its mission rows. Stitch the Flesh adds a map revival up to six and is useful while learning; Head of the Snake disables Pinnacle revivals and is not a safety upgrade.'],
    ["e","Jado — bốn Deadly Map Boss","Jado — four Deadly Map Bosses","Khởi động Jado’s Spycraft, theo mục tiêu bốn map The Sealed Vault, The Jade Isles, Sacred Reservoir và Derelict Mansion. Hạ 4 Deadly Map Bosses, bật đúng lựa chọn Master. Đây đều là map GGG nêu không cho lặp khi chết; đừng ghép đá quá khó.","Progress Jado’s Spycraft through the four maps: The Sealed Vault, The Jade Isles, Sacred Reservoir and Derelict Mansion. Defeat the four Deadly Map Bosses to advance choices. All four are listed by GGG as maps that cannot be redone after death; select safe Waystones."],
    ["f","Kích hoạt Master và hoàn thiện cây","Activate a master and finish the tree","Mỗi Master có 4 hàng lựa chọn, mỗi hàng 3 perk (12 lựa chọn / Master); chọn một perk mỗi hàng đã mở. Ba bộ lựa chọn giữ riêng, đổi Master đang hoạt động bằng quick select giữa các map. Kiểm tra Master đang bật trước khi mở; chuyển đổi không phải phân bổ lại Core Atlas.","Each Master has four rows with three perks per row (twelve choices per Master); select one from each unlocked row. All three setups remain separately saved; switch the active Master through quick select between maps. Verify your active Master before opening; it is distinct from reallocating Core points."],
    ["core-milestones","Điểm có nhưng perk chưa chạy: kiểm tra mốc","Points allocated but a bonus is inactive","Rê/chạm node Core và so yêu cầu với cấp khu. Ví dụ Crystalline Overgrowth/Legendary Duels áp dụng khu 70+ và sau một Gateway; Overlord's Domain đòi Western Enigma, Overlord's Influence đòi Eastern Enigma; Heart of Corruption áp dụng khu 75+ sau Burning Monolith. Có điểm chưa chắc hiệu lực ở map thấp; chọn đúng phương án multichoice và không nhầm với cấp nhân vật.","Inspect the Core node requirement against area level. For example Crystalline Overgrowth/Legendary Duels apply in 70+ areas after a Gateway; Overlord's Domain needs Western Enigma, Overlord's Influence needs Eastern Enigma; Heart of Corruption applies in 75+ areas after Burning Monolith. Allocation alone does not activate it at low map levels; select its choice and use area level, not character level."],
    ["master-pinnacle","Đọc lựa chọn Master theo luật Pinnacle","Read Master options against Pinnacle rules","Không bật Head of the Snake nếu muốn hồi sinh ở Pinnacle; GGG 1.0 xác nhận không được hồi sinh khi hiệu ứng áp dụng. Ví dụ Doryani Stitch the Flesh tăng một hồi sinh tối đa 6. Jado Stolen Relics tạo Ornate Strongbox theo 1.0, không phải Strongbox thường. Dùng tooltip để quyết định thay vì chạy theo một set perk cố định.","Do not enable Head of the Snake when you want revivals during Pinnacles; GGG 1.0 confirms its effect forbids them. Doryani’s Stitch the Flesh adds one revival up to six. In 1.0 Jado's Stolen Relics creates an Ornate rather than ordinary Strongbox. Choose perks according to your actual objectives."]
   ],
   ready:['Bạn xem được bao nhiêu điểm Core đang thiếu, biết Master nào đang hoạt động và chọn đúng perk cho lượt chạy. Tiếp tục thu ô thưởng và nhiệm vụ chưa hoàn thành.','You can identify missing core points and the current master, with a suitable perk selected. Continue remaining marked maps and quest rewards.'],
   traps:[['Không thấy thưởng điểm: không phải mọi icon/cơ chế đều là điểm cây chính; đọc tooltip và tiến độ nhiệm vụ.','Not every mechanic icon gives core points. Read the reward tooltip and associated quest.'],['Một số lựa chọn tăng thưởng bằng cách tăng nguy hiểm. Tránh bật nhầm Head of the Snake khi đang học Pinnacle boss.','Some choices trade safety for rewards; avoid enabling Head of the Snake while learning Pinnacle bosses.']],
   refs:["ggg","masters","tree","stones","patch","corr"]
  }
 ];
 const taskItems137={"1":["Orb of Alchemy","Nâng đá thường thành Rare","Upgrade a normal stone to rare"],"2":["Exalted Orb","Ví dụ vật phẩm để ghi chi phí/loot","Example item for recording costs/loot"],"4":["Chaos Orb","Ví dụ vật phẩm để ghi chi phí/loot","Example item for recording costs/loot"],"5":["Divine Orb","Ví dụ vật phẩm để ghi chi phí/loot","Example item for recording costs/loot"],"10":["Orb of Augmentation","Thêm modifier cho đồ Magic","Add a modifier to Magic gear"],"17":["Fracturing Orb","Ví dụ loot Cleansed cấp 75+ với điều kiện Healing the Land; không phải perk Master","Example level-75+ Cleansed loot with Healing the Land; not a Master perk"],"32":["Orb of Transmutation","Nâng đá thường thành Magic","Upgrade a normal stone to magic"],"39":["Vaal Orb","Vật phẩm Corrupt; không bảo đảm nâng bậc","Corruption item; no guaranteed tier upgrade"],"44":["An Audience with the King","Vật phẩm mở Crux of Nothingness","Item revealing the Crux of Nothingness"],"46":["Breachlord Sac","Vật phẩm cho Dreamer trong quest","Quest item given to the Dreamer"],"48":["Ancient Crisis Fragment","Ảnh mảnh Ancient; kiểm tra Quest Items/Pinnacle Keys","Ancient fragment art; check Quest Items/Pinnacle Key"],"51":["Faded Crisis Fragment","Mảnh cửa đánh lại; không bắt buộc tuyến 2 Enigma","Repeat-door fragment; not required for the two-Enigma story"],"52":["Kulemak's Invitation","Vật phẩm mở tuyến Vessel of Kulemak","Item for the Vessel of Kulemak quest"],"54":["Origin Cradle","Ảnh Cradle; kiểm tra vật phẩm Quest hoặc Pinnacle Key","Cradle art; check Quest/Pinnacle Key variant"],"55":["Raven's Reflection","Vật phẩm quest đặt vào Mirror","Quest item placed in the mirror"],"56":["Sevira's Second Signet","Chìa mở trận Sevira; có phiên bản quest và farm","Sevira encounter key; quest/repeat variant"],"57":["Sevira's Third Signet","Chìa mở trận Sevira; có phiên bản quest và farm","Sevira encounter key; quest/repeat variant"],"58":["Simulacrum","Vật phẩm farm; không phải tên arena quest","Repeat item, not the quest arena"],"60":["The Triskelion Reforged","Vật phẩm mở Fallen Star","Item for the Fallen Star"],"64":["Head of the King","Vật phẩm quest để đặt Effigy","Quest item for the Effigy"],"65":["Origin Core","Ảnh Core; phân biệt quest và đánh lại","Core art; distinguish quest and repeat versions"],"66":["Origin Spark","Ảnh Spark; kiểm tra vật phẩm Quest hoặc Pinnacle Key","Spark art; check Quest/Pinnacle Key variant"],"68":["Sevira's First Signet","Chìa mở trận Sevira; có phiên bản quest và farm","Sevira encounter key; quest/repeat variant"],"69":["Shattered Triskelion","Vật phẩm tuyến Expedition","Expedition storyline item"],"73":["Weathered Crisis Fragment","Ảnh mảnh Weathered; kiểm tra phiên bản quest/key","Weathered fragment art; check quest/key variant"],"76":["Amanamu's Gaze","Ví dụ vật phẩm Abyss, không phải điều kiện vào","Example Abyss reward, not an entry condition"],"77":["Ancient Collarbone","Ví dụ xương chế tác Abyss","Example Abyss crafting bone"],"530":["Expedition Logbook","Ảnh Logbook farm; không phải tên Logbook quest riêng","Repeat Logbook art; not a named quest Logbook"],"552":["Diluted Liquid Greed","Ví dụ Liquid Emotion để anoint","Example Liquid Emotion for anointment"],"553":["Diluted Liquid Guilt","Ví dụ Liquid Emotion để anoint","Example Liquid Emotion for anointment"],"559":["Breachstone","Ảnh Breachstone; kiểm tra bản quest mở Breach City","Breachstone art; check the quest version revealing Breach City"],"560":["Carapace Catalyst","Ví dụ Catalyst thu từ Breach","Example Breach Catalyst"],"615":["Eternal Gold","Forgemark trong phần thưởng","Forgemark reward option"],"618":["Undying Hide","Forgemark trong phần thưởng","Forgemark reward option"],"624":["Sovereign Iron","Forgemark trong phần thưởng","Forgemark reward option"],"880":["Window to Paradise","Ví dụ khiên có kháng nguyên tố","Example shield with elemental resistances"],"917":["Wanderlust","Ví dụ giày có tốc chạy, không bắt buộc","Example movement-speed boots, not required"],"1099":["Nascent Hope","Ví dụ Charm kích hoạt khi bị Frozen","Example charm used when Frozen"],"1135":["Overseer Tablet","Tablet liên quan Powerful Map Boss","Tablet for Powerful Map Boss content"],"1136":["Delirium Tablet","Tablet cơ chế Delirium","Delirium mechanic Tablet"],"1137":["Ritual Tablet","Tablet cơ chế Ritual","Ritual mechanic Tablet"],"1138":["Irradiated Tablet","Tablet liên quan cấp khu vực","Tablet for area level"],"1139":["Abyss Tablet","Tablet cơ chế Abyss","Abyss mechanic Tablet"],"1140":["Breach Tablet","Tablet cơ chế Breach","Breach mechanic Tablet"],"1141":["Temple Tablet","Tablet cơ chế Temple; không phải chìa vào phòng Atziri","Temple mechanic Tablet, not the key to Atziri’s chamber"],"1142":["Expedition Tablet","Tablet cơ chế Expedition","Expedition mechanic Tablet"],"192":["Greater Essence of Flames","Ví dụ Greater Essence để craft; không phải phần thưởng chắc chắn","Example Greater Essence for crafting; not a guaranteed drop"],"254":["Perfect Essence of Flames","Ví dụ Perfect Essence; đọc thuộc tính trước khi dùng","Example Perfect Essence; inspect its crafting restrictions"],"619":["Sanguar Resin","Tên cũ: Crimson Copper","Formerly Crimson Copper"],"614":["Sanguar Thread","Tên cũ: Crimson Leather","Formerly Crimson Leather"],"621":["Sanguar Oil","Tên cũ: Crimson Silver","Formerly Crimson Silver"]};
 const taskPhotos137={};
 const taskArtRows137=[{"a":{"p":["shop","map"]},"b":{"i":[917,1099,880]},"c":{"p":["map"]},"d":{"p":["atlas"]},"map-return":{"p":["atlas"]},"e":{"p":["atlas","gate"]},"f":{"p":["hilda","faction"]}},{"a":{"p":["shop"]},"b":{"i":[1135],"p":["map"]},"c":{"i":[32,10,1]},"d":{"i":[1138,1135,1137],"p":["map"]},"fail-retry":{"i":[1137]},"e":{"p":["shop","forge"]},"f":{"i":[39],"p":["map"]},"fragments":{"i":[48,51,73,54,66]},"same-tier":{"i":[1135]}},{"a":{"p":["gate"]},"b":{"p":["monolith"]},"c":{"i":[48]},"d":{"i":[73]},"missing-fragment":{"i":[48,73]},"e":{"p":["ash","monolith"]},"f":{},"repeat-ash":{"i":[48,51,73]},"citadels":{"i":[48,51,73]},"city-power":{}},{"a":{"i":[66,54]},"b":{"i":[66]},"c":{"i":[54]},"missed-origin":{"i":[66,54]},"d":{"i":[66,54,65]},"e":{"i":[65],"p":["divinity"]},"f":{},"repeat-divinity":{"i":[66,54,65]}},{"a":{"p":["stronghold"]},"b":{"p":["faction"]},"c":{},"d":{},"frozen":{"i":[68,56,57]},"e":{"p":["map"]},"f":{"i":[68,56,57]},"sevira-fight":{"i":[68,56,57]},"sovereign-turn-in":{"i":[624,618,615]},"g":{"p":["stronghold"]},"beckon":{"i":[68,56,57]},"supplies-recruit":{},"sanguar-craft":{"i":[619,614,621]},"faction-live":{}},{"a":{"i":[1137,44],"p":["ritual"]},"ritual-story":{"i":[44,64]},"ritual-bodach":{"i":[64]},"b":{"i":[1140,560],"p":["breach"]},"breach-story":{"i":[559]},"breach-xesht":{"i":[46]},"c":{"i":[1142,530],"p":["expedition"]},"expedition-story":{"i":[530]},"expedition-aberration":{"i":[69,60]},"d":{"i":[1136,552,553]},"delirium-story":{"i":[1136,552]},"delirium-raven":{"i":[58,55]},"e":{"i":[1139,77]},"abyss-story":{"i":[52]},"abyss-kulemak":{"i":[52]},"f":{"i":[1141]},"temple-atziri":{"i":[1141]},"league-points":{"i":[1137,1140,1142,1136,1139,1141]},"g":{"i":[4,5,2]},"extra-essence":{"i":[192,254,39]},"extra-strongbox":{"i":[32,10,1]},"extra-shrine":{},"extra-rogue":{},"extra-azmeri":{},"extra-circle":{},"corruption-route":{"i":[17]},"sanguar-content":{}},{"a":{"p":["atlas"]},"b":{"p":["atlas"]},"c":{"i":[1135],"p":["hilda"]},"d":{"i":[17]},"e":{},"f":{},"master-pinnacle":{},"core-milestones":{}}];

 // Verified visual references, never synthetic gameplay; item ids checked against SQLite and bundled image bytes.
 let taskRowSerial137=0;
 function openTaskPhoto137(src,title){
  const dlg=el('dialog',null,'taskPhotoDialog137'),heading=el('h3',title);
  heading.id='taskPhotoTitle137-'+(++taskRowSerial137);dlg.setAttribute('aria-labelledby',heading.id);
  const close=el('button',t('Đóng ảnh','Close image'),'taskPhotoClose137');close.type='button';close.onclick=()=>dlg.close();
  const img=el('img');img.alt=title;img.src=src;
  const source=el('a','PoE2 Build · gameplay 1.0 ↗');source.href='https://pathofexile2build.com/guides/endgame';source.target='_blank';source.rel='noopener noreferrer';
  dlg.append(box('taskPhotoHeader137',heading,close),img,source);
  dlg.addEventListener('close',()=>dlg.remove(),{once:true});dlg.onclick=e=>{if(e.target===dlg)dlg.close()};
  document.body.append(dlg);dlg.showModal();
 }
 function taskVisual137(step,id){
  const row=taskArtRows137[step]?.[id]||{},items=row.i||[],captures=row.p||[];
  const strip=box('taskVisualStrip137'),wrap=box('taskVisual137');
  wrap.dataset.visual137=String(step+1)+':'+id;
  const title=el('strong',t('Hình ảnh nhận diện','Visual references'),'taskVisualTitle137');
  const missing=el('small',captures.length&&!taskPhotos137[captures[0]]?t('Ảnh gameplay phù hợp hiện chỉ có trong bản cục bộ.','Matching gameplay capture is available in the local edition only.'):t('Chưa có ảnh phù hợp trong thư viện hiện tại.','No matching image in the current library.'),'taskNoImage137');
  const showMissing=()=>{if(!strip.children.length){wrap.classList.add('taskVisualMissing137');missing.hidden=false}};
  const add=(kind,identity,src,name,vi,en)=>{
   const fig=el('figure',null,'taskArt137 '+(kind==='photo'?'taskPhoto137':'taskItem137'));
   fig.dataset.artKind=kind;fig.dataset.artId=String(identity);fig.dataset.artName=name;fig.dataset.loadState='pending';
   const caption=el('figcaption',null,'taskArtCaption137'),img=el('img');
   const label=kind==='photo'?t(vi,en):name;
   if(kind==='photo'){
    const open=el('button',null,'taskPhotoOpen137');open.type='button';open.title=t('Bấm để xem ảnh lớn','Open full-size image');
    open.setAttribute('aria-label',t('Xem ảnh lớn: ','Open full-size image: ')+label);
    open.onclick=()=>openTaskPhoto137(src,label);
    open.append(img);fig.append(open);
    caption.append(el('strong',label),el('small',t('Ảnh gameplay 1.0 · bấm để phóng lớn','Gameplay 1.0 · click to enlarge')));
   }else{
    fig.append(img);caption.append(el('strong',name),lang(vi,en));
   }
   fig.append(caption);img.alt=label;img.title=label;img.loading='eager';img.decoding='async';
   const fail=()=>{if(fig.dataset.loadState==='loaded')return;fig.remove();showMissing()};
   img.addEventListener('load',()=>{if(img.naturalWidth>0)fig.dataset.loadState='loaded'},{once:true});
   img.addEventListener('error',fail,{once:true});strip.append(fig);img.src=src;
   setTimeout(()=>{if(fig.isConnected&&fig.dataset.loadState!=='loaded'&&!(img.complete&&img.naturalWidth>0))fail()},12000);
  };
  for(const p of captures){const data=taskPhotos137[p];if(!data)continue;const [file,vi,en]=data;add('photo',file,'/endgame-art126/'+file+'.webp',file,vi,en)}
  for(const art of items){const data=taskItems137[art];if(!data)continue;const [name,vi,en]=data;add('item',art,'/art/item/'+art,name,vi,en)}
  missing.hidden=true;wrap.append(title,strip,missing);showMissing();return wrap;
 }
 function readChecklist149(i,key){
  const allowed=new Set(endgamePlans131[i].steps.map(r=>r[0]));
  try{const a=JSON.parse(localStorage.getItem(key+':detail131:'+i));if(Array.isArray(a))return new Set(a.filter(v=>allowed.has(v)))}catch{}
  return new Set();
 }
 function taskCategory149(id){
  for(const [prefix,first] of [['ritual','a'],['breach','b'],['expedition','c'],['delirium','d'],['abyss','e'],['temple','f']])if(id===first||id.startsWith(prefix+'-'))return prefix;
  return id.startsWith('extra-')||id==='corruption-route'||id==='sanguar-content'?'extra':'common';
 }
 function enemyRankWarning10(){
  const warning=box('warning35',el('strong',t('Hotfix 10 · Kiểm tra cấp lính địch trước trận','Hotfix 10 · Check enemy troop ranks before battle')),
   lang('Chỉ quân địch: Veteran có 5% more sát thương và máu, Elite 10%. Client vẫn hiện mức 50%/100% sát thương và máu, nhưng đó không phải mức thực hiện nay. Enemy Power của nhiệm vụ không tính thưởng phẩm chất này, nên số ngang nhau không bảo đảm ngang sức. Đây không phải thay đổi Army Power của lính bạn tuyển hay DPS nhân vật.','Enemy troops only: Veteran grants 5% more damage and life, Elite 10%. The client still shows 50%/100% for those stats, not their current enemy values. Mission Enemy Power excludes the rank bonuses; equal displayed power does not guarantee an equal fight. Recruitment Army Power and player DPS are separate.'),
   link(...endgameFacts131.hotfix10));warning.dataset.enemyRankHotfix10='1';return warning;
 }
 function endgamePlan131(i,key,onProgress){
  const p=endgamePlans131[i],storageKey=key+':detail131:'+i,checked=readChecklist149(i,key),rows=[];
  const count=el('strong','','taskCount131');count.setAttribute('aria-live','polite');
  const saveStatus=el('small','','taskSave131');saveStatus.setAttribute('role','status');
  const refresh=()=>{count.textContent=checked.size+' / '+p.steps.length;onProgress?.()};
  const taskList=box('taskList131');
  p.steps.forEach(([id,vh,eh,vi,en],j)=>{
   const input=el('input');input.type='checkbox';input.checked=checked.has(id);input.id='task131-'+(++taskRowSerial137);
   const row=el('div',null,'taskRow131');row.dataset.task131=id;row.classList.toggle('taskDone131',input.checked);
   input.onchange=()=>{
    if(input.checked)checked.add(id);else checked.delete(id);
    row.classList.toggle('taskDone131',input.checked);
    try{localStorage.setItem(storageKey,JSON.stringify([...checked]));saveStatus.textContent=''}catch{saveStatus.textContent=t('Không lưu được checklist','Checklist could not be saved')}
    refresh();applyFilters();
   };
   const number=el('label',null,'taskNumber131');number.htmlFor=input.id;number.append(el('span',String(j+1).padStart(2,'0')));
   const copy=el('label',null,'taskCopy131');copy.htmlFor=input.id;copy.append(el('strong',t(vh,eh)),lang(vi,en));
   row.append(input,number,copy,taskVisual137(i,id));
   taskList.append(row);rows.push({id,row,input,search:[vh,eh,vi,en,id].join(' ')});
  });
  function normalized(s){return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase().trim()}
  const query=el('input');query.type='search';query.placeholder=t('Tìm nhiệm vụ, boss, vật phẩm…','Find a task, boss, item…');query.setAttribute('aria-label',t('Tìm trong mục','Search within section'));query.className='taskQuery149';
  const select=el('select',null,'taskGroup149');select.setAttribute('aria-label',t('Chọn nhánh farm','Choose farming route'));
  const categories=[['',t('Tất cả nhánh','All routes')],['ritual','Ritual'],['breach','Breach'],['expedition','Expedition'],['delirium','Delirium'],['abyss','Abyss'],['temple','Temple'],['extra',t('Nội dung phụ / Core','Extra content / Core')],['common',t('Điểm / đo kết quả','Points / measurement')]];
  for(const [value,title] of categories){const opt=el('option',title);opt.value=value;select.append(opt)}
  const pending=el('input');pending.type='checkbox';const pendingLabel=el('label',null,'taskPending149');pendingLabel.append(pending,el('span',t('Chỉ việc chưa xong','Only unchecked tasks')));
  const filtered=el('small','','taskFiltered149');filtered.setAttribute('role','status');
  const empty=el('p',t('Không có việc phù hợp. Xóa bộ lọc để xem tất cả.','No matching tasks. Clear filters to see all.'),'taskEmpty149');empty.hidden=true;
  function applyFilters(){
   const q=normalized(query.value),g=i===5?select.value:'';let visible=0;
   for(const item of rows){const match=(!pending.checked||!item.input.checked)&&(!g||taskCategory149(item.id)===g)&&(!q||normalized(item.search).includes(q));item.row.hidden=!match;if(match)visible++}
   filtered.textContent=t('Hiện ','Showing ')+visible+' / '+rows.length;empty.hidden=visible!==0;
   jump.disabled=!rows.some(item=>!item.input.checked);
  }
  const clear=btn(t('Xóa lọc','Clear filters'),()=>{query.value='';select.value='';pending.checked=false;applyFilters()});
  const jump=btn(t('Tới việc chưa xong ↓','Next unchecked task ↓'),()=>{
   const item=rows.find(x=>!x.input.checked);if(!item)return;
   if(item.row.hidden){query.value='';select.value='';pending.checked=false;applyFilters()}
   item.row.scrollIntoView({block:'start'});item.input.focus({preventScroll:true});
  });
  const actions=box('taskTop131',el('h5',t(i===5?'Các nhánh độc lập: chỉ chọn cơ chế muốn làm':'Các việc cần làm trong mục này',i===5?'Independent routes: choose the mechanic you want':'Actions in this section')),count);
  const filter=box('taskFilter149',query,...(i===5?[select]:[]),pendingLabel,box('taskQuick149',jump,clear),filtered);
  query.addEventListener('input',applyFilters);select.addEventListener('change',applyFilters);pending.addEventListener('change',applyFilters);
  refresh();applyFilters();
  const list=el('details',null,'taskDetails131');list.open=true;list.append(el('summary',t('Các thao tác trong game','In-game walkthrough')),actions,filter,taskList,empty,saveStatus,el('small',t('Đánh dấu sau khi tự kiểm tra trong game. Checklist được lưu trên trình duyệt, không thay đổi dữ liệu nhân vật.','Mark tasks after checking in game. This checklist is saved in your browser and does not modify the character.')));
  const ready=box('taskReady131',el('strong',t('✓ Khi nào nên chuyển bước','✓ When to progress')),lang(...p.ready));
  const warn=el('details',null,'taskWarn131');warn.open=true;warn.append(el('summary',t('Nếu bị kẹt hoặc chết nhiều','If you get stuck or die frequently')));
  for(const issue of p.traps)warn.append(lang(...issue));
  const sources=el('details',null,'taskSources131');
  sources.append(el('summary',t('Nguồn đối chiếu cho mục này · 1.0/1.0.1','References for this section · 1.0/1.0.1')),el('p',t('Lộ trình do Atlas biên soạn. Mốc gợi ý và thứ tự ưu tiên không phải toàn bộ yêu cầu bắt buộc; tooltip và nhật ký trong game quyết định.','Original Atlas walkthrough. Recommended milestones and priorities are not universal entry gates; use the in-game tooltip and quest log.')));
  const links=box('actions');for(const ref of p.refs)links.append(link(...endgameFacts131[ref]));sources.append(links);
  return box('endgamePlan131',box('taskGoal131',el('strong',t('Mục tiêu giai đoạn','Stage objective')),lang(...p.goal)),...(i===4?[enemyRankWarning10()]:[]),list,ready,warn,sources);
 }

 function atlas115(guide){
  const route=[
   [256,'Mở Atlas','Reveal the Atlas','Từ điểm xuất phát, nối đường đến Tower gần nhất để tìm pháo đài. Khi vào trong, rê chuột lên các bản đồ có biểu tượng xem phần thưởng điểm. Ghé những ô tiện đường trước.','Connect to the nearest Tower to reveal the fortress. Inside, inspect marked maps for passive rewards and take short detours first.'],
   [268,'Waystone','Waystones','Dùng đá bậc thấp để nối đường. Giữ viên bậc cao cho bản đồ có trùm mạnh mà bạn đủ sức hạ. Nếu thiếu đá, kiểm tra cửa hàng Doryani hoặc ghép ba viên cùng bậc tại bàn tái rèn. Đọc các dòng gây bất lợi trước khi mở bản đồ.','Use low tiers for travel. Reserve higher tiers for powerful bosses you can reliably defeat. Check Doryani’s stock or reforge three stones of the same tier when running low. Review dangerous modifiers before opening.'],
   [331,'Arbiter of Ash','Arbiter of Ash','Nhận nhiệm vụ tại Burning Monolith ở giữa pháo đài. Đi qua hai cổng phía Đông và Tây, lấy mảnh trong từng Enigma Chamber rồi quay lại Monolith. Kiểm tra yêu cầu bậc đá ở từng cổng.','Start at the central Burning Monolith. Take the east and west gateways, collect a fragment in each Enigma Chamber and return to the Monolith. Check each gateway’s tier requirement.'],
   [384,'Arbiter of Divinity','Arbiter of Divinity','Vào khu trung tâm, hoàn thành The Patriarch Halls và The Matriarch Halls rồi đánh Arbiter of Divinity. Trước khi vào hai Halls, kiểm tra kháng, bình hồi phục và thử sát thương đơn mục tiêu ở bản đồ thường.','Clear The Patriarch Halls and The Matriarch Halls in the central area before fighting the Arbiter of Divinity. Check resistances, flasks and single-target damage on a regular map first.'],
   [410,'Chinh phục','Conquerors','Đến The Last Bastion, chọn phe, chiếm ba pháo đài rồi hạ trùm. Kiểm tra thưởng độ hiếm trên giao diện phe. Có thể dựng căn cứ sớm để tích quân nhu trong lúc tiếp tục tuyến chính.','Choose a faction at The Last Bastion, capture three fortresses and defeat the boss. Inspect the faction’s rarity bonus. You can establish a base early to stockpile supplies during the main route.'],
   [441,'Chọn cách farm','Farming','Thử một hoặc hai cơ chế. Nếu dọn quái chậm, thử Abyss hoặc Ritual ở bậc an toàn. Khi đã xử lý được đám đông, thử Breach rồi Delirium. Với Expedition, đọc từng dòng miễn nhiễm trước khi đặt thuốc nổ. So sánh số lần chết, thời gian và đồ thu được sau vài lượt.','Start with one or two mechanics. Try Abyss or Ritual at a safe tier if clear speed is low. Test Breach and then Delirium once you can handle crowds. In Expedition, check immunities before placing explosives. Compare deaths, time and loot over several runs.'],
   [492,'Bậc thầy Atlas','Atlas Masters','Tìm trại phía Tây Nam để nhận mục tiêu của Hilda. Với Doryani, tìm Corrupted Nexus. Với Jado, kiểm tra nhiệm vụ bản đồ dị thường. Chọn Doryani khi mở rộng Atlas, Jado khi săn bản đồ dị thường hoặc Hilda khi phối nhiều loại Tablet.','Check the southwestern camp for Hilda’s objectives, Corrupted Nexus for Doryani and unique map objectives for Jado. Try Doryani for exploration, Jado for unique maps or Hilda for mixed Tablets.']
  ]
  const video=(sec)=>link('https://www.youtube.com/watch?v=H7oIDPyNSmw&t='+sec+'s','ThienDi Gaming · '+Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0'))
  const section=box('atlas115',el('h3',t('Bản đồ cuối game','Endgame maps')),el('small',t('GGG 1.0.1 · Hotfix 9 và 10 cho quân lính · Lộ trình lưu theo build','GGG 1.0.1 · Hotfixes 9 and 10 for troops · Walkthrough saved per build')),video(142))
  if(guide.standalone){
   section.classList.add('panel')
   section.replaceChildren(el('div','ATLAS / POE2 1.0.1','eyebrow'),el('h1',t('Bản đồ cuối game','Endgame')),lang('Đây là 7 mục hướng dẫn tự biên soạn sau chiến dịch, không phải bản đồ Atlas trực tiếp của nhân vật. Các ô và đường nối thực tế thuộc Atlas riêng trong game. Mục 1–4 là tuyến Legacy of the Precursors; mục 5 (league), 6 (farm) và 7 (Masters) là các nhánh song song, không bắt buộc để mở Arbiter. Checklist lưu trên trình duyệt.','These seven sections are an original post-campaign walkthrough, not a live copy of your character’s Atlas. Actual nodes and paths belong to your in-game Atlas. Sections 1–4 cover Legacy of the Precursors; 5 (league), 6 (farming) and 7 (Masters) run alongside it rather than gating the Arbiters. The checklist is saved in your browser.'),video(142))
  }
  const key='atlas-route-1:'+guide.url
  let done=Array(7).fill(false)
  try{const saved=JSON.parse(localStorage.getItem(key));if(Array.isArray(saved)&&saved.length===7)done=saved.map(v=>v===true)}catch{}
  const nav=box('actions'),body=box('route115'),progress=el('strong'),status=el('small')
  status.setAttribute('role','status')
  const taskGlobal=el('strong','','taskGlobalText149'),totalBar=el('progress');totalBar.setAttribute('aria-label',t('Tiến độ thao tác đã chọn','Walkthrough task progress'))
  const global=box('taskGlobal149',taskGlobal,totalBar,el('small',t('Tiến độ đánh dấu riêng: nhánh farm, league và Masters là tùy chọn, không cần hoàn thành hết để mở Arbiter.','Tracking only: farm, league and Masters are optional, not all required for Arbiter.')))
  const patchNotice=el('details',null,'patchNotice149');patchNotice.open=true;
  function refresh(){
   progress.textContent=done.filter(Boolean).length+' / 7'
   const counts=route.map((_,i)=>readChecklist149(i,key).size),total=endgamePlans131.reduce((n,p)=>n+p.steps.length,0),complete=counts.reduce((n,v)=>n+v,0);
   totalBar.max=total;totalBar.value=complete;taskGlobal.textContent=t('Việc đã đánh dấu: ','Marked actions: ')+complete+' / '+total;
   Array.from(nav.children).forEach((b,i)=>{b.replaceChildren(document.createTextNode((done[i]?'✓ ':'')+(i+1)+'. '+t(route[i][1],route[i][2])),el('span',counts[i]+' / '+endgamePlans131[i].steps.length,'routeBadge149'))})
  }
  patchNotice.append(el('summary',t('Các thay đổi 1.0.1: Hotfix 5, 6, 8–10','1.0.1 changes: Hotfixes 5, 6, 8–10')),lang('Chú ý: ô Restricted Room mới của Secrets of the Ancients vẫn tạm tắt từ Hotfix 5; Hotfix 6 sửa Reroll Ritual ở Couch Co-op; Hotfix 8 sửa cấp Sevira sau lần thắng đầu và sát thương Oriana/Eldra. Hotfix 9 điều chỉnh lính Execratus Poleaxe và Bloodbound Archer. Hotfix 10 giảm thưởng sát thương/máu thực của Veteran/Elite địch còn 5%/10% more; Enemy Power hiển thị bỏ qua thưởng này. Xem mục 5 trước khi công thành. Không coi checklist là bản đồ trực tiếp hay trạng thái phe theo thời gian thực.','Note: Hotfix 5 temporarily disabled the new Secrets of the Ancients restricted-room effect; Hotfix 6 fixed couch co-op Ritual rerolls; Hotfix 8 corrects Sevira’s level after the first kill and adjusts Oriana/Eldra damage. Hotfix 9 changes the Execratus Poleaxe and Bloodbound Archer. Hotfix 10 reduces the enemy Veteran/Elite damage and life bonuses to 5%/10% more; displayed Enemy Power excludes them. See section 5 before a siege. This checklist is not a live character map or real-time faction state.'),box('actions',...['hotfix5','hotfix6','hotfix8','hotfix9','hotfix10'].map(ref=>link(...endgameFacts131[ref]))));
  function show(i){
   try{localStorage.setItem(key+':active149',String(i))}catch{}
   const [sec,vi,en,a,b]=route[i]
   Array.from(nav.children).forEach((tab,k)=>tab.setAttribute('aria-pressed',String(k===i)))
   const check=el('input');check.type='checkbox';check.checked=done[i]
   check.onchange=()=>{
    done[i]=check.checked;refresh()
    try{localStorage.setItem(key,JSON.stringify(done));status.textContent=''}catch{status.textContent=t('Không lưu được trên máy','Local save failed')}
   }
   const label=el('label');label.append(check,document.createTextNode(t(' Đã hoàn thành',' Completed')))
    const field=atlasFieldGuide125(i),plan=endgamePlan131(i,key,refresh);
    const goFigure=btn(t('Xem hình và dấu mốc','View visual reference'),()=>field.scrollIntoView({block:'start'}));
    const goPlan=btn(t('Về việc cần làm','Back to checklist'),()=>plan.scrollIntoView({block:'start'}));
    const previous=btn(t('← Bước trước','← Previous step'),()=>{show(i-1);nav.scrollIntoView({block:'start'})});previous.disabled=i===0;
    const next=btn(t('Bước kế tiếp →','Next step →'),()=>{show(i+1);nav.scrollIntoView({block:'start'})});next.disabled=i===route.length-1;
    body.replaceChildren(el('h4',t(vi,en)),box('actions',goFigure),plan,field,goPlan,video(sec),label,box('actions',previous,next))
  }
  nav.classList.add('routeNav124');route.forEach((_,i)=>{const b=btn('',()=>show(i));b.dataset.step=String(i);nav.append(b)})
  let initial=done.every(Boolean)?route.length-1:done.indexOf(false)
  try{const raw=localStorage.getItem(key+':active149');if(/^[0-6]$/.test(raw||''))initial=Number(raw)}catch{}
  refresh();show(initial)
  const warn=el('details')
  warn.append(el('summary',t('⚠ 6 bản đồ không thể làm lại khi chết','⚠ Six maps cannot be redone after death')),lang('GGG 1.0 ghi rõ sáu bản đồ bên dưới không cho làm lại nếu thất bại vì chết. Xem số hồi sinh/cảnh báo thật trước khi mở; đừng dùng luật trận Pinnacle hoặc map thường để suy ra. Việc quest yêu cầu thu hồi vật phẩm sau khi đã thắng là trường hợp khác.','GGG 1.0 explicitly lists these six maps as unable to be redone after dying. Check actual revival limits and warnings before opening; do not infer their rules from ordinary maps or Pinnacle fights. Recovering a missed item after a recorded victory is different.'))
  const list=el('ul')
  for(const n of ['The Patriarch Halls','The Matriarch Halls','The Jade Isles','Sacred Reservoir','Derelict Mansion','Sealed Vault'])list.append(el('li',n))
  warn.append(list,link(endgameFacts131.ggg[0],endgameFacts131.ggg[1]),video(157))
  const points=el('details')
  points.append(el('summary',t('Ưu tiên điểm Atlas','Atlas point priorities')),lang('Tách riêng tối đa 75 điểm Core Atlas, điểm từng cơ chế và hàng perk Master. Phần lớn map thưởng Core là tùy chọn; boss Pinnacle league thưởng 3 điểm cây tương ứng, trừ Expedition. Khi thiếu Waystone, xem Eons of Domination, Eons of Contamination và Eons of Escalation trước. Sau đó cân nhắc Shrine, Essence hoặc Strongbox. Chỉ tăng độ khó khi đã dọn ổn định.','Track the 75-point Core Atlas, league tree points and Master perk rows separately. Most Core reward maps are optional; per-league Pinnacles award three tree points, except Expedition. For Waystone sustain, review Eons of Domination, Eons of Contamination and Eons of Escalation first. Then consider Shrines, Essences or Strongboxes. Raise difficulty once clears are consistent.'),video(595))
  section.append(patchNotice,progress,global,nav,body,status,warn,points,mapping116(video),link('https://pathofexile2.com/community/post/683/comment/1831',t('GGG · Ghi chú phiên bản 1.0','GGG · 1.0 patch notes')))
  return section
 }
 function matchesAncestor127(x,c,b){return (!c||x.class===c)&&(!b||x.branch===b||x.phases?.some(p=>p.branch===b))}
 function branches127(items,c){return [...new Set(items.filter(x=>!c||x.class===c).flatMap(x=>[x.branch,...(x.phases||[]).map(p=>p.branch)]).filter(Boolean))].sort()}
 function providerName133(x){
  if(x.planner)return 'Maxroll';
  if(x.provider)return x.provider;
  let host='';try{host=new URL(x.url).hostname.toLowerCase()}catch{}
  if(host==='poe.ninja'||host==='www.poe.ninja')return 'poe.ninja';
  if(host==='loyd.gg'||host==='www.loyd.gg')return 'Loyd';
  if(host==='pathofmuffins.com'||host==='www.pathofmuffins.com')return 'Path of Muffins';
  return /mobalytics[.]gg/i.test(x.url)?'Mobalytics':/raiddex[.]com/i.test(x.url)?'RaidDex':t('Nguồn khác','Other source')
 }
 function sourceId133(x){const p=providerName133(x).toLowerCase();return p==='mobalytics'?'moba':p==='maxroll'?'maxroll':p==='raiddex'?'raiddex':p==='exilesmith'?'exilesmith':p==='poe.ninja'?'poeninja':p==='loyd'?'loyd':p==='path of muffins'?'muffins':'other'}
 function sourceMatches128(x,source){return !source||sourceId133(x)===source}
 function sourceMatch127(x){return sourceMatches128(x,source127)}
 function childForClass128(items,c,b){return b&&branches127(items,c).includes(b)?b:''}
 function guideMatches128(x,c,b,source,mode,archives){
  if(!matchesAncestor127(x,c,b)||!sourceMatches128(x,source))return false
  const allocated=()=>Boolean(allocated51(x))
  switch(mode){
  case '': return true
  case 'noTree': return !allocated()
  case 'moTree': return sourceId133(x)==='moba'&&Boolean(x.phases?.some(p=>hasPoints51(p)&&p.groups?.some(g=>g[0])))
  case 'allocated': return allocated()
  case 'ready118': return ready118(x)
  case 'partial118': return allocated()&&!ready118(x)
  case 'covered65': return Boolean(complete65(x))
  case 'linked': return Boolean(Object.keys(x.webStages||{}).length)
  case 'start': return Boolean(x.starter)
  case 'end': return Boolean(x.endgame)
  case 'export': return Boolean(x.phases?.length)
  case 'guide': return Boolean(x.facts?.notes?.length)
  case 'gear': return Boolean(gear118(x))
  case 'quests': return Boolean(x.quests36?.length)
  case 'archive': return Boolean(archives?.[x.url]?.length)
  case 'patch': return /^1[.]0(?:[. ]|$)/.test(patch65(x))
  default: return false
  }
 }
 function filterRail127(all){
  const rail=box('libRail127 panel'),mobile=el('details',null,'libFilters127'),label=el('summary',t('Bộ lọc build','Build filters'))
  mobile.open=true;mobile.append(label);rail.append(mobile)
  const allText=t('Tất cả','All'),vals=values=>[['',allText],...[...new Set(values.filter(Boolean))].sort().map(x=>[x,x])]
  const item=(name,rows,value,change,key)=>mobile.append(el('h3',name),tabs78(name,rows,value,change,key))
  const selectClass=v=>{
   filter=v
   branch=childForClass128(all,filter,branch)
   limit=24;paint()
  }
  item(t('Lớp','Class'),vals(all.map(x=>x.class)),filter,selectClass,'class127')
  item(t('Chuyên chức','Ascendancy'),vals(branches127(all,filter)),branch,v=>{branch=v;limit=24;paint()},'asc127')
  item(t('Nguồn','Source'),[['',allText],...new Map(all.map(x=>[sourceId133(x),providerName133(x)])).entries()],source127,v=>{source127=v;limit=24;paint()},'source127')
  item(t('Loại dữ liệu','Data available'),[
   ['',allText],['noTree',t('Chưa có điểm passive','No passive allocation')],['moTree',t('Mobalytics · Có cây và ngọc','Mobalytics · Tree and gems')],['ready118',t('Mỗi mốc có cây, đồ và ngọc','Tree, gear and gems at every stage')],['partial118',t('Có cây, cần đối chiếu mốc','Tree available, check stages')],['covered65',t('Mobalytics · Mỗi mốc có cây, đồ và ngọc','Mobalytics · Tree, gear and gems at every stage')],['allocated',t('Có điểm passive','Allocated tree')],['start',t('Đầu mùa','Starter')],['end',t('Cuối game','Endgame')],['patch','1.0'],['archive',t('Có cây PoB cũ','Archived PoB tree')],['quests',t('Có phần thưởng nhiệm vụ','Quest rewards')],['guide',t('Có hướng dẫn cách chơi','Gameplay notes')],['gear',t('Có chỉ số theo ô','Gear stats by slot')],['linked',t('Có bảng ngọc theo biến thể','Variant gem setups')],['export',t('Có tệp xuất','Local export')]],mode,v=>{mode=v;limit=24;paint()},'data127')
  return rail
 }
 // External author references are deliberately separate from the imported catalogue.
 const externalRefs28=[
  {id:'raegrok-crimson',klass:'Witch',branch:'Blood Mage',url:'https://raegrok.com/guides/poe2-exsanguinate-blood-mage/',title:'RÆGROK · Crimson Sovereign · Exsanguinate Blood Mage',
   search:'RAEGROK RÆGROK Crimson Sovereign Exsanguinate Witch Blood Mage 1.0 leveling endgame cấp độ phù thủy pháp sư máu',
   vi:'XML có 5 mốc riêng. Tệp .build lại có điểm Ascendancy từ cấp 1, trước Trial. Ba bộ trang bị trong XML theo tiến độ, không phải ba bộ vũ khí.',
   en:'The XML contains five separate stage snapshots. The .build file lists Ascendancy nodes at level 1, before the Trial. The three XML gear presets follow progression; they are not weapon sets.'},
  {id:'noxx-frostbolt',klass:'Sorceress',branch:'Chronomancer',url:'https://pobb.in/IbegVAOaN4j2',aliases:['https://pobarchives.com/build/6X64xrjC'],title:'Noxx · Frostbolt Chronomancer · Lv 92',
   search:'Noxx Frostbolt Chronomancer Sorceress Comet Spellslinger 1.0 endgame phù thủy băng thời gian cấp 92',
   vi:'Một bản ghi cuối game, 165/165 ID passive khớp cây Atlas khi kiểm tra; không có mốc leveling. Cùng Set 1: tay chính wand Beast Chant cấp Spellslinger, tích Energy khi thi triển phép; chủ động dùng Invocation để kích hoạt Comet gắn trong đó. Comet riêng có nhóm hỗ trợ khác. Tay phụ sceptre Sands of Time cấp Transience và Suspend in Time trong cùng bộ. Ô vũ khí Set 2/3 trống trong bản xuất; cờ kỹ năng không xác minh bộ đổi vũ khí. Chưa có so sánh DPS hoặc mana cùng điều kiện.',
   en:'One endgame snapshot; 165/165 passive IDs matched the Atlas tree at review. No leveling stages. Set 1 main-hand Beast Chant wand grants Spellslinger, storing Energy from spellcasts; manually use the Invocation to trigger its socketed Comet. Standalone Comet has different supports. Off-hand Sands of Time sceptre grants Transience and Suspend in Time in the same set. Set 2/3 weapon slots are empty in the export; skill flags do not verify a weapon swap. No controlled DPS or mana comparison.'},
  {id:'talla-entangle',klass:'Witch',branch:'Abyssal Lich',url:'https://pobb.in/0tzlavLAfryi',aliases:['https://www.poebuilds.cc/poe2/build/5WUCzm9LdkQ'],title:'TALLA_RELLIK · Entangle Abyssal Lich · Lv 97',
   search:'TALLA_RELLIK TALLA Entangle Abyssal Lich Witch 1.0 endgame cây dây leo phù thủy cấp 97',
   vi:'Ba cây cuối game riêng (154/155/159 ID), hai cấu hình ngọc và hai bộ trang bị; Default trống. Bản nguồn đang chọn cây 3, ngọc 2, đồ 2. Đây là các lựa chọn riêng, không phải ba mốc tiến độ ghép sẵn hay ba bộ vũ khí. Không có mốc leveling hoặc DPS chuẩn hóa.',
   en:'Three distinct endgame trees (154/155/159 IDs), two skill presets and two equipment presets; Default is empty. Saved selections are tree 3, skills 2 and equipment 2. These are separate choices, not three paired progression stages or weapon sets. No leveling stages or normalized DPS.'}
 ];
 function externalReferences28(){
  const panel=byId('externalSourceRefs28')
  const rows=source127||mode?[]:externalRefs28.filter(r=>
   (!filter||filter===r.klass)&&(!branch||branch===r.branch)&&match(q,r.search)&&
   !feed.items.some(x=>[r.url,...(r.aliases||[])].includes(x.url)))
  panel.hidden=!rows.length
  panel.replaceChildren()
  if(!rows.length)return
  panel.append(el('h3',t('Nguồn tác giả để tham khảo','External author references')))
  for(const r of rows){
   const card=box('line sourceRefCard28',el('strong',r.title),
    el('p',t('Chưa nhập Atlas, không tính vào số build hoặc mốc đã nhập. Đã đối chiếu ngày 02/01/2027.','Not imported into Atlas or counted as an imported build or stage. Checked 2 Jan 2027.'),'sub'),
    el('p',t(r.vi,r.en)),link(r.url,r.id==='raegrok-crimson'?t('Đọc hướng dẫn của tác giả','Read the author’s guide'):t('Mở PoB nguồn của tác giả','Open the author’s PoB')))
   card.dataset.sourceRef=r.id;panel.append(card)
  }
 }
 function cards(){
  externalReferences28()
  const target=byId('results28'),rows=feed.items.filter(x=>guideMatches128(x,filter,branch,source127,mode,feed.archives)&&match(q,[x.title,x.vi,x.class,x.branch,x.author,patch65(x),providerName133(x),...Object.values(x.webStages||{}).flatMap(v=>[...v.groups.flat(),...Object.values(v.gear||{})]),x.planner?x.phases.flatMap(p=>[p.name,...p.steps.flatMap(v=>[v.name,...v.groups.flat()])]).join(" "):"",...x.variants.flatMap(v=>[v,phaseVi38(v)]),...x.skills.flat(),...(x.planner?[]:(x.phases||[]).flatMap(a=>[a.name,...a.groups.flat(),...Object.values(a.gear||{})])),...x.skills.map(g=>skillMap[g[0]]?.vi||''),...(x.facts?.notes||[]).flat(),...(x.gear||[])].join(' ')))
  byId('count28').textContent=rows.length+' / '+feed.items.length+' build'
  target.replaceChildren()
  if(!rows.length)target.append(el('p',t('Không có build khớp bộ lọc. Thử bỏ một lựa chọn hoặc xóa bộ lọc.','No builds match. Clear one selection or reset the filters.'),'panel libEmpty127'))
  for(const x of rows.slice(0,limit)){
   const b=btn('',()=>{
    trail32.length=0
    libraryView={revision:feed.revision,locale:AtlasI18n.language,nodes:[...root.childNodes]}
    backY=scrollY;opened=x.url;paintDetails();window.scrollTo(0,0)
   })
   b.dataset.guide=x.url
   portrait75(b,x.class)
   b.append(el('span',providerName133(x),'provider75'));if(trackRead133()[x.url])b.append(el('small',t('★ Đang theo dõi','★ Tracking'),'trackedBadge133'))
   const icons=box('icons29')
   const preview=x.planner?x.phases[0].steps[0].groups:x.phases?.find(p=>p.groups.length)?.groups||x.skills
   for(const g of preview.slice(0,5)){const glyph=icon(g[0]);glyph.title=g[0];icons.append(glyph)}
   b.append(icons)
   b.append(el('small',x.class+' · '+(x.branch||'—')+' · '+version65(x)),lang(x.vi||x.title,x.title),el('small',x.author+' · '+(x.date||x.exported)),el('span',x.indexOnly133?t('Chỉ danh mục · Chưa nhập build','Listing only · Build not imported'):x.phases?x.phases.length+' '+t('giai đoạn','stages'):level(x)+' · '+x.skills.length+' '+t('nhóm tham khảo chung','overview groups'),'level28'))
   if(x.phases?.length)b.append(el('small',summary105(x),'level28'))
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
  if(sharedView){if(sharedView.status==='ready'&&opened)paintDetails();else shareStatus();return}
  if(opened&&feed.items.some(x=>x.url===opened)){paintDetails();return}
  root.replaceChildren()
  const all=feed.items
  if(source127&&!all.some(x=>sourceId133(x)===source127))source127='';
  const tools=box('actions',btn(t('Đọc lại dữ liệu','Reload data'),()=>load(true)),btn(t('Xóa bộ lọc','Reset filters'),()=>{q=filter=branch=mode=source127='';limit=24;paint()}),link('https://mobalytics.gg/poe-2/builds','Mobalytics'))
  tools.append(btn(t('Bản đồ cuối game','Endgame'),()=>go('endgame')))
  root.append(el('div','ATLAS  /  '+[...new Set(all.map(providerName133))].join('  +  '),'eyebrow'),el('h1',t('Thư viện build','Build library')),tools,
   el('p',t('Bản chụp công khai','Public snapshot')+' · '+new Date(feed.checked).toLocaleString('vi-VN')+' · '+t('Chọn một build để đọc tóm tắt và xem bảng ngọc.','Open a build to read the summary and gem setup.'),'sub'))
  const tracked=trackedPanel133(all);if(tracked)root.append(tracked)
  if(feed.errors.length)root.append(el('p',t('Không đọc được','Could not read')+' '+feed.errors.join(', ')))
  const input=el('input');input.type='search';input.placeholder=t('Tên, tác giả, kỹ năng…','Name, author, skill…');input.value=q;input.oninput=()=>{q=input.value;limit=24;cards()}
  const search=append(el('label',t('Tìm kiếm','Search'),'libSearch127'),input)
  const external=el('section',null,'panel')
  external.id='externalSourceRefs28'
  external.setAttribute('aria-label',t('Nguồn tham khảo chưa nhập','External references, not imported'))
  const contents=box('libContent127',box('panel',search),coverage118(all),external)
  contents.insertAdjacentHTML('beforeend','<p id="count28" role="status"></p><div id="results28"></div><button id="next28"></button>')
  root.append(box('libLayout127',filterRail127(all),contents))
  byId('next28').textContent=t('Xem thêm','More');byId('next28').onclick=()=>{limit+=24;cards()}
  cards()
 }
 async function load(force=false){
  if(loading||root.hidden)return
  loading=true
  if(force&&readerShared()&&sharedView){
   ++shareSerial;sharedView.status='pending';opened=null;shareStatus()
  }
  try{
   const result=await get('guides28',force?{reload:1}:{})
   if(!feed){const [res,art]=await Promise.all([fetch('/skills26.json'),fetch('/buildArt43.json').then(r=>r.json()).catch(()=>null)]);if(art)art43=art;skillMap=Object.fromEntries((await res.json()).map(x=>[x.name,x]))}
   if(force||feed?.revision!==result.revision||readerShared()&&result!==feed){
    shareIndex=readerLinks?.buildIndex(result.items,phaseShareEligible)||null;
    feed=cleanGroups113(result);if(readerShared())syncReaderShare();else paint();
   }
  }catch(e){say(e.message);if(sharedView){++shareSerial;sharedView.status='unavailable';opened=null;shareStatus()}else if(!feed){root.replaceChildren(btn(t('Tải lại','Retry'),()=>load(true)))}}
  finally{loading=false}
 }
 function renderEndgame124(){
  if(readerShared())return;
  const page=document.getElementById('endgame')
  if(!page)return
  const selected=page.querySelector('.routeNav124 [aria-pressed=true]')?.dataset.step
  const open=[...page.querySelectorAll('details')].map(d=>d.open)
  const mods=page.querySelector('.mapping116 button[aria-pressed=true]')?.dataset.mods
  const guide=atlas115({url:'global-endgame',standalone:true})
  if(selected)guide.querySelector('[data-step="'+selected+'"]')?.click()
  if(mods)guide.querySelector('[data-mods="'+mods+'"]')?.click()
  guide.querySelectorAll('details').forEach((d,i)=>{if(i<open.length)d.open=!!open[i]})
  page.replaceChildren(guide)
 }
 syncReaderShare();
 renderEndgame124()
 document.addEventListener('atlas-build-language',renderEndgame124)
 document.getElementById('nav').addEventListener('click',event=>{
  if(!readerShared()&&opened&&event.target.closest('[data-view="guides"]'))root.querySelector('[data-back88]')?.click()
 })
 window.addEventListener('hashchange',()=>{syncReaderShare();if(location.hash==='#endgame')renderEndgame124()});
 document.addEventListener('atlas-build-language',()=>{if(feed)paint();else if(sharedView)shareStatus()})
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
 ],
 "Potent Exposure": [
  "Tăng hiệu lực của hiệu ứng Phơi nhiễm do kỹ năng gây ra.",
  "Strengthens Exposure inflicted by this skill."
 ],
 "Uruk's Smelting": [
  "Tăng khả năng phá giáp. Mỗi lần phá giáp hoàn toàn khiến mục tiêu vĩnh viễn chịu thêm sát thương vật lý, có giới hạn cộng dồn.",
  "Improves armour break. Each full break permanently raises physical damage taken by that enemy, up to a cap."
 ],
 "Shock": [
  "Tăng cơ hội gây Sốc khi đánh trúng.",
  "Hits are more likely to Shock."
 ],
 "Mobility": [
  "Giảm mức chậm khi di chuyển trong lúc dùng kỹ năng.",
  "Move faster while using a mobile skill."
 ],
 "Elemental Penetration": [
  "Đòn trúng xuyên kháng nguyên tố của mục tiêu.",
  "Hits penetrate elemental resistances."
 ],
 "Remnant Potency": [
  "Tăng hiệu lực của tàn dư do kỹ năng tạo ra.",
  "Improves the Remnants created by this skill."
 ],
 "Second Wind III": [
  "Kỹ năng tự dùng có hồi chiêu và không tức thời được thêm lượt dùng. Hồi máu khi dùng kỹ năng và bắt đầu hồi chiêu.",
  "Adds uses to self-used, non-instant cooldown skills. Recover life when using the skill puts it on cooldown."
 ],
 "Aftershock II": [
  "Đòn nện tự dùng có cơ hội tạo dư chấn.",
  "Your own Slams can produce an aftershock."
 ],
 "Aftershock I": [
  "Đòn nện tự dùng có cơ hội tạo dư chấn.",
  "Your own Slams can produce an aftershock."
 ],
 "Cannibalism I": [
  "Hồi máu khi hạ địch trong thời gian duy trì hiệu ứng.",
  "Recover life on kill while the persistent buff is active."
 ],
 "Cannibalism II": [
  "Hồi máu khi hạ địch trong thời gian duy trì hiệu ứng.",
  "Recover life on kill while the persistent buff is active."
 ],
 "Vitality II": [
  "Hồi máu theo thời gian khi duy trì hiệu ứng.",
  "Regenerate life while the persistent buff is active."
 ],
 "Vitality I": [
  "Hồi máu theo thời gian khi duy trì hiệu ứng.",
  "Regenerate life while the persistent buff is active."
 ],
 "Echoing Cry": [
  "Tiếng hét lặp thêm hai lần với vùng rộng dần, nhưng hiệu lực giảm. Cần di chuyển đủ xa trước khi dùng.",
  "Warcries echo twice in expanding areas at reduced effectiveness. Travel far enough before use."
 ],
 "Precision I": [
  "Tăng độ chính xác khi duy trì hiệu ứng.",
  "Gain accuracy while the persistent buff is active."
 ],
 "Precision II": [
  "Tăng độ chính xác khi duy trì hiệu ứng.",
  "Gain accuracy while the persistent buff is active."
 ],
 "Heightened Charges": [
  "Khi tiêu điểm tích lũy, có cơ hội nhận gấp đôi lợi ích từ số điểm đã dùng.",
  "Spending charges can double the benefit of consumption."
 ],
 "Embitter": [
  "Các nguồn sát thương nhận thêm của kỹ năng đều chuyển thành sát thương lạnh cộng thêm.",
  "This skill gains all extra damage as cold instead of its original extra damage types."
 ],
 "Fist of War I": [
  "Cứ vài giây, một đòn nện tự dùng được tổ tiên cường hóa. Canh nhịp này để đánh trùm.",
  "Periodically grants an Ancestral Boost to a self-used Slam. Time a boss hit for the boost."
 ],
 "Fist of War II": [
  "Cứ vài giây, một đòn nện tự dùng được tổ tiên cường hóa. Canh nhịp này để đánh trùm.",
  "Periodically grants an Ancestral Boost to a self-used Slam. Time a boss hit for the boost."
 ],
 "Living Lightning II": [
  "Đánh trúng bằng sát thương sét sẽ kích hoạt Living Lightning, triệu hồi các tia điện dùng Living Bolt tương ứng.",
  "Lightning hits trigger Living Lightning, summoning sparks that use the matching Living Bolt."
 ],
 "Living Lightning I": [
  "Đánh trúng bằng sát thương sét sẽ kích hoạt Living Lightning, triệu hồi các tia điện dùng Living Bolt tương ứng.",
  "Lightning hits trigger Living Lightning, summoning sparks that use the matching Living Bolt."
 ],
 "Fist of War III": [
  "Đòn nện tự dùng thỉnh thoảng nhận cường hóa rất mạnh từ tổ tiên. Dành lần cường hóa này cho mục tiêu khỏe.",
  "Infrequently grants a powerful Ancestral Boost to a self-used Slam. Save the boost for a tough target."
 ],
 "Glorious Carnage": [
  "Hạ địch để tích Vinh quang cho kỹ năng cần Vinh quang.",
  "Kills generate Glory for a skill that can require it."
 ],
 "Stun II": [
  "Tăng lượng choáng tích lũy khi đánh trúng.",
  "Hits build up stun faster."
 ],
 "Stun I": [
  "Tăng lượng choáng tích lũy khi đánh trúng.",
  "Hits build up stun faster."
 ],
 "Brink I": [
  "Đòn cận chiến tích thêm 30% choáng nhưng không thể đưa thanh choáng lên 100%. Khi địch sắp choáng, đổi sang đòn khác không gắn Brink, chẳng hạn Boneshatter nếu phù hợp.",
  "Melee hits build 30% more stun but cannot bring the stun bar to 100%. When primed, finish with a different skill without Brink, such as Boneshatter if compatible."
 ],
 "Brink II": [
  "Đòn cận chiến tích thêm 50% choáng nhưng không thể đưa thanh choáng lên 100%. Khi địch sắp choáng, đổi sang đòn khác không gắn Brink, chẳng hạn Boneshatter nếu phù hợp.",
  "Melee hits build 50% more stun but cannot bring the stun bar to 100%. When primed, finish with a different skill without Brink, such as Boneshatter if compatible."
 ],
 "Fire Exposure": [
  "Khi đòn trúng gây Thiêu đốt, mục tiêu cũng bị Phơi nhiễm lửa.",
  "Igniting hits also inflict Fire Exposure."
 ],
 "Defy II": [
  "Khi bị bao vây, sát thương đòn trúng từ đòn tấn công tự dùng được tính hai lần và lấy kết quả cao hơn.",
  "While surrounded, your own attack hit damage is Lucky. Use the higher of two rolls."
 ],
 "Daresso's Passion": [
  "Giảm đáng kể lượng Vinh quang cần để dùng cờ hiệu.",
  "Significantly lowers the Glory cost of Banners."
 ],
 "Ignite III": [
  "Đòn trúng dễ gây Thiêu đốt hơn. Thiêu đốt gây sát thương trong thời gian ngắn hơn.",
  "Hits ignite more often and ignites deal their damage faster."
 ],
 "Ignite I": [
  "Đòn trúng dễ gây Thiêu đốt hơn. Thiêu đốt gây sát thương trong thời gian ngắn hơn.",
  "Hits ignite more often and ignites deal their damage faster."
 ],
 "Ignite II": [
  "Đòn trúng dễ gây Thiêu đốt hơn. Thiêu đốt gây sát thương trong thời gian ngắn hơn.",
  "Hits ignite more often and ignites deal their damage faster."
 ],
 "Kaom's Madness": [
  "Tạo thêm nhiều khe nứt nhưng giảm sát thương, tốc độ và diện tích tác dụng.",
  "Produces many extra fissures at the cost of damage, speed and area."
 ],
 "Enraged Warcry II": [
  "Tiêu Nộ để dùng tiếng hét mà không phải chờ hết hồi chiêu.",
  "Spend Rage to bypass a Warcry cooldown."
 ],
 "Enraged Warcry I": [
  "Tiêu Nộ để dùng tiếng hét mà không phải chờ hết hồi chiêu.",
  "Spend Rage to bypass a Warcry cooldown."
 ],
 "Armour Demolisher I": [
  "Tăng lượng giáp bị phá khi kỹ năng đánh trúng.",
  "Hits break more armour."
 ],
 "Armour Demolisher II": [
  "Tăng lượng giáp bị phá khi kỹ năng đánh trúng.",
  "Hits break more armour."
 ],
 "Zerphi's Infamy": [
  "Đòn tấn công và tiếng hét tự dùng cần thêm Vinh quang. Tiêu máu dùng kỹ năng để tích Vinh quang, đổi lại tăng sát thương và phạm vi.",
  "Adds a Glory requirement to your attacks and warcries. Spending life on skills builds Glory for greater damage and area."
 ],
 "Ancestral Advantage": [
  "Sau khi tiêu trạng thái Đã đỡ đòn (Parried), đòn đánh trực tiếp hoặc đòn nện kế tiếp được tổ tiên cường hóa.",
  "Consuming Parried grants an Ancestral Boost to your next Strike or Slam."
 ],
 "Deatheater": [
  "Khi vào trạng thái ẩn thân, tiêu xác gần đó để hồi máu và năng lượng.",
  "Entering Stealth consumes nearby corpses to restore life and mana."
 ],
 "Searing Flame III": [
  "Thiêu đốt gây thêm sát thương nhưng sát thương trực tiếp của đòn trúng giảm.",
  "Stronger ignites at the cost of lower hit damage."
 ],
 "Searing Flame II": [
  "Thiêu đốt gây thêm sát thương nhưng sát thương trực tiếp của đòn trúng giảm.",
  "Stronger ignites at the cost of lower hit damage."
 ],
 "Searing Flame I": [
  "Thiêu đốt gây thêm sát thương nhưng sát thương trực tiếp của đòn trúng giảm.",
  "Stronger ignites at the cost of lower hit damage."
 ],
 "Window of Opportunity I": [
  "Thả kỹ năng vận sức đúng nhịp để tăng mạnh sát thương. Khoảng thời gian thả chuẩn ngắn hơn.",
  "Release a channel with Perfect Timing for a large damage bonus. The timing window is shorter."
 ],
 "Window of Opportunity II": [
  "Thả kỹ năng vận sức đúng nhịp để tăng mạnh sát thương. Khoảng thời gian thả chuẩn ngắn hơn.",
  "Release a channel with Perfect Timing for a large damage bonus. The timing window is shorter."
 ],
 "Infernal Empowerment": [
  "Đòn cận chiến được kỹ năng này cường hóa khiến kẻ địch phát nổ khi bị hạ.",
  "Melee attacks empowered by this skill cause slain enemies to Combust."
 ],
 "Exposing Cry": [
  "Tiếng hét đánh trúng sẽ gây Phơi nhiễm.",
  "Warcry hits inflict Exposure."
 ],
 "Refraction II": [
  "Hào quang của cờ hiệu cấp Refractive Plating, tăng khả năng làm lệch đòn và cho phép giáp giảm một phần sát thương nguyên tố.",
  "Banner auras grant Refractive Plating, giving Deflection and applying part of armour to elemental damage."
 ],
 "Refraction I": [
  "Hào quang của cờ hiệu cấp Refractive Plating, tăng khả năng làm lệch đòn và cho phép giáp giảm một phần sát thương nguyên tố.",
  "Banner auras grant Refractive Plating, giving Deflection and applying part of armour to elemental damage."
 ],
 "Upheaval": [
  "Tạo thêm một khe nứt nhưng giảm sát thương và tốc độ.",
  "Creates one extra fissure at the cost of damage and speed."
 ],
 "Combustion": [
  "Hạ kẻ địch bị kỹ năng này Thiêu đốt để tạm thời thêm sát thương lửa cho đòn tấn công.",
  "Kill an enemy ignited by this attack to temporarily add fire damage to attacks."
 ],
 "Galvanising Blades II": [
  "Càng nhiều lưỡi kiếm cắm đất của kỹ năng này ở gần, bạn và đồng minh càng gây nhiều sát thương.",
  "Nearby supported Buried Blades increase damage for you and allies as their number rises."
 ],
 "Feeding Frenzy II": [
  "Lính triệu hồi có thể bị đánh sẽ gây thêm sát thương nhưng cũng chịu nhiều sát thương hơn.",
  "Damageable minions deal more damage but also take more."
 ],
 "Feeding Frenzy I": [
  "Lính triệu hồi có thể bị đánh sẽ gây thêm sát thương nhưng cũng chịu nhiều sát thương hơn.",
  "Damageable minions deal more damage but also take more."
 ],
 "Maim": [
  "Đòn tấn công trúng đích gây Maim, làm chậm di chuyển của mục tiêu.",
  "Attack hits Maim the target, slowing movement."
 ],
 "Elemental Army": [
  "Tăng kháng nguyên tố cho lính triệu hồi có thể nhận sát thương.",
  "Raises elemental resistances for damageable minions."
 ],
 "Unleash": [
  "Tích ấn theo thời gian. Khi tự thi triển, mỗi ấn khiến phép lặp thêm một lần. Không dùng với phép có hồi chiêu hoặc đã có cơ chế tích ấn.",
  "Build seals over time. Each seal repeats the spell on self-cast. Excludes cooldown spells and spells already gaining seals."
 ],
 "Break Endurance": [
  "Khi đánh trúng và phá giáp hoàn toàn, có cơ hội nhận điểm Bền bỉ dựa trên Sức mạnh (Power) của mục tiêu.",
  "Fully breaking armour with a hit can grant an Endurance Charge based on enemy Power."
 ],
 "Vorana's Siege": [
  "Tăng 35% diện tích tác dụng. Đòn trúng gây thêm 25% sát thương lên mục tiêu đứng tách biệt.",
  "Increases area by 35%. Hits deal 25% more damage against isolated targets."
 ],
 "Concussive Runes": [
  "Gây choáng nặng bằng đòn tấn công để kích hoạt sóng xung kích dưới chân địch. Cần đủ Runic Ward để trả chi phí.",
  "Heavy Stuns from attacks trigger a shockwave beneath the enemy if enough Runic Ward is available."
 ],
 "Upheaval II": [
  "Tên mới là Seismic Upheaval. Tạo thêm hai khe nứt nhưng giảm sát thương và tốc độ.",
  "Now called Seismic Upheaval. Adds two fissures at the cost of damage and speed."
 ],
 "Cursed Ground": [
  "Tạo vùng nguyền rủa. Kẻ địch chỉ chịu lời nguyền khi còn đứng trong vùng.",
  "Curses apply while enemies remain inside the created area."
 ],
 "Perpetual Charge": [
  "Khi tiêu điểm Power, Frenzy hoặc Endurance, mỗi điểm có cơ hội được giữ lại mà vẫn cho hiệu quả.",
  "Each spent Power, Frenzy or Endurance charge may be retained without losing its benefit."
 ],
 "Zenith II": [
  "Khi còn trên 90% năng lượng tối đa, phép gây thêm sát thương và dùng năng lượng hiệu quả hơn. Không hỗ trợ phép của lính.",
  "Above 90% maximum mana, spells gain damage and mana cost efficiency. Excludes minion casts."
 ],
 "Danse Macabre": [
  "Lễ hiến tế cần thêm một lính xương để tăng sát thương và hiệu lực. Nếu thiếu lính thứ hai, kỹ năng không gây sát thương và không cấp hiệu ứng.",
  "Offerings require an extra skeleton for increased damage and buff strength. Without it, they grant no buff and deal no damage."
 ],
 "Loyalty": [
  "Bạn đồng hành nhận thay một phần sát thương đòn trúng nhưng bị giảm máu tối đa.",
  "Companions absorb part of incoming hit damage at the cost of lower maximum life."
 ],
 "Chaos Attunement": [
  "Đòn trúng nhận thêm sát thương hỗn mang, đổi lại kỹ năng tốn nhiều năng lượng hơn.",
  "Adds chaos damage to hits at a higher mana cost."
 ],
 "Impale": [
  "Đòn tấn công trúng đích gây Impale nhưng không thể rút sát thương đã tích. Dùng đòn khác để khai thác Impale.",
  "Attacks apply Impale but cannot extract it. Use another attack to release the stored damage."
 ],
 "Escalating Poison": [
  "Cho phép tích thêm một lớp độc trên mục tiêu nhưng rút ngắn thời gian duy trì độc.",
  "Allows one extra poison stack but shortens poison duration."
 ],
 "Short Fuse I": [
  "Rút ngắn thời gian chờ của kỹ năng phát nổ sau một khoảng trễ.",
  "Shortens the delay before detonation."
 ],
 "Momentum": [
  "Di chuyển đủ xa trong lúc tự dùng kỹ năng để tăng sát thương. Dịch chuyển tức thời không được tính.",
  "Move far enough during skill use for extra damage. Teleporting does not count."
 ],
 "Spell Echo": [
  "Phép tự thi triển có thể lan theo chuỗi vùng sẽ vang lại thêm một lần.",
  "Self-cast spells that can cascade gain an echo."
 ],
 "Clarity I": [
  "Tăng tốc độ hồi năng lượng trong lúc duy trì hiệu ứng.",
  "Increases mana regeneration while the persistent buff is active."
 ],
 "Clarity II": [
  "Tăng tốc độ hồi năng lượng trong lúc duy trì hiệu ứng.",
  "Increases mana regeneration while the persistent buff is active."
 ],
 "Deathmarch": [
  "Khi lính có thể hồi sinh chết, chúng hồi máu và xóa trạng thái bất lợi cho lính đồng minh gần đó.",
  "On death, reviving minions heal nearby allied minions and cleanse their ailments."
 ],
 "Blinding Potency": [
  "Tăng hiệu lực của trạng thái Mù do đòn trúng gây ra.",
  "Strengthens Blind inflicted by hits."
 ],
 "Essence Harvest": [
  "Khi lính thường trực có thể hồi sinh chết, bạn hồi dần một phần năng lượng tối đa.",
  "Recoup a share of maximum mana when a persistent reviving minion dies."
 ],
 "Bursting Plague": [
  "Kẻ địch trúng độc tích Dịch bệnh rồi phát nổ khi chết. Không hỗ trợ kỹ năng do lính dùng.",
  "Poisoned enemies accumulate Plague and burst on death. Excludes skills used by minions."
 ],
 "Execute III": [
  "Tăng sát thương đòn trúng khi mục tiêu ít máu và cả khi chính bạn ít máu.",
  "Hits gain damage against low-life targets and while you are on low life."
 ],
 "Mark of Siphoning II": [
  "Đánh trúng mục tiêu đã đánh dấu bằng đòn tấn công để hút cả máu và năng lượng.",
  "Attack hits leech life and mana from the marked target."
 ],
 "Blazing Critical": [
  "Đòn chí mạng của kỹ năng tự dùng tạm thời cộng sát thương lửa cho mọi đòn tấn công của bạn.",
  "Critical hits with this self-used skill temporarily add fire damage to all your attacks."
 ],
 "Encroaching Ground": [
  "Các vùng hiệu ứng trên mặt đất do kỹ năng tạo ra sẽ lan rộng dần.",
  "Ground surfaces created by this skill expand over time."
 ],
 "Arcane Surge": [
  "Tự thi triển phép và tiêu đủ năng lượng để tạm tăng hồi năng lượng cùng tốc độ thi triển.",
  "Spend enough mana on self-casts to briefly boost mana regeneration and cast speed."
 ],
 "Boundless Energy II": [
  "Kỹ năng Meta tích Năng lượng kích hoạt nhanh hơn.",
  "Meta skills build trigger energy faster."
 ],
 "Boundless Energy I": [
  "Kỹ năng Meta tích Năng lượng kích hoạt nhanh hơn.",
  "Meta skills build trigger energy faster."
 ],
 "Focused Curse": [
  "Rút ngắn thời gian từ lúc thi triển đến khi lời nguyền có hiệu lực.",
  "Reduces the delay before a cast curse takes effect."
 ],
 "Fork": [
  "Đạn của kỹ năng phân nhánh khi trúng mục tiêu.",
  "Projectiles fork on impact."
 ],
 "Bidding II": [
  "Lính gây thêm sát thương và hồi chiêu nhanh hơn khi dùng kỹ năng theo lệnh.",
  "Minions gain damage and faster cooldown recovery for command skills."
 ],
 "Bidding I": [
  "Lính gây thêm sát thương và hồi chiêu nhanh hơn khi dùng kỹ năng theo lệnh.",
  "Minions gain damage and faster cooldown recovery for command skills."
 ],
 "Knockback": [
  "Đòn trúng đẩy lùi mục tiêu.",
  "Hits push enemies back."
 ],
 "Pinpoint Critical": [
  "Tăng cơ hội chí mạng nhưng giảm sát thương của từng đòn chí mạng.",
  "More frequent critical hits at the cost of lower critical damage."
 ],
 "Charge Profusion I": [
  "Khi kỹ năng tạo điểm tích lũy, có cơ hội nhận thêm một điểm cùng loại.",
  "Generating a charge can grant one extra charge of the same type."
 ],
 "Sacrificial Lamb I": [
  "Kỹ năng có thể nhắm vào lính sẽ ưu tiên lính được triệu hồi bằng kỹ năng này nếu có thể.",
  "Skills that target minions prioritize those summoned by this skill when possible."
 ],
 "Rageforged II": [
  "Kỹ năng bạn dùng hoặc kích hoạt tiêu Nộ để tăng sát thương. Có cơ hội giữ lại Nộ mà vẫn nhận thưởng.",
  "Self-used or triggered skills spend Rage for damage, sometimes gaining the bonus without spending Rage."
 ],
 "Culling Strike II": [
  "Đòn tấn công có thể kết liễu quái hiếm và độc nhất khi máu còn thấp. Ngưỡng kết liễu được nâng lên.",
  "Attack hits can cull rare and unique enemies at an increased life threshold."
 ],
 "Burgeon II": [
  "Giữ vận sức càng lâu, kỹ năng tự dùng gây càng nhiều sát thương.",
  "Damage grows with the duration of your own channel."
 ],
 "Burgeon I": [
  "Giữ vận sức càng lâu, kỹ năng tự dùng gây càng nhiều sát thương.",
  "Damage grows with the duration of your own channel."
 ],
 "Deep Freeze": [
  "Kéo dài thời gian đóng băng do kỹ năng gây ra.",
  "Extends freezes inflicted by this skill."
 ],
 "Romira's Requital": [
  "Bạn đồng hành giảm máu tối đa và nhận thay một phần sát thương đòn trúng. Bạn hồi dần một phần sát thương chuyển hướng thành máu.",
  "Companions lose maximum life and share incoming hits. You recoup part of the redirected damage as life."
 ],
 "Life Leech III": [
  "Hút máu từ sát thương vật lý của đòn tấn công. Hiệu ứng hút máu này không mất khi đầy máu.",
  "Leech life from physical attack damage. This leech persists at full life."
 ],
 "Long Fuse II": [
  "Kéo dài đáng kể thời gian chờ nổ để tăng sát thương vụ nổ.",
  "Greatly delays detonation in exchange for higher explosion damage."
 ],
 "Long Fuse I": [
  "Kéo dài đáng kể thời gian chờ nổ để tăng sát thương vụ nổ.",
  "Greatly delays detonation in exchange for higher explosion damage."
 ],
 "Hulking Minions": [
  "Lính có thể hồi sinh lớn hơn, nhiều máu và gây thêm sát thương nhưng cần nhiều Tinh thần hơn đáng kể.",
  "Larger, tougher and stronger reviving minions require considerably more Spirit."
 ],
 "Surprise Attack": [
  "Đòn trúng gây Mù nếu mục tiêu đang đầy máu.",
  "Hits Blind targets at full life."
 ],
 "Pierce III": [
  "Đạn xuyên không giới hạn số mục tiêu nhưng giảm sát thương sau mỗi lần xuyên.",
  "Projectiles pierce indefinitely but lose damage with each pierce."
 ],
 "Longshot II": [
  "Đòn tấn công trúng đích gây thêm sát thương khi ở xa mục tiêu.",
  "Attack hits deal more damage at longer range."
 ],
 "Longshot I": [
  "Đòn tấn công trúng đích gây thêm sát thương khi ở xa mục tiêu.",
  "Attack hits deal more damage at longer range."
 ],
 "Expanse": [
  "Tăng mạnh vùng tác dụng cho kỹ năng tự dùng nhưng thêm hồi chiêu dài. Không dùng được nếu đã có hồi chiêu.",
  "Greatly widens a self-used skill but adds a long cooldown. Excludes skills already on cooldown."
 ],
 "Second Wind II": [
  "Kỹ năng không tức thời do bạn tự dùng có thêm lượt sử dụng trước khi phải chờ hồi chiêu.",
  "Adds stored uses to non-instant cooldown skills you use yourself."
 ],
 "Second Wind I": [
  "Kỹ năng không tức thời do bạn tự dùng có thêm lượt sử dụng trước khi phải chờ hồi chiêu.",
  "Adds stored uses to non-instant cooldown skills you use yourself."
 ],
 "Ricochet II": [
  "Đạn có cơ hội nảy sang mục tiêu khi va vào địa hình. Bắn gần tường để tận dụng hiệu ứng.",
  "Supports any Skill which creates Projectiles, giving those Projectiles a chance to Chain when impacting terrain."
 ],
 "Ricochet I": [
  "Đạn có cơ hội nảy sang mục tiêu khi va vào địa hình. Bắn gần tường để tận dụng hiệu ứng.",
  "Supports any Skill which creates Projectiles, giving those Projectiles a chance to Chain when impacting terrain."
 ],
 "Slow Potency": [
  "Tăng mức làm chậm mà kỹ năng gây ra.",
  "Supports any Skill, causing Slows it inflicts to be more powerful."
 ],
 "Tecrod's Revenge": [
  "Khi chịu sát thương chí tử, lính có khả năng hồi sinh nhận Soul Eater và tăng tốc đột ngột. Chúng tiếp tục chiến đấu thêm một lúc rồi mới chết.",
  "Supports Skills that create Reviving Minions, causing those Minions to fight on when they are fatally wounded, gaining Soul Eater and a burst of speed then dying after a short delay."
 ],
 "Mark of Siphoning I": [
  "Đánh dấu địch trước, sau đó dùng đòn tấn công đánh trúng mục tiêu để hút năng lượng về cho bạn.",
  "Supports Mark Skills, causing targets they Mark to Leech Mana to you when you Hit them with Attacks."
 ],
 "Retreat I": [
  "Trong 8 giây sau khi bạn đánh trúng và gây sát thương cận chiến, đạn của kỹ năng này gây thêm sát thương. Bản thân kỹ năng này không thể gây sát thương cận chiến.",
  "Supports Skills which create Projectiles. Supported Skills deal more damage with Projectiles if you have struck with a damaging Melee Hit in the last eight seconds, but cannot themselves deal Melee damage."
 ],
 "Retreat II": [
  "Trong 8 giây sau khi bạn đánh trúng và gây sát thương cận chiến, đạn của kỹ năng này gây thêm sát thương. Bản thân kỹ năng này không thể gây sát thương cận chiến.",
  "Supports Skills which create Projectiles. Supported Skills deal more damage with Projectiles if you have struck with a damaging Melee Hit in the last eight seconds, but cannot themselves deal Melee damage."
 ],
 "Sacrificial Offering": [
  "Kỹ năng hiến tế (Offering) tiêu hao một phần máu của bạn để tăng mạnh sát thương và hiệu lực của các hiệu ứng có lợi.",
  "Supports Offering Skills, causing them to Sacrifice a portion of your life, but deal much more damage and grant more powerful Buffs."
 ],
 "Armour Explosion": [
  "Đòn tấn công hoặc tiếng hét đánh trúng sẽ kích hoạt vụ nổ lửa khi phá hoàn toàn giáp của địch.",
  "Supports Attacks and Warcries that Hit, causing them to Trigger a Fiery Explosion when they Fully Break an enemy's Armour."
 ],
 "Vampirism": [
  "Cứ vài giây, đòn đánh trực tiếp (Strike) do bạn tự dùng nhận hiệu ứng Vampiric Boost mạnh. Không áp dụng cho lính.",
  "Supports Strikes you use yourself, providing a powerful Vampiric Boost every few seconds. Cannot Support Skills used by Minions."
 ],
 "Corrosion": [
  "Độc do kỹ năng đánh trúng gây ra cũng phá giáp mục tiêu. Không dùng với kỹ năng tiêu thụ trạng thái giáp bị phá hoàn toàn.",
  "Supports any Skill that Hits, causing Poison it applies to also Break target Armour. Cannot Support Skills that Consume Fully Broken Armour."
 ],
 "Pin": [
  "Sát thương vật lý từ đòn đánh trúng có thể ghim chân địch (Pin). Kỹ năng mất khả năng gây choáng.",
  "Supports any Skill that Hits, allowing its Physical damage to Pin targets but making it unable to Stun."
 ],
 "Frantic Rapid Attacks": [
  "Tăng tốc độ tấn công, đổi lại sát thương mỗi đòn giảm.",
  "Supports Attacks, causing them to Attack faster at the cost of damage."
 ],
 "Dialla's Desire": [
  "Tăng cấp và chất lượng kỹ năng, đồng thời giảm chi phí sử dụng và lượng tài nguyên phải giữ chỗ. Chỉ dùng cho kỹ năng có cấp độ.",
  "Supports any Skill which has levels, increasing the level and Quality, while reducing the cost and Reservation."
 ],
 "Holy Descent": [
  "Khi bạn tự dùng kỹ năng nhảy lên không, điểm tiếp đất sẽ tạo vùng đất thánh (Consecrated Ground).",
  "Supports Skills you use yourself that leap into the air, causing them to create Consecrated Ground when you land."
 ],
 "Wildshards II": [
  "Phép bắn đạn có cơ hội phóng thêm nhiều viên đạn theo vòng tròn.",
  "Supports Projectile Spells. Supported Spells have a chance to fire many additional Projectiles in a circle."
 ],
 "Wildshards I": [
  "Phép bắn đạn có cơ hội phóng thêm nhiều viên đạn theo vòng tròn.",
  "Supports Projectile Spells. Supported Spells have a chance to fire many additional Projectiles in a circle."
 ],
 "Rakiata's Flow": [
  "Khi tính sát thương của đòn đánh trúng, kỹ năng đảo dấu kháng nguyên tố của địch. Ví dụ, 30% kháng được tính thành −30% và ngược lại.",
  "Supports Skills that Hit, causing those Hits to treat target Elemental Resistances as inverted."
 ],
 "Culmination II": [
  "Dùng các đòn cận chiến khác đánh trúng để tích Combo. Khi bạn tự dùng kỹ năng cận chiến này, Combo trở về 0 và càng nhiều điểm trước đó thì sát thương càng cao. Không dùng cho kỹ năng vốn đã tích Combo.",
  "Supports Melee Attack Skills you use yourself that Hit. Supported Skills gain Combo when you successfully Strike targets with other Melee Attacks. Supported Skills reset their Combo on use, dealing more damage the higher Combo you had on use. Cannot Support Skills which already gain Combo."
 ],
 "Culmination I": [
  "Dùng các đòn cận chiến khác đánh trúng để tích Combo. Khi bạn tự dùng kỹ năng cận chiến này, Combo trở về 0 và càng nhiều điểm trước đó thì sát thương càng cao. Không dùng cho kỹ năng vốn đã tích Combo.",
  "Supports Melee Attack Skills you use yourself that Hit. Supported Skills gain Combo when you successfully Strike targets with other Melee Attacks. Supported Skills reset their Combo on use, dealing more damage the higher Combo you had on use. Cannot Support Skills which already gain Combo."
 ],
 "Withering Touch": [
  "Mỗi lần đánh trúng có cơ hội gây hiệu ứng Wither lên mục tiêu.",
  "Supports any Skill that Hits, giving it a chance to Wither targets on Hit."
 ],
 "Reprieve": [
  "Khi bạn tự dùng kỹ năng, các mục tiêu gần đó bị làm chậm trong chốc lát.",
  "Supports Skills you use yourself, causing nearby targets to be briefly Slowed on Skill use."
 ],
 "Beguiling Shades": [
  "Khi bạn sắp bị phát hiện trong lúc ẩn thân, kỹ năng hy sinh bóng (Shade) gần nhất để bạn tiếp tục ẩn mình trong chốc lát. Có thể lặp lại nhiều lần.",
  "Supports Skills which can put you into Stealth, causing them to sacrifice your nearest Shade when you are about to be detected to avoid detection for a short time. This can occur multiple times."
 ],
 "Blindside": [
  "Tăng cả xác suất lẫn sát thương chí mạng khi đánh trúng địch bị mù. Kỹ năng này không thể gây mù nên hãy dùng nguồn khác để gây mù trước.",
  "Supports any Skill that Hits. Supported Skills are more likely to Critically Hit Blinded targets, and deal more damage with Critical Hits against Blinded targets, but cannot themselves inflict Blind."
 ],
 "Short Fuse II": [
  "Kỹ năng có độ trễ trước khi phát nổ sẽ nổ sớm hơn nhiều, đổi lại sát thương giảm.",
  "Supports Skills which Detonate after a delay, massively shortening the time before Detonation at the cost of damage."
 ],
 "Persistent Ground II": [
  "Vùng hiệu ứng trên mặt đất tồn tại lâu hơn nhiều và chỉ biến mất khi hết thời hạn.",
  "Supports Skills which create Ground Surfaces, causing created Surfaces to last much longer and only end when their duration expires."
 ],
 "Eroding Sands": [
  "Đĩa cát (Sand Disk) do kỹ năng tạo ra sẽ phá giáp mỗi khi đánh trúng.",
  "Supports Skills which create Sand Disks, causing those Sand Disks to Break Armour on Hit."
 ],
 "Chain III": [
  "Tăng số lần nảy sang mục tiêu khác cho kỹ năng bắn đạn hoặc kỹ năng có cơ chế nảy (Chain).",
  "Supports Projectile Skills and any other Skills that Chain, causing them to Chain additional times."
 ],
 "Chain II": [
  "Tăng số lần nảy sang mục tiêu khác cho kỹ năng bắn đạn hoặc kỹ năng có cơ chế nảy (Chain).",
  "Supports Projectile Skills and any other Skills that Chain, causing them to Chain additional times."
 ],
 "Chain I": [
  "Tăng số lần nảy sang mục tiêu khác cho kỹ năng bắn đạn hoặc kỹ năng có cơ chế nảy (Chain).",
  "Supports Projectile Skills and any other Skills that Chain, causing them to Chain additional times."
 ],
 "Execute II": [
  "Đòn đánh trúng gây thêm sát thương lên mục tiêu đang ở trạng thái ít máu (Low Life).",
  "Supports any Skill that Hits, causing it to deal more damage against targets on Low Life."
 ],
 "Execute I": [
  "Đòn đánh trúng gây thêm sát thương lên mục tiêu đang ở trạng thái ít máu (Low Life).",
  "Supports any Skill that Hits, causing it to deal more damage against targets on Low Life."
 ],
 "Minion Splash II": [
  "Tăng vùng tác dụng của lính dùng đòn Strike. Đòn đánh của chúng gây sát thương lan sang các mục tiêu xung quanh.",
  "Supports Skills which create Minions which Strike, increasing their Area of Effect and causing those Minions' Strikes to have Melee Splash."
 ],
 "Energy Retention": [
  "Mỗi khi kỹ năng Meta kích hoạt kỹ năng khác, có cơ hội hoàn lại một phần điểm tích lũy (Energy) vừa tiêu hao.",
  "Supports Meta Skills. Supported Skills gain a chance to refund a portion of Energy used when Triggering other Skills."
 ],
 "Crescendo II": [
  "Với chuỗi đòn Strike có đòn kết thúc, bạn có thể dùng đòn cuối hai lần liên tiếp. Các đòn trước đó cũng đánh nhanh hơn.",
  "Supports Strikes that perform a Final Strike at the end of a combination of attacks, allowing you to use the Final Strike twice in succession, and causing Non-Final Strike Attacks to be faster."
 ],
 "Steadfast II": [
  "Trong lúc bạn tự vận kỹ năng, ngưỡng chịu choáng và ngưỡng chịu trạng thái bất lợi đều tăng.",
  "Supports Channelling Skills you use yourself, granting you higher Stun Threshold and Ailment Threshold while Channelling them."
 ],
 "Bhatair's Vengeance": [
  "Khi đòn tấn công hoặc tiếng hét do bạn dùng hoặc kích hoạt đánh trúng và đóng băng địch, bạn cùng đồng minh được truyền sức mạnh băng trong thời gian ngắn.",
  "Supports Attacks and Warcries you use or Trigger yourself that Hit. Freezing a target with Supported Skills infuses you and your allies with Cold for a short time."
 ],
 "Khatal's Rejuvenation": [
  "Nhặt tàn dư (Remnant) do kỹ năng tạo ra để nhận hiệu ứng Khatal’s Rejuvenation.",
  "Supports Skills that generate Remnants. Picking up Remnants from Supported Skills grants Khatal's Rejuvenation."
 ],
 "Mark for Death II": [
  "Đánh dấu mục tiêu trước để tăng hiệu quả phá giáp lên mục tiêu đó trong thời gian dấu ấn còn hiệu lực.",
  "Supports Mark Skills. Armour Break applied to targets affected by Supported Marks is more effective."
 ],
 "Mark for Death I": [
  "Đánh dấu mục tiêu trước để tăng hiệu quả phá giáp lên mục tiêu đó trong thời gian dấu ấn còn hiệu lực.",
  "Supports Mark Skills. Armour Break applied to targets affected by Supported Marks is more effective."
 ],
 "Minion Splash I": [
  "Đòn Strike của lính do kỹ năng tạo ra gây sát thương lan sang các mục tiêu xung quanh.",
  "Supports Skills which create Minions which Strike, causing those Minions' Strikes to have Melee Splash."
 ],
 "Retreat III": [
  "Đạn gây thêm sát thương nếu gần đây bạn đã đánh trúng và gây sát thương cận chiến. Bản thân kỹ năng này không thể gây sát thương cận chiến.",
  "Supports Skills which create Projectiles. Supported Skills deal more damage with Projectiles if you have struck with a damaging Melee Hit Recently, but cannot themselves deal Melee damage."
 ],
 "Supercritical": [
  "Tăng sát thương chí mạng nhưng giảm xác suất chí mạng của kỹ năng đánh trúng.",
  "Supports any Skill that Hits, causing it to deal more damage with Critical Hits but have less Critical Hit chance."
 ],
 "Uul-Netol's Embrace": [
  "Kỹ năng đánh trúng nhận thêm sát thương hỗn mang. Sát thương hỗn mang của kỹ năng cũng phá giáp địch.",
  "Supports Skills that Hit, granting extra Chaos damage and causing Chaos damage to Break Armour."
 ],
 "Excision": [
  "Mỗi đòn tấn công trúng mục tiêu gỡ thêm một cộng dồn xuyên xiên (Impale).",
  "Supports Attacks that Hit, causing them to remove an additional Impale on Hit."
 ],
 "Compressed Duration II": [
  "Rút ngắn thời gian hiệu lực của kỹ năng có thời hạn.",
  "Supports any Skill with a duration, making that duration shorter."
 ],
 "Compressed Duration I": [
  "Rút ngắn thời gian hiệu lực của kỹ năng có thời hạn.",
  "Supports any Skill with a duration, making that duration shorter."
 ],
 "Rigwald's Ferocity": [
  "Tùy bộ vũ khí đang dùng, đòn tấn công sẽ tăng tốc nhưng giảm sát thương hoặc tăng sát thương nhưng giảm tốc. Không áp dụng cho lính.",
  "Supports Attacks, granting them Attack speed at the cost of damage or damage at the cost of Attack speed depending on the Weapon Set they are used in. Cannot Support Skills used by Minions."
 ],
 "Projectile Acceleration": [
  "Tăng tốc độ bay của đạn do kỹ năng phóng ra.",
  "Supports Projectile Skills, making those Projectiles travel faster."
 ],
 "Heavy Projectiles I": [
  "Đạn bay chậm hơn nhưng gây nhiều sát thương hơn.",
  "Supports Projectile Skills, making those Projectiles travel more slowly but deal more damage."
 ],
 "Bleed I": [
  "Đòn đánh trúng có cơ hội khiến mục tiêu chảy máu.",
  "Supports any Skill that Hits, giving it a chance to inflict Bleeding."
 ],
 "Charge Inhibitor": [
  "Khi bạn có điểm tích lũy (Charge), kỹ năng do bạn dùng hoặc kích hoạt gây thêm sát thương và không thể tiêu điểm. Không dùng với kỹ năng bắt buộc phải có điểm để thi triển.",
  "Supports any Skill you use or Trigger yourself, causing it to deal more Damage if you have a Charge but prevents it from consuming Charges. Cannot Support Skills which require Charges to be used."
 ],
 "Oisin's Oath": [
  "Hút năng lượng dựa trên sát thương nguyên tố của đòn đánh trúng thay cho sát thương vật lý.",
  "Supports any Skill that Hits, causing it to Leech Mana based on Elemental damage instead of Physical damage."
 ],
 "Blind II": [
  "Đòn đánh trúng gây mù với hiệu lực cao hơn.",
  "Supports any skill that Hits enemies, causing them to Blind on Hit with increased effect."
 ],
 "Inexorable Critical II": [
  "Kỹ năng do bạn tự dùng tích dần xác suất chí mạng theo thời gian, nhưng phần sát thương cộng thêm khi chí mạng cũng giảm dần.",
  "Supports any skill you use yourself that Hits enemies, causing it to accumulate Critical Hit chance over time, but also reduce your Critical Damage Bonus."
 ],
 "Overcharge": [
  "Tăng hiệu lực của sốc do kỹ năng gây ra. Bạn cũng bị phản lại hiệu ứng sốc đó.",
  "Supports any skill that Hits enemies, making its Shocks more effective but reflecting them back to you as well."
 ],
 "Morrigan's Insight": [
  "Đánh trúng địch đang đóng băng để tiêu thụ trạng thái này, gây thêm 50% sát thương và kích hoạt Nature’s Exchange. Dùng kỹ năng khác để tích đóng băng. Không gắn vào kỹ năng vốn đã tiêu thụ đóng băng.",
  "Consume Freeze on hit for 50% more damage and trigger Nature’s Exchange. Use another skill to build Freeze. Excludes skills that already consume Freeze."
 ],
 "Blind I": [
  "Đòn đánh trúng khiến mục tiêu bị mù.",
  "Supports any skill that Hits enemies, causing them to Blind on Hit."
 ],
 "Fire Penetration II": [
  "Đòn đánh trúng bỏ qua kháng lửa của mục tiêu.",
  "Supports any skill that Hits enemies, making those Hits ignore enemy Fire resistance."
 ],
 "Cold Penetration": [
  "Đòn đánh trúng xuyên một phần kháng lạnh của mục tiêu.",
  "Supports any skill that Hits enemies, making those Hits Penetrate enemy Cold resistance."
 ],
 "Ambush": [
  "Tăng xác suất chí mạng khi đánh trúng mục tiêu còn đầy máu. Tận dụng ở đòn mở đầu.",
  "Supports any skill that Hits enemies, making it more likely to Critically Hit enemies on full life."
 ],
 "Font Of Rage": [
  "Cột vật tổ tạo vùng Font of Rage, giúp đồng minh đứng bên trong nhận Nộ.",
  "Totems create a Font of Rage that grants Rage to allies standing inside it."
 ],
 "Hypothermia": [
  "Sau một khoảng trễ, lời nguyền làm giảm kháng lạnh của các mục tiêu trong vùng. Dùng trước khi gây sát thương lạnh.",
  "After a delay, curse enemies in the area to reduce Cold Resistance. Apply before dealing cold damage."
 ],
 "Inexorable Critical I": [
  "Kỹ năng đánh trúng do bạn tự dùng tích dần xác suất chí mạng theo thời gian.",
  "Supports any skill you use yourself that Hits enemies, causing it to accumulate Critical Hit chance over time."
 ],
 "Lightning Penetration": [
  "Đòn đánh trúng xuyên một phần kháng sét của mục tiêu.",
  "Supports any skill that Hits enemies, making those Hits Penetrate enemy Lightning resistance."
 ],
 "Rupture": [
  "Đánh trúng mục tiêu đang bị choáng nặng để làm trầm trọng thêm tình trạng chảy máu.",
  "Supports skills that Hit Enemies. Supported skills Aggravate Bleeding on Hitting Heavily Stunned Enemies."
 ],
 "Uhtred's Omen": [
  "Tăng nhiều cấp cho kỹ năng có cấp độ khi chỉ có đúng một ngọc hỗ trợ khác cùng gắn vào kỹ năng. Tổng cộng cần hai ngọc, kể cả Uhtred’s Omen.",
  "Supports Skills which have levels, granting them many additional levels as long as exactly one other Support Gem is Supporting the Skill."
 ],
 "Master's Will": [
  "Giúp lính hồi chiêu các kỹ năng nhận lệnh (Command) nhanh hơn nhiều, để bạn có thể ra lệnh thường xuyên hơn.",
  "Supports Minion Skills. Supported Minions have significantly increased Cooldown Recovery Rate with Command Skills."
 ],
 "Astral Projection": [
  "Chuyển tâm của kỹ năng Nova đến vị trí bạn nhắm. Bạn có thể đặt vùng tác dụng ngay giữa nhóm địch từ xa.",
  "Supports Nova Skills, causing those Skills to be centred on the target location instead of your location."
 ],
 "Remnant Resonance": [
  "Tàn dư (Remnant) do kỹ năng tạo ra có hiệu lực mạnh hơn nhưng tác dụng đến chậm hơn.",
  "Supports Skills which create Remnants, making those Remnants more powerful but delaying their effect."
 ],
 "Remnant Potency III": [
  "Tàn dư (Remnant) do kỹ năng tạo ra có hiệu lực mạnh hơn nhưng tác dụng đến chậm hơn.",
  "Supports Skills which create Remnants, making those Remnants more powerful but delaying their effect."
 ],
 "Lunar Bombardment": [
  "Khi kỹ năng tạo điểm Frenzy, bạn nhận hiệu ứng giúp những đòn tấn công tiếp theo kích hoạt tia trăng (Moonbeam).",
  "Supports Skills which generate Charges. Generating a Frenzy Charge with Supported Skills provides a Buff that causes your next Attacks to Trigger Moonbeams."
 ],
 "Cool Headed": [
  "Khi hiệu ứng duy trì đang bật, trạng thái thiêu đốt (Ignite) trên bạn kết thúc sớm hơn.",
  "Supports Persistent Buff Skills, causing Ignite applied to you to last for a shorter duration while the Supported Skill is active."
 ],
 "Ailith's Chimes": [
  "Mỗi khi dùng kỹ năng để tiêu điểm Combo, bạn nhận một điểm Power.",
  "Supports Skills which can expend Combo. On expending Combo with Supported Skills, you gain a Power Charge"
 ],
 "Vilenta's Propulsion": [
  "Với phép bắn đạn, các chỉ số tăng hoặc giảm tốc độ thi triển cũng áp dụng cho tốc độ bay của đạn.",
  "Supports Spells that fire Projectiles, causing increases and reductions to cast speed to also apply to Projectile speed."
 ],
 "Frost Nexus": [
  "Đòn đánh trúng tạo các vùng đất lạnh quanh mục tiêu bị đóng băng. Hãy đóng băng địch trước để tạo vùng làm chậm.",
  "Supports any Skill that Hits, causing it to create patches of Chilled Ground around Frozen targets."
 ],
 "Crescendo I": [
  "Với chuỗi đòn Strike có đòn kết thúc, bạn có thể thực hiện đòn cuối hai lần liên tiếp.",
  "Supports Strikes that perform a Final Strike at the end of a combination of attacks, allowing you to use the Final Strike twice in succession."
 ],
 "Resilient Shades II": [
  "Tăng kháng nguyên tố và máu tối đa cho các bóng (Shade) do kỹ năng tạo ra.",
  "Supports Skills which create Shades, bolstering the Elemental Resistances and maximum life of the Shades created."
 ],
 "Atalui's Bloodletting": [
  "Chuyển một phần chi phí năng lượng sang máu. Kỹ năng nhận thêm sát thương vật lý dựa trên một phần máu phải trả. Không dùng cho kỹ năng giữ chỗ Spirit.",
  "Supports any Skill, turning a portion of its Mana cost into a Life cost. Supported Skills also Gain a portion of their Life cost as extra Physical damage. Cannot Support Skills which reserve Spirit."
 ],
 "Ancestral Crescendo": [
  "Đòn cuối trong chuỗi Strike nhận cường hóa tổ tiên (Ancestral Boost).",
  "Supports Strikes that perform a Final Strike at the end of a combination of attacks, causing the Final Strike to be Ancestrally Boosted."
 ],
 "Kurgal's Leash": [
  "Khi bạn ra lệnh cho lính, cả bạn và lính nhận lệnh đều được hưởng Unholy Might.",
  "Supports Commandable Minions, causing you and the Supported Minion to gain Unholy Might when you Command them."
 ],
 "Thrill of the Kill I": [
  "Dùng kỹ năng tự thi triển để kết liễu (Cull) địch đang bị sốc hoặc điện giật. Bạn nhận thêm sát thương sét trong thời gian ngắn.",
  "Supports any Skill you use yourself that Hits. Culling a Shocked or Electrocuted target with Supported Skills grants you Lightning damage for a short time."
 ],
 "Fortress I": [
  "Tường được dựng thành vòng tròn thay vì đường thẳng. Đổi lại, sát thương trực tiếp của tường giảm.",
  "Supports Skills that create walls in a line, causing them to be created in a circle instead but deal less Hit damage."
 ],
 "Hex Bloom": [
  "Khi mục tiêu bị nguyền rủa chết, lời nguyền lan sang địch xung quanh. Ưu tiên nguyền rủa nhóm quái đứng sát nhau.",
  "Supports Curses, spreading their effects when a Cursed target dies."
 ],
 "Heavy Projectiles II": [
  "Đạn bay chậm hơn nhưng gây nhiều sát thương hơn.",
  "Supports Projectile Skills, making those Projectiles travel more slowly but deal more damage."
 ],
 "Urgent Totems III": [
  "Đặt cột vật tổ nhanh hơn nhiều. Cột được tạo ra cũng tấn công và thi triển phép nhanh hơn.",
  "Supports Skills which create Totems, causing those Skills to place Totems much more quickly. Totems created by Supported Skills have increased Attack and Cast Speed."
 ],
 "Thrill of the Kill II": [
  "Dùng kỹ năng tự thi triển để kết liễu (Cull) địch đang bị sốc hoặc điện giật. Bạn tạm thời được tăng sát thương sét và xác suất gây sốc.",
  "Supports any Skill you use yourself that Hits. Culling a Shocked or Electrocuted target with Supported Skills grants you Lightning damage and increased chance to Shock for a short time."
 ],
 "Herbalism I": [
  "Khi hiệu ứng duy trì đang bật, bình hồi máu phục hồi cho bạn nhiều máu hơn.",
  "Supports Persistent Buff Skills, causing you to gain increased Life recovery from Flasks while the Skill is active."
 ],
 "Herbalism II": [
  "Khi hiệu ứng duy trì đang bật, bình hồi máu phục hồi cho bạn nhiều máu hơn.",
  "Supports Persistent Buff Skills, causing you to gain increased Life recovery from Flasks while the Skill is active."
 ],
 "Ballistics": [
  "Đạn bay nhanh hơn. Các chỉ số tăng hoặc giảm tốc độ đạn cũng áp dụng cho sát thương.",
  "Supports Projectile Skills, making those Projectiles travel faster, and causing increases and reductions to Projectile speed to also apply to damage."
 ],
 "Durability II": [
  "Vật thể vốn bị phá hủy sau một số lần trúng đòn nay chịu được thêm nhiều đòn. Không dùng cho kỹ năng của lính.",
  "Supports Skills which create objects that are destroyed after a set number of Hits, allowing for them to last for additional Hits. Cannot Support Skills used by Minions."
 ],
 "Durability I": [
  "Vật thể vốn bị phá hủy sau một số lần trúng đòn nay chịu được thêm nhiều đòn. Không dùng cho kỹ năng của lính.",
  "Supports Skills which create objects that are destroyed after a set number of Hits, allowing for them to last for additional Hits. Cannot Support Skills used by Minions."
 ],
 "Steadfast I": [
  "Tăng ngưỡng chịu choáng trong lúc bạn tự vận kỹ năng, giúp giảm nguy cơ bị ngắt giữa chừng.",
  "Supports Channelling Skills you use yourself, granting you higher Stun Threshold while Channelling them."
 ],
 "Pierce I": [
  "Đạn xuyên qua một mục tiêu nhưng gây ít sát thương hơn sau khi xuyên. Đặt mục tiêu quan trọng ở đầu đường bắn.",
  "Supports Projectile Skills, making their Projectiles Pierce a target but deal less damage after doing so."
 ],
 "Shifting Rapid Casting": [
  "Mỗi phép khác nhau bạn đã dùng trong 8 giây qua giúp phép này thi triển nhanh hơn. Hãy luân phiên nhiều phép.",
  "Supports Spells, causing them to cast faster for each different Spell you've cast in the last eight seconds."
 ],
 "Acrimony": [
  "Tăng sát thương theo thời gian không đến từ trạng thái bất lợi, đồng thời giảm tốc độ hồi máu của mục tiêu chịu sát thương đó. Không dùng cho kỹ năng của lính.",
  "Supports Skills which deal damage. Non-Ailment damage over time from Supported Skills deals more damage and cause targets to have reduced Life regeneration rate. Cannot Support Skills used by Minions."
 ],
 "Accelerated Growth": [
  "Khi thực vật phát triển vượt mức (Overgrow), kỹ năng kích hoạt một bông hoa nở rồi phát nổ.",
  "Supports Plant Skills, causing them to Trigger an explosive blooming flower when they Overgrow."
 ],
 "Uhtred's Augury": [
  "Tăng nhiều cấp cho kỹ năng có cấp độ khi có đúng hai ngọc hỗ trợ khác cùng gắn vào kỹ năng. Tổng cộng cần ba ngọc, kể cả Uhtred’s Augury.",
  "Supports Skills which have levels, granting them many additional levels as long as exactly two other Support Gems are Supporting the Skill."
 ],
 "Decaying Hex": [
  "Khi nguyền rủa, kích hoạt Profane Decay trên từng mục tiêu. Hiệu ứng bất lợi này không trực tiếp gây sát thương mà áp dụng trạng thái Decay.",
  "Supports Curse Skills. Supported Skills Trigger Profane Decay on each target they curse to inflict a non-damaging Debuff that inflicts Decay."
 ],
 "Hit and Run": [
  "Bạn phải di chuyển đủ xa trước mỗi lần tự dùng đòn tấn công này. Đổi lại, tốc độ sử dụng tăng mạnh. Không dùng với kỹ năng có hồi chiêu hoặc đã có điều kiện sử dụng.",
  "Supports Attack Skills you use yourself. Supported Skills can only be used after you have moved a certain distance, but have massively increased Skill Speed. Cannot Support Skills which have a Cooldown or an existing Usage Condition."
 ],
 "Volt": [
  "Di chuyển để tích Voltaic Charge đến giới hạn. Khi bạn tự dùng đòn bắn, kỹ năng tiêu số điểm đã tích để nhận thêm sát thương sét.",
  "Supports Projectile Attack Skills you use yourself that Hit. Supported Skills gain Voltaic Charge as you move, up to a maximum. When used, Supported Skills expend that Charge to gain extra Lightning damage."
 ],
 "Life Drain": [
  "Bạn hồi máu khi đòn đánh trúng kết liễu (Cull) mục tiêu.",
  "Supports any Skill that Hits, causing you to recover Life when it Culls a target."
 ],
 "Haemocrystals": [
  "Gây chảy máu bằng nguồn khác trước. Đòn tấn công bạn tự dùng không thể gây chảy máu nhưng khi đánh trúng địch đang chảy máu sẽ kích hoạt Haemocrystals, phóng các mảnh chứa máu phát nổ.",
  "Supports Attacks you use yourself that Hit. Supported Skills cannot inflict Bleeding and Trigger Haemocrystals on Hitting a Bleeding target, to launch explosive blood-filled Fragments."
 ],
 "Bleed III": [
  "Đòn đánh trúng gây chảy máu cho mục tiêu.",
  "Supports any Skill that Hits, causing it to inflict Bleeding."
 ],
 "Amanamu's Tithe": [
  "Khi đòn đánh trúng kết liễu (Cull) mục tiêu, bạn nhận một thuộc tính của quái vật Abyss.",
  "Supports any Skill that Hits, granting an Abyssal Monster Modifier when it Culls a target."
 ],
 "Lightning Exposure": [
  "Khi đòn đánh trúng gây sốc, nó cũng gây phơi nhiễm sét (Lightning Exposure) lên mục tiêu.",
  "Supports any Skill that Hits, causing it to inflict Exposure when it inflicts Shock."
 ],
 "Atziri's Communion": [
  "Kỹ năng duy trì giữ chỗ một phần máu thay cho Spirit. Kiểm tra lượng máu còn dùng được sau khi bật. Không dùng với kỹ năng tạo lính.",
  "Supports Persistent Skills, making them Reserve Life instead of Spirit. Cannot Support Skills which create Minions."
 ],
 "Direstrike II": [
  "Khi hiệu ứng duy trì đang bật và bạn ở trạng thái ít máu (Low Life), sát thương đòn tấn công của bạn tăng.",
  "Supports Persistent Buff Skills, causing you to deal increased Attack damage while on Low Life while the Supported Skill is active."
 ],
 "Direstrike I": [
  "Khi hiệu ứng duy trì đang bật và bạn ở trạng thái ít máu (Low Life), sát thương đòn tấn công của bạn tăng.",
  "Supports Persistent Buff Skills, causing you to deal increased Attack damage while on Low Life while the Supported Skill is active."
 ],
 "Arakaali's Lust": [
  "Mục tiêu càng có nhiều cộng dồn độc, kỹ năng đánh trúng càng gây nhiều sát thương. Tích độc trước khi tung đòn mạnh.",
  "Supports any Skill that Hits, causing it to deal more damage the more Poisons are on the target."
 ],
 "Doedre's Undoing": [
  "Tạo vùng nguyền rủa và triệu hồi cóc phù thủy (Witchtoad). Chúng nhảy vào địch ở gần, ưu tiên truy đuổi mục tiêu bị nguyền rủa. Khi đáp trúng địch, chúng nổ và kích hoạt Dark Consequences.",
  "Supports Curse Skills. Supported Skills create an area which Curses targets within it, and spawns Witchtoads in that area. Witchtoads leap at targets that get close, and seek out Cursed targets with higher aggression. Witchtoads violently explode when they land on a target, Triggering Dark Consequences."
 ],
 "Urgent Totems II": [
  "Rút ngắn đáng kể thời gian đặt cột vật tổ (Totem).",
  "Supports Skills which create Totems, causing those Skills to place Totems much more quickly."
 ],
 "Urgent Totems I": [
  "Rút ngắn đáng kể thời gian đặt cột vật tổ (Totem).",
  "Supports Skills which create Totems, causing those Skills to place Totems much more quickly."
 ],
 "Rearm II": [
  "Bẫy nguy hiểm (Hazard) do kỹ năng tạo ra có cơ hội tự kích hoạt lại trạng thái sẵn sàng sau một khoảng ngắn kể từ khi phát động.",
  "Supports Skills which create Hazards. Hazards created by Supported Skills have a chance to be rearmed a short duration after triggering."
 ],
 "Rearm I": [
  "Bẫy nguy hiểm (Hazard) do kỹ năng tạo ra có cơ hội tự kích hoạt lại trạng thái sẵn sàng sau một khoảng ngắn kể từ khi phát động.",
  "Supports Skills which create Hazards. Hazards created by Supported Skills have a chance to be rearmed a short duration after triggering."
 ],
 "Elemental Confluence": [
  "Tăng sát thương nguyên tố của đòn tấn công và tăng thêm sát thương theo số trạng thái nguyên tố trên địch. Đòn này không tự gây được các trạng thái đó, hãy áp dụng chúng bằng nguồn khác trước.",
  "Supports Attacks that Hit, causing them to deal more Elemental damage and to deal more damage for each Elemental Ailment on targets they Hit. Supported Skills cannot themselves inflict Elemental Ailments."
 ],
 "Pin II": [
  "Sát thương vật lý có thể ghim chân nhưng không gây choáng. Tăng xác suất chí mạng khi đánh mục tiêu đang bị bất động.",
  "Supports any Skill that Hits, allowing its Physical damage to Pin targets but making it unable to Stun, as well as granting Critical Hit Chance against Immobilised targets."
 ],
 "Crater": [
  "Khi bạn tự dùng đòn cận chiến nhảy lên không, kỹ năng kích hoạt Crater tại điểm tiếp đất.",
  "Supports Melee Attacks you use yourself that leap into the air, causing them to Trigger Crater when you land."
 ],
 "Brambleslam": [
  "Đòn nện (Slam) kích hoạt bụi gai Hazardous Brambles gây sát thương và làm què (Maim) mục tiêu. Không dùng với kỹ năng của lính hoặc cột vật tổ.",
  "Supports Slams, making them Trigger Hazardous Brambles which damage and Maim targets. Cannot Support Skills used by Minions or Totems."
 ],
 "Deadly Herald": [
  "Tăng sát thương do chính kỹ năng Herald gây ra.",
  "Supports Herald Skills, causing them to deal more damage."
 ]
}
