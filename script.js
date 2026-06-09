const canvas = document.querySelector("#orb-scene");
const ctx = canvas.getContext("2d");
const timeEl = document.querySelector("#local-time");

let size = 0;

function resize() {
  const rect = canvas.getBoundingClientRect();
  size = Math.max(320, Math.min(560, Math.floor(rect.width)));
  canvas.width = size;
  canvas.height = size;
}

function spherePoint(x, y, radius) {
  const nx = x / radius;
  const ny = y / radius;
  const nz2 = 1 - nx * nx - ny * ny;
  if (nz2 <= 0) return null;
  return { nx, ny, nz: Math.sqrt(nz2) };
}

function drawOrb(now) {
  const t = now * 0.001;
  const center = size / 2;
  const radius = size * 0.205;
  const image = ctx.createImageData(size, size);
  const data = image.data;

  for (let py = 0; py < size; py += 1) {
    for (let px = 0; px < size; px += 1) {
      const dx = px - center;
      const dy = py - center;
      const p = spherePoint(dx, dy, radius);
      const i = (py * size + px) * 4;

      if (!p) {
        data[i + 3] = 0;
        continue;
      }

      const bands =
        Math.sin((p.nx * 5.8 + p.ny * 2.1 + p.nz * 2.4 + t * 0.42) * Math.PI) +
        Math.sin((p.nx * -2.2 + p.ny * 7.8 + t * 0.55) * Math.PI);
      const swirl = Math.sin(Math.atan2(p.ny, p.nx) * 5 + p.nz * 7.2 + t * 0.8);
      const fresnel = Math.pow(1 - p.nz, 1.8);
      const light = Math.max(0, p.nx * -0.45 + p.ny * -0.55 + p.nz * 0.95);
      const shade = 0.34 + light * 0.78 + fresnel * 0.48;

      const r = (178 + 58 * bands + 34 * swirl + 80 * fresnel) * shade;
      const g = (225 + 42 * Math.sin(bands + 1.7) + 74 * p.nz) * shade;
      const b = (236 + 58 * Math.cos(swirl + bands) + 56 * fresnel) * shade;

      data[i] = Math.min(255, Math.max(0, r));
      data[i + 1] = Math.min(255, Math.max(0, g));
      data[i + 2] = Math.min(255, Math.max(0, b));
      data[i + 3] = 255;
    }
  }

  ctx.clearRect(0, 0, size, size);

  const glow = ctx.createRadialGradient(center, center, radius * 0.2, center, center, radius * 1.9);
  glow.addColorStop(0, "rgba(153,255,242,0.3)");
  glow.addColorStop(0.42, "rgba(255,130,225,0.16)");
  glow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(center, center, radius * 2, 0, Math.PI * 2);
  ctx.fill();

  ctx.putImageData(image, 0, 0);

  const edge = ctx.createRadialGradient(center - radius * 0.32, center - radius * 0.42, radius * 0.1, center, center, radius);
  edge.addColorStop(0, "rgba(255,255,255,0.65)");
  edge.addColorStop(0.45, "rgba(255,255,255,0.06)");
  edge.addColorStop(0.84, "rgba(0,0,0,0.08)");
  edge.addColorStop(1, "rgba(255,255,255,0.56)");
  ctx.globalCompositeOperation = "screen";
  ctx.fillStyle = edge;
  ctx.beginPath();
  ctx.arc(center, center, radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.globalCompositeOperation = "source-over";
  ctx.strokeStyle = "rgba(255,255,255,0.72)";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(center, center, radius, 0, Math.PI * 2);
  ctx.stroke();

  requestAnimationFrame(drawOrb);
}

function updateTime() {
  timeEl.textContent = new Intl.DateTimeFormat("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(new Date());
}

window.addEventListener("resize", resize);
resize();
updateTime();
setInterval(updateTime, 1000);
requestAnimationFrame(drawOrb);
