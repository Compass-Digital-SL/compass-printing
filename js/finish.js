// The finishing lamp: one printed card, one moving light, six finishes. Plain WebGL.
const C = { ink: [.09, .09, .09], paper: [.95, .94, .91], cobalt: [.137, .294, .91], red: [.937, .243, .212], yellow: [.96, .784, .259] };
// rough: blur of the lamp reflection. coat: strength. foil / emboss / spot act on the artwork only.
export const FINISHES = {
  matte: { ground: C.red, art: C.paper, rough: .9, coat: .1, foil: 0, emboss: 0, spot: 0, text: 'Low sheen and easy to read under any light. A good match for text-heavy pieces and muted colour.' },
  gloss: { ground: C.red, art: C.paper, rough: .05, coat: .85, foil: 0, emboss: 0, spot: 0, text: 'A bright, reflective surface that makes photographs and solid colour look deeper. It shows fingerprints more than matte.' },
  laminate: { ground: C.yellow, art: C.ink, rough: .42, coat: .5, foil: 0, emboss: 0, spot: 0, text: 'A thin film bonded over the print, in matte or gloss. It protects covers, menus and cards that get handled a lot.' },
  emboss: { ground: C.paper, art: C.paper, rough: .9, coat: .08, foil: 0, emboss: 1, spot: 0, text: 'The sheet is pressed between two forms so the artwork stands up from the surface. It works with ink or without. Specialist finish, confirmed per job.' },
  foil: { ground: C.cobalt, art: C.yellow, rough: .8, coat: .1, foil: 1, emboss: .3, spot: 0, text: 'Metallic film pressed on with heat. Best on bold shapes and larger type, because hairlines can fill in. Specialist finish, confirmed per job.' },
  spot: { ground: C.ink, art: C.ink, rough: .06, coat: .95, foil: 0, emboss: .12, spot: 1, text: 'Clear gloss placed on chosen areas of a matte sheet. You see it when the light moves. Specialist finish, confirmed per job.' },
};

const VERT = `attribute vec2 p;varying vec2 uv;varying vec3 P;uniform vec2 tilt;uniform float asp;
void main(){uv=p*.5+.5;vec3 q=vec3(p.x*asp,p.y,0.);float a=tilt.x,b=tilt.y;
q=vec3(q.x*cos(a),q.y,-q.x*sin(a));q=vec3(q.x,q.y*cos(b)-q.z*sin(b),q.y*sin(b)+q.z*cos(b));
P=vec3(p.x*asp,p.y,0.);float w=4.6-q.z;gl_Position=vec4(q.x*4.25/asp,q.y*4.25,0.,w);}`;
const FRAG = `precision highp float;varying vec2 uv;varying vec3 P;uniform sampler2D tex;uniform vec3 ground,art;uniform vec2 lamp,tilt;uniform float rough,coat,foil,emboss,spot;
float h2(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float box(vec2 d,vec2 s,float r){vec2 a=smoothstep(s+r,s-r,abs(d));return a.x*a.y;}
void main(){vec4 t=texture2D(tex,uv);float m=t.r,ph=n2(uv*vec2(900.,630.))+.5*n2(uv*vec2(330.,230.));
vec2 e=vec2(3.5/1200.,3.5/840.);vec2 g=vec2(texture2D(tex,uv+vec2(e.x,0.)).g-texture2D(tex,uv-vec2(e.x,0.)).g,texture2D(tex,uv+vec2(0.,e.y)).g-texture2D(tex,uv-vec2(0.,e.y)).g);
float smoothArea=max(spot*m,foil*m);float fibre=(1.-smoothArea)*.05*smoothstep(.0,.6,rough);
vec3 N=normalize(vec3(-g*emboss*3.2+fibre*(vec2(n2(uv*880.),n2(uv*880.+7.))-.5),1.));
vec3 Lp=vec3(lamp,1.15),L=normalize(Lp-P),V=normalize(vec3(sin(tilt.x)*4.,-sin(tilt.y)*4.,4.)-P);
float fall=1.25/(.55+.32*dot(Lp-P,Lp-P));float nl=max(dot(N,L),0.);
vec3 base=mix(ground,art,m);base*=mix(1.,.97+.05*ph,.8);
vec3 col=base*(.36+.72*nl*fall);
vec3 R=reflect(-V,N);vec2 hit=P.xy+R.xy/max(R.z,.05)*1.15;vec2 d=hit-lamp;
float area=mix(1.,m,spot);float r=mix(rough,.05,spot*m);
float refl=box(d,vec2(.52,.34),.03+r*1.1)*(1.-.55*r);
col+=vec3(1.,.985,.95)*refl*coat*area*(.55+.25*(1.-V.z));
float s=R.x*2.4+R.y*1.5+(lamp.x-P.x)*.55+(lamp.y-P.y)*.3;float bands=.5+.5*sin(s*3.1+n2(uv*5.)*.9);bands=pow(bands,2.2);
vec3 gold=mix(vec3(.42,.27,.08),vec3(1.,.86,.5),bands)+vec3(1.,.95,.8)*box(d,vec2(.5,.3),.3)*.6;gold*=.94+.1*h2(floor(uv*vec2(1200.,840.)));
col=mix(col,gold,foil*m);
gl_FragColor=vec4(col,1.);}`;

function paint() { // red: artwork, green: the same softened, used as height
  const w = 1200, h = 840, c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }); c.width = w; c.height = h;
  const draw = () => {
    x.fillStyle = '#000'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff';
    const s = 4.7, ox = 110, oy = 105, poly = pts => { x.beginPath(); pts.forEach(([a, b]) => x.lineTo(ox + a * s, oy + b * s)); x.fill(); };
    poly([[0, 0], [23.6, 20.8], [23.6, 98.8], [0, 78]]); poly([[26.4, 20.8], [48.6, 1.2], [48.6, 79.2], [26.4, 98.8]]); poly([[51.4, 1.2], [73.6, 20.8], [73.6, 98.8], [51.4, 79.2]]); poly([[76.4, 20.8], [100, 0], [100, 78], [76.4, 98.8]]);
    x.font = '900 178px "Sofia Sans Extra Condensed",sans-serif'; x.textBaseline = 'alphabetic';
    ['MAKE', 'EVERY', 'SHEET', 'COUNT'].forEach((t, i) => x.fillText(t, 655, 238 + i * 146, 440));
  };
  draw(); const a = x.getImageData(0, 0, w, h);
  x.filter = 'blur(4px)'; x.drawImage(c, 0, 0); x.filter = 'none'; const b = x.getImageData(0, 0, w, h);
  for (let i = 0; i < a.data.length; i += 4) a.data[i + 1] = b.data[i];
  return a;
}

export async function initLamp() {
  const cv = document.getElementById('lamp'), text = document.getElementById('lamp-text'), range = document.getElementById('lamp-x');
  const btns = [...document.querySelectorAll('[data-finish]')];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let target = FINISHES.foil, cur = structuredClone(target), lamp = [-.55, .45], goal = [...lamp], touched = still, vis = false, raf = 0, draw = () => {};
  const kick = () => { if (!raf && vis) raf = requestAnimationFrame(tick); };
  const pick = id => { target = FINISHES[id]; btns.forEach(b => b.setAttribute('aria-pressed', b.dataset.finish === id)); text.textContent = target.text; cv.setAttribute('aria-label', `Sample card shown with this finish: ${btns.find(b => b.dataset.finish === id).textContent}`); kick(); };
  btns.forEach(b => b.addEventListener('click', () => pick(b.dataset.finish)));
  text.textContent = target.text;
  range.addEventListener('input', () => { touched = true; goal = [(range.value / 100 - .5) * 2.8, .35]; kick(); });
  cv.addEventListener('pointermove', e => { touched = true; const r = cv.getBoundingClientRect(); goal = [((e.clientX - r.left) / r.width - .5) * 2.8, (.5 - (e.clientY - r.top) / r.height) * 2]; range.value = Math.round((goal[0] / 2.8 + .5) * 100); kick(); });

  // Setting up the shader is the heaviest work on the page, so wait until the lamp is about to be seen.
  await new Promise(ok => new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); ok(); } }, { rootMargin: '100% 0px' }).observe(cv));
  const gl = cv.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: false });
  if (!gl) return fallback();
  await document.fonts.load('900 178px "Sofia Sans Extra Condensed"');
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return fallback();
  gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, paint());
  for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  const u = n => gl.getUniformLocation(pr, n), U = Object.fromEntries(['ground', 'art', 'lamp', 'tilt', 'asp', 'rough', 'coat', 'foil', 'emboss', 'spot'].map(n => [n, u(n)]));
  gl.uniform1f(U.asp, 1200 / 840);
  draw = () => {
    gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform3fv(U.ground, cur.ground); gl.uniform3fv(U.art, cur.art); gl.uniform2fv(U.lamp, lamp); gl.uniform2f(U.tilt, lamp[0] * .13, -lamp[1] * .1);
    for (const k of ['rough', 'coat', 'foil', 'emboss', 'spot']) gl.uniform1f(U[k], cur[k]);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
  function tick(t) {
    raf = 0; if (!touched) goal = [Math.sin(t / 2100) * .95, .3 + Math.cos(t / 2900) * .35];
    const k = still ? 1 : .11; let move = 0; const mix = (a, b) => { const d = (b - a) * k; move += Math.abs(d); return a + d; };
    lamp = lamp.map((v, i) => mix(v, goal[i]));
    for (const n of ['rough', 'coat', 'foil', 'emboss', 'spot']) cur[n] = mix(cur[n], target[n]);
    for (const n of ['ground', 'art']) cur[n] = cur[n].map((v, i) => mix(v, target[n][i]));
    draw(); if (!touched || move > .0008) kick();
  }
  new IntersectionObserver(([e]) => { vis = e.isIntersecting; kick(); }).observe(cv);
  cv.addEventListener('webglcontextlost', fallback, { once: true });

  function fallback() { // no WebGL: keep the text and show a still
    const img = new Image(); img.src = '/assets/img/finish-still-1200.webp'; img.alt = 'A cobalt sample card with a gold foil-stamped fold mark'; img.width = 1200; img.height = 840;
    document.querySelector('.lamp-ctl').hidden = true; cv.replaceWith(img); draw = () => {};
  }
}
