const fs=require('node:fs')
const {createHash}=require('node:crypto')
module.exports=function hosted(html,{GA_MEASUREMENT_ID:ga='',GTM_CONTAINER_ID:gtm='',CLARITY_PROJECT_ID:clarity='',CLARITY_ADULT_AUDIENCE:adult=''}={}){
 if(adult!=='true')clarity=''
 if(gtm&&(!ga||!/^GTM-[A-Z0-9]{5,15}$/.test(gtm)))throw Error('Invalid GTM container or missing GA4 ID')
 if(!ga&&!clarity)return html
 if(ga&&!/^G-[A-Z0-9]{6,20}$/.test(ga))throw Error('Invalid GA_MEASUREMENT_ID')
 if(clarity&&!/^[a-z0-9]{5,24}$/.test(clarity))throw Error('Invalid CLARITY_PROJECT_ID')
 const script='('+analytics.toString().replace(/\r\n?/g,'\n')+')('+JSON.stringify({ga,gtm,clarity})+')'
 const hash=createHash('sha256').update(script).digest('base64')
 const scripts=["'sha256-"+hash+"'"],network=[]
 if(ga){
  scripts.push('https://www.googletagmanager.com')
  network.push('https://www.googletagmanager.com','https://*.google-analytics.com','https://*.analytics.google.com')
 }
 if(clarity){
  scripts.push('https://www.clarity.ms','https://scripts.clarity.ms')
  network.push('https://*.clarity.ms','https://c.bing.com')
 }
 return html.replace('script-src ','script-src '+scripts.join(' ')+' ')
  .replace("connect-src 'none'",'connect-src '+network.join(' ')+'; img-src '+network.join(' '))
  .replace('</html>',()=>'<script>'+script+'</script></html>')
}

function analytics({ga,gtm,clarity}){
 if(location.origin!=='https://skarutoom.github.io'||!location.pathname.startsWith('/SnapStudio/'))return
 const key='snapstudio.analytics.v1.'+ga+'.'+gtm+'.'+clarity
 const dialog=document.createElement('dialog')
 dialog.id='privacy'
 dialog.setAttribute('aria-labelledby','privacyHeading')
 dialog.style.cssText='max-width:min(94vw,440px);max-height:90dvh;overflow:auto;line-height:1.55'
 dialog.innerHTML='<h2 id="privacyHeading">Optional analytics</h2>'+
  '<p>SnapStudio works without tracking. Choose which services may use cookies and receive usage data from this browser.</p>'+
  (ga?'<p><label><input type="checkbox" name="ga"> <b>Google Analytics</b> measures visits and device information.</label> <a href="https://policies.google.com/privacy" target="_blank" rel="noreferrer">Google privacy</a></p>':'')+
  (clarity?'<p><label><input type="checkbox" name="clarity"> <b>Microsoft Clarity</b> records page interactions for heatmaps and session replay. Your circuit layout may be visible.</label> <a href="https://privacy.microsoft.com/privacystatement" target="_blank" rel="noreferrer">Microsoft privacy</a></p>':'')+
  '<p>Change your choice under Privacy in the footer. Turning tracking off reloads the page.</p>'+
  '<div class="row"><button id="declineTracking">Reject all</button><button id="saveTracking">Save choices</button></div>'
 document.body.append(dialog)
 dialog.addEventListener('keydown',e=>e.stopPropagation())
 const settings=document.createElement('button')
 settings.textContent='Privacy'
 settings.style.cssText='display:inline;font:inherit;padding:4px;color:#18549c;text-decoration:underline;border:none;background:none'
 document.querySelector('.copyright').append(' · ',settings)
 let saved
 try{saved=JSON.parse(localStorage.getItem(key))}catch{}
 const inputs=[...dialog.querySelectorAll('input')]
 const valid=saved&&inputs.every(i=>typeof saved[i.name]==='boolean')
 let chosen=valid?saved:{}
 function open(){
  for(const i of inputs)i.checked=chosen[i.name]===true
  dialog.showModal()
 }
 settings.onclick=open
 function load(url){
  const tag=document.createElement('script')
  tag.async=true
  tag.referrerPolicy='no-referrer'
  tag.src=url
  document.head.append(tag)
 }
 function start(){
  if(ga&&chosen.ga){
   window.dataLayer=window.dataLayer||[]
   window.gtag=function(){window.dataLayer.push(arguments)}
   window.gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'})
   const settings={allow_google_signals:false,allow_ad_personalization_signals:false,page_location:location.origin+location.pathname,page_referrer:'',cookie_domain:'none',cookie_path:'/SnapStudio/'}
   if(gtm){
    window.gtag('set',settings)
    window.dataLayer.push({'gtm.start':Date.now(),event:'gtm.js'})
    load('https://www.googletagmanager.com/gtm.js?id='+gtm)
   }else{
    window.gtag('js',new Date())
    window.gtag('config',ga,settings)
    load('https://www.googletagmanager.com/gtag/js?id='+ga)
   }
  }
  if(clarity&&chosen.clarity){
   document.body.setAttribute('data-clarity-mask','true')
   window.clarity=function(){(window.clarity.q=window.clarity.q||[]).push(arguments)}
   window.clarity('consentv2',{analytics_Storage:'granted',ad_Storage:'denied'})
   load('https://www.clarity.ms/tag/'+clarity)
  }
 }
 function save(accept){
  const next=Object.fromEntries(inputs.map(i=>[i.name,accept&&i.checked]))
  try{localStorage.setItem(key,JSON.stringify(next))}catch{
   try{localStorage.removeItem(key)}catch{}
  }
  dialog.close()
  if(chosen.ga&&!next.ga){
   window['ga-disable-'+ga]=true
   window.gtag('consent','update',{analytics_storage:'denied'})
   for(const name of ['_ga','_ga_'+ga.slice(2)])document.cookie=name+'=; Max-Age=0; Path=/SnapStudio/; Secure'
  }
  if(chosen.clarity&&!next.clarity)window.clarity('consentv2',{analytics_Storage:'denied',ad_Storage:'denied'})
  if(chosen.ga||chosen.clarity){
   if(inputs.some(i=>chosen[i.name]!==next[i.name]))location.reload()
   return
  }
  chosen=next
  start()
 }
 dialog.querySelector('#declineTracking').onclick=()=>save(false)
 dialog.querySelector('#saveTracking').onclick=()=>save(true)
 if(valid)start()
 else if(!navigator.globalPrivacyControl)open()
}
