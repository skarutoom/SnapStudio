const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
 const page=await b.newPage({viewport:{width:1366,height:840}})
 const errors=[]
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 await page.goto(require('node:url').pathToFileURL(__dirname+'/SnapStudio.html').href)
 const ev=s=>page.evaluate(s),click=s=>page.locator(s).click({timeout:2000})
 console.log(await ev('[parts.length,current,parts.at(-1)?.power]'))
 await page.screenshot({path:'preview.png'})
 assert(await ev('parts.at(-1).power>.8'))
 await click('[data-index="4"]')
 assert(await ev('current<1e-6'))
 await click('#Undo')
 assert(await ev('current>.2'))
 await page.selectOption('#project',{index:1})
 assert(await ev('!!document.querySelector("#board .spin")'))
 await page.selectOption('#project',{index:2})
 await page.hover('[data-index="4"]');await page.mouse.down()
 assert(await ev('parts.at(-1).power>.7'));await page.mouse.up()
 assert(await ev('parts.at(-1).power<.01'))
 await page.selectOption('#project',{index:4})
 assert(await ev("parts[1].active && parts[3].signal=='U2' && volume.gain.value>0"))
 await click('[data-index="4"]')
 assert(await ev("!parts[1].active && !parts[3].signal"))
 await click('#Clear')
 async function drop(id,x,y){
  let c=page.locator('[data-card="'+id+'"]')
  await c.scrollIntoViewIfNeeded({timeout:1500})
  let a=await c.boundingBox(),pt=await ev('new DOMPoint('+(85+x*50)+','+(95+y*50)+').matrixTransform(board.getScreenCTM()).toJSON()')
  await page.mouse.move(a.x+20,a.y+25);await page.mouse.down();await page.mouse.move(pt.x,pt.y,{steps:8});await page.mouse.up()
 }
 await drop('B1',2,2);await click('#Rotate');await drop('S1',2,2);await drop('L1',4,2);await click('#Rotate');await drop('W3',2,4)
 console.log(await ev('snapshot()'))
 await click('[data-index="1"]')
 assert(await ev('parts[2].power>.8'))
 await page.reload();assert(await ev('parts[2].power>.8'))
 console.log(await ev(`(()=>{
 let check=(ok,name)=>{if(!ok)throw Error(name)}
 for(let id of Object.keys(K)){parts=[make('B1',0,0),make(id,0,0)];solve();check(Number.isFinite(current)&&parts.every(p=>Number.isFinite(p.v)),id)}
 parts=[make('B1',0,0),make('W3',0,0)];solve();check(fault,'short')
 parts=example(2);parts[4].on=true;parts[5]=make('D1',7,4,3);solve();check(current<.00001,'reverse LED')
 parts=example(0);parts[0]=make('R2',2,2);parts[5]=make('C5',7,2,1);solve();let v=parts[5].v;for(let i=0;i<100;i++)solve();check(v<.2&&parts[5].v>2.9,'RC')
 parts=[make('B1',0,0),make('L1',0,0),make('M1',0,0)];solve();check(parts[1].power>.6&&parts[2].power>.6,'parallel')
 parts=example(4);parts[3]=make('SP',2,2,1);solve();check(!parts[3].signal,'isolated speaker')
 parts=[make('B1',0,0),make('S3',0,0),make('L1',2,0,1)];parts[0].r=1;solve();check(parts[1].closed,'relay closes')
 parts=manual(329);solve();check(parts[1].seg.map(Number).join('')=='00011100','manual L')
 for(let r=0;r<4;r++)for(let j=1;j<=8;j++){
  const d=make('D7',5,3,r),pts=pins(d)
  parts=[make('B1',0,0),d,Object.assign(make('JR',0,0),{end:pts[0]}),Object.assign(make('JB',2,0),{end:pts[j]})]
  solve();check(d.seg[j-1]&&d.seg.filter(Boolean).length==1,'D7 '+j+' rotation '+r)
 }
 parts=example(0);parts[0]=make('RV',2,2);parts.push(make('W2',3,1),make('W2',4,1,1));solve();let dim=current;parts[0].value=0;solve();check(current>dim*50,'variable resistor')
 parts=example(0);parts[0]=make('D3',2,2);solve();check(current>.15,'diode')
 parts[0]=make('D3',4,2,2);solve();check(current<.00001,'reverse diode')
 parts=[make('B1',0,0),make('B1',2,0),make('L2',0,1),make('W2',0,0,1),make('JR',4,0)];parts[4].end=[2,1];solve();check(parts[2].power>.8,'6V series')
 return Object.keys(K).length+' component types · passed'
 })()`))
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})




