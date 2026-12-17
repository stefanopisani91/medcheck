import type {
  GeneticEnzymeId,
  GeneticProfile,
  MetabolizerPhenotype,
} from '../types';

export const DEFAULT_GENETIC_PROFILE: GeneticProfile = {
  CYP2D6: 'NM',
  CYP2C19: 'NM',
  CYP2C9: 'NM',
  SLCO1B1: 'NM',
  CYP3A5: 'NM',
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
}

export interface GeneticGeneInfo {
  id: GeneticEnzymeId;
  titleIt: string;
  titleEn: string;
  keyDrugsIt: string;
  keyDrugsEn: string;
  options: PhenotypeOption[];
}

export const GENETIC_GENES: GeneticGeneInfo[] = [
  {
    id: 'CYP2D6',
    titleIt: 'CYP2D6 — Il gene più variabile in psichiatria, cuore e dolore',
    titleEn: 'CYP2D6 — Most polymorphic gene in psychiatry, cardiology & pain',
    keyDrugsIt:
      'Aripiprazolo, risperidone, atomoxetina, nortriptilina, amitriptilina, vortioxetina, metoprololo, anfetamina, codeina, tramadolo, tamoxifene',
    keyDrugsEn:
      'Aripiprazole, risperidone, atomoxetine, nortriptyline, amitriptyline, vortioxetine, metoprolol, amphetamine, codeine, tramadol, tamoxifen',
    options: [
      {
        id: 'PM',
        shortIt: 'Lento (PM)',
        shortEn: 'Poor (PM)',
        labelIt: 'Metabolizzatore Lento (PM)',
        labelEn: 'Poor Metabolizer (PM)',
        euFrequency: '~5–10% EU',
        allelesExample: 'es. *4/*4, *4/*5, *3/*4',
        descIt:
          'Enzima assente o quasi nullo: i substrati si accumulano molto, mentre i profarmaci (codeina, tramadolo, tamoxifene) non si attivano.',
        descEn:
          'Absent or near-zero enzyme activity: active substrates accumulate strongly, while prodrugs (codeine, tramadol, tamoxifen) fail to activate.',
      },
      {
        id: 'IM',
        shortIt: 'Intermedio (IM)',
        shortEn: 'Intermediate (IM)',
        labelIt: 'Metabolizzatore Intermedio (IM)',
        labelEn: 'Intermediate Metabolizer (IM)',
        euFrequency: '~10–15% EU',
        allelesExample: 'es. *1/*4, *41/*41',
        descIt:
          'Attività enzimatica ridotta: esposizione moderatamente più alta ai substrati e maggiore vulnerabilità alla fenoconversione.',
        descEn:
          'Reduced enzyme capacity: moderately higher substrate exposure and higher susceptibility to phenoconversion by inhibitors.',
      },
      {
        id: 'NM',
        shortIt: 'Normale (NM)',
        shortEn: 'Normal (NM)',
        labelIt: 'Metabolizzatore Normale (NM)',
        labelEn: 'Normal Metabolizer (NM)',
        euFrequency: '~75–80% EU',
        allelesExample: 'es. *1/*1, *1/*2',
        descIt: 'Attività enzimatica attesa standard.',
        descEn: 'Standard expected enzyme activity.',
      },
      {
        id: 'UM',
        shortIt: 'Ultrarapido (UM)',
        shortEn: 'Ultrarapid (UM)',
        labelIt: 'Metabolizzatore Ultrarapido (UM)',
        labelEn: 'Ultrarapid Metabolizer (UM)',
        euFrequency: '~3–5% EU',
        allelesExample: 'es. *1/*1xN, *2/*2xN',
        descIt:
          'Copie extra del gene: smaltisce troppo in fretta i substrati (possibile scarsa risposta) e trasforma troppo velocemente codeina/tramadolo in morfina (rischio tossico!).',
        descEn:
          'Extra gene copies: clears active substrates too quickly (reduced efficacy) and converts codeine/tramadol too rapidly into active opioid (toxicity risk!).',
      },
    ],
  },
  {
    id: 'CYP2C19',
    titleIt: 'CYP2C19 — Cruciale per SSRI, clopidogrel e gastroprotettori',
    titleEn: 'CYP2C19 — Key for SSRIs, clopidogrel & PPIs',
    keyDrugsIt:
      'Escitalopram, citalopram, sertralina, amitriptilina, clomipramina, diazepam, clobazam, clopidogrel, omeprazolo, voriconazolo',
    keyDrugsEn:
      'Escitalopram, citalopram, sertraline, amitriptyline, clomipramine, diazepam, clobazam, clopidogrel, omeprazole, voriconazole',
    options: [
      {
        id: 'PM',
        shortIt: 'Lento (PM)',
        shortEn: 'Poor (PM)',
        labelIt: 'Metabolizzatore Lento (PM)',
        labelEn: 'Poor Metabolizer (PM)',
        euFrequency: '~2–3% EU',
        allelesExample: 'es. *2/*2, *2/*3',
        descIt:
          'Attività quasi assente: aumento marcato di escitalopram/citalopram/diazepam; scarsa attivazione del clopidogrel (allerta FDA/CPIC).',
        descEn:
          'Near-absent activity: marked increase in escitalopram/citalopram/diazepam exposure; poor clopidogrel activation (FDA/CPIC alert).',
      },
      {
        id: 'IM',
        shortIt: 'Intermedio (IM)',
        shortEn: 'Intermediate (IM)',
        labelIt: 'Metabolizzatore Intermedio (IM)',
        labelEn: 'Intermediate Metabolizer (IM)',
        euFrequency: '~20–25% EU',
        allelesExample: 'es. *1/*2, *2/*17',
        descIt:
          'Attività ridotta: possibile riduzione dell’efficacia antiaggregante del clopidogrel e leggero aumento dei substrati.',
        descEn:
          'Reduced activity: potentially diminished clopidogrel antiplatelet activation and mild increase in substrate levels.',
      },
      {
        id: 'NM',
        shortIt: 'Normale (NM)',
        shortEn: 'Normal (NM)',
        labelIt: 'Metabolizzatore Normale (NM)',
        labelEn: 'Normal Metabolizer (NM)',
        euFrequency: '~45–50% EU',
        allelesExample: 'es. *1/*1',
        descIt: 'Attività enzimatica attesa standard.',
        descEn: 'Standard expected enzyme activity.',
      },
      {
        id: 'RM',
        shortIt: 'Rapido (RM)',
        shortEn: 'Rapid (RM)',
        labelIt: 'Metabolizzatore Rapido (RM)',
        labelEn: 'Rapid Metabolizer (RM)',
        euFrequency: '~20–25% EU',
        allelesExample: 'es. *1/*17',
        descIt:
          'Eliminazione accelerata: possibile calo di esposizione per escitalopram, citalopram, amitriptilina e omeprazolo.',
        descEn:
          'Accelerated clearance: possible lower exposure to escitalopram, citalopram, amitriptyline, and omeprazole.',
      },
      {
        id: 'UM',
        shortIt: 'Ultrarapido (UM)',
        shortEn: 'Ultrarapid (UM)',
        labelIt: 'Metabolizzatore Ultrarapido (UM)',
        labelEn: 'Ultrarapid Metabolizer (UM)',
        euFrequency: '~3–5% EU',
        allelesExample: 'es. *17/*17',
        descIt:
          'Smaltimento molto rapido: rischio concreto di risposta insufficiente con escitalopram, citalopram, triciclici e IPP (linee guida CPIC).',
        descEn:
          'Very rapid clearance: meaningful risk of subtherapeutic response with escitalopram, citalopram, TCAs, and PPIs (CPIC guidelines).',
      },
    ],
  },
  {
    id: 'CYP2C9',
    titleIt: 'CYP2C9 — Fondamentale per anticoagulanti e antinfiammatori',
    titleEn: 'CYP2C9 — Essential for anticoagulants & NSAIDs',
    keyDrugsIt:
      'Warfarin, acenocumarolo (Sintrom), fenitoina, ibuprofene, meloxicam, piroxicam, celecoxib, glimepiride, losartan',
    keyDrugsEn:
      'Warfarin, acenocoumarol, phenytoin, ibuprofen, meloxicam, piroxicam, celecoxib, glimepiride, losartan',
    options: [
      {
        id: 'PM',
        shortIt: 'Lento (PM)',
        shortEn: 'Poor (PM)',
        labelIt: 'Metabolizzatore Lento (PM)',
        labelEn: 'Poor Metabolizer (PM)',
        euFrequency: '~1–3% EU',
        allelesExample: 'es. *2/*3, *3/*3',
        descIt:
          'Smaltimento fortemente ridotto: rischio elevato di sanguinamento con warfarin/acenocumarolo e di tossicità con fenitoina e FANS (CPIC).',
        descEn:
          'Strongly reduced clearance: high bleeding risk with warfarin/acenocoumarol and toxicity risk with phenytoin and NSAIDs (CPIC).',
      },
      {
        id: 'IM',
        shortIt: 'Intermedio (IM)',
        shortEn: 'Intermediate (IM)',
        labelIt: 'Metabolizzatore Intermedio (IM)',
        labelEn: 'Intermediate Metabolizer (IM)',
        euFrequency: '~30–35% EU',
        allelesExample: 'es. *1/*2, *1/*3',
        descIt:
          'Molto frequente in Europa: rallentamento moderato che conta soprattutto su farmaci a margine stretto (warfarin, Sintrom, fenitoina).',
        descEn:
          'Very common in Europeans: moderate slowdown that matters most for narrow therapeutic index drugs (warfarin, acenocoumarol, phenytoin).',
      },
      {
        id: 'NM',
        shortIt: 'Normale (NM)',
        shortEn: 'Normal (NM)',
        labelIt: 'Metabolizzatore Normale (NM)',
        labelEn: 'Normal Metabolizer (NM)',
        euFrequency: '~60–65% EU',
        allelesExample: 'es. *1/*1',
        descIt: 'Attività enzimatica attesa standard.',
        descEn: 'Standard expected enzyme activity.',
      },
    ],
  },
  {
    id: 'SLCO1B1',
    titleIt: 'SLCO1B1 — Trasportatore epatico delle statine (miopatia)',
    titleEn: 'SLCO1B1 — Hepatic statin uptake transporter (myopathy risk)',
    keyDrugsIt:
      'Simvastatina, atorvastatina, rosuvastatina, pravastatina, fluvastatina',
    keyDrugsEn:
      'Simvastatin, atorvastatin, rosuvastatin, pravastatin, fluvastatin',
    options: [
      {
        id: 'PM',
        shortIt: 'Funzione scarsa (PM)',
        shortEn: 'Poor Function (PM)',
        labelIt: 'Funzione scarsa SLCO1B1 (*5/*5)',
        labelEn: 'SLCO1B1 Poor Function (*5/*5)',
        euFrequency: '~2–3% EU',
        allelesExample: 'es. *5/*5, *15/*15',
        descIt:
          'Ridotto ingresso epatico delle statine: alto rischio di dolori muscolari e miopatia soprattutto con simvastatina e atorvastatina ad alte dosi (CPIC 2022).',
        descEn:
          'Impaired hepatic statin uptake: high risk of statin-associated myopathy, especially with simvastatin and higher-dose atorvastatin (CPIC 2022).',
      },
      {
        id: 'IM',
        shortIt: 'Funzione ridotta (IM)',
        shortEn: 'Decreased Function (IM)',
        labelIt: 'Funzione ridotta SLCO1B1 (*1/*5)',
        labelEn: 'SLCO1B1 Decreased Function (*1/*5)',
        euFrequency: '~22–28% EU',
        allelesExample: 'es. *1/*5, *1/*15',
        descIt:
          'Variante molto comune: CPIC 2022 raccomanda cautela su simvastatina (evitare o limitare dose) e monitoraggio muscolare sulle altre statine.',
        descEn:
          'Very common variant: CPIC 2022 advises avoiding/limiting simvastatin and monitoring muscle tolerance on other statins.',
      },
      {
        id: 'NM',
        shortIt: 'Normale (NM)',
        shortEn: 'Normal (NM)',
        labelIt: 'Funzione normale SLCO1B1',
        labelEn: 'Normal SLCO1B1 Function',
        euFrequency: '~70–75% EU',
        allelesExample: 'es. *1/*1',
        descIt: 'Trasporto epatico atteso standard.',
        descEn: 'Standard expected hepatic transport.',
      },
    ],
  },
  {
    id: 'VKORC1',
    titleIt: 'VKORC1 — Sensibilità genetica a Warfarin e Sintrom',
    titleEn: 'VKORC1 — Genetic sensitivity to Warfarin & Acenocoumarol',
    keyDrugsIt: 'Warfarin (Coumadin), acenocumarolo (Sintrom)',
    keyDrugsEn: 'Warfarin, acenocoumarol',
    options: [
      {
        id: 'PM',
        shortIt: 'Alta sensibilità (A/A)',
        shortEn: 'High Sensitivity (A/A)',
        labelIt: 'Alta sensibilità VKORC1 (-1639 A/A)',
        labelEn: 'High VKORC1 Sensitivity (-1639 A/A)',
        euFrequency: '~14–16% EU',
        allelesExample: 'rs9923231 A/A',
        descIt:
          'Richiede dosi iniziali molto più basse di warfarin o acenocumarolo: alto rischio di INR troppo alto e sanguinamento a dosi standard (CPIC).',
        descEn:
          'Requires substantially lower starting doses of warfarin or acenocoumarol; high risk of supratherapeutic INR and bleeding at standard doses (CPIC).',
      },
      {
        id: 'IM',
        shortIt: 'Sensibilità aumentata (G/A)',
        shortEn: 'Increased Sensitivity (G/A)',
        labelIt: 'Sensibilità aumentata VKORC1 (-1639 G/A)',
        labelEn: 'Increased VKORC1 Sensitivity (-1639 G/A)',
        euFrequency: '~45% EU',
        allelesExample: 'rs9923231 G/A',
        descIt:
          'Fabbisogno di dose mediamente inferiore per mantenere l’INR in range terapeutico.',
        descEn:
          'Moderately lower dose requirement to keep INR within therapeutic range.',
      },
      {
        id: 'NM',
        shortIt: 'Standard (G/G)',
        shortEn: 'Standard (G/G)',
        labelIt: 'Sensibilità standard VKORC1 (-1639 G/G)',
        labelEn: 'Standard VKORC1 Sensitivity (-1639 G/G)',
        euFrequency: '~38–40% EU',
        allelesExample: 'rs9923231 G/G',
        descIt: 'Sensibilità attesa standard agli anticoagulanti cumarinici.',
        descEn: 'Standard expected sensitivity to coumarin anticoagulants.',
      },
    ],
  },
  {
    id: 'CYP3A5',
    titleIt: 'CYP3A5 — Cruciale per Tacrolimus nei trapianti',
    titleEn: 'CYP3A5 — Key for Tacrolimus in transplant medicine',
    keyDrugsIt: 'Tacrolimus (Prograf, Advagraf)',
    keyDrugsEn: 'Tacrolimus (Prograf, Advagraf)',
    options: [
      {
        id: 'NM',
        shortIt: 'Non-espressore (*3/*3)',
        shortEn: 'Non-expressor (*3/*3)',
        labelIt: 'Non-espressore CYP3A5 (*3/*3 — standard EU)',
        labelEn: 'CYP3A5 Non-expressor (*3/*3 — EU standard)',
        euFrequency: '~80–85% EU',
        allelesExample: 'es. *3/*3',
        descIt:
          'Profilo più frequente in Europa: dose iniziale standard di tacrolimus secondo le linee guida CPIC.',
        descEn:
          'Most common European profile: standard starting dose of tacrolimus per CPIC guidelines.',
      },
      {
        id: 'RM',
        shortIt: 'Espressore intermedio (*1/*3)',
        shortEn: 'Intermediate Expressor (*1/*3)',
        labelIt: 'Espressore intermedio CYP3A5 (*1/*3)',
        labelEn: 'CYP3A5 Intermediate Expressor (*1/*3)',
        euFrequency: '~13–17% EU',
        allelesExample: 'es. *1/*3',
        descIt:
          'Smaltimento più veloce del tacrolimus: rischio di livelli sub-terapeutici; CPIC suggerisce dosi iniziali maggiori (1,5–2×) con monitoraggio ematico.',
        descEn:
          'Faster tacrolimus clearance: risk of subtherapeutic trough levels; CPIC recommends higher starting dose (1.5–2×) with TDM.',
      },
      {
        id: 'UM',
        shortIt: 'Espressore alto (*1/*1)',
        shortEn: 'Normal/High Expressor (*1/*1)',
        labelIt: 'Espressore CYP3A5 (*1/*1)',
        labelEn: 'CYP3A5 Normal Expressor (*1/*1)',
        euFrequency: '~1–2% EU',
        allelesExample: 'es. *1/*1',
        descIt:
          'Eliminazione molto rapida del tacrolimus: alto rischio di sotto-esposizione senza adeguamento della dose e dosaggi plasmatici ravvicinati (CPIC).',
        descEn:
          'Rapid tacrolimus clearance: high risk of subtherapeutic exposure without dose increase and close trough monitoring (CPIC).',
      },
    ],
  },
];
