'use strict';
// Local Canvas 2D renderer. GGG positions and sprite rectangles are versioned separately from user data.
let visual15=null, wait15=null, geo15Edges=[], art15=new Map(), hover15=null, near15=new Set();
function init15(){
 if(wait15)return wait15;
 wait15=fetch('/tree-art/visual-v15.json').then(r=>{if(!r.ok)throw Error('Thiếu dữ liệu hình cây');return r.json()}).then(v=>{
  visual15=v;
  if(typeof dbtree!=='undefined'&&dbtree&&treeShown())renderTree(true);
 }).catch(e=>{if(typeof say==='function')say(e.message);wait15=null;});
 return wait15;
}
function image15(path){
 let im=art15.get(path);if(!im){im=new Image();art15.set(path,im);im.onload=()=>schedule();im.src=path;}
 return im.complete&&im.naturalWidth?im:null;
}
function sprite15(k,x,y,w=null,h=null){
 if(k==null||k<0||!visual15)return false;
 const [sh,l,t,iw,ih]=visual15.rect[k];const im=image15('/tree-art/ggg-'+visual15.sheets[sh]+'.webp');
 if(!im)return false;w??=iw*2*s;h??=ih*2*s;
 ctx.drawImage(im,l,t,iw,ih,x-w/2,y-h/2,w,h);return true;
}
function accessible15(n){
 const v=visual15?.n[n[0]];
 if(!v)return true;
 // These are item-only sockets with no edge, not ordinary passives. Leave existing saved points untouched.
 if(rule19(n).isOnlyWeaponSet&&weaponsActive19(n[0]).length)return true;
 if(v[6]&&!selected.has(n[0]))return false;
 if(v[5]&&visual15.centers[build.branch]?.[2]!==v[5]&&!selected.has(n[0]))return false;
 return true;
}
function loc15(n){const v=visual15?.n[n[0]];return v?[v[0],v[1]]:[n[4],n[5]]}
function pos13(n){
 const p=loc15(n),b=mapBranch13;
 return b&&branch19(n)===b.branch?[p[0]-b.sx,p[1]-b.sy]:p;
}
function layout13(){
 mapBranch13=null;
 if(build.branch){
  const c=visual15?.centers[build.branch==='Abyssal Lich'?'Lich':build.branch], back=ART13.branches[build.branch];
  if(c||back)mapBranch13={branch:build.branch,sx:c?c[0]:back.x,sy:c?c[1]:back.y,x:0,y:0,k:1,r:1500};
 }
 const seen=new Set();geo15Edges=[];
 for(const n of visible){
  if(n[3]==='Image')continue;
  for(const k of adjacent.get(n[0])||[]){
   const b=nodeBy.get(k);if(!b||b[3]==='Image'||(branch19(b)!==branch19(n)&&!(rule19(n).parent||rule19(b).parent))||!vis.has(k)||rule19(n).isHideConnection||rule19(b).isHideConnection)continue;
   const key=Math.min(n[0],k)+':'+Math.max(n[0],k);if(seen.has(key))continue;seen.add(key);
   const q=pos13(n),t=pos13(b),ar=visual15?.arc[key];let curve=null;
   if(ar){const bx=ar[0]-(branch19(n)?mapBranch13?.sx||0:0),by=ar[1]-(branch19(n)?mapBranch13?.sy||0:0);
    const a=Math.atan2(q[1]-by,q[0]-bx),end=Math.atan2(t[1]-by,t[0]-bx);const delta=Math.atan2(Math.sin(end-a),Math.cos(end-a));
    curve=[bx,by,Math.hypot(q[0]-bx,q[1]-by),a,a+delta,delta<0];}
   geo15Edges.push([n[0],k,...q,...t,curve]);
  }
 }
}
function camera15(mode){
 if(!treeShown())return;const rect=$canvas.getBoundingClientRect();if(!rect.width||!rect.height)return;
 W=rect.width;H=rect.height;const px=Math.min(devicePixelRatio||1,2);$canvas.width=Math.round(W*px);$canvas.height=Math.round(H*px);ctx.setTransform(px,0,0,px,0,0);
 const m=['all','class','branch'].includes(mode)?mode:'class';let cx=0,cy=0;
 if(m==='all'){
  let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;for(const n of visible){const [x,y]=pos13(n);left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y)}
  s=Math.max(.004,Math.min((W-36)/(right-left||1),(H-40)/(bottom-top||1)));cx=(left+right)/2;cy=(top+bottom)/2;
 }else{s=(m==='branch'||$('treeScope').value==='branch'?.84:W<500?.73:.59)*Math.min(W,H)/3000;}
 ox=W/2-cx*s;oy=H/2-cy*s;$canvas.dataset.camera=m;hover15=null;schedule();
}
function radius15(n){
 if(n[3]==='Image')return 0;if(n[3]==='Class')return Math.max(4,53*s);
 const natural=n[3]==='Keystone'?109:n[3]==='Ascendancy'?47:n[7]&&n[3]==='Notable'?101:n[3]==='Notable'||n[3]==='Jewel'?75:n[7]?72:49;
 return Math.max($canvas.dataset.camera==='all'?1.2:2.6,natural*s);
}
function portrait15(){
 const x=ox,y=oy, data=mapBranch13&&ART13.branches[build.branch]||ART13.classes[build.class], r=1500*s;
 if(x+2*r<0||x-2*r>W||y+2*r<0||y-2*r>H)return;
 if(data){const im=image15(data.path);if(im){
  // The 1500px illustrations are exported at half world scale. Do not center the base portrait on the class start.
  ctx.save();ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.clip();
  ctx.drawImage(im,...data.frame,x-r,y-r,2*r,2*r);ctx.restore();$canvas.dataset.portrait=build.branch||build.class;
 }}
 // The 2000px center frame includes all six class-start sockets; transparent center leaves art visible.
 const f=visual15?.frame||{};sprite15(f.MainCircle,x,y,4000*s,4000*s);
}
function frameKey15(n,active){
 const a=active?'Allocated':'Unallocated';if(n[3]==='Ascendancy')return 'AscendancyStartNode';
 if(n[3]==='Keystone')return 'KeystoneFrame'+a;
 if(n[3]==='Jewel')return 'JewelFrame'+a;
 if(n[7]){if(visual15?.n[n[0]]?.[4]==='multi')return 'AscendancyFrameMultichoice'+a;return 'AscendancyFrame'+(n[3]==='Notable'?'Notable':'Normal')+a;}
 if(n[3]==='Notable')return (visual15?.n[n[0]]?.[4]==='blight'?'BlightedNotableFrame':'NotableFrame')+a;
 return active?'PSSkillFrameActive':'PSSkillFrame';
}
function drawNode15(n,x,y,planned){
 const i=n[0],meta=visual15?.n[i],r=radius15(n),ws=weaponsActive19(i),active=selected.has(i)||ws.length>0,focus=(i===current||i===hover15),pathNode=planned.has(i), f=visual15?.frame;
 if(n[3]==='Image'){if(atlasArt&&meta&&s>.022){ctx.save();ctx.globalAlpha=.58;sprite15(meta[3],x,y,488*s,482*s);ctx.restore();}return;}
 if(n[3]==='Class'){if(i===rootNode()){ctx.beginPath();ctx.arc(x,y,Math.max(2.4,34*s),0,Math.PI*2);ctx.strokeStyle='#cfab64';ctx.lineWidth=Math.max(.75,6*s);ctx.stroke();}return;}
 if(isReward14(n)){ctx.beginPath();ctx.arc(x,y,Math.max(2,r*.52),0,2*Math.PI);ctx.strokeStyle='#978665';ctx.stroke();return}
 const key=frameKey15(n,active);const actual=f?.[key], sz=actual!=null?visual15.rect[actual]:null;
 const baseR=Math.max(1,r*.73);ctx.beginPath();ctx.arc(x,y,baseR,0,2*Math.PI);ctx.fillStyle=active?'#7a6030':'#1a1713';ctx.fill();
 if(s<.024&&!focus&&!active){
  ctx.strokeStyle=n[3]==='Notable'?'#9b8253':'#5b5243';ctx.lineWidth=.8;ctx.stroke();return;
 }
 if(atlasArt&&meta&&n[3]!=='Ascendancy'&&n[3]!=='Jewel'){
  const alt=effect19(n)?.icon;const k=alt?.[active?0:1]??(active?meta[2]:meta[3]);
  // Skills sheets are opaque squares even though the exported frames are round.
  ctx.save();ctx.beginPath();ctx.arc(x,y,r*.715,0,2*Math.PI);ctx.clip();
  if(!sprite15(k,x,y,2*r*.77,2*r*.77)&&k<0&&n[8]!=null)paintArt(n,x,y,baseR);
  ctx.restore();
 }else if(atlasArt&&!meta&&n[8]!=null)paintArt(n,x,y,baseR);
 if(!sprite15(actual,x,y,2*r,sz?2*r*sz[4]/sz[3]:2*r)){
  ctx.beginPath();ctx.arc(x,y,r*.88,0,Math.PI*2);ctx.strokeStyle=active?'#e5bf76':'#837451';ctx.lineWidth=1;ctx.stroke();
 }
 if(ws.length){for(const [j,w] of ws.entries()){ctx.beginPath();ctx.arc(x,y,r+.65,Math.PI*2*j/ws.length,Math.PI*2*(j+1)/ws.length);ctx.strokeStyle=weaponColors19[Number(w)];ctx.lineWidth=1.45;ctx.stroke();}}
 if(focus||pathNode){ctx.beginPath();ctx.arc(x,y,r+1.5,0,2*Math.PI);ctx.strokeStyle=focus?'#ffe6a2':'#b2d5ec';ctx.lineWidth=focus?1.6:1.15;ctx.stroke();}
}
function draw15(preview=false){
 frame=0;if(preview!==true&&!treeShown())return;ctx.clearRect(0,0,W,H);ctx.fillStyle='#08090a';ctx.fillRect(0,0,W,H);ctx.imageSmoothingEnabled=true;
 portrait15();const planned=new Set(path);const routeLinks=new Set(path.slice(1).map((id,j)=>Math.min(id,path[j])+':'+Math.max(id,path[j])));const layers=[[],[],[],[],[],[]];
 for(const e of geo15Edges){const [i,k]=e;if((gateBy19(nodeBy.get(i))||gateBy19(nodeBy.get(k)))&&!(selected.has(i)&&selected.has(k)))continue;let l=routeLinks.has(Math.min(i,k)+':'+Math.max(i,k))?2:selected.has(i)&&selected.has(k)?1:0;if(!l)for(const w of ['1','2','3'])if((weaponHas19(w,i)||selected.has(i))&&(weaponHas19(w,k)||selected.has(k)))layers[2+Number(w)].push(e);layers[l].push(e);}
 let arcCount=0;
 for(let layer=0;layer<6;layer++){ctx.beginPath();ctx.strokeStyle=['#776749','#e9bd63','#99c7e2',...weaponColors19.slice(1)][layer];ctx.lineWidth=layer?Math.max(1.4,13*s):Math.max(.7,6.5*s);ctx.lineCap='round';
  for(const e of layers[layer]){const [i,k,x1,y1,x2,y2,c]=e;const x=ox+s*x1,y=oy+s*y1,xx=ox+s*x2,yy=oy+s*y2;
   // Arc can enter the viewport even when both endpoints lie outside. Cull conservatively.
   const bulge=c?s*c[2]*(1-Math.cos(Math.abs(c[4]-c[3])/2))+4:4;
   if(Math.max(x,xx)+bulge<0||Math.min(x,xx)-bulge>W||Math.max(y,yy)+bulge<0||Math.min(y,yy)-bulge>H)continue;
   ctx.moveTo(x,y);if(c){ctx.arc(ox+s*c[0],oy+s*c[1],c[2]*s,c[3],c[4],c[5]);arcCount++;}else ctx.lineTo(xx,yy);
  }ctx.stroke();
 }
 let hits=[];const drawn=[];
 for(const n of visible){const p=pos13(n),x=ox+s*p[0],y=oy+s*p[1];let pad=n[3]==='Image'?260*s:radius15(n)+3;if(x+pad<0||x-pad>W||y+pad<0||y-pad>H)continue;
  if(n[3]==='Image')drawNode15(n,x,y,planned);else drawn.push([n,x,y]);}
 for(const [n,x,y] of drawn){ctx.save();if(gateBy19(n)&&!selected.has(n[0]))ctx.globalAlpha=.32;drawNode15(n,x,y,planned);ctx.restore();hits.push([n,x,y,radius15(n)])}
 near15=hits;
 $canvas.dataset.zoom=s.toFixed(4);$canvas.dataset.arcs=arcCount;$canvas.dataset.renderer=visual15?'ggg-canvas-1.5':'loading';$canvas.dataset.renderedNodes=drawn.length;
}
function hit15(a,touch){
 let best=Infinity,out=null;for(const [n,x,y,r] of near15){const d=Math.hypot(x-a.x,y-a.y);
  if(d<Math.max(touch?16:6,r+3)&&d<best){best=d;out=n;}}return out;
}
function setup15(){
 init15();const el=document.getElementById('canvas');
 el.addEventListener('pointermove',ev=>{if(ev.pointerType!=='mouse'||pointers.size)return;const a=relative(ev),n=hit15(a,false);if((n?.[0]??null)===hover15)return;hover15=n?.[0]??null;
  el.style.cursor=n?'pointer':'grab';el.title=n?passiveTip25(n):'';schedule();});
 el.addEventListener('pointerleave',()=>{hover15=null;el.title='';schedule();});
}

function controls15(){
 const buttons=document.querySelector('.stage .treebuttons');
 const stage=buttons.closest('.stage');
 mountReset87(buttons,stage);
 if(stage.requestFullscreen){const z=document.createElement('button');z.type='button';z.id='full15';z.textContent='Toàn màn hình';buttons.append(z);z.onclick=async()=>{try{if(document.fullscreenElement===stage)await document.exitFullscreen();else await stage.requestFullscreen()}catch{say('Trình duyệt không cho mở toàn màn hình')}};}
 const defs={zoomIn:['+','Phóng to'],zoomOut:['−','Thu nhỏ'],fitClass:['⌖','Về tâm class'],fitBranch:['◉','Cận cảnh nhánh'],fit:['⊞','Xem toàn cây'],artToggle:['◈','Bật/tắt ảnh của điểm'],full15:['⛶','Bật/tắt toàn màn hình']};
 for(const [key,[icon,label]] of Object.entries(defs)){const b=document.getElementById(key);if(!b)continue;b.dataset.symbol=icon;b.setAttribute('aria-label',label);b.title=label;}
}
function lead15(base,n){
 const area=document.createElement('div');area.className='artlead';const thumb=document.createElement('canvas');thumb.width=82;thumb.height=82;thumb.style.width='48px';thumb.style.height='48px';thumb.setAttribute('aria-label',n[1]);
 let src=null,crop=null;
 if(n[3]==='Class'||n[3]==='Ascendancy'){
  const data=n[3]==='Class'?ART13.classes[build.class]:ART13.branches[branch19(n)];
  if(data){src=data.path;crop=data.frame;}
 }else{
  const a=visual15?.n[n[0]],rect=a&&visual15.rect[effect19(n)?.icon?.[0]??a[2]];
  if(rect&&n[3]!=='Image'){src='/tree-art/ggg-'+visual15.sheets[rect[0]]+'.webp';crop=rect.slice(1);}
 }
 if(!src){styleNodeArt(base,n);return;}
 area.append(thumb);base.append(area);const im=image15(src)||art15.get(src);
 const paint=()=>{if(!thumb.isConnected||!im?.naturalWidth)return;const c=thumb.getContext('2d');c.clearRect(0,0,82,82);c.save();c.beginPath();c.arc(41,41,39,0,2*Math.PI);c.clip();c.drawImage(im,...crop,2,2,78,78);c.restore();c.beginPath();c.arc(41,41,39,0,2*Math.PI);c.strokeStyle='#806c48';c.lineWidth=2;c.stroke();};
 if(im.naturalWidth)requestAnimationFrame(paint);else im.addEventListener('load',paint,{once:true});
}
// Run the existing synchronous tree renderer with a separate camera and allocation.
// No async callback may run inside this scope.
function guideRenderer45(canvas,snapshot,start){
 const points=new Set([start,...snapshot.nodes])
 let cache,seen
 function scoped(fn){
  const saved=[build,selected,current,visible,vis,path,$canvas,ctx,W,H,s,ox,oy,frame,hover15,near15,geo15Edges,mapBranch13,atlasArt]
  try{
   build=snapshot;selected=points;$canvas=canvas;ctx=canvas.getContext('2d')
   W=canvas.width;H=canvas.height;atlasArt=true;hover15=null
   if(!cache||seen!==visual15){
    visible=dbtree.nodes.filter(n=>showVisible19(n,true)&&accessible15(n))
    vis=new Set(visible.map(n=>n[0]));layout13()
    cache=[visible,vis,geo15Edges,mapBranch13];seen=visual15
   }
   ;[visible,vis,geo15Edges,mapBranch13]=cache
   return fn()
  }finally{
   ;[build,selected,current,visible,vis,path,$canvas,ctx,W,H,s,ox,oy,frame,hover15,near15,geo15Edges,mapBranch13,atlasArt]=saved
  }
 }
 return {
  positions:rows=>scoped(()=>rows.map(pos13)),
  info:n=>scoped(()=>[passiveTitle25(n),passiveInfo25(n)]),
  render:(cx,cy,scale,focus,newIds)=>scoped(()=>{
   current=focus;s=scale;ox=W/2-cx*s;oy=H/2-cy*s;path=[]
   draw15(true)
   for(const [n,x,y,r] of near15)if(newIds.has(n[0])){
    ctx.beginPath();ctx.arc(x,y,r+3,0,Math.PI*2);ctx.strokeStyle='#90e9b2';ctx.lineWidth=2.5;ctx.stroke()
   }
   return near15
  })
 }
}

function mountReset87(buttons,stage){
 if(document.getElementById('resetTree87'))return
 const reset=make('button')
 reset.type='button';reset.id='resetTree87';reset.dataset.symbol='↺'
 reset.dataset.l10nIgnore=''
 reset.style.cssText='order:9;color:#ffb08c;border-color:#a66149'
 const t=(vi,en)=>AtlasI18n.text(vi,en)
 function label(){
  reset.title=t('Đặt lại toàn bộ điểm ở mốc hiện tại','Reset all points in this stage')
  reset.setAttribute('aria-label',reset.title)
 }
 label();document.addEventListener('atlas-build-language',label)
 buttons.append(reset)
 reset.onclick=()=>{
  const count=new Set([...selected,...Object.values(build.weaponNodes||{}).flat()]).size
  const kept=Object.fromEntries(Object.entries(build.passiveOptions||{}).filter(([id])=>{
   const n=nodeBy.get(Number(id));return n&&isReward14(n)
  }))
  if(!count&&Object.keys(kept).length===Object.keys(build.passiveOptions||{}).length){
   say(t('Cây hiện chưa có điểm.','No points allocated.'));return
  }
  const dialog=make('dialog'),title=make('h3',reset.title)
  dialog.id='confirmReset87';dialog.dataset.l10nIgnore=''
  dialog.style.cssText='box-sizing:border-box;width:min(430px,92vw);max-height:86vh;overflow:auto;padding:22px;background:#191925;color:#f4eadc;border:1px solid #b38d57;border-radius:12px;margin:auto'
  title.id='resetTitle87';dialog.setAttribute('aria-labelledby',title.id)
  const cancel=make('button',t('Hủy','Cancel')),yes=make('button',t('Đặt lại điểm','Reset points'),'primary')
  cancel.autofocus=true;cancel.type=yes.type='button'
  const phase=active16(),draft=build
  dialog.append(title,make('b',(phase?.label||build.class)+' · '+count+' '+t('nút','nodes')),make('p',t('Xóa điểm chung, điểm chuyên chức và cả ba bộ vũ khí. Giữ trang bị, ngọc, phần thưởng nhiệm vụ và các mốc khác. Chỉ ghi vào build khi bạn bấm Lưu.','Clear shared, ascendancy and all three weapon sets. Gear, jewels, quest rewards and other stages stay intact. Save the build to persist this change.')),append(make('div',null,'actions'),cancel,yes))
  cancel.onclick=()=>dialog.close()
  dialog.onclose=()=>{dialog.remove();reset.focus({preventScroll:true})}
  yes.onclick=()=>{
   dialog.close()
   if(build!==draft||active16()!==phase)return
   selected.clear();build.nodes=[];build.weaponNodes={};build.passiveOptions=kept
   if(phase)Object.assign(phase.data,{nodes:[],weaponNodes:{},passiveOptions:{...kept}})
   current=null;tap16=null;renderTree(false);treeSummary75()
   say(t('Đã đặt lại điểm cho mốc này.','Stage points reset.'))
  }
  stage.append(dialog);dialog.showModal()
 }
}
