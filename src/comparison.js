import * as T from 'three'

// Approximate viewpoints chosen by comparing the photo framing to the model.
// Coordinates are model metres. No EXIF camera position is assumed.
const viewpoints={
 baishi:[[804.9,1.62,847.6],[807.35,1.12,841.5],49,.75,0],
 guihe:[[155,3.4,825],[99,14,790],42,1.5,2],
 zhenzhu:[[11,2.2,328],[8,1.5,305],51,4/3,0],
 plaza:[[-250,2.2,976],[-307,16,983],48,1280/854,0],
 lotus:[[-14,2.15,946],[19,2.9,943],27,4/3,0],
 qushui:[[-34.42,2.61,63.6],[-27.5,2.48,45.5],38,4/3,0],
 wulonglake:[[-918,2.15,573],[-914,2.1,503],36,4/3,0],
 quanlu:[[509.6,1.95,505],[425,5,522],40,1280/853,2],
 baotu:[[-824.6,2.53,1050.5],[-838,2.21,1047],46,1.54,0],
 wulong:[[-826,2.02,426.51],[-846,2.93,426.51],37,4/3,0],
 heihu:[[745,1.9,847],[752,3.5,877],28,1.5,0],
 kuanhou:[[780,16,798],[649,11,744],37,16/9,0],
 furong:[[-131.9,1.72,604.5],[-131.7,3.9,594],53,.75,0],
 parc66:[[-10,4.5,905],[-35,20,782],36,1.74,0],
 wangfu:[[-80.68,3.315,321.46],[-99.19,3.71,297.85],38.78,1280/852,0],
 chaoran:[[671,2.8,-508],[641,28.8,-539],55,16/9,2],
 daming:[[618,34,-536],[-38,3,-522],25,4/3,0],
 lixia:[[134.5,1.76,-449.7],[131.2,4.25,-466],35,4/3,0],
 baihua:[[-58,1.8,-100],[27,4.4,-97],31,4/3,0],
 jiefang:[[850,4.1,861],[798,12.6,805],35,1.5,0]
}
export function photoAngle(ctx,id,light,mode){
 const {renderer,scene,camera,air,lake}=ctx
 ctx.culling?.update(false,camera)
 const [pos,aim,fov,aspect,lighting]=Array.isArray(id)?id:viewpoints[id]
 const shot=new T.PerspectiveCamera(fov,aspect,.34,20000)
 shot.position.fromArray(pos);shot.lookAt(...aim);shot.updateMatrixWorld()
 const size=renderer.getSize(new T.Vector2()),ratio=renderer.getPixelRatio()
 const density=scene.fog.density
 try{
  renderer.setPixelRatio(1)
  const width=ctx.mobile?704:1280
  renderer.setSize(width,Math.round(width/aspect),false)
  ctx.mobile?.update(new T.Vector3(...aim),-1,lighting,false,20)
  light(lighting)
  scene.fog.density=lake.uniforms.fogDensity.value=.00081
  air.updateShadows(new T.Vector3(...aim),id==='daming'?760:110)
  renderer.shadowMap.needsUpdate=true
  lake.reflect(shot)
  ctx.finish.capture(shot)
  ctx.render(scene,shot)
  return renderer.domElement.toDataURL('image/jpeg',.94)
 }finally{
  renderer.setSize(size.x,size.y,false);renderer.setPixelRatio(ratio)
  light(mode)
  scene.fog.density=lake.uniforms.fogDensity.value=density
  // The controls will rebuild both shadow and reflection maps with
  // the live camera on the next frame, after restoring its target.
  renderer.shadowMap.needsUpdate=true
 }
}
