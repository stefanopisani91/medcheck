import { resolveSourceRefs } from '../data/sources';
import type {
  AttentionLevel,
  ClinicalRelevance,
  DoseTier,
  Drug,
  Lang,
  PdAlertKind,
  PharmacodynamicAlert,
} from '../types';

/**
 * Motore di interazioni NON metaboliche (farmacodinamiche, duplicazioni, cuore/bradicardia/QT,
 * renali, elettroliti K+/Na+, ipoglicemia, dopamina/Parkinson, soglia convulsiva,
 * carico anticolinergico ACB pesato, vigilanza/sonno, pH gastrico e chelazione).
 *
 * Fonti di riferimento:
 * - CredibleMeds® QTdrugs.org (Known / Conditional Risk)
 * - FDA Boxed Warnings & Drug Safety Communications
 * - AGS Beers Criteria® 2023, STOPP/START v3 & ACB Scale
 * - ESC / ACC / ADA / EULAR / AASM Guidelines
 */

const LEVEL_RANK: Record<AttentionLevel, number> = {
  high: 3,
  moderate: 2,
  low: 1,
};

const SEROTONERGIC_HIGH = new Set([
  'fluoxetina',
  'paroxetina',
  'sertralina',
  'escitalopram',
  'citalopram',
  'fluvoxamina',
  'venlafaxina',
  'desvenlafaxina',
  'duloxetina',
  'milnacipran',
  'vortioxetina',
  'vilazodone',
  'clomipramina',
  'amitriptilina',
  'imipramina',
  'trazodone',
  'iperico',
  'tramadolo',
  'fentanil',
  'anfetamina',
  'sumatriptan',
  'eletriptan',
  'litio',
  'metadone',
  'buspirone',
  'tapentadolo',
  'petidina',
  'destrometorfano',
  'mdma',
  'metanfetamina',
  'catinoni-sintetici',
  '5-htp',
  'sam-e',
  'rodiola',
  'cocaina',
]);

const SSRI_SNRI_DUPLICATION = new Set([
  'fluoxetina',
  'paroxetina',
  'sertralina',
  'escitalopram',
  'citalopram',
  'fluvoxamina',
  'venlafaxina',
  'desvenlafaxina',
  'duloxetina',
  'milnacipran',
]);

const MAOI_IRREVERSIBLE = new Set([
  'tranilcipromina',
  'fenelzina',
  'isocarbossazide',
]);

const MAOI_CLASS = new Set([
  'moclobemide',
  'selegilina',
  'rasagilina',
  'safinamide',
  'linezolid',
  'blu-di-metilene',
  ...MAOI_IRREVERSIBLE,
]);

const SYMPATHOMIMETICS = new Set([
  'anfetamina',
  'metilfenidato',
  'pseudoefedrina',
  'bupropione',
  'cocaina',
  'metanfetamina',
  'catinoni-sintetici',
  'feniletilamina-dmha',
  'yohimbina',
]);

const QT_KNOWN_RISK = new Set([
  'amiodarone',
  'sotalolo',
  'citalopram',
  'escitalopram',
  'aloperidolo',
  'clorpromazina',
  'claritromicina',
  'eritromicina',
  'azitromicina',
  'ciprofloxacina',
  'levofloxacina',
  'moxifloxacina',
  'fluconazolo',
  'domperidone',
  'ondansetron',
  'metadone',
  'idrossiclorochina',
  'idrossizina',
  'flecainide',
  'donepezil',
  'chinidina',
  'pimozide',
  'levosulpiride',
]);

const QT_CONDITIONAL_RISK = new Set([
  'quetiapina',
  'ziprasidone',
  'risperidone',
  'olanzapina',
  'clozapina',
  'amitriptilina',
  'clomipramina',
  'imipramina',
  'nortriptilina',
  'doxepina',
  'trazodone',
  'ranolazina',
  'litio',
  'amisulpride',
  'solifenacina',
  'voriconazolo',
  'ketoconazolo',
  'posaconazolo',
  'tamoxifene',
  'prometazina',
  'cocaina',
  'kratom',
]);

const BZD_AND_Z = new Set([
  'alprazolam',
  'diazepam',
  'clonazepam',
  'lorazepam',
  'lormetazepam',
  'oxazepam',
  'temazepam',
  'delorazepam',
  'bromazepam',
  'triazolam',
  'midazolam',
  'brotizolam',
  'clobazam',
  'flurazepam',
  'prazepam',
  'etizolam',
  'zolpidem',
  'zopiclone',
  'eszopiclone',
  'zaleplon',
]);

const PURE_OPIOIDS = new Set([
  'codeina',
  'tramadolo',
  'ossicodone',
  'fentanil',
  'metadone',
  'morfina',
  'tapentadolo',
  'idromorfone',
  'petidina',
  'eroina-oppioidi-strada',
]);

const OPIOIDS = new Set([...PURE_OPIOIDS, 'buprenorfina']);

const GABAPENTINOIDS = new Set(['pregabalin', 'gabapentin']);

const OTHER_CNS_DEPRESSANTS = new Set([
  'alcol-acuto',
  'alcol-cronico',
  'pregabalin',
  'gabapentin',
  'baclofene',
  'tizanidina',
  'tiocolchicoside',
  'idrossizina',
  'difenidramina',
  'doxilamina',
  'prometazina',
  'daridorexant',
  'suvorexant',
  'valeriana',
  'quetiapina',
  'olanzapina',
  'clozapina',
  'promazina',
  'clorpromazina',
  'mirtazapina',
  'trazodone',
  'mianserina',
  'ghb',
  'ketamina',
  'phenibut',
  'kratom',
  'tianeptina',
  'cannabis-thc',
  'kava',
  'ashwagandha',
]);

const PRESCRIPTION_STIMULANTS = new Set([
  'anfetamina',
  'metilfenidato',
  'modafinil',
  'armodafinil',
]);

const ACTIVATING_AGENTS = new Set([
  'caffeina',
  'energy-drink',
  'pseudoefedrina',
  'nicotina-non-combusta',
  'fumo',
  'bupropione',
  'atomoxetina',
  'reboxetina',
  'selegilina',
  'teofillina',
  'prednisone',
  'desametasone',
  'betametasone',
  'ginseng',
  'rodiola',
  'feniletilamina-dmha',
  'yohimbina',
]);

const SLEEP_PROMOTERS = new Set([
  ...BZD_AND_Z,
  'daridorexant',
  'suvorexant',
  'doxilamina',
  'prometazina',
  'melatonina',
  'agomelatina',
  'trazodone',
  'mirtazapina',
  'valeriana',
  'difenidramina',
  'idrossizina',
]);

const LIPOPHILIC_BETA_BLOCKERS = new Set(['propranololo', 'metoprololo']);

const BETA_BLOCKERS = new Set([
  'propranololo',
  'metoprololo',
  'bisoprololo',
  'nebivololo',
  'carvedilolo',
  'atenololo',
  'sotalolo',
]);

const NON_DHP_CCBS = new Set(['verapamil', 'diltiazem']);

const CHOLINESTERASE_INHIBITORS = new Set([
  'donepezil',
  'rivastigmina',
  'galantamina',
]);

const SEIZURE_THRESHOLD_LOWERING = new Set([
  'bupropione',
  'tramadolo',
  'tapentadolo',
  'clozapina',
  'clorpromazina',
  'clomipramina',
  'amitriptilina',
  'imipramina',
  'teofillina',
  'ciprofloxacina',
  'levofloxacina',
  'moxifloxacina',
  'anfetamina',
  'metilfenidato',
  'tiocolchicoside',
  'litio',
  'petidina',
  'cocaina',
  'metanfetamina',
  'catinoni-sintetici',
  'kratom',
]);

const ACE_INHIBITORS = new Set([
  'ramipril',
  'enalapril',
  'perindopril',
  'lisinopril',
  'zofenopril',
]);

const ARBS = new Set([
  'losartan',
  'valsartan',
  'irbesartan',
  'olmesartan',
  'candesartan',
  'telmisartan',
]);

const ACE_OR_ARB = new Set([
  ...ACE_INHIBITORS,
  ...ARBS,
  'sacubitril-valsartan',
]);

const THIAZIDE_DIURETICS = new Set([
  'idroclorotiazide',
  'indapamide',
  'clortalidone',
]);

const LOOP_DIURETICS = new Set(['furosemide', 'torasemide']);

const POTASSIUM_WASTING_DIURETICS = new Set([
  ...THIAZIDE_DIURETICS,
  ...LOOP_DIURETICS,
]);

const POTASSIUM_SPARING = new Set(['spironolattone', 'eplerenone']);

const DIURETICS = new Set([
  ...POTASSIUM_WASTING_DIURETICS,
  ...POTASSIUM_SPARING,
]);

const NSAIDS = new Set([
  'ibuprofene',
  'diclofenac',
  'naproxene',
  'ketoprofene',
  'ketorolac',
  'indometacina',
  'meloxicam',
  'piroxicam',
  'nimesulide',
  'celecoxib',
  'etoricoxib',
]);

const SYSTEMIC_CORTICOSTEROIDS = new Set([
  'prednisone',
  'desametasone',
  'betametasone',
]);

const ANTICOAGULANTS = new Set([
  'warfarin',
  'acenocumarolo',
  'apixaban',
  'rivaroxaban',
  'dabigatran',
  'edoxaban',
  'enoxaparina',
]);

const ANTIPLATELETS = new Set([
  'aspirina',
  'clopidogrel',
  'prasugrel',
  'ticagrelor',
  'cilostazolo',
]);

const SSRIS_BLEEDING = new Set([
  'fluoxetina',
  'paroxetina',
  'sertralina',
  'escitalopram',
  'citalopram',
  'fluvoxamina',
  'venlafaxina',
  'duloxetina',
]);

const STATINS = new Set([
  'simvastatina',
  'atorvastatina',
  'rosuvastatina',
  'pravastatina',
  'fluvastatina',
]);

const PPIS = new Set([
  'omeprazolo',
  'esomeprazolo',
  'pantoprazolo',
  'lansoprazolo',
  'rabeprazolo',
]);

const ACID_SUPPRESSORS = new Set([...PPIS, 'famotidina', 'cimetidina']);

const ALPHA_BLOCKERS = new Set([
  'doxazosina',
  'alfuzosina',
  'tamsulosina',
  'silodosina',
]);

const PDE5_INHIBITORS = new Set(['sildenafil', 'tadalafil']);

const ORTHOSTATIC_FRIDS = new Set([
  ...ALPHA_BLOCKERS,
  'trazodone',
  'levodopa',
  'pramipexolo',
  'ropinirolo',
  'clorpromazina',
  'quetiapina',
  'clozapina',
  'clonidina',
  'metildopa',
  'isosorbide',
  'furosemide',
  'torasemide',
]);

const HYPOGLYCEMIC_AGENTS = new Set([
  'insulina',
  'glimepiride',
  'gliclazide',
  'glibenclamide',
  'repaglinide',
]);

const FLUOROQUINOLONES = new Set([
  'ciprofloxacina',
  'levofloxacina',
  'moxifloxacina',
]);

const SIADH_PSYCH_NEURO = new Set([
  ...SSRI_SNRI_DUPLICATION,
  'mirtazapina',
  'carbamazepina',
  'oxcarbazepina',
  'mdma',
  'catinoni-sintetici',
]);

const PARKINSON_DOPAMINERGICS = new Set([
  'levodopa',
  'pramipexolo',
  'ropinirolo',
  'amantadina',
]);

const D2_ANTAGONISTS = new Set([
  'aloperidolo',
  'risperidone',
  'paliperidone',
  'olanzapina',
  'amisulpride',
  'tiapride',
  'clorpromazina',
  'promazina',
  'aripiprazolo',
  'brexpiprazolo',
  'cariprazina',
  'lurasidone',
  'ziprasidone',
  'asenapina',
  'metoclopramide',
  'prometazina',
  'levosulpiride',
  'pimozide',
]);

const ALL_ANTIPSYCHOTICS = new Set([
  'aloperidolo',
  'risperidone',
  'paliperidone',
  'olanzapina',
  'quetiapina',
  'clozapina',
  'amisulpride',
  'tiapride',
  'clorpromazina',
  'promazina',
  'aripiprazolo',
  'brexpiprazolo',
  'cariprazina',
  'lurasidone',
  'ziprasidone',
  'asenapina',
  'pimozide',
  'levosulpiride',
]);

// Scala ACB (Anticholinergic Cognitive Burden — punteggi 1 / 2 / 3)
const ACB_SCORES: Record<string, 1 | 2 | 3> = {
  amitriptilina: 3,
  clomipramina: 3,
  imipramina: 3,
  nortriptilina: 3,
  trimipramina: 3,
  doxepina: 3,
  paroxetina: 3,
  clozapina: 3,
  olanzapina: 3,
  quetiapina: 3,
  promazina: 3,
  clorpromazina: 3,
  ossibutinina: 3,
  solifenacina: 3,
  tolterodina: 3,
  idrossizina: 3,
  difenidramina: 3,
  doxilamina: 3,
  prometazina: 3,
  biperidene: 3,
  scopolamina: 3,
  carbamazepina: 2,
  oxcarbazepina: 2,
  amantadina: 2,
  baclofene: 2,
  petidina: 2,
  pimozide: 2,
  chinidina: 1,
  alprazolam: 1,
  diazepam: 1,
  clonazepam: 1,
  lorazepam: 1,
  furosemide: 1,
  digossina: 1,
  warfarin: 1,
  codeina: 1,
  morfina: 1,
  fentanil: 1,
  prednisone: 1,
  desametasone: 1,
  betametasone: 1,
  cetirizina: 1,
  loratadina: 1,
  loperamide: 1,
  metoprololo: 1,
  atenololo: 1,
  nifedipina: 1,
  cimetidina: 1,
  aloperidolo: 1,
  risperidone: 1,
  aripiprazolo: 1,
  trazodone: 1,
  venlafaxina: 1,
  fluvoxamina: 1,
  citalopram: 1,
  escitalopram: 1,
  mirtazapina: 1,
  tiotropio: 1,
};

const PD_CONTRAINDICATED_IDS = new Set([
  'pd:dup-sacubitril-acei',
  'pd:dup-maoi',
  'pd:maoi-tyramine-crisis',
  'pd:serotonin-maoi',
  'pd:maoi-hypertensive-crisis',
  'pd:classic-disulfiram-alcohol',
  'pd:classic-pseudotumor-cerebri',
  'pd:hypotension-nitrate-pde5',
  'pd:bradycardia-ivabradine-ccb',
  'pd:tox-poppers-pde5',
  'pd:tox-cocaine-betablocker',
  'pd:tox-ghb-sedatives',
  'pd:tox-lsd-lithium',
]);

const PD_MECHANISM_SHORT: Record<PdAlertKind, { it: string; en: string }> = {
  duplication: {
    it: 'Sovrapposizione sulla stessa classe/bersaglio farmacologico',
    en: 'Therapeutic duplication on the same pharmacological target',
  },
  bradycardia: {
    it: 'Sommazione sul nodo seno-atriale / conduzione AV o sensibilità a K+',
    en: 'Additive sinus/AV nodal slowing or hypokalemia-mediated cardiotoxicity',
  },
  serotonin: {
    it: 'Sommazione sinaptica di serotonina o catecolamine (blocco MAO)',
    en: 'Additive synaptic serotonin or catecholamine excess (MAO inhibition)',
  },
  qt: {
    it: 'Prolungamento sommato della ripolarizzazione cardiaca (QTc)',
    en: 'Additive delay of cardiac ventricular repolarization (QTc)',
  },
  'cns-sedation': {
    it: 'Depressione additiva del sistema nervoso centrale e dei centri respiratori',
    en: 'Additive central nervous system and respiratory center depression',
  },
  'stimulant-overload': {
    it: 'Iperstimolazione catecolaminergica/adrenergica e blocco adenosinico',
    en: 'Additive catecholaminergic/adrenergic drive and adenosine blockade',
  },
  'sleep-wake-conflict': {
    it: 'Effetti opposti sul ritmo sonno-veglia o mascheramento della sedazione',
    en: 'Opposing sleep–wake pharmacodynamics or masked sedation',
  },
  'sleep-architecture': {
    it: 'Alterazione dell’architettura del sonno / soglia di eccitabilità',
    en: 'Sleep-architecture disruption / lowered neuro-excitability threshold',
  },
  'triple-whammy': {
    it: 'Riduzione filtrazione glomerulare o clearance tubulare renale',
    en: 'Reduced glomerular filtration pressure or renal tubular clearance',
  },
  bleeding: {
    it: 'Effetto additivo su coagulazione, piastrine o mucosa gastrica',
    en: 'Additive impact on clotting, platelet aggregation, or gastric mucosa',
  },
  anticholinergic: {
    it: 'Blocco cumulativo dei recettori muscarinici (scala ACB)',
    en: 'Cumulative muscarinic receptor blockade (ACB scale)',
  },
  hyperkalemia: {
    it: 'Ridotta escrezione renale o apporto sommato di potassio (K+)',
    en: 'Impaired renal potassium excretion or additive K+ load',
  },
  hyponatremia: {
    it: 'Perdita renale di sodio e/o secrezione inappropriata di ADH (SIADH)',
    en: 'Renal sodium wasting and/or SIADH-mediated water retention',
  },
  hypoglycemia: {
    it: 'Effetto ipoglicemizzante sommato o mascheramento dei sintomi adrenergici',
    en: 'Additive glucose lowering or masking of adrenergic warning symptoms',
  },
  hypotension: {
    it: 'Vasodilatazione additiva / calo pressorio ortostatico',
    en: 'Additive vasodilation / orthostatic blood-pressure drop',
  },
  dopamine: {
    it: 'Antagonismo centrale sui recettori dopaminergici D2',
    en: 'Central D2 dopamine receptor antagonism',
  },
  seizure: {
    it: 'Abbassamento cumulativo della soglia convulsiva centrale',
    en: 'Additive lowering of central seizure threshold',
  },
  'stomach-ph': {
    it: 'Alterazione del pH gastrico e ridotto assorbimento intestinale',
    en: 'Elevated gastric pH impairing drug dissolution or nutrient uptake',
  },
  'food-absorption': {
    it: 'Chelazione gastrointestinale o antagonismo nutrizionale diretto',
    en: 'Gastrointestinal chelation or direct dietary antagonism',
  },
  'gastric-emptying': {
    it: 'Rallentamento dello svuotamento gastrico da agonisti GLP-1/GIP',
    en: 'Delayed gastric emptying mediated by GLP-1/GIP receptor agonists',
  },
  hepatotoxicity: {
    it: 'Stress epatocellulare/colestatico cumulativo (17α-alchilati + epatotossici)',
    en: 'Cumulative hepatocellular/cholestatic liver load (17α-alkylated + hepatotoxins)',
  },
  'hormone-cv-thrombosis': {
    it: 'Carico cardiovascolare, pressorio, trombotico o squilibrio elettrolitico ormonale',
    en: 'Additive cardiovascular, BP, thrombotic, or electrolyte/endocrine load',
  },
  'unapproved-peptide': {
    it: 'Molecola sperimentale priva di autorizzazione clinica e studi DDI umani completi',
    en: 'Investigational compound lacking regulatory approval and formal human DDI trials',
  },
  'substance-toxicology': {
    it: 'Interazione tossicologica, di purezza o da integratore/nootropo clinicamente documentata',
    en: 'Clinically documented toxicology, purity/adulteration, or nootropic/supplement interaction',
  },
};

const RELEVANCE_RANK: Record<ClinicalRelevance, number> = {
  contraindicated: 4,
  major: 3,
  moderate: 2,
  minor: 1,
};

type RawPdAlert = Omit<
  PharmacodynamicAlert,
  'clinicalRelevance' | 'mechanismShort' | 'shortEffect' | 'sourceRefs'
>;

function finalizePdAlert(raw: RawPdAlert, lang: Lang): PharmacodynamicAlert {
  const isContraindicated = PD_CONTRAINDICATED_IDS.has(raw.id);
  const clinicalRelevance: ClinicalRelevance = isContraindicated
    ? 'contraindicated'
    : raw.level === 'high'
      ? 'major'
      : raw.level === 'moderate'
        ? 'moderate'
        : 'minor';

  // Rimuove prefissi categorici ("ALLERTA CRITICA: ") dove non è controindicazione formale RCP
  const cleanTitle = isContraindicated
    ? raw.title
    : raw.title
        .replace(/^(ALLERTA CRITICA|ALLERTA ALTA|CRITICAL|CONTRAINDICATED|CONTROINDICATA):\s*/i, '')
        .trim();

  const firstSentence = raw.explanation.split(/\.\s+/)[0]?.trim() ?? raw.explanation;
  const shortEffect =
    firstSentence.length <= 155
      ? firstSentence.endsWith('.')
        ? firstSentence
        : `${firstSentence}.`
      : `${firstSentence.slice(0, 150).trim()}…`;

  return {
    ...raw,
    title: cleanTitle,
    clinicalRelevance,
    mechanismShort: PD_MECHANISM_SHORT[raw.kind][lang],
    shortEffect,
    sourceRefs: resolveSourceRefs(raw.source),
  };
}

function namesList(drugs: Drug[], lang: Lang): string {
  return drugs.map((d) => (lang === 'en' && d.enName ? d.enName : d.name)).join(' + ');
}

export function analyzePharmacodynamics(
  drugs: Drug[],
  lang: Lang = 'it',
  doses: Record<string, DoseTier> = {},
): PharmacodynamicAlert[] {
  const alerts: RawPdAlert[] = [];
  const byId = new Map(drugs.map((d) => [d.id, d]));
  const en = lang === 'en';

  const aceInhs = drugs.filter((d) => ACE_INHIBITORS.has(d.id));
  const arbs = drugs.filter((d) => ARBS.has(d.id));
  const sacubitril = byId.get('sacubitril-valsartan');
  const aceArbs = drugs.filter((d) => ACE_OR_ARB.has(d.id));
  const diuretics = drugs.filter((d) => DIURETICS.has(d.id));
  const kWastingDiur = drugs.filter((d) => POTASSIUM_WASTING_DIURETICS.has(d.id));
  const thiazides = drugs.filter((d) => THIAZIDE_DIURETICS.has(d.id));
  const kSparing = drugs.filter((d) => POTASSIUM_SPARING.has(d.id));
  const nsaids = drugs.filter((d) => NSAIDS.has(d.id));
  const anticoag = drugs.filter((d) => ANTICOAGULANTS.has(d.id));
  const antiplat = drugs.filter((d) => ANTIPLATELETS.has(d.id));
  const ssris = drugs.filter((d) => SSRIS_BLEEDING.has(d.id));
  const steroids = drugs.filter((d) => SYSTEMIC_CORTICOSTEROIDS.has(d.id));
  const ppis = drugs.filter((d) => PPIS.has(d.id));
  const acidSupp = drugs.filter((d) => ACID_SUPPRESSORS.has(d.id));
  const alphaBlockers = drugs.filter((d) => ALPHA_BLOCKERS.has(d.id));
  const pde5 = drugs.filter((d) => PDE5_INHIBITORS.has(d.id));
  const betaBlockers = drugs.filter((d) => BETA_BLOCKERS.has(d.id));
  const nonDhpCcbs = drugs.filter((d) => NON_DHP_CCBS.has(d.id));
  const chEI = drugs.filter((d) => CHOLINESTERASE_INHIBITORS.has(d.id));

  // ==================== 0. DUPLICAZIONI TERAPEUTICHE & CONTROINDICAZIONI RAAS ====================
  if (sacubitril && aceInhs.length > 0) {
    const involved = [sacubitril, ...aceInhs];
    alerts.push({
      id: 'pd:dup-sacubitril-acei',
      kind: 'duplication',
      level: 'high',
      drugs: involved,
      title: en
        ? 'CONTRAINDICATED: Sacubitril/Valsartan + ACE inhibitor (angioedema risk)'
        : 'CONTROINDICATA: Sacubitril/Valsartan + ACE-inibitore (rischio angioedema grave)',
      explanation: en
        ? `Combining ${namesList(involved, lang)} is strictly contraindicated: dual bradykinin accumulation can trigger life-threatening airway angioedema. A mandatory 36-hour washout is required when switching.`
        : `Associare ${namesList(involved, lang)} è una controindicazione assoluta: l’accumulo di bradichinina può provocare angioedema grave delle vie aeree. Nel passaggio da un farmaco all’altro serve una pausa obbligatoria di almeno 36 ore.`,
      whatToWatch: en
        ? 'Urgent cardiology/physician verification required — never take together.'
        : 'Verifica medica urgente: non vanno mai assunti insieme.',
      source: 'FDA Boxed Warning Entresto · ESC Heart Failure',
    });
  } else if (aceInhs.length > 0 && arbs.length > 0) {
    const involved = [...aceInhs, ...arbs];
    alerts.push({
      id: 'pd:dup-dual-raas',
      kind: 'duplication',
      level: 'high',
      drugs: involved,
      title: en
        ? 'Dual RAAS blockade (ACE inhibitor + ARB — avoid)'
        : 'Doppio blocco RAAS sconsigliato (ACE-inibitore + Sartano)',
      explanation: en
        ? `Combining ${namesList(involved, lang)} provides no added cardiovascular benefit while significantly raising risks of hyperkalemia, hypotension, and acute kidney injury (EMA / ONTARGET).`
        : `Associare ${namesList(involved, lang)} non offre vantaggi clinici ma aumenta sensibilmente il rischio di potassio alto, cali di pressione e danno renale acuto (avvertenza EMA / studio ONTARGET).`,
      whatToWatch: en
        ? 'Verify with your physician whether one agent was meant to replace the other.'
        : 'Verificare col medico se uno dei due farmaci doveva sostituire l’altro.',
      source: 'EMA PRAC · ESC Hypertension Guidelines',
    });
  }

  if (anticoag.length >= 2) {
    alerts.push({
      id: 'pd:dup-anticoagulants',
      kind: 'duplication',
      level: 'high',
      drugs: anticoag,
      title: en
        ? `CRITICAL: Duplicate anticoagulation (${namesList(anticoag, lang)})`
        : `ALLERTA CRITICA: Doppio anticoagulante (${namesList(anticoag, lang)})`,
      explanation: en
        ? `Taking ${anticoag.length} anticoagulants simultaneously (${namesList(anticoag, lang)}) severely multiplies major and intracranial bleeding risk unless part of a brief physician-supervised bridge.`
        : `Assumere contemporaneamente ${anticoag.length} anticoagulanti (${namesList(anticoag, lang)}) moltiplica gravemente il rischio di emorragie maggiori, salvo brevi fasi di passaggio (bridging) gestite direttamente dal medico.`,
      whatToWatch: en
        ? 'Verify immediately with the prescribing doctor or pharmacist before taking both.'
        : 'Verificare subito col medico o farmacista che non si tratti di un errore di sovrapposizione.',
      source: 'ISMP High-Alert Medications · ESC / FCSA',
    });
  }

  if (nsaids.length >= 2) {
    alerts.push({
      id: 'pd:dup-nsaids',
      kind: 'duplication',
      level: 'high',
      drugs: nsaids,
      title: en
        ? `Duplicate NSAID therapy (${namesList(nsaids, lang)})`
        : `Doppio antinfiammatorio FANS (${namesList(nsaids, lang)})`,
      explanation: en
        ? `Combining two NSAIDs (${namesList(nsaids, lang)}) adds little pain relief while sharply raising stomach ulcer/bleeding and kidney injury risk.`
        : `Associare più antinfiammatori FANS (${namesList(nsaids, lang)}) non migliora il controllo del dolore ma moltiplica il rischio di gastrite, ulcera, sanguinamento e danno renale.`,
      whatToWatch: en
        ? 'Check OTC painkillers/sachets for hidden duplicate NSAIDs and review with a clinician.'
        : 'Controllare bustine o antidolorifici da banco per evitare doppioni involontari e parlarne col medico.',
      source: 'AGS Beers Criteria® · STOPP v3 · AIFA',
    });
  }

  const statinsInTx = drugs.filter((d) => STATINS.has(d.id));
  const redYeast = byId.get('riso-rosso');
  if (statinsInTx.length > 0 && redYeast) {
    const involved = [...statinsInTx, redYeast];
    alerts.push({
      id: 'pd:dup-statin-red-yeast',
      kind: 'duplication',
      level: 'moderate',
      drugs: involved,
      title: en
        ? 'Duplicate statin effect (Statin + Red Yeast Rice)'
        : 'Duplicazione da statina (Statina + Riso rosso fermentato)',
      explanation: en
        ? `Red yeast rice contains monacolin K, which is chemically identical to lovastatin. Taking it alongside ${namesList(statinsInTx, lang)} stacks statin toxicity (muscle pain, elevated CPK, liver strain).`
        : `Il riso rosso fermentato contiene monacolina K, chimicamente identica a una statina (lovastatina). Associarlo a ${namesList(statinsInTx, lang)} somma il rischio di dolori muscolari, rialzo CPK e affaticamento epatico.`,
      whatToWatch: en
        ? 'Inform your doctor about cholesterol supplements before combining them with prescription statins.'
        : 'Segnalare sempre al medico gli integratori per il colesterolo se si assume già una statina.',
      source: 'EFSA · EMA · AIFA',
    });
  }

  if (alphaBlockers.length >= 2) {
    alerts.push({
      id: 'pd:dup-alpha-blockers',
      kind: 'duplication',
      level: 'high',
      drugs: alphaBlockers,
      title: en
        ? `Duplicate alpha-blockers (${namesList(alphaBlockers, lang)})`
        : `Doppio alfa-bloccante (${namesList(alphaBlockers, lang)})`,
      explanation: en
        ? `Taking ${namesList(alphaBlockers, lang)} together (e.g. one for blood pressure and one for prostate) compounds orthostatic blood-pressure drops, dizziness, and fainting.`
        : `Associare ${namesList(alphaBlockers, lang)} (es. uno per la pressione e uno per la prostata) somma la vasodilatazione con alto rischio di cali di pressione in piedi, capogiri e svenimenti.`,
      whatToWatch: en
        ? 'Review whether a single agent can cover both needs with your doctor/urologist.'
        : 'Chiedere al medico o all’urologo se un singolo farmaco può coprire entrambe le indicazioni.',
      source: 'AGS Beers Criteria® · STOPP v3',
    });
  }

  const ssriSnris = drugs.filter((d) => SSRI_SNRI_DUPLICATION.has(d.id));
  if (ssriSnris.length >= 2) {
    alerts.push({
      id: 'pd:dup-ssri-snri',
      kind: 'duplication',
      level: 'high',
      drugs: ssriSnris,
      title: en
        ? `Duplicate SSRI/SNRI antidepressants (${namesList(ssriSnris, lang)})`
        : `Doppio antidepressivo SSRI/SNRI (${namesList(ssriSnris, lang)})`,
      explanation: en
        ? `${namesList(ssriSnris, lang)} share the same serotonin-reuptake mechanism. Combining them is rarely intended outside a supervised cross-taper and increases serotonin toxicity, QT, bleeding, and hyponatremia risk.`
        : `${namesList(ssriSnris, lang)} agiscono sullo stesso meccanismo serotoninergico: associarli insieme (salvo breve passaggio guidato dallo psichiatra) aumenta il rischio di tossicità serotoninergica, cali di sodio e sanguinamento.`,
      whatToWatch: en
        ? 'Confirm with your psychiatrist whether this is a planned cross-taper or a duplicate.'
        : 'Confermare con lo specialista se si tratta di uno switch temporaneo o di una sovrapposizione.',
      source: 'STOPP v3 · APA Guidelines',
    });
  }

  if (ppis.length >= 2) {
    alerts.push({
      id: 'pd:dup-ppis',
      kind: 'duplication',
      level: 'moderate',
      drugs: ppis,
      title: en
        ? `Duplicate stomach acid reducers (${namesList(ppis, lang)})`
        : `Doppio gastroprotettore IPP (${namesList(ppis, lang)})`,
      explanation: en
        ? `Taking two proton pump inhibitors (${namesList(ppis, lang)}) duplicates therapy with no added benefit and raises long-term risks (B12/magnesium deficiency, interactions).`
        : `Assumere due gastroprotettori della stessa classe (${namesList(ppis, lang)}) è una duplicazione senza beneficio aggiuntivo che aumenta il rischio di carenze (B12, magnesio) e interazioni.`,
      whatToWatch: en
        ? 'Verify with your physician or pharmacist which single PPI should be kept.'
        : 'Chiedere a medico o farmacista quale unico gastroprotettore mantenere.',
      source: 'AGA · STOPP v3',
    });
  }

  const bzds = drugs.filter((d) => BZD_AND_Z.has(d.id));
  if (bzds.length >= 2) {
    alerts.push({
      id: 'pd:dup-bzd',
      kind: 'duplication',
      level: bzds.length >= 3 ? 'high' : 'moderate',
      drugs: bzds,
      title: en
        ? `Duplicate benzodiazepines / Z-drugs (${namesList(bzds, lang)})`
        : `Doppia benzodiazepina / ipnotico (${namesList(bzds, lang)})`,
      explanation: en
        ? `Stacking multiple benzodiazepines or Z-drugs (${namesList(bzds, lang)}) increases daytime sedation, cognitive slowing, dependence, and hip-fracture falls in older adults.`
        : `Sommare più benzodiazepine o farmaci per dormire (${namesList(bzds, lang)}) aumenta sedazione diurna, rallentamento cognitivo, dipendenza e rischio di cadute/fratture.`,
      whatToWatch: en
        ? 'Discuss streamlining to a single schedule or gradual tapering plan with your doctor.'
        : 'Valutare col medico se semplificare lo schema o ridurre gradualmente una delle due.',
      source: 'AGS Beers Criteria® · STOPP v3',
    });
  }

  // ==================== 1. BRADICARDIA, BLOCCO AV & TOSSICITÀ DIGOSSINA ====================
  if (betaBlockers.length > 0 && nonDhpCcbs.length > 0) {
    const involved = [...betaBlockers, ...nonDhpCcbs];
    alerts.push({
      id: 'pd:bradycardia-bb-ccb',
      kind: 'bradycardia',
      level: 'high',
      drugs: involved,
      title: en
        ? 'Severe bradycardia & AV block risk (Beta-blocker + Verapamil/Diltiazem)'
        : 'Rischio bradicardia grave e blocco AV (Beta-bloccante + Verapamil/Diltiazem)',
      explanation: en
        ? `Combining ${namesList(involved, lang)} additively slows sinus and AV node conduction and reduces cardiac contractility, risking profound bradycardia, heart block, syncope, or decompensated heart failure.`
        : `Associare ${namesList(involved, lang)} somma il rallentamento elettrico del cuore e ne riduce la forza di contrazione, con rischio alto di bradicardia severa, blocco atrio-ventricolare, svenimenti o scompenso.`,
      whatToWatch: en
        ? 'Typically avoided unless closely monitored by a cardiologist (check pulse, BP, ECG).'
        : 'Associazione generalmente da evitare se non sotto stretto controllo cardiologico (polso, pressione, ECG).',
      source: 'ESC / ACC · STOPP v3 · FDA Labels',
    });
  }

  const ivabradina = byId.get('ivabradina');
  if (ivabradina && nonDhpCcbs.length > 0) {
    const involved = [ivabradina, ...nonDhpCcbs];
    alerts.push({
      id: 'pd:bradycardia-ivabradine-ccb',
      kind: 'bradycardia',
      level: 'high',
      drugs: involved,
      title: en
        ? 'CONTRAINDICATED: Ivabradine + Verapamil/Diltiazem (severe bradycardia)'
        : 'CONTROINDICATA: Ivabradina + Verapamil/Diltiazem (bradicardia severa)',
      explanation: en
        ? `${namesList(nonDhpCcbs, lang)} both lower heart rate and triple ivabradine blood levels via CYP3A4 inhibition — strictly contraindicated in EMA/FDA labeling.`
        : `${namesList(nonDhpCcbs, lang)} rallentano il battito e in più triplicano i livelli di ivabradina via CYP3A4: associazione controindicata in scheda tecnica EMA/FDA.`,
      whatToWatch: en
        ? 'Contraindicated combination — contact the cardiologist promptly.'
        : 'Associazione controindicata: contattare il cardiologo per una revisione.',
      source: 'EMA SmPC Procoralan · FDA Label Corlanor',
    });
  }

  const bradycardicOthers = drugs.filter(
    (d) =>
      BETA_BLOCKERS.has(d.id) ||
      NON_DHP_CCBS.has(d.id) ||
      d.id === 'digossina' ||
      d.id === 'amiodarone' ||
      d.id === 'ivabradina' ||
      d.id === 'clonidina',
  );
  if (chEI.length > 0 && bradycardicOthers.length > 0) {
    const involved = [...chEI, ...bradycardicOthers];
    alerts.push({
      id: 'pd:bradycardia-chei',
      kind: 'bradycardia',
      level: 'high',
      drugs: involved,
      title: en
        ? 'Bradycardia & syncope risk (Dementia ChEI + heart-rate-lowering drugs)'
        : 'Rischio bradicardia e svenimenti (Farmaco demenza + farmaci che rallentano il battito)',
      explanation: en
        ? `Cholinesterase inhibitors (${namesList(chEI, lang)}) increase vagal tone on the heart. Paired with ${namesList(bradycardicOthers, lang)}, they significantly raise risks of symptomatic bradycardia, syncope, and falls in older adults.`
        : `Gli inibitori della colinesterasi (${namesList(chEI, lang)}) aumentano il tono vagale sul cuore: uniti a ${namesList(bradycardicOthers, lang)} aumentano sensibilmente il rischio di battito troppo lento, svenimenti e cadute nell’anziano.`,
      whatToWatch: en
        ? 'Monitor resting heart rate, dizziness/fainting episodes, and ECG with the physician.'
        : 'Controllare la frequenza cardiaca, eventuali capogiri/svenimenti ed ECG col medico.',
      source: 'AGS Beers Criteria® · STOPP v3 · EMA',
    });
  }

  const digossina = byId.get('digossina');
  if (digossina && kWastingDiur.length > 0) {
    const involved = [digossina, ...kWastingDiur];
    alerts.push({
      id: 'pd:bradycardia-digoxin-diuretic',
      kind: 'bradycardia',
      level: 'high',
      drugs: involved,
      title: en
        ? 'Digoxin toxicity risk via potassium/magnesium loss (Digoxin + Diuretic)'
        : 'Rischio tossicità da Digossina per calo di potassio (Digossina + Diuretico)',
      explanation: en
        ? `Potassium-wasting diuretics (${namesList(kWastingDiur, lang)}) can deplete potassium and magnesium, sensitizing the heart to digoxin and triggering severe arrhythmias even when blood digoxin levels appear normal.`
        : `I diuretici come ${namesList(kWastingDiur, lang)} fanno perdere potassio e magnesio: con potassio basso la digossina diventa molto più tossica per il cuore e può causare aritmie gravi anche con digossinemia "normale".`,
      whatToWatch: en
        ? 'Periodic blood potassium, magnesium, creatinine, and digoxin levels are essential.'
        : 'Sono fondamentali controlli regolari di potassio, magnesio, creatinina e digossinemia col medico.',
      source: 'FDA Label Lanoxin · ESC · Beers Criteria',
    });
  }

  // ==================== 2. IPOTENSIONE GRAVE & ORTOSTATISMO / CADUTE ====================
  const nitrate = byId.get('isosorbide');
  if (nitrate && pde5.length > 0) {
    const involved = [nitrate, ...pde5];
    alerts.push({
      id: 'pd:hypotension-nitrate-pde5',
      kind: 'hypotension',
      level: 'high',
      drugs: involved,
      title: en
        ? 'Severe hypotension risk (Nitrates + PDE5 inhibitor)'
        : 'Rischio ipotensione grave (Nitrati + Sildenafil/Tadalafil)',
      explanation: en
        ? `Combining ${namesList(involved, lang)} causes additive nitric-oxide vasodilation and can trigger a sudden, dangerous blood pressure drop (contraindicated in drug labels).`
        : `L’associazione ${namesList(involved, lang)} somma una potente vasodilatazione e può provocare un crollo improvviso e grave della pressione arteriosa (controindicata in scheda tecnica).`,
      whatToWatch: en
        ? 'Contraindicated combination — discuss safe alternatives with your cardiologist.'
        : 'Associazione controindicata: parlarne assolutamente con il cardiologo o il medico.',
      source: 'FDA / EMA Contraindication',
    });
  }

  if (alphaBlockers.length > 0 && pde5.length > 0) {
    const involved = [...alphaBlockers, ...pde5];
    alerts.push({
      id: 'pd:hypotension-alpha-pde5',
      kind: 'hypotension',
      level: 'high',
      drugs: involved,
      title: en
        ? 'Orthostatic hypotension & syncope risk (Alpha-blocker + Sildenafil/Tadalafil)'
        : 'Rischio calo brusco di pressione (Alfa-bloccante + Sildenafil/Tadalafil)',
      explanation: en
        ? `Combining ${namesList(involved, lang)} stacks peripheral vasodilation and can cause severe dizziness or fainting upon standing.`
        : `Associare ${namesList(involved, lang)} somma la vasodilatazione periferica e può causare capogiri forti o svenimento quando ci si alza in piedi.`,
      whatToWatch: en
        ? 'Discuss dose spacing and starting at the lowest dose with your physician/urologist.'
        : 'Parlarne col medico o urologo (spesso richiede dosi minime, stabilizzazione o distanziamento).',
      source: 'FDA Labels Viagra/Cialis · EAU Guidelines',
    });
  }

  const orthoAgents = drugs.filter((d) => ORTHOSTATIC_FRIDS.has(d.id));
  if (orthoAgents.length >= 2) {
    const hasAlphaOrParkinson = orthoAgents.some(
      (d) => ALPHA_BLOCKERS.has(d.id) || PARKINSON_DOPAMINERGICS.has(d.id),
    );
    alerts.push({
      id: 'pd:hypotension-orthostatic-frids',
      kind: 'hypotension',
      level: orthoAgents.length >= 3 || hasAlphaOrParkinson ? 'high' : 'moderate',
      drugs: orthoAgents,
      title: en
        ? `Cumulative orthostatic hypotension & fall risk (${orthoAgents.length} FRIDs)`
        : `Rischio ipotensione ortostatica e cadute (${orthoAgents.length} farmaci)`,
      explanation: en
        ? `${namesList(orthoAgents, lang)} all lower standing blood pressure or impair postural reflexes (Fall-Risk-Increasing Drugs), sharply raising syncope and hip-fracture risk in older adults.`
        : `${namesList(orthoAgents, lang)} favoriscono tutti un calo di pressione alzandosi in piedi (ipotensione ortostatica), aumentando vertigini e rischio di cadute soprattutto negli anziani.`,
      whatToWatch: en
        ? 'Check standing vs seated blood pressure with your physician and rise slowly from bed/chairs.'
        : 'Utile misurare la pressione da seduti e in piedi col medico e alzarsi lentamente.',
      source: 'STOPP/START v3 · World Falls Guidelines',
    });
  }

  // ==================== 3. SEDAZIONE SNC, OPPIOIDI + BZD / GABAPENTINOIDI / BUPRENORFINA ====================
  const opioids = drugs.filter((d) => OPIOIDS.has(d.id));
  const pureOpioids = drugs.filter((d) => PURE_OPIOIDS.has(d.id));
  const buprenorfina = byId.get('buprenorfina');
  const gabapentinoids = drugs.filter((d) => GABAPENTINOIDS.has(d.id));
  const otherCns = drugs.filter((d) => OTHER_CNS_DEPRESSANTS.has(d.id));
  const allSedatives = [...bzds, ...opioids, ...otherCns];

  if (buprenorfina && pureOpioids.length > 0) {
    const involved = [buprenorfina, ...pureOpioids];
    alerts.push({
      id: 'pd:cns-buprenorphine-opioid',
      kind: 'cns-sedation',
      level: 'high',
      drugs: involved,
      title: en
        ? 'Precipitated withdrawal / analgesia conflict (Buprenorphine + full opioid)'
        : 'Conflitto tra oppioidi: crisi d’astinenza o perdita effetto (Buprenorfina + oppioide puro)',
      explanation: en
        ? `Buprenorphine is a high-affinity partial μ-opioid agonist: combining it with ${namesList(pureOpioids, lang)} can displace the full agonist, triggering acute withdrawal or blunting pain control.`
        : `La buprenorfina è un agonista parziale molto affine ai recettori oppioidi: combinata con ${namesList(pureOpioids, lang)} può spiazzare l’altro oppioide, scatenando astinenza acuta o riducendo l’analgesia.`,
      whatToWatch: en
        ? 'Requires dedicated pain-medicine or addiction-specialist supervision.'
        : 'Richiede gestione esclusiva del terapista del dolore o dello specialista.',
      source: 'FDA Label Buprenorphine · Pain Medicine Guidelines',
    });
  }

  if (bzds.length > 0 && opioids.length > 0) {
    const involved = [...bzds, ...opioids, ...otherCns];
    alerts.push({
      id: 'pd:cns-bzd-opioid',
      kind: 'cns-sedation',
      level: 'high',
      drugs: involved,
      title: en
        ? 'High CNS & respiratory depression risk (Benzodiazepines + Opioids)'
        : 'Allerta alta: sedazione SNC e respiro (Benzodiazepine + Oppioidi)',
      explanation: en
        ? `Combining ${namesList(involved, lang)} carries an FDA Boxed Warning: additive central nervous system depression significantly increases the risk of profound sedation, falls, and slowed breathing.`
        : `L’associazione ${namesList(involved, lang)} ha un’avvertenza FDA prioritaria: la somma dell’effetto sedativo sul sistema nervoso aumenta molto il rischio di sonnolenza profonda, cadute e rallentamento del respiro.`,
      whatToWatch: en
        ? 'Never combine without specialist supervision; avoid alcohol completely.'
        : 'Associazione da gestire solo sotto stretto controllo medico; evitare del tutto alcolici.',
      source: 'FDA Boxed Warning · AGS Beers Criteria',
    });
  } else if (opioids.length > 0 && gabapentinoids.length > 0) {
    const involved = [...opioids, ...gabapentinoids];
    alerts.push({
      id: 'pd:cns-opioid-gabapentinoid',
      kind: 'cns-sedation',
      level: 'high',
      drugs: involved,
      title: en
        ? 'High respiratory depression risk (Opioid + Pregabalin/Gabapentin)'
        : 'Allerta alta: depressione respiratoria e sedazione (Oppioide + Pregabalin/Gabapentin)',
      explanation: en
        ? `FDA and AGS Beers warn that pairing ${namesList(involved, lang)} markedly increases severe sedation, respiratory depression, and overdose risk (especially in older adults or kidney impairment).`
        : `FDA e criteri geriatrici Beers segnalano che unire ${namesList(involved, lang)} aumenta fortemente il rischio di sedazione grave, cadute e rallentamento del respiro (specie negli anziani o con reni affaticati).`,
      whatToWatch: en
        ? 'Use lowest effective doses only under close medical supervision; avoid alcohol.'
        : 'Usare solo sotto stretto controllo medico alle dosi minime efficaci; evitare alcol.',
      source: 'FDA Drug Safety Warning 2019 · AGS Beers Criteria®',
    });
  } else if (allSedatives.length >= 2) {
    const hasAlcohol = byId.has('alcol-acuto') || byId.has('alcol-cronico');
    const level = allSedatives.length >= 3 || hasAlcohol ? 'high' : 'moderate';
    alerts.push({
      id: 'pd:cns-sedation-sum',
      kind: 'cns-sedation',
      level,
      drugs: allSedatives,
      title: en
        ? `Additive CNS sedation & fall risk (${allSedatives.length} sedating agents)`
        : `Sedazione sommata sul sistema nervoso e rischio cadute (${allSedatives.length} voci)`,
      explanation: en
        ? `${namesList(allSedatives, lang)} all depress central nervous system alertness. Together they compound drowsiness, slower reflexes, confusion, and fall risk (especially in older adults or when driving).`
        : `${namesList(allSedatives, lang)} rallentano tutti la vigilanza del sistema nervoso. Sommandosi aumentano sonnolenza, riflessi lenti, vertigini e rischio cadute (specie negli anziani o alla guida).`,
      whatToWatch: en
        ? 'Discuss timing and necessity of each sedating agent with the prescribing clinician.'
        : 'Valutare col medico se tutti i farmaci sedativi sono necessari e come distribuirli nella giornata.',
      source: 'AGS Beers Criteria® · Clinical Pharmacology',
    });
  }

  // ==================== 4. SEROTONINA, DUPLICAZIONE IMAO & CRISI IPERTENSIVA (STIMOLANTI / TIRAMINA) ====================
  const maois = drugs.filter((d) => MAOI_CLASS.has(d.id));
  const serotonergics = drugs.filter((d) => SEROTONERGIC_HIGH.has(d.id));
  const sympathos = drugs.filter((d) => SYMPATHOMIMETICS.has(d.id));

  if (maois.length >= 2) {
    alerts.push({
      id: 'pd:dup-maoi',
      kind: 'duplication',
      level: 'high',
      drugs: maois,
      title: en
        ? `Contraindicated: Duplicate MAO inhibitors (${namesList(maois, lang)})`
        : `Controindicata (RCP): associazione di più inibitori MAO (${namesList(maois, lang)})`,
      explanation: en
        ? `Combining multiple MAO inhibitors (${namesList(maois, lang)}) is contraindicated in product labels due to severe risk of hypertensive crisis, hyperpyrexia, and serotonin toxicity. A washout period (typically ≥ 14 days for irreversible MAOIs) is required when switching.`
        : `Associare più inibitori MAO (${namesList(maois, lang)}) è controindicato in scheda tecnica per il rischio grave di crisi ipertensiva, iperpiressia e sindrome serotoninergica. Nel passaggio tra molecole è previsto un adeguato periodo di washout (in genere ≥ 14 giorni per gli IMAO irreversibili).`,
      whatToWatch: en
        ? 'Contraindicated in product labeling — discuss safe switching and washout intervals with the specialist.'
        : 'Controindicata in scheda tecnica: gestire eventuali passaggi solo con lo specialista rispettando i tempi di washout.',
      source: 'FDA / EMA MAOI Labeling',
    });
  }

  const tyramine = byId.get('tiramina');
  if (tyramine && maois.length > 0) {
    const hasHighRiskTyramineMaoi = maois.some(
      (d) =>
        MAOI_IRREVERSIBLE.has(d.id) ||
        (d.id === 'selegilina' && (doses[d.id] ?? 'standard') === 'high') ||
        d.id === 'linezolid',
    );
    const involved = [tyramine, ...maois];
    alerts.push({
      id: hasHighRiskTyramineMaoi
        ? 'pd:maoi-tyramine-crisis'
        : 'pd:maoi-tyramine-caution',
      kind: 'serotonin',
      level: hasHighRiskTyramineMaoi ? 'high' : 'moderate',
      drugs: involved,
      title: hasHighRiskTyramineMaoi
        ? en
          ? 'Hypertensive crisis risk ("cheese effect": Irreversible/high-dose MAOI + Tyramine)'
          : 'Rischio crisi ipertensiva da tiramina («effetto formaggio»: IMAO + alimenti ricchi di tiramina)'
        : en
          ? 'Dietary tyramine caution (Selective MAO-A/B inhibitor + Tyramine)'
          : 'Cautela con grandi eccessi di tiramina (IMAO selettivo + alimenti ricchi di tiramina)',
      explanation: hasHighRiskTyramineMaoi
        ? en
          ? `Irreversible MAO inhibitors (${namesList(maois, lang)}) block intestinal MAO-A breakdown of dietary tyramine, causing sudden norepinephrine release and acute severe blood-pressure spikes (headache, palpitations, hypertensive emergency).`
          : `Gli IMAO non selettivi/irreversibili (${namesList(maois, lang)}) bloccano la degradazione intestinale della tiramina, provocando rilascio brusco di noradrenalina e possibili crisi ipertensive acute (cefalea intensa, palpitazioni, rialzo pressorio grave).`
        : en
          ? `Selective MAO-B inhibitors at standard doses (rasagiline, safinamide, low-dose selegiline) and reversible RIMA (moclobemide) carry a much lower tyramine risk, though avoiding very large tyramine loads remains prudent.`
          : `Gli inibitori MAO-B selettivi a dosi standard (rasagilina, safinamide, selegilina ≤10 mg) e il RIMA reversibile (moclobemide) hanno un rischio molto inferiore, ma resta prudente evitare grandi eccessi di alimenti molto stagionati.`,
      whatToWatch: hasHighRiskTyramineMaoi
        ? en
          ? 'Follow a low-tyramine diet during therapy and for 2 weeks after stopping irreversible MAOIs (avoid aged cheeses, cured meats, soy sauce, tap beer, yeast extracts).'
          : 'Seguire una dieta povera di tiramina durante la cura e per 2 settimane dopo la sospensione degli IMAO irreversibili, concordandola con lo specialista.'
        : en
          ? 'No strict diet usually required at selective doses, but avoid extreme tyramine loads and review exact dosing with the clinician.'
          : 'In genere non serve una dieta rigida alle dosi selettive, ma conviene evitare grandi abbuffate di formaggi/insaccati molto stagionati.',
      source: 'FDA / EMA MAOI Labeling · Clinical Psychopharmacology',
    });
  }

  if (maois.length > 0 && serotonergics.length > 0) {
    const involved = [...maois, ...serotonergics];
    alerts.push({
      id: 'pd:serotonin-maoi',
      kind: 'serotonin',
      level: 'high',
      drugs: involved,
      title: en
        ? 'High serotonin syndrome risk (MAOI/Linezolid + serotonergic drug)'
        : 'Rischio alto di sindrome serotoninergica (IMAO/Linezolid + serotoninergico)',
      explanation: en
        ? `Combining an MAO inhibitor (${namesList(maois, lang)}) with ${namesList(serotonergics, lang)} strongly elevates synaptic serotonin and can trigger life-threatening serotonin toxicity.`
        : `Associare un inibitore MAO (${namesList(maois, lang)}) con ${namesList(serotonergics, lang)} alza fortemente la serotonina e comporta un rischio elevato di sindrome serotoninergica grave.`,
      whatToWatch: en
        ? 'Often strictly contraindicated or requires prolonged washout (up to 5 weeks after fluoxetine).'
        : 'Spesso controindicata o richiede una pausa prolungata (fino a 5 settimane dopo fluoxetina): gestione specialistica obbligatoria.',
      source: 'FDA · Hunter Serotonin Toxicity Criteria',
    });
  } else if (serotonergics.length >= 2) {
    const hasHighCombo =
      serotonergics.some((d) =>
        [
          'tramadolo',
          'fentanil',
          'iperico',
          'anfetamina',
          'clomipramina',
          'tapentadolo',
          'mdma',
          'catinoni-sintetici',
          'metanfetamina',
          '5-htp',
        ].includes(
          d.id,
        ),
      ) || serotonergics.length >= 3;
    alerts.push({
      id: 'pd:serotonin-sum',
      kind: 'serotonin',
      level: hasHighCombo ? 'high' : 'moderate',
      drugs: serotonergics,
      title: en
        ? `Additive serotonergic load (${serotonergics.length} agents)`
        : `Carico serotoninergico sommato (${serotonergics.length} farmaci/sostanze)`,
      explanation: en
        ? `${namesList(serotonergics, lang)} all increase serotonergic activity. Combining them raises the risk of agitation, sweating, tremor, tachycardia, or serotonin syndrome (especially during dose increases).`
        : `${namesList(serotonergics, lang)} aumentano tutti l’attività della serotonina. Insieme alzano il rischio di agitazione, sudorazione, tremori, tachicardia o sindrome serotoninergica (specie quando si aumentano le dosi).`,
      whatToWatch: en
        ? 'Monitor closely at initiation or dose escalation and consult your clinician.'
        : 'Segnalare al medico soprattutto a inizio cura o in caso di aumenti di dosaggio.',
      source: 'FDA Drug Safety · Hunter Criteria',
    });
  }

  if (maois.length > 0 && sympathos.length > 0) {
    const involved = [...maois, ...sympathos];
    alerts.push({
      id: 'pd:maoi-hypertensive-crisis',
      kind: 'serotonin',
      level: 'high',
      drugs: involved,
      title: en
        ? 'CRITICAL: Hypertensive crisis risk (MAOI/Linezolid + Stimulant/Sympathomimetic)'
        : 'ALLERTA CRITICA: Rischio crisi ipertensiva (IMAO/Linezolid + Stimolante/Decongestionante)',
      explanation: en
        ? `Combining ${namesList(maois, lang)} with ${namesList(sympathos, lang)} blocks catecholamine breakdown while releasing norepinephrine, risking sudden dangerous blood-pressure spikes and severe headache.`
        : `Associare ${namesList(maois, lang)} con ${namesList(sympathos, lang)} blocca lo smaltimento della noradrenalina mentre ne aumenta il rilascio: rischio concreto di picchi ipertensivi acuti pericolosi.`,
      whatToWatch: en
        ? 'Contraindicated with amphetamines/methylphenidate/pseudoephedrine — urgent medical review required.'
        : 'Associazione controindicata con stimolanti e decongestionanti: rivalutazione medica urgente.',
      source: 'FDA Boxed Warnings · Clinical Pharmacology',
    });
  }

  // ==================== 5. PROLUNGAMENTO INTERVALLO QT (CredibleMeds® + Diuretici K+) ====================
  const qtKnown = drugs.filter((d) => QT_KNOWN_RISK.has(d.id));
  const qtCond = drugs.filter((d) => QT_CONDITIONAL_RISK.has(d.id));
  const qtAll = [...qtKnown, ...qtCond];

  if (
    qtKnown.length >= 2 ||
    (qtKnown.length >= 1 && qtCond.length >= 1) ||
    qtCond.length >= 3 ||
    (qtKnown.length >= 1 && kWastingDiur.length >= 1)
  ) {
    const involved =
      kWastingDiur.length > 0 ? [...qtAll, ...kWastingDiur] : qtAll;
    const isHigh =
      qtKnown.length >= 2 ||
      qtAll.length >= 3 ||
      (qtKnown.length >= 1 && qtCond.length >= 1 && kWastingDiur.length >= 1) ||
      qtKnown.some((d) => d.id === 'sotalolo' || d.id === 'amiodarone' || d.id === 'moxifloxacina');
    alerts.push({
      id: 'pd:qt-prolongation',
      kind: 'qt',
      level: isHigh ? 'high' : 'moderate',
      drugs: involved,
      title: en
        ? `Additive QT prolongation & arrhythmia risk (${qtAll.length} QT drug${qtAll.length > 1 ? 's' : ''}${
            kWastingDiur.length > 0 ? ' + K+-losing diuretic' : ''
          } · CredibleMeds®)`
        : `Rischio prolungamento intervallo QT (${qtAll.length} farmaci QT${
            kWastingDiur.length > 0 ? ' + diuretico che abbassa il potassio' : ''
          } · CredibleMeds®)`,
      explanation: en
        ? `${namesList(qtAll, lang)} can lengthen cardiac repolarization (QTc interval).${
            kWastingDiur.length > 0
              ? ` Co-prescribed ${namesList(kWastingDiur, lang)} can lower potassium/magnesium, strongly amplifying Torsades de Pointes arrhythmia risk.`
              : ' Stacking multiple QT-prolonging medications raises arrhythmia risk, especially with low potassium/magnesium or high blood levels.'
          }`
        : `${namesList(qtAll, lang)} possono allungare l’intervallo QT del battito cardiaco.${
            kWastingDiur.length > 0
              ? ` Inoltre ${namesList(kWastingDiur, lang)} può abbassare potassio e magnesio, amplificando molto il rischio di aritmie ventricolari.`
              : ' Combinarli insieme aumenta il rischio aritmico, specialmente con potassio basso o accumulo metabolico.'
          }`,
      whatToWatch: en
        ? 'Clinicians typically check ECG (QTc) and blood electrolytes (K+, Mg2+).'
        : 'Il medico valuta in genere un ECG di controllo (QTc) e gli esami di potassio e magnesio.',
      source: 'CredibleMeds® QTdrugs.org · FDA',
    });
  }

  // ==================== 6. TRIPLE WHAMMY RENALE & METOTREXATO ====================
  if (aceArbs.length > 0 && diuretics.length > 0 && nsaids.length > 0) {
    const involved = [...aceArbs, ...diuretics, ...nsaids];
    alerts.push({
      id: 'pd:triple-whammy',
      kind: 'triple-whammy',
      level: 'high',
      drugs: involved,
      title: en
        ? 'Renal "Triple Whammy" (ACE-i/ARB + Diuretic + NSAID)'
        : '«Triple Whammy» renale (ACE-i/Sartano + Diuretico + FANS)',
      explanation: en
        ? `Combining ${namesList(involved, lang)} sharply lowers glomerular filtration pressure inside the kidneys and is a well-known trigger of acute kidney injury (especially in older adults or dehydration).`
        : `La tripla combinazione ${namesList(involved, lang)} riduce bruscamente la pressione di filtrazione nei reni ed è una causa molto nota di danno renale acuto (specialmente negli anziani o con poca idratazione).`,
      whatToWatch: en
        ? 'Avoid self-medicating with NSAIDs when taking blood pressure ACE-i/ARBs plus diuretics.'
        : 'Evitare antinfiammatori FANS "fai da te" se si prendono già farmaci per la pressione + diuretico; chiedere alternativa al medico.',
      source: 'BMJ · AIFA / EMA Geriatric Safety',
    });
  } else if (aceArbs.length > 0 && nsaids.length > 0) {
    const involved = [...aceArbs, ...nsaids];
    alerts.push({
      id: 'pd:renal-ace-nsaid',
      kind: 'triple-whammy',
      level: 'moderate',
      drugs: involved,
      title: en
        ? 'Reduced blood-pressure control & kidney strain (ACE-i/ARB + NSAID)'
        : 'Stress renale e pressione meno controllata (ACE-i/Sartano + FANS)',
      explanation: en
        ? `NSAIDs (${namesList(nsaids, lang)}) can blunt the blood-pressure effect of ${namesList(aceArbs, lang)} and add strain to kidney filtration.`
        : `I FANS (${namesList(nsaids, lang)}) possono ridurre l’effetto antipertensivo di ${namesList(aceArbs, lang)} e affaticare i reni se usati a lungo.`,
      whatToWatch: en
        ? 'Use lowest duration if approved by clinician and monitor blood pressure/creatinine.'
        : 'Usare solo se indicato dal medico, per il tempo più breve possibile.',
      source: 'EMA / FDA Labeling',
    });
  }

  const mtx = byId.get('metotrexato');
  if (mtx) {
    const bactrim = byId.get('cotrimoxazolo');
    if (bactrim) {
      alerts.push({
        id: 'pd:renal-mtx-cotrimoxazole',
        kind: 'triple-whammy',
        level: 'high',
        drugs: [mtx, bactrim],
        title: en
          ? 'CRITICAL: Fatal marrow toxicity risk (Methotrexate + Co-trimoxazole/Bactrim)'
          : 'ALLERTA CRITICA: Rischio pancitopenia grave (Metotrexato + Cotrimoxazolo/Bactrim)',
        explanation: en
          ? 'Co-trimoxazole blocks both folate metabolism and renal clearance of methotrexate, creating a high risk of severe, potentially fatal bone-marrow suppression (pancytopenia).'
          : 'Il cotrimoxazolo (Bactrim) somma il blocco dei folati e frena lo smaltimento renale del metotrexato, con altissimo rischio di grave tossicità midollare (pancitopenia). Associazione da evitare.',
        whatToWatch: en
          ? 'Avoid combination — ask the physician for an alternative antibiotic immediately.'
          : 'Associazione generalmente controindicata: chiedere subito al medico un antibiotico alternativo.',
        source: 'EMA / MHRA Drug Safety Update · FDA',
      });
    }

    if (nsaids.length > 0) {
      const involved = [mtx, ...nsaids];
      alerts.push({
        id: 'pd:renal-mtx-nsaid',
        kind: 'triple-whammy',
        level: 'high',
        drugs: involved,
        title: en
          ? 'Reduced Methotrexate clearance (Methotrexate + NSAID)'
          : 'Eliminazione ridotta del Metotrexato (Metotrexato + FANS)',
        explanation: en
          ? `NSAIDs (${namesList(nsaids, lang)}) can slow renal clearance of Methotrexate, raising the risk of marrow, mucosal, or kidney toxicity.`
          : `Gli antinfiammatori FANS (${namesList(nsaids, lang)}) possono rallentare lo smaltimento renale del Metotrexato, aumentando il rischio di tossicità.`,
        whatToWatch: en
          ? 'Never add over-the-counter NSAIDs without rheumatologist approval.'
          : 'Non associare FANS da banco senza l’ok del reumatologo o del medico curante.',
        source: 'EMA / FDA Methotrexate Warning',
      });
    }

    if (ppis.length > 0) {
      const involved = [mtx, ...ppis];
      const mtxHigh = (doses[mtx.id] ?? 'standard') === 'high';
      alerts.push({
        id: 'pd:renal-mtx-ppi',
        kind: 'triple-whammy',
        level: mtxHigh ? 'high' : 'moderate',
        drugs: involved,
        title: en
          ? 'Possible delayed Methotrexate elimination (Methotrexate + PPI)'
          : 'Possibile rallentamento del Metotrexato (Metotrexato + Gastroprotettore IPP)',
        explanation: en
          ? `Proton pump inhibitors (${namesList(ppis, lang)}) can inhibit renal H+/K+-ATPase and OAT3 transport, delaying methotrexate clearance (especially important at higher doses or impaired kidney function).`
          : `I gastroprotettori IPP (${namesList(ppis, lang)}) possono rallentare lo smaltimento renale del metotrexato, aumentando la tossicità soprattutto a dosaggi medio-alti o con funzione renale ridotta.`,
        whatToWatch: en
          ? 'Discuss with your rheumatologist whether a PPI is needed or if famotidine is preferable.'
          : 'Valutare col reumatologo il monitoraggio di emocromo/transaminasi o un’alternativa gastrica.',
        source: 'FDA Label Methotrexate · EMA',
      });
    }

    const leflunomide = byId.get('leflunomide');
    if (leflunomide) {
      alerts.push({
        id: 'pd:renal-mtx-leflunomide',
        kind: 'triple-whammy',
        level: 'high',
        drugs: [mtx, leflunomide],
        title: en
          ? 'Additive liver & bone-marrow toxicity (Methotrexate + Leflunomide)'
          : 'Tossicità epatica e midollare sommata (Metotrexato + Leflunomide)',
        explanation: en
          ? 'Combining methotrexate with leflunomide increases the risk of hepatotoxicity, pancytopenia, and interstitial pneumonitis.'
          : 'Associare metotrexato e leflunomide somma il rischio di danno al fegato (transaminasi alte) e calo dei globuli del sangue.',
        whatToWatch: en
          ? 'Requires strict rheumatologist oversight with frequent CBC and liver enzyme checks.'
          : 'Richiede controllo stretto del reumatologo con emocromo e transaminasi ravvicinati.',
        source: 'EULAR · EMA SmPC Arava',
      });
    }

    const amox = byId.get('amoxicillina');
    const pipTazo = byId.get('piperacillina-tazobactam');
    const penicillins = [amox, pipTazo].filter((d): d is Drug => Boolean(d));
    if (penicillins.length > 0) {
      alerts.push({
        id: 'pd:renal-mtx-amoxicillin',
        kind: 'triple-whammy',
        level: 'moderate',
        drugs: [mtx, ...penicillins],
        title: en
          ? `Reduced renal Methotrexate excretion (Methotrexate + ${namesList(penicillins, lang)})`
          : `Eliminazione renale ridotta del Metotrexato (Metotrexato + ${namesList(penicillins, lang)})`,
        explanation: en
          ? `Penicillins (${namesList(penicillins, lang)}) compete for renal tubular secretion of methotrexate, potentially raising methotrexate levels and mucosal/hematologic toxicity.`
          : `Le penicilline (${namesList(penicillins, lang)}) competono nei reni con lo smaltimento del metotrexato, potendone aumentare la tossicità (afte, nausea, calo globuli bianchi).`,
        whatToWatch: en
          ? 'Monitor CBC and renal function when penicillins are co-administered with methotrexate.'
          : 'Informare il medico e valutare controllo di emocromo/funzione renale se si associa una penicillina al metotrexato.',
        source: 'FDA Label Methotrexate · AIFA',
      });
    }
  }

  // ==================== 7. IPERKALIEMIA (K+ ALTO) ====================
  const kRaisers: Drug[] = [
    ...aceArbs,
    ...kSparing,
    ...(byId.has('cotrimoxazolo') ? [byId.get('cotrimoxazolo')!] : []),
    ...(byId.has('potassio-integratore') ? [byId.get('potassio-integratore')!] : []),
    ...(byId.has('tacrolimus') ? [byId.get('tacrolimus')!] : []),
    ...(byId.has('ciclosporina') ? [byId.get('ciclosporina')!] : []),
  ];
  const uniqueKRaisers = Array.from(new Map(kRaisers.map((d) => [d.id, d])).values());
  const kGroups = [
    aceArbs.length > 0 ? 1 : 0,
    kSparing.length > 0 ? 1 : 0,
    byId.has('cotrimoxazolo') ? 1 : 0,
    byId.has('potassio-integratore') ? 1 : 0,
    byId.has('tacrolimus') || byId.has('ciclosporina') ? 1 : 0,
  ].reduce((a, b) => a + b, 0);

  if (kGroups >= 2) {
    const isHighK =
      kGroups >= 3 ||
      byId.has('cotrimoxazolo') ||
      byId.has('potassio-integratore') ||
      byId.has('tacrolimus') ||
      byId.has('ciclosporina') ||
      nsaids.length > 0;
    const involved = nsaids.length > 0 ? [...uniqueKRaisers, ...nsaids] : uniqueKRaisers;
    alerts.push({
      id: 'pd:hyperkalemia',
      kind: 'hyperkalemia',
      level: isHighK ? 'high' : 'moderate',
      drugs: involved,
      title: en
        ? `High potassium (hyperkalemia) risk (${involved.length} agents)`
        : `Rischio potassio alto / iperkaliemia (${involved.length} voci)`,
      explanation: en
        ? `${namesList(involved, lang)} all promote potassium retention (note: trimethoprim in co-trimoxazole acts like a potassium-sparing diuretic). High potassium can trigger sudden cardiac arrhythmias.`
        : `${namesList(involved, lang)} favoriscono tutti l’accumulo di potassio nel sangue (attenzione: anche il cotrimoxazolo/Bactrim trattiene potassio nei reni!). Il potassio troppo alto può causare aritmie cardiache.`,
      whatToWatch: en
        ? 'Check blood potassium (K+) and creatinine promptly; avoid potassium supplements or low-sodium potassium salt substitutes.'
        : 'Controllare potassiemia e creatinina col medico; evitare integratori di potassio o sali dietetici ricchi di potassio.',
      source: 'ESC / ACC · BMJ Co-trimoxazole Safety · Beers Criteria',
    });
  }

  // ==================== 8. IPONATRIEMIA / SIADH (SODIO BASSO) ====================
  const siadhPsych = drugs.filter((d) => SIADH_PSYCH_NEURO.has(d.id));
  const hasCbzOxc = byId.has('carbamazepina') || byId.has('oxcarbazepina');
  if (
    (thiazides.length > 0 && (siadhPsych.length > 0 || ppis.length > 0)) ||
    (hasCbzOxc && ssriSnris.length > 0) ||
    (siadhPsych.length >= 2 && ppis.length > 0)
  ) {
    const involved = Array.from(
      new Set([...thiazides, ...siadhPsych, ...(thiazides.length > 0 ? ppis : [])]),
    );
    const isHighNa =
      (thiazides.length > 0 && siadhPsych.length > 0) ||
      (hasCbzOxc && (thiazides.length > 0 || ssriSnris.length > 0));
    alerts.push({
      id: 'pd:hyponatremia-siadh',
      kind: 'hyponatremia',
      level: isHighNa ? 'high' : 'moderate',
      drugs: involved,
      title: en
        ? `Low sodium (hyponatremia / SIADH) risk (${involved.length} agents)`
        : `Rischio sodio basso nel sangue (iponatriemia / SIADH · ${involved.length} farmaci)`,
      explanation: en
        ? `${namesList(involved, lang)} can additively lower blood sodium (via renal sodium loss or SIADH), causing fatigue, confusion, gait instability, falls, or seizures — especially in older adults during the first weeks.`
        : `${namesList(involved, lang)} possono abbassare insieme il sodio nel sangue (perdita renale o SIADH), provocando stanchezza, confusione mentale, instabilità e cadute, specie negli anziani nelle prime settimane di cura.`,
      whatToWatch: en
        ? 'Doctors commonly check serum sodium (Na+) 1–2 weeks after starting or combining these drugs.'
        : 'Il medico controlla spesso la sodiemia (Na+) dopo 1–2 settimane dall’avvio o dall’associazione.',
      source: 'AGS Beers Criteria® · STOPP v3 · EMA',
    });
  }

  // ==================== 9. IPOGLICEMIA & MASCHERAMENTO SINTOMI ====================
  const hypoDrugs = drugs.filter((d) => HYPOGLYCEMIC_AGENTS.has(d.id));
  const fqDrugs = drugs.filter((d) => FLUOROQUINOLONES.has(d.id));
  const bactrim = byId.get('cotrimoxazolo');
  const acuteAlcohol = byId.get('alcol-acuto');
  const glibenclamide = byId.get('glibenclamide');

  if (hypoDrugs.length > 0) {
    const hypoModifiers: Drug[] = [
      ...betaBlockers,
      ...fqDrugs,
      ...(bactrim ? [bactrim] : []),
      ...(acuteAlcohol ? [acuteAlcohol] : []),
    ];
    if (hypoDrugs.length >= 2 || hypoModifiers.length > 0 || glibenclamide) {
      const involved = Array.from(new Set([...hypoDrugs, ...hypoModifiers]));
      const hasSevereTrigger =
        hypoDrugs.length >= 2 ||
        fqDrugs.length > 0 ||
        Boolean(bactrim) ||
        Boolean(acuteAlcohol) ||
        Boolean(glibenclamide);
      const notesIt: string[] = [];
      const notesEn: string[] = [];
      if (betaBlockers.length > 0) {
        notesIt.push(
          `i beta-bloccanti (${namesList(betaBlockers, lang)}) possono mascherare i campanelli d’allarme dell’ipoglicemia (tachicardia e tremore; resta spesso la sudorazione)`,
        );
        notesEn.push(
          `beta-blockers (${namesList(betaBlockers, lang)}) can mask tachycardia/tremor warning signs of low blood sugar`,
        );
      }
      if (fqDrugs.length > 0) {
        notesIt.push(
          `i fluorochinoloni (${namesList(fqDrugs, lang)}) possono causare cali improvvisi e gravi di glicemia (avvertenza FDA)`,
        );
        notesEn.push(
          `fluoroquinolones (${namesList(fqDrugs, lang)}) carry an FDA warning for severe sudden hypoglycemia`,
        );
      }
      if (bactrim) {
        notesIt.push(
          'il cotrimoxazolo (Bactrim) potenzia fortemente le sulfaniluree e può scatenare ipoglicemie severe',
        );
        notesEn.push(
          'co-trimoxazole strongly potentiates sulfonylureas and can trigger severe hypoglycemia',
        );
      }
      if (acuteAlcohol) {
        notesIt.push('l’alcol frena il rilascio epatico di glucosio, favorendo ipoglicemia ritardata');
        notesEn.push('alcohol blocks hepatic glucose release, promoting delayed hypoglycemia');
      }
      if (glibenclamide) {
        notesIt.push(
          'la glibenclamide ha una durata molto lunga ed è segnalata dai criteri Beers per alto rischio di ipoglicemia prolungata negli anziani',
        );
        notesEn.push(
          'glyburide/glibenclamide is flagged by AGS Beers for prolonged severe hypoglycemia in older adults',
        );
      }
      if (hypoDrugs.length >= 2) {
        notesIt.push(`sono associati più ipoglicemizzanti diretti (${namesList(hypoDrugs, lang)})`);
        notesEn.push(`multiple direct glucose-lowering agents are combined (${namesList(hypoDrugs, lang)})`);
      }

      alerts.push({
        id: 'pd:hypoglycemia-risk',
        kind: 'hypoglycemia',
        level: hasSevereTrigger ? 'high' : 'moderate',
        drugs: involved,
        title: en
          ? `Hypoglycemia & symptom-masking risk (${involved.length} agents)`
          : `Rischio ipoglicemia e mascheramento sintomi (${involved.length} voci)`,
        explanation: en
          ? `With ${namesList(hypoDrugs, lang)}: ${notesEn.join('; ')}.`
          : `In presenza di ${namesList(hypoDrugs, lang)}: ${notesIt.join('; ')}.`,
        whatToWatch: en
          ? 'Monitor fingerstick/CGM blood glucose more frequently and discuss safer alternatives with your doctor.'
          : 'Controllare più spesso la glicemia capillare e verificare col diabetologo o medico curante eventuali alternative più sicure.',
        source: 'FDA Dysglycemia Warning · ADA · AGS Beers Criteria®',
      });
    }
  }

  // ==================== 10. RISCHIO SANGUINAMENTO SOMMATO ====================
  const ginkgo = byId.get('ginkgo');
  const bleedGroups = [
    anticoag.length > 0 ? 1 : 0,
    antiplat.length > 0 ? 1 : 0,
    nsaids.length > 0 ? 1 : 0,
    ssris.length > 0 ? 1 : 0,
    steroids.length > 0 && (nsaids.length > 0 || anticoag.length > 0 || antiplat.length > 0)
      ? 1
      : 0,
    ginkgo && (anticoag.length > 0 || antiplat.length > 0) ? 1 : 0,
  ].reduce((a, b) => a + b, 0);

  if (
    (anticoag.length > 0 &&
      (antiplat.length > 0 ||
        nsaids.length > 0 ||
        ssris.length > 0 ||
        steroids.length > 0 ||
        Boolean(ginkgo))) ||
    (antiplat.length > 0 &&
      (nsaids.length > 0 || ssris.length > 0 || steroids.length > 0 || Boolean(ginkgo))) ||
    (nsaids.length > 0 && (ssris.length > 0 || steroids.length > 0 || Boolean(acuteAlcohol)))
  ) {
    const involved = Array.from(
      new Set([
        ...anticoag,
        ...antiplat,
        ...nsaids,
        ...ssris,
        ...(nsaids.length > 0 || anticoag.length > 0 || antiplat.length > 0 ? steroids : []),
        ...(ginkgo && (anticoag.length > 0 || antiplat.length > 0) ? [ginkgo] : []),
        ...(nsaids.length > 0 && acuteAlcohol ? [acuteAlcohol] : []),
      ]),
    );
    const isHigh =
      (anticoag.length > 0 && (nsaids.length > 0 || antiplat.length > 0)) ||
      (nsaids.length > 0 && steroids.length > 0) ||
      bleedGroups >= 3;
    alerts.push({
      id: 'pd:bleeding-sum',
      kind: 'bleeding',
      level: isHigh ? 'high' : 'moderate',
      drugs: involved,
      title: en
        ? `Additive bleeding / GI ulcer risk (${involved.length} agents)`
        : `Rischio sanguinamento e ulcera gastrica sommato (${involved.length} voci)`,
      explanation: en
        ? `${namesList(involved, lang)} additively affect clotting, platelets, or gastric mucosal protection (note: corticosteroids + NSAIDs sharply raise GI ulcer bleeding; Ginkgo adds antiplatelet effects).`
        : `${namesList(involved, lang)} agiscono insieme su coagulazione, piastrine o mucosa dello stomaco (attenzione: cortisone + FANS moltiplicano il rischio di ulcera gastrica; il Ginkgo riduce l’aggregazione piastrinica).`,
      whatToWatch: en
        ? 'Doctors often review gastroprotection (e.g. pantoprazole), avoid unnecessary NSAIDs/herbs, and monitor hemoglobin/bruising.'
        : 'Il medico valuta spesso una protezione gastrica (es. pantoprazolo), di evitare FANS/integratori non indispensabili e controllare eventuali lividi o feci scure.',
      source: 'ESC · AGA · AGS Beers Criteria®',
    });
  }

  // ==================== 11. CARICO ANTICOLINERGICO PESATO (SCALA ACB) & ANTAGONISMO DEMENZA ====================
  const acbEntries = drugs
    .map((d) => ({ drug: d, score: ACB_SCORES[d.id] ?? 0 }))
    .filter((x) => x.score > 0);
  const totalAcb = acbEntries.reduce((sum, x) => sum + x.score, 0);
  const strongAcbDrugs = acbEntries.filter((x) => x.score >= 2).map((x) => x.drug);

  if (chEI.length > 0 && strongAcbDrugs.length > 0) {
    const involved = [...chEI, ...strongAcbDrugs];
    alerts.push({
      id: 'pd:anticholinergic-chei-antagonism',
      kind: 'anticholinergic',
      level: 'high',
      drugs: involved,
      title: en
        ? 'Direct therapeutic antagonism (Anticholinergic + Dementia medication)'
        : 'Antagonismo diretto: farmaci opposti (Anticolinergico + Farmaco per la memoria)',
      explanation: en
        ? `${namesList(strongAcbDrugs, lang)} strongly block acetylcholine, directly cancelling the cognitive benefit of ${namesList(chEI, lang)} and worsening confusion or delirium.`
        : `${namesList(strongAcbDrugs, lang)} bloccano fortemente l’acetilcolina e remano esattamente contro ${namesList(chEI, lang)}, annullandone il beneficio cognitivo e peggiorando confusione o delirium.`,
      whatToWatch: en
        ? 'Avoid strong anticholinergics in patients taking donepezil, rivastigmine, or galantamine.'
        : 'Chiedere al medico o geriatra alternative non anticolinergiche (es. per vescica, sonno o allergia).',
      source: 'AGS Beers Criteria® · STOPP v3',
    });
  }

  if (totalAcb >= 2 && (acbEntries.length >= 2 || totalAcb >= 3)) {
    const involved = acbEntries.map((x) => x.drug);
    const breakdown = acbEntries
      .map((x) => `${en && x.drug.enName ? x.drug.enName : x.drug.name} (+${x.score})`)
      .join(', ');
    alerts.push({
      id: 'pd:anticholinergic',
      kind: 'anticholinergic',
      level: totalAcb >= 3 ? 'high' : 'moderate',
      drugs: involved,
      title: en
        ? `Cumulative Anticholinergic Burden: ACB score ${totalAcb} (${acbEntries.length} drug${acbEntries.length > 1 ? 's' : ''})`
        : `Carico anticolinergico cumulativo: punteggio ACB ${totalAcb} (${acbEntries.length} ${acbEntries.length === 1 ? 'farmaco' : 'farmaci'})`,
      explanation: en
        ? `Weighted ACB breakdown: ${breakdown}. An ACB score ≥ 3 is clinically linked to confusion, delirium, dry mouth, constipation, urinary retention, blurred vision, and falls in older adults.`
        : `Dettaglio punteggio ACB: ${breakdown}. Un punteggio ACB ≥ 3 si associa a maggior rischio di confusione mentale, delirium, stitichezza, bocca secca, ritenzione urinaria e cadute nell’anziano.`,
      whatToWatch: en
        ? 'Review with your physician or geriatrician whether lower-ACB alternatives exist (e.g. mirabegron instead of oxybutynin, second-gen antihistamines).'
        : 'Verificare col medico o geriatra se esistono alternative a minor carico anticolinergico.',
      source: 'ACB Scale · AGS Beers Criteria® 2023',
    });
  }

  // ==================== 12. BLOCCO DOPAMINERGICO (PARKINSON, EPS, SNM) ====================
  const parkinsonDrugs = drugs.filter((d) => PARKINSON_DOPAMINERGICS.has(d.id));
  const d2Antagonists = drugs.filter((d) => D2_ANTAGONISTS.has(d.id));
  const allAntipsychotics = drugs.filter((d) => ALL_ANTIPSYCHOTICS.has(d.id));

  if (parkinsonDrugs.length > 0 && d2Antagonists.length > 0) {
    const involved = [...parkinsonDrugs, ...d2Antagonists];
    alerts.push({
      id: 'pd:dopamine-parkinson-antagonism',
      kind: 'dopamine',
      level: 'high',
      drugs: involved,
      title: en
        ? 'Direct Parkinson antagonism (Dopamine blocker + Levodopa/Dopamine agonist)'
        : 'Antagonismo nel Parkinson (Bloccante dopamina + Levodopa/Agonista)',
      explanation: en
        ? `${namesList(d2Antagonists, lang)} block central D2 dopamine receptors, directly opposing ${namesList(parkinsonDrugs, lang)} and risking sudden worsening of rigidity, tremor, akinesia, or falls (note: metoclopramide crosses into the brain; domperidone is preferred for nausea in Parkinson’s).`
        : `${namesList(d2Antagonists, lang)} bloccano i recettori D2 della dopamina nel cervello, contrastando direttamente ${namesList(parkinsonDrugs, lang)} con rischio di peggioramento brusco di rigidità, tremori e blocco motorio.`,
      whatToWatch: en
        ? 'Avoid standard antipsychotics and metoclopramide in Parkinson’s disease; consult the neurologist (quetiapine/clozapine are safer if antipsychotic therapy is strictly needed).'
        : 'Evitare antipsicotici tipici/atipici ad alto blocco D2 e metoclopramide nel Parkinson; consultare sempre il neurologo.',
      source: 'AGS Beers Criteria® · MDS Parkinson Guidelines',
    });
  } else if (d2Antagonists.length >= 2) {
    alerts.push({
      id: 'pd:dopamine-dual-antagonists',
      kind: 'dopamine',
      level: 'high',
      drugs: d2Antagonists,
      title: en
        ? `Additive dopamine blockade — EPS / NMS risk (${namesList(d2Antagonists, lang)})`
        : `Blocco dopaminergico sommato — rischio EPS / rigidità (${namesList(d2Antagonists, lang)})`,
      explanation: en
        ? `Combining multiple D2 blockers (${namesList(d2Antagonists, lang)}) increases extrapyramidal symptoms (stiffness, tremor, akathisia, tardive dyskinesia), prolactin elevation, and rare neuroleptic malignant syndrome.`
        : `Associare più bloccanti dopaminergici (${namesList(d2Antagonists, lang)}) aumenta il rischio di sintomi extrapiramidali (rigidità, tremori, irrequietezza motoria) e rara sindrome neurolettica maligna.`,
      whatToWatch: en
        ? 'Confirm dual therapy with the psychiatrist/neurologist and report fever, stiffness, or tremor.'
        : 'Verificare l’associazione con lo specialista e segnalare rigidità, tremori o febbre inspiegabile.',
      source: 'APA · Clinical Psychopharmacology',
    });
  }

  const litio = byId.get('litio');
  if (litio && allAntipsychotics.length > 0) {
    const involved = [litio, ...allAntipsychotics];
    const hasHaloperidol = byId.has('aloperidolo');
    alerts.push({
      id: 'pd:dopamine-lithium-antipsychotic',
      kind: 'dopamine',
      level: hasHaloperidol ? 'high' : 'moderate',
      drugs: involved,
      title: en
        ? 'Neurotoxicity / extrapyramidal watch (Lithium + Antipsychotic)'
        : 'Sorveglianza neurotossicità / rigidità (Litio + Antipsicotico)',
      explanation: en
        ? `Although commonly co-prescribed in bipolar disorder, ${namesList(involved, lang)} can occasionally trigger extrapyramidal symptoms, encephalopathy, or neuroleptic malignant syndrome — particularly at high lithium levels or with haloperidol.`
        : `Pur essendo una combinazione usata spesso nel disturbo bipolare, ${namesList(involved, lang)} richiede attenzione a rigidità, tremore, confusione o febbre, specie con litiemia alta o con aloperidolo.`,
      whatToWatch: en
        ? 'Keep serum lithium in target range and report sudden confusion, stiffness, or fever.'
        : 'Mantenere la litiemia controllata e segnalare subito confusione improvvisa, febbre o rigidità.',
      source: 'FDA Label Lithium · CANMAT Bipolar Guidelines',
    });
  }

  // ==================== 13. SOGLIA CONVULSIVA (INDIPENDENTE DALLA PRIVAZIONE DI SONNO) ====================
  const seizureDrugs = drugs.filter((d) => SEIZURE_THRESHOLD_LOWERING.has(d.id));
  if (seizureDrugs.length >= 2) {
    const hasHighSeizure =
      seizureDrugs.some((d) =>
        ['bupropione', 'tramadolo', 'clozapina', 'teofillina', 'tiocolchicoside'].includes(
          d.id,
        ),
      ) || seizureDrugs.length >= 3;
    alerts.push({
      id: 'pd:seizure-threshold-stack',
      kind: 'seizure',
      level: hasHighSeizure ? 'high' : 'moderate',
      drugs: seizureDrugs,
      title: en
        ? `Additive seizure-threshold lowering (${seizureDrugs.length} drugs)`
        : `Abbassamento sommato della soglia convulsiva (${seizureDrugs.length} farmaci)`,
      explanation: en
        ? `${namesList(seizureDrugs, lang)} each lower the seizure threshold. Combining them — especially at higher doses, with sleep deprivation, alcohol withdrawal, or epilepsy history — increases seizure risk.`
        : `${namesList(seizureDrugs, lang)} abbassano ciascuno la soglia convulsiva. Sommarli insieme — specie a dosi alte, con poco sonno o storia di crisi — aumenta il rischio di convulsioni.`,
      whatToWatch: en
        ? 'Avoid exceeding maximum daily doses (especially bupropion, tramadol, theophylline) and review with your clinician.'
        : 'Rispettare rigorosamente le dosi massime (specie bupropione, tramadolo, teofillina) e parlarne col medico.',
      source: 'FDA Labels · EMA Safety Warnings',
    });
  }

  // ==================== 14. pH GASTRICO, CHELAZIONE & MICRONUTRIENTI ====================
  const vitK = byId.get('vitamina-k');
  const vkas = drugs.filter((d) => d.id === 'warfarin' || d.id === 'acenocumarolo');
  if (vitK && vkas.length > 0) {
    const involved = [vitK, ...vkas];
    alerts.push({
      id: 'pd:food-vitk-vka',
      kind: 'food-absorption',
      level: 'high',
      drugs: involved,
      title: en
        ? 'Vitamin K fluctuations antagonize Warfarin / Acenocoumarol'
        : 'Sbalzi di Vitamina K riducono l’effetto di Warfarin / Sintrom',
      explanation: en
        ? `Sudden increases in leafy greens rich in Vitamin K counteract ${namesList(vkas, lang)} and lower INR (higher clot risk); sudden drops raise INR (bleeding risk).`
        : `Aumenti improvvisi di verdure ricche di Vitamina K contrastano direttamente ${namesList(vkas, lang)} abbassando l’INR (minor protezione); riduzioni brusche invece alzano l’INR.`,
      whatToWatch: en
        ? 'You do not need to ban greens — keep intake steady week-to-week and check INR.'
        : 'Non vanno eliminate, ma mantenute in quantità costanti settimana dopo settimana monitorando l’INR.',
      source: 'FDA Warfarin Guide · FCSA',
    });
  }

  const licorice = byId.get('liquirizia');
  const licoriceTargets = drugs.filter(
    (d) => DIURETICS.has(d.id) || d.id === 'digossina' || ACE_OR_ARB.has(d.id),
  );
  if (licorice && licoriceTargets.length > 0) {
    const involved = [licorice, ...licoriceTargets];
    alerts.push({
      id: 'pd:food-licorice',
      kind: 'food-absorption',
      level: byId.has('digossina') ? 'high' : 'moderate',
      drugs: involved,
      title: en
        ? 'Black licorice lowers potassium & raises blood pressure'
        : 'Liquirizia nera: abbassa il potassio e alza la pressione',
      explanation: en
        ? 'Regular black licorice depletes potassium and promotes fluid retention, counteracting blood-pressure drugs and raising digoxin toxicity risk.'
        : 'Il consumo frequente di liquirizia vera favorisce la perdita di potassio e l’aumento della pressione, contrastando gli antipertensivi e aumentando la tossicità della digossina.',
      whatToWatch: en
        ? 'Limit real black licorice or switch to deglycyrrhizinated (DGL) products.'
        : 'Limitare la liquirizia pura (o parlarne col medico se si assume digossina o diuretici).',
      source: 'FDA Consumer Update · EMA HMPC',
    });
  }

  // Chelazione da Calcio, Ferro orale, Magnesio/Antiacidi
  const chelators = drugs.filter((d) =>
    ['calcio', 'ferro-orale', 'magnesio-antiacidi'].includes(d.id),
  );
  const chelatedGeneral = drugs.filter((d) =>
    [
      'levotiroxina',
      'alendronato',
      'risedronato',
      'ciprofloxacina',
      'levofloxacina',
      'moxifloxacina',
      'doxiciclina',
    ].includes(d.id),
  );
  const ferro = byId.get('ferro-orale');
  const levodopa = byId.get('levodopa');

  if (ferro && levodopa) {
    alerts.push({
      id: 'pd:food-iron-levodopa',
      kind: 'food-absorption',
      level: 'high',
      drugs: [ferro, levodopa],
      title: en
        ? 'Oral Iron blocks Levodopa absorption (~30–50% drop)'
        : 'Il Ferro orale blocca l’assorbimento della Levodopa (-30–50%)',
      explanation: en
        ? 'Oral iron salts chelate levodopa in the gut, cutting blood levels by up to half and triggering sudden Parkinson’s "off" episodes or rigidity.'
        : 'Il ferro orale lega chimicamente la levodopa nello stomaco, dimezzandone l’assorbimento e provocando blocchi motori o perdita di efficacia nel Parkinson.',
      whatToWatch: en
        ? 'Separate oral iron and levodopa by at least 2–3 hours.'
        : 'Distanziare sempre ferro orale e levodopa di almeno 2–3 ore.',
      source: 'MDS Parkinson Guidelines · AIFA SmPC',
    });
  }

  if (chelators.length > 0 && chelatedGeneral.length > 0) {
    const involved = [...chelators, ...chelatedGeneral];
    alerts.push({
      id: 'pd:food-calcium-absorption',
      kind: 'food-absorption',
      level: 'moderate',
      drugs: involved,
      title: en
        ? `Stomach absorption spacing needed (${namesList(chelators, lang)} + oral drugs)`
        : `Distanziare l’assunzione nello stomaco (${namesList(chelators, lang)} + farmaci orali)`,
      explanation: en
        ? `Minerals (${namesList(chelators, lang)}) bind ${namesList(chelatedGeneral, lang)} in the digestive tract and sharply reduce how much enters the bloodstream (risk of antibiotic failure or elevated TSH).`
        : `I minerali (${namesList(chelators, lang)}) si legano nello stomaco a ${namesList(chelatedGeneral, lang)} e ne riducono molto l’assorbimento nel sangue (rischio di antibiotico inefficace o TSH alto).`,
      whatToWatch: en
        ? 'Separate mineral supplements/antacids by at least 2–4 hours from these medications.'
        : 'Separare calcio, ferro o antiacidi di almeno 2–4 ore rispetto a questi farmaci (chiedere al farmacista lo schema migliore).',
      source: 'FDA / AIFA SmPC Absorption Interactions',
    });
  }

  // pH gastrico: IPP / H2 + Itraconazolo / Ketoconazolo
  const acidDependentAzoles = drugs.filter(
    (d) => d.id === 'itraconazolo' || d.id === 'ketoconazolo',
  );
  if (acidSupp.length > 0 && acidDependentAzoles.length > 0) {
    const involved = [...acidSupp, ...acidDependentAzoles];
    alerts.push({
      id: 'pd:ph-azole-absorption',
      kind: 'stomach-ph',
      level: 'high',
      drugs: involved,
      title: en
        ? `Stomach pH blocks antifungal absorption (${namesList(acidDependentAzoles, lang)})`
        : `Il pH dello stomaco riduce molto l’assorbimento di ${namesList(acidDependentAzoles, lang)}`,
      explanation: en
        ? `${namesList(acidDependentAzoles, lang)} capsules require strong stomach acid to dissolve. Acid suppressors (${namesList(acidSupp, lang)}) sharply cut absorption and can cause antifungal treatment failure.`
        : `Le capsule di ${namesList(acidDependentAzoles, lang)} hanno bisogno dell’acidità dello stomaco per sciogliersi: i gastroprotettori (${namesList(acidSupp, lang)}) ne abbattono l’assorbimento e possono far fallire la terapia.`,
      whatToWatch: en
        ? 'Ask the physician whether an alternative antifungal (e.g. fluconazole/terbinafine) or liquid formulation is needed.'
        : 'Verificare col medico un antifungino alternativo o una formulazione non dipendente dal pH.',
      source: 'FDA Labels Sporanox/Nizoral · EMA',
    });
  }

  // pH gastrico: IPP + Levotiroxina / Ferro / B12 & Metformina + B12 / IPP + Diuretico + Digossina
  const ppiAbsTargets = drugs.filter((d) =>
    ['levotiroxina', 'ferro-orale', 'vitamina-b12'].includes(d.id),
  );
  if (ppis.length > 0 && ppiAbsTargets.length > 0) {
    const involved = [...ppis, ...ppiAbsTargets];
    alerts.push({
      id: 'pd:ph-ppi-nutrients',
      kind: 'stomach-ph',
      level: 'moderate',
      drugs: involved,
      title: en
        ? `Stomach acid reduction impairs absorption (${namesList(ppiAbsTargets, lang)})`
        : `Acidità ridotta da IPP: minor assorbimento di ${namesList(ppiAbsTargets, lang)}`,
      explanation: en
        ? `Long-term proton pump inhibitors (${namesList(ppis, lang)}) raise gastric pH and reduce absorption of levothyroxine tablets, oral iron, and Vitamin B12.`
        : `I gastroprotettori IPP (${namesList(ppis, lang)}) riducono l’acidità gastrica necessaria ad assorbire bene le compresse di levotiroxina, il ferro orale e la vitamina B12.`,
      whatToWatch: en
        ? 'Monitor TSH, ferritin, or Vitamin B12 periodically; liquid/soft-gel levothyroxine is less affected by pH.'
        : 'Controllare periodicamente TSH, ferritina o vitamina B12 col medico (per Eutirox valutare distanziamento o formulazione liquida/soft-gel).',
      source: 'ATA Thyroid Guidelines · AGA PPI Guidance',
    });
  }

  const metformina = byId.get('metformina');
  const vitB12 = byId.get('vitamina-b12');
  if (metformina && (ppis.length > 0 || vitB12)) {
    const involved = Array.from(
      new Set([metformina, ...ppis, ...(vitB12 ? [vitB12] : [])]),
    );
    alerts.push({
      id: 'pd:ph-metformin-b12',
      kind: 'stomach-ph',
      level: ppis.length > 0 ? 'moderate' : 'low',
      drugs: involved,
      title: en
        ? 'Vitamin B12 depletion watch (Chronic Metformin ± PPI)'
        : 'Attenzione carenza di Vitamina B12 (Metformina cronica ± IPP)',
      explanation: en
        ? 'Chronic metformin impairs ileal Vitamin B12 uptake, and adding a PPI compounds the deficiency risk (anemia, tingling/neuropathy).'
        : 'L’uso prolungato di metformina riduce l’assorbimento intestinale della vitamina B12; se si associa un gastroprotettore IPP il rischio di carenza (anemia, formicolii ai piedi) si somma.',
      whatToWatch: en
        ? 'ADA guidelines advise periodic serum Vitamin B12 testing in long-term metformin users.'
        : 'Le linee guida diabetologiche ADA consigliano un controllo periodico della vitamina B12 nel sangue.',
      source: 'ADA Standards of Care · FDA',
    });
  }

  if (ppis.length > 0 && kWastingDiur.length > 0 && digossina) {
    const involved = [...ppis, ...kWastingDiur, digossina];
    alerts.push({
      id: 'pd:ph-ppi-hypomagnesemia-digoxin',
      kind: 'stomach-ph',
      level: 'moderate',
      drugs: involved,
      title: en
        ? 'Hypomagnesemia risk amplifying Digoxin (Long-term PPI + Diuretic + Digoxin)'
        : 'Rischio magnesio basso con Digossina (IPP cronico + Diuretico + Digossina)',
      explanation: en
        ? 'Long-term PPIs combined with diuretics can cause low blood magnesium (FDA warning), increasing cardiac sensitivity to digoxin toxicity.'
        : 'L’uso prolungato di IPP insieme ai diuretici può abbassare il magnesio nel sangue (avvertenza FDA), aumentando la vulnerabilità del cuore alla tossicità della digossina.',
      whatToWatch: en
        ? 'Check serum magnesium alongside potassium during routine lab work.'
        : 'Inserire il magnesio tra gli esami del sangue periodici insieme al potassio.',
      source: 'FDA Drug Safety Communication (PPIs & Magnesium)',
    });
  }

  // ==================== 15. VIGILANZA, VEGLIA, ATTENZIONE E SOVRACCARICO STIMOLANTE ====================
  const rxStimulants = drugs.filter((d) => PRESCRIPTION_STIMULANTS.has(d.id));
  const activating = drugs.filter((d) => ACTIVATING_AGENTS.has(d.id));
  const allStimulants = [...rxStimulants, ...activating];

  if (rxStimulants.length >= 2) {
    const involved = [...rxStimulants, ...activating];
    alerts.push({
      id: 'pd:stimulant-dual-rx',
      kind: 'stimulant-overload',
      level: 'high',
      drugs: involved,
      title: en
        ? `High CNS & cardiovascular overstimulation (${namesList(involved, lang)})`
        : `Sovraccarico stimolante alto su veglia, attenzione e cuore (${involved.length} voci)`,
      explanation: en
        ? `Combining multiple prescription stimulants (${namesList(rxStimulants, lang)})${
            activating.length > 0 ? ` alongside ${namesList(activating, lang)}` : ''
          } stacks dopaminergic and adrenergic drive. Literature documents higher risks of tachycardia, blood pressure spikes, anxiety/tremor, severe insomnia, and paradoxical attention impairment (overshooting the optimal cognitive focus window).`
        : `Associare più stimolanti da prescrizione (${namesList(rxStimulants, lang)})${
            activating.length > 0 ? ` insieme a ${namesList(activating, lang)}` : ''
          } somma una forte spinta dopaminergica e adrenergica. La letteratura segnala aumento di battito e pressione, ansia/tremori, insonnia marcata e un effetto paradosso sull’attenzione (oltre la finestra ottimale, il focus peggiora e diventa dispersivo/teso).`,
      whatToWatch: en
        ? 'Combining amphetamines and methylphenidate is generally avoided unless specifically structured by a specialist; cut caffeine/decongestants and monitor heart rate, blood pressure, and sleep.'
        : 'Combinare anfetamine e metilfenidato è raramente indicato se non su schema specialistico mirato: ridurre o evitare caffeina/decongestionanti e monitorare frequenza cardiaca, pressione e sonno col medico.',
      source: 'FDA Stimulant Labels · PubMed ADHD Pharmacology',
    });
  } else if (rxStimulants.length === 1 && activating.length >= 1) {
    const hasHeavyCombo =
      activating.some((d) =>
        ['energy-drink', 'pseudoefedrina', 'teofillina', 'bupropione'].includes(d.id),
      ) || activating.length >= 2;
    const involved = [...rxStimulants, ...activating];
    alerts.push({
      id: 'pd:stimulant-rx-plus-habit',
      kind: 'stimulant-overload',
      level: hasHeavyCombo ? 'high' : 'moderate',
      drugs: involved,
      title: en
        ? `Additive wakefulness & sympathetic stimulation (${namesList(involved, lang)})`
        : `Stimolazione sommata su veglia, cuore e attenzione (${namesList(involved, lang)})`,
      explanation: en
        ? `Pairing ${namesList(rxStimulants, lang)} with ${namesList(activating, lang)} adds adenosine blockade or adrenergic tone on top of catecholamine stimulation. Clinical studies report more jitteriness, anxiety, palpitations, delayed sleep onset, and no reliable extra gain in sustained attention (often worse focus when over-aroused).`
        : `Unire ${namesList(rxStimulants, lang)} con ${namesList(activating, lang)} somma un’ulteriore spinta su sistema nervoso e battito (es. blocco dell’adenosina della caffeina + catecolamine). Gli studi clinici mostrano più nervosismo, palpitazioni, ritardo nell’addormentamento e nessun reale vantaggio sull’attenzione sostenuta (anzi, l’iperattivazione può peggiorare la concentrazione).`,
      whatToWatch: en
        ? 'Limit caffeine/energy drinks (especially after early afternoon), avoid OTC pseudoephedrine without advice, and review pulse/sleep with your doctor.'
        : 'Moderare caffeina ed energy drink (specie dal primo pomeriggio in poi), fare attenzione ai decongestionanti da banco e monitorare sonno e battito col medico.',
      source: 'PubMed · FDA Labeling · Drugs.com Clinical Monograph',
    });
  } else if (activating.length >= 2) {
    const hasHighRiskPair =
      activating.some((d) =>
        ['energy-drink', 'pseudoefedrina', 'teofillina'].includes(d.id),
      ) || activating.length >= 3;
    alerts.push({
      id: 'pd:stimulant-activating-stack',
      kind: 'stimulant-overload',
      level: hasHighRiskPair ? 'moderate' : 'low',
      drugs: activating,
      title: en
        ? `Cumulative alertness & insomnia load (${activating.length} activating agents)`
        : `Carico attivante sommato su veglia e insonnia (${activating.length} voci)`,
      explanation: en
        ? `${namesList(activating, lang)} all raise wakefulness or sympathetic tone, increasing jitteriness, heart rate, and difficulty falling or staying asleep.`
        : `${namesList(activating, lang)} aumentano tutti lo stato di allerta o il tono simpatico, facilitando agitazione, battito accelerato e difficoltà ad addormentarsi.`,
      whatToWatch: en
        ? 'Keep activating doses earlier in the day and review OTC decongestants or energy drinks.'
        : 'Tenere le assunzioni attivanti nella prima parte della giornata e limitare energy drink o decongestionanti da banco.',
      source: 'EFSA · FDA OTC Monographs',
    });
  }

  // ==================== 16. CONFLITTO VEGLIA vs SONNO ====================
  const sleepPromoters = drugs.filter((d) => SLEEP_PROMOTERS.has(d.id));
  const caffeineOrStim = drugs.filter(
    (d) =>
      PRESCRIPTION_STIMULANTS.has(d.id) ||
      d.id === 'caffeina' ||
      d.id === 'energy-drink',
  );

  if (acuteAlcohol && caffeineOrStim.length > 0) {
    const involved = [acuteAlcohol, ...caffeineOrStim];
    alerts.push({
      id: 'pd:sleep-alcohol-stimulant-masking',
      kind: 'sleep-wake-conflict',
      level: 'high',
      drugs: involved,
      title: en
        ? 'Sedation masking & impaired judgment (Alcohol + Stimulants / Caffeine)'
        : 'Mascheramento della sedazione e attenzione ridotta (Alcol + Stimolanti/Caffeina)',
      explanation: en
        ? `Mixing alcohol with ${namesList(caffeineOrStim, lang)} creates a "wide-awake impaired" state: stimulants mask the feeling of drowsiness without restoring real reaction time, coordination, or attention, and worsen night-time sleep fragmentation.`
        : `Mescolare alcol con ${namesList(caffeineOrStim, lang)} maschera la sensazione soggettiva di sonnolenza, ma riflessi, attenzione e coordinazione restano compromessi; in più la qualità del sonno notturno si frammenta molto.`,
      whatToWatch: en
        ? 'Do not rely on caffeine or stimulants to "sober up" or drive safely; avoid combining alcohol with prescription stimulants.'
        : 'Caffeina e stimolanti non "annullano" l’effetto dell’alcol su riflessi e guida; evitare l’associazione con stimolanti da prescrizione.',
      source: 'NIAAA · CDC · FDA Stimulant Warnings',
    });
  }

  if (allStimulants.length > 0 && sleepPromoters.length > 0) {
    const involved = [...allStimulants, ...sleepPromoters];
    alerts.push({
      id: 'pd:sleep-wake-tug-of-war',
      kind: 'sleep-wake-conflict',
      level: rxStimulants.length > 0 ? 'moderate' : 'low',
      drugs: involved,
      title: en
        ? 'Sleep–wake tug-of-war (Activating agents vs Sleep medications)'
        : '«Tiro alla fune» sonno-veglia (Attivanti vs Farmaci/rimedi per dormire)',
      explanation: en
        ? `Activating agents (${namesList(allStimulants, lang)}) block sleep pressure or prolong arousal, directly opposing ${namesList(sleepPromoters, lang)}. This can blunt melatonin/hypnotic efficacy and fuel a cycle of poor sleep followed by higher daytime stimulant or caffeine intake.`
        : `Le sostanze attivanti (${namesList(allStimulants, lang)}) contrastano la pressione fisiologica del sonno e remano contro ${namesList(sleepPromoters, lang)}, riducendo l’efficacia di melatonina o ipnotici e innescando il circolo vizioso "notte agitata → più stimolanti di giorno".`,
      whatToWatch: en
        ? 'Review dosing hours with your clinician (morning for activating agents, caffeine cutoff 6–8 hours before bedtime).'
        : 'Verificare bene gli orari col medico (attivanti al mattino, stop caffeina almeno 6–8 ore prima di dormire).',
      source: 'AASM Sleep Medicine Guidelines · FDA',
    });
  }

  // ==================== 17. ARCHITETTURA DEL SONNO & PRIVAZIONE DI SONNO ====================
  const sleepDeprived = byId.get('privazione-sonno');
  if (sleepDeprived && (seizureDrugs.length > 0 || allStimulants.length > 0)) {
    const involved = [
      sleepDeprived,
      ...Array.from(new Set([...seizureDrugs, ...allStimulants])),
    ];
    alerts.push({
      id: 'pd:sleep-deprivation-risk',
      kind: 'sleep-architecture',
      level: seizureDrugs.length > 0 ? 'high' : 'moderate',
      drugs: involved,
      title: en
        ? 'Sleep deprivation amplifies neuro-excitability & impairs daytime vigilance'
        : 'Privazione di sonno: peggiora vigilanza/attenzione e abbassa la soglia di tollerabilità',
      explanation: en
        ? `Chronic short sleep (< 5–6 h) impairs baseline attention and amplifies anxiety/heart-rate spikes from stimulants.${
            seizureDrugs.length > 0
              ? ` With ${namesList(seizureDrugs, lang)}, sleep deprivation also lowers seizure threshold.`
              : ''
          }`
        : `Dormire poco (< 5–6 ore) compromette già di base attenzione e tempi di reazione e amplifica ansia e tachicardia da stimolanti.${
            seizureDrugs.length > 0
              ? ` In presenza di ${namesList(seizureDrugs, lang)}, la carenza di sonno abbassa inoltre la soglia convulsiva.`
              : ''
          }`,
      whatToWatch: en
        ? 'Stabilize sleep duration first and report persistent insomnia to your prescribing physician.'
        : 'Riferire l’insonnia persistente al medico prima di compensarla con caffeina o cambi di orario.',
      source: 'Sleep Medicine Reviews · FDA Labels',
    });
  }

  const lipoBb = drugs.filter((d) => LIPOPHILIC_BETA_BLOCKERS.has(d.id));
  const mel = byId.get('melatonina');
  if (lipoBb.length > 0 && (mel || byId.has('privazione-sonno'))) {
    const involved = [
      ...lipoBb,
      ...(mel ? [mel] : []),
      ...(byId.has('privazione-sonno') ? [byId.get('privazione-sonno')!] : []),
    ];
    alerts.push({
      id: 'pd:sleep-betablocker-melatonin',
      kind: 'sleep-architecture',
      level: 'low',
      drugs: involved,
      title: en
        ? 'Beta-blockers suppress natural night-time melatonin (vivid dreams / insomnia)'
        : 'Beta-bloccanti lipofili: riducono la melatonina notturna (sogni vividi / sonno leggero)',
      explanation: en
        ? `Lipophilic beta-blockers (${namesList(lipoBb, lang)}) can suppress nocturnal melatonin release and cause fragmented sleep or vivid dreams.`
        : `I beta-bloccanti lipofili (${namesList(lipoBb, lang)}) possono ridurre la produzione naturale notturna di melatonina, favorendo risvegli notturni o sogni molto vividi.`,
      whatToWatch: en
        ? 'Discuss timing or a more hydrophilic beta-blocker with your cardiologist if sleep worsens.'
        : 'Se il sonno peggiora dopo l’avvio, parlarne col cardiologo (orario o molecola alternativa).',
      source: 'Sleep Medicine · Clinical Cardiology',
    });
  }

  // ==================== 18. INTERAZIONI CLASSICHE DA MANUALE (GOODMAN & GILMAN / REPARTO) ====================
  const anyAlcohol = byId.get('alcol-acuto') ?? byId.get('alcol-cronico');
  const disulfiram = byId.get('disulfiram');
  const metronidazolo = byId.get('metronidazolo');

  if (disulfiram && anyAlcohol) {
    alerts.push({
      id: 'pd:classic-disulfiram-alcohol',
      kind: 'food-absorption',
      level: 'high',
      drugs: [disulfiram, anyAlcohol],
      title: en
        ? 'Contraindicated: Classic Disulfiram–Alcohol ("Antabuse") reaction'
        : 'Controindicata (RCP): reazione Disulfiram–Alcol («effetto Antabuse»)',
      explanation: en
        ? 'Disulfiram irreversibly inhibits aldehyde dehydrogenase (ALDH2), causing rapid acetaldehyde buildup after even small amounts of alcohol (flushing, throbbing headache, tachycardia, severe hypotension, nausea/vomiting).'
        : 'Il disulfiram blocca irreversibilmente l’aldeide deidrogenasi (ALDH2): anche piccole quantità di alcol provocano un accumulo acuto di acetaldeide con vampate intense, tachicardia, calo pressorio, nausea e vomito gravi.',
      whatToWatch: en
        ? 'Avoid all alcoholic beverages and alcohol-containing tinctures/mouthwashes during therapy and for up to 14 days after stopping.'
        : 'Evitare del tutto bevande alcoliche e preparati contenenti alcol durante la cura e fino a 14 giorni dopo la sospensione.',
      source: 'FDA Label Antabuse · Goodman & Gilman · EMA',
    });
  } else if (metronidazolo && anyAlcohol) {
    alerts.push({
      id: 'pd:classic-metronidazole-alcohol',
      kind: 'food-absorption',
      level: 'high',
      drugs: [metronidazolo, anyAlcohol],
      title: en
        ? 'Classic Disulfiram-like intolerance (Metronidazole + Alcohol)'
        : 'Classica intolleranza disulfiram-simile (Metronidazolo + Alcol)',
      explanation: en
        ? 'Product labels and classic pharmacology texts warn against combining metronidazole with alcohol due to flushing, abdominal cramps, vomiting, headache, and palpitations (although severity varies individually).'
        : 'I foglietti illustrativi e i manuali di farmacologia segnalano il rischio di reazione tipo Antabuse (vampate, crampi addominali, nausea/vomito, cefalea, palpitazioni) associando metronidazolo e alcolici.',
      whatToWatch: en
        ? 'Avoid alcohol during treatment and for 48–72 hours after the last dose.'
        : 'Evitare alcolici durante la terapia e per 48–72 ore dopo l’ultima compressa.',
      source: 'FDA / EMA SmPC Flagyl · Goodman & Gilman',
    });
  }

  const isotretinoina = byId.get('isotretinoina');
  const doxiciclina = byId.get('doxiciclina');
  if (isotretinoina && doxiciclina) {
    alerts.push({
      id: 'pd:classic-pseudotumor-cerebri',
      kind: 'seizure',
      level: 'high',
      drugs: [isotretinoina, doxiciclina],
      title: en
        ? 'Contraindicated: Intracranial hypertension / Pseudotumor cerebri (Isotretinoin + Doxycycline)'
        : 'Controindicata (RCP): rischio ipertensione endocranica / Pseudotumor cerebri (Isotretinoina + Doxiciclina)',
      explanation: en
        ? 'Combining oral retinoids (isotretinoin) with tetracyclines (doxycycline) is a classic dermatology contraindication due to additive risk of benign intracranial hypertension (severe headache, papilledema, blurred/double vision).'
        : 'L’associazione tra retinoidi orali (isotretinoina) e tetracicline (doxiciclina) è una controindicazione classica in dermatologia per il rischio di ipertensione endocranica benigna (cefalea intensa, visione offuscata o doppia).',
      whatToWatch: en
        ? 'Avoid combining oral isotretinoin and tetracyclines; consult the dermatologist immediately if severe headache or visual changes appear.'
        : 'Non associare isotretinoina orale e tetracicline; segnalare subito cefalea forte o disturbi visivi al dermatologo.',
      source: 'EMA / AIFA SmPC Roaccutan · FDA',
    });
  }

  const gentamicina = byId.get('gentamicina');
  const vancomicina = byId.get('vancomicina');
  const pipTazo = byId.get('piperacillina-tazobactam');
  const loopDiuretics = drugs.filter((d) => LOOP_DIURETICS.has(d.id));
  const otoNephroCore = [gentamicina, vancomicina].filter((d): d is Drug => Boolean(d));

  if (otoNephroCore.length > 0) {
    const coTox = [
      ...loopDiuretics,
      ...nsaids,
      ...(vancomicina && pipTazo ? [pipTazo] : []),
      ...(byId.has('ciclosporina') ? [byId.get('ciclosporina')!] : []),
      ...(byId.has('tacrolimus') ? [byId.get('tacrolimus')!] : []),
    ];
    if (otoNephroCore.length >= 2 || coTox.length > 0) {
      const involved = Array.from(new Set([...otoNephroCore, ...coTox]));
      const hasOtoCombo =
        otoNephroCore.length >= 2 || loopDiuretics.length > 0;
      const hasVancPip = Boolean(vancomicina && pipTazo);
      alerts.push({
        id: 'pd:classic-aminoglycoside-toxicity',
        kind: 'triple-whammy',
        level: 'high',
        drugs: involved,
        title: en
          ? `${hasOtoCombo ? 'Classic ototoxicity & nephrotoxicity' : 'Additive nephrotoxicity (AKI)'} risk (${namesList(involved, lang)})`
          : `${hasOtoCombo ? 'Classico rischio di ototossicità e nefrotossicità' : 'Rischio nefrotossicità acuta sommata'} (${namesList(involved, lang)})`,
        explanation: en
          ? `Combining ${namesList(involved, lang)} additively stresses renal tubules${
              hasOtoCombo
                ? ' and inner-ear hair cells (vancomycin, aminoglycosides, and loop diuretics are the textbook trigger of hearing/vestibular toxicity)'
                : ''
            }.${
              hasVancPip
                ? ' Vancomycin + piperacillin/tazobactam is a well-documented hospital combination linked to higher acute kidney injury rates.'
                : ''
            }`
          : `Associare ${namesList(involved, lang)} somma il carico tossico sui tubuli renali${
              hasOtoCombo
                ? ' e sull’orecchio interno (vancomicina, aminoglicosidi e diuretici dell’ansa sono il classico esempio da manuale di ototossicità uditiva/vestibolare)'
                : ''
            }.${
              hasVancPip
                ? ' In ambito ospedaliero vancomicina + piperacillina/tazobactam è inoltre ben nota per l’aumento di danno renale acuto (AKI).'
                : ''
            }`,
        whatToWatch: en
          ? 'Monitor creatinine/eGFR daily, therapeutic drug levels (vancomycin AUC/trough, gentamicin), auditory/balance symptoms, and consider alternatives (e.g. cefepime/meropenem if clinically appropriate).'
          : 'Monitoraggio stretto di creatinina/eGFR, livelli plasmatici (vancomicinemia/gentamicina) ed eventuali acufeni/calo uditivo; in reparto valutare alternative beta-lattamiche se clinicamente appropriato.',
        source: 'IDSA / ASHP Vancomycin Guidelines · FDA · Goodman & Gilman',
      });
    }
  }

  // Sequestro fisico intestinale (Colestiramina, Sucralfato, Carbone attivo)
  const colestiramina = byId.get('colestiramina');
  const resinTargets = drugs.filter((d) =>
    [
      'warfarin',
      'acenocumarolo',
      'digossina',
      'levotiroxina',
      'amiodarone',
      'valproato',
      'furosemide',
      'idroclorotiazide',
      'fenitoina',
    ].includes(d.id),
  );
  if (colestiramina && resinTargets.length > 0) {
    alerts.push({
      id: 'pd:classic-cholestyramine-binding',
      kind: 'food-absorption',
      level: 'high',
      drugs: [colestiramina, ...resinTargets],
      title: en
        ? `Intestinal resin binding blocks absorption (Cholestyramine + ${namesList(resinTargets, lang)})`
        : `Sequestro intestinale: la Colestiramina riduce l’assorbimento di ${namesList(resinTargets, lang)}`,
      explanation: en
        ? `Cholestyramine is an anion-exchange resin that physically binds ${namesList(resinTargets, lang)} in the gut and interrupts enterohepatic recirculation (classic drop in INR, digoxin, or thyroid levels).`
        : `La colestiramina (Questran) lega fisicamente nell’intestino ${namesList(resinTargets, lang)} e ne blocca il ricircolo entero-epatico, riducendo drasticamente l’efficacia della terapia.`,
      whatToWatch: en
        ? 'Take other medications at least 1 hour before or 4–6 hours after cholestyramine and monitor clinical targets (INR, TSH, digoxin).'
        : 'Assumere gli altri farmaci almeno 1 ora prima o 4–6 ore dopo la colestiramina, verificando col medico i parametri (INR, TSH, digossinemia).',
      source: 'FDA Label Questran · AIFA SmPC · Goodman & Gilman',
    });
  }

  const sucralfato = byId.get('sucralfato');
  const sucralfateTargets = drugs.filter((d) =>
    [
      'levotiroxina',
      'fenitoina',
      'digossina',
      'warfarin',
      'acenocumarolo',
      'ciprofloxacina',
      'levofloxacina',
      'moxifloxacina',
      'doxiciclina',
      'ketoconazolo',
    ].includes(d.id),
  );
  if (sucralfato && sucralfateTargets.length > 0) {
    alerts.push({
      id: 'pd:classic-sucralfate-binding',
      kind: 'food-absorption',
      level: 'moderate',
      drugs: [sucralfato, ...sucralfateTargets],
      title: en
        ? `Gastric barrier binding (Sucralfate + ${namesList(sucralfateTargets, lang)})`
        : `Assorbimento ridotto nello stomaco (Sucralfato + ${namesList(sucralfateTargets, lang)})`,
      explanation: en
        ? `Sucralfate coats the stomach lining and chelates ${namesList(sucralfateTargets, lang)} via its aluminum salts, reducing absorption into the bloodstream.`
        : `Il sucralfato forma un gel protettivo e contiene sali di alluminio che legano ${namesList(sucralfateTargets, lang)} nello stomaco, riducendone il passaggio nel sangue.`,
      whatToWatch: en
        ? 'Separate sucralfate by at least 2 hours (preferably 2 hours after other oral drugs).'
        : 'Distanziare il sucralfato di almeno 2 ore rispetto agli altri farmaci orali.',
      source: 'AIFA SmPC Sucramal · FDA Label Carafate',
    });
  }

  const carbone = byId.get('carbone-attivo');
  const otherOralDrugs = drugs.filter(
    (d) => d.id !== 'carbone-attivo' && d.category !== 'quotidiano',
  );
  if (carbone && otherOralDrugs.length > 0) {
    alerts.push({
      id: 'pd:classic-charcoal-adsorption',
      kind: 'food-absorption',
      level: 'high',
      drugs: [carbone, ...otherOralDrugs],
      title: en
        ? `Activated Charcoal adsorbs oral medications (${otherOralDrugs.length} drug${otherOralDrugs.length > 1 ? 's' : ''})`
        : `Il Carbone vegetale attivo adsorbe i farmaci orali (${otherOralDrugs.length} ${otherOralDrugs.length === 1 ? 'farmaco' : 'farmaci'})`,
      explanation: en
        ? 'Activated charcoal non-selectively binds almost all co-ingested oral medications in the GI tract (used in hospitals precisely to treat overdoses!), sharply cutting absorption.'
        : 'Il carbone vegetale attivo lega in modo aspecifico quasi tutti i farmaci presi per bocca (in Pronto Soccorso si usa proprio per bloccare l’assorbimento nelle intossicazioni!), rischiando di annullare la terapia.',
      whatToWatch: en
        ? 'Separate activated charcoal by at least 2–3 hours from any essential oral medication (or avoid during narrow-index therapy).'
        : 'Distanziare sempre il carbone vegetale di almeno 2–3 ore da qualsiasi farmaco essenziale (o chiederne l’opportunità al medico/farmacista).',
      source: 'EMA / Clinical Toxicology · AIFA',
    });
  }

  // Antagonismo motilità GI: Buscopan (scopolamina) vs Procinetici
  const scopolamina = byId.get('scopolamina');
  const prokinetics = drugs.filter((d) =>
    ['metoclopramide', 'domperidone', 'levosulpiride'].includes(d.id),
  );
  if (scopolamina && prokinetics.length > 0) {
    alerts.push({
      id: 'pd:classic-gi-antagonism',
      kind: 'anticholinergic',
      level: 'moderate',
      drugs: [scopolamina, ...prokinetics],
      title: en
        ? `Opposing gut-motility actions (Scopolamine/Buscopan vs ${namesList(prokinetics, lang)})`
        : `Effetti opposti sulla motilità gastrica (Buscopan/Scopolamina vs ${namesList(prokinetics, lang)})`,
      explanation: en
        ? `Anticholinergic antispasmodics (scopolamine/hyoscine) relax smooth muscle and slow GI motility, directly counteracting prokinetic drugs (${namesList(prokinetics, lang)}).`
        : `Gli antispastici anticolinergici (Buscopan/scopolamina) rallentano la motilità gastrointestinale, contrastando direttamente l’effetto dei procinetici (${namesList(prokinetics, lang)}).`,
      whatToWatch: en
        ? 'Review with your physician or pharmacist whether both medications are actually needed at the same time.'
        : 'Verificare con medico o farmacista se ha senso assumere insieme un farmaco che frena e uno che stimola lo svuotamento gastrico.',
      source: 'AIFA SmPC Buscopan · Goodman & Gilman',
    });
  }

  // Isoniazide: epatotossicità classica (Rifampicina / Paracetamolo / Alcol) + Tiramina
  const isoniazide = byId.get('isoniazide');
  if (isoniazide) {
    const hepatoPartners = drugs.filter((d) =>
      ['rifampicina', 'paracetamolo', 'alcol-cronico', 'alcol-acuto'].includes(d.id),
    );
    if (hepatoPartners.length > 0) {
      alerts.push({
        id: 'pd:classic-isoniazid-hepatotoxicity',
        kind: 'triple-whammy',
        level: 'high',
        drugs: [isoniazide, ...hepatoPartners],
        title: en
          ? `Additive hepatotoxicity watch (Isoniazid + ${namesList(hepatoPartners, lang)})`
          : `Rischio epatotossicità sommata (Isoniazide + ${namesList(hepatoPartners, lang)})`,
        explanation: en
          ? `Combining isoniazid with ${namesList(hepatoPartners, lang)} increases hepatic stress (rifampicin induces toxic hydrazine intermediates; CYP2E1 induction/alcohol increases acetaminophen liver injury).`
          : `Associare isoniazide con ${namesList(hepatoPartners, lang)} aumenta il carico sul fegato (rifampicina e alcol/paracetamolo favoriscono metaboliti epatotossici; associazione spesso necessaria nella TB ma da monitorare).`,
        whatToWatch: en
          ? 'Monitor liver enzymes (AST/ALT) periodically, limit acetaminophen, and avoid alcohol during isoniazid therapy.'
          : 'Controllare periodicamente le transaminasi (AST/ALT), limitare il paracetamolo ed evitare alcolici durante la terapia.',
        source: 'AIFA SmPC Nicozid · WHO TB Guidelines · FDA',
      });
    }
    if (tyramine) {
      alerts.push({
        id: 'pd:classic-isoniazid-tyramine',
        kind: 'food-absorption',
        level: 'moderate',
        drugs: [isoniazide, tyramine],
        title: en
          ? 'Classic Isoniazid + Tyramine/Histamine food reaction (MAO/DAO inhibition)'
          : 'Classica reazione Isoniazide + alimenti ricchi di tiramina/istamina',
        explanation: en
          ? 'Isoniazid weakly inhibits MAO and diamine oxidase (DAO): aged cheeses, cured meats, or histamine-rich fish (tuna/mackerel) can occasionally trigger flushing, headache, sweating, or blood-pressure spikes.'
          : 'L’isoniazide inibisce parzialmente MAO e DAO: formaggi molto stagionati, salumi o pesce ricco di istamina (tonno, sgombro) possono causare vampate, cefalea, sudorazione o rialzi pressori.',
        whatToWatch: en
          ? 'Moderate heavily aged cheeses, cured meats, and red wine while on isoniazid.'
          : 'Moderare formaggi molto stagionati, salumi, vino rosso e pesce azzurro non freschissimo durante la cura.',
        source: 'AIFA SmPC Nicozid · Goodman & Gilman',
      });
    }
  }

  // Metildopa + IMAO (reazione pressoria paradossa / eccitazione)
  const metildopa = byId.get('metildopa');
  if (metildopa && maois.length > 0) {
    alerts.push({
      id: 'pd:classic-methyldopa-maoi',
      kind: 'serotonin',
      level: 'high',
      drugs: [metildopa, ...maois],
      title: en
        ? `Paradoxical hypertension & CNS excitation risk (Methyldopa + ${namesList(maois, lang)})`
        : `Rischio rialzo pressorio paradosso ed eccitazione SNC (Metildopa + ${namesList(maois, lang)})`,
      explanation: en
        ? 'Classic pharmacology warning: combining methyldopa with MAO inhibitors can impair catecholamine inactivation and trigger paradoxical hypertension, headache, or agitation.'
        : 'Avvertenza classica di farmacologia: associare metildopa e inibitori MAO può provocare rialzi pressori paradossi, cefalea o agitazione.',
      whatToWatch: en
        ? 'Avoid combination when possible and review antihypertensive alternatives with the clinician.'
        : 'Valutare col medico un antipertensivo alternativo e monitorare la pressione arteriosa.',
      source: 'AIFA SmPC Aldomet · Goodman & Gilman',
    });
  }

  // ==================== 20. ORMONI, PEPTIDI DIMAGRANTI (GLP-1/GIP) & DOPING ====================
  const GLP1_GIP_IDS = new Set([
    'semaglutide',
    'tirzepatide',
    'liraglutide',
    'dulaglutide',
    'retatrutide',
  ]);
  const AAS_ALL_IDS = new Set([
    'testosterone',
    'nandrolone',
    'oxandrolone',
    'stanozololo',
    'metandienone',
    'trenbolone',
    'boldenone',
    'drostanolone',
  ]);
  const AAS_ORAL_HEPATO_IDS = new Set([
    'oxandrolone',
    'stanozololo',
    'metandienone',
    'trenbolone',
  ]);
  const UNAPPROVED_PEPTIDE_IDS = new Set([
    'retatrutide',
    'mk-677',
    'bpc-157',
    'tb-500',
  ]);

  const glp1Drugs = drugs.filter((d) => GLP1_GIP_IDS.has(d.id));
  const aasDrugs = drugs.filter((d) => AAS_ALL_IDS.has(d.id));
  const oralHepatoAas = drugs.filter((d) => AAS_ORAL_HEPATO_IDS.has(d.id));
  const unapprovedPeptides = drugs.filter((d) => UNAPPROVED_PEPTIDE_IDS.has(d.id));

  // 20a. Avviso trasparente su peptidi / sostanze sperimentali NON approvate
  if (unapprovedPeptides.length > 0) {
    const notesIt: string[] = [];
    const notesEn: string[] = [];
    if (byId.has('retatrutide')) {
      notesIt.push('Retatrutide: triplo agonista in fase clinica (rallentamento gastrico e possibile aumento frequenza cardiaca)');
      notesEn.push('Retatrutide: phase 2/3 triple agonist (delayed gastric emptying and dose-dependent heart-rate increase)');
    }
    if (byId.has('mk-677')) {
      notesIt.push('MK-677 (Ibutamoren): resistenza insulinica/iperglicemia, ritenzione idrica ed edema');
      notesEn.push('MK-677 (Ibutamoren): insulin resistance/hyperglycemia, fluid retention, and edema');
    }
    if (byId.has('bpc-157') || byId.has('tb-500')) {
      notesIt.push('BPC-157 / TB-500: assenza di studi controllati di interazione nell’uomo; cautela teorica su coagulazione e patologie oncologiche');
      notesEn.push('BPC-157 / TB-500: no formal human DDI trials; theoretical caution with anticoagulants/antiplatelets and active malignancy');
    }

    alerts.push({
      id: 'pd:unapproved-research-peptides',
      kind: 'unapproved-peptide',
      level: 'moderate',
      drugs: unapprovedPeptides,
      title: en
        ? `Investigational / unapproved compound${unapprovedPeptides.length > 1 ? 's' : ''} (${namesList(unapprovedPeptides, lang)})`
        : `Sostanza sperimentale non approvata (${namesList(unapprovedPeptides, lang)})`,
      explanation: en
        ? `${namesList(unapprovedPeptides, lang)} ${unapprovedPeptides.length > 1 ? 'are' : 'is'} NOT approved by EMA/FDA for clinical use and lack formal human drug-interaction studies. Non-pharmacy vials also carry purity and dosing uncertainty. Key mechanistic cautions: ${notesEn.join('; ')}.`
        : `${namesList(unapprovedPeptides, lang)} non ${unapprovedPeptides.length > 1 ? 'sono approvati' : 'è approvato'} da EMA/AIFA/FDA e mancano studi completi di interazione sull’uomo (inoltre i flaconi da mercato grigio hanno rischi di purezza e dosaggio reale). Cautele note: ${notesIt.join('; ')}.`,
      whatToWatch: en
        ? 'Inform the physician transparently if used alongside prescription therapy; monitor target labs (glucose, BP, INR, liver/kidney panels) accordingly.'
        : 'Segnalare apertamente al medico l’eventuale assunzione insieme a farmaci tradizionali e monitorare i parametri pertinenti (glicemia, pressione, INR, esami epatici/renali).',
      source: 'FDA Compounding Safety Notice · EMA · WADA Prohibited List',
    });
  }

  // 20b. Duplicazione GLP-1 / GIP + svuotamento gastrico + ipoglicemia + disidratazione renale
  if (glp1Drugs.length >= 2) {
    alerts.push({
      id: 'pd:dup-glp1-gip',
      kind: 'duplication',
      level: 'high',
      drugs: glp1Drugs,
      title: en
        ? `Duplicate incretin / GLP-1 agonist therapy (${namesList(glp1Drugs, lang)})`
        : `Duplicazione di peptidi GLP-1/GIP (${namesList(glp1Drugs, lang)})`,
      explanation: en
        ? `Combining ${namesList(glp1Drugs, lang)} duplicates incretin receptor stimulation without proven extra benefit, sharply raising risks of severe nausea/vomiting, dehydration, acute kidney injury, and pancreatitis.`
        : `Associare ${namesList(glp1Drugs, lang)} sovrappone la stessa via incretinica aumentando fortemente vomito, disidratazione, danno renale acuto e disturbi gastrointestinali.`,
      whatToWatch: en
        ? 'Use only a single GLP-1/GIP agent under specialist supervision.'
        : 'Usare un solo agonista GLP-1/GIP alla volta sotto guida medica.',
      source: 'FDA Labels Ozempic/Mounjaro · EMA SmPC',
    });
  }

  if (glp1Drugs.length > 0) {
    const ntiOralTargets = drugs.filter((d) =>
      [
        'warfarin',
        'acenocumarolo',
        'levotiroxina',
        'liotironina',
        'digossina',
        'litio',
        'ciclosporina',
        'tacrolimus',
        'etinilestradiolo',
      ].includes(d.id),
    );
    if (ntiOralTargets.length > 0) {
      alerts.push({
        id: 'pd:glp1-gastric-emptying-nti',
        kind: 'gastric-emptying',
        level:
          ntiOralTargets.some((d) =>
            ['warfarin', 'acenocumarolo', 'digossina', 'litio', 'etinilestradiolo'].includes(d.id),
          )
            ? 'high'
            : 'moderate',
        drugs: [...glp1Drugs, ...ntiOralTargets],
        title: en
          ? `Delayed gastric emptying may alter absorption of ${namesList(ntiOralTargets, lang)}`
          : `Svuotamento gastrico rallentato: assorbimento variabile di ${namesList(ntiOralTargets, lang)}`,
        explanation: en
          ? `GLP-1/GIP peptides (${namesList(glp1Drugs, lang)}) slow stomach emptying, which can delay peak concentration or alter exposure of absorption-sensitive / narrow-index oral drugs (${namesList(ntiOralTargets, lang)}), especially during dose escalations.`
          : `I peptidi dimagranti GLP-1/GIP (${namesList(glp1Drugs, lang)}) rallentano lo svuotamento dello stomaco, potendo modificare il picco o la regolarità di assorbimento di farmaci sensibili (${namesList(ntiOralTargets, lang)}), specie a inizio cura o a ogni aumento di dose.`,
        whatToWatch: en
          ? 'Monitor clinical/lab targets (INR, TSH, lithium/digoxin levels) after starting or titrating the peptide; for oral contraceptives with tirzepatide use backup contraception for 4 weeks.'
          : 'Controllare i parametri mirati (INR, TSH, litiemia/digossinemia) all’avvio o a ogni aumento di dose del peptide; con tirzepatide e pillola orale usare precauzioni aggiuntive per 4 settimane.',
        source: 'FDA Labels Ozempic/Mounjaro/Saxenda · EMA SmPC',
      });
    }

    const glp1HypoPartners = drugs.filter((d) =>
      ['insulina', 'glimepiride', 'gliclazide', 'glibenclamide', 'repaglinide'].includes(d.id),
    );
    if (glp1HypoPartners.length > 0) {
      alerts.push({
        id: 'pd:glp1-hypoglycemia',
        kind: 'hypoglycemia',
        level: 'high',
        drugs: [...glp1Drugs, ...glp1HypoPartners],
        title: en
          ? `Additive hypoglycemia risk (${namesList(glp1Drugs, lang)} + ${namesList(glp1HypoPartners, lang)})`
          : `Rischio ipoglicemia sommato (${namesList(glp1Drugs, lang)} + ${namesList(glp1HypoPartners, lang)})`,
        explanation: en
          ? `Adding ${namesList(glp1Drugs, lang)} to insulin or sulfonylureas (${namesList(glp1HypoPartners, lang)}) significantly raises hypoglycemia risk unless the secretagogue or insulin dose is proactively lowered.`
          : `Associare ${namesList(glp1Drugs, lang)} con insulina o sulfaniluree (${namesList(glp1HypoPartners, lang)}) aumenta sensibilmente il rischio di cali di glicemia se il medico non riduce in anticipo insulina o sulfanilurea.`,
        whatToWatch: en
          ? 'Monitor capillary blood glucose closely at initiation and each dose increase; review insulin/sulfonylurea dose reduction with the diabetologist.'
          : 'Controllare più spesso la glicemia all’avvio e a ogni cambio dose, concordando col diabetologo l’eventuale riduzione di insulina o sulfanilurea.',
        source: 'ADA Standards of Care · FDA / EMA GLP-1 Labels',
      });
    }

    const renalDehydrationPartners = drugs.filter(
      (d) =>
        ACE_OR_ARB.has(d.id) ||
        DIURETICS.has(d.id) ||
        NSAIDS.has(d.id) ||
        d.id === 'litio' ||
        d.id === 'metformina',
    );
    if (renalDehydrationPartners.length >= 2) {
      alerts.push({
        id: 'pd:glp1-gi-dehydration-aki',
        kind: 'gastric-emptying',
        level: 'moderate',
        drugs: [...glp1Drugs, ...renalDehydrationPartners],
        title: en
          ? `GI dehydration & kidney/toxicity caution (${namesList(glp1Drugs, lang)} + renal-sensitive drugs)`
          : `Attenzione a disidratazione e reni se compaiono nausea/vomito da GLP-1/GIP`,
        explanation: en
          ? `Nausea, vomiting, or diarrhea during ${namesList(glp1Drugs, lang)} escalation can trigger volume depletion, increasing acute kidney injury or drug accumulation with ${namesList(renalDehydrationPartners, lang)}.`
          : `In caso di nausea, vomito o diarrea da ${namesList(glp1Drugs, lang)}, la disidratazione può affaticare i reni o far accumulare farmaci sensibili (${namesList(renalDehydrationPartners, lang)}).`,
        whatToWatch: en
          ? 'Maintain hydration and pause/review renal-sensitive drugs with a clinician if persistent vomiting or diarrhea occurs.'
          : 'Mantenere una buona idratazione e sentire il medico per rivalutare temporaneamente i farmaci sensibili in caso di vomito o diarrea persistenti.',
        source: 'EMA / FDA GLP-1 Renal Safety · Sick-Day Rules',
      });
    }
  }

  // 20c. Epatotossicità cumulativa: Steroidi orali 17α-alchilati / Trenbolone + farmaci epatotossici o alcol
  if (oralHepatoAas.length > 0) {
    const liverCoDrugs = drugs.filter((d) =>
      [
        'paracetamolo',
        'atorvastatina',
        'simvastatina',
        'rosuvastatina',
        'pravastatina',
        'metotrexato',
        'leflunomide',
        'amiodarone',
        'isoniazide',
        'valproato',
        'isotretinoina',
        'fluconazolo',
        'itraconazolo',
        'voriconazolo',
        'ketoconazolo',
        'alcol-cronico',
        'alcol-acuto',
      ].includes(d.id),
    );
    if (liverCoDrugs.length > 0 || oralHepatoAas.length >= 2) {
      const involved = Array.from(new Set([...oralHepatoAas, ...liverCoDrugs]));
      alerts.push({
        id: 'pd:aas-cumulative-hepatotoxicity',
        kind: 'hepatotoxicity',
        level: 'high',
        drugs: involved,
        title: en
          ? `High cumulative hepatotoxicity risk (${namesList(involved, lang)})`
          : `Rischio alto di epatotossicità cumulativa (${namesList(involved, lang)})`,
        explanation: en
          ? `17α-alkylated oral anabolic steroids (${namesList(oralHepatoAas, lang)}) cause direct cholestatic and hepatocellular liver injury. Combining them with ${
              liverCoDrugs.length > 0
                ? namesList(liverCoDrugs, lang)
                : 'multiple oral steroids'
            } sharply increases risks of severe transaminase elevation, jaundice, or drug-induced liver injury (DILI).`
          : `Gli steroidi orali 17α-alchilati (${namesList(oralHepatoAas, lang)}) esercitano un forte stress epatico e colestatico diretto: sommarli a ${
              liverCoDrugs.length > 0
                ? namesList(liverCoDrugs, lang)
                : 'altri steroidi orali'
            } aumenta molto il rischio di rialzo grave delle transaminasi, ittero o danno epatico acuto.`,
        whatToWatch: en
          ? 'Avoid alcohol and non-essential hepatotoxic drugs; check AST, ALT, GGT, and bilirubin promptly with a physician.'
          : 'Evitare alcol e farmaci epatotossici non indispensabili; controllare AST, ALT, GGT e bilirubina col medico.',
        source: 'Endocrine Society AAS Statement · FDA Boxed Warnings · LiverTox',
      });
    }
  }

  // 20d. Androgeni / AAS: ritenzione idrica + pressione con Cortisonici/FANS, carico CV con stimolanti/Clen/T3, ipoglicemia con insulina
  if (aasDrugs.length > 0) {
    const steroidsAndNsaids = drugs.filter(
      (d) =>
        ['prednisone', 'desametasone', 'betametasone', 'idrocortisone'].includes(d.id) ||
        NSAIDS.has(d.id),
    );
    if (steroidsAndNsaids.length > 0) {
      const involved = [...aasDrugs, ...steroidsAndNsaids];
      alerts.push({
        id: 'pd:aas-fluid-bp-surge',
        kind: 'hormone-cv-thrombosis',
        level: 'high',
        drugs: involved,
        title: en
          ? `Additive fluid retention, hypertension & CV load (${namesList(aasDrugs, lang)} + ${namesList(steroidsAndNsaids, lang)})`
          : `Ritenzione idrica, rialzo pressorio e stress cardiovascolare (${namesList(aasDrugs, lang)} + ${namesList(steroidsAndNsaids, lang)})`,
        explanation: en
          ? `Androgens/anabolic steroids (${namesList(aasDrugs, lang)}) promote sodium retention, higher hematocrit, and arterial stiffness; adding ${namesList(steroidsAndNsaids, lang)} compounds edema, severe blood-pressure elevation, and kidney/cardiac strain.`
          : `Testosterone e anabolizzanti (${namesList(aasDrugs, lang)}) favoriscono ritenzione di sodio, ematocrito alto e aumento della pressione; associarli a ${namesList(steroidsAndNsaids, lang)} somma gonfiore, picchi pressori e carico su cuore e reni.`,
        whatToWatch: en
          ? 'Monitor blood pressure, ankle edema, hematocrit (CBC), and kidney function (creatinine/eGFR) regularly.'
          : 'Controllare pressione arteriosa, gonfiore, emocromo/ematocrito e funzione renale col medico.',
        source: 'FDA Label Testosterone · Endocrine Society AAS Statement',
      });
    }

    const cvStimPartners = drugs.filter((d) =>
      [
        'clenbuterolo',
        'liotironina',
        'anfetamina',
        'metilfenidato',
        'pseudoefedrina',
        'caffeina',
        'energy-drink',
      ].includes(d.id),
    );
    if (cvStimPartners.length > 0) {
      const involved = [...aasDrugs, ...cvStimPartners];
      alerts.push({
        id: 'pd:aas-stimulant-cv-strain',
        kind: 'hormone-cv-thrombosis',
        level: 'high',
        drugs: involved,
        title: en
          ? `Severe cardiovascular & arrhythmia strain (${namesList(aasDrugs, lang)} + ${namesList(cvStimPartners, lang)})`
          : `Carico cardiovascolare e pressorio elevato (${namesList(aasDrugs, lang)} + ${namesList(cvStimPartners, lang)})`,
        explanation: en
          ? `Combining anabolic steroids (${namesList(aasDrugs, lang)}) with sympathomimetics, clenbuterol, or T3 (${namesList(cvStimPartners, lang)}) stacks elevated hematocrit/blood pressure and myocardial remodeling with adrenergic tachycardia — a classic trigger of acute arrhythmias or ischemic events.`
          : `Unire anabolizzanti (${namesList(aasDrugs, lang)}) con stimolanti, clenbuterolo o T3 (${namesList(cvStimPartners, lang)}) somma sangue più denso/pressione alta con forte accelerazione cardiaca, aumentando il rischio di aritmie, ipertensione severa ed eventi cardiovascolari.`,
        whatToWatch: en
          ? 'Monitor blood pressure, resting heart rate, ECG, lipid profile, and hematocrit; avoid stacking stimulants or clenbuterol with AAS.'
          : 'Evitare l’accumulo di stimolanti/clenbuterolo durante uso di steroidi; controllare pressione, ECG, profilo lipidico ed ematocrito.',
        source: 'Endocrine Society AAS Scientific Statement · ESC Cardiology',
      });
    }

    const aasHypoPartners = drugs.filter((d) =>
      ['insulina', 'glimepiride', 'gliclazide', 'glibenclamide'].includes(d.id),
    );
    if (aasHypoPartners.length > 0) {
      alerts.push({
        id: 'pd:aas-insulin-hypoglycemia',
        kind: 'hypoglycemia',
        level: 'moderate',
        drugs: [...aasDrugs, ...aasHypoPartners],
        title: en
          ? `Increased insulin sensitivity & hypoglycemia risk (${namesList(aasDrugs, lang)} + ${namesList(aasHypoPartners, lang)})`
          : `Maggiore sensibilità insulinica e rischio ipoglicemia (${namesList(aasDrugs, lang)} + ${namesList(aasHypoPartners, lang)})`,
        explanation: en
          ? `Androgens (${namesList(aasDrugs, lang)}) can enhance peripheral glucose uptake and lower insulin/sulfonylurea requirements (documented in FDA testosterone labels), increasing hypoglycemia risk.`
          : `Gli androgeni (${namesList(aasDrugs, lang)}) possono aumentare la sensibilità all’insulina e ridurre il fabbisogno di insulina o sulfaniluree (avvertenza FDA), favorendo cali di glicemia.`,
        whatToWatch: en
          ? 'Check blood glucose more frequently when starting or changing androgen doses.'
          : 'Monitorare più spesso la glicemia all’avvio o a ogni modifica della terapia ormonale.',
        source: 'FDA Label Testosterone · Endocrine Society',
      });
    }

    const boldenoneOrTren = aasDrugs.filter(
      (d) => d.id === 'boldenone' || d.id === 'trenbolone',
    );
    if (boldenoneOrTren.length > 0 && aasDrugs.length >= 2) {
      alerts.push({
        id: 'pd:aas-stack-erythrocytosis',
        kind: 'hormone-cv-thrombosis',
        level: 'high',
        drugs: aasDrugs,
        title: en
          ? `Stacked anabolic steroids: high erythrocytosis, lipid & thrombotic risk (${aasDrugs.length} agents)`
          : `Stack di più anabolizzanti: alto rischio su ematocrito, lipidi e trombosi (${aasDrugs.length} molecole)`,
        explanation: en
          ? `Combining multiple anabolic steroids (${namesList(aasDrugs, lang)}) markedly raises hematocrit/blood viscosity, suppresses HDL cholesterol, elevates blood pressure, and increases venous/arterial thrombosis risk.`
          : `Combinare più steroidi anabolizzanti insieme (${namesList(aasDrugs, lang)}) spinge fortemente l’ematocrito, abbatte il colesterolo HDL e aumenta il rischio di ipertensione, danno endoteliale e trombosi.`,
        whatToWatch: en
          ? 'Medical monitoring of CBC/hematocrit, lipid panel, blood pressure, liver enzymes, and kidney function is strongly advised.'
          : 'Consigliato controllo medico di emocromo/ematocrito, lipidi, pressione arteriosa, transaminasi e creatinina.',
        source: 'Endocrine Society AAS Scientific Statement · WADA',
      });
    }
  }

  // 20e. Clenbuterolo: ipopotassiemia/QT con diuretici/digossina/QT/cortisonici; tachicardia con T3/stimolanti; antagonismo beta-bloccanti
  const clenbuterolo = byId.get('clenbuterolo');
  if (clenbuterolo) {
    const clenHypoKPartners = drugs.filter(
      (d) =>
        POTASSIUM_WASTING_DIURETICS.has(d.id) ||
        ['prednisone', 'desametasone', 'betametasone', 'idrocortisone', 'digossina'].includes(
          d.id,
        ) ||
        QT_KNOWN_RISK.has(d.id),
    );
    if (clenHypoKPartners.length > 0) {
      alerts.push({
        id: 'pd:clenbuterol-hypokalemia-qt',
        kind: 'hormone-cv-thrombosis',
        level: 'high',
        drugs: [clenbuterolo, ...clenHypoKPartners],
        title: en
          ? `CRITICAL: Severe hypokalemia & arrhythmia risk (Clenbuterol + ${namesList(clenHypoKPartners, lang)})`
          : `ALLERTA ALTA: Rischio ipopotassiemia severa e aritmie (Clenbuterolo + ${namesList(clenHypoKPartners, lang)})`,
        explanation: en
          ? `Clenbuterol drives potassium into cells via sustained β2 stimulation (~35 h half-life). Paired with ${namesList(clenHypoKPartners, lang)}, it creates high risk of dangerous hypokalemia, QTc prolongation, digoxin toxicity, and ventricular arrhythmias.`
          : `Il clenbuterolo sposta il potassio dentro le cellule con effetto prolungato (~35 ore): unito a ${namesList(clenHypoKPartners, lang)} aumenta drasticamente il rischio di potassio molto basso, allungamento QT, tossicità da digossina e aritmie gravi.`,
        whatToWatch: en
          ? 'Avoid combination; check serum potassium (K+), magnesium, and ECG promptly if palpitations, cramps, or chest discomfort occur.'
          : 'Associazione ad alto rischio da evitare: controllare potassio, magnesio ed ECG in caso di palpitazioni, crampi o malessere.',
        source: 'Clinical Toxicology Clenbuterol · CredibleMeds® · EMA',
      });
    }

    const clenTachyPartners = drugs.filter(
      (d) =>
        ['liotironina', 'levotiroxina', 'anfetamina', 'metilfenidato', 'caffeina', 'energy-drink', 'pseudoefedrina'].includes(
          d.id,
        ) || MAOI_CLASS.has(d.id),
    );
    if (clenTachyPartners.length > 0) {
      alerts.push({
        id: 'pd:clenbuterol-adrenergic-storm',
        kind: 'stimulant-overload',
        level: 'high',
        drugs: [clenbuterolo, ...clenTachyPartners],
        title: en
          ? `Severe tachycardia & adrenergic overload (Clenbuterol + ${namesList(clenTachyPartners, lang)})`
          : `Sovraccarico cardiaco e tachicardia severa (Clenbuterolo + ${namesList(clenTachyPartners, lang)})`,
        explanation: en
          ? `Combining long-acting β2-agonist clenbuterol with ${namesList(clenTachyPartners, lang)} strongly amplifies heart rate, tremor, myocardial oxygen demand, and arrhythmia/ischemia risk.`
          : `Associare il clenbuterolo con ${namesList(clenTachyPartners, lang)} moltiplica frequenza cardiaca, tremori, ansia, lavoro del cuore e rischio di aritmie o dolore toracico.`,
        whatToWatch: en
          ? 'Avoid stacking clenbuterol with thyroid hormones (especially T3), stimulants, or MAOIs; monitor pulse, BP, and ECG.'
          : 'Evitare di sommare clenbuterolo con ormoni tiroidei (specie T3), stimolanti o IMAO; monitorare battito, pressione ed ECG.',
        source: 'Clinical Toxicology · AIFA / EMA Beta-2 Safety · WADA',
      });
    }

    if (betaBlockers.length > 0) {
      alerts.push({
        id: 'pd:clenbuterol-betablocker-antagonism',
        kind: 'hormone-cv-thrombosis',
        level: 'moderate',
        drugs: [clenbuterolo, ...betaBlockers],
        title: en
          ? `Direct beta-receptor antagonism (Clenbuterol vs ${namesList(betaBlockers, lang)})`
          : `Antagonismo diretto sui recettori beta (Clenbuterolo vs ${namesList(betaBlockers, lang)})`,
        explanation: en
          ? `Beta-blockers (${namesList(betaBlockers, lang)}) pharmacologically antagonize clenbuterol’s β-adrenergic effects (especially non-selective agents like propranolol/carvedilol/sotalol), causing unpredictable heart-rate and blood-pressure swings.`
          : `I beta-bloccanti (${namesList(betaBlockers, lang)}) bloccano i recettori stimolati dal clenbuterolo (specie i non selettivi come propranololo/carvedilolo/sotalolo), generando risposte imprevedibili su pressione e battito.`,
        whatToWatch: en
          ? 'Review with a physician; never self-titrate beta-blockers to "mask" clenbuterol tachycardia.'
          : 'Evitare il fai-da-te con beta-bloccanti per "coprire" la tachicardia da clenbuterolo; confrontarsi col medico.',
        source: 'Goodman & Gilman · EMA SmPC Beta-Blockers',
      });
    }
  }

  // 20f. Ormoni iperglicemizzanti (GH / MK-677 / Idrocortisone / Liotironina T3) + Antidiabetici
  const hyperglycemicHormones = drugs.filter((d) =>
    ['somatropina', 'mk-677', 'idrocortisone', 'liotironina'].includes(d.id),
  );
  const allDiabeticDrugs = drugs.filter((d) =>
    [
      'insulina',
      'metformina',
      'glimepiride',
      'gliclazide',
      'glibenclamide',
      'empagliflozin',
      'dapagliflozin',
      'semaglutide',
      'tirzepatide',
      'liraglutide',
      'dulaglutide',
    ].includes(d.id),
  );
  if (hyperglycemicHormones.length > 0 && allDiabeticDrugs.length > 0) {
    alerts.push({
      id: 'pd:hormone-insulin-resistance',
      kind: 'hormone-cv-thrombosis',
      level:
        hyperglycemicHormones.some((d) => d.id === 'somatropina' || d.id === 'mk-677')
          ? 'high'
          : 'moderate',
      drugs: [...hyperglycemicHormones, ...allDiabeticDrugs],
      title: en
        ? `Insulin resistance & reduced glycemic control (${namesList(hyperglycemicHormones, lang)} vs ${namesList(allDiabeticDrugs, lang)})`
        : `Resistenza insulinica e rialzo glicemico (${namesList(hyperglycemicHormones, lang)} vs ${namesList(allDiabeticDrugs, lang)})`,
      explanation: en
        ? `${namesList(hyperglycemicHormones, lang)} raise blood glucose or induce insulin resistance, directly counteracting ${namesList(allDiabeticDrugs, lang)}.`
        : `${namesList(hyperglycemicHormones, lang)} favoriscono resistenza insulinica o rialzo della glicemia, riducendo l’efficacia di ${namesList(allDiabeticDrugs, lang)}.`,
      whatToWatch: en
        ? 'Monitor fasting/post-prandial blood glucose and HbA1c; antidiabetic dosing may need medical adjustment.'
        : 'Monitorare glicemia a digiuno/post-prandiale ed emoglobina glicata (HbA1c) col medico.',
      source: 'EMA SmPC Genotropin/Ti-Tre · Endocrine Society · ADA',
    });
  }

  // 20g. Estrogeni (Pillola / TOS) + Fumo di sigaretta -> Rischio tromboembolico/cardiovascolare
  const estrogenAgents = drugs.filter(
    (d) => d.id === 'etinilestradiolo' || d.id === 'estradiolo-tos',
  );
  const smokingDrug = byId.get('fumo');
  if (estrogenAgents.length > 0 && smokingDrug) {
    const isEthinyl = estrogenAgents.some((d) => d.id === 'etinilestradiolo');
    alerts.push({
      id: 'pd:estrogen-smoking-thrombosis',
      kind: 'hormone-cv-thrombosis',
      level: isEthinyl ? 'high' : 'moderate',
      drugs: [...estrogenAgents, smokingDrug],
      title: en
        ? `Elevated thrombosis & cardiovascular risk (${namesList(estrogenAgents, lang)} + Smoking)`
        : `Rischio trombotico e cardiovascolare aumentato (${namesList(estrogenAgents, lang)} + Fumo)`,
      explanation: en
        ? `Smoking combined with systemic estrogens (${namesList(estrogenAgents, lang)}) multiplies risks of venous thromboembolism, stroke, and myocardial infarction (FDA Boxed Warning for combined oral contraceptives in smokers ≥35 years).`
        : `Il fumo associato a estrogeni sistemici (${namesList(estrogenAgents, lang)}) moltiplica il rischio di trombosi venosa, ictus e infarto (avvertenza FDA prioritaria per contraccettivi orali oltre i 35 anni; il rischio è più basso con estradiolo transdermico).`,
      whatToWatch: en
        ? 'Discuss smoking cessation or non-estrogen/transdermal alternatives with the gynecologist or physician.'
        : 'Valutare col medico/ginecologo la sospensione del fumo oppure alternative progestiniche o transdermiche.',
      source: 'FDA Boxed Warning Oral Contraceptives · EMA · Endocrine Society',
    });
  }

  // 20h. Liotironina (T3) + Chelanti GI / Stimolanti
  const liotironinaPd = byId.get('liotironina');
  if (liotironinaPd) {
    const t3Chelators = drugs.filter((d) =>
      ['ferro-orale', 'calcio-magnesio', 'colestiramina', 'sucralfato', 'carbone-attivo'].includes(
        d.id,
      ),
    );
    if (t3Chelators.length > 0) {
      alerts.push({
        id: 'pd:t3-absorption-chelation',
        kind: 'food-absorption',
        level: 'moderate',
        drugs: [liotironinaPd, ...t3Chelators],
        title: en
          ? `Reduced T3 gut absorption (Liothyronine + ${namesList(t3Chelators, lang)})`
          : `Assorbimento intestinale ridotto della Liotironina (T3 + ${namesList(t3Chelators, lang)})`,
        explanation: en
          ? `${namesList(t3Chelators, lang)} bind thyroid hormones in the GI tract and reduce absorption of liothyronine.`
          : `${namesList(t3Chelators, lang)} legano gli ormoni tiroidei nell’intestino e riducono l’assorbimento della liotironina.`,
        whatToWatch: en
          ? 'Separate liothyronine by at least 4 hours from iron, calcium/magnesium, resins, or charcoal.'
          : 'Distanziare la liotironina di almeno 4 ore da ferro, calcio/magnesio, resine o carbone attivo.',
        source: 'AIFA SmPC Ti-Tre · FDA Label Cytomel',
      });
    }

    const t3Stimulants = drugs.filter((d) =>
      ['anfetamina', 'metilfenidato', 'caffeina', 'energy-drink', 'pseudoefedrina'].includes(d.id),
    );
    if (t3Stimulants.length > 0 && !clenbuterolo) {
      alerts.push({
        id: 'pd:t3-stimulants-tachycardia',
        kind: 'stimulant-overload',
        level: (doses[liotironinaPd.id] ?? 'standard') === 'high' ? 'high' : 'moderate',
        drugs: [liotironinaPd, ...t3Stimulants],
        title: en
          ? `Additive tachycardia & cardiac sensitivity (Liothyronine T3 + ${namesList(t3Stimulants, lang)})`
          : `Tachicardia e ipersensibilità cardiaca sommate (Liotironina T3 + ${namesList(t3Stimulants, lang)})`,
        explanation: en
          ? `Active T3 upregulates cardiac β-adrenergic receptors; combining it with ${namesList(t3Stimulants, lang)} amplifies palpitations, tremor, anxiety, and atrial arrhythmia risk (especially at supraphysiologic doses).`
          : `L’ormone T3 aumenta la sensibilità del cuore all’adrenalina: associarlo a ${namesList(t3Stimulants, lang)} amplifica palpitazioni, tremori, ansia e rischio di aritmie (specie a dosi alte).`,
        whatToWatch: en
          ? 'Monitor resting pulse, blood pressure, and thyroid levels (TSH/fT3); avoid excessive stimulants.'
          : 'Controllare frequenza cardiaca, pressione ed esami tiroidei (TSH/fT3), evitando eccessi di stimolanti.',
        source: 'AIFA SmPC Ti-Tre · FDA Label Cytomel',
      });
    }
  }

  // ==================== 21. SOSTANZE D'ABUSO, NOOTROPI E INTEGRATORI (TOSSICOLOGIA CLINICA) ====================
  const STREET_ABUSE_IDS = new Set([
    'cocaina',
    'mdma',
    'eroina-oppioidi-strada',
    'metanfetamina',
    'ketamina',
    'ghb',
    'lsd-psilocibina',
    'catinoni-sintetici',
  ]);
  const GREY_MARKET_ONLINE_IDS = new Set([
    'kratom',
    'phenibut',
    'tianeptina',
  ]);
  const selectedStreetSubstances = drugs.filter((d) =>
    STREET_ABUSE_IDS.has(d.id),
  );
  const selectedGreyMarket = drugs.filter((d) =>
    GREY_MARKET_ONLINE_IDS.has(d.id),
  );

  // 21a. Avviso condizionale per sostanze d'abuso di dubbia provenienza:
  // mette sullo stesso piano il contatto col SerD/servizi sanitari E il mettere in dubbio la purezza del campione,
  // chiarendo che anche una sostanza pura resta pericolosa (niente falsa sicurezza).
  // Appare SOLO se l'utente seleziona deliberatamente una sostanza di questo tipo.
  if (selectedStreetSubstances.length > 0) {
    alerts.push({
      id: 'pd:tox-purity-adulteration-notice',
      kind: 'substance-toxicology',
      level: 'moderate',
      drugs: selectedStreetSubstances,
      title: en
        ? `Two steps to consider together: clinical support & questioning purity (${namesList(selectedStreetSubstances, lang)})`
        : `Due strade da prendere insieme: supporto sanitario (SerD) e dubbio sulla purezza (${namesList(selectedStreetSubstances, lang)})`,
      explanation: en
        ? `Street or unregulated substances (${namesList(selectedStreetSubstances, lang)}) frequently contain undeclared cuts or substitutions (such as fentanyl/nitazenes, synthetic cathinones, levamisole, or unknown stimulants), making real effects unpredictable. At the same time, even a 100% pure substance is NOT safe: overdose risks and every interaction listed here still apply. To genuinely protect yourself, consider taking both complementary steps together: (1) reach out to confidential, non-judgmental healthcare services (addiction/SerD clinics, your doctor, or Poison Control) for real clinical support; and (2) always question what is actually inside a sample — institutional public-health Drug Checking services (European TEDI/EUDA networks using spectrometry paired with clinical counseling) exist as a clinical listening point, never as permission to use.`
        : `Le sostanze di strada o di dubbia provenienza (${namesList(selectedStreetSubstances, lang)}) contengono spesso tagli o contaminazioni non dichiarate (come fentanyl/nitazeni, catinoni sintetici, levamisolo o altri stimolanti), rendendo imprevedibile ciò che stai assumendo. Allo stesso tempo, anche una sostanza pura al 100% NON è sicura: il rischio di sovradosaggio e tutte le interazioni coi farmaci restano seri e concreti. Per tutelarti davvero conviene seguire insieme entrambe le strade: (1) contattare un servizio sanitario gratuito, riservato e senza giudizio (SerD, medico di fiducia o Centro Antiveleni CAV) per un supporto clinico reale; (2) mettere sempre in discussione la purezza del campione, sapendo che esistono servizi pubblici e sanitari di Drug Checking (rete europea TEDI/EUDA con spettrometria e colloquio con personale medico), mai come via libera all’uso ma come punto di ascolto sanitario.`,
      whatToWatch: en
        ? 'Take both steps: talk openly with a healthcare professional (doctor, addiction clinic/SerD, or Poison Control) and never assume an unregulated sample is pure or safe. Call emergency services immediately if sudden symptoms occur.'
        : 'Segui entrambe le strade: confrontati apertamente con un servizio sanitario (SerD, medico o Centro Antiveleni CAV) e non dare mai per scontata la purezza di ciò che ti viene venduto. In caso di malessere improvviso chiama subito il 112/118.',
      source: 'EUDA · TEDI Drug Checking Network · NIDA',
    });
  }

  // 21a-bis. Sostanze da mercato grigio online (Kratom, Phenibut, Tianeptina): dosaggio/etichetta non controllati
  if (selectedGreyMarket.length > 0) {
    alerts.push({
      id: 'pd:tox-grey-market-unregulated',
      kind: 'substance-toxicology',
      level: 'moderate',
      drugs: selectedGreyMarket,
      title: en
        ? `Unregulated online / grey-market compound (${namesList(selectedGreyMarket, lang)})`
        : `Prodotto non regolamentato da mercato online (${namesList(selectedGreyMarket, lang)})`,
      explanation: en
        ? `${namesList(selectedGreyMarket, lang)} sold online are not regulated by EMA/AIFA/FDA: real potency, purity, and hidden ingredients vary widely, and regular use carries significant dependence and withdrawal risks alongside the medication interactions shown here.`
        : `${namesList(selectedGreyMarket, lang)} venduti online non sono controllati da EMA/AIFA/FDA: concentrazione reale, purezza ed eventuali altri ingredienti non sono garantiti, e l’uso ripetuto comporta seri rischi di dipendenza e astinenza oltre alle interazioni con i farmaci.`,
      whatToWatch: en
        ? 'Speak openly with your physician or local addiction/clinical service (SerD) before combining or stopping abruptly if used regularly.'
        : 'Parlane apertamente col medico o con il SerD sia per valutare i rischi con le tue cure sia prima di sospenderli bruscamente se li assumi con regolarità.',
      source: 'FDA Warnings · EUDA · Clinical Toxicology',
    });
  }

  // 21b. Poppers (Nitriti) + Inibitori PDE5 (Sildenafil / Tadalafil) -> Collasso pressorio letale
  const poppersDrug = byId.get('poppers');
  const pde5Selected = drugs.filter((d) => PDE5_INHIBITORS.has(d.id));
  if (poppersDrug && pde5Selected.length > 0) {
    alerts.push({
      id: 'pd:tox-poppers-pde5',
      kind: 'substance-toxicology',
      level: 'high',
      drugs: [poppersDrug, ...pde5Selected],
      title: en
        ? `CONTRAINDICATED: Lethal blood-pressure collapse (Poppers + ${namesList(pde5Selected, lang)})`
        : `CONTROINDICATO: Rischio collasso pressorio letale (Poppers + ${namesList(pde5Selected, lang)})`,
      explanation: en
        ? `Alkyl nitrites (poppers) act via nitric oxide just like cardiac nitrates. Combined with ${namesList(pde5Selected, lang)} (even hours after taking the tablet, especially tadalafil up to 48 h), they can trigger sudden severe hypotension, syncope, myocardial infarction, or cardiac arrest.`
        : `I nitriti alchilici (poppers) agiscono con lo stesso meccanismo dei nitrati cardiaci: uniti a ${namesList(pde5Selected, lang)} (anche ore dopo la compressa, fino a 48 ore con tadalafil) possono provocare un crollo improvviso e letale della pressione, svenimento, infarto o arresto cardiaco.`,
      whatToWatch: en
        ? 'Strictly avoid combination; if severe dizziness, chest pain, or fainting occurs, call emergency services immediately and tell clinicians both substances.'
        : 'Combinazione da evitare assolutamente; in caso di vertigini forti, dolore al petto o svenimento chiamare subito i soccorsi (112/118) segnalando entrambe le sostanze.',
      source: 'FDA Consumer Alert Nitrites · EMA PDE5 SmPC · EUDA',
    });
  }

  // 21c. Cocaina + Alcol -> Formazione di Cocaetilene + 21d. Cocaina + Beta-bloccanti
  const cocaineDrug = byId.get('cocaina');
  if (cocaineDrug) {
    const alcoholDrugs = drugs.filter(
      (d) => d.id === 'alcol-acuto' || d.id === 'alcol-cronico',
    );
    if (alcoholDrugs.length > 0) {
      alerts.push({
        id: 'pd:tox-cocaine-alcohol-cocaethylene',
        kind: 'substance-toxicology',
        level: 'high',
        drugs: [cocaineDrug, ...alcoholDrugs],
        title: en
          ? 'High cardiotoxicity: Cocaine + Alcohol forms Cocaethylene'
          : 'Alta cardiotossicità: Cocaina + Alcol genera Cocaetilene',
        explanation: en
          ? 'In the liver, cocaine combined with ethanol forms cocaethylene — an active metabolite with a much longer half-life and markedly higher cardiac arrhythmia, coronary vasospasm, sudden-death, and liver toxicity than cocaine alone.'
          : 'Nel fegato la cocaina insieme all’alcol forma il cocaetilene, un metabolita attivo che resta in circolo molto più a lungo e moltiplica il rischio di aritmie, vasospasmo coronarico, infarto, morte improvvisa e danno epatico rispetto alla sola cocaina.',
        whatToWatch: en
          ? 'Seek urgent medical care for chest pain, palpitations, shortness of breath, or severe headache; inform emergency clinicians openly.'
          : 'In caso di dolore toracico, battito irregolare, mancanza di fiato o mal di testa forte rivolgersi subito al pronto soccorso riferendo con franchezza l’associazione.',
        source: 'NIDA · AHA Cocaine Statement · Clinical Toxicology',
      });
    }

    if (betaBlockers.length > 0) {
      const hasNonSelective = betaBlockers.some((d) =>
        ['propranololo', 'carvedilolo', 'sotalolo'].includes(d.id),
      );
      alerts.push({
        id: 'pd:tox-cocaine-betablocker',
        kind: 'substance-toxicology',
        level: 'high',
        drugs: [cocaineDrug, ...betaBlockers],
        title: en
          ? `CRITICAL: Coronary vasospasm & hypertensive surge (Cocaine + ${namesList(betaBlockers, lang)})`
          : `ALLERTA CRITICA: Rischio vasospasmo coronarico e crisi pressoria (Cocaina + ${namesList(betaBlockers, lang)})`,
        explanation: en
          ? `Blocking β-adrenergic receptors (${namesList(betaBlockers, lang)}${hasNonSelective ? ', especially non-selective agents' : ''}) during cocaine exposure leaves α-adrenergic vasoconstriction unopposed, risking severe blood-pressure spikes and coronary artery spasm (AHA clinical warning).`
          : `Bloccare i recettori beta (${namesList(betaBlockers, lang)}${hasNonSelective ? ', specie i non selettivi' : ''}) in presenza di cocaina lascia libera la vasocostrizione alfa-adrenergica, con rischio di picchi pressori gravi e spasmo delle coronarie.`,
        whatToWatch: en
          ? 'Never use beta-blockers to calm cocaine-induced tachycardia; in case of chest pain or high BP seek emergency care immediately.'
          : 'Non usare mai beta-bloccanti per calmare la tachicardia da cocaina; in caso di dolore toracico o pressione alta andare subito in pronto soccorso.',
        source: 'AHA Cocaine Chest Pain Guideline · Clinical Toxicology',
      });
    }
  }

  // 21e. GHB/GBL, Phenibut o Tianeptina + Alcol / BZD / Oppioidi / Gabapentinoidi -> Coma e arresto respiratorio
  const highRiskSedativeSubs = drugs.filter((d) =>
    ['ghb', 'phenibut', 'tianeptina'].includes(d.id),
  );
  if (highRiskSedativeSubs.length > 0) {
    const fatalSedPartners = drugs.filter(
      (d) =>
        !highRiskSedativeSubs.some((s) => s.id === d.id) &&
        (BZD_AND_Z.has(d.id) ||
          OPIOIDS.has(d.id) ||
          GABAPENTINOIDS.has(d.id) ||
          d.id === 'alcol-acuto' ||
          d.id === 'alcol-cronico' ||
          d.id === 'ketamina' ||
          d.id === 'kratom'),
    );
    if (fatalSedPartners.length > 0) {
      const hasGhb = highRiskSedativeSubs.some((d) => d.id === 'ghb');
      alerts.push({
        id: hasGhb ? 'pd:tox-ghb-sedatives' : 'pd:tox-phenibut-tianeptine-sedatives',
        kind: 'substance-toxicology',
        level: 'high',
        drugs: [...highRiskSedativeSubs, ...fatalSedPartners],
        title: en
          ? `CRITICAL: Coma & respiratory arrest risk (${namesList(highRiskSedativeSubs, lang)} + ${namesList(fatalSedPartners, lang)})`
          : `RISCHIO VITALE: Coma e arresto respiratorio (${namesList(highRiskSedativeSubs, lang)} + ${namesList(fatalSedPartners, lang)})`,
        explanation: en
          ? `Combining ${namesList(highRiskSedativeSubs, lang)} with ${namesList(fatalSedPartners, lang)} causes synergistic central respiratory depression with an extremely narrow margin between sedation, unresponsiveness/coma, vomiting with aspiration, and breathing arrest.`
          : `Associare ${namesList(highRiskSedativeSubs, lang)} con ${namesList(fatalSedPartners, lang)} provoca una sinergia depressiva profonda sui centri del respiro, con rischio improvviso di coma, vomito con soffocamento e arresto respiratorio.`,
        whatToWatch: en
          ? 'Strictly avoid combination; if someone becomes difficult to wake or has slow/irregular breathing, call emergency services immediately and place them in the recovery position.'
          : 'Combinazione ad altissimo rischio vitale da evitare assolutamente; se qualcuno non si risveglia facilmente o respira lento/irregolare chiamare subito il 112/118 e metterlo sul fianco (posizione di sicurezza).',
        source: 'EMA SmPC Xyrem · FDA Warnings · EUDA · Clinical Toxicology',
      });
    }
  }

  // 21f. LSD / Psilocibina + Litio (convulsioni documentate!) o Tramadolo / IMAO
  const psychedelicDrug = byId.get('lsd-psilocibina');
  if (psychedelicDrug) {
    const lithiumDrug = byId.get('litio');
    if (lithiumDrug) {
      alerts.push({
        id: 'pd:tox-lsd-lithium',
        kind: 'substance-toxicology',
        level: 'high',
        drugs: [psychedelicDrug, lithiumDrug],
        title: en
          ? 'CONTRAINDICATED: Severe seizure & acute toxicity risk (LSD/Psilocybin + Lithium)'
          : 'PERICOLO GRAVE: Rischio convulsioni ed emergenza neurologica (LSD/Psilocibina + Litio)',
        explanation: en
          ? 'Published clinical analyses (Nayak et al., Pharmacopsychiatry 2021) document a high rate of generalized seizures, severe confusion, fugue states, and emergency hospitalizations when classic psychedelics (LSD/psilocybin) are taken during lithium therapy.'
          : 'La letteratura clinica (Nayak et al., Pharmacopsychiatry 2021) documenta un alto rischio di crisi convulsive generalizzate, grave confusione mentale e accessi in pronto soccorso quando LSD o psilocibina vengono assunti insieme al Litio.',
        whatToWatch: en
          ? 'Strictly avoid classic psychedelics while on lithium; never stop lithium abruptly without psychiatric guidance.'
          : 'Evitare assolutamente psichedelici in terapia con Litio; non sospendere mai il Litio di propria iniziativa senza lo psichiatra.',
        source: 'Nayak et al. Pharmacopsychiatry 2021 · Clinical Toxicology',
      });
    }

    const psychRiskPartners = drugs.filter(
      (d) => d.id === 'tramadolo' || MAOI_CLASS.has(d.id),
    );
    if (psychRiskPartners.length > 0) {
      alerts.push({
        id: 'pd:tox-psychedelic-tramadol-maoi',
        kind: 'substance-toxicology',
        level: 'high',
        drugs: [psychedelicDrug, ...psychRiskPartners],
        title: en
          ? `Seizure / intense potentiation risk (Psychedelics + ${namesList(psychRiskPartners, lang)})`
          : `Rischio convulsioni o potenziamento imprevedibile (Psichedelici + ${namesList(psychRiskPartners, lang)})`,
        explanation: en
          ? `Tramadol lowers seizure threshold and adds serotonergic load, while MAOIs (${namesList(psychRiskPartners, lang)}) can drastically intensify and prolong serotonergic tryptamines/psychedelics.`
          : `Il tramadolo abbassa la soglia convulsiva e aggiunge carico serotoninergico, mentre gli IMAO (${namesList(psychRiskPartners, lang)}) possono amplificare e prolungare in modo imprevedibile gli effetti degli psichedelici.`,
        whatToWatch: en
          ? 'Avoid combination; seek medical help for agitation, rigidity, hyperthermia, or seizures.'
          : 'Evitare l’associazione; rivolgersi al medico o al pronto soccorso in caso di agitazione intensa, rigidità, febbre o crisi.',
        source: 'Clinical Toxicology · EUDA',
      });
    }
  }

  // 21g. Protossido d'azoto (N2O) + Metformina / IPP / Metotrexato -> Inattivazione Vitamina B12 / mielopatia
  const nitrousDrug = byId.get('protossido-azoto');
  if (nitrousDrug) {
    const b12Depleters = drugs.filter(
      (d) => d.id === 'metformina' || d.id === 'metotrexato' || PPIS.has(d.id),
    );
    alerts.push({
      id: 'pd:tox-nitrous-b12-depletion',
      kind: 'substance-toxicology',
      level: b12Depleters.length > 0 ? 'high' : 'moderate',
      drugs: [nitrousDrug, ...b12Depleters],
      title:
        b12Depleters.length > 0
          ? en
            ? `Severe Vitamin B12 inactivation & nerve/marrow toxicity (N2O + ${namesList(b12Depleters, lang)})`
            : `Grave inattivazione della Vitamina B12 e tossicità neurologica (N2O + ${namesList(b12Depleters, lang)})`
          : en
            ? 'Vitamin B12 inactivation & neuropathy risk (Nitrous oxide N2O)'
            : 'Rischio inattivazione Vitamina B12 e danni ai nervi (Protossido d’azoto N2O)',
      explanation:
        b12Depleters.length > 0
          ? en
            ? `Nitrous oxide irreversibly oxidizes Vitamin B12; combining it with ${namesList(b12Depleters, lang)} (which already deplete B12 or rely on folate/DNA synthesis like methotrexate) accelerates subacute spinal cord degeneration, peripheral neuropathy, and bone-marrow suppression.`
            : `Il protossido d’azoto inattiva irreversibilmente la Vitamina B12: in chi assume ${namesList(b12Depleters, lang)} (che riducono già la B12 o agiscono sui folati come il metotrexato) accelera neuropatia, danni al midollo spinale e tossicità midollare.`
          : en
            ? 'Repeated nitrous oxide inhalation irreversibly inactivates Vitamin B12, causing numbness, tingling, gait instability, and subacute spinal cord degeneration.'
            : 'L’inalazione ripetuta di protossido d’azoto inattiva la Vitamina B12, potendo causare formicolii, debolezza alle gambe, perdita di equilibrio e danni al midollo spinale.',
      whatToWatch: en
        ? 'Stop exposure and seek prompt medical evaluation (B12, homocysteine, methylmalonic acid) if tingling, numbness, or balance problems appear.'
        : 'In caso di formicolii a mani/piedi, debolezza o instabilità nella marcia rivolgersi subito al medico (dosaggio B12, omocisteina, acido metilmalonico).',
      source: 'EUDA Nitrous Oxide Report · BMJ Clinical Review · EMA Safety',
    });
  }

  // 21h. Kava, Kratom o Ashwagandha + Epatotossici / Alcol (NIH LiverTox)
  const herbalLiverAgents = drugs.filter((d) =>
    ['kava', 'kratom', 'ashwagandha'].includes(d.id),
  );
  if (herbalLiverAgents.length > 0) {
    const liverTargets = drugs.filter(
      (d) =>
        !herbalLiverAgents.some((h) => h.id === d.id) &&
        [
          'paracetamolo',
          'atorvastatina',
          'simvastatina',
          'rosuvastatina',
          'metotrexato',
          'leflunomide',
          'amiodarone',
          'isoniazide',
          'valproato',
          'fluconazolo',
          'itraconazolo',
          'alcol-cronico',
          'alcol-acuto',
          'oxandrolone',
          'stanozololo',
          'metandienone',
        ].includes(d.id),
    );
    if (liverTargets.length > 0 || byId.has('kava')) {
      const involved = Array.from(new Set([...herbalLiverAgents, ...liverTargets]));
      alerts.push({
        id: 'pd:tox-herbal-hepatotoxicity',
        kind: 'hepatotoxicity',
        level:
          byId.has('kava') || byId.has('kratom') || liverTargets.length >= 2
            ? 'high'
            : 'moderate',
        drugs: involved,
        title: en
          ? `Cumulative liver-injury caution (${namesList(herbalLiverAgents, lang)}${liverTargets.length > 0 ? ` + ${namesList(liverTargets, lang)}` : ''})`
          : `Attenzione al fegato / epatotossicità (${namesList(herbalLiverAgents, lang)}${liverTargets.length > 0 ? ` + ${namesList(liverTargets, lang)}` : ''})`,
        explanation: en
          ? `${namesList(herbalLiverAgents, lang)} have documented cases of acute drug/herbal-induced liver injury in NIH LiverTox (highest for Kava and Kratom, rarer for Ashwagandha). Combining with ${liverTargets.length > 0 ? namesList(liverTargets, lang) : 'chronic therapy or alcohol'} increases hepatic load.`
          : `${namesList(herbalLiverAgents, lang)} hanno segnalazioni documentate di danno epatico su NIH LiverTox (più frequenti con Kava e Kratom, più rare con Ashwagandha): sommarli a ${liverTargets.length > 0 ? namesList(liverTargets, lang) : 'terapie croniche o alcol'} aumenta lo stress sul fegato.`,
        whatToWatch: en
          ? 'Monitor liver enzymes (AST, ALT, GGT, bilirubin) and stop the supplement if fatigue, dark urine, or yellowing of skin/eyes occurs.'
          : 'Controllare le transaminasi (AST, ALT, GGT, bilirubina) e avvisare il medico in caso di stanchezza anomala, urine scure o colorito giallastro.',
        source: 'NIH LiverTox · FDA Advisory · NIH NCCIH',
      });
    }
  }

  // 21i. Yohimbina + Clonidina / IMAO / Antidepressivi noradrenergici / Stimolanti
  const yohimbineDrug = byId.get('yohimbina');
  if (yohimbineDrug) {
    const yohimbinePartners = drugs.filter(
      (d) =>
        d.id === 'clonidina' ||
        MAOI_CLASS.has(d.id) ||
        ['amitriptilina', 'clomipramina', 'imipramina', 'nortriptilina', 'venlafaxina', 'duloxetina', 'bupropione', 'reboxetina', 'atomoxetina'].includes(
          d.id,
        ) ||
        SYMPATHOMIMETICS.has(d.id),
    ).filter((d) => d.id !== 'yohimbina');
    if (yohimbinePartners.length > 0) {
      alerts.push({
        id: 'pd:tox-yohimbine-hypertensive',
        kind: 'substance-toxicology',
        level: 'high',
        drugs: [yohimbineDrug, ...yohimbinePartners],
        title: en
          ? `Hypertensive crisis / adrenergic clash (Yohimbine + ${namesList(yohimbinePartners, lang)})`
          : `Rischio crisi ipertensiva o antagonismo adrenergico (Yohimbina + ${namesList(yohimbinePartners, lang)})`,
        explanation: en
          ? `Yohimbine blocks α2-adrenergic autoreceptors, triggering norepinephrine surges: it directly cancels clonidine’s blood-pressure control and can provoke hypertensive crises, panic, and tachycardia with ${namesList(yohimbinePartners, lang)}.`
          : `La yohimbina stimola un forte rilascio di noradrenalina: annulla direttamente l’effetto antipertensivo della clonidina e può provocare picchi pressori, panico e tachicardia con ${namesList(yohimbinePartners, lang)}.`,
        whatToWatch: en
          ? 'Avoid combination; monitor blood pressure and heart rate.'
          : 'Evitare l’associazione; controllare pressione arteriosa e battito cardiaco.',
        source: 'EFSA Yohimbe Opinion · NIH NCCIH · Clinical Pharmacology',
      });
    }
  }

  // 21j. Ashwagandha + Ormoni tiroidei (Levotiroxina / Liotironina) -> Casi di tireotossicosi
  const ashwagandhaDrug = byId.get('ashwagandha');
  const thyroidHormones = drugs.filter(
    (d) => d.id === 'levotiroxina' || d.id === 'liotironina',
  );
  if (ashwagandhaDrug && thyroidHormones.length > 0) {
    alerts.push({
      id: 'pd:tox-ashwagandha-thyroid',
      kind: 'substance-toxicology',
      level: 'moderate',
      drugs: [ashwagandhaDrug, ...thyroidHormones],
      title: en
        ? `Possible thyroid overstimulation (Ashwagandha + ${namesList(thyroidHormones, lang)})`
        : `Possibile iperstimolazione tiroidea (Ashwagandha + ${namesList(thyroidHormones, lang)})`,
      explanation: en
        ? `Clinical studies and case reports link Ashwagandha to increased T3/T4 and suppressed TSH; combined with ${namesList(thyroidHormones, lang)} it can trigger hyperthyroid symptoms (palpitations, tremor, insomnia, anxiety).`
        : `Studi clinici e casi segnalati mostrano che l’Ashwagandha può stimolare la tiroide (rialzo T3/T4 e calo TSH): associata a ${namesList(thyroidHormones, lang)} può causare sintomi da eccesso tiroideo (palpitazioni, agitazione, insonnia).`,
      whatToWatch: en
        ? 'Check TSH/fT4/fT3 with your endocrinologist if using Ashwagandha alongside thyroid therapy, or avoid it.'
        : 'Segnalare l’integratore all’endocrinologo e controllare TSH/fT4/fT3 se compaiono palpitazioni, nervosismo o dimagrimento.',
      source: 'NIH NCCIH · Clinical Endocrinology Case Reports',
    });
  }

  // 21k. Piracetam / Omega-3 alte dosi / Aglio concentrato + Anticoagulanti o Antiaggreganti -> Sanguinamento
  const supplementBleeders = drugs.filter((d) =>
    ['piracetam', 'omega-3', 'aglio-estratto'].includes(d.id),
  );
  const antithrombotics = drugs.filter(
    (d) => ANTICOAGULANTS.has(d.id) || ANTIPLATELETS.has(d.id),
  );
  if (supplementBleeders.length > 0 && antithrombotics.length > 0) {
    alerts.push({
      id: 'pd:tox-nootropic-supp-bleeding',
      kind: 'bleeding',
      level:
        supplementBleeders.some(
          (d) =>
            d.id === 'piracetam' ||
            d.id === 'aglio-estratto' ||
            (doses[d.id] ?? 'standard') === 'high',
        ) && antithrombotics.some((d) => ANTICOAGULANTS.has(d.id))
          ? 'high'
          : 'moderate',
      drugs: [...supplementBleeders, ...antithrombotics],
      title: en
        ? `Additive bleeding caution (${namesList(supplementBleeders, lang)} + ${namesList(antithrombotics, lang)})`
        : `Cautela sanguinamento (${namesList(supplementBleeders, lang)} + ${namesList(antithrombotics, lang)})`,
      explanation: en
        ? `${namesList(supplementBleeders, lang)} exert mild-to-moderate antiplatelet effects (documented in Piracetam SmPC, concentrated garlic extracts, and high-dose Omega-3 ≥ 2–4 g/day), adding to bruising/bleeding risk with ${namesList(antithrombotics, lang)}.`
        : `${namesList(supplementBleeders, lang)} riducono l’aggregazione piastrinica (segnalato in scheda tecnica per Piracetam, estratti concentrati d’aglio e Omega-3 ad alte dosi ≥ 2–4 g/die), sommando il rischio di lividi o sanguinamenti con ${namesList(antithrombotics, lang)}.`,
      whatToWatch: en
        ? 'Watch for unusual bruising, gum/nose bleeding, or dark stools; inform your physician/surgeon before procedures.'
        : 'Prestare attenzione a lividi facili, sangue da gengive/naso o feci scure e segnalare l’integratore al medico (soprattutto prima di interventi).',
      source: 'AIFA SmPC Nootropil · EMA PRAC Omega-3 · NIH NCCIH',
    });
  }

  // 21l. Zinco (integratore / ZMA) + Fluorochinoloni / Tetracicline / Levotiroxina -> Chelazione GI
  const zincDrug = byId.get('zinco-rame');
  if (zincDrug) {
    const zincTargets = drugs.filter(
      (d) =>
        FLUOROQUINOLONES.has(d.id) ||
        d.id === 'doxiciclina' ||
        d.id === 'levotiroxina' ||
        d.id === 'liotironina',
    );
    if (zincTargets.length > 0) {
      alerts.push({
        id: 'pd:tox-zinc-chelation',
        kind: 'food-absorption',
        level: 'moderate',
        drugs: [zincDrug, ...zincTargets],
        title: en
          ? `Reduced gut absorption by chelation (Zinc + ${namesList(zincTargets, lang)})`
          : `Assorbimento ridotto nello stomaco per chelazione (Zinco + ${namesList(zincTargets, lang)})`,
        explanation: en
          ? `Zinc cations bind ${namesList(zincTargets, lang)} in the stomach and intestine, cutting antibiotic or thyroid-hormone absorption by up to 40–50% if taken together.`
          : `Lo zinco (anche in multivitaminici o ZMA) lega nello stomaco ${namesList(zincTargets, lang)}, riducendo fino al 40–50% l’assorbimento dell’antibiotico o dell’ormone tiroideo se presi vicini.`,
        whatToWatch: en
          ? 'Separate zinc supplements from these medications by at least 2–4 hours.'
          : 'Distanziare sempre lo zinco di almeno 2–4 ore da questi farmaci.',
        source: 'NIH ODS Zinc · AIFA SmPC · FDA Labeling',
      });
    }
  }

  // 21m. Kava o SAMe + Levodopa (Parkinson)
  const parkinsonSubs = drugs.filter((d) => d.id === 'kava' || d.id === 'sam-e');
  const levodopaDrug = byId.get('levodopa');
  if (parkinsonSubs.length > 0 && levodopaDrug) {
    alerts.push({
      id: 'pd:tox-kava-same-levodopa',
      kind: 'dopamine',
      level: 'moderate',
      drugs: [...parkinsonSubs, levodopaDrug],
      title: en
        ? `Possible reduction of Levodopa efficacy (${namesList(parkinsonSubs, lang)} + Levodopa)`
        : `Possibile riduzione di efficacia della Levodopa (${namesList(parkinsonSubs, lang)} + Levodopa)`,
      explanation: en
        ? `Kava has central dopamine-antagonist effects and SAMe can compete with levodopa methylation pathways, potentially worsening Parkinson motor symptoms.`
        : `La Kava può antagonizzare la dopamina e la SAMe può interferire nel tempo con la risposta alla levodopa, rischiando di peggiorare i sintomi motori del Parkinson.`,
      whatToWatch: en
        ? 'Discuss with the neurologist before combining herbal mood supplements with Parkinson therapy.'
        : 'Confrontarsi col neurologo prima di associare questi integratori alla terapia con levodopa.',
      source: 'NIH NCCIH · Clinical Neurology Reviews',
    });
  }

  // 21n. Citicolina / Alpha-GPC + Inibitori colinesterasi (Donepezil/Rivastigmina) o Anticolinergici forti
  const cholineSupp = byId.get('citicolina-alfa-gpc');
  if (cholineSupp) {
    const cholEstPartners = drugs.filter((d) =>
      CHOLINESTERASE_INHIBITORS.has(d.id),
    );
    if (cholEstPartners.length > 0) {
      alerts.push({
        id: 'pd:tox-choline-cholinesterase',
        kind: 'substance-toxicology',
        level: 'low',
        drugs: [cholineSupp, ...cholEstPartners],
        title: en
          ? `Additive cholinergic effects (${namesList([cholineSupp], lang)} + ${namesList(cholEstPartners, lang)})`
          : `Effetto colinergico sommato (${namesList([cholineSupp], lang)} + ${namesList(cholEstPartners, lang)})`,
        explanation: en
          ? `Choline precursors add acetylcholine supply alongside ${namesList(cholEstPartners, lang)}, which can sometimes increase nausea, stomach cramps, sweating, or mild bradycardia.`
          : `I precursori della colina sommano acetilcolina a ${namesList(cholEstPartners, lang)}, potendo talvolta aumentare nausea, crampi addominali, sudorazione o battito lento.`,
        whatToWatch: en
          ? 'Monitor GI tolerance and heart rate with the prescribing neurologist/geriatrician.'
          : 'Valutare col medico tollerabilità gastrica e frequenza cardiaca.',
        source: 'AIFA SmPC Colina alfoscerato · Clinical Pharmacology',
      });
    }
  }

  // Finalizza con classificazione clinica, meccanismo breve, effetto sintetico e link fonti verificati
  const finalized = alerts.map((a) => finalizePdAlert(a, lang));
  finalized.sort((a, b) => {
    const rDiff =
      RELEVANCE_RANK[b.clinicalRelevance] - RELEVANCE_RANK[a.clinicalRelevance];
    if (rDiff !== 0) return rDiff;
    return LEVEL_RANK[b.level] - LEVEL_RANK[a.level];
  });

  return finalized;
}
