/* Pulido de interfaz · AS Estudio Digital
   - Hace aparecer las secciones con suavidad al bajar.
   - Escalona los elementos que van en fila (tarjetas, invitaciones, pasos).
   - Le pone sombra al menú cuando bajas. */
(() => {
  const root = document.documentElement;
  const SEL = [
    '.head', '.subport', '.cat-head .wrap > *', '.cta .wrap > *',
    '.card', '.reel', '.appshow', '.step', '.precio', '.faq details',
    '.vermas', '.feature .wrap > *', '.yo > *', '.contact .wrap > *',
    '.band > .wrap > h2', '.nota'
  ].join(',');

  const nav = document.querySelector('nav');
  if (nav) {
    const tick = () => nav.classList.toggle('bajo', scrollY > 8);
    addEventListener('scroll', tick, { passive: true });
    tick();
  }

  const mostrarTodo = () => document.querySelectorAll('.rv').forEach((e) => e.classList.add('in'));
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!('IntersectionObserver' in window) || quieto) { root.classList.remove('js'); return; }

  const io = new IntersectionObserver((entradas) => {
    for (const e of entradas) {
      if (!e.isIntersecting) continue;
      e.target.classList.add('in');
      io.unobserve(e.target);
    }
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

  const preparar = (scope) => {
    scope.querySelectorAll(SEL).forEach((el) => {
      if (el.classList.contains('rv') || el.closest('.hero')) return;
      // en carruseles que se deslizan de lado (invitaciones en celular) no se anima:
      // las que están fuera de la pantalla nunca "entrarían" al bajar
      const p = el.parentElement;
      if (p.scrollWidth > p.clientWidth + 2 && getComputedStyle(p).overflowX !== 'visible') return;
      // escalonar hermanos del mismo grupo (máx. 4 pasos para no hacer esperar)
      const hermanos = [...el.parentElement.children].filter((h) => h.matches(SEL));
      const i = Math.min(hermanos.indexOf(el), 4);
      el.style.setProperty('--d', (i * 70) + 'ms');
      el.classList.add('rv');
      io.observe(el);
    });
  };

  preparar(document);
  // las invitaciones se cargan después (y al filtrar se vuelven a pintar)
  new MutationObserver((cambios) => {
    for (const c of cambios) for (const n of c.addedNodes) if (n.nodeType === 1) preparar(n.parentElement || n);
  }).observe(document.body, { childList: true, subtree: true });

  // red de seguridad: nada se queda escondido
  setTimeout(() => { if (document.hidden) mostrarTodo(); }, 2500);
  addEventListener('beforeprint', mostrarTodo);

})();
