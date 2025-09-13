const canvas = document.getElementById("spray");
const ctx = canvas.getContext("2d");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

const particles = [];
const dotSize = 1;
let spraying = false;
let pointerX = 0, pointerY = 0;

// 3D offsets for parallax effect
let targetX = 0, targetY = 0;
let offsetX = 0, offsetY = 0;

class Particle {
  constructor(x, y, color, burst = false) {
    this.x = x;
    this.y = y;
    this.z = (Math.random() - 0.5) * 400; // depth variation
    this.color = color;

    const angle = Math.random() * Math.PI * 2;
    const speed = burst
      ? 1.5 + Math.random() * 2
      : 0.2 + Math.random() * 0.5;

    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;

    this.life = burst ? 120 : Infinity;
    this.alpha = 1;
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;

    if (this.life !== Infinity) {
      this.life--;
      this.alpha = Math.max(0, this.life / 120);
    }

    if (this.life === Infinity) {
      if (this.x < 0 || this.x > canvas.width) this.vx *= -1;
      if (this.y < 0 || this.y > canvas.height) this.vy *= -1;
    }
  }

  draw(ctx) {
    const perspective = 400 / (400 + this.z);
    const screenX = this.x + offsetX * perspective;
    const screenY = this.y + offsetY * perspective;

    ctx.fillStyle = this.color;
    ctx.globalAlpha = this.alpha;

    ctx.shadowBlur = 6;
    ctx.shadowColor = this.color;
    ctx.beginPath();
    ctx.arc(screenX, screenY, dotSize, 0, Math.PI * 15);
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;
  }
}

function initBackground() {
  const color = "#5b5b5bff";
  for (let i = 0; i < 500; i++) {
    particles.push(
      new Particle(Math.random() * canvas.width, Math.random() * canvas.height, color)
    );
  }
}
initBackground();

function spray(x, y) {
  const color = "#5b5b5bff";
  for (let i = 0; i < 6; i++) {
    particles.push(new Particle(x, y, color, true));
  }
}

function animate() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // smooth easing toward cursor offset
  offsetX += (targetX - offsetX) * 0.05;
  offsetY += (targetY - offsetY) * 0.05;

  // keep spraying while mouse is held
  if (spraying) {
    spray(pointerX, pointerY);
  }

  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.update();
    p.draw(ctx);
    if (p.life !== Infinity && p.life <= 0) {
      particles.splice(i, 1);
    }
  }

  requestAnimationFrame(animate);
}
animate();

// Mouse Events
canvas.addEventListener("mousedown", e => {
  spraying = true;
  pointerX = e.offsetX;
  pointerY = e.offsetY;
});
canvas.addEventListener("mousemove", e => {
  pointerX = e.offsetX;
  pointerY = e.offsetY;
});
window.addEventListener("mouseup", () => spraying = false);

// Touch Events
canvas.addEventListener("touchstart", e => {
  spraying = true;
  const rect = canvas.getBoundingClientRect();
  pointerX = e.touches[0].clientX - rect.left;
  pointerY = e.touches[0].clientY - rect.top;
});
canvas.addEventListener("touchmove", e => {
  if (!spraying) return;
  const rect = canvas.getBoundingClientRect();
  pointerX = e.touches[0].clientX - rect.left;
  pointerY = e.touches[0].clientY - rect.top;
});
canvas.addEventListener("touchend", () => spraying = false);

// Cursor Parallax
document.addEventListener("mousemove", e => {
  targetX = (e.clientX / window.innerWidth - 0.5) * 150;
  targetY = (e.clientY / window.innerHeight - 0.5) * 150;
});

// Resize
window.addEventListener("resize", () => {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  particles.length = 0;
  initBackground();
});
