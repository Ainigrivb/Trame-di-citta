/* Trame di città - versione di prova (bozza).
   Tutto resta sul telefono di chi gioca (localStorage): niente server, niente condivisione tra giocatori.
   Quando collegheremo Supabase, "trovate" e "foto" diventeranno condivise. */
(function () {
  'use strict';

  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };

  /* ---------- memoria locale ---------- */
  var store = {
    get: function (k, d) {
      try { var v = localStorage.getItem('tdc.' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; }
    },
    set: function (k, v) {
      try { localStorage.setItem('tdc.' + k, JSON.stringify(v)); return true; } catch (e) { return false; }
    }
  };

  /* ---------- testi ---------- */
  var T = {
    it: {
      start: 'Inizia', color_head: 'Colore dello spillo', fun_head: 'Lo sapevi?', fun_ok: 'Continua', fun_again: 'Rileggi la curiosità',
      welcome_title: 'WORKSHOP',
      welcome_intro: 'Quattro pratiche per intrecciare rappresentazioni, indagini, osservazioni e racconti urbani.',
      p1: 'Indagare', p2: 'Leggere e interpretare', p3: 'Esplorare', p4: 'Raccontare',
      join_title: 'Entra nel gioco', nick_label: 'Scegli il tuo nickname', nick_ph: 'Il tuo nickname',
      nick_help: 'Non serve nessuna email.', nick_err: 'Scrivi un nickname di almeno 2 caratteri.', enter: 'Entra',
      tab_hunt: 'Trova le carte', tab_photo: 'Scatta Sanremo',
      drag_hint: 'Trascina per muoverti, tocca un pallino', drag_hint_photo: 'Trascina per muoverti',
      zoom_in: 'Ingrandisci', zoom_out: 'Riduci', close: 'Chiudi',
      cards_found: 'carte trovate', riddle: 'Indovinello', card_ph: 'Foto della carta (segnaposto)',
      mark_found: 'Segna come trovata', found: 'Trovata', found_lc: 'trovata', unmark: 'Non l’ho trovata, annulla',
      add_photo: 'Aggiungi foto', photo_head: 'Foto di un giocatore', no_photos: 'Ancora nessuna foto. Aggiungi la prima!',
      choose_photo: 'Scatta o scegli una foto', pos_head: 'Dove l’hai scattata?',
      pos_hint: 'Tocca la mappa per spostare lo spillo, oppure usa la tua posizione.',
      gps: 'Usa la mia posizione', title_label: 'Titolo', title_ph: 'Dai un titolo alla foto',
      privacy: 'La foto è anonima e visibile a tutti. Non fotografare persone riconoscibili.',
      cancel: 'Annulla', publish: 'Pubblica', report: 'Segnala', reported: 'Segnalazione inviata. Grazie.',
      delete_photo: 'Elimina questa foto', confirm_delete: 'Eliminare questa foto?', untitled: 'Senza titolo',
      need_photo: 'Scegli prima una foto.', gps_denied: 'Non riesco a trovare la tua posizione. Tocca la mappa per posizionare lo spillo.',
      gps_out: 'Sei fuori dall’area della mappa. Tocca la mappa per posizionare lo spillo.',
      mem_full: 'Memoria del telefono piena: elimina qualche foto e riprova.', photo_err: 'Non riesco a leggere questa foto. Prova con un’altra.',
      locating: 'Cerco la tua posizione…'
    },
    en: {
      start: 'Start', color_head: 'Pin colour', fun_head: 'Did you know?', fun_ok: 'Continue', fun_again: 'Read the fun fact again',
      welcome_title: 'WORKSHOP',
      welcome_intro: 'Four practices to interweave representations, investigations, observations and urban stories.',
      p1: 'Investigate', p2: 'Read and interpret', p3: 'Explore', p4: 'Tell',
      join_title: 'Join the game', nick_label: 'Choose your nickname', nick_ph: 'Your nickname',
      nick_help: 'No email needed.', nick_err: 'Enter a nickname of at least 2 characters.', enter: 'Enter',
      tab_hunt: 'Find the cards', tab_photo: 'Shoot Sanremo',
      drag_hint: 'Drag to move around, tap a dot', drag_hint_photo: 'Drag to move around',
      zoom_in: 'Zoom in', zoom_out: 'Zoom out', close: 'Close',
      cards_found: 'cards found', riddle: 'Riddle', card_ph: 'Photo of the card (placeholder)',
      mark_found: 'Mark as found', found: 'Found', found_lc: 'found', unmark: 'I haven’t found it, undo',
      add_photo: 'Add photo', photo_head: 'Photo by a player', no_photos: 'No photos yet. Add the first one!',
      choose_photo: 'Take or choose a photo', pos_head: 'Where did you take it?',
      pos_hint: 'Tap the map to move the pin, or use your location.',
      gps: 'Use my location', title_label: 'Title', title_ph: 'Give your photo a title',
      privacy: 'The photo is anonymous and visible to everyone. Do not photograph recognisable people.',
      cancel: 'Cancel', publish: 'Publish', report: 'Report', reported: 'Report sent. Thank you.',
      delete_photo: 'Delete this photo', confirm_delete: 'Delete this photo?', untitled: 'Untitled',
      need_photo: 'Choose a photo first.', gps_denied: 'I can’t find your location. Tap the map to place the pin.',
      gps_out: 'You are outside the map area. Tap the map to place the pin.',
      mem_full: 'Phone storage is full: delete some photos and try again.', photo_err: 'I can’t read this photo. Try another one.',
      locating: 'Finding your location…'
    }
  };

  var lang = store.get('lang', (navigator.language || 'it').toLowerCase().indexOf('it') === 0 ? 'it' : 'en');
  if (lang !== 'it' && lang !== 'en') lang = 'it';
  function t(k) { return (T[lang] && T[lang][k]) || T.it[k] || k; }

  /* ---------- le 12 carte ---------- */
  var FAM = {
    inc: { c: '#7D7592', ink: '#1F1E45', it: 'Luoghi di incontro e sosta', en: 'Meeting places and rest areas' },
    pat: { c: '#9F7968', ink: '#3E1708', it: 'Patrimonio e costruito', en: 'Heritage and built environment' },
    ver: { c: '#9D9B8B', ink: '#2F301D', it: 'Verde e attrezzature', en: 'Green spaces and facilities' },
    via: { c: '#C6B181', ink: '#4A3606', it: 'Viabilità', en: 'Roads and mobility' }
  };
  var ICON = {
    piazze: 'M5 6h14v12H5z M2 3l3 3 M22 3l-3 3 M2 21l3-3 M22 21l-3-3',
    spiagge: 'M4 12a8 7 0 0 1 16 0z M12 12v9 M8 21h8',
    panoramici: 'M2 19l6-9 4 6 3-4 7 7z M17 5a2 2 0 1 0 .01 0',
    attrazioni: 'M5 21V10h4V5h6v5h4v11z M10 21v-5h4v5 M12 7.5v.5',
    istruzione: 'M3 11l9-6 9 6 M5 11v10h14V11 M10 21v-5h4v5 M12 2v3',
    sanitari: 'M4 4h16v17H4z M12 8v8 M8 12h8',
    verde: 'M12 3a5 5 0 1 1 -.01 0z M12 13v8',
    giardini: 'M3 20V10l7-4 7 4v10z M7 20v-4h4v4 M21 20v-6 M21 11a2.5 2.5 0 1 0 .01 0',
    sport: 'M3 6h18v12H3z M12 6v12 M12 9.5a2.5 2.5 0 1 0 .01 0',
    mobveloce: 'M6 3L3 21 M18 3l3 18 M12 4v3 M12 10v4 M12 17v4',
    moblenta: 'M4 20c10 0 2-8 8-8s-2-8 8-8 M4 20h.01',
    parcheggi: 'M12 3a9 9 0 1 0 .01 0z M9.5 17V7.5h3a2.5 2.5 0 0 1 0 5h-3'
  };
  /* x, y = pixel della mappa (3600 x 2543, MAPPA_APP aggiornata il 16/12). Abbinamento edificio -> tema scelto liberamente. */
  var CARDS = [
    { id: 'hotelparis', x: 763, y: 1922, f: 'via', it: 'Parcheggi', en: 'Parking', d: ICON.parcheggi, mon: 'Hotel Paris',
      r: 'Tra eleganza e storia mi puoi ammirare, vicino all’ingresso la carta dovrai cercare!' },
    { id: 'exstazione', x: 910, y: 1970, f: 'via', it: 'Mobilità lenta', en: 'Slow mobility', d: ICON.moblenta, mon: 'Ex Stazione',
      r: 'Un tempo qui partivano tanti viaggiatori, cerca vicino alle vecchie tracce dei loro ricordi!' },
    { id: 'casino', x: 913, y: 1777, f: 'via', it: 'Mobilità veloce e infrastrutture', en: 'Fast mobility and infrastructure', d: ICON.mobveloce, mon: 'Casinò',
      r: 'Tra fortuna e grandi emozioni, cerca vicino alle sue eleganti decorazioni!' },
    { id: 'mercato', x: 1006, y: 1426, f: 'pat', it: 'Luoghi per l’istruzione', en: 'Places of education', d: ICON.istruzione, mon: 'Mercato Annonario',
      r: 'Tra profumi, colori e bancarelle, cerca vicino all’ingresso: la carta è lì che ti aspetta!' },
    { id: 'brigida', x: 1154, y: 1330, f: 'inc', it: 'Punti panoramici', en: 'Viewpoints', d: ICON.panoramici, mon: 'Piazza Santa Brigida',
      r: 'Nel cuore della Pigna sono arrivato, cerca dove un gradino ti ha accompagnato!' },
    { id: 'sansiro', x: 1094, y: 1611, f: 'ver', it: 'Attrezzature sportive', en: 'Sports facilities', d: ICON.sport, mon: 'Piazza San Siro',
      r: 'Tra storia e campane mi puoi trovare, vicino alla chiesa dovrai guardare!' },
    { id: 'tecla', x: 1531, y: 1893, f: 'inc', it: 'Spiagge', en: 'Beaches', d: ICON.spiagge, mon: 'Forte di Santa Tecla',
      r: 'Un’antica fortezza sul mare si affaccia, cerca vicino al suo ingresso e troverai la traccia!' },
    { id: 'ariston', x: 1536, y: 1502, f: 'pat', it: 'Attrazioni', en: 'Attractions', d: ICON.attrazioni, mon: 'Teatro Ariston',
      r: 'Qui le canzoni fanno emozionare, vicino alla grande entrata dovrai cercare!' },
    { id: 'colombo', x: 1605, y: 1412, f: 'inc', it: 'Piazze', en: 'Squares', d: ICON.piazze, mon: 'Piazza Colombo',
      r: 'Nel cuore di Sanremo c’è una piazza speciale, cerca vicino alla fontana principale!' },
    { id: 'santuario', x: 1028, y: 919, f: 'pat', it: 'Servizi sanitari', en: 'Health services', d: ICON.sanitari, mon: 'Santuario Nostra Signora Assunta',
      r: 'Per arrivare quassù hai fatto un po’ di salita, cerca lungo la scalinata la tua prossima partita!' },
    { id: 'ormond', x: 2778, y: 811, f: 'ver', it: 'Giardini e ville', en: 'Gardens and villas', d: ICON.giardini, mon: 'Villa Ormond',
      r: 'Tra alberi e vialetti passeggiare è un piacere, cerca vicino a una panchina per poter vincere!' },
    { id: 'nobel', x: 3023, y: 1003, f: 'ver', it: 'Verde urbano', en: 'Urban green', d: ICON.verde, mon: 'Villa Nobel',
      r: 'Qui visse un uomo di grande ingegno, cerca vicino alla villa e troverai il tuo segno!' }
  ];

  /* curiosità mostrate quando si segna una carta come trovata (fonti: italia.it, sanremostoria.it, MiC, nobelprize.org) */
  var FUN = {
    hotelparis: { it: "Le palme del lungomare qui davanti sono un regalo: le donò alla città la zarina di Russia Maria Aleksandrovna, dopo l'inverno 1874–75 passato a Sanremo. Per ringraziarla, la passeggiata prese il suo nome: Corso Imperatrice.", en: "The palm trees on the seafront right here were a gift: Empress Maria Alexandrovna of Russia gave them to the town after spending the winter of 1874–75 in Sanremo. To thank her, the promenade was named after her: Corso Imperatrice." },
    exstazione: { it: "Dove oggi passano bici e pedoni, dal 1872 correvano i treni lungo il mare. Quando la ferrovia è stata spostata più a monte, i vecchi binari sono diventati una pista ciclabile, e la stazione un punto con bar e noleggio bici.", en: "Where bikes and walkers pass today, trains ran along the sea from 1872. When the railway was moved inland, the old track became a cycle path, and the station a stop with a café and bike hire." },
    casino: { it: "Il 29 gennaio 1951, nel Salone delle Feste di questo Casinò, nacque il Festival di Sanremo. Solo tre cantanti in gara, diretta alla radio, niente tv. Vinse Nilla Pizzi con «Grazie dei fiori».", en: "On 29 January 1951, in this Casino's ballroom, the Sanremo Festival was born. Only three singers took part, it was broadcast on radio, no TV. Nilla Pizzi won with “Grazie dei fiori”." },
    mercato: { it: "Il Mercato Annonario è degli anni Cinquanta. Tra un banco del pesce e uno di frutta c'è una piccola biblioteca dove si prende un libro e se ne lascia un altro, e il primo piano è stato trasformato in spazi per la didattica. Una carta Istruzione al mercato, quindi, non è poi così strana!", en: "The covered market dates from the 1950s. Between the fish and fruit stalls there's a tiny library where you take a book and leave another, and the first floor has been turned into teaching spaces. So an Education card at the market isn't that strange after all!" },
    brigida: { it: "La città vecchia si chiama Pigna perché, vista dall'alto, le sue case strette in cerchi ricordano le squame di una pigna. D'estate questa piazzetta diventa un cinema all'aperto.", en: "The old town is called Pigna (pine cone) because, seen from above, its houses packed in rings look like the scales of a pine cone. In summer this little square turns into an open-air cinema." },
    sansiro: { it: "San Siro è il luogo di culto più antico di Sanremo: la chiesa di oggi è del XII secolo ed è stata costruita sui resti di una chiesetta paleocristiana. Il campanile, danneggiato nella Seconda guerra mondiale, è stato ricostruito.", en: "San Siro is the oldest place of worship in Sanremo: today's church dates from the 12th century and was built on the remains of an early Christian chapel. The bell tower, damaged in the Second World War, was rebuilt." },
    tecla: { it: "Questo forte non fu costruito per difendere Sanremo dal mare, ma per tenere d'occhio i sanremesi! Genova lo fece innalzare nel 1755–56 dopo la rivolta del 1753. Poi è diventato caserma e, fino al 1997, carcere.", en: "This fort wasn't built to defend Sanremo from the sea, but to keep an eye on the people of Sanremo! Genoa had it built in 1755–56 after the 1753 uprising. Later it became a barracks and, until 1997, a prison." },
    ariston: { it: "Il 31 maggio 1963 l'Ariston aprì con un film: «Gli ammutinati del Bounty» con Marlon Brando. Il nome viene dal greco e vuol dire «il migliore» (e ricorda il fondatore, Aristide Vacchino). Il Festival è arrivato qui solo nel 1977.", en: "On 31 May 1963 the Ariston opened with a film: “Mutiny on the Bounty” with Marlon Brando. The name comes from Greek and means “the best” (and recalls the founder, Aristide Vacchino). The Festival only moved here in 1977." },
    colombo: { it: "Nel 1924 da questa piazza passava il primo Circuito automobilistico di Sanremo: auto da corsa dove oggi ci si siede a prendere un caffè.", en: "In 1924 the first Sanremo motor-racing circuit ran through this square: racing cars where people now sit for a coffee." },
    santuario: { it: "Il santuario della Madonna della Costa ha origini antichissime: si parla di una chiesa già intorno al 1361. La sua cupola, alta circa 50 metri, da sempre è un punto di riferimento anche per chi naviga.", en: "The sanctuary of the Madonna della Costa is very old: a church is mentioned here around 1361. Its dome, about 50 metres high, has always been a landmark for sailors too." },
    ormond: { it: "La villa di prima fu gravemente danneggiata dal terremoto del 1887, e la famiglia svizzera Ormond, che produceva sigari, ne fece costruire una nuova. Tra gli ospiti illustri ci fu anche l'imperatrice Elisabetta d'Austria, la famosa Sissi.", en: "The earlier villa was badly damaged by the 1887 earthquake, so the Swiss Ormond family, cigar makers, built a new one. Among its famous guests was Empress Elisabeth of Austria, the famous Sissi." },
    nobel: { it: "Alfred Nobel, l'inventore della dinamite e del Premio Nobel, visse qui dal 1891 e qui morì nel 1896. Nel giardino c'è ancora un cannone che usava per i suoi esperimenti sulla gittata!", en: "Alfred Nobel, inventor of dynamite and founder of the Nobel Prize, lived here from 1891 and died here in 1896. The garden still has a cannon he used for his range experiments!" }
  };

  /* ---------- georeferenziazione ortofoto ----------
     Immagine 2576 x 1547 px (bozza dell'autrice, 16/12 sera, solo Sanremo). Georiferita confrontandola con le
     ortofoto precedenti (file .pgw, EPSG:3857): pixel -> metri Web Mercator con una trasformazione affine. Circa 2 m per pixel. */
  var GEO = { a: 1.9730137109, b: -0.0043261489, c: 863518.7336590631,
              d: 0.0002311368, e: -1.9755239653, f: 5439176.959099444, W: 2576, H: 1547, R: 6378137 };
  function lonLatToPx(lon, lat) {
    var X = lon * Math.PI / 180 * GEO.R - GEO.c;
    var Y = Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360)) * GEO.R - GEO.f;
    var det = GEO.a * GEO.e - GEO.b * GEO.d;
    return { x: (GEO.e * X - GEO.b * Y) / det, y: (GEO.a * Y - GEO.d * X) / det };
  }
  function pxToLonLat(px, py) {
    var X = GEO.a * px + GEO.b * py + GEO.c;
    var Y = GEO.d * px + GEO.e * py + GEO.f;
    return {
      lon: X / GEO.R * 180 / Math.PI,
      lat: (2 * Math.atan(Math.exp(Y / GEO.R)) - Math.PI / 2) * 180 / Math.PI
    };
  }

  /* ---------- mappa trascinabile con zoom ---------- */
  function MapView(vp, world, pinsBox, opt) {
    this.vp = vp; this.world = world; this.pinsBox = pinsBox; this.o = opt;
    this.s = opt.scale; this.tx = 0; this.ty = 0;
    this.ptrs = {}; this.n = 0; this.moved = false; this.placed = false;
    var self = this;
    vp.addEventListener('pointerdown', function (e) { self.down(e); });
    vp.addEventListener('pointermove', function (e) { self.move(e); });
    vp.addEventListener('pointerup', function (e) { self.up(e); });
    vp.addEventListener('pointercancel', function (e) { self.up(e); });
    vp.addEventListener('wheel', function (e) {
      e.preventDefault();
      self.zoomTo(e.clientX, e.clientY, self.s * (e.deltaY < 0 ? 1.15 : 1 / 1.15));
    }, { passive: false });
    if (window.ResizeObserver) new ResizeObserver(function () { self.apply(); }).observe(vp);
  }
  MapView.prototype.rect = function () { return this.vp.getBoundingClientRect(); };
  MapView.prototype.fullH = function () { return this.o.h + (this.o.padBottom || 0); };
  MapView.prototype.minScale = function () {
    var r = this.rect();
    /* l'immagine copre sempre tutto lo schermo: niente sfondo oltre i bordi */
    return Math.max(r.width / this.o.w, r.height / this.fullH());
  };
  MapView.prototype.apply = function () {
    var r = this.rect();
    if (!r.width) return;
    if (!this.placed) { this.placed = true; if (this.o.onFirst) this.o.onFirst(this, r); }
    this.s = Math.min(this.o.maxScale, Math.max(this.minScale(), this.s));
    var W = this.o.w * this.s, H = this.fullH() * this.s;
    this.tx = W <= r.width ? (r.width - W) / 2 : Math.min(0, Math.max(r.width - W, this.tx));
    this.ty = H <= r.height ? (r.height - H) / 2 : Math.min(0, Math.max(r.height - H, this.ty));
    this.world.style.transform = 'translate(' + this.tx + 'px,' + this.ty + 'px) scale(' + this.s + ')';
    this.place();
  };
  MapView.prototype.place = function () {
    var kids = this.pinsBox.children;
    for (var i = 0; i < kids.length; i++) {
      var k = kids[i];
      if (k.dataset.x === undefined) continue;
      k.style.transform = 'translate(' + (k.dataset.x * this.s + this.tx) + 'px,' + (k.dataset.y * this.s + this.ty) + 'px)';
    }
  };
  MapView.prototype.zoomTo = function (cx, cy, ns) {
    var r = this.rect();
    ns = Math.min(this.o.maxScale, Math.max(this.minScale(), ns));
    var wx = (cx - r.left - this.tx) / this.s, wy = (cy - r.top - this.ty) / this.s;
    this.s = ns; this.tx = cx - r.left - wx * ns; this.ty = cy - r.top - wy * ns;
    this.apply();
  };
  MapView.prototype.zoomBy = function (f) {
    var r = this.rect(); this.zoomTo(r.left + r.width / 2, r.top + r.height / 2, this.s * f);
  };
  MapView.prototype.centerOn = function (x, y, fx, fy) {
    var r = this.rect();
    this.tx = r.width * (fx === undefined ? 0.5 : fx) - x * this.s;
    this.ty = r.height * (fy === undefined ? 0.5 : fy) - y * this.s;
    this.apply();
  };
  MapView.prototype.toWorld = function (cx, cy) {
    var r = this.rect();
    return { x: (cx - r.left - this.tx) / this.s, y: (cy - r.top - this.ty) / this.s };
  };
  MapView.prototype.down = function (e) {
    this.ptrs[e.pointerId] = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY };
    this.n = Object.keys(this.ptrs).length;
    if (this.n === 1) this.moved = false;
    this.start = { tx: this.tx, ty: this.ty };
    if (this.n === 2) {
      this.moved = true;
      this.pinch0 = this.dist(); this.pinchS = this.s;
      try { this.vp.setPointerCapture(e.pointerId); } catch (err) {}
    }
  };
  MapView.prototype.pts = function () {
    var self = this; return Object.keys(this.ptrs).map(function (k) { return self.ptrs[k]; });
  };
  MapView.prototype.dist = function () {
    var p = this.pts(); return Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) || 1;
  };
  MapView.prototype.move = function (e) {
    var p = this.ptrs[e.pointerId];
    if (!p) return;
    p.x = e.clientX; p.y = e.clientY;
    if (this.n >= 2) {
      var q = this.pts();
      this.zoomTo((q[0].x + q[1].x) / 2, (q[0].y + q[1].y) / 2, this.pinchS * this.dist() / this.pinch0);
      return;
    }
    var dx = p.x - p.sx, dy = p.y - p.sy;
    if (!this.moved) {
      if (Math.hypot(dx, dy) < 6) return;
      this.moved = true;
      try { this.vp.setPointerCapture(e.pointerId); } catch (err) {}
    }
    this.tx = this.start.tx + dx; this.ty = this.start.ty + dy;
    this.apply();
  };
  MapView.prototype.up = function (e) {
    var had = !!this.ptrs[e.pointerId];
    delete this.ptrs[e.pointerId];
    this.n = Object.keys(this.ptrs).length;
    if (this.n === 1) {
      var p = this.pts()[0]; p.sx = p.x; p.sy = p.y; this.start = { tx: this.tx, ty: this.ty };
      return;
    }
    if (this.n === 0 && had && !this.moved && e.type === 'pointerup' && this.o.onTap && !(e.target.closest && e.target.closest('button'))) {
      var w = this.toWorld(e.clientX, e.clientY);
      this.o.onTap(w.x, w.y);
    }
  };

  /* ---------- stato ---------- */
  var found = store.get('found', {});
  var photos = store.get('photos', []);
  var pinFamSaved = store.get('pinFam', 'inc');
  var reported = store.get('reported', {});
  var selHunt = null, selPhoto = null, adding = false, tempPos = null, chosenImg = null;
  var huntMV = null, photoMV = null, currentView = 'splash';

  var CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="#4D4F31" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l4 4 10-10"></path></svg>';

  function famName(c) { return FAM[c.f][lang]; }
  function cardName(c) { return c[lang]; }

  /* ---------- testi e lingua ---------- */
  function applyLang() {
    document.documentElement.lang = lang;
    $$('[data-i18n]').forEach(function (el) { el.textContent = t(el.getAttribute('data-i18n')); });
    $$('[data-i18n-ph]').forEach(function (el) { el.setAttribute('placeholder', t(el.getAttribute('data-i18n-ph'))); });
    $$('[data-i18n-aria]').forEach(function (el) { el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria'))); });
    $$('.lang button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.lang === lang)); });
    refreshHuntPins(); renderProgress(); renderHuntSheet(); renderPhotoPins(); renderViewSheet(); renderColorPick();
  }

  /* ---------- navigazione ---------- */
  function show(name) {
    currentView = name;
    $$('.view').forEach(function (v) { v.classList.toggle('active', v.id === 'view-' + name); });
    $('#tabs').hidden = (name === 'welcome' || name === 'splash');
    $('#top').hidden = (name === 'splash');
    if (name === 'splash') { var sp = $('#view-splash'); sp.classList.remove('play'); void sp.offsetWidth; sp.classList.add('play'); }
    $$('#tabs button').forEach(function (b) {
      if (b.dataset.tab === name) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
    if (name === 'hunt' && huntMV) huntMV.apply();
    if (name === 'photo' && photoMV) photoMV.apply();
    try { history.replaceState(null, '', '#' + name); } catch (e) {}
  }

  /* ---------- apertura ---------- */
  $('#sp-start').addEventListener('click', function () { show('welcome'); });

  /* ---------- pagina 1 ---------- */
  var nickInput = $('#nick');
  nickInput.value = store.get('nick', '');
  $('#join').addEventListener('submit', function (e) {
    e.preventDefault();
    var v = nickInput.value.replace(/\s+/g, ' ').trim();
    if (v.length < 2) { $('#nick-err').textContent = t('nick_err'); nickInput.focus(); return; }
    $('#nick-err').textContent = '';
    store.set('nick', v);
    show('hunt');
  });
  nickInput.addEventListener('input', function () { $('#nick-err').textContent = ''; });

  /* ---------- pagina 2: trova le carte ---------- */
  function buildHuntPins() {
    var box = $('#hunt-pins');
    CARDS.forEach(function (c) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'pin'; b.dataset.id = c.id; b.dataset.x = c.x; b.dataset.y = c.y;
      b.innerHTML = '<span class="dot"></span>';
      b.addEventListener('click', function () { selectHunt(c.id); });
      box.appendChild(b);
    });
  }
  function refreshHuntPins() {
    CARDS.forEach(function (c) {
      var b = $('#hunt-pins [data-id="' + c.id + '"]');
      if (!b) return;
      var f = !!found[c.id];
      b.className = 'pin' + (f ? ' found' : '') + (selHunt === c.id ? ' sel' : '');
      b.style.setProperty('--c', FAM[c.f].c);
      b.setAttribute('aria-label', c.mon + ' – ' + cardName(c) + (f ? ' (' + t('found_lc') + ')' : ''));
      b.firstChild.innerHTML = f ? CHECK : '';
    });
  }
  function renderProgress() {
    $('#progress').textContent = Object.keys(found).filter(function (k) { return found[k]; }).length + ' / 12 ' + t('cards_found');
  }
  function renderHuntSheet() {
    var sheet = $('#hunt-sheet');
    var c = CARDS.filter(function (x) { return x.id === selHunt; })[0];
    sheet.classList.toggle('open', !!c);
    if (!c) return;
    var fam = FAM[c.f];
    $('#s-dot').style.background = fam.c;
    $('#s-fam').textContent = famName(c);
    $('#s-fam').parentNode.style.color = fam.ink;
    $('#s-card').style.setProperty('--cc', fam.c);
    $('#s-ctitle').textContent = cardName(c);
    $('#s-ctitle').style.color = fam.ink;
    $('#s-icon').setAttribute('d', c.d);
    $('.card-ico', sheet).setAttribute('stroke', fam.ink);
    $('#s-mon').textContent = c.mon;
    $('#s-mon').style.color = fam.ink;
    $('#s-riddle').textContent = c.r;
    var f = !!found[c.id];
    $('#s-mark').hidden = f; $('#s-done').hidden = !f; $('#s-unmark').hidden = !f; $('#s-again').hidden = !f || !FUN[c.id];
  }
  function selectHunt(id) {
    selHunt = id;
    var c = CARDS.filter(function (x) { return x.id === id; })[0];
    refreshHuntPins(); renderHuntSheet();
    if (c && huntMV) huntMV.centerOn(c.x, c.y, 0.5, 0.22);
  }
  function closeHunt() { selHunt = null; refreshHuntPins(); renderHuntSheet(); }
  $('#s-close').addEventListener('click', closeHunt);
  $('#s-mark').addEventListener('click', function () {
    if (!selHunt) return; found[selHunt] = true; store.set('found', found);
    refreshHuntPins(); renderProgress(); renderHuntSheet();
    showFun(selHunt);
  });
  /* postilla con la curiosità sul luogo */
  function showFun(id) {
    var c = CARDS.filter(function (x) { return x.id === id; })[0], f = FUN[id];
    if (!c || !f) return;
    var box = $('#fun');
    box.style.setProperty('--fc', FAM[c.f].c);
    $('#fun-place').textContent = c.mon;
    $('#fun-text').textContent = f[lang] || f.it;
    box.hidden = false;
    box.classList.remove('show'); void box.offsetWidth; box.classList.add('show');
    setTimeout(function () { $('#fun-ok').focus(); }, 50);
  }
  function hideFun() { $('#fun').hidden = true; }
  $('#fun-ok').addEventListener('click', hideFun);
  $('#fun').addEventListener('click', function (e) { if (e.target.id === 'fun') hideFun(); });
  $('#s-again').addEventListener('click', function () { if (selHunt) showFun(selHunt); });
  $('#s-unmark').addEventListener('click', function () {
    if (!selHunt) return; delete found[selHunt]; store.set('found', found);
    refreshHuntPins(); renderProgress(); renderHuntSheet();
  });
  $('#hz-in').addEventListener('click', function () { huntMV.zoomBy(1.4); });
  $('#hz-out').addEventListener('click', function () { huntMV.zoomBy(1 / 1.4); });

  /* ---------- pagina 3: scatta sanremo ---------- */
  /* spillo: testa tonda del colore scelto da chi pubblica (una delle 4 famiglie), ago sottile */
  function spillo(f) {
    var fam = FAM[f] || FAM.inc;
    return '<svg width="28" height="50" viewBox="0 0 28 50" aria-hidden="true">' +
      '<ellipse cx="14" cy="47" rx="6" ry="2.2" fill="#000000" opacity="0.45"></ellipse>' +
      '<path d="M14 24 L14 47" stroke="#1A1A1A" stroke-width="2.4" stroke-linecap="round"></path>' +
      '<circle cx="14" cy="13" r="11.5" fill="' + fam.c + '" stroke="#FFFFFF" stroke-width="2"></circle>' +
      '<circle cx="10" cy="9" r="2.8" fill="#FFFFFF" opacity="0.45"></circle></svg>';
  }
  var FAM_ORDER = ['ver', 'via', 'pat', 'inc'];
  var pinFam = 'inc';

  function renderPhotoPins() {
    var box = $('#photo-pins');
    $$('.ppin[data-id]', box).forEach(function (n) { n.remove(); });
    photos.forEach(function (p, i) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'ppin' + (selPhoto === p.id ? ' sel' : ''); b.dataset.id = p.id;
      b.dataset.x = p.x; b.dataset.y = p.y;
      b.setAttribute('aria-label', (p.title || t('untitled')) + ' (' + (i + 1) + ')');
      b.innerHTML = spillo(p.f);
      if (adding) { b.style.pointerEvents = 'none'; b.style.opacity = '.7'; }
      b.addEventListener('click', function () { selectPhoto(p.id); });
      box.insertBefore(b, $('#temp-pin'));
    });
    $('#no-photos').hidden = photos.length > 0 || adding;
    if (photoMV) photoMV.place();
  }
  function fmtDate(ts) {
    try { return new Date(ts).toLocaleString(lang === 'it' ? 'it-IT' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' }); }
    catch (e) { return new Date(ts).toLocaleString(); }
  }
  function renderViewSheet() {
    var p = photos.filter(function (x) { return x.id === selPhoto; })[0];
    $('#view-sheet').classList.toggle('open', !!p && !adding);
    if (!p) return;
    $('#v-img').src = p.img;
    $('#v-img').alt = p.title || t('untitled');
    $('#v-title').textContent = p.title || t('untitled');
    $('#v-date').textContent = fmtDate(p.ts);
    var rep = !!reported[p.id];
    $('#v-report').hidden = rep; $('#v-reported').hidden = !rep;
  }
  function selectPhoto(id) {
    selPhoto = id;
    var p = photos.filter(function (x) { return x.id === id; })[0];
    renderPhotoPins(); renderViewSheet();
    if (p && photoMV) photoMV.centerOn(p.x, p.y, 0.5, 0.3);
  }
  function closePhoto() { selPhoto = null; renderPhotoPins(); renderViewSheet(); }
  $('#v-close').addEventListener('click', closePhoto);
  $('#v-report').addEventListener('click', function () {
    if (!selPhoto) return; reported[selPhoto] = true; store.set('reported', reported); renderViewSheet();
  });
  $('#v-delete').addEventListener('click', function () {
    if (!selPhoto || !window.confirm(t('confirm_delete'))) return;
    photos = photos.filter(function (x) { return x.id !== selPhoto; });
    store.set('photos', photos); selPhoto = null; renderPhotoPins(); renderViewSheet();
  });
  $('#pz-in').addEventListener('click', function () { photoMV.zoomBy(1.4); });
  $('#pz-out').addEventListener('click', function () { photoMV.zoomBy(1 / 1.4); });

  function setTemp(x, y) {
    tempPos = { x: x, y: y };
    var tp = $('#temp-pin'); tp.dataset.x = x; tp.dataset.y = y; tp.hidden = false;
    paintTemp();
    photoMV.place();
  }
  function paintTemp() {
    var head = $('#temp-head'); if (head) head.setAttribute('fill', FAM[pinFam].c);
  }
  function renderColorPick() {
    $$('#a-colors button').forEach(function (b) {
      var on = b.dataset.f === pinFam;
      b.setAttribute('aria-pressed', String(on));
      b.setAttribute('aria-label', FAM[b.dataset.f][lang]);
    });
    $('#a-colname').textContent = FAM[pinFam][lang];
    paintTemp();
  }
  $$('#a-colors button').forEach(function (b) {
    b.addEventListener('click', function () { pinFam = b.dataset.f; store.set('pinFam', pinFam); renderColorPick(); });
  });
  function msg(text) { $('#a-msg').textContent = text || ''; }
  function resetAddForm() {
    chosenImg = null; $('#a-title').value = ''; msg('');
    renderColorPick();
    $('#a-thumb').innerHTML = '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#1F2A30" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z M12 17a3.5 3.5 0 1 0 .01 0"></path></svg>';
    $('#file').value = '';
  }
  /* parte di mappa ancora visibile sopra la scheda "Aggiungi foto" (frazione dell'altezza) */
  function freeFrac() {
    var r = photoMV.rect(), sh = $('#add-sheet');
    var free = r.height - Math.min(sh.offsetHeight, r.height * 0.88);
    return Math.max(0.12, Math.min(0.5, (free * 0.62) / r.height));
  }
  function startAdd() {
    adding = true; selPhoto = null; resetAddForm();
    $('#add-sheet').classList.add('open'); $('#add-btn').hidden = true;
    var r = photoMV.rect(), fy = freeFrac(), w = photoMV.toWorld(r.left + r.width / 2, r.top + r.height * fy);
    setTemp(Math.max(10, Math.min(GEO.W - 10, w.x)), Math.max(30, Math.min(GEO.H - 4, w.y)));
    renderPhotoPins(); renderViewSheet();
  }
  function endAdd() {
    adding = false; tempPos = null; $('#temp-pin').hidden = true;
    $('#add-sheet').classList.remove('open'); $('#add-btn').hidden = false;
    renderPhotoPins(); renderViewSheet();
  }
  $('#add-btn').addEventListener('click', startAdd);
  $('#a-close').addEventListener('click', endAdd);
  $('#a-cancel').addEventListener('click', endAdd);
  $('#a-choose').addEventListener('click', function () { $('#file').click(); });

  function shrink(file, max, q) {
    return new Promise(function (resolve, reject) {
      function draw(src, w, h) {
        var k = Math.min(1, max / Math.max(w, h));
        var c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k);
        c.getContext('2d').drawImage(src, 0, 0, c.width, c.height);
        resolve(c.toDataURL('image/jpeg', q));
      }
      function viaImg() {
        var url = URL.createObjectURL(file), im = new Image();
        im.onload = function () { draw(im, im.naturalWidth, im.naturalHeight); URL.revokeObjectURL(url); };
        im.onerror = function () { URL.revokeObjectURL(url); reject(new Error('img')); };
        im.src = url;
      }
      if (window.createImageBitmap) {
        createImageBitmap(file, { imageOrientation: 'from-image' }).then(function (b) { draw(b, b.width, b.height); }, viaImg);
      } else { viaImg(); }
    });
  }
  $('#file').addEventListener('change', function () {
    var f = this.files && this.files[0];
    if (!f) return;
    msg('');
    shrink(f, 1000, 0.75).then(function (data) {
      chosenImg = data;
      $('#a-thumb').innerHTML = '<img alt="" src="' + data + '">';
    }, function () { msg(t('photo_err')); });
  });
  $('#a-gps').addEventListener('click', function () {
    if (!navigator.geolocation) { msg(t('gps_denied')); return; }
    msg(t('locating'));
    navigator.geolocation.getCurrentPosition(function (pos) {
      var p = lonLatToPx(pos.coords.longitude, pos.coords.latitude);
      if (!(p.x >= 0 && p.y >= 0 && p.x <= GEO.W && p.y <= GEO.H)) { msg(t('gps_out')); return; }
      msg(''); setTemp(p.x, p.y); photoMV.centerOn(p.x, p.y, 0.5, freeFrac());
    }, function () { msg(t('gps_denied')); }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 });
  });
  $('#a-publish').addEventListener('click', function () {
    if (!chosenImg) { msg(t('need_photo')); return; }
    if (!tempPos) return;
    var ll = pxToLonLat(tempPos.x, tempPos.y);
    var rec = {
      id: 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      x: tempPos.x, y: tempPos.y, lat: ll.lat, lon: ll.lon,
      title: $('#a-title').value.replace(/\s+/g, ' ').trim().slice(0, 60), ts: Date.now(), img: chosenImg,
      f: pinFam, v: 3
    };
    photos.push(rec);
    if (!store.set('photos', photos)) { photos.pop(); msg(t('mem_full')); return; }
    var id = rec.id; endAdd(); selectPhoto(id);
  });

  /* foto salvate con la vecchia ortofoto: ricalcolo la posizione dalle coordinate */
  pinFam = FAM[pinFamSaved] ? pinFamSaved : 'inc';
  (function migrate() {
    var changed = false;
    photos.forEach(function (p) {
      if (p.v === 3) return;
      if (typeof p.lat === 'number' && typeof p.lon === 'number') {
        var q = lonLatToPx(p.lon, p.lat); p.x = q.x; p.y = q.y;
      }
      if (!p.f) p.f = 'inc';
      p.v = 3; changed = true;
    });
    if (changed) store.set('photos', photos);
  })();

  /* ---------- avvio ---------- */
  buildHuntPins();
  huntMV = new MapView($('#hunt-vp'), $('#hunt-world'), $('#hunt-pins'), {
    w: 3600, h: 2543, scale: 0.38, maxScale: 1.2,
    onFirst: function (mv, r) {
      mv.s = Math.max(0.38, mv.minScale());
      mv.tx = r.width * 0.5 - 1104 * mv.s; mv.ty = r.height * 0.5 - 1569 * mv.s;
    },
    onTap: function () { if (selHunt) closeHunt(); }
  });
  photoMV = new MapView($('#photo-vp'), $('#photo-world'), $('#photo-pins'), {
    w: GEO.W, h: GEO.H, scale: 0.75, maxScale: 1.8,
    onFirst: function (mv, r) {
      mv.s = Math.max(0.75, mv.minScale());
      mv.tx = r.width * 0.5 - 1150 * mv.s; mv.ty = r.height * 0.45 - 860 * mv.s;
    },
    onTap: function (x, y) {
      if (adding) { setTemp(Math.max(5, Math.min(GEO.W - 5, x)), Math.max(30, Math.min(GEO.H - 2, y))); }
      else if (selPhoto) { closePhoto(); }
    }
  });

  $$('.lang button').forEach(function (b) {
    b.addEventListener('click', function () { lang = b.dataset.lang; store.set('lang', lang); applyLang(); });
  });
  $$('#tabs button').forEach(function (b) { b.addEventListener('click', function () { show(b.dataset.tab); }); });

  applyLang();
  renderPhotoPins();
  show('splash');

  /* installazione come app: service worker per il funzionamento offline di base */
  if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  }
})();
