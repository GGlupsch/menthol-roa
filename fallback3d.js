/* Lightweight self-contained 3D canvas renderer.
   Activated when 3Dmol.js (CDN) is unavailable. Does not modify coordinates.
   Drag rotates a 3D orthographic view; oscillatory displacements use the same
   Gaussian normal-mode vectors as the main WebGL viewer. */
(function(){'use strict';
const COLORS={
 H:['#ffffff','#d7dce4','#939eab'],
 C:['#a6acb6','#626b7a','#353d49'],
 O:['#ff7b72','#d8342c','#8b1c1b']
};
class MentholCanvasViewer{
 constructor(el){
  this.el=el;this.canvas=document.createElement('canvas');this.canvas.className='fallback-3d-canvas';
  this.canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;cursor:grab;touch-action:none;';
  el.appendChild(this.canvas);this.ctx=this.canvas.getContext('2d');
  this.rx=-0.16;this.ry=0.24;this.zoom=1;this.playing=false;this.time=0;this.lastTime=0;
  this.amplitude=0.24;this.showArrows=false;this.style='ball';this.data=null;this.mode=null;
  this.isDragging=false;this.activePointers=new Map();this.lastDistance=null;this.active=true;
  this.loop=this.loop.bind(this);this.resize();this.wire();requestAnimationFrame(this.loop);
 }
 wire(){
  this.canvas.addEventListener('pointerdown',e=>{
   this.canvas.setPointerCapture(e.pointerId);this.activePointers.set(e.pointerId,[e.clientX,e.clientY]);
   this.lastPosition=[e.clientX,e.clientY];this.isDragging=true;this.canvas.style.cursor='grabbing';
  });
  this.canvas.addEventListener('pointermove',e=>{
   if(!this.activePointers.has(e.pointerId))return;
   this.activePointers.set(e.pointerId,[e.clientX,e.clientY]);
   const pts=Array.from(this.activePointers.values());
   if(pts.length>=2){
    const dist=Math.hypot(pts[0][0]-pts[1][0],pts[0][1]-pts[1][1]);
    if(this.lastDistance!==null)this.zoom=Math.max(.52,Math.min(2.8,this.zoom*dist/this.lastDistance));
    this.lastDistance=dist;
   }else{
    this.ry+=(e.clientX-this.lastPosition[0])*.008;
    this.rx+=(e.clientY-this.lastPosition[1])*.008;
   }
   this.lastPosition=[e.clientX,e.clientY];this.draw();
  });
  const release=e=>{this.activePointers.delete(e.pointerId);this.lastDistance=null;this.isDragging=this.activePointers.size>0;this.canvas.style.cursor=this.isDragging?'grabbing':'grab';};
  this.canvas.addEventListener('pointerup',release);this.canvas.addEventListener('pointercancel',release);
  this.canvas.addEventListener('wheel',e=>{e.preventDefault();this.zoom=Math.max(.52,Math.min(2.8,this.zoom*(e.deltaY>0?.92:1.08)));this.draw();},{passive:false});
 }
 setScene(data,mode,amp,arrows,style){
  this.data=data;this.mode=mode;this.amplitude=amp;this.showArrows=arrows;this.style=style;
  this.bonds=this.getBonds(data.sdfText);this.draw();
 }
 getBonds(sdf){
  const ls=sdf.replace(/\r/g,'').split('\n');
  const n=Number.parseInt(ls[3].slice(0,3),10),b=Number.parseInt(ls[3].slice(3,6),10);
  if(!Number.isInteger(n)||!Number.isInteger(b)||n!==31||b<20) return [];
  const list=[];
  for(let i=0;i<b;i++){
   const l=ls[4+n+i];
   list.push([parseInt(l.slice(0,3),10)-1,parseInt(l.slice(3,6),10)-1]);
  }
  return list;
 }
 setPlaying(v){this.playing=Boolean(v);this.time=0;this.draw();}
 setStyle(v){this.style=v;this.draw();}
 reset(){this.rx=-.16;this.ry=.24;this.zoom=1;this.draw();}
 resize(){
  const dpr=Math.min(window.devicePixelRatio||1,2);
  const r=this.el.getBoundingClientRect();this.w=Math.max(1,r.width);this.h=Math.max(1,r.height);
  this.canvas.width=Math.round(this.w*dpr);this.canvas.height=Math.round(this.h*dpr);
  this.canvas.style.width=this.w+'px';this.canvas.style.height=this.h+'px';
  if(this.ctx)this.ctx.setTransform(dpr,0,0,dpr,0,0);
  this.draw();
 }
 loop(timestamp){
  if(!this.active)return;
  if(this.playing){
   if(this.lastTime)this.time+=Math.min(timestamp-this.lastTime,60)/1000*2.9;
   this.draw();
  }
  this.lastTime=timestamp;
  requestAnimationFrame(this.loop);
 }
 draw(){
  const ctx=this.ctx;if(!ctx)return;
  ctx.clearRect(0,0,this.w,this.h);
  if(!this.data||!this.mode)return;
  const sin=Math.sin(this.time*2.6);
  const coords=this.data.coordinates;
  const elem=this.data.atoms;
  const moved=coords.map((p,i)=>p.map((q,j)=>q+(this.playing?sin:0)*this.amplitude*this.mode.disp[i][j]));
  const cy=Math.cos(this.ry),sy=Math.sin(this.ry),cx=Math.cos(this.rx),sx=Math.sin(this.rx);
  const rotated=moved.map(p=>{
   const x=p[0]*cy+p[2]*sy, z=-p[0]*sy+p[2]*cy;
   return [x,p[1]*cx-z*sx,p[1]*sx+z*cx];
  });
  const xs=rotated.map(p=>p[0]),ys=rotated.map(p=>p[1]);
  const rangeX=Math.max(...xs)-Math.min(...xs),rangeY=Math.max(...ys)-Math.min(...ys);
  const scale=this.zoom*Math.min(this.w/(Math.max(9.5,rangeX+2.1)),this.h/(Math.max(7.3,rangeY+1.8)));
  const mx=(Math.min(...xs)+Math.max(...xs))/2,my=(Math.min(...ys)+Math.max(...ys))/2;
  const project=p=>[(p[0]-mx)*scale+this.w/2,(my-p[1])*scale+this.h/2,p[2]];
  const pts=rotated.map(project);
  const shapes=[];
  for(const [a,b] of this.bonds){
   if(!pts[a]||!pts[b])continue;
   shapes.push({z:(pts[a][2]+pts[b][2])/2-.12,type:'bond',a,b});
  }
  pts.forEach((p,i)=>shapes.push({z:p[2],type:'atom',i}));
  shapes.sort((a,b)=>a.z-b.z);
  for(const s of shapes){
   if(s.type==='bond'){
    const a=pts[s.a],b=pts[s.b],mid=[(a[0]+b[0])/2,(a[1]+b[1])/2];
    const radius=scale*(this.style==='ball'?.12:.18);
    ctx.lineCap='round';ctx.lineWidth=Math.max(3.5,radius*2);
    const bondcol=i=>elem[i]==='O'?'#bc453e':elem[i]==='H'?'#c0c7d1':'#646d7c';
    ctx.strokeStyle=bondcol(s.a);ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(...mid);ctx.stroke();
    ctx.strokeStyle=bondcol(s.b);ctx.beginPath();ctx.moveTo(...mid);ctx.lineTo(b[0],b[1]);ctx.stroke();
   } else {
    const i=s.i,p=pts[i],e=elem[i],palette=COLORS[e]||COLORS.C;
    let rad=(e==='H'?.26:e==='O'?.35:.39)*(this.style==='ball'?scale:scale*.5);
    rad=Math.max(3,rad);
    const gradient=ctx.createRadialGradient(p[0]-rad*.39,p[1]-rad*.47,rad*.05,p[0]+rad*.11,p[1]+rad*.13,rad*1.1);
    gradient.addColorStop(0,palette[0]);gradient.addColorStop(.53,palette[1]);gradient.addColorStop(1,palette[2]);
    ctx.fillStyle=gradient;ctx.beginPath();ctx.arc(p[0],p[1],rad,0,Math.PI*2);ctx.fill();
   }
  }
  if(this.showArrows){
   for(let i=0;i<coords.length;i++){
    const disp=this.mode.disp[i],length=Math.hypot(...disp);
    if(length<.42)continue;
    const p=pts[i],v=[disp[0]*cy+disp[2]*sy,disp[1]*cx-(-disp[0]*sy+disp[2]*cy)*sx];
    const start=[p[0],p[1]],end=[p[0]+v[0]*scale*this.amplitude*1.3,p[1]-v[1]*scale*this.amplitude*1.3];
    const ang=Math.atan2(end[1]-start[1],end[0]-start[0]);
    ctx.lineWidth=2.5;ctx.strokeStyle='#c46b5e';ctx.fillStyle='#c46b5e';ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(...start);ctx.lineTo(...end);ctx.stroke();
    ctx.beginPath();ctx.moveTo(...end);ctx.lineTo(end[0]-8*Math.cos(ang-.48),end[1]-8*Math.sin(ang-.48));ctx.lineTo(end[0]-8*Math.cos(ang+.48),end[1]-8*Math.sin(ang+.48));ctx.closePath();ctx.fill();
   }
  }
 }
}
window.MentholCanvasViewer=MentholCanvasViewer;
})();
