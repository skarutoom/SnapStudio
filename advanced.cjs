const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']})
 try{
 const page=await b.newPage(),errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.goto(require('node:url').pathToFileURL(__dirname+'/SnapStudio.html').href)
 const ev=s=>page.evaluate(s)
 console.log(await page.evaluate(()=>{
  const f=id=>parts.find(p=>p.id==id),check=(condition,msg)=>{if(!condition)throw Error(msg)}
  let report=[]
  for(let k of [17,...manualIds]){
   parts=manual(k)
   check(parts.every(inside),'grid '+k)
   parse(snapshot())
   solve()
   check(!fault,'fault '+k)
   report.push(k)
  }
  parts=manual(17);solve();check(f('SP').signal=='U2','alarm')
  f('S1').on=false;solve();check(!f('SP').signal,'alarm off')
  parts=manual(19);solve();check(!f('SP').signal,'space idle')
  for(let i=0;i<9;i++){
   f('S2').on=true;solve();check(f('U3').mode==i%8&&f('SP').signal=='U3','space '+i)
   f('S2').on=false;solve()
  }
  parts=manual(74);solve();check(f('D1').power>.1,'timer starts')
  f('U1').until=0;solve();check(f('D1').power<.01,'timer ends')
  f('RP').value=100;solve();check(f('D1').power>.1,'light hold')
  parts=manual(242);f('CV').value=23;solve();check(f('SP').signal=='U5','AM lock')
  f('CV').value=0;solve();check(!f('SP').signal,'AM detune')
  f('CV').value=23;parts.splice(parts.indexOf(f('A1')),1);solve();check(!f('SP').signal,'antenna removed')
  const peaks=[]
  for(let k of [343,344,345,346]){
   parts=manual(k);let peak=0,pos=false,neg=false
   for(let i=0;i<25;i++){
    solve(.008);if(i<5)continue
    peak=Math.max(peak,Math.abs(f('M2').i))
    if(f('T1').secondary>0)pos=true
    if(f('T1').secondary<0)neg=true
   }
   check(pos&&neg,'alternating voltage '+k);peaks.push(peak)
   f('S1').on=false;for(let i=0;i<25;i++)solve(.008)
   check(Math.abs(f('M2').i)<.00001,'rectifier off')
  }
  check(peaks[0]>.005&&peaks[1]<peaks[0]&&peaks[2]>peaks[0]&&peaks[3]<peaks[0],'rectifiers '+peaks)
  for(const k of [308,312]){
   parts=manual(k);solve();let d=f('U6')
   f('S1').on=true;solve();check(d.recording&&d.micConnected,'record '+k)
   d.start-=5200;solve();check(!d.recording&&d.duration==5000,'five second stop')
   f('S1').on=false;solve()
   for(let i=0;i<3;i++){
    f('S2').on=true;solve();solve();check(d.song==i&&d.playing&&f('SP').signal=='U6','play '+k)
    f('S2').on=false;solve();f('S2').on=true;solve();check(!d.playing,'stop')
    f('S2').on=false;solve()
   }
  }
  return {projects:report,peaks}
 }))
 await page.selectOption('#project',{index:9})
 await page.click('#board [data-fm="R"]')
 await page.click('#board [data-fm="T"]')
 assert(await ev("parts.find(p=>p.id=='SP').signal=='FM'"))
 assert(await ev(`(()=>{const f=id=>parts.find(p=>p.id==id)
 let before=f('SP').level;f('RV').value=100;solve()
 if(f('SP').level>before/10)return false
 for(let i=0;i<6;i++)fmButton(f('FM'),'T')
 return f('FM').station==108&&!f('FM').locked})()`))
 await page.selectOption('#project',{index:10})
 const click=async id=>page.click('[data-index="'+await ev("parts.findIndex(p=>p.id=='"+id+"')")+'"]',{timeout:3000})
 await click('U6');await page.click('#mic')
 await page.waitForFunction(()=>!!stream,null,{timeout:5000})
 await click('S1');await page.waitForTimeout(600);await click('S1')
 assert(await ev("parts.find(p=>p.id=='U6').samples>0"))
 await click('S2');await page.waitForTimeout(90)
 assert(await ev("!!playback"))
 await page.selectOption('#project',{index:3});assert(await ev('!stream'))
 assert.deepEqual(errors,[]);console.log('FM controls and synthetic microphone recording/playback passed')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
