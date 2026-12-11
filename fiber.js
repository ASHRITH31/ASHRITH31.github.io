// Draw individual glass strands along a twisted ribbon.
const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let frame;

function draw(time) {
  const {width, height} = canvas.getBoundingClientRect();
  const scale = Math.min(devicePixelRatio, 2);
  if (canvas.width !== Math.round(width * scale) || canvas.height !== Math.round(height * scale)) {
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
  }
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.clearRect(0, 0, width, height);
  const ink = ctx.createLinearGradient(0, 0, width, 0);
  const pulse = (time / 6500) % 1;
  ink.addColorStop(0, '#5333eb');
  ink.addColorStop(0.48, '#007bed');
  ink.addColorStop(1, '#00bddb');
  for (let i = 0; i < 96; i++) {
    const angle = i * Math.PI / 48;
    ctx.beginPath();
    for (let j = 0; j <= 160; j++) {
      const x = j / 160;
      const center = .57 + .21 * Math.sin(6.4 * x - .35);
      const twist = Math.sin(angle + 5 * x + time / 4000);
      const y = center + twist * (.17 + .13 * Math.cos(10 * x));
      ctx.lineTo(x * width, y * height);
    }
    ctx.strokeStyle = i % 7 ? ink : '#fff';
    ctx.globalAlpha = .45;
    ctx.lineWidth = 1;
    ctx.stroke();
    if (i % 9 === 0) {
      ctx.strokeStyle = 'white';
      ctx.globalAlpha = .95;
      ctx.setLineDash([16, width * 1.6]);
      ctx.lineDashOffset = -((pulse + i / 96) % 1) * width * 1.35;
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  if (!motion.matches) frame = requestAnimationFrame(draw);
}

function restart() {
  cancelAnimationFrame(frame);
  draw(0);
}
new IntersectionObserver(([entry]) => {
  cancelAnimationFrame(frame);
  if (entry.isIntersecting) restart();
}).observe(canvas);
motion.addEventListener('change', restart);
window.addEventListener('resize', restart);
restart();
