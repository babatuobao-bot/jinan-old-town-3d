import * as T from 'three'

// Approximate viewpoints chosen by comparing the photo framing to the model.
// Coordinates are model metres. No EXIF camera position is assumed.
const viewpoints={
 wangfu:[[-80.68,3.315,321.46],[-99.19,3.71,297.85],38.78,1280/852,0],
 chaoran:[[671,2.8,-508],[641,28.8,-539],55,16/9,2],
 daming:[[618,34,-536],[-38,3,-522],25,4/3,0],
 lixia:[[134.5,1.76,-449.7],[131.2,4.25,-466],35,4/3,0],
 baihua:[[-58,1.8,-100],[27,4.4,-97],31,4/3,0],
 jiefang:[[850,4.1,861],[798,12.6,805],35,1.5,0]
}
export function photoAngle(ctx,id,light,mode){
 const {renderer,scene,camera,air,lake}=ctx
 const [pos,aim,fov,aspect,lighting]=viewpoints[id]
 const shot=new T.PerspectiveCamera(fov,aspect,.34,20000)
 shot.position.fromArray(pos);shot.lookAt(...aim);shot.updateMatrixWorld()
 const size=renderer.getSize(new T.Vector2()),ratio=renderer.getPixelRatio()
 const density=scene.fog.density
 try{
  renderer.setPixelRatio(1)
  renderer.setSize(1280,Math.round(1280/aspect),false)
  light(lighting)
  scene.fog.density=lake.uniforms.fogDensity.value=.00081
  air.updateShadows(new T.Vector3(...aim),id==='daming'?760:110)
  renderer.shadowMap.needsUpdate=true
  lake.reflect(shot)
  renderer.render(scene,shot)
  return renderer.domElement.toDataURL('image/jpeg',.94)
 }finally{
  renderer.setPixelRatio(ratio);renderer.setSize(size.x,size.y,false)
  light(mode)
  scene.fog.density=lake.uniforms.fogDensity.value=density
  lake.reflect(camera)
  renderer.render(scene,camera)
 }
}
