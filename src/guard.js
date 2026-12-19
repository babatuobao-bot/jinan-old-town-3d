// Runs before the model downloads. A WebKit process kill cannot be caught
// in JavaScript. A new document in the same tab can recognise a failed boot.
;(function(){
 const search=()=>location.hash.indexOf('#?')===0?location.hash.slice(1):location.search
 const q=new URLSearchParams(search()),quality=q.get('quality')
 const phone=/iPhone|iPad|iPod|Android|Mobile/i.test(navigator.userAgent)||
   (/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1)
 const mobile=window.mobileViewer=quality==='mobile'||(quality!=='full'&&phone)
 const key='jinan-3d-boot',online=location.protocol!=='file:'
 const guide=(online?'':'https://babatuobao-bot.github.io/jinan-old-town-3d/dist/')+'guide.html'
 document.body.dataset.quality=mobile?'mobile':'full'
 const guideURL=()=>guide+search()
 document.getElementById('lightGuide').href=guideURL()
 document.getElementById('openGuide').onclick=()=>location.assign(guideURL())
 // A renderer restart may lose the entire tab session. Keep just one
 // short-lived boot record for the last URL on this site, with no place names.
 const path=location.pathname+search()
 let fingerprint=0
 for(let i=0;i<path.length;i++)fingerprint=(Math.imul(fingerprint,31)+path.charCodeAt(i))|0
 const backup=key+'-last'
 let timer,record,stamp
 function clear(){
  clearTimeout(timer);timer=undefined
  try{
   if(stamp&&history.state?.jinanBoot===stamp){
    const {jinanBoot,...state}=history.state
    history.replaceState(state,'')
   }
  }catch(e){}
  try{sessionStorage.removeItem(key)}catch(e){}
  try{
   if(record&&localStorage.getItem(backup)===record)localStorage.removeItem(backup)
  }catch(e){}
 }
 function recover(){
  if(window.stopScene)return
  clear()
  window.stopScene=true
  const query=new URLSearchParams(search())
  query.set('recovery','1')
  location.replace(guide+'?'+query)
 }
 window.recoverScene=recover
 if(quality==='guide'&&online)return recover()
 if(!mobile&&!phone)return
 if(online){
  const recent=t=>Math.abs(Date.now()-Number(t))<120000
  let session=false,disk=false,interrupted=false
  function writable(storage){
   storage.setItem(key+'-probe','1')
   storage.removeItem(key+'-probe')
   return true
  }
  try{
   interrupted=recent(sessionStorage.getItem(key))
   session=writable(sessionStorage)
  }catch(e){}
  try{
   const saved=localStorage.getItem(backup)
   if(saved){
    const [id,start]=saved.split('/')
    if(id===String(fingerprint)||!recent(start)){
     record=saved
     interrupted||=recent(start)
    }
   }
   disk=writable(localStorage)
  }catch(e){}
  try{interrupted||=recent(history.state?.jinanBoot)}catch(e){}
  // With neither store we cannot tell an automatic crash reload from a
  // normal visit. The guide still offers an explicit mobile 3D attempt.
  if(interrupted||(!session&&!disk&&quality!=='mobile'&&quality!=='full')||
     !window.DecompressionStream||!window.WebGL2RenderingContext)return recover()
  window.markSceneBoot=function(){
   clearTimeout(timer)
   const start=Date.now()
   if(!session&&!disk)try{
    stamp=start
    history.replaceState({...history.state,jinanBoot:stamp},'')
   }catch(e){}
   try{sessionStorage.setItem(key,String(start))}catch(e){}
   record=fingerprint+'/'+start+'/'+Math.random().toString(36).slice(2)
   try{localStorage.setItem(backup,record)}catch(e){}
   timer=setTimeout(clear,30000)
   if(stamp)window.clearBootHistory=clear
  }
  addEventListener('pagehide',clear)
  document.getElementById('city').addEventListener('webglcontextlost',recover,{once:true})
 }
})()
