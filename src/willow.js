// Supplemental water-side trees follow the recorded planting positions.
// Each curved frond carries a spray of leaves, with increasing flex at the tip.
import {canalWillows} from './canal.js'
import {treeMaterial} from './canopy.js'
import * as T from 'three'
import {Batch,rand,setSeed,paint,texture} from './geometry.js'
const {sin,cos,PI}=Math
function mask(){
 const scale=globalThis.mobileViewer?.5:1,c=paint(1536*scale,1024*scale)
 c.scale(scale,scale)
 for(let variant=0;variant<4;variant++){
  c.save()
  c.translate(variant*384,0)
  c.beginPath();c.rect(5,0,374,1024);c.clip()
  for(let i=0;i<17;i++){
   const x=46+rand()*290,y=rand()*66
   const phase=rand()*6.28,l=544+447*rand(),gain=5+rand()*13
   const strand=t=>x+sin(t*.012+phase)*gain+sin(t*.029+phase)*3
   c.strokeStyle='#735e34';c.lineWidth=1.8
   c.beginPath();c.moveTo(strand(y),y)
   for(let j=y+6;j<l;j+=6)c.lineTo(strand(j),j)
   c.stroke()
   const hue=72+rand()*25
   for(let j=y;j<l;j+=5+rand()*5){
    const direction=rand()>.5?-1:1,h=14+rand()*20
    c.save();c.translate(strand(j),j);c.rotate(direction*(.19+rand()*.66))
    c.fillStyle='hsl('+hue+', '+(29+rand()*19)+'%, '+(25+rand()*24+(1-j/1000)*3)+'%)'
    c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-6,h*.46,0,h)
    c.quadraticCurveTo(4,h*.63,0,0);c.fill()
    c.restore()
   }
  }
  c.restore()
 }
 return texture(c)
}
export function willows(group,wind){
 setSeed(3791)
 const bark=new Batch(),plumes=new Batch(),normals=[],flex=[]
 function branch(a,b,r,s,sides=7){
  const axis=new T.Vector3().fromArray(b).sub(new T.Vector3().fromArray(a)).normalize()
  const e=new T.Vector3(1,0,0).cross(axis).normalize()
  const f=axis.clone().cross(e)
  function point(p,w,t){
   return p.map((v,j)=>v+w*(e.getComponent(j)*cos(t)+f.getComponent(j)*sin(t)))
  }
  for(let i=0;i<sides;i++){
   const p=i*2*PI/sides,q=(i+1)*2*PI/sides
   bark.quad(point(a,r,p),point(a,r,q),point(b,s,q),point(b,s,p),i%2?'#504737':'#615445')
  }
 }
 branch([0,-.01,0],[.088,.43,.024],.368,.242,10)
 branch([.088,.395,.024],[.29,1.77,.04],.244,.185,10)
 for(let j=0;j<6;j++){
  const a=j*2.4,r=.412+rand()*.18
  branch([r*cos(a),.012,r*sin(a)],[.066,.518,.014],.07,.135,5)
 }
 const tip=new T.Vector3()
 for(let j=0;j<15;j++){
  const theta=j*2.399963
  const R=1.09+rand()*1.88,h=7.22+rand()*1.88-R*.55
  const node=(r,H)=>[.29+cos(theta)*r,H,sin(theta)*r]
  const shoulder=node(R*.42,3.1+rand()*1.43),elbow=node(R*.81,h-.8)
  branch([.29,1.68,.04],shoulder,.117,.081)
  branch(shoulder,elbow,.082,.048)
  branch(elbow,node(R,h),.053,.027)
  for(let i=0;i<6;i++){
   const a=theta+rand()*.86-.43,Y=h+rand()*.87,t=(rand()-.44)*1.39
   const length=Math.min(Y-1.54,R*.73+rand()*3.45+1.83),w=.43+rand()*.43
   const direction=(rand()-.5)*.51,angle=rand()*6.28
   const root=[.29+(R+t)*cos(a),Y-.124,(R+t)*sin(a)]
   branch(node(R,h-.02),root,.027,.012,4)
   const point=(s,k)=>{
    const u=a+direction*s*.43,r=R+t+.593*(1.-Math.exp(-9*s))+.084*sin(angle+5*s)
    const width=k*w*(.2+.76*Math.min(1,4*s))
    return [.29+r*cos(u)+sin(u)*width,Y-length*s+.167*Math.sin(s*4.12),r*sin(u)-cos(u)*width]
   }
   const tone=new T.Color().setScalar(.58+rand()*.51),variant=(i+j)%4
   const levels=[0,.074,.166,.294,.457,.657,1]
   let L=point(0,-1),H=point(0,1)
   for(let k=0;k<levels.length-1;k++){
    const u=levels[k],v=levels[k+1]
    const l=point(v,-1),r=point(v,1)
    plumes.quad(l,r,H,L,tone,1,1,.92)
    for(let p=plumes.uv.length-12;p<plumes.uv.length;p+=2){
     const t=plumes.uv[p+1]?u:v
     plumes.uv[p]=(variant+.015+.97*plumes.uv[p])*.25
     plumes.uv[p+1]=1-t
     flex.push(.015+t*(.037+length*.022),1)
     const off=p/2*3
     tip.set(plumes.p[off],2.7-3.2*t,plumes.p[off+2]).normalize()
     normals.push(tip.x,tip.y,tip.z)
    }
    L=l;H=r
   }
  }
 }
 const leaves=plumes.mesh(treeMaterial(mask(),wind,true))
 leaves.geometry.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
 leaves.geometry.setAttribute('flex',new T.Float32BufferAttribute(flex,2))
 const trunk=bark.mesh()
 // Longitudinal bark ridges follow the trunk in local space, so rotation
 // and non-uniform instance scaling do not introduce sliding textures.
 trunk.material.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 vBark;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    vBark=position;
  `)
  s.fragmentShader='varying vec3 vBark;\n'+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    float r=atan(vBark.z-.018*vBark.y,vBark.x-.149*vBark.y);
    float furrow=31.*r+1.86*sin(vBark.y*4.+9.*r)+.72*cos(r*14.-vBark.y*4.);
    float shade=.157*sin(furrow)+.115*sin(furrow*3.81)+.071*cos(91.*r+vBark.y*6.);
    float visible=(1.-smoothstep(1.15,1.86,vBark.y))*(1.-smoothstep(.32,1.8,fwidth(furrow)));
    diffuseColor.rgb*=1.+shade*visible;
  `)
 }
 const rows=[...canalWillows,
  [-844,1033,1.12],[-851,1054,1.25],[-846,1061,1.03],[-849,1040,1.32],[-841,1061,1.24],
  [762.4,879.84,1.36],[744.26,884.71,1.42],[650.86,882.93,1.46],[669.75,882.27,1.18],
  [570.24,881.07,1.23],[586.46,883.05,1.3],[560.45,885.4,1.05],[541.63,901.64,.97],
  [793.17,847.34,.99],[812.68,842.57,.97],
  [740,869,1.19],[760,865,1.04],[797,842,.94],[818,841,1.23],
  [-10,303,1],[1,304,1.22],[13,302,1.37],[23,301,1.21],[33,313,1.08],[32,323,1.34],
  [-936,553,.93],[-894,560,1.27],[-937,519,1.41],[-884,531,1.02],
  [-843,413,1],[-841,439,.96],[715,789,1.2],[726,783,.93],[740,779,1.16],
  [724,737,.82],[705,739,.91],[704,790,1.36],[691,786,1.02],
  // Estimated positions along the west bank at Huichi Spring.
  [-597.67,948.50,1.17],[-593.60,961.23,1.24],[-587.65,974.59,1.16]
 ]
 const matrix=new T.Matrix4()
 for(const src of [trunk,leaves]){
  const mesh=new T.InstancedMesh(src.geometry,src.material,rows.length)
  mesh.castShadow=mesh.receiveShadow=true
  rows.forEach(([x,z,s,y=0],i)=>{
   const w=y?s*.685:s
   matrix.makeRotationY((i-canalWillows.length)*17.23).scale(new T.Vector3(w,s,w)).setPosition(x,y,z)
   mesh.setMatrixAt(i,matrix)
  })
  mesh.name=src===leaves?'willow-leaves':'willow-stems'
  group.add(mesh)
 }
}
