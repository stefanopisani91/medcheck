import type { Drug } from '../types';

/**
 * Farmaci classici e interazioni «da manuale» di farmacologia (Goodman & Gilman, Katzung,
 * pratica ospedaliera e ambulatoriale italiana): molecole storiche ancora usate in reparti
 * specialistici, dermatologia, psichiatria, infettivologia o da banco, protagoniste di
 * interazioni farmacologiche celebri spesso dimenticate dai checker moderni.
 */
export const CLASSIC_PHARMACOLOGY_DRUGS: Drug[] = [
  {
    id: 'disulfiram',
    name: 'Disulfiram (Antabuse)',
    enName: 'Disulfiram',
    brands: ['Antabuse', 'Etiltox'],
    category: 'psichiatria',
    narrowTherapeuticIndex: true,
    summary:
      'Inibitore dell’aldeide deidrogenasi (ALDH2) usato nei percorsi di alcologia: con alcol provoca la classica reazione disulfiram acuta; inibisce inoltre CYP2C9 e CYP2E1 (alza warfarin e fenitoina).',
    roles: [
      { enzyme: 'CYP2C9', role: 'inhibitor', strength: 'moderate' },
      { enzyme: 'CYP2E1', role: 'inhibitor', strength: 'strong' },
    ],
    source: 'FDA Label Antabuse · Goodman & Gilman · EMA',
  },
  {
    id: 'ergotamina',
    name: 'Ergotamina / Diidroergotamina',
    enName: 'Ergotamine / Dihydroergotamine',
    brands: ['Cafergot', 'Diidergot'],
    category: 'neurologia',
    narrowTherapeuticIndex: true,
    summary:
      'Alcaloide dell’ergot (emicrania): prototipo storico di controindicazione CYP3A4 — con inibitori forti CYP3A4 (macrolidi, azoli, ritonavir) rischia ergotismo acuto e vasospasmo ischemico grave.',
    roles: [{ enzyme: 'CYP3A4', role: 'substrate', weight: 'primary' }],
    source: 'FDA Boxed Warning Ergotamine · EMA',
  },
  {
    id: 'chinidina',
    name: 'Chinidina',
    enName: 'Quinidine',
    brands: ['Chinin', 'Ritmocor'],
    category: 'cuore',
    narrowTherapeuticIndex: true,
    summary:
      'Antiaritmico storico di classe IA: potentissimo inibitore di riferimento di CYP2D6 e P-gp (raddoppia la digossinemia!) e farmaco a noto rischio di prolungamento QT (CredibleMeds®).',
    roles: [
      { enzyme: 'CYP2D6', role: 'inhibitor', strength: 'strong' },
      { enzyme: 'P-gp', role: 'inhibitor', strength: 'strong' },
      { enzyme: 'CYP3A4', role: 'substrate', weight: 'primary' },
    ],
    source: 'FDA CYP / P-gp Index Inhibitor · CredibleMeds® · Flockhart Table',
  },
  {
    id: 'metildopa',
    name: 'Metildopa',
    enName: 'Methyldopa',
    brands: ['Aldomet'],
    category: 'cuore',
    summary:
      'Antipertensivo centrale classico ancora usato in gravidanza: può causare ipotensione ortostatica, neurotossicità con litio e reazioni pressorie paradosse con IMAO.',
    roles: [],
    source: 'AIFA SmPC Aldomet · Goodman & Gilman',
  },
  {
    id: 'isoniazide',
    name: 'Isoniazide',
    enName: 'Isoniazid',
    brands: ['Nicozid'],
    category: 'antibiotici',
    narrowTherapeuticIndex: true,
    summary:
      'Antitubercolare storico multi-inibitore (CYP2C19, CYP2C9, CYP3A4, MAO/DAO): famoso per tossicità da fenitoina/carbamazepina, epatotossicità con rifampicina o paracetamolo e reazioni a tiramina/istamina.',
    roles: [
      { enzyme: 'CYP2C19', role: 'inhibitor', strength: 'strong' },
      { enzyme: 'CYP2C9', role: 'inhibitor', strength: 'moderate' },
      { enzyme: 'CYP3A4', role: 'inhibitor', strength: 'moderate' },
      { enzyme: 'CYP2E1', role: 'inducer', strength: 'moderate' },
    ],
    source: 'FDA CYP Table · Flockhart Table · AIFA SmPC Nicozid',
  },
  {
    id: 'cloramfenicolo',
    name: 'Cloramfenicolo (sistemico)',
    enName: 'Chloramphenicol (systemic)',
    brands: ['Chemicetina'],
    category: 'antibiotici',
    narrowTherapeuticIndex: true,
    summary:
      'Antibiotico classico ad ampio spettro (uso ospedaliero selezionato): forte inibitore di CYP2C9 e CYP2C19 (alza warfarin, fenitoina e sulfaniluree) e rischio di mielotossicità.',
    roles: [
      { enzyme: 'CYP2C9', role: 'inhibitor', strength: 'strong' },
      { enzyme: 'CYP2C19', role: 'inhibitor', strength: 'strong' },
      { enzyme: 'CYP3A4', role: 'inhibitor', strength: 'moderate' },
    ],
    source: 'Flockhart Table · Goodman & Gilman',
  },
  {
    id: 'gentamicina',
    name: 'Gentamicina (Aminoglicoside)',
    enName: 'Gentamicin (Aminoglycoside)',
    brands: ['Gentalyn fiale', 'Gentamicina'],
    category: 'antibiotici',
    narrowTherapeuticIndex: true,
    summary:
      'Antibiotico aminoglicoside ospedaliero eliminato per via renale: classica ototossicità e nefrotossicità sommata con vancomicina, diuretici dell’ansa (furosemide/torasemide), FANS o ciclosporina/tacrolimus.',
    roles: [],
    source: 'FDA / EMA Aminoglycoside Labeling · Goodman & Gilman',
  },
  {
    id: 'vancomicina',
    name: 'Vancomicina (Glicopeptide)',
    enName: 'Vancomycin (Glycopeptide)',
    brands: ['Vancocina', 'Vancomicina'],
    category: 'antibiotici',
    narrowTherapeuticIndex: true,
    summary:
      'Antibiotico glicopeptide ospedaliero a margine stretto (monitoraggio livelli trough/AUC): classica ototossicità e nefrotossicità sommata con aminoglicosidi (gentamicina), diuretici dell’ansa (furosemide/torasemide), piperacillina/tazobactam, FANS e ciclosporina/tacrolimus.',
    roles: [],
    source: 'IDSA / ASHP Vancomycin Guidelines · FDA · Goodman & Gilman',
  },
  {
    id: 'piperacillina-tazobactam',
    name: 'Piperacillina / Tazobactam',
    enName: 'Piperacillin / Tazobactam',
    brands: ['Tazocin'],
    category: 'antibiotici',
    summary:
      'Antibiotico beta-lattamico ospedaliero ad ampio spettro: nota associazione con danno renale acuto (AKI) se combinato con vancomicina e ridotta eliminazione renale del metotrexato.',
    roles: [],
    source: 'IDSA · EMA SmPC Tazocin · Clinical Infectious Diseases',
  },
  {
    id: 'isotretinoina',
    name: 'Isotretinoina (Retinoide orale)',
    enName: 'Isotretinoin (Oral Retinoid)',
    brands: ['Roaccutan', 'Aisoskin', 'Isoriac'],
    category: 'immuno',
    narrowTherapeuticIndex: true,
    summary:
      'Retinoide orale dermatologico (acne severa): classica controindicazione con tetracicline/doxiciclina per rischio di ipertensione endocranica benigna (pseudotumor cerebri).',
    roles: [
      { enzyme: 'CYP2C8', role: 'substrate', weight: 'secondary' },
      { enzyme: 'CYP3A4', role: 'substrate', weight: 'secondary' },
    ],
    source: 'EMA / AIFA SmPC Roaccutan · FDA',
  },
  {
    id: 'primidone',
    name: 'Primidone',
    enName: 'Primidone',
    brands: ['Mysoline'],
    category: 'neurologia',
    narrowTherapeuticIndex: true,
    summary:
      'Antiepilettico classico (usato anche nel tremore essenziale): si trasforma in fenobarbital ed è un potentissimo induttore di CYP3A4, CYP2C9, CYP2C19, CYP1A2 e UGT.',
    roles: [
      { enzyme: 'CYP3A4', role: 'inducer', strength: 'strong' },
      { enzyme: 'CYP2C9', role: 'inducer', strength: 'strong' },
      { enzyme: 'CYP2C19', role: 'inducer', strength: 'strong' },
      { enzyme: 'CYP1A2', role: 'inducer', strength: 'moderate' },
    ],
    source: 'AIFA SmPC Mysoline · FDA CYP Table',
  },
  {
    id: 'levosulpiride',
    name: 'Levosulpiride / Sulpiride',
    enName: 'Levosulpiride / Sulpiride',
    brands: ['Levopraid', 'Dobren', 'Championyl'],
    category: 'stomaco',
    summary:
      'Benzamide sostituita molto prescritta in Italia (dispepsia, vertigini, distimia): antagonista dopaminergico D2 (contrasta levodopa, può causare parkinsonismo/iperprolattinemia), prolunga QT e viene antagonizzata da Buscopan.',
    roles: [],
    source: 'AIFA SmPC Levopraid · CredibleMeds®',
  },
  {
    id: 'pimozide',
    name: 'Pimozide',
    enName: 'Pimozide',
    brands: ['Orap'],
    category: 'psichiatria',
    narrowTherapeuticIndex: true,
    summary:
      'Antipsicotico classico a margine molto stretto: esempio da manuale di controindicazione con inibitori CYP3A4/CYP2D6 e farmaci QT (alto rischio torsione di punta).',
    roles: [
      { enzyme: 'CYP3A4', role: 'substrate', weight: 'primary' },
      { enzyme: 'CYP2D6', role: 'substrate', weight: 'primary' },
      { enzyme: 'CYP1A2', role: 'substrate', weight: 'secondary' },
    ],
    source: 'FDA Boxed Warning Orap · CredibleMeds® · CPIC/FDA PGx',
  },
  {
    id: 'biperidene',
    name: 'Biperidene / Triesifenidile',
    enName: 'Biperiden / Trihexyphenidyl',
    brands: ['Akineton', 'Artane'],
    category: 'neurologia',
    summary:
      'Anticolinergici centrali classici (parkinsonismo da neurolettici/Parkinson): altissimo carico anticolinergico (ACB 3), antagonizzano donepezil/rivastigmina e favoriscono delirium nell’anziano.',
    roles: [{ enzyme: 'CYP2D6', role: 'substrate', weight: 'secondary' }],
    source: 'AGS Beers Criteria® 2023 · ACB Scale · AIFA SmPC Akineton',
  },
  {
    id: 'probenecid',
    name: 'Probenecid',
    enName: 'Probenecid',
    brands: ['Benemid'],
    category: 'dolore',
    summary:
      'Uricosurico storico e prototipo assoluto del blocco tubulare renale OAT1/OAT3: frena l’eliminazione renale di metotrexato (tossicità grave), penicilline, aciclovir e FANS (indometacina, ketorolac).',
    roles: [],
    source: 'FDA Label Probenecid · Goodman & Gilman',
  },
  {
    id: 'indometacina',
    name: 'Indometacina',
    enName: 'Indomethacin',
    brands: ['Indoxen', 'Liometacen'],
    category: 'dolore',
    summary:
      'FANS classico molto potente (gotta, cefalee specifiche, reumatologia): alto rischio su stomaco, reni, litio, metotrexato ed effetti SNC negli anziani (sconsigliato nei criteri Beers).',
    roles: [{ enzyme: 'CYP2C9', role: 'substrate', weight: 'primary' }],
    source: 'AGS Beers Criteria® 2023 · AIFA SmPC Indoxen',
  },
  {
    id: 'colestiramina',
    name: 'Colestiramina (Resina sequestrante)',
    enName: 'Cholestyramine (Bile Acid Resin)',
    brands: ['Questran'],
    category: 'cuore',
    summary:
      'Resina anionica classica (colesterolo, prurito colestatico, diarrea da acidi biliari): lega fisicamente nell’intestino warfarin, digossina, levotiroxina, amiodarone, valproato e diuretici (distanziare 4–6 ore!).',
    roles: [],
    source: 'FDA Label Questran · AIFA SmPC · Goodman & Gilman',
  },
  {
    id: 'sucralfato',
    name: 'Sucralfato',
    enName: 'Sucralfate',
    brands: ['Antepsin', 'Sucramal', 'Gastrogel'],
    category: 'stomaco',
    summary:
      'Gastroprotettore di barriera classico contenente alluminio: riduce l’assorbimento nello stomaco di levotiroxina, fenitoina, digossina, warfarin e fluorochinoloni se non distanziato di almeno 2 ore.',
    roles: [],
    source: 'AIFA SmPC Sucramal · FDA Label Carafate',
  },
  {
    id: 'carbone-attivo',
    name: 'Carbone vegetale attivo',
    enName: 'Activated Charcoal',
    brands: ['Carbone vegetale', 'Carbomix', 'Actidose'],
    category: 'quotidiano',
    summary:
      'Rimedio da banco comunissimo (gonfiore/meteorismo): adsorbe fisicamente nello stomaco e nell’intestino gran parte dei farmaci orali riducendone drasticamente l’efficacia se non separato di 2–3 ore.',
    roles: [],
    source: 'EMA / Clinical Toxicology · AIFA',
  },
  {
    id: 'scopolamina',
    name: 'Scopolamina / Butilbromuro (Buscopan)',
    enName: 'Scopolamine / Hyoscine Butylbromide',
    brands: ['Buscopan', 'Transcop'],
    category: 'stomaco',
    summary:
      'Antispastico anticolinergico usatissimo: antagonizza direttamente i procinetici gastrici (metoclopramide, domperidone, levosulpiride) e aggiunge carico anticolinergico (ACB 3).',
    roles: [],
    source: 'AIFA SmPC Buscopan · ACB Scale · AGS Beers Criteria®',
  },
  {
    id: 'petidina',
    name: 'Petidina / Meperidina',
    enName: 'Pethidine / Meperidine',
    brands: ['Dolantin'],
    category: 'dolore',
    narrowTherapeuticIndex: true,
    summary:
      'Oppioide ospedaliero storico (oggi sconsigliato nell’anziano dai criteri Beers): esempio celebre di sindrome serotoninergica grave con IMAO e accumulo di normeperidina convulsivante.',
    roles: [
      { enzyme: 'CYP2B6', role: 'substrate', weight: 'primary' },
      { enzyme: 'CYP3A4', role: 'substrate', weight: 'secondary' },
    ],
    source: 'FDA Boxed Warning Demerol · AGS Beers Criteria® 2023',
  },
  {
    id: 'destrometorfano',
    name: 'Destrometorfano (Sciroppo tosse)',
    enName: 'Dextromethorphan (OTC Cough Suppressant)',
    brands: ['Bisolvon Sedativo', 'Lisomucil Tosse', 'Vicks Tosse'],
    category: 'pneumo',
    summary:
      'Sedativo della tosse da banco: classico substrato sonda CYP2D6 (accumulo con inibitori CYP2D6) e causa frequente e inattesa di sindrome serotoninergica se assunto con SSRI, SNRI o IMAO.',
    roles: [
      { enzyme: 'CYP2D6', role: 'substrate', weight: 'primary' },
      { enzyme: 'CYP3A4', role: 'substrate', weight: 'secondary' },
    ],
    source: 'FDA CYP2D6 Probe · EMA · Hunter Serotonin Criteria',
  },
];
