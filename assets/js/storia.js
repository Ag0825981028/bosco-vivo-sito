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
  const bar = document.querySelector('.st-toc__in');
  if (toc.length && bar) {
    const secs = toc.map(a => document.getElementById(a.hash.slice(1))).filter(Boolean);
    let cur = null, lockUntil = 0;
    const setOn = a => {
      if (a === cur) return;
      toc.forEach(x => { x.classList.remove('is-on'); x.removeAttribute('aria-current'); });
      cur = a;
      if (!a) return;
      a.classList.add('is-on'); a.setAttribute('aria-current', 'true');
      // scorre solo il menu, in orizzontale, senza muovere la pagina
      const left = a.offsetLeft - (bar.clientWidth - a.offsetWidth) / 2;
      bar.scrollTo({ left: Math.max(0, left), behavior: 'smooth' });
    };
    const update = () => {
      if (Date.now() < lockUntil) return;
      const line = document.querySelector('.st-toc').getBoundingClientRect().bottom + window.innerHeight * 0.25;
      let found = null;
      secs.forEach(sec => { if (sec.getBoundingClientRect().top <= line) found = sec; });
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) found = secs[secs.length - 1];
      setOn(found ? toc[secs.indexOf(found)] : null);
    };
    toc.forEach(a => a.addEventListener('click', () => { lockUntil = 0; setOn(a); lockUntil = Date.now() + 900; setTimeout(update, 950); }));
    let tick = false;
    window.addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(() => { tick = false; update(); }); } }, { passive: true });
    window.addEventListener('resize', update);
    update();
  }
})();
