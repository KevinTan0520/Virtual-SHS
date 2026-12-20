// All detail textures are procedural. No reference photos are distributed with the viewer.
export const shared = `
uniform sampler2D grain;
uniform sampler2D contact;
uniform float clockS;
uniform float clay;
uniform float twilight;
varying vec3 campusPos;
varying float surf;
float hash(vec2 p){
  vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
}
float noise2(vec2 p) {
  vec2 i=floor(p),f=fract(p);
  f=f*f*(3.0-2.0*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
float seams(vec2 p,vec2 lineWidth){
  vec2 aa=max(fwidth(p),vec2(.0001));
  vec2 distanceToEdge=abs(fract(p-.5)-.5);
  vec2 lines=(1.-smoothstep(lineWidth-aa*.5,lineWidth+aa*.5,distanceToEdge))*(1.-smoothstep(.15,.84,aa));
  return max(lines.x,lines.y);
}
`;

export const surface = `
vec3 point=campusPos;
vec3 norm=inverseTransformDirection(normal,viewMatrix);
vec3 eye=normalize(cameraPosition-point);
float farDist=distance(cameraPosition,point);
float cutoff=1.-smoothstep(40.,165.,farDist);
int k=int(surf+.5);
vec2 proj=abs(norm.y)>.60?point.xz:(abs(norm.z)>abs(norm.x)?point.xy:point.zy);
vec3 dust=texture2D(grain,proj*.061).rgb-.5;
vec2 siteuv=(point.xz+vec2(534.,370.))/vec2(768.,576.);
float ao=1.;
if(point.y<5.&&k!=13){
  ao=mix(texture2D(contact,clamp(siteuv,vec2(.0),vec2(1.))).r,1.,smoothstep(.05,4.8,point.y));
  if(norm.y<.37)ao=mix(ao,1.,.47);
}
vec3 light=reflectedLight.directDiffuse+reflectedLight.indirectDiffuse;
vec3 col=diffuseColor.rgb;
if(k==1||k==21){
  vec3 refl=reflect(-eye,norm);
  float f=pow(1.-max(0.,dot(norm,eye)),3.);
  float shine=smoothstep(-.35,.48,refl.y);
  vec2 v=vec2(refl.x+refl.z, refl.y);
  float scene=noise2(v*vec2(22.,7.)+point.xy*.13);
  float silhouettes=smoothstep(.12,.23,refl.y+(scene-.5)*.36);
  vec3 outside=mix(vec3(.06,.119,.09),vec3(.42,.67,.8),silhouettes);
  outside=mix(outside,vec3(.97,.6,.29),twilight*.54);
  vec3 interior=light*(.60+.18*scene);
  float shade=hash(floor(proj*vec2(.69,.27)));
  float blinds=smoothstep(.66,.70,shade)*.74;
  interior+=vec3(.07,.052,.035)*blinds;
  light=mix(interior,outside,.12+.16*shine+.19*f)+twilight*vec3(.42,.225,.08)*step(.52,shade);
  if(k==21){
    // The library stair tower and the atrium are continuous curtain walls.
    // Use one reflected skyline, without the classroom blinds between floors.
    float canopy=smoothstep(.035,.185,refl.y+(scene-.5)*.144);
    vec3 glassSky=mix(vec3(.042,.068,.079),vec3(.226,.389,.566),canopy);
    glassSky=mix(glassSky,vec3(.358,.207,.135),twilight*.42);
    vec3 glazing=(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse)*.78;
    light=mix(glazing,glassSky*(.85+.22*scene),.165+.064*shine+.32*f);
  }
}else if(k==2 || k==12){
  float patches=.5*noise2(proj*.24)+.35*noise2(proj*.09)+.15*noise2(proj*.87)-.46;
  float mottling=dust.x*.34+dust.y*.26+patches*(k==12?.25:.53);
  light*=1.+mottling;
  light+=vec3(.019,.021,.007)*max(norm.y,0.);
}else if(k==3||k==4){
  vec2 tile=proj*(k==4?vec2(2.65,5.):vec2(3.8,11.4));
  tile.x+=mod(floor(tile.y),2.)*.5;
  float joint=seams(tile,vec2(.019,.033));
  float grainCell=(hash(floor(tile))-.5)*(1.-smoothstep(.22,1.3,length(fwidth(tile))));
  light*=.995+grainCell*.165+dust.z*.2-joint*(k==4?.29:.24);
  if(k==4)light*=.96+.08*noise2(proj*.24);
}else if(k==5){
  light*=1.+dust.x*.086+dust.y*.064+(noise2(proj*.72)-.5)*.033;
}else if(k==6){
  light*=1.+dust.y*.3+dust.z*.26;
}else if(k==8){
  vec2 leafUV=point.xz+point.y*vec2(.42,.71);
  float leafNoise=texture2D(grain,leafUV*.026).g-.5;
  float speckle=noise2(leafUV*2.53)-.5;
  light*=1.+leafNoise*.49+.42*speckle+dust.x*.43;
  light+=col*vec3(.083,.071,.064)*(.7+.3*norm.y);
  light*=vec3(.87,.922,.947);
  light=mix(light,light*vec3(1.35,.86,.62),twilight*.38);
}else if(k==9){
  light*=.9+.36*noise2(proj*vec2(29.,1.7))+.24*dust.y;
}else if(k==10){
  vec2 uv=proj*(abs(norm.x)>abs(norm.z)?vec2(3.5,5.):vec2(5.,3.5));
  float line=seams(uv,vec2(.05,.024));
  light*=1.+dust.y*.11-.35*line+.12*sin(uv.x*6.283)*cutoff;
}else if(k==11){
  light+=vec3(.8,.59,.27)*(.38+twilight);
}else if(k==13){
  light=mix(light,vec3(.84,.85,.79),.46+smoothstep(180.,680.,farDist)*.35);
  light=mix(light,vec3(.47,.36,.27),twilight*.42);
}else if(k==14 || k==7){
  float caustic=noise2(proj*2.1+clockS*.2)*noise2(proj*.72-clockS*.44);
  light=mix(col,vec3(.36,.79,.86),caustic*.62);
}else if(k==15){
  light+=vec3(.1,.08,.055)*pow(max(.0,dot(reflect(-eye,norm),normalize(vec3(-.5,1.,.51)))),12.);
}else if(k==18){
  vec3 v=reflect(-eye,norm);
  vec3 metal=mix(vec3(.086,.082,.078),vec3(.53,.66,.72),smoothstep(-.09,.15,v.y));
  metal+=vec3(.29,.3,.28)*exp(-abs(v.y-.18)*9.);
  metal*=.75+.25*sin(7.*v.x-4.*v.z+2.);
  light=mix(light,metal,.74);
}else if(k==19){
  light=max(light+col*vec3(.19,.16,.13),col*vec3(.71,.69,.71));
  light*=1.+.083*dust.x+.08*dust.z;
}else if(k==20){
  vec2 st=proj+point.y*vec2(.48,.56);
  float textureNoise=texture2D(grain,st*.115).g-.5;
  float foliageShade=noise2(st*5.1)-.5;
  light=(light+.14*col)*(1.+textureNoise*.79+foliageShade*.46);
  light+=vec3(.085,.077,.043)*smoothstep(.25,.45,textureNoise);
}
if(clay>.5&&k!=7&&k!=14&&k!=13){
  vec3 illumination=clamp((reflectedLight.directDiffuse+reflectedLight.indirectDiffuse)/max(vec3(.012),col),.09,1.4);
  vec3 paper=(k==1||k==21)?vec3(.27,.37,.40):k==8?vec3(.5,.59,.50):k==2?vec3(.68,.72,.63):vec3(.85,.815,.73);
  light=illumination*paper;
}
vec3 outgoingLight = light*ao + totalEmissiveRadiance;
`;

export const waterShader = {
  name: 'Lake',
  uniforms: {
    tDiffuse: { value: null },
    color: { value: null },
    textureMatrix: { value: null },
    seconds: { value: 0 },
    warmth: { value: 0 },
    mirror: { value: 1 },
  },
  vertexShader: `
    uniform mat4 textureMatrix;
    varying vec4 vMirror;
    varying vec3 vPoint;
    void main(){
      vMirror=textureMatrix*vec4(position,1.);
      vPoint=(modelMatrix*vec4(position,1.)).xyz;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform float seconds,warmth,mirror;
    varying vec4 vMirror;
    varying vec3 vPoint;
    void main(){
      vec2 p=vPoint.xz;
      float a=sin(p.x*2.3+p.y*3.1+seconds*.92)+sin(p.y*6.2+sin(p.x*3.1)+seconds*1.71);
      float b=sin(p.x*4.1-p.y*5.61+seconds*1.48)+sin(p.x*3.36+p.y*2.69-seconds*.89);
      vec3 eye=normalize(cameraPosition-vPoint);
      float farM=length(cameraPosition-vPoint);
      float f=pow(1.-max(0.,eye.y),2.6);
      vec2 uv=vMirror.xy/max(vMirror.w,.001)+vec2(a*.002,b*.0037)*(1.-.72*smoothstep(40.,180.,farM));
      vec3 refl=texture2D(tDiffuse,uv).rgb;
      refl=mix(vec3(.43,.65,.73),refl,mirror);
      vec3 lake=mix(vec3(.037,.244,.223),vec3(.089,.277,.233),a*.24+.5);
      vec3 col=mix(lake,refl,.26+.55*f);
      col+=vec3(.68,.84,.83)*.13*pow(max(0.,a*b*.248),5.);
      col*=mix(vec3(1.),vec3(.79,.75,.73),warmth);
      gl_FragColor=vec4(col,1.);
      #include <colorspace_fragment>
    }`,
};

export const skyVertex = `
  varying vec3 dir;
  void main(){
    dir=position;
    vec4 mv=modelViewMatrix*vec4(position,0.);
    vec4 projected=projectionMatrix*mv;
    gl_Position=projected.xyww;
  }
`;
export const skyFragment = `
  varying vec3 dir;
  uniform float warmth;
  uniform vec3 sunDir;
  void main(){
    vec3 v=normalize(dir);
    float t=max(.0,v.y);
    float sun=pow(max(0.,dot(sunDir,v)),13.);
    vec3 horizon=mix(vec3(.716,.815,.83),vec3(.863,.552,.351),warmth);
    vec3 zenith=mix(vec3(.17,.48,.8),vec3(.21,.31,.53),warmth);
    vec3 color=mix(horizon,zenith,1.-exp(-3.3*t));
    color+=vec3(1.,.81,.51)*sun*.33;
    gl_FragColor=vec4(color,1.);
    #include <colorspace_fragment>
  }
`;
