import {footprints} from './visibility.js'
import {buildGuide} from './guide.js'
import {bakePassage} from './passage.js'
import {parkViews} from '../src/park-routes.js'
import {build} from 'esbuild'
import * as fs from 'node:fs'
import {gzipSync} from 'node:zlib'
import {createHash} from 'node:crypto'
import sharp from 'sharp'
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js'
import {DataUtils} from 'three'

const read=path=>fs.readFileSync(path,'utf8')
const json=path=>JSON.parse(read(path))
const bytes=path=>fs.readFileSync('data/'+path)
const zip=path=>gzipSync(bytes(path),{level:9})
const origin='https://babatuobao-bot.github.io/jinan-old-town-3d/dist/'
const preview=process.argv.includes('--preview')
const folder='dist/assets/'
const written=new Set()
fs.mkdirSync(folder,{recursive:true})
function asset(name,ext,data){
 const tag=createHash('sha256').update(data).digest('hex').slice(0,16)
 const path='assets/'+name+'-'+tag+'.'+ext
 written.add(path)
 if(!fs.existsSync('dist/'+path)||!fs.readFileSync('dist/'+path).equals(data))fs.writeFileSync('dist/'+path,data)
 return path
}
function inline(data,type){return 'data:'+type+';base64,'+data.toString('base64')}
async function bundle(entry){
 const js=await build({entryPoints:[entry],bundle:true,format:'iife',write:false,target:'es2022',minify:true,legalComments:'inline'})
 return js.outputFiles[0].text.replaceAll('</script','<\\/script')
}
const template=read('src/index.html').replace('/*guard*/',()=>read('src/guard.js')).replace('/*style*/',()=>['style','walk','explore','start'].map(id=>read('src/'+id+'.css')).join('\n'))
const seal=template.match(/<svg class="seal".*?<\/svg>/s)[0].replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" color="#fff4d9" ')
const icon=width=>sharp(Buffer.from(seal),{density:384}).resize(width,width).png().toBuffer()
const small=await icon(64),large=await icon(180)
const js=await bundle('src/main.js')
const sources=json('data/materials/credits.json')
const city=json('data/scene.json')
const common={
 footprints:footprints(city),walkBounds:bakePassage(city),
 outline:json('data/old-town.geojson'),
 licenses:['three','lucide'].map(id=>id+'\n'+read('node_modules/'+id+'/LICENSE')).join('\n'),
 publicURL:origin,version:json('package.json').version
}
const thumbs=Array.from({length:36+parkViews.length},(_,i)=>{
 const path='thumb'+i+'.jpg'
 return bytes(preview&&!fs.existsSync('data/'+path)?'thumb0.jpg':path)
})
const embeds=(files,thumb,code,icons,cover)=>{
 const html=template.replace('/*files*/',()=>JSON.stringify(files).replaceAll('<','\\u003c'))
  .replace('<script>/*code*/</script>',()=>code)
  .replace(/src="@thumb(\d+)"/g,(_,id)=>thumb(Number(id)))
  .replace('@icon',icons[0]).replace('@apple',icons[1]).replace('@preview',origin+cover)
 return Buffer.from(html)
}
function gallery(source){
 const photos=json('data/photos/credits.json')
 for(const [id,item] of Object.entries(photos))item.source=source('photo-'+id,bytes('photos/'+id+'.jpg'))
 const furongRefs=json('data/furong-ref/credits.json').map((item,i)=>({...item,source:source('front-'+i,bytes('furong-ref/'+item.file))}))
 return {photos,furongRefs}
}
const offlineThumb=img=>img.toString('base64')
function offline(cover){
 const files={...common,...gallery((name,img)=>offlineThumb(img)),
  sky:offlineThumb(bytes('sky.hdr')),hill:offlineThumb(bytes('horizon.bin')),rgb:offlineThumb(bytes('imagery-rgb.png')),scene:offlineThumb(zip('scene.json')),
  parkThumbs:thumbs.slice(36).map(offlineThumb),
  materials:{size:sources.resolution,layers:sources.specs.map(({role,metres})=>({
   role,metres,base:offlineThumb(bytes('materials/'+role+'-base.webp')),surface:offlineThumb(bytes('materials/'+role+'-surface.webp'))
  }))}
 }
 const doc=embeds(files,i=>'src="'+inline(thumbs[i],'image/jpeg')+'"','<script>'+js+'</script>',
    [small,large].map(d=>inline(d,'image/png')),cover)
 fs.writeFileSync('dist/offline.html',doc)
 console.log('Standalone offline viewer:',doc.length,'bytes')
}
// The sky shader uses only the upper hemisphere. Bake the original exposure
// into linear RGB before encoding. Directional and ambient lights are analytic.
async function sky(){
 const bytesHDR=bytes('sky.hdr')
 const {width,height,data}=new HDRLoader().parse(bytesHDR.buffer.slice(bytesHDR.byteOffset,bytesHDR.byteOffset+bytesHDR.byteLength))
 const rgb=Buffer.alloc(width*height/2*3)
 for(let i=0,j=0;i<rgb.length;i++){
  rgb[i]=Math.round(255*(1-Math.exp(-DataUtils.fromHalfFloat(data[j++])*1.25)))
  if(i%3===2)j++
 }
 return sharp(rgb,{raw:{width,height:height/2,channels:3}}).webp({quality:93}).toBuffer()
}
async function online(cover){
 const files={...common,...gallery((id,img)=>asset(id,'jpg',img)),core:{}}
 const core=(name,data,ext='bin')=>{files.core[name]={path:asset(name,ext,data),size:data.length}}
 core('scene',zip('scene.json'))
 core('hill',zip('horizon.bin'))
 core('rgb',bytes('imagery-rgb.png'),'png')
 core('sky',await sky(),'webp')
 // Only a small crop of the gate is sampled for the beam atlas.
 core('gate',await sharp(bytes('photos/furong.jpg')).extract({left:320,top:640,width:600,height:200}).webp({quality:92}).toBuffer(),'webp')
 const layers=sources.specs.map(({role,metres})=>({role,metres}))
 const compact=layers.map(item=>({...item}))
 const size=96
 for(const channel of ['base','surface']){
  const bands=[]
  for(const [i,layer] of layers.entries()){
   const id=layer.role+'-'+channel,raw=bytes('materials/'+id+'.webp')
   layer[channel]=asset(id,'webp',raw)
   compact[i][channel]=asset(id+'-mobile','webp',await sharp(raw).resize(512,512).webp({quality:91}).toBuffer())
   bands.push({input:await sharp(raw).resize(size,size).png().toBuffer(),left:0,top:i*size})
  }
  core(channel,await sharp({create:{width:size,height:size*bands.length,channels:3,background:'#000'}}).composite(bands).webp({quality:86}).toBuffer(),'webp')
 }
 files.street={size:sources.resolution,layers}
 files.compact={size:512,layers:compact}
 files.previewSize=size
 const urls=await Promise.all(thumbs.map(async(img,i)=>asset('view-'+i,'webp',await sharp(img).resize(240).webp({quality:80}).toBuffer())))
 buildGuide(urls,common.version)
 files.parkThumbs=urls.slice(36)
 const entry=asset('town','js',Buffer.from(js))
 const code='<script>'+await bundle('src/start.js')+'</script><script src="'+entry+'" defer onerror="window.loadFailure()"></script>'
 const doc=embeds(files,i=>'data-src="'+urls[i]+'"',code,[asset('seal','png',small),asset('touch','png',large)],cover)
 fs.writeFileSync('dist/index.html',doc)
 for(const file of fs.readdirSync(folder)){
  if(/^[a-zA-Z0-9_-]+-[0-9a-f]{16}\.(webp|bin|js|jpg|png)$/.test(file)&&!written.has('assets/'+file))fs.unlinkSync(folder+file)
 }
 const total=doc.length+Buffer.byteLength(js)+Object.values(files.core).reduce((sum,r)=>sum+r.size,0)
 console.log('Online HTML:',doc.length,'bytes. Entry + initial data excluding thumbnails:',total,'bytes')
}
if(preview)offline('assets/preview.jpg')
else{
 const cover=asset('cover','jpg',bytes('preview.jpg'))
 offline(cover)
 await online(cover)
}
