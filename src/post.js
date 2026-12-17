// Acabado de imagen: resplandor de luces, color y viñeta.
import * as THREE from 'three';
export function makePost(renderer) {
  const o = { type: THREE.HalfFloatType }, rt = new THREE.WebGLRenderTarget(4, 4, { ...o, samples: 4 }), a = new THREE.WebGLRenderTarget(4, 4, { ...o, depthBuffer: false }), b = a.clone();
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), sc = new THREE.Scene(); sc.add(quad); quad.frustumCulled = false;
  const mat = (u, f) => new THREE.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 v;' + f });
  const bright = mat({ t: { value: null }, th: { value: 1 } }, 'uniform sampler2D t;uniform float th;void main(){vec3 c=clamp(texture2D(t,v).rgb,vec3(0.),vec3(6.));if(!(c.r+c.g+c.b>=0.))c=vec3(0.);float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(th,th*2.,l),1.);}');
  const blur = mat({ t: { value: null }, d: { value: new THREE.Vector2() } }, 'uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,v).rgb*.227;c+=(texture2D(t,v+d*1.385).rgb+texture2D(t,v-d*1.385).rgb)*.316;c+=(texture2D(t,v+d*3.231).rgb+texture2D(t,v-d*3.231).rgb)*.07;gl_FragColor=vec4(c,1.);}');
  const out = mat({ t: { value: rt.texture }, g: { value: a.texture }, k: { value: .6 } }, `uniform sampler2D t,g;uniform float k;void main(){vec3 c=texture2D(t,v).rgb+texture2D(g,v).rgb*k;
    float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.12);vec2 q=v-.5;c*=1.-dot(q,q)*.5;gl_FragColor=vec4(max(c,0.),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }`);
  const pass = (m, to) => { quad.material = m; renderer.setRenderTarget(to); renderer.render(sc, cam); };
  return {
    size() { const s = renderer.getDrawingBufferSize(new THREE.Vector2()); rt.setSize(s.x, s.y); a.setSize(s.x >> 2, s.y >> 2); b.setSize(s.x >> 2, s.y >> 2); },
    render(scene, camera, night) {
      renderer.setRenderTarget(rt); renderer.render(scene, camera); bright.uniforms.t.value = rt.texture; bright.uniforms.th.value = 1.25 - night * .7; out.uniforms.k.value = .35 + night * .45; pass(bright, a);
      for (const r of [1, 2.2]) { blur.uniforms.t.value = a.texture; blur.uniforms.d.value.set(r / a.width, 0); pass(blur, b); blur.uniforms.t.value = b.texture; blur.uniforms.d.value.set(0, r / a.height); pass(blur, a); }
      pass(out, null);
    }
  };
}
