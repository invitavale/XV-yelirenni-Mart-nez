/* XV Yelirenni — carrusel de fotos/videos y video debajo de la portada */
(function () {
    'use strict';
    function carrusel() {
        var t = document.getElementById('yTrack'), dots = document.getElementById('yDots');
        if (!t || !dots) return;
        var s = Array.prototype.slice.call(t.children), cur = -1, visible = false, pausa = 0;
        var quieto = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        function ir(i) { t.scrollTo({ left: s[i].offsetLeft - (t.clientWidth - s[i].offsetWidth) / 2, behavior: quieto ? 'auto' : 'smooth' }); }
        s.forEach(function (_, i) {
            var b = document.createElement('button');
            b.type = 'button'; b.setAttribute('aria-label', 'Ver ' + (i + 1) + ' de ' + s.length);
            b.addEventListener('click', function () { pausa = Date.now() + 8000; ir(i); });
            dots.appendChild(b);
        });
        function videos() {
            s.forEach(function (f, i) {
                var v = f.querySelector('video'); if (!v) return;
                v.muted = true;
                if (visible && i === cur) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause();
            });
        }
        function marcar() {
            var c = t.scrollLeft + t.clientWidth / 2, best = 0, d = 1e9;
            s.forEach(function (f, i) { var x = Math.abs(f.offsetLeft + f.offsetWidth / 2 - c); if (x < d) { d = x; best = i; } });
            if (best === cur) return;
            cur = best;
            s.forEach(function (f, i) { f.classList.toggle('on', i === cur); dots.children[i].classList.toggle('on', i === cur); });
            videos();
        }
        t.addEventListener('scroll', marcar, { passive: true });
        ['touchstart', 'pointerdown', 'wheel'].forEach(function (e) { t.addEventListener(e, function () { pausa = Date.now() + 8000; }, { passive: true }); });
        new IntersectionObserver(function (e) { visible = e[0].isIntersecting; videos(); }, { threshold: .3 }).observe(t);
        marcar();
        var espera = 0;
        setInterval(function () {
            if (!visible || quieto || Date.now() < pausa) return;
            espera++;
            var esVideo = s[cur].querySelector('video');
            if (espera < (esVideo ? 5 : 3)) return;
            espera = 0; ir((cur + 1) % s.length);
        }, 1000);
    }
    function videoPortada() {
        var v = document.getElementById('yVideo'); if (!v) return;
        v.muted = true;
        new IntersectionObserver(function (e) {
            if (e[0].isIntersecting) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause();
        }, { threshold: .15 }).observe(v);
    }
    function regalos() {
        var b = document.getElementById('yRegaloBtn'), c = document.getElementById('yBanco');
        if (!b || !c) return;
        b.addEventListener('click', function () {
            c.hidden = !c.hidden;
            b.setAttribute('aria-expanded', String(!c.hidden));
            b.textContent = c.hidden ? 'Ver datos bancarios' : 'Ocultar datos';
        });
        function respaldo(txt) {
            var a = document.createElement('textarea'); a.value = txt; a.style.position = 'fixed'; a.style.opacity = '0';
            document.body.appendChild(a); a.select();
            var ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
            a.remove(); return ok;
        }
        c.querySelectorAll('[data-copiar]').forEach(function (k) {
            var s = k.querySelector('span');
            function fin(ok) {
                s.textContent = ok ? 'Copiado' : 'No se copió'; k.classList.toggle('ok', ok);
                setTimeout(function () { s.textContent = 'Copiar'; k.classList.remove('ok'); }, 2000);
            }
            k.addEventListener('click', function () {
                var t = k.dataset.copiar;
                if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(t).then(function () { fin(true); }, function () { fin(respaldo(t)); });
                else fin(respaldo(t));
            });
        });
    }
    function init() { carrusel(); videoPortada(); regalos(); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
