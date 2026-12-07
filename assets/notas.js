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

  window.ELX_NT = { has: has, stage: stage };
})();
