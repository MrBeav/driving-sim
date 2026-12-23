import assert from 'node:assert/strict'
import {readFileSync,writeFileSync,unlinkSync} from 'node:fs'
const code=readFileSync('dist/game.js','utf8')
const fake=`
const stub={getContext:()=>null,classList:{toggle(){}},style:{},setAttribute(){}}
const document={createElement:()=>stub,getElementById:()=>stub,querySelector:()=>stub,querySelectorAll:()=>[]}
const matchMedia=()=>({matches:false}),innerWidth=800,innerHeight=600,devicePixelRatio=1,localStorage={}
let onresize,onkeydown,onkeyup,onblur
`
const tests=`
select(false);mission()
for(const freight of [false,true]){
 select(freight);stage=0;reset()
 for(let j=0;j<4;j++){
 const start=money
 keys={w:true}
 for(let i=0;i<10000&&left>speed*speed/18+1;i++){
 keys.w=speed<10
 if(s%half>L&&angle<-.013)keys.d=true
 else keys.d=false
 tick(.016)
 }
 keys={' ':true}
 for(let i=0;i<200;i++)tick(.016)
 assert.equal(stage,j+1,'Stop '+j+' at '+left+' lane '+d)
 assert.equal(money-start,j%2?(freight?48:16.5):0)
 }
}
console.log('8 stops completed. Balance £'+money)
`
const filename='dist/.simulation-test.mjs'
try{
 writeFileSync(filename,"import assert from 'node:assert/strict';"+fake+code.split('let last=')[0].replace('draw(ctx)','void ctx').replace('software($(\'world\'))','{shadowMap:{},setSize(){},setPixelRatio(){}}')+tests)
 await import('./'+filename)
}finally{unlinkSync(filename)}
