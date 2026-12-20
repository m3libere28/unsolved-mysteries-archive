/* Surface-local lamp response, registered to the offline camera plates.
   Screen blend preserves the photographed grime/texture; the screen itself is excluded. */
export function createRoomLighting(plate) {
  const light = document.createElement('canvas');
  light.className = 'room-lamp-response';
  light.setAttribute('aria-hidden', 'true');
  light.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;mix-blend-mode:screen';
  plate.prepend(light);
  const ctx = light.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = true, alive = true, last = 0, clock = 0, next = 0, target = .83, energy = .83, key = '';
  const observer = new IntersectionObserver(([entry]) => visible = entry.isIntersecting);
  observer.observe(plate);
  // Each response is limited to an actual surface, avoiding a floating glow over the video.
  const wash = (points, center, radius, strength, color = '255,174,88') => {
    ctx.save(); ctx.beginPath(); points.forEach(([x,y],i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y)); ctx.closePath(); ctx.clip();
    const g = ctx.createRadialGradient(...center, 0, ...center, radius);
    g.addColorStop(0, `rgba(${color},${strength})`); g.addColorStop(.42, `rgba(${color},${strength*.55})`); g.addColorStop(1, `rgba(${color},0)`);
    ctx.fillStyle = g; ctx.fillRect(0,0,1,1); ctx.restore();
  };
  const update = ({width,height,phone}) => {
    const nextKey = `${width}:${height}:${phone}`; if (nextKey === key) return; key = nextKey;
    light.width = Math.min(width,1280); light.height = Math.round(height*light.width/width);
    ctx.setTransform(light.width,0,0,light.height,0,0); ctx.clearRect(0,0,1,1);
    if (phone) {
      // The lamp is outside this tighter camera crop; only its grazing bounce remains.
      wash([[0,.16],[1,.16],[1,.216],[0,.216]], [.02,.18], .75,.13);
      wash([[0,.225],[.035,.25],[.035,.75],[0,.78]], [0,.38],.6,.18);
      wash([[0,.78],[1,.78],[1,.85],[0,.85]], [.1,.82],.8,.12);
    } else {
      // Translucent shade, wall spill, facing book spines, paper and table, then grazing metal.
      wash([[0,.355],[.157,.355],[.111,.226],[.041,.226]], [.077,.317],.13,.85,'255,199,119');
      wash([[0,.25],[.172,.25],[.172,.46],[0,.46]], [.08,.35],.19,.13);
      wash([[.173,.462],[.331,.462],[.331,.846],[.173,.846]], [.18,.52],.43,.22);
      wash([[0,.886],[.164,.825],[.33,.853],[.971,.936],[.981,.977],[0,.983]], [.18,.88],.73,.18);
      wash([[.075,.827],[.268,.827],[.258,.945],[.061,.958]], [.115,.87],.27,.15);
      // Narrow rim polygons follow the case; deliberately never cover the CRT aperture.
      wash([[.349,.067],[.389,.074],[.389,.813],[.356,.823]], [.35,.39],.62,.29);
      wash([[.358,.071],[.948,.087],[.947,.123],[.369,.112]], [.37,.092],.62,.18);
      wash([[.379,.747],[.789,.736],[.936,.772],[.359,.816]], [.38,.785],.65,.18);
      wash([[.798,.179],[.819,.183],[.807,.722],[.789,.737]], [.8,.45],.36,.055);
      // Small, diffuse warm reflection on the clock metal.
      wash([[0,.592],[.143,.592],[.143,.87],[0,.87]], [.077,.65],.2,.19);
    }
  };
  const tick = time => {
    if (!alive) return; requestAnimationFrame(tick);
    if (time-last < 40) return;
    const dt = Math.min(.08,(time-last)/1000); last=time;
    if (document.hidden || !visible || document.body.classList.contains('paused')) return;
    if (reduced.matches) { light.style.opacity='.32'; return; }
    clock += dt;
    if (clock >= next) {
      // Irregular dwell and recovery, rather than a repeating pulse or synchronized flashes.
      target = Math.random() < .23 ? .48 + Math.random()*.15 : .77 + Math.random()*.23;
      next = clock + (target < .65 ? .24 + Math.random()*.22 : .8 + Math.random()*2.2);
    }
    energy += (target-energy)*(1-Math.exp(-dt*5.5));
    light.style.opacity = String(.12 + energy*.43);
    light.dataset.energy = energy.toFixed(3);
  };
  light.style.opacity='.45'; requestAnimationFrame(tick);
  return {update,destroy(){alive=false;observer.disconnect();light.remove();}};
}
