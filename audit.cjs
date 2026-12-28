const {chromium}=require('playwright')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const page=await b.newPage({viewport:{width:1080,height:1090}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.goto(require('node:url').pathToFileURL(__dirname+'/SnapStudio.html').href)
 console.log(await page.evaluate(()=>{
 const check=(v,msg)=>{if(!v)throw Error(msg)}
 const spec={U1:'10 01 21 20 00',U2:'10 01 21 00 20',U3:'00 11 20 01 21',U4:'21 00 01 10 20',U5:'10 00 11 20',FM:'20 00 10',T1:'00 20 01 21 11',S3:'00 02 20 22 21 10',U6:'20 12 21 02 22 00 01',D7:'10 00 20 22 03 02 01 21 23'}
 for(const id of Object.keys(K)){
  if(extraNames[id])continue // Extended terminal maps are checked in kits.cjs.
  let expected=(spec[id]||'00 20').split(' ').map(a=>[+a[0],+a[1]])
  if(/^Q/.test(id))expected.push([1,1])
  if(id=='RV')expected.push([1,-1])
  if(/^W[1-7]/.test(id))expected=Array.from({length:+id[1]},(_,i)=>[i,0])
  if(id=='Fan')expected=[[0,0]]
  for(let r=0;r<4;r++){
   const p=make(id,0,0,r)
   check(String(pins(p))==String(expected),'terminal order '+id+' '+r)
   expected=expected.map(([x,y])=>[-y,x])
   check(!/NaN|undefined/.test(art(p)),'art '+id)
  }
  if(id!='Fan'){
   let svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
   svg.innerHTML=art(make(id,0,0))
   const dots=Array.from(svg.querySelectorAll('circle[stroke="#576b82"]'),el=>[+el.getAttribute('cx')/50,+el.getAttribute('cy')/50])
   check(dots.length==expected.length&&expected.every(pt=>dots.some(d=>String(d)==String(pt))),'drawn snaps '+id)
  }
 }
 const f=id=>parts.find(p=>p.id==id)
 const run=(n=1)=>{while(n--){solve(.04);check(!fault,'fault '+parts.map(p=>p.id))}}
 for(const k of [1,2,5,7,8,102,109,328,341,75]){
  parts=manual(k);run(50)
  if(k==1){check(f('L1').power>.7,'lamp on');f('S1').on=false;run();check(f('L1').power<.01,'lamp off')}
  if(k==2){const m=f('M1'),v=m.speed;check(v<-.8,'rotation');f('S1').on=false;run();check(m.speed>v&&m.speed<0,'coast');run(150);check(!m.speed,'stop')}
  if(k==5)check(Math.abs(f('M1').speed)<.85&&f('L1').power>0,'series load')
  if(k==7||k==8)check((f('D1').power>.1)==(k==7),'polarity')
  if(k==102)check(f('D1').power>.1&&f('D2').power>.1,'both LEDs')
  if(k==109){check(f('L2').power>.65&&f('L2').v<6,'quiet');f('X1').value=100;run(3);check(f('L2').power<.01,'pressure')}
  if(k==328){check(!f('Q3').latch,'SCR open');f('S2').on=true;run();f('S2').on=false;run();check(f('Q3').latch&&f('L2').power>.4,'SCR latch');f('S1').on=false;run();check(!f('Q3').latch,'SCR reset')}
  if(k==341){check(f('D1').power>.1&&!f('D2').power,'relay NO');f('S1').on=false;run(2);check(f('D2').power>.1&&!f('D1').power,'relay NC')}
  if(k==75){f('U1').until=0;run();check(!f('U1').active,'timer');f('WC').tapUntil=performance.now()+120;run();check(f('U1').active,'sound trigger')}
 }
 let launch=[]
 for(const k of [11,12]){
  parts=manual(k);run(60);f('S1').on=false;run()
  check(!f('M1').fan&&!!f('M1').flight,'lift-off '+k)
  launch.push(f('M1').flight.speed)
 }
 check(launch[0]>launch[1],'reduced lift')
 for(let i=1;i<=5;i++){
  parts=manual(7);f('R1').id='R'+i;run()
  let r=f('R'+i);check(Math.abs(r.v/r.i-ohms[i-1])<.001,'R'+i)
  parts=[make('B1',0,0),make('C'+i,0,0)];solve(.001)
  check(Math.abs(parts[1].i*.001/parts[1].v*1e6-caps[i-1])<.00001,'C'+i)
 }
 parts=manual(1);parts[2]=make('M2',1,2);parts[1]=make('R4',1,2,1);run();check(parts[2].i<0,'meter polarity')
 parts[2].value=100;run();check(Math.abs(parts[2].v/parts[2].i-.15)<.001,'high range')
 return '50 footprints × 4 rotations, artwork alignment, passive values and manual behaviors passed'
 }))
 if(errors.length)throw Error(errors.join())
 await page.evaluate(()=>{
  parts=[];running=false
  const grid=document.createElement('div')
  grid.style='position:fixed;inset:0;display:grid;grid-template-columns:repeat(5,1fr);grid-template-rows:repeat(10,1fr);background:#f0f5fb;padding:8px;gap:6px;z-index:10'
  grid.innerHTML=Object.keys(K).map(id=>'<div style="background:white;border-radius:8px;display:grid;justify-items:center;align-content:center;font-size:12px"><div style="width:160px;height:76px">'+preview(id).replace('<svg ','<svg width="160" height="76" ')+'</div><b>'+id+' · '+K[id].name+'</b></div>').join('')
  document.body.append(grid)
 })
 await page.screenshot({path:'Parts.png'})
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
