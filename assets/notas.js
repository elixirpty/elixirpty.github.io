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
      + '<img class="nt-l" data-src="' + esc(n.l) + '" alt="" aria-hidden="true" draggable="false" decoding="async" style="' + pos(n.lay.l) + ';--sl:' + n.s + '">'
      + '<img class="nt-r" data-src="' + esc(n.d) + '" alt="" aria-hidden="true" draggable="false" decoding="async" style="' + pos(n.lay.r) + ';--sl:' + n.s + '">'
      + '<img class="nt-f" data-src="' + esc(n.f) + '" alt="" aria-hidden="true" draggable="false" decoding="async" style="' + pos(n.lay.f) + '">'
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
    return h + '</button>';
  }

  /* Las imágenes de las notas (izq, der y frente) no se descargan hasta que se abre la tarjeta (toque o cursor):
     así el celular no carga ~240 MB de imágenes ocultas y la página no se congela. */
  function warm(st){
    var l = st.querySelectorAll('img[data-src]');
    for(var i = 0; i < l.length; i++){ l[i].src = l[i].getAttribute('data-src'); l[i].removeAttribute('data-src'); }
  }
  document.addEventListener('pointerdown', function(e){
    var st = e.target.closest && e.target.closest('.nt-st'); if(st) warm(st);
  }, true);

  /* ---- abrir / cerrar ---- */
  function setOpen(st, open, tap){
    if(!st) return;
    if(open) warm(st);
    st.classList.toggle('is-open', open);
    st.setAttribute('aria-expanded', open ? 'true' : 'false');
    var card = st.closest('.card');
    if(card) card.classList.toggle('nt-wide', !!(open && tap));   // marca de toque (no cambia el tamaño de la tarjeta)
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
  });
  document.addEventListener('focusin', function(e){
    var st = e.target.closest && e.target.closest('.nt-st');
    if(st && st.matches(':focus-visible')) setOpen(st, true, false);
  });
  document.addEventListener('focusout', function(e){
    var st = e.target.closest && e.target.closest('.nt-st');
    if(st && !st.closest('.card.nt-wide')) setOpen(st, false, false);
  });

  /* Tarjeta de pack: al pasar el cursor (o tocar la imagen) salen, por detrás de cada frasco, las imágenes de sus ingredientes. Los frascos no se mueven ni cambian de tamaño.
     El de la izquierda solo por su izquierda, el del centro por ambos lados (un poco más arriba, para asomar entre los frascos) y el de la derecha solo por su derecha.
     Tamaños en unidades de --bx (alto de la caja del escenario; 204 es la medida de diseño). La posición horizontal la fija app.js al abrir, con la medida real de cada frasco. */
  var REF = 204, TUCK = 14, NOTCH = 'PF-003';
  var AR = { 'PF-001':[0.54, 0.58], 'PF-004':[0.47, 0.45], 'PF-003':[0.53, 0.38], 'PF-008':[0.61, 0.6], 'PF-011':[0.9, 0.69], 'PF-002':[0.49, 0.58], 'PF-040':[0.39, 0.49], 'PF-069':[0.47, 0.46], 'PF-026':[0.49, 0.56], 'PF-006':[0.42, 0.43], 'PF-034':[0.48, 0.6], 'PF-036':[0.33, 0.44], 'PF-027':[0.42, 0.49], 'PF-049':[0.44, 0.44], 'PF-013':[0.43, 0.36], 'PF-010':[0.58, 0.49], 'PF-030':[0.51, 0.64], 'PF-064':[0.47, 0.42] };   /* ancho / alto de la imagen izq y der */
  function r4(v){ return Math.round(v * 10000) / 10000; }
  function pack(ids){
    var out = '';
    function mk(i, k, side, d, lift){
      var id = ids[i], n = N[id]; if(!n || !AR[id]) return;
      var ar = AR[id][k], h = Math.min(112, Math.sqrt(6000 / ar)), w = h * ar;
      if(w > 70){ w = 70; h = w / ar; }
      h = Math.round(h * 1.3); w = Math.round(w * 1.3);
      var tuck = (id === NOTCH && side === 'L') ? Math.round(w * 0.42) : TUCK;   /* Eros: la imagen izq tiene un hueco transparente de ese ancho en el lado del frasco */
      out += '<img class="cb-ni ' + (side === 'L' ? 'l' : 'r') + '" src="' + esc(k === 0 ? n.l : n.d) + '" alt="" aria-hidden="true" draggable="false" decoding="async" loading="lazy" data-i="' + i + '" data-w="' + w + '" data-t="' + tuck + '" style="bottom:calc(var(--fl) + var(--bx) * ' + r4(lift / REF) + ');width:calc(var(--bx) * ' + r4(w / REF) + ');height:calc(var(--bx) * ' + r4(h / REF) + ');--d:' + d + 's">';
    }
    var cl = (ids[1] === 'PF-011') ? 92 : 40;   /* Le Beau en el centro (Pack Classic) queda entre dos frascos bajos: sus imágenes suben para asomar por encima de ellos */
    mk(0, 0, 'L', 0, 2); mk(1, 0, 'L', 0.08, cl); mk(1, 1, 'R', 0.16, cl); mk(2, 1, 'R', 0.24, 2);
    return out;
  }

  window.ELX_NT = { has: has, stage: stage, pack: pack };
})();
