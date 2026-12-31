/* =========================================================
   إعدادات الهدية
   ========================================================= */
const CONFIG = {
  name: 'فريسكتي',
  password: '27/05/2026',
  message: 'وسع وسع انهارده يوم م عادي انهارده عيد ميلاد احلي اخ وصاحب ف الدنيا دي كلها كل سنه وانت طيب يا روح قلب اخوك وربنا يخليك ليا يانور عيني ونفضل ديما جمب بعض وفي ضهر بعض كل سنه وانت طيب يا اغلي من عنيا ويارب تكون سنه سعيده عليك يانن عيوني 👬🫂❣️😍🎂',
  photos: ['images/1.jpg', 'images/2.jpg', 'images/3.jpg', 'images/4.jpg', 'images/5.jpg']
};

const $ = id => document.getElementById(id);
const AR_DIGITS = /[\u0660-\u0669\u06F0-\u06F9]/g;
const toLatin = s => String(s || '').replace(AR_DIGITS, c => {
  const code = c.charCodeAt(0);
  return String(code >= 0x06F0 ? code - 0x06F0 : code - 0x0660);
});

const screens = ['s-pass', 's-load', 's-cake', 's-photos', 's-final'];
function show(id) { screens.forEach(s => $(s).classList.toggle('active', s === id)); }

function fail(errId, inputEl, text) {
  const e = $(errId);
  e.textContent = text;
  e.classList.add('show');
  if (inputEl) {
    inputEl.classList.remove('shake'); void inputEl.offsetWidth;
    inputEl.classList.add('shake');
    if (inputEl.select) inputEl.select();
  }
  if (navigator.vibrate) navigator.vibrate(30);
}

/* ========================= كلمة السر ========================= */
function passKey(v) { return toLatin(v).split(/\D+/).filter(Boolean).map(x => String(parseInt(x, 10))); }
const TARGET = passKey(CONFIG.password);
function passOk(input) {
  const got = passKey(input);
  if (!got.length) return false;
  const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
  if (same(got, TARGET)) return true;
  const swapped = [TARGET[1], TARGET[0], TARGET[2]];
  if (same(got, swapped)) return true;
  const pad = a => a.map(v => v.padStart(2, '0')).join('');
  const cands = new Set([TARGET.join(''), pad(TARGET), swapped.join(''), pad(swapped)]);
  return cands.has(toLatin(input).replace(/\D/g, ''));
}

$('btn-pass').addEventListener('click', () => {
  const v = $('in-pass').value;
  if (!toLatin(v).trim()) return fail('err-pass', $('in-pass'), 'اكتب كلمة السر');
  if (!passOk(v)) return fail('err-pass', $('in-pass'), 'كلمة السر غلط 🙃');
  $('err-pass').classList.remove('show');
  startLoading();
});
$('in-pass').addEventListener('keydown', e => { if (e.key === 'Enter') $('btn-pass').click(); });

/* ========================= التحميل ========================= */
function startLoading() {
  show('s-load');
  const bar = $('bar-fill');
  bar.style.width = '0';
  requestAnimationFrame(() => { bar.style.width = '100%'; });
  setTimeout(() => { show('s-cake'); startCake(); }, 2350);
}

/* ========================= التورتة ========================= */
const flames = Array.from(document.querySelectorAll('.flame'));
const cakeWrap = document.querySelector('.cake-wrap');
const cakeSvg = $('cake');
const smokeHost = $('smoke');
const hintEl = $('hint');
const blowBtn = $('btn-blow');
const blowNote = $('blow-note');

let allLit = false;
let blown = false;
let eating = false;
let bites = 0;
let holes = [];

function startCake() {
  hintEl.textContent = 'لحظة...';
  blowBtn.style.display = 'none';
  blowNote.textContent = '';
  flames.forEach(f => f.classList.remove('lit', 'out'));
  allLit = false; blown = false; eating = false; bites = 0; holes = [];

  flames.forEach((f, i) => {
    setTimeout(() => {
      f.classList.add('lit');
      if (i === flames.length - 1) {
        allLit = true;
        if (!blown) {
          hintEl.textContent = 'انفخ الشمع';
          blowBtn.style.display = '';
        }
      }
    }, 600 + i * 560);
  });
}

/* ---------- صوت النفخ ---------- */
let audioCtx = null;
function getCtx() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  return audioCtx;
}
function whoosh() {
  try {
    const ctx = getCtx();
    const dur = 0.55;
    const buf = ctx.createBuffer(1, ctx.sampleRate * dur, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) {
      const t = i / d.length;
      d[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, 2.2) * 0.5;
    }
    const src = ctx.createBufferSource(); src.buffer = buf;
    const flt = ctx.createBiquadFilter(); flt.type = 'lowpass'; flt.frequency.value = 1400;
    const g = ctx.createGain(); g.gain.value = 0.7;
    src.connect(flt); flt.connect(g); g.connect(ctx.destination);
    src.start();
  } catch (e) { /* الصوت مش متاح */ }
}

/* ---------- المايك ---------- */
let micStream = null;
let micRAF = null;

async function startMic() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    blowNote.textContent = 'المايك مش متاح هنا. دوس على التورتة عشان تنفخ.';
    return;
  }
  blowBtn.textContent = 'بستنى إذن المايك...';
  try {
    micStream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false }
    });
  } catch (err) {
    blowBtn.textContent = '🎤 انفخ بالمايك';
    blowNote.textContent = 'مفيش إذن للمايك. دوس على التورتة عشان تنفخ.';
    return;
  }

  const ctx = getCtx();
  if (ctx.state === 'suspended') await ctx.resume();
  const src = ctx.createMediaStreamSource(micStream);
  const an = ctx.createAnalyser();
  an.fftSize = 2048;
  an.smoothingTimeConstant = 0.6;
  src.connect(an);

  const data = new Uint8Array(an.frequencyBinCount);
  const from = 2, to = 22;
  let hot = 0;

  blowBtn.textContent = 'انفخ دلوقتي 💨';
  blowNote.textContent = 'قرّب الموبايل من بقك وانفخ';

  const loop = () => {
    if (blown) return;
    an.getByteFrequencyData(data);
    let sum = 0;
    for (let i = from; i <= to; i++) sum += data[i];
    const avg = sum / (to - from + 1);
    if (avg > 118) hot++; else hot = Math.max(0, hot - 1);
    if (hot >= 5) { blowOut(); return; }
    micRAF = requestAnimationFrame(loop);
  };
  loop();
}

function stopMic() {
  if (micRAF) cancelAnimationFrame(micRAF);
  micRAF = null;
  if (micStream) { micStream.getTracks().forEach(t => t.stop()); micStream = null; }
}

/* ---------- الطفي ---------- */
function blowOut() {
  if (blown) return;
  blown = true;
  stopMic();
  blowBtn.style.display = 'none';
  blowNote.textContent = '';
  hintEl.textContent = '';
  whoosh();
  if (navigator.vibrate) navigator.vibrate([15, 40, 15]);

  flames.forEach((f, i) => {
    setTimeout(() => {
      f.classList.remove('lit');
      f.classList.add('out');
      puff(i);
    }, i * 90);
  });

  setTimeout(() => { if (!eating) hintEl.textContent = 'دوس على التورتة'; }, 700);
}

function puff(i) {
  const xs = [25, 37.5, 50, 62.5, 75];
  const p = document.createElement('span');
  p.className = 'puff';
  p.style.left = xs[i] + '%';
  p.style.top = '19%';
  smokeHost.appendChild(p);
  p.animate([
    { transform: 'translate(-50%,0) scale(.5)', opacity: 0 },
    { transform: 'translate(-50%,-18px) scale(1)', opacity: .8, offset: .25 },
    { transform: 'translate(-50%,-70px) scale(1.9)', opacity: 0 }
  ], { duration: 1700, easing: 'ease-out' }).onfinish = () => p.remove();
}

/* ---------- الأكل ---------- */
cakeWrap.addEventListener('click', e => {
  if (!blown) { blowOut(); return; }
  if (eating) return;
  const r = cakeSvg.getBoundingClientRect();
  const x = e.clientX ? ((e.clientX - r.left) / r.width) * 100 : 50;
  const y = e.clientY ? ((e.clientY - r.top) / r.height) * 100 : 50;
  takeBite(x, y);
});

function takeBite(x, y) {
  bites++;
  holes.push({ x: Math.max(10, Math.min(90, x)), y: Math.max(12, Math.min(88, y)), r: 15 + Math.random() * 5 });
  const layers = holes.map(h => `radial-gradient(circle ${h.r}px at ${h.x}% ${h.y}%, transparent 96%, #000 100%)`);
  cakeSvg.style.webkitMaskImage = layers.join(',');
  cakeSvg.style.maskImage = layers.join(',');
  cakeSvg.style.transform = `scale(${1 - bites * 0.016})`;
  if (navigator.vibrate) navigator.vibrate(12);

  if (bites >= 8) {
    eating = true;
    hintEl.textContent = '';
    setTimeout(() => {
      cakeSvg.style.transform = '';
      cakeWrap.classList.add('eaten');
      setTimeout(showPhotos, 800);
    }, 260);
  }
}

blowBtn.addEventListener('click', startMic);

/* ========================= الصور على الحبل ========================= */
const photosScreen = $('s-photos');
const track = $('track');
const space = photosScreen.querySelector('.scroll-space');
const dragHint = $('dragHint');
let ropeShift = 0;
let ropeDone = false;

function preload(src) {
  return new Promise(resolve => {
    const img = new Image();
    img.onload = () => resolve(src);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

async function showPhotos() {
  const all = await Promise.all(CONFIG.photos.map(preload));
  const list = all.filter(Boolean);
  if (!list.length) { showFinal(); return; }

  track.innerHTML = '<div class="rope"></div>';
  list.forEach((src, i) => {
    const card = document.createElement('div');
    card.className = 'polaroid';
    const img = document.createElement('img');
    img.src = src; img.alt = '';
    card.appendChild(img);
    card.style.animationDelay = (i * 0.35) + 's';
    track.appendChild(card);
  });

  show('s-photos');
  photosScreen.scrollTop = 0;
  track.style.transform = 'translateX(0)';
  ropeDone = false;
  dragHint.classList.remove('hide');

  requestAnimationFrame(() => { ropeShift = layoutRope(); onRopeScroll(); });
}

function layoutRope() {
  const n = track.querySelectorAll('.polaroid').length;
  const W = 172, GAP = 26, PAD = 80;
  const trackW = n * W + (n - 1) * GAP + PAD;
  track.style.width = trackW + 'px';
  const shift = Math.max(0, trackW - photosScreen.clientWidth);
  space.style.height = (shift + 120) + 'px';
  return shift;
}

function onRopeScroll() {
  const max = photosScreen.scrollHeight - photosScreen.clientHeight;
  const p = max > 4 ? Math.min(1, photosScreen.scrollTop / max) : 1;
  track.style.transform = 'translateX(' + (p * ropeShift) + 'px)';
  dragHint.classList.toggle('hide', p > 0.08);
  if (p > 0.97 && !ropeDone) { ropeDone = true; setTimeout(showFinal, 520); }
}

photosScreen.addEventListener('scroll', onRopeScroll, { passive: true });
photosScreen.addEventListener('click', () => {
  photosScreen.scrollBy({ top: photosScreen.clientHeight * 0.55, behavior: 'smooth' });
});
addEventListener('resize', () => {
  if (photosScreen.classList.contains('active')) { ropeShift = layoutRope(); onRopeScroll(); }
});

/* ========================= الرسالة ========================= */
function showFinal() {
  $('final-to').textContent = 'عيد ميلاد سعيد يا ' + CONFIG.name;
  $('final-msg').textContent = CONFIG.message;
  show('s-final');
  burstConfetti();
}

/* ========================= قصاصات ========================= */
const cv = $('confetti');
const ctx2 = cv.getContext('2d');
let parts = [];
let raf = null;

function sizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  cv.width = innerWidth * dpr; cv.height = innerHeight * dpr;
  cv.style.width = innerWidth + 'px'; cv.style.height = innerHeight + 'px';
  ctx2.setTransform(dpr, 0, 0, dpr, 0, 0);
}
sizeCanvas();
addEventListener('resize', sizeCanvas);

function burstConfetti() {
  const colors = ['#ffc452', '#ff6fae', '#b45bff', '#ffffff', '#ff9ecb', '#5ec8d8'];
  for (let i = 0; i < 110; i++) {
    parts.push({
      x: Math.random() * innerWidth,
      y: -20 - Math.random() * 520,
      vx: (Math.random() - 0.5) * 3,
      vy: 0.8 + Math.random() * 1.3,
      w: 5 + Math.random() * 6, h: 8 + Math.random() * 8,
      rot: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.25,
      c: colors[(Math.random() * colors.length) | 0], life: 1
    });
  }
  if (!raf) tick();
}

function tick() {
  ctx2.clearRect(0, 0, innerWidth, innerHeight);
  parts.forEach(p => {
    p.vy += 0.05; p.vx *= 0.995; p.x += p.vx; p.y += p.vy; p.rot += p.vr;
    if (p.y > innerHeight + 40) p.life = 0;
    ctx2.save();
    ctx2.globalAlpha = Math.max(0, p.life);
    ctx2.translate(p.x, p.y); ctx2.rotate(p.rot);
    ctx2.fillStyle = p.c;
    ctx2.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
    ctx2.restore();
  });
  parts = parts.filter(p => p.life > 0);
  if (parts.length) raf = requestAnimationFrame(tick);
  else { raf = null; ctx2.clearRect(0, 0, innerWidth, innerHeight); }
}

$('btn-again').addEventListener('click', () => location.reload());
setTimeout(() => $('in-pass').focus(), 500);
