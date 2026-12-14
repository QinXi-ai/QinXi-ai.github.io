// T(p,q) winds p times around the axis and q times around the tube.
// Split non-coprime pairs into gcd(p,q) disjoint components.
const vertex = `#version 300 es
precision highp float;
uniform vec4 mode; // p, q, gcd, style
uniform vec4 view; // pitch, yaw, roll, time
uniform vec4 screen; // width, height, projected unit, device pixel ratio
uniform int pass;
out vec4 color;
const float tau=6.28318530718;
mat2 rot(float a){ float s=sin(a),c=cos(a);return mat2(c,s,-s,c); }
float hash(float a){
  vec3 p=fract(vec3(a)*vec3(.1031,.1030,.0973));
  p+=dot(p,p.yzx+33.33);
  return fract((p.x+p.y)*p.z);
}
vec3 rotate(vec3 v){
  v.xy=rot(view.z)*v.xy;
  v.yz=rot(view.x)*v.yz;
  v.xz=rot(view.y)*v.xz;
  return v;
}
void main(){
  float t, a, layer=1., seed=0., light=1., i=float(gl_VertexID), j=0.;
  float n=mode.z, tw=mode.y, period=mode.x, style=mode.w;
  float component=0.;
  if(pass==0){
    // Triangle strip depth surface inside the luminous strands.
    float k=floor(i/2.);
    component=floor(k/(385.*32.));
    t=mod(k,385.)/384.;
    a=(mod(floor(k/385.),32.)+mod(i,2.))/32.;
    layer=.88;
  }else{
    float samples=style==1.?192.:(style==2.?1024.:896.);
    j=floor(i/samples);
    component=mod(j,n);
    j=floor(j/n);
    seed=hash(j+12.5+component*51.);
    t=(mod(i,samples)+seed)/samples;
    if(style==1.){
      a=j/(96./n);
      light=.85;
    }else if(style==2.){
      a=j/(96./n);
      light=.25+pow(seed,3.)*1.1;
    }else{
      a=seed;
      layer=.93+.18*hash(j+23.);
      light=.235+1.85*pow(hash(j+32.),4.);
      if(pass==2){
        a=hash(i+11.);
        t=hash(i+31.);
        layer=1.+pow(hash(i+61.),2.)*1.5;
        light=(.03+pow(hash(i+88.),5.))*(1.5-.42*layer);
      }
    }
  }
  float u=t*tau/n;
  float b=period*u, c=tw*u+component*tau/period;
  float R=2.+cos(c);
  vec3 radial=vec3(cos(b),sin(b),0.);
  vec3 axis=vec3(0.,0.,1.);
  vec3 center=R*radial+1.12*sin(c)*axis;
  vec3 tangent=normalize(period*R*cross(axis,radial)+tw*(-sin(c)*radial+1.12*cos(c)*axis));
  vec3 U=normalize(cross(tangent,cross(radial,axis)));
  vec3 V=cross(tangent,U);
  float time=view.w;
  float phi=tau*a + (style==1.?0.:t*tau*2.+.72*sin(c+time*.55)+.4*sin(b-time*.3));
  float wave=style==0.?.055*sin(6.*phi-2.*b+time*.6)+.04*cos(3.*phi+c):0.;
  float radius=min(.56,2.28/max(period,tw))*(1.+wave);
  vec3 normal=U*cos(phi)+V*sin(phi);
  vec3 pos=rotate(center+normal*radius*layer);
  vec3 norm=rotate(normal);
  float perspective=15./(15.-pos.z);
  gl_Position=vec4(pos.xy*screen.z*perspective*2./screen.xy,-pos.z*.13,1.);
  float value=.5+.5*sin(c*1.0+.38*center.y+1.15+.22*sin(time*.32));
  vec3 col=mix(vec3(.45,.11,1.),vec3(.015,.26,1.),smoothstep(.04,.48,value));
  col=mix(col,vec3(.02,.94,1.),smoothstep(.38,.9,value));
  float fresnel=pow(1.-abs(norm.z),2.);
  float front=clamp(.54+pos.z*.21,.14,1.);
  float shine=pow(max(0.,dot(norm,normalize(vec3(-.25,.78,.55)))),5.);
  float glint=pow(.5+.5*cos(4.*c+6.*phi-time*1.9),10.);
  float pulse=pow(.5+.5*cos(3.*b-2.*time+seed*3.),12.);
  col=mix(col,vec3(.68,.98,1.),.52*shine+.28*glint);
  float brightness=(.28+.55*front+fresnel*.2+shine*.58+glint*.24+pulse*.36)*front;
  if(pass==0){
    color=vec4(vec3(.004,.007,.016)+col*brightness*.085,1.);
    gl_PointSize=1.;
  }else{
    float size=style==1.?2.65:(style==2.?1.46:1.6+1.08*hash(j+2.));
    if(pass==2)size=.85+2.6*pow(hash(i+29.),3.);
    gl_PointSize=max(1.,screen.w*size*perspective);
    color=vec4(col*light*brightness*(style==1.?1.9:1.),1.);
  }
}`;
const fragment = `#version 300 es
precision highp float;
precision highp int;
in vec4 color;
uniform int pass;
out vec4 result;
void main(){
  if(pass==0){ result=color;return; }
  vec2 delta=gl_PointCoord*2.-1.;
  float d=dot(delta,delta);
  result=vec4(color.rgb * max(0.,1.-d),1.);
}`;

export type Camera = { pitch: number; yaw: number; roll: number; time: number };
export type Model = { p: number; q: number; style: number; paused: boolean };
export const initialView = (): Camera => ({
  pitch: -0.44,
  yaw: 0.08,
  roll: 1.03,
  time: 0,
});
function gcd(a: number, b: number): number {
  return b ? gcd(b, a % b) : a;
}

export function renderer(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl2', {
    alpha: true,
    antialias: true,
    premultipliedAlpha: true,
    powerPreference: 'low-power',
  });
  if (!gl) return null;
  const program = gl.createProgram()!;
  for (const [kind, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(kind)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
      throw Error(gl.getShaderInfoLog(shader) || 'GLSL');
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS))
    throw Error(gl.getProgramInfoLog(program) || 'WebGL');
  gl.useProgram(program);
  const loc = (s: string) => gl.getUniformLocation(program, s);
  const view = loc('view'),
    mode = loc('mode'),
    screen = loc('screen'),
    pass = loc('pass');
  gl.enable(gl.DEPTH_TEST);
  gl.blendFunc(gl.ONE, gl.ONE);
  return {
    dispose: () => gl.deleteProgram(program),
    draw(cam: Camera, model: Model) {
      const { p, q, style } = model;
      const d = gcd(p, q);
      const { width: w, height: h } = canvas;
      const scale = Math.min(w / 8.2, h / 7.9);
      gl.viewport(0, 0, w, h);
      gl.depthMask(true);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform4f(
        screen,
        w,
        h,
        scale,
        Math.min(2.65, Math.max(0.9, scale / 72)),
      );
      gl.uniform4f(view, cam.pitch, cam.yaw, cam.roll, cam.time);
      gl.uniform4f(mode, p, q, d, style);
      gl.uniform1i(pass, 0);
      gl.disable(gl.BLEND);
      // Separate strips so there are no triangles joining different components.
      for (let k = 0; k < d * 32; k++)
        gl.drawArrays(gl.TRIANGLE_STRIP, k * 770, 770);
      gl.enable(gl.BLEND);
      gl.depthMask(false);
      gl.uniform1i(pass, 1);
      gl.drawArrays(
        gl.POINTS,
        0,
        style === 1 ? 192 * 96 : style === 2 ? 1024 * 96 : 896 * 234,
      );
      if (!style) {
        gl.uniform1i(pass, 2);
        gl.drawArrays(gl.POINTS, 0, 32000);
      }
    },
  };
}
