# Sito Cricri creazioni

Sito vetrina senza carrello e senza prezzi: su ogni prodotto c'è il pulsante "Chiedi su WhatsApp" con il messaggio già scritto (nome del prodotto e link alla sua scheda).
Non serve nessun server né database: sono semplici file da mettere online.

## Pannello di gestione (consigliato)
Dopo averlo attivato seguendo **GUIDA-PANNELLO.md** (nella cartella CRISTINA), i prodotti si gestiscono
da `indirizzo-del-sito/admin`, anche dal telefono: foto, modelli, esauriti, novità, categorie.
Da quel momento il file `prodotti.js` serve solo come riserva se il database non risponde.

## Cosa modificare a mano

| Cosa | File |
|---|---|
| Nome del negozio, sottotitolo, numero WhatsApp, email, Instagram, testo sulla spedizione | `config.js` |
| Prodotti: nomi, misure, foto, categorie, "Novità", "Esaurito" | `prodotti.js` |
| Testo dei messaggi WhatsApp già pronti | `config.js` (`messaggioProdotto`, `messaggioGenerico`) |
| Colori e caratteri | `style.css` (in alto, la sezione `:root`) |
| Foto | cartella `img/` |

**Importante:** prima di pubblicare inserisci il numero WhatsApp in `config.js`
(es. `whatsapp: "393401234567"` — prefisso 39 + numero, senza + né spazi).

### Aggiungere un prodotto
1. Copia la foto nella cartella `img/` (es. `img/borsa-nuova.jpg`).
2. In `prodotti.js` copia una riga esistente e cambia `id`, `nome`, `cat`, `foto`.

## Provarlo sul computer
Apri un terminale nella cartella `CRISTINA` ed esegui:

    python3 -m http.server 8765 -d sito

poi apri http://localhost:8765

## Metterlo online (gratis)
- **Netlify Drop**: vai su app.netlify.com/drop e trascina la cartella `sito`.
- **GitHub Pages**: carica la cartella `sito` in un repository e attiva Pages.
In entrambi i casi puoi poi collegare un dominio tuo (es. cricricreazioni.it, circa 10 €/anno).
