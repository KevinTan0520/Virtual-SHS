import { reflections, skyLight } from './environment.js';
import { actorShadowShader } from './actor-shadow.js';

// All detail textures are procedural. No reference photos are distributed with the viewer.
export const shared = `
uniform sampler2D grain;
uniform sampler2D contact;
uniform float clockS;
uniform float clay;
uniform float twilight;
uniform vec3 sunDir;
varying vec3 campusPos;
varying float surf;
${reflections}
${actorShadowShader}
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
// Integrate narrow mortar lines over the pixel. Pass the derivatives from
// BEFORE staggering the brick courses so alternate rows stay equally sharp.
vec2 joints(vec2 edge,vec2 width,vec2 aa){
  vec2 d=abs(edge);
  vec2 coverage=(min(d+.5*aa,width)-max(d-.5*aa,-width))/aa;
  return clamp(coverage,0.,1.)*(1.-smoothstep(.34,.9,aa));
}
vec2 faceLight(vec3 n){
  return abs(n.y)>.60?sunDir.xz:(abs(n.z)>abs(n.x)?sunDir.xy:sunDir.zy);
}
`;

// Project fine aggregate in the same world-space basis as the colour detail.
// Mip filtering brings the perturbation back to zero at a distance.
export const surfaceNormal = `
int substrate=int(surf+.5);
if(clay<.5 && ((substrate>=3 && substrate<=6) || substrate==22 || substrate==24)){
  vec3 nWorld=inverseTransformDirection(normal,viewMatrix);
  bool topFace=abs(nWorld.y)>.60;
  bool front=abs(nWorld.z)>abs(nWorld.x);
  vec2 p=topFace?campusPos.xz:(front?campusPos.xy:campusPos.zy);
  vec2 grains=texture2D(grain,p*.122).rg-.5;
  float strength=substrate==5?.084:substrate==6?.25:substrate>=22?.19:.135;
  vec3 bump=topFace?vec3(grains.x,0.,grains.y):(front?vec3(grains,0.):vec3(0.,grains.yx));
  normal=normalize(normal+mat3(viewMatrix)*bump*strength);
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
// The footprint map represents indirect occlusion. Sun visibility already
// comes from the shadow map and reflected sky should stay bright near doors.
vec3 directSun=reflectedLight.directDiffuse;
#ifdef CAMPUS_HIGH
  directSun*=actorSunlight(point);
#endif
vec3 lit=directSun+reflectedLight.indirectDiffuse*ao;
vec3 light=lit;
vec3 col=diffuseColor.rgb;
if(clay>.5&&k!=7&&k!=14&&k!=13){
  vec3 illumination=clamp(lit/max(vec3(.012),col),.09,1.4);
  vec3 paper=(k==1||k==21)?vec3(.27,.37,.40):k==8?vec3(.5,.59,.50):k==2?vec3(.68,.72,.63):vec3(.85,.815,.73);
  light=illumination*paper;
}else if(k==1||k==21){
  vec3 refl=reflect(-eye,norm);
  float f=pow(clamp(1.-dot(norm,eye),0.,1.),3.);
  float shine=smoothstep(-.35,.48,refl.y);
  #ifdef CAMPUS_HIGH
    vec3 outside=reflectionLight(point,refl,.17);
    float solar=pow(clamp(dot(refl,sunDir),0.,1.),220.);
    outside+=vec3(.92,.77,.56)*solar*smoothstep(.0,.035,dot(directSun,vec3(1.)));
  #else
    float scene=noise2(vec2(refl.x+refl.z,refl.y)*vec2(22.,7.)+proj*.13);
    float silhouettes=smoothstep(.12,.23,refl.y+(scene-.5)*.36);
    vec3 outside=mix(vec3(.06,.119,.09),vec3(.42,.67,.8),silhouettes);
    outside=mix(outside,vec3(.97,.6,.29),twilight*.54);
  #endif
  if(k==21){
    // Continuous curtain walls have no classroom blinds between floors.
    light=mix(lit*.78,outside*vec3(.48,.64,.78),.24+.09*shine+.35*f);
  }else{
    vec2 room=proj*vec2(.61,.265);
    float visible=1.-smoothstep(.23,.88,length(fwidth(room)));
    float shade=hash(floor(room));
    float blinds=smoothstep(.61,.73,shade);
    vec3 interior=lit*(.65+.13*shade)+vec3(.058,.048,.035)*blinds;
    interior+=twilight*vec3(.32,.159,.056)*smoothstep(.49,.59,shade);
    interior=mix(lit*.715+vec3(.02,.016,.012)+twilight*vec3(.147,.074,.026),interior,visible);
    light=mix(interior,outside*vec3(.73,.87,.94),.14+.132*shine+.30*f);
  }
}else if(k==2 || k==12){
  float patches=.5*noise2(proj*.24)+.35*noise2(proj*.09)+.15*noise2(proj*.87)-.49;
  float mottling=dust.x*.34+dust.y*.26+patches*(k==12?.25:.53);
  #ifdef CAMPUS_HIGH
    vec2 stems=vec2(.8*proj.x+.6*proj.y,.8*proj.y-.6*proj.x);
    vec2 blade=texture2D(grain,stems*vec2(.172,.051)).rg-.5;
    mottling+=cutoff*(blade.x*.28+blade.y*.17);
    light*=mix(vec3(.96,.97,1.04),vec3(1.06,1.035,.96),smoothstep(-.23,.23,patches));
  #endif
  light*=1.+mottling;
  light+=vec3(.019,.021,.007)*max(norm.y,0.);
}else if(k==3||k==4){
  vec2 tile=proj*(k==4?vec2(2.65,5.):vec2(3.8,11.4));
  vec2 aa=max(fwidth(tile),vec2(.0001));
  tile.x+=mod(floor(tile.y),2.)*.5;
  vec2 edge=fract(tile+.5)-.5;
  vec2 mortar=k==4?vec2(.011,.021):vec2(.018,.049);
  vec2 seam=joints(edge,mortar,aa);
  float joint=max(seam.x,seam.y);
  float grainCell=(hash(floor(tile))-.5)*(1.-smoothstep(.19,.82,length(aa)));
  light*=1.+grainCell*.192+dust.z*.18-joint*(k==4?.33:.24);
  if(k==4)light*=.96+.08*noise2(proj*.24);
  #ifdef CAMPUS_HIGH
    // Sun-facing edges on a small chamfer. Filter the bevel before the seam.
    vec2 edgeLight=1.-smoothstep(mortar,mortar*2.5+aa*.4,abs(edge));
    edgeLight*=sign(edge)*(1.-seam)*(1.-smoothstep(.03,.21,aa));
    light-=directSun*(.31*dot(edgeLight,faceLight(norm)));
    vec2 grit=texture2D(grain,proj*.204).rg-.5;
    float gloss=pow(max(0.,dot(reflect(-eye,norm),sunDir)),11.);
    light+=directSun*gloss*(.049+grit.x*.034)*(1.-joint);
    light*=1.+cutoff*(.14*grit.y-.075*smoothstep(.23,.47,grit.x));
    if(k==3)light=mix(light,lit*vec3(.93,1.18,1.31),joint*.43);
  #endif
}else if(k==5){
  light*=1.+dust.x*.086+dust.y*.064+(noise2(proj*.72)-.5)*.033;
  #ifdef CAMPUS_HIGH
    vec2 grains=texture2D(grain,proj*.256).rg-.5;
    float stain=(1.-smoothstep(.05,1.17,point.y))*(1.-abs(norm.y));
    float weather=stain*(.046+.054*noise2(proj*vec2(2.12,.4)));
    light*=1.-weather+cutoff*(grains.x*.093-.08*smoothstep(.245,.48,grains.y));
    light+=directSun*(.043*pow(max(0.,dot(reflect(-eye,norm),sunDir)),8.));
  #endif
}else if(k==6){
  light*=1.+dust.y*.3+dust.z*.26;
  #ifdef CAMPUS_HIGH
    vec2 aggregate=texture2D(grain,proj*.256).rg-.5;
    light*=.97+.06*noise2(proj*.42)+cutoff*(.24*aggregate.x+.22*aggregate.y);
  #endif
}else if(k==22||k==24){
  #ifdef CAMPUS_HIGH
    vec2 flecks=texture2D(grain,proj*.197).rg-.5;
    float granules=.24*dust.x+.14*dust.y+.29*flecks.x+.12*flecks.y;
    light*=1.+cutoff*granules+.052*(noise2(proj*.52)-.5);
  #endif
}else if(k==8){
  vec2 leafUV=point.xz+point.y*vec2(.42,.71);
  float leafNoise=texture2D(grain,leafUV*.026).g-.5;
  float speckle=(noise2(leafUV*2.53)-.5)*(1.-smoothstep(.12,.53,length(fwidth(leafUV))));
  light*=1.+leafNoise*.49+.42*speckle+dust.x*.43;
  light+=col*vec3(.083,.071,.064)*(.7+.3*norm.y);
  light*=vec3(.87,.922,.947);
  float through=pow(max(0.,-dot(eye,sunDir)),3.)*(.36+.64*max(0.,-dot(norm,sunDir)));
  light+=col*vec3(.38,.31,.131)*through*(.84+.23*speckle);
  light=mix(light,light*vec3(1.35,.86,.62),twilight*.38);
}else if(k==9){
  vec2 bark=proj*vec2(29.,1.7);
  float rings=(noise2(bark)-.5)*(1.-smoothstep(.25,1.1,length(fwidth(bark))));
  light*=1.08+.36*rings+.24*dust.y;
}else if(k==10){
  vec2 uv=proj*(abs(norm.x)>abs(norm.z)?vec2(3.5,5.):vec2(5.,3.5));
  vec2 aa=max(fwidth(uv),vec2(.0001));
  vec2 line=joints(fract(uv+.5)-.5,vec2(.05,.024),aa);
  float ridge=.12*sin(uv.x*6.283)*(1.-smoothstep(.18,.76,aa.x));
  light*=1.+dust.y*.11-.35*max(line.x,line.y)+ridge*cutoff;
}else if(k==11){
  light+=vec3(.8,.59,.27)*(.38+twilight);
}else if(k==13){
  light=mix(light,vec3(.84,.85,.79),.46+smoothstep(180.,680.,farDist)*.35);
  light=mix(light,vec3(.47,.36,.27),twilight*.42);
}else if(k==14 || k==7){
  float caustic=noise2(proj*2.1+clockS*.2)*noise2(proj*.72-clockS*.44);
  light=mix(col,vec3(.36,.79,.86),caustic*.62);
}else if(k==15||k==18){
  vec3 v=reflect(-eye,norm);
  float edge=pow(clamp(1.-dot(eye,norm),0.,1.),3.);
  #ifdef CAMPUS_HIGH
    vec3 env=reflectionLight(point,v,k==18?.47:.72);
  #else
    vec3 env=mix(vec3(.086,.082,.078),vec3(.53,.66,.72),smoothstep(-.09,.15,v.y));
    env*=mix(vec3(1.),vec3(1.1,.79,.54),twilight);
  #endif
  float flash=pow(clamp(dot(v,sunDir),0.,1.),k==18?62.:23.);
  if(k==18)light=mix(lit,env,.56+.24*edge);
  else light=mix(lit,env*sqrt(col),.21+.36*edge);
  light+=directSun*(.46*flash);
}else if(k==19){
  light=max(light+col*vec3(.19,.16,.13),col*vec3(.71,.69,.71));
  light*=1.+.083*dust.x+.08*dust.z;
}else if(k==20){
  vec2 st=proj+point.y*vec2(.48,.56);
  float textureNoise=texture2D(grain,st*.115).g-.5;
  float foliageShade=(noise2(st*5.1)-.5)*(1.-smoothstep(.05,.21,length(fwidth(st))));
  light=(light+.14*col)*(1.+textureNoise*.79+foliageShade*.46);
  light+=vec3(.085,.077,.043)*smoothstep(.25,.45,textureNoise);
}
vec3 outgoingLight = light + totalEmissiveRadiance;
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
    #ifdef CAMPUS_HIGH
      #include <common>
      #include <shadowmap_pars_vertex>
    #endif
    void main(){
      vMirror=textureMatrix*vec4(position,1.);
      vec4 worldPosition=modelMatrix*vec4(position,1.);
      vPoint=worldPosition.xyz;
      #ifdef CAMPUS_HIGH
        vec3 transformedNormal=normalMatrix*normal;
        #include <shadowmap_vertex>
      #endif
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform float seconds,warmth,mirror;
    varying vec4 vMirror;
    varying vec3 vPoint;
    #ifdef CAMPUS_HIGH
      uniform sampler2D shore,grain;
      uniform vec4 shoreUV;
      uniform vec3 sunDir;
      uniform bool receiveShadow;
      #include <common>
      #include <packing>
      #include <shadowmap_pars_fragment>
      #include <shadowmask_pars_fragment>
    #endif
    void main(){
      vec2 p=vPoint.xz;
      vec3 eye=normalize(cameraPosition-vPoint);
      float farM=length(cameraPosition-vPoint);
      #ifdef CAMPUS_HIGH
      // Crossed wave trains, wind ripples and their view-dependent reflection.
      // Attenuate the shortest waves before they become subpixel on the far bank.
      vec2 q=mat2(.8,-.6,.6,.8)*p;
      float swell=sin(q.x*1.19+q.y*.39+seconds*.93);
      vec2 waves=vec2(sin(q.x*3.47+seconds*1.45+swell),sin(q.y*4.13-seconds*1.63-.8*swell));
      float detail=1.-smoothstep(.04,.37,length(fwidth(q)));
      vec2 grainWave=texture2D(grain,p*.018+seconds*vec2(.00068,-.0011)).rg-.5;
      vec2 ripple=sin(vec2(8.7,12.4)*q.yx+waves*1.9+vec2(2.37,-2.78)*seconds);
      vec2 slope=(waves+.42*swell+detail*(ripple*.44+grainWave*.74))*.028;
      vec3 normal=normalize(vec3(slope.x,1.,slope.y));
      float facing=clamp(dot(normal,eye),0.,1.);
      float fresnel=pow(1.-facing,3.2);
      vec3 sky=mix(vec3(.38,.62,.73),vec3(.74,.41,.23),warmth);
      vec3 reflected=sky;
      float blend=mirror*(1.-smoothstep(120.,180.,farM));
      if(blend>0.){
        vec2 uv=vMirror.xy/max(vMirror.w,.001);
        vec2 flow=vec2(-viewMatrix[0].x,-viewMatrix[2].x);
        vec2 distort=vec2(dot(flow,slope),dot(vec2(flow.y,-flow.x),slope));
        uv+=distort*vec2(.059,.123)*(1.-.75*smoothstep(30.,130.,farM));
        reflected=mix(sky,texture2D(tDiffuse,clamp(uv,.001,.999)).rgb,blend);
      }
      // Water depth changes scattering, but only direct light is blocked
      // by the bridge and trees. Keep the image of the sky in their shadows.
      float depth=texture2D(shore,p*shoreUV.xy+shoreUV.zw).r;
      float shallows=1.-smoothstep(.03,.96,depth+.033*swell);
      float sunlit=getShadowMask();
      vec3 lake=mix(vec3(.029,.184,.166),vec3(.141,.321,.228),shallows);
      lake*=.95+.042*swell+.035*waves.y+.05*grainWave.r;
      lake*=mix(vec3(.56,.71,.79),vec3(1.),sunlit)*mix(vec3(1.),vec3(.91,.77,.66),warmth);
      float rim=smoothstep(0.,.25,depth);
      vec3 col=mix(lake,reflected,.19+.61*fresnel);
      col*=.72+.28*rim;
      float glint=max(0.,dot(reflect(-eye,normal),sunDir));
      vec3 sunColor=mix(vec3(1.,.9,.72),vec3(1.,.54,.22),warmth);
      col+=sunColor*sunlit*(.27*pow(glint,58.)+1.8*pow(glint,490.));
      #else
      float a=sin(p.x*2.3+p.y*3.1+seconds*.92)+sin(p.y*6.2+sin(p.x*3.1)+seconds*1.71);
      float b=sin(p.x*4.1-p.y*5.61+seconds*1.48)+sin(p.x*3.36+p.y*2.69-seconds*.89);
      float f=pow(1.-max(0.,eye.y),2.6);
      vec2 uv=vMirror.xy/max(vMirror.w,.001)+vec2(a*.002,b*.0037)*(1.-.72*smoothstep(40.,180.,farM));
      vec3 refl=texture2D(tDiffuse,uv).rgb;
      refl=mix(vec3(.43,.65,.73),refl,mirror);
      vec3 lake=mix(vec3(.037,.244,.223),vec3(.089,.277,.233),a*.24+.5);
      vec3 col=mix(lake,refl,.26+.55*f);
      col+=vec3(.68,.84,.83)*.13*pow(max(0.,a*b*.248),5.);
      col*=mix(vec3(1.),vec3(.79,.75,.73),warmth);
      #endif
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
  ${skyLight}
  #ifdef CAMPUS_HIGH
    uniform sampler2D grain;
    // Smooth the noise lattice in a fixed sky direction. Clouds stay put
    // when walking, and the lake camera sees the same sky as the viewer.
    float cloudLayer(vec2 p){
      vec2 f=fract(p);
      vec2 uv=floor(p)+f*f*(3.-2.*f)+.5;
      return textureLod(grain,uv/vec2(textureSize(grain,0)),0.).r;
    }
  #endif
  void main(){
    vec3 v=normalize(dir);
    vec3 color=skyLight(v,sunDir,warmth);
    float sun=clamp(dot(sunDir,v),0.,1.);
    float disc=smoothstep(.99984,.99993,sun);
    color+=mix(vec3(1.,.93,.75),vec3(1.,.64,.34),warmth)*(.39*pow(sun,120.)+1.6*disc);
    #ifdef CAMPUS_HIGH
      if(v.y>.022){
        vec2 p=v.xz*vec2(1.67,2.39)/(v.y+.135)+vec2(83.81,27.14);
        mat2 turn=mat2(1.84,1.13,-1.13,1.84);
        float haze=.52*cloudLayer(p)+.27*cloudLayer(turn*p)
                  +.145*cloudLayer(turn*turn*p)+.065*cloudLayer(turn*turn*turn*p);
        float cover=smoothstep(.535,.779,haze)*smoothstep(.024,.225,v.y);
        vec3 veil=mix(vec3(.95,.957,.966),vec3(.937,.658,.486),warmth);
        color=mix(color,veil,cover*(.52-.33*disc));
      }
    #endif
    gl_FragColor=vec4(color,1.);
    #include <colorspace_fragment>
  }
`;
