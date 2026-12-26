/*
 * WebGL2 renderer of the viewfinder picture. It blurs the room and the sitter
 * separately by the disc a real lens would draw at their distance, then adds
 * hand shake, exposure and sensor noise. It draws only when something changed.
 * image: The picture of the sitter, for reading its outline.
 */

const VERTEX = `#version 300 es
in vec2 p; out vec2 uv;
void main(){ uv = vec2(p.x*.5+.5, .5-p.y*.5); gl_Position = vec4(p,0.,1.); }`;

const FRAGMENT = `#version 300 es
precision highp float;
in vec2 uv; out vec4 color;
uniform sampler2D back, front;
uniform vec2 vanish, texSize; uniform vec4 wall;
uniform float far, frontDistance, hasFront, lensK, focus, ev, noise, aspect, seed;
uniform vec2 shake;
const int N = 72;
float roomDistance(vec2 q){
  vec2 d = q - vanish;
  float r = max(1., max(d.x < 0. ? -d.x/wall.x : d.x/wall.y, d.y < 0. ? -d.y/wall.z : d.y/wall.w));
  return far / r;
}
float radius(float dist){ return min(.045, .5 * lensK * abs(dist - focus) / (dist * focus)); }
float hash(vec2 q){ vec3 a = fract(vec3(q.xyx) * .1031); a += dot(a, a.yzx + 33.33); return fract((a.x + a.y) * a.z); }
vec2 blade(int i, float turn){
  float r = sqrt((float(i) + .5) / float(N));
  float t = float(i) * 2.39996323 + turn;
  float seg = 6.2831853 / 7.;
  r *= cos(seg * .5) / cos(mod(t, seg) - seg * .5);
  return vec2(cos(t), sin(t)) * r;
}
vec3 toLinear(vec3 c){ return pow(c, vec3(2.2)); }
void main(){
  float turn = 0.;
  float backR = radius(roomDistance(uv));
  float frontR = radius(frontDistance);
  float lodBack = max(0., log2(max(backR, length(shake) * .35) * texSize.x * 2. / sqrt(float(N))) );
  float lodFront = max(0., log2(max(frontR, length(shake) * .35) * texSize.x * 2. / sqrt(float(N))) );
  vec3 sum = vec3(0.); float weight = 0.; vec4 over = vec4(0.);
  for (int i = 0; i < N; i++) {
    vec2 b = blade(i, turn);
    vec2 s = shake * (fract(float(i) * .61803399) - .5);
    vec2 at = uv + vec2(b.x, b.y * aspect) * backR + s;
    float own = radius(roomDistance(at));
    float w = mix(.06, 1., smoothstep(.3, .9, (own + .0008) / (length(b) * backR + .0008)));
    sum += toLinear(textureLod(back, at, lodBack).rgb) * w; weight += w;
    if (hasFront > .5) {
      vec4 f = textureLod(front, uv + vec2(b.x, b.y * aspect) * frontR + s, lodFront);
      over += vec4(f.a > .003 ? toLinear(f.rgb / f.a) * f.a : vec3(0.), f.a);
    }
  }
  vec3 c = sum / weight;
  over /= float(N);
  c = c * (1. - over.a) + over.rgb;
  c *= exp2(ev);
  vec3 g = pow(clamp(c, 0., 1.), vec3(1. / 2.2));
  vec2 cell = floor(gl_FragCoord.xy / 1.5) + seed;
  float grey = hash(cell) + hash(cell + 71.3) - 1.;
  vec3 tint = vec3(hash(cell + 11.7), hash(cell + 37.1), hash(cell + 53.9)) - .5;
  float dark = 1.25 - dot(g, vec3(.33));
  g += (grey * .8 + tint * .7) * noise * dark;
  color = vec4(clamp(g, 0., 1.), 1.);
}`;

function compile(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
  return shader;
}

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = url;
  });
}

export class Lens {
  constructor(canvas) {
    this.canvas = canvas;
    const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "low-power" });
    if (!gl) throw new Error("WebGL2 is not available");
    this.gl = gl;
    this.textures = new Map();
    this.setup();
  }

  setup() {
    const { gl } = this;
    const program = gl.createProgram();
    gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERTEX));
    gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAGMENT));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const place = gl.getAttribLocation(program, "p");
    gl.enableVertexAttribArray(place);
    gl.vertexAttribPointer(place, 2, gl.FLOAT, false, 0, 0);
    this.at = (name) => gl.getUniformLocation(program, name);
    gl.uniform1i(this.at("back"), 0);
    gl.uniform1i(this.at("front"), 1);
  }

  async load(scene) {
    const urls = [scene.back, scene.front].filter((url) => url && !this.textures.has(url));
    const images = await Promise.all(urls.map(loadImage));
    const { gl } = this;
    images.forEach((image, index) => {
      const texture = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      this.textures.set(urls[index], { texture, image });
    });
  }

  image(url) {
    return this.textures.get(url)?.image;
  }

  resize(width, height, ratio) {
    const w = Math.round(width * ratio);
    const h = Math.round(height * ratio);
    if (this.canvas.width === w && this.canvas.height === h) return false;
    this.canvas.width = w;
    this.canvas.height = h;
    return true;
  }

  draw(scene, view) {
    const { gl } = this;
    const back = this.textures.get(scene.back);
    if (!back) return;
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, back.texture);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, (scene.front ? this.textures.get(scene.front) : back).texture);
    const f = scene.focal / 1000;
    const one = (name, value) => gl.uniform1f(this.at(name), value);
    one("hasFront", scene.front ? 1 : 0);
    one("frontDistance", scene.frontDistance || 1);
    one("far", scene.far);
    one("lensK", (f * f) / view.aperture / 0.036);
    one("focus", view.focus);
    one("ev", view.ev);
    one("noise", 0.0095 * Math.sqrt(view.iso / 100));
    one("aspect", this.canvas.width / this.canvas.height);
    one("seed", view.seed || 0);
    gl.uniform2f(this.at("vanish"), ...scene.vanish);
    gl.uniform4f(this.at("wall"), ...scene.wall);
    gl.uniform2f(this.at("texSize"), back.image.width, back.image.height);
    gl.uniform2f(this.at("shake"), view.shake * 0.92, view.shake * 0.5);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}
