import * as THREE from 'three';

// A metre grid in the same coordinates as the ground contact map. Project only
// roof-sized triangles. Small trim should not become a whole skyline pixel.
function elevation(model) {
  const roofs = new Float32Array(768 * 576),
    trees = new Float32Array(roofs.length);
  for (const { layer, p, i } of model.parts) {
    if (layer !== 'buildings') continue;
    for (let j = 0; j < i.length; j += 3) {
      const a = i[j] * 3,
        b = i[j + 1] * 3,
        c = i[j + 2] * 3;
      const x = p[a] + 534,
        z = p[a + 2] + 370;
      const u = p[b] - p[a],
        v = p[b + 2] - p[a + 2];
      const s = p[c] - p[a],
        t = p[c + 2] - p[a + 2];
      const area = s * v - t * u;
      if (area < 0.6) continue;
      const lo = Math.max(0, Math.floor(x + Math.min(0, u, s))),
        hi = Math.min(768, x + Math.max(0, u, s));
      const top = Math.max(0, Math.floor(z + Math.min(0, v, t))),
        end = Math.min(576, z + Math.max(0, v, t));
      for (let row = top; row < end; row++) {
        for (let col = lo; col < hi; col++) {
          const dx = col + 0.5 - x,
            dz = row + 0.5 - z;
          const l = s * dz - t * dx,
            r = v * dx - u * dz;
          if (l < 0 || r < 0 || l + r > area) continue;
          const h = p[a + 1] + ((p[b + 1] - p[a + 1]) * l + (p[c + 1] - p[a + 1]) * r) / area;
          const k = row * 768 + col;
          roofs[k] = Math.max(roofs[k], h);
        }
      }
    }
  }
  for (const { x, z, r, h } of model.trees) {
    const cx = x + 534,
      cz = z + 370;
    for (let j = Math.max(0, Math.floor(cz - r)); j < Math.min(576, cz + r); j++) {
      for (let i = Math.max(0, Math.floor(cx - r)); i < Math.min(768, cx + r); i++) {
        const q = 1 - ((i + 0.5 - cx) ** 2 + (j + 0.5 - cz) ** 2) / (r * r);
        if (q > 0) trees[j * 768 + i] = Math.max(trees[j * 768 + i], h * (0.67 + 0.33 * Math.sqrt(q)));
      }
    }
  }
  return { roofs, trees };
}

// Store the four horizontal cube faces as a strip. Each direction holds roof
// and crown heights divided by distance, plus inverse distances. This lets
// upper storeys look over the same skyline without rendering more probes.
export function createCampusEnvironment(model) {
  const { roofs, trees } = elevation(model);
  const data = new Uint8Array(256 * 192 * 4);
  for (let i = 0; i < 256; i++) {
    const s = ((i % 64) + 0.5) / 32 - 1;
    const [x, z] = [
      [1, s],
      [-s, 1],
      [-1, -s],
      [s, -1],
    ][i >> 6];
    const dx = x / Math.sqrt(1 + s * s),
      dz = z / Math.sqrt(1 + s * s);
    for (let j = 0; j < 192; j++) {
      const cx = 24 + (j % 16) * 48,
        cz = 24 + (j >> 4) * 48;
      let open = !roofs[cz * 768 + cx];
      let roof = 0,
        wallDepth = 0,
        crown = 0,
        treeDepth = 0;
      for (let d = 9; d < 150; d += 1 + d * 0.023) {
        const u = cx + d * dx,
          v = cz + d * dz;
        if (u < 0 || u >= 768 || v < 0 || v >= 576) break;
        const q = Math.floor(v) * 768 + Math.floor(u);
        if (!roofs[q]) open = true;
        if (!open) continue;
        if (roofs[q] / d > roof) {
          roof = roofs[q] / d;
          wallDepth = 1 / d;
        }
        if (trees[q] / d > crown) {
          crown = trees[q] / d;
          treeDepth = 1 / d;
        }
      }
      const k = (j * 256 + i) * 4;
      data[k] = Math.min(255, Math.round(roof * 80));
      data[k + 1] = Math.round(wallDepth * 2250);
      data[k + 2] = Math.min(255, Math.round(crown * 108));
      data[k + 3] = Math.round(treeDepth * 2250);
    }
  }
  const texture = new THREE.DataTexture(data, 256, 192);
  texture.wrapS = THREE.RepeatWrapping;
  texture.minFilter = texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  let bare;
  return {
    value: texture,
    setPlants(show) {
      if (!show) bare ??= data.map((v, i) => (i % 4 < 2 ? v : 0));
      texture.image.data = show ? data : bare;
      texture.needsUpdate = true;
    },
  };
}

export const skyLight = `
vec3 skyLight(vec3 v, vec3 sun, float dusk) {
  float t=max(0.,v.y);
  float s=max(0.,dot(v,sun));
  vec3 horizon=mix(vec3(.755,.842,.869),vec3(.96,.573,.328),dusk);
  vec3 zenith=mix(vec3(.115,.346,.68),vec3(.133,.226,.433),dusk);
  vec3 air=mix(horizon,zenith,1.-exp(-3.05*t));
  return air+mix(vec3(.31,.265,.183),vec3(.57,.30,.114),dusk)*pow(s,9.);
}`;

export const reflections = `
#ifdef CAMPUS_HIGH
uniform sampler2D campusEnv;
${skyLight}
vec4 skyline(vec2 p,vec3 ray){
  vec2 d=ray.xz/max(.0001,max(abs(ray.x),abs(ray.z)));
  float face=abs(d.x)>abs(d.y)
    ?(d.x>0.?.5+.5*d.y:2.5-.5*d.y)
    :(d.y>0.?1.5-.5*d.x:3.5+.5*d.x);
  vec2 zone=clamp((p+vec2(534.,370.))/48.-.5,vec2(0.),vec2(14.999,10.999));
  vec2 f=smoothstep(0.,1.,fract(zone));
  vec2 uv=vec2(face*.25,(dot(floor(zone),vec2(1.,16.))+.5)/192.);
  vec4 a=textureLod(campusEnv,uv,0.);
  vec4 b=textureLod(campusEnv,uv+vec2(0.,1./192.),0.);
  vec4 c=textureLod(campusEnv,uv+vec2(0.,16./192.),0.);
  vec4 e=textureLod(campusEnv,uv+vec2(0.,17./192.),0.);
  return mix(mix(a,b,f.x),mix(c,e,f.x),f.y)*vec4(255./80.,255./2250.,255./108.,255./2250.);
}
vec3 reflectionLight(vec3 pos,vec3 ray,float rough){
  vec4 h=skyline(pos.xz,ray);
  float y=ray.y/max(.15,length(ray.xz));
  float blur=.025+.085*rough;
  vec2 elev=y+pos.y*h.yw;
  vec2 top=1.-smoothstep(h.xz-blur,h.xz+blur,elev);
  vec2 mask=top*smoothstep(-blur,blur,elev-vec2(0.,.25*h.z))*smoothstep(.0,.12,h.xz);
  vec3 ground=mix(vec3(.058,.093,.068),vec3(.123,.14,.12),rough);
  vec3 sky=skyLight(ray,sunDir,twilight);
  vec3 outside=mix(ground,sky,smoothstep(-.095,.08,y));
  vec3 wall=mix(vec3(.13,.158,.166),vec3(.39,.37,.31),smoothstep(-.4,.6,-dot(ray,sunDir)));
  outside=mix(outside,wall,.84*mask.x);
  vec3 leaves=mix(vec3(.033,.068,.049),vec3(.088,.147,.073),smoothstep(0.,.62,elev.y));
  outside=mix(outside,leaves,.91*mask.y*(1.-mask.x*smoothstep(.0,.02,h.y-h.w)));
  return outside*mix(vec3(1.),vec3(1.,.87,.77),twilight);
}
#endif`;
