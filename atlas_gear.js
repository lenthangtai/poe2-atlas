'use strict';
// Atlas gear picker: screen-reader names, native modal and exported existing gear input contract.
const G16={set:1, library:null, loading:null, slot:null, chosen:null, shown:30, gold:null, phaseGear:null};
const GT16={'Body Armour':'Giáp thân','Helmet':'Mũ','Gloves':'Găng','Boots':'Giày','Shield':'Khiên','Ring':'Nhẫn','Belt':'Thắt lưng','Amulet':'Dây chuyền','One Hand Sword':'Kiếm một tay','Two Hand Sword':'Kiếm hai tay','One Hand Mace':'Chùy một tay','Two Hand Mace':'Chùy hai tay','Dagger':'Dao găm','Spear':'Giáo','Staff':'Pháp trượng','Quarterstaff':'Gậy võ','One Hand Axe':'Rìu một tay','Two Hand Axe':'Rìu hai tay','Claw':'Vuốt','Flail':'Chùy xích','Fishing Rod':'Cần câu','Wand':'Đũa phép','Sceptre':'Quyền trượng','Talisman':'Bùa biến hình','Bow':'Cung','Crossbow':'Nỏ','Quiver':'Bao tên','Focus':'Focus','Jewel':'Ngọc','Flask':'Bình','Charm':'Bùa'};
const SG16=['weapon','off','helm','chest','glove','boots','amulet','ringA','ringB','belt','life','mana','weapon','off','quiver','focus','jewelA','jewelB','charmA','charmB','charmC','ringC','charmD','charmE','charmF','weapon','off'];
const SL16=['Vũ khí','Tay phụ','Mũ','Giáp thân','Găng','Giày','Dây chuyền','Nhẫn trái','Nhẫn phải','Thắt lưng','Bình máu','Bình mana','Vũ khí','Tay phụ','Bao tên','Focus','Ngọc 1','Ngọc 2','Bùa 1','Bùa 2','Bùa 3','Nhẫn 3','Bùa 4','Bùa 5','Bùa 6','Vũ khí','Tay phụ'];
const SIL16={weapon:'M13 16 31 3 25 17 12.5 29l-2-2z M7 24l8 7 M10 28l-6 6',off:'M19 4l13 5-2 15-11 10-11-10L6 9z M19 10v18',helm:'M6 21C6 9 12 5 19 5s13 4 13 16l-6 7-2-11-5 3-5-3-2 11z M15 13h8',chest:'M12 5l7 4 7-4 8 10-5 5-3-4v15H12V16l-3 4-5-5z',glove:'M10 18l-3-9q1-3 3 0l4 7-2-11q1-2 3 0l3 10V4q2-2 3 0l1 11 3-8q2-2 3 1l-2 14 5-5q3-1 3 2l-9 13H14L7 21q-3-7 3-3z',boots:'M11 5h16l-3 14 6 5 4 2v5H5v-5l9-6z M12 11h12',amulet:'M5 5q14 21 28 0 M19 14l6 8-6 9-6-9z',ring:'M12 12l4-5h6l4 5-7 6z M13 14a10 10 0 1 0 12 0',belt:'M4 15q15 5 30 0v9Q19 29 4 24z M15 17h9v8h-9z',life:'M14 4h10v4h-2v6q7 7 7 15 0 5-10 5t-10-5q0-8 7-15V8h-2z M13 25h12',mana:'M14 4h10v4h-2v6q7 7 7 15 0 5-10 5t-10-5q0-8 7-15V8h-2z M13 25h12',quiver:'M8 32l13-21 7 4-13 20z M21 12l7-9m-3 12 7-10',focus:'M19 4l11 13-11 17L8 17z M8 17h22 M19 4v30',jewel:'M11 8h16l6 8-14 17L5 16z M5 16h28l-6-8 M11 8l8 25 8-25',charm:'M17 4h4v6h-4z M12 10h14l4 13-11 10L8 23z M19 15v10m-5-5h10'};
function sil16(k){
 const ns='http://www.w3.org/2000/svg',s=document.createElementNS(ns,'svg'),p=document.createElementNS(ns,'path');
 k=k.replace(/[A-F]$/,'');s.setAttribute('viewBox','0 0 38 38');s.setAttribute('aria-hidden','true');s.classList.add('g16glyph');p.setAttribute('d',SIL16[k]||SIL16.jewel);s.append(p);return s;
}
function trimGearArt16(im,art){
 const w=im.naturalWidth,h=im.naturalHeight;if(w<8||h<8||w>256||h>256)return null;
 const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});
 x.drawImage(im,0,0);const px=x.getImageData(0,0,w,h).data;
 // The workbook wrapped non-square thumbnails in opaque RGB(17,39,54) bars.
 // Require a full row/column of that exact color at the outer edge, never chroma-key the artwork.
 const pad=(i)=>px[i]===17&&px[i+1]===39&&px[i+2]===54&&px[i+3]===255;
 const col=(k)=>{for(let j=0;j<h;j++)if(!pad(4*(j*w+k)))return false;return true};
 const row=(j)=>{for(let k=0;k<w;k++)if(!pad(4*(j*w+k)))return false;return true};
 let l=0,r=w,t=0,b=h;while(l<r&&col(l))l++;while(r>l&&col(r-1))r--;while(t<b&&row(t))t++;while(b>t&&row(b-1))b--;
 if(r-l<4||b-t<4||(l===0&&r===w&&t===0&&b===h))return null;
 const out=document.createElement('canvas');out.width=r-l;out.height=b-t;out.getContext('2d').drawImage(im,l,t,r-l,b-t,0,0,r-l,b-t);
 return out.toDataURL('image/png');
}
const cleanArt16=new Map();
function gearImage16(art,k,label){
 const box=make('span',null,'g16pic');const empty=()=>box.replaceChildren(sil16(k));
 if(!Number.isInteger(art)||art<1){empty();return box}
 const im=make('img');im.alt=label||'';im.loading='lazy';im.decoding='async';im.dataset.gearArt=art;im.onerror=empty;
 const src='/art/item/'+art;
 if(!cleanArt16.has(art)){
  im.classList.add('g16artPending');
  im.onload=()=>{im.onload=null;let clean=cleanArt16.get(art);if(clean===undefined){try{clean=trimGearArt16(im,art)}catch{clean=null}cleanArt16.set(art,clean)}
   if(clean){im.dataset.gearArtClean='1';im.onload=()=>{im.onload=null;im.classList.remove('g16artPending')};im.src=clean}
   else im.classList.remove('g16artPending');
  };
 }
 const clean=cleanArt16.get(art);if(clean)im.dataset.gearArtClean='1';im.src=clean||src;box.append(im);return box;
}

function gearKind16(r){return r?.rarity==='base'?'Phôi trang bị · Base':'Trang bị độc bản · Unique'}
function equipmentGlyph16(r,k){
 if(!r?.type)return k;
 const t=r.type;
 if(t==='Bow'||t==='Crossbow')return 'bow';if(t.includes('Axe'))return 'axe';if(t.includes('Mace')||t==='Flail')return 'mace';
 if(t==='Wand'||t==='Staff'||t==='Quarterstaff'||t==='Sceptre'||t==='Spear')return 'staff';if(t==='Shield')return 'off';if(t==='Quiver')return 'quiver';if(t==='Focus')return 'focus';
 return k;
}
Object.assign(SIL16,{bow:'M26 4Q2 19 26 34L26 4M26 19h9l-4-4m4 4-4 4M27 19H8',axe:'M18 35V9M13 6q10 3 17-3v13q-11 2-17-3z',mace:'M10 34l16-19m-4 3-8-8 6-7 10 5-1 7z',staff:'M9 35l16-24m-1 5l-4-9 6-4 6 4-2 7z'});
function gearSprite16(r,k,alt=''){
 if(r?.baseArt16&&/^\/art\/base\/[a-f0-9]{24}\.webp$/.test(r.baseArt16)){
   const box=make('span',null,'g16pic'),im=make('img');im.alt=alt;im.loading='lazy';im.decoding='async';im.src=r.baseArt16;
   im.onerror=()=>box.replaceChildren(sil16(equipmentGlyph16(r,k)));box.append(im);return box
 }
 return gearImage16(r?.art,equipmentGlyph16(r,k),alt);
}
function baseStats16(r){
 if(r.rarity!=='base')return [];
 const stat=r.stats16||{},req=r.require16||{},blocks=[];
 const dl=make('dl',null,'g16baseStats');
 const line=(label,value)=>{dl.append(make('dt',label),make('dd',value))};
 for(const [k,n] of Object.entries({phys:'Vật lý',fire:'Lửa',cold:'Lạnh',light:'Sét',chaos:'Hỗn độn'}))
  if(Number.isFinite(stat[k+'Min'])&&Number.isFinite(stat[k+'Max']))line(n+' / '+({phys:'Physical',fire:'Fire',cold:'Cold',light:'Lightning',chaos:'Chaos'})[k],stat[k+'Min']+'–'+stat[k+'Max']);
 if(Number.isFinite(stat.aps))line('Đòn/giây · APS',String(stat.aps));
 if(Number.isFinite(stat.crit))line('Tỷ lệ chí mạng · Crit',stat.crit+'%');
 const require=Object.entries(req).map(([k,v])=>k==='level'?'Cấp '+v:v+' '+k.toUpperCase());
 if(require.length)line('Yêu cầu · Requirements',require.join(' / '));
 if(dl.childNodes.length)blocks.push(dl);
 const note=make('small','Thông số phôi, chưa tính affix hoặc roll.','g16baseNote');
 if(r.source16)note.append(' ',link('Nguồn PoB ↗',r.source16));
 if(r.baseArtSource16)note.append(' · ',link('Ảnh game ↗',r.baseArtSource16));
 else note.append(' · Chưa có ảnh chính xác cho phôi này.');
 blocks.push(note);return blocks;
}
let atlasGemManifest16,lookupGems16;
function loadAtlasGemManifest16(){
 if(!atlasGemManifest16)atlasGemManifest16=fetch('/atlas_gems_data.json?v=126',{credentials:'same-origin'}).then(r=>{
  if(!r.ok)throw Error('Không tải được danh mục gem');return r.json()
 }).then(cat=>{
  if(!Array.isArray(cat.items))throw Error('Danh mục gem không hợp lệ');
  const p=cat.extraArt;
  if(p&&!/^data:image\/webp;base64,[A-Za-z0-9+/=]+$/.test(p.src||''))delete cat.extraArt;
  // One shared CSS value avoids copying the whole base64 sprite into every card.
  if(cat.extraArt)document.documentElement.style.setProperty('--atlas-extra-gem-art','url("'+p.src+'")');
  return cat;
 }).catch(e=>{atlasGemManifest16=null;throw e});
 return atlasGemManifest16;
}
function gemSpriteGeometry16(entry,cat){
 if(!entry||!cat)return null;
 const p=cat.extraArt;
 if(p&&Number.isInteger(entry.b)&&entry.b>=0&&entry.b<p.count&&p.columns>0&&p.rows>0)return {i:entry.b,cols:p.columns,rows:p.rows,origin:'game-cache'};
 if(Number.isInteger(entry.a)&&entry.a>=0&&entry.a<cat.columns*cat.rows&&cat.columns>0&&cat.rows>0)return {i:entry.a,cols:cat.columns,rows:cat.rows,url:'./atlas_gems_art.png?v=17',origin:'ggg'};
 return null;
}
function applyGemSprite16(el,sprite,size){
 el.dataset.gemArtOrigin=sprite.origin;
 el.style.backgroundImage=sprite.origin==='game-cache'?'var(--atlas-extra-gem-art)':'url("'+sprite.url+'")';
 el.style.backgroundSize=(sprite.cols*size)+'px '+(sprite.rows*size)+'px';
 el.style.backgroundPosition=-(sprite.i%sprite.cols)*size+'px '+-Math.floor(sprite.i/sprite.cols)*size+'px';
}
function catalogGemArt16(id,wrap){
 if(!lookupGems16)lookupGems16=loadAtlasGemManifest16().then(cat=>({cat,items:new Map(cat.items.map(i=>[i.id,i]))})).catch(()=>{lookupGems16=null;return null});
 lookupGems16.then(g=>{
  const sprite=g&&gemSpriteGeometry16(g.items.get(id),g.cat);if(!sprite)return;
  const im=make('span',null,'g16catalogGem');im.setAttribute('aria-hidden','true');
  applyGemSprite16(im,sprite,48);wrap.replaceChildren(im);wrap.title='Ảnh game · Game artwork';wrap.style.removeProperty('display');
 });
}
function catalogMediaGear16(a){
 if(!['item','gem'].includes(a.kind))return null;
 if(a.kind==='item'&&a.item_art==null)return null;
 const pic=make('div',null,'g16catalogArt');pic.setAttribute('aria-hidden','true');
 if(a.kind==='item'){
  pic.append(gearImage16(a.item_art,'jewel',a.name||''));pic.title='Ảnh vật phẩm · Item artwork';
 }else{
  pic.style.display='none';catalogGemArt16(a.id,pic);
 }
 return pic;
}
function mountCatalogGearImage16(article,a){
 const img=catalogMediaGear16(a);if(!img)return;
 article.classList.add('g16withArt');article.prepend(img);
 const summary=article.querySelector('p');if(summary&&a.details)summary.textContent=cleanMechanics(a.details);
}
function input16(i){return Array.from(($('gear')||document).querySelectorAll('input[data-key]')).find(e=>e.dataset.key===GEAR[i])}
function itemText16(r){return r.rarity==='base'?(r.variant16?r.name+' · '+r.variant16:r.name):(r.dup?r.name+' · '+r.base:r.name)}
function matchRow16(value){
 if(!value||!G16.library)return null;
 return G16.library.find(r=>itemText16(r)===value)||G16.library.find(r=>r.name===value&&!r.dup)||null;
}
function slotMatch16(i,r){
 const t=r.type,k=SG16[i];if(k==='weapon')return ['UniqueWeapons','BaseWeapons'].includes(r.group);
 if(k==='off')return ['Shield','Focus','Quiver','Sceptre','One Hand Sword','One Hand Mace','One Hand Axe','Flail','Claw','Dagger','Spear'].includes(t);
 if(k==='life'||k==='mana')return t==='Flask'&&r.sub===(k==='life'?'Life':'Mana');
 return t===({helm:'Helmet',chest:'Body Armour',glove:'Gloves',boots:'Boots',amulet:'Amulet',ringA:'Ring',ringB:'Ring',ringC:'Ring',belt:'Belt',jewelA:'Jewel',jewelB:'Jewel',focus:'Focus',quiver:'Quiver',charmA:'Charm',charmB:'Charm',charmC:'Charm',charmD:'Charm',charmE:'Charm',charmF:'Charm'})[k]
}
async function loadGear16(){
 if(!G16.loading)G16.loading=get('gear-catalog').then(rows=>{if(!Array.isArray(rows))throw Error('Dữ liệu trang bị không hợp lệ');const counts=new Map();for(const r of rows){r.rarity||='unique';counts.set(r.name,(counts.get(r.name)||0)+1)};rows.forEach(r=>r.dup=r.rarity==='unique'&&counts.get(r.name)>1);G16.library=rows;return rows}).catch(e=>{G16.loading=null;throw e});
 return G16.loading;
}
function initGear16(){
 const b=$('gearBoard');if(!b||$('gearModal16'))return;
 const manual=$('gear');if(manual){const p=manual.previousElementSibling;if(p?.tagName==='P')p.remove();const wrapper=append(make('details',null,'g16manual'),make('summary','Nhập tay đồ rare hoặc ghi chú trang bị'));manual.before(wrapper);wrapper.append(manual)}
 const d=make('dialog',null,'g16dialog');d.id='gearModal16';d.setAttribute('aria-labelledby','gearModalTitle16');document.body.append(d);
 d.addEventListener('click',e=>{if(e.target===d&&e.clientX!==0){const q=d.getBoundingClientRect();if(e.clientX<q.left||e.clientX>q.right||e.clientY<q.top||e.clientY>q.bottom)d.close()}});
 d.addEventListener('close',()=>{if(d.open)return;const k=G16.slot;G16.slot=null;document.querySelector('#gearBoard [data-gear-slot="'+k+'"]')?.focus({preventScroll:true})});
}
// Use the existing exact-name game-art catalogue only for a recorded conditional item.
let conditionalArt147;
function sourceSlotArt147(tile,value){
 if(!value)return;
 conditionalArt147||=fetch('/buildArt43.json').then(r=>r.ok?r.json():null).catch(()=>null);
 conditionalArt147.then(a=>{
  if(!tile.isConnected||!a)return;
  const src=(a.gear?.[value]||a.unique?.[value])?.[1];
  if(typeof src!=='string'||src.length>250000||!/^data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(src))return;
  const pic=tile.querySelector('.g16pic');if(!pic)return;
  const im=make('img');im.alt=value;im.dataset.exactSourceArt='1';im.loading='eager';
  im.onload=()=>{if(tile.isConnected&&im.naturalWidth)pic.replaceChildren(im)};im.src=src;
 })
}
function gearTile16(i){
 const k=SG16[i],slot=GEAR[i],v=input16(i)?.value.trim()||'',r=matchRow16(v),t=btn('',()=>openGear16(i),'g16slot g16-'+k+(v?' g16used':'')),ord=Array.isArray(build?.gearPriority)?build.gearPriority.indexOf(slot):-1;
 t.dataset.gearSlot=i;t.setAttribute('aria-label',slot+' • '+(v||'Chọn trang bị bằng hình ảnh'));t.setAttribute('aria-haspopup','dialog');t.title=slot+(v?' · '+v:' · Chọn bằng hình ảnh');
 t.append(gearSprite16(r,k,''),make('small',SL16[i]));if(i>=21&&!r&&v)sourceSlotArt147(t,v);if(v)t.append(make('span',r?.name||v,'g16name'));if(ord>=0)t.append(make('b',String(ord+1),'g16ord'));return t;
}
async function fillGear(){
 const b=$('gearBoard');if(!b||!document.getElementById('gear')||typeof GEAR==='undefined')return;
 initGear16();syncConditionalGear146(savedFields('gear'));const rev=++gearRev;
 const render=()=>{if(rev!==gearRev)return;const n=Object.keys(savedFields('gear')).length;
 const head=append(make('div',null,'g16head'),append(make('div'),make('div','EQUIPMENT  /  LOADOUT','eyebrow'),make('h3','Bộ trang bị')),make('small',n+' / '+$('gear').querySelectorAll('input[data-key]').length+' ô đã điền','g16count'));
  const sw=make('div',null,'g16sets');sw.setAttribute('role','group');sw.setAttribute('aria-label','Bộ vũ khí');const options=[1,2,...(input16(25)||input16(26)?[3]:[])];G16.set=options.includes(build.equipmentView158)?build.equipmentView158:1;for(const n of options){const a=btn('Set '+n,()=>{G16.set=n;build.equipmentView158=n;collectPhase16();fillGear();requestAnimationFrame(()=>b.querySelector('.g16sets [aria-pressed="true"]')?.focus({preventScroll:true}))});a.setAttribute('aria-pressed',String(G16.set===n));sw.append(a)}
 const doll=make('div',null,'g16doll'),aux=make('div',null,'g16aux'),other=make('details',null,'g16manual');other.append(make('summary','Bao tên, Focus và ngọc'));const otherSlots=make('div',null,'g16extra');other.append(otherSlots);
 const loc=[G16.set===1?0:G16.set===2?12:25,2,6,3,G16.set===1?1:G16.set===2?13:26,7,8,4,9,5];loc.forEach(i=>doll.append(gearTile16(i)));[10,18,19,20,11].forEach(i=>aux.append(gearTile16(i)));[14,15,16,17].forEach(i=>otherSlots.append(gearTile16(i)));
 const conditional=make('section',null,'g16conditional146'),extra=make('div',null,'g16conditionalGrid146');
 const slots=EXTRA_GEAR146.map(s=>GEAR.indexOf(s)).filter(i=>input16(i)&&!thirdWeaponSlot158(GEAR[i]));
 conditional.hidden=!slots.length;
 if(slots.length){
  conditional.append(make('h4','Ô có điều kiện / Conditional slots'),make('small','Giữ đúng dữ liệu của từng mốc. Không coi ô có điều kiện là đang đeo hợp lệ nếu thiếu cơ chế mở khóa.'));
  for(const i of slots){
   const row=make('div',null,'g16conditionalRow146'),tile=gearTile16(i);
   tile.title=GEAR[i]+' · '+slotInfo146(GEAR[i]);const info=append(make('div',null,'g16conditionalText148'),make('b',input16(i)?.value.trim()||'Chưa chọn / Empty'),make('small',slotInfo146(GEAR[i])));row.append(tile,info);extra.append(row)
  }
  conditional.append(extra)
 }
 const pr=make('div',null,'g16priority');pr.append(make('strong','Ưu tiên trang bị'));const pp=(build?.gearPriority||[]).filter(s=>GEAR.includes(s)&&input16(GEAR.indexOf(s)));if(pp.length){pp.forEach((s,j)=>{const i=GEAR.indexOf(s),r=matchRow16(input16(i)?.value.trim()),a=btn('',()=>openGear16(i),'g16prio');a.title=(j+1)+'. '+s;a.setAttribute('aria-label','Ưu tiên '+a.title);a.append(gearSprite16(r,SG16[i],''),make('small',String(j+1)));pr.append(a)})}else pr.append(make('small','Chưa xếp ưu tiên. Mở một ô để đánh dấu.'));
  const source=build.sourceEquipment158;const provenance=source?.name||source?.variantId||source?.stage?make('p','Cấu hình nguồn đã nhập: '+(source.name||(Number.isInteger(source.index)?'Set '+(source.index+1):'Trang bị theo mốc'))+(source.stage?' · '+source.stage:'')+' · Chuyển bộ vũ khí không đổi giáp/trang bị chung.','sub'):null;const third=G16.set===3?make('p',slotInfo146('Bộ vũ khí 3 · Tay chính'),'sub'):null;
  b.replaceChildren(head,...(provenance?[provenance]:[]),make('p','Bấm vào một ô để xem ảnh và chỉ số các món cùng loại. Nhấp đúp ảnh để trang bị nhanh.','sub'),sw,...(third?[third]:[]),doll,aux,conditional,pr,other);
 };
 render();if(!G16.library){try{await loadGear16();render()}catch(e){if(rev===gearRev)b.append(make('p','Chưa tải được thư viện. Bấm một ô để thử lại.'))}}
}
function setSlot16(i,v){const p=input16(i);if(!p)return;p.value=v;p.dispatchEvent(new Event('input',{bubbles:true}));p.dispatchEvent(new Event('change',{bubbles:true}));fillGear()}
async function openGear16(i){
 if(i>=21&&!input16(i))return;
 initGear16();const d=$('gearModal16'),k=SG16[i];G16.slot=i;G16.shown=30;G16.chosen=null;
 const title=make('h2',GEAR[i]);title.id='gearModalTitle16';
 const close=btn('Đóng ×',()=>d.close());const top=append(make('header',null,'g16header'),append(make('div'),make('small','THƯ VIỆN TRANG BỊ','eyebrow'),title),close);
 const loading=make('p','Đang tải ảnh trang bị…','g16status');d.replaceChildren(top,loading);if(!d.open)d.showModal();
 let all;try{all=await loadGear16()}catch(e){if(G16.slot===i&&d.open)d.replaceChildren(top,make('p','Không tải được thư viện trang bị.'),btn('Thử lại',()=>openGear16(i)));return}
 if(G16.slot!==i||!d.open)return;
 const rows=all.filter(r=>slotMatch16(i,r)),query=make('input');query.type='search';query.placeholder='Tên món hoặc loại, ví dụ: kiếm';query.autocomplete='off';
 const rarity=make('select');rarity.add(new Option('Tất cả · All',''));if(rows.some(r=>r.rarity==='base'))rarity.add(new Option('Phôi · Base','base'));rarity.add(new Option('Độc bản · Unique','unique'));
 const type=make('select');type.add(new Option('Tất cả loại',''));[...new Set(rows.map(r=>r.type))].sort().forEach(t=>type.add(new Option(GT16[t]?GT16[t]+' · '+t:t,t)));
 const tools=append(make('div',null,'g16tools'),append(make('label','Tìm trang bị'),query),append(make('label','Loại · Weapon type'),type),append(make('label','Phôi hay unique'),rarity));
 const grid=make('div',null,'g16grid'),list=make('section',null,'g16list'),detail=make('section',null,'g16detail');detail.id='gearDetail16';detail.tabIndex=-1;
 const status=make('small',null,'g16status'),more=btn('Hiện thêm',()=>{G16.shown+=30;filter(false)});
 status.setAttribute('role','status');list.append(status,grid,more);const split=append(make('div',null,'g16split'),list,detail), footer=make('footer',null,'g16foot');
 const cur=input16(i)?.value.trim()||'';const current=make('span','Đang dùng: '+(cur||'chưa chọn'));const rem=btn('Tháo món',()=>{setSlot16(i,'');d.close()});rem.disabled=!cur;
 const pri=btn('',()=>{const s=GEAR[i],p=Array.isArray(build.gearPriority)?build.gearPriority.filter(x=>GEAR.includes(x)):[];build.gearPriority=p.includes(s)?p.filter(v=>v!==s):[...p,s];$('gear').dispatchEvent(new Event('input',{bubbles:true}));fillGear();labelPriority()});
 function labelPriority(){const n=(build.gearPriority||[]).indexOf(GEAR[i]);pri.textContent=n<0?'＋ Thêm vào ưu tiên':'Bỏ ưu tiên #'+(n+1);pri.setAttribute('aria-pressed',String(n>=0))}
 labelPriority();footer.append(current,pri,rem);
 const custom=make('details',null,'g16custom'),cust=make('input');cust.type='text';cust.maxLength=300;cust.placeholder='Tên đồ rare hoặc ghi chú của bạn';const apply=btn('Dùng tên này',()=>{if(!cust.value.trim())return;setSlot16(i,cust.value.trim());d.close()});apply.disabled=true;cust.oninput=()=>apply.disabled=!cust.value.trim();custom.append(make('summary','Món tự tạo / chưa có trong thư viện'),append(make('label','Tên hoặc mô tả'),cust),apply);
 function equip(r){
  if(!d.open||G16.slot!==i||!r||!slotMatch16(i,r))return;
  setSlot16(i,itemText16(r));d.close();say('Đã chọn '+r.name+' cho '+GEAR[i]);
 }
 function choose(r,scroll){
  G16.chosen=r?.id||null;
  grid.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.entry===G16.chosen)));
  if(!r){detail.replaceChildren(make('small','CHI TIẾT','eyebrow'),make('p','Chạm vào ảnh một món để xem chỉ số trước khi trang bị.'));return}
  const im=gearSprite16(r,k,r.name),lines=make('ul');(r.mods||[]).forEach(v=>lines.append(make('li',v)));if(!lines.children.length)lines.append(make('li',r.rarity==='base'?'Không có dòng implicit trong nguồn.':'Chưa có dòng chỉ số trong dữ liệu gốc.'));
  const use=btn('Trang bị món này',()=>equip(r),'primary');
  use.dataset.gearEquip=r.id;detail.replaceChildren(make('small',gearKind16(r),'eyebrow'),im,make('h3',r.name),make('span',[GT16[r.type]||r.type,r.rarity==='base'?r.variant16:r.base].filter(Boolean).join(' · '),'g16base'),use,...baseStats16(r),lines);
  window.renderGearRoll16?.(i,r,detail,d);
  if(scroll&&matchMedia('(max-width: 680px)').matches){detail.scrollIntoView({block:'nearest'});detail.focus({preventScroll:true})}
 }
 function filter(reset=true){
  if(reset)G16.shown=30;
  const a=rows.filter(r=>(!type.value||r.type===type.value)&&(!rarity.value||r.rarity===rarity.value)&&match(query.value,[r.name,r.base,r.type,GT16[r.type]||'',r.variant16||''].join(' ')));
  const batch=a.slice(0,G16.shown);
  status.textContent=(a.length?('Đang hiện '+batch.length+' / '+a.length+' phiên bản'):'Không có món khớp')+' · Thư viện cục bộ';
  grid.replaceChildren(...batch.map(r=>{const b=btn('',()=>choose(r,true),'g16card');b.setAttribute('aria-label',r.name+' · '+(r.variant16||r.base));b.dataset.rarity=r.rarity;b.dataset.entry=r.id;b.title='Bấm để xem chỉ số; nhấp đúp để trang bị';b.addEventListener('dblclick',e=>{e.preventDefault();equip(r)});b.setAttribute('aria-pressed',String(G16.chosen===r.id));b.append(gearSprite16(r,k),make('b',r.name),make('small',r.rarity==='base'?(r.variant16||GT16[r.type]||r.type):r.base));return b}));
  more.hidden=batch.length>=a.length;more.textContent='Hiện thêm '+Math.min(30,a.length-batch.length)+' món';
  if(G16.chosen&&!a.some(r=>r.id===G16.chosen))choose(null,false);
 }
 d.replaceChildren(top,tools,make('p','Bấm một lần để xem chỉ số. Nhấp đúp để trang bị ngay.','g16hint'),split,footer,custom);query.oninput=()=>filter();type.onchange=()=>filter();rarity.onchange=()=>filter();filter();choose(matchRow16(cur),false);
 if(matchMedia('(min-width: 681px)').matches)query.focus({preventScroll:true});else close.focus({preventScroll:true});
}
document.addEventListener('DOMContentLoaded',initGear16,{once:true});
