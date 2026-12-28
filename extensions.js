// Approximate electrical models. Never substitute an unknown device with a wire.
const sources={B1:3,B1B:3,B2:4.5,B3:4.5,B3B:4.5,B4:3.6,B5:9,B6:3,B7:7,B9:9,B10:3,X3:5}
const optical=['B2','B7','Q4','Q5']
const switches=['S4','S5','S6','S7','S8','S9']
const motors=['M4','M7','M8','M9','M10','M12','GM']
const multicolor=['D8','D12']
const twoColor=['D10','D10A','D10B','D10C','D10D']
const lightColors={D4:'#fff',D5:'#ffd939',D6:'#fff',D8:'#74f988',D9:'#318bff',D10:'#ff2335',D11:'#ff2929',D12:'#ab6fff',D14:'#b659ff'}
const pots={RV2:10000,RV3:500000,RV4:5000}
const leads={J3A:'#ff851a',J3B:'#eab308',J3C:'#32a853',J3D:'#9843d7',J3E:'#8993a0',J3F:'#eee',J4:'#2388ef',J5RED:'#e62020',J6:'#66738c'}
const logic={
 U15:['NOT',a=>!a],U16:['AND',(a,b)=>a&&b],U17:['OR',(a,b)=>a||b],
 U18:['NAND',(a,b)=>!(a&&b)],U19:['NOR',(a,b)=>!(a||b)],U20:['XOR',(a,b)=>a!==b]
}
const extraNames={
 B1B:'2-AA holder',B2:'4.5 V solar cell',B3:'3-AA holder',B3B:'3-AA holder',B4:'3.6 V rechargeable cell',B5:'9 V switched supply',B6:'Adapter supply',B7:'7 V solar cell',B9:'9 V holder',B10:'Game battery',X3:'USB power',
 C7:'1 µF capacitor',C8:'4700 µF capacitor',F1:'0.5 A fuse',L4:'4.5 V lamp',
 D4:'White LED',D5:'Yellow LED',D6:'White LED',D8:'Color LED',D9:'Blue LED',D10:'Red/yellow LED',D11:'Blinking red LED',D12:'Color2 LED',D14:'Infrared LED',
 M3:'Electromagnet',M4:'Low-speed motor',M5:'5 V / 1 mA / 1 A meter',M6:'5 V / 0.5 mA / 50 mA meter',M7:'Light motor',M8:'Fan motor',M9:'Gear motor',M10:'Motor module',M12:'Soccer motor',GM:'Geared motor',
 S4:'Vibration switch',S5:'SPDT switch',S6:'Switcher',S7:'Tilt switch',S8:'Selector',S9:'Reed switch',
 Q4:'Phototransistor',Q5:'IR sensor',RV2:'10 kΩ control',RV3:'500 kΩ control',RV4:'5 kΩ control',
 SP2:'32 Ω speaker',SP3:'Speaker',Horn:'Horn (W1)',PY1:'Two-spring socket',
 V1:'90° snap wire',V2:'45° snap wire','3DSNAP':'3D connector',
 U7:'Motion detector',U23:'Strobe',U24:'Infrared receiver',U32:'Melody trigger',T2:'Clock'
}
for(const id of twoColor.slice(1))extraNames[id]='Player LED '+id.at(-1)
for(const [id,[name]] of Object.entries(logic))extraNames[id]=name+' gate'
for(const [i,id] of Object.keys(leads).entries())extraNames[id]=['Orange','Yellow','Green','Purple','Gray','White','Blue','Red','Game'][i]+' jumper'
const referenceParts={
 AF:'Air fountain',B11:'BRIC battery pack',CI73:'Computer interface',COM:'Compass',DL:'Disc launcher',DM:'Drawing motor',EC:'Copper electrode',EZ:'Zinc electrode',FM2:'FM radio',JA:'Audio jack',RB:'Rover body',RB2:'Code Journey rover',RX1:'Rover receiver',RX2:'Deluxe receiver',TX1:'Remote control',X2:'Roller',
 U8:'Motor controller',U9:'Recording and sound IC',U21:'PICAXE controller',U22:'Color organ',U26:'Keyboard',U27:'Voice changer',U28:'Echo',U29:'Arcade controller',U30:'Light tunnel',U31:'Snapino',U33:'Coding controller',U34:'Spy voice changer',U35:'Soccer scoring',U35S:'Draw sound module (U35)',PYQ:'Three-spring socket',PYU8:'Eight-pin IC socket'
}
const extraPins={S5:[[0,0],[2,0],[1,1]],S6:[[0,0],[2,0],[1,1]],S8:[[0,0],[2,0],[1,1]]}
for(const id of Object.keys(pots))extraPins[id]=[[0,0],[2,0],[1,-1]]
for(const id of Object.keys(logic))extraPins[id]=id==='U15'?[[0,0],[2,0],[0,1],[2,1]]:[[0,0],[2,0],[0,1],[1,1],[2,1]]
for(const id of ['U7','U23','U24','U32'])extraPins[id]=[[0,0],[2,0],[2,1],[0,1]]
function installParts(){
 for(const [id,name] of Object.entries(extraNames)){
  const group=sources[id]?'Power':switches.includes(id)?'Switches':leads[id]||['V1','V2','3DSNAP'].includes(id)?'Wires':
   /^D|^L/.test(id)?'Lights':/^M|^SP|^GM|Horn/.test(id)?'Motion & sound':pots[id]?'Resistors':/^C/.test(id)?'Capacitors':/^Q/.test(id)?'Semiconductors':'Modules'
  add(group,'#376ba1',[[id,name,1]])
 }
}
const controlValue=id=>['M5','M6','X1','RP','RV','CV','B6','PY1','U23','TX1',...soundIds,...optical,...Object.keys(pots)].includes(id)
function meterRange(p){
 const m5=p.id==='M5'
 if(p.value<33)return m5?['1 mA',.001,100]:['0.5 mA',.0005,200]
 if(p.value>66)return m5?['1 A',1,.1]:['50 mA',.05,2]
 return ['5 V',5,m5?5000:10000]
}
function extensionCircuit(p,branch,diode,dynamic,dt){
 const {id,value}=p
 if(id==='M5'||id==='M6')return branch(meterRange(p)[2])
 if((devices[id]&&id!=='B11')||['COM','TX1','X2','EZ','EC','CI73'].includes(id))return controllerBranch(p,branch,dynamic)
 if(sources[id]){
  const solar=optical.includes(id)
  const volts=solar?sources[id]*value/100:id==='B6'?[3,5,6,9][Math.min(3,Math.floor(value/25))]:sources[id]
  branch(solar?60:1,volts)
 }else if(lightColors[id]||twoColor.includes(id)){
  if(twoColor.includes(id)){
   const led=branch(1e9)
   dynamic.push(()=>{led.r=Math.abs(led.v)>1.9?120:1e9;led.e=led.r===120?Math.sign(led.v)*1.9:0})
  }
  else diode(id==='D5'||id==='D11'?1.9:id==='D14'?1.2:2.7,100)
 }else if(switches.includes(id)){
  if(extraPins[id])branch(.02,0,0,p.on?2:1)
  else if(p.on)branch(.02)
 }else if(pots[id]){
  branch(1+pots[id]*value/100,0,0,2)
  branch(1+pots[id]*(100-value)/100,0,2,1)
 }else if(id==='Q4'||id==='Q5')diode(.15,100*10**(6-value*.06))
 else if(id==='C7'||id==='C8')branch(dt*1e6/(id==='C7'?1:4700),p.charge||0)
 else if(motors.includes(id))branch(18,(p.speed||0)*2)
 else if(id==='PY1'){if(value<100)branch(10**(value*.06))}
 else if(logic[id]||/^U/.test(id)){
  const output=logic[id]?extraPins[id].length-1:2
  branch(10000)
  const out=branch(1e9,0,output,1)
  for(let i=2;i<extraPins[id].length;i++)if(i!==output)branch(1e6,0,i,1)
  dynamic.push(()=>{
   const v=p.volts(),supply=v[0]
   const high=logic[id]?logic[id][1](v[2]>supply/2,v[3]>supply/2):
    id==='U23'?Math.sin(performance.now()*(.002+value*.0004))>0:p.on
   p.active=supply>1.5&&high
   out.r=supply>1.5?120:1e9
   out.e=p.active?supply:0
  })
 }else if(id==='F1'){
  const fuse=branch(p.blown?1e10:.05)
  p.commit=()=>{if(Math.abs(fuse.i)>.5)p.blown=true}
 }else branch(({V1:.01,V2:.01,'3DSNAP':.01,SP2:32,SP3:32,Horn:80,M3:12,L4:18,T2:100000})[id])
}
function extensionArt(p){
 if(devices[p.id])return controllerArt(p)
 const {id,value}=p,live=running&&!fault
 const color=sources[id]?'#e9842b':switches.includes(id)||pots[id]?'#348037':logic[id]?'#bd2031':/^C/.test(id)?'#287e54':'#345685'
 const twoRows=extraPins[id]&&!pots[id]
 let b=rect(-14,-16,128,twoRows?82:32,color,12)+rect(-13,-15,126,twoRows?80:30,'url(#resin)',11)
 if(sources[id]){
  b+=rect(-12,-63,124,52,color,9)+rect(-8,-59,116,43,'#253447',7)
  if(optical.includes(id))for(let i=0;i<6;i++)b+=rect(-3+i*18,-55,16,35,'#386da1',1)
  b+=label(50,-34,extraNames[id],'white',9)+label(22,4,'+')+label(78,4,'−')+label(50,4,id)
 }else if(lightColors[id]||twoColor.includes(id)||id==='L4'){
  const c=twoColor.includes(id)?(p.i<0?'#ffe139':'#fe2521'):lightColors[id]||'#fff5ae'
  b+=label(24,4,id,'white',9)+label(78,4,id==='L4'?'4.5V':'LED','white',9)
  b+=circle(50,0,14,'#243545','#c3d6e8')
  if(live&&p.power>.0001)b+='<g class="'+(multicolor.includes(id)?'rainbow':id==='D11'?'blinking':'')+'">'+circle(50,0,23,c+'44')+circle(50,0,12,c)+'</g>'
  if(id!=='L4')b+=label(35,-7,'+')
 }else if(id==='M5'||id==='M6'){
  const [range,max]=meterRange(p)
  const fraction=live?((max===5?p.v:p.i)||0)/max:0
  const angle=(Math.max(0,Math.min(1,fraction))-.5)*1.6
  b+=rect(6,-72,88,60,'#253441',6)+rect(10,-68,80,40,'#fff9ec',4)
  b+=label(20,-49,'0','#242b3d',9)+label(71,-49,range,'#242b3d',9)
  b+=lineArt('M50 -30 L'+(50+35*Math.sin(angle))+' '+(-30-35*Math.cos(angle)),'#d32b28')
  b+=label(50,4,id+' · '+range,'white',10)+label(20,4,'+')
 }else if(motors.includes(id)){
  b+=label(23,4,id,'white',9)+label(79,4,'+')
  b+=circle(50,0,20,'#a9b5b8')+rotor(p,id==='M8')
 }else if(switches.includes(id)){
  b+=label(22,3,id)+rect(34,-10,48,20,'#174226')+rect(p.on?60:36,-8,20,16,'white')
  if(twoRows)b+=label(50,28,'CHANGEOVER','white',8)
 }else if(twoRows){
  const gate=logic[id]
  b+=label(50,5,id)+label(50,25,gate?gate[0]:extraNames[id],'white',10)
  b+=label(20,4,'+')+label(80,4,'−')+label(18,54,gate?'A':'IN')+label(78,54,'Q')
  if(extraPins[id].length===5)b+=label(50,36,'B','white',8)
  b+=circle(99,24,5,live&&p.active?'#82ff71':'#43282f')
 }else{
  b+=label(50,-2,id,'white',10)+label(50,10,extraNames[id].slice(0,16),'white',8)
  if(pots[id])b+=rect(35,-50,30,40,color)+rect(20,-25,60,8,'#21342d')+rect(20+value*.5,-28,10,14,'white')
  if(id==='M3'&&live&&Math.abs(p.i)>.01)b+=lineArt('M20 -15 Q50 -60 80 -15 M20 15 Q50 60 80 15','#3d9bea',2)
 }
 return b+pins(make(id,0,0)).map(([x,y])=>snap(50*x,50*y)).join('')
}
function extraStatus(p){
 if(['M5','M6'].includes(p.id))return meterRange(p)[0]+' range'
 if(controllerIds.includes(p.id))return 'Manual outputs · no firmware'
 if(p.id==='TX1')return p.on?['Reverse','Left','Right','Forward'][Math.min(3,Math.floor(p.value/25))]:'Remote off'
 if(manualInputs.includes(p.id))return p.on?'Simulated input on':'Tap to simulate input'
 if(p.id==='F1')return p.blown?'Blown · replace fuse':'Intact'
 if(p.id==='M3')return running&&Math.abs(p.i)>.01?'Magnet energized':'Magnet off'
 if(p.id==='PY1')return p.value===100?'Empty socket':Math.round(10**(p.value*.06))+' Ω insert'
 if(logic[p.id])return p.active?'Q high':'Q low'
 if(pots[p.id])return Math.round(pots[p.id]*p.value/100)+' Ω to wiper'
 if(switches.includes(p.id))return p.on?'Actuated':'Resting'
 return ''
}

// Terminal maps use snap pitches. Manual controls stand in for external stimuli.
const devices={
 U23:'+00 -01 CTL10 NC20 OUT21',
 U22:'+21 -02 R00 G10 B20 OUT01 FB12 IN22',
 U26:'+00 -40 OUT42 RES02 CAP12',
 U27:'+10 -13 SPD01 SP+00 SP-03 MIC+20 MIC-21 REC22 PLAY23',
 U28:'+10 -12 G+00 G-01 ADJ02 IN20 OUT22',
 U29:'+30 -32 IN00 CLK20 D201 D131 O110 O212 O302 O422',
 U30:'+00 -20 IN01',
 U31:'+00 -01 A002 D903 D1013 D1123',
 U33:'+00 -20 D101 D202 A12 D321 D422',
 U34:'+00 -20 MIC01 SP21 REC11',
 U35:'+00 -20 SENSOR01 RESET21',
 U35S:'+01 -02 A00 B10 SP11',
 U21:'+00 -30 IN01 IN02 O131 O232',
 U8:'+10 -13 LF00 LB01 RF02 RB03 L-20 L+21 R-22 R+23',
 U9:'+10 -13 REC00 TRG01 SP02 PLAY03 MOD20 EN21 TONE22 CONT23',
 RX1:'+10 -13 LBUT00 RBUT01 AUX02 LF20 LB21 RF22 RB23',
 RX2:'+10 -13 LBUT00 RBUT01 L+20 L-21 R+22 R-23',
 RB:'+30 -03 R-00 L-10 R+01 L+11 N120 N221',
 RB2:'+00 -20 L+01 L-02 R+21 R-22',
 DL:'+02 -03 EXT00 CONT01',
 FM2:'+00 -20 OUT21',
 B11:'+00 -20',JA:'L00 R20 COM11',PYQ:'100 220 311',
 PYU8:'100 210 320 430 531 621 711 801'
}
const controllerIds=['U21','U29','U31','U33']
const soundIds=['U26','U27','U28','U34','U35S','U9','FM2']
const manualInputs=['U7','U24','U32','U22','U26','U27','U28','U29','U34','U35','U35S','U9','FM2','TX1','JA','EC','EZ']
const receiverIds=['RX1','RX2']
const drives=['RB','RB2','DL']
const gatePins={}
for(const [id,spec] of Object.entries(devices)){
 const fields=spec.split(' ')
 extraPins[id]=fields.map(s=>[+s.at(-2),+s.at(-1)])
 gatePins[id]=fields.map(s=>s.slice(0,-2))
}
for(const id of Object.keys(logic))gatePins[id]=id==='U15'?['+','−','A','Q']:['+','−','A','B','Q']
for(const id of ['U7','U24','U32'])gatePins[id]=['+','−','OUT','IN']
for(const id of [...Object.keys(devices),'AF','DM','TX1','EC','EZ','X2','COM','CI73']){
 if(referenceParts[id])extraNames[id]=referenceParts[id]
}
Object.assign(sources,{B11:9,RB:9,RB2:4.5})
motors.push('DM','AF')
function controllerBranch(p,branch,dynamic){
 const {id,value}=p
 if(id==='COM'||id==='X2'||id==='TX1')return
 if(id==='EC'||id==='EZ'){branch(1000,p.on?(id==='EC'?.45:-.45):0);return}
 if(id==='CI73'){branch(1e6);return}
 const names=gatePins[id]
 if(id==='JA'){branch(100,p.on?.25:0,0,2);branch(100,p.on?.25:0,1,2);return}
 if(id==='PYQ'||id==='PYU8')return
 if(drives.includes(id)&&id!=='DL'){
  branch(1,sources[id]);branch(20,0,2,4);branch(20,0,3,5)
  return
 }
 const power=branch(3000)
 const out=[]
 for(let i=2;i<names.length;i++)out.push(branch(1e7,0,i,1))
 dynamic.push(()=>{
  const v=p.volts(),supply=v[0],powered=supply>1.5
  const get=key=>v[names.indexOf(key)]||0
  const phase=performance.now()/1000
  const tx=parts.find(t=>t.id==='TX1'&&t.on)
  const controls=outputNames(id)
  let active=powered&&(p.on||get('IN')>.5||get('PLAY')>.5||get('TRG')>.5)
  if(id==='U23')active=powered&&Math.sin(phase*(2+value*.4))>0
  if(id==='U30')active=powered
  if(receiverIds.includes(id))active=powered&&!!tx
  if(id==='U8')active=powered&&['LF','LB','RF','RB'].some(key=>get(key)>1)
  if(id==='DL')active=powered&&get('CONT')<.6
  if(id==='U35')active=powered&&(p.on||get('SENSOR')>.6)
  if(id==='U22')active=powered&&(p.on||Math.max(get('R'),get('G'),get('B'))>.5)
  let driving=false
  for(let i=0;i<out.length;i++){
   const pin=names[i+2],edge=out[i]
   let high=null
   if(controllerIds.includes(id)&&/^(D\d+|O\d+|A|CLK)$/.test(pin))high=!!(p.value&(1<<controls.indexOf(pin)))
   if(id==='U29'&&pin==='CLK')high=active&&Math.sin(phase*6)>0
   if(pin==='OUT'||pin==='SP'||pin==='SP+')high=active
   if(pin==='SP-')high=false
   if(id==='U8')high=get(['LF','LB','RF','RB'][i-4])>1&&i>=4
   if(id==='U8'&&i<4)high=null
   if(receiverIds.includes(id)){
    const command=tx?.value??50
    high=active&&((command<25&&['LB','RB','L-','R-'].includes(pin))||
     (command>=25&&command<50&&['LF','L+'].includes(pin))||
     (command>=50&&command<75&&['RF','R+'].includes(pin))||
     (command>=75&&['LF','RF','L+','R+'].includes(pin)))
   }
   const enabled=powered&&high!==null
   edge.r=enabled?(id==='U8'||receiverIds.includes(id)?3:100):1e7
   edge.e=enabled&&high?Math.min(id==='U31'?5:9,supply):0
   if(enabled&&high)driving=true
  }
  p.active=active||driving
  power.r=p.active?500:3000
 })
}
function controllerArt(p){
 const names=gatePins[p.id],points=extraPins[p.id]
 const w=Math.max(...points.map(a=>a[0]))*50,h=Math.max(...points.map(a=>a[1]))*50
 const color=p.id==='U33'?'#2086bc':p.id==='U29'?'#232932':/^RX|^U2/.test(p.id)?'#b82838':'#23785c'
 let b=rect(-14,-14,w+28,h+28,color,10)+rect(-12,-12,w+24,h+24,'url(#resin)',9)
 b+=label(w/2,h/2+4,p.id,'white',12)
 if(p.active&&running&&!fault)b+=circle(w/2+20,h/2,4,'#67ff94')
 points.forEach(([x,y],i)=>{
  b+=snap(x*50,y*50)+label(x*50,y*50+(y*50<h/2?19:-13),names[i],'white',8)
 })
 return b
}
function outputNames(id){
 return gatePins[id].filter(pin=>/^(D\d+|O\d+|A)$/.test(pin))
}
function outputButtons(p){
 outputNames(p.id).forEach((pin,index)=>{
  const button=document.createElement('button')
  button.textContent=pin+((p.value&(1<<index))?' high':' low')
  button.onclick=()=>{remember();p.value^=1<<index;refresh(true)}
  $('info').append(button)
 })
}
Object.assign(lightColors,{BRBlue:'#327bff',BRRed:'#ff3030',BRYellow:'#ffca22'})
Object.assign(extraNames,{BRBlue:'Blue LED brick',BRRed:'Red LED brick',BRYellow:'Yellow LED brick'})
