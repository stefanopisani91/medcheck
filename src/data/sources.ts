import type { SourceRef } from '../types';

export const SOURCES_LAST_REVIEWED = {
  it: 'Dicembre 2026',
  en: 'December 2026',
  iso: '2026-12',
} as const;

export const OFFICIAL_SOURCES = {
  FDA_CYP: {
    label: 'FDA Table of CYP Substrates, Inhibitors & Inducers',
    url: 'https://www.fda.gov/drugs/drug-interactions-labeling/drug-development-and-drug-interactions-table-substrates-inhibitors-and-inducers',
    year: '2024',
  },
  FDA_PGX: {
    label: 'FDA Table of Pharmacogenetic Associations',
    url: 'https://www.fda.gov/medical-devices/precision-medicine/table-pharmacogenetic-associations',
    year: '2024',
  },
  FLOCKHART: {
    label: 'IU Flockhart Table™ (CYP450)',
    url: 'https://drug-interactions.medicine.iu.edu/MainTable.aspx',
    year: '2024',
  },
  CPIC_PORTAL: {
    label: 'CPIC® Guidelines Portal',
    url: 'https://cpicpgx.org/guidelines/',
    year: '2024',
  },
  CPIC_TABLE: {
    label: 'CPIC® Gene–Drug Pairs Table',
    url: 'https://cpicpgx.org/genes-drugs/',
    year: '2024',
  },
  CPIC_SSRI_2023: {
    label: 'CPIC® Guideline: SSRIs & SNRIs',
    url: 'https://cpicpgx.org/guidelines/',
    year: '2023',
  },
  CPIC_TCA_2016: {
    label: 'CPIC® Guideline: Tricyclic Antidepressants',
    url: 'https://cpicpgx.org/guidelines/',
    year: '2016',
  },
  CPIC_OPIOIDS_2021: {
    label: 'CPIC® Guideline: Opioids (CYP2D6)',
    url: 'https://cpicpgx.org/guidelines/',
    year: '2021',
  },
  CPIC_CLOPIDOGREL_2022: {
    label: 'CPIC® Guideline: Clopidogrel (CYP2C19)',
    url: 'https://cpicpgx.org/guidelines/',
    year: '2022',
  },
  CPIC_STATINS_2022: {
    label: 'CPIC® Guideline: Statins (SLCO1B1)',
    url: 'https://cpicpgx.org/guidelines/',
    year: '2022',
  },
  CPIC_WARFARIN_2017: {
    label: 'CPIC® Guideline: Warfarin (CYP2C9 & VKORC1)',
    url: 'https://cpicpgx.org/guidelines/',
    year: '2017',
  },
  CPIC_TACROLIMUS_2015: {
    label: 'CPIC® Guideline: Tacrolimus (CYP3A5)',
    url: 'https://cpicpgx.org/guidelines/',
    year: '2015',
  },
  CPIC_PPI_2020: {
    label: 'CPIC® Guideline: Proton Pump Inhibitors',
    url: 'https://cpicpgx.org/guidelines/',
    year: '2020',
  },
  CPIC_NSAID_2020: {
    label: 'CPIC® Guideline: NSAIDs (CYP2C9)',
    url: 'https://cpicpgx.org/guidelines/',
    year: '2020',
  },
  CPIC_PHENYTOIN_2020: {
    label: 'CPIC® Guideline: Phenytoin (CYP2C9)',
    url: 'https://cpicpgx.org/guidelines/',
    year: '2020',
  },
  CPIC_TAMOXIFEN_2018: {
    label: 'CPIC® Guideline: Tamoxifen (CYP2D6)',
    url: 'https://cpicpgx.org/guidelines/',
    year: '2018',
  },
  CPIC_ATOMOXETINE_2019: {
    label: 'CPIC® Guideline: Atomoxetine (CYP2D6)',
    url: 'https://cpicpgx.org/guidelines/',
    year: '2019',
  },
  CPIC_ONDANSETRON_2017: {
    label: 'CPIC® Guideline: Ondansetron (CYP2D6)',
    url: 'https://cpicpgx.org/guidelines/',
    year: '2017',
  },
  CPIC_VORICONAZOLE_2016: {
    label: 'CPIC® Guideline: Voriconazole (CYP2C19)',
    url: 'https://cpicpgx.org/guidelines/',
    year: '2016',
  },
  PHARMGKB: {
    label: 'PharmGKB / ClinPGx',
    url: 'https://www.pharmgkb.org/',
    year: '2024',
  },
  CREDIBLEMEDS: {
    label: 'CredibleMeds® QTdrugs',
    url: 'https://crediblemeds.org/',
    year: '2024',
  },
  BEERS_2023: {
    label: 'AGS Beers Criteria®',
    url: 'https://pubmed.ncbi.nlm.nih.gov/37139824/',
    year: '2023',
  },
  STOPP_V3: {
    label: 'STOPP/START Criteria v3',
    url: 'https://pubmed.ncbi.nlm.nih.gov/37256475/',
    year: '2023',
  },
  ACB_SCALE: {
    label: 'ACB Anticholinergic Scale',
    url: 'https://www.acbcalc.com/',
    year: '2024',
  },
  AIFA_RCP: {
    label: 'AIFA Banca Dati Farmaci (RCP)',
    url: 'https://medicinali.aifa.gov.it/',
  },
  EMA_SMPC: {
    label: 'EMA Medicines / SmPC',
    url: 'https://www.ema.europa.eu/en/medicines',
  },
  LIVERPOOL_COVID: {
    label: 'Univ. Liverpool COVID-19 Interactions',
    url: 'https://www.covid19-druginteractions.org/',
    year: '2024',
  },
  ENDOCRINE_SOCIETY: {
    label: 'Endocrine Society Clinical Guidelines',
    url: 'https://www.endocrine.org/clinical-practice-guidelines',
    year: '2024',
  },
  WADA_PROHIBITED: {
    label: 'WADA Prohibited List',
    url: 'https://www.wada-ama.org/en/prohibited-list',
    year: '2025',
  },
  NCCIH: {
    label: 'NIH NCCIH · Herbs & Supplements',
    url: 'https://www.nccih.nih.gov/health/herbsataglance',
    year: '2024',
  },
  LIVERTOX: {
    label: 'NIH LiverTox® (Drug & Herbal Liver Injury)',
    url: 'https://www.ncbi.nlm.nih.gov/books/NBK547852/',
    year: '2024',
  },
  EUDA: {
    label: 'EUDA · European Union Drugs Agency',
    url: 'https://www.euda.europa.eu/',
    year: '2025',
  },
  NIDA: {
    label: 'NIH NIDA · Substance Clinical Guidance',
    url: 'https://nida.nih.gov/',
    year: '2024',
  },
  TEDI_DRUG_CHECKING: {
    label: 'TEDI · Trans-European Drug Information (Drug Checking)',
    url: 'https://www.tedinetwork.org/',
    year: '2025',
  },
} satisfies Record<string, SourceRef>;

export const CORE_SOURCE_DIRECTORY: SourceRef[] = [
  OFFICIAL_SOURCES.FDA_CYP,
  OFFICIAL_SOURCES.FLOCKHART,
  OFFICIAL_SOURCES.CPIC_PORTAL,
  OFFICIAL_SOURCES.CPIC_TABLE,
  OFFICIAL_SOURCES.FDA_PGX,
  OFFICIAL_SOURCES.PHARMGKB,
  OFFICIAL_SOURCES.CREDIBLEMEDS,
  OFFICIAL_SOURCES.BEERS_2023,
  OFFICIAL_SOURCES.STOPP_V3,
  OFFICIAL_SOURCES.ENDOCRINE_SOCIETY,
  OFFICIAL_SOURCES.WADA_PROHIBITED,
  OFFICIAL_SOURCES.NCCIH,
  OFFICIAL_SOURCES.LIVERTOX,
  OFFICIAL_SOURCES.EUDA,
  OFFICIAL_SOURCES.AIFA_RCP,
  OFFICIAL_SOURCES.EMA_SMPC,
];

/**
 * Converte una stringa di fonti in link cliccabili verificati e deduplicati.
 */
export function resolveSourceRefs(sourceText: string): SourceRef[] {
  const lower = sourceText.toLowerCase();
  const refs: SourceRef[] = [];
  const seen = new Set<string>();

  const add = (ref: SourceRef) => {
    if (seen.has(ref.label)) return;
    seen.add(ref.label);
    refs.push(ref);
  };

  if (lower.includes('crediblemeds')) add(OFFICIAL_SOURCES.CREDIBLEMEDS);
  if (lower.includes('beers')) add(OFFICIAL_SOURCES.BEERS_2023);
  if (lower.includes('stopp')) add(OFFICIAL_SOURCES.STOPP_V3);
  if (lower.includes('acb')) add(OFFICIAL_SOURCES.ACB_SCALE);
  if (lower.includes('flockhart')) add(OFFICIAL_SOURCES.FLOCKHART);
  if (lower.includes('paxlovid') || lower.includes('nih covid')) {
    add(OFFICIAL_SOURCES.LIVERPOOL_COVID);
  }
  if (lower.includes('cpic')) add(OFFICIAL_SOURCES.CPIC_PORTAL);
  if (lower.includes('pharmgkb')) add(OFFICIAL_SOURCES.PHARMGKB);
  if (lower.includes('fda pgx')) add(OFFICIAL_SOURCES.FDA_PGX);
  else if (lower.includes('fda')) add(OFFICIAL_SOURCES.FDA_CYP);
  if (lower.includes('endocrine society')) add(OFFICIAL_SOURCES.ENDOCRINE_SOCIETY);
  if (lower.includes('wada')) add(OFFICIAL_SOURCES.WADA_PROHIBITED);
  if (lower.includes('livertox')) add(OFFICIAL_SOURCES.LIVERTOX);
  if (lower.includes('nccih') || lower.includes('ods')) add(OFFICIAL_SOURCES.NCCIH);
  if (lower.includes('euda') || lower.includes('emcdda')) add(OFFICIAL_SOURCES.EUDA);
  if (lower.includes('tedi') || lower.includes('drug checking')) {
    add(OFFICIAL_SOURCES.TEDI_DRUG_CHECKING);
  }
  if (lower.includes('nida')) add(OFFICIAL_SOURCES.NIDA);
  if (lower.includes('ema')) add(OFFICIAL_SOURCES.EMA_SMPC);
  if (lower.includes('aifa')) add(OFFICIAL_SOURCES.AIFA_RCP);

  if (refs.length === 0) {
    add(OFFICIAL_SOURCES.FDA_CYP);
    add(OFFICIAL_SOURCES.EMA_SMPC);
  }

  return refs.slice(0, 3);
}
