// La Bottega di Bosco Vivo: catalogo, filtri e cesto (anteprima, ordine via email)
(() => {
  const MAIL = 'info@boscovivosalzairpina.it';
  const CHIAVE = 'bv-cesto';
  const euro = n => n.toLocaleString('it-IT', { style: 'currency', currency: 'EUR' });

  // Disegni delle etichette (SVG semplici, colori del sito)
  const D = {
    castagna: '<svg viewBox="0 0 120 100" aria-hidden="true"><path d="M60 14c22 0 42 20 42 46 0 18-18 30-42 30S18 78 18 60c0-26 20-46 42-46Z" fill="#7b4f2a"/><path d="M26 66c10 10 58 10 68 0" stroke="#e8d3a8" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M60 14l-4-8h8z" fill="#5a3518"/><ellipse cx="46" cy="40" rx="8" ry="14" fill="#a06a3a" opacity=".6"/></svg>',
    miele: '<svg viewBox="0 0 120 100" aria-hidden="true"><rect x="34" y="26" width="52" height="64" rx="10" fill="#d99a2b"/><rect x="30" y="16" width="60" height="14" rx="4" fill="#7b4f2a"/><rect x="40" y="48" width="40" height="24" rx="4" fill="#fff8e6"/><path d="M60 52l8 5v9l-8 5-8-5v-9z" fill="#d99a2b"/></svg>',
    tartufo: '<svg viewBox="0 0 120 100" aria-hidden="true"><path d="M60 20c24 0 40 16 40 36s-18 34-40 34-40-14-40-34 16-36 40-36Z" fill="#2b241f"/><g fill="#4a3f36"><circle cx="42" cy="44" r="4"/><circle cx="58" cy="36" r="4"/><circle cx="76" cy="46" r="4"/><circle cx="50" cy="62" r="4"/><circle cx="70" cy="66" r="4"/><circle cx="86" cy="60" r="3"/><circle cx="34" cy="60" r="3"/></g><path d="M86 18c6 2 10 8 8 14" stroke="#6cb84a" stroke-width="4" fill="none" stroke-linecap="round"/></svg>',
    formaggio: '<svg viewBox="0 0 120 100" aria-hidden="true"><path d="M60 12c6 0 10 4 10 8l-4 6c18 6 28 22 28 38 0 16-15 26-34 26S26 80 26 64c0-16 10-32 28-38l-4-6c0-4 4-8 10-8Z" fill="#e9c46a"/><path d="M50 26h20" stroke="#7b4f2a" stroke-width="5" stroke-linecap="round"/><path d="M60 4v10" stroke="#7b4f2a" stroke-width="4"/><ellipse cx="50" cy="60" rx="10" ry="16" fill="#f6dc95" opacity=".7"/></svg>',
    pecorino: '<svg viewBox="0 0 120 100" aria-hidden="true"><ellipse cx="60" cy="72" rx="44" ry="14" fill="#b8874a"/><rect x="16" y="40" width="88" height="32" fill="#d9b072"/><ellipse cx="60" cy="40" rx="44" ry="14" fill="#efd7a2"/><path d="M60 40 100 46 100 70 60 66z" fill="#f6e6bd"/><g fill="#e2c98d"><circle cx="76" cy="56" r="3"/><circle cx="88" cy="62" r="2"/></g></svg>',
    vino: '<svg viewBox="0 0 120 100" aria-hidden="true"><rect x="50" y="6" width="20" height="28" rx="4" fill="#1d4a30"/><path d="M42 40c0-6 8-8 8-10h20c0 2 8 4 8 10v52H42z" fill="#1d4a30"/><rect x="46" y="52" width="28" height="26" rx="3" fill="#fffdf7"/><path d="M52 60h16M52 66h16M55 72h10" stroke="#a34c15" stroke-width="2"/><rect x="50" y="4" width="20" height="8" rx="2" fill="#a34c15"/></svg>',
    bianco: '<svg viewBox="0 0 120 100" aria-hidden="true"><rect x="50" y="6" width="20" height="28" rx="4" fill="#8faa4a"/><path d="M42 40c0-6 8-8 8-10h20c0 2 8 4 8 10v52H42z" fill="#b5c96a"/><rect x="46" y="52" width="28" height="26" rx="3" fill="#fffdf7"/><path d="M52 60h16M52 66h16M55 72h10" stroke="#1d4a30" stroke-width="2"/><rect x="50" y="4" width="20" height="8" rx="2" fill="#f2c14e"/></svg>',
    olio: '<svg viewBox="0 0 120 100" aria-hidden="true"><path d="M54 6h12v16c10 6 16 16 16 30v38H38V52c0-14 6-24 16-30z" fill="#6f7d1f"/><rect x="44" y="54" width="32" height="24" rx="3" fill="#fffdf7"/><path d="M60 58c6 4 6 12 0 16-6-4-6-12 0-16Z" fill="#6cb84a"/><rect x="52" y="2" width="16" height="8" rx="2" fill="#1d4a30"/></svg>',
    nocciola: '<svg viewBox="0 0 120 100" aria-hidden="true"><circle cx="46" cy="60" r="24" fill="#a0652c"/><circle cx="78" cy="58" r="22" fill="#b87a3c"/><path d="M30 46c8-10 24-12 32-2-10-2-22 0-32 2Z" fill="#6cb84a"/><path d="M64 44c8-10 24-10 30 0-10-2-20-2-30 0Z" fill="#4f9a5c"/><circle cx="40" cy="54" r="6" fill="#c98a4a" opacity=".6"/></svg>',
    mela: '<svg viewBox="0 0 120 100" aria-hidden="true"><path d="M60 30c-6-6-30-8-34 18-3 22 12 42 26 42 4 0 6-2 8-2s4 2 8 2c14 0 29-20 26-42-4-26-28-24-34-18Z" fill="#b3261e"/><path d="M60 30c0-10 2-16 8-20" stroke="#5a3518" stroke-width="4" fill="none"/><path d="M66 18c8-8 18-6 20 0-8 4-14 4-20 0Z" fill="#6cb84a"/><ellipse cx="44" cy="52" rx="6" ry="10" fill="#e0574e" opacity=".7"/></svg>',
    sale: '<svg viewBox="0 0 120 100" aria-hidden="true"><path d="M30 44h60l-6 44H36z" fill="#efe6d2"/><ellipse cx="60" cy="44" rx="30" ry="8" fill="#fff"/><g fill="#fff" stroke="#d8c9a3"><rect x="48" y="30" width="8" height="8" transform="rotate(20 52 34)"/><rect x="62" y="26" width="7" height="7" transform="rotate(-15 65 29)"/><rect x="70" y="34" width="6" height="6"/></g><path d="M40 60h40" stroke="#a34c15" stroke-width="3"/><path d="M44 68h32" stroke="#1d4a30" stroke-width="2"/></svg>',
    cesta: '<svg viewBox="0 0 120 100" aria-hidden="true"><path d="M30 46a30 30 0 0 1 60 0" stroke="#7b4f2a" stroke-width="6" fill="none"/><path d="M16 46h88l-10 44H26z" fill="#c08a4a"/><path d="M22 58h76M24 70h72M26 82h68" stroke="#9a6a34" stroke-width="3"/><circle cx="44" cy="42" r="8" fill="#b3261e"/><circle cx="62" cy="40" r="9" fill="#7b4f2a"/><rect x="72" y="26" width="10" height="22" rx="3" fill="#1d4a30"/></svg>',
    libro: '<svg viewBox="0 0 120 100" aria-hidden="true"><path d="M60 24c-12-8-30-8-42-4v64c12-4 30-4 42 4 12-8 30-8 42-4V20c-12-4-30-4-42 4Z" fill="#fffdf7" stroke="#1d4a30" stroke-width="4"/><path d="M60 24v64" stroke="#1d4a30" stroke-width="3"/><path d="M28 36h22M28 46h22M28 56h18M70 36h22M70 46h22M70 56h18" stroke="#a34c15" stroke-width="3"/></svg>'
  };

  // Catalogo di esempio: produttori, prezzi e disponibilità da confermare
  const P = [
    { id: 'castagne-prete', cat: 'bosco', d: 'castagna', fondo: '#efe0c4', bollino: 'IGP', nome: 'Castagne del Prete', origine: 'Montella · Valle del Calore', testo: 'Castagne di Montella IGP essiccate sul fuoco lento e poi reidratate: dolci, morbide, profumate di legna. Una lavorazione antica che pochi fanno ancora.', prezzo: 9.5, unita: 'confezione 500 g', pezzi: 40 },
    { id: 'miele-castagno', cat: 'bosco', d: 'miele', fondo: '#f6e3b4', bollino: 'Raro', nome: 'Miele di castagno', origine: 'Monti Picentini', testo: 'Scuro, amarognolo, intenso. Lo fanno le api nei castagneti attorno a Salza a inizio estate: pochi vasetti per ogni annata.', prezzo: 8, unita: 'vasetto 250 g', pezzi: 60 },
    { id: 'tartufo-bagnoli', cat: 'bosco', d: 'tartufo', fondo: '#d9d2c5', bollino: 'Stagionale', nome: 'Tartufo nero di Bagnoli', origine: 'Bagnoli Irpino · Laceno', testo: 'Il tartufo nero dei boschi del Laceno, profumo di sottobosco e nocciola. Solo su prenotazione, nella stagione di raccolta.', prezzo: 35, unita: 'circa 50 g, fresco', pezzi: 10 },
    { id: 'caciocavallo-podolico', cat: 'formaggi', d: 'formaggio', fondo: '#f4e6bf', bollino: 'Raro', nome: 'Caciocavallo podolico', origine: 'Alta Irpinia', testo: 'Dal latte delle vacche podoliche al pascolo libero: poche forme l\'anno, stagionate in grotta. Sapore pieno, note di erba e spezie.', prezzo: 28, unita: 'mezza forma, circa 1 kg', pezzi: 15 },
    { id: 'carmasciano', cat: 'formaggi', d: 'pecorino', fondo: '#efe3c8', bollino: 'Presidio', nome: 'Pecorino Carmasciano', origine: 'Guardia dei Lombardi', testo: 'Il pecorino delle pecore che pascolano vicino alla Mefite di Rocca San Felice: un sapore unico al mondo, Presidio Slow Food.', prezzo: 24, unita: 'spicchio circa 600 g', pezzi: 20 },
    { id: 'taurasi', cat: 'cantina', d: 'vino', fondo: '#e6d6d0', bollino: 'DOCG', nome: 'Taurasi', origine: 'Irpinia', testo: 'Il grande rosso d\'Irpinia, da uve Aglianico: lungo affinamento, tannino nobile. Da piccole cantine della zona.', prezzo: 26, unita: 'bottiglia 0,75 l', pezzi: 36 },
    { id: 'fiano', cat: 'cantina', d: 'bianco', fondo: '#eef0d6', bollino: 'DOCG', nome: 'Fiano di Avellino', origine: 'Colline irpine', testo: 'Bianco minerale con note di nocciola tostata e miele, che migliora con gli anni. Scelto tra i vigneti di collina.', prezzo: 16, unita: 'bottiglia 0,75 l', pezzi: 48 },
    { id: 'olio-ravece', cat: 'dispensa', d: 'olio', fondo: '#e7ecc9', bollino: 'DOP', nome: 'Olio extravergine Ravece', origine: 'Colline dell\'Ufita', testo: 'Dalla cultivar Ravece, tipica dell\'Irpinia: fruttato verde, carciofo e pomodoro, finale piccante.', prezzo: 14, unita: 'bottiglia 0,5 l', pezzi: 50 },
    { id: 'nocciole', cat: 'dispensa', d: 'nocciola', fondo: '#f0e2cb', bollino: 'Locale', nome: 'Nocciole tostate', origine: 'Irpinia', testo: 'Varietà locali come la Mortarella e la San Giovanni, tostate in piccoli lotti. Per la merenda o per i dolci delle feste.', prezzo: 7.5, unita: 'sacchetto 300 g', pezzi: 60 },
    { id: 'annurca', cat: 'dispensa', d: 'mela', fondo: '#f3d9d3', bollino: 'IGP', nome: 'Mele annurche', origine: 'Campania', testo: 'Fatte arrossare a terra, sui melai di paglia, come si è sempre fatto. Croccanti e acidule. In autunno e inverno.', prezzo: 6, unita: 'cassetta 2 kg', pezzi: 30 },
    { id: 'sale-salza', cat: 'cofanetti', d: 'sale', fondo: '#ece7dc', bollino: 'Bosco Vivo', nome: 'Il sale di Salza', origine: 'Idea Bosco Vivo', testo: 'Un omaggio alla saliera del Seicento di cui parla la storia del paese: sale marino con erbe dei nostri boschi, in un vasetto con la sua storia.', prezzo: 6.5, unita: 'vasetto 150 g', pezzi: 100 },
    { id: 'cesta-bosco', cat: 'cofanetti', d: 'cesta', fondo: '#efe0c4', bollino: 'Regalo', nome: 'Cesta «Bosco Vivo»', origine: 'Selezione dell\'associazione', testo: 'Castagne del Prete, miele di castagno, nocciole, un Fiano e il sale di Salza, con il biglietto di auguri dell\'associazione.', prezzo: 55, unita: 'cesta in vimini', pezzi: 25 },
    { id: 'cofanetto-storia', cat: 'cofanetti', d: 'libro', fondo: '#e4ecdf', bollino: 'Bosco Vivo', nome: 'Cofanetto «Cosa conosciamo di Salza?»', origine: 'Selezione dell\'associazione', testo: 'Un libretto con la storia del paese e tre prodotti del territorio. Per chi è partito e vuole portarsi a casa un pezzo di Salza.', prezzo: 32, unita: 'cofanetto', pezzi: 30 }
  ];

  // Catalogo
  const griglia = document.getElementById('griglia');
  griglia.innerHTML = P.map(p => `
    <article class="ng-card" data-cat="${p.cat}">
      <div class="ng-etichetta" style="--fondo:${p.fondo}">${D[p.d]}<span class="ng-bollino">${p.bollino}</span><span class="ng-marchio"><img src="assets/img/logo-96.webp" alt="">Bosco Vivo</span><span class="ng-pezzi">${p.pezzi} disponibili</span></div>
      <div class="ng-card__corpo">
        <p class="ng-origine">${p.origine}</p>
        <h3>${p.nome}</h3>
        <p class="ng-firma">Selezione Bosco Vivo</p>
        <p>${p.testo}</p>
        <div class="ng-card__piede">
          <span class="ng-prezzo">${euro(p.prezzo)}<small>${p.unita}</small></span>
          <button type="button" class="btn btn--sm ng-aggiungi" data-id="${p.id}" aria-label="Metti nel cesto: ${p.nome}">Nel cesto</button>
        </div>
      </div>
    </article>`).join('');

  // Filtri per categoria
  const chips = [...document.querySelectorAll('.ng-chip')];
  chips.forEach(c => c.addEventListener('click', () => {
    chips.forEach(x => x.setAttribute('aria-pressed', String(x === c)));
    const f = c.dataset.f;
    griglia.querySelectorAll('.ng-card').forEach(card => { card.hidden = f !== 'tutti' && card.dataset.cat !== f; });
    document.getElementById('prodotti').scrollIntoView({ behavior: 'smooth' });
  }));

  // Cesto
  let cesto = {};
  try { cesto = JSON.parse(localStorage.getItem(CHIAVE)) || {}; } catch (e) {}
  const salva = () => { try { localStorage.setItem(CHIAVE, JSON.stringify(cesto)); } catch (e) {} };
  const dlg = document.getElementById('cesto');
  const btn = document.getElementById('apri-cesto');
  const righe = document.getElementById('righe');
  const tot = document.getElementById('totale');
  const conta = document.getElementById('conta');
  const prodotto = id => P.find(p => p.id === id);

  const disegna = () => {
    const ids = Object.keys(cesto).filter(id => prodotto(id));
    let n = 0, t = 0;
    righe.innerHTML = ids.length ? ids.map(id => {
      const p = prodotto(id), q = cesto[id];
      n += q; t += q * p.prezzo;
      return `<li><span><span class="nome">${p.nome}</span><br><span class="sub">${p.unita} · ${euro(p.prezzo)}</span></span>
        <span class="ng-qta"><button type="button" data-meno="${id}" aria-label="Uno in meno: ${p.nome}">−</button><span aria-live="polite">${q}</span><button type="button" data-piu="${id}" aria-label="Uno in più: ${p.nome}">+</button></span></li>`;
    }).join('') : '<li class="ng-vuoto">Il cesto è vuoto. Scegli un gioiello dalla bottega.</li>';
    tot.textContent = euro(t);
    conta.textContent = n;
    btn.setAttribute('aria-label', `Apri il cesto, ${n} prodotti`);
  };
  disegna();

  griglia.addEventListener('click', e => {
    const b = e.target.closest('.ng-aggiungi');
    if (!b) return;
    cesto[b.dataset.id] = (cesto[b.dataset.id] || 0) + 1;
    salva(); disegna();
    b.textContent = '✓ Nel cesto'; b.classList.add('is-ok');
    setTimeout(() => { b.textContent = 'Nel cesto'; b.classList.remove('is-ok'); }, 1400);
    btn.classList.remove('is-salto'); void btn.offsetWidth; btn.classList.add('is-salto');
  });
  righe.addEventListener('click', e => {
    const piu = e.target.dataset.piu, meno = e.target.dataset.meno;
    if (piu) cesto[piu]++;
    if (meno && --cesto[meno] <= 0) delete cesto[meno];
    if (piu || meno) { salva(); disegna(); }
  });
  btn.addEventListener('click', () => dlg.showModal());
  dlg.querySelector('.ng-x').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });

  // Richiesta d'ordine: per ora un'email all'associazione (il pagamento online arriverà dopo)
  document.getElementById('ordine').addEventListener('submit', e => {
    e.preventDefault();
    const ids = Object.keys(cesto).filter(id => prodotto(id));
    if (!ids.length) { righe.querySelector('.ng-vuoto')?.focus?.(); return; }
    const f = new FormData(e.target);
    let t = 0;
    const elenco = ids.map(id => { const p = prodotto(id); t += cesto[id] * p.prezzo; return `- ${cesto[id]} × ${p.nome} (${p.unita}) = ${euro(cesto[id] * p.prezzo)}`; }).join('\n');
    const corpo = `Richiesta d'ordine dalla Bottega di Bosco Vivo\n\n${elenco}\n\nTotale indicativo: ${euro(t)}\n\nNome: ${f.get('nome')}\nTelefono: ${f.get('telefono')}\nConsegna: ${f.get('consegna')}\nNote: ${f.get('note') || '-'}\n`;
    location.href = `mailto:${MAIL}?subject=${encodeURIComponent('Ordine Bottega Bosco Vivo · ' + f.get('nome'))}&body=${encodeURIComponent(corpo)}`;
  });
})();
