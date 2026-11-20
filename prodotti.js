// ============================================================
//  CATALOGO PRODOTTI
//  Per ogni prodotto:
//    id        codice unico (non cambiarlo dopo che il sito è online)
//    nome      nome mostrato
//    cat       categoria (vedi elenco CATEGORIE)
//    prezzo    numero in euro, oppure null = "prezzo su richiesta"
//    prezzoTesto  (facoltativo) testo al posto del prezzo, es. "12 – 15 €"
//    varianti  (facoltativo) elenco di scelte con prezzo proprio
//    misura    (facoltativo) es. "45 cm"
//    descr     (facoltativo) breve descrizione
//    foto      elenco di immagini nella cartella img/
//    novita    true = mostra il bollino "Novità"
//    esaurito  true = non si può aggiungere al carrello
// ============================================================

window.CATEGORIE = [
  { id: "natale",     nome: "Natale" },
  { id: "borse",      nome: "Borse" },
  { id: "bimbi",      nome: "Per i bimbi" },
  { id: "casa",       nome: "Segnaposto" },
  { id: "animali",    nome: "Amici a 4 zampe" },
  { id: "collane",    nome: "Collane" },
  { id: "orecchini",  nome: "Orecchini" },
  { id: "bracciali",  nome: "Bracciali" },
  { id: "parure",     nome: "Parure" },
  { id: "accessori",  nome: "Accessori e ciondoli" },
];

window.PRODOTTI = [
  // ---------- NATALE ----------
  { id: "ghirlanda-angelo", nome: "Ghirlanda con angelo", cat: "natale", prezzo: null, novita: true,
    descr: "Ghirlanda all'uncinetto con angioletto, bacche, pigne e lucine.", foto: ["natale-1.jpg"] },
  { id: "angelo-pizzo", nome: "Angelo in pizzo crochet", cat: "natale", prezzo: null, novita: true,
    descr: "Angioletto all'uncinetto in filato bianco, da appendere o appoggiare.", foto: ["natale-2.jpg"] },
  { id: "albero-scozzese", nome: "Alberello con fiocco scozzese", cat: "natale", prezzo: null, novita: true,
    foto: ["natale-3.jpg"] },
  { id: "albero-merry", nome: "Alberello Merry Christmas", cat: "natale", prezzo: null, novita: true,
    descr: "Alberello bianco con stelline dorate, disponibile anche con lucine.", foto: ["natale-4.jpg", "natale-5.jpg"] },
  { id: "alberello", nome: "Alberello", cat: "natale", prezzo: 20, misura: "15 cm", foto: ["crochet-18-0.jpg"] },
  { id: "palline-personalizzate", nome: "Palline personalizzate", cat: "natale", prezzo: 12,
    descr: "Palline all'uncinetto con il nome che preferisci: indicalo nelle note dell'ordine.",
    foto: ["crochet-19-0.jpg", "crochet-19-1.jpg", "crochet-19-2.jpg"] },

  // ---------- CROCHET ----------
  { id: "borsa-fiorella", nome: "Borsa Fiorella", cat: "borse", prezzo: 55, foto: ["crochet-02-0.jpg"] },
  { id: "borsa-clutch-oro", nome: "Borsa clutch oro", cat: "borse", prezzo: 40, foto: ["crochet-03-0.jpg"] },

  { id: "copertina-emma", nome: "Copertina Emma", cat: "bimbi", prezzo: 140, foto: ["crochet-04-0.jpg"] },
  { id: "copertina-arcobaleno", nome: "Copertina Arcobaleno", cat: "bimbi", prezzo: 100, foto: ["crochet-07-0.jpg"] },
  { id: "copertina-andrea", nome: "Copertina Andrea", cat: "bimbi", prezzo: 130, foto: ["crochet-08-0.jpg"] },
  { id: "copertina-marco", nome: "Copertina Marco", cat: "bimbi", prezzo: 140, foto: ["crochet-09-0.jpg"] },
  { id: "copertina-flavia", nome: "Copertina Flavia", cat: "bimbi", prezzo: 140, foto: ["crochet-10-0.jpg"] },
  { id: "copertina-puff", nome: "Copertina puff", cat: "bimbi", prezzo: 140, foto: ["crochet-15-0.jpg"] },
  { id: "unicorno", nome: "Unicorno amigurumi", cat: "bimbi", prezzo: 50,
    foto: ["crochet-05-0.jpg", "crochet-05-1.jpg", "crochet-05-2.jpg"] },
  { id: "dudu", nome: "Dudù", cat: "bimbi", prezzo: 40, foto: ["crochet-06-0.jpg"] },
  { id: "dudu-bunny", nome: "Dudù Bunny", cat: "bimbi", prezzo: 40, foto: ["crochet-11-0.jpg"] },
  { id: "dudu-2", nome: "Dudù (modello 2)", cat: "bimbi", prezzo: 40, foto: ["crochet-14-0.jpg"] },

  { id: "segnaposto-cuore", nome: "Segnaposto Cuore", cat: "casa", prezzo: null,
    foto: ["crochet-12-0.jpg", "crochet-12-1.jpg"] },
  { id: "segnaposto-dream", nome: "Segnaposto Dream", cat: "casa", prezzo: null,
    foto: ["crochet-13-0.jpg", "crochet-13-1.jpg"] },

  { id: "collarino-1", nome: "Collarino rosa", cat: "animali", prezzo: 20, foto: ["crochet-16-0.jpg", "crochet-16-1.jpg"] },
  { id: "collarino-2", nome: "Collarino natalizio", cat: "animali", prezzo: 20, foto: ["crochet-17-0.jpg", "crochet-17-1.jpg"] },
  { id: "appendino-osso", nome: "Appendino osso", cat: "animali", prezzo: 8, foto: ["crochet-20-0.jpg"] },

  // ---------- BIGIOTTERIA TESSILE ----------
  { id: "collana-regina", nome: "Collana Regina", cat: "collane", prezzo: 35, foto: ["bijoux-02-0.jpg"] },
  { id: "collier-nancy", nome: "Collier Nancy", cat: "collane", prezzo: 28, misura: "45 cm", foto: ["bijoux-03-0.jpg"] },
  { id: "collana-strega", nome: "Collana Strega", cat: "collane", prezzo: 20, misura: "42 cm", foto: ["bijoux-04-0.jpg"] },
  { id: "collana-lotus", nome: "Lotus", cat: "collane", foto: ["bijoux-08-0.jpg"],
    varianti: [{ nome: "Collana", prezzo: 22 }, { nome: "Orecchini", prezzo: 15 }] },
  { id: "collana-bubble", nome: "Bubble", cat: "collane", foto: ["bijoux-09-0.jpg"],
    varianti: [{ nome: "Collana", prezzo: 25 }, { nome: "Orecchini", prezzo: 12 }] },
  { id: "collana-sbirulina", nome: "Collana Sbirulina", cat: "collane", prezzo: 25, foto: ["bijoux-11-0.jpg"] },
  { id: "collana-torchon", nome: "Collana Torchon", cat: "collane", prezzo: 28, foto: ["bijoux-12-0.jpg"] },
  { id: "collana-salomon", nome: "Collana Salomon", cat: "collane", prezzo: 18, foto: ["bijoux-14-0.jpg"] },
  { id: "collana-pulcinella", nome: "Collana Pulcinella", cat: "collane", prezzo: 22, foto: ["bijoux-15-0.jpg"] },
  { id: "girotondo", nome: "Girotondo", cat: "collane", prezzo: 18, foto: ["bijoux-16-0.jpg"] },
  { id: "collana-arcobaleno", nome: "Collana Arcobaleno", cat: "collane", prezzo: 25, foto: ["bijoux-17-0.jpg"] },
  { id: "collana-stellantis", nome: "Collana Stellantis", cat: "collane", prezzo: 25, foto: ["bijoux-22-0.jpg"] },
  { id: "collana-medaglione", nome: "Collana medaglione", cat: "collane", prezzo: 38, foto: ["bijoux-24-0.jpg"] },
  { id: "collana-dany", nome: "Collana Dany", cat: "collane", prezzo: 25, misura: "110 cm", foto: ["bijoux-27-0.jpg", "bijoux-27-1.jpg"] },
  { id: "collanina-cat", nome: "Collanina Cat", cat: "collane", prezzo: 18, misura: "40 cm", foto: ["bijoux-28-0.jpg"] },
  { id: "collana-gatto", nome: "Collana Gatto", cat: "collane", prezzo: 22, misura: "90 cm", foto: ["bijoux-29-0.jpg"] },
  { id: "collana-meche", nome: "Collana Mechè", cat: "collane", prezzo: 25, misura: "51 cm", foto: ["bijoux-30-0.jpg"] },
  { id: "stella", nome: "Stella", cat: "collane", misura: "Collana 120 cm",
    foto: ["bijoux-32-0.jpg", "bijoux-32-1.jpg", "bijoux-32-2.jpg"],
    varianti: [{ nome: "Collana", prezzo: 30 }, { nome: "Orecchini", prezzo: 18 }] },
  { id: "collana-marchesa", nome: "Collana Marchesa", cat: "collane", prezzo: 40, misura: "43 cm", foto: ["bijoux-33-0.jpg"] },
  { id: "collana-sottobosco", nome: "Collana Sottobosco", cat: "collane", prezzo: 35, misura: "50 cm", foto: ["bijoux-36-0.jpg"] },
  { id: "collana-bacio", nome: "Collana Bacio", cat: "collane", prezzo: 25, misura: "46 cm, ciondolo 4 cm", foto: ["bijoux-38-0.jpg"] },
  { id: "collana-mezzi-fiori", nome: "Collana Mezzi fiori", cat: "collane", prezzo: 25, foto: ["bijoux-40-0.jpg"] },
  { id: "collana-libellula", nome: "Collana Libellula", cat: "collane", prezzo: 22, misura: "50 cm", foto: ["bijoux-41-0.jpg"] },
  { id: "collana-mughetto", nome: "Collana Mughetto", cat: "collane", prezzo: 22, misura: "70 cm", foto: ["bijoux-42-0.jpg", "bijoux-42-1.jpg"] },
  { id: "collana-grappoli", nome: "Collana Grappoli floreali", cat: "collane", prezzo: 25, misura: "110 cm", foto: ["bijoux-43-0.jpg"] },
  { id: "collana-cuore-sacro", nome: "Collana Cuore sacro", cat: "collane", prezzo: 22, foto: ["bijoux-48-0.jpg"] },
  { id: "collana-ambra", nome: "Collana Ambra", cat: "collane", prezzo: 25, misura: "60 cm", foto: ["bijoux-49-0.jpg"] },

  { id: "orecchini-fiorella", nome: "Orecchini Fiorella", cat: "orecchini", prezzo: 28, foto: ["bijoux-18-0.jpg"] },
  { id: "orecchini-fiore", nome: "Orecchini Fiore", cat: "orecchini", prezzo: 15, foto: ["bijoux-19-0.jpg"] },
  { id: "orecchini-inca", nome: "Orecchini Inca", cat: "orecchini", prezzo: 15, foto: ["bijoux-20-0.jpg"] },
  { id: "orecchini-star", nome: "Orecchini Star", cat: "orecchini", prezzo: 20, foto: ["bijoux-21-0.jpg"] },
  { id: "orecchini-fiocco-neve", nome: "Orecchini Fiocco di neve", cat: "orecchini", prezzo: 18, foto: ["bijoux-35-0.jpg", "bijoux-35-1.jpg"] },
  { id: "orecchini-rex", nome: "Orecchini Rex", cat: "orecchini", prezzo: 18, foto: ["bijoux-37-0.jpg", "bijoux-37-1.jpg"] },

  { id: "bracciale-farfallina", nome: "Bracciale Farfallina", cat: "bracciali", prezzo: 18, misura: "16/18 cm", foto: ["bijoux-05-0.jpg"] },
  { id: "bracciale-grappoli", nome: "Bracciale Grappoli", cat: "bracciali", prezzo: 20, misura: "16 cm", foto: ["bijoux-34-0.jpg", "bijoux-34-1.jpg"] },
  { id: "bracciale-roby", nome: "Bracciale Roby", cat: "bracciali", prezzo: 16, misura: "17 cm", foto: ["bijoux-44-0.jpg"] },
  { id: "bracciale-sole", nome: "Bracciale Sole", cat: "bracciali", prezzo: 20, misura: "17 cm", foto: ["bijoux-45-0.jpg", "bijoux-45-1.jpg"] },
  { id: "bracciale-tizy", nome: "Bracciale Tizy", cat: "bracciali", prezzo: 18, misura: "16 cm", foto: ["bijoux-46-0.jpg"] },
  { id: "bracciale-pulcinella", nome: "Bracciale Pulcinella", cat: "bracciali", prezzo: 18, misura: "16 cm", foto: ["bijoux-47-0.jpg"] },

  { id: "parure-stella", nome: "Collana e orecchini Stella marina", cat: "parure", prezzo: 28, foto: ["bijoux-10-0.jpg"] },
  { id: "parure-impero", nome: "Collana e orecchini Impero", cat: "parure", prezzo: 50, foto: ["bijoux-13-0.jpg"] },
  { id: "parure-rosa", nome: "Parure Rosa", cat: "parure", misura: "Collana 55 cm", foto: ["bijoux-50-0.jpg"],
    varianti: [{ nome: "Collana", prezzo: 22 }, { nome: "Orecchini", prezzo: 18 }] },

  { id: "catenina-occhiali-1", nome: "Catenina occhiali", cat: "accessori", prezzo: 15, foto: ["bijoux-06-0.jpg"] },
  { id: "catenina-occhiali-2", nome: "Catenina occhiali (modello 2)", cat: "accessori", prezzo: 15, foto: ["bijoux-07-0.jpg"] },
  { id: "catenine-occhiali-3", nome: "Catenine occhiali", cat: "accessori", foto: ["bijoux-39-0.jpg"],
    varianti: [{ nome: "68 cm", prezzo: 15 }, { nome: "80 cm", prezzo: 18 }] },
  { id: "portachiavi-quadrifoglio", nome: "Portachiavi Quadrifoglio", cat: "accessori", prezzo: 15, foto: ["bijoux-25-0.jpg"] },
  { id: "charm-corno", nome: "Ciondolo o charm Corno", cat: "accessori", prezzo: null, prezzoTesto: "12 – 15 €",
    descr: "Il prezzo varia in base al modello.", foto: ["bijoux-26-0.jpg"] },
  { id: "ciondolo-fiocco-neve", nome: "Ciondolo Fiocco di neve", cat: "accessori", prezzo: null, foto: ["bijoux-23-0.jpg"] },
  { id: "ciondolo-croce", nome: "Ciondolo Croce", cat: "accessori", prezzo: null, foto: ["bijoux-31-0.jpg"] },
];
