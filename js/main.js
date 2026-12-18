// ── Opening / Enter (BGM autoplay only inside this user gesture) ──
function enterSite(){
  const op = document.getElementById('opening');
  op.classList.add('gone');
  setTimeout(()=>op.classList.add('off'), 1400);   // out of the compositor after the fade
  document.body.style.overflow='auto';
  if(typeof startBgMusic==='function') startBgMusic();
  if(typeof loadAllImages==='function') loadAllImages();
}
document.body.style.overflow='hidden';
// Safety auto-open if the guest never taps Enter (won't autoplay BGM — no gesture)
setTimeout(()=>{ const o=document.getElementById('opening'); if(o && !o.classList.contains('gone')) enterSite(); }, 6000);

// ── Progress bar ──
window.addEventListener('scroll',()=>{
  const h=document.body.scrollHeight-window.innerHeight;
  document.getElementById('progressBar').style.width=(h>0?(window.scrollY/h)*100:0)+'%';
});

// ── Hero photo slideshow (slides are ADMIN-fillable gallery slots) ──
let curP=0;
const photoSlides=document.querySelectorAll('.photo-slide');
const pdots=document.querySelectorAll('.pn-dot');
const pcounter=document.getElementById('photoCounter');
function showPhoto(n){
  if(!photoSlides.length) return;
  photoSlides[curP].classList.remove('active');
  if(pdots[curP]) pdots[curP].classList.remove('active');
  curP=(n+photoSlides.length)%photoSlides.length;
  photoSlides[curP].classList.add('active');
  if(pdots[curP]) pdots[curP].classList.add('active');
  if(pcounter) pcounter.textContent=String(curP+1).padStart(2,'0')+' / '+String(photoSlides.length).padStart(2,'0');
}
pdots.forEach(d=>d.addEventListener('click',()=>showPhoto(parseInt(d.dataset.p))));
let photoTimer=setInterval(()=>showPhoto(curP+1),4500);
document.addEventListener('visibilitychange',()=>{
  clearInterval(photoTimer);
  if(!document.hidden) photoTimer=setInterval(()=>showPhoto(curP+1),4500);
});

// ── Reveal on scroll ──
const obs=new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');obs.unobserve(e.target);}});},{threshold:0.1});
document.querySelectorAll('.reveal').forEach(el=>obs.observe(el));

// ── Firebase (shared project — do not change) ──
// SDK scripts are deferred, so db is created in initInvite() on DOMContentLoaded.
const firebaseConfig = {
  apiKey: "AIzaSyB41fvxvl1KeHOro6WKJ72o22izuCpJ-b4",
  authDomain: "yaseen-jumana-wedding.firebaseapp.com",
  databaseURL: "https://yaseen-jumana-wedding-default-rtdb.firebaseio.com",
  projectId: "yaseen-jumana-wedding",
  storageBucket: "yaseen-jumana-wedding.firebasestorage.app",
  messagingSenderId: "355557621111",
  appId: "1:355557621111:web:d0b78c34bfe5a53b69f572"
};
let db = null;
function initFirebase(){
  if(db) return db;
  if(typeof firebase === 'undefined' || !firebase.database) return null;
  if(!firebase.apps.length){ firebase.initializeApp(firebaseConfig); }
  db = firebase.database();
  window._db = db;                       // BGM / cross-block access
  return db;
}

// ── Per-couple config (UNIQUE — never reuse a slug) ──
// No wishes wall on this build (ordered without one) — hence no WISH_PATH / wish listener.
const IMG_PATH      = 'rayyan-haniya-demo/media';
const BGM_PATH      = 'rayyan-haniya-demo/media/bgm_track';   // standard #10 key — same node tools/bgm/bgm.ps1 writes
// The couple chose a YouTube track, so the BGM streams from YouTube's IFrame
// player rather than an uploaded file. Blank this to fall back to whatever
// audio ADMIN has uploaded to BGM_PATH.
const BGM_YOUTUBE_ID = 'eAc6TjMW-FQ';   // https://youtu.be/eAc6TjMW-FQ
const COUPLE_FOLDER = 'digiwed-invitations/rayyan-haniya-demo';
const ADMIN_PIN     = '2026MS';
const WORKER_URL    = 'https://digiwed-media-broker.murshid161.workers.dev';  // Cloudflare media broker
const COUPLE_LABEL  = 'Haniya & Rayyan';
const PDF_FILENAME  = 'Haniya-Rayyan-Nikah-Invitation';

let adminMode = sessionStorage.getItem('rh_admin') === '1';

// ── Toast (no alert — works in WhatsApp/Instagram webviews) ──
let toastTimer = null;
function toast(msg, isErr, ms){
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.style.background = isErr ? 'rgba(150,40,60,.96)' : '';
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(()=>t.classList.remove('show'), ms || 3000);
}

// ── Countdown → togetherness count-up (cached nodes, paused while hidden) ──
const CD_TARGET = new Date('2027-07-25T11:00:00+05:30');   // Nikah — 11:00 AM IST, 25 July 2027
const cdEl = {
  d: document.getElementById('cd-days'),
  h: document.getElementById('cd-hours'),
  m: document.getElementById('cd-mins'),
  s: document.getElementById('cd-secs'),
  l: document.getElementById('cdLabel')
};
let cdTimer = null;
function updateCountdown(){
  const diff = CD_TARGET - new Date();
  const past = diff <= 0;
  const d = Math.abs(diff);
  cdEl.d.textContent = String(Math.floor(d/86400000)).padStart(2,'0');
  cdEl.h.textContent = String(Math.floor((d%86400000)/3600000)).padStart(2,'0');
  cdEl.m.textContent = String(Math.floor((d%3600000)/60000)).padStart(2,'0');
  cdEl.s.textContent = String(Math.floor((d%60000)/1000)).padStart(2,'0');
  if(cdEl.l && past && cdEl.l.dataset.flipped !== '1'){ cdEl.l.dataset.flipped = '1'; cdEl.l.textContent = 'Together for'; }
}
function startCountdown(){
  if(cdTimer) return;
  updateCountdown();
  cdTimer = setInterval(updateCountdown, 1000);
}
function stopCountdown(){ clearInterval(cdTimer); cdTimer = null; }
startCountdown();
document.addEventListener('visibilitychange', ()=>{ document.hidden ? stopCountdown() : startCountdown(); });

// ══════════════════════════════════════════════════
//  ADMIN MODE (PIN-gated: photo + BGM upload)
// ══════════════════════════════════════════════════
function applyAdminUI(){
  document.body.classList.toggle('admin-on', adminMode);
  document.getElementById('adminBar').style.display = adminMode ? 'block' : 'none';
  refreshSlotButtons();
}
function openPin(){
  document.getElementById('pinModal').style.display = 'flex';
  setTimeout(()=>document.getElementById('pinInput').focus(), 50);
}
function closePin(){
  document.getElementById('pinModal').style.display = 'none';
  document.getElementById('pinInput').value = '';
}
function checkPin(){
  if(document.getElementById('pinInput').value.trim().toUpperCase() === ADMIN_PIN){
    adminMode = true;
    sessionStorage.setItem('rh_admin', '1');
    closePin();
    applyAdminUI();
    toast('Admin mode on — upload photos and BGM.');
  } else {
    toast('Wrong PIN.', true);
  }
}
function exitAdmin(){
  adminMode = false;
  sessionStorage.removeItem('rh_admin');
  applyAdminUI();
}

// ══════════════════════════════════════════════════
//  PHOTO UPLOAD (admin → Cloudflare Images) + load saved media
// ══════════════════════════════════════════════════
function cloudImg(url, w){
  if(!url) return url;
  if(url.indexOf('imagedelivery.net') >= 0){ var v='public'; if(w){ if(w<=200)v='w200'; else if(w<=400)v='w400'; else if(w<=900)v='w900'; else if(w<=1200)v='w1200'; else if(w<=1600)v='w1600'; else v='public'; } return url.replace(/\/[^\/]+$/, '/'+v); }
  if(url.indexOf('/upload/') < 0) return url;
  if(/\/upload\/(f_auto|q_auto)/.test(url)) return url;
  return url.replace('/upload/', '/upload/f_auto,q_auto,w_' + w + '/');
}
function uploadToCloudflare(file){ const fd = new FormData(); fd.append('file', file); return fetch(WORKER_URL.replace(/\/$/,'') + '/image', { method:'POST', body: fd }).then(r=>r.json().then(j=>{ if(!r.ok || !j.url) throw new Error((j && j.error) || ('HTTP ' + r.status)); return { url: j.url, public_id: j.id || '' }; })); }
function applyImage(slotKey, val){
  if(!val || !val.url) return;
  const slot = document.querySelector('[data-slot="' + slotKey + '"]');
  if(!slot) return;
  const img = slot.querySelector('img.slot-img');
  const ph  = slot.querySelector('.gallery-ph');
  if(img){
    img.onerror = function(){ this.style.display = 'none'; if(ph) ph.style.display = 'flex'; };
    const nextSrc = cloudImg(val.url, 1200);
    // uploaded photos need CORS for the PDF export; the bundled ones must not have it (file://)
    if(/^https?:/.test(nextSrc)) img.crossOrigin = 'anonymous'; else img.removeAttribute('crossorigin');
    if(img.getAttribute('src') !== nextSrc) img.src = nextSrc;
    img.style.display = 'block';
    img.style.opacity = '1';
    img.style.zIndex = '2';
    const fr = framingOf(val);
    imgFraming[slotKey] = fr;
    applyFraming(img, fr);
  }
  if(ph){ ph.style.display = 'none'; }
}
function refreshSlotButtons(){
  document.querySelectorAll('[data-slot]').forEach(slot=>{
    const del  = slot.querySelector('.img-delete-btn');
    const edit = slot.querySelector('.img-edit-btn');
    const i = slot.querySelector('img.slot-img');
    const filled = !!(i && i.getAttribute('src') && i.style.display !== 'none');
    if(del)  del.style.display  = (adminMode && filled) ? 'flex' : 'none';
    if(edit) edit.style.display = (adminMode && filled) ? 'flex' : 'none';
  });
}
function pickImage(slotKey){
  if(!adminMode){ toast('Enter ADMIN mode first.', true); return; }
  const inp = document.createElement('input');
  inp.type = 'file'; inp.accept = 'image/*';
  inp.onchange = e=>{
    const file = e.target.files[0];
    if(!file) return;
    toast('Uploading photo…');
    uploadToCloudflare(file).then(res=>{
      const data = { url: res.url, public_id: res.public_id };
      if(db) db.ref(IMG_PATH + '/' + slotKey).set(data);
      applyImage(slotKey, data);
      refreshSlotButtons();
      toast('Photo updated 🤍');
    }).catch(err=>{ console.error(err); toast('Upload failed — try again.', true); });
  };
  inp.click();
}
function deleteSlotImage(slotKey, btn){
  if(!adminMode) return;
  if(db) db.ref(IMG_PATH + '/' + slotKey).remove();
  const slot = document.querySelector('[data-slot="' + slotKey + '"]');
  if(slot){
    const img = slot.querySelector('img.slot-img');
    if(img){ img.removeAttribute('src'); img.style.display = 'none'; }
    const ph = slot.querySelector('.gallery-ph');
    if(ph) ph.style.display = 'flex';
  }
  if(btn) btn.style.display = 'none';
  toast('Photo removed.');
}

// ── PHOTO FRAMING EDITOR (admin: zoom in/out + reposition + save) ──
// A photo is framed by a zoom factor plus a focal point (px%, py%). The focal
// point drives BOTH object-position (pans a cover-cropped photo) and
// transform-origin (so zooming magnifies towards the chosen spot), which keeps
// one simple model working for the hero slides and the family photo alike.
const imgFraming = {};
let ieState = null, ieBound = false;
const iePts = new Map();
let ieLastDist = 0;

function ieClamp(v, lo, hi){ return v < lo ? lo : (v > hi ? hi : v); }
function slotImgEl(slotKey){
  const slot = document.querySelector('[data-slot="' + slotKey + '"]');
  return slot ? slot.querySelector('img.slot-img') : null;
}
function framingOf(val){
  if(!val) return null;
  const hasZoom = val.zoom != null, hasPos = (val.px != null && val.py != null);
  if(!hasZoom && !hasPos) return null;
  return { zoom: hasZoom ? +val.zoom : 1, px: hasPos ? +val.px : null, py: hasPos ? +val.py : null };
}
function applyFraming(img, fr){
  if(!img) return;
  if(!fr){ img.style.transform = ''; img.style.transformOrigin = ''; img.style.objectPosition = ''; return; }
  const z = fr.zoom || 1;
  if(fr.px != null && fr.py != null){
    img.style.objectPosition  = fr.px + '% ' + fr.py + '%';
    img.style.transformOrigin = fr.px + '% ' + fr.py + '%';
  }
  img.style.transform = (z && z !== 1) ? 'scale(' + z + ')' : '';
}
// The framing a photo falls back to when nothing has been saved — read from the
// stylesheet (the hero slides sit at "center 50%") rather than assumed.
function baseFraming(img){
  const t = img.style.transform, o = img.style.transformOrigin, p = img.style.objectPosition;
  img.style.transform = ''; img.style.transformOrigin = ''; img.style.objectPosition = '';
  const m = (getComputedStyle(img).objectPosition || '').match(/(-?[\d.]+)%\s+(-?[\d.]+)%/);
  img.style.transform = t; img.style.transformOrigin = o; img.style.objectPosition = p;
  return { zoom: 1, px: m ? parseFloat(m[1]) : 50, py: m ? parseFloat(m[2]) : 50 };
}

function openImageEditor(slotKey){
  if(!adminMode){ toast('Enter ADMIN mode first.', true); return; }
  const img = slotImgEl(slotKey);
  if(!img || !img.getAttribute('src') || img.style.display === 'none'){ toast('Add a photo first.', true); return; }

  const base  = baseFraming(img);
  const saved = imgFraming[slotKey];
  ieState = {
    key : slotKey,
    fit : getComputedStyle(img).objectFit || 'cover',
    base: base,
    zoom: saved && saved.zoom != null ? +saved.zoom : base.zoom,
    px  : saved && saved.px   != null ? +saved.px   : base.px,
    py  : saved && saved.py   != null ? +saved.py   : base.py
  };

  // Preview frame mirrors the real slot: same aspect ratio, same object-fit.
  const rect  = img.getBoundingClientRect();
  const ar    = (rect.width && rect.height) ? rect.width / rect.height : 1.5;
  const frame = document.getElementById('ieFrame');
  let w = Math.min(420, window.innerWidth * 0.84), h = w / ar;
  const maxH = window.innerHeight * 0.48;
  if(h > maxH){ h = maxH; w = h * ar; }
  frame.style.width  = Math.round(w) + 'px';
  frame.style.height = Math.round(h) + 'px';

  const pv = document.getElementById('ieImg');
  pv.style.objectFit = getComputedStyle(img).objectFit || 'cover';
  pv.src = img.src;

  ieBindFrame();
  ieRender();
  document.getElementById('imgEditModal').classList.add('show');
}
function closeImageEditor(){
  document.getElementById('imgEditModal').classList.remove('show');
  iePts.clear(); ieLastDist = 0; ieState = null;
}
function ieRender(){
  if(!ieState) return;
  applyFraming(document.getElementById('ieImg'), ieState);
  document.getElementById('ieZoom').value = ieState.zoom;
  document.getElementById('ieZoomVal').textContent = Math.round(ieState.zoom * 100) + '%';
}
function ieSetZoom(z){
  if(!ieState) return;
  ieState.zoom = ieClamp(parseFloat(z) || 1, 1, 3);
  ieRender();
}
function ieZoomBy(step){ if(ieState) ieSetZoom(ieState.zoom + step); }
function resetImageEdit(){
  if(!ieState) return;
  ieState.zoom = ieState.base.zoom; ieState.px = ieState.base.px; ieState.py = ieState.base.py;
  ieRender();
}
function ieBindFrame(){
  if(ieBound) return;
  const frame = document.getElementById('ieFrame');
  if(!frame) return;
  ieBound = true;
  const dist = ()=>{ const a = Array.from(iePts.values()); return Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y); };
  frame.addEventListener('pointerdown', e=>{
    if(!ieState) return;
    iePts.set(e.pointerId, { x:e.clientX, y:e.clientY });
    if(iePts.size === 2) ieLastDist = dist();
    try{ frame.setPointerCapture(e.pointerId); }catch(_){}
  });
  frame.addEventListener('pointermove', e=>{
    if(!ieState || !iePts.has(e.pointerId)) return;
    const prev = iePts.get(e.pointerId);
    iePts.set(e.pointerId, { x:e.clientX, y:e.clientY });
    if(iePts.size === 2){                       // pinch to zoom
      const d = dist();
      if(ieLastDist && d) ieSetZoom(ieState.zoom * (d / ieLastDist));
      ieLastDist = d;
      return;
    }
    // A photo shown whole (the family portrait) has nothing to pan to until it
    // is zoomed in — ignore the drag rather than move a slider with no effect.
    if(ieState.fit !== 'cover' && ieState.zoom <= 1) return;
    const r = frame.getBoundingClientRect();    // drag to reposition
    ieState.px = ieClamp(ieState.px - (e.clientX - prev.x) / r.width  * 100 / ieState.zoom, 0, 100);
    ieState.py = ieClamp(ieState.py - (e.clientY - prev.y) / r.height * 100 / ieState.zoom, 0, 100);
    ieRender();
  });
  const drop = e=>{ iePts.delete(e.pointerId); if(iePts.size < 2) ieLastDist = 0; };
  frame.addEventListener('pointerup', drop);
  frame.addEventListener('pointercancel', drop);
  frame.addEventListener('wheel', e=>{
    if(!ieState) return;
    e.preventDefault();
    ieZoomBy(e.deltaY > 0 ? -0.08 : 0.08);
  }, { passive:false });
  document.getElementById('imgEditModal').addEventListener('click', e=>{
    if(e.target.id === 'imgEditModal') closeImageEditor();
  });
}
function replacePhotoFromEditor(){
  if(!ieState) return;
  const key = ieState.key;
  closeImageEditor();
  pickImage(key);
}
function saveImageEdit(){
  if(!ieState) return;
  const key = ieState.key;
  const fr  = { zoom:+ieState.zoom.toFixed(3), px:+ieState.px.toFixed(2), py:+ieState.py.toFixed(2) };
  imgFraming[key] = fr;
  applyFraming(slotImgEl(key), fr);
  closeImageEditor();
  if(!db){ toast('Not connected yet — wait a moment and save again.', true, 6000); return; }
  // Write the whole node with set() rather than a partial update(): set() is the
  // call the uploader already uses, so it cannot trip over a rule that rejects a
  // partial write. Read first so url/public_id survive the round trip.
  const ref = db.ref(IMG_PATH + '/' + key);
  ref.once('value').then(snap=>{
    const cur = snap.val() || {};
    if(!cur.url) cur.url = slotImgEl(key).getAttribute('src');   // still the bundled demo photo
    if(!cur.url) throw new Error('this slot has no photo');
    return ref.set({ url:cur.url, public_id:cur.public_id || '', zoom:fr.zoom, px:fr.px, py:fr.py });
  }).then(()=>{
    toast('Photo framing saved 🤍');
  }).catch(err=>{
    console.error('framing save failed', err);
    toast('Save failed: ' + ((err && err.message) || 'unknown error'), true, 7000);
    applyFraming(slotImgEl(key), fr);   // keep what they set on screen so the work is not lost
  });
}
// Load saved photos for every guest (one-shot — fires reliably once Firebase is connected)
function loadAllImages(){
  if(!db){ setTimeout(loadAllImages, 500); return; }
  db.ref(IMG_PATH).once('value', snap=>{
    if(!snap.exists()) return;
    snap.forEach(c=>{ const v = c.val(); if(v && v.url) applyImage(c.key, v); });
    refreshSlotButtons();
  });
}
// Live listener so newly-uploaded photos appear without a reload (retries until db is ready)
function startImageListener(){
  if(!db){ setTimeout(startImageListener, 500); return; }
  db.ref(IMG_PATH).on('value', snap=>{
    if(!snap.exists()) return;
    snap.forEach(c=>{ const v = c.val(); if(v && v.url) applyImage(c.key, v); });
    refreshSlotButtons();
  });
}

// ══════════════════════════════════════════════════
//  BGM (streamed from Cloudflare R2 — never base64; admin upload)
// ══════════════════════════════════════════════════
function applyBgmUrl(url){
  const a = document.getElementById('bgMusic');
  if(!a || !url) return;
  a.src = url; a.load();
}
function loadBgmFromFirebase(){
  if(!db) return;
  db.ref(BGM_PATH).once('value', snap=>{
    if(snap.exists() && snap.val() && snap.val().url) applyBgmUrl(snap.val().url);
  });
}
function brokerErr(t){
  try { const d = JSON.parse(t); if(d && d.error && d.error.message) return d.error.message; } catch(e){}
  return '';
}
function onBgmFileSelected(input){
  const file = input.files[0]; input.value = '';
  if(!file) return;
  const overlay = document.getElementById('bgmProgOverlay');
  const fill    = document.getElementById('bgmProgFill');
  const label   = document.getElementById('bgmProgLabel');
  overlay.classList.add('show'); fill.style.width = '0%'; fill.style.background = ''; label.textContent = 'UPLOADING BGM…';
  const xhr = new XMLHttpRequest();
  const fd  = new FormData();
  fd.append('file', file); fd.append('folder', COUPLE_FOLDER + '/audio'); fd.append('slot', 'bgm');
  // Audio goes to Cloudflare R2 through the Worker broker.
  xhr.open('POST', WORKER_URL.replace(/\/$/,'') + '/audio');
  xhr.upload.onprogress = e=>{ if(e.lengthComputable && fill) fill.style.width = Math.round(e.loaded / e.total * 100) + '%'; };
  xhr.onload = ()=>{
    if(xhr.status === 200){
      try {
        const d = JSON.parse(xhr.responseText);
        if(d.url){
          fill.style.width = '100%'; label.textContent = 'BGM READY ✦';
          setTimeout(()=>overlay.classList.remove('show'), 2000);
          if(db) db.ref(BGM_PATH).set({ url: d.url, ts: Date.now() });
          applyBgmUrl(d.url);
          toast('BGM uploaded 🤍');
          if(typeof startBgMusic === 'function') startBgMusic();
        } else { bgmErr(fill, label, overlay, xhr.status, brokerErr(xhr.responseText)); }
      } catch(e){ bgmErr(fill, label, overlay, xhr.status); }
    } else { bgmErr(fill, label, overlay, xhr.status, brokerErr(xhr.responseText)); }
  };
  xhr.onerror = ()=>bgmErr(fill, label, overlay);
  xhr.send(fd);
}
function bgmErr(fill, label, overlay, status, msg){
  console.error('BGM upload failed', status || '', msg || '');
  if(fill){ fill.style.width = '100%'; fill.style.background = '#c0392b'; }
  if(label) label.textContent = 'FAILED' + (status ? ' (' + status + ')' : '') + ' — TAP TO RETRY';
  setTimeout(()=>{ if(overlay) overlay.classList.remove('show'); }, 4000);
  toast('BGM upload failed' + (msg ? ': ' + msg : ''), true);
}

// ══════════════════════════════════════════════════
//  DOWNLOAD PDF (html2canvas → jsPDF, print fallback)
// ══════════════════════════════════════════════════
// Libraries are pulled in on the FIRST tap only — never render-blocking in <head>.
function loadScriptOnce(src){
  return new Promise((resolve, reject)=>{
    const existing = document.querySelector('script[data-lazy="' + src + '"]');
    if(existing){ existing.dataset.done === '1' ? resolve() : existing.addEventListener('load', ()=>resolve()); return; }
    const s = document.createElement('script');
    s.src = src; s.dataset.lazy = src;
    s.onload = ()=>{ s.dataset.done = '1'; resolve(); };
    s.onerror = ()=>reject(new Error('load failed: ' + src));
    document.head.appendChild(s);
  });
}
async function ensurePdfLibs(){
  if(!window.html2canvas) await loadScriptOnce('https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js');
  if(!(window.jspdf && window.jspdf.jsPDF)) await loadScriptOnce('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js');
}

async function downloadInvitePDF(){
  const btn = document.getElementById('pdfDownloadBtn');
  if(typeof toast === 'function') toast('Preparing your invitation PDF…');
  try { await ensurePdfLibs(); } catch(e){ /* CDN blocked — fall through to print */ }
  if(!window.html2canvas || !(window.jspdf && window.jspdf.jsPDF)){
    if(typeof toast === 'function') toast('Opening print — choose "Save as PDF".');
    window.print();
    return;
  }
  if(btn){ btn.disabled = true; btn.style.opacity = '.3'; }
  document.body.classList.add('pdf-capturing');
  try {
    if(document.fonts && document.fonts.ready) await document.fonts.ready;
    await new Promise(r=>setTimeout(r, 350));
    const canvas = await html2canvas(document.body, {
      scale: Math.min(2, window.devicePixelRatio || 1.5),
      useCORS: true,
      backgroundColor: getComputedStyle(document.body).backgroundColor || '#ffffff',
      windowWidth:  document.documentElement.scrollWidth,
      windowHeight: document.documentElement.scrollHeight,
      scrollX: 0, scrollY: 0
    });
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pw = pdf.internal.pageSize.getWidth();
    const ph = pdf.internal.pageSize.getHeight();
    const imgW = pw;
    const imgH = canvas.height * imgW / canvas.width;
    const img  = canvas.toDataURL('image/jpeg', 0.92);
    let position = 0, heightLeft = imgH;
    pdf.addImage(img, 'JPEG', 0, position, imgW, imgH);
    heightLeft -= ph;
    while(heightLeft > 0){
      position -= ph;
      pdf.addPage();
      pdf.addImage(img, 'JPEG', 0, position, imgW, imgH);
      heightLeft -= ph;
    }
    pdf.save((typeof PDF_FILENAME !== 'undefined' ? PDF_FILENAME : 'Wedding-Invitation') + '.pdf');
    if(typeof toast === 'function') toast('Invitation saved 🤍');
  } catch(e){
    if(typeof toast === 'function') toast('Could not build the PDF — opening print instead.', true);
    window.print();
  } finally {
    document.body.classList.remove('pdf-capturing');
    if(btn){ btn.disabled = false; btn.style.opacity = '.55'; }
  }
}

// ── Wedding card download (standard #25) ──
// The download attribute does the work in real browsers; webviews ignore it and just open
// the image, so tell the guest to long-press. NEVER preventDefault this click.
function cardDownloadHint(){
  if(typeof toast === 'function') toast('Saving the card… if it opens instead, press and hold to save.');
}

// ── Init ── (deferred to DOM-ready: the Firebase SDK is `defer`red and the
//              admin / toast / audio elements live below this script)
let initDone = false;
function initInvite(){
  if(initDone) return;
  if(!initFirebase()){ setTimeout(initInvite, 200); return; }   // SDK not parsed yet
  initDone = true;
  const pinEl = document.getElementById('pinInput');
  if(pinEl) pinEl.addEventListener('keydown', e=>{ if(e.key === 'Enter') checkPin(); });
  // Owner's way in (no visible button): open the page with ?admin or #admin
  if(location.hash === '#admin' || new URLSearchParams(location.search).has('admin')) openPin();
  window.addEventListener('hashchange', ()=>{ if(location.hash === '#admin') openPin(); });
  applyAdminUI();
  loadAllImages();        // one-shot load for guests
  startImageListener();   // live updates
  loadBgmFromFirebase();
}
if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initInvite);
else initInvite();
