const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
 for(const [width,height] of [[390,844],[844,390],[768,1024],[320,568],[1024,768]]){
  const page=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(pathToFileURL(__dirname+'/SnapStudio.html').href)
  const tap=s=>page.locator(s).tap({timeout:2200})
  const compact=await page.isVisible('#partsButton')

  if(compact)await tap('#partsButton')
  await tap('[data-card="W2"]')
  await tap('#Rotate')
  const peg=async(x,y)=>page.evaluate(([x,y])=>{
   const p=new DOMPoint(85+x*50,95+y*50).matrixTransform(board.getScreenCTM())
   return [p.x,p.y]
  },[x,y])
  await page.touchscreen.tap(...await peg(1,1))
  assert.equal(await page.evaluate(()=>parts.some(p=>p.id==='W2'&&p.x===1&&p.y===1&&p.r===1)),true)
  const cdp=await page.context().newCDPSession(page)
  const touch=(type,...points)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points.map(([x,y],id)=>({x,y,id}))})
  const [x,y]=await peg(4.5,3)
  await touch('touchStart',[x-30,y],[x+30,y])
  await touch('touchMove',[x-60,y],[x+60,y])
  await touch('touchEnd')
  assert.ok(await page.evaluate(()=>z>1.8&&parts.length===7))
  await tap('#Fit')
  const sw=await page.evaluate(()=>parts.find(p=>p.id==='S1').on)
  await page.touchscreen.tap(...await peg(5,2))
  assert.equal(await page.evaluate(()=>parts.find(p=>p.id==='S1').on),!sw)
  await touch('touchStart',await peg(1,1))
  for(let i=1;i<=5;i++){await touch('touchMove',await peg(1+i/5,1));await page.waitForTimeout(30)}
  await page.waitForTimeout(150)
  await touch('touchEnd')
  assert.ok(await page.evaluate(()=>parts.some(p=>p.id==='W2'&&p.x===2&&p.y===1)))
  if(compact)await tap('#partsButton')
  await page.waitForSelector('#list',{timeout:2000})
  const list=await page.locator('#list').boundingBox()
  await page.locator('#list').evaluate(el=>el.scrollTop=0)
  await touch('touchStart',[list.x+42,list.y+list.height-25])
  await touch('touchMove',[list.x+42,list.y+25])
  await page.waitForTimeout(160)
  await touch('touchEnd')
  await page.waitForFunction(()=>document.querySelector('#list').scrollTop>0,null,{timeout:2500})
  assert.ok(await page.evaluate(()=>!armed))
  await page.waitForTimeout(500);await tap('[data-card="JR"]')
  await page.touchscreen.tap(...await peg(2,2))
  await page.touchscreen.tap(...await peg(5,5))
  assert.deepEqual(await page.evaluate(()=>parts.at(-1).end),[5,5])
  await tap('#browse')
  await page.fill('#findProject','#511')
  await tap('#results button')
  assert.ok(await page.evaluate(()=>parts.some(p=>p.id==='WC')))
  for(const id of ['#run','#tools','#zoom','#info','#board']){
   const box=await page.locator(id).boundingBox()
   assert.ok(box.width>0&&box.height>0&&box.x>=0&&box.x+box.width<=width+1,id)
  }

  assert.deepEqual(errors,[])
  console.log(width+' × '+height+' touch checks passed')
  await page.close()
 }
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
