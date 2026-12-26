const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 for(const name of ['SnapStudio.html','index.html']){
 const p=await b.newPage()
 const errors=[],requests=[],alerts=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 p.on('request',r=>{if(!r.url().startsWith('file:'))requests.push(r.url())})
 p.on('dialog',async d=>{alerts.push(d.message());await d.dismiss()})
 await p.goto(pathToFileURL(__dirname+'/'+name).href)
 assert.deepEqual(errors,[])
 await p.click('#help',{timeout:2000});await p.click('#closeGuide',{timeout:2000})
 const state=()=>p.evaluate(()=>[snapshot(),localStorage.snap500,past.length,project.selectedIndex,running])
 const before=await state()
 const item={id:'B1',x:1,y:2,r:0,value:50}
 const fixtures=[
  'not JSON',{},[null],[[item]],[{...item,id:'unknown'}],[{...item,extra:'unused'}],
  [{...item,fan:'false'}],[{...item,on:1}],[{...item,swapped:{}}],
  [{...item,end:[1,2]}],[{...item,id:'JR',end:[1,'2']}],
  [{...item,r:4}],[{...item,x:0.25}],[{...item,y:1000001}],
  [{...item,value:101}],Array(2049).fill(item),Buffer.from([255]),Buffer.alloc(1048577)
 ]
 for(const sample of fixtures){
  const n=alerts.length
  const buffer=Buffer.isBuffer(sample)?sample:Buffer.from(typeof sample==='string'?sample:JSON.stringify(sample))
  await p.setInputFiles('#file',{name:'sample.json',mimeType:'application/json',buffer})
  for(let i=0;i<50&&alerts.length===n;i++)await p.waitForTimeout(20)
  assert.equal(alerts.length,n+1,'fixture '+n)
  assert.deepEqual(await state(),before)
 }
 await p.setInputFiles('#file',__dirname+'/M2-LED-test.json')
 await p.waitForFunction(()=>parts.some(x=>x.id==='M2'&&x.swapped),null,{timeout:2000})
 const change=p.waitForEvent('download',{timeout:2500})
 await p.click('#save')
 const download=await change
 assert.equal(download.suggestedFilename(),'SnapStudio.json')
 const large=Array.from({length:160},(_,x)=>({...item,x:x*3}))
 await p.setInputFiles('#file',{name:'large.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(large))})
 await p.waitForFunction(()=>parts.length===160&&!running,null,{timeout:2000})
 await p.reload()
 assert(await p.evaluate(()=>parts.length===160&&!running))
 assert.deepEqual(requests,[])
 assert.deepEqual(errors,[])
 console.log(name,fixtures.length,'invalid imports rejected, state unchanged, example import/export, paused restore passed, no external requests')
 await p.close()
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
