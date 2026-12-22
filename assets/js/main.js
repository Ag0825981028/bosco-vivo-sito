/* Bosco Vivo — interazioni del sito */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Nav: sfondo allo scroll, barra di avanzamento, torna su */
  const nav = $('#nav'), bar = $('#progress'), top = $('#totop');
  const onScroll = () => {
    const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
    nav.classList.toggle('is-scrolled', y > 40);
    bar.style.transform = `scaleX(${h > 0 ? y / h : 0})`;
    top.classList.toggle('is-on', y > innerHeight);
    parallax(y);
  };
  top.addEventListener('click', () => scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }));

  /* Menu mobile */
  const burger = $('#burger'), menu = $('#menu');
  burger.addEventListener('click', () => {
    const open = burger.getAttribute('aria-expanded') !== 'true';
    burger.setAttribute('aria-expanded', open);
    menu.classList.toggle('is-open', open);
  });
  $$('a', menu).forEach(a => a.addEventListener('click', () => {
    burger.setAttribute('aria-expanded', 'false'); menu.classList.remove('is-open');
  }));

  /* Voce di menu attiva */
  const links = $$('.nav__links a[href^="#"]');
  const spy = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(l => l.classList.toggle('is-active', l.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  $$('section[id]').forEach(s => spy.observe(s));

  /* Parallasse colline (scroll + mouse) */
  const layers = $$('[data-depth]');
  let mx = 0, my = 0, sy = 0;
  function parallax(y = sy) {
    sy = y;
    if (reduce || y > innerHeight * 1.2) return;
    layers.forEach(l => {
      const d = +l.dataset.depth;
      l.style.transform = `translate3d(${mx * d * 40}px, ${y * d * 0.6 + my * d * 20}px, 0)`;
    });
  }
  addEventListener('mousemove', e => {
    mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5;
    requestAnimationFrame(() => parallax());
  }, { passive: true });
  addEventListener('scroll', () => requestAnimationFrame(onScroll), { passive: true });
  onScroll();

  /* Comparsa progressiva */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
  }), { threshold: .12 });
  $$('.reveal').forEach((el, i) => {
    el.style.transitionDelay = `${(i % 4) * 80}ms`;
    io.observe(el);
  });

  /* Contatori */
  const fmt = (v, dec) => { const [i, d] = v.toFixed(dec).split('.'); return i.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (d ? ',' + d : ''); };
  const cio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target, end = +el.dataset.count, dec = +(el.dataset.dec || 0), suf = el.dataset.suffix || '';
    cio.unobserve(el);
    if (reduce) { el.textContent = fmt(end, dec) + suf; return; }
    const t0 = performance.now(), dur = 1600;
    const step = t => {
      const p = Math.min((t - t0) / dur, 1), k = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(end * k, dec) + suf;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }), { threshold: .6 });
  $$('[data-count]').forEach(el => cio.observe(el));

  /* Card con inclinazione 3D */
  if (!reduce && matchMedia('(hover:hover) and (pointer:fine)').matches) {
    $$('.tilt').forEach(c => {
      c.addEventListener('mousemove', e => {
        const r = c.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        c.style.transform = `rotateY(${x * 10}deg) rotateX(${-y * 10}deg) translateY(-4px)`;
      });
      c.addEventListener('mouseleave', () => { c.style.transform = ''; });
    });
  }

  /* Filtro eventi */
  const tabs = $$('.tabs [role=tab]');
  tabs.forEach(t => t.addEventListener('click', () => {
    tabs.forEach(x => x.setAttribute('aria-selected', x === t));
    const f = t.dataset.f;
    $$('#eventsList .event').forEach(ev => {
      const show = f === 'tutti' || ev.dataset.cat === f;
      ev.classList.toggle('is-hidden', !show);
      if (show) ev.classList.add('is-in');
    });
  }));

  /* Valori: schede cliccabili */
  const vbtns = $$('.values [role=tab]');
  const showV = b => {
    vbtns.forEach(x => { const on = x === b; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; $('#vp-' + x.dataset.v).hidden = !on; });
  };
  vbtns.forEach((b, i) => {
    b.addEventListener('click', () => showV(b));
    b.addEventListener('keydown', e => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (d) { e.preventDefault(); const n = vbtns[(i + d + vbtns.length) % vbtns.length]; showV(n); n.focus(); }
    });
  });
  if (vbtns.length) showV(vbtns[0]);

  /* Attività: finestra con descrizione dettagliata */
  (function(){
    var cards=[].slice.call(document.querySelectorAll('#attivita .card'));
    var m=document.getElementById('act-modal'); if(!m||!cards.length) return;
    var box=m.querySelector('.act-modal__box'), cur=0, last=null;
    function fill(i){
      cur=(i+cards.length)%cards.length; var c=cards[cur];
      document.getElementById('act-ico').innerHTML=c.querySelector('.card__icon').innerHTML;
      document.getElementById('act-title').textContent=c.querySelector('h3').textContent;
      document.getElementById('act-count').textContent='Attività '+(cur+1)+' di '+cards.length;
      document.getElementById('act-body').innerHTML=c.querySelector('.card__more').innerHTML;
      box.scrollTop=0;
    }
    function open(i){ last=document.activeElement; fill(i); m.hidden=false; document.body.classList.add('modal-open'); box.focus(); }
    function close(){ m.hidden=true; document.body.classList.remove('modal-open'); if(last&&last.focus) last.focus(); }
    cards.forEach(function(c,i){
      c.setAttribute('role','button'); c.setAttribute('tabindex','0'); c.setAttribute('aria-haspopup','dialog');
      c.setAttribute('aria-label',c.querySelector('h3').textContent+': apri la descrizione');
      c.addEventListener('click',function(e){ if(e.target.closest('a')) return; open(i); });
      c.addEventListener('keydown',function(e){ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); open(i); } });
    });
    m.addEventListener('click',function(e){ if(e.target.closest('[data-close]')) close(); });
    document.getElementById('act-prev').addEventListener('click',function(){fill(cur-1);});
    document.getElementById('act-next').addEventListener('click',function(){fill(cur+1);});
    document.addEventListener('keydown',function(e){
      if(m.hidden) return;
      if(e.key==='Escape') close();
      else if(e.key==='ArrowRight') fill(cur+1);
      else if(e.key==='ArrowLeft') fill(cur-1);
      else if(e.key==='Tab'){
        var f=[].slice.call(box.querySelectorAll('button,a[href]')); var a=f[0], z=f[f.length-1];
        if(e.shiftKey&&(document.activeElement===a||document.activeElement===box)){e.preventDefault();z.focus();}
        else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus();}
      }
    });
  })();

  /* Copia codice fiscale 5x1000 */
  const cf = $('#copyCf');
  cf.addEventListener('click', async () => {
    const act = $('.cf__act', cf);
    try { await navigator.clipboard.writeText('92125720646'); act.textContent = 'Copiato ✓'; }
    catch { const r = document.createRange(); r.selectNodeContents($('.cf__num', cf)); getSelection().removeAllRanges(); getSelection().addRange(r); act.textContent = 'Selezionato'; }
    cf.classList.add('is-copied');
    setTimeout(() => { act.textContent = 'Copia'; cf.classList.remove('is-copied'); }, 2200);
  });

  /* Invio moduli al gestionale (con riserva: testo da copiare) */
  const API = 'https://gestione.boscovivosalzairpina.it/api/';
  const INFO = 'info@boscovivosalzairpina.it';
  const toastEl = document.createElement('div'); toastEl.className = 'toast'; toastEl.setAttribute('role', 'status'); document.body.appendChild(toastEl);
  let toastT; const toast = t => { toastEl.textContent = t; toastEl.classList.add('is-on'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('is-on'), 3800); };
  const copy = async t => { try { await navigator.clipboard.writeText(t); return true; } catch { const ta = document.createElement('textarea'); ta.value = t; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); let ok = false; try { ok = document.execCommand('copy'); } catch {} ta.remove(); return ok; } };

  /* Contenuti gestiti dal gestionale (modulo Sito): avviso, testi, eventi, domande frequenti.
     Se il gestionale non risponde restano i testi scritti nella pagina. */
  const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const linkOk = u => /^(https?:\/\/|#|mailto:)/i.test(String(u || ''));
  const linkHtml = (l, cls) => l && linkOk(l.url) ? `<a class="${cls}" href="${esc(l.url)}"${/^https?:/i.test(l.url) && !l.url.includes('boscovivosalzairpina.it') ? ' target="_blank" rel="noopener"' : ''}>${esc(l.testo)}</a>` : '';
  (async () => {
    let d;
    try {
      const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 8000);
      const r = await fetch(API + 'sito', { headers: { 'Accept': 'application/json' }, signal: ctl.signal });
      clearTimeout(to);
      if (!r.ok) return;
      d = await r.json();
    } catch { return; }

    const av = $('#avviso');
    if (av && d.avviso && d.avviso.testo) {
      const chiave = 'bv-avviso-chiuso', firma = d.avviso.testo;
      let chiuso = null; try { chiuso = sessionStorage.getItem(chiave); } catch {}
      if (chiuso !== firma) {
        $('.avviso__testo', av).innerHTML = `<span>${esc(d.avviso.testo)}</span> ${linkHtml(d.avviso.link, 'avviso__link')}`;
        av.hidden = false;
        $('.avviso__chiudi', av).addEventListener('click', () => { av.hidden = true; try { sessionStorage.setItem(chiave, firma); } catch {} });
      }
    }
    if (d.presentazione && $('#heroLead')) $('#heroLead').textContent = d.presentazione;
    if (d.eventi_intro && $('#eventsLead')) $('#eventsLead').textContent = d.eventi_intro;

    const list = $('#eventsList');
    if (list && Array.isArray(d.eventi)) {
      // La voce del Calendario 2027 è scritta nella pagina (cambia da sola con le date): la teniamo in cima
      // e saltiamo l'eventuale vecchia voce «calendario» che arriva dal gestionale.
      const cal = $('#evCal27');
      const ev = d.eventi.filter(e => !(cal && /calendario/i.test(e.titolo || '')));
      list.innerHTML = ev.length ? ev.map(e => `
      <article class="event is-in${e.in_preparazione ? ' event--todo' : ''}" data-cat="${e.categoria === 'tradizione' ? 'tradizione' : 'nostri'}">
        <div class="event__date"><span>${esc(e.quando && e.quando[0])}</span><strong>${esc(e.quando && e.quando[1])}</strong></div>
        <div class="event__body">
          <span class="tag${e.categoria === 'tradizione' ? '' : ' tag--us'}">${esc(e.etichetta)}</span>
          <h3>${esc(e.titolo)}</h3>
          ${e.descrizione ? `<p>${esc(e.descrizione)}</p>` : ''}
        </div>
        ${linkHtml(e.link, 'event__cta')}
      </article>`).join('') : '<p class="events__vuoto">Nessun appuntamento in programma in questo momento: torna a trovarci presto.</p>';
      if (cal) { cal.classList.add('is-in'); list.prepend(cal); }
      const sel = $('.tabs [role=tab][aria-selected=true]');
      if (sel && sel.dataset.f !== 'tutti') sel.click();
    }

    const faq = $('#faq');
    if (faq && Array.isArray(d.domande) && d.domande.length) {
      const titolo = $('h3', faq);
      faq.innerHTML = '';
      if (titolo) faq.appendChild(titolo);
      faq.insertAdjacentHTML('beforeend', d.domande.map(q => `<details><summary>${esc(q.domanda)}</summary><p>${esc(q.risposta).replace(/\n/g, '<br>')}</p></details>`).join(''));
    }
  })();

  /* Contatore visite interno (gestionale di Bosco Vivo): nessun cookie, nessun servizio esterno.
     Un codice casuale vale solo per questa scheda del browser e serve a contare chi ha il sito aperto. */
  (() => {
    let id = null, nuova = false;
    try { id = sessionStorage.getItem('bv-visita'); } catch {}
    if (!id) { id = Math.random().toString(36).slice(2, 12) + Date.now().toString(36); nuova = true; try { sessionStorage.setItem('bv-visita', id); } catch {} }
    const manda = tipo => { try { fetch(API + 'visita', { method: 'POST', body: JSON.stringify({ id, tipo }), keepalive: true, mode: 'cors', credentials: 'omit' }).catch(() => {}); } catch {} };
    manda(nuova ? 'visita' : 'pagina');
    setInterval(() => { if (document.visibilityState === 'visible') manda('ping'); }, 60000);
  })();

  /* Link al registro RUNTS: copia il codice fiscale da incollare nella ricerca */
  document.addEventListener('click', e => {
    const a = e.target.closest('a[data-copy-cf]'); if (!a) return;
    copy(a.dataset.copyCf).then(ok => { if (ok) toast(`Codice fiscale ${a.dataset.copyCf} copiato: incollalo nel campo "Codice Fiscale" e premi Cerca enti`); });
  });

  /* Link email: oltre ad aprire la posta, copiano l'indirizzo */
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="mailto:"]'); if (!a) return;
    const addr = decodeURIComponent(a.getAttribute('href').slice(7).split('?')[0]);
    copy(addr).then(ok => { if (ok) toast(`Indirizzo copiato: ${addr}`); });
  });

  async function sendForm(form, endpoint, data, fallbackText, okText) {
    const msg = $('.form__msg', form), btn = $('button[type=submit]', form);
    msg.classList.remove('is-error', 'is-ok'); msg.textContent = '';
    if (!form.checkValidity()) { msg.textContent = 'Compila i campi obbligatori e accetta l\'informativa privacy.'; msg.classList.add('is-error'); const bad = form.querySelector(':invalid'); if (bad) bad.focus(); return; }
    if (data.sito_web) { form.reset(); msg.textContent = okText; msg.classList.add('is-ok'); return; }
    btn.disabled = true; const lbl = btn.textContent; btn.textContent = 'Invio in corso…';
    try {
      const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 15000);
      const r = await fetch(API + endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(data), signal: ctl.signal });
      clearTimeout(to);
      const j = await r.json().catch(() => ({}));
      if (r.ok && j.ok !== false) { form.reset(); msg.textContent = okText; msg.classList.add('is-ok'); return; }
      if (r.status === 422 && j.errors) { msg.textContent = Object.values(j.errors).flat().join(' '); msg.classList.add('is-error'); return; }
      throw new Error('http ' + r.status);
    } catch (err) {
      msg.classList.add('is-error');
      msg.innerHTML = `Al momento non riusciamo a inviare il modulo. Copia il testo e mandalo a <strong>${INFO}</strong>.`;
      const c = document.createElement('button'); c.type = 'button'; c.className = 'copy-btn'; c.textContent = 'Copia testo';
      c.addEventListener('click', async () => { if (await copy(`A: ${INFO}\n\n${fallbackText}`)) { c.textContent = 'Copiato ✓'; toast('Testo copiato: incollalo in una email a ' + INFO); } });
      msg.appendChild(c);
    } finally { btn.disabled = false; btn.textContent = lbl; }
  }

  /* Modulo contatti */
  const form = $('#contactForm');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const d = new FormData(form);
    const data = { nome: d.get('nome'), email: d.get('email'), motivo: d.get('motivo'), messaggio: d.get('messaggio'), privacy: !!d.get('privacy'), sito_web: d.get('sito_web') || '' };
    sendForm(form, 'contatti', data, `Oggetto: [Sito] ${data.motivo} - ${data.nome}\n\n${data.messaggio}\n\n${data.nome}\n${data.email}`, 'Grazie! Il tuo messaggio è arrivato, ti rispondiamo al più presto.');
  });

  /* Diventa volontario: il modulo è nel gestionale, come la domanda di socio (i vecchi link #volontario ci portano lì) */
  if (location.hash === '#volontario') location.replace('https://gestione.boscovivosalzairpina.it/diventa-volontario');


  /* Stemma: scheda con la storia di Salza */
  (function(){
    const m = $('#storia-modal'), open = $('#crestOpen'); if (!m || !open) return;
    const box = $('.act-modal__box', m); let last = null;
    const show = () => { last = document.activeElement; m.hidden = false; document.body.style.overflow = 'hidden'; box.scrollTop = 0; setTimeout(() => box.focus(), 30); };
    const hide = () => { m.hidden = true; document.body.style.overflow = ''; if (last) last.focus(); };
    open.addEventListener('click', show);
    open.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(); } });
    if (location.hash === '#storia') show();
    document.addEventListener('click', e => { const a = e.target.closest('a[href="#storia"]'); if (a) { e.preventDefault(); show(); } });
    m.addEventListener('click', e => { if (e.target.closest('[data-close]')) hide(); });
    document.addEventListener('keydown', e => {
      if (m.hidden) return;
      if (e.key === 'Escape') { hide(); return; }
      if (e.key !== 'Tab') return;
      const f = [...box.querySelectorAll('button,a[href]')];
      const first = f[0], lastEl = f[f.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === box)) { e.preventDefault(); lastEl.focus(); }
      else if (!e.shiftKey && document.activeElement === lastEl) { e.preventDefault(); first.focus(); }
    });
  })();

  $('#year').textContent = new Date().getFullYear();

  /* Stagioni + foglie che cadono */
  const palettes = {
    primavera: ['#f7b8cf', '#fbd3e0', '#a6d66b', '#ffffff'],
    estate: ['#6cb84a', '#a6d66b', '#2c6b43', '#8fcf5e'],
    autunno: ['#d9772b', '#e8a33d', '#b3461e', '#f2c14e', '#8a4b20'],
    inverno: ['#ffffff', '#eef4fa', '#dfe9f2']
  };
  let season = 'estate';
  const setSeason = s => {
    season = s; document.body.dataset.season = s;
    $$('.seasons button').forEach(b => b.setAttribute('aria-checked', b.dataset.s === s));
  };
  $$('.seasons button').forEach(b => b.addEventListener('click', () => setSeason(b.dataset.s)));
  // stagione reale all'apertura
  const m = new Date().getMonth();
  setSeason(m < 2 || m === 11 ? 'inverno' : m < 5 ? 'primavera' : m < 8 ? 'estate' : 'autunno');

  const cv = $('#leaves');
  if (!cv || reduce) return;
  const ctx = cv.getContext('2d');
  let W, H, dpr, parts = [];
  const resize = () => {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize(); addEventListener('resize', resize);
  const N = innerWidth < 700 ? 22 : 42;
  const spawn = (init) => ({
    x: Math.random() * W, y: init ? Math.random() * H : -20,
    s: 6 + Math.random() * 10, vy: .4 + Math.random() * .9, sway: Math.random() * 6.28,
    rot: Math.random() * 6.28, vr: (Math.random() - .5) * .04, c: Math.floor(Math.random() * 10)
  });
  for (let i = 0; i < N; i++) parts.push(spawn(true));
  let visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) requestAnimationFrame(tick); }).observe(cv);
  function leaf(p, col) {
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = col;
    if (season === 'inverno') { ctx.globalAlpha = .9; ctx.beginPath(); ctx.arc(0, 0, p.s * .28, 0, 6.28); ctx.fill(); }
    else if (season === 'primavera' && p.c % 2) { ctx.beginPath(); ctx.ellipse(0, 0, p.s * .45, p.s * .3, 0, 0, 6.28); ctx.fill(); }
    else {
      ctx.beginPath(); ctx.moveTo(0, -p.s);
      ctx.quadraticCurveTo(p.s * .7, 0, 0, p.s); ctx.quadraticCurveTo(-p.s * .7, 0, 0, -p.s); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,.15)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, -p.s); ctx.lineTo(0, p.s); ctx.stroke();
    }
    ctx.restore();
  }
  function tick() {
    if (!visible) return;
    ctx.clearRect(0, 0, W, H);
    const pal = palettes[season], wind = mx * 1.2;
    parts.forEach((p, i) => {
      p.sway += .02; p.y += p.vy * (season === 'inverno' ? .7 : 1);
      p.x += Math.sin(p.sway) * .8 + wind; p.rot += p.vr;
      if (p.y > H + 20 || p.x < -40 || p.x > W + 40) parts[i] = spawn(false);
      leaf(p, pal[p.c % pal.length]);
    });
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();

/* Modulo contatti: scelta «Calendario 2027» con traccia per l'indirizzo di spedizione */
(function () {
  const form = document.getElementById('contactForm');
  if (!form) return;
  const sel = form.querySelector('select[name="motivo"]');
  const txt = form.querySelector('textarea[name="messaggio"]');
  const CAL = 'Calendario 2027 (anche spedito a casa)';
  const TPL = 'Vorrei il Calendario 2027 spedito a casa.\n\nNome e cognome:\nVia e numero civico:\nCAP e città:\nProvincia:\nNazione:\nNumero di copie: 1\n';
  let auto = false;
  function apply() {
    if (sel.value === CAL) {
      if (!txt.value.trim()) { txt.value = TPL; auto = true; }
      txt.rows = 9;
    } else if (auto && txt.value === TPL) { txt.value = ''; auto = false; txt.rows = 5; }
  }
  sel.addEventListener('change', apply);
  document.querySelectorAll('a[data-motivo]').forEach(function (a) {
    a.addEventListener('click', function () {
      sel.value = a.getAttribute('data-motivo'); apply();
      setTimeout(function () { txt.focus({ preventScroll: true }); var i = txt.value.indexOf('Nome e cognome:'); if (i > -1) txt.setSelectionRange(i + 16, i + 16); }, 700);
    });
  });
  if (location.hash === '#contatti-calendario') { sel.value = CAL; apply(); }
})();

/* Modulo contatti: per socio e volontario mostriamo subito la procedura e il modulo giusto */
(function () {
  const form = document.getElementById('contactForm'); if (!form) return;
  const sel = form.querySelector('select[name="motivo"]'), box = document.getElementById('formHow');
  const lbl = document.getElementById('msgLbl');
  const P = {
    'Diventare socio': {
      t: 'Diventare socio è semplice: fai tutto online, in pochi minuti.',
      s: ['Compila la domanda: scrivi nome, cognome e codice fiscale e molti campi si riempiono da soli.',
          'Il Consiglio Direttivo esamina la domanda e ti risponde per email.',
          'Quando la domanda è accolta versi la quota di 20 € per anno solare e ricevi la ricevuta. Se entri a dicembre, la quota vale anche per tutto l\'anno dopo.'],
      b: 'Compila la domanda da socio', u: 'diventa-socio/?tipo=socio'
    },
    'Fare volontariato': {
      t: 'Per fare il volontario non paghi nessuna quota.',
      s: ['Compila il modulo online: scrivi nome, cognome e codice fiscale e molti campi si riempiono da soli.',
          'Indica in cosa vuoi dare una mano: eventi e sagre, laboratori, sentieri e ambiente, comunicazione.',
          'Ti iscriviamo nel registro dei volontari: inizi le attività dopo l\'iscrizione e l\'attivazione dell\'assicurazione. Puoi anche diventare socio con lo stesso modulo.'],
      b: 'Compila il modulo da volontario', u: 'diventa-socio/?tipo=volontario'
    }
  };
  function upd() {
    const p = P[sel.value];
    if (!p) { box.hidden = true; lbl.textContent = 'Messaggio'; return; }
    document.getElementById('formHowT').textContent = p.t;
    document.getElementById('formHowSteps').innerHTML = p.s.map(x => '<li>' + x + '</li>').join('');
    const b = document.getElementById('formHowBtn'); b.textContent = p.b; b.href = p.u;
    lbl.textContent = 'La tua domanda (facoltativa: per iscriverti usa il pulsante qui sopra)';
    box.hidden = false;
  }
  sel.addEventListener('change', upd); upd();
})();
