/**
 * The light behind every page. Thin strands run down the whole page like one long ribbon that turns on itself.
 * Where the ribbon is seen from the side the strands meet and shine, and after that they open again.
 * It is drawn in two steps: first the strands into a picture, then that picture with its glow onto the page.
 */

const STRANDS = 104;
const STEPS = 150;

/** What each level of light does. `reach` is how far the pointer lights up the dark, in screen heights. */
export const LEVELS = {
  bright: { power: 1, soft: 0, glow: 1, speed: 1, lean: 0, push: 1, torch: 0, spot: 0.42 },
  mild: { power: 0.3, soft: 1, glow: 0.8, speed: 0.55, lean: 1, push: 0, torch: 0, spot: 0.5 },
  low: { power: 0.2, soft: 0.55, glow: 0.5, speed: 0.35, lean: 0, push: 0.5, torch: 1, spot: 0.62 },
};

const STRAND_VERTEX = `#version 300 es
precision highp float;
uniform vec2 uSize;
uniform float uTime, uScroll, uSoft, uLean, uPush, uShape, uNarrow;
uniform vec3 uPointer;
out float vAcross;
out vec3 vLight;

float hash(float n) { return fract(sin(n * 91.345 + 3.17) * 47453.5453); }

// The middle of the ribbon, from 0 (left) to 1 (right), at a height of the page counted in screens.
float middle(float y) {
  float x = 0.5 + 0.43 * sin(y * 2.05 + 1.5 + uShape) + 0.045 * sin(y * 3.9 + 0.5 + uShape * 1.7 + uTime * 0.11);
  x = mix(x, 0.72 + 0.34 * sin(y * 2.9 + 1.2 + uShape), uNarrow);
  float near = exp(-pow((y - uScroll - uPointer.y) / 0.34, 2.0));
  return mix(x, uPointer.x * uSize.y / uSize.x, near * uLean * uPointer.z * 0.42);
}

void main() {
  float id = float(gl_InstanceID);
  float along = float(gl_VertexID / 2) / ${STEPS}.0;
  float side = float(gl_VertexID % 2) * 2.0 - 1.0;
  float a = hash(id) * 2.0 - 1.0, b = hash(id + 31.0), c = hash(id + 67.0), d = hash(id + 113.0);
  // The first strands are wide and faint. They are the body of the ribbon, the others its threads.
  float body = 1.0 - step(12.0, id);

  float y = uScroll + mix(-0.28, 1.28, along);
  float aspect = uSize.x / uSize.y;
  float turn = y * 2.55 + 0.42 + uShape * 0.6 + sin(uTime * 0.13) * 0.16;
  float wide = mix(0.225, 0.15, uNarrow) * (1.0 + 0.25 * sin(y * 1.7 + uShape));
  float wave = 0.15 * sin(y * 3.2 + a * 4.2 + uTime * 0.27) + 0.05 * sin(y * 8.0 + b * 6.28 - uTime * 0.4);
  float off = wide * (a * cos(turn) + wave);

  float e = 0.012;
  float x0 = middle(y - e) * aspect, x1 = middle(y) * aspect, x2 = middle(y + e) * aspect;
  float slope = (x2 - x0) / (2.0 * e);
  vec2 run = normalize(vec2(slope, 1.0));
  vec2 out_ = vec2(run.y, -run.x);
  // On the inner side of a bend the threads move closer together, so they never cross its centre.
  float bend = off * (x2 - 2.0 * x1 + x0) / (e * e) / pow(1.0 + slope * slope, 1.5);
  vec2 p = vec2(x1, y - uScroll) + out_ * off / (1.0 + max(0.0, bend));

  // Threads part around the pointer like water around a finger.
  vec2 away = p - uPointer.xy;
  p += away * exp(-dot(away, away) / 0.018) * 0.85 * uPush * uPointer.z;

  float px = mix(mix(1.1, 2.6, c * c), mix(5.0, 20.0, c), uSoft);
  px = mix(px, mix(46.0, 120.0, c), body);
  p += out_ * side * px / uSize.y;

  float flow = 0.5 + 0.5 * sin(y * (2.0 + 5.0 * b) - uTime * (0.5 + 0.9 * c) + d * 6.283);
  float power = mix(0.16 + 0.95 * pow(b, 2.4), 0.05, body);
  power *= mix(0.35 + 1.05 * flow * flow, 1.0, body);
  power *= mix(1.0, 0.3, uSoft * (1.0 - body));

  vec3 deep = vec3(0.14, 0.17, 1.0), sky = vec3(0.10, 0.50, 1.0), ice = vec3(0.70, 0.86, 1.0), plum = vec3(0.48, 0.24, 1.0);
  vec3 tint = mix(deep, sky, smoothstep(0.1, 0.75, d + 0.25 * a));
  tint = mix(tint, ice, step(0.72, c) * 0.85);
  tint = mix(tint, plum, step(0.8, hash(id + 199.0)) * 0.75);

  vAcross = side;
  vLight = tint * power;
  gl_Position = vec4(p.x / aspect * 2.0 - 1.0, 1.0 - p.y * 2.0, 0.0, 1.0);
}`;

const STRAND_FRAGMENT = `#version 300 es
precision highp float;
in float vAcross;
in vec3 vLight;
out vec4 color;
void main() {
  float edge = exp(-vAcross * vAcross * 4.5) - 0.0111;
  color = vec4(vLight * edge, 1.0);
}`;

const PAGE_VERTEX = `#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const PAGE_FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D uStrands;
uniform vec2 uSize;
uniform vec3 uPointer;
uniform vec4 uQuiet[4];
uniform float uEdge[4];
uniform float uScale, uPower, uGlow, uTorch, uSpot, uCalmFrom;
out vec4 color;

float dither(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))) - 0.5; }

// 1 inside a box of words, 0 from a little way outside.
float inside(vec2 p, vec4 box, float edge) {
  vec2 d = max(box.xy - p, p - box.zw);
  return box.z <= box.x ? 0.0 : 1.0 - smoothstep(0.0, edge, length(max(d, 0.0)));
}

// A small copy of the picture, looked at in four places, so its squares cannot be seen.
vec3 blurred(vec2 uv, float level) {
  vec2 step_ = 0.6 * exp2(level) / (uSize * uScale);
  return 0.25 * (textureLod(uStrands, uv + step_, level).rgb + textureLod(uStrands, uv - step_, level).rgb
    + textureLod(uStrands, uv + vec2(step_.x, -step_.y), level).rgb + textureLod(uStrands, uv + vec2(-step_.x, step_.y), level).rgb);
}

void main() {
  vec2 css = vec2(gl_FragCoord.x, uSize.y * uScale - gl_FragCoord.y) / uScale;
  vec2 uv = gl_FragCoord.xy / (uSize * uScale);

  vec3 light = texture(uStrands, uv).rgb;
  vec3 glow = blurred(uv, 2.6) * 0.55 + blurred(uv, 4.0) * 0.7 + blurred(uv, 5.4) * 0.9;
  light = (light + glow * uGlow) * uPower;

  vec2 m = (css / uSize.y) - uPointer.xy;
  float far = dot(m, m);
  // In the dark only the strands near the pointer can be seen.
  light *= mix(1.0, (0.06 + 0.94 * exp(-far / 0.05)) * uPointer.z + 0.05 * (1.0 - uPointer.z), uTorch);
  light += vec3(0.07, 0.13, 0.36) / (1.0 + far * 46.0) / (1.0 + far * 9.0) * uSpot * uPointer.z * 0.5;

  // Behind words the light goes down far enough to read them. It keeps its blue.
  float calm = 0.0;
  for (int i = 0; i < 4; i++) calm = max(calm, inside(css, uQuiet[i], uEdge[i]));
  calm = max(calm, smoothstep(uCalmFrom - 110.0, uCalmFrom + 30.0, css.y));
  light *= mix(1.5, 0.15, calm);
  light = (1.0 - exp(-light)) * vec3(0.84, 0.93, 1.0);
  vec3 low = light * min(1.0, 0.16 / max(0.0001, dot(light, vec3(0.3, 0.55, 0.15))));
  light = mix(light, low, calm);

  vec3 night = mix(vec3(0.019, 0.027, 0.060), vec3(0.014, 0.018, 0.038), uv.y);
  color = vec4(night + light + dither(gl_FragCoord.xy) / 255.0, 1.0);
}`;

function program(gl, vertex, fragment) {
  const made = gl.createProgram();
  for (const [type, text] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, text);
    gl.compileShader(shader);
    gl.attachShader(made, shader);
  }
  gl.linkProgram(made);
  if (!gl.getProgramParameter(made, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(made) || 'The light did not start');
  const places = {};
  return { use: () => gl.useProgram(made), at: (name) => (places[name] ??= gl.getUniformLocation(made, name)) };
}

const ease = (from, to, rate, seconds) => from + (to - from) * (1 - Math.exp(-rate * seconds));

/**
 * Starts the light on a canvas that covers the screen.
 * `still` draws it without movement. `quiet` gives the boxes of words that stand right on the light, each as [left, top, right, bottom, soft edge],
 * and `calmFrom` the height where the page below its head begins.
 */
export function startLight(canvas, { level = 'bright', still = false, small = false, quiet = () => [], calmFrom = () => 1e5 } = {}) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' });
  if (!gl) return null;
  const deep = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float');
  let strands;
  let page;
  let picture;
  let frame;
  const size = { width: 0, height: 0, scale: 1, w: 0, h: 0 };
  let quality = small ? 0.8 : 1;

  function build() {
    strands = program(gl, STRAND_VERTEX, STRAND_FRAGMENT);
    page = program(gl, PAGE_VERTEX, PAGE_FRAGMENT);
    gl.bindVertexArray(gl.createVertexArray());
    picture = gl.createTexture();
    frame = gl.createFramebuffer();
    gl.disable(gl.DEPTH_TEST);
    gl.blendFunc(gl.ONE, gl.ONE);
  }

  function resize() {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return false;
    // A big screen gets a slightly smaller picture. The eye does not see it in light, the computer does.
    const most = small ? 620000 : 1700000;
    const ratio = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.25);
    const scale = Math.min(ratio, Math.sqrt(most / (width * height))) * quality;
    const w = Math.round(width * scale);
    const h = Math.round(height * scale);
    if (w === size.w && h === size.h) return true;
    Object.assign(size, { width, height, scale: w / width, w, h });
    canvas.width = w;
    canvas.height = h;
    gl.bindTexture(gl.TEXTURE_2D, picture);
    const levels = Math.floor(Math.log2(Math.max(w, h))) + 1;
    gl.deleteTexture(picture);
    picture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, picture);
    gl.texStorage2D(gl.TEXTURE_2D, levels, deep ? gl.RGBA16F : gl.RGBA8, w, h);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, picture, 0);
    return true;
  }

  const now = { ...LEVELS[level], power: 0, shape: 0, scroll: window.scrollY, x: 0.5, y: 0.3, touch: 0 };
  let goal = { ...LEVELS[level] };
  const aim = { shape: 0, x: 0.5, y: 0.3, touch: 0, rise: 1 };
  const boxes = new Float32Array(16);
  const edges = new Float32Array(4);
  let time = 40;
  let last = 0;
  let request = 0;
  let stopped = false;
  let slow = 0;
  let quick = 0;

  function draw() {
    const { width, height, scale, w, h } = size;
    const pointer = [now.x / height, now.y / height, now.touch];

    gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    strands.use();
    gl.uniform2f(strands.at('uSize'), width, height);
    gl.uniform1f(strands.at('uTime'), time);
    gl.uniform1f(strands.at('uScroll'), now.scroll / height);
    gl.uniform1f(strands.at('uSoft'), now.soft);
    gl.uniform1f(strands.at('uLean'), now.lean);
    gl.uniform1f(strands.at('uPush'), now.push);
    gl.uniform1f(strands.at('uShape'), now.shape);
    gl.uniform1f(strands.at('uNarrow'), Math.min(1, Math.max(0, (1.15 - width / height) / 0.5)));
    gl.uniform3f(strands.at('uPointer'), ...pointer);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 2 * (STEPS + 1), STRANDS);
    gl.disable(gl.BLEND);

    gl.bindTexture(gl.TEXTURE_2D, picture);
    gl.generateMipmap(gl.TEXTURE_2D);

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, w, h);
    page.use();
    gl.uniform2f(page.at('uSize'), width, height);
    gl.uniform1f(page.at('uScale'), scale);
    gl.uniform1f(page.at('uPower'), now.power);
    gl.uniform1f(page.at('uGlow'), now.glow);
    gl.uniform1f(page.at('uTorch'), now.torch);
    gl.uniform1f(page.at('uSpot'), now.spot);
    gl.uniform1f(page.at('uCalmFrom'), calmFrom());
    gl.uniform3f(page.at('uPointer'), ...pointer);
    boxes.fill(0);
    quiet().filter(([, top, , bottom]) => bottom > 0 && top < height).slice(0, 4).forEach(([left, top, right, bottom, edge], i) => {
      boxes.set([left, top, right, bottom], i * 4);
      edges[i] = edge;
    });
    gl.uniform4fv(page.at('uQuiet'), boxes);
    gl.uniform1fv(page.at('uEdge'), edges);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  /** One step. Returns false when nothing moves any more, so a dark page does not use the battery. */
  function step(seconds) {
    const settle = still ? 60 : 1;
    for (const key of ['soft', 'glow', 'speed', 'lean', 'push', 'torch', 'spot']) now[key] = ease(now[key], goal[key], 3.2 * settle, seconds);
    now.power = ease(now.power, goal.power * aim.rise, 2.4 * settle, seconds);
    now.shape = ease(now.shape, aim.shape, 1.9 * settle, seconds);
    now.scroll = ease(now.scroll, window.scrollY, 13 * settle, seconds);
    now.x = ease(now.x, aim.x, 9 * settle, seconds);
    now.y = ease(now.y, aim.y, 9 * settle, seconds);
    now.touch = ease(now.touch, aim.touch, 3 * settle, seconds);
    if (!still) time += seconds * now.speed;
    if (!still && goal.torch < 1) return true;
    const moving = Math.abs(now.scroll - window.scrollY) + Math.abs(now.x - aim.x) + Math.abs(now.y - aim.y) > 0.5;
    const changing = Math.abs(now.power - goal.power * aim.rise) + Math.abs(now.torch - goal.torch) + Math.abs(now.shape - aim.shape) + Math.abs(now.touch - aim.touch) > 0.004;
    return moving || changing;
  }

  function loop(stamp) {
    request = 0;
    if (stopped || document.hidden) return;
    const gap = stamp - last;
    // Phones, and the two calmer levels, are fine with 30 pictures a second.
    if (last && gap < 30 && (small || goal.power < 1) && !still) {
      wake();
      return;
    }
    const seconds = last ? Math.min(0.1, gap / 1000) : 1 / 60;
    last = stamp;
    const more = step(seconds);
    if (resize()) draw();
    watch(gap);
    if (more) wake();
    else last = 0;
  }

  /** If the computer cannot keep up, the picture gets smaller. */
  function watch(gap) {
    if (gap > 400 || still) return;
    if (gap > (small || goal.power < 1 ? 48 : 26)) slow += 1;
    else quick += 1;
    if (slow + quick < 90) return;
    if (slow > 45 && quality > 0.35) quality *= 0.75;
    slow = 0;
    quick = 0;
  }

  function wake() {
    if (!request && !stopped) request = requestAnimationFrame(loop);
  }

  const onVisible = () => { last = 0; wake(); };
  const onLost = (event) => { event.preventDefault(); stopped = true; };
  const onBack = () => { stopped = false; size.w = 0; build(); onVisible(); };
  document.addEventListener('visibilitychange', onVisible);
  window.addEventListener('scroll', wake, { passive: true });
  window.addEventListener('resize', wake);
  canvas.addEventListener('webglcontextlost', onLost);
  canvas.addEventListener('webglcontextrestored', onBack);
  // Words that come in later need their dark place too, also while the light stands still.
  const words = new ResizeObserver(wake);
  words.observe(document.body);

  build();
  wake();

  return {
    level(name) { goal = { ...LEVELS[name] }; wake(); },
    /** Every section has its own shape of the ribbon. On the way to another page it glides there. */
    shape(number) { aim.shape = number; wake(); },
    /** 0 is off, 1 is on. The start of Home lets the light in with this. */
    rise(amount) { aim.rise = amount; if (!amount) now.power = 0; wake(); },
    pointer(x, y, on = true) {
      if (!aim.touch && on) { now.x = x; now.y = y; }
      Object.assign(aim, on ? { x, y, touch: 1 } : { touch: 0 });
      wake();
    },
    wake,
    stop() {
      stopped = true;
      cancelAnimationFrame(request);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('scroll', wake);
      window.removeEventListener('resize', wake);
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', onBack);
      words.disconnect();
    },
  };
}
