// Tiled four-channel detail: stone mottling, coarse and fine aggregate,
// and directionally stretched wood fibre. No third-party material files.
import * as T from 'three'
function grain(){
 const N=256,bytes=new Uint8Array(4*N*N)
 let seed=617942
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const grid=Float32Array.from({length:N*N},random)
 const noise=(x,y,n)=>{
  const X=Math.floor(x),Y=Math.floor(y),mask=n-1
  const a=(x-X)**2*(3-2*(x-X)),b=(y-Y)**2*(3-2*(y-Y))
  const row=j=>grid[(X&mask)+(j&mask)*N]*(1-a)+grid[((X+1)&mask)+(j&mask)*N]*a
  return row(Y)*(1-b)+row(Y+1)*b
 }
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  const u=x/N,v=y/N,i=(x+y*N)*4
  const n=f=>noise(u*f,v*f,f)
  const long=.51*n(4)+.29*n(8)+.14*n(16)+.06*n(64)
  const p=random(),q=n(64),vane=2.4*(n(4)-.5)+1.1*n(8)+.46*n(16)
  bytes[i]=long*255
  bytes[i+1]=(.4*q+.28*n(128)+.32*p)*255
  bytes[i+2]=(p<.083?.08:Math.min(1,p*.52+.3*n(32)+.26*q))*255
  bytes[i+3]=255*(.22*p+.45*noise(u*128+vane,v*8,128)+.33*(.5+.5*Math.sin(2*Math.PI*(u*39+vane))))
 }
 const tex=new T.DataTexture(bytes,N,N)
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter
 tex.magFilter=T.LinearFilter;tex.anisotropy=4;tex.needsUpdate=true
 return tex
}
export function streetFinish(){
 const detail=grain(),darkness={value:0}
 // Use physical metre UVs on both sides of the street; lettering keeps
 // the original atlas coordinates and is exempt from stone/wood effects.
 function finish(mat,kind){
  mat.customProgramCacheKey=()=>kind+'-furong-finish'
  mat.onBeforeCompile=s=>{
   s.uniforms.fDetail={value:detail};s.uniforms.fNight=darkness
   s.vertexShader='varying vec3 localLane, laneNormal;\n'+s.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     vec3 world=(modelMatrix*vec4(position,1.)).xyz;
     vec2 pos=world.xz-vec2(-131.75,594.);
     localLane=vec3(dot(pos,vec2(.997879,-.065096)),world.y,dot(pos,vec2(-.065096,-.997879)));
     vec3 n=mat3(modelMatrix)*normal;
     laneNormal=vec3(dot(n.xz,vec2(.997879,-.065096)),n.y,dot(n.xz,vec2(-.065096,-.997879)));
   `)
   s.fragmentShader=`varying vec3 localLane,laneNormal;
    uniform sampler2D fDetail;
    uniform float fNight;
    `+s.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     vec3 N=abs(laneNormal);
     vec2 tile=floor(vMapUv*4.);
     float slot=tile.x+4.*(3.-tile.y);
     bool wood=slot<.5 && vColor.r>vColor.g*1.29 && vColor.r>.042;
     bool stone=slot==2.||slot==7.||(slot<.5&&!wood&&vColor.b>.09);
     bool glassPane=${kind==='shops'?'((slot==3.&&fract(vMapUv.x*4.)<.5)||slot==4.||slot==6.)':'false'};
     bool road=(localLane.y<.196 && N.y>.76 && abs(localLane.x)<3.24);
     vec2 st=N.y>.7?localLane.xz:vec2(N.x>N.z?localLane.z:localLane.x,localLane.y);
     vec4 patina=texture2D(fDetail,st*.512);
     vec4 grit=texture2D(fDetail,st*1.97+patina.rg*.0013);
     float fibre=texture2D(fDetail,st*vec2(1.74,.54)).a;
     float grain=(grit.b-.5)*.41+(patina.g-.5)*.45+(patina.r-.5)*.35;
     float height=0.;
     float closeness=1.-smoothstep(14.,48.,length(vViewPosition));
     if(stone||road){
      // Damp discoloration and rubbed step edges, independent of UV islands.
      float base=1.-smoothstep(.29,.57+patina.r*.43,localLane.y);
      float erosion=max(0.,.39-grit.b);
      float age=(road?.98:1.)-base*(road?.035:.24)-erosion*.32;
      diffuseColor.rgb*=max(.28,age+grain*(road?.7:.83)*closeness);
      diffuseColor.rgb*=mix(vec3(1.),vec3(.87,.938,.93),base);
      height=(.00112*(grit.b-.5)+.0031*(patina.g-.5)+.008*patina.r);
     }else if(wood){
      diffuseColor.rgb*=1.+(fibre-.51)*.5+(patina.r-.51)*.27;
      diffuseColor.rgb+=vec3(.048,.03,.012)*max(0.,grit.g-.59);
      height=.0022*(fibre-.5);
     }
    `).replace('#include <roughnessmap_fragment>',`
     #include <roughnessmap_fragment>
     if(glassPane)roughnessFactor=.19;
     else if(wood)roughnessFactor=.42+patina.g*.25;
     else if(road)roughnessFactor=.35+patina.r*.49;
     else if(stone)roughnessFactor=.67+.28*patina.g;
    `).replace('#include <normal_fragment_maps>',`
     #include <normal_fragment_maps>
     vec3 ddx=dFdx(-vViewPosition),ddy=dFdy(-vViewPosition);
     vec3 tx=cross(ddy,normal),ty=cross(normal,ddx);
     float area=dot(ddx,tx);
     vec3 slope=(tx*dFdx(height)+ty*dFdy(height))*sign(area)/max(abs(area),1.e-7);
     normal=normalize(normal-clamp(slope,vec3(-.31),vec3(.31))*closeness);
    `).replace('#include <emissivemap_fragment>',`
     #include <emissivemap_fragment>
     if(glassPane){
      vec3 reflection=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
      float fres=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
      float top=smoothstep(.27,.4,reflection.y+.11*sin(reflection.x*11.));
      vec3 reflected=mix(vec3(.115,.083,.065),vec3(.44,.62,.79),top);
      totalEmissiveRadiance+=reflected*(.13+.54*fres)*(1.-fNight*.87);
     }
     // Low-cost pools of warm light, faded outside the food stalls.
     if(fNight>.001){
      float s=localLane.z;
      float lit=1.-.87*smoothstep(185.,207.,s)+.7*smoothstep(213.,220.,s)-.7*smoothstep(267.,277.,s)+.8*smoothstep(298.,308.,s);
      float side=localLane.x<0.?0.:1.;
      float bulb=mod(s+side*2.1,4.3)-2.15;
      vec3 q=vec3(abs(localLane.x)-1.98,localLane.y-1.74,bulb);
      float bounce=.7/(1.+dot(q,q)*.57)*lit*(road?1.48:.84);
      float glow=.14*pow(max(0.,1.-abs(q.x)*.46),3.);
      float rim=1.-smoothstep(3.6,6.,localLane.y);
      totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.51,.19)*(bounce+glow)*fNight*rim;
     }
    `)
  }
 }
 return {finish,mode:m=>{darkness.value=[0,.42,1][m]}}
}
