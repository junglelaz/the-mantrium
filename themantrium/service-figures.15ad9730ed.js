import * as T from 'three';

export function createServiceFigure(i,metal,glow){
 const group=new T.Group();
 function piece(geometry,material,y=0){
  const mesh=new T.Mesh(geometry,material);
  mesh.position.y=y;
  group.add(mesh);
  return mesh;
 }
 if(i===0){
  const ring=new T.TorusGeometry(.85,.056,8,52);
  for(let j=0;j<3;j++)piece(ring,j===1?metal:glow).rotation.set(j*Math.PI/3,j*.68,0);
 }else if(i===1){
  const form=new T.OctahedronGeometry(.98);
  const edges=new T.EdgesGeometry(form);
  form.dispose();
  group.add(new T.LineSegments(edges,new T.LineBasicMaterial({color:'#b9e5d5'})));
  piece(new T.OctahedronGeometry(.5),metal);
  const joint=new T.IcosahedronGeometry(.11);
  for(const [x,y,z] of [[.98,0,0],[-.98,0,0],[0,.98,0],[0,-.98,0],[0,0,.98],[0,0,-.98]])
   piece(joint,glow).position.set(x,y,z);
 }else{
  const slab=new T.CylinderGeometry(.88,.80,.32,8);
  const band=new T.CylinderGeometry(.79,.79,.045,8);
  for(const y of [-.43,0,.43]){
   piece(slab,metal,y);
   piece(band,glow,y-.17);
  }
 }
 return group;
}
