import * as THREE from 'three';
import { M, guardHeights } from './materials.js';
import { reflections } from './environment.js';

// Split only the see-through surfaces from each building. They share the
// vertex buffers with the opaque shell but do not write depth or cast shadows.
export function glazingMaterial(twilight, clay, sunDir, high = false, campusEnv) {
  const material = new THREE.ShaderMaterial({
    defines: high ? { CAMPUS_HIGH: 1 } : {},
    uniforms: high ? { twilight, clay, sunDir, campusEnv } : { twilight, clay },
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    vertexShader: `
      attribute float surfaceID;
      attribute float paneHeight;
      varying float isRail;
      varying float h;
      varying vec3 pos;
      varying vec3 n;
      void main(){
        pos=position;
        n=normal;
        h=paneHeight;
        isRail=1.-step(16.5,surfaceID);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      uniform float twilight,clay;
      uniform vec3 sunDir;
      ${reflections}
      varying float isRail;
      varying float h;
      varying vec3 pos;
      varying vec3 n;
      void main(){
        vec3 eye=normalize(cameraPosition-pos);
        vec3 ray=reflect(-eye,n);
        float fresnel=pow(clamp(1.-abs(dot(eye,n)),0.,1.),3.);
        float sky=smoothstep(-.24,.64,ray.y);
        vec3 color=mix(vec3(.048,.096,.13),vec3(.178,.277,.368),sky);
        float opacity=.51+.155*fresnel;
        if(isRail>.5){
          float frost=1.-smoothstep(.02,.85,h);
          vec2 q=vec2(pos.x+pos.z,pos.y)*39.;
          float dots=1.-smoothstep(.19,.35,length(fract(q)-.5));
          float fade=1.-smoothstep(.15,.74,length(fwidth(q)));
          frost=mix(frost,dots,fade*.64*frost);
          opacity=.115+.5*frost+.18*fresnel;
          color=mix(vec3(.19,.32,.35),vec3(.56,.87,.91),.38*sky+.62*frost);
        }
        color=mix(color,vec3(.53,.39,.3),twilight*.4);
        #ifdef CAMPUS_HIGH
          vec3 outside=reflectionLight(pos,ray,.21);
          float amount=mix(.30,.17,isRail)+.38*fresnel;
          color=mix(color,outside*vec3(.74,.85,.93),amount);
          color+=vec3(.76,.59,.35)*pow(clamp(dot(ray,sunDir),0.,1.),280.)*.43;
        #endif
        color=mix(color,vec3(.43,.53,.54),clay);
        gl_FragColor=vec4(color,opacity);
        #include <colorspace_fragment>
      }`,
  });
  material.forceSinglePass = true;
  return material;
}

export function extractGlazing(buffers, geometry) {
  const { i, m } = buffers;
  if (!m.includes(M.GUARD) && !m.includes(M.CURTAIN)) return null;
  const solid = [],
    panes = [];
  const ht = guardHeights(buffers) ?? new Uint8Array(m.length);
  for (let k = 0; k < i.length; k += 3) {
    const a = i[k],
      b = i[k + 1],
      c = i[k + 2];
    if (m[a] === M.GUARD || m[a] === M.CURTAIN) {
      panes.push(a, b, c);
    } else solid.push(a, b, c);
  }
  geometry.setIndex(solid);
  const sheet = new THREE.BufferGeometry();
  for (const key of ['position', 'normal', 'surfaceID']) sheet.setAttribute(key, geometry.getAttribute(key));
  sheet.setAttribute('paneHeight', new THREE.BufferAttribute(ht, 1));
  sheet.setIndex(panes);
  sheet.boundingSphere = geometry.boundingSphere.clone();
  return sheet;
}
