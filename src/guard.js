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
 let timer
 function clear(){
  clearTimeout(timer)
  try{sessionStorage.removeItem(key)}catch(e){}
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
  let previous=0
  try{previous=Number(sessionStorage.getItem(key))}catch(e){}
  if((previous&&Math.abs(Date.now()-previous)<120000)||!window.DecompressionStream||!window.WebGL2RenderingContext)return recover()
  window.markSceneBoot=function(){
   try{sessionStorage.setItem(key,String(Date.now()))}catch(e){}
   timer=setTimeout(clear,30000)
  }
  addEventListener('pagehide',clear)
  document.getElementById('city').addEventListener('webglcontextlost',recover,{once:true})
 }
})()
