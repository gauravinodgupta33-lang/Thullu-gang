// ============ STATE ============
const state = {
  name: "",
  photoDataUrl: null,
  skill: "",
  cartoon: "",
  height: "",
  memberId: null
};

let currentStep = 1;
const TOTAL_STEPS = 4;

// ============ HELPERS ============
function $(sel){ return document.querySelector(sel); }
function $all(sel){ return document.querySelectorAll(sel); }

function updateFlameProgress(step){
  $all('.flame-tick').forEach(tick => {
    const t = parseInt(tick.dataset.step, 10);
    tick.classList.remove('active','done');
    if (t < step) tick.classList.add('done');
    else if (t === step) tick.classList.add('active');
  });
}

function goToStep(newStep, direction = 'forward'){
  const cur = document.querySelector(`.step[data-step="${currentStep}"]`);
  const next = document.querySelector(`.step[data-step="${newStep}"]`);
  if (!next) return;

  if (cur){
    cur.classList.add('glitch-out');
    setTimeout(() => {
      cur.classList.remove('active','glitch-out');
      next.classList.add('active');
      currentStep = newStep;
      updateFlameProgress(newStep);
      if (newStep === 4) buildReview();
    }, 260);
  } else {
    next.classList.add('active');
    currentStep = newStep;
    updateFlameProgress(newStep);
  }
}

function shakeInput(el){
  el.classList.add('shake','err');
  setTimeout(() => el.classList.remove('shake'), 400);
}

// ============ STEP 1: NAME ============
$('#next1').addEventListener('click', () => {
  const val = $('#inputName').value.trim();
  const errEl = $('#errName');
  if (!val){
    errEl.textContent = "We need a name for the file, chief.";
    shakeInput($('#inputName'));
    return;
  }
  if (val.length < 2){
    errEl.textContent = "That's too short to be a real gang name.";
    shakeInput($('#inputName'));
    return;
  }
  errEl.textContent = "";
  state.name = val;
  goToStep(2);
});

$('#inputName').addEventListener('input', (e) => {
  e.target.classList.remove('err');
  $('#errName').textContent = "";
});

// ============ STEP 2: PHOTO ============
const photoDrop = $('#photoDrop');
const photoInput = $('#photoInput');
const previewWrap = $('#previewWrap');
const previewImg = $('#previewImg');
const dropZoneWrap = $('#dropZoneWrap');
const next2Btn = $('#next2');

photoDrop.addEventListener('click', () => photoInput.click());

photoDrop.addEventListener('dragover', (e) => {
  e.preventDefault();
  photoDrop.classList.add('dragover');
});
photoDrop.addEventListener('dragleave', () => photoDrop.classList.remove('dragover'));
photoDrop.addEventListener('drop', (e) => {
  e.preventDefault();
  photoDrop.classList.remove('dragover');
  const file = e.dataTransfer.files[0];
  if (file) handlePhotoFile(file);
});

photoInput.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (file) handlePhotoFile(file);
});

function handlePhotoFile(file){
  if (!file.type.startsWith('image/')){
    $('#errPhoto').textContent = "That's not an image file.";
    return;
  }
  const reader = new FileReader();
  reader.onload = (ev) => {
    state.photoDataUrl = ev.target.result;
    previewImg.src = state.photoDataUrl;
    dropZoneWrap.style.display = 'none';
    previewWrap.style.display = 'flex';
    next2Btn.disabled = false;
    $('#errPhoto').textContent = "";
  };
  reader.readAsDataURL(file);
}

$('#changePhoto').addEventListener('click', () => {
  state.photoDataUrl = null;
  previewWrap.style.display = 'none';
  dropZoneWrap.style.display = 'block';
  next2Btn.disabled = true;
  photoInput.value = "";
});

$('#back2').addEventListener('click', () => goToStep(1));
$('#next2').addEventListener('click', () => {
  if (!state.photoDataUrl){
    $('#errPhoto').textContent = "Upload a photo to continue.";
    return;
  }
  goToStep(3);
});

// ============ STEP 3: SKILL / CARTOON / HEIGHT ============
const SKILL_SUGGESTIONS = ["Overthinking", "Sleeping anywhere", "Roasting friends", "Ghosting texts", "Free food radar", "Late night snacking"];
const CARTOON_SUGGESTIONS = ["Shinchan", "Doraemon", "SpongeBob", "Naruto", "Tom & Jerry", "Chota Bheem"];

function buildChips(containerSel, list, inputSel){
  const container = $(containerSel);
  const input = $(inputSel);
  list.forEach(text => {
    const chip = document.createElement('div');
    chip.className = 'chip';
    chip.textContent = text;
    chip.addEventListener('click', () => {
      input.value = text;
      container.querySelectorAll('.chip').forEach(c => c.classList.remove('picked'));
      chip.classList.add('picked');
      input.classList.remove('err');
    });
    container.appendChild(chip);
  });
}
buildChips('#skillChips', SKILL_SUGGESTIONS, '#inputSkill');
buildChips('#cartoonChips', CARTOON_SUGGESTIONS, '#inputCartoon');

// unpick chip if user types custom text
['#inputSkill','#inputCartoon'].forEach(sel => {
  $(sel).addEventListener('input', () => {
    const container = sel === '#inputSkill' ? $('#skillChips') : $('#cartoonChips');
    const val = $(sel).value;
    container.querySelectorAll('.chip').forEach(c => {
      c.classList.toggle('picked', c.textContent === val);
    });
  });
});

$('#back3').addEventListener('click', () => goToStep(2));
$('#next3').addEventListener('click', () => {
  const skill = $('#inputSkill').value.trim();
  const cartoon = $('#inputCartoon').value.trim();
  const height = $('#inputHeight').value.trim();
  const errEl = $('#errStats');

  if (!skill || !cartoon || !height){
    errEl.textContent = "Fill in all three — the gang needs your full profile.";
    if (!skill) shakeInput($('#inputSkill'));
    if (!cartoon) shakeInput($('#inputCartoon'));
    if (!height) shakeInput($('#inputHeight'));
    return;
  }

  errEl.textContent = "";
  state.skill = skill;
  state.cartoon = cartoon;
  state.height = height;
  goToStep(4);
});

['#inputSkill','#inputCartoon','#inputHeight'].forEach(sel => {
  $(sel).addEventListener('input', (e) => {
    e.target.classList.remove('err');
    $('#errStats').textContent = "";
  });
});

// ============ STEP 4: REVIEW ============
function buildReview(){
  const box = $('#reviewBox');
  box.innerHTML = `
    <div><strong style="color:var(--yellow)">Name:</strong> ${escapeHtml(state.name)}</div>
    <div><strong style="color:var(--yellow)">Skill:</strong> ${escapeHtml(state.skill)}</div>
    <div><strong style="color:var(--yellow)">Fav Cartoon:</strong> ${escapeHtml(state.cartoon)}</div>
    <div><strong style="color:var(--yellow)">Height:</strong> ${escapeHtml(state.height)}</div>
  `;
}
function escapeHtml(str){
  const d = document.createElement('div');
  d.textContent = str;
  return d.innerHTML;
}

$('#back4').addEventListener('click', () => goToStep(3));

// ============ GENERATE BADGE ============
$('#genBadge').addEventListener('click', () => {
  $('#mainCard').style.display = 'none';
  $('#revealStage').style.display = 'flex';

  const brewLines = [
    "STAMPING YOUR FILE...",
    "RUNNING BACKGROUND CHECK...",
    "FORGING THE BADGE...",
    "ALMOST IN, HOLD UP..."
  ];
  let i = 0;
  const brewText = $('#brewText');
  const brewInterval = setInterval(() => {
    i = (i + 1) % brewLines.length;
    brewText.textContent = brewLines[i];
  }, 550);

  requestAnimationFrame(() => {
    $('#brewFill').style.width = '100%';
  });

  state.memberId = 'TG-' + Math.floor(100000 + Math.random() * 900000);

  setTimeout(() => {
    clearInterval(brewInterval);
    $('#revealStage').style.display = 'none';
    $('#badgeStage').classList.add('active');
    // Make sure Bungee / Space Grotesk are actually loaded before drawing text on canvas,
    // otherwise the badge can render with fallback fonts on a slow connection.
    if (document.fonts && document.fonts.ready){
      Promise.all([
        document.fonts.load('700 46px Bungee'),
        document.fonts.load('600 22px "Space Grotesk"'),
        document.fonts.load('700 34px "Space Grotesk"'),
        document.fonts.ready
      ]).then(renderBadge).catch(renderBadge);
    } else {
      renderBadge();
    }
  }, 2300);
});

$('#startOver').addEventListener('click', () => {
  location.reload();
});

// ============ CANVAS BADGE RENDER ============
function renderBadge(){
  const canvas = $('#badgeCanvas');
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;

  ctx.clearRect(0,0,W,H);

  // --- background ---
  const bgGrad = ctx.createLinearGradient(0,0,0,H);
  bgGrad.addColorStop(0, '#12191b');
  bgGrad.addColorStop(1, '#0a1012');
  ctx.fillStyle = bgGrad;
  roundRect(ctx, 0, 0, W, H, 34);
  ctx.fill();

  // ambient glow blobs
  drawGlow(ctx, W*0.15, H*0.08, 260, 'rgba(255,122,26,0.35)');
  drawGlow(ctx, W*0.9, H*0.95, 300, 'rgba(255,45,85,0.28)');

  // top accent bar
  const barGrad = ctx.createLinearGradient(0,0,W,0);
  barGrad.addColorStop(0, '#ff2d55');
  barGrad.addColorStop(0.5, '#ff7a1a');
  barGrad.addColorStop(1, '#ffc93c');
  ctx.fillStyle = barGrad;
  roundRectTop(ctx, 0, 0, W, 14, 34);
  ctx.fill();

  // border frame
  ctx.strokeStyle = 'rgba(245,240,230,0.12)';
  ctx.lineWidth = 2;
  roundRect(ctx, 10, 10, W-20, H-20, 26);
  ctx.stroke();

  // --- header text ---
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ff7a1a';
  ctx.font = '600 22px "Space Grotesk", sans-serif';
  ctx.textTransform = 'uppercase';
  drawLetterSpaced(ctx, 'OFFICIAL MEMBER CARD', W/2, 76, 3);

  ctx.fillStyle = '#f5f0e6';
  ctx.font = '700 46px Bungee, sans-serif';
  ctx.fillText('THULLU GANG', W/2, 132);

  // --- photo (circular) ---
  const photoImg = new Image();
  photoImg.onload = () => {
    const cx = W/2, cy = 320, r = 130;

    // glow ring
    ctx.save();
    ctx.shadowColor = 'rgba(255,122,26,0.7)';
    ctx.shadowBlur = 40;
    ctx.beginPath();
    ctx.arc(cx, cy, r+8, 0, Math.PI*2);
    const ringGrad = ctx.createLinearGradient(cx-r, cy-r, cx+r, cy+r);
    ringGrad.addColorStop(0, '#ffc93c');
    ringGrad.addColorStop(0.5, '#ff7a1a');
    ringGrad.addColorStop(1, '#ff2d55');
    ctx.fillStyle = ringGrad;
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI*2);
    ctx.closePath();
    ctx.clip();

    // draw photo covering the circle
    const iw = photoImg.width, ih = photoImg.height;
    const scale = Math.max((r*2)/iw, (r*2)/ih);
    const dw = iw*scale, dh = ih*scale;
    ctx.drawImage(photoImg, cx-dw/2, cy-dh/2, dw, dh);
    ctx.restore();

    continueBadgeRender();
  };
  photoImg.onerror = () => { continueBadgeRender(); };
  photoImg.src = state.photoDataUrl;

  function continueBadgeRender(){
    // --- name ---
    ctx.fillStyle = '#f5f0e6';
    ctx.font = '700 34px "Space Grotesk", sans-serif';
    fitText(ctx, state.name.toUpperCase(), W/2, 500, W-120, 34, '700', '"Space Grotesk", sans-serif');

    // --- member id ---
    ctx.fillStyle = 'rgba(245,240,230,0.45)';
    ctx.font = '500 15px "Space Grotesk", sans-serif';
    drawLetterSpaced(ctx, 'MEMBER ID: ' + state.memberId, W/2, 534, 1.5);

    // --- divider ---
    ctx.strokeStyle = 'rgba(245,240,230,0.15)';
    ctx.beginPath();
    ctx.moveTo(60, 570);
    ctx.lineTo(W-60, 570);
    ctx.stroke();

    // --- stat rows ---
    const stats = [
      { label: 'SKILL', value: state.skill },
      { label: 'FAV CARTOON', value: state.cartoon },
      { label: 'HEIGHT', value: state.height }
    ];

    let y = 630;
    const rowH = 84;
    stats.forEach((s) => {
      // label chip
      ctx.textAlign = 'left';
      ctx.fillStyle = '#ff7a1a';
      ctx.font = '700 13px "Space Grotesk", sans-serif';
      drawLetterSpaced(ctx, s.label, 70, y, 2, 'left');

      ctx.fillStyle = '#f5f0e6';
      ctx.font = '600 26px "Space Grotesk", sans-serif';
      ctx.textAlign = 'left';
      let val = s.value;
      // truncate long values
      while (ctx.measureText(val).width > W-140 && val.length > 3){
        val = val.slice(0, -1);
      }
      if (val !== s.value) val = val.trim() + '…';
      ctx.fillText(val, 70, y+34);

      y += rowH;
    });

    // --- footer ---
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(245,240,230,0.35)';
    ctx.font = '500 13px "Space Grotesk", sans-serif';
    drawLetterSpaced(ctx, 'THULLU GANG BADGE SYSTEM', W/2, H-56, 2);

    ctx.fillStyle = 'rgba(245,240,230,0.25)';
    ctx.font = '400 12px "Space Grotesk", sans-serif';
    drawLetterSpaced(ctx, 'ISSUED ' + new Date().toLocaleDateString('en-GB', {day:'2-digit', month:'short', year:'numeric'}).toUpperCase(), W/2, H-32, 1.5);

    // --- logo watermark (bottom right corner, small) ---
    // NOTE: we load this through loadImageSafe() (fetch -> blob -> data URL) instead of
    // setting logoImg.src directly. If the file is opened via file:// (e.g. straight from
    // GitHub / double-clicking index.html), drawing a plain file-path image onto a canvas
    // "taints" it and canvas.toDataURL() (used by the Download PNG button) throws a
    // SecurityError. Routing it through a data URL first avoids that entirely.
    loadImageSafe('assets/logo_transparent.png').then((logoImg) => {
      const lw = 64, lh = 64;
      ctx.save();
      ctx.globalAlpha = 0.9;
      ctx.drawImage(logoImg, W-lw-28, H-lh-90, lw, lh);
      ctx.restore();
      canvas.classList.add('badge-pop-in');
    }).catch(() => {
      // If even the fetch fails (e.g. blocked by browser file-access rules), skip the
      // watermark rather than leaving the badge stuck mid-render.
      canvas.classList.add('badge-pop-in');
    });
  }
}

// Loads an image via fetch->blob->dataURL so it never taints the canvas.
// This is the path used when the page is served over http(s):// (e.g. GitHub Pages) —
// fetch() works there and the resulting data URL is guaranteed taint-free.
//
// If fetch() itself is unavailable (some browsers block fetch() for file:// URLs when
// index.html is opened directly from disk instead of hosted), fall back to a plain
// <img>. That still lets the badge render and download correctly in almost all
// browsers; only a small minority of strict local file:// setups might skip the
// watermark, which fails safe rather than breaking the download.
function loadImageSafe(src){
  return fetch(src)
    .then(res => res.blob())
    .then(blob => new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = reader.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    }))
    .catch(() => new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    }));
}

// ---- canvas drawing helpers ----
function roundRect(ctx, x, y, w, h, r){
  ctx.beginPath();
  ctx.moveTo(x+r, y);
  ctx.arcTo(x+w, y, x+w, y+h, r);
  ctx.arcTo(x+w, y+h, x, y+h, r);
  ctx.arcTo(x, y+h, x, y, r);
  ctx.arcTo(x, y, x+w, y, r);
  ctx.closePath();
}
function roundRectTop(ctx, x, y, w, h, r){
  ctx.beginPath();
  ctx.moveTo(x, y+h);
  ctx.lineTo(x, y+r);
  ctx.arcTo(x, y, x+r, y, r);
  ctx.lineTo(x+w-r, y);
  ctx.arcTo(x+w, y, x+w, y+r, r);
  ctx.lineTo(x+w, y+h);
  ctx.closePath();
}
function drawGlow(ctx, x, y, radius, color){
  const grad = ctx.createRadialGradient(x,y,0,x,y,radius);
  grad.addColorStop(0, color);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x,y,radius,0,Math.PI*2);
  ctx.fill();
}
function drawLetterSpaced(ctx, text, x, y, spacing, align='center'){
  const chars = text.split('');
  let totalWidth = 0;
  const widths = chars.map(c => {
    const w = ctx.measureText(c).width + spacing;
    totalWidth += w;
    return w;
  });
  let startX;
  if (align === 'center') startX = x - totalWidth/2;
  else startX = x;

  const prevAlign = ctx.textAlign;
  ctx.textAlign = 'left';
  let cx = startX;
  chars.forEach((c, idx) => {
    ctx.fillText(c, cx, y);
    cx += widths[idx];
  });
  ctx.textAlign = prevAlign;
}
function fitText(ctx, text, cx, y, maxWidth, baseSize, weight, family){
  let size = baseSize;
  ctx.font = `${weight} ${size}px ${family}`;
  while (ctx.measureText(text).width > maxWidth && size > 16){
    size -= 2;
    ctx.font = `${weight} ${size}px ${family}`;
  }
  ctx.textAlign = 'center';
  ctx.fillText(text, cx, y);
}

// ============ DOWNLOAD ============
$('#downloadBadge').addEventListener('click', () => {
  const canvas = $('#badgeCanvas');
  const link = document.createElement('a');
  const safeName = state.name.replace(/[^a-z0-9]/gi, '_').toLowerCase() || 'member';
  link.download = `thullu-gang-badge-${safeName}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
});

// init
updateFlameProgress(1);
        
