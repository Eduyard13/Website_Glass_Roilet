import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

// Local units scale uniformly with the opening. The room sits behind the reveal,
// outside the moving assembly and outside its shadow-caster list.
export function emeraldRoom(stone){
 const room=new T.Group(),decor=new T.Group();
 room.add(decor);
 const mat=(color,metalness=0,roughness=.7,extra={})=>new T.MeshStandardMaterial({color,metalness,roughness,...extra});
 const brass=mat('#d7aa68',.72,.34),linen=mat('#fff1da'),cream=mat('#f9efdf'),gold=mat('#ba7a3a'),velvet=mat('#09544b'),pine=mat('#083d38'),oak=mat('#74452c'),dark=mat('#281f1b'),rock=mat('#fff7ee',0,.66,{map:stone});
 const glow=new T.MeshBasicMaterial({color:'#fff1ca'});
 const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,20,14),tube=new T.CylinderGeometry(1,1,1,36);
 function part(geo,m,x,y,z,a=1,b=1,c=1,parent=decor){
  const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(a,b,c);o.receiveShadow=true;parent.add(o);return o;
 }
 function box(m,x,y,z,w,h,d,r=0){
  return r?part(new RoundedBoxGeometry(w,h,d,3,r),m,x,y,z):part(cube,m,x,y,z,w,h,d);
 }
 function round(m,x,y,z,r,h){return part(tube,m,x,y,z,r,h,r)}
 function texture(draw){
  const c=document.createElement('canvas');c.width=c.height=512;
  draw(c.getContext('2d'));const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;return map;
 }
 const twilight=texture(g=>{
  const sky=g.createLinearGradient(0,0,500,512);
  sky.addColorStop(0,'#e1c89e');sky.addColorStop(.6,'#fff6df');sky.addColorStop(1,'#c7af88');
  g.fillStyle=sky;g.fillRect(0,0,512,512);g.fillStyle='#be8244';g.beginPath();g.arc(318,140,59,0,2*Math.PI);g.fill();
  ['#cbac83','#81988a','#3e7064','#14423c','#0c302c'].forEach((col,i)=>{
   g.fillStyle=col;g.beginPath();g.moveTo(0,512);
   for(let x=0;x<=512;x++)g.lineTo(x,215+i*63+54*Math.cos(x/88+i*2)+11*Math.cos(x/21+i)+2*Math.sin(x*5));
   g.lineTo(512,512);g.fill();
  });
 });
 const shade=texture(g=>{
  const a=g.createRadialGradient(256,256,70,256,256,255);
  a.addColorStop(0,'#25160eaa');a.addColorStop(1,'#25160e00');g.fillStyle=a;g.fillRect(0,0,512,512);
 });
 const shadow=new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false});
 const plane=new T.PlaneGeometry();
 function contact(x,y,z,w,d){part(plane,shadow,x,y,z,w,d,1).rotation.x=-Math.PI/2}
 part(cube,rock,0,.4,-.92,44,8,.08,room);
 part(cube,rock,0,-.025,-.46,44,.05,.92,room);
 // Walnut wall and recessed brass reveals.
 box(oak,.26,.56,-.853,2.4,1.3,.04);
 box(rock,-.42,.55,-.81,1.24,1.29,.08);
 for(let i=0;i<27;i++)box(i%2?oak:dark,.211+i*.017,.55,-.812,.012,1.28,.045);
 box(brass,.194,.55,-.761,.006,1.3,.009);
 box(glow,.186,.55,-.763,.006,1.3,.01);
 box(brass,-.39,.55,-.764,.004,1.3,.01);
 box(dark,-.075,.578,-.753,.35,.363,.026);
 box(brass,-.075,.578,-.737,.348,.361,.009);
 part(plane,mat('white',0,.8,{map:twilight}),-.075,.578,-.731,.336,.349);
 // Pleated drapery.
 for(let i=0;i<14;i++)round(i%2?cream:linen,-.43-i*.033,.55,-.68,.021,1.2);
 for(const [x,y,z,r] of [[.243,.62,-.51,.045],[.317,.72,-.56,.035],[.274,.815,-.46,.027]]){
  round(brass,x,(y+1.5)/2,z,.002,1.5-y);
  round(brass,x,y+r,z,.009,.025);
  part(sphere,glow,x,y,z,r,r,r);
  const ring=part(new T.TorusGeometry(r*1.35,.002,6,40),brass,x,y,z);
  ring.rotation.y=.46;
 }
 // Sofa, cushions, travertine coffee table and hand-thrown vase.
 box(cream,0,.005,-.405,1.12,.01,.79,.004);
 contact(0,.012,-.55,1.26,.55);
 box(dark,0,.039,-.557,.779,.048,.265,.022);
 box(pine,0,.088,-.547,.858,.096,.32,.045);
 box(velvet,0,.204,-.67,.843,.241,.103,.051);
 for(const sign of [-1,1]){
  box(velvet,sign*.398,.157,-.546,.09,.242,.337,.044);
  box(velvet,sign*.177,.151,-.505,.356,.072,.237,.035);
  box(velvet,sign*.179,.254,-.609,.365,.171,.096,.047).rotation.x=-.14;
  const pillow=box(linen,sign*.255,.247,-.525,.141,.144,.069,.032);
  pillow.rotation.set(-.25,sign*.19,sign*.2);
 }
 box(gold,.167,.226,-.47,.129,.103,.064,.03).rotation.z=-.17;
 contact(-.028,.013,-.225,.49,.37);
 round(brass,-.028,.07,-.225,.105,.106);
 round(rock,-.028,.131,-.225,.177,.024);
 box(pine,-.072,.151,-.18,.114,.015,.082).rotation.y=.15;
 box(linen,-.068,.165,-.18,.113,.012,.08).rotation.y=.08;
 part(sphere,pine,.046,.179,-.218,.039,.043,.039);
 round(pine,.046,.213,-.218,.016,.034);
 for(let j=0;j<5;j++){
  const end=new T.Vector3(.05+.082*Math.cos(j*2.7),.295+.045*Math.sin(j*4),-.22+.032*Math.sin(j));
  const path=new T.LineCurve3(new T.Vector3(.046,.22,-.218),end);
  part(new T.TubeGeometry(path,1,.001,4,false),oak,0,0,0);
  for(let i=1;i<=4;i++){
   const p=path.getPoint(i/4);
   part(sphere,i%2?pine:velvet,p.x,p.y,p.z,.008,.022,.005).rotation.z=(i%2?1:-1)*.92;
  }
 }
 return {room,place(w,h,angle){
  const unit=Math.min(h,Math.max(w*1.65,h*.78));
  room.scale.setScalar(unit);room.position.set(0,0,-423);
  decor.position.x=-Math.tan(angle)*(.36+Math.min(423/unit,.55))*.76;
 }};
}
