'use strict';
// Run against the existing Atlas launcher, never the user's browser or SQLite saves.
// node qa-passive-csv.cjs [--baseline] [http://127.0.0.1:8765/]
const fs=require('fs'),path=require('path'),os=require('os'),assert=require('node:assert/strict'),{spawn}=require('child_process');
const host=process.argv.find(v=>/^https?:\/\//.test(v))||'http://127.0.0.1:8765/',baseline=process.argv.includes('--baseline');
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'atlas-csv-')),out=path.join(tmp,'downloads'),profile=path.join(tmp,'chrome');
fs.mkdirSync(out);let ws,ch,id=0,pending=new Map(),errors=[],posts=[],count=0;const delay=t=>new Promise(r=>setTimeout(r,t)),q=JSON.stringify;
const call=(method,params={})=>new Promise((resolve,reject)=>{pending.set(++id,{resolve,reject});ws.send(q({id,method,params}))});
const js=async expression=>{let r=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value};
const wait=async fn=>{let e;for(let i=0;i<180;i++){try{let r=await fn();if(r)return r}catch(x){e=x}await delay(100)}throw Error('Timeout '+fn+' '+(e?.message||''))};
const wb=x=>js('(()=>{'+x+'})()');
async function download(selector,file){
 const target=path.join(out,file);if(fs.existsSync(target))fs.unlinkSync(target);
 await js("document.querySelector("+q(selector)+").click()");
 await wait(()=>fs.existsSync(target)&&fs.statSync(target).size>0);return fs.readFileSync(target)
}
function parseCsv(text){
 let rows=[],row=[],cell='',quo=false;
 for(let i=0;i<text.length;i++){let c=text[i];if(quo){if(c==='"'&&text[i+1]==='"'){cell+='"';i++}else if(c==='"')quo=false;else cell+=c}
 else if(c==='"')quo=true;else if(c===','){row.push(cell);cell=''}else if(c==='\r'&&text[i+1]==='\n'){row.push(cell);rows.push(row);row=[];cell='';i++}else cell+=c}
 assert.equal(quo,false);row.push(cell);rows.push(row);return rows
}
const first=['Class','Nhánh','ID','Passive','Loại','Chỉ số'],extra=['Mốc','ID mốc','Phạm vi'];
async function check(label,expect,legacy=false){
 const oldRows=await js("JSON.parse(JSON.stringify([...selected].map(id=>nodeBy.get(id)).filter(Boolean).map(n=>[build.class,branch19(n)||'Cây chung',n[0],nodeName19(n),n[3],nodeStats19(n)])))");
 const b=await download('#exportNodes','poe2-passive.csv');assert.equal(b.subarray(0,3).toString('hex'),'efbbbf');const raw=new TextDecoder('utf-8',{fatal:true}).decode(b),[header,...data]=parseCsv(raw);
 const active=await js("({label:active16().label,id:active16().id,scope:{common:[...selected],set1:build.weaponNodes?.[1]||[],set2:build.weaponNodes?.[2]||[],set3:build.weaponNodes?.[3]||[]}})");
 const safe=v=>typeof v==='string'&&/^[\t\r\n =+\-@]/.test(v)?"'"+v:String(v??'');
 assert.deepEqual(header.slice(0,6),first);const common=active.scope.common.length;
 for(let i=0;i<oldRows.length;i++)assert.deepEqual(data[i].slice(0,6),oldRows[i].map(safe),label+' legacy cells');
 if(legacy){assert.equal(header.length,6);assert.equal(data.length,common)}
 else{assert.deepEqual(header,[...first,...extra]);let desired=[];for(const [scope,ids] of Object.entries(active.scope))for(const key of new Set(ids))desired.push([String(key),safe(active.label),active.id,scope]);assert.deepEqual(data.map(r=>[r[2],...r.slice(6)]),desired,label+' actual scope/labelling/order');assert.ok(data.every(r=>r.length===9));}
 if(expect!==null)assert.equal(data.length,expect,label);
 count++;console.log(JSON.stringify({label,count:data.length,common,sets:[1,2,3].map(i=>active.scope['set'+i].length),legacy}));
 return {rows:data,active};
}
(async()=>{
 const exe=process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe';
 ch=spawn(exe,['--headless=new','--disable-extensions','--disable-gpu','--disable-background-networking','--no-default-browser-check','--no-first-run','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{stdio:'ignore',windowsHide:true});
 const port=await wait(()=>{const f=path.join(profile,'DevToolsActivePort');return fs.existsSync(f)&&fs.readFileSync(f,'utf8').split('\n')[0]});const targets=await(await fetch('http://127.0.0.1:'+port+'/json/list')).json();ws=new WebSocket(targets.find(x=>x.type==='page').webSocketDebuggerUrl);
 await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});ws.onmessage=async({data})=>{const m=JSON.parse(data);if(m.id){let a=pending.get(m.id);if(a){pending.delete(m.id);m.error?a.reject(Error(m.error.message)):a.resolve(m.result)}}else if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text);else if(m.method==='Fetch.requestPaused'){const e=m.params;if(e.request.method!=='GET'&&e.request.method!=='HEAD'){posts.push(e.request.method+' '+e.request.url);await call('Fetch.failRequest',{requestId:e.requestId,errorReason:'BlockedByClient'})}else await call('Fetch.continueRequest',{requestId:e.requestId})}};
 await call('Page.enable');await call('Runtime.enable');await call('Network.enable');await call('Network.setBlockedURLs',{urls:['https://*']});await call('Fetch.enable',{patterns:[{urlPattern:host+'api/*'}]});await call('Browser.setDownloadBehavior',{behavior:'allow',downloadPath:out});
 const rows=(await(await fetch(host+'api/guides28')).json()).items;const g=rows.find(x=>x.url==='https://exilesmith.com/en/builds/tactician');assert.ok(g);const p=g.phases.find(p=>p.level===98);assert.ok(p);
 const duel=rows.find(x=>x.url.endsWith('/cyclone-duelist-build-leveling-starter'))?.phases?.find(v=>v.name==='Lvl 46-65'&&v.nodes?.includes(50042)&&v.weaponNodes?.['1']?.length);
 assert.ok(duel,'genuine Master at Arms stage with Third weapon-set unlock 50042');
 for(const [w,h,m] of [[1440,900,false],[390,844,true]]){
 await call('Emulation.setDeviceMetricsOverride',{width:w,height:h,mobile:m,deviceScaleFactor:1});await call('Page.navigate',{url:host+'?passive-csv='+Date.now()+'#guides'});await wait(()=>js("document.querySelector('#guides #results28 button[data-guide]')!==null"));
 await wb("const e=document.querySelector('#guides input[type=search]');e.value="+q(g.title)+";e.dispatchEvent(new Event('input',{bubbles:true}));");
 const find="[...document.querySelectorAll('#guides #results28 button[data-guide]')].find(b=>b.dataset.guide==="+q(g.url)+")";await wait(()=>js("!!"+find));await js(find+".click()");await wait(()=>js("Boolean(document.querySelector('#guides .readerData133'))"));await js("document.querySelector('#guides .detail28 button.primary').click()");await wait(()=>js("!document.querySelector('[data-page=build]').hidden && build.link==="+q(g.url)+" && build.level===98"));
 const imported=await js("({common:[...selected],sets:build.weaponNodes})");assert.deepEqual(imported.common,p.nodes);assert.deepEqual(imported.sets,p.weaponNodes);
 let srcN=p.nodes.length,n1=p.weaponNodes[1].length,n2=p.weaponNodes[2].length;assert.deepEqual([n1,n2],[20,20]);await check(w+' Tactician actual',baseline?srcN:srcN+n1+n2,baseline);
 if(baseline)continue;
 assert.match(await js("document.querySelector('#exportNodes').textContent"),/mốc đang xem|current stage/i);
 // Add a real Master at Arms phase to this disposable test draft. Its gate node 50042 is allocated.
 // Exercise the enabled Set 3 selector and the game-valid allocated Set1 path via the normal planner mutator.
 await wb("const d="+q(duel)+";const c=pack16(' =Thử,\"mốc\"\\nB',{...build,class:d.class,branch:d.branch,nodes:d.nodes,weaponNodes:d.weaponNodes,level:d.level});const only=pack16('Common only',build);only.data.weaponNodes={};only.data.equipmentView158=3;only.data.gear={...only.data.gear,'Bộ vũ khí 3 · Tay chính':'Equipment only'};build.phases.push(c,only);drawPhase16();");
 await js("document.querySelectorAll('#phaseStrip [data-phase]')[1].click()");await wait(()=>js("active16().label.includes('Thử')"));assert.ok(await wb("treeWeapon19();return selected.has(50042)&&!$('passiveWeapon19').options[3].disabled"));
 await wb("const e=$('passiveWeapon19');e.value='3';e.dispatchEvent(new Event('change',{bubbles:true}));if(weaponScope19!=='3')throw Error('Set3 selector failed');for(const id of build.weaponNodes['1'])setPicked19(nodeBy.get(id),true);treeWeapon19();");
 assert.deepEqual(await js("build.weaponNodes['3']"),duel.weaponNodes['1']);let mixed=await check(w+' unlocked Master at Arms Set3 overlap plus CSV quotes/LF/Unicode/formula',duel.nodes.length+duel.weaponNodes['1'].length*2);
 assert.ok(mixed.rows.some(r=>r[8]==='set1'&&mixed.rows.some(z=>z[8]==='set3'&&z[2]===r[2])));
 await js("document.querySelectorAll('#phaseStrip [data-phase]')[2].click()");await wait(()=>js("active16().label==='Common only'"));await check(w+' common only (Set3 equipment is not a passive source)',srcN);
 if(Array.isArray(p.sourceStartMarkers)&&p.nodes.length===107&&p.sourceStartMarkers.length===2){
 await js("document.querySelectorAll('#phaseStrip [data-phase]')[0].click()");await wait(()=>js("active16().label.includes('98')"));await wb("for(const id of "+q(p.sourceStartMarkers)+"){if(!nodeBy.has(id))throw Error('missing baseline marker');selected.add(id)}");await check(w+' reconstructed pre-marker-filter draft 109/20/20',149);await wb("for(const id of "+q(p.sourceStartMarkers)+")selected.delete(id)");
 }
 await js("document.querySelectorAll('#phaseStrip [data-phase]')[0].click()");await check(w+' stage restored',srcN+n1+n2);
 const snap=JSON.parse((await download('#exportBuild','poe2-build.json')).toString('utf8'));assert.equal(snap.atlasBackupVersion,1);assert.equal(snap.phases.length,3);assert.deepEqual(snap.phases[1].data.weaponNodes['3'],duel.weaponNodes['1']);assert.equal(snap.phases[2].data.equipmentView158,3);
 }
 assert.deepEqual(posts,[]);assert.deepEqual(errors,[]);console.log(JSON.stringify({PASS:true,checks:count,posts:posts.length,errors:errors.length,baseline}));
})().catch(e=>{console.error(e.stack);process.exitCode=1}).finally(async()=>{if(ws?.readyState===1){ws.send(q({id:++id,method:'Browser.close'}));ws.close()}if(ch){await Promise.race([new Promise(r=>ch.once('exit',r)),delay(2000)]);if(ch.exitCode===null)ch.kill()}try{fs.rmSync(tmp,{recursive:true,force:true,maxRetries:3,retryDelay:200})}catch{}});
