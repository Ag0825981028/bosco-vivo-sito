/* Regola del sito: nessun link apre un file da solo.
   Le immagini si ingrandiscono qui, dentro la pagina, con logo, didascalia e pulsante per scaricarle.
   (La pagina Storia ha già il suo visore: se un altro script ha gestito il clic, qui non facciamo nulla.) */
(function () {
  const IMG = /\.(jpe?g|png|webp|gif|avif)(\?.*)?$/i;
  let box, img, cap, dl, last;
  function build() {
    box = document.createElement('div');
    box.className = 'zv'; box.hidden = true;
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Immagine ingrandita');
    box.innerHTML =
      '<div class="zv__bar"><span class="zv__brand"><img src="assets/img/logo-96.webp" alt="" width="32" height="32"> Bosco Vivo</span>' +
      '<span class="zv__act"><a class="zv__dl" download>Scarica</a><button type="button" class="zv__x" aria-label="Chiudi">✕</button></span></div>' +
      '<figure class="zv__fig"><img class="zv__img" alt=""><figcaption class="zv__cap"></figcaption></figure>';
    document.body.appendChild(box);
    img = box.querySelector('.zv__img'); cap = box.querySelector('.zv__cap'); dl = box.querySelector('.zv__dl');
    box.querySelector('.zv__x').addEventListener('click', close);
    box.addEventListener('click', e => { if (e.target === box || e.target.classList.contains('zv__fig')) close(); });
    document.addEventListener('keydown', e => { if (!box.hidden && e.key === 'Escape') close(); });
  }
  function open(a) {
    if (!box) build();
    last = a;
    const inner = a.querySelector('img');
    const fig = a.closest('figure');
    const text = (fig && fig.querySelector('figcaption') && fig.querySelector('figcaption').textContent.trim()) || (inner && inner.alt) || a.title || '';
    img.src = a.href; img.alt = (inner && inner.alt) || text;
    cap.textContent = text; cap.hidden = !text;
    dl.href = a.href;
    box.hidden = false; document.documentElement.classList.add('zv-open');
    box.querySelector('.zv__x').focus();
  }
  function close() {
    box.hidden = true; img.removeAttribute('src'); document.documentElement.classList.remove('zv-open');
    if (last) last.focus();
  }
  document.addEventListener('click', e => {
    if (e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const a = e.target.closest('a[href]'); if (!a || a.hasAttribute('download')) return;
    let u; try { u = new URL(a.href, location.href); } catch { return; }
    if (u.origin !== location.origin || !IMG.test(u.pathname)) return;
    e.preventDefault(); open(a);
  });
})();
