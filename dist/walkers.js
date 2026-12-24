import * as T from 'three'
// Pavement figures share meshes. Hip swing and knee flexion are driven by distance.
export function walkers(scene){
 const people=[],materials=new Map()
 const cloth=new T.CylinderGeometry(.19,.24,.72,10),joint=new T.CapsuleGeometry(.068,.31,3,6)
 const head=new T.SphereGeometry(.117,10,8),shaft=new T.CylinderGeometry(.009,.009,.83,6)
 const canopy=new T.SphereGeometry(.54,12,6,0,Math.PI*2,0,Math.PI*.46)
 function add(parent,g,c,x,y,z){
 if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,side:T.DoubleSide}))
 let o=new T.Mesh(g,materials.get(c));o.position.set(x,y,z);parent.add(o);o.castShadow=true
 return o
 }
 for(let i=0;i<14;i++){
 let body=new T.Group(),legs=[],coat=[0x242635,0x765743,0x263339,0x483036,0x73685a][i%5]
 scene.add(body);body.scale.setScalar(.91+i%4*.039)
 let torso=add(body,cloth,coat,0,1.04,0);torso.scale.z=.74
 add(body,head,0x8a604b,0,1.53,0).scale.y=1.21
 add(body,head,0x292427,0,1.59,.018)
 for(let k of [-1,1]){
 let hip=new T.Group(),knee=new T.Group()
 hip.position.set(.103*k,.866,0);body.add(hip)
 knee.position.y=-.402;hip.add(knee)
 add(hip,joint,0x181e27,0,-.201,0)
 add(knee,joint,0x181e27,0,-.196,0)
 add(knee,head,0x151515,0,-.39,-.05).scale.set(.62,.46,1.21)
 let arm=add(body,joint,coat,k*.218,1.179,0)
 arm.scale.y=1.12;arm.rotation.x=k===1?.86:-.12
 legs.push({hip,knee,k})
 }
 add(body,shaft,0x343331,.19,1.52,-.164)
 add(body,canopy,[0x162030,0x282733,0x632733,0x232227][i%4],.19,1.696,-.164).scale.y=.48
 people.push({body,legs,i})
 }
 let time=0
 return (dt,camera)=>{
 time+=dt
 for(let {body,legs,i} of people){
 let s=(time*(1.07+.06*(i%4))+i*27.79+13)%366,dir=s<183?1:-1
 let phase=s*4.98
 body.position.set((i%2?1:-1)*(i%4<2?5.65:6.94),.166+.027*Math.abs(Math.sin(phase)),-58-Math.min(s,366-s))
 body.rotation.y=dir===1?0:Math.PI
 body.visible=body.position.distanceToSquared(camera.position)<96*96
 if(body.visible)for(let {hip,knee,k} of legs){
 const step=Math.sin(phase)*k
 hip.rotation.x=.39*step+.065
 knee.rotation.x=-.11-.46*Math.max(0,k*Math.cos(phase))
 }
 }
 }
}
