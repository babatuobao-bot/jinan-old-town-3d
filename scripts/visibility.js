import {makeLandmark} from '../src/landmarks.js'

// Measure each landmark once during the build. A mall can extend all the way
// across a street even if its origin lies in a different visibility cell.
export function footprints(city){
 const result={}
 for(const key of Object.keys(city.landmarks)){
  const mesh=makeLandmark(key).children[0]
  const geometry=mesh.geometry
  geometry.computeBoundingBox()
  const {min,max}=geometry.boundingBox
  const limits=[Math.floor(min.x),Math.floor(min.z),Math.ceil(max.x),Math.ceil(max.z)]
  if(!limits.every(Number.isFinite))throw Error('Missing bounds for '+key)
  result[key]=limits
  geometry.dispose();mesh.material.dispose()
 }
 return result
}
