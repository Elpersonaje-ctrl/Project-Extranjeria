/* Clics en los botones de WhatsApp → GoatCounter (2026-12-21).
   Sin cookies ni datos personales: solo se cuenta «alguien tocó este botón».
   Cada clic se apunta en GoatCounter como un evento con este nombre:
       wa-<número>-<página>-<botón>     p. ej.  wa-665-guia-arraigo-social-final
   - número: 665 (app) o 749 (asistente)
   - página: portada, guias, guia-<tema>, tiktok, privacidad, aviso-legal
   - botón:  menu, inicio, cita, como-funciona, pie, flotante, final, chat-cita, urgente, perfil
   Escucha en toda la página (también los botones que aparecen después, como el del chat),
   así que no hay que marcar cada botón a mano. Lista completa: REGISTRO_WEB_SEO.md. */
(function () {
    function pagina() {
        var p = location.pathname.replace(/\/index\.html$/, '/').replace(/\.html$/, '');
        if (p === '/' || p === '') return 'portada';
        if (p === '/guias/' || p === '/guias') return 'guias';
        if (p.indexOf('/guias/') === 0) {
            return 'guia-' + p.slice(7).replace(/-guia-2026$|-2026$|-requisitos-2026$/, '');
        }
        if (p.indexOf('/tiktok') === 0) return 'tiktok';
        if (p.indexOf('/politica-privacidad') === 0) return 'privacidad';
        if (p.indexOf('/aviso-legal') === 0) return 'aviso-legal';
        return p.replace(/^\/|\/$/g, '').replace(/\//g, '-') || 'otra';
    }

    function boton(a) {
        if (a.dataset.wa) return a.dataset.wa;                 // si un botón lleva data-wa="...", manda eso
        if (a.closest('.cab-panel')) return 'menu';
        if (a.classList.contains('wa-flota')) return 'flotante';
        if (a.classList.contains('btn-wa-guia')) return 'final';
        if (a.closest('.urgente-web')) return 'urgente';
        if (a.closest('.fin-botones')) return 'chat-cita';
        if (a.classList.contains('btn-cita')) return 'cita';
        if (a.closest('footer')) return 'pie';
        if (a.closest('.enlaces')) return 'perfil';
        var s = a.closest('section[id]');
        return s ? s.id : 'otro';
    }

    function numero(href) {
        var m = href.match(/wa\.me\/(\d+)/);
        if (!m) return 'otro';
        if (m[1].indexOf('34665') === 0) return '665';
        if (m[1].indexOf('34749') === 0) return '749';
        return m[1].slice(-3);
    }

    function contar(a) {
        var nombre = 'wa-' + numero(a.href) + '-' + pagina() + '-' + boton(a);
        var enviar = function () {
            if (window.goatcounter && window.goatcounter.count) {
                window.goatcounter.count({ path: nombre, title: 'Clic en WhatsApp', event: true });
                return true;
            }
            return false;
        };
        // Si el contador aún no ha cargado (clic muy rápido), se reintenta un momento después.
        if (!enviar()) setTimeout(enviar, 800);
    }

    function alPulsar(e) {
        var a = e.target && e.target.closest && e.target.closest('a[href*="wa.me/"]');
        if (a) contar(a);
    }
    document.addEventListener('click', alPulsar, true);
    document.addEventListener('auxclick', function (e) { if (e.button === 1) alPulsar(e); }, true);
})();
