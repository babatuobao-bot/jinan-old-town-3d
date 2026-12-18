// Supplemental water-side vegetation from reference views. These are not
// surveyed tree positions. One pair of instanced meshes serves all willows.
import {canalWillows} from './canal.js'
import * as T from 'three'
import {Batch,rand,setSeed,paint,texture} from './geometry.js'
const {sin,cos,PI}=Math
export function willows(group){
 setSeed(3791)
 const bark=new Batch(),plumes=new Batch(),leafMask=paint(384,768)
 for(let i=0;i<31;i++){
  const x0=rand()*353+13,z0=rand()*4.3,l=rand()*398+362
  const top=rand()*122
  let x=x0
  leafMask.strokeStyle='#534e27bd'
  leafMask.lineWidth=1.25
  leafMask.beginPath();leafMask.moveTo(x,top)
  for(let y=top;y<l;y+=5){
   x=x0+sin(y*.011+z0)*8+sin(y*.038+z0)*1.6
   leafMask.lineTo(x,y)
   if(rand()<.35)continue
   const direction=rand()>.5?-1:1
   leafMask.fillStyle='hsl('+(73+rand()*21)+', '+(36+rand()*18)+'%, '+(23+rand()*25+(1-y/750)*6)+'%)'
   leafMask.beginPath()
   leafMask.ellipse(x+direction*3.2,y,1.06+rand()*1.16,5+rand()*6,direction*.5,0,PI*2)
   leafMask.fill()
  }
  leafMask.stroke()
 }
 function branch(a,b,r,s){
  function point(c,R,t){return [c[0]+R*cos(t),c[1],c[2]+R*sin(t)]}
  for(let i=0;i<7;i++){
   const p=i*2*PI/7,q=(i+1)*2*PI/7
   bark.quad(point(a,r,q),point(a,r,p),point(b,s,p),point(b,s,q),i%2?'#4c4131':'#5d5546')
  }
 }
 branch([0,0,0],[.29,1.77,.04],.31,.185)
 for(let j=0;j<14;j++){
  const theta=j*2.399963
  const R=1.12+rand()*1.83,h=7.45+rand()*2-R*.58
  const node=(r,H)=>[.29+cos(theta)*r,H,sin(theta)*r]
  const shoulder=node(R*.42,3.1+rand()*1.43),elbow=node(R*.81,h-.8)
  branch([.29,1.68,.04],shoulder,.124,.081)
  branch(shoulder,elbow,.082,.053)
  branch(elbow,node(R,h),.056,.027)
  for(let i=0;i<4;i++){
   const a=theta+rand()*.86-.43,Y=h+rand()*.87,t=(rand()-.4)*1.77
   const len=Math.min(Y-2.4,(R*.71+rand()*3.64+1.21)),w=.51+rand()*.71
   const point=(f,k)=>{
    const u=theta+(a-theta)*f
    const r=R+t+Math.min(1,f*5)*(.47+rand()*.16)
    return [.27+r*cos(u)+sin(a)*w*k,Y-len*f,r*sin(u)-cos(a)*w*k]
   }
   const c=new T.Color().setScalar(.65+rand()*.55)
   let L=point(0,-.12),H=point(0,.12)
   for(const [u,v] of [[0,.25],[.25,1]]){
    const l=point(v,-1),r=point(v,1)
    plumes.quad(l,r,H,L,c,1,1,.67)
    for(let p=plumes.uv.length-11;p<plumes.uv.length;p+=2)plumes.uv[p]=1-v+plumes.uv[p]*(v-u)
    L=l;H=r
   }
  }
 }
 const leaves=plumes.mesh(new T.MeshLambertMaterial({map:texture(leafMask),transparent:false,alphaTest:.34,vertexColors:true,side:T.DoubleSide}))
 const trunk=bark.mesh()
 const rows=[...canalWillows,
  [-844,1033,1.12],[-851,1054,1.25],[-846,1061,1.03],[-849,1040,1.32],[-841,1061,1.24],
  [762.4,879.84,1.36],[744.26,884.71,1.42],[650.86,882.93,1.46],[669.75,882.27,1.18],
  [570.24,881.07,1.23],[586.46,883.05,1.3],[560.45,885.4,1.05],[541.63,901.64,.97],
  [793.17,847.34,.99],[812.68,842.57,.97],
  [740,869,1.19],[760,865,1.04],[797,842,.94],[818,841,1.23],
  [-10,303,1],[1,304,1.22],[13,302,1.37],[23,301,1.21],[33,313,1.08],[32,323,1.34],
  [-936,553,.93],[-894,560,1.27],[-937,519,1.41],[-884,531,1.02],
  [-843,413,1],[-841,439,.96],[715,789,1.2],[726,783,.93],[740,779,1.16],
  [724,737,.82],[705,739,.91],[704,790,1.36],[691,786,1.02]
 ]
 const matrix=new T.Matrix4()
 for(const src of [trunk,leaves]){
  const mesh=new T.InstancedMesh(src.geometry,src.material,rows.length)
  mesh.castShadow=mesh.receiveShadow=true
  rows.forEach(([x,z,s,y=0],i)=>{
   const w=y?s*.79:s
   matrix.makeRotationY((i-canalWillows.length)*17.23).scale(new T.Vector3(w,s,w)).setPosition(x,y,z)
   mesh.setMatrixAt(i,matrix)
  })
  group.add(mesh)
 }
}
