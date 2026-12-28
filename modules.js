// Terminal order is independent of drawing order. Coordinates use snap pitches.
const portNames={
 U1:['+','−','OUT','HLD','TRG'],U2:['IN2','−','OUT','IN1','IN3'],
 U3:['+','−','OUT','IN1','IN2'],U4:['+','−','OUT','IN','FIL'],
 U5:['IN','−','OUT','IN'],FM:['+','−','OUT'],
 U6:['+','−','OUT','PLAY','RC','M+','M−'],T1:['A','A','B','B','CT'],
 S3:['Coil','Coil','COM','NO','NC','COM']
}
const coords={
 U1:[[1,0],[0,1],[2,1],[2,0],[0,0]],
 U3:[[0,0],[1,1],[2,0],[0,1],[2,1]],
 U4:[[2,1],[0,0],[0,1],[1,0],[2,0]],
 U5:[[1,0],[0,0],[1,1],[2,0]],FM:[[2,0],[0,0],[1,0]],
 U6:[[2,0],[1,2],[2,1],[0,2],[2,2],[0,0],[0,1]],
 T1:[[0,0],[2,0],[0,1],[2,1],[1,1]],
 S3:[[0,0],[0,2],[2,0],[2,2],[2,1],[1,0]]
}
coords.U2=[[1,0],[0,1],[2,1],[0,0],[2,0]]
function moduleArt(p){
 const id=p.id, color=({U1:'#72add6',U2:'#df2734',U3:'#76b83d',U4:'#ffde31',U5:'#ce2031',U6:'#c9dfef',FM:'#e3ebef',T1:'#a2d579',S3:'#99cf6c'})[id]
 const ink=['U4','U6','FM','T1','S3'].includes(id)?'#203545':'#fff'
 const y=id=='FM'?-65:-15,h=['S3','U6'].includes(id)?130:80
 const shape=id=='U5'?'M0 -15 H100 Q122 -15 111 10 L62 61 Q50 72 38 61 L-11 10 Q-22 -15 0 -15Z':
 'M0 '+y+'h100q15 0 15 15v'+(h-30)+'q0 15-15 15H0q-15 0-15-15v-'+(h-30)+'q0-15 15-15Z'
 const face=(fill,stroke,dy=0)=>'<path d="'+shape+'" transform="translate(0 '+dy+')" fill="'+fill+'" stroke="'+stroke+'" stroke-width="1.5"/>'
 let b=face('#30435b88','#26394c88',3)+face(color,'#ffffffaa')+face('url(#resin)','#0002')
 const text=(x,y,t,size=9,c=ink)=>label(x,y,t,c,size)
 const trace=(d,w=2,c=ink)=>'<path fill="none" stroke="'+c+'" stroke-linecap="round" stroke-linejoin="round" stroke-width="'+w+'" d="'+d+'"/>'
 if(id=='T1'){
  b+=trace('M0 0 H15 q7 23 14 0 q7 23 14 0 q7 23 14 0 q7 23 14 0 q7 23 14 0 H100 M0 50 H13 q6 -21 12 0 q6 -21 12 0 q6 -21 12 0 M51 50 q6 -21 12 0 q6 -21 12 0 q6 -21 12 0 H100',2.5,'#34702d')
  b+=trace('M15 22H34 M66 22H85 M15 28H34 M66 28H85',1.8)+text(50,30,'T1',16)
 }else if(id=='S3'){
  b+=trace('M0 0H16V100H0 M50 0H100 M50 0V64H66 M100 50H77 M100 100H77',2,'#357631')
  b+=rect(-6,23,26,54,'#2c652b',4)+rect(-3,26,20,48,'#d9efbc',2)
  for(let n=0;n<9;n++)b+=rect(-3,28+5*n,20,2,'#628b44')
  b+=trace('M66 64L77 '+(p.closed?97:47),4,'#31472d')+circle(66,64,3,'url(#metal)')+text(76,29,'S3',15)+text(52,84,'RELAY',9)
 }else if(id=='FM'){
  b+=text(26,-29,'FM',24,'#c63035')+text(26,-18,'RADIO',8)
  for(const [x,k] of [[61,'R'],[91,'T']])b+='<g data-fm="'+k+'" style="cursor:pointer">'+rect(x-13,-58,26,40,'#ffffff45',7)+text(x,-46,k,11,'#cc252d')+circle(x,-32,9,'url(#metal)')+circle(x,-32,6,'#172431')+circle(x-1,-34,3,'#465467')+'</g>'
 }else{
  const names={U1:'MUSIC IC',U2:'ALARM IC',U3:'SPACE WAR IC',U4:'POWER AMPLIFIER',U5:'HIGH FREQ. IC',U6:'RECORDING IC'}
  const cy=id=='U6'?53:id=='U5'?23:27
  b+=text(50,cy,id,id=='U6'?29:id=='U5'?16:21,id=='U6'||id=='U4'?'#d22731':ink)
  b+=text(50,cy+(id=='U5'?10:13),names[id],id=='U5'?6.5:id=='U4'?8:9)
  if(p.active&&running&&!fault)b+=circle(77,cy-6,3,'#fdf99c','#9e9a43')
 }
 portNames[id].forEach((name,i)=>{
  const [u,v]=coords[id][i],x=u*50,y=v*50
  const dx=u==0?22:u==2?-22:0
  b+='<g><title>'+name+'</title>'+snap(x,y)+'</g>'
  if(u!=1||(id=='FM'||id=='U6'))b+=text(x+dx,y+(u==1?(y?-12:id=='FM'?-13:0):3),name,7.5)
 })
 return b
}
function cableControl(x,y){
 const length=Math.hypot(x,y)||1, bend=Math.min(75,16+length*.16)
 return [x*.5+y/length*bend,y*.5-x/length*bend]
}
function cable(id,x,y){
 const path='M0 0 Q'+cableControl(x,y).join(' ')+' '+x+' '+y
 const stroke=(color,width,offset)=>'<path d="'+path+'" stroke="'+color+'" stroke-width="'+width+'" transform="translate(0 '+offset+')" fill="none" stroke-linecap="round"/>'
 let b=stroke('#0003',8,3)+stroke(id=='JR'?'#921424':'#0a111b',7,0)+stroke(leads[id]||(id=='JR'?'#ef3341':'#263341'),5.5,-.4)+stroke('#ffffff50',1.4,-1.7)
 for(const [a,c] of [[0,0],[x,y]])b+=circle(a,c,14,id=='JR'?'#d92838':'#1f2937','#0005')+snap(a,c)
 return b
}

// Project layouts transcribed in grid coordinates. Each item is ID, column, row, rotation.
const builds={
 11:'B1 321,W3 121,M1 322,S1 140',
 12:'B1 321,L1 121,M1 322,S1 140',
 75:'B1 421,U1 020,W5 000,W3 101,W2 301,W2 230,W2 031,W5 040,WC 001,D1 311,S1 401',
 1:'B1 321,W3 121,L1 120,S1 140',
 2:'B1 321,W3 121,M1 120,S1 140',
 5:'B1 321,L1 121,M1 120,S1 140',
 7:'B1 421,W2 211,W2 411,W2 241,W2 441,R1 221,D1 250,S1 210',
 8:'B1 421,W2 211,W2 411,W2 241,W2 441,R1 221,D1 452,S1 210',
 102:'B1 201,B1 231,W2 221,W2 021,R1 001,D1 031,D2 050,S1 000',
 109:'B1 601,B1 631,W2 621,W5 000,W3 400,W2 021,W3 331,W6 050,W2 550,W2 421,R5 201,R3 031,X1 001,C4 020,Q2 311,Q1 401,L2 431',
 328:'B1 501,B1 531,W2 521,W4 000,W2 001,W2 341,W3 350,L2 301,Q3 321,R2 030,S2 011,S1 300',
 341:'B1 223,B1 253,W2 221,W4 200,W2 421,W2 610,W3 711,W2 621,W3 250,W2 650,S3 400,R1 450,D1 653,D2 753,S1 431',
 329:'B1 521,D7 110,W2 201,W2 200,R1 300,S1 501,W5 011,W2 020,W2 030,W2 040,W5 150,W2 050,W2 541',
 17:'B1 421,U2 020,W5 000,SP 311,S1 401,W2 301,W3 101,W2 230,W2 031,W5 040',
 19:'B1 321,U3 020,W5 000,W3 001,W3 301,SP 201,W3 131,W4 050,W2 341,S1 031,S2 231',
 74:'B1 421,U1 020,W5 000,W3 101,W2 301,W2 230,W2 031,W5 040,RP 201,D1 311,S1 401',
 242:'B1 911,B1 952,W3 931,W7 050,W2 650,W3 631,W2 601,W3 400,W2 200,W4 001,W3 301,W2 321,W2 241,W2 530,R5 000,R4 300,A1 020,CV 030,C1 031,C2 331,C3 310,U5 243,U4 633,RV 511,SP 731,S1 710',
 307:'B1 811,B1 852,W2 100,W7 200,W2 801,W2 601,W2 110,W4 121,W3 231,W5 150,W3 450,W3 431,W3 531,R3 211,C3 210,FM 123,U4 533,RV 411,SP 631,S1 831',
 308:'B1 601,B1 631,W2 621,W2 651,W2 500,W3 301,W2 000,W2 001,W3 101,W2 030,W3 241,W6 160,W2 330,X1 011,D3 502,Q2 521,L2 541,U6 120,SP 501,S1 341,S2 141',
 312:'B1 701,B1 731,W2 721,W2 751,W2 600,W3 601,W2 401,W2 310,W2 311,W2 000,W2 001,W3 101,W2 030,W3 241,W3 541,W7 160,X1 011,D3 602,D1 330,U4 543,U6 120,SP 641,S1 341,S2 141',
 343:'B1 233,B1 253,W2 210,W2 251,W2 260,W2 510,W3 631,W2 550,W2 340,W2 731,W6 911,T1 633,S3 340,R2 741,D1 760,M2 710,S1 310'
}
function manual(number){
 if(number>=344&&number<=346){
  const a=manual(343)
  if(number==344)Object.assign(a.find(p=>p.id=='W2'&&p.x==7),{id:'JR',r:0,y:2,end:[7,4]})
  if(number==345)a.find(p=>p.id=='D1').id='D3'
  if(number==346)a.find(p=>p.id=='R2').id='R3'
  return a
 }
 return (builds[number]||projects[number][2]).split(',').map(item=>{
  const [id,pos]=item.split(' '),p=make(id,+pos[0],+pos[1],pos.length===4?0:+pos[2])
  if(pos.length===4)p.end=[+pos[2],+pos[3]]
  if(id=='S1'&&![19,308,309,310,311,312,313,314,315,384,385,428,429,430,453,454,506].includes(number))p.on=true
  if(id=='RP')p.value=0
  if(id=='M1')p.fan=true
  return p
 })
}
const manualIds=[19,74,242,307,312,343,308,344,345,346,329,1,2,5,7,8,102,109,328,341,75,11,12]
let ctx,tone,volume,stream,source,processor,playback
function unlock(){
 if(!window.AudioContext)return
 if(!ctx){
 ctx=new AudioContext();tone=ctx.createOscillator();volume=ctx.createGain();volume.gain.value=0
 tone.connect(volume).connect(ctx.destination);tone.start()
 }
 if(ctx.state=='suspended')ctx.resume()
}
document.addEventListener('pointerdown',unlock,{capture:true})
function closeMic(){
 stream?.getTracks().forEach(t=>t.stop());stream=null
 source?.disconnect();processor?.disconnect();processor=source=null
}
async function toggleMic(){
 if(stream){closeMic();refresh();return}
 try{
  unlock()
  stream=await navigator.mediaDevices.getUserMedia({audio:true})
  source=ctx.createMediaStreamSource(stream)
  processor=ctx.createScriptProcessor(2048,1,1)
  processor.onaudioprocess=e=>{
   const rec=parts.find(p=>p.id=='U6'&&p.recording&&p.micConnected)
   if(!rec||!running||rec.samples>=5*ctx.sampleRate)return
   const chunk=e.inputBuffer.getChannelData(0).slice(0,5*ctx.sampleRate-rec.samples)
   rec.chunks.push(chunk);rec.samples+=chunk.length
  }
  source.connect(processor);processor.connect(ctx.destination)
  refresh()
 }catch{closeMic();alert('Microphone access unavailable. X1 will use its simulated input.')}
}
window.addEventListener('pagehide',closeMic)
function fmButton(p,k){
 if(!p?.powered)return
 const stations=[88,89.3,93.7,99.5,104.1,107.5,108]
 p.station=k=='R'?88:stations.find(f=>f>(p.station||88))||108
 p.locked=p.station>88&&p.station<108
 refresh()
}
function moduleInfo(p){
 if(!p)return ''
 if(extraNames[p.id])return extraStatus(p)
 if(p.id=='FM')return !p.powered?'No power':(p.station||88).toFixed(1)+' MHz · '+(p.locked?'Simulated station':p.station==108?'Press R':'Press T')
 if(p.id=='U6')return p.recording?'Recording '+Math.min(5,(performance.now()-p.start)/1000).toFixed(1)+' s · '+(!p.micConnected?'X1 disconnected':stream?'Microphone':'Simulated X1'):p.playing?'Playback '+(p.song+1):p.duration?'Stored '+(p.duration/1000).toFixed(1)+' s':'Ready'
 if(p.id=='T1')return 'Secondary '+Math.abs(p.secondary||0).toFixed(2)+' V'
 if(p.id=='U3')return 'Effect '+((p.mode??0)+1)
 if(p.id=='U2')return ['Siren','Engine','Ambulance','Machine gun','Laser'][p.mode||0]
 if(p.id=='M1'&&p.flight)return 'Fan released'
 if(p.id=='RP')return (10**(5-p.value/20)).toFixed(1)+' kΩ'
 if(p.id=='X1')return (1+.09*p.value).toFixed(1)+' kΩ'
 if(p.id=='RV')return (p.value/2).toFixed(1)+' kΩ to wiper'
 if(p.id=='CV'&&!parts.some(q=>q.id=='U5'))return (40+1.8*p.value).toFixed(1)+' pF'
 if(p.id=='CV'&&parts.some(q=>q.id=='U5'))return amFrequency(p)+' kHz'
 return ''
}
const amFrequency=p=>Math.round(1710/Math.sqrt(1+.094*p.value))
function audioUpdate(){
 if(!ctx)return
 const sp=parts.find(p=>p.signal&&p.level>.0001)
 const d=parts.find(p=>p.id==sp?.signal)
 const t=performance.now()/1000
 let gain=running&&!fault&&d?Math.min(.055,sp.level*.12):0
 let hz=500,mode=d?.mode||0
 if(soundIds.includes(d?.id))hz=170+8*d.value
 if(d?.id==='U32')hz=400+80*(Math.floor(t*4)%4)
 if(d?.id=='U2')hz=[570+200*Math.sin(t*7),400+150*Math.sin(t*2),Math.floor(t*4)%2?650:920,150+800*((t*12)%1),1400-1200*((t*3)%1)][mode]
 if(d?.id=='U3')hz=180+mode*60+((t*(2+mode))%1)*850
 if(d?.id=='FM'||d?.id=='U5')hz=170+((d.station||0)*13)%500+60*Math.sin(t*4)
 if(d?.id=='U1'||d?.id=='U6'){
  const elapsed=performance.now()-(d.playStart||0)
  if(d.beep>performance.now())hz=1000
  else if(d.playing&&elapsed<d.duration){
   hz=d.inputHz
   if(d.samples){
    gain=0
    if(playback?.key!=d.playStart){
     playback?.stop()
     const buf=ctx.createBuffer(1,d.samples,ctx.sampleRate)
     let offset=0
     for(const a of d.chunks){buf.copyToChannel(a,0,offset);offset+=a.length}
     playback=ctx.createBufferSource();playback.key=d.playStart;playback.buffer=buf
     const g=ctx.createGain();g.gain.value=Math.min(1,sp.level*4)
     playback.connect(g).connect(ctx.destination);playback.start(0,Math.min(elapsed/1000,buf.duration))
    }
   }else if(!d.hasInput)gain=0
  }else hz=330+55*((Math.floor(t*5)*(1+(d.song||0)))%7)
 }
 if(playback&&(!running||fault||!d?.playing||d.playStart!=playback.key)){playback.stop();playback=null}
 tone.frequency.setTargetAtTime(hz,ctx.currentTime,.01)
 volume.gain.setTargetAtTime(gain,ctx.currentTime,.01)
}

// A coupled, center-tapped winding. Invert R + L/dt as a diagonal matrix
// plus a shared magnetizing term. Each half winding has its own copper loss.
function transformer(p,branch,dt){
 const coils=[branch(1),branch(1,0,2,4),branch(1,0,4,3)]
 const turns=[1,1.5,1.5],g=[1/12,1/19,1/19],L=2
 const den=dt/L+turns.reduce((s,n,i)=>s+n*n*g[i],0)
 const prev=p.flux||0
 for(let i=0;i<3;i++){
  const c=coils[i]
  c.cross=coils.map((d,j)=>({d,y:(i===j?g[i]:0)-g[i]*turns[i]*turns[j]*g[j]/den}))
  c.bias=g[i]*turns[i]*prev/den
 }
 p.commit=()=>{
  p.flux=coils.reduce((s,c,i)=>s+c.i*turns[i],0)
  p.secondary=coils[1].v+coils[2].v
 }
}
function recordLogic(p,now,rc,play){
 if(!p.powered){p.recording=p.playing=p.lastPlay=p.lastRC=false;p.beep=0;return}
 if(rc&&!p.lastRC){
  p.playing=false;p.recording=true;p.start=now;p.beep=now+120
  p.samples=0;p.chunks=[];p.duration=0;p.hasInput=p.micConnected
  p.inputHz=200+6*(parts.find(q=>q.id=='X1')?.value||0)
 }
 if(p.recording&&(!rc||now-p.start>=5000)){
  p.recording=false;p.duration=Math.max(1,Math.min(5000,now-p.start));p.beep=now+120
 }
 if(!rc&&play&&!p.lastPlay){
  p.playing=!p.playing
  if(p.playing){p.playStart=now;p.song=((p.song??-1)+1)%3;p.beep=0}
 }
 if(p.playing&&now-p.playStart>=(p.duration||0)+4200)p.playing=false
 p.lastRC=rc;p.lastPlay=play
}
function moduleBranches(p,branch,dynamic,dt){
 const id=p.id
 if(id=='T1')return transformer(p,branch,dt)
 if(id=='S3'){
  const coil=branch(75)
  branch(.01,0,5,2)
  branch(p.closed?.05:1e10,0,2,3);branch(p.closed?1e10:.05,0,2,4)
  p.commit=()=>{p.closed=Math.abs(coil.v)>(p.closed?1.2:2.2)}
  return
 }
 if(id=='U5'){
  branch(2e5);branch(.02,0,0,3);branch(1e5,0,2,1)
  return
 }
 const supply=branch(3000),sink=['U1','U2','U3'].includes(id)
 const out=branch(1e10,0,2,1)
 if(id=='U4'){
  branch(50000,0,3,1);branch(150,0,0,4)
 }else if(id=='U6'){
  branch(1e5,0,3,0);branch(1e5,0,4,0);branch(2200,1.2,5,6)
 }else if(sink){
  branch(50000,0,3,id=='U3'?0:1);branch(50000,0,4,id=='U3'?0:1)
 }
 dynamic.push(()=>{
  const v=p.volts(),now=performance.now()
  const powered=id=='U2'?Math.max(v[0],v[3],v[4])>1.45:v[0]>1.45
  let active=powered
  if(id=='U1')active=powered&&(!p.wasOn||v[3]>1||v[4]>1||now<p.until)
  if(id=='U3')active=powered&&(now<p.until||(!p.low&&(v[3]<.65||v[4]<.65)))
  if(id=='FM')active=powered&&p.locked
  if(id=='U6')active=powered&&(p.playing||p.beep>now)
  if(id=='U4')active=false
  p.active=!!active
  out.r=active?(sink?32:100):1e10
  out.e=active&&!sink&&id=='U6'?Math.min(v[0]*.7,3):0
 })
 p.commit=()=>{
  const v=p.volts(),now=performance.now()
  p.powered=id=='U2'?Math.max(v[0],v[3],v[4])>1.45:v[0]>1.45
  if(id=='U1'&&p.powered&&(!p.wasOn||v[3]>1||v[4]>1))p.until=now+3500
  if(id=='U2')p.mode=v[0]<1?4:v[3]>1&&v[4]>1?3:v[3]>1?1:v[4]>1?2:0
  if(id=='U3'){
   const low=p.powered&&((v[3]<.65?1:0)+(v[4]<.65?2:0))
   if(low&&low!=p.low){p.mode=((p.mode??-1)+1)%8;p.until=now+1750}
   p.low=low
  }
  if(id=='FM'&&!p.powered){p.locked=false;p.station=88}
  if(id=='U6'){
   recordLogic(p,now,v[4]<.7,v[3]<.7)
   p.active=p.powered&&(p.playing||p.beep>now)
  }
  p.wasOn=p.powered
 }
}
// Solve a separate small-signal equivalent at a representative audio frequency.
// Independent batteries are AC grounds. Only a differential speaker voltage is audible.
function audioNetwork(edges,n,V){
 const amp=parts.find(p=>p.id=='U4'),hf=parts.find(p=>p.id=='U5')
 const links=Array.from({length:n},(_,i)=>i)
 function root(a){while(a!==links[a])a=links[a];return a}
 for(const e of edges)if(e.r<.5)links[root(e.a)]=root(e.b)
 const same=(a,b)=>a!==undefined&&b!==undefined&&root(a)==root(b)
 const find=id=>parts.find(p=>p.id==id)
 if(hf){
  const ant=find('A1'),cv=find('CV'),[a,g,o]=hf.ports
  const tank=ant&&cv&&ant.ports.some(t=>same(t,a))&&ant.ports.every(t=>cv.ports.some(c=>same(t,c)))
  hf.station=cv?amFrequency(cv):0
  hf.powered=V[o]-V[g]>.8
  hf.active=!!(tank&&hf.powered&&[560,730,960,1100,1440,1600].some(f=>Math.abs(hf.station-f)<22))
 }
 if(amp)amp.active=false
 for(const d of parts.filter(p=>p.active&&(/^(U[12356]|FM)$/.test(p.id)||soundIds.includes(p.id)||p.id==='U32'))){
  const s=d.ports
  const names=gatePins[d.id]
  const output=names?names.findIndex(name=>['OUT','SP','SP+'].includes(name)):2
  if(output<0)continue
  const ground=names?.includes('SP-')?names.indexOf('SP-'):1
  let drive=d.id=='FM'?.09:d.id=='U5'?.12:1
  const A=Array.from({length:n},(_,i)=>{let r=new Float64Array(n+1);r[i]=1e-8;return r})
  function stamp(a,b,r,e=0){
   let g=1/r
   A[a][a]+=g;A[b][b]+=g;A[a][b]-=g;A[b][a]-=g;A[a][n]+=e*g;A[b][n]-=e*g
  }
  for(const e of edges){
   if(e.p===d&&e.a===s[output])continue
   let r=e.r
   if(/^C[1-5]/.test(e.p.id))r=159/caps[+e.p.id[1]-1]
   if(e.p.id=='WC')r=8000
   if(e.p.id=='D1'&&e.v>1)r=45
   if(e.p.id=='Q2'&&e.main&&e.gm){
    const base=e.p.ports[2]
    A[e.a][base]+=e.gm;A[e.a][e.b]-=e.gm
    A[e.b][base]-=e.gm;A[e.b][e.b]+=e.gm
   }
   if(e.cross){
    for(const {d,y} of e.cross){
     A[e.a][d.a]+=y;A[e.b][d.a]-=y;A[e.a][d.b]-=y;A[e.b][d.b]+=y
    }
    continue
   }
   stamp(e.a,e.b,r)
  }
  stamp(s[output],s[ground],d.id=='U5'?500:32,drive)
  if(amp?.powered){
   const [plus,neg,out,input]=amp.ports
   stamp(out,neg,3)
   const gain=20/3
   A[out][input]-=gain;A[out][neg]+=gain;A[neg][input]+=gain;A[neg][neg]-=gain
  }
  const ac=new Float64Array(n)
  linear(A,ac)
  if(amp?.powered&&Math.abs(ac[amp.ports[3]]-ac[amp.ports[1]])>.0002)amp.active=true
  for(const sp of parts.filter(p=>['SP','SP2','SP3','Horn','WC'].includes(p.id))){
   let level=Math.abs(ac[sp.ports[0]]-ac[sp.ports[1]])
   if(level>.0001&&level>(sp.level||0)){sp.signal=d.id;sp.level=level}
  }
 }
}








