import * as T from 'three'
// Lamp blooms are placed at the projected positions of the light fittings.
// They fade with distance and disappear behind the driver.
export function lighting(scene,lamps,camera,context){
 if(typeof document==="undefined")return ()=>{}
 const V=T.Vector3,spot=new V(),local=new V(),towards=new V()
 const pool=[]
 if(context)for(let i=0;i<6;i++){
 const source=new T.PointLight(0xffb869,70,16,2)
 pool.push(source);scene.add(source)
 }
 const canvas=document.createElement('canvas')
 canvas.id='light'
 const ctx=canvas.getContext('2d')
 if(ctx)document.querySelector('main').before(canvas)
 const beams=[]
 if(context)for(let k of [-1,1]){
 const beam=new T.SpotLight(0xffefd2,310,43,.39,.72,1.85)
 scene.add(beam,beam.target);beams.push(beam)
 }
 function flare(x,y,r,color,intensity){
 const glow=ctx.createRadialGradient(x,y,0,x,y,r)
 for(let [u,v] of [[0,.91],[.09,.52],[.31,.16],[.68,.038],[1,0]])glow.addColorStop(u,'rgba('+color+','+v*intensity+')')
 ctx.fillStyle=glow;ctx.fillRect(x-r,y-r,2*r,2*r)
 }
 const warm='255,165,63'
 return function lights(player,traffic,truck){
 if(!ctx)return
 if(canvas.width!==innerWidth||canvas.height!==innerHeight){canvas.width=innerWidth;canvas.height=innerHeight}
 const w=canvas.width,h=canvas.height
 ctx.clearRect(0,0,w,h);ctx.globalCompositeOperation='lighter'
 const f=h/2/Math.tan(camera.fov*Math.PI/360)
 camera.updateMatrixWorld()
 function light(pos,size,col=warm,power=1){
 local.copy(pos).applyMatrix4(camera.matrixWorldInverse)
 if(local.z>-.4||local.z< -150)return
 spot.copy(pos).project(camera)
 if(Math.abs(spot.x)>1.15||Math.abs(spot.y)>1.15)return
 const x=(spot.x+1)*w/2,y=(1-spot.y)*h/2
 flare(x,y,Math.min(110,Math.max(3,size*f/-local.z)),col,power*Math.min(1,64/-local.z))
 }
 for(let lamp of lamps)light(lamp,1.65)
 if(context){
 lamps.sort((a,b)=>a.distanceToSquared(camera.position)-b.distanceToSquared(camera.position))
 pool.forEach((o,i)=>o.position.copy(lamps[i]))
 beams.forEach((o,i)=>{
 const a=player.rotation.y
 o.position.set(i? .65:-.65,.76,truck?-4.12:-2.34).applyAxisAngle(T.Object3D.DEFAULT_UP,a).add(player.position)
 o.target.position.set(i?1.1:-1.1,-.58,-18).applyAxisAngle(T.Object3D.DEFAULT_UP,a).add(player.position)
 })
 }
 for(let t of traffic){
 const m=t.p
 if(m.position.distanceToSquared(camera.position)>110*110)continue
 towards.subVectors(camera.position,m.position)
 if(towards.x*Math.sin(m.rotation.y)+towards.z*Math.cos(m.rotation.y)>0)continue
 for(let k of [-1,1]){
 const pos=new V(k*(m.userData.length>6?.88:.7),.76,-m.userData.length/2).applyQuaternion(m.quaternion).add(m.position)
 light(pos,.76,'255,221,167')
 }}
 if(player.visible)for(let k of [-1,1]){
 const pos=new V(k*(truck?.91:.767),truck?.68:.831,truck?4.06:2.32).applyQuaternion(player.quaternion).add(player.position)
 light(pos,.34,'255,31,9',.65)
 }
 }
}
