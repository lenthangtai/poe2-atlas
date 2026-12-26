let mapBranch13=null;
const bgImages13=new Map();
function pos13(n){
 let m=mapBranch13;
 return m&&n[7]===m.branch?[m.x+(n[4]-m.sx)*m.k,m.y+(n[5]-m.sy)*m.k]:[n[4],n[5]];
}

// These exported IDs are isolated campaign rewards, not allocating tree points.
const campaign14=new Set([7753,7855,9654,14354,17386,22820,30762,34570,44745,46213,48343,49123,49308,52660,55625,57906,61559,61963,64768]);
function isReward14(n){return !!n&&(rules19?!!rule19(n).isQuestReward:n[7]==null&&campaign14.has(n[0])&&n[6].length===0);}
function showRewards14(){return $('quest14')?.checked===true;}
function layout13(){
 mapBranch13=null;
 const cls=nodeBy.get(rootNode()),branch=build?.branch;
 if(!cls||!branch)return;
 const nodes=visible.filter(n=>n[7]===branch),start=nodes.find(n=>n[3]==='Ascendancy');
 if(!start||nodes.length<2)return;
 const t=ART13.branches[branch]||{};
 const sx=Number.isFinite(t.x)?t.x:nodes.reduce((a,n)=>a+n[4],0)/nodes.length;
 const sy=Number.isFinite(t.y)?t.y:nodes.reduce((a,n)=>a+n[5],0)/nodes.length;
 const reach=Math.max(700,...nodes.map(n=>Math.hypot(n[4]-sx,n[5]-sy)));
 // Use the true central pocket, not a near-class position across real passives.
 // Uniform scale preserves every relative position and connection in the cluster.
 const k=Math.min(.88,810/reach);
 mapBranch13={branch,x:0,y:0,sx,sy,k,r:680};
}
function portrait13(){
 const n=nodeBy.get(rootNode());if(!n)return;
 const b=mapBranch13;
 const p=b?[b.x,b.y]:pos13(n);
 const src=b&&ART13.branches[b.branch]||ART13.classes[build.class];
 const x=ox+s*p[0],y=oy+s*p[1],r=Math.max($canvas.dataset.camera==='all'?16:30,Math.min(270,(b?.r||430)*s));
 if(x+r<-10||x-r>W+10||y+r<-10||y-r>H+10)return;
 const g=ctx.createRadialGradient(x,y,r*.18,x,y,r);
 g.addColorStop(0,'#716344');g.addColorStop(.72,'#2c382a');g.addColorStop(1,'#141912');
 ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=g;ctx.fill();
 if(src){
  let img=bgImages13.get(src.path);
  if(!img){img=new Image();bgImages13.set(src.path,img);img.onload=schedule;img.src=src.path;}
  if(img.complete&&img.naturalWidth){
   const [sx,sy,w,h]=src.frame;
   ctx.save();ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.clip();
   ctx.drawImage(img,sx,sy,w,h,x-r,y-r,r*2,r*2);ctx.restore();
   $canvas.dataset.portrait=b?.branch||build.class;
  }else{$canvas.dataset.portrait=''}
 }
 ctx.beginPath();ctx.arc(x,y,r+1,0,Math.PI*2);ctx.strokeStyle='#74674e';ctx.lineWidth=1.2;ctx.stroke();
 ctx.beginPath();ctx.arc(x,y,r+5,0,Math.PI*2);ctx.strokeStyle='#594d34';ctx.lineWidth=.55;ctx.stroke();
 const name=b?.branch||build.class;
 ctx.font='700 13px "Segoe UI", Arial, sans-serif';const width=Math.min(W-12,ctx.measureText(name).width+18);
 const tx=Math.max(6,Math.min(W-width-6,x-width/2)),ty=y-r-9;
 ctx.fillStyle='#171b11e8';ctx.fillRect(tx,ty-12,width,17);ctx.fillStyle='#f0dab0';ctx.fillText(name,tx+9,ty,width-16);
}
