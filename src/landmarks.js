import {normals,unitAttribute} from './buffers.js'
// Geometry in metres. Local +Z is the entrance. All details share a single
// colour/texture atlas and are indexed into one draw call per landmark.
import * as THREE from 'three'
import {dacheng,wangfu,heritageAtlas} from './heritage.js'
import {sites,siteMaps} from './sites.js'
let heritageDay,heritageNight

const pi = Math.PI
const { cos, sin } = Math
const STONE = 0xc8bdaa, EDGE = 0xe5dbc7, OAK = 0x5c392a, RED = 0xb84226
const BRONZE = 0x41362d, COPPER = 0x695648, INK = 0x333133, GOLD = 0xe5b763
const TEAL = 0x25817d, ROOF = 0x756d61, CLAY = 0xe79830, WHITE = 0xffffff
const TILE = 1, BLOCK = 2, WINDOW = 3, BEAM = 4, RAFTER = 5, SCREEN = 6, PAVING = 7
let atlas, illumination
function getAtlas() {
  if (atlas || typeof document === 'undefined') return atlas || null
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 2048
  const ctx = canvas.getContext('2d')
  const rect = (color,x,y,w,h) => {
    ctx.fillStyle = color
    ctx.fillRect(x,y,w,h)
  }
  function paint(index, fn) {
    ctx.save()
    ctx.translate((index%4)*512, Math.floor(index/4)*512)
    ctx.beginPath()
    ctx.rect(0,0,512,512)
    ctx.clip()
    fn()
    ctx.restore()
  }
  let seed = 657
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  paint(0, () => rect('white',0,0,512,512))
  paint(TILE, () => {
    rect('#c9c9c9',0,0,512,512)
    for(let i=0; i<512; i+=16) {
      rect('#757575',i,0,7,512)
      rect('#acacac',i+1,0,5,512)
      rect('#ededed',i+2,0,3,512)
      rect('#ffffff',i+2,0,1,512)
      for(let j=0; j<512; j+=32){
        rect('rgba(55,48,37,.4)',i,j,16,2)
        rect('rgba(255,255,245,.4)',i,j+2,16,1)
        rect('rgba(6,12,8,'+random()*.09+')',i,j+2,16,30)
      }
    }
  })
  for(const id of [BLOCK, PAVING]) paint(id, () => {
    rect('#968e81',0,0,512,512)
    const step = id===BLOCK ? 20 : 40
    for(let j=0; j<512; j+=step) {
      for(let i=j%(step*2) ? -8 : -24; i<512; i+=40) {
        const c = Math.floor(218 + random()*35)
        rect('rgb('+c+','+(c-2)+','+(c-5)+')',i+1,j+1,39,step-1)
        rect('#fff',i+1,j+1,39,1)
      }
    }
    for(let i=0; i<50000; i++) rect('rgba(44,41,38,.12)',random()*512,random()*512,1+random()*2,1)
  })
  for(const id of [WINDOW,SCREEN]) paint(id, () => {
    rect('#352420',0,0,512,512)
    for(let i=0;i<512;i+=128){
      rect('#8d613a',i+8,5,112,500)
      const g = ctx.createLinearGradient(0,0,0,512)
      g.addColorStop(0,'#17262c')
      g.addColorStop(.5,id===WINDOW?'#334952':'#8e896f')
      g.addColorStop(1,'#293135')
      rect(g,i+12,9,104,494)
      for(let j=0;j<100;j+=17)rect('#3f2a1e',i+j+12,9,4,495)
      for(let j=0;j<500;j+=32)rect('#3f2a1e',i+12,9+j,104,5)
      for(let j=0;j<500;j+=128)rect('#9a613a',i+8,6+j,112,4)
      if(id===WINDOW) {
        rect('#622e1c',i+12,359,104,142)
        ctx.strokeStyle='#b39054'
        ctx.lineWidth=4
        ctx.strokeRect(i+26,376,76,108)
        rect('#d8b161',i+(i%256?6:108),309,12,24)
      }
    }
  })
  paint(BEAM, () => {
    rect('#1b414d',0,0,512,512)
    for(let i=0;i<=512;i+=64){
      ctx.save()
      ctx.translate(i,256)
      ctx.scale(.27,1.35)
      ctx.rotate(Math.PI/4)
      rect('#9ab292',-80,-80,160,160)
      rect('#10736c',-68,-68,136,136)
      rect('#b08538',-36,-36,72,72)
      rect('#f5d98b',-23,-23,46,46)
      ctx.restore()
    }
    for(const y of [20,55,450,480])rect('#d7b574',0,y,512,9)
  })
  paint(RAFTER, () => {
    rect('#482a1f',0,0,512,512)
    for(let i=0;i<512;i+=16){
      rect('#241714',i,20,16,166)
      rect('#8d794b',i+1,67,14,87)
      rect('#4e3923',i+3,76,10,69)
      rect('#c5a25e',i+5,83,6,50)
      rect('#9f533b',i+2,228,13,257)
      rect('#373334',i+4,245,9,210)
      rect('#bdae78',i+6,267,5,116)
    }
  })
  // The circular ends of the roof tiles are distinct from the timber below.
  paint(15,()=>{
    rect('#282629',0,0,512,512)
    for(let i=8;i<512;i+=16){
      for(const [r,c] of [[8,'#b2a793'],[7,'#433f3c'],[5,'#8f8470'],[3,'#494541']]){
       ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(i,239,r,r*29,0,0,2*pi);ctx.fill()
      }
    }
  })
  for(const [i, word, base] of [[8,'超然楼','#312828'],[9,'解放阁','#22211d'],[10,'亭下歷','#922117'],[11,'博艺堂','#39211c'],[12,'贺胜斋','#39211c']]){
    paint(i, () => {
      rect(base,0,0,512,512)
      ctx.scale(1,3.1)
      ctx.lineWidth=4
      ctx.strokeStyle='#ae7f39'
      ctx.strokeRect(8,8,496,149)
      ctx.lineWidth=1.5
      ctx.strokeRect(15,14,482,137)
      ctx.fillStyle='#f1cc7d'
      ctx.font='bold 119px STKaiti, KaiTi, serif'
      ctx.textAlign='center'
      ctx.textBaseline='middle'
      ctx.fillText(word,256,86)
    })
  }
  atlas = new THREE.CanvasTexture(canvas)
  atlas.colorSpace = THREE.SRGBColorSpace
  atlas.anisotropy = 4
  // The night texture shares the UV atlas. Keep the solid podium dark while
  // picking out window lattices, plaques and the lower rim of each tile roof.
  const mask=document.createElement('canvas')
  mask.width=mask.height=1024
  const m=mask.getContext('2d')
  m.fillStyle='black'
  m.fillRect(0,0,1024,1024)
  for(const index of [TILE,BLOCK,WINDOW,BEAM,RAFTER,SCREEN,8,9,10,11,12,13,14]){
    const x=index%4*256,y=Math.floor(index/4)*256
    m.save()
    m.translate(x,y)
    if(index===TILE || index===BLOCK) {
      const gradient=m.createLinearGradient(0,0,0,256)
      gradient.addColorStop(0,index===BLOCK?'#8e571d':'#301404')
      gradient.addColorStop(.48,'#391900')
      gradient.addColorStop(.95,index===BLOCK?'#623509':'#e87d19')
      gradient.addColorStop(1,index===BLOCK?'#955d26':'#fffbc5')
      m.fillStyle=gradient
      m.fillRect(0,0,256,256)
    } else if(index===WINDOW || index===SCREEN){
      for(let i=0;i<256;i+=64){
        for(let j=0;j<(index===WINDOW?11:15);j++){
          m.fillStyle=['#e9aa59','#ffcc72','#ffd57e','#e7a155'][i/64]
          for(let k=0;k<6;k++)m.fillRect(i+7+k*8.5,6+j*16,6.5,13)
        }
      }
    } else if(index===13 || index===14){
      m.fillStyle=index===13?'#ffb342':'#fe470c'
      m.fillRect(0,0,256,256)
    } else {
      m.drawImage(canvas,x*2,y*2,512,512,0,0,256,256)
    }
    m.restore()
  }
  // Warm reflected light on untextured woodwork and soffits.
  m.fillStyle='#422911';m.fillRect(0,0,256,256)
  // Reserved strip light cell in the daylight texture is pure white.
  paint(13, () => rect('white',0,0,512,512))
  paint(14, () => rect('white',0,0,512,512))
  illumination=new THREE.CanvasTexture(mask)
  illumination.colorSpace=THREE.SRGBColorSpace
  illumination.anisotropy=4
  return atlas
}

// Keep only the reduced canvas for generated site maps. The original two
// painting templates are still needed when another district is visited.
const scaled=new WeakMap()
function mobileMap(source,limit){
 if(!globalThis.mobileViewer||!source||source.image.width<=limit)return source
 if(scaled.has(source))return scaled.get(source)
 const image=source.image,canvas=document.createElement('canvas')
 canvas.width=limit;canvas.height=Math.round(limit*image.height/image.width)
 const c=canvas.getContext('2d')
 c.imageSmoothingQuality='high'
 c.drawImage(image,0,0,canvas.width,canvas.height)
 if(source===atlas||source===illumination){
  const copy=new THREE.CanvasTexture(canvas)
  copy.colorSpace=source.colorSpace;copy.anisotropy=2
  scaled.set(source,copy)
  return copy
 }
 source.image=canvas;source.needsUpdate=true
 image.width=image.height=1
 return source
}

export class Timber {
  constructor(){
    this.surfaceRanges=[]
    this.vertices=[]
    this.colors=[]
    this.uv=[]
    this.index=[]
    this.colours=new Map()
    this.matrix=new THREE.Matrix4()
  }

  // Tag contiguous geometry without giving each fitting its own material.
  // Nested overrides are resolved in the order in which the ranges open.
  surface(kind,fn){
    const range=[kind,this.vertices.length/3]
    this.surfaceRanges.push(range)
    fn()
    range.push(this.vertices.length/3)
  }

  local(x,z,angle,fn,sx=1,sz=1) {
    const prev=this.matrix
    const local=new THREE.Matrix4().makeRotationY(angle).scale(new THREE.Vector3(sx,1,sz))
    this.matrix=prev.clone().multiply(local.setPosition(x,0,z))
    fn()
    this.matrix=prev
  }

  around(n,fn){
    for(let i=0;i<n;i++)this.local(0,0,i*2*pi/n,()=>fn(i))
  }

  quad(a,b,c,d,color,tex=0,u0=0,v0=0,u1=1,v1=1){
    if(!this.colours.has(color))this.colours.set(color,new THREE.Color(color))
    const tint=this.colours.get(color)
    const m=this.matrix.elements
    const k=this.vertices.length/3
    for(const p of [a,b,c,d]){
      this.vertices.push(m[0]*p[0]+m[8]*p[2]+m[12],p[1],m[2]*p[0]+m[10]*p[2]+m[14])
      this.colors.push(tint.r,tint.g,tint.b)
    }
    const u=(tex%4+.015)/4, v=(3-Math.floor(tex/4)+.015)/4
    const left=u+.2425*u0,right=u+.2425*u1,low=v+.2425*v0,high=v+.2425*v1
    this.uv.push(left,low,right,low,right,high,left,high)
    this.index.push(k,k+1,k+2,k,k+2,k+3)
  }

  triangle(a,b,c,color,tex=0){
    const k=this.vertices.length/3
    const m=this.matrix.elements
    if(!this.colours.has(color))this.colours.set(color,new THREE.Color(color))
    const tint=this.colours.get(color)
    for(const [x,y,z] of [a,b,c]){
      this.vertices.push(m[0]*x+m[8]*z+m[12],y,m[2]*x+m[10]*z+m[14])
      this.colors.push(tint.r,tint.g,tint.b)
    }
    const u=(tex%4+.015)/4,v=(3-Math.floor(tex/4)+.015)/4
    this.uv.push(u,v,u+.024,v,u+.012,v+.024)
    this.index.push(k,k+1,k+2)
  }

  panel(x,y,z,w,h,c,t=0){
    this.quad([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],c,t)
  }

  // Frustum. The bottom face also forms the underside of projecting eaves.
  box(x,y,z,w,h,d,c,t=0,W=w,D=d){
    const loop=(Y,a,b)=>[[-1,1],[1,1],[1,-1],[-1,-1]].map(([i,j])=>[x+i*a/2,Y,z+j*b/2])
    const base=loop(y-h/2,w,d),top=loop(y+h/2,W,D)
    for(let i=0;i<4;i++){
      const j=(i+1)%4
      this.quad(base[i],base[j],top[j],top[i],c,t)
    }
    this.quad(...top,c,t===BLOCK||t===PAVING?PAVING:0)
    this.quad(...base.reverse(),c)
  }

  pillar(x,z,y,h,r,c,end=r,n=8,t=0){
    const point=(k,Y,R)=>[x+R*sin(2*pi*k/n),Y,z+R*cos(2*pi*k/n)]
    for(let i=0;i<n;i++){
      this.quad(point(i,y,r),point(i+1,y,r),point(i+1,y+h,end),point(i,y+h,end),c,t)
    }
  }

  // Rail section along x, resting on the given elevation.
  rail(x,y,z,width,c,stone=false){
    const span=Math.max(1,Math.round(width/1.75))
    const r=stone?.15:.095
    for(const h of [.12,.64,.93])this.box(x,y+h,z,width,r,r,c,h===.93?13:0)
    for(let i=0;i<=span;i++){
      const xx=x+(i/span-.5)*width
      this.box(xx,y+.54,z,r*1.35,1.08,r*1.35,c)
      if(stone)this.box(xx,y+1.12,z,.24,.11,.24,EDGE,0,.15,.15)
      if(i<span)this.box(xx+width/span/2,y+.38,z,r*.7,.52,r*.7,c)
    }
  }

  plaque(id,z,y,w,h) {
    this.box(0,y,z,w,.99*h,.14,BRONZE)
    this.panel(0,y,z+.076,w,h,WHITE,id)
  }

  corbel(x,y,z,c,gilt,scale=1){
    const s=scale
    this.box(x,y-.42*s,z,.48*s,.32*s,.5*s,c,0,.76*s,.74*s)
    this.box(x,y-.19*s,z+.19*s,.38*s,.22*s,1.32*s,c,0,.42*s,1.68*s)
    this.box(x,y-.05*s,z+.45*s,1.22*s,.22*s,.43*s,gilt,0,1.57*s,.43*s)
  }

  // Curved hipped tile shell. 'setback' cuts the four corners into recesses
  // on both arms of Chaoran's cruciform balconies.
  roof(y,outer,inner,h,c,ridge,n=4,setback=0,rise=.7){
    const count=n===4?14:8, rows=5
    const tan=Math.tan(pi/n)
    const normWidth=tan-setback
    this.around(n,()=>{
      const edge=(i,j,low=0)=>{
        const u=i/count*2-1,t=j/rows
        const r=outer+(inner-outer)*t
        const lift=rise*Math.abs(u)**5*(1-t)**2
        return [normWidth*r*u, y+h*(.29*t+.71*t*t)+lift+low, r]
      }
      for(let j=0;j<rows;j++){
        for(let i=0;i<count;i++){
          this.quad(edge(i,j),edge(i+1,j),edge(i+1,j+1),edge(i,j+1),c,TILE,
                    i/count,j/rows,(i+1)/count,(j+1)/rows)
        }
        for(const sign of [-1,1]){
          const k=sign===1?count:0
          const face=(at,offset)=>{
            const p=edge(k,at)
            p[2]+=offset
            return p
          }
          // Raised hip mouldings with upturned ends.
          const corner=(at,side)=>{
            const p=edge(k,at)
            p[0]+=side*.097
            p[1]+=.18
            return p
          }
          this.quad(corner(j,-1),corner(j,1),corner(j+1,1),corner(j+1,-1),ridge)
          this.quad(edge(k,j,-.09),corner(j,sign),corner(j+1,sign),edge(k,j+1,-.09),ridge)
          if(setback>0){
            this.quad(face(j,0),face(j,-setback*face(j,0)[2]),face(j+1,-setback*face(j+1,0)[2]),face(j+1,0),c,TILE,0,j/rows,.25,(j+1)/rows)
          }
        }
      }
      for(let i=0;i<count;i++){
        this.quad(edge(i,0,-.22),edge(i+1,0,-.22),edge(i+1,0),edge(i,0),n===8?WHITE:ridge,n===8?15:13,i/count,0,(i+1)/count,1)
        this.quad(edge(i,0,-.42),edge(i+1,0,-.42),edge(i+1,0,-.22),edge(i,0,-.22),WHITE,RAFTER,i/count,0,(i+1)/count,1)
        const a=edge(i,0,-.42),b=edge(i+1,0,-.42)
        const back=p=>[p[0]*.56,y-.35,p[2]*.56]
        this.quad(b,a,back(a),back(b),OAK)
        // Radial soffit beams and the bracket under the eave, visible from below.
        const face=(pt,dx,dy)=>[pt[0]+dx,pt[1]+dy,pt[2]]
        const u=back(a),thick=n===8?.056:.084
        this.quad(face(a,-thick,-.075),face(a,thick,-.075),face(u,thick,-.075),face(u,-thick,-.075),n===8?TEAL:COPPER,5)
        this.quad(face(a,thick,-.075),face(a,thick,.01),face(u,thick,.01),face(u,thick,-.075),BRONZE)
        if(i%2===1){
          const e=a.map((q,k)=>q*.8+u[k]*.2)
          this.box(e[0],e[1]-.11,e[2],thick*4,.13,.24,BRONZE,13)
        }
      }
      for(const sign of [-1,1]){
        if(sign===1&&!setback)continue
        const x=normWidth*outer*sign
        if(setback)this.box(x,y+rise-.25,outer*(1-setback/2),.23,.42,outer*setback,BRONZE)
        // Small animal finials climbing the ridges.
        for(let i=0;i<4;i++){
          const t=i*.31/(outer-inner)
          const f=1-t*(1-inner/outer)
          const yy=y+rise*(1-t)**2+h*(.29*t+.71*t*t)+.27
          this.box(x*f,yy,outer*f,.17,i===0?.53:.27,.22,ridge,0,.11,.11)
          this.box(x*f+.05*sign,yy+(i===0?.23:.11),outer*f+.044,.14,.13,.22,ridge,0,.11,.14)
        }
      }
    })
  }

  // A rectangular volume with inset wooden screens, open loggia and dougong.
  hall(y,h,r,bays,post,brace,trim,texture=WINDOW,cut=0){
    const front=r*(1-cut)
    this.box(0,y+h/2,0,2*r-2.3,h,2*r-2.3,INK)
    this.around(4,()=>{
      const span=2*(front-.55)/bays
      for(let i=0;i<bays;i++){
        const x=(i-(bays-1)/2)*span
        this.panel(x,y+h*.5,r-1.13,span,h*.9,WHITE,texture)
        this.box(x-span/2,y+h*.5,r-1.04,.13,h,.18,post)
      }
      this.box(0,y+h-.7,r,front*2,.65,.44,brace)
      this.panel(0,y+h-.72,r+.23,front*2,.46,trim,BEAM)
      this.box(0,y+h-1.06,r,front*2,.094,.5,trim)
      this.box(0,y+h-.24,r+.49,front*2+.87,.33,.64,brace)
      for(let i=0;i<=(cut?bays:bays-1);i++){
        const x=(i/bays-.5)*2*front
        this.pillar(x,r,y,h-.52,.225,post,.191)
        this.box(x,y+.17,r,.58,.34,.58,STONE)
        this.corbel(x,y-.02+h,r+.27,brace,trim)
      }
    })
  }

  cap(y,r,c) {
    let prev=r
    for(const [length,diameter] of [[.23,.57],[.14,.81],[.17,.67],[.1,.96],[.9,1.1],[.22,.7],[.16,.01]]){
      this.pillar(0,0,y,length*r,prev,c,r*diameter,12)
      prev=r*diameter
      y+=length*r
    }
  }

  stairs(x,z,y,width,height,run,steps){
    for(let i=0;i<steps;i++){
      const h=height*(i+1)/steps
      this.box(x,y+h/2,z+run*(1-(i+.5)/steps),width,h,run/steps+.02,STONE)
    }
    for(const side of [-1,1]){
      const xx=x+side*width/2
      for(let i=0;i<=8;i++){
        const yy=y+i*height/8
        const zz=z+run*(1-i/8)
        const low=Math.max(0,yy-.265)
        this.box(xx,(yy+.985+low)/2,zz,.3,yy+.985-low,.3,EDGE)
      }
      for(let i=0;i<8;i++){
        const a=y+height*i/8+.9,b=z+run*(1-i/8)
        this.quad([xx-.12,a,b],[xx+.12,a,b],[xx+.12,a+height/8,b-run/8],[xx-.12,a+height/8,b-run/8],EDGE)
        this.quad([xx,a,b],[xx,a+height/8,b-run/8],[xx,a+height/8-.35,b-run/8],[xx,a-.35,b],STONE)
      }
    }
  }

  build(name){
    const geo=new THREE.BufferGeometry()
    for(const [key,arr,size] of [['position',this.vertices,3],['uv',this.uv,2],['color',this.colors,3]]){
      geo.setAttribute(key,key==='position'?new THREE.Float32BufferAttribute(arr,size):unitAttribute(arr,size))
    }
    geo.userData.surfaceRanges=this.surfaceRanges
    geo.setIndex(this.index)
    normals(geo)
    geo.computeBoundingSphere()
    const day=getAtlas(),historic=name==='dacheng'||name==='wangfu'
    if(historic&&day&&!heritageDay){
      heritageDay=heritageAtlas(day,false)
      heritageNight=heritageAtlas(illumination,true)
    }
    const [map,emissiveMap]=siteMaps(name,day,illumination)
    const mat=new THREE.MeshStandardMaterial({
      vertexColors:true,map:mobileMap(historic?heritageDay:map,name.endsWith('Walk')||name.startsWith('gate')?768:512)||null,roughness:.8,side:THREE.DoubleSide,
      emissiveMap:mobileMap(historic?heritageNight:emissiveMap,256)||null,emissive:WHITE,emissiveIntensity:0
    })
    const mesh=new THREE.Mesh(geo,mat)
    mesh.castShadow=mesh.receiveShadow=true
    const group=new THREE.Group()
    group.name=name
    group.add(mesh)
    return group
  }
}

// The square and two side halls follow the OSM ways in the local frame.
// The tower and its projecting entrance have separate rooflines.
function chaoran(g){
  g.box(0,2.42,1,62,4.84,37,STONE,BLOCK)
  g.box(0,4.8,1,63,.42,38,EDGE)
  g.box(0,4.99,1,62.5,.24,37.5,STONE,PAVING)
  g.box(0,1.3,24,33,2.6,9,STONE,BLOCK)
  g.stairs(0,28.5,0,18,2.6,5.5,15)
  g.box(0,3.65,20.9,18.4,2.35,3.1,STONE,BLOCK)
  g.stairs(0,22.4,2.6,15,2.48,4.7,14)
  for(const sign of [-1,1]){
    g.rail(sign*20,5.11,19.68,21,EDGE,true)
    g.rail(sign*15.25,5.11,-17.35,30.5,EDGE,true)
    g.local(sign*30.8,1,pi/2,()=>g.rail(0,5.11,0,36.75,EDGE,true))
    for(let i=0;i<5;i++){
      const x=sign*(12+i*4.12)
      g.panel(x,2.43,19.51,2.55,2.6,WHITE,SCREEN)
      g.box(x,3.82,19.64,2.9,.22,.38,EDGE)
    }
    // Raised walkways and the side halls, the right one is deeper.
    const isNorth=sign>0
    const x=isNorth?36.5:-43, z=isNorth?41.6:35.6
    g.box(x*.85,2.35,20,isNorth?9:6,4.7,23,STONE,BLOCK)
    g.box(x*.85,4.88,20,isNorth?9.6:6.6,.42,23.3,EDGE)
    for(const side of [-1,1]){
      g.local(x*.85+side*(isNorth?4.33:3),25.45,pi/2,()=>g.rail(0,5.09,0,11.7,EDGE,true))
    }
    if(!isNorth)g.box(-33.85,2.37,14.56,6.15,4.74,10,STONE,BLOCK)
    g.local(x,z,0,()=>{
      g.box(0,.44,0,19.5,.88,19.5,STONE,BLOCK)
      g.hall(.88,4.35,8.85,5,OAK,COPPER,GOLD)
      g.roof(5.23,10.65,7.1,1.9,ROOF,BRONZE,4,0,.6)
      if(isNorth){
        g.box(0,6.6,0,14.5,1.5,14.5,STONE)
        g.hall(7.3,4.1,6.55,5,OAK,COPPER,GOLD)
        g.roof(11.4,8.6,.09,3.55,ROOF,BRONZE,4,0,.75)
      }else{
        g.roof(7,7.2,.09,2.45,ROOF,BRONZE,4,0,.4)
      }
      g.local(0,0,-sign*pi/2,()=>g.plaque(isNorth?11:12,9.33,4.22,3,.94))
    },isNorth?1:.62,1)
  }
  // Main plinth and entrance loggia.
  g.hall(5.11,7.9,14.3,7,RED,OAK,GOLD)
  g.roof(13.01,17.8,8.65,4.15,ROOF,BRONZE,4,.15,1.24)
  g.local(0,15.63,0,()=>{
    g.box(0,4.76,0,18.6,.67,18,EDGE)
    g.hall(5.11,6.47,8.32,5,BRONZE,OAK,GOLD)
    g.roof(11.58,10.55,2.5,3.12,ROOF,BRONZE,4,0,.94)
    g.box(0,14.71,0,5.2,.17,5.2,BRONZE)
    g.plaque(8,8.95,10.15,5.7,1.52)
    for(const x of [-5.1,-1.7,1.7,5.1]){
      g.pillar(x,8.44,8.97,.55,.04,BRONZE)
      g.pillar(x,8.44,8.57,.4,.74,RED,.38,12,14)
      g.pillar(x,8.44,8.03,.54,.42,RED,.74,12,14)
      g.pillar(x,8.44,7.57,.48,.08,GOLD)
    }
  },1,.76)
  g.box(0,17.1,0,18.8,3.85,18.8,STONE,BLOCK)
  g.box(0,17.93,0,19.3,.33,19.3,EDGE)
  g.around(4,()=>{
    for(let j=-2;j<=2;j++)g.panel(j*3.5,17.18,9.41,2.75,.97,WHITE,SCREEN)
  })
  // Three open galleries separated by copper roofs.
  for(let i=0;i<3;i++){
    const y=18.67+i*7.28, r=10.05-i*.31
    g.box(0,y-.88,0,2*r-1.1,1.35,2*r-1.1,BRONZE,0,2*r+1,2*r+1)
    g.around(4,()=>{
      g.box(0,y-.15,r-.81,1.58*r,.46,4.43,STONE)
      g.box(0,y-.41,r-.9,1.58*r,.13,4.3,COPPER)
      g.rail(0,y+.08,r+1.12,1.57*r,BRONZE)
      for(const sign of [-1,1]){
        g.local(sign*r*.783,r-.01,pi/2,()=>g.rail(0,y+.08,0,2.32,BRONZE))
      }
    })
    g.hall(y+.08,4.95,r,5,RED,BRONZE,COPPER,WINDOW,.22)
    g.roof(y+5.03,r+3.12,r-2.14,2.5,ROOF,BRONZE,4,.164,1.02)
  }
  g.plaque(8,10.62,29.35,4.85,1.54)
  g.box(0,40.1,0,17.84,2.2,17.84,BRONZE)
  g.hall(40.6,3.56,8.56,5,OAK,BRONZE,COPPER,SCREEN,.09)
  g.plaque(8,9.16,42.19,4.88,1.37)
  g.roof(44.16,12.02,3.52,3.68,ROOF,BRONZE,4,0,1.04)
  // Four projecting gables of the crowning cross roof.
  g.around(4,()=>{
    const peak=49.78
    g.quad([-5.59,45.15,8.4],[5.59,45.15,8.4],[.1,peak,8.4],[-.1,peak,8.4],OAK,SCREEN)
    for(const sign of [-1,1]){
      const x=sign*6.38
      g.quad([0,peak,0],[0,peak,9.34],[x,46.18,9.34],[x,46.18,0],ROOF,TILE)
      g.quad([0,peak,9.34],[0,peak-.36,9.34],[x,45.74,9.34],[x,46.18,9.34],BRONZE)
      g.box(x,46.45,9.18,.34,.89,.42,BRONZE,0,.51,.22)
    }
    g.box(0,peak-.09,4.63,.39,.37,9.76,COPPER)
    g.box(0,peak+.27,9.1,.61,1.09,.57,BRONZE,0,.93,.37)
  })
  g.cap(49.78,1,GOLD)
}

// The two flights of steps on the western face lead to the viewing terrace.
function jiefang(g){
  g.box(0,4.94,0,37,9.88,50,STONE,BLOCK,33.7,46.7)
  g.box(0,9.86,0,34.5,.28,47.6,EDGE,PAVING)
  g.plaque(9,17.98,5.96,6.3,1.97)
  for(const sign of [-1,1]){
    g.rail(0,10,sign*23.52,34,STONE,true)
    g.local(sign*16.9,0,pi/2,()=>{
      if(sign>0)g.rail(0,10,0,46.8,STONE,true)
      else for(const side of [-1,1])g.rail(side*14.22,10,0,18.1,STONE,true)
    })
    // Monument panels on the exposed lower stone walls.
    g.local(0,0,sign<0?pi:pi/2,()=>{
      const z=sign<0?24.72:18.32
      g.box(0,3.31,z,25.4,3.09,.23,INK)
      for(let k=0;k<8;k++)g.box(0,2.7+.15*k,z+.124,17,.03,.03,STONE)
      g.box(0,4.92,z,26,.25,.55,EDGE)
    })
  }
  g.local(0,0,-pi/2,()=>{
    g.box(0,4.95,20.5,8.4,9.9,5.9,STONE,BLOCK)
    g.box(0,9.94,20.5,8.85,.23,6.22,EDGE)
    g.rail(0,10.06,23.45,8.8,STONE,true)
    g.plaque(9,23.54,7.32,5.7,1.79)
    g.box(0,2.49,21.06,29,4.98,7.91,STONE,BLOCK)
    g.box(0,3.17,25.04,5.9,1.81,.13,INK)
    for(const sign of [-1,1]){
      g.local(sign*4.15,20.97,sign*pi/2,()=>g.stairs(0,0,5,4.23,5,10.3,30))
      g.box(sign*16.7,2.5,23.1,4.62,5,8.16,STONE,BLOCK)
      g.rail(sign*16.5,5,26.93,4.08,EDGE,true)
      g.local(sign*14.43,25.06,-sign*pi/2,()=>g.stairs(0,0,0,4.44,5,10.3,30))
    }
  })
  // 108 m perimeter gallery. Its individual ridges meet above the corners.
  g.around(4,()=>{
    for(let j=0;j<8;j++){
      const x=-13.5+j*3.375
      for(const z of [12.12,14.88])g.pillar(x,z,10,3.22,.143,OAK)
    }
    g.box(0,13.03,13.5,27,.38,3.07,OAK)
    g.box(0,13.27,13.5,31,.21,4.77,BRONZE)
    for(const sign of [-1,1]){
      const z=13.5+sign*2.45
      g.quad([-z,13.39,z],[z,13.39,z],[13.5,14.57,13.5],[-13.5,14.57,13.5],CLAY,TILE)
    }
    g.box(0,14.58,13.5,27.3,.16,.25,CLAY)
    g.local(0,13.5,0,()=>g.roof(13.59,3.23,.13,1.61,CLAY,CLAY,4,0,.29))
  })
  g.box(0,13.53,0,15.4,7.06,15.4,STONE,BLOCK)
  g.around(4,()=>{
    for(let k=-2;k<=2;k++){
      g.panel(k*2.58,13.43,7.72,2.26,4.8,WHITE,SCREEN)
      g.box(k*2.58-1.22,13.54,7.84,.32,5.7,.35,EDGE)
    }
    g.panel(0,16.48,7.72,13.48,.68,STONE,BLOCK)
    g.rail(0,17.19,7.92,15.82,EDGE,true)
  })
  g.box(0,17.03,0,16.28,.33,16.28,EDGE)
  g.hall(17.2,4.97,6.23,7,BRONZE,BRONZE,TEAL,SCREEN)
  g.local(0,0,-pi/2,()=>g.plaque(9,6.81,21.19,3.17,1.08))
  g.roof(22.17,8.31,4.58,1.69,CLAY,CLAY,4,0,.64)
  g.hall(23.12,2.27,4.98,5,OAK,BRONZE,TEAL,SCREEN)
  g.roof(25.39,7.24,.12,2.76,CLAY,CLAY,4,0,.77)
  g.cap(28.15,.79/1.92,GOLD)
  g.pillar(0,0,28.91,1.09,.043,BRONZE,.01)
  // Embossed five-point star above the bronze finial, visible from the plaza.
  g.local(0,0,-pi/2,()=>{
    const point=(i,z)=>{
      const r=i%2?.218:.58, a=i*pi/5
      return [r*sin(a),29.39+r*cos(a),z]
    }
    for(let i=0;i<10;i++){
      const lo=point(i,-.06),hi=point(i,.06)
      g.quad(lo,hi,point(i+1,.06),point(i+1,-.06),0x891a1c)
      if(i%2===0){
        for(const side of [-1,1]){
          g.quad([0,29.39,side*.155],point(i-1,side*.06),point(i,side*.06),point(i+1,side*.06),0xc91e1c,14)
        }
      }
    }
  })
}

function lixia(g){
  const base=2/Math.tan(pi/8)
  g.around(8,()=>{
    const x=base*Math.tan(pi/8)
    g.quad([-x,.16,base],[x,.16,base],[.001,.16,0],[-.001,.16,0],STONE,PAVING)
    g.panel(0,.08,base,2*x,.16,STONE)
    for(const [r,h] of [[4.36,3.92],[2.7,6.12]]){
      const a=r*Math.tan(pi/8)
      g.pillar(a,r,.16,h,.186,0xac2030,.17,16)
      g.pillar(a,r,.16,.135,.22,INK,.207,12)
      g.box(0,h-.39,r,2*a,.46,.28,OAK)
      g.panel(0,h-.39,r+.15,2*a,.36,WHITE,BEAM)
      g.box(0,h+.012,r,2*a,.18,.51,TEAL)
      g.corbel(a,h+.1,r+.16,TEAL,INK,.62)
      g.corbel(0,h+.1,r+.16,TEAL,INK,.62)
      if(r>3){
        g.box(0,h-.89,r,2*a,.067,.11,OAK)
        for(let k=-4;k<=4;k++)g.box(a*k/5,h-.74,r,.04,.32,.083,TEAL)
      }else{
        g.panel(0,5.34,r,2*a,1.19,WHITE,SCREEN)
      }
    }
  })
  g.roof(4.28,5.45,2.48,1.02,0x89827b,INK,8,0,.48)
  g.roof(6.51,3.85,.07,1.91,0x89827b,INK,8,0,.55)
  g.cap(8.42,.58/1.92,COPPER)
  g.plaque(10,4.79,3.57,2.34,.82)
  g.around(8,()=>{
    for(const z of [4.36,2.7]){
      const h=z>4?3.01:5.48
      for(let i=-3;i<=3;i++){
        const x=i*z*.096
        g.box(x,h,z+.12,.052,.38,.062,TEAL)
        g.box(x,h+.14,z+.15,.26,.045,.08,INK)
        g.box(x,h-.13,z+.15,.24,.046,.07,INK)
        g.box(x,h,z+.16,.094,.083,.064,GOLD)
      }
    }
  })
  // Freestanding inscribed stone, behind the table.
  g.box(0,.36,-1.6,1.31,.36,.67,INK)
  g.box(0,1.61,-1.6,1.01,2.24,.37,0x484949)
  g.box(0,2.77,-1.6,1.05,.2,.44,0x58595a,0,.82,.39)
  g.pillar(0,0,.16,.73,.37,STONE,.28,16)
  g.box(0,.93,0,1.25,.12,1.25,EDGE)
  g.around(4,()=>{
    g.pillar(0,1.07,.16,.28,.22,STONE,.28,12)
    g.pillar(0,1.07,.44,.18,.28,STONE,.21,12)
    g.box(0,.63,1.07,.41,.044,.41,STONE)
  })
}

export function makeLandmark(id){
  const build={chaoran,jiefang,lixia,wangfu,dacheng}[id]||sites[id]?.build
  if(!build)throw new Error('Unknown landmark '+id)
  const g=new Timber()
  build(g)
  return g.build(id)
}
