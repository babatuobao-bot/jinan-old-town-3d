import {parkViews} from '../src/park-routes.js'
import {build} from 'esbuild'
import * as fs from 'node:fs'
import {gzipSync} from 'node:zlib'
const read=(f)=>fs.readFileSync(f,'utf8')
const base=f=>fs.readFileSync(f).toString('base64')
const js=await build({entryPoints:['src/main.js'],bundle:true,format:'iife',write:false,target:'es2022',minify:true,legalComments:'inline'})
const files={sky:base('data/sky.hdr'),hill:base('data/horizon.bin'),rgb:base('data/imagery-rgb.png'),scene:gzipSync(fs.readFileSync('data/scene.json'),{level:9}).toString('base64')}
const library=JSON.parse(read('data/materials/credits.json'))
files.materials={size:library.resolution,layers:library.specs.map(({role,metres})=>({
 role,metres,base:base('data/materials/'+role+'-base.webp'),surface:base('data/materials/'+role+'-surface.webp')
}))}
files.parkThumbs=parkViews.map((_,j)=>{
 const path='data/thumb'+(j+36)+'.jpg'
 return base(process.argv.includes('--preview')&&!fs.existsSync(path)?'data/thumb0.jpg':path)
})
files.furongRefs=JSON.parse(read('data/furong-ref/credits.json')).map(item=>({...item,source:base('data/furong-ref/'+item.file)}))
files.outline=JSON.parse(read('data/old-town.geojson'))
files.licenses=['three','lucide'].map(id=>id+'\n'+read('node_modules/'+id+'/LICENSE')).join('\n')
files.photos=JSON.parse(read('data/photos/credits.json'))
for(const [id,item] of Object.entries(files.photos))item.source=base('data/photos/'+id+'.jpg')
const doc=read('src/index.html').replace('/*style*/',()=>read('src/style.css')+'\n'+read('src/walk.css')).replace('/*files*/',()=>JSON.stringify(files)).replace('/*code*/',()=>js.outputFiles[0].text.replaceAll('</script','<\\/script')).replace(/@thumb(\d+)/g,(_,id)=>fs.existsSync('data/thumb'+id+'.jpg')?'data:image/jpeg;base64,'+base('data/thumb'+id+'.jpg'):'')
fs.mkdirSync('dist',{recursive:true})
fs.writeFileSync('dist/index.html',doc)
console.log('Standalone offline viewer: '+(doc.length/1048576).toFixed(2)+' MiB')
