(async () => {
  const N = window.NEGOZIO;
  let CAT = window.CATEGORIE || [], P = window.PRODOTTI || [];

  // ---------- catalogo dal database (pannello /admin), se collegato ----------
  if (N.supabaseUrl && N.supabaseKey) {
    document.getElementById("griglia").innerHTML = `<p class="vuoto">Caricamento delle creazioni…</p>`;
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
        misura: p.misura || undefined, descr: p.descr || undefined,
        varianti: p.varianti && p.varianti.length ? p.varianti.map(v => ({ nome: v.nome })) : undefined,
        novita: p.novita, esaurito: p.esaurito,
      }));
    } catch (e) {
      console.warn("Catalogo online non raggiungibile, uso prodotti.js", e);
    }
  }
  // foto del catalogo iniziale = nome file in img/; foto caricate dal pannello = indirizzo completo
  const fotoUrl = f => /^https?:\/\//.test(f) ? f : "img/" + f;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const nomeCat = id => (CAT.find(c => c.id === id) || {}).nome || "";
  const byId = id => P.find(p => p.id === id);

  // ---------- WhatsApp ----------
  const riempi = (modello, valori) => modello.replace(/\{(\w+)\}/g, (_, k) => valori[k] ?? "");
  const waUrl = testo => `https://wa.me/${N.whatsapp || ""}?text=${encodeURIComponent(testo)}`;
  const linkScheda = p => `${location.origin}${location.pathname}#p=${encodeURIComponent(p.id)}`;
  function waProdotto(p, modello) {
    const nome = p.nome + (modello ? ` (${modello})` : "");
    let testo = riempi(N.messaggioProdotto || "Ciao {negozio}! Vorrei qualche informazione su: {prodotto}\n{link}",
      { negozio: N.nome, prodotto: nome, link: linkScheda(p) });
    if (p.esaurito) testo += "\nÈ segnato come esaurito: tornerà disponibile?";
    return waUrl(testo);
  }
  const waGenerico = waUrl(riempi(N.messaggioGenerico || "Ciao {negozio}! Vorrei qualche informazione sulle tue creazioni.", { negozio: N.nome }));
  document.querySelectorAll("[data-wa-generico]").forEach(a => a.href = waGenerico);

  // ---------- testi dal config ----------
  document.querySelectorAll("[data-nome-negozio]").forEach(el => el.textContent = N.nome);
  document.querySelectorAll("[data-sottotitolo]").forEach(el => el.textContent = N.sottotitolo);
  document.title = `${N.nome} — ${N.sottotitolo}`;
  $("#anno").textContent = new Date().getFullYear();

  const contatti = [];
  if (N.whatsapp) contatti.push(`<a href="${waGenerico}" target="_blank" rel="noopener">💬 WhatsApp</a>`);
  if (N.email) contatti.push(`<a href="mailto:${esc(N.email)}">✉️ ${esc(N.email)}</a>`);
  if (N.instagram) contatti.push(`<a href="https://instagram.com/${esc(N.instagram)}" target="_blank" rel="noopener">📷 @${esc(N.instagram)}</a>`);
  if (N.facebook) contatti.push(`<a href="${esc(N.facebook)}" target="_blank" rel="noopener">👍 Facebook</a>`);
  $("#listaContatti").innerHTML = contatti.map(c => `<li>${c}</li>`).join("");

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
    $("#risultati").textContent = lista.length === 1 ? "1 creazione" : `${lista.length} creazioni`;
    $("#griglia").innerHTML = lista.length ? lista.map(card).join("") :
      `<p class="vuoto">Nessuna creazione trovata. Prova un'altra parola oppure <a href="${waGenerico}" target="_blank" rel="noopener">scrivimi</a>: realizzo anche su misura!</p>`;
  }
  function card(p) {
    return `<article class="card">
      <button class="card-img" data-apri="${p.id}" aria-label="Apri ${esc(p.nome)}">
        <img src="${esc(fotoUrl(p.foto[0]))}" alt="${esc(p.nome)}" loading="lazy">
        ${p.novita ? `<span class="badge">Novità</span>` : ""}
        ${p.esaurito ? `<span class="badge badge-esaurito">Esaurito</span>` : ""}
        ${p.foto.length > 1 ? `<span class="n-foto">${p.foto.length} foto</span>` : ""}
      </button>
      <div class="card-body">
        <span class="card-cat">${esc(nomeCat(p.cat))}</span>
        <button class="card-nome" data-apri="${p.id}">${esc(p.nome)}</button>
        ${p.misura ? `<span class="card-misura">${esc(p.misura)}</span>` : ""}
        <div class="card-foot">
          <a class="chiedi" href="${waProdotto(p)}" target="_blank" rel="noopener" aria-label="Chiedi su WhatsApp: ${esc(p.nome)}">
            <svg width="18" height="18" aria-hidden="true"><use href="#ico-wa"/></svg>Chiedi info</a>
        </div>
      </div>
    </article>`;
  }
  $("#griglia").addEventListener("click", e => {
    const a = e.target.closest("[data-apri]"); if (a) apriScheda(a.dataset.apri);
  });

  // ---------- scheda prodotto ----------
  const scheda = $("#scheda");
  let corrente = null, varScelta = null;
  function apriScheda(id) {
    const p = byId(id); if (!p) return;
    corrente = p; varScelta = null;
    $("#schedaCat").textContent = nomeCat(p.cat);
    $("#schedaNome").textContent = p.nome;
    $("#schedaEsaurito").hidden = !p.esaurito;
    $("#schedaMisura").textContent = p.misura ? "Misura: " + p.misura : "";
    $("#schedaDescr").textContent = p.descr || "";
    $("#schedaFoto").alt = p.nome;
    mostraFoto(0);
    $("#schedaMini").innerHTML = p.foto.length > 1 ? p.foto.map((f, i) =>
      `<button data-foto="${i}" aria-label="Foto ${i + 1}"><img src="${esc(fotoUrl(f))}" alt=""></button>`).join("") : "";
    $("#schedaModelli").hidden = !p.varianti;
    $("#schedaVarianti").innerHTML = (p.varianti || []).map((v, i) =>
      `<button type="button" data-var="${i}" aria-pressed="false">${esc(v.nome)}</button>`).join("");
    aggiornaScheda();
    if (location.hash !== "#p=" + encodeURIComponent(p.id)) history.replaceState(null, "", "#p=" + encodeURIComponent(p.id));
    if (!scheda.open) scheda.showModal();
  }
  function mostraFoto(i) {
    $("#schedaFoto").src = fotoUrl(corrente.foto[i]);
    $("#schedaMini").querySelectorAll("button").forEach((b, j) => b.setAttribute("aria-current", i === j));
  }
  function aggiornaScheda() {
    const p = corrente, modello = varScelta == null ? null : p.varianti[varScelta].nome;
    $("#schedaVarianti").querySelectorAll("button").forEach((b, i) => b.setAttribute("aria-pressed", i === varScelta));
    $("#schedaWa").href = waProdotto(p, modello);
    $("#schedaWaTesto").textContent = p.esaurito ? "Chiedi quando torna disponibile" : "Chiedi su WhatsApp";
  }
  scheda.addEventListener("click", e => {
    if (e.target === scheda || e.target.closest("[data-chiudi]")) return scheda.close();
    const f = e.target.closest("[data-foto]"); if (f) return mostraFoto(+f.dataset.foto);
    const v = e.target.closest("[data-var]"); if (v) { varScelta = varScelta === +v.dataset.var ? null : +v.dataset.var; return aggiornaScheda(); }
  });
  scheda.addEventListener("close", () => { if (location.hash.startsWith("#p=")) history.replaceState(null, "", location.pathname + location.search); });

  // link diretto a un prodotto (es. quello arrivato nel messaggio WhatsApp): …/#p=borsa-fiorella
  function daLink() {
    const m = location.hash.match(/^#p=(.+)$/);
    if (m && byId(decodeURIComponent(m[1]))) apriScheda(decodeURIComponent(m[1]));
  }
  window.addEventListener("hashchange", daLink);

  disegna();
  daLink();
})();
