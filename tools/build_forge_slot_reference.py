"""Generate a narrow factual 1.0 PoE2 affix reference. No author text, weights or estimates shipped.
Usage: python build_forge_slot_reference.py ModItem.lua [forge.js ...]
Upstream data: Grinding Gear Games. PoB program license: MIT (see upstream).
"""
import argparse, hashlib, json, re
from pathlib import Path
SRC='https://github.com/PathOfBuildingCommunity/PathOfBuilding-PoE2/blob/4ca8cb203a5220c38c9be970bf7124c62391b790/src/Data/ModItem.lua'
DIGEST='6d765e23fd7da3b2731c809bfecb1e0ab9af0eb17d6ed855708580a50b2c31a0'
# key: vi, en, exact ordinary modifier id stem(s). No conditional/influence/special pools.
SLOTS={
'Boots': ('Giày','Boots','boots',['MovementVelocity','IncreasedLife']),
'Gloves': ('Găng tay','Gloves','gloves',['IncreasedAttackSpeed','GlobalMeleeSkillGemLevel']),
'Helmets': ('Mũ','Helmets','helmet',['IncreasedLife','GlobalMinionSpellSkillGemLevel']),
'Amulets': ('Dây chuyền','Amulets','amulet',['GlobalSpellGemsLevel','AllResistances']),
'Shields': ('Khiên','Shields','shield',['IncreasedLife','MaximumFireResist']),
'Quivers': ('Ống tên','Quivers','quiver',['GlobalProjectileSkillGemLevel','DamageWithBows']),
'Foci': ('Pháp khí','Foci','focus',['MoreSpellDamageOnFocus','GlobalSpellGemsLevelFociPrefix','IncreasedCastSpeed'])}
# Original bilingual descriptions; ranges are factual, not translated/copied third-party descriptions.
METRICS={
'MovementVelocity':('Tốc độ di chuyển','Movement speed','%'),
'IncreasedLife':('Máu tối đa','Maximum life','+'),
'IncreasedAttackSpeed':('Tốc độ đánh','Attack speed','%'),
'GlobalMeleeSkillGemLevel':('Cấp mọi kỹ năng cận chiến','Level of all melee skills','+'),
'GlobalMinionSpellSkillGemLevel':('Cấp mọi kỹ năng triệu hồi','Level of all minion skills','+'),
'GlobalSpellGemsLevel':('Cấp mọi kỹ năng phép','Level of all spell skills','+'),
'AllResistances':('Kháng mọi nguyên tố','All elemental resistances','+%'),
'MaximumFireResist':('Kháng lửa tối đa','Maximum fire resistance','+%'),
'GlobalProjectileSkillGemLevel':('Cấp mọi kỹ năng đạn đạo','Level of all projectile skills','+'),
'DamageWithBows':('Tăng sát thương kỹ năng cung','Increased damage with bow skills','%'),
'MoreSpellDamageOnFocus':('Hệ số nhân sát thương phép (more)','More spell damage (multiplicative)','%'),
'GlobalSpellGemsLevelFociPrefix':('Cấp mọi kỹ năng phép','Level of all spell skills','+'),
'IncreasedCastSpeed':('Tốc độ thi triển','Cast speed','%')}
def collect(raw):
 assert hashlib.sha256(raw).hexdigest()==DIGEST,'Unexpected upstream data version'
 mods={}
 for line in raw.decode().splitlines():
  m=re.match(r'\s*\["([^"]+)"\] = \{ type = "(Prefix|Suffix)", affix = "[^"]*", "([^"]+)".*?\blevel = (\d+), group = "([^"]+)", weightKey = \{ (.*?) \}, weightVal = \{ (.*?) \}',line)
  if m:
   mid,side,txt,level,group,keys,vals=m.groups()
   mods[mid]=(side,txt,int(level),dict(zip(re.findall(r'"([^"]+)"',keys),map(int,re.findall(r'\d+',vals)),strict=True)))
 out={}
 for slot,(vi,en,tag,stems) in SLOTS.items():
  rows=[]
  for stem in stems:
   vi_metric,en_metric,unit=METRICS[stem];tiers=[];side=None
   for mid,(kind,txt,level,rules) in mods.items():
    if not re.fullmatch(re.escape(stem)+r'\d+',mid) or rules.get(tag,0)<=0:continue
    # Only accept broad slot eligibility. Zero-valued rules before the slot may only target mutually exclusive other slots.
    previous=list(rules)[:list(rules).index(tag)]
    assert all(rules[k]>0 or k in {'amulet','ring','shield','quiver','focus','gloves','boots','helmet'} for k in previous),(slot,mid,previous)
    nums=list(map(int,re.findall(r'\d+',txt)));assert len(nums) in (1,2) and min(nums)>0,(mid,txt)
    assert side in (None,kind);side=kind
    tiers.append([level,nums[0],nums[-1]])
   assert tiers and side,(slot,stem); tiers.sort()
   assert len({z[0] for z in tiers})==len(tiers)
   rows.append([vi_metric,en_metric,unit,1 if side=='Prefix' else 2,tiers])
  out[slot]=[vi,en,rows]
 return out
JS=r"""
// FORGE_SLOT_FACTS_START (generated from pinned upstream, see build_forge_slot_reference.py)
const slotFactData=__FACTS__;
const slotFactSource='__SOURCE__';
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
"""
def edits(text,d):
 block=JS.replace('__FACTS__',json.dumps(d,ensure_ascii=False,separators=(',',':'))).replace('__SOURCE__',SRC)
 start='// FORGE_SLOT_FACTS_START';end='// FORGE_SLOT_FACTS_END'
 if start in text:
  a,b=text.index(start),text.index(end)+len(end);return text[:a]+block.strip()+text[b:]
 def rep(a,b):
  nonlocal text
  assert text.count(a)==1,('Missing/duplicate anchor:',a)
  text=text.replace(a,b)
 rep('function open(i){',block.strip()+'\nfunction open(i){')
 rep("const gearKeys=['Rings',null,'One_Hand_Maces','Wands',null,null,null,null,'Body_Armours_str','Belts']","const gearKeys=['Rings','Amulets','One_Hand_Maces','Wands',null,'Boots','Gloves','Helmets','Body_Armours_str','Belts']")
 rep("map(k=>[k,label(k)])))+'</select></label><label>Nguồn", "map(k=>[k,label(k)])))+'<optgroup label=\"'+esc(factText('Dòng thường chọn lọc','Selected ordinary modifiers'))+'\">'+factOptions()+'</optgroup></select></label><label>Nguồn")
 rep("function source(){let pool=data.mods[$('#fe').value];","function source(){const key=$('#fe').value;if(Object.hasOwn(slotFactData,key)){$('#fk').innerHTML=options({'normal':factText('Dòng thường đã đối chiếu','Verified ordinary modifiers')});return}let pool=data.mods[key];")
 rep("let q=norm($('#fq').value.trim())","if(mod&&Object.hasOwn(slotFactData,base)){factRender(base);return}\n let q=norm($('#fq').value.trim())")
 rep("if($('#fq'))render()", "if($('#fe')){for(const opt of $('#fe').querySelectorAll('[data-slotfact]')){const [v,e]=slotFactData[opt.value];opt.textContent=factText(v,e)}const opt=$('#fe').querySelector('optgroup');if(opt)opt.label=factText('Dòng thường chọn lọc','Selected ordinary modifiers');if(Object.hasOwn(slotFactData,$('#fe').value))$('#fk').options[0].text=factText('Dòng thường đã đối chiếu','Verified ordinary modifiers')}\n if($('#fq'))render()")
 return text
def main():
 p=argparse.ArgumentParser();p.add_argument('source',type=Path);p.add_argument('targets',type=Path,nargs='*');a=p.parse_args(); d=collect(a.source.read_bytes())
 for t in a.targets:
  raw=t.read_bytes();new=edits(raw.decode('utf-8'),d).encode('utf-8')
  if new!=raw:t.write_bytes(new)
 print('slots',len(d),'series',sum(len(v[2]) for v in d.values()),'breakpoints',sum(len(r[-1]) for v in d.values() for r in v[2]))
if __name__=='__main__':main()
