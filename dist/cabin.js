import * as T from 'three'

// Driver's eye coordinates in metres. The centre console is to the left.
export function cabin(camera,box,mesh){
 const root=new T.Group()
 camera.add(root);root.position.set(0,.035,-.28)
 const dark=0x12161c, leather=0x20252b, alloy=new T.MeshStandardMaterial({color:0x88919a,metalness:.78,roughness:.31})
 const led=c=>new T.MeshBasicMaterial({color:c,toneMapped:false})
 const blue=led(0x91eaff),ivory=led(0xffebc5),amber=led(0xff9646)
 const part=(x,y,z,w,h,l,c,r=0,p=root)=>box(x,y,z,w,h,l,c,p,r)
 const ring=(x,y,z,r,t,c,p=root)=>mesh(new T.TorusGeometry(r,t,10,64),c,x,y,z,p)
 const disc=(x,y,z,r,c)=>mesh(new T.CircleGeometry(r,48),c,x,y,z,root)
 part(-.43,-.499,-.77,2.27,.48,.48,leather,.063)
 part(-.43,-.334,-.514,2.21,.036,.03,alloy,.009)
 part(-.43,-.33,-.495,2.2,.004,.006,blue)
 part(0,-.321,-.619,.54,.26,.26,dark,.064)
 part(0,-.315,-.488,.47,.211,.035,0x080a10,.016)
 // Windscreen surround, bonnet and demister vents
 for(let x of [-1.27,.71]){
 part(x,.07,-.79,.078,.98,.103,leather,.02).rotation.x=.41
 part(x,.07,-.778,.084,.98,.046,dark,.01).rotation.x=.41
 }
 const bonnet=part(-.43,-.37,-1.59,1.89,.08,1.4,new T.MeshStandardMaterial({color:0x263449,roughness:.22,metalness:.76}),.035)
 bonnet.rotation.x=-.09
 for(let x of [-.87,-.49,.37]){
 part(x,-.263,-.83,.18,.015,.072,dark,.006)
 for(let j=0;j<5;j++)part(x,-.254,-.86+.014*j,.165,.002,.006,alloy)
 }
 for(let x of [-.32,.32]){
 disc(x,-.30,-.501,.052,dark);ring(x,-.30,-.496,.05,.004,alloy)
 for(let j=-2;j<3;j++)part(x,-.30+j*.014,-.49,.076,.004,.018,leather)
 }
 // Analogue dials and digital speed display
 const needles=[]
 for(let x of [-.126,.126]){
 disc(x,-.295,-.465,.089,0x090d13);ring(x,-.295,-.463,.089,.004,alloy)
 for(let i=0;i<=40;i++){
 let a=(i/40-.5)*4.6
 part(x+.074*Math.sin(a),-.295+.074*Math.cos(a),-.461,i%5?.0014:.003,i%5?.006:.014,.001,i>34?amber:ivory).rotation.z=-a
 }
 const pivot=new T.Group();root.add(pivot);pivot.position.set(x,-.295,-.458)
 part(0,.03,0,.003,.073,.003,amber,0,pivot);needles.push(pivot)
 disc(x,-.295,-.453,.009,alloy)
 }
 const digits=[-.027,0,.027].map(x=>[[0,1],[1,.5],[1,-.5],[0,-1],[-1,-.5],[-1,.5],[0,0]].map(([u,v])=>
 part(x+u*.009,-.287+.019*v,-.462,u?.003:.017,u?.016:.003,.001,blue)))
 const wheel=new T.Group();root.add(wheel);wheel.position.set(0,-.415,-.382)
 const rim=new T.Group();wheel.add(rim)
 ring(0,0,0,.192,.018,dark,rim);ring(0,0,.012,.182,.002,alloy,rim)
 for(let a of [-1.32,1.32,Math.PI]){
 const spoke=new T.Group();rim.add(spoke);spoke.rotation.z=a
 part(0,.116,0,.042,.14,.022,alloy,.009,spoke)
 part(0,.11,.012,.037,.117,.012,leather,.005,spoke)
 for(let i=-1;i<=1;i++)part(i*.009,.126,.02,.004,.008,.002,ivory,0,spoke)
 }
 part(0,0,.018,.157,.128,.07,leather,.032,rim)
 ring(0,0,.055,.025,.003,alloy,rim)
 part(0,.193,.017,.016,.029,.006,amber,.002,rim)
 root.traverse(o=>{o.layers.set(1);o.castShadow=false;o.receiveShadow=false})
 camera.layers.enable(1)
 return function update(visible,truck,steer,speed,rpm){
 root.visible=visible
 if(!visible)return
 bonnet.visible=!truck
 wheel.rotation.x=truck?-.4:-.19
 rim.rotation.z=-steer*2.4
 needles[0].rotation.z=2.3-4.6*rpm
 needles[1].rotation.z=2.3-4.6*speed/80
 const str=String(speed).padStart(3)
 digits.forEach((segs,i)=>segs.forEach((o,j)=>o.visible=!!([63,6,91,79,102,109,125,7,127,111][str[i]]&(1<<j))))
 }
}
