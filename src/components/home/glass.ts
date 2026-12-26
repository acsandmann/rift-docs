import material from './glass.frag?raw';
import { surprise } from '../../analytics';
import environment from '../../assets/glass/shore.webp?url';

// Half a texel per font unit. Store the upper envelope of round pen
// impressions. Only new samples touch the field as the tip advances.
const width = 968, height = 618;

// Points about four units apart. getPointAtLength() starts from the beginning on every call, and two
// thousand of those hold up the page for half a second.
function sample(path: SVGPathElement) {
  const [x0, y0, ...rest] = path.getAttribute('d')!.match(/-?[\d.]+/g)!.map(Number);
  const line = [{x: x0, y: y0, at: 0}];
  let from = line[0];
  for (let i = 0; i < rest.length; i += 6) {
    const [ax, ay, bx, by, x, y] = rest.slice(i, i + 6), {x: sx, y: sy} = from;
    for (let step = 1; step <= 24; step++) {
      const t = step / 24, u = 1 - t, a = u*u*u, b = 3*u*u*t, c = 3*u*t*t, d = t*t*t;
      const point = {x: a*sx + b*ax + c*bx + d*x, y: a*sy + b*ay + c*by + d*y, at: 0};
      const last = line[line.length - 1];
      point.at = last.at + Math.hypot(point.x - last.x, point.y - last.y);
      line.push(point);
    }
    from = line[line.length - 1];
  }
  const length = from.at, count = Math.ceil(length / 4);
  let i = 0;
  return Array.from({length: count + 1}, (_, n) => {
    const at = length * n / count;
    while (i < line.length - 2 && line[i + 1].at < at) i++;
    const a = line[i], b = line[i + 1], t = b.at > a.at ? (at - a.at) / (b.at - a.at) : 0;
    return {x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t};
  });
}

function handwriting(root: HTMLElement) {
  const marks: { x: number; y: number; radius: number; time: number }[] = [];
  const [main, bar] = root.querySelectorAll('path');
  const dot = root.querySelector('circle')!;

  function stroke(path: SVGPathElement, start: number, duration: number) {
    const radius = Number(path.getAttribute('stroke-width')) / 2;
    const points = sample(path);
    const count = points.length - 1;
    // Estimate curvature over a pen-width neighbourhood to suppress
    // quantization noise. The cube root slows the hand through turns.
    let time = 0;
    const times = points.map(({x,y}, i) => {
      const a = points[Math.max(0, i - 11)], b = points[Math.min(count, i + 11)];
      const bend = Math.hypot(a.x + b.x - 2*x, a.y + b.y - 2*y);
      time += Math.cbrt(2 + bend);
      return time;
    });
    points.forEach(({x,y}, i) => marks.push({x,y,radius,time: start + duration * times[i] / time}));
  }

  stroke(main, 0, 2280);
  for (let i = 1; i <= 20; i++) {
    marks.push({x: dot.cx.baseVal.value, y: dot.cy.baseVal.value,
      radius: dot.r.baseVal.value * Math.sin(i * Math.PI / 40), time: 2450 + i * 6});
  }
  stroke(bar, 2710, 235);
  return marks;
}

export function writeGlass(root: HTMLElement) {
  const canvas = root.querySelector('canvas')!;
  const gl = canvas.getContext('webgl2', {antialias: false, depth: false, premultipliedAlpha: false});
  function fallback() {
    canvas.hidden = true;
    root.classList.add('failed');
  }
  if (!gl) return fallback();
  const program = gl.createProgram()!;
  function attach(type: number, source: string) {
    const shader = gl!.createShader(type)!;
    gl!.shaderSource(shader, source);
    gl!.compileShader(shader);
    gl!.attachShader(program, shader);
    gl!.deleteShader(shader);
  }
  attach(gl.VERTEX_SHADER, `#version 300 es
    out vec2 uv;
    void main() {
      vec2 p = vec2(gl_VertexID == 1 ? 2. : 0., gl_VertexID == 2 ? 2. : 0.);
      uv = vec2(p.x, 1.-p.y);
      gl_Position = vec4(p*2.-1., 0., 1.);
    }`);
  attach(gl.FRAGMENT_SHADER, material);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return fallback();
  gl.useProgram(program);
  const dark = gl.getUniformLocation(program, 'dark');
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.R8, width, height);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  const field = new Uint8Array(width * height);
  // Neutral daylight keeps the pen visible while the environment loads.
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE,
    new Uint8Array([130, 142, 156]));
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.uniform1i(gl.getUniformLocation(program, 'scene'), 1);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT);
  gl.activeTexture(gl.TEXTURE0);
  const photo = new Image();
  photo.onload = () => {
    gl.activeTexture(gl.TEXTURE1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, photo);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.activeTexture(gl.TEXTURE0);
    paint();
  };
  photo.src = environment;
  const marks = handwriting(root);
  let next = 0, frame = 0, start = 0;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');

  function paint() {
    gl!.uniform1f(dark, document.documentElement.dataset.theme === 'dark' ? 1 : 0);
    gl!.drawArrays(gl!.TRIANGLES, 0, 3);
  }

  function draw(now: number) {
    start ||= now;
    const elapsed = motion.matches ? Infinity : now - start;
    let top = height, bottom = 0;
    while (next < marks.length && marks[next].time <= elapsed) {
      const {x,y,radius} = marks[next++];
      const cx = (x + 83.333) * width / 1933.333, cy = (y + 800) * height / 1233.333;
      const r = radius / 2;
      // Keep an exterior band for antialiasing and the contact shadow.
      const pad = r + 14;
      const first = Math.max(0, Math.floor(cy - pad)), last = Math.min(height, Math.ceil(cy + pad));
      top = Math.min(top, first);
      bottom = Math.max(bottom, last);
      for (let j = first; j < last; j++) {
        const dy = j + .5 - cy;
        for (let i = Math.max(0, Math.floor(cx - pad)); i < Math.min(width, cx + pad); i++) {
          const dx = i + .5 - cx;
          const index = j * width + i;
          field[index] = Math.max(field[index], Math.round(80 + 6 * (r - Math.sqrt(dx*dx + dy*dy))));
        }
      }
    }
    if (bottom > top) {
      gl!.texSubImage2D(gl!.TEXTURE_2D, 0, 0, top, width, bottom-top, gl!.RED, gl!.UNSIGNED_BYTE, field, top*width);
      paint();
    }
    if (next < marks.length) frame = requestAnimationFrame(draw);
  }

  // Click the word to see it written again.
  let clearing = false;
  root.addEventListener('click', () => {
    if (motion.matches || clearing || next < marks.length) return;
    clearing = true;
    surprise('wordmark');
    canvas.animate({opacity: [1, 0]}, {duration: 200, easing: 'ease-out'}).onfinish = () => {
      clearing = false;
      if (gl!.isContextLost()) return;
      field.fill(0);
      gl!.texSubImage2D(gl!.TEXTURE_2D, 0, 0, 0, width, height, gl!.RED, gl!.UNSIGNED_BYTE, field);
      paint();
      next = start = 0;
      frame = requestAnimationFrame(draw);
    };
  });

  // Oversample the narrow highlights, including on 1x displays.
  let density = matchMedia(`(resolution: ${devicePixelRatio}dppx)`);
  function fit() {
    if (!density.matches) {
      density.removeEventListener('change', fit);
      density = matchMedia(`(resolution: ${devicePixelRatio}dppx)`);
    }
    density.addEventListener('change', fit);
    const rect = root.getBoundingClientRect();
    const scale = Math.min(1200 / rect.width, devicePixelRatio * 2);
    const w = Math.round(rect.width * scale), h = Math.round(rect.height * scale);
    if (!w || !h) return;
    if (canvas.width === w && canvas.height === h) return paint();
    canvas.width = w;
    canvas.height = h;
    gl!.viewport(0, 0, canvas.width, canvas.height);
    paint();
  }
  const resize = new ResizeObserver(fit);
  const theme = new MutationObserver(paint);
  resize.observe(root);
  theme.observe(document.documentElement, {attributes: true, attributeFilter: ['data-theme']});
  canvas.addEventListener('webglcontextlost', () => {
    photo.onload = null;
    cancelAnimationFrame(frame);
    density.removeEventListener('change', fit);
    resize.disconnect();
    theme.disconnect();
    fallback();
  });
  fit();
  canvas.hidden = false;
  frame = requestAnimationFrame(draw);
}
