// Accessibilità: lettura ad alta voce della pagina e dimensione del testo.
// Barra fissa su ogni pagina; in home anche i pulsanti grandi nel riquadro iniziale.
(() => {
  const KEY = 'bv-fs';
  const SIZES = [100, 115, 130, 150, 175];
  const root = document.documentElement;
  const synth = 'speechSynthesis' in window ? window.speechSynthesis : null;

  /* ---------- Dimensione del testo ---------- */
  let size = 100;
  try { size = parseInt(localStorage.getItem(KEY), 10) || 100; } catch (e) {}
  if (!SIZES.includes(size)) size = 100;
  const applySize = (announce) => {
    root.style.fontSize = size === 100 ? '' : size + '%';
    try { size === 100 ? localStorage.removeItem(KEY) : localStorage.setItem(KEY, size); } catch (e) {}
    document.querySelectorAll('[data-a11y="smaller"]').forEach(b => { b.disabled = size === SIZES[0]; });
    document.querySelectorAll('[data-a11y="bigger"]').forEach(b => { b.disabled = size === SIZES[SIZES.length - 1]; });
    document.querySelectorAll('[data-a11y-size]').forEach(el => { el.textContent = size + '%'; });
    if (announce) say('Testo al ' + size + ' per cento');
  };
  const step = d => {
    const i = SIZES.indexOf(size) + d;
    if (i < 0 || i >= SIZES.length) return;
    size = SIZES[i];
    applySize(true);
  };

  /* ---------- Annunci per lettori di schermo ---------- */
  const live = document.createElement('div');
  live.className = 'a11y-sr';
  live.setAttribute('aria-live', 'polite');
  const say = t => { live.textContent = ''; setTimeout(() => { live.textContent = t; }, 50); };

  /* ---------- Lettura ad alta voce ---------- */
  const SEL = 'h1,h2,h3,h4,p,li,figcaption,blockquote,dt,dd,summary,.timeline__when';
  let queue = [], idx = 0, state = 'stop', voice = null, current = null, heroInView = false;

  const pickVoice = () => {
    if (!synth) return;
    const vs = synth.getVoices();
    voice = vs.find(v => /^it(-|_)IT/i.test(v.lang) && /google|natural|online/i.test(v.name))
      || vs.find(v => /^it(-|_)IT/i.test(v.lang))
      || vs.find(v => /^it/i.test(v.lang)) || null;
  };
  if (synth) { pickVoice(); synth.addEventListener && synth.addEventListener('voiceschanged', pickVoice); }

  const visible = el => {
    if (el.closest('[hidden],[aria-hidden="true"],.a11y-bar,.a11y-hero,nav,.st-toc,script,style,.skip,.nav,.act-modal,.st-lb,footer')) return false;
    const r = el.getClientRects();
    if (!r.length) return false;
    const cs = getComputedStyle(el);
    return cs.visibility !== 'hidden' && cs.display !== 'none';
  };
  const collect = () => {
    const scope = document.body;
    const els = [...scope.querySelectorAll(SEL)].filter(visible);
    // evita doppioni: un elemento contenuto in un altro già in lista (p dentro li, ecc.)
    return els.filter(el => !els.some(o => o !== el && o.contains(el)))
      .map(el => { const c = el.cloneNode(true); c.querySelectorAll('br').forEach(b => b.replaceWith(' ')); c.querySelectorAll('[aria-hidden="true"],svg').forEach(x => x.remove()); return { el, text: perVoce((c.textContent || '').replace(/\s+/g, ' ').trim()) }; })
      .filter(x => x.text.length > 1);
  };
  // Numeri di telefono, partite IVA e codici si leggono cifra per cifra, a gruppi
  // («3 3 3, 1 2 3, 4 5 6 7»), non come cifre intere («tre miliardi…»). Importi, date e orari restano come sono.
  const cifre = s => s.split('').join(' ');
  const aGruppi = d => d.length <= 4 ? [d] : [d.slice(0, 3), ...aGruppi(d.slice(3))]; // 1234567 → 123 4567
  const perVoce = t => t.replace(/(?<![\w.,\/+-])(\+\s?\d{1,3}\s?|00\d{2}\s)?(\(?\d+\)?(?:[ .\/-]\d+)*)(?![\w]|[.,]\d)/g, (tutto, pre, num) => {
    const d = num.replace(/\D/g, '');
    const telefono = (pre && d.length >= 6 && d.length <= 13)
      || (/^[03]/.test(d) && d.length >= 8 && d.length <= 11
        && !/^\d{1,2}[.\/-]\d{1,2}[.\/-]\d{2,4}$/.test(num) && !/^\d{1,3}(\.\d{3})+$/.test(num) && !/^\d{1,2}\.\d{2}-\d{1,2}\.\d{2}$/.test(num));
    if (!telefono && !/^\d{9,}$/.test(num)) return tutto;
    const parti = /[ .\/-]/.test(num) ? num.split(/[^\d]+/).filter(Boolean).flatMap(aGruppi) : aGruppi(d);
    return (pre ? 'più ' + cifre(pre.replace(/\D/g, '').replace(/^00/, '')) + ', ' : '') + parti.map(cifre).join(', ');
  });
  // Chrome interrompe le frasi molto lunghe: le dividiamo
  const chunks = t => {
    const out = [];
    t.split(/(?<=[.!?;:»])\s+/).forEach(s => {
      while (s.length > 220) { const k = s.lastIndexOf(' ', 220) > 80 ? s.lastIndexOf(' ', 220) : 220; out.push(s.slice(0, k)); s = s.slice(k).trim(); }
      if (s) out.push(s);
    });
    return out;
  };

  const mark = el => {
    if (current) current.classList.remove('a11y-reading');
    current = el;
    if (el) {
      el.classList.add('a11y-reading');
      const r = el.getBoundingClientRect();
      if (r.top < 90 || r.bottom > innerHeight - 90) el.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
  };

  const speakItem = () => {
    if (state !== 'play') return;
    if (idx >= queue.length) { stop(); say('Lettura terminata'); return; }
    const item = queue[idx];
    mark(item.el);
    const parts = chunks(item.text);
    let p = 0;
    const next = () => {
      if (state !== 'play') return;
      if (p >= parts.length) { idx++; speakItem(); return; }
      const u = new SpeechSynthesisUtterance(parts[p++]);
      u.lang = 'it-IT';
      if (voice) u.voice = voice;
      u.rate = 0.95;
      u.onend = next;
      u.onerror = e => { if (e.error !== 'interrupted' && e.error !== 'canceled') { idx++; speakItem(); } };
      synth.speak(u);
    };
    next();
  };

  const firstInView = () => {
    const i = queue.findIndex(x => x.el.getBoundingClientRect().bottom > 80);
    return i < 0 ? 0 : i;
  };
  const play = () => {
    if (!synth) return;
    if (state === 'pause') { state = 'play'; synth.resume(); render(); return; }
    synth.cancel();
    queue = collect();
    idx = scrollY < 200 ? 0 : firstInView();
    state = 'play';
    render();
    speakItem();
  };
  const pause = () => { if (state !== 'play') return; state = 'pause'; synth.pause(); render(); };
  const stop = () => { state = 'stop'; if (synth) synth.cancel(); mark(null); render(); };
  const skip = d => {
    if (state === 'stop') return;
    synth.cancel();
    idx = Math.max(0, Math.min(queue.length - 1, idx + d));
    state = 'play';
    render();
    setTimeout(speakItem, 60);
  };

  // clic su un paragrafo durante la lettura: riparte da lì
  document.addEventListener('click', e => {
    if (state === 'stop') return;
    const el = e.target.closest(SEL);
    if (!el || e.target.closest('a,button,.a11y-bar')) return;
    const i = queue.findIndex(x => x.el === el || x.el.contains(el) || el.contains(x.el));
    if (i >= 0) { synth.cancel(); idx = i; state = 'play'; render(); setTimeout(speakItem, 60); }
  });
  addEventListener('pagehide', () => synth && synth.cancel());

  /* ---------- Interfaccia ---------- */
  const ICON = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10v4h4l5 4V6L7 10H3Zm13.5 2a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4ZM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6Z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>',
    stop: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6h12v12H6z"/></svg>',
    prev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6h2v12H6zm3.5 6 8.5 6V6z"/></svg>',
    next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16 6h2v12h-2zM6 18l8.5-6L6 6z"/></svg>'
  };

  const bar = document.createElement('div');
  bar.className = 'a11y-bar';
  bar.setAttribute('role', 'region');
  bar.setAttribute('aria-label', 'Accessibilità: lettura e dimensione del testo');
  bar.innerHTML =
    (synth ? '<button type="button" class="a11y-btn a11y-read" data-a11y="read"></button>' +
      '<button type="button" class="a11y-btn a11y-ico" data-a11y="prev" aria-label="Paragrafo precedente" hidden>' + ICON.prev + '</button>' +
      '<button type="button" class="a11y-btn a11y-ico" data-a11y="next" aria-label="Paragrafo successivo" hidden>' + ICON.next + '</button>' +
      '<button type="button" class="a11y-btn a11y-ico" data-a11y="stop" aria-label="Ferma la lettura" hidden>' + ICON.stop + '</button>' +
      '<span class="a11y-sep" aria-hidden="true"></span>' : '') +
    '<button type="button" class="a11y-btn a11y-a" data-a11y="smaller" aria-label="Riduci il testo">A−</button>' +
    '<span class="a11y-size" data-a11y-size aria-hidden="true">100%</span>' +
    '<button type="button" class="a11y-btn a11y-a a11y-a--big" data-a11y="bigger" aria-label="Ingrandisci il testo">A+</button>' +
    (window.BV_ASSISTENTE ? '<span class="a11y-sep" aria-hidden="true"></span><button type="button" class="a11y-btn a11y-ask" data-a11y="ask" aria-haspopup="dialog"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3C6.5 3 2 6.6 2 11c0 2.4 1.3 4.5 3.4 6L4.5 21l4.3-2.3c1 .2 2.1.3 3.2.3 5.5 0 10-3.6 10-8s-4.5-8-10-8Zm-1 12v-2h2v2h-2Zm2.1-4.3-.6.5c-.4.3-.5.6-.5 1.1h-2c0-1 .3-1.7 1-2.2l.8-.6c.3-.2.4-.5.4-.8 0-.6-.5-1-1.2-1-.7 0-1.2.4-1.3 1.1l-2-.2C7.9 7.1 9.6 6 11.4 6 13.4 6 15 7.1 15 9c0 .7-.3 1.3-.9 1.7Z"/></svg><span>Assistente</span></button>' : '');

  const render = () => {
    document.querySelectorAll('[data-a11y="read"]').forEach(b => {
      const big = b.classList.contains('a11y-hero__read');
      const label = state === 'play' ? 'Pausa' : state === 'pause' ? 'Riprendi' : (big ? 'Leggi la pagina ad alta voce' : 'Leggi la pagina');
      b.innerHTML = (state === 'play' ? ICON.pause : ICON.play) + '<span>' + label + '</span>';
      b.setAttribute('aria-pressed', state === 'play' ? 'true' : 'false');
    });
    ['prev', 'next', 'stop'].forEach(k => document.querySelectorAll('[data-a11y="' + k + '"]').forEach(b => { b.hidden = state === 'stop'; }));
    bar.classList.toggle('is-reading', state !== 'stop');
    bar.classList.toggle('is-away', heroInView && state === 'stop');
  };

  const wire = scope => scope.querySelectorAll('[data-a11y]').forEach(b => {
    const k = b.dataset.a11y;
    b.addEventListener('click', e => {
      e.stopPropagation();
      if (k === 'read') state === 'play' ? pause() : play();
      else if (k === 'stop') stop();
      else if (k === 'prev') skip(-1);
      else if (k === 'next') skip(1);
      else if (k === 'bigger') step(1);
      else if (k === 'smaller') step(-1);
      else if (k === 'ask') window.BV_ASSISTENTE.open(b);
    });
  });

  const init = () => {
    const skipLink = document.querySelector('.skip');
    skipLink ? skipLink.after(bar) : document.body.prepend(bar);
    document.body.appendChild(live);
    const hero = document.querySelector('.a11y-hero');
    if (hero && !synth) hero.querySelectorAll('[data-a11y="read"]').forEach(b => b.remove());
    wire(bar);
    if (hero) {
      wire(hero);
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(en => { heroInView = en[0].isIntersecting; render(); }, { threshold: 0.2 }).observe(hero);
      }
    }
    render();
    applySize(false);
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && state !== 'stop' && !document.querySelector('.act-modal:not([hidden]),.st-lb:not([hidden])')) stop();
    });
  };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', init) : init();
})();
