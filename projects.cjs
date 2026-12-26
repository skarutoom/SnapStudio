const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')

;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const page=await browser.newPage()
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(pathToFileURL(__dirname+'/SnapStudio.html').href)
  const before=await page.evaluate(()=>snapshot())
  await page.click('#browse')
  assert.equal(await page.locator('#results article').count(),511)
  await page.selectOption('#book',{index:3})
  assert.equal(await page.locator('#results article').count(),206)
  await page.fill('#findProject','#511')
  await page.click('#results button')
  assert.equal(await page.evaluate(()=>snapshot()===JSON.stringify(JSON.parse(snapshot()))&&parts.some(p=>p.id==='WC')),true)
  await page.reload()
  assert.equal(await page.evaluate(()=>project.selectedOptions[0].text.startsWith('#511 ')),true)
  await page.click('#browse')
  await page.fill('#findProject','D7')
  await page.locator('#results button').filter({hasText:'#337'}).click()
  assert.equal(await page.evaluate(()=>parts.some(p=>p.id==='D7')),true)
  await page.click('#Undo')
  assert.equal(await page.evaluate(()=>parts.some(p=>p.id==='WC')),true)
  assert.notEqual(await page.evaluate(()=>snapshot()),before)
  await page.evaluate(()=>{
   const check=(test,msg)=>{if(!test)throw Error(msg)}
   const digits=['bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg','abcdef']
   for(let n=1;n<=511;n++){
    const index=n===17?4:6+projectNumbers.indexOf(n)
    check(index!==5&&project.options[index].text.startsWith('#'+n+' '),'index '+n)
    parts=example(index)
    check(parts.length&&parts.every(inside),'grid '+n)
    const stock={}
    for(const {id} of parts)check((stock[id]=(stock[id]||0)+1)<=K[id].n,'inventory '+id+' #'+n)
    const saved=snapshot()
    parts=parse(saved)
    check(JSON.parse(saved).every((p,i)=>Object.keys(p).every(k=>JSON.stringify(parts[i][k])===JSON.stringify(p[k]))),'save '+n)
    solve()
    check(!fault,'startup fault '+n)
    const display=parts.find(p=>p.id==='D7')
    const expected=digits[n-330]||digits[n-467]||({396:'abcdefg',397:'abcdefg',411:'adef',501:'bcfg',504:'abcdefg'})[n]
    if(expected)check(display.seg.map((on,j)=>on?'abcdefgp'[j]:'').join('')===expected,'display '+n)
    for(const p of parts)if(/^S[12]$/.test(p.id))p.on=!p.on
    solve()
    check(Number.isFinite(current)&&parts.every(p=>Number.isFinite(p.v)),'solver '+n)
   }
  })
  assert.deepEqual(errors,[])
  console.log('511 project loads, inventory, save round trips, solver smoke checks and browser interactions passed')
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1})

