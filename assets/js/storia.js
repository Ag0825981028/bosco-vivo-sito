// Pagina storia: galleria a schermo intero e capitolo attivo nell'indice
(() => {
  const links = [...document.querySelectorAll('a.st-zoom')];
  const lb = document.getElementById('lb');
  if (lb && links.length) {
    const img = lb.querySelector('img');
    const cap = lb.querySelector('figcaption');
    let i = 0, last = null;
    const show = n => {
      i = (n + links.length) % links.length;
      const a = links[i];
      const t = a.querySelector('img');
      img.src = a.href;
      img.alt = t ? t.alt : '';
      const fc = a.closest('figure') && a.closest('figure').querySelector('figcaption');
      cap.textContent = (fc ? fc.textContent : (t ? t.alt : '')) + (a.dataset.credit === 'none' ? '' : ' · Biblioteca comunale «A. Manzoni»');
    };
    const open = n => { last = document.activeElement; show(n); lb.hidden = false; document.body.style.overflow = 'hidden'; lb.querySelector('.st-lb__x').focus(); };
    const close = () => { lb.hidden = true; document.body.style.overflow = ''; img.removeAttribute('src'); if (last) last.focus(); };
    links.forEach((a, n) => a.addEventListener('click', e => { e.preventDefault(); open(n); }));
    lb.querySelector('.st-lb__x').addEventListener('click', close);
    lb.querySelector('.st-lb__prev').addEventListener('click', () => show(i - 1));
    lb.querySelector('.st-lb__next').addEventListener('click', () => show(i + 1));
    lb.addEventListener('click', e => { if (e.target === lb) close(); });
    document.addEventListener('keydown', e => {
      if (lb.hidden) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') show(i - 1);
      else if (e.key === 'ArrowRight') show(i + 1);
    });
    let x0 = null;
    lb.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', e => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 50) show(i + (dx < 0 ? 1 : -1));
      x0 = null;
    });
  }

  const toc = [...document.querySelectorAll('.st-toc a')];
  if ('IntersectionObserver' in window && toc.length) {
    const byId = Object.fromEntries(toc.map(a => [a.hash.slice(1), a]));
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        toc.forEach(a => a.classList.remove('is-on'));
        const a = byId[en.target.id];
        if (a) { a.classList.add('is-on'); a.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }); }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(byId).forEach(id => { const s = document.getElementById(id); if (s) io.observe(s); });
  }
})();
