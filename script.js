const stage = document.getElementById('stage');
const chibis = [document.getElementById('nate'), document.getElementById('david')];


let listClickCount = 0;

stage.addEventListener('click', (e) => {
  if (e.target.closest('.chibi')) return;

  if (listClickCount === 0) {
    stage.classList.add('state-open');
    listClickCount = 1;
  } else if (listClickCount === 1) {
    stage.classList.remove('state-open');
    listClickCount = 2;
  }
});


const BASE = {
  nate:  'translate(-13%, 10%) scale(0.86) rotate(-9deg)',
  david: 'translate(13%, 10%) scale(0.86) rotate(9deg)',
};

chibis.forEach((el) => {
  el.style.setProperty('--base-transform', BASE[el.id]);
  el.style.transform = BASE[el.id];
  el.dataset.baseTransform = BASE[el.id];
});


chibis.forEach((el) => {
  let dragging = false;
  let pointerId = null;
  let stageRect = null;

  
  let currentDx = 0;
  let currentDy = 0;

  
  let grabX = 0;
  let grabY = 0;

  
  const MAX_X_RATIO = 0.18;
  const MAX_UP_RATIO = 0.60;
  const MAX_DOWN_RATIO = 0.30;

  const baseXPercent = el.id === 'nate' ? -6 : 6;
  const baseYPercent = 10;
  const rot = el.id === 'nate' ? -9 : 9;

  function applyTransform(dxPx, dyPx) {
    const txPx = (baseXPercent / 100) * stageRect.width + dxPx;
    const tyPx = (baseYPercent / 100) * stageRect.height + dyPx;

    const txPercent = (txPx / stageRect.width) * 100;
    const tyPercent = (tyPx / stageRect.height) * 100;

    el.style.transform =
      `translate(${txPercent}%, ${tyPercent}%) scale(0.86) rotate(${rot}deg)`;
  }

  el.addEventListener('pointerdown', (e) => {
    dragging = true;
    pointerId = e.pointerId;
    el.setPointerCapture(pointerId);
    el.classList.add('dragging');
    el.classList.add('petted');

    stageRect = stage.getBoundingClientRect();

    
    grabX = e.clientX - stageRect.left;
    grabY = e.clientY - stageRect.top;

    
    const matrix = new DOMMatrixReadOnly(getComputedStyle(el).transform);
    const currentTxPx = matrix.m41;
    const currentTyPx = matrix.m42;

    const baseTxPx = (baseXPercent / 100) * stageRect.width;
    const baseTyPx = (baseYPercent / 100) * stageRect.height;

    currentDx = currentTxPx - baseTxPx;
    currentDy = currentTyPx - baseTyPx;

    e.preventDefault();
  });

  el.addEventListener('pointermove', (e) => {
    if (!dragging || e.pointerId !== pointerId) return;

    const px = e.clientX - stageRect.left;
    const py = e.clientY - stageRect.top;

   
    let dx = px - grabX;
    let dy = py - grabY;

    
    let newDx = currentDx + dx;
    let newDy = currentDy + dy;

    const maxX = stageRect.width * MAX_X_RATIO;
    const maxUp = stageRect.height * MAX_UP_RATIO;
    const maxDown = stageRect.height * MAX_DOWN_RATIO;

    newDx = Math.max(-maxX, Math.min(maxX, newDx));
    newDy = Math.max(-maxUp, Math.min(maxDown, newDy));

    applyTransform(newDx, newDy);
  });

  function endDrag(e) {
    if (!dragging) return;
    dragging = false;
    el.classList.remove('dragging');

    
    applyTransform(0, 0);

    
    currentDx = 0;
    currentDy = 0;

    setTimeout(() => {
      el.classList.remove('petted');
    }, 350);

    if (pointerId !== null) {
      try { el.releasePointerCapture(pointerId); } catch (_) {}
      pointerId = null;
    }
  }

  el.addEventListener('pointerup', endDrag);
  el.addEventListener('pointercancel', endDrag);
});


const giftBtn = document.getElementById('giftBtn');
const giftCode = document.getElementById('giftCode');

if (giftBtn && giftCode) {
  const CODE = 'H8N3C-2FD8I-ZYRTQ'; 

  giftBtn.addEventListener('pointerdown', (e) => {
    e.stopPropagation(); // не открывать/закрывать письмо
    giftBtn.classList.remove('pressed');
    void giftBtn.offsetWidth;
    giftBtn.classList.add('pressed');

    
    giftCode.textContent = CODE;
    giftCode.classList.add('visible');

    
    copyToClipboard(CODE);

    
    clearTimeout(giftBtn._hideTimer);
    giftBtn._hideTimer = setTimeout(() => {
      giftCode.classList.remove('visible');
    }, 2500);
  });

  giftBtn.addEventListener('animationend', () => {
    giftBtn.classList.remove('pressed');
  });

  
  giftCode.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    copyToClipboard(CODE);
  });
}

async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
  } catch (_) {
    
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (_) {}
    document.body.removeChild(ta);
  }
}