// Run in a disposable Chrome profile (installed Chrome, no external packages).
// node tools/verify_fire_infusion.cjs [--baseline] [https://.../]
// No build saves, imports, form apply or changes outside the temporary browser.
'use strict';
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),http=require('node:http'),{spawn}=require('node:child_process'),assert=require('node:assert/strict');
const delay=ms=>new Promise(r=>setTimeout(r,ms)),dir=fs.mkdtempSync(path.join(os.tmpdir(),'atlas-infusion-proof-')),root=path.resolve(__dirname,'..');
const baseline=process.argv.includes('--baseline'),remote=process.argv.find(s=>/^https?:\/\//.test(s));
let chrome,ws,server,seq=0;const pending=new Map(),errors=[];
async function c(method,params={}){return new Promise((resolve,reject)=>{const id=++seq;pending.set(id,[resolve,reject]);ws.send(JSON.stringify({id,method,params}))})}
async function ev(expression){const v=await c('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(v.exceptionDetails)throw Error(v.exceptionDetails.exception?.description||v.exceptionDetails.text);return v.result.value}
async function wait(x){for(let n=0;n<300;n++){if(await ev(x))return;await delay(100)}throw Error('Missing UI '+x+' / '+await ev('document.title+" "+location.hash+" "+document.documentElement.lang+" "+document.querySelector("#atlasComboDetail")?.innerText.slice(0,160)'))}
const Q=s=>'document.querySelector('+JSON.stringify(s)+')',click=async s=>{await wait(Q(s));await ev(Q(s)+'.click()')};
const t=s=>ev(Q(s)+'.innerText');
async function input(s,v,event){await wait(Q(s));await ev('(()=>{const e='+Q(s)+';e.value='+JSON.stringify(v)+';e.dispatchEvent(new Event('+JSON.stringify(event)+',{bubbles:true}))})()')}
const recipes=[
 ["Living Bomb|Fireball","Living Bomb → Fireball",2],
 ["Flame Wall|Fireball","Flame Wall → Fireball",2],
 ["Cast on Elemental Ailment|Living Bomb|Fireball","Cast on Elemental Ailment → Fireball → Living Bomb → Fireball",4]
];
function checkCopy(key,desc,lang){
 const [text,requirements]=desc;
 const v=lang==='vi',meta=key.startsWith('Cast on Elemental');
 if(key==='Flame Wall|Fireball'){
  assert.equal(text,v?'Đặt tường lửa giữa nhân vật và địch. Bắn Fireball xuyên tường để đạn được cộng sát thương lửa; bản thân tường không cấp Fire Infusion.':'Place the wall between you and your target. Fire a Fireball through it for added fire damage. The wall itself does not grant a Fire Infusion.');
  assert.equal(requirements,v?'Điều kiện: Đạn phải xuyên vùng tường trước khi chạm mục tiêu. Hai phép ở hai nhóm riêng.':'Requirements: The projectile must travel through the wall before impact. These are separate skill groups.');
  return;
 }
 if(baseline){assert(text.includes(v?'nhặt tàn dư':meta?'collect the remnant':'pick up the fire remnant'));return;}
 for(const word of [v?'thu tự động':'automatically collect',v?'hạ mục tiêu':'kill',v?'va chạm':'on impact','Fire Infusion',v?'vòng đạn phụ':'ring of smaller bolts'])assert(text.toLowerCase().includes(word.toLowerCase()),key+' missing '+word);
 for(const word of ['1.0.0c',v?'rất xa':'very far',v?'không cần chạy tới nhặt':'manual pickup is not required'])assert(requirements.includes(word),key+' missing '+word);
 assert(!text.includes('nhặt tàn dư')&&!text.includes('pick up the fire remnant')&&!text.includes('collect the remnant and cast'));
 if(meta){
  for(const word of ['Energy','Ignite','Freeze','Shock','Cast on Elemental Ailment','Living Bomb'])assert(text.includes(word));
  for(const word of ['Spirit',v?'không phải Support của Fireball':'not in Fireball as a support',v?'Không bảo đảm mỗi Hit':'Not every hit'])assert(requirements.includes(word));
 }else assert(requirements.includes(v?'Hai phép bấm riêng':'two spells are manually cast'));
}
async function check(url,width,lang){
 await c('Emulation.setDeviceMetricsOverride',{width,height:850,deviceScaleFactor:1,mobile:width<600});
 await c('Page.navigate',{url:url+'#build'});await wait(Q('#buildLang17'));await input('#buildLang17',lang,'change');await wait('document.documentElement.lang==='+JSON.stringify(lang));await click('[data-planner=skills]');
 await wait(Q('#atlasComboPlanner'));if(!await ev(Q('#atlasComboPlanner')+'.open'))await click('#atlasComboPlanner summary');await input('#atlasComboSearch','Fireball','input');
 for(const [key,label,icons] of recipes){
  let select='Array.from(document.querySelectorAll("#atlasComboResults .acp-choices button")).find(b=>b.innerText==='+JSON.stringify(label)+')';await wait('!!('+select+')');await ev('('+select+').click()');await wait(Q('#atlasComboDetail')+'.dataset.acpRoute==='+JSON.stringify(key));
  const copy=await ev('Array.from(document.querySelectorAll("#atlasComboDetail > p"),p=>p.innerText)');assert(copy.length>=2,key);checkCopy(key,copy.slice(0,2),lang);
  // Exact art cells are taken from the game catalog, not generated stand-ins.
  await wait('document.querySelectorAll("#atlasComboDetail .acp-steps .acp-icon").length==='+icons);
  assert(await ev('Array.from(document.querySelectorAll("#atlasComboDetail .acp-steps .acp-icon")).every(i=>getComputedStyle(i).backgroundImage!=="none")'));
  const modes=await ev('Array.from(document.querySelectorAll("#atlasComboDetail .acp-steps li small"),e=>e.innerText)');
  if(key.startsWith('Cast on Elemental')){
   assert(modes.includes(lang==='vi'?'Phép do Meta kích':'Meta-triggered spell'));
   assert(await ev('document.querySelector("#atlasComboDetail").innerText.includes('+JSON.stringify(lang==='vi'?'Không tự ghi thành các nhóm skill thường':'not converted into ordinary skill groups')+')'));
   assert(await ev('!document.querySelector("#atlasComboApply")||document.querySelector("#atlasComboApply").disabled'));
  }
  if(!baseline&&key!=='Flame Wall|Fireball'){
   await click('#atlasComboDetail details summary');
   for(const id of ['/post/683/comment/1569','/post/12865'])assert(await ev(Q('#atlasComboDetail details a[href*="'+id+'"]')+'?.checkVisibility()'));
  }
  assert(await ev('document.documentElement.scrollWidth<=innerWidth+1'),'horizontal overflow');
 }
 console.log('PASS',baseline?'baseline':'corrected',width,lang,'3 recipe cards, exact icons, meta preview-only, no overflow');
}
(async()=>{
 let url=remote;
 if(!url){server=http.createServer((req,res)=>{let f=new URL(req.url,'http://127.0.0.1').pathname.replace(/^\/poe2-atlas\//,'');if(f==='')f='index.html';if(!/^[a-z0-9_][a-z0-9_.-]*\.(html|js|css|bin|png|webp)$/i.test(f)){res.writeHead(404);return res.end()}const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp','.png':'image/png'};const file=path.join(root,f);if(!fs.existsSync(file)){res.writeHead(404);return res.end()}res.writeHead(200,{'content-type':mime[path.extname(f)]||'application/octet-stream'});fs.createReadStream(file).on('error',()=>res.destroy()).pipe(res)});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));url='http://127.0.0.1:'+server.address().port+'/poe2-atlas/';}
 if(!url.endsWith('/'))url+='/';
 chrome=spawn(process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--disable-extensions','--disable-gpu','--disable-background-networking','--no-first-run','--no-default-browser-check','--remote-debugging-port=0','--user-data-dir='+dir,'about:blank'],{stdio:'ignore',windowsHide:true});
 for(let n=0;!fs.existsSync(path.join(dir,'DevToolsActivePort'))&&n<130;n++)await delay(100);
 const port=fs.readFileSync(path.join(dir,'DevToolsActivePort'),'utf8').split('\n')[0],tab=(await(await fetch('http://127.0.0.1:'+port+'/json/list')).json()).find(t=>t.type==='page');ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});ws.onmessage=({data})=>{const m=JSON.parse(data);if(m.id){const p=pending.get(m.id);if(p){pending.delete(m.id);m.error?p[1](Error(m.error.message)):p[0](m.result)}}else if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text);else if(m.method==='Network.requestWillBeSent'&&m.params.request.method==='POST'&&m.params.request.url.startsWith(url))errors.push('unexpected POST '+m.params.request.url)};
 await c('Page.enable');await c('Runtime.enable');await c('Network.enable');if(!remote)await c('Network.setBlockedURLs',{urls:['https://*']});console.log('Headless',await ev('navigator.userAgent'),url);
 for(const w of [1440,390])for(const l of ['vi','en'])await check(url,w,l);
 assert.deepEqual(errors,[]);console.log('PASS 4/4, no JS exceptions or POST');
})().catch(e=>{console.error(e.message,errors);process.exitCode=1}).finally(async()=>{if(ws&&ws.readyState===1){ws.send(JSON.stringify({id:++seq,method:'Browser.close'}));ws.close()}if(server){server.close();server.closeAllConnections()}if(chrome)await Promise.race([new Promise(r=>chrome.once('exit',r)),delay(1800)]);if(chrome&&chrome.exitCode===null)chrome.kill()});
