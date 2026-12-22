import * as T from 'three';

// A recessed photographic backdrop. The real jambs and rails occlude it.
export function emeraldRoom(refresh){
 const material=new T.MeshBasicMaterial({color:0xc2ad91,toneMapped:false});
 const room=new T.Mesh(new T.PlaneGeometry(1,1),material);
 const photo=new T.TextureLoader().load('v3.1/emerald-room.webp',()=>{
  material.color.set(0xffffff);material.map=photo;material.needsUpdate=true;refresh();
 });
 photo.colorSpace=T.SRGBColorSpace;
 photo.anisotropy=4;
 function place({w,h,inset,box,top},yaw){
  const depth=inset?box+12:45;
  room.position.set(0,h/2,-depth);
  room.scale.set(w+2,h+2,1);
  // Cover in projected dimensions, keeping the focus on the seating area.
  const projected=w*Math.cos(yaw);
  // Undo the orthographic shear so furniture stays level even at side angles.
  const elevation=Math.atan(.34*Math.abs(yaw));
  const vertical=Math.cos(elevation),rise=-w*Math.sin(yaw)*Math.sin(elevation);
  const extent=top*vertical+Math.abs(rise);
  const aspect=1672/941,frame=Math.max(projected,extent*aspect);
  const u=projected/frame,k=aspect/frame;
  photo.matrixAutoUpdate=false;
  photo.matrix.set(
   u,0,(1-u)*(.5-.14*Math.sin(yaw)),
   rise*k,h*vertical*k,(1-extent*k)*.4-Math.min(0,rise*k),
   0,0,1
  );
 }
 return {room,place};
}
