import * as T from 'three'

// Cross-sections from sill to roof. Each row defines height, half width,
// front and rear extents and the plan-view corner radius.
function shell(rows,material,parent){
 const positions=[],indices=[],count=40
 for(let [y,w,front,rear,r] of rows){
 for(let j=0;j<count;j++){
 const quadrant=Math.floor(j/10),a=(quadrant+j%10/9)*Math.PI/2
 const right=quadrant===0||quadrant===3,back=quadrant<2
 const x=(right?w-r:r-w)+r*Math.cos(a)
 positions.push(x,y,(back?rear-r:front+r)+r*Math.sin(a))
 }}
 for(let i=0;i<rows.length-1;i++)for(let j=0;j<count;j++){
 const a=i*count+j,b=i*count+(j+1)%count
 indices.push(a,a+count,b,b,a+count,b+count)
 }
 const end=(rows.length-1)*count
 for(let i=1;i<count-1;i++)indices.push(0,i,i+1,end,end+i+1,end+i)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 g.setIndex(indices);g.computeVertexNormals()
 const obj=new T.Mesh(g,material);obj.castShadow=obj.receiveShadow=true;parent.add(obj)
}
export function coachwork(p,part,paint,glass,chrome,lit){
 paint.color.setHex(0x0b1019);paint.roughness=.19;paint.clearcoatRoughness=.075
 shell([[.24,.79,-2.11,2.13,.26],[.31,.93,-2.24,2.26,.24],[.46,.977,-2.30,2.31,.22],
 [.55,.975,-2.29,2.30,.22],[.565,.966,-2.28,2.285,.22],[.58,.966,-2.28,2.298,.22],
 [.82,.98,-2.285,2.29,.24],[1.01,.965,-2.20,2.235,.25],[1.12,.925,-2.04,2.15,.28],
 [1.17,.91,-1.66,2.09,.30],[1.19,.896,-1.2,2.08,.32]],paint,p)
 shell([[1.17,.89,-1.28,2.08,.29],[1.24,.88,-1.22,2.06,.29],[1.66,.822,-.84,1.954,.33],
 [1.75,.80,-.73,1.907,.37],[1.795,.77,-.66,1.86,.38]],glass,p)
 shell([[1.73,.82,-.8,1.95,.37],[1.80,.792,-.74,1.88,.4],[1.866,.716,-.66,1.81,.42],
 [1.908,.54,-.52,1.64,.39],[1.92,.32,-.35,1.48,.28]],paint,p)
 const rubber=0x101319
 for(let k of [-1,1]){
 for(let z of [-.89,.13,1.56])part(.855*k,1.473,z,.068,.581,.092,paint,.02).rotation.z=.127*k
 part(.686*k,1.462,1.985,.158,.619,.11,paint,.051).rotation.x=-.24
 part(.922*k,1.159,.41,.025,.018,3.12,chrome)
 part(1.015*k,1.315,-.91,.245,.16,.19,paint,.07)
 part(.92*k,1.307,-.91,.15,.04,.044,rubber)
 for(let z of [-.21,1.32])part(k*.969,1.033,z,.05,.041,.2,chrome,.017)
 part(.967*k,.49,0,.032,.04,2.54,rubber)
 part(k*.767,.831,2.236,.206,.439,.121,rubber,.079)
 part(k*.767,.831,2.269,.174,.392,.087,p.userData.brakes,.072)
 part(k*.767,.828,2.302,.12,.305,.035,0x691114,.017)
 for(let j=0;j<4;j++)part(k*.767,.731+j*.046,2.322,.095,.012,.008,lit(j===0?0xffe7c1:0xff4433))
 part(k*.767,.953,2.322,.097,.021,.01,lit(0xffb56e))
 part(k*.701,.375,2.311,.189,.038,.014,lit(0xb71918))
 for(let x of [.39,.62])part(k*x,.472,2.313,.029,.029,.01,0x41454a,.005)
 }
 for(let i=0;i<9;i++)part(0,1.25+i*.052,2.063-i*.013,1.24-i*.012,.003,.004,0x6b5b50)
 part(0,1.718,1.958,.35,.023,.022,p.userData.brakes,.007)
 part(-.08,1.258,2.104,.76,.019,.027,rubber,.006).rotation.z=-.062
 part(.22,1.236,2.13,.19,.029,.026,rubber).rotation.z=-.29
 part(0,.789,2.303,.72,.239,.045,rubber,.019)
 part(0,.91,2.324,.672,.028,.045,chrome,.012)
 part(0,1.018,2.239,.093,.058,.033,chrome,.016)
 part(0,1.018,2.258,.067,.037,.016,0x1a2636,.008)
 part(0,1.975,-.39,.494,.164,.276,rubber,.078)
 part(0,1.978,-.304,.424,.120,.131,lit(0xffb63d),.045)
}
