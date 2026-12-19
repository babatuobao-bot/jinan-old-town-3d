// Upper half reuses the base masonry atlas. The following sixteen half
// panels are original lettering, diagrams and relief shadings, not photos.
const panels=['青','蘿','泉','泉水讓','院后泉','永安泉','步月泉','蓮','泉','芝竹长青','同元井','银珠泉','平泉胡同','门','纹','景']
export function plate(g,id,x,y,z,w,h,tilt=0){
 const left=(id%2)*.5+.01
 const point=(i,j)=>[x+i*w*.5,y+j*h*.5,z-j*tilt*.5]
 g.surface('paint',()=>g.quad(point(-1,-1),point(1,-1),point(1,1),point(-1,1),0xffffff,8+(id>>1),left,.015,left+.48,.985))
}
export function springAtlas(base,night){
 const c=document.createElement('canvas')
 c.width=c.height=base.image.width
 const a=c.getContext('2d')
 a.drawImage(base.image,0,0)
 a.scale(c.width/2048,c.height/2048)
 if(night){
  a.fillStyle='#191918'
  for(const col of [0,1,2])a.fillRect(col*512,0,512,512)
  a.fillStyle='#14120f'
  a.fillRect(0,512,2048,512)
 }
 let seed=393
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(const [id,name] of panels.entries()){
  a.save()
  a.translate((id%8)*256,1024+512*(id>>3))
  a.beginPath();a.rect(0,0,256,512);a.clip()
  const text=(label,x,y,size,ink,font='STKaiti,KaiTi,serif')=>{
   a.fillStyle=ink;a.font='bold '+size+'px '+font;a.textAlign='center';a.textBaseline='middle'
   a.fillText(label,x,y)
  }
  const vertical=(name,x,y,size,step,color)=>[...name].forEach((ch,i)=>text(ch,x,y+i*step,size,color))
  const background=['#998878','#a19482','#a99f90','#b6ad9b','#887e72','#c2bdb2','#efece4','#8c8983','#99978d','#aba69c','#82613a','#b29158','#1e507c','#231b18','#8c8780','#f3efe4'][id]
  a.fillStyle=night?(id===6||id===15?'#654533':'#111416'):background;a.fillRect(0,0,256,512)
  if(night)a.globalAlpha=id===6||id===15?.67:.24
  if(!night){
   for(let j=0;j<12600;j++){
    a.fillStyle=rand()>.51?'#312c2536':'#fff9eb55'
    a.fillRect(rand()*256,rand()*512,rand()*2+.6,rand()*4+.5)
   }
   a.strokeStyle='#453d323a'
   for(let j=0;j<24;j++){
    a.beginPath();a.moveTo(rand()*256,0);a.bezierCurveTo(rand()*256,130,rand()*256,330,rand()*256,512);a.stroke()
   }
  }
  if(id<=2||id===8){
   a.scale(1,1.6)
   text(name,130,166,175,'#ded5bf');text(name,127,163,175,'#605648');text(name,129,165,175,'#827661')
  }else if(id===3){
   a.scale(.338,1)
   for(let k=0;k<3;k++){
    a.save();a.translate(147+k*233,255);a.scale(1,1.48);a.rotate(Math.PI/4)
    a.fillStyle='#766859';a.fillRect(-84,-84,168,168);a.restore()
    text(name[k],147+k*233,264,139,'#d2c5a6')
   }
  }else if(id===5){
   a.scale(.26,1.3)
   text(name,499,201,266,'#992919')
  }else if(id===6){
   vertical(name,108,101,129,128,'#b4aa95');vertical(name,104,96,129,128,'#234e50')
   a.rotate(Math.PI/2);text('BUYUEQUAN',315,-206,23,'#285251','serif')
  }else if(id===7||id===14){
   a.save();a.translate(128,290);a.scale(.92,1.52)
   a.strokeStyle='#514c48';a.lineWidth=6;a.beginPath();a.moveTo(0,0);a.quadraticCurveTo(-19,46,4,109);a.stroke()
   for(let j=0;j<2;j++)for(let i=-3+j;i<=3-j;i++){
    a.save();a.rotate(i*.44);a.beginPath();a.moveTo(0,0);a.quadraticCurveTo(-47,-45,0,-121+20*j)
    a.quadraticCurveTo(47,-45,0,0);a.fillStyle=j?'#aca697':'#938d83';a.fill()
    a.lineWidth=2.8;a.strokeStyle='#5d5850';a.stroke();a.restore()
   }
   a.restore()
  }else if(id===9){
   a.scale(.5,1);text(name,256,253,91,'#59534d');text(name,259,257,91,'#e0d8c9')
   for(let i=0;i<2;i++){
    a.save();a.translate(256,132+i*246);a.scale(i?-1:1,i?-1:1)
    for(const s of [-1,1])for(let k=0;k<6;k++){
     a.beginPath();a.ellipse(s*(60+19*k),Math.sin(k*1.39)*24,21,36,s*k*.61,0,Math.PI*2)
     a.lineWidth=6;a.strokeStyle='#736e65';a.stroke();a.lineWidth=3;a.strokeStyle='#ddd5c7';a.stroke()
    }
    a.restore()
   }
  }else if(id===12){
   a.scale(1,1.5);text(name,128,108,44,'#efede1');text('11',128,217,128,'#ffffff','serif')
  }else if(id===13){
   for(let i=0;i<100;i++){
    a.fillStyle=rand()<.3?'#e3d7b9':'#7d4932'
    a.fillRect(30+rand()*168,57+rand()*25,rand()*12,rand()*8)
   }
  }else if(id===15){
   const lines=['院落修葺时得泉','主人张印千题名','鉴泉后名步月泉','泉随街巷入人家']
   lines.forEach((t,i)=>vertical(t,205-48*i,55,23,34,'#514f43'))
   a.strokeStyle='#665d4d'
   for(let j=0;j<5;j++){
    const y=459-30*j,w=85-11*j
    a.strokeRect(138-w*.79,y,w*1.58,21)
    a.beginPath();a.moveTo(138-w,y);a.quadraticCurveTo(126,y+3,138,y-24);a.quadraticCurveTo(143,y-5,138+w,y);a.stroke()
    for(let k=-2;k<=2;k++)a.strokeRect(137+k*w*.28,y+4,4,13)
   }
  }else{
   const color=id===4||id===5?'#992919':id===11?'#302012':'#efcf8f'
   vertical(name,128,116,126,141,color)
  }
  a.restore()
 }
 const tex=new base.constructor(c)
 tex.colorSpace=base.colorSpace;tex.anisotropy=4
 return tex
}
