// ============================================================
//  IMPOSTAZIONI DEL NEGOZIO — modifica qui nome, contatti, testi
// ============================================================
window.NEGOZIO = {
  nome: "Cricri creazioni",
  sottotitolo: "Crochet e bigiotteria tessile fatti a mano",

  // Numero WhatsApp che riceve gli ordini: prefisso internazionale + numero,
  // solo cifre, senza "+" né spazi. Esempio: "393401234567"
  whatsapp: "393383979440",

  // Facoltativi: lascia "" per nasconderli
  email: "",
  instagram: "",   // es. "cricri_creazioni" (senza @)
  facebook: "",    // link completo alla pagina

  // Collegamento al database Supabase (pannello di gestione in /admin).
  // Copiali da Supabase → Project Settings → API. Se restano vuoti,
  // il sito usa il catalogo scritto nel file prodotti.js.
  supabaseUrl: "https://ivvfapjtsgkeqkefiirp.supabase.co",
  supabaseKey: "sb_publishable_evaBSZ-zemu4WwT9IYwqKQ_u-jop1mS",   // chiave "anon public" (o "publishable"): è pubblica, si può mettere qui

  // Testo mostrato nel carrello sotto il totale
  notaSpedizione: "Spedizione in tutta Italia o ritiro a mano: costi e modalità di pagamento (bonifico, PayPal, contanti al ritiro) si concordano in chat.",
};
