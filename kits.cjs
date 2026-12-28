const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const page=await b.newPage({viewport:{width:320,height:568},hasTouch:true})
 page.setDefaultTimeout(3000)
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.goto(require('node:url').pathToFileURL(__dirname+'/SnapStudio.html').href)
 await page.evaluate(()=>{
  for(const id of Object.keys(K)){
   showPartHelp(id)
   if(!$('aboutText').textContent||!$('aboutTitle').textContent.startsWith(id+' ·')||!$('aboutArt').querySelector('svg'))throw Error(id)
   $('aboutPart').close()
  }
 })
 const desktop=await b.newPage({viewport:{width:1366,height:840}})
 await desktop.goto(page.url())
 desktop.setDefaultTimeout(3000)
 await desktop.click('[data-index="4"]')
 const state=await desktop.evaluate(()=>snapshot())
 await desktop.click('#info [data-about]')
 await desktop.keyboard.press('Delete')
 await desktop.keyboard.press('Escape')
 assert.equal(await desktop.evaluate(()=>snapshot()),state)
 await desktop.click('[data-about="U6"]')
 assert.match(await desktop.innerText('#aboutText'),/recording/)
 assert.match(await desktop.getAttribute('#aboutSource','href'),/#page=4$/)
 await desktop.click('#aboutPart button')
 assert(await desktop.evaluate(()=>!armed))
 await desktop.close()
 const original=await page.evaluate(()=>snapshot())
 await page.tap('#partsButton')
 await page.tap('#chooseKit')
 await page.fill('#kitQuery','SC-750')
 await page.locator('#kitList button').filter({hasText:/^SC750 ·/}).tap()
 assert.equal(await page.evaluate(()=>snapshot()),original)
 await page.reload()
 assert.equal(await page.evaluate(()=>kitId),'SC750')
 console.log(await page.evaluate(()=>{
  const check=(v,msg)=>{if(!v)throw Error(msg)}
  for(const [code,k] of Object.entries(kits)){
   check(Object.keys(k.stock).length>0,code)
   for(const [id,n] of Object.entries(k.stock))check(K[id]&&Number.isInteger(n)&&n>0,code+' '+id+' '+n)
  }
  running=true
  for(const id of Object.keys(extraNames)){
   let expected=pins(make(id,0,0))
   check(new Set(expected.map(String)).size===expected.length,'duplicate '+id)
   for(let r=0;r<4;r++){
    const p=make(id,0,0,r)
    check(String(pins(p))===String(expected),'rotation '+id)
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
    svg.innerHTML=art(p)
    check(!/NaN|undefined/.test(svg.innerHTML),'art '+id)
    if(!r){
     const dots=Array.from(svg.querySelectorAll('circle[stroke="#576b82"]'),el=>[+el.getAttribute('cx')/50,+el.getAttribute('cy')/50])
     check(dots.length===expected.length&&expected.every(pt=>dots.some(d=>String(d)===String(pt))),'snaps '+id+' '+dots+' vs '+expected)
    }
    parts=[p];solve(.04)
    check(Number.isFinite(p.i+p.v)&&p.flows.every(e=>JSON.stringify(e).indexOf('null')<0),'solve '+id)
    expected=expected.map(([x,y])=>[-y,x])
   }
  }
  const battery=()=>make('B1',0,0)
  const wire=(x,y,end)=>({...make('J3A',x,y),end})
  for(const [id,truth] of Object.entries({U15:'1100',U16:'0001',U17:'0111',U18:'1110',U19:'1000',U20:'0110'})){
   for(let j=0;j<4;j++){
    const g=make(id,0,0)
    parts=[battery(),g,wire(0,1,[j&2?0:2,0])]
    if(id!=='U15')parts.push(wire(1,1,[j&1?0:2,0]))
    solve()
    check(!fault&&Math.abs(g.volts().at(-1)-3*Number(truth[j]))<.1,id+' input '+j+' '+g.volts())
   }
  }
  const led=make('D9',0,0)
  parts=[battery(),led];solve();check(led.i>.001,'blue LED')
  parts=[battery(),make('D9',2,0,2)];solve();check(Math.abs(parts[1].i)<1e-6,'reverse')
  const ctrl=make('U33',0,0)
  parts=[battery(),ctrl];solve();check(ctrl.volts()[2]<.1,'D1 off')
  ctrl.value=1;solve();check(ctrl.volts()[2]>2.5,'D1 high')
  for(const id of ['M5','M6']){
   const meter=make(id,0,0)
   parts=[battery(),meter];solve()
   check(Math.abs(meter.v-3)<.01&&meter.i<.001,id+' voltage')
   meter.value=0;solve();check(meter.i>.01,id+' low current range')
  }
  const radio=make('FM2',0,0),speaker=make('SP2',2,1)
  radio.on=true
  parts=[battery(),radio,speaker,wire(4,1,[2,0]),make('SP3',6,2),make('B1',6,2)]
  solve()
  check(speaker.signal==='FM2'&&!parts[4].signal,'isolated audio circuits')
  return Object.keys(kits).length+' profiles, '+Object.keys(extraNames).length+' additional types, mobile selection and circuit checks passed'
 }))
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
