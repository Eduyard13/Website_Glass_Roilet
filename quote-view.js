import {emeraldRoom} from "./emerald.js";
import * as T from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

// Millimetres refer to the opening. The generic hardware envelopes are illustrative,
// not part numbers, manufacturing dimensions or inputs to catalogQuoteResult.
const clamp=T.MathUtils.clamp;
function surface(color,metalness=.35,roughness=.38,options={}){
 return new T.MeshStandardMaterial({color,metalness,roughness,...options});
}
function finishTexture(print){
 const c=document.createElement('canvas');c.width=1024;c.height=512;
 const g=c.getContext('2d');
 g.fillStyle=print?'#f2dfbe':'#c8bcaa';g.fillRect(0,0,1024,512);
 if(print){
  for(const [i,tone] of ['#ceaa77','#879d90','#49766d','#184949','#113637'].entries()){
   g.fillStyle=tone;g.beginPath();g.moveTo(0,512);
   for(let x=0;x<=1024;x+=2)g.lineTo(x,165+64*i+52*Math.sin(x/131+i*3)+23*Math.sin(x/51+i)+7*Math.cos(x/12+i));
   g.lineTo(1024,512);g.fill();
  }
 }else{
  let seed=199;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  for(let i=0;i<32000;i++){
   g.fillStyle=rand()<.5?'#77482919':'#fffffe32';
   g.fillRect(rand()*1024,rand()*512,rand()*6,rand()*2);
  }
  g.fillStyle='#755c4440';g.fillRect(0,0,1024,2);g.fillRect(0,0,2,512);
 }
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;
 if(!print){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(3,5)}
 return t;
}
function dimensions(v,kind){
 const glass=kind==='glass',grid=kind==='grille',cab=kind==='cabinet',ext=v.profile==='extruded';
 const pitch=glass?100:grid?56:v.profile==='PD77'?77:v.profile==='PD/55mN'?55:ext?44:45;
 const w=v.width,h=v.height,dep=v.depth||0;
 const rail=Math.min(w*.085,pitch>=55?66:52);
 const box=Math.min(h*.39,Math.max(145,Math.sqrt(h)*4.3+(pitch>50?44:0)));
 const inset=cab||v.inset,span=inset?w:w+rail*2,top=inset?h-box:h;
 return {glass,grid,cab,ext,pitch,w,h,dep,rail,box,span,top,inset};
}
function build(v,kind,mode,textures){
 const group=new T.Group(),parts=new T.Group();group.add(parts);
 const {glass,grid,cab,ext,pitch,w,h,dep,rail,box,span,top,inset}=dimensions(v,kind);
 const macro=mode===3,cut=mode===1,printing=v.finishId==='print';
 const manual=cab||/manual|ручн/i.test(v.drive),remote=/remote|пульт/i.test(v.drive);
 const coat=surface(v.color,v.finishId==='silver'?.78:.38,.31),metal=surface('#bec6c6',.72),dark=surface('#263734',.45),rubber=surface('#242526',.08),brass=surface('#b5925f',.68);
 const foam=surface('#f3e5c4',0,.86),stone=surface('#dedede',0,.84,{map:textures.stone});
 const tinted=surface(v.tint==='Бронзовый'?'#906134':v.tint==='Серый'?'#455562':'#a3d8df',.12,.15,{transparent:true,opacity:/Бронз|Серый/.test(v.tint)?.5:.2,depthWrite:false,side:T.DoubleSide});
 const art=surface('white',.12,.44,{map:textures.print});
 const rect=new T.BoxGeometry();
 function mesh(geo,mat,x,y,z,parent=parts){
  const o=new T.Mesh(geo,mat);parent.add(o);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;return o;
 }
 function block(x,y,z,a,b,c,mat,parent=parts,r=0){
  const obj=mesh(r?new RoundedBoxGeometry(a,b,c,2,r):rect,mat,x,y,z,parent);
  if(!r)obj.scale.set(a,b,c);return obj;
 }
 function rod(x,y,z,r,len,mat,n=32,parent=parts){
  const obj=mesh(new T.CylinderGeometry(r,r,len,n),mat,x,y,z,parent);obj.rotation.z=Math.PI/2;return obj;
 }
 const inner=span-rail*2+14, width=macro?Math.min(inner,pitch*5.2):inner;
 const level=inset?-box-5:10,z=level+22;
 const base=glass?50:Math.min(47,top*.2);
 const panels=[],num=macro?4:Math.ceil((top-base+pitch)/pitch);
 // Cross-section swept along the horizontal axis, with separate cut faces.
 const thick=pitch===77?19:pitch===55?11:ext?12:10;
 function sweep(points,len,hollow){
  const shape=new T.Shape(points.map(([a,b])=>new T.Vector2(-a,b)));
  if(hollow){
   const hole=new T.Path();
   hole.moveTo(-d+1.6,-l+5);hole.lineTo(d-1.6,-l+5);hole.lineTo(d-1.6,l-5);hole.lineTo(-d+1.6,l-5);hole.closePath();
   shape.holes.push(hole);
  }
  const g=new T.ExtrudeGeometry(shape,{depth:len,bevelEnabled:false});
  g.rotateY(Math.PI/2);g.translate(-len/2,0,0);return g;
 }
 const l=pitch/2, d=thick/2;
 const section=[[-d,-l+1],[d-2,-l+1],[d,-l+3],[d,-l+5],[d-1,-l+6],
  [d+(ext?0:1.6),0],[d,l-4],[d-2,l-1],[-d,l-1],[-d-1,0]];
 const slat=sweep(section,width,macro&&ext);
 const gridPlate=()=>{
  const shape=new T.Shape();shape.moveTo(-width/2,-l);shape.lineTo(-width/2,l);shape.lineTo(width/2,l);shape.lineTo(width/2,-l);shape.closePath();
  const cells=Math.max(1,Math.round(width/125)),step=width/cells;
  for(let i=0;i<cells;i++){
   const hole=new T.Path(),x=-width/2+step*i+9,b=x+step-18;
   hole.moveTo(x,-15);hole.lineTo(b,-15);hole.lineTo(b,15);hole.lineTo(x,15);hole.closePath();shape.holes.push(hole);
  }
  return new T.ExtrudeGeometry(shape,{depth:12,bevelEnabled:false});
 };
 const grille=grid?gridPlate():null;
 for(let i=0;i<num;i++){
  const bar=new T.Group();panels.push(bar);parts.add(bar);
  if(glass){
   block(0,0,0,width,pitch-12,5,tinted,bar).castShadow=false;
   block(0,l-6,0,width,12,16,coat,bar,2);
   block(0,l-11,8,width,1,1,dark,bar);
  }else if(grid)mesh(grille,coat,0,0,-6,bar);
  else{
   let geo=slat;
   if(printing){
    geo=slat.clone();
    const {position:p,uv}=geo.attributes;
    for(let j=0;j<p.count;j++)uv.setXY(j,p.getX(j)/width+.5,(p.getY(j)/pitch+i+.5)/(macro?4:num));
   }
   mesh(geo,printing?art:coat,0,0,0,bar);
   block(0,l,0,width,2,thick*.6,dark,bar);
   if(macro&&!ext){
    const fill=foam;
    block(width/2+.1,0,0,.3,pitch-7,thick-3,fill,bar);

    block(0,l+1,-2,width,3,3,coat,bar);
   }
  }
 }
 if(macro){
  panels.forEach((bar,i)=>bar.position.y=(i-1.5)*pitch);
  return {group,coat,parts,center:new T.Vector3(),width,height:pitch*4,depth:0,pose:()=>{}};
 }
 if(!cab){
  const m=Math.max(w,h)*2;
  for(const sign of [-1,1])block(sign*(w+m)/2,h/2,-210,m,h,420,stone,group);
  block(0,h+m/2,-210,w+2*m,m,420,stone,group);
  block(0,-m/2,-210,w+2*m,m,420,stone,group);
  block(0,-16,10,w+110,32,115,stone,group,5);
 }else{
  block(0,h/2,-dep,w,h,14,metal);
  for(const sign of [-1,1]){
   const edge=sign*(w/2-9);
   block(edge,h/2,-dep/2,16,h,dep,coat);
   if(/профлист/i.test(v.cladding))for(let j=40;j<dep;j+=86)block(edge+sign*10,h/2,-j,15,h,26,coat);
   for(const at of [-dep+25,-box-30])block(sign*(w/2-35),h/2,at,40,h,40,dark);
  }
  const shelves=parseInt(v.shelf)||0;
  for(let j=1;j<=shelves;j++)block(0,(top-25)*j/(shelves+1),-(dep+box)/2,w-38,22,Math.max(10,dep-box-20),metal);
  for(const y of [0,h])block(0,y,-dep/2,w,18,dep,coat);
 }
 for(const sign of [-1,1]){
  const x=sign*(span-rail)/2;
  block(x,top/2,z,rail,top,40,coat,parts,3);
  block(x-sign*rail*.49,top/2,z+9,4,top,10,rubber);
 }
 const axle=new T.Group();parts.add(axle);axle.position.set(0,top+box/2,level+box/2);
 const lower=new T.Group();parts.add(lower);
 block(0,0,0,inner,base-4,24,coat,lower,3);block(0,-base/2+2,0,inner,5,20,rubber,lower);
 if(/замок/i.test(v.drive||v.front)){
  const lock=rod(0,0,16,10,9,metal,24,lower);lock.rotation.set(Math.PI/2,0,0);
  block(0,0,21,3,11,2,rubber,lower);
 }
 const mid=top+box/2;
 if(!cut)block(0,mid,level+box/2,span,box,box,coat,parts,Math.min(15,box/10));
 else{
  block(0,top+box-5,level+box/2,span,10,box,coat);
  block(0,mid,level,span,box,5,dark);
  for(const sign of [-1,1])block(sign*(span/2-6),mid,level+box/2,12,box,box,coat);
  const r=box*.195;
  rod(-span*.23,0,0,r,span*.48,metal,8,axle);
  rod(0,mid,level+box/2,r*.31,span-18,dark);
  if(manual){
   const points=[];
   for(let i=0;i<=420;i++)points.push(new T.Vector3(span*(.03+.39*i/420),r*.72*Math.cos(i*.38),r*.72*Math.sin(i*.38)));
   mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points),420,r*.085,6,false),metal,0,mid,level+box/2);
  }else{
   rod(span*.25,mid,level+box/2,r*.8,span*.44,surface('#154b4d'));
   for(const x of [.05,.08,.42,.46])rod(span*x,mid,level+box/2,r*.91,span*.012,metal);
  }
  rod(span*.472,mid,level+box/2,r,span*.036,brass,8);
 }
 // Expose the drive on the right, with a section of the roll on the left.
 const roll=cut?rod(-span*.31,0,0,1,span*.26,glass?metal:coat,24,axle):null;
 const links=[];
 if(cut){
  for(let i=0;i<16;i++){
   const link=block(-span*.31,0,0,span*.26,1,1,glass?metal:coat,axle);
   links.push(link);
  }
 }
 function pose(f){
  const y=base+(top-base)*f;
  lower.position.set(0,y-base/2,z);
  for(let i=0;i<num;i++){
   const bar=panels[i],start=y+i*pitch,show=clamp(top-start,0,pitch);
   bar.visible=show>0;bar.scale.y=show/pitch;bar.position.set(0,start+show/2,z);
  }
  if(roll){
   const radius=box*Math.sqrt(.052+.136*f);
   roll.scale.x=roll.scale.z=radius;
   axle.rotation.x=-2*(y-base)/(radius+box*.228);
   const count=clamp(Math.round(2*Math.PI*radius/pitch),5,16);
   links.forEach((link,i)=>{
    link.visible=i<count;
    const a=2*Math.PI*i/count;
    link.position.y=Math.cos(a)*radius;
    link.position.z=Math.sin(a)*radius;
    link.rotation.x=a;
    link.scale.set(span*.26,box*.036,1.94*radius*Math.tan(Math.PI/count));
   });
  }
 }
 return {group,coat,parts,pose,center:new T.Vector3(0,(top+box)/2,cab?-dep/2:0),width:span,height:top+box,depth:cab?dep:box,
  opening:[w,h],cutHeight:mid,manual,remote};
}
function dispose(group){
 const geometries=new Set(),materials=new Set();
 group.traverse(o=>{if(o.isMesh){geometries.add(o.geometry);materials.add(o.material)}});
 geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());
}
export function createView(root,config,fallback){
 const q=s=>root.querySelector(s),canvas=q('canvas'),svg=q('svg'),slider=q('input'),lift=q('[data-lift]');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,1,60000);
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true});
 renderer.setPixelRatio(Math.min(2,window.devicePixelRatio));
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
 const pm=new T.PMREMGenerator(renderer),room=new RoomEnvironment();
 const env=pm.fromScene(room,.05);scene.environment=env.texture;scene.environmentIntensity=.54;
 room.dispose();pm.dispose();
 const sun=new T.DirectionalLight('#fff8ee',2.1);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
 sun.shadow.camera.far=40000;sun.shadow.normalBias=1.5;
 scene.add(sun,sun.target,new T.HemisphereLight('#dedede','#c4b197',.97));
 const textures={stone:finishTexture(false),print:finishTexture(true)};
 const interior=config.figure==="cabinet"?null:emeraldRoom(invalidate);
 if(interior)scene.add(interior.room);
 let mode=0,model,values,key='',angle=.32,open=0,frame,transition,animation,drag,dead=false;
 const device=q('.qDevice');
 device.onclick=()=>lift.click();
 const modes=Array.from(root.querySelectorAll('[data-mode-index]'));
 function invalidate(){
  if(!frame&&!dead)frame=requestAnimationFrame(render);
 }
 function render(now){
  frame=0;if(!model||!canvas.clientWidth||!canvas.clientHeight||dead)return;
  if(animation){
   // Start on the first rendered frame. Slow GPUs and background tabs must
   // not consume the entire stroke between two visible frames.
   animation.elapsed+=clamp(now-(animation.last??now),0,80);
   animation.last=now;
   const f=Math.min(1,animation.elapsed/animation.ms);
   open=T.MathUtils.lerp(animation.start,animation.end,(1-Math.cos(f*Math.PI))/2);
   if(f>=1)animation=null;else invalidate();
  }
  if(transition){
   const t=Math.min(1,(now-transition.t)/330),p=1-(1-t)**3;
   angle=T.MathUtils.lerp(transition.angle,transition.to,p);
   model.coat.color.copy(transition.tint).lerp(transition.target,p);
   model.parts.scale.lerpVectors(transition.scale,new T.Vector3(1,1,1),p);
   model.parts.position.z=transition.offset*(1-p);
   if(t>=1)transition=null;else invalidate();
  }
  slider.value=Math.round(open*100);q('.qLift b').textContent=slider.value+'%';
  lift.textContent=animation?'Стоп':open>.99?'Опустить':'Поднять';
  model.pose(open);
  const W=canvas.clientWidth,H=canvas.clientHeight,A=W/H;
  if(canvas.width!==Math.floor(W*renderer.getPixelRatio())||canvas.height!==Math.floor(H*renderer.getPixelRatio()))renderer.setSize(W,H,false);
  const {center,width,height,depth}=model;
  const scale=Math.max((width+depth*.55)/A,height+depth*.13)*1.32;
  const shadow=sun.shadow.camera;
  shadow.left=shadow.bottom=-scale;shadow.right=shadow.top=scale;shadow.updateProjectionMatrix();
  sun.position.copy(center).add(new T.Vector3(-4200,7600,8500));sun.target.position.copy(center);
  const focus=center.clone();
  if(mode===1)focus.y=model.cutHeight;
  const size=mode===1?Math.max(width/A*1.22,(height-model.cutHeight)*5):scale;
  camera.left=-size*A/2;camera.right=-camera.left;camera.top=size/2;camera.bottom=-size/2;
  const aperture=dimensions(values,config.figure);
  const limit=interior&&(mode===0||mode===2)&&aperture.inset?Math.atan(.46*aperture.w/(aperture.box+12)):1.15;
  const viewAngle=clamp(angle,-limit,limit);
  camera.position.copy(focus).add(new T.Vector3(Math.sin(viewAngle),Math.abs(viewAngle)*.34,Math.cos(viewAngle)).multiplyScalar(18000));
  camera.lookAt(focus);camera.updateProjectionMatrix();
  if(interior){
   interior.room.visible=mode===0||mode===2;
   if(interior.room.visible)interior.place(aperture,viewAngle);
  }
  renderer.render(scene,camera);
  if(mode===3||mode===1){svg.replaceChildren();return}
  const [w,h]=model.opening;
  function point(x,y){
   const v=new T.Vector3(x,y,0).project(camera);
   return [(1+v.x)*W/2,(1-v.y)*H/2];
  }
  const a=point(-w/2,0),b=point(w/2,0),c=point(-w/2,h);
  const y=Math.min(H-15,Math.max(a[1],b[1])+18),x=Math.max(14,Math.min(a[0],c[0])-20);
  const label=(x,y,n,angle)=>`<g transform="translate(${x} ${y}) rotate(${angle})"><rect rx="5" x="-33" y="-10" width="66" height="20" fill="#fffcf4"/><text y="4" text-anchor="middle" fill="#103c3d" font-size="12" font-weight="650">${n} мм</text></g>`;
  svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
  svg.innerHTML=`<path d="M${a}V${y+4} M${b}V${y+4} M${a[0]} ${y}H${b[0]} M${a}H${x-4} M${c}H${x-4} M${x} ${a[1]}V${c[1]}" stroke="#80512c" stroke-width="1.2" fill="none"/>${label(W/2,y,w,0)}${label(x,(a[1]+c[1])/2,h,-90)}`;
 }
 function rotate(to){
  if(transition){model.coat.color.copy(transition.target);model.parts.scale.setScalar(1);model.parts.position.z=0;transition=null}
  if(reduced.matches)angle=to;
  else transition={t:performance.now(),angle,to,scale:new T.Vector3(1,1,1),offset:0,tint:model.coat.color.clone(),target:model.coat.color.clone()};
  invalidate();
 }
 function rebuild(v,force=false){
  const next=JSON.stringify(v);if(!force&&key===next)return;
  key=next;
  const prior=model;model=build(v,config.figure,mode,textures);
  scene.add(model.group);
  const to=force?(mode===3?.93:mode===1?.13:.32):angle;
  transition=null;
  if(prior){
   if(!reduced.matches){
    const ratio=n=>clamp(n,.83,1.2);
    transition={t:performance.now(),angle,to,tint:prior.coat.color.clone(),target:model.coat.color.clone(),
     scale:force?new T.Vector3(1,1,1):new T.Vector3(ratio(prior.width/model.width),ratio(prior.height/model.height),ratio(prior.depth/model.depth)),
     offset:values.inset===v.inset?0:(v.inset?1:-1)*Math.min(140,model.height*.12)};
   }else angle=to;
   scene.remove(prior.group);dispose(prior.group);
  }
  if(config.figure==='cabinet'&&(!values||v.shelf!==values.shelf)){open=.88;animation=null}
  values=v;
  device.hidden=mode===3||mode===1||model.manual||!v.drive||!/remote|switch|пульт|клавиш|выключат/i.test(v.drive);
  const name=model.remote?'Пульт':'Клавиша';
  device.classList.toggle('qRemote',!!model.remote);
  device.title=name+' · Управлять полотном';device.setAttribute('aria-label',device.title);
  
  q('.qDisclaimer').textContent='Предварительный вид. '+(model.manual&&mode===1?'Пружина показана для примера. Тип ручного привода требует согласования. ':'')+'Сечение профиля, размер короба, фурнитуру и оттенок уточняем по спецификации после замера.';
  const subject=config.figure==='cabinet'?'Шкаф · глубина '+v.depth+' мм':'Проём '+v.width+' × '+v.height+' мм';
  const hints=[subject,model.manual?'Пример ручного привода с пружиной':'Трубчатый привод внутри вала',subject,config.figure==='glass'?'Поликарбонат и соединительный профиль':config.figure==='grille'?'Ячейки решётки':v.profile==='extruded'?'Пример полого сечения':'Пример сечения с пенным заполнением'];
  q('.qDescription').textContent=hints[mode]+' · '+v.summary+(['ral','print'].includes(v.finishId)?' · Пример отделки':'');
  q('.qLift').hidden=mode===3;
  invalidate();
 }
 modes.forEach(b=>b.onclick=()=>{
  const i=Number(b.dataset.modeIndex);
  mode=i;modes.forEach(node=>node.setAttribute('aria-pressed',String(node===b)));
  rebuild(values,true);
  if(i===2&&!animation&&!reduced.matches)lift.click();
 });
 q('[data-face]').onclick=()=>rotate(0);
 q('[data-turn]').onclick=()=>rotate(angle>.85?-.8:angle+.32);
 slider.oninput=()=>{animation=null;open=+slider.value/100;invalidate()};
 lift.onclick=()=>{
  if(animation)animation=null;
  else{
   const end=open>.99?0:1;
   // Explicit playback is available even when automatic motion is off.
   animation={start:open,end,elapsed:0,ms:Math.max(300,Math.abs(end-open)*3400)};
  }
  invalidate();
 };
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,angle]};
 canvas.onlostpointercapture=()=>drag=null;
 canvas.onpointermove=e=>{
  if(!drag)return;
  const a=clamp(drag[1]-(e.clientX-drag[0])*.009,-1.15,1.15);
  rotate(a);angle=a;transition=null;
 };
 canvas.onkeydown=e=>{
  if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();rotate(clamp(angle+(e.key==='ArrowRight'?.2:-.2),-1.15,1.15))}
 };
 const resize=new ResizeObserver(invalidate);resize.observe(canvas);
 canvas.addEventListener('webglcontextlost',()=>{dead=true;resize.disconnect();fallback()});
 return rebuild;
}
