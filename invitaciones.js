// Plantillas de invitaciones: se leen de invitaciones.json (la más nueva va primero).
// Para agregar una plantilla nueva solo se agrega un objeto al inicio de ese archivo.
window.ASInv = (() => {
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const cargar = () => fetch('invitaciones.json', { cache: 'no-cache' }).then((r) => r.json());
  const tarjeta = (inv, boton) => `
      <figure class="reel${inv.real ? ' es-real' : ''}" style="margin:0" data-cat="${esc((inv.categorias || []).join('|'))}">
        <div class="device">
          ${inv.real ? '<span class="real"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7"/></svg>Trabajo real</span>' : ''}
          <video src="${esc(inv.video)}" poster="${esc(inv.poster)}" muted loop playsinline preload="metadata" aria-label="Invitación digital: ${esc(inv.titulo)} ${esc(inv.estilo)}"></video>
          <button class="snd" type="button" aria-label="Activar sonido"></button>
        </div>
        <h3>${esc(inv.titulo)} · <span class="serif">${esc(inv.estilo)}</span></h3>
        <p>${esc(inv.descripcion)}</p>
        ${boton ? `<a class="btn ghost wa-inv" data-plantilla="${esc(inv.titulo + ' · ' + inv.estilo)}" href="#">Quiero esta invitación</a>` : ''}
      </figure>`;
  // Reproduce solo los videos visibles y maneja el botón de sonido.
  const ON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>';
  const OFF = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M17 9l5 6M22 9l-5 6"/></svg>';
  let io = null;
  const todos = [];
  function activar(vids) {
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!io && 'IntersectionObserver' in window && !calm) {
      io = new IntersectionObserver((es) => {
        for (const e of es) e.isIntersecting ? e.target.play().catch(() => {}) : e.target.pause();
      }, { threshold: .5 });
    }
    for (const v of vids) {
      if (v.dataset.listo) continue;
      v.dataset.listo = '1'; todos.push(v);
      const b = v.nextElementSibling;
      if (b) {
        b.innerHTML = OFF;
        b.addEventListener('click', () => {
          const unmute = v.muted;
          for (const o of todos) { o.muted = true; const ob = o.nextElementSibling; if (ob) { ob.innerHTML = OFF; ob.setAttribute('aria-label', 'Activar sonido'); } }
          if (unmute) { v.muted = false; b.innerHTML = ON; b.setAttribute('aria-label', 'Silenciar'); v.play().catch(() => {}); }
        });
      }
      if (io) io.observe(v); else v.controls = true;
    }
  }
  return { esc, cargar, tarjeta, activar };
})();
