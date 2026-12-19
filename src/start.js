// Online bootstrap. Start downloading the model in parallel with the JS bundle.
// Byte progress covers the required scene files, separate from GPU preparation.
const $=id=>document.getElementById(id)
window.loadFailure=()=>{
 $('loadText').textContent='场景下载中断，请检查网络后重试'
 $('retry').hidden=false
}
if(window.stopScene){
 // The independent guide has already been requested.
}else if(location.protocol==='file:'){
 location.replace('offline.html'+location.search+location.hash)
}else{
 const files=JSON.parse($('files').textContent)
 $('files').remove()
 const total=Object.values(files.core).reduce((n,f)=>n+f.size,0)
 const progress=$('loadProgress')
 let received=0
 function report(n){
  received+=n
  progress.value=received/total
  if($('retry').hidden)$('loadText').textContent='下载场景数据　'+Math.floor(100*progress.value)+'%'
 }
 report(0)
 async function resource([id,{path,size}]){
  const response=await fetch(path)
  if(!response.ok)throw Error(path+' '+response.status)
  const data=new Uint8Array(size)
  const reader=response.body.getReader()
  let i=0
  for(;;){
   const {done,value}=await reader.read()
   if(done)break
   data.set(value,i);i+=value.length
   report(value.length)
  }
  if(i!==size)throw Error(path+' incomplete')
  if(id==='scene')window.markSceneBoot?.()
  if(id==='hill'||id==='scene'){
   const body=new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))
   return [id==='scene'?'city':id,id==='hill'?new Int16Array(await new Response(body).arrayBuffer()):await new Response(body).json()]
  }
  const image=new Image(),url=URL.createObjectURL(new Blob([data],{type:response.headers.get('content-type')||''}))
  try{image.src=url;await image.decode();return [id,image]}
  finally{URL.revokeObjectURL(url)}
 }
 window.sceneAssets=Promise.all(Object.entries(files.core).map(resource))
  .then(rows=>({files,...Object.fromEntries(rows)}))
  .catch(error=>{console.error(error);window.loadFailure();return null})
}
