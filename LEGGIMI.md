# Sito Cricri creazioni

Sito vetrina con carrello: il cliente sceglie i prodotti e invia l'ordine già scritto su WhatsApp (o email).
Non serve nessun server né database: sono semplici file da mettere online.

## Pannello di gestione (consigliato)
Dopo averlo attivato seguendo **GUIDA-PANNELLO.md** (nella cartella CRISTINA), i prodotti si gestiscono
da `indirizzo-del-sito/admin`, anche dal telefono: foto, prezzi, esauriti, novità, categorie.
Da quel momento il file `prodotti.js` serve solo come riserva se il database non risponde.

## Cosa modificare a mano

| Cosa | File |
|---|---|
| Nome del negozio, sottotitolo, numero WhatsApp, email, Instagram, testo sulla spedizione | `config.js` |
| Prodotti: nomi, prezzi, misure, foto, categorie, "Novità", "Esaurito" | `prodotti.js` |
| Colori e caratteri | `style.css` (in alto, la sezione `:root`) |
| Foto | cartella `img/` |

**Importante:** prima di pubblicare inserisci il numero WhatsApp in `config.js`
(es. `whatsapp: "393401234567"` — prefisso 39 + numero, senza + né spazi).

### Aggiungere un prodotto
1. Copia la foto nella cartella `img/` (es. `img/borsa-nuova.jpg`).
2. In `prodotti.js` copia una riga esistente e cambia `id`, `nome`, `cat`, `prezzo`, `foto`.
3. Prezzo sconosciuto o da concordare → `prezzo: null`.

## Provarlo sul computer
Apri un terminale nella cartella `CRISTINA` ed esegui:

    python3 -m http.server 8765 -d sito

poi apri http://localhost:8765

## Metterlo online (gratis)
- **Netlify Drop**: vai su app.netlify.com/drop e trascina la cartella `sito`.
- **GitHub Pages**: carica la cartella `sito` in un repository e attiva Pages.
In entrambi i casi puoi poi collegare un dominio tuo (es. cricricreazioni.it, circa 10 €/anno).
