import type {
  GeneticEnzymeId,
  GeneticProfile,
  Lang,
  MetabolizerPhenotype,
} from '../types';

/**
 * Profilo di partenza standard europeo (nessun alert attivo a riposo):
 * - CYP2D6 / CYP2C19 / CYP2C9: NM (Normal Metabolizer)
 * - SLCO1B1: NM (Normal Function — CPIC 2022)
 * - VKORC1 (-1639G>A): NM (G/G — sensibilità standard CPIC 2017)
 * - CYP3A5: PM (Poor Metabolizer / Non-espressore *3/*3 — ~80–85% EU, dose standard tacrolimus CPIC 2015)
 */
export const DEFAULT_GENETIC_PROFILE: GeneticProfile = {
  CYP2D6: 'NM',
  CYP2C19: 'NM',
  CYP2C9: 'NM',
  SLCO1B1: 'NM',
  CYP3A5: 'PM',
  VKORC1: 'NM',
};

export interface PhenotypeOption {
  id: MetabolizerPhenotype;
  shortIt: string;
  shortEn: string;
  labelIt: string;
  labelEn: string;
  euFrequency: string;
  allelesExample: string;
  descIt: string;
  descEn: string;
  isDefault?: boolean;
}

export interface GeneticGeneInfo {
  id: GeneticEnzymeId;
  titleIt: string;
  titleEn: string;
  guidelineRefIt: string;
  guidelineRefEn: string;
  guidelineUrl: string;
  keyDrugsIt: string;
  keyDrugsEn: string;
  options: PhenotypeOption[];
}

export const GENETIC_GENES: GeneticGeneInfo[] = [
  {
    id: 'CYP2D6',
    titleIt: 'CYP2D6 — Antidepressivi, oppioidi, tamoxifene e atomoxetina',
    titleEn: 'CYP2D6 — Antidepressants, opioids, tamoxifen & atomoxetine',
    guidelineRefIt: 'CPIC® Opioids (2021), SSRIs (2023), TCAs (2016), Tamoxifen (2018), Atomoxetine (2019)',
    guidelineRefEn: 'CPIC® Opioids (2021), SSRIs (2023), TCAs (2016), Tamoxifen (2018), Atomoxetine (2019)',
    guidelineUrl: 'https://cpicpgx.org/guidelines/',
    keyDrugsIt:
      'Codeina, tramadolo, tamoxifene, atomoxetina, paroxetina, fluvoxamina, venlafaxina, vortioxetina, amitriptilina, nortriptilina, ondansetron',
    keyDrugsEn:
      'Codeine, tramadol, tamoxifen, atomoxetine, paroxetine, fluvoxamine, venlafaxine, vortioxetine, amitriptyline, nortriptyline, ondansetron',
    options: [
      {
        id: 'PM',
        shortIt: 'Lento (PM)',
        shortEn: 'Poor (PM)',
        labelIt: 'CYP2D6 Poor Metabolizer (PM)',
        labelEn: 'CYP2D6 Poor Metabolizer (PM)',
        euFrequency: '~5–10% EU',
        allelesExample: 'es. *4/*4, *4/*5, *3/*4',
        descIt:
          'Attività assente o residua: esposizione più alta ai substrati attivi; scarsa attivazione di codeina, tramadolo e tamoxifene.',
        descEn:
          'Absent or near-zero activity: higher exposure to active substrates; poor activation of codeine, tramadol, and tamoxifen.',
      },
      {
        id: 'IM',
        shortIt: 'Intermedio (IM)',
        shortEn: 'Intermediate (IM)',
        labelIt: 'CYP2D6 Intermediate Metabolizer (IM)',
        labelEn: 'CYP2D6 Intermediate Metabolizer (IM)',
        euFrequency: '~10–15% EU',
        allelesExample: 'es. *1/*4, *41/*41',
        descIt:
          'Attività ridotta: impatto moderato sui substrati sensibili e maggiore vulnerabilità alla fenoconversione.',
        descEn:
          'Reduced activity: moderate impact on sensitive substrates and higher vulnerability to phenoconversion.',
      },
      {
        id: 'NM',
        shortIt: 'Normale (NM)',
        shortEn: 'Normal (NM)',
        labelIt: 'CYP2D6 Normal Metabolizer (NM)',
        labelEn: 'CYP2D6 Normal Metabolizer (NM)',
        euFrequency: '~75–80% EU',
        allelesExample: 'es. *1/*1, *1/*2',
        descIt: 'Attività enzimatica attesa standard.',
        descEn: 'Standard expected enzyme activity.',
        isDefault: true,
      },
      {
        id: 'UM',
        shortIt: 'Ultrarapido (UM)',
        shortEn: 'Ultrarapid (UM)',
        labelIt: 'CYP2D6 Ultrarapid Metabolizer (UM)',
        labelEn: 'CYP2D6 Ultrarapid Metabolizer (UM)',
        euFrequency: '~3–5% EU',
        allelesExample: 'es. *1/*1xN, *2/*2xN',
        descIt:
          'Copie extra del gene: rapida conversione tossica di codeina/tramadolo e smaltimento accelerato di TCAs, paroxetina, ondansetron.',
        descEn:
          'Extra gene copies: rapid toxic conversion of codeine/tramadol and accelerated clearance of TCAs, paroxetine, ondansetron.',
      },
    ],
  },
  {
    id: 'CYP2C19',
    titleIt: 'CYP2C19 — Clopidogrel, SSRI, triciclici, IPP e voriconazolo',
    titleEn: 'CYP2C19 — Clopidogrel, SSRIs, TCAs, PPIs & voriconazole',
    guidelineRefIt: 'CPIC® Clopidogrel (2022), SSRIs (2023), PPIs (2020), TCAs (2016), Voriconazole (2016)',
    guidelineRefEn: 'CPIC® Clopidogrel (2022), SSRIs (2023), PPIs (2020), TCAs (2016), Voriconazole (2016)',
    guidelineUrl: 'https://cpicpgx.org/guidelines/',
    keyDrugsIt:
      'Clopidogrel, escitalopram, citalopram, sertralina, amitriptilina, clomipramina, omeprazolo, lansoprazolo, pantoprazolo, voriconazolo',
    keyDrugsEn:
      'Clopidogrel, escitalopram, citalopram, sertraline, amitriptyline, clomipramine, omeprazole, lansoprazole, pantoprazole, voriconazole',
    options: [
      {
        id: 'PM',
        shortIt: 'Lento (PM)',
        shortEn: 'Poor (PM)',
        labelIt: 'CYP2C19 Poor Metabolizer (PM)',
        labelEn: 'CYP2C19 Poor Metabolizer (PM)',
        euFrequency: '~2–3% EU',
        allelesExample: 'es. *2/*2, *2/*3',
        descIt:
          'Attività quasi assente: ridotta attivazione di clopidogrel; maggiore esposizione a citalopram/escitalopram/sertralina/voriconazolo.',
        descEn:
          'Near-absent activity: impaired clopidogrel activation; higher exposure to citalopram, escitalopram, sertraline, and voriconazole.',
      },
      {
        id: 'IM',
        shortIt: 'Intermedio (IM)',
        shortEn: 'Intermediate (IM)',
        labelIt: 'CYP2C19 Intermediate Metabolizer (IM)',
        labelEn: 'CYP2C19 Intermediate Metabolizer (IM)',
        euFrequency: '~20–25% EU',
        allelesExample: 'es. *1/*2, *2/*17',
        descIt:
          'Attività ridotta: principale rilevanza clinica su clopidogrel in cardiologia interventistica (CPIC 2022).',
        descEn:
          'Reduced activity: greatest clinical relevance for clopidogrel in PCI/ACS settings (CPIC 2022).',
      },
      {
        id: 'NM',
        shortIt: 'Normale (NM)',
        shortEn: 'Normal (NM)',
        labelIt: 'CYP2C19 Normal Metabolizer (NM)',
        labelEn: 'CYP2C19 Normal Metabolizer (NM)',
        euFrequency: '~45–50% EU',
        allelesExample: 'es. *1/*1',
        descIt: 'Attività enzimatica attesa standard.',
        descEn: 'Standard expected enzyme activity.',
        isDefault: true,
      },
      {
        id: 'RM',
        shortIt: 'Rapido (RM)',
        shortEn: 'Rapid (RM)',
        labelIt: 'CYP2C19 Rapid Metabolizer (RM)',
        labelEn: 'CYP2C19 Rapid Metabolizer (RM)',
        euFrequency: '~20–25% EU',
        allelesExample: 'es. *1/*17',
        descIt:
          'Attività aumentata: possibile minor esposizione a voriconazolo, IPP o alcuni SSRI/TCA; clopidogrel resta pienamente attivo.',
        descEn:
          'Increased activity: potentially lower exposure to voriconazole, PPIs, or some SSRIs/TCAs; clopidogrel retains full activation.',
      },
      {
        id: 'UM',
        shortIt: 'Ultrarapido (UM)',
        shortEn: 'Ultrarapid (UM)',
        labelIt: 'CYP2C19 Ultrarapid Metabolizer (UM)',
        labelEn: 'CYP2C19 Ultrarapid Metabolizer (UM)',
        euFrequency: '~3–5% EU',
        allelesExample: 'es. *17/*17',
        descIt:
          'Smaltimento molto rapido: rischio di sotto-esposizione per escitalopram, citalopram, triciclici, IPP e voriconazolo (CPIC).',
        descEn:
          'Very rapid clearance: risk of subtherapeutic exposure to escitalopram, citalopram, TCAs, PPIs, and voriconazole (CPIC).',
      },
    ],
  },
  {
    id: 'CYP2C9',
    titleIt: 'CYP2C9 — Warfarin, fenitoina, FANS e fluvastatina',
    titleEn: 'CYP2C9 — Warfarin, phenytoin, NSAIDs & fluvastatin',
    guidelineRefIt: 'CPIC® Warfarin (2017), Phenytoin (2020), NSAIDs (2020), Statins (2022)',
    guidelineRefEn: 'CPIC® Warfarin (2017), Phenytoin (2020), NSAIDs (2020), Statins (2022)',
    guidelineUrl: 'https://cpicpgx.org/guidelines/',
    keyDrugsIt:
      'Warfarin, fenitoina, ibuprofene, meloxicam, piroxicam, celecoxib, fluvastatina',
    keyDrugsEn:
      'Warfarin, phenytoin, ibuprofen, meloxicam, piroxicam, celecoxib, fluvastatin',
    options: [
      {
        id: 'PM',
        shortIt: 'Lento (PM)',
        shortEn: 'Poor (PM)',
        labelIt: 'CYP2C9 Poor Metabolizer (PM)',
        labelEn: 'CYP2C9 Poor Metabolizer (PM)',
        euFrequency: '~1–3% EU',
        allelesExample: 'es. *2/*3, *3/*3',
        descIt:
          'Smaltimento fortemente ridotto: fabbisogno molto inferiore di warfarin e fenitoina; maggiore accumulo di FANS metabolizzati da CYP2C9 (CPIC).',
        descEn:
          'Markedly reduced clearance: substantially lower warfarin and phenytoin dose needs; higher exposure to CYP2C9 NSAIDs (CPIC).',
      },
      {
        id: 'IM',
        shortIt: 'Intermedio (IM)',
        shortEn: 'Intermediate (IM)',
        labelIt: 'CYP2C9 Intermediate Metabolizer (IM)',
        labelEn: 'CYP2C9 Intermediate Metabolizer (IM)',
        euFrequency: '~30–35% EU',
        allelesExample: 'es. *1/*2, *1/*3',
        descIt:
          'Rallentamento moderato: rilevante soprattutto per warfarin (insieme a VKORC1) e fenitoina.',
        descEn:
          'Moderate slowdown: clinically most relevant for warfarin (together with VKORC1) and phenytoin.',
      },
      {
        id: 'NM',
        shortIt: 'Normale (NM)',
        shortEn: 'Normal (NM)',
        labelIt: 'CYP2C9 Normal Metabolizer (NM)',
        labelEn: 'CYP2C9 Normal Metabolizer (NM)',
        euFrequency: '~60–65% EU',
        allelesExample: 'es. *1/*1',
        descIt: 'Attività enzimatica attesa standard.',
        descEn: 'Standard expected enzyme activity.',
        isDefault: true,
      },
    ],
  },
  {
    id: 'SLCO1B1',
    titleIt: 'SLCO1B1 — Trasportatore epatico delle statine (miopatia)',
    titleEn: 'SLCO1B1 — Hepatic statin uptake transporter (SAMS risk)',
    guidelineRefIt: 'CPIC® Statin-Associated Musculoskeletal Symptoms (2022)',
    guidelineRefEn: 'CPIC® Statin-Associated Musculoskeletal Symptoms (2022)',
    guidelineUrl: 'https://cpicpgx.org/guidelines/',
    keyDrugsIt:
      'Simvastatina, atorvastatina, rosuvastatina, pravastatina, fluvastatina',
    keyDrugsEn:
      'Simvastatin, atorvastatin, rosuvastatin, pravastatin, fluvastatin',
    options: [
      {
        id: 'PM',
        shortIt: 'Funzione scarsa',
        shortEn: 'Poor Function',
        labelIt: 'SLCO1B1 Poor Function',
        labelEn: 'SLCO1B1 Poor Function',
        euFrequency: '~2–3% EU',
        allelesExample: 'es. *5/*5, *15/*15 (rs4149056 C/C)',
        descIt:
          'Ridotto ingresso epatico delle statine: maggiore rischio di miopatia soprattutto con simvastatina e atorvastatina ad alte dosi (CPIC 2022).',
        descEn:
          'Impaired hepatic statin uptake: higher myopathy risk, especially with simvastatin and higher-dose atorvastatin (CPIC 2022).',
      },
      {
        id: 'IM',
        shortIt: 'Funzione ridotta',
        shortEn: 'Decreased Function',
        labelIt: 'SLCO1B1 Decreased Function',
        labelEn: 'SLCO1B1 Decreased Function',
        euFrequency: '~22–28% EU',
        allelesExample: 'es. *1/*5, *1/*15 (rs4149056 T/C)',
        descIt:
          'Variante frequente: CPIC 2022 suggerisce di valutare un’alternativa alla simvastatina (o dosi prudenti) e monitorare i sintomi muscolari.',
        descEn:
          'Common variant: CPIC 2022 suggests considering an alternative to simvastatin (or lower doses) and monitoring muscle symptoms.',
      },
      {
        id: 'NM',
        shortIt: 'Funzione normale',
        shortEn: 'Normal Function',
        labelIt: 'SLCO1B1 Normal Function',
        labelEn: 'SLCO1B1 Normal Function',
        euFrequency: '~70–75% EU',
        allelesExample: 'es. *1/*1 (rs4149056 T/T)',
        descIt: 'Trasporto epatico atteso standard.',
        descEn: 'Standard expected hepatic transport.',
        isDefault: true,
      },
    ],
  },
  {
    id: 'VKORC1',
    titleIt: 'VKORC1 (-1639G>A) — Sensibilità a Warfarin e Acenocumarolo',
    titleEn: 'VKORC1 (-1639G>A) — Sensitivity to Warfarin & Acenocoumarol',
    guidelineRefIt: 'CPIC® Warfarin Pharmacogenetics Guideline (2017)',
    guidelineRefEn: 'CPIC® Warfarin Pharmacogenetics Guideline (2017)',
    guidelineUrl: 'https://cpicpgx.org/guidelines/',
    keyDrugsIt: 'Warfarin (Coumadin), acenocumarolo (Sintrom)',
    keyDrugsEn: 'Warfarin, acenocoumarol',
    options: [
      {
        id: 'PM',
        shortIt: 'Genotipo A/A (Alta)',
        shortEn: 'Genotype A/A (High)',
        labelIt: 'VKORC1 -1639 A/A (Alta sensibilità)',
        labelEn: 'VKORC1 -1639 A/A (High sensitivity)',
        euFrequency: '~14–16% EU',
        allelesExample: 'rs9923231 A/A',
        descIt:
          'Fabbisogno iniziale molto ridotto di warfarin/acenocumarolo: maggior rischio di INR elevato a dosi standard (da integrare con CYP2C9 e fattori clinici).',
        descEn:
          'Substantially lower starting dose requirement for warfarin/acenocoumarol; higher supratherapeutic INR risk (combine with CYP2C9 and clinical factors).',
      },
      {
        id: 'IM',
        shortIt: 'Genotipo G/A (Media)',
        shortEn: 'Genotype G/A (Intermediate)',
        labelIt: 'VKORC1 -1639 G/A (Sensibilità intermedia)',
        labelEn: 'VKORC1 -1639 G/A (Intermediate sensitivity)',
        euFrequency: '~45% EU',
        allelesExample: 'rs9923231 G/A',
        descIt:
          'Fabbisogno medio leggermente inferiore rispetto al genotipo G/G; guidare la titolazione con INR e algoritmi validati.',
        descEn:
          'Moderately lower average dose requirement than G/G; guide titration via INR and validated dosing algorithms.',
      },
      {
        id: 'NM',
        shortIt: 'Genotipo G/G (Standard)',
        shortEn: 'Genotype G/G (Standard)',
        labelIt: 'VKORC1 -1639 G/G (Sensibilità standard)',
        labelEn: 'VKORC1 -1639 G/G (Standard sensitivity)',
        euFrequency: '~38–40% EU',
        allelesExample: 'rs9923231 G/G',
        descIt: 'Sensibilità attesa standard agli anticoagulanti cumarinici.',
        descEn: 'Standard expected sensitivity to coumarin anticoagulants.',
        isDefault: true,
      },
    ],
  },
  {
    id: 'CYP3A5',
    titleIt: 'CYP3A5 — Tacrolimus nei trapianti (nomenclatura CPIC)',
    titleEn: 'CYP3A5 — Tacrolimus in transplantation (CPIC nomenclature)',
    guidelineRefIt: 'CPIC® Tacrolimus Guideline (2015)',
    guidelineRefEn: 'CPIC® Tacrolimus Guideline (2015)',
    guidelineUrl: 'https://cpicpgx.org/guidelines/',
    keyDrugsIt: 'Tacrolimus (Prograf, Advagraf)',
    keyDrugsEn: 'Tacrolimus (Prograf, Advagraf)',
    options: [
      {
        id: 'PM',
        shortIt: 'Non-espressore (PM · *3/*3)',
        shortEn: 'Poor / Non-expressor (*3/*3)',
        labelIt: 'CYP3A5 Poor Metabolizer / Non-espressore (*3/*3)',
        labelEn: 'CYP3A5 Poor Metabolizer / Non-expressor (*3/*3)',
        euFrequency: '~80–85% EU',
        allelesExample: 'es. *3/*3 (standard europeo)',
        descIt:
          'Profilo più frequente in Europa: per CPIC 2015 corrisponde alla dose iniziale standard di tacrolimus con TDM.',
        descEn:
          'Most frequent European phenotype: CPIC 2015 recommends standard starting tacrolimus dose with therapeutic drug monitoring.',
        isDefault: true,
      },
      {
        id: 'IM',
        shortIt: 'Espressore intermedio (IM)',
        shortEn: 'Intermediate Expressor (IM)',
        labelIt: 'CYP3A5 Intermediate Metabolizer (*1/*3)',
        labelEn: 'CYP3A5 Intermediate Metabolizer (*1/*3)',
        euFrequency: '~13–17% EU',
        allelesExample: 'es. *1/*3',
        descIt:
          'Smaltimento più veloce del tacrolimus: rischio di livelli ematici bassi; CPIC suggerisce di valutare dose iniziale 1,5–2× (max 0,3 mg/kg/die) guidata da TDM.',
        descEn:
          'Faster tacrolimus clearance: risk of low trough levels; CPIC suggests considering 1.5–2× starting dose (max 0.3 mg/kg/day) guided by TDM.',
      },
      {
        id: 'NM',
        shortIt: 'Espressore normale (NM)',
        shortEn: 'Normal Expressor (NM)',
        labelIt: 'CYP3A5 Normal Metabolizer / Espressore (*1/*1)',
        labelEn: 'CYP3A5 Normal Metabolizer / Expressor (*1/*1)',
        euFrequency: '~1–2% EU',
        allelesExample: 'es. *1/*1',
        descIt:
          'Eliminazione rapida del tacrolimus: rischio concreto di sotto-esposizione senza adeguamento iniziale (1,5–2×) e monitoraggio plasmatico ravvicinato (CPIC).',
        descEn:
          'Rapid tacrolimus clearance: meaningful risk of subtherapeutic exposure without higher starting dose (1.5–2×) and close TDM (CPIC).',
      },
    ],
  },
];

export function officialPhenotypeLabel(
  gene: GeneticEnzymeId,
  phenotype: MetabolizerPhenotype,
  lang: Lang,
): string {
  const info = GENETIC_GENES.find((g) => g.id === gene);
  const opt = info?.options.find((o) => o.id === phenotype);
  if (opt) {
    return lang === 'en' ? opt.shortEn : opt.shortIt;
  }
  return phenotype;
}
