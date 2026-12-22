import type { Drug } from '../types';

/**
 * Integrazioni cliniche prioritarie (Pronto Soccorso, Medicina Interna, Geriatria):
 * farmaci ad alto impatto e integratori/elettroliti responsabili di interazioni gravi
 * non metaboliche, di assorbimento o su enzimi non-CYP (xantina ossidasi, MAO, UGT).
 */
export const CLINICAL_ADDITIONS: Drug[] = [
  {
    id: 'enoxaparina',
    name: 'Enoxaparina (Eparina a basso peso molecolare)',
    enName: 'Enoxaparin (LMWH)',
    brands: ['Clexane', 'Inhixa', 'Ghemaxan'],
    category: 'cuore',
    narrowTherapeuticIndex: true,
    summary:
      'Anticoagulante iniettabile eliminato per via renale (non CYP450): altissimo rischio emorragico se sommato ad altri anticoagulanti, antiaggreganti o FANS.',
    roles: [],
    source: 'EMA SmPC Clexane · ESC Guidelines',
  },
  {
    id: 'sotalolo',
    name: 'Sotalolo',
    enName: 'Sotalol',
    brands: ['Sotalex'],
    category: 'cuore',
    narrowTherapeuticIndex: true,
    summary:
      'Beta-bloccante e antiaritmico di classe III eliminato dai reni (non CYP450): noto rischio di prolungamento QT (CredibleMeds®) e bradicardia severa.',
    roles: [],
    source: 'CredibleMeds® · FDA Label Betapace',
  },
  {
    id: 'linezolid',
    name: 'Linezolid',
    enName: 'Linezolid',
    brands: ['Zyvoxid'],
    category: 'antibiotici',
    narrowTherapeuticIndex: true,
    summary:
      'Antibiotico ossazolidinone con forte attività IMAO reversibile: alto rischio di sindrome serotoninergica con SSRI/SNRI/oppioidi e crisi ipertensive con stimolanti o simpaticomimetici.',
    roles: [],
    source: 'FDA Boxed Warning Zyvox · AIFA',
  },
  {
    id: 'moxifloxacina',
    name: 'Moxifloxacina',
    enName: 'Moxifloxacin',
    brands: ['Avalox', 'Octegra'],
    category: 'antibiotici',
    summary:
      'Fluorochinolone a maggior rischio di prolungamento QT della classe (CredibleMeds® Known Risk); attenzione anche a ipoglicemia, soglia convulsiva e chelazione con calcio/ferro/magnesio.',
    roles: [],
    source: 'CredibleMeds® · FDA Label Avelox',
  },
  {
    id: 'meropenem',
    name: 'Meropenem (Carbapenemico)',
    enName: 'Meropenem (Carbapenem)',
    brands: ['Merrem'],
    category: 'antibiotici',
    summary:
      'Antibiotico ospedaliero carbapenemico: crollo rapido e marcato dei livelli di acido valproico (-60–90%) con elevato rischio di crisi epilettiche.',
    roles: [],
    source: 'FDA / EMA Carbapenem–Valproate Warning',
  },
  {
    id: 'azatioprina',
    name: 'Azatioprina',
    enName: 'Azathioprine',
    brands: ['Imuran'],
    category: 'immuno',
    narrowTherapeuticIndex: true,
    summary:
      'Immunosoppressore tiopurinico smaltito dalla xantina ossidasi: interazione potenzialmente fatale (mielotossicità grave) con allopurinolo e febuxostat.',
    roles: [],
    source: 'FDA / EMA Imuran · CPIC TPMT/NUDT15',
  },
  {
    id: 'tiocolchicoside',
    name: 'Tiocolchicoside',
    enName: 'Thiocolchicoside',
    brands: ['Muscoril', 'Miotens'],
    category: 'dolore',
    summary:
      'Miorilassante molto diffuso: può abbassare la soglia convulsiva (avvertenza EMA) e sommare sedazione con altri farmaci del sistema nervoso.',
    roles: [],
    source: 'EMA / AIFA Safety Review Muscoril',
  },
  {
    id: 'ferro-orale',
    name: 'Ferro orale (Integratore)',
    enName: 'Oral Iron (Supplement)',
    brands: ['Ferrograd', 'SiderAL', 'Tardyfer'],
    category: 'quotidiano',
    summary:
      'Lega nello stomaco levodopa, levotiroxina, fluorochinoloni, tetracicline e bifosfonati riducendone l’assorbimento; il suo assorbimento cala con gastroprotettori IPP.',
    roles: [],
    source: 'EMA / AIFA SmPC · UpToDate',
  },
  {
    id: 'magnesio-antiacidi',
    name: 'Magnesio / Antiacidi (Al-Mg)',
    enName: 'Magnesium / Al-Mg Antacids',
    brands: ['Maalox', 'Gaviscon', 'Magnesio Supremo'],
    category: 'stomaco',
    summary:
      'I cationi di magnesio e alluminio chelano nello stomaco fluorochinoloni, doxiciclina, levotiroxina e bifosfonati: vanno distanziati di 2–4 ore.',
    roles: [],
    source: 'FDA / AIFA SmPC Absorption',
  },
  {
    id: 'potassio-integratore',
    name: 'Potassio (Integratore / KCl)',
    enName: 'Potassium (Supplement / KCl)',
    brands: ['KCl Retard', 'Polase', 'Sali di potassio'],
    category: 'quotidiano',
    summary:
      'Integratore di potassio: alto rischio di iperkaliemia se associato ad ACE-inibitori, sartani, spironolattone, eplerenone o cotrimoxazolo.',
    roles: [],
    source: 'ESC / ACC Electrolytes Safety',
  },
  {
    id: 'vitamina-b12',
    name: 'Vitamina B12 (Cianocobalamina)',
    enName: 'Vitamin B12 (Cyanocobalamin)',
    brands: ['Dobetin', 'Benexol', 'Integratori B12'],
    category: 'quotidiano',
    summary:
      'Micronutriente essenziale per nervi e sangue: l’uso cronico di metformina o gastroprotettori IPP ne riduce l’assorbimento intestinale.',
    roles: [],
    source: 'ADA Standards of Care · AGA PPI Guidance',
  },
  {
    id: 'acido-folico',
    name: 'Acido folico (Folati)',
    enName: 'Folic Acid (Folate)',
    brands: ['Folina', 'Prefolic'],
    category: 'quotidiano',
    summary:
      'Vitamina del gruppo B spesso prescritta in giorni dedicati con il metotrexato; attenzione agli antagonisti dei folati come il cotrimoxazolo.',
    roles: [],
    source: 'EULAR · AIFA SmPC',
  },

  // ==================== ANTIDEPRESSIVI IMAO (A, B, NON SELETTIVI) E CORRELATI ====================
  {
    id: 'tranilcipromina',
    name: 'Tranilcipromina (IMAO non selettivo)',
    enName: 'Tranylcypromine (Non-selective MAOI)',
    brands: ['Parnate', 'Parmodalin'],
    category: 'antidepressivi',
    narrowTherapeuticIndex: true,
    summary:
      'Antidepressivo IMAO irreversibile non selettivo (MAO-A + MAO-B): alto rischio di sindrome serotoninergica con SSRI/SNRI/oppioidi e crisi ipertensive con stimolanti o alimenti ricchi di tiramina (washout di almeno 14 giorni).',
    roles: [
      { enzyme: 'CYP2C19', role: 'inhibitor', strength: 'moderate' },
    ],
    source: 'FDA Boxed Warning Parnate · EMA',
  },
  {
    id: 'fenelzina',
    name: 'Fenelzina (IMAO non selettivo)',
    enName: 'Phenelzine (Non-selective MAOI)',
    brands: ['Nardil'],
    category: 'antidepressivi',
    narrowTherapeuticIndex: true,
    summary:
      'Antidepressivo IMAO irreversibile non selettivo (MAO-A + MAO-B): controindicato con SSRI/SNRI, simpaticomimetici e pasti ricchi di tiramina; richiede washout prolungato (almeno 14 giorni).',
    roles: [],
    source: 'FDA Boxed Warning Nardil · Clinical Psychopharmacology',
  },
  {
    id: 'isocarbossazide',
    name: 'Isocarbossazide (IMAO non selettivo)',
    enName: 'Isocarboxazid (Non-selective MAOI)',
    brands: ['Marplan'],
    category: 'antidepressivi',
    narrowTherapeuticIndex: true,
    summary:
      'Antidepressivo IMAO irreversibile non selettivo (MAO-A + MAO-B): stesse avvertenze critiche di tranilcipromina e fenelzina su serotonina, stimolanti e tiramina alimentare.',
    roles: [],
    source: 'FDA Boxed Warning Marplan',
  },
  {
    id: 'safinamide',
    name: 'Safinamide (IMAO-B selettivo)',
    enName: 'Safinamide (Selective MAO-B)',
    brands: ['Xadago'],
    category: 'neurologia',
    summary:
      'Inibitore selettivo reversibile MAO-B per il Parkinson: controindicato in associazione ad altri IMAO e petidina; cautela con SSRI/SNRI/triciclici.',
    roles: [],
    source: 'EMA SmPC Xadago · FDA',
  },
  {
    id: 'blu-di-metilene',
    name: 'Blu di metilene (Metiltioninio · IMAO-A)',
    enName: 'Methylene Blue (Potent MAO-A Inhibitor)',
    brands: ['Provayblue'],
    category: 'immuno',
    narrowTherapeuticIndex: true,
    summary:
      'Potentissimo inibitore reversibile MAO-A (uso ospedaliero): avvertenza FDA prioritaria per sindrome serotoninergica grave se somministrato a pazienti in terapia con SSRI, SNRI o clomipramina.',
    roles: [],
    source: 'FDA Drug Safety Communication · EMA SmPC Provayblue',
  },
  {
    id: 'tiramina',
    name: 'Alimenti ricchi di tiramina (formaggi stagionati, salumi, soia)',
    enName: 'Tyramine-rich Foods (aged cheese, cured meats, soy)',
    brands: ['Formaggi stagionati', 'Salumi', 'Salsa di soia', 'Vino rosso', 'Lieviti'],
    category: 'quotidiano',
    summary:
      'Con IMAO irreversibili (tranilcipromina, fenelzina, isocarbossazide) o selegilina ad alte dosi, la tiramina non viene degradata nell’intestino e può scatenare crisi ipertensive acute («effetto formaggio»).',
    roles: [],
    source: 'FDA MAOI Dietary Guidance · Clinical Pharmacology',
  },

  // ==================== IPNOTICI SIMILI ALLE BENZODIAZEPINE (Z-DRUGS, TIENODIAZEPINE, DORA) ====================
  {
    id: 'zaleplon',
    name: 'Zaleplon (Z-drug)',
    enName: 'Zaleplon (Z-drug)',
    brands: ['Sonata', 'Zerene'],
    category: 'benzodiazepine',
    summary:
      'Ipnotico Z-drug ad emivita ultrabreve (induzione del sonno): metabolizzato principalmente da aldeide ossidasi e in quota minore da CYP3A4 (ridotto dagli induttori forti CYP3A4; sedazione sommata con oppioidi/alcol).',
    roles: [{ enzyme: 'CYP3A4', role: 'substrate', weight: 'secondary' }],
    source: 'FDA Label Sonata · EMA',
  },
  {
    id: 'eszopiclone',
    name: 'Eszopiclone (Z-drug)',
    enName: 'Eszopiclone (Z-drug)',
    brands: ['Lunesta', 'Esogno'],
    category: 'benzodiazepine',
    summary:
      'Ipnotico Z-drug (enantiomero attivo dello zopiclone): substrato principale CYP3A4 (e CYP2E1); gli inibitori forti CYP3A4 ne aumentano la sedazione diurna.',
    roles: [
      { enzyme: 'CYP3A4', role: 'substrate', weight: 'primary' },
      { enzyme: 'CYP2E1', role: 'substrate', weight: 'secondary' },
    ],
    source: 'FDA Label Lunesta · EMA',
  },
  {
    id: 'etizolam',
    name: 'Etizolam (Tienodiazepina)',
    enName: 'Etizolam (Thienodiazepine)',
    brands: ['Depas', 'Pasaden'],
    category: 'benzodiazepine',
    summary:
      'Analogo tienodiazepinico delle benzodiazepine molto diffuso in Italia: metabolizzato principalmente da CYP3A4 e in parte da CYP2C19 (sensibile a inibitori/induttori CYP3A4 e sedativi SNC).',
    roles: [
      { enzyme: 'CYP3A4', role: 'substrate', weight: 'primary' },
      { enzyme: 'CYP2C19', role: 'substrate', weight: 'secondary' },
    ],
    source: 'AIFA SmPC Depas · Clinical Pharmacokinetics',
  },
  {
    id: 'daridorexant',
    name: 'Daridorexant (Antagonista orexina / DORA)',
    enName: 'Daridorexant (Orexin Antagonist / DORA)',
    brands: ['Quviviq'],
    category: 'benzodiazepine',
    summary:
      'Ipnotico non-benzodiazepinico (antagonista dei recettori dell’orexina, approvato EMA/AIFA): eliminato quasi solo da CYP3A4 (controindicato con inibitori forti CYP3A4; dosaggio ridotto con moderati).',
    doseHints: {
      low: '25 mg/sera',
      standard: '50 mg/sera',
      high: '50 mg/sera (max)',
      causalNote:
        'Con inibitori moderati CYP3A4 (es. diltiazem, verapamil, eritromicina, fluconazolo) la scheda EMA/AIFA prevede la riduzione a 25 mg; con inibitori forti è controindicato.',
    },
    roles: [{ enzyme: 'CYP3A4', role: 'substrate', weight: 'primary' }],
    source: 'EMA SmPC Quviviq · AIFA · FDA',
  },
  {
    id: 'suvorexant',
    name: 'Suvorexant / Lemborexant (DORA)',
    enName: 'Suvorexant / Lemborexant (DORA)',
    brands: ['Belsomra', 'Dayvigo'],
    category: 'benzodiazepine',
    summary:
      'Ipnotici antagonisti dell’orexina (DORA): metabolizzati principalmente da CYP3A4 (forte aumento di esposizione con inibitori CYP3A4; calo con induttori).',
    roles: [{ enzyme: 'CYP3A4', role: 'substrate', weight: 'primary' }],
    source: 'FDA Labels Belsomra / Dayvigo',
  },
  {
    id: 'doxilamina',
    name: 'Doxilamina (Antistaminico ipnotico)',
    enName: 'Doxylamine (Sedating Antihistamine)',
    brands: ['Unisom', 'Dormiplus', 'Cariban'],
    category: 'benzodiazepine',
    summary:
      'Antistaminico sedativo usato per l’insonnia (o antinausea in associazione): forte carico anticolinergico (ACB 3, criteri Beers) e sedazione sommata con altri deprimenti SNC.',
    roles: [],
    source: 'AGS Beers Criteria® 2023 · ACB Scale',
  },
  {
    id: 'prometazina',
    name: 'Prometazina (Fenotiazina sedativa)',
    enName: 'Promethazine (Sedating Phenothiazine)',
    brands: ['Farganesse'],
    category: 'benzodiazepine',
    summary:
      'Antistaminico/fenotiazina molto usato come sedativo: metabolizzato e inibitore moderato di CYP2D6, elevato carico anticolinergico (ACB 3), rischio QT e antagonismo dopaminergico.',
    roles: [
      { enzyme: 'CYP2D6', role: 'substrate', weight: 'primary' },
      { enzyme: 'CYP2D6', role: 'inhibitor', strength: 'moderate' },
    ],
    source: 'AIFA SmPC Farganesse · AGS Beers Criteria® 2023 · Flockhart Table',
  },
];
