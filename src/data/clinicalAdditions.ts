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
];
