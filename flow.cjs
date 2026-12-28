const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage({viewport:{width:1150,height:770}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(require('node:url').pathToFileURL(__dirname+'/SnapStudio.html').href)
 const ev=s=>p.evaluate(s)
 await p.click('[data-index="5"]')
 assert.match(await p.textContent('#readout'),/2\.79 V · [\d.]+ mA/)
 await p.click('#showFlow')
 assert.match(await p.textContent('#readout'),/2\.79 V · [\d.]+ mA/)
 await p.click('[data-index="2"]')
 assert.match(await p.textContent('#readout'),/2\.79 mV · [\d.]+ mA/)
 await p.screenshot({path:'Current.png'})
 assert(await ev("parts[3].flows[0].from===1&&parts[5].flows[0].from===0&&document.querySelectorAll('[data-flow]').length===11"))
 await p.click('[data-index="4"]')
 assert.match(await p.textContent('#readout'),/Open switch · 3\.00 V · 0 mA/)
 assert(await ev("!document.querySelector('[data-flow]')&&!!document.querySelector('[data-block=S1]')"))
 await p.reload()
 assert(await ev("showFlow.checked&&!!$('flowLayer')"))
 await p.click('#run')
 assert(await ev("!$('flowLayer').childElementCount"))
 await p.click('#run')
 console.log(await ev(`(()=>{
 const check=(v,m)=>{if(!v)throw Error(m)}
 reset(manual(8));check(document.querySelector('[data-block=D1]')&&!document.querySelector('[data-flow]'),'reverse diode')
 reset([make('B1',0,0),make('W3',0,0)])
 check(fault&&$('flowLayer').innerHTML.includes('#a11b31'),'short')
 reset([make('B1',0,0),make('W4',0,0,1),make('W4',2,0,1),make('L1',0,1),make('R1',0,2)])
 check(parts[1].flows.length===2&&parts[1].flows[0].amps>parts[1].flows[1].amps,'branch split and dead end')
 for(let n of manualIds){reset(manual(n));check(!$('flowLayer').innerHTML.includes('NaN'),'geometry '+n)}
 return 'flow directions, switch, reverse bias, pause, short, split current, manual builds passed'
 })()`))
 await p.click('#showFlow')
 assert(await ev("!$('flowLayer')"))
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
