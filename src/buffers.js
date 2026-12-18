import {BufferAttribute,Float32BufferAttribute} from 'three'

// Keep positions and arbitrary repeat coordinates at full precision for
// collision, large-world transforms and tiled surfaces. Normalized integers
// are decoded by WebGL without an extra attribute or shader instruction.
export function unitAttribute(values,width,signed=false){
 const limit=signed?32767:65535
 const packed=signed?new Int16Array(values.length):new Uint16Array(values.length)
 for(let i=0;i<values.length;i++){
  const v=values[i]
  if(!Number.isFinite(v)||v<(signed?-1:0)||v>1)return new Float32BufferAttribute(values,width)
  packed[i]=Math.round(v*limit)
 }
 return new BufferAttribute(packed,width,true)
}
export function normals(geometry){
 geometry.computeVertexNormals()
 geometry.setAttribute('normal',unitAttribute(geometry.attributes.normal.array,3,true))
}
