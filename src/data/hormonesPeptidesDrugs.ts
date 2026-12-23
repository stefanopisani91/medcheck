import type { Drug } from '../types';

/**
 * Ormoni sostitutivi (TRT, TOS, tiroide, GH, surrene), peptidi dimagranti/incretine
 * (GLP-1, GIP, tripli agonisti) e sostanze/ancillari spesso usati o abusati in palestra.
 *
 * Fonti: FDA Drug Labels, EMA SmPC, AIFA Banca Dati Farmaci, Endocrine Society Guidelines,
 * Flockhart Table™, WADA Prohibited List (per sostanze vietate/non approvate).
 *
 * Nota trasparente: le molecole sperimentali non approvate (Retatrutide, MK-677, BPC-157, TB-500)
 * sono esplicitamente segnalate come tali con avviso sulla carenza di studi DDI umani.
 */
export const HORMONES_PEPTIDES_DRUGS: Drug[] = [
  // ==================== PEPTIDI DIMAGRANTI / INCRETINE ====================
  {
    id: 'tirzepatide',
    name: 'Tirzepatide',
    enName: 'Tirzepatide',
    brands: ['Mounjaro', 'Zepbound'],
    category: 'ormoni_peptidi',
    summary:
      'Doppio agonista GIP/GLP-1 settimanale: rallenta fortemente lo svuotamento gastrico (riduce l’assorbimento della pillola anticoncezionale e può modificare farmaci orali a margine stretto).',
    doseHints: {
      low: '2,5–5 mg/sett (avvio)',
      standard: '7,5–10 mg/sett',
      high: '12,5–15 mg/sett (max SURMOUNT)',
      causalNote:
        'Scheda FDA/EMA e studi SURMOUNT/SURPASS: il ritardo dello svuotamento gastrico è più marcato all’avvio e nelle 4 settimane successive a ogni aumento di dose (avvertenza sui contraccettivi orali e sul rischio ipoglicemico con insulina/sulfaniluree).',
    },
    roles: [],
    source: 'FDA Label Mounjaro · EMA SmPC Tirzepatide',
  },
  {
    id: 'liraglutide',
    name: 'Liraglutide',
    enName: 'Liraglutide',
    brands: ['Saxenda', 'Victoza'],
    category: 'ormoni_peptidi',
    summary:
      'Agonista GLP-1 quotidiano per peso/diabete: rallenta lo svuotamento gastrico e aumenta il rischio di ipoglicemia se associato a insulina o sulfaniluree.',
    doseHints: {
      low: '0,6–1,2 mg/die',
      standard: '1,8 mg/die (Victoza)',
      high: '3,0 mg/die (Saxenda)',
      causalNote:
        'Scheda EMA/FDA (studi LEADER/SCALE): 1,8 mg/die nel diabete e fino a 3 mg/die nel controllo del peso; a 3 mg/die aumentano nausea, rallentamento gastrico e rischio di disidratazione (monitorare INR/TSH se con warfarin o levotiroxina).',
    },
    roles: [],
    source: 'EMA SmPC Saxenda/Victoza · FDA Label',
  },
  {
    id: 'retatrutide',
    name: 'Retatrutide (sperimentale)',
    enName: 'Retatrutide (investigational)',
    brands: ['LY3437943', 'Triplo agonista GLP-1/GIP/Glucagone'],
    category: 'ormoni_peptidi',
    summary:
      'Triplo agonista GLP-1/GIP/glucagone ancora in sperimentazione clinica (NON approvato EMA/FDA): attesi rallentamento gastrico, rialzo frequenza cardiaca e interazioni tipiche delle incretine.',
    doseHints: {
      low: '2–4 mg/sett (studi TRIUMPH)',
      standard: '8–9 mg/sett (studi Fase 2/3)',
      high: '12 mg/sett (max TRIUMPH)',
      causalNote:
        'Molecola sperimentale non ancora approvata: nei trial clinici Fase 2 (NEJM) e Fase 3 TRIUMPH (4, 9 e 12 mg/sett con avvio a 2 mg) sono stati osservati rallentamento gastrico, disturbi GI e aumento dose-dipendente della frequenza cardiaca (cautela con stimolanti/farmaci cardiaci).',
    },
    roles: [],
    source: 'NEJM Phase 2 & TRIUMPH Phase 3 Retatrutide · EMA / FDA Investigational',
  },

  // ==================== TESTOSTERONE (TRT) E STEROIDI ANABOLIZZANTI (AAS) ====================
  {
    id: 'testosterone',
    name: 'Testosterone (TRT / esogeno)',
    enName: 'Testosterone (TRT / exogenous)',
    brands: ['Testoviron', 'Nebid', 'Tostrex', 'Androgel', 'Testosterone enantato/cipionato'],
    category: 'ormoni_peptidi',
    summary:
      'Androgeno sostitutivo (TRT) o usato a dosi sovrafisiologiche: potenzia gli anticoagulanti cumarinici (Warfarin), aumenta l’ematocrito e la ritenzione idrica, e modifica la sensibilità insulinica.',
    doseHints: {
      low: 'TRT bassa (gel 40–50 mg/die · 250 mg/3–4 sett)',
      standard: 'TRT (75–150 mg/sett · 250 mg/2–3 sett)',
      high: 'Sovrafisiologico (≥ 300–600 mg/sett)',
      causalNote:
        'In TRT approvata (RCP AIFA Testoviron 250 mg ogni 2–3 sett o 3–4 sett in mantenimento; Nebid 1000 mg ogni 10–14 sett; linee guida Endocrine Society/EAU 75–150 mg/sett o gel 40–100 mg/die) i livelli restano fisiologici. La fascia sovrafisiologica negli studi clinici (Bhasin NEJM/AJP; studio HAARLEM) riguarda ≥ 300–600 mg/settimana continuativi, dove crescono nettamente ematocrito, pressione, ritenzione idrica, calo HDL e potenziamento del Warfarin.',
    },
    roles: [{ enzyme: 'CYP3A4', role: 'substrate', weight: 'secondary' }],
    source: 'AIFA SmPC Testoviron/Nebid · Endocrine Society · EAU · Bhasin Trials',
  },
  {
    id: 'nandrolone',
    name: 'Nandrolone',
    enName: 'Nandrolone',
    brands: ['Deca-Durabolin', 'NPP (Nandrolone fenilpropionato)'],
    category: 'ormoni_peptidi',
    summary:
      'Steroide anabolizzante iniettabile (19-nor): potenzia il Warfarin, favorisce ritenzione idrica, ipertensione, alterazioni lipidiche e carico cardiovascolare.',
    doseHints: {
      low: '50 mg ogni 2–3 sett (RCP AIFA)',
      standard: '100–200 mg/sett (RCP FDA)',
      high: '≥ 300–600 mg/sett (sovrafisiologico)',
      causalNote:
        'RCP AIFA Deca-Durabolin 50 mg ogni 3 sett; RCP FDA (anemia renale) e studi clinici su catabolismo/HIV 100–200 mg/sett. Oltre 300–600 mg/sett (uso non medico / studio HAARLEM) crescono marcatamente ematocrito, pressione arteriosa, dislipidemia e sensibilità al Warfarin.',
    },
    roles: [],
    source: 'AIFA SmPC Deca-Durabolin · FDA Label · HAARLEM Study · WADA',
  },
  {
    id: 'oxandrolone',
    name: 'Oxandrolone',
    enName: 'Oxandrolone',
    brands: ['Anavar', 'Oxandrin'],
    category: 'ormoni_peptidi',
    narrowTherapeuticIndex: true,
    summary:
      'Steroide anabolizzante orale 17α-alchilato: potente inibitore CYP2C9 con gravissimo potenziamento del Warfarin (avvertenza FDA) ed epatotossicità dose-dipendente.',
    doseHints: {
      low: '2,5–10 mg/die (RCP FDA)',
      standard: '10–20 mg/die (RCP FDA / studi)',
      high: '≥ 40–80 mg/die (sovrafisiologico)',
      causalNote:
        'RCP FDA Oxandrin: 2,5–20 mg/die in cicli clinici (trial ustioni/catabolismo 10–20 mg/die; trial HIV dose-ranging fino a 40–80 mg/die con maggiore stress epatico e crollo HDL). Già alle dosi cliniche può ridurre fino all’80–85% il fabbisogno di Warfarin (picchi gravi di INR).',
    },
    roles: [
      {
        enzyme: 'CYP2C9',
        role: 'inhibitor',
        strength: 'strong',
      },
    ],
    source: 'FDA Boxed Warning Oxandrin · Endocrine Society · WADA',
  },
  {
    id: 'stanozololo',
    name: 'Stanozololo',
    enName: 'Stanozolol',
    brands: ['Winstrol'],
    category: 'ormoni_peptidi',
    summary:
      'Steroide anabolizzante 17α-alchilato: forte impatto epatico e lipidico (crollo HDL), potenzia Warfarin e può aumentare i livelli di ciclosporina.',
    doseHints: {
      low: '2–6 mg/die (dose clinica storica)',
      standard: '10–25 mg/die (sovrafisiologico)',
      high: '≥ 50 mg/die (uso non medico)',
      causalNote:
        'Storicamente approvato a 2–6 mg/die per l’angioedema ereditario (oggi ritirato/ristretto). A dosi medio-alte (uso non medico) eleva rapidamente transaminasi, colestasi, crollo HDL e rischio emorragico con anticoagulanti.',
    },
    roles: [
      { enzyme: 'CYP2C9', role: 'inhibitor', strength: 'moderate', highDoseStrength: 'strong' },
      { enzyme: 'CYP3A4', role: 'inhibitor', strength: 'weak', highDoseStrength: 'moderate' },
    ],
    source: 'FDA / Endocrine Society AAS Statement · WADA',
  },
  {
    id: 'metandienone',
    name: 'Metandienone (Dianabol)',
    enName: 'Methandienone (Dianabol)',
    brands: ['Dianabol', 'D-bol', 'Metandrostenolone'],
    category: 'ormoni_peptidi',
    summary:
      'Steroide anabolizzante orale 17α-alchilato ad alta aromatizzazione: spiccata epatotossicità, ritenzione idrica/ipertensione e potenziamento del Warfarin.',
    doseHints: {
      low: '5–10 mg/die (dose clinica storica)',
      standard: '15–30 mg/die (uso non medico)',
      high: '≥ 40–50 mg/die (uso non medico)',
      causalNote:
        'Storicamente prescritto a 5–10 mg/die prima del ritiro dal commercio. A dosi non mediche comporta forte stress epatico cumulativo con altri farmaci epatotossici o alcol e marcato rialzo pressorio con FANS, cortisonici o stimolanti.',
    },
    roles: [
      { enzyme: 'CYP2C9', role: 'inhibitor', strength: 'moderate', highDoseStrength: 'strong' },
    ],
    source: 'Endocrine Society AAS Statement · Goodman & Gilman · WADA',
  },
  {
    id: 'trenbolone',
    name: 'Trenbolone',
    enName: 'Trenbolone',
    brands: ['Trenbolone acetato', 'Trenbolone enantato', 'Parabolan'],
    category: 'ormoni_peptidi',
    summary:
      'Potentissimo anabolizzante non approvato per uso umano: pesante carico cardiovascolare, ipertensione, crollo HDL, stress renale/epatico e marcata insonnia/agitazione.',
    doseHints: {
      low: '100–150 mg/sett (non approvato)',
      standard: '200–300 mg/sett (non approvato)',
      high: '≥ 400 mg/sett (non approvato)',
      causalNote:
        'Non approvato per uso umano (solo veterinario; lo storico Parabolan umano era 76 mg ogni 10–14 gg prima del ritiro). I dosaggi osservati nello studio HAARLEM/uso non medico inducono insonnia severa, sudorazione notturna, irritabilità, rialzo pressorio e stress endoteliale/renale.',
    },
    roles: [],
    source: 'Endocrine Society AAS Statement · WADA Prohibited List',
  },
  {
    id: 'boldenone',
    name: 'Boldenone',
    enName: 'Boldenone',
    brands: ['Equipoise', 'Boldenone undecilenato'],
    category: 'ormoni_peptidi',
    summary:
      'Anabolizzante veterinario abusato in palestra: noto per stimolare fortemente l’eritropoiesi con rialzo marcato dell’ematocrito, viscosità ematica e rischio trombotico.',
    doseHints: {
      low: '200–300 mg/sett (non approvato)',
      standard: '400–500 mg/sett (non approvato)',
      high: '≥ 600 mg/sett (non approvato)',
      causalNote:
        'Farmaco esclusivamente veterinario, mai approvato nell’uomo. Nei profili osservazionali (studio HAARLEM) l’emivita molto lunga mantiene ematocrito e pressione arteriosa elevati per settimane anche dopo la sospensione.',
    },
    roles: [],
    source: 'Endocrine Society AAS Statement · WADA Prohibited List',
  },
  {
    id: 'drostanolone',
    name: 'Drostanolone (Masteron)',
    enName: 'Drostanolone (Masteron)',
    brands: ['Masteron', 'Drostanolone propionato/enantato'],
    category: 'ormoni_peptidi',
    summary:
      'Anabolizzante derivato del DHT: non aromatizza ma riduce sensibilmente il colesterolo HDL, potenzia gli anticoagulanti cumarinici e aumenta il carico cardiovascolare.',
    doseHints: {
      low: '100–200 mg/sett (non approvato)',
      standard: '300 mg/sett (storico oncologia)',
      high: '≥ 400–600 mg/sett (non approvato)',
      causalNote:
        'Storicamente usato nel carcinoma mammario avanzato a 100 mg IM 3 volte/sett (300 mg/sett), oggi non più commercializzato. Riduce sensibilmente il colesterolo HDL e potenzia gli anticoagulanti cumarinici.',
    },
    roles: [],
    source: 'Endocrine Society AAS Statement · WADA Prohibited List',
  },

  // ==================== ORMONI SOSTITUTIVI (TOS, TIROIDE T3, GH, SURRENE, DHEA) ====================
  {
    id: 'estradiolo-tos',
    name: 'Estradiolo (TOS)',
    enName: 'Estradiol (HRT)',
    brands: ['Sandrena', 'Estreva', 'Progynova', 'Dermestril', 'Climara'],
    category: 'ormoni_peptidi',
    summary:
      'Estrogeno per terapia ormonale sostitutiva (orale o transdermico): substrato CYP3A4; la via orale alza la TBG (può alzare il TSH con levotiroxina) e stimola UGT1A4 (lamotrigina).',
    doseHints: {
      low: 'Cerotto 25 mcg · gel 0,5 mg/die',
      standard: '1–2 mg/die orale · cerotto 50 mcg',
      high: '2–4 mg/die orale · cerotto 75–100 mcg',
      causalNote:
        'RCP EMA/AIFA (TOS menopausa 1–2 mg/die orale o cerotto 25–100 mcg; protocolli affermazione di genere fino a 4–6 mg/die). La via transdermica (gel/cerotto) ha impatto molto minore su fegato, TBG, coagulazione e lamotrigina rispetto alla compressa orale.',
    },
    roles: [
      { enzyme: 'CYP3A4', role: 'substrate', weight: 'primary' },
      { enzyme: 'CYP1A2', role: 'substrate', weight: 'secondary' },
    ],
    source: 'EMA SmPC Estradiol · FDA · Endocrine Society',
  },
  {
    id: 'progesterone',
    name: 'Progesterone',
    enName: 'Progesterone',
    brands: ['Prometrium', 'Progeffik', 'Crinone'],
    category: 'ormoni_peptidi',
    summary:
      'Ormone progestinico naturale (TOS / ginecologia): metabolizzato da CYP3A4 e CYP2C19; per bocca forma metaboliti neuroattivi con lieve effetto sedativo.',
    doseHints: {
      low: '100 mg/die orale (TOS continua)',
      standard: '200 mg/die orale (TOS ciclica)',
      high: '400–600 mg/die vaginale (PMA)',
      causalNote:
        'RCP EMA/AIFA (Prometrium/Progeffik): 100–200 mg/die per bocca in TOS, fino a 400–600 mg/die per via vaginale nei protocolli PMA. Per bocca la sera i metaboliti epatici neuroattivi causano spesso sonnolenza.',
    },
    roles: [
      { enzyme: 'CYP3A4', role: 'substrate', weight: 'primary' },
      { enzyme: 'CYP2C19', role: 'substrate', weight: 'secondary' },
    ],
    source: 'EMA SmPC Progesterone · FDA Label Prometrium',
  },
  {
    id: 'liotironina',
    name: 'Liotironina (T3)',
    enName: 'Liothyronine (T3)',
    brands: ['Ti-Tre', 'Cytomel'],
    category: 'ormoni_peptidi',
    narrowTherapeuticIndex: true,
    summary:
      'Ormone tiroideo attivo T3 a rapida azione (usato in endocrinologia e talvolta abusato per dimagrire): potenzia il Warfarin, alza il rischio di tachicardia/aritmie con stimolanti o clenbuterolo e riduce il controllo glicemico.',
    doseHints: {
      low: '5–12,5 mcg/die (aggiunta a T4)',
      standard: '20–50 mcg/die (monoterapia RCP)',
      high: '≥ 75–100 mcg/die (alto rischio)',
      causalNote:
        'RCP AIFA Ti-Tre / FDA Cytomel e linee guida ETA/ATA: 5–12,5 mcg/die in associazione a levotiroxina; 20–50 mcg/die (fino a 75 mcg/die) in monoterapia nell’ipotiroidismo. Oltre 75 mcg/die o in soggetti eutiroidei aumenta fortemente il rischio di fibrillazione atriale, tachicardia, ipertensione e picchi di INR con Warfarin.',
    },
    roles: [],
    source: 'AIFA SmPC Ti-Tre · FDA Label Cytomel · ATA Guidelines',
  },
  {
    id: 'somatropina',
    name: 'Somatropina (GH)',
    enName: 'Somatropin (Growth Hormone)',
    brands: ['Genotropin', 'Norditropin', 'Omnitrope', 'Humatrope'],
    category: 'ormoni_peptidi',
    summary:
      'Ormone della crescita ricombinante: induce resistenza insulinica (antagonizza insulina/antidiabetici), può smascherare ipotiroidismo o insufficienza surrenalica e accelera lievemente CYP3A4.',
    doseHints: {
      low: '0,2–0,4 mg/die (0,6–1,2 UI · avvio)',
      standard: '0,5–1 mg/die (1,5–3 UI · adulto)',
      high: '≥ 2 mg/die (≥ 6 UI · sovrafisiologico)',
      causalNote:
        'RCP EMA Genotropin e linee guida Endocrine Society (deficit GH adulto): avvio 0,15–0,3 mg/die e mantenimento titolato su IGF-1 di solito entro 0,5–1 mg/die (dosi pro-kg più alte solo in pediatria o HIV). Oltre 2 mg/die nell’adulto aumentano edema, tunnel carpale, rialzo pressorio e resistenza insulinica.',
    },
    roles: [{ enzyme: 'CYP3A4', role: 'inducer', strength: 'weak' }],
    source: 'EMA SmPC Genotropin · FDA Label · Endocrine Society',
  },
  {
    id: 'idrocortisone',
    name: 'Idrocortisone',
    enName: 'Hydrocortisone',
    brands: ['Cortone', 'Plenadren', 'Flebocortid'],
    category: 'ormoni_peptidi',
    summary:
      'Corticosteroide fisiologico per terapia sostitutiva surrenalica (Morbo di Addison / ipopituitarismo): substrato CYP3A4 — gli induttori forti CYP3A4 possono scatenare crisi surrenalica acuta.',
    doseHints: {
      low: '10–15 mg/die (sostitutiva bassa)',
      standard: '15–25 mg/die (sostitutiva RCP)',
      high: '≥ 30–60 mg/die (stress / attacco)',
      causalNote:
        'RCP EMA Plenadren e linee guida Endocrine Society (insufficienza surrenalica): 15–25 mg/die frazionati in cronico; 30–60+ mg/die in fase di stress acuto. Con induttori forti di CYP3A4 (rifampicina, carbamazepina, fenitoina, iperico) il fabbisogno può raddoppiare; con inibitori forti (ritonavir, itraconazolo) cresce il rischio di Cushing.',
    },
    roles: [{ enzyme: 'CYP3A4', role: 'substrate', weight: 'primary' }],
    source: 'EMA SmPC Plenadren · Endocrine Society Adrenal Guidelines',
  },
  {
    id: 'dhea',
    name: 'DHEA (Deidroepiandrosterone)',
    enName: 'DHEA (Dehydroepiandrosterone)',
    brands: ['Prasterone', 'Integratori DHEA'],
    category: 'ormoni_peptidi',
    summary:
      'Precursore ormonale androgeno/estrogeno (usato come integratore o in ambito endocrino): substrato CYP3A4; può interferire con tamoxifene, inibitori aromatasi, anticoagulanti e stabilizzatori dell’umore.',
    doseHints: {
      low: '10–25 mg/die (studi carenza)',
      standard: '25–50 mg/die (studi clinici)',
      high: '≥ 75–100 mg/die (rischio androgenico)',
      causalNote:
        'Negli studi clinici su insufficienza surrenalica e riserva ovarica le dosi studiate sono 25–50 mg/die (fino a 75 mg/die in PMA); dosi più alte aumentano effetti androgenici/estrogenici e interferenze ormonali.',
    },
    roles: [{ enzyme: 'CYP3A4', role: 'substrate', weight: 'secondary' }],
    source: 'Endocrine Society · NIH MedlinePlus · WADA',
  },

  // ==================== ANCILLARI, BRUCIAGRASSI & PEPTIDI SPERIMENTALI DA PALESTRA ====================
  {
    id: 'clenbuterolo',
    name: 'Clenbuterolo',
    enName: 'Clenbuterol',
    brands: ['Spiropent', 'Clen'],
    category: 'ormoni_peptidi',
    narrowTherapeuticIndex: true,
    summary:
      'Potente beta-2 agonista a lunga durata (spesso abusato per dimagrire): alto rischio di ipopotassiemia severa, tachicardia, tremori, allungamento QT e aritmie cardiache.',
    doseHints: {
      low: '20 mcg/die (mantenimento basso)',
      standard: '40 mcg/die (20 mcg × 2 — RCP UE)',
      high: '≥ 80–120 mcg/die (oltre RCP)',
      causalNote:
        'RCP europeo (broncodilatatore, non approvato FDA): 20 mcg 2 volte/die (40 mcg/die; brevi picchi fino a 80 mcg/die solo in broncospasmo grave). Ha emivita lunga (~35 ore): oltre 80 mcg/die si accumula e abbassa il potassio nel sangue, amplificando il rischio aritmico con diuretici, digossina, farmaci QT, stimolanti o ormone T3.',
    },
    roles: [],
    source: 'AIFA / EMA Beta-2 Agonist Safety · Clinical Toxicology · WADA',
  },
  {
    id: 'anastrozolo',
    name: 'Anastrozolo',
    enName: 'Anastrozole',
    brands: ['Arimidex'],
    category: 'ormoni_peptidi',
    summary:
      'Inibitore non steroideo dell’aromatasi (oncologia e uso improprio come anti-estrogeno): il Tamoxifene ne riduce i livelli del ~27%; debole inibitore CYP1A2/2C9/3A4.',
    doseHints: {
      low: '0,25–0,5 mg 1–2×/sett (off-label)',
      standard: '1 mg/die (RCP oncologia)',
      high: '> 1 mg/die (oltre RCP)',
      causalNote:
        'RCP FDA/EMA Arimidex: 1 mg/die in oncologia mammaria (nessun beneficio dimostrato oltre 1 mg/die); in protocolli off-label/TRT si usano talvolta frazioni da 0,25–0,5 mg 1–2 volte/sett con attenzione all’eccessiva soppressione estrogenica.',
    },
    roles: [
      { enzyme: 'CYP3A4', role: 'substrate', weight: 'secondary' },
      { enzyme: 'CYP1A2', role: 'inhibitor', strength: 'weak' },
      { enzyme: 'CYP2C9', role: 'inhibitor', strength: 'weak' },
      { enzyme: 'CYP3A4', role: 'inhibitor', strength: 'weak' },
    ],
    source: 'FDA Label Arimidex · EMA SmPC · WADA',
  },
  {
    id: 'letrozolo',
    name: 'Letrozolo',
    enName: 'Letrozole',
    brands: ['Femara'],
    category: 'ormoni_peptidi',
    summary:
      'Potente inibitore dell’aromatasi: substrato CYP3A4, inibitore moderato CYP2C19; il Tamoxifene ne abbassa l’esposizione del ~38%.',
    doseHints: {
      low: '0,625–1,25 mg (off-label)',
      standard: '2,5 mg/die (RCP oncologia)',
      high: '5 mg/die (induzione ovulazione)',
      causalNote:
        'RCP FDA/EMA Femara: 2,5 mg/die in oncologia; fino a 5 mg/die per 5 giorni nei protocolli di induzione dell’ovulazione. Il Tamoxifene ne abbassa l’esposizione del ~38%.',
    },
    roles: [
      { enzyme: 'CYP3A4', role: 'substrate', weight: 'primary' },
      { enzyme: 'CYP2C19', role: 'inhibitor', strength: 'moderate' },
    ],
    source: 'FDA Label Femara · EMA SmPC · Flockhart Table',
  },
  {
    id: 'exemestane',
    name: 'Exemestane',
    enName: 'Exemestane',
    brands: ['Aromasin'],
    category: 'ormoni_peptidi',
    summary:
      'Inibitore steroideo irreversibile dell’aromatasi: substrato principale di CYP3A4 (induttori forti come rifampicina o carbamazepina ne dimezzano i livelli).',
    doseHints: {
      low: '12,5 mg a gg alterni (off-label)',
      standard: '25 mg/die (RCP oncologia)',
      high: '> 25 mg/die (oltre RCP)',
      causalNote:
        'RCP FDA/EMA Aromasin: 25 mg/die dopo un pasto. Essendo substrato principale di CYP3A4, gli induttori forti (rifampicina, carbamazepina) ne dimezzano i livelli plasmatici.',
    },
    roles: [{ enzyme: 'CYP3A4', role: 'substrate', weight: 'primary' }],
    source: 'FDA Label Aromasin · EMA SmPC',
  },
  {
    id: 'clomifene',
    name: 'Clomifene',
    enName: 'Clomiphene',
    brands: ['Clomid', 'Enclomifene'],
    category: 'ormoni_peptidi',
    isProdrug: true,
    summary:
      'SERM (modulatore recettori estrogenici, usato in fertilità e off-label/PCT): profarmaco attivato da CYP2D6 — inibitori forti di CYP2D6 (fluoxetina, paroxetina, bupropione) ne riducono l’attivazione.',
    doseHints: {
      low: '12,5–25 mg/die o gg alterni (studi)',
      standard: '50 mg/die × 5 gg (RCP fertilità)',
      high: '100 mg/die (max RCP)',
      causalNote:
        'RCP AIFA/FDA Clomid: 50 mg/die per 5 giorni (fino a 100 mg/die nei cicli successivi); negli studi off-label su ipogonadismo maschile e con enclomifene si impiegano 12,5–25 mg/die o a giorni alterni. Richiede CYP2D6 per l’attivazione.',
    },
    roles: [
      {
        enzyme: 'CYP2D6',
        role: 'substrate',
        weight: 'primary',
        prodrugActivation: true,
      },
      { enzyme: 'CYP2D6', role: 'inhibitor', strength: 'weak' },
    ],
    source: 'PharmGKB Clomiphene · FDA Label Clomid · WADA',
  },
  {
    id: 'hcg',
    name: 'Gonadotropina corionica (hCG)',
    enName: 'Human Chorionic Gonadotropin (hCG)',
    brands: ['Gonasi', 'Ovitrelle', 'Pregnyl'],
    category: 'ormoni_peptidi',
    summary:
      'Ormone gonadotropo (fertilità / ipogonadismo / protocolli PCT): stimola la produzione endogena di testosterone ed estradiolo, con possibile ritenzione idrica e attenzione trombotica se associato a ormoni.',
    doseHints: {
      low: '250–500 UI 2–3×/sett (supporto TRT)',
      standard: '1.000–2.000 UI 2–3×/sett (RCP)',
      high: '5.000–10.000 UI singola (PMA)',
      causalNote:
        'RCP AIFA/EMA (Gonasi/Ovitrelle) e linee guida Endocrine Society: 250–500 UI 2–3×/sett per preservare la spermatogenesi in TRT, 1.000–2.000 UI 2–3×/sett nell’ipogonadismo ipogonadotropo, 5.000–10.000 UI in dose singola come trigger ovulatorio.',
    },
    roles: [],
    source: 'EMA SmPC Ovitrelle · AIFA SmPC Gonasi · WADA',
  },
  {
    id: 'mk-677',
    name: 'MK-677 / Ibutamoren (sperimentale)',
    enName: 'MK-677 / Ibutamoren (investigational)',
    brands: ['Ibutamoren', 'Nutrobal'],
    category: 'ormoni_peptidi',
    summary:
      'Secretagogo orale del GH/grelina NON approvato per uso clinico: substrato CYP3A4; provoca resistenza insulinica (rialzo glicemia), ritenzione idrica/pressione e sonnolenza.',
    doseHints: {
      low: '10 mg/die (studi Fase 2)',
      standard: '25 mg/die (trial Nass/Adunsky)',
      high: '≥ 30–50 mg/die (oltre i trial)',
      causalNote:
        'Non approvato EMA/FDA: nei trial clinici sull’uomo (Nass Ann Intern Med 2008; Adunsky 2011) la dose valutata è stata 25 mg/die (dose-finding 10 mg/die), con peggioramento glicemico, edema e interruzione dello studio negli anziani per eventi di scompenso cardiaco; substrato CYP3A4.',
    },
    roles: [{ enzyme: 'CYP3A4', role: 'substrate', weight: 'primary' }],
    source: 'Clinical Endocrinology MK-677 Trials · FDA Warning · WADA',
  },
  {
    id: 'bpc-157',
    name: 'BPC-157 (sperimentale)',
    enName: 'BPC-157 (investigational)',
    brands: ['Body Protection Compound 157'],
    category: 'ormoni_peptidi',
    summary:
      'Peptide di ricerca NON approvato (nessun trial clinico controllato su interazioni nell’uomo): cautela teorica con anticoagulanti/antiaggreganti e in presenza di patologie oncologiche.',
    doseHints: {
      low: 'Nessuna dose approvata (preclinico)',
      standard: 'Nessuna dose clinica validata',
      high: 'Sperimentale (mancano trial umani)',
      causalNote:
        'Non esistono trial clinici controllati di fase 2–3 che definiscano una dose terapeutica sicura o le interazioni nell’uomo (solo piccoli studi pilota/sicurezza e modelli animali; FDA Category 2).',
    },
    roles: [],
    source: 'FDA Category 2 Bulk Drug Notice · WADA Prohibited List',
  },
  {
    id: 'tb-500',
    name: 'TB-500 / Timosina Beta-4 (sperimentale)',
    enName: 'TB-500 / Thymosin Beta-4 (investigational)',
    brands: ['TB-500', 'Thymosin Beta-4'],
    category: 'ormoni_peptidi',
    summary:
      'Peptide sperimentale NON approvato per uso umano da palestra: assenza di studi formali DDI sull’uomo; cautela teorica su angiogenesi/oncologia e terapie antitrombotiche.',
    doseHints: {
      low: 'Nessuna dose approvata (Fase 1 Tβ4)',
      standard: 'Nessuna dose clinica sistemica',
      high: 'Sperimentale (mancano trial umani)',
      causalNote:
        'I trial clinici riguardano la proteina integrale Timosina Beta-4 (soprattutto uso oftalmico/topico o sicurezza Fase 1), non i protocolli iniettivi amatoriali venduti come TB-500.',
    },
    roles: [],
    source: 'WADA Prohibited List · FDA Compounding Safety Notice',
  },
];
