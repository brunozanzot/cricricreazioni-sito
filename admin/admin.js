(() => {
  const N = window.NEGOZIO || {};
  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const euro = n => (Number.isInteger(+n) ? +n : (+n).toFixed(2).replace(".", ",")) + " €";
  const BUCKET = "foto";
  const FOTO_MAX = 1400;   // lato lungo in pixel delle foto caricate

  document.querySelectorAll("[data-nome-negozio]").forEach(el => el.textContent = N.nome || "Il mio negozio");
  const mostra = id => ["vNonConfig", "vLogin", "vApp"].forEach(v => $("#" + v).hidden = v !== id);

  if (!N.supabaseUrl || !N.supabaseKey || !window.supabase) { mostra("vNonConfig"); return; }
  const sb = window.supabase.createClient(N.supabaseUrl, N.supabaseKey);

  // foto del catalogo iniziale = nome file nella cartella img/ del sito; foto caricate = indirizzo completo
  const fotoUrl = f => /^https?:\/\//.test(f) ? f : "../img/" + f;
  const pathDaUrl = url => {
    const m = String(url).match(new RegExp(`/storage/v1/object/public/${BUCKET}/(.+)$`));
    return m ? decodeURIComponent(m[1]) : null;
  };
  const slug = s => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "prodotto";
  const codice = () => Math.random().toString(36).slice(2, 7);
  const leggiPrezzo = v => { const n = parseFloat(String(v).replace(",", ".").replace(/[^\d.]/g, "")); return isFinite(n) && n >= 0 ? Math.round(n * 100) / 100 : null; };

  const traduci = e => {
    const m = (e && (e.message || e.error_description || e.error)) || String(e);
    if (/invalid login/i.test(m)) return "Email o password non corrette.";
    if (/email not confirmed/i.test(m)) return "Email non ancora confermata: confermala da Supabase (Authentication → Users).";
    if (/row-level security|permission denied|not authorized|unauthorized|403/i.test(m)) return "Questo account non ha il permesso di modificare il catalogo.";
    if (/failed to fetch|network/i.test(m)) return "Connessione assente: controlla internet e riprova.";
    if (/payload too large|exceeded the maximum/i.test(m)) return "Foto troppo grande.";
    return m;
  };

  let tt;
  function toast(msg, err) { const t = $("#toast"); t.textContent = msg; t.classList.toggle("err", !!err); t.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("on"), err ? 4500 : 2200); }
  function attesa(testo) { $("#caricamentoTesto").textContent = testo || ""; $("#caricamento").hidden = !testo; }

  // ================= ACCESSO =================
  $("#formLogin").addEventListener("submit", async e => {
    e.preventDefault();
    const btn = $("#loginBtn"), err = $("#loginErr");
    btn.disabled = true; err.hidden = true;
    const { error } = await sb.auth.signInWithPassword({ email: $("#loginEmail").value.trim(), password: $("#loginPwd").value });
    btn.disabled = false;
    if (error) { err.textContent = traduci(error); err.hidden = false; return; }
    $("#loginPwd").value = "";
    avvia();
  });
  $("#esci").addEventListener("click", async () => { await sb.auth.signOut(); mostra("vLogin"); });

  async function avvia() {
    const { data: { session } } = await sb.auth.getSession();
    if (!session) return mostra("vLogin");
    const { data: adm, error } = await sb.from("amministratori").select("email");
    if (error || !adm || !adm.length) {
      await sb.auth.signOut();
      mostra("vLogin");
      const err = $("#loginErr");
      err.textContent = error ? traduci(error) : "Questo account non è tra gli amministratori del sito (vedi la tabella \"amministratori\" su Supabase).";
      err.hidden = false;
      return;
    }
    mostra("vApp");
    await carica();
  }

  // ================= DATI =================
  let prodotti = [], categorie = [];
  async function carica() {
    attesa("Caricamento…");
    const [p, c] = await Promise.all([
      sb.from("prodotti").select("*").order("ordine").order("creato"),
      sb.from("categorie").select("*").order("ordine"),
    ]);
    attesa();
    if (p.error || c.error) return toast(traduci(p.error || c.error), true);
    prodotti = p.data; categorie = c.data;
    disegnaFiltro(); disegnaLista(); disegnaCategorie();
  }
  const nomeCat = id => (categorie.find(c => c.id === id) || {}).nome || "Senza categoria";

  // ================= SCHEDE =================
  document.querySelectorAll("[data-vista]").forEach(b => b.addEventListener("click", () => {
    document.querySelectorAll("[data-vista]").forEach(x => x.setAttribute("aria-selected", x === b));
    $("#pProdotti").hidden = b.dataset.vista !== "prodotti";
    $("#pCategorie").hidden = b.dataset.vista !== "categorie";
  }));

  // ================= LISTA PRODOTTI =================
  function disegnaFiltro() {
    const sel = $("#filtroCat"), v = sel.value;
    sel.innerHTML = `<option value="">Tutte le categorie</option>` +
      categorie.map(c => `<option value="${esc(c.id)}">${esc(c.nome)}</option>`).join("");
    sel.value = categorie.some(c => c.id === v) ? v : "";
  }
  $("#cerca").addEventListener("input", disegnaLista);
  $("#filtroCat").addEventListener("change", disegnaLista);

  const prezzoBreve = p => {
    if (p.varianti && p.varianti.length) return p.varianti.map(v => `${v.nome} ${euro(v.prezzo)}`).join(" · ");
    if (p.prezzo != null) return euro(p.prezzo);
    return p.prezzo_testo || "Su richiesta";
  };
  let visibili = [];
  function disegnaLista() {
    const norm = s => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
    const q = norm($("#cerca").value).trim(), cat = $("#filtroCat").value;
    visibili = prodotti.filter(p => (!cat || p.cat === cat) && (!q || norm(p.nome).includes(q)));
    $("#conteggio").textContent = `${visibili.length} prodott${visibili.length === 1 ? "o" : "i"}` + (visibili.length !== prodotti.length ? ` su ${prodotti.length}` : "");
    $("#lista").innerHTML = visibili.length ? visibili.map((p, i) => `
      <li class="riga">
        <img src="${esc(p.foto[0] ? fotoUrl(p.foto[0]) : "")}" alt="" loading="lazy" data-modifica="${esc(p.id)}">
        <div class="riga-testo" data-modifica="${esc(p.id)}">
          <div class="riga-nome">${esc(p.nome)}</div>
          <div class="riga-info"><span>${esc(nomeCat(p.cat))}</span><span>·</span><span>${esc(prezzoBreve(p))}</span>
            ${p.novita ? `<span class="tag tag-novita">Novità</span>` : ""}${p.esaurito ? `<span class="tag tag-esaurito">Esaurito</span>` : ""}</div>
        </div>
        <div class="frecce">
          <button data-sposta="${i}" data-dir="-1" aria-label="Sposta su" ${i === 0 ? "disabled" : ""}>▲</button>
          <button data-sposta="${i}" data-dir="1" aria-label="Sposta giù" ${i === visibili.length - 1 ? "disabled" : ""}>▼</button>
        </div>
      </li>`).join("") : `<li class="vuoto">Nessun prodotto. Premi "Nuovo prodotto" per aggiungerne uno.</li>`;
  }
  $("#lista").addEventListener("click", async e => {
    const m = e.target.closest("[data-modifica]"); if (m) return apriEditor(m.dataset.modifica);
    const s = e.target.closest("[data-sposta]"); if (!s) return;
    const i = +s.dataset.sposta, j = i + +s.dataset.dir;
    const a = visibili[i], b = visibili[j]; if (!a || !b) return;
    // scambia la posizione dei due prodotti
    let oa = a.ordine, ob = b.ordine;
    if (oa === ob) ob = oa + (j > i ? 1 : -1);
    a.ordine = ob; b.ordine = oa;
    prodotti.sort((x, y) => x.ordine - y.ordine);
    disegnaLista();
    const r = await Promise.all([
      sb.from("prodotti").update({ ordine: a.ordine }).eq("id", a.id),
      sb.from("prodotti").update({ ordine: b.ordine }).eq("id", b.id),
    ]);
    const err = r.find(x => x.error); if (err) { toast(traduci(err.error), true); carica(); }
  });

  // ================= EDITOR =================
  const ed = $("#editor");
  let corrente = null;     // prodotto in modifica (null = nuovo)
  let foto = [];           // [{url}] già online oppure [{file, anteprima}] da caricare
  let modificato = false;
  let nuovoId = null;      // codice del prodotto nuovo, fisso anche se il salvataggio va ripetuto

  function opzioniCategorie(sel) {
    $("#edCat").innerHTML = categorie.map(c => `<option value="${esc(c.id)}">${esc(c.nome)}</option>`).join("") +
      `<option value="__nuova">＋ Nuova categoria…</option>`;
    $("#edCat").value = sel && categorie.some(c => c.id === sel) ? sel : (categorie[0] || {}).id || "__nuova";
  }
  function apriEditor(id) {
    corrente = id ? prodotti.find(p => p.id === id) : null;
    nuovoId = null;
    const p = corrente || { nome: "", cat: $("#filtroCat").value || null, foto: [], novita: true, esaurito: false };
    $("#edTitolo").textContent = corrente ? "Modifica prodotto" : "Nuovo prodotto";
    $("#edNome").value = p.nome || "";
    opzioniCategorie(p.cat);
    const tipo = p.varianti && p.varianti.length ? "varianti" : (corrente && p.prezzo == null) ? "richiesta" : "fisso";
    ed.querySelector(`input[name=tipoPrezzo][value=${tipo}]`).checked = true;
    $("#edPrezzo").value = p.prezzo != null ? String(+p.prezzo).replace(".", ",") : "";
    $("#edPrezzoTesto").value = p.prezzo_testo || "";
    $("#edVarianti").innerHTML = "";
    (p.varianti && p.varianti.length ? p.varianti : [{ nome: "", prezzo: "" }, { nome: "", prezzo: "" }]).forEach(v => aggiungiVariante(v.nome, v.prezzo));
    mostraTipo();
    $("#edMisura").value = p.misura || "";
    $("#edDescr").value = p.descr || "";
    $("#edNovita").checked = !!p.novita;
    $("#edEsaurito").checked = !!p.esaurito;
    foto = p.foto.map(url => ({ url }));
    disegnaFoto();
    $("#edErr").hidden = true;
    $("#elimina").hidden = !corrente;
    modificato = false;
    ed.showModal();
    ed.querySelector(".ed-corpo").scrollTop = 0;
    if (!corrente) setTimeout(() => $("#edNome").focus(), 50);
  }
  $("#nuovo").addEventListener("click", () => apriEditor(null));
  ed.addEventListener("input", () => modificato = true);
  ed.addEventListener("change", () => modificato = true);

  function chiudiEditor(forza) {
    if (!forza && modificato && !confirm("Chiudere senza salvare le modifiche?")) return;
    foto.forEach(f => f.anteprima && URL.revokeObjectURL(f.anteprima));
    ed.close();
  }
  ed.querySelector("[data-annulla]").addEventListener("click", () => chiudiEditor());
  ed.addEventListener("cancel", e => { e.preventDefault(); chiudiEditor(); });

  // --- nuova categoria dal menu ---
  $("#edCat").addEventListener("change", async e => {
    if (e.target.value !== "__nuova") return;
    const nome = (prompt("Nome della nuova categoria:") || "").trim();
    if (!nome) { e.target.value = (categorie[0] || {}).id || ""; return; }
    const c = await creaCategoria(nome);
    opzioniCategorie(c ? c.id : null);
  });

  // --- tipo di prezzo ---
  function mostraTipo() {
    const t = ed.querySelector("input[name=tipoPrezzo]:checked").value;
    ed.querySelectorAll("[data-tipo]").forEach(d => d.hidden = d.dataset.tipo !== t);
  }
  ed.querySelectorAll("input[name=tipoPrezzo]").forEach(r => r.addEventListener("change", mostraTipo));
  function aggiungiVariante(nome = "", prezzo = "") {
    const d = document.createElement("div");
    d.className = "variante";
    d.innerHTML = `<input placeholder="Modello (es. Collana)" value="${esc(nome)}" aria-label="Nome modello">
      <input placeholder="Prezzo €" inputmode="decimal" value="${prezzo === "" ? "" : esc(String(prezzo).replace(".", ","))}" aria-label="Prezzo modello">
      <button type="button" aria-label="Togli modello">✕</button>`;
    d.querySelector("button").addEventListener("click", () => { d.remove(); modificato = true; });
    $("#edVarianti").append(d);
  }
  $("#addVariante").addEventListener("click", () => { aggiungiVariante(); modificato = true; $("#edVarianti").lastElementChild.querySelector("input").focus(); });

  // --- foto ---
  function disegnaFoto() {
    const g = $("#edFoto");
    g.innerHTML = foto.map((f, i) => `
      <div class="foto ${i === 0 ? "prima" : ""}">
        <img src="${esc(f.anteprima || fotoUrl(f.url))}" alt="Foto ${i + 1}">
        ${i === 0 ? `<span class="etichetta">Principale</span>` : ""}
        <div class="comandi">
          <button type="button" data-f="${i}" data-az="su" aria-label="Sposta prima" ${i === 0 ? "disabled" : ""}>◀</button>
          <button type="button" class="togli" data-f="${i}" data-az="togli" aria-label="Togli foto">✕</button>
          <button type="button" data-f="${i}" data-az="giu" aria-label="Sposta dopo" ${i === foto.length - 1 ? "disabled" : ""}>▶</button>
        </div>
      </div>`).join("") +
      `<button type="button" class="foto-aggiungi" id="btnFoto"><b>＋</b>${foto.length ? "Aggiungi foto" : "Carica foto"}</button>`;
  }
  $("#edFoto").addEventListener("click", e => {
    if (e.target.closest("#btnFoto")) return $("#edFile").click();
    const b = e.target.closest("[data-az]"); if (!b) return;
    const i = +b.dataset.f;
    if (b.dataset.az === "togli") { const [f] = foto.splice(i, 1); if (f.anteprima) URL.revokeObjectURL(f.anteprima); }
    else { const j = b.dataset.az === "su" ? i - 1 : i + 1; [foto[i], foto[j]] = [foto[j], foto[i]]; }
    modificato = true; disegnaFoto();
  });
  $("#edFile").addEventListener("change", e => {
    const files = [...e.target.files].filter(f => f.type.startsWith("image/") || /\.(heic|heif)$/i.test(f.name));
    files.forEach(file => foto.push({ file, anteprima: URL.createObjectURL(file) }));
    e.target.value = "";
    if (files.length) { modificato = true; disegnaFoto(); }
  });

  // riduce la foto (le foto del telefono sono enormi) e la converte in JPEG
  async function preparaFoto(file) {
    let img;
    try { img = await createImageBitmap(file); }
    catch {
      img = await new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ko(new Error(`Formato della foto "${file.name}" non supportato da questo browser. Prova a salvarla come JPG.`)); i.src = URL.createObjectURL(file); });
    }
    const w = img.width, h = img.height, k = Math.min(1, FOTO_MAX / Math.max(w, h));
    const c = document.createElement("canvas");
    c.width = Math.round(w * k); c.height = Math.round(h * k);
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(img, 0, 0, c.width, c.height);
    return await new Promise(ok => c.toBlob(ok, "image/jpeg", 0.85));
  }

  // --- salvataggio ---
  $("#formProdotto").addEventListener("submit", async e => {
    e.preventDefault();
    const err = $("#edErr"); err.hidden = true;
    const fail = m => { err.textContent = m; err.hidden = false; err.scrollIntoView({ block: "center", behavior: "smooth" }); };

    const nome = $("#edNome").value.trim();
    if (!nome) return fail("Scrivi il nome del prodotto.");
    if (!foto.length) return fail("Aggiungi almeno una foto.");
    const cat = $("#edCat").value;
    if (!cat || cat === "__nuova") return fail("Scegli una categoria.");

    const tipo = ed.querySelector("input[name=tipoPrezzo]:checked").value;
    let prezzo = null, varianti = null, prezzo_testo = null;
    if (tipo === "fisso") {
      prezzo = leggiPrezzo($("#edPrezzo").value);
      if (prezzo == null) return fail("Scrivi il prezzo (solo il numero, es. 25 oppure 12,50).");
    } else if (tipo === "varianti") {
      varianti = [];
      for (const r of $("#edVarianti").children) {
        const [n, p] = r.querySelectorAll("input");
        if (!n.value.trim() && !p.value.trim()) continue;
        const pr = leggiPrezzo(p.value);
        if (!n.value.trim() || pr == null) return fail("Ogni modello deve avere un nome e un prezzo.");
        varianti.push({ nome: n.value.trim(), prezzo: pr });
      }
      if (!varianti.length) return fail("Aggiungi almeno un modello con il suo prezzo.");
    } else {
      prezzo_testo = $("#edPrezzoTesto").value.trim() || null;
    }

    const id = corrente ? corrente.id : (nuovoId = nuovoId || `${slug(nome)}-${codice()}`);
    const btn = $("#salva"); btn.disabled = true;
    try {
      // 1. carica le foto nuove
      const urls = [];
      const nuove = foto.filter(f => f.file).length;
      let n = 0;
      for (const f of foto) {
        if (!f.file) { urls.push(f.url); continue; }
        attesa(`Carico la foto ${++n} di ${nuove}…`);
        const blob = await preparaFoto(f.file);
        const path = `prodotti/${id}/${Date.now()}-${codice()}.jpg`;
        const { error } = await sb.storage.from(BUCKET).upload(path, blob, { contentType: "image/jpeg", cacheControl: "31536000" });
        if (error) throw error;
        const url = sb.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
        URL.revokeObjectURL(f.anteprima);
        Object.assign(f, { url, file: null, anteprima: null });
        urls.push(url);
      }
      // 2. salva il prodotto
      attesa("Salvataggio…");
      const dati = {
        nome, cat, prezzo, prezzo_testo, varianti, foto: urls,
        misura: $("#edMisura").value.trim() || null,
        descr: $("#edDescr").value.trim() || null,
        novita: $("#edNovita").checked,
        esaurito: $("#edEsaurito").checked,
      };
      let res;
      if (corrente) res = await sb.from("prodotti").update(dati).eq("id", id).select().single();
      else {
        const minimo = prodotti.reduce((m, p) => Math.min(m, p.ordine), 10);
        res = await sb.from("prodotti").insert({ id, ordine: minimo - 10, ...dati }).select().single();
      }
      if (res.error) throw res.error;
      // 3. elimina dallo spazio online le foto tolte
      const tolte = corrente ? corrente.foto.filter(u => !urls.includes(u)).map(pathDaUrl).filter(Boolean) : [];
      if (tolte.length) await sb.storage.from(BUCKET).remove(tolte);

      if (corrente) Object.assign(corrente, res.data); else prodotti.unshift(res.data);
      prodotti.sort((a, b) => a.ordine - b.ordine);
      attesa(); disegnaLista(); disegnaCategorie();
      chiudiEditor(true);
      toast(corrente ? "Modifiche salvate ✓" : "Prodotto aggiunto ✓");
    } catch (x) {
      attesa(); fail(traduci(x));
    } finally { btn.disabled = false; }
  });

  // --- eliminazione ---
  $("#elimina").addEventListener("click", async () => {
    if (!corrente || !confirm(`Eliminare definitivamente "${corrente.nome}"?\nNon si può annullare.`)) return;
    attesa("Elimino…");
    const { error } = await sb.from("prodotti").delete().eq("id", corrente.id);
    if (error) { attesa(); return toast(traduci(error), true); }
    const paths = corrente.foto.map(pathDaUrl).filter(Boolean);
    if (paths.length) await sb.storage.from(BUCKET).remove(paths);
    prodotti = prodotti.filter(p => p !== corrente);
    attesa(); disegnaLista(); disegnaCategorie();
    chiudiEditor(true);
    toast("Prodotto eliminato");
  });

  // ================= CATEGORIE =================
  async function creaCategoria(nome) {
    let id = slug(nome);
    if (categorie.some(c => c.id === id)) id += "-" + codice();
    const ordine = categorie.reduce((m, c) => Math.max(m, c.ordine), 0) + 10;
    const { data, error } = await sb.from("categorie").insert({ id, nome, ordine }).select().single();
    if (error) { toast(traduci(error), true); return null; }
    categorie.push(data);
    disegnaFiltro(); disegnaCategorie();
    toast(`Categoria "${nome}" creata ✓`);
    return data;
  }
  function disegnaCategorie() {
    $("#listaCat").innerHTML = categorie.map((c, i) => {
      const n = prodotti.filter(p => p.cat === c.id).length;
      return `<li class="riga-cat">
        <input value="${esc(c.nome)}" data-rinomina="${esc(c.id)}" aria-label="Nome categoria">
        <small>${n} prodott${n === 1 ? "o" : "i"}</small>
        <div class="frecce">
          <button data-catsposta="${i}" data-dir="-1" aria-label="Sposta su" ${i === 0 ? "disabled" : ""}>▲</button>
          <button data-catsposta="${i}" data-dir="1" aria-label="Sposta giù" ${i === categorie.length - 1 ? "disabled" : ""}>▼</button>
        </div>
        <button class="btn btn-rosso btn-sm" data-catelimina="${esc(c.id)}">Elimina</button>
      </li>`;
    }).join("") || `<li class="vuoto">Nessuna categoria.</li>`;
  }
  $("#formCat").addEventListener("submit", async e => {
    e.preventDefault();
    const nome = $("#nuovaCatNome").value.trim(); if (!nome) return;
    if (await creaCategoria(nome)) $("#nuovaCatNome").value = "";
  });
  $("#listaCat").addEventListener("change", async e => {
    const inp = e.target.closest("[data-rinomina]"); if (!inp) return;
    const c = categorie.find(x => x.id === inp.dataset.rinomina), nome = inp.value.trim();
    if (!nome) { inp.value = c.nome; return; }
    const { error } = await sb.from("categorie").update({ nome }).eq("id", c.id);
    if (error) { inp.value = c.nome; return toast(traduci(error), true); }
    c.nome = nome; disegnaFiltro(); disegnaLista(); toast("Nome aggiornato ✓");
  });
  $("#listaCat").addEventListener("click", async e => {
    const s = e.target.closest("[data-catsposta]");
    if (s) {
      const i = +s.dataset.catsposta, j = i + +s.dataset.dir;
      const a = categorie[i], b = categorie[j]; if (!a || !b) return;
      [a.ordine, b.ordine] = [b.ordine, a.ordine];
      if (a.ordine === b.ordine) b.ordine += j > i ? -1 : 1;
      categorie.sort((x, y) => x.ordine - y.ordine);
      disegnaCategorie(); disegnaFiltro();
      const r = await Promise.all([
        sb.from("categorie").update({ ordine: a.ordine }).eq("id", a.id),
        sb.from("categorie").update({ ordine: b.ordine }).eq("id", b.id),
      ]);
      const err = r.find(x => x.error); if (err) { toast(traduci(err.error), true); carica(); }
      return;
    }
    const d = e.target.closest("[data-catelimina]"); if (!d) return;
    const c = categorie.find(x => x.id === d.dataset.catelimina);
    const n = prodotti.filter(p => p.cat === c.id).length;
    if (n) return toast(`"${c.nome}" contiene ${n} prodott${n === 1 ? "o" : "i"}: spostali in un'altra categoria prima di eliminarla.`, true);
    if (!confirm(`Eliminare la categoria "${c.nome}"?`)) return;
    const { error } = await sb.from("categorie").delete().eq("id", c.id);
    if (error) return toast(traduci(error), true);
    categorie = categorie.filter(x => x !== c);
    disegnaCategorie(); disegnaFiltro(); toast("Categoria eliminata");
  });

  avvia();
})();
