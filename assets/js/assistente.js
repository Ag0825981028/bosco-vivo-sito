// Assistente virtuale di Bosco Vivo per i visitatori del sito.
// Usa il servizio pubblico del gestionale (sovrascrivibile con BV_ASSISTENTE_URL);
// altrimenti, o se il servizio non risponde, risponde con le informazioni pubbliche qui sotto.
(() => {
  const API = window.BV_ASSISTENTE_URL || 'https://gestione.boscovivosalzairpina.it/api/assistente-pubblico';
  const HOME = /\/(index\.html)?$/.test(location.pathname) ? '' : './';
  const MAIL = 'info@boscovivosalzairpina.it';
  const MAX_LEN = 1000, MAX_TURNS = 10;

  // Risposte dalle informazioni pubbliche del sito e dello statuto.
  const FAQ = [
    { k: /socio|soci\b|iscri|associar|aderir|tessera|entrare|far parte/, a: `Possono diventare soci tutte le persone che condividono i nostri scopi (i minori con la firma di un genitore). La quota è di <strong>20 € l'anno</strong>. Si fa domanda scritta e il Consiglio Direttivo la esamina entro 60 giorni.<br><a href="https://gestione.boscovivosalzairpina.it/diventa-socio">Fai domanda online per diventare socio</a>` },
    { k: /quota|cost|prezz|quanto si paga|pagar/, a: `La quota associativa è di <strong>20 € l'anno</strong> (anno solare). <a href="https://gestione.boscovivosalzairpina.it/diventa-socio">Diventa socio</a>` },
    { k: /volontar|aiut|dare una mano|collabor/, a: `Grazie! Puoi lasciarci i tuoi contatti nel modulo «Diventa volontario» e dirci dove ti piacerebbe aiutare: eventi e feste, laboratori e scuole, sentieri e ambiente, comunicazione e foto. Ti richiamiamo noi.<br><a href="${HOME}#partecipa">Vai al modulo volontari</a>` },
    { k: /5\s*[x×]\s*1000|cinque per mille|codice fiscale|\bcf\b|donar|donazion/, a: `Puoi sostenerci con il <strong>5×1000</strong>: nella dichiarazione dei redditi firma nel riquadro degli enti del Terzo settore e scrivi il codice fiscale <strong>92125720646</strong>.` },
    { k: /contatt|email|mail|scriver|telefon|pec|indirizz|sede|dove siete|dove si trova/, a: `Scrivici a <a href="mailto:${MAIL}">${MAIL}</a> (PEC: boscovivosalzairpinaaps@pec.it). La sede legale è in Via Banda di Luccaro 16, 83050 Salza Irpina (AV).<br><a href="${HOME}#contatti">Tutti i contatti</a>` },
    { k: /event|sagra|festa|appuntament|calendari|quando/, a: `Gli appuntamenti pubblicati sono nella sezione Eventi della home. In autunno ci sono le sagre dedicate alla castagna.<br><a href="${HOME}#eventi">Vedi gli eventi</a>` },
    { k: /storia|salza|stemma|capozzi|re michele|ferrovia|treno|stazione|biblioteca|manzoni|calzolai|lavatoio|sale\b/, a: `La storia di Salza Irpina, dal sale al treno, dalla Biblioteca «A. Manzoni» ai calzolai, è raccontata nella pagina «Cosa conosciamo di Salza?», tratta dalla ricerca della Biblioteca comunale.<br><a href="storia.html">Leggi la storia di Salza</a>` },
    { k: /chi siete|cosa fate|cos.?e bosco|associazione|attivit|scopo|finalit|statuto|aps|runts/, a: `Bosco Vivo Salza Irpina APS è un'associazione di promozione sociale senza scopo di lucro. Valorizziamo, tuteliamo e promuoviamo il territorio irpino: tradizioni, sapori, storia, ambiente e cultura, con eventi, laboratori e volontariato. Siamo iscritti al RUNTS dal 31 luglio 2026 (repertorio 177710).<br><a href="${HOME}#attivita">Cosa facciamo</a>` },
    { k: /presidente|direttivo|chi guida/, a: `Il presidente è Alfonso Gerardo Galasso.` },
    { k: /leggi|voce|ingrand|caratter|accessib|non vedo|vista/, a: `Nella barra verde in basso trovi «Leggi la pagina», che legge il testo ad alta voce, e i pulsanti A+ e A− per ingrandire o ridurre il testo. <a href="accessibilita.html">Dichiarazione di accessibilità</a>` },
    { k: /privacy|dati personali|cookie/, a: `Il sito non usa cookie di profilazione. Tutti i dettagli sono nell'<a href="privacy.html">informativa privacy</a>.` },
    { k: /area soci|login|accedere|password|accesso/, a: `I soci entrano dall'<a href="https://gestione.boscovivosalzairpina.it/area-socio">Area soci</a>. Se hai problemi di accesso scrivi a <a href="mailto:${MAIL}">${MAIL}</a>: per sicurezza qui non posso vedere né cambiare dati personali.` },
    { k: /^(ciao|salve|buongiorno|buonasera|grazie)/, a: `Ciao! Sono l'assistente di Bosco Vivo. Posso aiutarti a capire chi siamo, come diventare socio o volontario, gli eventi, il 5×1000 e la storia di Salza.` }
  ];
  const norm = t => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const local = q => {
    const n = norm(q);
    const hits = FAQ.filter(f => f.k.test(n));
    if (hits.length) return hits.slice(0, 2).map(h => h.a).join('<br><br>');
    return `Non ho una risposta precisa a questa domanda. Posso aiutarti su chi siamo, come diventare socio o volontario, eventi, 5×1000, contatti e storia di Salza. Per tutto il resto scrivici a <a href="mailto:${MAIL}">${MAIL}</a>.`;
  };
  const esc = t => t.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // risposta del servizio: testo semplice, con link resi cliccabili solo se puntano ai nostri siti
  const fmt = t => esc(t).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br>')
    .replace(/(https:\/\/(?:gestione\.)?boscovivosalzairpina\.it[^\s<]*?)(?=[.,;:!?)]*(?:\s|<|$))/g, '<a href="$1">$1</a>')
    .replace(/\b((?:info|segreteria)@boscovivosalzairpina\.it)\b/g, '<a href="mailto:$1">$1</a>');

  let box, log, form, input, sendBtn, opener = null, history = [], busy = false;

  const build = () => {
    box = document.createElement('div');
    box.className = 'bva';
    box.hidden = true;
    box.innerHTML = `
      <div class="bva__panel" role="dialog" aria-modal="false" aria-labelledby="bva-title">
        <div class="bva__head">
          <img src="assets/img/logo-96.webp" alt="" width="36" height="36">
          <div><h2 id="bva-title">Assistente di Bosco Vivo</h2><p>Chiedimi dell'associazione, degli eventi o di Salza</p></div>
          <button type="button" class="bva__x" aria-label="Chiudi l'assistente">×</button>
        </div>
        <div class="bva__log" role="log" aria-live="polite"></div>
        <div class="bva__chips">
          <button type="button">Come divento socio?</button>
          <button type="button">Cosa fa Bosco Vivo?</button>
          <button type="button">Come vi sostengo col 5×1000?</button>
          <button type="button">Raccontami la storia di Salza</button>
        </div>
        <form class="bva__form">
          <label class="a11y-sr" for="bva-in">Scrivi la tua domanda</label>
          <textarea id="bva-in" rows="1" maxlength="${MAX_LEN}" placeholder="Scrivi la tua domanda…" autocomplete="off"></textarea>
          <button type="submit" class="bva__send" aria-label="Invia la domanda"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 20.5 21 12 3 3.5v6.6l12 1.9-12 1.9z"/></svg></button>
        </form>
        <p class="bva__note">Risposte automatiche: possono contenere errori. Non scrivere dati personali. Per richieste importanti: <a href="mailto:${MAIL}">${MAIL}</a></p>
      </div>`;
    document.body.appendChild(box);
    log = box.querySelector('.bva__log');
    form = box.querySelector('form');
    input = box.querySelector('textarea');
    sendBtn = box.querySelector('.bva__send');
    box.querySelector('.bva__x').addEventListener('click', close);
    box.querySelectorAll('.bva__chips button').forEach(b => b.addEventListener('click', () => ask(b.textContent)));
    form.addEventListener('submit', e => { e.preventDefault(); ask(input.value); });
    input.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); ask(input.value); } });
    input.addEventListener('input', () => { input.style.height = 'auto'; input.style.height = Math.min(input.scrollHeight, 120) + 'px'; });
    box.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
    add('bot', `Ciao! Sono l'assistente virtuale di <strong>Bosco Vivo</strong>. Come posso aiutarti?`);
  };

  const add = (who, html) => {
    const d = document.createElement('div');
    d.className = 'bva__msg bva__msg--' + who;
    d.innerHTML = html;
    if (who === 'bot' && 'speechSynthesis' in window) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'bva__say';
      b.setAttribute('aria-label', 'Ascolta la risposta');
      b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10v4h4l5 4V6L7 10H3Zm13.5 2a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4Z"/></svg>';
      b.addEventListener('click', () => {
        speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(d.textContent);
        u.lang = 'it-IT';
        const v = speechSynthesis.getVoices().find(x => /^it/i.test(x.lang));
        if (v) u.voice = v;
        speechSynthesis.speak(u);
      });
      d.appendChild(b);
    }
    log.appendChild(d);
    log.scrollTop = log.scrollHeight;
    return d;
  };

  const ask = async raw => {
    const q = (raw || '').trim().slice(0, MAX_LEN);
    if (!q || busy) return;
    input.value = '';
    input.style.height = 'auto';
    box.querySelector('.bva__chips').hidden = true;
    add('me', esc(q));
    history.push({ role: 'user', content: q });
    history = history.slice(-MAX_TURNS * 2);
    busy = true;
    sendBtn.disabled = true;
    const wait = add('bot', '<span class="bva__dots" aria-label="Sto scrivendo"><i></i><i></i><i></i></span>');
    let html = null, reply = null;
    if (API) {
      try {
        const ctl = new AbortController();
        const t = setTimeout(() => ctl.abort(), 25000);
        const r = await fetch(API, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ messages: history, page: location.origin + location.pathname }),
          signal: ctl.signal,
          credentials: 'omit'
        });
        clearTimeout(t);
        if (r.status === 429) html = `Hai fatto molte domande in poco tempo. Riprova tra qualche minuto, oppure scrivici a <a href="mailto:${MAIL}">${MAIL}</a>.`;
        else if (r.ok) { const j = await r.json(); if (j && typeof j.reply === 'string' && j.reply.trim()) { reply = j.reply.trim(); html = fmt(reply); } }
      } catch (e) { /* servizio non raggiungibile: si usano le risposte locali */ }
    }
    if (!html) html = local(q);
    wait.remove();
    add('bot', html);
    history.push({ role: 'assistant', content: reply || html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim() });
    busy = false;
    sendBtn.disabled = false;
    input.focus();
  };

  const open = from => {
    if (!box) build();
    opener = from || document.activeElement;
    box.hidden = false;
    document.body.classList.add('bva-open');
    setTimeout(() => input.focus(), 50);
  };
  const close = () => {
    if (!box) return;
    box.hidden = true;
    document.body.classList.remove('bva-open');
    if (opener && opener.focus) opener.focus();
  };

  window.BV_ASSISTENTE = { open, close };
})();
