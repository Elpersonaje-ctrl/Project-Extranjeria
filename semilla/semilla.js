/* Semilla de Raíz para las guías. Uso: <link rel="stylesheet" href="/semilla/semilla.css"> y <script src="/semilla/semilla.js" defer></script>.
   Con el scroll: cuelga de una rama junto al título → se suelta y el viento la lleva mientras se lee →
   aterriza en un trozo de España que aparece dentro de la guía, justo antes del recuadro de WhatsApp →
   trabaja → echa raíces por los pies → brota → se hace árbol al lado del botón. */
(function () {
  if (window.__semillaRaiz) return; window.__semillaRaiz = true;
  try { if (localStorage.getItem('semillaOculta') === '1') return; } catch (e) {}
  var cta = document.querySelector('.cta-guia .btn-wa');
  var caja = cta && cta.closest('.cta-guia');
  if (!caja) return;
  var BASE = (document.currentScript && document.currentScript.src.replace(/semilla\.js.*$/, '')) || '/semilla/';
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // k = escala para que el cuerpo mida lo mismo en todas las poses; suelo = altura de los pies dentro de la imagen (0-1).
  var POSES = {
    colgada: { src: '1-colgada.webp', k: 1 },
    viento:  { src: '2-viento.webp',  k: 1.12 },
    trabaja: { src: '3-trabaja.webp', k: 1,    suelo: .84 },
    raices:  { src: '4-raices.webp',  k: 1.04, suelo: .80 },
    brote:   { src: '5-brote.webp',   k: 1.1,  suelo: .80 },
    arbol:   { src: '6-arbol.webp',   k: 1.55, suelo: .86 }
  };
  var WA = cta.href;
  function el(tag, cls) { var e = document.createElement(tag); if (cls) e.className = cls; return e; }

  // Capa fija: rama, semilla, viento y bocadillo.
  var capa = el('div', 'sm-capa');
  var rama = new Image(); rama.src = BASE + 'rama.webp'; rama.className = 'sm-rama'; rama.alt = '';
  var sem = el('div', 'sm-semilla'), giro = el('div', 'sm-giro'); sem.appendChild(giro);
  var imgs = {};
  Object.keys(POSES).forEach(function (k) { var im = new Image(); if (k === 'colgada') im.src = BASE + POSES[k].src; im.alt = ''; im.style.setProperty('--k', POSES[k].k); giro.appendChild(im); imgs[k] = im; });
  var viento = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); viento.setAttribute('viewBox', '0 0 70 40'); viento.setAttribute('class', 'sm-viento');
  viento.innerHTML = '<path d="M2 12 Q22 4 40 12 T68 10"/><path d="M8 28 Q28 20 46 28 T70 26"/>';
  var boc = el('div', 'sm-bocadillo');
  [rama, sem, viento].forEach(function (n) { n.setAttribute('aria-hidden', 'true'); });
  capa.append(rama, viento, sem, boc);
  document.body.appendChild(capa);

  // Tierra dentro de la guía, antes del recuadro de WhatsApp.
  var tierra = el('div', 'sm-tierra'); tierra.setAttribute('aria-hidden', 'true');
  var espana = new Image(); espana.alt = '';
  var cerrar = el('button', 'sm-cerrar'); cerrar.type = 'button'; cerrar.textContent = '×'; cerrar.setAttribute('aria-label', 'Ocultar la semilla'); cerrar.removeAttribute('aria-hidden');
  var fuera = false;
  cerrar.onclick = function () { fuera = true; try { localStorage.setItem('semillaOculta', '1'); } catch (e) {} capa.remove(); tierra.remove(); guia.style.removeProperty('--hueco'); };
  tierra.append(espana); caja.parentNode.insertBefore(tierra, caja);
  capa.appendChild(cerrar);

  var guia = document.querySelector('article.guia') || caja.parentNode;
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function suave(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function tramo(v, a, b) { return clamp((v - a) / (b - a), 0, 1); }

  var pose = '', textoActual = null, ticking = false, parada = 0, W = 80, H = 107, EW = 176, EH = 99;
  function medidas() {
    var vw = document.documentElement.clientWidth;
    W = vw >= 1100 ? 130 : clamp(vw * .2, 74, 100); H = W * 4 / 3;
    EW = Math.min(W * 2.3, tierra.clientWidth || vw); EH = EW * 361 / 640;
    espana.style.width = EW + 'px';
    guia.style.setProperty('--hueco', vw < 1100 ? '96px' : '26px');   // hueco para la rama: no tapa ni el título ni la fecha
    tierra.style.height = (EH + H * POSES.arbol.k * .9) + 'px';
  }
  function ponPose(k) { if (k === pose) return; pose = k; Object.keys(imgs).forEach(function (n) { imgs[n].classList.toggle('on', n === k); }); }
  function decir(html, enlace) {
    if (html === textoActual) return; textoActual = html;
    boc.classList.remove('on');
    if (!html) return;
    setTimeout(function () { if (textoActual !== html) return; boc.innerHTML = html; boc.classList.toggle('con-enlace', !!enlace); boc.classList.add('on'); }, 160);
  }

  function update() {
    ticking = false; if (fuera) return;
    sem.classList.remove('sm-aparta'); clearTimeout(parada);
    var vw = document.documentElement.clientWidth, vh = innerHeight;
    var cab = (document.querySelector('.cab') || {}).offsetHeight || 64;
    var tr = tierra.getBoundingClientRect();
    var r = tr.top / vh;                                  // dónde está la tierra en la pantalla (1 = entrando por abajo)
    var tierraY = tr.top + scrollY;
    var vuelo = clamp(scrollY / Math.max(1, tierraY - vh), 0, 1); // avance del vuelo hasta que aparece la tierra

    // Rama: arriba a la derecha, bajo la cabecera; se va con la página.
    var rw = W * 2.4, rh = rw * 479 / 640, rx = vw - rw + rw * .05, ry = cab + 4 - scrollY;
    rama.style.width = rw + 'px'; rama.style.transform = 'translate3d(' + rx + 'px,' + ry + 'px,0)';

    // Punto de aterrizaje: sobre la hierba del trozo de España (se mueve con la página).
    var landX = tr.left + tr.width / 2 - EW * .08, landY = tr.bottom - EH * .58;

    var x, y, rot = 0, clase = '', soltar = 30;
    if (scrollY < soltar) {
      ponPose('colgada'); clase = 'sm-colgando';
      x = rx + rw * .55 - W / 2; y = ry + rh * .42 - H * .14;
      decir(scrollY < 5 ? '¡Hola! Baja y acompáñame.' : null);
    } else if (r > .8) {
      ponPose('viento');
      var t = clamp(vuelo, 0, 1);
      var fx = lerp(vw - W - 12, vw * .5 - W / 2, suave(t)) + Math.sin(t * Math.PI * 9) * vw * .16;
      var margen = (vw - Math.min(768, vw)) / 2;
      if (margen > W + 24) fx = vw - margen / 2 - W / 2 + Math.sin(t * Math.PI * 9) * (margen - W - 16) / 2;
      var fy = lerp(cab + 10, vh * .46, suave(tramo(t, 0, .12))) + Math.sin(t * Math.PI * 13) * 12;
      var m = suave(tramo(1 - r, 0, .2));           // al entrar la tierra, baja hacia ella
      x = lerp(clamp(fx, 6, vw - W - 6), landX - W / 2, m);
      y = lerp(fy, landY - H * .84, m);
      rot = reduce ? 0 : Math.sin(t * Math.PI * 9 + .6) * 12 * (1 - m);
      viento.classList.toggle('on', !reduce && m < .4);
      viento.style.transform = 'translate3d(' + (x + (Math.cos(t * Math.PI * 9) > 0 ? -58 : W - 12)) + 'px,' + (y + H * .28) + 'px,0)';
      decir(t < .05 ? '¡Allá voy!' : (t > .45 && t < .55 ? '¿Dónde aterrizaré?' : (m > .6 ? '¡España!' : null)));
    } else {
      viento.classList.remove('on'); clase = 'sm-quieta';
      var k = r > .62 ? 'trabaja' : r > .46 ? 'raices' : r > .32 ? 'brote' : 'arbol';
      ponPose(k);
      x = landX - W / 2; y = landY - H * POSES[k].suelo;
      var frases = { trabaja: 'Toca trabajar y preparar los papeles.', raices: 'Aquí me quedo. ¡Mira mis raíces!', brote: 'Poco a poco…', arbol: '¿Echamos raíces? <a data-wa="semilla" href="' + WA + '" target="_blank" rel="noopener">Escríbenos</a>' };
      decir(frases[k], k === 'arbol');
    }
    if (pose !== 'viento') viento.classList.remove('on');
    sem.className = 'sm-semilla ' + clase;
    sem.style.width = W + 'px'; sem.style.height = H + 'px';
    sem.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) rotate(' + rot + 'deg)';
    if (pose === 'viento' && r > 1 && vw < 1100) parada = setTimeout(function () { if (fuera || pose !== 'viento') return; decir(null); viento.classList.remove('on'); sem.classList.add('sm-aparta'); sem.style.transform = 'translate3d(' + (vw - W * .32) + 'px,' + y + 'px,0) rotate(-8deg)'; }, 450);
    // Bocadillo encima de la cabeza, sin salirse de la pantalla.
    var bw = Math.min(200, vw * .52), kk = POSES[pose].k;
    var cabeza = y + H * POSES[pose].k * 0 + H * (1 - kk) * .88 + H * .06;
    var bx = clamp(x + W * .55, 8, vw - bw - 8), by = cabeza - 40;
    if (pose === 'colgada') { if (vw < 1100) { bx = 20; by = cab + 60 - scrollY; } else { bx = clamp(x - bw + W * .2, 8, vw - bw - 8); by = y + H * .85; } }
    boc.style.maxWidth = bw + 'px';
    boc.style.transform = 'translate3d(' + bx + 'px,' + by + 'px,0)' + (boc.classList.contains('on') ? '' : ' scale(.96)');
    // En el móvil la × no tapa la lectura: sale al empezar y al aterrizar.
    cerrar.classList.toggle('on', scrollY > 30 && (vw >= 1100 || scrollY < vh * .6 || r < 1));
  }
  function pide() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  medidas();
  addEventListener('scroll', pide, { passive: true });
  addEventListener('resize', function () { medidas(); pide(); });
  function resto() { Object.keys(POSES).forEach(function (k) { if (!imgs[k].src) imgs[k].src = BASE + POSES[k].src; }); espana.src = BASE + 'espana.webp'; medidas(); pide(); }
  if (document.readyState === 'complete') resto(); else addEventListener('load', resto);
  update();
})();
