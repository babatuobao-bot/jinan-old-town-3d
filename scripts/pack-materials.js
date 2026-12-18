// Optional offline packer. npm run build only uses the checked-in maps.
// Usage: node scripts/pack-materials.js [folder containing ID-MAP.jpg]
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
const dir='data/materials'
const {specs,resolution:N}=JSON.parse(readFileSync(join(dir,'credits.json')))
const raw=['-pix_fmt','rgb24','-f','rawvideo']
const command=(args,input)=>execFileSync('ffmpeg',['-v','error',...args],{input,maxBuffer:16<<20})
function decode(id,type,{url,md5}){
 const bytes=process.argv[2]?readFileSync(join(process.argv[2],id+'-'+type+'.jpg')):
  execFileSync('curl',['--fail','--silent','--show-error','--location',url],{maxBuffer:12<<20})
 if(createHash('md5').update(bytes).digest('hex')!==md5)throw Error('Unexpected source '+url)
 return command(['-i','pipe:0','-vf','scale='+N+':'+N+':flags=lanczos',...raw,'pipe:1'],bytes)
}
function encode(role,kind,data){
 const stream=command([...raw,'-s',N+'x'+N,'-i','pipe:0','-c:v','libwebp','-quality',kind==='base'?'87':'93','-f','webp','pipe:1'],data)
 writeFileSync(join(dir,role+'-'+kind+'.webp'),stream)
}
for(const {role,id,maps} of specs){
 const [color,norm,arm]=['Diffuse','nor_gl','arm'].map(type=>decode(id,type,maps[type]))
 // Preserve colour variation and occlusion in one texture. Normal Z is
 // positive and reconstructed from XY, leaving B for perceptual roughness.
 for(let i=0;i<color.length;i+=3){
  for(let j=0;j<3;j++)color[i+j]=Math.round(color[i+j]*(.54+.46*arm[i]/255))
  norm[i+2]=arm[i+1]
 }
 encode(role,'base',color)
 encode(role,'surface',norm)
 console.log(role,id)
}
