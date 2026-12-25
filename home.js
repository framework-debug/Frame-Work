// The scene is a real-time optical effect over a texture of the live heading.
// The center opens onto the actual interactive project section underneath it.
function glassRenderer(canvas) {
  const gl = canvas.getContext('webgl', {
    alpha: true,
    premultipliedAlpha: false,
    antialias: false,
    depth: false,
  });
  if (!gl) return null;
  const program = gl.createProgram();
  function compile(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  compile(
    gl.VERTEX_SHADER,
    `
    attribute vec2 position;
    void main(){gl_Position=vec4(position,0.,1.);}
  `,
  );
  compile(
    gl.FRAGMENT_SHADER,
    `
    precision highp float;
    uniform vec2 size, offset;
    uniform sampler2D word;
    uniform float progress, center, extent;
    float band(float x, float c, float w){
      float v=(x-c)/w;
      return 1./(1.+v*v);
    }
    float grain(vec2 p){
      vec3 h=fract(p.xyx*vec3(.1031,.1030,.0973));
      h+=dot(h,h.yzx+33.33);
      return fract((h.x+h.y)*h.z);
    }
    vec3 typeAt(vec2 pt){
      vec2 uv=pt/size;
      return texture2D(word,uv).rgb;
    }
    void main(){
      vec2 p=vec2(gl_FragCoord.x,size.y-gl_FragCoord.y);
      vec2 anchor=vec2(size.x*.5,size.y*center);
      float t=smoothstep(.08,.98,progress);
      float turn=mix(.359,0.,smoothstep(0.,.58,progress));
      mat2 rot=mat2(cos(turn),sin(turn),-sin(turn),cos(turn));
      vec2 origin=mix(anchor+offset,size*.5,t);
      vec2 local=rot*(p-origin);
      float r=extent*.104;
      vec2 halfBox=mix(vec2(extent*.225,r),size*.525,t);
      float rad=mix(r,min(r*.32,size.y*.08),t);
      vec2 q=abs(local)-halfBox+rad;
      vec2 edge=max(q,0.);
      float d=length(edge)+min(max(q.x,q.y),0.)-rad;
      float z=-d/r;
      float reveal=smoothstep(.29,.56,progress);
      float alpha=1.-reveal*smoothstep(0.,.09,z);
      if(alpha<.001){gl_FragColor=vec4(0.);return;}
      float noise=grain(floor(p))-.5;
      vec3 bg=vec3(.039,.039,.042)+.015*(1.-length(p/size-.5));
      vec3 color=bg+typeAt(p)*(1.-t*.9);
      if(z>-.38){
        vec2 uv=local/halfBox;
        vec2 n=normalize(edge*sign(local)+.0001*uv);
        vec2 normal=n*rot;
        float light=dot(normal,vec2(-.35,-.937));
        float gleam=pow(abs(light),6.);
        float u=uv.x;
        float v=uv.y;
        float sparkle=band(u,-.57,.095)*max(0.,v)+band(u,.63,.12)*max(0.,-v);
        if(z>0.){
          // Curved edge compresses the outer image more than the center.
          vec2 sampleAt=origin+(p-origin)*vec2(.94-.022*v*v,.965-.034*v*v) - vec2(.185*r,.02*r)
                      -normal*r*(.01/(.095+z))*(1.-smoothstep(.55,.97,z));
          vec2 split=vec2(.8,.38)*r*(.008+.009*abs(u)+.017*band(z,.1,.08));
          vec3 refracted=vec3(typeAt(sampleAt+split).r,typeAt(sampleAt).g,typeAt(sampleAt-split).b);
          vec2 blur=vec2(.009*r,.004*r);
          refracted=(refracted*3.+typeAt(sampleAt+blur)+typeAt(sampleAt-blur)
                    +typeAt(sampleAt+vec2(-blur.y,blur.x))+typeAt(sampleAt+vec2(blur.y,-blur.x)))/7.;
          vec3 pane=bg+refracted*.81+vec3(.034,.034,.042);
          pane*=1.-.53*band(z,.035,.03);
          pane+=gleam*(.085*band(z,.17,.14)+.14*band(z,.1,.05));
          color=mix(color,pane,smoothstep(0.,.014,z));
          color=mix(color,vec3(.91),reveal);
        }
        // Narrow reflected strips and dispersed light at the bevel.
        float key=.27+.73*gleam;
        float reflection=band(z,.128-.038*u*v,.024)*gleam*
                         (v<0.?band(u,.36,.18):band(u,-.4,.17));
        float darkSeam=band(z,.045,.021);
        color*=1.-.57*darkSeam;
        float a=band(z,.014,.007)*(.4+.6*abs(n.x));
        float b=band(z,.058+.025*u,.012)*(.13+.7*gleam);
        float strip=band(z,.13+.05*u*v,.026)*gleam*band(u,.28,.27);
        color*=1.-.82*band(z,.04,.065);
        color+=vec3(.86,.91,1.)*(a*.72+b*.32+strip*.32+reflection*1.28);
        color+=vec3(.96,.89,.74)*band(z,.079,.009)*(.16+.46*gleam);
        color+=vec3(.06,.25,.8)*band(z,.038,.012)*key*(.6+.4*sin(u*14.));
        color+=vec3(1.,.3,.015)*(band(z,.023,.012)*(.4+.4*cos(u*15.))+band(z,.01,.06)*sparkle*.64);
        color+=vec3(1.,.49,.12)*sparkle*band(z,-.006,.051)*.54*smoothstep(-.36,0.,z);
        color+=vec3(.24,.46,.85)*band(z,.017,.025)*band(u,-.12,.14);
      }
      color+=noise*.052;
      gl_FragColor=vec4(color,alpha);
    }
  `,
  );
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, 'position');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  const uniforms = {};
  for (const key of ['size', 'offset', 'progress', 'center', 'extent'])
    uniforms[key] = gl.getUniformLocation(program, key);
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  for (const wrap of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
    gl.texParameteri(gl.TEXTURE_2D, wrap, gl.CLAMP_TO_EDGE);
  const raster = document.createElement('canvas');
  const ctx = raster.getContext('2d');
  let scale, textureSize;
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    // Mobile browser controls can resize the viewport without changing the pinned stage.
    const size = [w, h, devicePixelRatio].join(':');
    if (size === textureSize) return;
    textureSize = size;
    scale = Math.min(
      w <= 760 ? 1.5 : 2,
      devicePixelRatio,
      Math.sqrt(2600000 / (w * h)),
      gl.getParameter(gl.MAX_TEXTURE_SIZE) / Math.max(w, h),
    );
    const W = (canvas.width = Math.round(w * scale));
    const H = (canvas.height = Math.round(h * scale));
    raster.width = W;
    raster.height = H;
    const small = w <= 760;
    const center = small ? 0.473 : 0.462;
    const extent = Math.min(W, H * (small ? 1.1 : 1.82));
    gl.viewport(0, 0, W, H);
    gl.uniform2f(uniforms.size, W, H);
    gl.uniform1f(uniforms.center, center);
    gl.uniform1f(uniforms.extent, extent);
    const word = document.querySelector('#wordmark').firstChild.textContent;
    ctx.font = '625 400px Archivo, sans-serif';
    ctx.letterSpacing = '-13px';
    const m = ctx.measureText(word);
    const height = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
    ctx.translate(0.03 * W, H * center);
    ctx.scale((0.925 * W) / (m.actualBoundingBoxLeft + m.actualBoundingBoxRight), (extent * 0.196) / height);
    const baseline = (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
    ctx.fillStyle = '#d2d2d3';
    ctx.fillText(word, m.actualBoundingBoxLeft, baseline);
    ctx.resetTransform();
    ctx.fillStyle = '#f05702';
    ctx.beginPath();
    ctx.ellipse(0.966 * W, H * center + extent * 0.075, 0.0157 * W, 0.0188 * extent, 0, 0, Math.PI * 2);
    ctx.fill();
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, raster);
  }
  return {
    resize,
    draw(t, x, y) {
      gl.uniform2f(uniforms.offset, x * scale, y * scale);
      gl.uniform1f(uniforms.progress, t);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}

(() => {
  const buttons = document.querySelectorAll('.switches button');
  const images = document.querySelectorAll('.monitor img');
  const notes = document.querySelectorAll('.project-notes > div');
  buttons.forEach((button, index) =>
    button.addEventListener('click', () => {
      buttons.forEach((item, i) => {
        item.setAttribute('aria-pressed', i === index);
        images[i].hidden = notes[i].hidden = i !== index;
      });
    }),
  );
  const opening = document.querySelector('.opening');
  const mast = document.querySelector('.mast');
  const stage = document.querySelector('.stage');
  const examples = document.querySelector('.examples');
  const canvas = document.querySelector('#lens');
  const pitch = mast.querySelector('.pitch');
  const foot = mast.querySelector('.mast-foot');
  const reel = document.querySelector('.reel');
  const frame = document.querySelector('.reel-frame');
  const shelf = document.querySelector('.shelf');
  const track = document.querySelector('.shelf-track');
  const viewport = matchMedia('(min-height: 611px), (max-width: 760px) and (min-height: 550px)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const motionEnabled = () => viewport.matches && !reduced.matches;
  const phone = matchMedia('(max-width: 760px)');
  const reelStage = reel.querySelector('.reel-stage');
  const shelfWindow = shelf.querySelector('.shelf-window');
  let revealDistance, shelfSpeed, shelfTop, reelTop;
  const clamp = (value) => Math.max(0, Math.min(1, value));
  let lens,
    request,
    travel = 0,
    x = 0,
    y = 0,
    aimX = 0,
    aimY = 0;
  function refresh() {
    if (!request) request = requestAnimationFrame(update);
  }
  function setup() {
    document.body.classList.toggle('scrolling', motionEnabled());
    if (!motionEnabled()) {
      window.removeEventListener('scroll', refresh);
      window.removeEventListener('resize', setup);
      mast.classList.remove('rendered');
      foot.inert = examples.inert = false;
      for (const el of [mast, examples, pitch, foot, track, shelf]) el.removeAttribute('style');
      x = y = aimX = aimY = 0;
      return;
    }
    window.addEventListener('scroll', refresh, { passive: true });
    window.addEventListener('resize', setup);
    travel = Math.max(0, track.offsetWidth - shelf.clientWidth);
    // Measure stable CSS dimensions so mobile browser chrome doesn't change the scroll timeline.
    revealDistance = Math.min(stage.offsetHeight, opening.offsetHeight - stage.offsetHeight);
    shelfSpeed = phone.matches ? 1.25 : 1;
    shelfTop = parseFloat(getComputedStyle(shelfWindow).top);
    reelTop = parseFloat(getComputedStyle(reelStage).top);
    shelf.style.height = shelfWindow.offsetHeight + travel / shelfSpeed + 'px';
    mast.style.opacity = '';
    mast.classList.toggle('rendered', !!lens);
    lens?.resize();
    refresh();
  }
  async function init() {
    setup();
    if (!motionEnabled() || lens) return;
    try {
      await document.fonts.load('625 400px Archivo');
      if (!motionEnabled() || lens) return;
      lens = glassRenderer(canvas);
    } catch (error) {
      console.warn('Optical rendering unavailable', error);
    }
    setup();
  }
  function update() {
    request = 0;
    if (!motionEnabled()) return;
    const height = stage.clientHeight;
    const top = opening.getBoundingClientRect().top;
    const t = clamp(-top / revealDistance);
    const hideExamples = t < 0.58;
    const hideChoices = t > 0.27;
    if (examples.inert !== hideExamples) examples.inert = hideExamples;
    if (foot.inert !== hideChoices) foot.inert = hideChoices;
    mast.style.visibility = t >= 1 ? 'hidden' : 'visible';
    if (t < 1) {
      pitch.style.opacity = foot.style.opacity = clamp(1 - t * 3.4);
      examples.style.transform = 'scale(' + (0.76 + 0.24 * clamp(t * 1.05)) + ')';
      if (lens) {
        x += (aimX - x) * 0.15;
        y += (aimY - y) * 0.15;
        lens.draw(t, x, y);
        if (Math.abs(x - aimX) + Math.abs(y - aimY) > 0.2) refresh();
      } else mast.style.opacity = clamp(1 - t * 1.85);
    } else examples.style.transform = 'none';
    const rect = reel.getBoundingClientRect();
    if (rect.top < height && rect.bottom > 0 && rect.height > reelStage.offsetHeight) {
      const u = clamp((reelTop - rect.top) / (rect.height - reelStage.offsetHeight));
      frame.style.transform = 'scale(' + (0.37 + 0.63 * clamp(u * 1.6)) + ')';
      frame.style.borderRadius = (1 - clamp(u * 1.6)) * 26 + 'px';
      frame.children[1].style.clipPath = 'inset(0 ' + 100 * clamp((0.58 - u) * 4) + '% 0 0)';
      frame.children[2].style.clipPath = 'inset(0 ' + 100 * clamp((0.95 - u) * 4) + '% 0 0)';
    }
    track.style.transform =
      'translate3d(' + Math.max(-travel, Math.min(0, (shelf.getBoundingClientRect().top - shelfTop) * shelfSpeed)) + 'px,0,0)';
  }
  // Native scrolling stays in control, including keyboard focus inside the track.
  shelf.addEventListener('focusin', (event) => {
    if (!motionEnabled() || !event.target.matches(':focus-visible')) return;
    const item = event.target.closest('article,.shelf-heading');
    if (!item) return;
    const target = item.getBoundingClientRect().left - track.getBoundingClientRect().left;
    window.scrollTo(0, window.scrollY + shelf.getBoundingClientRect().top - shelfTop + Math.min(target, travel) / shelfSpeed);
  });
  // Make the pinned showcase reachable with Tab without requiring a wheel.
  const skip = document.querySelector('.jump-examples');
  skip.addEventListener('click', (event) => {
    event.preventDefault();
    if (motionEnabled()) {
      window.scrollTo(0, revealDistance);
      examples.inert = false;
    } else examples.scrollIntoView();
    buttons[0].focus({ preventScroll: true });
  });
  viewport.addEventListener('change', init);
  reduced.addEventListener('change', init);
  // Reconcile CSS layout changes even when the browser delays a media change event.
  new ResizeObserver(() => {
    if (document.body.classList.contains('scrolling') !== motionEnabled()) init();
  }).observe(stage);
  window.addEventListener(
    'pointermove',
    (event) => {
      if (event.pointerType !== 'mouse' || !motionEnabled() || scrollY > stage.offsetHeight) return;
      aimX = (event.clientX - innerWidth / 2) * 0.48;
      aimY = (event.clientY - innerHeight / 2) * 0.22;
      refresh();
    },
    { passive: true },
  );
  document.documentElement.addEventListener('pointerleave', () => {
    aimX = aimY = 0;
    refresh();
  });
  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    lens = null;
    mast.classList.remove('rendered');
    refresh();
  });
  canvas.addEventListener('webglcontextrestored', init);
  init();
})();
