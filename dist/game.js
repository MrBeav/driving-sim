import {walkers} from './walkers.js'
import {lighting} from "./light.js"
import {coachwork} from './coachwork.js'
import {cabin} from './cabin.js'
import {sound,unlock} from './engine.js'
import * as T from 'three'
import {Reflector} from './vendor/Reflector.js'
import {RoundedBoxGeometry} from './vendor/RoundedBoxGeometry.js'
const $=id=>document.getElementById(id), PI=Math.PI,V=T.Vector3, sin=Math.sin,cos=Math.cos,clamp=T.MathUtils.clamp
let seed=224
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const scene=new T.Scene(),camera=new T.PerspectiveCamera(62,1,.12,1300)
import {software} from './software.js'
const context=$('world').getContext('webgl2',{antialias:true,powerPreference:'high-performance'})
const renderer=!context?software($('world')):new T.WebGLRenderer({context,canvas:$('world'),antialias:true,powerPreference:'high-performance'})
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
renderer.toneMapping=T.ACESFilmicToneMapping
renderer.toneMappingExposure=1.1
scene.fog=new T.FogExp2(0x9c9090,.0028)
const sun=new T.DirectionalLight(0xffb580,1.85)
sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-65,right:65,top:65,bottom:-65,near:1,far:380})
sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.035
scene.add(sun,sun.target,new T.HemisphereLight(0xc1d6ff,0x827372,1.15))
const cloudMap=typeof Image==='undefined'?null:await new T.TextureLoader().loadAsync('./dusk.webp')
if(cloudMap)cloudMap.colorSpace=T.SRGBColorSpace
const sky=new T.Mesh(new T.SphereGeometry(950,40,24),new T.ShaderMaterial({
 uniforms:{clouds:{value:cloudMap}},side:T.BackSide,depthWrite:false,
 vertexShader:'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 dir; uniform sampler2D clouds;
 void main(){
 vec3 d=normalize(dir);
 float a=atan(d.x,-d.z);
 float u=abs(fract(a/3.14159265+.75)*2.-1.);
 float h=max(d.y,0.);
 vec3 c=texture2D(clouds,vec2(u,clamp(h*1.48,.006,.994))).rgb;
 c=mix(c,vec3(.038,.068,.116),smoothstep(.45,.83,h));
 c=mix(vec3(.039,.045,.056),c,smoothstep(-.16,.00,d.y));
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`
}))
if(!context&&cloudMap)renderer.clouds=cloudMap.image
scene.add(sky)
function texture(draw){
 const c=document.createElement('canvas');c.width=c.height=4096
 const ctx=c.getContext('2d');draw(ctx)
 const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t
}
const asphalt=texture(c=>{
 const img=c.createImageData(4096,4096),p=img.data
 for(let i=0;i<p.length;i+=4){let n=rand()*135+rand()*80;p[i]=p[i+1]=p[i+2]=n;p[i+3]=255}
 c.putImageData(img,0,0)
 for(let i=0;i<8000;i++){c.fillStyle=rand()<.5?'#ffffff14':'#00000020';c.fillRect(rand()*4096,rand()*4096,rand()*24,rand()*6)}
 c.strokeStyle='#09090985'
 for(let i=0;i<64;i++){
 let x=rand()*4096,y=rand()*4096
 c.beginPath();c.moveTo(x,y);c.lineWidth=1+rand()*3
 for(let j=0;j<29;j++){x+=rand()*22-8;y+=rand()*45-21;c.lineTo(x,y)}
 c.stroke()
 }
 c.fillStyle='#12121236'
 for(let x of [535,1088,2925,3478])for(let i=0;i<140;i++)c.fillRect(x+rand()*75,rand()*4096,1+rand()*4,rand()*340)
})
const facade=texture(c=>{
 c.fillStyle='#836959';c.fillRect(0,0,4096,4096)
 for(let i=0;i<256;i++)for(let j=-1;j<128;j++){c.fillStyle=['#ad8971','#9e7c66','#99735e'][Math.floor(rand()*3)];c.fillRect(j*32+i%2*16,i*16,30,14)}
 for(let y=0;y<4096;y+=512)for(let x=0;x<4096;x+=512){
 function rect(color,u,v,w,h){c.fillStyle=color;c.fillRect(x+u,y+v,w,h)}
 rect('#604f47',0,0,512,33);rect('#dec6a8',0,0,512,16)
 rect('#dec6a8',93,64,326,355);rect('#201f22',112,80,288,334)
 for(let i=0;i<2;i++)for(let j=0;j<3;j++)rect(rand()<.23?'#ffce81':['#273849','#36475a','#1b2731'][j],127+i*136,95+j*103,125,94)
 rect('#5b4238',83,430,346,24);rect('#f5ddbd',83,407,346,23)
 }
})
facade.colorSpace=T.SRGBColorSpace
const materials=new Map(),cube=new T.BoxGeometry(),cylinder=new T.CylinderGeometry(1,1,1,16),batch=new Map()
function mat(c){if(c.isMaterial)return c;if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c}));return materials.get(c)}
const lit=c=>new T.MeshBasicMaterial({color:c,toneMapped:false}),gold=lit(0xffda89),white=lit(0xfff4cc),red=lit(0xff2523),lime=lit(0xddff57)
function mesh(g,c,x,y,z,parent=scene){
 let o=new T.Mesh(g,mat(c));o.position.set(x,y,z);o.castShadow=o.receiveShadow=true
 if(parent===scene&&(g===cube||g===cylinder)){
 let key=o.material.uuid+g.id;if(!batch.has(key))batch.set(key,[]);batch.get(key).push(o)
 }else parent.add(o)
 return o
}
function box(x,y,z,w,h,l,c,p,r=0){let o=mesh(r?new RoundedBoxGeometry(w,h,l,3,r):cube,c,x,y,z,p);if(!r)o.scale.set(w,h,l);return o}
function post(x,y,z,r,h,c,p){let o=mesh(cylinder,c,x,y,z,p);o.scale.set(r,h,r);return o}
function rod(a,b,r,c){let m=a.clone().lerp(b,.5),o=post(m.x,m.y,m.z,r,a.distanceTo(b),c);o.quaternion.setFromUnitVectors(new V(0,1,0),b.clone().sub(a).normalize())}
const longRoute=globalThis.location?.search.includes('extended')||false
const R=95,L=longRoute?820:440,half=L+PI*R,total=2*half,wrap=s=>(s%total+total)%total
function route(s,lane=0){
 s=wrap(s);let flip=s>=half?1:0;s-=flip*half
 let a=Math.max(0,s-L)/R,x=R*(1-cos(a)),z=-Math.min(L,s)-R*sin(a)
 if(flip){x=2*R-x;z=-L-z;a+=PI}
 return {x:x+lane*cos(a),z:z+lane*sin(a),a}
}
function along(s,d,y,w,h,l,c,p){let {x,z,a}=route(s,d),o=box(x,y,z,w,h,l,c,p);o.rotation.y=-a;return o}
const iron=0x52746a,stone=0x807d7d
box(80,-5,-400,1500,6,1700,0x34383b)
mesh(new T.PlaneGeometry(1250,204,125,24),new T.MeshStandardMaterial({color:0x486376,roughness:.18,metalness:.4}),90,-1.7,-154).rotation.x=-PI/2
const lamps=[]
const segments=Math.ceil(total/4.93)
for(let i=0;i<segments;i++){
 let s=total*i/segments
 along(s,0,-.39,16,.76,5.3,0x303640)
 along(s,0,.014,.115,.018,2.6,0xe2dfd5)
 for(let k of [-1,1]){
 along(s,k*6.45,.05,3,.22,5.3,stone)
 for(let d of [4.49,4.72])along(s,k*d,.018,.064,.01,5.15,0xffbd36)
 if(route(s).z< -52&&route(s).z> -256){
 along(s,k*7.65,.76,.22,1.24,.26,iron)
 for(let h of [.33,.46,1.15,1.31])along(s,k*7.65,h,.09,.1,5.15,iron)
 for(let j=-3;j<=3;j++){
 const step=s+j*.704
 along(step,k*7.65,.795,.07,.69,.057,iron)
 for(let sign of [-1,1])along(step+sign*.1,k*7.65,1.035,.091,.32,.058,iron).rotation.x=-sign*.72
 }
 }
 if(i%5===0){
 let {x,z}=route(s+8,k*6.3)
 post(x,3,z,.094,6,iron);post(x,.7,z,.174,1.4,iron)
 lamps.push(new V(x,6.38,z))
 for(let [h,r] of [[.28,.28],[.39,.245],[1.15,.206],[1.43,.18],[1.53,.143],[5.22,.132],[5.38,.175]])post(x,h,z,r,.105,iron)
 for(let h of [1.37,5.66,5.9])post(x,h,z,.17,.09,0xa68852)
 for(let d of [-.57,0,.57]){
 let y=d===0?6.7:6.23
 post(x+d,y,z,.197,.562,gold)
 post(x+d,y+.308,z,.257,.069,iron);post(x+d,y+.389,z,.186,.097,iron)
 post(x+d,y+.514,z,.062,.197,0xad7838)
 post(x+d,y-.316,z,.182,.088,iron)
 if(Math.abs(x)<10&&z>-260&&z<-45){
 for(let k of [-1,1])post(x+d+k*.145,y,z+.138,.018,.57,iron)
 if(d)rod(new V(x,5.37,z),new V(x+d,y-.29,z),.047,0xbb8544)
 }
 }
 post(x,6.014,z,.089,.62,iron)
 }
 }
}
const shader=Reflector.ReflectorShader
const wet=new Reflector(new T.PlaneGeometry(800,1000),{textureWidth:1024,textureHeight:1024,multisample:0,shader:{...shader,
 uniforms:{...shader.uniforms,grain:{value:null}},
 vertexShader:'varying vec2 road;\n'+shader.vertexShader.replace('vUv =','road = position.xy; vUv ='),
 fragmentShader:'varying vec2 road;uniform sampler2D grain;\n'+shader.fragmentShader.replace('vec4 base = texture2DProj( tDiffuse, vUv );',`
 float g=texture2D(grain,road/14.).r;
 float puddle=texture2D(grain,road/6500.).r;
 float wetness=smoothstep(.29,.56,puddle);
 float ripple=texture2D(grain,road*vec2(.007,.04)).r-.42;
 vec2 q=vUv.xy/vUv.w+vec2(g-.43,ripple)*vec2(.011,.072)*(1.15-.65*wetness);
 vec4 base=texture2D(tDiffuse,q);
 vec2 spread=vec2(0.,.006*(1.-wetness));
 base.rgb=.5*base.rgb+.25*(texture2D(tDiffuse,q+spread).rgb+texture2D(tDiffuse,q-spread).rgb);
 float opacity=clamp(.18+wetness*.27-g*.24,.07,.52);`).replace('vec4( blendOverlay( base.rgb, color ), 1.0 )','vec4(base.rgb,opacity)')}})
wet.material.uniforms.grain.value=asphalt;wet.material.transparent=true;wet.material.depthWrite=false
wet.rotation.x=-PI/2;wet.position.set(95,.004,-220);scene.add(wet)
// Fine gravel, repairs and shallow cracks in the asphalt height map.
const paving=new T.MeshStandardMaterial({color:0x40444b,map:asphalt,roughness:.83,bumpMap:asphalt,bumpScale:.014,roughnessMap:asphalt})
asphalt.repeat.set(1,1)
const ribbon=[],uvs=[]
for(let i=0;i<segments*2;i++){
 for(let [n,d] of [[0,-5],[0,5],[1,5],[0,-5],[1,5],[1,-5]]){
 let p=route((i+n)*total/(2*segments),d);ribbon.push(p.x,-p.z,0);uvs.push(d/12,(i+n)*total/(24*segments))
 }
}
let strip=new T.BufferGeometry()
strip.setAttribute('position',new T.Float32BufferAttribute(ribbon,3));strip.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));strip.computeVertexNormals()
wet.geometry=strip;wet.position.set(0,.005,0)
const surface=mesh(strip,paving,0,0,0);surface.rotation.x=-PI/2;surface.castShadow=false
// Ray intersections with nearby blocks estimate sky visibility and diffuse bounce at each storey.
const blocks=[]
for(let s=0;s<total;s+=22)for(let k of [-1,1]){
 let p=route(s,k*20)
 if(p.z>-267&&p.z<-42||p.x<5&&p.z<-255&&p.z>-380||p.x>4&&p.x<155&&s%half>L)continue
 blocks.push({...p,h:16+Math.floor(rand()*5)*4})
}
for(let i=0;i<110;i++){
 let a=rand()*PI*2;blocks.push({x:95+cos(a)*390,z:-L/2+sin(a)*(L/2+310),h:25+rand()*95,a})
}
// A second row of riverfront buildings frames the eastern bank.
for(let i=0;i<7;i++)blocks.push({x:41+21*i,z:-282,h:21+((i*13)%14),a:0})
const shopLight=lit(0xffc084)
const walls=new T.MeshStandardMaterial({map:facade,vertexColors:true})
for(let b of blocks){
 let {x,z,h,a}=b,g=new T.BoxGeometry(20,h,18,1,4,1),colors=[]
 let nearby=blocks.filter(o=>o!==b&&Math.hypot(x-o.x,z-o.z)<78)
 for(let i=0;i<g.attributes.position.count;i++){
 let origin=new V().fromBufferAttribute(g.attributes.position,i).applyAxisAngle(new V(0,1,0),-a).add(new V(x,h/2,z))
 let n=new V().fromBufferAttribute(g.attributes.normal,i).applyAxisAngle(new V(0,1,0),-a)
 let occ=0,bounce=0
 for(let j=0;j<12;j++){
 let v=new V(sin(j*2.4),j/10+.09,cos(j*2.4)).normalize()
 if(v.dot(n)<0)v.reflect(n)
 let ray=new T.Ray(origin,v)
 let closest=Infinity,normal=0
 for(let o of nearby){
 const hit=ray.intersectBox(new T.Box3(new V(o.x-9,0,o.z-9),new V(o.x+9,o.h,o.z+9)),new V())
 if(!hit)continue
 const distance=origin.distanceTo(hit)
 if(distance>=closest)continue
 closest=distance
 normal=hit.z<o.z-8.99?1:hit.x>o.x+8.99?.24:.05
 }
 if(closest<Infinity){occ++;bounce+=normal/(1+closest*.04)}
 }
 let light=1-occ/17;colors.push(light+bounce*.096,light+bounce*.051,light+bounce*.025)
 g.attributes.uv.setY(i,g.attributes.uv.getY(i)*h/32)
 }
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 mesh(g,walls,x,h/2,z).rotation.y=-a
 box(x,h,z,20.5,.55,18.5,0x776960).rotation.y=-a
 box(x,h+1,z,10,2,9,0x564e47).rotation.y=-a
 if(z===-282){
 for(let j=-9;j<=9;j+=3){
 box(x+j,h/2,z+9.08,.28,h,.35,0x95826a)
 for(let y=2;y<h-1;y+=3.55){
 box(x+j+1.36,y,z+9.07,1.45,2.39,.18,0x201c20)
 box(x+j+1.36,y,z+9.19,1.24,2.16,.13,rand()<.39?shopLight:0x233346)
 box(x+j+1.36,y-1.16,z+9.27,1.69,.15,.28,0xbaa891)
 box(x+j+1.36,y+.15,z+9.29,1.33,.105,.16,0x513e33)
 }
 }
 for(let j=0;j<4;j++)box(x,h+.4+j*.66,z,20-j,.73,17-j*3,0x384351)
 }
}
const sandstone=0xc69963,trim=0xf0d198,roof=0x374244
function spire(x,y,z,w,h){let o=mesh(new T.CylinderGeometry(.05,w*.71,h,4),roof,x,y+h/2,z);o.rotation.y=PI/4}
function tower(x,z){
 box(x,27,z,11,54,11,sandstone)
 for(let k of [-1,1])for(let i=-5;i<=5;i++){
 for(let j=0;j<2;j++){
 let u=j?k*5.55:i,v=j?i:k*5.55
 box(x+u,26,z+v,.42,52,.42,trim)
 if(Math.abs(i)<5)box(x+u,44,z+v,.67,7,.67,0x624335)
 }}
 for(let h of [8,20,32,39,49,51,53,64,66,68])box(x,h,z,12.6,.75,12.6,trim)
 box(x,58.5,z,11.9,11,11.9,roof)
 for(let j=0;j<4;j++){
 let a=j*PI/2,p=new T.Group();scene.add(p);p.position.set(x+sin(a)*6,58.5,z+cos(a)*6);p.rotation.y=a
 mesh(new T.CircleGeometry(4.84,64),gold,0,0,0,p);mesh(new T.CircleGeometry(4.48,64),white,0,0,.03,p)
 for(let i=0;i<60;i++)box(4*sin(i*PI/30),4*cos(i*PI/30),.06,i%5?.07:.25,i%5?.24:.88,.05,roof,p).rotation.z=-i*PI/30
 for(let [a,l] of [[.96,3.5],[-1.06,2.6]])box(l*sin(a)/2,l*cos(a)/2,.12,.3,l,.08,roof,p).rotation.z=-a
 }
 spire(x,68,z,12,16);box(x,81,z,6,5,6,sandstone);spire(x,83,z,7,12);post(x,95,z,.16,5,gold)
 for(let i of [-5.5,5.5])for(let j of [-5.5,5.5])spire(x+i,67,z+j,2,8)
}
const litWindow=lit(0xefac57)
tower(-50,-276)
for(let i=0;i<23;i++){
 let x=-62-i*6;box(x,13,-280,6,26,29,sandstone)
 for(let j of [-2,0,2]){
 box(x+j,14,-265.4,1.32,17,.4,0x302d2b)
 for(let y of [6,10,14,18,22]){
 box(x+j,y,-265.1,1.96,.27,.49,trim)
 if((i+j+y)%3===0)box(x+j,y-1.75,-265.15,1.02,2.78,.12,litWindow)
 }
 box(x+j,15,-265.1,.14,17,.18,trim)
 }
 box(x,2,-265,6,1,.8,trim)
 for(let y of [3.3,22.72,24.87])box(x,y,-265,6,.2,1,trim)
 box(x,24,-280,6,1,31,trim);box(x,27,-280,6,4,22,roof)
 box(x-3,15,-265,.78,30,.9,trim);spire(x-3,30,-265,1.5,4)
 if(i%7===0){
 let h=i===14?55:37
 box(x,h/2,-279,10,h,13,sandstone)
 for(let k of [-4.9,4.9]){
 box(x+k,h/2,-272,1.16,h+3,1.5,trim)
 spire(x+k,h+1.5,-272,1.6,6)
 }
 for(let k=-3;k<4;k+=2)box(x+k,h-5,-272.4,1.18,7,.44,roof)
 for(let y of [h-9,h-1,h])box(x,y,-279,11,.52,14,trim)
 spire(x,h,-279,11,8)
 }
}
// Observation wheel
const hub=new V(141,55,-75)
function rim(a,z){return new V(hub.x+49*sin(a),hub.y+49*cos(a),hub.z+z)}
for(let i=0;i<96;i++){
 let a=i*PI/48,b=a+PI/48
 for(let z of [-1.4,1.4])rod(rim(a,z),rim(b,z),.37,0xf0e7db)
 rod(rim(a,-1.4),rim(b,1.4),.13,white)
 if(i%2===0)rod(hub,rim(a,0),.082,0xe8dac8)
 if(i%3===0){let p=rim(a,0);box(p.x,p.y,p.z,4,2.6,4,0x465569,scene,1);box(p.x,p.y-.94,p.z,3.7,.35,4.1,white)}
}
for(let x of [-18,18])rod(hub,new V(hub.x+x,0,hub.z+20),1.6,0xeee4d8)
post(141,55,-75,3,5,white).rotation.x=PI/2
box(141,-1,-60,65,3,38,stone)
// Trees, shop fronts and roofline details on both banks.
const foliage=new T.IcosahedronGeometry(1,1)
for(let i=0;i<blocks.length-110;i++){
 const b=blocks[i]
 if(b.z<-400&&b.z>-L+10&&b.x<50){
 const sign=b.x<0?1:-1
 box(b.x+sign*10.1,2.1,b.z,.23,3.9,17,0x162935)
 for(let j=-8;j<=8;j+=2)box(b.x+sign*10.24,2,b.z+j,.24,4,.14,0x826547)
 box(b.x+sign*10.5,4.2,b.z,1.35,.3,17,i%2?0x15554d:0x7d2931)
 box(b.x+sign*10.3,3.72,b.z,.12,.12,16,gold)
 }
 if(i%3===0)box(b.x+5,b.h+2,b.z,1.2,4,1.2,0x644237)
}
for(let j=0;j<total;j+=31){
 let q=route(j)
 if(q.z>-277&&q.z<0)continue
 let {x,z}=route(j,j%2?-8.6:8.6)
 post(x,2.35,z,.19,5,0x503c32)
 for(let i=0;i<3;i++){
 let leaf=mesh(foliage,[0x444927,0x60632b,0x77702e][i],x+sin(i*2)*.88,4.6+i*.83,z+cos(i*2)*.92)
 leaf.scale.set(1.87,2.34,1.88)
 }
}
for(let items of batch.values()){
 let o=new T.InstancedMesh(items[0].geometry,items[0].material,items.length)
 items.forEach((m,i)=>{m.updateMatrix();o.setMatrixAt(i,m.matrix)})
 o.castShadow=o.receiveShadow=true;scene.add(o)
}
const clear=new T.Scene(),env=new T.WebGLCubeRenderTarget(256,{type:T.HalfFloatType}),probe=new T.CubeCamera(.1,1200,env)
clear.add(sky);if(context)probe.update(renderer,clear);scene.add(sky);if(context)scene.environment=env.texture
const glass=new T.MeshStandardMaterial({color:0x203042,roughness:.13,metalness:.62}),chrome=new T.MeshStandardMaterial({color:0xced7dd,roughness:.22,metalness:.88})
function vehicle(type,color){
 let p=new T.Group(),heavy=type==='truck',bus=type==='bus',cab=type==='taxi',w=heavy||bus?2.45:1.95,l=heavy||bus?8:4.6
 p.userData.length=l;let paint=new T.MeshPhysicalMaterial({color,metalness:.58,roughness:.22,clearcoat:1,clearcoatRoughness:.095})
 p.userData.brakes=lit(0xc71712)
 p.userData.wheels=[]
 const part=(x,y,z,a,b,c,m,r=0)=>box(x,y,z,a,b,c,m,p,r)
 if(!cab)part(0,.65,0,w,.65,l,paint,.17)
 if(bus||heavy){
 part(0,1.65,-2.89,w,2.6,2.12,paint,.14);part(0,2.14,-2.93,w+.03,1,2.16,glass,.09)
 part(0,2.14,.98,w,2.75,5.94,heavy?0xd4d6d6:paint,.07)
 if(bus){
 for(let y of [1.76,3.59]){
 part(0,y,-4.015,2.26,1.12,.069,glass,.032)
 part(0,y,-4.06,.045,1.14,.03,0x14171d)
 part(0,y+.48,-4.061,2.06,.022,.021,lit(0xffcc7a))
 }
 part(0,2.689,-4.067,2.22,.41,.068,0x191916)
 for(let j=0;j<14;j++)part(-.94+j*.092,2.69,-4.106,.067,.126,.012,gold)
 part(.846,2.69,-4.108,.22,.178,.012,gold)
 for(let k of [-1,1])part(k*1.28,2.03,-4,.172,.38,.18,0x182027,.05)
 part(0,3.55,0,w,1.45,l,paint,.11);for(let y of [2,3.55])for(let z=-3.3;z<4;z+=1.1)part(0,y,z,w+.02,.89,.98,glass)}
 else{part(0,2.12,3.97,.04,2.73,.07,0x353b41);for(let x of [-.8,.8])part(x,2.15,3.98,.06,2.58,.08,chrome)}
 }else if(cab){coachwork(p,part,paint,glass,chrome,lit)}else{
 part(0,.98,.12,w,.46,4.24,paint,.19)
 part(0,1.4,.43,1.79,.89,3.06,glass,.22)
 part(0,1.84,.43,1.82,.18,2.98,paint,.09)
 part(0,1.18,.45,1.89,.05,3.17,chrome)
 for(let x of [-.87,.87]){
 for(let z of [-.87,.34,1.73])part(x,1.5,z,.1,.67,.12,paint)
 part(x*1.17,1.35,-.88,.27,.18,.23,paint,.07)
 for(let z of [.06,1.22])part(x*1.117,1.05,z,.04,.05,.2,chrome)
 }
 part(0,1.54,1.967,1.34,.49,.016,glass)
 part(0,1.35,1.99,.82,.026,.03,0x171717).rotation.z=-.12
 part(0,.99,2.24,.86,.057,.06,chrome)
 part(0,1.77,1.949,.52,.047,.035,p.userData.brakes)
 part(0,1.207,2.095,1.63,.027,.038,chrome)
 part(0,1.07,2.22,.15,.08,.04,chrome,.016)
 for(let k of [-1,1]){
 part(k*.93,.68,.1,.095,.082,3.97,chrome,.023)
 part(k*.67,1.49,1.977,.025,.44,.013,0x192331)
 part(k*.72,1.815,.41,.026,.04,2.9,chrome)
 }
 part(0,.73,-2.286,.82,.47,.055,0x0f1011,.025)
 for(let j=-6;j<=6;j++)part(j*.06,.74,-2.319,.016,.4,.029,chrome)
 }
 if(!cab) part(0,.47,l/2,w*.94,.12,.14,chrome,.05)
 part(0,cab?.79:.74,l/2+.042,.58,.15,.025,lit(0xffc627))
 // Embossed lettering on the rear plate and taxi light.
 function letters(text,y,z,size){
 const glyph={L:'100100100100111',S:'111100111001111',2:'111001111100111',6:'111100111101111',T:'111010010010010',A:'010101111101101',X:'101101010101101',I:'111010010010111'}
 const pieces=[]
 for(let i=0;i<text.length;i++)for(let j=0;j<15;j++)if(glyph[text[i]]?.[j]==='1')pieces.push([(i-text.length/2)*4+j%3+1.5,2-Math.floor(j/3)])
 const font=new T.InstancedMesh(cube,mat(0x15161a),pieces.length)
 pieces.forEach(([x,v],i)=>font.setMatrixAt(i,new T.Matrix4().makeScale(size,size,.005).setPosition(x*size,y+v*size,z)))
 p.add(font)
 }
 letters('LS26 TXI',cab?.79:.74,l/2+.058,.016)
 if(cab)letters('TAXI',1.977,-.235,.018)
 for(let d of [-1,1]){
 part(d*w*.36,.75,-l/2,.4,.19,.09,white)
 if(!cab)part(d*w*.37,.68,l/2,.38,.16,.09,p.userData.brakes)
 if(heavy){
 part(d*1.16,2.04,3.965,.043,2.84,.05,chrome)
 for(let y of [1.14,2.12,3])part(d*1.06,y,4.006,.27,.09,.06,chrome)
 part(d*.62,1.31,4.036,.32,.057,.054,chrome)
 part(d*.64,3.434,3.99,1.08,.046,.02,lit(0xff6234))
 part(d*1.35,2.29,-3.6,.21,.53,.16,0x212731,.06)
 for(let j=-2;j<3;j++)part(d*1.232,2.11,1+j*1.1,.045,2.74,.05,chrome)
 }
 for(let z of [-l*.32,l*.32]){
 let r=l>5?.5:.36
 if(heavy||cab){
 const pivot=new T.Group();p.add(pivot);pivot.position.set(d*(w/2-.1),r,z)
 const hub=new T.Group();pivot.add(hub);p.userData.wheels.push({pivot,hub,r})
 for(let i=0;i<8;i++){
 let a=i*PI/4
 box(d*.144,.13*sin(a),.13*cos(a),.022,.038,.157,chrome,hub).rotation.x=-a
 }
 }
 for(let [f,m,width] of [[1,0x101216,.25],[.64,chrome,.265],[.36,0x303436,.28]]){
 let tire=post(d*(w/2-.1),r,z,r*f,width,m,p);tire.rotation.z=PI/2
 }}
 }
 if(context){
 const shadow=mesh(new T.PlaneGeometry(w*1.36,l*1.21),contactMaterial,0,.028,0,p)
 shadow.rotation.x=-PI/2;shadow.renderOrder=2;shadow.castShadow=false
 }
 scene.add(p);return p
}
scene.add(camera)
const updateCabin=cabin(camera,box,mesh)
let muted=false,rpm=0
// Keep vehicles grounded on mobile, where the directional shadow pass is off.
const contactMaterial=new T.ShaderMaterial({
 transparent:true,depthWrite:false,
 vertexShader:'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec2 v;void main(){float f=1.-smoothstep(.55,1.,max(abs(v.x),abs(v.y)));gl_FragColor=vec4(.004,.006,.01,.67*f);}'
})
const walk=walkers(scene)
const lights=lighting(scene,lamps,camera,context)
const fleet=[vehicle('taxi',0x101824),vehicle('truck',0x09477b)]
fleet[1].visible=false
let truck=false,player=fleet[0],traffic=[]
for(let i=0;i<10;i++)traffic.push({s:wrap(119+i*total/10),v:-8,p:vehicle(i%4?'car':'bus',[0xbb101b,0x738095,0xdddcd4,0x314058][i%4])})
let s=60,d=-2.37,speed=0,angle=0,steer=0,view=0,quality=matchMedia('(pointer:coarse)').matches?1:2
let money=0,stage=0,hold=0,notice=0,keys={},crash=0
try{money=Number(localStorage.londonCash)||0}catch{}
const taxiStops=[[238,'Westminster'],[417,'Whitehall'],[half+45,'Waterloo'],[half+387,'South Bank']]
const freightStops=[[315,'Store loading bay'],[half+24,'Rail depot'],[half+350,'Riverside quay'],[total-80,'Market hall']]
if(longRoute){
 taxiStops.splice(2,0,[592,'Covent Garden'],[790,'Aldwych'])
 freightStops.splice(1,0,[628,'Produce market'],[784,'Strand stores'])
}
const marker=new T.Group();scene.add(marker)
for(let k of [-1,1]){
 box(k*1.75,.045,0,.105,.05,15,lime,marker)
 box(0,.045,k*7.5,3.6,.05,.14,lime,marker)
 box(k*.55,3.7,0,1.45,.24,.18,lime,marker).rotation.z=k*.61
}
function place(o,s,d){let p=route(s,d);o.position.set(p.x,0,p.z);o.rotation.y=-p.a;return p}
let goal,left
function mission(){
 let stops=truck?freightStops:taxiStops,[dest,title]=stops[stage%stops.length]
 goal=dest;left=wrap(goal-s);place(marker,goal,-2.56)
 $('target').textContent=title;$('task').textContent=(truck?'Freight':'Taxi')+' • '+(stage%2?(truck?'Unload':'Drop off'):(truck?'Load':'Pick up'))
 $('cash').textContent='£'+money.toFixed(2);$('job').textContent=truck?'Lorry':'Black cab'
}
function tell(t,seconds=2){$('msg').textContent=t;notice=seconds}
function reset(){d=-2.37;s=stage===0?60:wrap(goal-75);angle=steer=speed=hold=0;mission()}
let dialog=document.querySelector('dialog')
function pause(){keys={};sound(0,truck,0,false);if(dialog.open)dialog.close();else dialog.showModal()}
$('resume').onclick=$('menu').onclick=pause
$('cam').onclick=()=>{view=(view+1)%3}
$('reset').onclick=()=>{reset();pause()}
function select(t){
 if(truck!==t){
 truck=t;player.visible=false;player=fleet[Number(t)];stage=0;reset()
 }
 $('taxi').classList.toggle('chosen',!t);$('truck').classList.toggle('chosen',t);if(dialog.open)pause()
}
$('taxi').onclick=()=>select(false);$('truck').onclick=()=>select(true)
function resize(){
 renderer.setPixelRatio(context?Math.min(devicePixelRatio,[1,1.5,2.5][quality]):[.75,1.3,2][quality])
 renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.fov=camera.aspect<1?78:62;camera.updateProjectionMatrix()
 wet.visible=quality>0;let n=quality===2?2048:1024;wet.getRenderTarget().setSize(n,n)
 renderer.shadowMap.enabled=quality>0
 $('quality').textContent=(context?'Graphics · ':'Software · ')+['Mobile','High','Ultra'][quality]
}
$('district').textContent=longRoute?'Switch to Westminster · 1.48 km':'Extend via Aldwych · 2.24 km'
$('district').onclick=()=>{location.search=longRoute?'':'?extended'}
$('audio').onclick=()=>{muted=!muted;$('audio').textContent=muted?'Engine sound · Off':'Engine sound · On'}
onresize=resize;$('quality').onclick=()=>{quality=(quality+1)%3;resize()}
onkeydown=e=>{unlock();let k=e.key.toLowerCase();if(k==='escape'&&!e.repeat){e.preventDefault();pause()}else if(!dialog.open){keys[k]=true;if(k==='c'&&!e.repeat)$('cam').click()}}
onkeyup=e=>keys[e.key.toLowerCase()]=false
onblur=()=>{keys={};sound(0,truck,0,false);if(!dialog.open)pause()}
for(let b of document.querySelectorAll('[data-key]')){
 b.onpointerdown=e=>{unlock();b.setPointerCapture(e.pointerId);keys[b.dataset.key]=true}
 b.onlostpointercapture=b.onpointercancel=b.onpointerup=()=>keys[b.dataset.key]=false
}
const map=$('map').getContext('2d')
function drawMap(){
 map.fillStyle='#222c36';map.fillRect(0,0,350,228)
 map.save();map.translate(175,154);map.rotate(-route(s).a)
 let p=route(s,d);map.translate(-p.x,-p.z)
 map.fillStyle='#315570';map.fillRect(-600,-256,1400,204)
 for(let b of blocks){map.fillStyle='#38434c';map.fillRect(b.x-9,b.z-9,18,18)}
 function path(start,len,color,width){
 map.beginPath();for(let i=0;i<=len;i+=3){let q=route(start+i);map.lineTo(q.x,q.z)}
 map.strokeStyle=color;map.lineWidth=width;map.stroke()
 }
 path(0,total+3,'#79838b',15);path(s,Math.max(0,left),'#dcff57',5)
 let g=route(goal);map.fillStyle='#dcff57';map.beginPath();map.arc(g.x,g.z,9,0,7);map.fill();map.restore()
 map.fillStyle='white';map.beginPath();map.moveTo(175,136);map.lineTo(188,169);map.lineTo(175,163);map.lineTo(162,169);map.fill()
}
function tick(dt){
 let input=Number(!!(keys.w||keys.arrowup))-Number(!!(keys.s||keys.arrowdown))
 let turn=Number(!!(keys.d||keys.arrowright))-Number(!!(keys.a||keys.arrowleft))
 let brake=keys[' ']||input*speed<0
 if(input<0&&Math.abs(left)<7.5&&speed===0&&hold>0)input=0
 if(brake||!input)speed=Math.sign(speed)*Math.max(0,Math.abs(speed)-dt*(brake?9:1.4))
 else speed=clamp(speed+input*dt*(truck?2.35:4.2),-5,truck?20:28)
 steer+=(turn-steer)*Math.min(1,dt*8)
 rpm+=dt*5*((.04+(Math.abs(speed)%(truck?4:6))/(truck?5:7)+Math.max(0,input)*.09)-rpm)
 player.userData.brakes.color.setHex(brake?0xff7355:0xff2811)
 for(let {pivot,hub,r} of player.userData.wheels){
 pivot.rotation.y=pivot.position.z<0?-steer*.43:0;hub.rotation.x-=speed*dt/r
 }
 let curved=s%half>L,forward=speed*cos(angle)/(curved?1-d/R:1)
 angle=clamp(angle+(steer*speed*(truck?.09:.15)/(1+Math.abs(speed)*.09)-(curved?forward/R*.3:0))*dt,-1.26,1.26)
 if(!turn)angle*=Math.exp(-dt*3.8)
 d+=speed*sin(angle)*dt
 let edge=4.9-(truck?1.28:1)-Math.abs(sin(angle))*(truck?3:1.65)
 if(Math.abs(d)>edge){d=clamp(d,-edge,edge);angle=0;speed*=.75}
 s=wrap(s+forward*dt);left-=forward*dt
 crash-=dt
 for(let t of traffic){
 t.s=wrap(t.s+t.v*dt)
 let delta=wrap(t.s-s+half)-half
 if(crash<0&&Math.abs(delta)<(truck?4:2.3)+(t.p.userData.length/2)&&d>.04){
 speed=angle=0;d=-2.37;crash=1;tell('Collision · Returned to left lane')
 }}
 if(left< -7.5){s=wrap(goal-36);left=36;speed=angle=0;d=-2.37;tell('Missed stop · Try again')}
 if(Math.abs(left)<7.5&&d< -1.3&&Math.abs(speed)<.48){
 hold+=dt;speed=0
 if(hold>.85){
 if(stage%2){let fee=truck?48:16.5;money+=fee;try{localStorage.londonCash=money}catch{}tell('Job complete  +£'+fee.toFixed(2))}
 else tell(truck?'Cargo loaded':'Passenger aboard')
 stage++;mission();hold=0
 }}else hold=0
 notice-=dt;if(notice<0)$('msg').textContent=left<15?'Stop in the left bay':''
}
function render(){
 let p=place(player,s,d);player.rotation.y-=angle;player.visible=view!==1
 for(let t of traffic){place(t.p,t.s,2.35);t.p.rotation.y+=PI}
 let a=p.a+angle,dir=new V(sin(a),0,-cos(a)),loc=player.position
 const side=new V(cos(a),0,sin(a))
 camera.position.copy(loc).addScaledVector(dir,view===1?(truck?2.94:.5):view===2?-15:truck?-11:-7.34)
 if(view===1)camera.position.addScaledVector(side,truck?.59:.39)
 camera.position.y=view===1?(truck?2.47:1.52):view===2?8:truck?5:2.48
 camera.lookAt(loc.clone().addScaledVector(side,view===1?(truck?.59:.39):0).addScaledVector(dir,view===2?17:14).setY(view===1?camera.position.y-.56:view===2?0:.68))
 sky.position.copy(camera.position);sun.target.position.copy(loc);sun.position.copy(loc).add(new V(36,24,-150))
 let mph=Math.round(Math.abs(speed)*2.237)
 updateCabin(view===1,truck,steer,mph,rpm)
 sound(rpm,truck,keys.w||keys.arrowup?1:0,!muted)
 $('guide').style.visibility=view===1?'hidden':'visible'
 $('dial').style.visibility=view===1&&camera.aspect>1.2?'hidden':'visible'
 $('speed').textContent=mph;$('speed').style.color=mph>20?'#ff956b':'white';$('gear').textContent=speed<0?'R':'D'
 $('range').textContent=Math.max(0,Math.round(left))+' m'
 $('arrow').setAttribute('d',left<15?'M5 5H19V19H5Z':s%half>L-32?'M6 21V10Q6 6 10 6H21M16 1L21 6L16 11':'M12 21V3M4 11l8-8 8 8')
 drawMap();if(!context)renderer.body=player;lights(player,traffic,truck);renderer.render(scene,camera)
}
resize();select(false);mission();tell('')
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!dialog.open)pause()})
let last=performance.now()
function frame(now){
 let elapsed=Math.min(.12,(now-last)/1000);last=now
 if(!dialog.open){walk(elapsed,camera);while(elapsed>0){let dt=Math.min(elapsed,.016);tick(dt);elapsed-=dt}render()}
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
