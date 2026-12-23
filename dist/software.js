// Depth-buffered triangle fallback for browsers with WebGL disabled.
import * as T from 'three'
export function software(canvas){
 const ctx=canvas.getContext('2d'),projection=new T.Matrix4(),model=new T.Matrix4(),mvp=new T.Matrix4()
 const A=new T.Vector3(),n=A.clone(),sun=new T.Vector3(.24,.16,-1).normalize()
 let w,h,depth,rgba,img,scale=1
 const tmp=new T.Matrix4(),simple=new WeakMap()
 function triangle(a,b,c,r,g,bl){
 const x0=Math.max(0,Math.ceil(Math.min(a.x,b.x,c.x))),x1=Math.min(w-1,Math.floor(Math.max(a.x,b.x,c.x)))
 const y0=Math.max(0,Math.ceil(Math.min(a.y,b.y,c.y))),y1=Math.min(h-1,Math.floor(Math.max(a.y,b.y,c.y)))
 if(x1<x0||y1<y0)return
 const dx=b.x-a.x,dy=b.y-a.y,ex=c.x-a.x,ey=c.y-a.y,det=dx*ey-dy*ex
 if(det>=0)return
 const col=(255<<24)|(bl<<16)|(g<<8)|r
 for(let y=y0;y<=y1;y++){
 let u=(x0-a.x)*ey-(y-a.y)*ex,v=(y-a.y)*dx-(x0-a.x)*dy
 for(let x=x0,i=y*w+x;x<=x1;x++,i++,u+=ey,v-=dy){
 if(u>0||v>0||u+v<det)continue
 let z=a.z+(u*(b.z-a.z)+v*(c.z-a.z))/det
 if(z<depth[i]){depth[i]=z;rgba[i]=col}
 }}
 }
 const verts=[],color=new T.Color(),frustum=new T.Frustum(),sphere=new T.Sphere(),lowPoly=new T.CylinderGeometry(1,1,1,6)
 function draw(o,m){
 let geom=o.geometry,mat=o.material
 if(!mat.color||o.isReflector)return
 if(!geom.boundingSphere)geom.computeBoundingSphere()
 sphere.copy(geom.boundingSphere).applyMatrix4(m)
 if(!frustum.intersectsSphere(sphere))return
 let dist=sphere.center.distanceTo(cam.position)
 if(dist>100&&sphere.radius<.28)return
 if(dist>25&&geom.type==='CylinderGeometry'&&geom.parameters.radiusTop===1)geom=lowPoly
 if(dist>420&&sphere.radius<100)return
 if(dist>15&&(geom.type==='RoundedBoxGeometry'||geom.parameters?.depthSegments>4)){
 if(!simple.has(geom)){let {width,height,depth}=geom.parameters;simple.set(geom,new T.BoxGeometry(width,height,depth))}
 geom=simple.get(geom)
 }
 mvp.multiplyMatrices(projection,m)
 let pos=geom.attributes.position,norm=geom.attributes.normal,idx=geom.index?.array
 for(let i=0;i<pos.count;i++){
 let v=verts[i]??=new T.Vector3()
 v.fromBufferAttribute(pos,i).applyMatrix4(mvp)
 v.x=(1+v.x)*w/2;v.y=(1-v.y)*h/2
 }
 color.copy(mat.color)
 if(mat.vertexColors)color.set(0x986f58)
 color.convertLinearToSRGB()
 for(let i=0;i<(idx?.length??pos.count);i+=3){
 let k=idx?idx[i]:i,a=verts[k],b=verts[idx?idx[i+1]:i+1],c=verts[idx?idx[i+2]:i+2]
 if(a.z>1||b.z>1||c.z>1||a.z<0||b.z<0||c.z<0)continue
 if((b.x-a.x)*(c.y-a.y)>=(b.y-a.y)*(c.x-a.x))continue
 n.fromBufferAttribute(norm,k).transformDirection(m)
 let f=mat.isMeshBasicMaterial?1:.67+.19*n.y+.48*Math.max(0,n.dot(sun))
 let haze=Math.min(.93,.00038/Math.max(.00001,1-(a.z+b.z+c.z)/3))
 f*=255*(1-haze)
 triangle(a,b,c,Math.min(255,color.r*f+haze*232),Math.min(255,color.g*f+haze*174),Math.min(255,color.b*f+haze*145))
 }
 }
 let cam
 return {shadowMap:{},setPixelRatio(r){scale=r},setSize(x,y){
 let k=Math.min(1,800*scale/x)
 w=canvas.width=Math.round(x*k);h=canvas.height=Math.round(y*k)
 depth=new Float32Array(w*h);img=ctx.createImageData(w,h);rgba=new Uint32Array(img.data.buffer)
 },render(scene,camera){
 cam=camera;scene.updateMatrixWorld();cam.updateMatrixWorld();projection.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
 frustum.setFromProjectionMatrix(projection);depth.fill(2)
 let light=A.copy(sun).multiplyScalar(500).add(cam.position).project(cam)
 let sx=(light.x+1)*w/2,sy=(1-light.y)*h/2
 for(let y=0;y<h;y++){
 let t=Math.min(1,y/h*2.3)
 for(let x=0;x<w;x++){
 let q=((x-sx)**2+(y-sy)**2)/(h*h)
 let l=light.z>1?0:q<.00034?255:70/(1+q*33)
 rgba[y*w+x]=(255<<24)|(Math.min(255,150+13*t+l*.45)<<16)|(Math.min(255,107+73*t+l*.8)<<8)|Math.min(255,62+183*t+l)
 }}
 scene.traverseVisible(o=>{
 if(!o.isMesh||o.isReflector||!o.material.color)return
 if(o.isInstancedMesh){for(let i=0;i<o.count;i++){o.getMatrixAt(i,tmp);model.multiplyMatrices(o.matrixWorld,tmp);draw(o,model)}}
 else draw(o,o.matrixWorld)
 })
 ctx.putImageData(img,0,0)
 }}
}
