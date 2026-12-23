// Synthesised four-stroke pulses. Audio starts only after a user gesture.
let ctx,master,voices,filter
export function unlock(){
 if(!window.AudioContext)return
 if(ctx){if(ctx.state==='suspended')ctx.resume();return}
 ctx=new AudioContext()
 filter=ctx.createBiquadFilter();filter.type='lowpass'
 master=ctx.createGain();master.gain.value=0
 filter.connect(master).connect(ctx.destination)
 voices=[1,2,3,4.02].map((mult,i)=>{
 const osc=ctx.createOscillator(),vol=ctx.createGain()
 vol.gain.value=[.54,.26,.13,.07][i];osc.type=i?'sine':'triangle'
 osc.connect(vol).connect(filter);osc.start()
 return {osc,mult}
 })
}
export function sound(rpm,truck,load,enabled){
 if(!ctx)return
 const time=ctx.currentTime
 const frequency=(truck?32:28)+rpm*(truck?92:151)
 for(let {osc,mult} of voices)osc.frequency.setTargetAtTime(frequency*mult,time,.07)
 filter.frequency.setTargetAtTime(180+rpm*480+load*250,time,.09)
 master.gain.setTargetAtTime(enabled?.045+load*.084+rpm*.038:0,time,.06)
}
