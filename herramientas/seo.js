/* Pone al día lo que leen Google y los asistentes sin ejecutar la página: lista y datos del catálogo, packs, respuesta de la promo y sitemap.
   Usa los mismos datos que ve el cliente (data/catalogo.js y los packs de assets/app.js).
   Uso, desde la raíz del repositorio y después de cambiar data/catalogo.js o los packs:  node herramientas/seo.js */
const fs = require('fs'), path = require('path'), raiz = path.join(__dirname, '..');
const lee = f => fs.readFileSync(path.join(raiz, f), 'utf8'), pon = (f, s) => { if (lee(f) !== s) { fs.writeFileSync(path.join(raiz, f), s); console.log('actualizado', f); } };
const W = {}; new Function('window', lee('data/catalogo.js'))(W);
const CAT = W.ELIXIR_CATALOGO, P = CAT.perfumes, WEB = 'https://elixirdecantspty.com/';
const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const din = n => '$' + (+n).toFixed(2), entre = (s, a, b, x) => { const i = s.indexOf(a), j = s.indexOf(b, i + a.length); if (i < 0 || j < 0) throw new Error('Falta la marca ' + a); return s.slice(0, i + a.length) + x + s.slice(j); };
const nom = p => (p.marca + ' ' + p.modelo).trim(), tam = p => [5, 10].filter(k => +p.precios[k] > 0);
const foto = p => p.foto || (fs.existsSync(path.join(raiz, 'img/perfumes', p.id + '.webp')) ? 'img/perfumes/' + p.id + '.webp' : '');
const agotado = p => tam(p).every(k => (p.agota || []).map(Number).includes(k));

// 1) Catálogo
const ld = { '@context':'https://schema.org', '@type':'ItemList', name:'Catálogo de decants de perfumes originales · ELIXIR Decants & Parfums', numberOfItems:P.length, itemListElement:P.map((p, i) => {
  const pr = tam(p).map(k => +p.precios[k]), it = { '@type':'Product', name:'Decant ' + nom(p) + ' ' + p.conc, brand:{ '@type':'Brand', name:p.marca },
    description:'Decant de ' + nom(p) + ' ' + p.conc + ' original en frasco de ' + tam(p).join(' y ') + ' ml. ' + [p.conc, p.tipo, p.genero].join(' · ') + '.', url:WEB + 'catalogo.html#' + p.id,
    offers:{ '@type':'AggregateOffer', priceCurrency:'USD', lowPrice:Math.min(...pr).toFixed(2), highPrice:Math.max(...pr).toFixed(2), offerCount:pr.length, availability:'https://schema.org/' + (agotado(p) ? 'OutOfStock' : p.inm ? 'InStock' : 'BackOrder'), areaServed:'PA' } };
  if (foto(p)) it.image = WEB + foto(p);
  return { '@type':'ListItem', position:i + 1, item:it };
}) };
let c = lee('catalogo.html');
c = entre(c, '<!--SEO-LD-->', '<!--/SEO-LD-->', '<script type="application/ld+json">' + JSON.stringify(ld).replace(/</g, '\\u003c') + '</script>');
c = entre(c, '<!--SEO-LIST-->', '<!--/SEO-LIST-->', '<ul class="seo-list">\n' + P.map(p => '<li id="s-' + p.id + '"><h3>' + esc(nom(p)) + '</h3><p>' + esc([p.conc, p.tipo, p.genero].concat(tam(p).map(k => 'Decant ' + k + ' ml ' + din(p.precios[k]))).join(' · ')) + '</p></li>').join('\n') + '\n</ul>');
pon('catalogo.html', c);

// 2) Packs y respuesta de la promo
const js = lee('assets/app.js'), m = /const FIJOS = (\[[\s\S]*?\n\]);/.exec(js), reg = +/const FIJO_REGALO = (\d+)/.exec(js)[1];
if (!m) throw new Error('No encuentro los packs en assets/app.js');
const ID = Object.fromEntries(P.map(p => [p.id, p])), act = (CAT.packs || []).map(k => +k.ml === 5 ? 5 : 10);
const packs = new Function('return ' + m[1])().filter(k => k.ps.every(x => ID[x[0]] && ID[x[0]].precios[k.ml] != null) && (!k.dis || act.includes(k.ml)));
const grupo = d => packs.filter(k => !!k.dis === d), USO = { dia:'día', noche:'noche', esp:'ocasión especial', cita:'cita' };
const bloque = (t, l) => l.length ? '<h2>' + t + '</h2><ul>' + l.map(k => '<li><b>' + esc(k.nombre) + ' · ' + din(k.precio) + '</b>: ' + k.ps.map(x => esc(nom(ID[x[0]])) + ' (' + USO[x[1]] + ')').join(', ') + '. 3 decants de ' + k.ml + ' ml + 1 Decant Sorpresa de ' + (k.regalo || reg) + ' ml gratis.</li>').join('') + '</ul>' : '';
pon('promo.html', entre(lee('promo.html'), '<!--SEO-PACKS-->', '<!--/SEO-PACKS-->', bloque('Packs de diseñador', grupo(true)) + bloque('Packs árabes', grupo(false))));
const frase = (t, l) => l.length ? '<p><b>' + t + ':</b> 3 decants de ' + l[0].ml + ' ml a precio especial: ' + l.map(k => esc(k.nombre) + ' por ' + din(k.precio)).join(', ') + '. Cada uno incluye 1 Decant Sorpresa gratis de ' + reg + ' ml.</p>' : '';
pon('preguntas-frecuentes.html', entre(lee('preguntas-frecuentes.html'), '<!--SEO-PROMO-->', '<!--/SEO-PROMO-->', frase('Packs de diseñador', grupo(true)) + frase('Packs árabes', grupo(false)) + '<p>La fragancia del Decant Sorpresa siempre la elige ELIXIR.</p>'));

// 3) Sitemap: fecha de las páginas que cambian con el catálogo
const hoy = String(CAT.actualizado).slice(0, 10), pide = process.argv[2] || new Date(Date.now() - 5 * 36e5).toISOString().slice(0, 10);
let s = lee('sitemap.xml');
['', 'catalogo.html', 'promo.html', 'preguntas-frecuentes.html'].forEach(u => { s = s.replace(new RegExp('(<loc>' + (WEB + u).replace(/[.]/g, '\\.') + '</loc><lastmod>)[^<]+'), '$1' + pide); });
pon('sitemap.xml', s);
console.log(P.length + ' perfumes, ' + packs.length + ' packs, catálogo del ' + hoy);
