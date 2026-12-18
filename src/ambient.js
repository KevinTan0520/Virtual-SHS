import * as THREE from 'three';

// Screen-space contact shading, sampled in view-space metres. One depth-aware blur keeps
// it stable on the thin edges of window frames. The lite render path omits these passes.
const vertex = `
varying vec2 coords;
void main(){
  coords=uv;
  gl_Position=vec4(position.xy,0.,1.);
}`;

const depthFunctions = `
uniform highp sampler2D zmap;
uniform vec2 invSize;
uniform mat4 unproject;
varying vec2 coords;
// Match depth texels and the XY ray through their centres. A fractional-resolution
// pass otherwise samples an adjacent scanline when UV is exactly on a texel edge.
vec3 atPoint(ivec2 pixel){
  pixel=clamp(pixel,ivec2(0),textureSize(zmap,0)-1);
  vec2 uv=(vec2(pixel)+.5)*invSize;
  float depth=texelFetch(zmap,pixel,0).r;
  vec4 p=unproject*vec4(uv*2.-1.,depth*2.-1.,1.);
  return p.xyz/p.w;
}
float linearZ(vec2 uv){
  float z=textureLod(zmap,uv,0.).r;
  return -1./(unproject[2].w*(z*2.-1.)+unproject[3].w);
}
`;

const sample = `
${depthFunctions}
const float tau=6.2831853;
void main(){
  ivec2 at=ivec2(floor(coords*vec2(textureSize(zmap,0))));
  vec3 p=atPoint(at);
  if (p.z < -1520.) {gl_FragColor=vec4(1.);return;}
  vec3 r=atPoint(at+ivec2(1,0))-p;
  vec3 l=p-atPoint(at-ivec2(1,0));
  vec3 t=atPoint(at+ivec2(0,1))-p;
  vec3 b=p-atPoint(at-ivec2(0,1));
  vec3 normal=cross(abs(r.z)<abs(l.z)?r:l,abs(t.z)<abs(b.z)?t:b);
  vec3 n=normal*inversesqrt(max(dot(normal,normal),1.e-14));
  float mpp=(-p.z)*2.*unproject[1].y*invSize.y;
  float radius=clamp(2.5+mpp*9.,1.2,14.);
  float screenRadius=clamp(radius/mpp,8.,72.);
  float angle=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))))*tau;
  vec2 dir=vec2(cos(angle),sin(angle));
  const mat2 turn=mat2(-.737369,.67549,-.67549,-.737369);
  float acc=0.;
  for(int i=0;i<16;i++){
    float f=(float(i)+.6)/16.;
    dir=turn*dir;
    ivec2 offset=ivec2(round(dir*(1.25+f*f*screenRadius)));
    vec3 v=atPoint(at+offset)-p;
    float d2=dot(v,v);
    float a=max(0.,(dot(n,v)-.025-mpp*.053)*inversesqrt(max(d2,.00001))-.053);
    acc+=a*(1.-smoothstep(radius*radius*.06,radius*radius,d2));
  }
  gl_FragColor=vec4(vec3(clamp(1.-acc*.139,.34,1.)),1.);
}`;
const combine = `
${depthFunctions}
uniform sampler2D frame;
uniform sampler2D aoMap;
uniform float amount;
void main(){
  float z=linearZ(coords),sum=0.,n=0.;
  for(int i=-1;i<=1;i++){
    for(int j=-1;j<=1;j++){
      vec2 uv=coords+vec2(float(i),float(j))*invSize*1.24;
      float q=linearZ(uv);
      float weight=1./(1.+abs(q-z)*5.6/(.24-z*.0018));
      sum+=texture2D(aoMap,uv).r*weight;
      n+=weight;
    }
  }
  float occlusion=mix(1.,sum/max(.001,n),amount);
  vec3 rgb=texture2D(frame,coords).rgb;
  rgb*=mix(vec3(occlusion),vec3(occlusion*occlusion),.11);
  // Gently deepen midtones without crushing shadows or clipping white stucco.
  rgb=pow(max(rgb,vec3(0.)),vec3(1.045,1.038,1.035));
  float grey=dot(rgb,vec3(.2126,.7152,.0722));
  rgb=mix(vec3(grey),rgb,1.049);
  gl_FragColor=vec4(rgb,1.);
  #include <colorspace_fragment>
}`;

export function contactPass(renderer) {
  const depth = new THREE.DepthTexture(1, 1, THREE.UnsignedIntType);
  depth.minFilter = depth.magFilter = THREE.NearestFilter;
  const frame = new THREE.WebGLRenderTarget(1, 1, {
    samples: 4,
    depthTexture: depth,
    colorSpace: THREE.SRGBColorSpace,
  });
  const ambient = new THREE.WebGLRenderTarget(1, 1, { depthBuffer: false });
  const uniforms = {
    invSize: { value: new THREE.Vector2() },
    unproject: { value: new THREE.Matrix4() },
    zmap: { value: depth },
    frame: { value: frame.texture },
    aoMap: { value: ambient.texture },
    amount: { value: 1.0 },
  };
  const q = new THREE.Scene(),
    cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const shader = (fragmentShader) =>
    new THREE.ShaderMaterial({
      uniforms,
      vertexShader: vertex,
      fragmentShader,
      depthTest: false,
      depthWrite: false,
    });
  const m0 = shader(sample),
    m1 = shader(combine),
    plane = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m0);
  plane.frustumCulled = false;
  q.add(plane);
  return {
    setSize(w, h) {
      frame.setSize(w, h);
      ambient.setSize(Math.round(w * 0.75), Math.round(h * 0.75));
      uniforms.invSize.value.set(1 / w, 1 / h);
    },
    draw(scene, camera) {
      uniforms.unproject.value.copy(camera.projectionMatrixInverse);
      renderer.setRenderTarget(frame);
      renderer.render(scene, camera);
      renderer.setRenderTarget(ambient);
      plane.material = m0;
      renderer.render(q, cam);
      renderer.setRenderTarget(null);
      plane.material = m1;
      renderer.render(q, cam);
    },
  };
}
