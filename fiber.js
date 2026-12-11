// Draw individual glass strands along a twisted ribbon.
const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let frame;

let offset = 0;
let target = 0;
let visible = false;
let paused = false;
let elapsed = 0;
let previous = 0;
const toggle = document.querySelector('#motion');

function draw(now) {
  if (previous) elapsed += Math.min(50, now - previous);
  previous = now;
  const time = elapsed;
  offset += (target - offset) * .055;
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
      const center = .57 + .21 * Math.sin(6.4 * x - .35 + offset);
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
  if (visible && !motion.matches && !paused) frame = requestAnimationFrame(draw);
}

function restart() {
  cancelAnimationFrame(frame);
  previous = 0;
  toggle.hidden = motion.matches;
  if (motion.matches) offset = target = 0;
  draw(0);
}

toggle.addEventListener('click', () => {
  paused = !paused;
  toggle.textContent = paused ? 'Play animation' : 'Pause animation';
  restart();
});
const hero = canvas.closest('header');
hero.addEventListener('pointermove', event => {
  if (event.pointerType === 'mouse' && !paused && !motion.matches) {
    target = (event.clientX / innerWidth - .5) * .85;
  }
});
hero.addEventListener('pointerleave', () => { target = 0; });
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  restart();
}).observe(canvas);
motion.addEventListener('change', restart);
window.addEventListener('resize', restart);
restart();

const fault = document.querySelector('#fault');
const diagnosis = fault.closest('details').querySelector('output');
const explanations = [
  diagnosis.textContent,
  'DNS could not resolve the name. Check the hostname and its DNS record before testing the server.',
  'DNS succeeded. TCP was refused before TLS could begin. Check whether the service is listening on the requested port.'
];
fault.addEventListener('change', () => {
  diagnosis.textContent = explanations[fault.selectedIndex];
});

// Apply entrance effects only after a section reaches the viewport.
const reveal = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    entry.target.classList.add('entered');
    reveal.unobserve(entry.target);
  }
}, { threshold: .08 });
document.querySelectorAll('section h2, article, ol li, .lead').forEach(item => reveal.observe(item));
