// Depth-buffered triangle fallback for browsers with WebGL disabled.
import * as T from 'three'
export function software(canvas){
 const ctx=canvas.getContext('2d'),projection=new T.Matrix4(),model=new T.Matrix4(),mvp=new T.Matrix4()
 const A=new T.Vector3(),n=A.clone(),sun=new T.Vector3(.24,.16,-1).normalize()
 let w,h,depth,rgba,img,scale=1,kind,flags,skyImage
 const noise=new Float32Array(65536)
 for(let i=0;i<noise.length;i++)noise[i]=Math.random()-.5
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
 if(z<depth[i]){depth[i]=z;rgba[i]=col;flags[i]=kind}
 }}
 }
 const verts=[],color=new T.Color(),frustum=new T.Frustum(),sphere=new T.Sphere(),lowPoly=new T.CylinderGeometry(1,1,1,6)
 function draw(o,m){
 let geom=o.geometry,mat=o.material
 if(!mat.color||o.isReflector)return
 kind=mat.bumpMap?1:mat.color.getHex()===0x486376?2:mat.color.getHex()===0x807d7d?3:mat.isMeshPhysicalMaterial||mat.metalness>.5?4:mat.vertexColors?5:0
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
 if(mat.vertexColors)color.set(0x805d4b)
 color.convertLinearToSRGB()
 for(let i=0;i<(idx?.length??pos.count);i+=3){
 let k=idx?idx[i]:i,a=verts[k],b=verts[idx?idx[i+1]:i+1],c=verts[idx?idx[i+2]:i+2]
 if(a.z>1||b.z>1||c.z>1||a.z<0||b.z<0||c.z<0)continue
 if((b.x-a.x)*(c.y-a.y)>=(b.y-a.y)*(c.x-a.x))continue
 n.fromBufferAttribute(norm,k).transformDirection(m)
 let f=mat.isMeshBasicMaterial?1:.45+.26*n.y+.66*Math.max(0,n.dot(sun))
 let spec=kind===4?Math.max(0,n.y+.18)*57:0
 let haze=Math.min(.93,.00038/Math.max(.00001,1-(a.z+b.z+c.z)/3))
 f*=255*(1-haze)
 triangle(a,b,c,Math.min(255,color.r*f+haze*153+spec*.64),Math.min(255,color.g*f+haze*143+spec*.82),Math.min(255,color.b*f+haze*150+spec))
 }
 }
 let cam
 return {shadowMap:{},setPixelRatio(r){scale=r},setSize(x,y){
 let k=Math.min(1,800*scale/x)
 w=canvas.width=Math.round(x*k);h=canvas.height=Math.round(y*k)
 flags=new Uint8Array(w*h);depth=new Float32Array(w*h);img=ctx.createImageData(w,h);rgba=new Uint32Array(img.data.buffer)
 },render(scene,camera){
 cam=camera;scene.updateMatrixWorld();cam.updateMatrixWorld();projection.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
 frustum.setFromProjectionMatrix(projection);depth.fill(2)
 flags.fill(0)
 if(!skyImage&&this.clouds){
 const c=document.createElement('canvas');c.width=1536;c.height=864
 const g=c.getContext('2d');g.drawImage(this.clouds,0,0,c.width,c.height)
 skyImage=new Uint32Array(g.getImageData(0,0,c.width,c.height).data.buffer)
 }

 const f=h*.5/Math.tan(cam.fov*Math.PI/360)
 const forward=cam.getWorldDirection(A),heading=Math.atan2(forward.x,-forward.z)
 const horizon=Math.floor(h/2+forward.y*f)
 const cols=new Int32Array(w)
 for(let x=0;x<w;x++){
 let a=heading+Math.atan((x-w*.5)/f)
 cols[x]=Math.min(1535,Math.floor(Math.abs(((a/Math.PI+2.75)%1)*2-1)*1536))
 }
 for(let y=0;y<h;y++){
 let off=Math.floor(863*Math.max(0,1-1.44*Math.max(0,(horizon-y)/f)))*1536
 for(let x=0;x<w;x++)rgba[y*w+x]=y>horizon?0xff665954:skyImage?.[off+cols[x]]??0xff755445
 }
 scene.traverseVisible(o=>{
 if(!o.isMesh||o.isReflector||!o.material.color)return
 if(o.isInstancedMesh){for(let i=0;i<o.count;i++){o.getMatrixAt(i,tmp);model.multiplyMatrices(o.matrixWorld,tmp);draw(o,model)}}
 else draw(o,o.matrixWorld)
 })
 // Perspective-aware road grain and screen-space reflections for CPU fallback.
 const rgb=img.data
 let centre=0,bottom=-1,width=1
 if(this.body?.visible){
 const pos=A.copy(this.body.position)
 pos.z+=this.body.userData.length/2*Math.cos(this.body.rotation.y)
 pos.x+=this.body.userData.length/2*Math.sin(this.body.rotation.y)
 pos.applyMatrix4(cam.matrixWorldInverse)
 width=1.13*f/-pos.z;pos.applyMatrix4(cam.projectionMatrix)
 centre=(1+pos.x)*w*.5;bottom=(1-pos.y)*h*.5
 }
 for(let y=Math.max(horizon,0);y<h;y++){
 const span=Math.max(.1,y-horizon)
 const shade=bottom<0?0:Math.exp(-(((y-bottom+width*.17)/(width*.25))**2))
 for(let x=0;x<w;x++){
 let i=y*w+x,k=flags[i]
 if(!k||k>3)continue
 let rnd=noise[(i*13)&65535],d=noise[(y*59+(x>>3))&65535]
 let ry=Math.max(0,Math.min(h-1,Math.floor(horizon-span*.88+rnd*span*.042+d*6)))
 let rx=Math.min(w-1,Math.max(0,x+Math.round(rnd*6)))
 let j=(ry*w+rx)*4
 let mix=(k===2?.49:k===1?.33:.22)+rnd*.22
 let grain=(rnd*18+d*6)*Math.min(1,span/100)
 if(k===1&&shade>0){
 const contact=shade*Math.max(0,1-((x-centre)/width)**4)
 mix*=1-contact;grain-=31*contact
 }
 for(let n=0;n<3;n++)rgb[i*4+n]=rgb[i*4+n]*(1-mix)+rgb[j+n]*mix+grain
 }}
 ctx.putImageData(img,0,0)
 }}
}
