/* =========================================================
   إعدادات الهدية — غيّر من هنا بس
   ========================================================= */
const CONFIG = {
  name: 'فريسكتي',
  password: '5/27/2026',
  date: { d: 1, m: 1, y: 2010 },
  message: 'وسع وسع انهارده يوم م عادي انهارده عيد ميلاد احلي اخ وصاحب ف الدنيا دي كلها كل سنه وانت طيب يا روح قلب اخوك وربنا يخليك ليا يانور عيني ونفضل ديما جمب بعض وفي ضهر بعض كل سنه وانت طيب يا اغلي من عنيا ويارب تكون سنه سعيده عليك يانن عيوني 👬🫂❣️😍🎂',
  // حط صورك في فولدر images بنفس الأسماء دي. لو مش موجودة، مش هتظهر.
  photos: ['images/1.jpg', 'images/2.jpg', 'images/3.jpg', 'images/4.jpg', 'images/5.jpg']
};

/* ========================= أدوات ========================= */
const AR_DIGITS = /[\u0660-\u0669\u06F0-\u06F9]/g;
const toLatin = s => s.replace(AR_DIGITS, c => {
  const code = c.charCodeAt(0);
  return String(code >= 0x06F0 ? code - 0x06F0 : code - 0x0660);
});
const stripMarks = s => s.replace(/[\u064B-\u0652\u0670\u0640]/g, '');
const unify = s => s
  .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
  .replace(/ؤ/g, 'و').replace(/ئ/g, 'ي');

function normName(s) {
  return unify(stripMarks(toLatin(String(s || ''))))
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

const $ = id => document.getElementById(id);
const screens = ['s-name', 's-pass', 's-date', 's-load', 's-cake', 's-final'];
function show(id) {
  screens.forEach(s => $(s).classList.toggle('active', s === id));
}

function fail(errId, inputEl, text) {
  const e = $(errId);
  e.textContent = text;
  e.classList.add('show');
  if (inputEl) {
    inputEl.classList.remove('shake');
    void inputEl.offsetWidth;
    inputEl.classList.add('shake');
    inputEl.select && inputEl.select();
  }
  if (navigator.vibrate) navigator.vibrate(30);
}
function clearErr(errId) { $(errId).classList.remove('show'); }

/* ========================= ١ · الاسم ========================= */
$('btn-name').addEventListener('click', () => {
  const v = $('in-name').value;
  const n = normName(v);
  const target = normName(CONFIG.name);
  if (!n) return fail('err-name', $('in-name'), 'اكتب اسمك الأول');
  const ok = n === target || (n.length >= 4 && (n.includes(target) || target.includes(n)));
  if (!ok) return fail('err-name', $('in-name'), 'الاسم مش صح 🙃');
  clearErr('err-name');
  show('s-pass');
  setTimeout(() => $('in-pass').focus(), 250);
});
$('in-name').addEventListener('keydown', e => { if (e.key === 'Enter') $('btn-name').click(); });

/* ========================= ٢ · كلمة السر ========================= */
function passVariants() {
  const raw = toLatin(String(CONFIG.password)).replace(/\s+/g, '');
  const parts = raw.split(/[\/\-.]/).filter(Boolean);
  const set = new Set();
  const add = v => { set.add(v); set.add(v.replace(/\D/g, '')); };
  add(raw);
  add(raw.replace(/\//g, '-'));
  add(raw.replace(/\//g, ''));
  if (parts.length === 3) {
    const [a, b, c] = parts;
    const p2 = v => (v.length === 1 ? '0' + v : v);
    add([p2(a), b, c].join('/'));
    add([b, a, c].join('/'));
    add([b, p2(a), c].join('/'));
    add([a, b, c].join('/'));
  }
  return set;
}
$('btn-pass').addEventListener('click', () => {
  const v = toLatin($('in-pass').value).replace(/\s+/g, '');
  if (!v) return fail('err-pass', $('in-pass'), 'اكتب كلمة السر');
  const set = passVariants();
  const ok = set.has(v) || set.has(v.replace(/\D/g, '')) || set.has(v.replace(/[\/\-.]/g, ''));
  if (!ok) return fail('err-pass', $('in-pass'), 'كلمة السر غلط 🙃');
  clearErr('err-pass');
  show('s-date');
  setTimeout(() => $('in-d').focus(), 250);
});
$('in-pass').addEventListener('keydown', e => { if (e.key === 'Enter') $('btn-pass').click(); });

/* ========================= ٣ · التاريخ ========================= */
['in-d', 'in-m', 'in-y'].forEach((id, i, arr) => {
  $(id).addEventListener('input', ev => {
    ev.target.value = toLatin(ev.target.value).replace(/\D/g, '');
    if (ev.target.value.length >= (i === 2 ? 4 : 2) && arr[i + 1]) $(arr[i + 1]).focus();
  });
  $(id).addEventListener('keydown', e => { if (e.key === 'Enter') $('btn-date').click(); });
});
$('btn-date').addEventListener('click', () => {
  const d = parseInt(toLatin($('in-d').value), 10);
  const m = parseInt(toLatin($('in-m').value), 10);
  const y = parseInt(toLatin($('in-y').value), 10);
  if (!d || !m || !y) return fail('err-date', $('in-d'), 'كمّل التاريخ');
  const t = CONFIG.date;
  const ok = y === t.y && ((d === t.d && m === t.m) || (d === t.m && m === t.d));
  if (!ok) return fail('err-date', $('in-d'), 'التاريخ مش صح 🙃');
  clearErr('err-date');
  startLoading();
});

/* ========================= ٤ · التحميل ========================= */
function startLoading() {
  show('s-load');
  const bar = $('bar-fill');
  bar.style.width = '0';
  requestAnimationFrame(() => { bar.style.width = '100%'; });
  setTimeout(() => {
    show('s-cake');
    setTimeout(() => $('hint').textContent = 'دوس على التورتة', 0);
  }, 2350);
}

/* ========================= ٥ · التورتة ========================= */
const TOTAL_BITES = 8;
const SPOTS = [[20, 74], [36, 54], [54, 80], [70, 50], [48, 28], [28, 34], [76, 74], [60, 62]];
let bites = 0;
let holes = [];
let finished = false;

const cake = $('cake');
const plate = document.querySelector('.plate');
const crumbs = $('crumbs');

cake.addEventListener('click', e => {
  if (finished) return;
  const r = cake.getBoundingClientRect();
  const x = e.clientX ? ((e.clientX - r.left) / r.width) * 100 : SPOTS[bites][0];
  const y = e.clientY ? ((e.clientY - r.top) / r.height) * 100 : SPOTS[bites][1];
  takeBite(x, y, e.clientX || r.left + r.width / 2, e.clientY || r.top + r.height / 2);
});

function takeBite(x, y, px, py) {
  bites++;
  holes.push({ x: Math.max(10, Math.min(90, x)), y: Math.max(12, Math.min(88, y)), r: 14 + Math.random() * 5 });
  const layers = holes.map(h =>
    `radial-gradient(circle ${h.r}px at ${h.x}% ${h.y}%, transparent 96%, #000 100%)`);
  cake.style.webkitMaskImage = layers.join(',');
  cake.style.maskImage = layers.join(',');
  cake.style.transform = `scale(${1 - bites * 0.018})`;
  spawnCrumbs(px, py);
  if (navigator.vibrate) navigator.vibrate(12);

  if (bites >= TOTAL_BITES) {
    finished = true;
    $('hint').textContent = '';
    setTimeout(() => {
      cake.style.transform = '';
      cake.classList.add('eaten');
      plate.classList.add('drop');
      setTimeout(showFinal, 900);
    }, 280);
  }
}

function spawnCrumbs(px, py) {
  const host = document.querySelector('.cake-wrap').getBoundingClientRect();
  for (let i = 0; i < 6; i++) {
    const c = document.createElement('span');
    c.className = 'crumb';
    c.style.left = (px - host.left) + 'px';
    c.style.top = (py - host.top) + 'px';
    c.style.background = ['#d98b5c', '#f0b98d', '#fff6ea', '#c97a4f'][i % 4];
    crumbs.appendChild(c);
    const dx = (Math.random() - 0.5) * 90;
    const dy = -Math.random() * 70 - 10;
    c.animate([
      { transform: 'translate(0,0) rotate(0deg)', opacity: 1 },
      { transform: `translate(${dx}px, ${dy}px) rotate(${Math.random() * 360}deg)`, opacity: 1, offset: .45 },
      { transform: `translate(${dx * 1.3}px, ${dy + 120}px) rotate(${Math.random() * 720}deg)`, opacity: 0 }
    ], { duration: 900 + Math.random() * 400, easing: 'cubic-bezier(.2,.6,.4,1)' })
      .onfinish = () => c.remove();
  }
}

/* ========================= ٦ · الرسالة ========================= */
function showFinal() {
  $('final-to').textContent = 'عيد ميلاد سعيد يا ' + CONFIG.name;
  $('final-msg').textContent = CONFIG.message;
  show('s-final');
  loadPhotos();
  burstConfetti();
}

function loadPhotos() {
  const host = $('photos');
  host.innerHTML = '';
  const spots = [
    { top: '5%', left: '3%', rot: -9 },
    { top: '2%', right: '4%', rot: 8 },
    { top: '34%', left: '-2%', rot: 6 },
    { bottom: '16%', right: '-1%', rot: -7 },
    { bottom: '3%', left: '6%', rot: 5 }
  ];
  CONFIG.photos.forEach((src, i) => {
    const img = new Image();
    img.onload = () => {
      const s = spots[i % spots.length];
      const el = document.createElement('div');
      el.className = 'photo';
      el.style.transform = `rotate(${s.rot}deg)`;
      Object.keys(s).forEach(k => { if (k !== 'rot') el.style[k] = s[k]; });
      el.style.animationDelay = (i * 0.18) + 's, ' + (1 + i * 0.4) + 's';
      el.appendChild(img);
      host.appendChild(el);
    };
    img.src = src;
  });
}

/* ========================= قصاصات ========================= */
const cv = $('confetti');
const ctx = cv.getContext('2d');
let parts = [];
let raf = null;

function sizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  cv.width = innerWidth * dpr;
  cv.height = innerHeight * dpr;
  cv.style.width = innerWidth + 'px';
  cv.style.height = innerHeight + 'px';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
sizeCanvas();
addEventListener('resize', sizeCanvas);

function burstConfetti() {
  const colors = ['#ffc452', '#ff6fae', '#b45bff', '#ffffff', '#ff9ecb'];
  for (let i = 0; i < 130; i++) {
    parts.push({
      x: innerWidth * (0.15 + Math.random() * 0.7),
      y: innerHeight * (0.15 + Math.random() * 0.35),
      vx: (Math.random() - 0.5) * 6,
      vy: -Math.random() * 9 - 2,
      w: 5 + Math.random() * 6,
      h: 8 + Math.random() * 8,
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.25,
      c: colors[(Math.random() * colors.length) | 0],
      life: 1
    });
  }
  if (!raf) tick();
}

function tick() {
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  parts.forEach(p => {
    p.vy += 0.22;
    p.vx *= 0.995;
    p.x += p.vx;
    p.y += p.vy;
    p.rot += p.vr;
    if (p.y > innerHeight + 40) p.life = 0;
    ctx.save();
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.fillStyle = p.c;
    ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
    ctx.restore();
  });
  parts = parts.filter(p => p.life > 0);
  if (parts.length) raf = requestAnimationFrame(tick);
  else { raf = null; ctx.clearRect(0, 0, innerWidth, innerHeight); }
}

/* ========================= إعادة ========================= */
$('btn-again').addEventListener('click', () => location.reload());

/* أول تركيز */
setTimeout(() => { if ($('s-name').classList.contains('active')) $('in-name').focus(); }, 400);
