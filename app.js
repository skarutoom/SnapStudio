const $=id=>document.getElementById(id),K={}, paths={
help:'M12 22a10 10 0 1 1 .01 0 M9 9a3 3 0 1 1 4 3l-1 1v1m0 3v.2',
openFile:'M2 19V5h7l3 3h9v3M2 19l3-8h18l-3 8Z',
save:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',
pause:'M8 5v14M16 5v14',play:'M6 4v16l13-8Z',
Undo:'M9 5 3 11l6 6M4 11h10q7 0 7 8',Redo:'M15 5l6 6-6 6m5-6H10q-7 0-7 8',
Rotate:'M20 10a8 8 0 1 0-1 7M20 4v6h-6',Delete:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
Clear:'M3 14 14 3l7 7-11 11H9Zm5-5 7 7M9 21h12',
glass:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6',
Minus:'M5 12h14',Plus:'M5 12h14M12 5v14',Fit:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6'}
const icon=k=>`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${k=='pause'?4:2}" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[k]}"/></svg>`
for(let id of ['help','openFile','save','glass'])$(id).innerHTML=icon(id)+(['openFile','save'].includes(id)?'<span class="hide">'+(id=='save'?'Save':'Open')+'</span>':'')
function buttons(id,a){$(id).innerHTML=a.map(k=>k=='|'?'<div class="sep"></div>':k=='%'?'<b id="percent"></b>':`<button title="${k}" id="${k}">${icon(k)}${k=='Clear'?' Clear':''}</button>`).join('')}
buttons('tools',['Undo','Redo','|','Rotate','Delete','|','Clear'])
buttons('zoom',['Minus','%','Plus','|','Fit'])
function add(group,color,entries){for(let [id,name,n=1,len=2] of entries)K[id]={group,color,name,n,len}}
add('Power','#ee8a24',[['B1','Battery pack',2,2]])
add('Switches','#229961',[['S1','Slide switch'],['S2','Press switch']])
add('Lights','#eaad18',[['L1','3V lamp'],['L2','6V lamp'],['D1','Red LED'],['D2','Green LED'],['D7','7-segment LED']])
add('Motion & sound','#dd4955',[['M1','Motor'],['Fan','Fan',1,0],['SP','Speaker'],['WC','Whistle chip'],['X1','Microphone']])
add('Wires','#2878d6',[...[6,12,4,2,2,1,1].map((n,i)=>['W'+(i+1),(i+1)+'-snap wire',n,i]),['JR','Red jumper'],['JB','Black jumper']])
const ohms=[100,1000,5100,10000,100000],caps=[.02,.1,10,100,470]
add('Resistors','#996445',[...ohms.map((r,i)=>['R'+(i+1),(i?r/1000+'k':r)+'Ω resistor']),['RV','Variable resistor'],['RP','Photoresistor']])
add('Capacitors','#945ac6',[...caps.map((c,i)=>['C'+(i+1),c+'µF capacitor']),['CV','Variable capacitor']])
add('Semiconductors','#188f84',[['D3','1N4001 diode'],['Q1','PNP transistor'],['Q2','NPN transistor'],['Q3','SCR']])
add('Modules','#436491',[['M2','Analog meter'],['S3','Relay'],['T1','Transformer'],['A1','Antenna coil'],['FM','FM module'],...['Music','Alarm','Space war','Power amp','High frequency','Recording'].map((s,i)=>['U'+(i+1),s+' IC'])])
installParts()
const approx=id=>extraNames[id]||portNames[id]||/^(X1|A1)/.test(id)||/^(Q|D7|S3|M2|SP|WC|CV)/.test(id)
let parts=[],sel,armed,drag,endMode,running=true,z=1,past=[],future=[],fault=false,current=0,pan=[0,0]
const make=(id,x,y,r=0)=>({id,x,y,r,on:false,value:controllerIds.includes(id)||id==="M2"||id=="X1"?0:50})
function pins(p){
 let {id,x,y,r}=p,l=K[id].len,a=[[0,0],[l,0]]
 if(/^W[1-7]/.test(id))a=Array.from({length:l+1},(_,i)=>[i,0])
 if(portNames[id])a=coords[id]
 if(extraPins[id])a=extraPins[id]
 if(id=='Fan')a=[[0,0]]
 if(/^Q[123]$/.test(id))a.push([1,1])
 if(id=='RV')a.push([1,-1])
 if(id=='D7')a=[[1,0],[0,0],[2,0],[2,2],[0,3],[0,2],[0,1],[2,1],[2,3]]
 if(p.end)return [[x,y],p.end]
 return a.map(([u,v])=>[[x+u,y+v],[x-v,y+u],[x-u,y-v],[x+v,y-u]][r])
}
let anchor=null,hoverPeg=null,orientation=0
const jumper=id=>id=='JR'||id=='JB'||!!leads[id]
const validPoint=pt=>pt.every(Number.isSafeInteger)
function movePart(part,next){
 const old=pins(part),updated=pins(next)
 if(!jumper(part.id)){
  for(const wire of parts.filter(w=>w.end)){
   const ends=pins(wire).map(pt=>{
    const i=old.findIndex(a=>String(a)==String(pt))
    if(i<0||parts.some(q=>q!==part&&!jumper(q.id)&&pins(q).some(a=>String(a)==String(pt))))return pt
    return updated[i]
   })
   if(String(ends[0])!=String(ends[1]))[ [wire.x,wire.y],wire.end ]=ends
  }
 }
 Object.assign(part,next)
}
function fitAll(){
 const pts=parts.flatMap(pins)
 const xs=pts.map(a=>85+50*a[0]),ys=pts.map(a=>95+50*a[1])
 const left=Math.min(0,...xs.map(x=>x-85)),right=Math.max(620,...xs.map(x=>x+85))
 const top=Math.min(0,...ys.map(y=>y-95)),bottom=Math.max(490,...ys.map(y=>y+95))
 pan=[(left+right)/2-310,(top+bottom)/2-245]
 z=Math.min(620/(right-left),490/(bottom-top))
}
function showCable(){
 $('lead')?.remove()
 if(!anchor||!jumper(armed))return
 const [x,y]=anchor,[a,b]=hoverPeg||anchor
 const body=(x==a&&y==b)?circle(0,0,14,'#ff632d55','#ff632d'):cable(armed,(a-x)*50,(b-y)*50)
 board.insertAdjacentHTML('beforeend','<g pointer-events="none" id="lead" opacity=".8" transform="translate('+(85+x*50)+' '+(95+y*50)+')">'+body+'</g>')
}
const inside=p=>pins(p).every(([x,y])=>x>=0&&x<10&&y>=0&&y<7)
const defs=`<defs><linearGradient id="resin" x2=".12" y2="1"><stop stop-color="#fff" stop-opacity=".38"/><stop offset=".18" stop-color="#fff" stop-opacity=".05"/><stop offset=".9" stop-color="#000" stop-opacity=".06"/><stop offset="1" stop-color="#000" stop-opacity=".2"/></linearGradient><linearGradient id="metal" x2=".35" y2="1"><stop stop-color="#fff"/><stop offset=".45" stop-color="#dce4ec"/><stop offset=".65" stop-color="#8998a9"/><stop offset="1" stop-color="#f8ffff"/></linearGradient><radialGradient id="halo"><stop stop-color="#fff"/><stop offset=".38" stop-color="#ffee61" stop-opacity=".85"/><stop offset="1" stop-color="#ffc62a" stop-opacity="0"/></radialGradient><linearGradient id="plate" x2=".7" y2="1"><stop stop-color="#e7f5ff"/><stop offset="1" stop-color="#c5def3"/></linearGradient></defs>`
const rect=(x,y,w,h,c,r=5)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`,circle=(x,y,r,c,s='none')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${s}"/>`,label=(x,y,t,c='white',size=10)=>`<text x="${x}" y="${y}" font-family="Segoe UI,sans-serif" font-size="${size}" font-weight="700" fill="${c}" text-anchor="middle">${t}</text>`,snap=(x,y)=>circle(x,y,10,'url(#metal)','#576b82')+circle(x,y,6,'#697989')+circle(x,y,4.6,'url(#metal)')
function printedPart(p){
 const id=p.id
 const ink='#283639',white='#fff'
 const stroke=(d,c=ink,w=2)=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="none" stroke-linejoin="round" stroke-linecap="round"/>'
 function strip(color){
  return rect(-15,-13,130,31,'#44516677',14)+rect(-15,-16,130,31,color,14)+rect(-14,-15,128,29,'url(#resin)',14)
 }
 const triangular=(color,flip=1)=>'<path transform="scale(1 '+flip+')" d="M0 -15H100Q123 -15 110 11L61 61Q50 72 39 61L-10 11Q-23 -15 0 -15Z" fill="'+color+'" stroke="#0003" stroke-width="2"/>'
 let b=''
 if(/^R[1-5]$/.test(id)){
  b=strip('#ffdf26')+stroke('M8 0H19L24 -5L33 5L42 -5L51 5L60 -5L69 5L77 -5L82 0H92','#bd3c2c',2.4)
  b+=label(73,-7,id,ink,8)+label(50,13,K[id].name.split(' ')[0],ink,8)
 }else if(id=='RV'){
  b=triangular('#5b9c3d',-1)+stroke('M8 0H20L25 -6L35 6L45 -6L55 6L65 -6L75 6L80 0H92 M50 -40V-11 L45 -16 M50 -11L55 -16',white)
  b+=label(32,-16,'RV',white,10)+rect(17,8,66,5,'#1c4024')+rect(16+p.value*.58,4,10,12,'#f8f6df',2)+snap(50,-50)
 }else if(/^C[1-5]$/.test(id)){
  b=strip('#63a945')+stroke('M8 0H45 M45 -10V10 M55 -10V10 M55 0H92',white,2.6)
  b+=label(27,-5,id,white,9)+label(73,11,caps[+id[1]-1]+'µF',white,8)
  if(+id[1]>2)b+=label(36,11,'+',white,11)
 }else if(id=='CV'||id=='RP'||id=='X1'){
  b=strip(id=='CV'?'#65ae43':'#e6e9e9')+label(22,4,id,ink,10)+label(78,3,id=='X1'?'MIC':id=='CV'?'TUNE':'LIGHT',ink,7)
  if(id=='CV')b+=circle(50,0,15,'#354434')+circle(50,0,13,'url(#metal)')+'<g transform="rotate('+(p.value*2.7-135)+' 50 0)">'+stroke('M50 -14V-5','#bd2828',3)+'</g>'
  if(id=='RP')b+=circle(50,0,14,'#dc3440')+circle(50,0,11,'#eddabe')+stroke('M44 -7V6H48V-6H52V6H56V-7','#883c2a',1.8)
  if(id=='X1')b+=circle(50,0,14,'url(#metal)')+circle(50,0,10,'#18212a')+label(34,5,'+','#b72430',12)
 }else if(id=='A1'){
  b=strip('#e1e4e6')+stroke('M8 0H20Q25 -17 32 0Q38 -17 44 0Q50 -17 56 0Q62 -17 68 0Q75 -17 80 0H92','#cc4036',2.5)+label(50,11,'ANTENNA  A1',ink,8)
 }else if(id=='D3'){
  b=strip('#f5dc29')+stroke('M8 0H92 M60 -10V10','#c6322c',3)+'<path d="M40 -10V10L59 0Z" fill="#c6322c"/>'+label(24,11,'+',ink)+label(76,-5,id,ink,9)
 }else if(/^Q/.test(id)){
  const scr=id=='Q3'
  b=triangular(id=='Q2'?'#d63034':'#639e44')+stroke(scr?'M8 0H92 M59 -9V10 M40 -9V10L59 0Z M53 6L50 40':'M9 0H22L39 18 M91 0H78L61 18 M32 18H68 M50 18V40',white,2.6)
  if(!scr)b+=stroke(id=='Q2'?'M68 4L78 0L75 10':'M30 4L39 18L25 14',white)
  b+=label(22,-5,scr?'A':id=='Q1'?'E':'C',white,7)+label(78,-5,scr?'K':id=='Q1'?'C':'E',white,7)+label(50,-4,id,white,12)+label(50,32,scr?'SCR':id=='Q1'?'PNP':'NPN',white,8)+snap(50,50)
 }else return ''
 return b+snap(0,0)+snap(100,0)
}
function displayD7(p){
 const names=['+','A','B','C','D','E','F','G','DP']
 const on=i=>running&&!fault&&p.seg?.[i]
 const red='#c61e2b',off='#282c32'
 let b=rect(-12,-10,124,175,'#5f6b77',12)+rect(-12,-12,124,174,'#e4e6e5',12)+rect(-10,-10,120,170,'url(#resin)',11)
 b+='<path d="M0 0L42 39 M100 0L72 42 M0 50H28 M0 100H28 M0 150L42 111 M100 50L83 75H70 M100 100H72 M100 150L82 132" stroke="#cf4245" stroke-width="1.3" fill="none"/>'
 const centers=[[50,39,0],[73,57,90],[73,93,90],[50,111,0],[27,93,90],[27,57,90],[50,75,0]]
 centers.forEach(([x,y,a],i)=>{
  const w=a?16:21
  b+='<g transform="translate('+x+' '+y+') rotate('+a+')"><path d="M-'+w+' 0 l5 -5 H'+(w-5)+' L'+w+' 0 l-5 5 H-'+(w-5)+'Z" fill="'+(on(i)?'#ff2029':off)+'" stroke="#fff" stroke-width=".7" '+(on(i)?'style="filter:drop-shadow(0 0 4px #ff1717)"':'')+'/></g>'
 })
 b+=circle(82,132,6,on(7)?'#ff172b':off)+label(48,147,'D7','#232831',19)
 const locations=[[50,27],[0,23],[100,23],[100,124],[23,155],[0,125],[0,75],[100,75],[79,153]]
 pins(make('D7',0,0)).forEach(([x,y],i)=>{
  b+='<g><title>'+names[i]+'</title>'+snap(x*50,y*50)+'</g>'+label(...locations[i],names[i],red,i?11:15)
 })
 return b
}

// Graphics use 50 drawing units per pitch. Hardware terminals are drawn last.
const lineArt=(d,c='#fff',width=2)=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+width+'" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
const meterResistance=p=>p.value===100?.15:100
function meterReading(p){
 const scale=p.value===100?1:.01
 const amps=running&&!fault?(p.swapped?1:-1)*(p.peakCurrent??p.i??0):0
 const reversed=amps<=-1e-6,over=Math.abs(amps)>scale
 return {amps,scale,reversed,over,ratio:Math.max(0,Math.min(1,amps/scale))}
}
function meterMessage(p){
 const {reversed,over}=meterReading(p)
 return [reversed?'Reverse current':'',over?'Off scale':''].filter(Boolean).join(' · ')
}
function meterArt(p){
 const high=p.value===100
 const {ratio,reversed,over}=meterReading(p)
 let b='<path d="M0 15 Q-22 12 -11 -9L3 -26V-94H97V-26L111 -9Q122 12 100 15Z" fill="#e1e3e3" stroke="#8f999f" stroke-width="2"/>'
 b+=rect(7,-90,86,54,'#bf4139',3)+rect(9,-88,82,50,'#fffdf4',2)
 for(let i=0;i<=10;i++){
  const a=(i-5)*.136
  const x=r=>50+Math.sin(a)*r,y=r=>-35-Math.cos(a)*r
  b+=lineArt('M'+x(48)+' '+y(48)+'L'+x(i%5?44:41)+' '+y(i%5?44:41),'#324254',1)
  if(i%5==0)b+=label(x(35),y(35)+2,high?i/10:i,'#263340',7)
 }
 b+=label(50,-49,high?'A':'mA','#1a2636',9)+'<g data-needle="'+ratio+'" transform="rotate('+((ratio-.5)*78)+' 50 -35)">'+lineArt('M50 -39V-81','#dc2727',1.8)+'</g>'
 b+=label(50,-18,reversed?'REVERSE':over?'OFF SCALE':'M2',reversed||over?'#b3281c':'#202733',reversed||over?9:15)+lineArt('M0 0H100','#d83025')+circle(50,0,11,'#fefefe','#d83025')+lineArt('M45 5L55 -5H49M55 -5V1','#d83025')+label(21,-10,p.swapped?'+':'−','#c92620',14)+label(79,-10,p.swapped?'−':'+','#c92620',14)
 return b
}
function rotor(p,fan){
 const spin=running&&!fault&&Math.abs(p.speed||0)>.005
 let b='<g class="'+(spin?'spin':'')+'" style="animation-direction:'+(p.speed>0?'reverse':'normal')+';animation-duration:'+(.24/Math.max(.06,Math.abs(p.speed||0)))+'s">'
 if(fan)for(const a of [0,120,240])b+='<g transform="rotate('+a+' 50 0)"><path d="M45 1 L38 -49 Q50 -54 62 -49 L55 1Z" fill="#d41d42" stroke="#9e193b"/>'+lineArt('M46 -8L41 -47','#ff7787',1.5)+'</g>'
 return b+circle(50,0,fan?10:7,fan?'#c01838':'url(#metal)')+circle(50,0,4,'url(#metal)')+circle(52,0,1.3,'#334455')+'</g>'
}
function art(p){
 const {id,on}=p
 if(id=='D7')return displayD7(p)
 if(portNames[id])return moduleArt(p)
 if(extraNames[id]&&!leads[id])return extensionArt(p)
 const printed=printedPart(p);if(printed)return printed
 if(jumper(id))return p.end?cable(id,(p.end[0]-p.x)*50,(p.end[1]-p.y)*50):cable(id,100,0)
 if(id=='Fan')return '<g transform="translate(-50 0)">'+rotor(p,true)+'</g>'
 const live=running&&!fault,glow=live?p.power||0:0
 const w=K[id].len*50
 const strip=(color,h=30)=>rect(-15,-h/2+3,w+30,h,'#23334166',13)+rect(-15,-h/2,w+30,h,color,13)+rect(-14,1-h/2,w+28,h-2,'url(#resin)',12)
 let b=''
 if(/^W[1-7]/.test(id)){
  b=strip('#2652a1',26)
  if(w)b+=label(25,4,w/50+1)
 }else if(id=='B1'){
  b=rect(-14,-78,128,93,'#e1e3e4',9)+rect(-11,-75,122,60,'#ed9335',6)
  for(const y of [-60,-32])b+='<g transform="translate(50 '+y+') rotate('+(y==-32?180:0)+')">'+rect(-54,-12,108,24,'#30353a')+rect(-54,-12,23,24,'#dc8331')+rect(-54,-10,108,5,'#fff2')+label(-43,4,'+')+label(10,4,'AA   1.5V','#eee')+label(45,4,'−')+'</g>'
  b+=circle(50,-46,13,'#ed9335','#394553')+label(50,-42,'B1')+lineArt('M8 0H39 M39 -11V11 M46 -6V6 M54 -11V11 M61 -6V6 M61 0H92','#b93629')+label(23,5,'+','#c1281d',14)+label(78,5,'−','#c1281d',14)
 }else if(id=='M1'){
  b=strip('#dadcda')+lineArt('M8 0H92','#ce3429')+label(22,4,'M1','#253347')+label(79,5,'+','#ca2c22',15)+circle(50,0,20,'url(#metal)','#b24535')+circle(50,0,15,'#545d60')+rotor(p,p.fan)
 }else if(id=='S1'||id=='S2'){
  b=strip('#439c32')+label(21,3,id)+label(50,12,id=='S1'?'SLIDE SWITCH':'PRESS SWITCH','#122715',7)
  if(id=='S1')b+=rect(30,-12,42,16,'#164022')+rect(on?51:32,-11,19,14,'#f7fafb',3)+[0,4,8].map(i=>rect((on?56:37)+i,-9,1.5,10,'#98a9af')).join('')+label(81,2,on?'ON':'OFF','white',7)
  else b+=rect(34,-12,32,16,'#174226')+rect(37,on?-8:-13,26,on?10:14,'#fbfff7',4)
 }else if(/^L|^D[12]/.test(id)){
  const lamp=id.startsWith('L'),c=lamp?'#fffbd0':id=='D1'?'#ff2639':'#39ff6f'
  b=strip(lamp?'#dddedd':id=='D1'?'#d52432':'#60a537')
  if(lamp)b+=lineArt('M10 0H90','#c9382a')+label(23,-4,id=='L1'?'3V':'6V','#272a32',8)+label(23,10,id,'#272a32',9)+label(78,10,'SOCKET','#272a32',7)
  else b+=lineArt('M10 0H90 M64 -9V9')+label(23,-4,id)+label(29,12,'+',undefined,12)+label(76,11,'LED',undefined,8)
  b+=circle(50,0,lamp?17:12,'url(#metal)',lamp?'#bd4134':'#fff')+circle(50,0,lamp?14:10,lamp?'#ece7d9':id=='D1'?'#861729':'#185f2d')
  if(glow>.001)b+='<g pointer-events="none" opacity="'+Math.min(1,Math.sqrt(glow)*1.3)+'">'+circle(50,0,lamp?50:26,'url(#halo)')+circle(50,0,lamp?14:10,c)+'</g>'
  if(lamp)b+=lineArt('M43 8L46 -4L49 1L52 -4L56 8',glow>.2?'#e49516':'#90908a',1.5)
  b+=circle(46,-5,3,'#ffffffaa')
 }else if(id=='SP'){
  b=strip('#c93330',35)+rect(9,-23,82,46,'#971b1c',9)+rect(9,-25,82,46,'#d72f2b',9)+label(25,1,'SP','white',13)+label(67,14,'SPEAKER','#301918',8)
  for(let i=0;i<8;i++)b+=rect(40+i*5,-17,2.7,live&&p.signal?23:19,'#6f181b',1.3)
 }else if(id=='WC'){
  b=strip('#be292e',39)+lineArt('M10 0H90')+rect(32,-14,36,26,'#edb34e',2)+circle(50,-1,12,'#ffc752','#aa5720')+circle(50,-1,8,'#efd88f')+label(78,-5,'WC')+label(50,18,'WHISTLE CHIP','#290e10',7)
 }else if(id=='M2')b=meterArt(p)
 return b+pins(make(id,0,0)).map(([x,y])=>snap(50*x,50*y)).join('')
}

// Backward Euler capacitor companions and piecewise-linear DC branches.
function linear(A,V){
 const n=A.length
 for(let i=0;i<n;i++){
  for(let j=i+1;j<n;j++)if(Math.abs(A[j][i])>Math.abs(A[i][i]))[A[i],A[j]]=[A[j],A[i]]
  for(let j=i+1;j<n;j++){
   let f=A[j][i]/A[i][i];if(f)for(let k=i;k<=n;k++)A[j][k]-=f*A[i][k]
  }
 }
 for(let i=n-1;i>=0;i--){
  let b=A[i][n];for(let j=i+1;j<n;j++)b-=A[i][j]*V[j]
  V[i]=b/A[i][i]
 }
}
function solve(dt=.02){
 fault=false;current=0
 const nodes=new Map(),edges=[],dynamic=[]
 for(const p of parts){
  p.flows=[];p.blocked='';p.power=p.i=p.v=0;p.signal=false;p.level=0;p.commit=null;p.seg=[]
  if(!running){p.active=false;continue}
  const {id,value}=p,ports=pins(p).map(pt=>{let k=pt.join();if(!nodes.has(k))nodes.set(k,nodes.size);return nodes.get(k)})
  p.ports=ports
  p.volts=()=>ports.map(i=>V[i]-V[ports[1]])
  function branch(r,e=0,a=0,b=1){
   const edge={p,start:a,finish:b,a:ports[a],b:ports[b],r,e,main:a==0&&b==1}
   edges.push(edge);return edge
  }
  function diode(drop,r,a=0,b=1,segment){
   const d=branch(1e9,drop,a,b)
   d.segment=segment
   dynamic.push(()=>{d.r=d.v>drop?r:1e9})
  }
  if(/^W\d/.test(id))ports.slice(1).forEach((_,i)=>branch(.01,0,i,i+1))
  else if(jumper(id)||(['S1','S2'].includes(id)&&p.on))branch(.02)
  else if(extraNames[id])extensionCircuit(p,branch,diode,dynamic,dt)
  else if(portNames[id])moduleBranches(p,branch,dynamic,dt)
  else if(id=='A1')branch(8)
  else if(id=='X1')branch(1000+90*value)
  else if(id=='B1')branch(.65,3)
  else if(id=='D7')for(let j=1;j<=8;j++)diode(1.8,45,0,j,j-1)
  else if(/^D/.test(id))diode(({D1:1.75,D2:2.1,D3:.65})[id],id=='D3'?1:12)
  else if(id=='RV'){branch(1+value*500,0,0,2);branch(1+(100-value)*500,0,2,1)}
  else if(/^R/.test(id))branch(id=='RP'?1000*10**(5-value/20):ohms[+id[1]-1])
  else if(/^C/.test(id)||id=='WC'){
   const c=id=='CV'?(.00004+value*.0000018):id=='WC'?.02:caps[+id[1]-1]
   if(p.tapUntil>performance.now())branch(500);else branch(dt*1e6/c,p.charge||0)
  }else if(id=='Q2'||id=='Q1'){
   // Emitter follower with a forward base junction and collector saturation.
   const base=id=='Q1'?branch(1e9,.65,0,2):branch(1e9,.65,2,1),collector=branch(1e9)
   dynamic.push(()=>{
    const conducting=base.v>.65
    base.r=conducting?100:1e9
    collector.r=conducting&&collector.v<base.v-.65?1:1e9
    collector.gm=conducting&&collector.r>1?1:0
    collector.control=base
   })
  }else if(id=='Q3'){
   const gate=branch(1e9,.65,2,1),channel=branch(1e9,.75)
   dynamic.push(()=>{
    gate.r=gate.v>.65?100:1e9
    channel.r=channel.v>.75&&(gate.i>.0001||p.latch)?2:1e9
   })
  }else if(id=='M1')branch(9,(p.speed||0)*2.1)
  else if(id=='M2')branch(meterResistance(p))
  else if(['L1','L2','SP'].includes(id))branch(({L1:10,L2:20,SP:8})[id])
 }
 const n=nodes.size,V=new Float64Array(n)
 for(let step=0;step<24;step++){
  let A=Array.from({length:n},(_,i)=>{let row=new Float64Array(n+1);row[i]=1e-10;return row})
  for(const {a,b,r,e,cross,bias,gm,control} of edges){
   if(gm){
    A[a][control.a]+=gm;A[a][control.b]-=gm
    A[b][control.a]-=gm;A[b][control.b]+=gm
    A[a][n]+=gm*control.e;A[b][n]-=gm*control.e
   }
   if(cross){
    for(const {d,y} of cross){
     A[a][d.a]+=y;A[b][d.a]-=y;A[a][d.b]-=y;A[b][d.b]+=y
    }
    A[a][n]-=bias;A[b][n]+=bias;continue
   }
   let g=1/r
   A[a][a]+=g;A[b][b]+=g;A[b][a]-=g;A[a][b]-=g;A[a][n]+=e*g;A[b][n]-=e*g
  }
  linear(A,V)
  for(let d of edges)d.v=V[d.a]-V[d.b]
  for(let d of edges)d.i=d.cross?d.cross.reduce((s,c)=>s+c.y*c.d.v,d.bias):(d.v-d.e)/d.r+(d.gm?d.gm*(d.control.v-d.control.e):0)
  let old=edges.map(d=>[d.r,d.e,d.gm])
  dynamic.forEach(fn=>fn())
  if(edges.every((d,i)=>Math.abs(d.r-old[i][0])<1e-5&&Math.abs(d.e-old[i][1])<1e-5&&old[i][2]===d.gm))break
 }
 if(running){
  const rec=parts.find(p=>p.id=='U6')
  if(rec){
   const mic=parts.find(p=>p.id=='X1')
   rec.micConnected=!!mic&&Math.abs(rec.volts()[5]-rec.volts()[6])<1.1&&Math.abs(mic.volts()[0])>.1
  }
  for(const p of parts)p.commit?.()
  if(parts.some(p=>portNames[p.id]||soundIds.includes(p.id)||p.id==='U32'))audioNetwork(edges,n,V)
 }
 for(const {p,start,finish,i,v} of edges){
  if(Math.abs(i)>=flowMinimum)p.flows.push({from:i>0?start:finish,to:i>0?finish:start,amps:Math.abs(i),volts:Math.abs(v)})
 }
 if(running)for(const p of parts){
  if(!p.volts)continue
  if((/^S[12]$/.test(p.id)||switches.includes(p.id)&&!extraPins[p.id])&&!p.on){
   p.v=p.volts()[0]
   if(Math.abs(p.v)>.05)p.blocked='Open switch'
  }
  if(/^D[123]$/.test(p.id)&&p.volts()[0]<-.05)p.blocked='Reverse bias'
 }
 for(const {p,v,i,main,segment} of edges){
  if(segment!=null){p.seg[segment]=i>.0002;continue}
  if(!main)continue
  p.v=v;p.i=i
  let a=Math.abs(i),id=p.id
  if(sources[id]){current+=Math.max(0,-i);if(a>1)fault=true}
  if(id=='Q3')p.latch=i>.001
  if(id=='M2')p.peakCurrent=null
  if(id=='M1'||motors.includes(id)){
   const speed=p.speed||0
   if(p.fan&&speed>.65&&a<.002&&!fault){
    p.fan=false
    p.flight={start:performance.now(),speed}
    try{localStorage.snap500=snapshot()}catch{}
    if(sel===p&&$('fan'))$('fan').textContent='Attach fan'
    library()
   }
   const torque=i*9-speed*(p.fan?.85:.32)
   p.speed=Math.max(-2,Math.min(2,speed+torque*dt/(p.fan?.75:.22)))
   if(Math.abs(p.speed)<.002&&a<.001)p.speed=0
  }
  if(['SP','SP2','SP3','Horn'].includes(id)&&ctx&&!p.signal&&Math.abs(i-(p.lastI||0))>.01&&!fault){
   const click=ctx.createOscillator(),gain=ctx.createGain()
   click.frequency.value=180;gain.gain.value=.025
   gain.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+.035)
   click.connect(gain).connect(ctx.destination);click.start();click.stop(ctx.currentTime+.04)
  }
  if(['SP','SP2','SP3','Horn'].includes(id)&&Math.abs(i)>.0001&&!p.signal){
   if(id==='Horn'){p.signal=id;p.level=Math.abs(v)}
  }
  p.lastI=i
  if(id.startsWith('C')||id=='WC')p.charge=v
  p.power=Math.min(1,twoColor.includes(id)?a*100:/^D/.test(id)?Math.max(0,i)*100:id=='S3'?+(Math.abs(v)>2.2):id=='M1'?Math.max(0,(Math.abs(v)-.6)/2.2):id.startsWith('L')?(v/(id=='L1'?3:id=='L4'?4.5:6))**2:a*10)
 }
}
const board=$('board'),project=$('project'),ghost=$('ghost')
const unlimited=$('unlimited')
try{unlimited.checked=localStorage.getItem('snapUnlimited')==='1'}catch{}
const toggleable=id=>id==='S1'||switches.includes(id)||manualInputs.includes(id)
const allStock=Object.fromEntries(Object.keys(K).map(id=>[id,Math.max(1,...Object.values(kits).map(k=>k.stock[id]||0))]))
let kitId='SC500'
try{
 const saved=localStorage.getItem('snapKit')
 if(saved==='All'||Object.hasOwn(kits,saved))kitId=saved
}catch{}
function kitStock(){return kitId==='All'?allStock:kits[kitId].stock}
function kitLabel(){ $('chooseKit').textContent=kitId==='SC500'?'SC-500 ▾':kitId+' ▾' }
kitLabel()
function listKits(){
 const query=$('kitQuery').value.toLowerCase().replace(/[- ]/g,'')
 const rows=document.createDocumentFragment()
 const all={title:'All modeled components',stock:allStock}
 for(const [id,kit] of Object.entries({All:all,...kits})){
  const ids=Object.keys(kit.stock)
  const names=ids.map(k=>k+' '+(K[k]?.name||referenceParts[k]||''))
  if(![id,kit.title,...names].some(s=>s.toLowerCase().replace(/[- ]/g,'').includes(query)))continue
  const row=document.createElement('article'),button=document.createElement('button')
  button.setAttribute('aria-pressed',String(kitId===id))
  const detail=document.createElement('small')
  const missing=ids.filter(k=>!K[k])
  detail.textContent=(ids.length-missing.length)+' modeled types'+(missing.length?' · Reference only: '+missing.map(k=>k+' '+referenceParts[k]).join(', '):'')
  button.append(id+' · '+kit.title,detail)
  button.onclick=()=>{
   kitId=id
   try{localStorage.setItem('snapKit',id)}catch{}
   $('category').selectedIndex=0
   $('search').value=''
   $('kitDialog').close()
   kitLabel()
   cancelPlacement()
   $('list').scrollTop=0
  }
  row.append(button)
  if(kit.url){
   const link=document.createElement('a')
   link.href=kit.url
   link.target='_blank'
   link.rel='noopener noreferrer'
   link.textContent='PDF ↗'
   row.append(link)
  }
  rows.append(row)
 }
 $('kitList').replaceChildren(rows.childElementCount?rows:'No matching kits')
 $('kitList').scrollTop=0
}
$('chooseKit').onclick=()=>{$('kitQuery').value='';listKits();$('kitDialog').showModal()}
$('kitQuery').oninput=listKits
$('closeKits').onclick=()=>$('kitDialog').close()

const stock=id=>(kitStock()[id]||0)-parts.filter(p=>p.id===id||id==='Fan'&&p.fan).length
const remaining=id=>unlimited.checked?Infinity:Math.max(0,stock(id))
unlimited.onchange=()=>{
 try{localStorage.setItem('snapUnlimited',unlimited.checked?'1':'0')}catch{}
 if(armed&&!remaining(armed)){armed=anchor=hoverPeg=null;orientation=0}
 refresh()
}
for(let g of new Set(Object.values(K).map(k=>k.group)))$('category').add(new Option(g))
function preview(id){
 if(devices[id])return '<svg viewBox="-22 -22 250 210">'+art(make(id,0,0))+'</svg>'
 if(extraNames[id])return '<svg viewBox="-25 -78 150 155">'+art(make(id,0,0))+'</svg>'
 if(id=='M2')return '<svg viewBox="-20 -99 140 120">'+art(make(id,0,0))+'</svg>'
 if(id=='Fan')return '<svg viewBox="-55 -55 110 110">'+art(make(id,0,0))+'</svg>'
 if(id=='D7')return '<svg viewBox="-18 -18 136 188">'+displayD7(make(id,0,0))+'</svg>'
 if(id=='B1'||id=='RV'||id=='FM')return '<svg viewBox="-25 -85 150 110">'+art(make(id,0,0))+'</svg>'
 if(portNames[id])return '<svg viewBox="-22 -22 144 '+(['S3','U6'].includes(id)?144:94)+'">'+art(make(id,0,0))+'</svg>'
 if(!K[id].len)return '<svg viewBox="-65 -50 130 100">'+art(make(id,0,0))+'</svg>'
 let w=K[id].len*50
 return '<svg viewBox="-25 -50 '+(w+50)+' '+((id=='D7'||portNames[id])?180:/^Q|S3/.test(id)?120:100)+'">'+art(make(id,0,0))+'</svg>'
}
function library(){
 $('list').innerHTML=Object.entries(K).filter(([id,k])=>kitStock()[id]&&(!$('category').selectedIndex||k.group==$('category').value)&&(id+' '+k.name).toLowerCase().includes($('search').value.toLowerCase())).map(([id,k])=>`<div data-card="${id}" class="card ${armed==id?'chosen':''}" style="opacity:${remaining(id)?1:.45}"><div class="row"><span class="tag">${id}</span><small>${unlimited.checked?'∞':stock(id)<0?(-stock(id))+' extra':'× '+remaining(id)}</small>${infoButton(id)}</div>${preview(id)}${k.name}${approx(id)?' ≈':''}</div>`).join('')||'No matching parts'
}
$('category').onchange=$('search').oninput=library
const infiniteGrid=$('infiniteGrid')
try{infiniteGrid.checked=localStorage.getItem('snapGrid')==='1'}catch{}
infiniteGrid.onchange=()=>{
 try{localStorage.setItem('snapGrid',infiniteGrid.checked?'1':'0')}catch{}
 if(!infiniteGrid.checked)fitAll()
 draw()
}
// Tile only the visible surface. The tile center coincides with peg (0,0).
function extendedGrid(){
 const scale=board.getScreenCTM().a
 const w=board.clientWidth/scale+100,h=board.clientHeight/scale+100
 const x=310+pan[0]-w/2,y=245+pan[1]-h/2
 const stride=scale<.12?5**Math.ceil(Math.log(.12/scale)/Math.log(5)):1
 const pitch=50*stride
 const dot=scale>.35?circle(25,25,10,'#f3fbff','#acc9e1')+circle(25,25,6,'#bad3e8','#93b3cf')+circle(25,24,4,'#eaf6ff'):circle(25,25,1.5/scale,'#95b3cb')
 return defs+'<defs><pattern id="pegTile" patternUnits="userSpaceOnUse" x="60" y="70" width="'+pitch+'" height="'+pitch+'">'+dot+'</pattern></defs>'+rect(x,y,w,h,'#dfedfa',0)+rect(x,y,w,h,'url(#pegTile)',0)
}
new ResizeObserver(()=>{if(infiniteGrid.checked)draw()}).observe(board)
let grid=defs+rect(43,54,534,386,'#92b4d2',20)+rect(43,50,534,386,'url(#plate)',20)+rect(48,55,524,376,'#ffffff33',17)
for(let x=0;x<10;x++){
 grid+=label(85+x*50,73,x+1,'#64849f')
 for(let y=0;y<7;y++){
  let a=85+x*50,b=95+y*50
  if(!x)grid+=label(61,b+4,'ABCDEFG'[y],'#64849f')
  grid+=circle(a,b,10,'#f3fbff','#acc9e1')+circle(a,b,6,'#bad3e8','#93b3cf')+circle(a,b-1,4,'#eaf6ff')
 }
}
const showFlow=$('showFlow')
try{showFlow.checked=localStorage.getItem('snapFlow')==='1'}catch{}
showFlow.onchange=()=>{
 try{localStorage.setItem('snapFlow',showFlow.checked?'1':'0')}catch{}
 draw()
}
const flowMinimum=1e-6
function flowAmps(a){
 a=Math.abs(a)
 if(a<flowMinimum)return '0 mA'
 if(a<.001)return (a*1e6).toFixed(1)+' µA'
 return a>=1?a.toFixed(2)+' A':(a*1000).toFixed(2)+' mA'
}
function flowName(p,i){
 if(p.id=='M2')return i===Number(!!p.swapped)?'−':'+'
 if(gatePins[p.id])return gatePins[p.id][i]
 if(portNames[p.id])return portNames[p.id][i]
 if(p.id=='D7')return ['+','A','B','C','D','E','F','G','DP'][i]
 if(/^W/.test(p.id))return i+1
 if(p.id=='RV'&&i==2)return 'Wiper'
 return i+1
}
function voltage(v){
 if(Math.abs(v)<.000005)return '0.00 V'
 return Math.abs(v)<.1?(v*1000).toFixed(2)+' mV':v.toFixed(2)+' V'
}
function flowSummary(p){
 if(!running)return 'Paused'
 if(p.blocked)return p.blocked+' · '+voltage(Math.abs(p.v))+' · 0 mA'
 const lines=p.flows.map(e=>flowName(p,e.from)+' → '+flowName(p,e.to)+' · '+voltage(e.volts)+' · '+flowAmps(e.amps))
 return lines.length?lines.join('  /  '):voltage(Math.abs(p.v))+' · No current ≥ 1 µA'
}
function drawFlow(){
 const legend=$('flowLegend')
 legend.hidden=!showFlow.checked
 if(!showFlow.checked)return
 const short=fault, ink=short?'#a11b31':'#044959',bright=short?'#ffb1a3':'#63ffeb'
 let out='',blocked=0,active=0
 const phase=performance.now()%800
 for(const [index,p] of parts.entries()){
  if(!running)break
  const pts=pins(p).map(([x,y])=>[85+50*x,95+50*y])
  if(p.blocked){
   blocked++
   const x=(pts[0][0]+pts[1][0])/2,y=(pts[0][1]+pts[1][1])/2
   out+='<g data-block="'+p.id+'" transform="translate('+x+' '+y+')">'+circle(0,0,16,'none','#ffb223').replace('<circle','<circle stroke-width="3"')+rect(-32,-37,64,16,'#864004',5)+label(0,-26,p.blocked,'#fff',8)+'</g>'
  }
  for(const {from,to,amps} of p.flows){
   const [x,y]=pts[from],[u,v]=pts[to],dx=u-x,dy=v-y
   if(dx===0&&dy===0)continue
   active++
   const curve=jumper(p.id)
   const ctrl=curve?cableControl(dx,dy):[dx/2,dy/2]
   const sign=from===0?1:-1
   const cx=x+dx/2+(ctrl[0]-dx/2)*sign,cy=y+dy/2+(ctrl[1]-dy/2)*sign
   const d='M'+x+' '+y+' Q'+cx+' '+cy+' '+u+' '+v
   const angle=Math.atan2(dy,dx)*180/Math.PI
   const mx=(x+2*cx+u)/4,my=(y+2*cy+v)/4
   out+='<g data-flow="'+index+'" data-from="'+from+'" data-to="'+to+'" stroke-linecap="round" fill="none">'+
    '<path d="'+d+'" stroke="'+ink+'" stroke-width="5" opacity=".8"/>'+
    '<path d="'+d+'" class="pulses" stroke="'+bright+'" stroke-width="3.2" stroke-dasharray="2 18" style="animation-delay:-'+phase+'ms"/>'+
    '<path transform="translate('+mx+' '+my+') rotate('+angle+')" d="M-5 -5L4 0L-5 5Z" fill="'+bright+'" stroke="'+ink+'" stroke-width="1.5"/></g>'
  }
 }
 board.insertAdjacentHTML('beforeend','<g pointer-events="none" id="flowLayer">'+out+'</g>')
 legend.textContent=!running?'Simulation paused':(active?(short?'Red · overcurrent':'→ Conventional current'):'No current ≥ 1 µA')+(blocked?' · Amber marks a break':'')
 legend.style.color=short?'#a11b31':'#044959'
}

function drawFlight(){
 const motor=parts.find(p=>p.flight)
 if(!motor)return
 const t=(performance.now()-motor.flight.start)/1000
 const v=4.2*motor.flight.speed
 const height=v*t-4.905*t*t
 if(height<0){motor.flight=null;return}
 const ends=pins(motor)
 const x=85+25*(ends[0][0]+ends[1][0])+75*t
 const y=95+25*(ends[0][1]+ends[1][1])-90*height
 board.insertAdjacentHTML('beforeend','<g pointer-events="none" transform="translate('+x+' '+y+') scale('+(1+.32*height)+') rotate('+(-1500*t*motor.flight.speed)+') translate(-50 0)" opacity="'+Math.min(1,height*6+.15)+'">'+rotor({},true)+'</g>')
}
function draw(){
 audioUpdate()
 board.setAttribute('viewBox',[310-310/z+pan[0],245-245/z+pan[1],620/z,490/z].join(' '))
 $('percent').textContent=Math.round(z*100)+'%'
 const spinning=board.querySelector('.spin')
 const oldAngle=spinning?getComputedStyle(spinning).transform:null
 $('gridSize').textContent=infiniteGrid.checked?'·  ∞ Unlimited grid':'·  10 × 7 grid'
 board.innerHTML=(infiniteGrid.checked?extendedGrid():grid)+parts.map((p,i)=>`<g data-index="${i}" style="cursor:${/^S[12]/.test(p.id)?'pointer':'grab'};filter:drop-shadow(0 2px 2px #1c344c44)" transform="translate(${85+p.x*50} ${95+p.y*50}) rotate(${90*p.r})"><title>${K[p.id].name}${showFlow.checked?' · '+flowSummary(p):''}</title>${art(p)}</g>`).join('')+(sel?pins(sel).map(([x,y])=>circle(85+x*50,95+y*50,13,'none','#ff632d').replace('<circle','<circle pointer-events="none" stroke-width="2.5"')).join(''):'')
 if(oldAngle&&oldAngle!='none'){
  const rotor=board.querySelector('.spin')
  if(rotor){
   const m=new DOMMatrix(oldAngle),angle=Math.atan2(m.b,m.a)/(2*Math.PI)
   rotor.style.animationDelay=-((1+angle*(rotor.style.animationDirection=='reverse'?-1:1))%1)*parseFloat(rotor.style.animationDuration)+'s'
  }
 }
 drawFlight()
 showCable()
 let warn=parts.some(p=>/^D[12]/.test(p.id)&&p.i>.03)?'LED overcurrent · add resistance':parts.some(p=>p.id=='L1'&&Math.abs(p.v)>3.3)?'Lamp overvoltage':parts.some(p=>/^C[345]/.test(p.id)&&p.v<-.1)?'Reversed capacitor':''
 const issue=parts.find(p=>p.id=='M2'&&meterMessage(p))
 if(issue&&!warn)warn='M2 · '+meterMessage(issue)+' · '+(meterReading(issue).reversed?'Swap leads':'Use HIGH range')
 $('state').textContent=!running?'Paused':fault?'Short circuit':warn?'Warning':current>1e-6?'●  Powered':'●  Idle'
 $('state').style.color=fault||warn?'#c73c21':'#078259'
 $('status').textContent=!running?'Simulation paused':fault?'Excess battery current · check wiring':warn||(!parts.some(p=>sources[p.id])?'Add a battery':current>1e-6?(current*1000).toFixed(1)+' mA from batteries':'Open circuit')
 if($('moduleStatus'))$('moduleStatus').textContent=sel?.id=='M2'?meterMessage(sel):moduleInfo(sel)
 drawFlow()
 if(sel?.id=='M2'&&$('readout')){
  const {amps}=meterReading(sel)
  $('readout').textContent=!running?'Paused':fault?'Overcurrent':(sel.peakCurrent!=null?'Peak ':'')+voltage(amps*meterResistance(sel))+' · '+(amps<=-1e-6?'−':'')+flowAmps(amps)
 }else if(sel&&$('readout')){
  const direction=sel.id==='M1'?-1:1
  $('readout').textContent=showFlow.checked||sel.id==='D7'||!running?flowSummary(sel):
   voltage(sel.v*direction)+' · '+(sel.i*1000*direction).toFixed(2)+' mA'
 }
}
const snapshot=()=>JSON.stringify(parts.map(({id,x,y,r,on,value,end,fan,swapped})=>({id,x,y,r,swapped:swapped||undefined,on:id=='S2'?false:on,value,end,fan})))
function remember(){past.push(snapshot());if(past.length>100)past.shift();future=[]}
function updateRecording(){
 const p=parts.find(p=>p.id=='U6')
 if(!$('recStatus')||!p)return
 $('recStatus').textContent=(stream?'Mic on · ':'')+(!running?'Paused':moduleInfo(p))
 $('recStatus').style.color=p.recording||stream?'#bd391d':'#344960'
}
function refresh(custom=false){
 if(custom)project.selectedIndex=5
 try{localStorage.snap500=snapshot();localStorage.snapProject=project.selectedIndex}catch{}
 solve()
 $('count').textContent=parts.length+' parts'
 $('run').setAttribute('aria-label',running?'Pause':'Run')
 $('run').innerHTML=running?icon('pause')+' Pause':icon('play')+' Run'
 $('Undo').disabled=!past.length;$('Redo').disabled=!future.length
 $('Rotate').disabled=!(sel||armed)||jumper(armed);$('Delete').disabled=!sel
 let id=sel?.id
 $('info').innerHTML=endMode?'Click the destination snap':jumper(armed)?(anchor?'Click the second connector':'Click the first connector')+' · Esc to cancel':armed?'Place '+K[armed].name+' · '+orientation*90+'° · R to rotate':sel?`${infoButton(id)}<b>${id} · ${K[id].name}</b>${id=='D7'?'<span id="readout"></span> Common + · connect A–G or DP to −':id=='Fan'?'Drop on motor': '<span id="readout"></span>'}${jumper(id)?'<button id="stretch">Set end</button>':''}${controlValue(id)?(id=='RP'||optical.includes(id)?'Light':id=='X1'?'Sound':['M5','M6'].includes(id)?'Range':'Setting')+'<input type="range" id="adjust" value="'+sel.value+'">':''}${id=='M1'?'<button id="fan">'+(sel.fan?'Remove':'Attach')+' fan</button>':''}`:'Drag parts onto the grid · Click a switch to test'
 if(sel){
  $('info').insertAdjacentHTML('beforeend','<span id="moduleStatus"></span>')
  if(id=='X1'&&!parts.some(p=>p.id=='U6')){
   $('info').insertAdjacentHTML('beforeend','<button id="mic">'+(stream?'Disable mic':'Enable mic')+'</button>')
   $('mic').onclick=toggleMic
  }
 }
 if(matchMedia('(any-pointer:coarse)').matches||compact.matches){
  if(armed||endMode){
   $('info').textContent=endMode?'Tap the destination snap':jumper(armed)?(anchor?'Tap the second connector':'Tap the first connector'):'Tap to place '+K[armed].name+' · '+orientation*90+'°'
   const cancel=document.createElement('button')
   cancel.id='cancelPlace'
   cancel.textContent='Cancel'
   cancel.onclick=cancelPlacement
   $('info').append(cancel)
  }else if(!sel)$('info').textContent='Tap a part, then a snap · Pinch to zoom'
 }
 const recorder=parts.find(p=>p.id=='U6')
 $('recorder').style.display=recorder?'flex':'none'
 $('recorder').innerHTML=recorder?'<span id="recStatus"></span><button id="mic">'+(stream?'Disable mic':'Enable mic')+'</button>':''
 if(recorder)$('mic').onclick=toggleMic
 if(!recorder&&!parts.some(p=>p.id=='X1'))closeMic()
 updateRecording()
 if(id=='M2'){
  $('info').insertAdjacentHTML('beforeend','<button id="swapLeads" title="Reverse M2 polarity in place">Swap leads</button>')
  $('swapLeads').onclick=()=>{remember();sel.swapped=!sel.swapped;refresh(true)}
 }
 if(id=='M2'||id=='WC'){
  $('info').insertAdjacentHTML('beforeend','<button id="partControl">'+(id=='WC'?'Tap chip':sel.value===100?'HIGH · 1 A':'LOW · 10 mA')+'</button>')
  $('partControl').onclick=()=>{
   if(id=='WC'){sel.tapUntil=performance.now()+120;sel.charge=0}
   else{remember();sel.value=sel.value===100?0:100}
   refresh(id=='M2')
  }
 }
 if($('stretch'))$('stretch').onclick=()=>{endMode=true;refresh()}
 if($('adjust')){
  $('adjust').onpointerdown=remember
  $('adjust').oninput=e=>{sel.value=+e.target.value;solve();draw()}
  $('adjust').onchange=()=>refresh(true)
 }
 if($('fan'))$('fan').disabled=!sel.fan&&!remaining('Fan')
 if($('fan'))$('fan').onclick=()=>{remember();sel.flight=null;sel.fan=!sel.fan;refresh(true)}
 if(controllerIds.includes(id))outputButtons(sel)
 library();draw()
}
function reset(a){closeMic();parts=a;anchor=hoverPeg=sel=armed=endMode=null;orientation=0;fitAll();refresh()}
const projectNumbers=[...manualIds]
for(const key of Object.keys(projects)){
 const n=Number(key)
 if(n===17||manualIds.includes(n))continue
 projectNumbers.push(n)
 project.add(new Option('#'+n+' · '+projects[n][0]+' (draft)'))
}
const books=['https://concordlibrary.org/uploads/library-of-things/SnapCircuitsManual20240116.pdf',
 'https://www.pololu.com/file/0J173/SnapCircuitProjects102-305.pdf',
 'https://www.elenco.com/wp-content/uploads/2017/10/SC-500_REV-D-3.pdf']
function listProjects(){
 const query=$('findProject').value.trim().toLowerCase().replace(/^#/,'')
 const rows=document.createDocumentFragment()
 for(const [key,[title,page,layout]] of Object.entries(projects)){
  const n=Number(key),book=n<=101?0:n<=305?1:2
  if($('book').selectedIndex&&$('book').selectedIndex!==book+1)continue
  if(query&&!(key.startsWith(query)||title.toLowerCase().includes(query)||
    manual(n).some(p=>p.id.toLowerCase()===query)))continue
  const row=document.createElement('article'),button=document.createElement('button')
  const label=document.createElement('b'),link=document.createElement('a')
  label.textContent='#'+n
  button.append(label,title+(layout?' · Draft':''))
  button.onclick=()=>{
   $('library').close()
   project.selectedIndex=n===17?4:6+projectNumbers.indexOf(n)
   project.onchange()
  }
  link.href=books[book]+'#page='+page
  link.target='_blank'
  link.rel='noopener noreferrer'
  link.textContent='PDF p. '+page+' ↗'
  row.append(button,link)
  rows.append(row)
 }
 $('matches').textContent=rows.childElementCount+' of '+Object.keys(projects).length+' projects'
 $('results').replaceChildren(rows)
 $('results').scrollTop=0
}
$('browse').onclick=()=>{listProjects();$('library').showModal();if(!compact.matches)$('findProject').focus()}
$('closeLibrary').onclick=()=>$('library').close()
$('findProject').oninput=$('book').onchange=listProjects
function example(i){
 let a=[make('W3',2,2),make('W2',6,2),make('W6',2,4),make('B1',2,2,1),make(i==2?'S2':'S1',4,2),make(['L1','M1','D1'][i],7,2,1)]
 if(i==4)return manual(17)
 if(i>=6)return manual(projectNumbers[i-6])
 if(i==2)a[0]=make('R1',2,2)
 a[4].on=i!=2;a[5].fan=i==1
 return i==3?[]:a
}
project.onchange=()=>{if($('library').open)$('library').close();remember();reset(example(project.selectedIndex))}
$('closeGuide').onclick=()=>$('guide').close()
$('help').onclick=()=>$('guide').showModal()
$('run').onclick=()=>{running=!running;refresh()}
$('Clear').onclick=()=>{project.selectedIndex=3;project.onchange()}
function historyStep(from,to){if(from.length){to.push(snapshot());project.selectedIndex=5;reset(JSON.parse(from.pop()))}}
$('Undo').onclick=()=>historyStep(past,future)
$('Redo').onclick=()=>historyStep(future,past)
$('Rotate').onclick=()=>{
 if(armed){orientation=(orientation+1)%4;refresh();return}
 if(!sel)return
 remember()
 if(sel.end)sel.end=[sel.x+sel.y-sel.end[1],sel.y+sel.end[0]-sel.x]
 else movePart(sel,{...sel,r:(sel.r+1)%4})
 if(!infiniteGrid.checked&&!inside(sel))fitAll()
 refresh(true)
}
$('Delete').onclick=()=>{if(sel){remember();parts.splice(parts.indexOf(sel),1);sel=endMode=null;refresh(true)}}
function zoomBy(factor,e){
 const old=z,focus=e?point(e):null
 z=Math.min(3,Math.max(Math.min(old,infiniteGrid.checked?.025:.55),z*factor))
 if(focus){
  pan[0]+=(focus.x-310-pan[0])*(1-old/z)
  pan[1]+=(focus.y-245-pan[1])*(1-old/z)
 }
 draw()
}
$('Plus').onclick=()=>zoomBy(1.2)
$('Minus').onclick=()=>zoomBy(1/1.2)
board.addEventListener('wheel',e=>{
 if(!infiniteGrid.checked||drag)return
 e.preventDefault()
 zoomBy(Math.exp(-Math.sign(e.deltaY)*.15),e)
},{passive:false})
$('Fit').onclick=()=>{fitAll();draw()}
$('save').onclick=()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([snapshot()],{type:'application/json'}));a.download='SnapStudio.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
// External files and browser autosaves share this boundary. Only primitive
// circuit data can cross it. Never merge input into a component or its prototype.
const maxImportBytes=1024*1024,maxImportParts=2048
const fields=new Set(['id','x','y','r','value','on','fan','swapped','end'])
const coordinate=n=>Number.isSafeInteger(n)&&Math.abs(n)<=1000000
class CircuitError extends Error{}
function parse(s){
 if(typeof s!=='string'||s.length>maxImportBytes||new TextEncoder().encode(s).length>maxImportBytes)
  throw new CircuitError('Circuit files must be at most 1 MiB.')
 const arr=JSON.parse(s)
 if(!Array.isArray(arr))throw new CircuitError('Expected a Snap Studio circuit.')
 if(arr.length>maxImportParts)throw new CircuitError('This file exceeds the 2,048-part import limit.')
 return arr.map((o,index)=>{
  const invalid=()=>{throw new CircuitError('Invalid component at position '+(index+1)+'.')}
  if(!o||typeof o!=='object'||Array.isArray(o)||Object.keys(o).some(k=>!fields.has(k)))invalid()
  for(const key of ['id','x','y','r','value'])if(!Object.hasOwn(o,key))invalid()
  for(const key of ['on','fan','swapped'])if(Object.hasOwn(o,key)&&typeof o[key]!=='boolean')invalid()
  const {id,x,y,r,value,end}=o
  if(typeof id!=='string'||!Object.hasOwn(K,id)||!coordinate(x)||!coordinate(y)||
     !Number.isInteger(r)||r<0||r>3||!Number.isFinite(value)||value<0||value>100)invalid()
  const p={...make(id,x,y,r),value,on:toggleable(id)&&o.on===true,fan:id==='M1'&&o.fan===true,swapped:id==='M2'&&o.swapped===true}
  if(Object.hasOwn(o,'end')){
   if(!jumper(id)||r!==0||!Array.isArray(end)||end.length!==2||!end.every(coordinate))invalid()
   p.end=[end[0],end[1]]
  }
  return p
 })
}
function loadCircuit(a,projectIndex){
 // Avoid running the dense solver automatically on large imported networks.
 const large=a.length>400||new Set(a.flatMap(pins).map(pt=>pt.join())).size>256
 if(large)running=false
 project.selectedIndex=projectIndex
 reset(a)
 if(large)$('status').textContent='Large circuit opened paused · review before running'
}
$('openFile').onclick=()=>$('file').click()
$('file').onchange=async e=>{
 const input=e.target,file=input.files[0]
 input.value=''
 if(!file)return
 try{
  if(!/\.json$/i.test(file.name))throw new CircuitError('Choose a .json circuit file.')
  if(file.size>maxImportBytes)throw new CircuitError('Circuit files must be at most 1 MiB.')
  const validated=parse(new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer()))
  remember()
  loadCircuit(validated,5)
 }catch(err){
  alert(err instanceof CircuitError?err.message:'Could not open this Snap Studio circuit.')
 }
}
const point=e=>new DOMPoint(e.clientX,e.clientY).matrixTransform(board.getScreenCTM().inverse())
function peg(e){let {x,y}=point(e);return [Math.round((x-85)/50),Math.round((y-95)/50)]}
const compact=matchMedia('(max-width:700px), (max-height:540px)')
const panel=$('partsPanel'),sidebar=document.querySelector('aside')
function adaptLayout(){
 if(panel.open)panel.close()
 if(compact.matches){
  panel.append(sidebar)
  $('findProject').before(project)
 }else{
  document.querySelector('main').prepend(sidebar)
  $('browse').after(project)
 }
}
compact.addEventListener('change',adaptLayout)
adaptLayout()
$('partsButton').onclick=()=>panel.showModal()
$('closeParts').onclick=()=>panel.close()
panel.onclick=e=>{
 const id=e.target.closest('[data-card]')?.dataset.card
 if(!id||!remaining(id))return
 panel.close()
 anchor=hoverPeg=sel=endMode=null
 orientation=0
 armed=id
 refresh()
}
function cancelPlacement(){
 orientation=0
 sel=anchor=hoverPeg=armed=endMode=null
 refresh()
}
const contacts=new Map()
let pinch=null
function touchPair(){
 const [a,b]=contacts.values()
 return {clientX:(a.x+b.x)/2,clientY:(a.y+b.y)/2,distance:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))}
}
function cancelDrag(){
 if(drag?.p?.id==='S2')drag.p.on=false
 drag=null
 $('landing')?.remove()
 ghost.style.display='none'
}
function startContact(e){
 board.setPointerCapture(e.pointerId)
 contacts.set(e.pointerId,{x:e.clientX,y:e.clientY})
 if(contacts.size===1)return false
 cancelDrag()
 const pair=touchPair()
 pinch={center:point(pair),distance:pair.distance,startZoom:z}
 refresh()
 return true
}
function moveContact(e){
 contacts.set(e.pointerId,{x:e.clientX,y:e.clientY})
 if(!pinch)return false
 if(contacts.size>=2){
  const pair=touchPair()
  const old=z,focus=point(pair)
  const minZoom=Math.min(pinch.startZoom,infiniteGrid.checked ? .025 : .55)
  z=Math.max(minZoom,Math.min(3,pinch.startZoom*pair.distance/pinch.distance))
  // Keep the original board location under the moving midpoint.
  const ratio=z/old
  pan=[pinch.center.x-310-(focus.x-pan[0]-310)/ratio,pinch.center.y-245-(focus.y-pan[1]-245)/ratio]
  draw()
 }
 return true
}

document.onpointerdown=e=>{
 if(panel.open||e.target.closest('[data-about]')||$('aboutPart').open)return
 if(e.pointerType==='touch'&&board.contains(e.target)){
  if(startContact(e))return
  if(armed||endMode){
   drag={pending:true,x:e.clientX,y:e.clientY,pan:[...pan]}
   return
  }
 }
 if(!drag&&infiniteGrid.checked&&board.contains(e.target)&&(e.button===1||e.shiftKey&&e.button===0)){
  e.preventDefault()
  drag={panOnly:true,x:e.clientX,y:e.clientY,pan:[...pan]}
  return
 }
 if(e.button||drag)return
 const fm=e.target.closest('[data-fm]')
 if(!armed&&!endMode&&fm&&board.contains(fm)){sel=parts[+fm.closest('[data-index]').dataset.index];fmButton(sel,fm.dataset.fm);return}
 const card=e.target.closest('[data-card]'),hit=e.target.closest('[data-index]')
 if(!card&&!board.contains(e.target))return
 if(card&&e.pointerType==='touch')card.setPointerCapture(e.pointerId)
 e.preventDefault()
 let id=card?.dataset.card,p=hit&&parts[+hit.dataset.index]
 if(id&&!remaining(id))return
 if(card){anchor=hoverPeg=armed=endMode=null;orientation=0;$('lead')?.remove()}
 if(!card&&endMode){finishCable(e);return}
 if(!card&&armed){place(armed,...peg(e));return}
 if(!card&&p?.id=='S2'){p.on=true;sel=p;refresh()}
 drag={id,p,x:e.clientX,y:e.clientY,start:point(e),pan:[...pan]}
}
document.onpointermove=e=>{
 if(contacts.has(e.pointerId)&&moveContact(e))return
 if(anchor&&jumper(armed)&&!drag){hoverPeg=peg(e);showCable();return}
 if(!drag)return
 let {id,p,x,y,start}=drag
 if(Math.hypot(x-e.clientX,y-e.clientY)<(e.pointerType==='touch'?9:5)&&!drag.moved)return
 drag.moved=true
 if(!p&&!id){let k=board.getScreenCTM().a;pan=[drag.pan[0]+(x-e.clientX)/k,drag.pan[1]+(y-e.clientY)/k];draw();return}
 $('landing')?.remove()
 if(board.contains(document.elementFromPoint(e.clientX,e.clientY))){
  ghost.style.display='none'
  const q=point(e),dx=Math.round((q.x-start.x)/50),dy=Math.round((q.y-start.y)/50)
  let target=id?make(id,...peg(e)):{...p,x:p.x+dx,y:p.y+dy}
  if(p?.end)target.end=[p.end[0]+dx,p.end[1]+dy]
  const valid=pins(target).every(validPoint),g=document.createElementNS('http://www.w3.org/2000/svg','g')
  g.id='landing';g.style.pointerEvents='none'
  g.innerHTML='<g opacity=".68" transform="translate('+(85+target.x*50)+' '+(95+target.y*50)+') rotate('+target.r*90+')">'+art(target)+'</g>'+pins(target).map(([x,y])=>circle(85+x*50,95+y*50,13,'none',valid?'#008953':'#d11').replace('<circle','<circle stroke-width="3"')).join('')
  board.append(g)
  return
 }
 ghost.setAttribute('viewBox','0 0 155 92');ghost.innerHTML=preview(id||p.id).replace('<svg ','<svg width="155" height="92" ')
 Object.assign(ghost.style,{display:'block',left:e.clientX+'px',top:e.clientY+'px'})
}
function finishCable(e){
 const end=peg(e)
 if(String(end)!==String([sel.x,sel.y])){remember();sel.end=end;sel.r=0;endMode=false;refresh(true)}
}
function place(id,x,y){
 let p=make(id,x,y,orientation)
 if(!remaining(id))return
 if(jumper(id)){
  if(!anchor){armed=id;sel=null;anchor=hoverPeg=[x,y];refresh();return}
  if(x==anchor[0]&&y==anchor[1])return
  p=make(id,...anchor);p.end=[x,y];anchor=hoverPeg=null
 }
 if(id=='Fan'){
  let motor=parts.find(m=>m.id=='M1'&&pins(m).some(([a,b])=>Math.abs(a-x)+Math.abs(b-y)<=1))
  if(!motor){$('info').textContent='Drop the fan onto a motor';return}
  remember();motor.flight=null;motor.fan=true;sel=motor
 }else{
  remember();parts.push(p);sel=p
 }
 orientation=0;armed=endMode=null;if(!infiniteGrid.checked&&!inside(sel))fitAll();refresh(true)
}
document.onpointerup=e=>{
 if(contacts.delete(e.pointerId)&&pinch){
  if(!contacts.size)pinch=null
  return
 }
 if(drag?.pending){
  const tap=!drag.moved
  drag=null
  if(!tap)return
  if(armed)place(armed,...peg(e))
  else if(endMode)finishCable(e)
  return
 }
 if(!drag)return
 if(drag.panOnly){drag=null;return}
 $('landing')?.remove();let {p,id,start,moved}=drag;drag=null;ghost.style.display='none'
 if(p?.id=='S2')p.on=false
 armed=endMode=null
 if(id){
  if(!moved){armed=id;sel=null;refresh()}
  else if(board.contains(document.elementFromPoint(e.clientX,e.clientY)))place(id,...peg(e))
  return
 }
 sel=p
 if(p&&moved){
  let q=point(e),dx=Math.round((q.x-start.x)/50),dy=Math.round((q.y-start.y)/50)
  let next={...p,x:p.x+dx,y:p.y+dy}
  if(p.end)next.end=[p.end[0]+dx,p.end[1]+dy]
  remember();movePart(p,next);if(!infiniteGrid.checked&&!inside(p))fitAll();refresh(true);return
 }
 if(p&&!moved&&toggleable(p.id)){remember();p.on=!p.on}
 refresh()
}
window.onblur=document.onpointercancel=()=>{
 const update=!!drag?.p
 contacts.clear()
 pinch=null
 cancelDrag()
 if(update)refresh()
}
$('openLicense').onclick=()=>{
 $('licenseDialog').showModal()
 $('licenseText').scrollTop=0
}
document.onkeydown=e=>{
 if($('licenseDialog').open)return
 if($('aboutPart').open||$('kitDialog').open||panel.open||$('guide').open||$('library').open||e.target.matches('input,select'))return
 let key=e.key.toLowerCase()
 if(key=='escape')cancelPlacement()
 if(key=='r')$('Rotate').click()
 if(key=='delete'||key=='backspace')$('Delete').click()
 if(e.ctrlKey&&key=='z')$(e.shiftKey?'Redo':'Undo').click()
}
try{
 const saved=localStorage.getItem('snap500')
 if(saved===null)reset(example(0))
 else loadCircuit(parse(saved),+localStorage.snapProject)
}catch{
 // Preserve a draft rejected during startup for manual recovery.
 try{
  const saved=localStorage.getItem('snap500')
  if(saved!==null)localStorage.setItem('snap500Recovery',saved)
 }catch{}
 reset(example(0))
 $('status').textContent='Saved circuit unavailable · opened example'
}
setInterval(()=>{
 if(!running||!parts.some(p=>motors.includes(p.id)||/^C|^Q3|^U|^FM|^S3|^T1|^M1|^WC/.test(p.id)))return
 let flowBefore=showFlow.checked||sel?.id==='D7'?parts.map(flowSummary):null
 let before=parts.map(p=>p.v),active=parts.map(p=>p.active),speeds=parts.map(p=>p.speed||0)
 if(parts.some(p=>p.id=='T1')){
  let light=0
  const peaks=new Map(parts.filter(p=>p.id=='M2').map(p=>[p,0]))
  const led=parts.find(p=>p.id=='D1')
  for(let i=0;i<5;i++){
   solve(.008)
   for(const [m,peak] of peaks)if(Math.abs(m.i)>Math.abs(peak))peaks.set(m,m.i)
   light=Math.max(light,led?.power||0)
  }
  for(const [m,peak] of peaks)m.peakCurrent=peak
  if(led)led.power=light
  draw()
 }else solve(.04)
 audioUpdate();updateRecording();if($('moduleStatus')&&sel?.id!='M2')$('moduleStatus').textContent=moduleInfo(sel)
 if(!parts.some(p=>p.id=='T1')&&parts.some((p,i)=>p.flight||(flowBefore&&flowBefore[i]!==flowSummary(p))||Math.abs(p.v-before[i])>.0001||Math.abs((p.speed||0)-speeds[i])>.001||active[i]!=p.active))draw()
},40)
