/* ELIXIR · Tarjeta con notas
   La foto en reposo es solo el perfume sobre mármol. Al pasar el cursor (computador) o tocar la foto (celular)
   salen los ingredientes de sus notas detrás del frasco, sin agrandarlo ni iluminarlo.
   Los datos de cada perfume están en data/notas.js (clave = id del perfume). Un perfume sin datos usa la tarjeta de siempre. */
(function(){
  var N = window.ELIXIR_NOTAS || {};
  var LAB = ['Salida', 'Corazón', 'Fondo'], DIR = [-8, 8, 8], BASE = [0.3, 0.4, 0.5], HEAD = [0.25, 0.35, 0.45];
  var MASK = 'linear-gradient(to bottom,rgba(0,0,0,0) 0%,#000 var(--m,4%),#000 91%,rgba(0,0,0,0) 100%)';

  function esc(s){ return String(s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function pos(l){ return 'left:' + l[0] + '%;top:' + l[1] + '%;width:' + l[2] + '%;height:' + l[3] + '%'; }

  function has(id){ return !!N[id]; }

  function stage(p){
    var n = N[p.id], nm = p.marca + ' ' + p.modelo, b = n.box;
    var rest = b ? 'top:' + b.t + '%;height:' + b.h + '%;--m:' + b.m + '%' : 'top:0;height:100%';
    var h = '<button type="button" class="nt-st" aria-expanded="false" aria-label="Ver notas de ' + esc(nm) + '">'
      + '<span class="nt-sc">'
      + '<img class="nt-rest' + (b ? ' mk' : '') + '" src="' + esc(n.r) + '" alt="' + esc(nm) + ', frasco sobre mármol negro con vetas doradas" draggable="false" decoding="async" loading="lazy" style="' + rest + '">'
      + '<img class="nt-l" src="' + esc(n.l) + '" alt="" aria-hidden="true" draggable="false" decoding="async" loading="lazy" style="' + pos(n.lay.l) + ';--sl:' + n.s + '">'
      + '<img class="nt-r" src="' + esc(n.d) + '" alt="" aria-hidden="true" draggable="false" decoding="async" loading="lazy" style="' + pos(n.lay.r) + ';--sl:' + n.s + '">'
      + '<img class="nt-f" src="' + esc(n.f) + '" alt="" aria-hidden="true" draggable="false" decoding="async" loading="lazy" style="' + pos(n.lay.f) + '">'
      + '</span><span class="nt-shade"></span>';
    for(var i = 0; i < 3; i++){
      var g = n.g[i], names = n.n[i];
      if(!g || !names || !names.length) continue;
      h += '<span class="nt-g" style="left:' + g[0] + '%;top:' + g[1] + '%;width:' + g[2] + '%;text-align:' + g[3] + '">'
        + '<span class="nt-gh" style="text-align:' + g[3] + '"><span class="nt-pill" style="--d:' + HEAD[i] + 's">' + LAB[i] + '</span></span>'
        + '<span class="nt-chips" style="flex-direction:' + g[4] + ';justify-content:' + g[5] + '">'
        + names.map(function(t, k){ return '<span class="nt-chip" style="--d:' + (BASE[i] + k * 0.08).toFixed(2) + 's;--tx:' + DIR[i] + 'px">' + esc(t) + '</span>'; }).join('')
        + '</span></span>';
    }
    return h + '<span class="nt-hint"><span class="pc">Pasa el cursor para ver las notas</span><span class="tap">Toca para ver las notas</span></span></button>';
  }

  /* ---- abrir / cerrar ---- */
  function setOpen(st, open, tap){
    if(!st) return;
    st.classList.toggle('is-open', open);
    st.setAttribute('aria-expanded', open ? 'true' : 'false');
    var card = st.closest('.card');
    if(card) card.classList.toggle('nt-wide', !!(open && tap));   // en celular la tarjeta ocupa las 2 columnas al tocarla
    if(!open){ var sc = st.firstChild; if(sc && sc.style){ sc.style.removeProperty('--rx'); sc.style.removeProperty('--ry'); } }
  }
  function closeOthers(st){
    document.querySelectorAll('.nt-st.is-open').forEach(function(o){ if(o !== st) setOpen(o, false, false); });
  }

  var lastType = 'mouse', raf = 0;
  document.addEventListener('pointerdown', function(e){ lastType = e.pointerType || 'mouse'; }, true);
  document.addEventListener('pointerover', function(e){
    if(e.pointerType !== 'mouse') return;
    var st = e.target.closest && e.target.closest('.nt-st'); if(st) setOpen(st, true, false);
  });
  document.addEventListener('pointerout', function(e){
    if(e.pointerType !== 'mouse') return;
    var st = e.target.closest && e.target.closest('.nt-st'); if(!st) return;
    if(e.relatedTarget && st.contains(e.relatedTarget)) return;
    if(!st.closest('.card.nt-wide')) setOpen(st, false, false);
  });
  document.addEventListener('pointermove', function(e){
    if(e.pointerType !== 'mouse') return;
    var st = e.target.closest && e.target.closest('.nt-st'); if(!st || !st.classList.contains('is-open')) return;
    var x = e.clientX, y = e.clientY;
    if(raf) return;
    raf = requestAnimationFrame(function(){
      raf = 0;
      var r = st.getBoundingClientRect(), sc = st.firstChild; if(!sc || !r.width) return;
      var px = Math.min(1, Math.max(0, (x - r.left) / r.width)), py = Math.min(1, Math.max(0, (y - r.top) / r.height));
      sc.style.setProperty('--ry', ((px - 0.5) * 8).toFixed(2) + 'deg');
      sc.style.setProperty('--rx', (-(py - 0.5) * 6).toFixed(2) + 'deg');
    });
  });
  document.addEventListener('click', function(e){
    var st = e.target.closest && e.target.closest('.nt-st'); if(!st) return;
    var tipo = e.detail === 0 ? 'teclado' : lastType;
    if(tipo === 'mouse'){ setOpen(st, true, false); return; }
    var abrir = !st.classList.contains('is-open');
    closeOthers(st);
    setOpen(st, abrir, true);
    if(abrir && window.matchMedia && window.matchMedia('(max-width:639px)').matches){
      var card = st.closest('.card');
      if(card) setTimeout(function(){ card.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, 60);
    }
  });
  document.addEventListener('focusin', function(e){
    var st = e.target.closest && e.target.closest('.nt-st');
    if(st && st.matches(':focus-visible')) setOpen(st, true, false);
  });
  document.addEventListener('focusout', function(e){
    var st = e.target.closest && e.target.closest('.nt-st');
    if(st && !st.closest('.card.nt-wide')) setOpen(st, false, false);
  });

  /* Tarjeta de pack: al pasar el cursor (o tocar la imagen) los 3 frascos se acercan y a cada lado salen, pegadas al frasco,
     las imágenes de sus ingredientes: el de la izquierda solo por su izquierda, el del centro por ambos lados y el de la derecha solo por su derecha.
     Todo se mide en unidades de --bx (alto de la caja del escenario; 204 es la medida de diseño), así que escala con la tarjeta. */
  var REF = 204, X1 = [20, 50, 80], SC1 = [0.66, 0.84, 0.66], TUCK = 12, NOTCH = 'PF-003';
  var BA = { 'PF-001':0.467, 'PF-004':0.552, 'PF-003':0.712, 'PF-008':0.407, 'PF-011':0.495, 'PF-002':0.6 };   /* ancho / alto del frasco (img/promo) */
  var AR = { 'PF-001':[0.54, 0.58], 'PF-004':[0.47, 0.45], 'PF-003':[0.53, 0.38], 'PF-008':[0.61, 0.6], 'PF-011':[0.9, 0.69], 'PF-002':[0.49, 0.58] };   /* ancho / alto de la imagen izq y der */
  function r4(v){ return Math.round(v * 10000) / 10000; }
  function pack(ids, F){
    var out = '';
    function mk(i, k, side, d){
      var id = ids[i], n = N[id]; if(!n || !BA[id] || !AR[id]) return;
      var ar = AR[id][k], h = Math.min(112, Math.sqrt(6000 / ar)), w = h * ar;
      if(w > 70){ w = 70; h = w / ar; }
      h = Math.round(h); w = Math.round(w);
      var notch = (id === NOTCH && side === 'L') ? Math.round(w * 0.42) : 0;   /* Eros: la imagen izq tiene un hueco transparente de ese ancho en el lado del frasco */
      var bw = REF * F[id] * (i === 1 ? 1.1 : 1) * SC1[i] * BA[id];
      var off = side === 'L' ? (-bw / 2 + (notch || TUCK) - w) : (bw / 2 - (notch || TUCK));
      var W = 'calc(var(--bx) * ' + r4(w / REF) + ')';
      out += '<img class="cb-ni ' + (side === 'L' ? 'l' : 'r') + '" src="' + esc(k === 0 ? n.l : n.d) + '" alt="" aria-hidden="true" draggable="false" decoding="async" loading="lazy" style="left:max(3px,min(calc(100% - ' + W + ' - 3px),calc(' + X1[i] + '% + var(--bx) * ' + r4(off / REF) + ')));bottom:calc(var(--fl) + 2px);width:' + W + ';height:calc(var(--bx) * ' + r4(h / REF) + ');--d:' + d + 's">';
    }
    mk(0, 0, 'L', 0); mk(1, 0, 'L', 0.08); mk(1, 1, 'R', 0.16); mk(2, 1, 'R', 0.24);
    return out;
  }

  window.ELX_NT = { has: has, stage: stage, pack: pack, sc: SC1, x: X1 };
})();
