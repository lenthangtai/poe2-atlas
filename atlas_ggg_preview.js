'use strict';
// Separate read-only viewer for GGG's experimental native game file (v1).
// No access to MyBuild, browser storage, fetch, ID mapping, or game state.
(() => {
 const MAX_BYTES=1024*1024, MAX_ROWS=12000, MAX_TEXT=350000;
 const fr=(vi,en)=>typeof window.atlasBuildText17==='function' ? window.atlasBuildText17(vi,en):document.documentElement.lang==='en'?en:vi;
 const allowed=(o,keys,p)=>{
  if(o===null||typeof o!=='object'||Array.isArray(o)||Object.getPrototypeOf(o)!==Object.prototype||Object.keys(o).some(k=>!keys.includes(k))) fail(p);
 };
 const fail=p=>{throw Error(fr('Tệp .build không hợp lệ tại ','Invalid .build file at ')+p+'.')};
 let nrows=0, ntext=0;
 function readText(v,p,max,id=false) {
  if(typeof v!=='string'||v.length>max||v.isWellFormed?.()===false||/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(v)||(id&&(!v.trim()||/[\r\n\t]/.test(v)||v!==v.trim()))) fail(p);
  ntext+=v.length;
  if(ntext>MAX_TEXT) fail('text limit');
 }
 function opt(o,k,p,fn){if(Object.hasOwn(o,k)&&o[k]!==null) fn(o[k],p+'.'+k)}
 function uint(v,p){if(!Number.isSafeInteger(v)||v<0||v>0xffffffff) fail(p)}
 function interval(v,p) {
  if(Array.isArray(v)) {
   // The published type is an array of uint; display it as supplied.
   if(!v.length||v.length>16) fail(p);
   v.forEach((x,i)=>uint(x,p+'['+i+']'));
  } else uint(v,p);
 }
 function rows(v,p,max,fn){
  if(!Array.isArray(v)||v.length>max) fail(p);
  nrows+=v.length;if(nrows>MAX_ROWS)fail('entry limit');
  v.forEach((x,i)=>fn(x,p+'['+i+']'));
 }
 const note=(v,p)=>readText(v,p,12000);
 const identifier=(v,p)=>readText(v,p,512,true);
 function component(v,p,extra=[],check=()=>{}) {
  if(typeof v==='string'){identifier(v,p);return}
  allowed(v,['id','level_interval','additional_text',...extra],p);
  identifier(v.id,p+'.id'); opt(v,'level_interval',p,interval);opt(v,'additional_text',p,note);check(v,p);
 }
 // JSON.parse alone silently takes the last duplicate key. This optional
 // structural scan runs after JSON.parse has accepted JSON syntax, rejecting
 // duplicate (including escaped) keys and overly deep documents.
 function confirmStructure(s){
  const token=/"(?:[^"\\]|\\[\s\S])*"|[{}\[\]:,]|[^ \r\n\t{}\[\]:,"]+/g,stack=[];
  for(let m;(m=token.exec(s));) {
   const s=m[0],top=stack[stack.length-1];
   if(s==='{'||s==='['){
    if(stack.length>=10)fail('depth limit');
    stack.push(s==='{'?{keys:new Set(),key:true}:null);continue;
   }
   if(s==='}'||s===']'){stack.pop();continue}
   if(!top)continue;
   if(s===','){top.key=true;continue}
   if(s[0]==='"'&&top.key){
    const key=JSON.parse(s);
    if(top.keys.has(key)||['__proto__','constructor','prototype'].includes(key))fail('duplicate/unsafe key');
    top.keys.add(key);top.key=false;
   }
  }
 }
 function parse(input){
  nrows=0;ntext=0;
  const raw=input.replace(/^\uFEFF/,'');
  let b;try{b=JSON.parse(raw)}catch{fail('JSON')}
  confirmStructure(raw);
  allowed(b,['name','author','link','description','ascendancy','passives','skills','inventory_slots'],'Build');
  readText(b.name,'Build.name',200);if(!b.name.trim())fail('Build.name');
  opt(b,'author','Build',(v,p)=>readText(v,p,200));opt(b,'description','Build',note);
  opt(b,'link','Build',(v,p)=>readText(v,p,2048));opt(b,'ascendancy','Build',identifier);
  opt(b,'passives','Build',(v,p)=>rows(v,p,8192,(x,where)=>component(x,where,['weapon_set'],(x,p)=>opt(x,'weapon_set',p,(v,p)=>{uint(v,p);if(v>2)fail(p)}))));
  opt(b,'skills','Build',(v,p)=>rows(v,p,256,(x,where)=>component(x,where,['support_skills'],(x,p)=>opt(x,'support_skills',p,(v,p)=>rows(v,p,64,component)))));
  opt(b,'inventory_slots','Build',(v,p)=>rows(v,p,512,(x,p)=>{
   allowed(x,['inventory_id','slot_x','slot_y','level_interval','unique_name','additional_text'],p);
   identifier(x.inventory_id,p+'.inventory_id');opt(x,'slot_x',p,uint);opt(x,'slot_y',p,uint);
   opt(x,'level_interval',p,interval);opt(x,'unique_name',p,identifier);opt(x,'additional_text',p,note);
  }));
  return b;
 }
 // Original minimal example. Use the identical serialized-file parser and rendering path.
 const sample=()=>JSON.stringify({
  name:fr('Ví dụ cấu trúc .build','Example .build structure'),
  passives:['strength89'],
  skills:[{id:'Metadata/Items/Gems/SkillGemEarthquake',support_skills:['Metadata/Items/Gems/SupportGemFastForward']}],
  inventory_slots:[{inventory_id:'Weapon1',additional_text:fr('Ví dụ ghi chú cho một ô.','Example note for one slot.')}]
 });
 const mount=()=>{
  const anchor=document.getElementById('exportBuild');
  if(!anchor||document.getElementById('gggPreviewPick'))return;
  const el=(tag,s=null,cls=null)=>{const x=document.createElement(tag);if(s!==null)x.textContent=s;if(cls)x.className=cls;return x};
  const pick=el('input'),trigger=el('button'),panel=el('section',null,'panel ggg-preview'),status=el('p',null,'sub'),clearBtn=el('button'),body=el('div');
  const demo=el('button'),hint=el('p',null,'sub');
  trigger.type=clearBtn.type=demo.type='button';
  demo.id='gggPreviewDemo';hint.id='gggPreviewHint';
  demo.dataset.l10nIgnore=hint.dataset.l10nIgnore='1';
  trigger.id='gggPreviewPick';pick.id='gggPreviewFile';pick.type='file';pick.hidden=true;pick.accept='.build,application/json';
  panel.id='gggPreviewPanel';panel.hidden=true;
  panel.dataset.l10nIgnore=trigger.dataset.l10nIgnore='1';
  status.id='gggPreviewStatus';status.setAttribute('role','status');status.setAttribute('aria-live','polite');
  clearBtn.id='gggPreviewClose';body.id='gggPreviewBody';trigger.setAttribute('aria-controls',panel.id);
  demo.setAttribute('aria-controls',panel.id);trigger.setAttribute('aria-describedby',hint.id);
  (document.getElementById('atlasBackupPick')||anchor).after(trigger,pick,demo);
  // Separate output, outside the MyBuild controls. Existing backup/import untouched.
  const last=anchor.parentElement.parentElement.nextElementSibling;
  if(last?.id==='atlasBackupPreview') last.after(hint,panel);
  else anchor.parentElement.parentElement.after(hint,panel);
  let current=null,error=null,seq=0,isDemo=false;
  const labels=()=>{
   trigger.textContent=fr('Xem .build trong game · chỉ đọc','Preview game .build · read only');
   demo.textContent=fr('Thử tệp .build mẫu','Try sample .build');
   hint.textContent=fr('Thư mục .build mặc định trên Windows: ','Default Windows .build folder: ')+'Documents › My Games › Path of Exile 2 › BuildPlanner';
   clearBtn.textContent=fr('Đóng bản xem','Close preview');
   panel.setAttribute('aria-label',fr('Xem hướng dẫn .build của game','Game .build guide preview'));
  };
  panel.append(status,clearBtn,body);
  function raw(v){return v===null||v===undefined?'—':Array.isArray(v)?JSON.stringify(v):String(v)}
  function field(node,label,value) {
   const p=el('p',null,'ggg-field');p.append(el('strong',label+': '),el('span',raw(value)));
   node.append(p);
  }
  function record(item,key='id',tag='li') {
   const rec=el(tag,null,'ggg-record'),o=typeof item==='string'?{id:item}:item;
   rec.append(el('strong',o[key],'ggg-id'));
   if(o.level_interval!=null) field(rec,'level_interval',o.level_interval);
   if(o.weapon_set!=null) field(rec,'weapon_set',o.weapon_set);
   if(o.additional_text!=null) field(rec,fr('Ghi chú nguồn (văn bản)','Source notes (plain text)'),o.additional_text);
   return rec;
  }
  function list(title,items,render,open=false) {
   const detail=el('details');detail.open=open;
   detail.append(el('summary',title+' ('+items.length+')'));
   if(items.length){const ul=el('ul',null,'ggg-record-list');const frag=document.createDocumentFragment();
    for(const item of items)frag.append(render(item));
    ul.append(frag);detail.append(ul);
   }else detail.append(el('p',fr('Không có mục trong tệp.','No entries in this file.'),'sub'));
   body.append(detail);
  }
  function show(){
   labels();body.replaceChildren();
   if(error){status.textContent=error;return}
   if(!current)return;
   const b=current,p=b.passives??[],s=b.skills??[],g=b.inventory_slots??[];
   const supportCount=s.reduce((n,v)=>n+(typeof v==='object'?(v.support_skills??[]).length:0),0);
   status.textContent=fr('Đã đọc đúng cấu trúc v1. Không xác minh ID theo bảng dữ liệu game, không nhập vào MyBuild.','V1 structure read. Game data IDs have not been verified. Nothing was imported into MyBuild.');
   if(isDemo)status.textContent=fr('Đây là ví dụ minh họa cấu trúc, không phải build khuyến nghị hoặc đã kiểm thử trong game. Không nhập vào MyBuild.','This sample illustrates the file structure. It is not a recommended or game-tested build. Nothing is imported into MyBuild.');
   body.append(el('h3',b.name),el('p',fr('Đây là hướng dẫn chỉ đọc. ID, khoảng cấp và số weapon_set (0–2) được giữ nguyên; không suy luận thành Set 1/2/3 của Atlas. Game chưa hỗ trợ meta gem trong định dạng này. Gợi ý trang bị không phải trang bị đã mặc hoặc roll/DPS. Nội dung chưa được kiểm thử trong game.','This is a read-only guide. IDs, levels and raw weapon_set codes (0–2) are preserved, not mapped to Atlas sets 1/2/3. The game format currently does not support meta gems. Inventory hints are not equipped items, rolls or DPS. Not tested in-game.'),'sub'));
   const summary=el('p',p.length+' '+fr('passive','passives')+' · '+s.length+' skills · '+supportCount+' supports · '+g.length+' '+fr('gợi ý đồ','equipment hints'),'ggg-count');
   body.append(summary);
   for(const key of ['author','ascendancy','description','link'])if(b[key]!=null)field(body,key,b[key]);
   list(fr('Passive · mã gốc','Passives · raw IDs'),p,item=>record(item),p.length<=12);
   list(fr('Kỹ năng và support · mã gốc','Skills & supports · raw IDs'),s,item=>{
    const rec=record(item),supports=typeof item==='object'?item.support_skills??[]:[];
    if(supports.length) {
     const ul=el('ul',null,'ggg-record-list');
     for(const support of supports)ul.append(record(support));
     rec.append(el('p',fr('Support trong tệp','Supports in file'),'sub'),ul);
    }return rec;
   },s.length<=10);
   list(fr('Gợi ý theo ô kho đồ (không phải gear đã mặc)','Inventory slot hints (not equipped gear)'),g,item=>{
    const rec=record(item,'inventory_id');
    field(rec,'slot_x',item.slot_x!=null?item.slot_x:fr('0 · mặc định, không ghi','0 · default, not supplied'));
    field(rec,'slot_y',item.slot_y!=null?item.slot_y:fr('0 · mặc định, không ghi','0 · default, not supplied'));
    if(item.unique_name!=null)field(rec,'unique_name',item.unique_name);
    return rec;
   },g.length<=8);
   const doc=el('a',fr('Tài liệu định dạng chính thức của GGG ↗','Official GGG format documentation ↗'));
   doc.href='https://www.pathofexile.com/developer/docs/game#build-planner-poe2-only';doc.target='_blank';doc.rel='noopener noreferrer';body.append(doc);
  }
  function reset(){seq++;current=null;error=null;pick.value='';body.replaceChildren();status.textContent='';panel.hidden=true}
  clearBtn.addEventListener('click',()=>{const origin=isDemo?demo:trigger;reset();isDemo=false;origin.focus()});
  demo.addEventListener('click',()=>{
   ++seq;pick.value='';isDemo=true;error=null;current=parse(sample());panel.hidden=false;show();
  });
  trigger.addEventListener('click',()=>{pick.value='';pick.click()});
  pick.addEventListener('change',async()=>{
   const f=pick.files?.[0],token=++seq;
   if(!f)return;
   isDemo=false;current=null;error=null;body.replaceChildren();panel.hidden=false;
   status.textContent=fr('Đang đọc tệp cục bộ…','Reading local file…');
   try{
    if(!/\.build$/i.test(f.name)||f.size<1||f.size>MAX_BYTES)throw Error(fr('Chỉ chọn tệp .build từ 1 byte đến 1 MiB.','Choose a .build file of 1 byte to 1 MiB.'));
    const next=parse(new TextDecoder('utf-8',{fatal:true}).decode(await f.arrayBuffer()));if(token!==seq)return;current=next;
   }catch(e){if(token!==seq)return;error=e.message||fr('Không đọc được tệp.','File could not be read.')}
   show();
  });
  labels();document.addEventListener('atlas-build-language',()=>{labels();if(!panel.hidden){if(isDemo)current=parse(sample());show()}});
 };
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});
 else mount();
})();