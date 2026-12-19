// Each fish has a distinct curved spine, forked caudal fin and pectoral fins.
// A shared vertex shader swims each through a short circular arc, so the pool
// camera and the reflection pass can both use the same mesh.
import * as T from 'three'
import {yards} from './spring-book.js'
import {fish} from './wulong-park.js'

export function moatFish(g){
 // Stay between the timber walk and the east edge of Yong'an pool.
 const site=yards.yardYongan
 for(let i=0;i<8;i++){
  const x=site.x+.562+.453*Math.cos(2.4*i)
  fish(g,x,site.z-1.563+i*.225,2.31*i,.202+.025*Math.sin(4*i),i+1)
 }
 for(const [x,z,w,d,n] of [[663.73,876.24,1.73,1.18,21],[578.98,870.23,1.32,1.73,13],
                            [783.50,847.69,2.28,.95,11]]){
  for(let i=0;i<n;i++){
   const a=i*2.4,r=Math.sqrt((i+.6)/n)
   fish(g,x+w*r*Math.cos(a),z+d*r*Math.sin(a),a*1.127,.197+.112*Math.cos(i*3.48),i)
  }
 }
}
export function swimming(scene,g,lake){
 moatFish(g)
 const geo=new T.BufferGeometry()
 for(const [name,arr,width] of [['position',g.vertices,3],['color',g.colors,3],['swim',g.motion,4]]){
  geo.setAttribute(name,new T.Float32BufferAttribute(arr,width))
 }
 geo.setIndex(g.index)
 const mat=new T.ShaderMaterial({
  uniforms:{time:lake.uniforms.time,sun:lake.uniforms.sunCol,water:lake.uniforms.base},
  side:T.DoubleSide,vertexColors:true,depthWrite:false,transparent:true,
  vertexShader:`
   attribute vec4 swim;
   uniform float time;
   varying vec3 pigment;
   varying float alpha;
   mat2 turn(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
   void main(){
    vec2 delta=turn(swim.z)*(position.xz-swim.xy);
    float len=swim.w,phase=swim.z*11.+len;
    float tail=smoothstep(-.21,.54,delta.x/len);
    delta.y+=.127*len*tail*sin(time*7.3+phase-6.*tail);
    float sense=cos(phase)>0.?1.:-1.;
    float radius=sense*(.14+.43*len);
    float theta=sense*(time*(.31+.13*cos(phase))+.14*sin(time*1.1+phase));
    vec2 pivot=vec2(0.,radius);
    vec2 p=swim.xy+turn(-swim.z)*(turn(theta)*(delta+pivot)-pivot);
    vec4 view=modelViewMatrix*vec4(p.x,position.y,p.y,1.);
    alpha=(.55+.14*cos(time*1.7+phase))*(1.-smoothstep(19.,82.,-view.z));
    pigment=color;
    gl_Position=projectionMatrix*view;
   }`,
  fragmentShader:`
   uniform vec3 water,sun;
   varying vec3 pigment;
   varying float alpha;
   void main(){
    gl_FragColor=vec4(mix(water,pigment*(.14+.9*sun),.88),alpha);
    #include <colorspace_fragment>
   }`
 })
 scene.add(new T.Mesh(geo,mat))
}
