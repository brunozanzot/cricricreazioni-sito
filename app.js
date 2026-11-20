(async () => {
  const N = window.NEGOZIO;
  let CAT = window.CATEGORIE || [], P = window.PRODOTTI || [];

  // ---------- catalogo dal database (pannello /admin), se collegato ----------
  if (N.supabaseUrl && N.supabaseKey) {
    document.getElementById("griglia").innerHTML = `<p class="vuoto">Caricamento del catalogo…</p>`;
    try {
      const h = { apikey: N.supabaseKey, Authorization: "Bearer " + N.supabaseKey };
      const base = N.supabaseUrl.replace(/\/+$/, "") + "/rest/v1/";
      const [rp, rc] = await Promise.all([
        fetch(base + "prodotti?select=*&order=ordine.asc,creato.asc", { headers: h }),
        fetch(base + "categorie?select=*&order=ordine.asc", { headers: h }),
      ]);
      if (!rp.ok || !rc.ok) throw new Error("HTTP " + rp.status + "/" + rc.status);
      const [dp, dc] = await Promise.all([rp.json(), rc.json()]);
      CAT = dc.map(c => ({ id: c.id, nome: c.nome }));
      P = dp.filter(p => p.foto && p.foto.length).map(p => ({
        id: p.id, nome: p.nome, cat: p.cat || "", foto: p.foto,
        prezzo: p.prezzo == null ? null : Number(p.prezzo),
        prezzoTesto: p.prezzo_testo || undefined, misura: p.misura || undefined, descr: p.descr || undefined,
        varianti: p.varianti && p.varianti.length ? p.varianti.map(v => ({ nome: v.nome, prezzo: Number(v.prezzo) })) : undefined,
        novita: p.novita, esaurito: p.esaurito,
      }));
    } catch (e) {
      console.warn("Catalogo online non raggiungibile, uso prodotti.js", e);
    }
  }
  // foto del catalogo iniziale = nome file in img/; foto caricate dal pannello = indirizzo completo
  const fotoUrl = f => /^https?:\/\//.test(f) ? f : "img/" + f;
  const $ = (s, r = document) => r.querySelector(s);
  const euro = n => (Number.isInteger(n) ? n : n.toFixed(2).replace(".", ",")) + " €";
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const nomeCat = id => (CAT.find(c => c.id === id) || {}).nome || "";
  const byId = id => P.find(p => p.id === id);

  // ---------- testi dal config ----------
  document.querySelectorAll("[data-nome-negozio]").forEach(el => el.textContent = N.nome);
  document.querySelectorAll("[data-sottotitolo]").forEach(el => el.textContent = N.sottotitolo);
  document.title = `${N.nome} — ${N.sottotitolo}`;
  $("#anno").textContent = new Date().getFullYear();
  $("#notaSpedizione").textContent = N.notaSpedizione;

  const contatti = [];
  if (N.whatsapp) contatti.push(`<a href="https://wa.me/${N.whatsapp}" target="_blank" rel="noopener">💬 WhatsApp</a>`);
  if (N.email) contatti.push(`<a href="mailto:${esc(N.email)}">✉️ ${esc(N.email)}</a>`);
  if (N.instagram) contatti.push(`<a href="https://instagram.com/${esc(N.instagram)}" target="_blank" rel="noopener">📷 @${esc(N.instagram)}</a>`);
  if (N.facebook) contatti.push(`<a href="${esc(N.facebook)}" target="_blank" rel="noopener">👍 Facebook</a>`);
  $("#listaContatti").innerHTML = contatti.map(c => `<li>${c}</li>`).join("") || "<li>Scrivimi dal carrello con WhatsApp</li>";

  // ---------- prezzi ----------
  const prezzoMin = p => p.varianti ? Math.min(...p.varianti.map(v => v.prezzo)) : p.prezzo;
  const prezzoLabel = p => {
    if (p.varianti) {
      const ps = p.varianti.map(v => v.prezzo);
      return Math.min(...ps) === Math.max(...ps) ? euro(ps[0]) : "da " + euro(Math.min(...ps));
    }
    if (p.prezzo != null) return euro(p.prezzo);
    return p.prezzoTesto || "Prezzo su richiesta";
  };

  // ---------- catalogo ----------
  let catAttiva = "tutti", testo = "";
  const filtri = $("#filtri");
  const conta = id => id === "tutti" ? P.length : P.filter(p => p.cat === id).length;
  filtri.innerHTML = [{ id: "tutti", nome: "Tutti" }, ...CAT].filter(c => conta(c.id))
    .map(c => `<button class="chip" role="tab" data-cat="${c.id}" aria-selected="${c.id === catAttiva}">${esc(c.nome)}<small>${conta(c.id)}</small></button>`).join("");
  filtri.addEventListener("click", e => { const b = e.target.closest("[data-cat]"); if (b) scegliCat(b.dataset.cat); });
  function scegliCat(id) {
    catAttiva = id;
    filtri.querySelectorAll(".chip").forEach(b => b.setAttribute("aria-selected", b.dataset.cat === id));
    filtri.querySelector(`[data-cat="${id}"]`)?.scrollIntoView({ inline: "center", block: "nearest" });
    disegna();
  }
  document.querySelectorAll("[data-vai-cat]").forEach(a => a.addEventListener("click", () => scegliCat(a.dataset.vaiCat)));
  $("#cerca").addEventListener("input", e => { testo = e.target.value.trim().toLowerCase(); disegna(); });

  const norm = s => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  function disegna() {
    const q = norm(testo);
    const lista = P.filter(p => (catAttiva === "tutti" || p.cat === catAttiva) &&
      (!q || norm(`${p.nome} ${nomeCat(p.cat)} ${p.descr || ""}`).includes(q)));
    $("#risultati").textContent = lista.length === 1 ? "1 prodotto" : `${lista.length} prodotti`;
    $("#griglia").innerHTML = lista.length ? lista.map(card).join("") :
      `<p class="vuoto">Nessun prodotto trovato. Prova un'altra parola o scrivimi: realizzo anche su misura!</p>`;
  }
  function card(p) {
    const richiesta = p.prezzo == null && !p.varianti && !p.prezzoTesto;
    return `<article class="card">
      <button class="card-img" data-apri="${p.id}" aria-label="Apri ${esc(p.nome)}">
        <img src="${esc(fotoUrl(p.foto[0]))}" alt="${esc(p.nome)}" loading="lazy">
        ${p.novita ? `<span class="badge">Novità</span>` : ""}
        ${p.foto.length > 1 ? `<span class="n-foto">${p.foto.length} foto</span>` : ""}
      </button>
      <div class="card-body">
        <span class="card-cat">${esc(nomeCat(p.cat))}</span>
        <button class="card-nome" data-apri="${p.id}">${esc(p.nome)}</button>
        ${p.misura ? `<span class="card-misura">${esc(p.misura)}</span>` : ""}
        <div class="card-foot">
          <span class="prezzo ${richiesta || p.prezzoTesto ? "richiesta" : ""}">${esc(prezzoLabel(p))}</span>
          ${p.esaurito ? `<span class="prezzo richiesta">Esaurito</span>` :
            p.varianti ? `<button class="add" data-apri="${p.id}">Scegli</button>` :
            `<button class="add" data-add="${p.id}">${richiesta ? "Chiedi" : "Aggiungi"}</button>`}
        </div>
      </div>
    </article>`;
  }
  $("#griglia").addEventListener("click", e => {
    const a = e.target.closest("[data-apri]"); if (a) return apriScheda(a.dataset.apri);
    const b = e.target.closest("[data-add]"); if (b) aggiungi(b.dataset.add, null, 1);
  });

  // ---------- scheda prodotto ----------
  const scheda = $("#scheda");
  let corrente = null, varScelta = null, qta = 1;
  function apriScheda(id) {
    const p = byId(id); if (!p) return;
    corrente = p; varScelta = p.varianti ? 0 : null; qta = 1;
    $("#schedaCat").textContent = nomeCat(p.cat);
    $("#schedaNome").textContent = p.nome;
    $("#schedaMisura").textContent = p.misura ? "Misura: " + p.misura : "";
    $("#schedaDescr").textContent = p.descr || "";
    $("#schedaFoto").alt = p.nome;
    mostraFoto(0);
    $("#schedaMini").innerHTML = p.foto.length > 1 ? p.foto.map((f, i) =>
      `<button data-foto="${i}" aria-label="Foto ${i + 1}"><img src="${esc(fotoUrl(f))}" alt=""></button>`).join("") : "";
    $("#schedaVarianti").innerHTML = (p.varianti || []).map((v, i) =>
      `<button type="button" data-var="${i}">${esc(v.nome)} · ${euro(v.prezzo)}</button>`).join("");
    aggiornaScheda();
    if (!scheda.open) scheda.showModal();
  }
  function mostraFoto(i) {
    $("#schedaFoto").src = fotoUrl(corrente.foto[i]);
    $("#schedaMini").querySelectorAll("button").forEach((b, j) => b.setAttribute("aria-current", i === j));
  }
  function aggiornaScheda() {
    const p = corrente;
    $("#schedaPrezzo").textContent = p.varianti ? euro(p.varianti[varScelta].prezzo) : prezzoLabel(p);
    $("#schedaVarianti").querySelectorAll("button").forEach((b, i) => b.setAttribute("aria-pressed", i === varScelta));
    $("#schedaQta").textContent = qta;
    const btn = $("#schedaAggiungi");
    btn.disabled = !!p.esaurito;
    btn.textContent = p.esaurito ? "Esaurito" : (p.prezzo == null && !p.varianti ? "Aggiungi e chiedi il prezzo" : "Aggiungi al carrello");
  }
  scheda.addEventListener("click", e => {
    if (e.target === scheda || e.target.closest("[data-chiudi]")) return scheda.close();
    const f = e.target.closest("[data-foto]"); if (f) return mostraFoto(+f.dataset.foto);
    const v = e.target.closest("[data-var]"); if (v) { varScelta = +v.dataset.var; return aggiornaScheda(); }
    const q = e.target.closest("[data-qta]"); if (q) { qta = Math.max(1, Math.min(20, qta + +q.dataset.qta)); return aggiornaScheda(); }
  });
  $("#schedaAggiungi").addEventListener("click", () => { aggiungi(corrente.id, varScelta, qta); scheda.close(); });

  // ---------- carrello ----------
  const KEY = "cricri-carrello";
  let carrello = [];
  try { carrello = JSON.parse(localStorage.getItem(KEY)) || []; } catch { carrello = []; }
  carrello = carrello.filter(r => byId(r.id));
  const salva = () => { try { localStorage.setItem(KEY, JSON.stringify(carrello)); } catch {} };
  const prezzoRiga = r => { const p = byId(r.id); return p.varianti ? p.varianti[r.v].prezzo : p.prezzo; };

  function aggiungi(id, v, q) {
    const p = byId(id); if (!p || p.esaurito) return;
    if (p.varianti && v == null) return apriScheda(id);
    const r = carrello.find(x => x.id === id && x.v === v);
    if (r) r.q = Math.min(20, r.q + q); else carrello.push({ id, v, q });
    salva(); disegnaCarrello();
    const c = $("#contaCarrello"); c.classList.remove("pop"); void c.offsetWidth; c.classList.add("pop");
    toast(`${p.nome}${p.varianti ? " · " + p.varianti[v].nome : ""} aggiunto al carrello`);
  }
  function disegnaCarrello() {
    const n = carrello.reduce((s, r) => s + r.q, 0);
    const c = $("#contaCarrello"); c.textContent = n; c.hidden = !n;
    const body = $("#carrBody");
    $("#carrFoot").hidden = !carrello.length;
    if (!carrello.length) {
      body.innerHTML = `<div class="carr-vuoto"><p>Il carrello è vuoto.</p><button class="btn btn-ghost" style="background:var(--rose)" data-chiudi-carr>Torna al catalogo</button></div>`;
      return;
    }
    body.innerHTML = carrello.map((r, i) => {
      const p = byId(r.id), pr = prezzoRiga(r);
      return `<div class="riga">
        <img src="${esc(fotoUrl(p.foto[0]))}" alt="">
        <div><div class="riga-nome">${esc(p.nome)}</div>
          ${p.varianti ? `<div class="riga-var">${esc(p.varianti[r.v].nome)}</div>` : ""}
          <div class="riga-var">${pr != null ? euro(pr) + " cad." : esc(p.prezzoTesto || "prezzo su richiesta")}</div></div>
        <div class="riga-dx">
          <div class="qta"><button data-riga="${i}" data-d="-1" aria-label="Diminuisci">${r.q === 1 ? "🗑" : "−"}</button><output>${r.q}</output><button data-riga="${i}" data-d="1" aria-label="Aumenta">+</button></div>
          <span class="riga-prezzo">${pr != null ? euro(pr * r.q) : "—"}</span>
        </div></div>`;
    }).join("");
    const tot = carrello.reduce((s, r) => s + (prezzoRiga(r) ?? 0) * r.q, 0);
    const daChiedere = carrello.some(r => prezzoRiga(r) == null);
    $("#carrTotale").textContent = euro(tot) + (daChiedere ? " +" : "");
    $("#carrNotaPrezzo").hidden = !daChiedere;
  }
  $("#carrBody").addEventListener("click", e => {
    if (e.target.closest("[data-chiudi-carr]")) return chiudiCarrello();
    const b = e.target.closest("[data-riga]"); if (!b) return;
    const r = carrello[+b.dataset.riga]; r.q += +b.dataset.d;
    if (r.q <= 0) carrello.splice(+b.dataset.riga, 1); else r.q = Math.min(20, r.q);
    salva(); disegnaCarrello();
  });

  const pannello = $("#carrello"), velo = $("#velo");
  function apriCarrello() { pannello.classList.add("aperto"); pannello.setAttribute("aria-hidden", "false"); velo.hidden = false; document.body.style.overflow = "hidden"; $("#chiudiCarrello").focus(); }
  function chiudiCarrello() { pannello.classList.remove("aperto"); pannello.setAttribute("aria-hidden", "true"); velo.hidden = true; document.body.style.overflow = ""; }
  $("#apriCarrello").addEventListener("click", apriCarrello);
  $("#chiudiCarrello").addEventListener("click", chiudiCarrello);
  velo.addEventListener("click", chiudiCarrello);
  document.addEventListener("keydown", e => { if (e.key === "Escape" && pannello.classList.contains("aperto")) chiudiCarrello(); });

  // ---------- ordine ----------
  function testoOrdine() {
    const righe = carrello.map(r => {
      const p = byId(r.id), pr = prezzoRiga(r);
      const nome = p.nome + (p.varianti ? ` (${p.varianti[r.v].nome})` : "");
      return `• ${r.q} × ${nome} — ${pr != null ? euro(pr * r.q) : (p.prezzoTesto || "prezzo da concordare")}`;
    });
    const tot = carrello.reduce((s, r) => s + (prezzoRiga(r) ?? 0) * r.q, 0);
    const nome = $("#ordNome").value.trim(), note = $("#ordNote").value.trim();
    const daChiedere = carrello.some(r => prezzoRiga(r) == null);
    const out = [`Ciao ${N.nome}! Vorrei ordinare:`, "", ...righe, "",
      `Totale prodotti: ${euro(tot)}${daChiedere ? " + articoli con prezzo da concordare" : ""} (spedizione esclusa)`];
    if (nome || note) out.push("");
    if (nome) out.push(`Nome: ${nome}`);
    if (note) out.push(`Note: ${note}`);
    return out.join("\n");
  }
  $("#avvisoWa").hidden = !!N.whatsapp;
  $("#inviaWa").addEventListener("click", () => {
    if (!carrello.length) return;
    const url = `https://wa.me/${N.whatsapp || ""}?text=${encodeURIComponent(testoOrdine())}`;
    window.open(url, "_blank", "noopener");
  });
  if (N.email) {
    const l = $("#inviaEmail"); l.hidden = false;
    l.addEventListener("click", () => {
      location.href = `mailto:${N.email}?subject=${encodeURIComponent("Ordine dal sito " + N.nome)}&body=${encodeURIComponent(testoOrdine())}`;
    });
  }

  let tt;
  function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("on"), 2200); }

  disegna();
  disegnaCarrello();
})();
