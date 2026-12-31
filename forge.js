(()=>{
const root=document.querySelector('#forge'), $=s=>root.querySelector(s)
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('đ','d')
const link=(path,label)=>'<a target="_blank" rel="noreferrer" href="https://poe2db.tw/us/'+esc(path)+'">'+esc(label)+' ↗</a>'
const orb={
'Chaos Orb':'Rare · Xóa một dòng ngẫu nhiên rồi thêm dòng mới. Có thể mất dòng tốt ngay cả khi đồ đã đủ 6 dòng.',
'Orb of Alchemy':'Normal hoặc Magic → Rare với 4 dòng ngẫu nhiên. Dùng khi cần tạo nhanh đồ hiếm.',
'Orb of Chance':'Normal → Unique hoặc phá hủy phôi. Kiểm tra phôi có Unique phù hợp trước.',
'Orb of Transmutation':'Normal → Magic với một dòng ngẫu nhiên. Kiểm tra dòng đầu trước khi đập tiếp.',
'Exalted Orb':'Rare · Thêm một dòng ngẫu nhiên khi còn chỗ. Kiểm tra còn tiền tố hay hậu tố.',
'Regal Orb':'Magic → Rare và thêm một dòng ngẫu nhiên. Dùng để giữ các dòng đã có.',
'Orb of Augmentation':'Magic · Thêm dòng ngẫu nhiên vào chỗ trống. Nếu đã có tiền tố thì dòng mới là hậu tố và ngược lại.',
"Artificer's Orb":'Mở thêm lỗ Augment trên vũ khí võ thuật, Wand, Staff hoặc giáp đủ điều kiện. Không mở lỗ Support.',
'Divine Orb':'Đổi ngẫu nhiên trị số của các dòng có khoảng biến thiên. Có thể giảm số đẹp, không đổi loại dòng hoặc nâng bậc.',
'Vaal Orb':'Biến đổi khó đoán và làm đồ Corrupted. Hoàn tất craft thường trước vì đồ sẽ bị hạn chế chỉnh sửa.',
"Architect's Orb":'Dùng trên trang bị hoặc Jewel đã Corrupted. Có thể biến đổi hoặc phá hủy món đồ.',
'Vaal Cultivation Orb':'Thay tối đa 2 dòng trên Corrupted Vaal Unique. Với Unique khác, đổi thành Corrupted Unique cùng lớp đồ.',
'Orb of Extraction':'Phá hủy trang bị để lấy lại Augment không có Socket-Bound. Viên bị khóa sẽ mất.',
'Orb of Annulment':'Xóa một dòng ngẫu nhiên để mở chỗ. Không chọn được dòng xấu khi dùng đơn lẻ.',
'Fracturing Orb':'Khóa một dòng ngẫu nhiên trên Rare có ít nhất 4 dòng có thể khóa. Có thể khóa nhầm dòng.'}
function tip(n){
 if(n.includes('Jeweller'))return 'Đặt số lỗ Support trên Skill Gem thành '+({Lesser:3,Greater:4,Perfect:5}[n.split(' ')[0]])+'. Có thể dùng cho kỹ năng do trang bị hợp lệ cấp.'
 if(n.includes('Sacrifice'))return 'Nâng Corruption Enchantment trên '+({Yaomac:'vũ khí hoặc bao tên',Kopec:'giáp',Kamasa:'dây chuyền, nhẫn hoặc thắt lưng',Yugul:'Jewel'}[n.split("'")[0]])+' Rare và xóa một dòng ngẫu nhiên.'
 if(n.includes('Reliquary Key'))return 'Dùng ở Map Device để vào The Reliquary Vault cấp 65. Kiểm tra đúng biến thể chìa trước khi dùng.'
 if(n.endsWith(' Fate'))return 'Mang đủ Cowardly, Deadly và Victorious Fate đến cửa cuối Trial of Chaos để thách đấu Trialmaster.'
 if(n.includes('Crisis Fragment'))return 'Bộ Ancient, Faded và Weathered dùng tại Burning Monolith để mở trận Arbiter of Ash. Kiểm tra yêu cầu của Atlas trong league.'
 if(n.includes('Signet'))return 'Ấn nhiệm vụ của Sevira thuộc bộ First, Second, Third. Kiểm tra bước nhiệm vụ trong game. Chưa xác nhận cách dùng riêng của từng ấn.'
 return orb[n.replace(/^(Greater|Perfect) /,'')]||({
 'Shattered Triskelion':'Dùng Runeforging để tạo The Triskelion Reforged.',
 'Breach Splinter':'Gom 300 mảnh để tạo Revelatory Wombgift.',
 'Simulacrum Splinter':'Gom 300 mảnh để tạo Simulacrum.',
 'Runic Splinter':'Vật phẩm cũ, hiện không dùng được.','Petition Splinter':'Vật phẩm cũ, hiện không dùng được.',
 'Head of the King':'Mang bằng chứng chiến thắng đến Aoife tại Caer Tarth.',
 'Breachlord Sac':'Đưa cho Dreamer tại Monastery of the Keepers.',
 'An Audience with the King':'Dùng để hiện Crux of Nothingness trên Atlas.',
 "Kulemak's Invitation":'Vé gặp Kulemak tại Well of Souls.',
 "Raven's Reflection":'Mang tới gương trong Withered Willow.',
 'The Triskelion Reforged':'Gặp Makoru ở Ruins of Kingsmarch để tới Fallen Star và dùng vật phẩm.',
 'Idol of Estazunti':'Mở Sealed Vault trên Atlas.',
 'Call of the Shadows':'Gắn 5 mảnh lên hình nhân ở Caer Tarth để thực hiện Rite of the Nameless.',
 'Origin Spark':'Ghép với Origin Cradle trong Tower of Origins để tạo Origin Core.',
 'Origin Cradle':'Ghép với Origin Spark trong Tower of Origins để tạo Origin Core.',
 'Origin Core':'Mang lên đỉnh Tower of Origins.',
 Simulacrum:'Thêm thử thách Simulacrum vào bản đồ.',
 'Sacred Bloom':'Thêm Viridian Wildwood vào bản đồ và các bản đồ nối với nó.'
 })[n]
}
const guide=[
['01 · Lấy ngọc đã ép','Muốn giữ món đồ? Đừng dùng Orb of Extraction. Nếu chỉ muốn đổi hiệu ứng, đặt viên mới vào lỗ cũ khi game cho phép và đọc xác nhận. Viên cũ sẽ mất khi ghi đè.','Muốn cứu viên? Kiểm tra từng Rune, Soul Core hoặc Augment. Viên ghi Socket-Bound không được trả lại. Chuột phải Orb of Extraction rồi chọn trang bị khi đã chấp nhận phá hủy món đó.'],
['02 · Phân biệt các loại lỗ','Artificer’s Orb thêm lỗ trên trang bị hợp lệ. Hiệu ứng Rune phụ thuộc vị trí gắn. Ví dụ Desert Rune cho sát thương lửa trên cung và kháng lửa trên giáp.','Support Gem nằm trong bảng kỹ năng. Kéo viên hỗ trợ ra túi để thay. Jeweller’s Orb chỉnh số lỗ hỗ trợ. Jewel trên cây passive là một hệ riêng.'],
['03 · Đọc phôi trước khi đập','Giữ Alt xem cấp vật phẩm (ilvl), bậc và nhóm dòng. Dòng có sẵn trên phôi (implicit) khác dòng thêm vào (explicit). Magic thường có 1 tiền tố và 1 hậu tố. Rare thường tối đa 3 mỗi loại.','Chọn loại đồ trong tab Chỉ số, nhập ilvl rồi tìm mục tiêu. Hai dòng thường cùng nhóm không thể cùng xuất hiện. Trọng số lớn hơn nghĩa là dễ ra hơn khi các điều kiện khác giống nhau.'],
['04 · Từ phôi trắng lên Rare','Chuột phải Orb rồi chọn món phù hợp. Dùng Transmutation lên Normal, Augmentation nếu Magic còn trống, sau đó Regal hoặc Essence phù hợp. Dùng Exalted khi Rare còn chỗ và đáng đầu tư.','Muốn làm nhanh có thể dùng Alchemy. Greater và Perfect đặt sàn cấp dòng mới, không đảm bảo đúng loại. Chaos thay dòng, Annulment xóa dòng. Cả hai đều có thể làm mất dòng cần giữ.'],
['05 · Nhẫn và thắt lưng','Ví dụ cần máu và kháng lửa. Tìm Magic có hậu tố Fire Resistance và còn tiền tố. Kiểm tra Essence of the Body đúng loại đồ rồi nâng lên Rare để thêm máu.','Kiểm tra trị số riêng cho nhẫn và thắt lưng. Perfect Essence có thể xóa một dòng trên Rare. Catalyst phù hợp tăng chất lượng theo nhóm chỉ số trên trang sức hợp lệ.'],
['06 · Vũ khí và giáp thân','Cung vật lý có thể bắt đầu từ tốc độ đánh rồi dùng Essence of Abrasion phù hợp để thêm sát thương vật lý. Với Wand phép, tra Spell Damage và cấp kỹ năng theo nguyên tố.','Chọn đúng giáp STR, DEX, INT hoặc lai trước khi tra Armour, Evasion và Energy Shield. Giữ hậu tố cho kháng. Hoàn tất chất lượng, lỗ và các dòng cần thiết trước khi cân nhắc Vaal.']]
const kinds={normal:'Dòng ngẫu nhiên',essence:'Essence',perfect_essence:'Perfect Essence',Rune:'Rune',UniqueRune:'Rune đặc biệt',SoulCore:'Soul Core',Idol:'Idol',bonded:'Bonded',corrupted:'Corruption',corruption_upgrade:'Nâng Corruption',desecrated:'Desecrated',bloodmark:'Bloodmark',breach_minion:'Breach Minion',breach_caster:'Breach Caster',breach_otherworldly:'Breach Otherworldly',destruction:'Destruction',soul:'Soul',AbyssalEye:'Abyssal Eye'}
const names={Rings:'Nhẫn',Belts:'Thắt lưng',Bows:'Cung',Crossbows:'Nỏ',Wands:'Đũa phép',Staves:'Trượng',Quarterstaves:'Côn',Spears:'Giáo',Sceptres:'Quyền trượng',Daggers:'Dao găm',Claws:'Vuốt',Flails:'Chùy xích',Talismans:'Bùa thú',Traps:'Bẫy'}
function label(k){return k.startsWith('Body_')?'Giáp thân · '+k.slice(13).replaceAll('_','/').toUpperCase():(names[k]||({Axes:'Rìu',Maces:'Chùy',Swords:'Kiếm'}[k.split('_')[2]]+(k.startsWith('One')?' một tay':' hai tay')))+' · '+k.replaceAll('_',' ')}
let data,tab,limit=36
const options=o=>Object.entries(o).map(([k,v])=>'<option value="'+esc(k)+'">'+esc(v)+'</option>').join('')
const loot=[
 ['Nhóm một · Ưu tiên nhặt',207,[
 ['rings','Nhẫn','Chỉ có mana, chính xác, hồi máu khi hạ quái hoặc kháng thấp.','Máu và 1–2 dòng kháng hữu ích.','Sát thương vật lý và nguyên tố cộng thêm cho đòn đánh ở mức cao, kèm máu và kháng.'],
 ['Amulets','Dây chuyền','Thuộc tính rời rạc, hồi máu hoặc độ hiếm thấp.','Máu, kháng và Spirit.','+3 cấp kỹ năng phép, cận chiến hoặc triệu hồi, kèm chí mạng hay sát thương chí mạng phù hợp build.'],
 ['One_Hand_Maces','Vũ khí đánh','Hút máu, sức mạnh và giảm yêu cầu thuộc tính nhưng thiếu sát thương.','Hai dòng sát thương kết hợp với tốc độ đánh.','% sát thương vật lý cao trên phôi phù hợp, thêm vật lý phẳng, tốc đánh và chí mạng. Kiểm tra mốc ilvl 82.'],
 ['Wands','Wand / Staff','Thiếu cấp kỹ năng và các dòng tăng sát thương phù hợp.','+3 cấp cho mọi kỹ năng phép.','+4 cấp phép cùng hệ, tốc độ thi triển và sát thương phép cao.'],
 ['Jewels','Jewel','Các dòng phục vụ những build khác nhau.','Hai dòng cùng hỗ trợ một lối chơi.','Ba dòng trở lên cùng tăng sức mạnh cho một build được ưa chuộng.']]],
 ['Nhóm hai · Tìm dòng chủ lực',492,[
 ['Boots','Giày','Chạy chậm, phòng thủ thấp và ít kháng.','Tốc chạy tốt kèm máu hoặc kháng. Thấy 35% thì nên tra giá ngay.','35% Movement Speed (ilvl 82) cùng phòng thủ cao, máu và nhiều kháng.'],
 ['Gloves','Găng tay','Sát thương thấp, thiếu tốc đánh và các dòng phòng thủ.','Tốc độ đánh hoặc sát thương cộng thêm cao, có kháng hữu ích.','14–16% Attack Speed (ilvl 60) đi cùng sát thương vật lý cộng thêm cao (ilvl 75), máu và kháng.']]],
 ['Nhóm ba · Cần nhiều dòng tốt',538,[
 ['Helmets','Mũ','Chỉ số phòng thủ thấp, máu và kháng ít.','Phôi phù hợp, máu và kháng khá.','Ví dụ mũ Armour có 160–179 máu, 92–100% tăng giáp (ilvl 65) và 41–45% kháng nguyên tố (ilvl 82).'],
 ['Body_Armours','Áo giáp','Phôi yếu, thiếu phòng thủ và các dòng hỗ trợ build.','Phòng thủ cao kèm máu, kháng hoặc Spirit.','Ví dụ áo Armour có 225–250 máu (ilvl 80), 57–61 Spirit (ilvl 78), tăng giáp và kháng cao.'],
 ['Belts','Thắt lưng','Chỉ có chỉ số bình hoặc vài dòng thấp.','Máu cao và nhiều kháng. Thường dễ bán hơn vào đầu mùa.','160–179 máu (ilvl 65), kháng 41–45% (ilvl 82), tăng tốc hồi máu từ bình 35–40% (ilvl 75). Kiểm tra nhu cầu hiện tại.']]]
]
function compare(){
 const levels=['Rác','Có tiền','Đắt'],video=t=>'https://www.youtube.com/watch?v=TuNcRKc5zPk&t='+t+'s'
 $('#fbody').innerHTML='<p><b>Định giá nhanh đồ Rare</b> · Xem phôi → đếm dòng hữu ích → kiểm tra cùng build → đối chiếu <a href="https://www.pathofexile.com/trade2" target="_blank" rel="noreferrer">chợ POE2 ↗</a>.</p><p class="fsub">Mức giá minh họa theo video POE2 1.0. Giá thay đổi theo mùa và build. Đừng bán vội phôi hiếm hoặc đồ có dòng đặc biệt. ilvl là cấp vật phẩm, không phải cấp nhân vật.</p>'+loot.map(([title,time,rows])=>`<div class="lootbox"><div class="loottitle"><strong>${title}</strong><a href="${video(time)}" target="_blank" rel="noreferrer">▶ ${Math.floor(time/60)}:${String(time%60).padStart(2,'0')}</a></div>
 <table><thead><tr><th>Món</th><th>Rác<small>Thường bán shop</small></th><th>Có tiền<small>Vài Exalted – vài Chaos</small></th><th>Đắt<small>Từ 1 Divine</small></th></tr></thead>
 <tbody>${rows.map(([icon,name,...cells])=>`<tr><th scope="row"><span><i class="loot${icon}"></i>${name}</span></th>${cells.map((v,j)=>`<td data-level="${levels[j]}">${v}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`).join('')+'<p class="fsub">Nhóm một theo ảnh bạn gửi. Nhóm hai và ba được phân mức tham khảo từ các ví dụ trong video. Hình vật phẩm © Grinding Gear Games qua PoE2DB.</p>'
}
const tabs=['Orb','Fragment','Hướng dẫn đập đồ','Chỉ số theo trang bị','Essence','Rune & Augment','Khác','Bảng giá đồ']
const guideItems=[['Orb of Extraction',"Artificer's Orb"],["Artificer's Orb","Lesser Jeweller's Orb","Greater Jeweller's Orb","Perfect Jeweller's Orb"],['Orb of Transmutation','Orb of Augmentation'],['Regal Orb','Orb of Alchemy','Exalted Orb','Chaos Orb','Orb of Annulment'],['Essence of the Body','Perfect Essence of the Body'],['Essence of Abrasion','Vaal Orb']]
const gearKeys=['Rings','Amulets','One_Hand_Maces','Wands',null,'Boots','Gloves','Helmets','Body_Armours_str','Belts']
function pic(n){
 const src=data.art[n]||data.art['Liquid Verisium']
 return '<img class="ficon" alt="" src="'+src+'">'
}
function prepare(){
 const body=$('#fbody')
 body.insertAdjacentHTML('beforebegin','<div class="fwork"><aside aria-label="Thông tin chi tiết" id="fdetail" hidden></aside></div>')
 $('.fwork').prepend(body)
}
const i18n=window.AtlasI18n
const fragmentEN={
 'Shattered Triskelion':'Use Runeforging to make The Triskelion Reforged.',
 'Breach Splinter':'Combine 300 splinters to create a Revelatory Wombgift.',
 'Simulacrum Splinter':'Combine 300 splinters to create a Simulacrum.',
 'Runic Splinter':'Legacy item. No longer usable.',
 'Petition Splinter':'Legacy item. No longer usable.',
 'Head of the King':'Bring proof of victory to Aoife in Caer Tarth.',
 'Breachlord Sac':'Take this to the Dreamer in the Monastery of the Keepers.',
 'An Audience with the King':'Reveal the Crux of Nothingness on the Atlas.',
 "Kulemak's Invitation":'Visit Kulemak at the Well of Souls.',
 "Raven's Reflection":'Take this to the mirror in the Withered Willow.',
 'The Triskelion Reforged':'Talk to Makoru in the Ruins of Kingsmarch to reach the Fallen Star and use this item.',
 'Call of the Shadows':'Place five pieces on the effigy in Caer Tarth to perform the Rite of the Nameless.',
 'Origin Spark':'Combine with Origin Cradle in the Tower of Origins to make Origin Core.',
 'Origin Cradle':'Combine with Origin Spark in the Tower of Origins to make Origin Core.',
 'Origin Core':'Take this to the top of the Tower of Origins.'
}
function description(n,d){
 const vi=tip(n)||data.vi[d]
 const en=d||fragmentEN[n]||
 (n.includes('Reliquary Key')?'Use at the Map Device to enter the level 65 Reliquary Vault. Check the key variant first.':
 n.endsWith(' Fate')?'Bring Cowardly, Deadly and Victorious Fate to the last door in the Trial of Chaos to challenge the Trialmaster.':
 n.includes('Crisis Fragment')?'Use Ancient, Faded and Weathered fragments at the Burning Monolith to face the Arbiter of Ash. Check your league requirements.':
 n.includes('Signet')?'Sevira quest item from the First, Second and Third Signet set. Check your current quest step. Individual uses are unconfirmed.':'')
 return vi&&en?i18n.text(vi,en):vi||en
}
const labels={
 'Tất cả nguồn':'All sources','Đang đọc dữ liệu…':'Loading data…','Không tải được dữ liệu · Thử lại':'Could not load data · Retry',
 'Đập đồ & Orb':'Crafting & Orbs','XƯỞNG RÈN / POE2':'FORGE / POE2','Vật liệu & chỉ số trang bị':'Materials & equipment modifiers',
 'Hướng dẫn đập đồ':'Crafting guide','Chỉ số theo trang bị':'Equipment modifiers','Khác':'Other','Bảng giá đồ':'Price guide',
 'Tìm tên hoặc hiệu ứng':'Search by name or effect','Ví dụ: Orb, Rune, tên tiếng Anh':'Try Orb, Rune or an item name','Ví dụ: máu, kháng lửa, mana':'Try life, fire resistance or mana',
 'Trang bị':'Equipment','Nguồn':'Source','Loại dòng':'Modifier type','Tiền tố':'Prefix','Hậu tố':'Suffix','Tất cả':'All','ilvl · roll thường':'ilvl · standard rolls','Mọi cấp':'All levels',
 'Xem thêm 36':'Show 36 more','Thông tin chi tiết':'Details','Đóng chi tiết':'Close details','← Quay lại':'← Back','Các cấp khác':'Other tiers',
 'Điều kiện & hiệu ứng':'Requirements & effects','Hiệu ứng theo trang bị':'Effects by equipment','Ảnh minh họa nhóm trang bị':'Representative equipment image','Minh họa bằng Liquid Verisium':'Illustrated with Liquid Verisium',
 'Không có kết quả. Thử bỏ bộ lọc hoặc tìm bằng tên tiếng Anh.':'No results. Clear a filter or search by the English name.',
 'Xem hiệu ứng theo từng loại trang bị.':'See the effects for each equipment type.',
 'Dữ liệu cục bộ · 23/12/2026 ·':'Local data · 23 Dec 2026 ·','· CC BY-NC-SA 3.0 · Có thể gồm vật phẩm cũ hoặc chưa mở trong league.':'· CC BY-NC-SA 3.0 · May include legacy or unavailable items.',
 'Cấp là cấp dòng trong dữ liệu. Bộ lọc ilvl chỉ áp dụng cho roll thường. Nguồn đặc biệt có điều kiện riêng. Trọng số không phải phần trăm.':'Level refers to modifier level. The item level filter applies only to standard rolls. Special sources have separate requirements. Weights are not percentages.',
 'Định giá nhanh đồ Rare':'Quick rare item appraisal','· Xem phôi → đếm dòng hữu ích → kiểm tra cùng build → đối chiếu':'· Check the base → count useful modifiers → check build synergy → compare on',
 'chợ POE2 ↗':'POE2 Trade ↗','Định giá tham khảo':'Estimated value','Rác':'Junk','Đắt':'High value','Có tiền':'Sellable','Món':'Item','Thường bán shop':'Usually vendor','Vài Exalted – vài Chaos':'A few Exalted to a few Chaos','Từ 1 Divine':'1 Divine or more',
 'Mức giá minh họa theo video POE2 1.0. Giá thay đổi theo mùa và build. Đừng bán vội phôi hiếm hoặc đồ có dòng đặc biệt. ilvl là cấp vật phẩm, không phải cấp nhân vật.':'Indicative POE2 1.0 prices vary by league and build. Check rare bases and special modifiers before selling. Item level differs from character level.',
 'Nhóm một theo ảnh bạn gửi. Nhóm hai và ba được phân mức tham khảo từ các ví dụ trong video. Hình vật phẩm © Grinding Gear Games qua PoE2DB.':'Group one follows the supplied screenshot. Groups two and three use examples from the video. Item art © Grinding Gear Games via PoE2DB.',
 'Dòng ngẫu nhiên':'Standard rolls','Rune đặc biệt':'Special Rune','Nâng Corruption':'Corruption upgrade',
 'Giáp thân':'Body armour','Áo giáp':'Body armour','Vũ khí đánh':'Attack weapons','Dây chuyền':'Amulet','Mũ':'Helmet','Găng tay':'Gloves','Giày':'Boots','Thắt lưng':'Belt','Nhẫn':'Ring',
 'Dùng đúng Essence trên phôi phù hợp. Kiểm tra dòng trống và nhóm trùng.':'Use a compatible Essence. Check free slots and conflicting modifier groups.',
 'Dùng trên Rare. Có thể mất một dòng đang có.':'Use on a Rare item. An existing modifier may be lost.',
 'Hiệu ứng khi có Bonded tương ứng. Không tự cộng vào hiệu ứng gắn thường.':'Requires the corresponding Bonded effect. Does not automatically stack with the ordinary socket effect.',
 'Có thể từ Vaal Orb. Kết quả ngẫu nhiên, đồ sẽ Corrupted.':'Possible Vaal Orb outcome. The result is random and the item becomes Corrupted.',
 'Dùng vật liệu Desecration tương ứng rồi chọn dòng tại Well of Souls.':'Use the matching Desecration material and choose a modifier at the Well of Souls.',
 'Nguồn Bloodmark, không roll bằng Orb thường.':'Bloodmark only. Ordinary orbs cannot roll this.',
 'Gắn đúng viên vào lỗ tương thích. Kiểm tra giới hạn và Socket-Bound.':'Socket the matching augment in a compatible socket. Check limits and Socket-Bound status.',
 'Trọng số 0, chưa xác nhận roll thường.':'Zero weight. Standard rolling is unconfirmed.',
 'Gắn Thrud’s Might vào vũ khí để mở nhóm Destruction. Viên này bị khóa Socket-bound.':'Socket Thrud’s Might in a weapon to enable Destruction modifiers. Socket-bound.',
 'Gắn Medved’s Tending vào giáp thân để mở nhóm Soul. Viên này bị khóa Socket-bound.':'Socket Medved’s Tending in body armour to enable Soul modifiers. Socket-bound.'
}
const guideEN=[
 ['01 · Recover socketed augments','To keep the equipment, avoid Orb of Extraction. If replacement is allowed, check the confirmation first. Overwriting destroys the previous augment.','Check each Rune, Soul Core and Augment. Socket-Bound items cannot be recovered. Right-click Orb of Extraction and select the equipment only if you accept its destruction.'],
 ['02 · Socket types','Artificer’s Orb adds a socket to eligible equipment. Desert Rune adds fire damage to a bow and fire resistance to armour.','Drag support gems from the skill panel to your inventory to replace them. Jeweller’s Orbs change support socket counts. Passive tree jewels use separate sockets.'],
 ['03 · Inspect the base','Hold Alt to view item level, tiers and modifier groups. Implicit and explicit modifiers differ. Magic items usually allow one prefix and one suffix, Rare items three of each.','Select equipment and enter item level in the modifier tab. Standard modifiers in the same group exclude each other. Higher weights improve relative chances under otherwise equal conditions.'],
 ['04 · From Normal to Rare','Right-click an orb, then select the item. Use Transmutation on Normal, Augmentation for a free Magic slot, then Regal or a compatible Essence. Use Exalted on a worthwhile Rare with space.','Alchemy is a shortcut. Greater and Perfect set minimum modifier levels without guaranteeing a particular type. Chaos replaces a modifier and Annulment removes one. Both can cost you a valuable modifier.'],
 ['05 · Rings and belts','For life and fire resistance, start with a Magic item with a fire resistance suffix and an open prefix. Check compatibility and apply Essence of the Body to add life.','Check the ranges separately for rings and belts. Perfect Essences can remove a Rare modifier. Compatible Catalysts enhance specific jewellery modifier groups.'],
 ['06 · Weapons and body armour','For a physical bow, start with attack speed and use a suitable Essence of Abrasion for flat physical damage. For caster wands, look for spell damage and elemental skill levels.','Select the correct STR, DEX, INT or hybrid base before checking armour, evasion and energy shield. Save suffixes for resistances. Finish quality, sockets and modifiers before considering a Vaal Orb.']
]
guide.forEach((row,i)=>row.forEach((v,j)=>labels[v]=guideEN[i][j]))
const pricesEN=[
 ['Low mana, accuracy, life on kill or weak resistances.','Life and one or two useful resistances.','High flat physical and elemental attack damage with life and resistances.'],
 ['Scattered attributes, regeneration or low rarity.','Life, resistances and Spirit.','+3 spell, melee or minion skill levels with suitable critical chance or critical damage.'],
 ['Leech, strength and reduced requirements without damage.','Two damage modifiers with attack speed.','High physical damage percentage on a suitable base, flat physical damage, attack speed and critical chance. Check ilvl 82.'],
 ['No skill levels or relevant damage modifiers.','+3 to all spell skills.','+4 to one spell school with cast speed and high spell damage.'],
 ['Modifiers for unrelated builds.','Two modifiers supporting one playstyle.','Three or more modifiers for the same popular build.'],
 ['Slow movement, poor defences and low resistances.','Good movement speed with life or resistance. Price-check 35% immediately.','35% movement speed (ilvl 82) with strong defences, life and multiple resistances.'],
 ['Poor damage, speed and defences.','High attack speed or flat damage with useful resistance.','14–16% attack speed (ilvl 60), high flat physical damage (ilvl 75), life and resistances.'],
 ['Low defences, life and resistances.','Suitable base with life and good resistances.','Armour helmet example: 160–179 life, 92–100% increased armour (ilvl 65) and 41–45% elemental resistance (ilvl 82).'],
 ['Weak base with poor defences and little build synergy.','Strong defences with life, resistance or Spirit.','Armour example: 225–250 life (ilvl 80), 57–61 Spirit (ilvl 78), increased armour and high resistance.'],
 ['Only flask modifiers or a few low rolls.','High life and multiple resistances. Often easier to sell early in a league.','160–179 life (ilvl 65), 41–45% resistance (ilvl 82), 35–40% flask life recovery rate (ilvl 75). Check current demand.']
]
loot.forEach(([title],i)=>labels[title]=['Group one · Priority pickups','Group two · Key modifiers','Group three · Multiple strong modifiers'][i])
loot.flatMap(x=>x[2]).forEach(([,name,...cells],i)=>{
 cells.forEach((v,j)=>labels[v]=pricesEN[i][j])
 labels['Tra chỉ số '+name]='View modifiers · '+(labels[name]||name)
})
const bases={}
for(const [k,v] of Object.entries(names))bases[v]=k
for(const hand of ['One','Two'])for(const type of ['Axes','Maces','Swords']){
 const key=hand+'_Hand_'+type
 bases[label(key).split(' · ')[0]]=key.replaceAll('_',' ')
}
Object.assign(labels,bases)
i18n.register(labels)
i18n.rule((s,el)=>{
 if(!root.contains(el))return
 if(/^\d+ kết quả$/.test(s))return s.replace('kết quả','results')
 if(s.startsWith('Thêm dòng ngẫu nhiên ·'))return 'Normal: Transmutation. Magic: Augmentation or Regal. Rare: Exalted or Chaos (replacement). Alchemy creates a four-modifier Rare.'+(s.includes('Dùng bản')?' Use standard orbs to avoid excluding this tier.':s.includes('Kiểm tra')?' Check Greater and Perfect level floors first.':'')
 if(s.startsWith('The Genesis Tree ·'))return 'The Genesis Tree · '+s.split('nhánh ')[1]?.split('.')[0]+' branch. Breach only.'
 if(s.includes('Orb of Sacrifice ·'))return s.split(' · ')[0]+' · Requires the matching enchantment on a Rare and removes a random modifier.'
 if(s.startsWith('Nguồn đặc biệt ·'))return 'Special source · '+s.split(' · ')[1].split('.')[0]+'. Do not assume Exalted Orbs can roll it.'
 if(s.startsWith('Nhóm ')&&s.includes('Trọng số'))return s.replace('Nhóm','Group').replace('Trọng số','Weight')
 if(el.id==='fe'||el.closest('#fe')||el.closest('.fhead,.fstat')&&el.matches('small')){
  if(s.startsWith('Giáp thân ·'))return s.replace('Giáp thân','Body armour')
  if(s.includes(' · '))return s.split(' · ').at(-1)
  if(s.includes(', '))return s.split(', ').map(x=>labels[x]||x).join(', ')
 }
 if(!el.matches('small,strong,.fsub'))return
 return s.replace('Cấp dòng tối thiểu','Minimum modifier level').replace('Cấp ','Level ').replace('Trọng số','Weight').replace('Tiền tố','Prefix').replace('Hậu tố','Suffix').replace('Dòng ngẫu nhiên','Standard rolls').replace('Rune đặc biệt','Special Rune').replace('Nâng Corruption','Corruption upgrade').replace('Khác','Other')
})


const tr=s=>data.vi[s]?i18n.text(data.vi[s],s):s
const stages27=[['Đi cốt truyện','Campaign'],['Mới vào bản đồ','Early maps'],['Tối ưu cuối game','Endgame'],['Nhiệm vụ và cơ chế riêng','Quest and special encounters']]
const advice27={
 'Orb of Transmutation':[0,'Bắt đầu với phôi trắng đúng loại. Ví dụ, chọn cung có sát thương cơ bản cao hoặc nhẫn có kháng sẵn.','Start on a suitable white base, such as a high-damage bow or a ring with implicit resistance.','Xem dòng đầu tiên. Nếu cung ra sát thương phù hợp, cân nhắc Augmentation. Nếu ra dòng không dùng, đổi phôi.','Keep a useful first modifier and consider Augmentation. Replace a poor base instead of spending more.'],
 'Orb of Augmentation':[0,'Dùng khi đồ xanh mới có một dòng tốt. Nhẫn đã có kháng lửa là hậu tố thì có thể nhận thêm tiền tố.','Use on a one-mod Magic item. A ring with fire resistance as a suffix can gain a prefix.','Nếu muốn chắc chắn thêm máu, chừa tiền tố cho Essence of the Body. Augmentation chỉ thêm ngẫu nhiên.','Leave the prefix free for Essence of the Body if you want guaranteed life. Augmentation rolls randomly.'],
 'Regal Orb':[1,'Chọn đồ xanh có hai dòng phối hợp tốt, như sát thương vật lý và tốc độ đánh trên cung.','Choose a Magic item with two useful modifiers such as physical damage and attack speed on a bow.','Nâng lên đồ vàng rồi kiểm tra dòng mới. Nếu cần một chỉ số cụ thể, so sánh với Essence trước khi dùng Regal.','Upgrade to Rare and inspect the new modifier. Check Essence alternatives first if aiming for a specific stat.'],
 'Orb of Alchemy':[0,'Dùng trên giày, giáp hoặc vũ khí đang cần thay nhanh khi đi cốt truyện. Phôi trắng tốt là lựa chọn đơn giản.','Quickly replace weak campaign boots, armour or weapons using a good Normal base.','Kiểm tra bốn dòng sau khi nâng. Nếu đã có hai dòng xanh đáng giữ, ưu tiên lộ trình Regal.','Check the four resulting modifiers. Prefer the Regal route for two valuable Magic modifiers.'],
 'Exalted Orb':[1,'Dùng để hoàn thiện đồ vàng đã có vài dòng tốt. Muốn thêm kháng cho nhẫn thì kiểm tra còn hậu tố trống.','Finish an already useful Rare. Check for a free suffix before trying to add ring resistance.','Thêm từng lần một. Nếu đã đủ ba hậu tố thông thường thì không thể thêm kháng dạng hậu tố, dù vẫn còn ô tiền tố.','Use one at a time. Three occupied standard suffixes prevent another resistance suffix even with open prefixes.'],
 'Chaos Orb':[1,'Thử sửa món vàng có phôi tốt nhưng nhiều dòng kém. Nên có đồ thay thế trước khi thử.','Try improving a Rare with a strong base and several weak modifiers. Keep a replacement handy.','Mỗi lần xóa ngẫu nhiên một dòng rồi thêm dòng khác. Có thể mất máu hoặc kháng đang cần. Dừng khi món đồ đã dùng được.','Each use removes one random modifier and adds another. You can lose needed life or resistance. Stop once usable.'],
 'Orb of Annulment':[2,'Dùng khi món vàng đã kín dòng và bạn cần mở chỗ cho bước chế tác tiếp theo.','Use when a full Rare needs space for a planned craft.','Không chọn được dòng xóa khi dùng riêng. Nếu mất dòng quan trọng thì dừng và định giá lại phôi trước khi đập tiếp.','By itself this cannot target the unwanted modifier. Reassess the base after losing a key modifier.'],
 'Divine Orb':[2,'Chỉ cân nhắc khi loại dòng và bậc đã đúng nhưng trị số thấp, hoặc món độc nhất có khoảng chỉ số quan trọng.','Consider only for the right modifiers and tiers with low values, or an important Unique roll.','Giữ Alt xem khoảng số. Ví dụ dòng 80–99 máu không thể lên 100 bằng Divine. Các dòng biến thiên khác cũng có thể giảm.','Inspect ranges with Alt. A roll of 80–99 life cannot reach 100 this way. Other variable rolls may decrease.'],
 'Fracturing Orb':[2,'Chuẩn bị đồ vàng có ít nhất bốn dòng có thể khóa, trong đó có một dòng rất khó kiếm.','Prepare a Rare with at least four fracturable modifiers including a valuable target.','Kiểm tra từng dòng có thể khóa. Orb khóa ngẫu nhiên một dòng, kể cả dòng xấu. Chỉ đầu tư tiếp sau khi xem kết quả.','Inspect eligible modifiers. The fracture is random and can lock an unwanted modifier. Check before investing further.'],
 'Orb of Chance':[2,'Chỉ thử nếu đang săn một món Unique cụ thể và đã xác minh đúng phôi trắng có thể cho món đó.','Only try when hunting a specific Unique on a verified eligible Normal base.','Tách riêng phôi dự phòng. Lần thử có thể phá hủy phôi. Không dùng để nâng đồ đang mặc lên Rare.','Use a spare base. Failure can destroy it. This is not a Rare upgrade.'],
 'Vaal Orb':[2,'Dành cho món dự phòng đã hoàn tất các bước chế tác thông thường, khi bạn muốn thử kết quả biến chất.','Try corruption on a finished spare after conventional crafting.','Hoàn tất chất lượng, lỗ và chỉ số trước. Corrupted hạn chế chỉnh sửa và kết quả có thể làm món đồ mất giá.','Finish quality, sockets and rolls first. Corruption restricts changes and may reduce value.'],
 "Artificer's Orb":[0,'Dùng khi thiếu kháng trên giáp hoặc cần thêm sát thương trên vũ khí có thể mở lỗ.','Add a socket to eligible armour for resistance or a weapon for damage.','Kiểm tra số lỗ tối đa. Mở lỗ rồi gắn đúng Rune. Ví dụ, Desert Rune cho kháng lửa trên giáp nhưng thêm sát thương lửa trên cung.','Check socket limits before adding a Rune. Desert Rune grants fire resistance on armour and fire damage on bows.'],
 'Orb of Extraction':[2,'Chỉ dùng khi muốn lấy lại vật khảm giá trị cao và chấp nhận bỏ hẳn trang bị.','Recover a valuable augment only when you can sacrifice its equipment.','Kiểm tra nhãn Socket-bound trên từng viên. Dùng Orb lên trang bị sẽ phá hủy món đó. Viên bị khóa không được trả lại.','Check every Socket-bound label first. The equipment is destroyed and bound augments are not returned.'],
 "Architect's Orb":[2,'Chỉ thử trên trang bị hoặc Jewel đã Corrupted và có phương án thay thế.','Use only on replaceable Corrupted equipment or jewels.','Đây không phải cách gỡ Corrupted an toàn. Có thể mất cả món đồ.','This is not a safe corruption removal. You may lose the item.'],
 'Vaal Cultivation Orb':[2,'Phân biệt Vaal Unique đã Corrupted với Unique thông thường trước khi chọn mục tiêu.','Distinguish a Corrupted Vaal Unique from other Uniques before choosing a target.','Trường hợp đầu có thể đổi tới hai dòng. Với Unique khác, món gốc bị thay bằng Unique đã biến chất cùng lớp.','The former may change up to two modifiers. Other Uniques are replaced with a corrupted Unique of the same class.']
}
const fragments27={
 'Breach Splinter':'Cất chung vào kho. Đủ 300 mảnh thì ghép và kiểm tra tên Revelatory Wombgift trước khi dùng trong cơ chế Breach.',
 'Simulacrum Splinter':'Gom đủ 300 để ghép Simulacrum. Chỉ dùng khi nhân vật chịu được nhiều đợt quái liên tục.',
 Simulacrum:'Chuẩn bị sát thương diện rộng, khả năng hồi phục và phòng thủ trước khi đưa vào bản đồ. Nếu đánh quái đông còn khó, nên giữ lại.',
 'An Audience with the King':'Giữ vé đến khi mở Atlas và muốn tìm Crux of Nothingness. Chuẩn bị đồ đánh trùm trước khi vào.',
 'Head of the King':'Sau khi thắng trùm, mang vật chứng về Caer Tarth. Không đặt vào ô khảm hoặc dùng lên trang bị.',
 'Breachlord Sac':'Sau khi nhận chiến lợi phẩm Breach, quay về Monastery of the Keepers để giao cho Dreamer.',
 "Raven's Reflection":'Đợi đến khi tiếp cận được Withered Willow. Mang vật phẩm trong túi và tương tác với gương.',
 "Kulemak's Invitation":'Giữ vé đến khi vào được Well of Souls và đã chuẩn bị cho trận trùm. Không dùng như vật liệu Desecration.',
 'Call of the Shadows':'Chưa đủ năm mảnh thì tiếp tục gom. Khi đủ, mang về Caer Tarth và tương tác với hình nhân.',
 'Shattered Triskelion':'Giữ mảnh để rèn. Mở Runeforging, tìm công thức The Triskelion Reforged và kiểm tra nguyên liệu còn thiếu.',
 'The Triskelion Reforged':'Dùng sau bước rèn. Mang thành phẩm gặp Makoru, không tiếp tục tìm công thức ghép mảnh.',
 'Idol of Estazunti':'Khi đã tìm thấy Sealed Vault trên Atlas, mang theo vật phẩm để mở lối vào.',
 'Sacred Bloom':'Chọn bản đồ có nhiều đường nối để tận dụng hiệu ứng lên cả các bản đồ liền kề.',
 'Origin Core':'Sau khi ghép xong, lên đỉnh Tower of Origins. Đây là thành phẩm, không cần ghép thêm Spark.',
 'Origin Cradle':'Giữ lại cho đến khi có Origin Spark. Mang cả hai đến Tower of Origins để ghép.',
 'Origin Spark':'Giữ lại cho đến khi có Origin Cradle. Mang cả hai đến Tower of Origins để ghép.'
}
function adviceFor(n){
 const [g,d]=data.items[n]
 if(g==='Orb'){
  const key=n.replace(/^(Greater|Perfect) /,'')
  const a=advice27[key]
  if(a){
   const result=[...a],floor=d.match(/Minimum Modifier Level\s*:\s*(\d+)/)?.[1]
   if(floor){result[0]=n.startsWith('Perfect')?2:1;result[3]+=' Bản này chỉ lấy dòng mới từ cấp '+floor+' trở lên. Cấp dòng khác cấp nhân vật và không đảm bảo đúng chỉ số.';result[4]+=' New modifiers have a level floor of '+floor+'. This does not guarantee the desired stat.'}
   return result
  }
  if(n.includes('Jeweller')){
   const stage=n.startsWith('Lesser')?0:n.startsWith('Greater')?1:2
   return [stage,'Chọn ngọc kỹ năng chính đang dùng lâu dài. Mục tiêu là '+(stage+3)+' lỗ hỗ trợ.','Choose a long-term main skill gem. Target '+(stage+3)+' support sockets.','Kiểm tra số ô hiện có và ngọc hỗ trợ tương thích. Dùng trên ngọc kỹ năng hoặc trang bị có kỹ năng hợp lệ.','Check existing sockets and compatible supports. Target a skill gem or an eligible item with a granted skill.']
  }
  return [2,tip(n),d,'Chỉ dùng khi đã có phù phép biến chất đúng loại trên món Rare. So sánh lợi ích nâng phù phép với nguy cơ mất dòng đang cần.','Check for the correct corruption enchantment on the Rare. Weigh its upgrade against losing a useful modifier.']
 }
 if(g==='Fragment'){
  const old=/^(Petition|Runic) Splinter/.test(n)
  const action=fragments27[n]||(old?'Không mua thêm để ghép. Đây là mảnh cũ không còn công dụng.':n.includes('Reliquary')?'Khi đã mở Map Device, kiểm tra đúng tên chìa và biến thể phần thưởng. Chỉ mở khi đã sẵn sàng vào kho báu.':n.endsWith(' Fate')?'Kiểm tra đủ ba loại khác tên trước khi vào Trial of Chaos. Dùng ở cửa cuối, không dùng tại Map Device.':n.includes('Signet')?'Giữ riêng trong túi nhiệm vụ. Kiểm tra nhật ký trước khi dùng vì cách kích hoạt riêng của từng ấn chưa được xác minh.':'Gom đủ ba mảnh khác tên. Kiểm tra yêu cầu trên Burning Monolith và chuẩn bị đánh trùm trước khi kích hoạt.')
  return [old||/Signet|Head of|Sac$|Shattered|Call of/.test(n)?3:/Splinter|Sacred Bloom|Estazunti/.test(n)?1:2,tip(n),descriptionEnglish(n),action,old?'Do not buy additional pieces.':n.endsWith(' Fate')?'Bring all three different pieces to the final Trial door.':n.includes('Reliquary')?'Verify the exact key variant before opening the vault.':'Check the encounter requirements and carry the listed items before activation.']
 }
 if(g==='Essence'||/Alloy$/.test(n)){
  const rare=/removes a random/i.test(d)
  return [rare?2:n.startsWith('Lesser')?0:1,rare?'Dùng trên đồ vàng dự phòng khi cần đúng dòng được liệt kê.':'Ưu tiên đồ xanh có sẵn một dòng tốt, còn chỗ cho dòng mong muốn.',rare?'Use a spare Rare to target the listed modifier.':'Prefer a Magic base with a useful modifier and room for the desired one.',rare?'Xóa một dòng ngẫu nhiên. Không dùng nếu có dòng bắt buộc phải giữ.':'Tìm đúng loại trang bị bên dưới. So sánh khoảng số và kiểm tra nhóm trùng trước khi dùng thay Regal.',rare?'A random modifier is removed. Avoid risking essential modifiers.':'Match your equipment below and check ranges and conflicts before using it instead of Regal.']
 }
 if(g==='Rune & Augment'){
  const level=Number(d.match(/Requires: Level (\d+)/)?.[1]||0)
  const goal=n.includes('Iron Rune')?'Ưu tiên cung hoặc kiếm vật lý, đũa phép gây sát thương phép, hoặc giáp có chỉ số phòng thủ cơ bản cao.':n.includes('Body Rune')?'Thiếu máu thì gắn lên giáp. Hút máu trên vũ khí cần sát thương vật lý.':n.includes('Mind Rune')?'Nếu thiếu năng lượng, chọn giáp hoặc trượng để tăng lượng tối đa. Hút năng lượng chỉ dựa trên sát thương vật lý.':n.includes('Stone Rune')?'Dùng trên vũ khí khi muốn làm choáng. Gắn lên giáp nếu chính bạn thường xuyên bị choáng.':/Desert|Glacial|Storm Rune/.test(n)?'Xem kháng còn thiếu trong bảng nhân vật. Gắn lên giáp để bù kháng hoặc lên vũ khí để tăng sát thương tương ứng.':'Chọn theo vị trí gắn bên dưới. Chỉ áp dụng dòng khớp với món đồ của bạn.'
  return [level>=60||/Socket-bound/i.test(d)?2:level>=35||!d?1:0,goal,'Choose a compatible slot below for the effect you need.','Kiểm tra giới hạn trước khi gắn. Ghi đè làm mất viên cũ. Chỉ tính dòng Bonded khi có cơ chế kích hoạt tương ứng.','Check limits before socketing. Overwriting loses the old augment. Bonded effects require separate activation.']
 }
 if(/Catalyst/.test(n))return [2,'Dùng sau khi chốt các dòng quan trọng trên món tương thích.','Use after settling the key modifiers.','Chọn chất lượng đúng nhóm chỉ số. Đổi loại có thể thay chất lượng hiện tại.','Match the quality type to the modifiers and check for replacement.']
 if(/Whetstone|Etcher|Scrap|Prism|Bauble|Scroll/.test(n))return [0,'Ưu tiên món đang dùng và sẽ giữ qua nhiều khu vực.','Prioritise equipment you will keep for several zones.','Kiểm tra đúng loại vật phẩm và giới hạn trước khi dùng thêm.','Check item type and limits before spending more.']
 return [/Liquid|Flux|Forgemark|Bloodmark|Corrupt|Mirror|Lock/.test(n+' '+d)?2:3,'Kiểm tra mục tiêu hợp lệ trong mô tả trước khi dùng.','Check eligible targets below before use.',/Removes|Replaces|Corrupt|destroy/i.test(d)?'Có thể thay đổi hoặc làm mất thuộc tính hiện có. Dùng món dự phòng trước.':'Đối chiếu điều kiện của cơ chế tương ứng trong game trước khi tiêu vật phẩm.','Verify requirements and risks in game before consuming the item.']
}
const recipes27=[
 [0,'Giày chạy nhanh','Movement boots',['Orb of Transmutation','Orb of Augmentation','Regal Orb'],
 ['Chọn giày trắng đúng yêu cầu thuộc tính. Dùng Transmutation và tìm tốc độ di chuyển.','Use Transmutation on wearable white boots and look for movement speed.'],
 ['Nếu có tốc chạy, dùng Augmentation để thử thêm kháng. Nếu thiếu tốc chạy, so sánh với giày khác trước khi tốn Regal.','With movement speed, try Augmentation for resistance. Without speed, compare other boots before spending Regal.'],
 ['Chỉ nâng lên Rare khi đã có dòng đáng giữ. Ưu tiên tốc chạy, máu và kháng khi qua vùng mới.','Only upgrade a useful pair. Prioritise movement speed, life and resistances.']],
 [0,'Nhẫn hoặc thắt lưng thiếu máu','Life ring or belt',['Lesser Essence of the Body','Essence of the Body','Exalted Orb'],
 ['Chọn nhẫn hoặc thắt lưng xanh đã có hậu tố kháng cần thiết. Chừa một tiền tố và tránh nhóm máu trùng.','Start with a Magic ring or belt with a useful resistance suffix, a free prefix and no conflicting life modifier.'],
 ['Dùng Essence of the Body thay Regal. Bản thường cho nhẫn 80–99 máu, thắt lưng 100–119 máu. Kiểm tra đúng cấp Essence.','Use Essence of the Body instead of Regal. The standard version gives 80–99 life on rings or 100–119 on belts.'],
 ['Đủ máu và kháng thì dừng. Nếu còn hậu tố trống và phôi đáng giá, Exalted có thể thêm dòng ngẫu nhiên.','Stop once life and resistances suffice. Consider Exalted on a valuable base with an open suffix.']],
 [1,'Cung hoặc kiếm vật lý','Physical bow or sword',['Essence of Abrasion','Essence of Haste','Iron Rune'],
 ['Tìm vũ khí xanh có sát thương cơ bản cao. Giữ tốc độ đánh tốt hoặc phần trăm sát thương vật lý cao.','Choose a strong Magic base with useful attack speed or increased physical damage.'],
 ['Thiếu sát thương vật lý cộng thẳng thì dùng Abrasion. Đã có sát thương và còn hậu tố thì cân nhắc Haste. Hai cách này đều nâng Magic lên Rare, chỉ chọn một.','Use Abrasion for flat physical damage or Haste for attack speed with a free suffix. Both upgrade Magic to Rare, so choose one.'],
 ['So sánh sát thương mỗi giây trước và sau khi đổi. Nếu đã có lỗ, cân nhắc Iron Rune cho hướng vật lý.','Compare weapon DPS. Consider Iron Rune in a free socket for physical damage.']],
 [1,'Đũa phép hoặc trượng cho pháp sư','Caster wand or staff',['Essence of Sorcery','Iron Rune','Inspiration Rune'],
 ['Tìm phôi xanh có cấp kỹ năng đúng hệ đang chơi. Kiểm tra phép chính có đúng thẻ nguyên tố đó.','Look for a Magic base with relevant skill levels. Check the element tags of your main spell.'],
 ['Nếu còn tiền tố phù hợp, dùng Essence of Sorcery để tăng sát thương phép. Đối chiếu riêng dòng Wand và Staff.','With a compatible prefix open, use Essence of Sorcery for spell damage. Compare the wand and staff values.'],
 ['Chọn Iron Rune để tăng sát thương phép hoặc Inspiration Rune nếu thiếu hồi năng lượng. Tốc độ đánh không thay thế tốc độ thi triển.','Choose Iron Rune for spell damage or Inspiration Rune for mana recovery. Attack speed is not cast speed.']],
 [1,'Áo giáp, mũ và găng phòng thủ','Defensive body armour, helmet and gloves',['Essence of Enhancement','Essence of the Body','Desert Rune','Glacial Rune','Storm Rune'],
 ['Chọn phôi theo hướng phòng thủ. STR thiên về giáp, DEX thiên về né tránh, INT thiên về khiên năng lượng.','Choose the base defence. STR favours armour, DEX evasion and INT energy shield.'],
 ['Trên đồ xanh có kháng, chọn Enhancement nếu phôi có phòng thủ cơ bản cao. Chọn the Body nếu cần máu và món đồ phù hợp.','On a Magic base with resistance choose Enhancement for high base defences or the Body for life if eligible.'],
 ['Kiểm tra lại bảng nhân vật. Thiếu kháng lửa, lạnh hoặc sét thì dùng lần lượt Desert, Glacial hoặc Storm Rune trên giáp có lỗ.','Recheck resistances. Socket Desert, Glacial or Storm Rune on armour for fire, cold or lightning resistance respectively.']],
 [1,'Găng tay tăng tốc đánh','Attack speed gloves',['Essence of the Body','Regal Orb','Exalted Orb'],
 ['Tìm găng xanh có sẵn tốc độ đánh và còn tiền tố trống.','Start with Magic gloves with attack speed and a free prefix.'],
 ['Dùng Essence of the Body để thêm máu hoặc Regal để thử dòng ngẫu nhiên. Essence of Haste dùng cho vũ khí, không dùng cho găng.','Use Essence of the Body for life or Regal for a random modifier. Haste targets weapons, not gloves.'],
 ['Kiểm tra tốc đánh, máu và kháng. Không chi Exalted chỉ để đuổi theo một hậu tố duy nhất.','Check attack speed, life and resistances. Avoid chasing a single suffix with Exalted.']],
 [2,'Hoàn thiện đồ vàng','Finishing a Rare',['Exalted Orb','Chaos Orb','Orb of Annulment','Divine Orb'],
 ['Giữ bản dự phòng. Kiểm tra cả tiền tố và hậu tố. Nếu còn đúng loại ô trống, Exalted thêm ngẫu nhiên mà không xóa dòng cũ.','Keep a backup. Check prefixes and suffixes. Exalted adds a random modifier without removing one.'],
 ['Đồ đã kín dòng thì Chaos thay ngẫu nhiên hoặc Annulment xóa ngẫu nhiên. Không dùng nếu không chấp nhận mất dòng quan trọng.','On full gear Chaos replaces a random modifier and Annulment removes one. Stop if a key roll cannot be risked.'],
 ['Chỉ cân nhắc Divine khi bậc dòng đã đạt mục tiêu. So sánh chi phí với mua món tương đương trước mỗi bước.','Reserve Divine for correct tiers. Compare total cost with buying a comparable item.']]
]
function dual27(vi,en){
 if(!vi||!en||vi===en)return esc(vi||en||'')
 return (i18n.language==='en'?'':'<span lang="vi" data-l10n-ignore>'+esc(vi)+'</span>')+(i18n.language==='vi'?'':'<span lang="en" data-l10n-ignore>'+esc(en)+'</span>')
}
function part27(title,body){return '<div class="row27">'+(title?'<b>'+title+'</b>':'')+body+'</div>'}
const stage27=i=>'<div class="stage27">'+dual27(...stages27[i])+'</div>'
function descriptionEnglish(n){
 const d=data.items[n][1]
 return d||fragmentEN[n]||(n.includes('Reliquary Key')?'Use at the Map Device to enter the level 65 Reliquary Vault.':n.endsWith(' Fate')?'Bring all three Fates to the final Trial of Chaos door to challenge the Trialmaster.':n.includes('Signet')?'Sevira quest item. Individual uses are unconfirmed.':'Collect Ancient, Faded and Weathered Crisis Fragments for the Burning Monolith.')
}
function fields27(n,full){
 const [g,d]=data.items[n],lines=data.lines?.[n]||[]
 if(g==='Orb'||g==='Fragment'){
  return part27(dual27('Công dụng','Purpose'),dual27(tip(n),descriptionEnglish(n)))
 }
 if(!lines.length)return d?part27('',dual27(data.vi[d],d)):effects(n)
 const draw=([,vi,en,t,s])=>part27(dual27(vi,en),dual27(t,s))
 const normal=lines.filter(x=>!x[0]),bonded=lines.filter(x=>x[0])
 const more=normal.length>4&&!full
 return normal.slice(0,more?4:undefined).map(draw).join('')+(more?'<details><summary>'+dual27('Các dòng khác','More effects')+'</summary>'+normal.slice(4).map(draw).join('')+'</details>':'')+(bonded.length?'<details class="bond27" '+(full?'open':'')+'><summary>'+dual27('Liên kết (Bonded)','Bonded effects')+'</summary>'+bonded.map(draw).join('')+'</details>':'')
}
function adviceHtml27(n,full=false){
 const [stage,a,b,c,d]=adviceFor(n),[group,raw]=data.items[n]
 const floor=raw.match(/Minimum Modifier Level\s*:\s*(\d+)/)?.[1]
 let html=stage27(stage)+(floor?part27(dual27('Cấp dòng tối thiểu','Minimum modifier level'),floor):'')+fields27(n,full)
 if((full||group==='Orb')&&group!=='Fragment'&&a!==tip(n))html+=part27(dual27('Khi nào nên dùng','When to use'),dual27(a,b))
 if(full)html+=part27(dual27('Cách dùng và lưu ý','Steps and cautions'),dual27(c,d))
 return html
}
function recipe27(j){
 const r=recipes27[j-guide.length]
 if(!r)return part27(dual27('Bước 1','Step 1'),dual27(guide[j][1],guideEN[j][1]))+part27(dual27('Bước 2','Step 2'),dual27(guide[j][2],guideEN[j][2]))
 return stage27(r[0])+r.slice(4).map((x,i)=>part27(dual27(['1. Chọn phôi','2. Chọn vật liệu','3. Kiểm tra và dừng'][i],['1. Base','2. Materials','3. Check and stop'][i]),dual27(...x))).join('')
}
function modPreview27(base,k,p,l,f,w){
 if(!+w)return dual27('Chưa xác nhận có thể thêm bằng Orb thường.','Standard rolls unconfirmed.')
 const item=data.mods[base].find(x=>x[0]==='essence'&&x[6]===f&&f&&x[3]===p&&!/^(Lesser|Greater) /.test(x[1]))
 return part27(dual27('Hướng chế tác','Crafting route'),dual27('Phôi từ cấp '+l+' · Chừa '+(p==='2'?'hậu tố':'tiền tố')+'.','Item level '+l+'+ · Leave a free '+(p==='2'?'suffix':'prefix')+'.'))+
 (item?part27(dual27('Cùng nhóm chỉ số','Same modifier family'),esc(item[1])):part27(dual27('Thử ngẫu nhiên','Random option'),dual27('Đồ xanh dùng Regal, đồ vàng còn ô dùng Exalted. Không đảm bảo ra dòng này.','Regal for Magic or Exalted for an open Rare. No guaranteed outcome.')))
}
function route27(k,base,l,w){
 if(k!=='normal'||!+w)return '<p>'+esc(method(k,base,l,w))+'</p>'
 const lines=[
 ['Phôi trắng','Normal','Dùng Transmutation để thử dòng đầu. Alchemy tạo thẳng đồ vàng với bốn dòng ngẫu nhiên.','Use Transmutation for a first modifier or Alchemy for a four-mod Rare.'],
 ['Đồ xanh','Magic','Augmentation thêm dòng còn thiếu. Regal nâng lên đồ vàng và thêm một dòng ngẫu nhiên.','Augmentation fills an open slot. Regal upgrades to Rare with a random modifier.'],
 ['Đồ vàng','Rare','Dùng Exalted khi còn ô phù hợp. Chaos thay một dòng ngẫu nhiên và có thể xóa dòng cần giữ.','Use Exalted with room available. Chaos replaces a random modifier and can remove a useful one.']]
 const available=['Transmutation','Augmentation','Regal','Exalted','Chaos'].map(kind=>{
  const name=['Transmutation','Augmentation'].includes(kind)?'Orb of '+kind:kind+' Orb'
  const versions=['Greater','Perfect'].filter(v=>{const floor=data.items[v+' '+name]?.[1].match(/Minimum Modifier Level\s*:\s*(\d+)/)?.[1];return floor&&+floor<=l})
  return [kind,versions.join(', ')]
 })
 return lines.map(([v,e,a,b])=>part27(dual27(v,e),dual27(a,b))).join('')+
 part27(dual27('Chọn cấp Orb','Orb grades'),dual27('Bản thường không đặt mức tối thiểu. Các bản sau có mức tối thiểu không vượt cấp dòng đang xem. Không bản nào đảm bảo ra đúng dòng.','Standard orbs have no added level floor. These higher grades also allow this modifier level. None guarantees the roll.')+
 (available.some(x=>x[1])?available.filter(x=>x[1]).map(([n,v])=>'<div class="tier27">'+n+' · '+v+'</div>').join(''):'<div class="tier27">'+dual27('Chỉ dùng bản thường cho bậc này.','Only standard grades for this tier.')+'</div>'))
}
function mod27(base,r){
 const [k,n,l,p,s,w,f]=r
 if(k!=='normal'||!+w)return ''
 const suffix=p==='2',pool=data.mods[base]
 const compatible=pool.filter(x=>x[0]==='essence'&&x[6]===f&&f&&x[3]===p&&data.items[x[1]])
 const list=[...new Set(compatible.map(x=>x[1]))]
 const tiers=pool.filter(x=>x[0]==='normal'&&x[6]===f&&x[3]===p&&+x[5]>0).sort((a,b)=>b[2]-a[2])
 
 const hint=suffix?['Cần hậu tố trống. Kiểm tra cả nhóm dòng đang có.','Requires a free suffix. Check modifier groups.']:['Cần tiền tố trống. Kiểm tra cả nhóm dòng đang có.','Requires a free prefix. Check modifier groups.']
 const goal=/resistance/i.test(s)?['Bù kháng còn thiếu sau khi đổi đồ. Xem bảng phòng thủ trước khi chọn hệ.','Fill missing resistance after equipment changes.']: /maximum life/i.test(s)?['Ưu tiên khi chơi theo máu. So sánh lượng máu thực tăng sau khi thay đồ.','Prioritise on life builds. Compare actual life after swapping gear.']:/attack speed|physical damage/i.test(s)?['Ưu tiên cho đòn đánh phù hợp. So sánh sát thương mỗi giây, không chỉ nhìn một dòng.','For attack builds, compare total DPS rather than just this roll.']:/spell|cast speed/i.test(s)?['Đối chiếu thẻ phép và hệ sát thương của kỹ năng chính.','Match spell and damage tags to the main skill.']:['Kiểm tra kỹ năng và chỉ số nhân vật trước khi thay món đang dùng.','Check your main skill and character stats before swapping equipment.']
 return part27(dual27('Điều kiện','Requirements'),dual27('Cấp vật phẩm tối thiểu '+l+'. '+hint[0],'Minimum item level '+l+'. '+hint[1]))+part27(dual27('Nên chọn khi nào','Best use'),dual27(...goal))+
 (list.length?part27(dual27('Essence cùng nhóm','Essences in this group'),dual27('So sánh khoảng số trước khi dùng trên đồ xanh. Cùng nhóm chưa chắc cùng bậc.','Compare ranges on Magic bases. The same group can have different tiers.')+compatible.map(x=>'<div class="tier27">'+esc(x[1])+'<br>'+dual27(data.vi[x[4]],x[4])+'</div>').join('')+related(list)):'')+
 (tiers.length>1?'<details><summary>'+dual27('Các bậc cùng nhóm','Tiers in this group')+'</summary>'+tiers.map(x=>part27('ilvl '+x[2],dual27(data.vi[x[4]],x[4]))).join('')+'</details>':'')
}

const guide27=guide.map((x,i)=>[x[0],guideItems[i]]).concat(recipes27.map(x=>[x[1],x[3]]))
i18n.register(Object.fromEntries(recipes27.map(x=>[x[1],x[2]])))
i18n.register({'Giai đoạn gợi ý':'Suggested stage','Mọi giai đoạn':'All stages','Đi cốt truyện':'Campaign','Mới vào bản đồ':'Early maps','Tối ưu cuối game':'Endgame','Nhiệm vụ và cơ chế riêng':'Quest and special encounters'})
function originalText(s){
 return s&&i18n.language==='vi'?'<details class="foriginal"><summary>Đối chiếu tiếng Anh</summary>'+esc(s)+'</details>':''
}
document.addEventListener('atlas-build-language',()=>{
 if(!data?.vi||!root.isConnected)return
 const selected=[...root.querySelectorAll('.fchoose')].findIndex(b=>b.closest('.fselected'))
 const jumpValue=$('#jump27')?.value
 const visible=!$('#fdetail').hidden
 const child=$('#fdetail').dataset.child
 if($('#fe')){for(const opt of $('#fe').querySelectorAll('[data-slotfact]')){const [v,e]=slotFactData[opt.value];opt.textContent=factText(v,e)}const opt=$('#fe').querySelector('optgroup');if(opt)opt.label=factText('Dòng thường chọn lọc','Selected ordinary modifiers');if(Object.hasOwn(slotFactData,$('#fe').value))$('#fk').options[0].text=factText('Dòng thường đã đối chiếu','Verified ordinary modifiers')}
 if($('#fq'))render()
 else open(tab)
 if(jumpValue){$('#jump27').value=jumpValue;$('#jump27').onchange()}
 if(visible&&selected>=0)root.querySelectorAll('.fchoose')[selected]?.click();else if(!visible)$('#fdetail').hidden=true
 if(visible&&child)[...root.querySelectorAll('[data-related]')].find(b=>b.dataset.related===child)?.click()
})
function effects(n){
 const lines=new Map()
 for(const [base,rows] of Object.entries(data.mods)){
 for(const [k,name,l,p,s] of rows){
 if(name!==n)continue
 const heading=(k==='bonded'?i18n.text('Liên kết (Bonded)','Bonded')+' · ':'')+tr(s)
 if(!lines.has(heading))lines.set(heading,new Set())
 lines.get(heading).add(base.startsWith('Body_')?'Giáp thân':label(base).split(' · ')[0])
 }}
 return [...lines].map(([s,bs])=>'<div class="fstat"><small>'+esc([...bs].join(', '))+'</small><div>'+esc(s)+'</div></div>').join('')
}
function related(names){
 return names.filter(n=>data.items[n]).map(n=>'<button class="frel" data-related="'+esc(n)+'">'+pic(n)+esc(n)+'</button>').join('')
}
let watch90=null
function time90(stamp){
 return new Date(stamp).toLocaleString(i18n.language==='en'?'en-GB':'vi-VN',{timeZone:'Asia/Ho_Chi_Minh'})+' UTC+7'
}
function report90(){
 const node=$('#status90')
 if(!node||!watch90)return
 const changed=Object.entries(watch90.rows).filter(([,v])=>v.changed)
 const title=i18n.text('Đã đối chiếu PoE2DB','Checked against PoE2DB')
 const summary=title+' · '+watch90.seen+'/'+watch90.total+' · '+time90(watch90.attempt)
 node.textContent=summary
 if(Object.keys(watch90.errors).length)node.append(document.createTextNode(' · '+i18n.text('Một số nguồn chưa tải được, giữ dữ liệu trước.','Some sources unavailable. Prior data retained.')))
 for(const [name,row] of changed){
  const b=document.createElement('button')
  b.textContent=name+' · '+i18n.text('Có thay đổi','Changed')
  b.onclick=()=>{
   open(data.items[name][0])
   const input=$('#fq')
   if(!input)return
   input.value=name;render();$('.fcards .fchoose')?.click()
  }
  node.append(b)
 }
}
async function check90(){
 if(root.hidden)return
 try{
  const response=await fetch('/api/forge-watch',{cache:'no-store'})
  if(!response.ok)return
  const next=await response.json()
  if(next.rows&&next.attempt){watch90=next;report90()}
 }catch{}
}
function source90(name){
 const row=watch90?.rows?.[name]
 if(!row)return ''
 const lines=a=>a.map(text=>'<div lang="en" data-l10n-ignore>'+esc(text)+'</div>').join('')
 const warning=row.changed?'<p class="fwarn">'+dual27('Nguồn đã thay đổi. Bản dịch và hướng dẫn có thể chưa cập nhật.','The source changed. Translations and tips may be out of date.')+'</p>':''
 return warning+'<details class="source90" '+(row.changed?'open':'')+'><summary>'+dual27('Đối chiếu bản gốc tiếng Anh','Compare English source')+'</summary><small>PoE2DB · '+esc(time90(row.checked))+'</small>'+lines(row.lines)+(row.before?'<h4>'+dual27('Trước thay đổi','Previous version')+'</h4>'+lines(row.before):'')+'</details>'
}

function application98(n){
 const [group,description]=data.items[n]
 if(group!=='Orb')return ''
 const wrap=html=>'<section class="obtain42 orb98"><h4>'+dual27('Áp dụng lên món nào?','Which item should I use it on?')+'</h4>'+html+'</section>'
 const key=n.replace(/^(Greater|Perfect|Lesser) /,'')
 const examples={
 'Chaos Orb':['Nhẫn hiếm có dòng thừa. Chỉ thử khi bạn chấp nhận mất cả dòng kháng tốt.','Try on a rare ring with a wasted modifier only if you can afford to lose a good resistance too.'],
 'Orb of Alchemy':['Dùng cho phôi giáp thường hoặc phép cần nâng nhanh khi đi cốt truyện. Kết quả có tổng cộng 4 dòng.','Use on normal or magic body armour for a quick campaign upgrade to four modifiers in total.'],
 'Orb of Transmutation':['Dùng trên cung thường. Kiểm tra dòng sát thương đầu tiên trước khi đầu tư thêm.','Start with a normal bow. Check its first damage roll before spending more.'],
 'Orb of Augmentation':['Nếu nhẫn phép đã có tiền tố máu, lọc hậu tố để xem các dòng kháng có thể thêm.','If a magic ring has a life prefix, filter suffixes to see possible resistance rolls.'],
 'Exalted Orb':['Giáp hiếm có máu và còn ô hậu tố có thể thêm kháng. Nếu còn cả hai loại ô, kết quả có thể là tiền tố.','Rare armour with life and an open suffix may gain resistance. With both slots open, a prefix is possible too.'],
 'Regal Orb':['Giữ hai dòng tốt trên thắt lưng phép rồi nâng lên hiếm. Dòng mới được chọn ngẫu nhiên.','Preserve two good rolls on a magic belt when upgrading to rare. The added modifier is random.']
 }
 if(!examples[key]){
 const hint=/Jeweller/.test(n)?['Chọn ngọc kỹ năng chính có ít ô hỗ trợ hơn mức ghi trên Orb. Không dùng trên vũ khí.','Target a main skill gem with fewer support sockets than the listed amount. Do not target the weapon.']:
 /Extraction/.test(n)?['Chỉ dùng khi sẵn sàng mất món đồ. Kiểm tra từng ngọc có nhãn Socket-Bound trước khi tháo.','Only sacrifice gear you can lose. Check every augment for Socket-Bound first.']:
 /Divine/.test(n)?['Ví dụ nhẫn có dòng máu tốt nhưng trị số thấp. Có thể đổi cả các trị số khác xuống thấp hơn. Không thêm dòng kháng mới.','A ring with a low roll on a good life tier is a candidate. Other values can drop too. This cannot add resistance.']:
 /Annulment/.test(n)?['Ví dụ thắt lưng kín dòng. Bạn có thể mất dòng máu thay vì dòng thừa. Kiểm tra loại ô vừa trống trước khi dùng Exalted Orb.','On a full belt you may lose life instead of the unwanted modifier. Check which slot opened before using an Exalted Orb.']:
 /Fracturing/.test(n)?['Ví dụ cung hiếm có dòng sát thương cao và ít nhất bốn dòng có thể khóa. Không thể chọn chắc chắn dòng sát thương.','A rare bow with high damage and at least four fracturable modifiers is a candidate. The damage roll is not guaranteed to lock.']:
 /Chance/.test(n)?['Kiểm tra đúng tên phôi thường của món độc nhất muốn tìm. Dùng phôi dự phòng vì có thể mất phôi.','Match the normal base to the desired unique. Use a spare because the base can be destroyed.']:
 /Artificer/.test(n)?['Ví dụ cung hoặc giáp thân chưa đạt giới hạn lỗ. Xem hiệu ứng Rune đúng loại trang bị trước khi gắn.','Use a bow or body armour below its socket limit. Check the rune effect for that item type before socketing.']:
 /Sacrifice/.test(n)?['Kiểm tra món đúng loại có phù phép Corruption cần nâng. So sánh lợi ích với nguy cơ mất một dòng tốt.','Check the item class and the Corruption enchantment to upgrade. Weigh the gain against losing a good modifier.']:
 ['Chỉ thử trên món dự phòng đúng điều kiện ghi trên Orb. Ghi lại chỉ số trước khi dùng và chuẩn bị món thay thế.','Use an eligible spare item that meets the stated conditions. Record its stats and prepare a replacement first.']
 return wrap(part27('',dual27(...hint)))
 }
 const floor=Number(description.match(/Minimum Modifier Level\s*:\s*(\d+)/)?.[1]||0)
 return wrap(part27('',dual27(...examples[key]))+'<details data-floor="'+floor+'"><summary>'+dual27('Tra dòng có thể xuất hiện','Explore possible rolls')+'</summary><div class="orbBases98"></div><label>'+dual27('Cấp vật phẩm','Item level')+'<input type="number" min="1" max="100" value="82"></label><label>'+dual27('Tìm chỉ số','Search modifiers')+'<input type="search"></label><div class="affix98"></div>'+part27('',dual27('Lọc theo cấp dòng và trọng số dương. Kiểm tra thêm ô trống và nhóm dòng đã có. Không đảm bảo ra đúng dòng.','Filtered by modifier level and positive weight. Check available slots and conflicting groups. No roll is guaranteed.'))+'<div class="pool98"></div></details>')
}
function bindOrb98(panel){
 const d=panel.querySelector('.orb98 details')
 if(!d)return
 const floor=Number(d.dataset.floor),[level,query]=d.querySelectorAll('input'),out=d.querySelector('.pool98')
 let base='Rings',side='',limit=12
 function tabs(node,pairs,initial,choose){
  for(const [key,title] of pairs){
   const b=document.createElement('button');b.type='button';b.textContent=title;b.setAttribute('aria-pressed',String(initial===key))
   b.onclick=()=>{for(const x of node.children)x.setAttribute('aria-pressed',String(x===b));choose(key);render()}
   node.append(b)
  }
 }
 function render(more=false){
  if(!more)limit=12
  const q=query.value.trim().toLowerCase()
  if(!level.value||!level.validity.valid){out.textContent=i18n.text('Nhập cấp từ 1 đến 100','Enter a level from 1 to 100');return}
  const pool=data.mods[base].filter(([k,n,l,p,s,w])=>k==='normal'&&+w>0&&+l>=floor&&+l<=+level.value&&(!side||p===side)&&[n,s,data.vi[s]].join(' ').toLowerCase().includes(q)).sort((a,b)=>b[2]-a[2])
  out.innerHTML=part27('',dual27(pool.length+' dòng · cấp tối thiểu '+floor,pool.length+' rolls · minimum level '+floor))+pool.slice(0,limit).map(([,n,l,p,s])=>part27(dual27((p==='2'?'Hậu tố':'Tiền tố')+' · cấp '+l,(p==='2'?'Suffix':'Prefix')+' · level '+l),esc(n)+'<br>'+esc(tr(s)))).join('')
  if(pool.length>limit){const b=document.createElement('button');b.textContent=i18n.text('Xem thêm','Show more');b.onclick=()=>{limit+=12;render(true)};out.append(b)}
 }
 d.ontoggle=()=>{
  if(!d.open||d.querySelector('button'))return
  tabs(d.querySelector('.orbBases98'),Object.keys(data.mods).map(k=>[k,i18n.text(label(k).split(' · ')[0]+(k.startsWith('Body_')?' '+k.slice(13).replaceAll('_','/').toUpperCase():''),k.replaceAll('_',' '))]),base,v=>base=v)
  tabs(d.querySelector('.affix98'),[['',i18n.text('Tất cả','All')],['1',i18n.text('Tiền tố','Prefix')],['2',i18n.text('Hậu tố','Suffix')]],side,v=>side=v)
  level.oninput=query.oninput=()=>render();render()
 }
}
function itemInfo(n){
 const [g]=data.items[n],stats=data.lines[n]&&g!=='Orb'&&g!=='Fragment'?effects(n):''
 const variants=Object.keys(data.items).filter(v=>v!==n&&v.replace(/^(Lesser|Greater|Perfect) /,'')===n.replace(/^(Lesser|Greater|Perfect) /,''))
 return [n,g,pic(n)+(data.art[n]?'':'<small>Minh họa bằng Liquid Verisium</small>'),source90(n)+adviceHtml27(n,true)+application98(n)+
 '<section class="obtain42"><h4>'+dual27('Kiếm ở đâu và bằng cách nào','Where and how to obtain')+'</h4>'+acquisition42(n,g).map(([v,e,a,b])=>part27(dual27(v,e),dual27(a,b))).join('')+'</section>'+
 (stats&&data.lines[n]?'<details><summary>'+dual27('Đối chiếu theo phôi','Compare by base')+'</summary>'+stats+'</details>':'')+
 (variants.length?'<h4>Các cấp khác</h4>'+related(variants):'')]
}
function bindCards(rows=[],base){
 const nodes=[...root.querySelectorAll(tab==='Bảng giá đồ'?'.lootbox tbody tr':'.fcards article')]
 const panel=$('#fdetail')
 let current,original
 function show(info,el,focus=false){
 const [name,type,art,body]=info
 current?.classList.remove('fselected')
 current=el;el.classList.add('fselected')
 panel.hidden=false;delete panel.dataset.child
 panel.innerHTML='<div class="fhead"><small>'+esc(type)+'</small><button aria-label="Đóng chi tiết" class="fclose">×</button></div><div class="fhero">'+art+'<h3>'+esc(name)+'</h3></div><div class="fdesc">'+body+'</div>'
 bindOrb98(panel)
 panel.scrollTop=0
 $('.fclose').onclick=()=>{panel.hidden=true;current.classList.remove('fselected');current.querySelector('.fchoose')?.focus({preventScroll:true})}
 panel.querySelectorAll('[data-related]').forEach(b=>b.onclick=()=>{show(itemInfo(b.dataset.related),el,true);panel.dataset.child=b.dataset.related;$('.fdesc').insertAdjacentHTML('afterbegin','<button class="fback">← Quay lại</button>');$('.fback').onclick=()=>show(original,el,true)})
 if(focus&&matchMedia('(max-width:900px)').matches)$('.fclose').focus()
 }
 function info(j){
 if(tab==='Bảng giá đồ'){
 const [icon,name,...cols]=loot.flatMap(x=>x[2])[j]
 return [name,'Định giá tham khảo','<i class="loot'+icon+'"></i>',cols.map((v,i)=>'<h4>'+['Rác','Có tiền','Đắt'][i]+'</h4><p>'+esc(v)+'</p>').join('')+(gearKeys[j]&&tabs.includes('Chỉ số theo trang bị')?'<button id="fgear">Tra chỉ số '+esc(name)+'</button>':'')]
 }
 if(tab==='Hướng dẫn đập đồ'){const [n,materials]=guide27[j];return [n,tab,pic(materials[0]),recipe27(j)+related(materials)]}
 if(tab!=='Chỉ số theo trang bị')return itemInfo(rows[j][0])
 const [k,n,l,p,s,w,f]=rows[j]
 return [n||kinds[k],label(base),pic(data.art[n]?n:base)+(data.art[n]?'':'<small>Ảnh minh họa nhóm trang bị</small>'),'<small>'+esc(kinds[k])+' · Cấp '+l+(p==='1'?' · Tiền tố':p==='2'?' · Hậu tố':'')+'</small><div class="fstat">'+esc(tr(s))+'</div>'+originalText(s)+mod27(base,rows[j])+route27(k,base,l,w)+related([n])+(k==='normal'?'<p>Nhóm '+esc(f)+' · Trọng số '+esc(w)+'</p>'+related(['Orb of Transmutation','Orb of Augmentation','Regal Orb','Exalted Orb','Chaos Orb','Orb of Alchemy']):'')]
 }
 function select(j,focus){
 original=info(j);show(original,nodes[j],focus)
 if($('#fgear'))$('#fgear').onclick=()=>{open("Chỉ số theo trang bị");$('#fe').value=gearKeys[j];$('#fe').dispatchEvent(new Event('input',{bubbles:true}));root.scrollIntoView()}
 }
 nodes.forEach((el,j)=>{
 const target=el.querySelector(tab==='Bảng giá đồ'?'th span':'h3')
 const key=tab==='Bảng giá đồ'?null:tab==='Hướng dẫn đập đồ'?guide27[j][1][0]:tab==='Chỉ số theo trang bị'?(data.art[rows[j][1]]?rows[j][1]:base):rows[j][0]
 const txt=target.textContent.replace(' ↗','')
 target.innerHTML=(key?pic(key):target.querySelector('i').outerHTML)+'<button class="fchoose">'+esc(txt)+'</button>'
 el.querySelectorAll('a').forEach(a=>a.replaceWith(a.textContent.replace(' ↗','')))
 el.onclick=e=>{if(!e.target.closest('details'))select(j,true)}
 })
 panel.hidden=true
 if(nodes.length&&matchMedia('(min-width:901px)').matches)select(0,false)
}
matchMedia('(max-width:900px)').addEventListener('change',()=>{if(!root.hidden&&root.querySelector('#fdetail'))root.querySelector('#fdetail').hidden=true});root.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#fdetail')?.hidden)$('.fclose')?.click()})

// FORGE_SLOT_FACTS_START (generated from pinned upstream, see build_forge_slot_reference.py)
const slotFactData={"Boots":["Giày","Boots",[["Tốc độ di chuyển","Movement speed","%",1,[[1,10,10],[16,15,15],[33,20,20],[46,25,25],[65,30,30],[82,35,35]]],["Máu tối đa","Maximum life","+",1,[[1,10,19],[6,20,29],[16,30,39],[24,40,59],[33,60,79],[38,80,99],[46,100,119],[54,120,139],[60,140,159]]]]],"Gloves":["Găng tay","Gloves",[["Tốc độ đánh","Attack speed","%",2,[[1,5,7],[22,8,10],[37,11,13],[60,14,16]]],["Cấp mọi kỹ năng cận chiến","Level of all melee skills","+",2,[[5,1,1],[41,2,2]]]]],"Helmets":["Mũ","Helmets",[["Máu tối đa","Maximum life","+",1,[[1,10,19],[6,20,29],[16,30,39],[24,40,59],[33,60,79],[38,80,99],[46,100,119],[54,120,139],[60,140,159],[65,160,179]]],["Cấp mọi kỹ năng triệu hồi","Level of all minion skills","+",2,[[5,1,1],[41,2,2]]]]],"Amulets":["Dây chuyền","Amulets",[["Cấp mọi kỹ năng phép","Level of all spell skills","+",2,[[10,1,1],[41,2,2],[75,3,3]]],["Kháng mọi nguyên tố","All elemental resistances","+%",2,[[12,3,5],[26,6,8],[40,9,11],[54,12,14],[68,15,16],[80,17,18]]]]],"Shields":["Khiên","Shields",[["Máu tối đa","Maximum life","+",1,[[1,10,19],[6,20,29],[16,30,39],[24,40,59],[33,60,79],[38,80,99],[46,100,119],[54,120,139],[60,140,159],[65,160,179],[70,180,199]]],["Kháng lửa tối đa","Maximum fire resistance","+%",2,[[68,1,1],[81,3,3]]]]],"Quivers":["Ống tên","Quivers",[["Cấp mọi kỹ năng đạn đạo","Level of all projectile skills","+",2,[[5,1,1]]],["Tăng sát thương kỹ năng cung","Increased damage with bow skills","%",1,[[1,11,20],[16,21,25],[33,26,30],[46,31,35],[60,36,40],[81,41,45]]]]],"Foci":["Pháp khí","Foci",[["Hệ số nhân sát thương phép (more)","More spell damage (multiplicative)","%",1,[[1,10,12],[12,13,15],[25,16,17],[40,18,19],[55,20,21]]],["Cấp mọi kỹ năng phép","Level of all spell skills","+",1,[[33,1,1]]],["Tốc độ thi triển","Cast speed","%",2,[[1,9,12],[15,13,15],[30,16,18],[45,19,21],[60,22,24],[70,25,27]]]]]};
const slotFactSource='https://github.com/PathOfBuildingCommunity/PathOfBuilding-PoE2/blob/4ca8cb203a5220c38c9be970bf7124c62391b790/src/Data/ModItem.lua';
function factText(...a){return i18n.text(...a)}
function factOptions(){
 return Object.entries(slotFactData).map(([key,[vi,en]])=>'<option data-slotfact="'+key+'" value="'+key+'">'+esc(factText(vi,en))+'</option>').join('')
}
function factRender(key){
 const [, , metrics]=slotFactData[key], fv=$('#fl').value, ilvl=fv===''?null:Number(fv), side=$('#fp').value;
 const invalid=ilvl!==null&&(!Number.isInteger(ilvl)||ilvl<1||ilvl>100);
 const terms=norm($('#fq').value.trim()).split(/\s+/).filter(Boolean);
 const content=[];let cnt=0;
 for(const [vi,en,unit,kind,tiers] of metrics){
  const sl=kind===1?factText('Tiền tố','Prefix'):factText('Hậu tố','Suffix'), eligible=tiers.filter(([l])=>ilvl===null||l<=ilvl);
  if(invalid||(side&&Number(side)!==kind)||!terms.every(t=>norm([vi,en,sl].join(' ')).includes(t))||!eligible.length)continue;
  const val=(a,b)=>(unit.startsWith('+')?'+':'')+(a===b?a:a+'–'+b)+(unit.endsWith('%')?'%':'');
  const show=eligible.map(([level,a,b])=>'<li>ilvl ≥ '+level+': <strong>'+val(a,b)+'</strong></li>').join('');
  cnt+=eligible.length;
  content.push('<article class="slotfact-card"><small>'+esc(sl)+'</small><h3>'+esc(factText(vi,en))+'</h3><ul>'+show+'</ul></article>');
 }
 const cached=$('#fdetail');if(cached){cached.hidden=true;cached.replaceChildren()}
 const heading=invalid?factText('Nhập ilvl nguyên từ 1 đến 100.','Enter a whole item level from 1 to 100.'): cnt?factText(cnt+' mốc khớp bộ lọc.',cnt+' matching breakpoints.'):factText('Không có mốc đã đối chiếu khớp bộ lọc. Thử đổi loại dòng, ilvl hoặc từ khóa.','No verified breakpoint matches. Change side, item level or search.');
 $('#fcount').innerHTML='<strong>'+esc(heading)+'</strong><p>'+esc(factText('Đây là các dòng thường chọn lọc, không phải toàn bộ pool. ilvl là cấp vật phẩm, không phải cấp nhân vật; đủ ilvl không đảm bảo roll được. Không có xác suất đã xác minh.','Selected ordinary modifiers, not the whole pool. Item level is not character level; meeting it never guarantees a roll. Roll odds are unverified.'))+'</p><p class="fsub"><a target="_blank" rel="noopener noreferrer" href="'+slotFactSource+'">Path of Building · 4ca8cb2 ↗</a> · '+esc(factText('Số liệu game: Grinding Gear Games','Game data: Grinding Gear Games'))+'</p>';
 $('#fresults').innerHTML=content.join('');$('#fmore').hidden=true;
}
// FORGE_SLOT_FACTS_END
function open(i){
 tab=tabs.includes(i)?i:tabs[0]
 root.innerHTML='<div class="eyebrow">XƯỞNG RÈN / POE2</div><h2>Vật liệu & chỉ số trang bị</h2><div class="ftabs">'+tabs.map((t,j)=>'<button aria-pressed="'+(tab===t)+'">'+t+'</button>').join('')+'</div><div id="fbody"></div><p class="fsub">Dữ liệu cục bộ · 23/12/2026 · '+link('Modifiers','PoE2DB')+' · CC BY-NC-SA 3.0 · Có thể gồm vật phẩm cũ hoặc chưa mở trong league.</p>'
 const info90=document.createElement('p');info90.id='status90';info90.className='fsub';$('.ftabs').before(info90);report90()
 root.querySelectorAll('.ftabs button').forEach((b,j)=>b.onclick=()=>open(tabs[j]))
 prepare()
 if(tab==='Bảng giá đồ'){compare();bindCards();return}
 if(tab==='Hướng dẫn đập đồ'){$('#fbody').innerHTML='<div class="ffilters"><label>'+dual27('Chọn món hoặc thao tác','Pick equipment or action')+'<select id="jump27"><option value="">'+esc(i18n.text('Tất cả hướng dẫn','All guides'))+'</option>'+guide27.map(([t],j)=>'<option value="'+j+'">'+esc(i18n.text(t,j<guide.length?guideEN[j][0]:recipes27[j-guide.length][2]))+'</option>').join('')+'</select></label></div><div class="fcards">'+guide27.map(([t],j)=>'<article class="'+(j?'':'fwarn')+'"><h3>'+t+'</h3>'+recipe27(j)+'</article>').join('')+'</div>';bindCards()
 const jump=$('#jump27')
 jump.onchange=()=>{
  const cards=[...root.querySelectorAll('.fcards article')]
  cards.forEach((el,j)=>el.hidden=jump.value!==''&&+jump.value!==j)
  if(jump.value!=='')cards[+jump.value].querySelector('.fchoose').click()
 }
 return}
 const mod=tab==='Chỉ số theo trang bị'
 $('#fbody').innerHTML='<div class="ffilters"><label>Tìm tên hoặc hiệu ứng<input type="search" id="fq" placeholder="Ví dụ: '+(mod?'máu, kháng lửa, mana':'Orb, Rune, tên tiếng Anh')+'"></label>'+(mod?'<label>Trang bị<select id="fe">'+options(Object.fromEntries([...new Set(['Rings','Belts',...Object.keys(data.mods)])].map(k=>[k,label(k)])))+'<optgroup label="'+esc(factText('Dòng thường chọn lọc','Selected ordinary modifiers'))+'">'+factOptions()+'</optgroup></select></label><label>Nguồn<select id="fk"></select></label><label>Loại dòng<select id="fp"><option value="">Tất cả</option><option value="1">Tiền tố</option><option value="2">Hậu tố</option></select></label><label>ilvl · roll thường<input id="fl" type="number" min="1" max="100" placeholder="Mọi cấp"></label>':'')+'</div>'+(mod?'<p class="fsub">Cấp là cấp dòng trong dữ liệu. Bộ lọc ilvl chỉ áp dụng cho roll thường. Nguồn đặc biệt có điều kiện riêng. Trọng số không phải phần trăm.</p>':'')+'<div id="fcount" aria-live="polite"></div><div class="fcards" id="fresults"></div><button id="fmore">Xem thêm 36</button>'
 function source(){const key=$('#fe').value;if(Object.hasOwn(slotFactData,key)){$('#fk').innerHTML=options({'normal':factText('Dòng thường đã đối chiếu','Verified ordinary modifiers')});return}let pool=data.mods[key];$('#fk').innerHTML=options({'':'Tất cả nguồn',...Object.fromEntries(Object.entries(kinds).filter(([k])=>pool.some(r=>r[0]===k)))})}
 if(mod)source()
 else $('.ffilters').insertAdjacentHTML('beforeend','<label>Giai đoạn gợi ý<select id="stage27"><option value="">Mọi giai đoạn</option>'+stages27.map(([name],i)=>'<option value="'+i+'">'+name+'</option>').join('')+'</select></label>')
 $('.ffilters').oninput=e=>{if(e.target.id==='fe')source();limit=36;render()}
 $('#fmore').onclick=()=>{limit+=36;render()}
 limit=36;render()
}
function render(){
 const mod=tab==='Chỉ số theo trang bị',base=$('#fe')?.value
 if(mod&&Object.hasOwn(slotFactData,base)){factRender(base);return}
 let q=norm($('#fq').value.trim())
 if(mod&&q&&!Object.values(data.vi).some(t=>norm(t).includes(q)))for(const [vi,en] of Object.entries({'khang lua':'fire resistance','khang bang':'cold resistance','khang lanh':'cold resistance','khang set':'lightning resistance','khang hon mang':'chaos resistance','khang':'resistance','mau':'life','toc do danh':'attack speed','sat thuong':'damage','vat ly':'physical','chi mang':'critical','giap':'armour','ne tranh':'evasion','khien nang luong':'energy shield','suc manh':'strength','nhanh nhen':'dexterity','tri tue':'intelligence'}))q=q.replace(vi,en)
 const match=s=>q.split(/\s+/).every(w=>norm(s).includes(w))
 const rows=mod?data.mods[base].filter(([k,n,l,p,s,w,f])=>
 (!$('#fk').value||k===$('#fk').value)&&(!$('#fp').value||p===$('#fp').value)&&(k!=='normal'||!$('#fl').value||l<=+$('#fl').value)&&match([n,s,data.vi[s],kinds[k],f,method(k,base,l,w)].join(' '))):
 Object.entries(data.items).filter(([n,[g,d]])=>g===tab&&($('#stage27').value===''||adviceFor(n)[0]===+$('#stage27').value)&&match([n,d,data.vi[d],tip(n),description(n,d),...(data.lines[n]||[]).flat()].join(' ')))
 if(!mod&&q)rows.sort((a,b)=>Number(norm(b[0])===q)-Number(norm(a[0])===q))
 $('#fcount').innerHTML=rows.length?rows.length+' kết quả':'Không có kết quả. Thử bỏ bộ lọc hoặc tìm bằng tên tiếng Anh.'
 $('#fresults').innerHTML=rows.slice(0,limit).map(r=>{
 if(!mod){
 const [n,[g,d,path]]=r
 return '<article class="'+(/Extraction|Chance|Architect|Vaal Orb/.test(n)?'fwarn':'')+'"><small>'+esc(g)+'</small><h3>'+link(path,n)+'</h3>'+adviceHtml27(n)+'</article>'
 }
 const [k,n,l,p,s,w,f]=r,item=data.items[n]
 return '<article><small>'+esc(kinds[k])+(p==='1'?' · Tiền tố':p==='2'?' · Hậu tố':'')+' · Cấp '+l+'</small><h3>'+esc(tr(s))+'</h3><b>'+(item?link(item[2],n):esc(n))+'</b>'+(k==='normal'?modPreview27(base,k,p,l,f,w):'<p>'+esc(method(k,base,l,w))+'</p>')+(k==='normal'?'<div class="fsub">Trọng số '+esc(w)+' · '+esc(f)+'</div>':'')+(item&&item[1]?'<details><summary>Điều kiện & hiệu ứng</summary>'+fields27(n,false)+'</details>':'')+'</article>'
 }).join('')
 $('#fmore').hidden=rows.length<=limit
 bindCards(rows,base)
}
function method(k,b,l,w){
 if(k==='normal')return +w>0?'Thêm dòng ngẫu nhiên · Normal dùng Transmutation, Magic dùng Augmentation hoặc Regal, Rare dùng Exalted hoặc Chaos (thay dòng). Alchemy tạo Rare 4 dòng. '+(l<35?'Dùng bản thường để tránh sàn cấp cao hơn dòng này.':l<70?'Kiểm tra sàn cấp Greater và Perfect trước khi dùng.':''):'Trọng số 0, chưa xác nhận roll thường.'
 if(k==='destruction')return "Gắn Thrud’s Might vào vũ khí để mở nhóm Destruction. Viên này bị khóa Socket-bound."
 if(k==='soul')return "Gắn Medved’s Tending vào giáp thân để mở nhóm Soul. Viên này bị khóa Socket-bound."
 if(k.startsWith('breach_'))return 'The Genesis Tree · Chọn nhánh '+kinds[k].slice(7)+'. Đây là nhóm riêng của Breach.'
 if(k==='corruption_upgrade')return (b==='Rings'||b==='Belts'?'Kamasa':b.startsWith('Body')?'Kopec':'Yaomac')+"’s Orb of Sacrifice · Cần enchant tương ứng trên Rare, mất một dòng ngẫu nhiên."
 return ({essence:'Dùng đúng Essence trên phôi phù hợp. Kiểm tra dòng trống và nhóm trùng.',perfect_essence:'Dùng trên Rare. Có thể mất một dòng đang có.',bonded:'Hiệu ứng khi có Bonded tương ứng. Không tự cộng vào hiệu ứng gắn thường.',corrupted:'Có thể từ Vaal Orb. Kết quả ngẫu nhiên, đồ sẽ Corrupted.',desecrated:'Dùng vật liệu Desecration tương ứng rồi chọn dòng tại Well of Souls.',bloodmark:'Nguồn Bloodmark, không roll bằng Orb thường.'})[k]||(['Rune','SoulCore','Idol','UniqueRune','AbyssalEye'].includes(k)?'Gắn đúng viên vào lỗ tương thích. Kiểm tra giới hạn và Socket-Bound.':'Nguồn đặc biệt · '+kinds[k]+'. Không mặc định roll được bằng Exalted Orb.')
}
setInterval(()=>{if(!document.hidden)check90()},300000)
async function load(){
 if(!root.hidden)check90()
 if(!root.hidden&&!data){
 data=true
 root.textContent='Đang đọc dữ liệu…'
 try{const res=await fetch('/forge.json');data=await res.json();open(tabs[0])}
 catch{data=null;root.innerHTML='<button>Không tải được dữ liệu · Thử lại</button>';root.firstChild.onclick=load}
 }
}
new MutationObserver(load).observe(root,{attributes:true,attributeFilter:['hidden']})
load()
})()
