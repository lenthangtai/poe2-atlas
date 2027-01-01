// Run in a disposable Chrome profile (installed Chrome, no external packages).
// node tools/verify_combat_mechanics.cjs [--baseline] [https://.../]
// No build saves, imports, form apply or changes outside the temporary browser.
'use strict';
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),http=require('node:http'),{spawn}=require('node:child_process'),assert=require('node:assert/strict');
const delay=ms=>new Promise(r=>setTimeout(r,ms)),dir=fs.mkdtempSync(path.join(os.tmpdir(),'atlas-mechanics-proof-')),root=path.resolve(__dirname,'..');
const baseline=process.argv.includes('--baseline'),remote=process.argv.find(s=>/^https?:\/\//.test(s));
let chrome,ws,server,seq=0;const pending=new Map(),errors=[];
async function c(method,params={}){return new Promise((resolve,reject)=>{const id=++seq;pending.set(id,[resolve,reject]);ws.send(JSON.stringify({id,method,params}))})}
async function ev(expression){const v=await c('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(v.exceptionDetails)throw Error(v.exceptionDetails.exception?.description||v.exceptionDetails.text);return v.result.value}
async function wait(x){for(let n=0;n<300;n++){if(await ev(x))return;await delay(100)}throw Error('Missing UI '+x+' / '+await ev('document.title+" "+location.hash+" "+document.documentElement.lang+" "+document.querySelector("#atlasComboDetail")?.innerText.slice(0,160)'))}
const Q=s=>'document.querySelector('+JSON.stringify(s)+')',click=async s=>{await wait(Q(s));await ev(Q(s)+'.click()')};
const t=s=>ev(Q(s)+'.innerText');
async function input(s,v,event){await wait(Q(s));await ev('(()=>{const e='+Q(s)+';e.value='+JSON.stringify(v)+';e.dispatchEvent(new Event('+JSON.stringify(event)+',{bubbles:true}))})()')}
const skills=[
 ['Withering Presence','Spirit',['5%','10','Withering Disintegration','Blackflame'],['5%','10','Withering Disintegration','Blackflame'], ['/post/683/comment/1569','/us/Withered']],
 ['Essence Drain','Skill',['Chaos Hit','Dark Effigy','Withering Disintegration'],['Chaos Hit','Dark Effigy','Withering Disintegration'], ['/post/683/comment/1569','/us/Withered', '/us/Dark_Effigy']],
 ['Eviscerate','Skill',['Frenzy Charge','3 đòn','hai vũ khí','1.0.0c'],['Frenzy Charge','3 strikes','both weapons','1.0.0c'], ['/post/12865/comment/16932','/us/Eviscerate']],
 ['Whirling Assault','Skill',['Quarterstaff','1,5 giây','30%','không phải thời gian cố định'],['Quarterstaff','1.5 seconds','30%','not a fixed'], ['/post/683/comment/1831','/us/Whirling_Assault']]
];
async function check(url,width,lang){
 await c('Emulation.setDeviceMetricsOverride',{width,height:850,deviceScaleFactor:1,mobile:width<600});
 await c('Page.navigate',{url:url+'#skills'});await wait(Q('#skClass button'));await input('#buildLang17',lang,'change');await wait('document.documentElement.lang==='+JSON.stringify(lang));await click('#skClass button');
 for(const [skill,type,vi,en,links] of skills){
  await click('#skTypes [value='+type+']');await input('#skSearch',skill,'input');
  await wait(Q('#skDetail [data-guide-skill="'+skill+'"]'));
  const detail='#skDetail [data-guide-skill="'+skill+'"]',note=detail+' [data-skill-mechanic]';
  assert(await ev(Q(detail+' .skgHeader [data-skill-art="'+skill+'"]')+"?.dataset.artStatus==='exact'"),skill+' exact art');
  if(baseline){
   assert(!(await ev(Q(note))),skill+' unexpectedly has a mechanics note');
   const missing=skill==='Withering Presence'||skill==='Essence Drain'?'Withering Disintegration':skill==='Eviscerate'?'1.0.0c':lang==='vi'?'1,5 giây':'1.5 seconds';
   assert(!(await ev(Q(detail)+'?.innerText.includes('+JSON.stringify(missing)+')')),skill+' already displays precise mechanics');
  }else{
   await wait(Q(note));const text=await t(note);
   for(const word of (lang==='vi'?vi:en))assert(text.toLowerCase().includes(word.toLowerCase()),skill+' missing '+word);
   for(const suffix of links){
    const link=detail+' a[href*="'+suffix+'"]';await wait(Q(link));assert(await ev(Q(link)+'?.checkVisibility()'),skill+' source not visible');
   }
   assert(await ev('Array.from(document.querySelectorAll('+JSON.stringify(detail+' [data-mechanic-sources] a')+')).every(a=>a.rel==="noopener noreferrer")'));
   assert(await ev(Q(note)+'?.checkVisibility()'));
  }
  assert(await ev('document.documentElement.scrollWidth<=innerWidth+1'),'horizontal overflow');
 }
 // Exact unrelated notes retained, no global overlays.
 await input('#skSearch','Detonate','input');await wait(Q('#skDetail [data-guide-skill="Detonate"]'));
 assert(await ev(Q('#skDetail [data-skill-patch]')));
 assert(!(await ev(Q('#skDetail [data-skill-mechanic]'))));
 await input('#skSearch','Flame Wall','input');await wait(Q('#skDetail [data-guide-skill="Flame Wall"]'));
 assert(!(await ev(Q('#skDetail [data-skill-mechanic]'))));
 console.log('PASS',baseline?'baseline':'expanded',width,lang,'4 exact skills/art/sources, prior Detonate and Flame Wall unchanged, no overflow');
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
