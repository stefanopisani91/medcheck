export type Lang = 'it' | 'en';

export type EnzymeId =
  | 'CYP3A4'
  | 'CYP2D6'
  | 'CYP2C19'
  | 'CYP2C9'
  | 'CYP1A2'
  | 'CYP2B6'
  | 'CYP2C8'
  | 'CYP2E1'
  | 'P-gp';

export type GeneticEnzymeId =
  | 'CYP2D6'
  | 'CYP2C19'
  | 'CYP2C9'
  | 'SLCO1B1'
  | 'CYP3A5'
  | 'VKORC1';
export type MetabolizerPhenotype = 'PM' | 'IM' | 'NM' | 'RM' | 'UM';

export type GeneticProfile = Record<GeneticEnzymeId, MetabolizerPhenotype>;

export type PathwayId =
  | EnzymeId
  | 'Renale / pH'
  | 'Epatico'
  | 'OATP1B1 / BCRP'
  | 'OATP1A2'
  | 'OCT2 / MATE1'
  | 'Xantina ossidasi';

export type ViewMode = 'pro' | 'patient';

export type DrugCategory =
  | 'antidepressivi'
  | 'benzodiazepine'
  | 'psichiatria'
  | 'neurologia'
  | 'cuore'
  | 'stomaco'
  | 'antibiotici'
  | 'endocrino'
  | 'ormoni_peptidi'
  | 'pneumo'
  | 'dolore'
  | 'immuno'
  | 'sostanze_nootropi'
  | 'quotidiano';

export type ModulatorStrength = 'strong' | 'moderate' | 'weak';
export type SubstrateWeight = 'primary' | 'secondary';
export type EnzymeRoleKind = 'substrate' | 'inhibitor' | 'inducer';
export type DoseTier = 'low' | 'standard' | 'high';

export interface DoseHints {
  low: string;
  standard: string;
  high: string;
  causalNote: string;
}

export interface EnzymeRole {
  enzyme: EnzymeId;
  role: EnzymeRoleKind;
  strength?: ModulatorStrength;
  highDoseStrength?: ModulatorStrength;
  lowDoseStrength?: ModulatorStrength;
  weight?: SubstrateWeight;
  prodrugActivation?: boolean;
  note?: string;
}

export interface Drug {
  id: string;
  name: string;
  enName?: string;
  brands: string[];
  category: DrugCategory;
  isProdrug?: boolean;
  narrowTherapeuticIndex?: boolean;
  summary: string;
  doseHints?: DoseHints;
  roles: EnzymeRole[];
  source: string;
}

export interface EnzymeInfo {
  id: EnzymeId;
  name: string;
  enName: string;
  kind: 'citocromo' | 'trasportatore';
  shareLabel: string;
  enShareLabel: string;
  location: string;
  enLocation: string;
  description: string;
  enDescription: string;
  clinicalNote: string;
  enClinicalNote: string;
}

export type InteractionDirection =
  | 'increase'
  | 'decrease'
  | 'prodrug-reduced'
  | 'prodrug-increased';

export type AttentionLevel = 'high' | 'moderate' | 'low';

export type ClinicalRelevance =
  | 'contraindicated'
  | 'major'
  | 'moderate'
  | 'minor';

export type EvidenceTier = 'cpic-guideline' | 'fda-pgx' | 'pk-extrapolated';

export interface SourceRef {
  label: string;
  url: string;
  year?: string;
}

export interface PairInteraction {
  id: string;
  enzyme: PathwayId;
  modulator: Drug;
  substrate: Drug;
  modulatorDose: DoseTier;
  substrateDose: DoseTier;
  modulatorRole: 'inhibitor' | 'inducer';
  strength: ModulatorStrength;
  substrateWeight: SubstrateWeight;
  prodrugActivation: boolean;
  direction: InteractionDirection;
  level: AttentionLevel;
  clinicalRelevance: ClinicalRelevance;
  headline: string;
  shortEffect: string;
  managementStrategy: string;
  plainExplanation: string;
  doseCausalNote: string;
  mechanism: string;
  source: string;
  sourceRefs: SourceRef[];
}

export interface GeneticAlert {
  id: string;
  enzyme: GeneticEnzymeId;
  drug: Drug;
  genotypePhenotype: MetabolizerPhenotype;
  effectivePhenotype: MetabolizerPhenotype;
  phenotypeLabel: string;
  phenoconverted: boolean;
  evidenceTier: EvidenceTier;
  direction: InteractionDirection;
  level: AttentionLevel;
  headline: string;
  shortEffect: string;
  managementStrategy: string;
  plainExplanation: string;
  source: string;
  sourceRefs: SourceRef[];
}

export interface PhenoconversionNotice {
  enzyme: GeneticEnzymeId;
  genotype: MetabolizerPhenotype;
  effective: MetabolizerPhenotype;
  causedBy: Drug[];
  explanation: string;
}

export type PdAlertKind =
  | 'duplication'
  | 'bradycardia'
  | 'serotonin'
  | 'qt'
  | 'cns-sedation'
  | 'stimulant-overload'
  | 'sleep-wake-conflict'
  | 'sleep-architecture'
  | 'triple-whammy'
  | 'bleeding'
  | 'anticholinergic'
  | 'hyperkalemia'
  | 'hyponatremia'
  | 'hypoglycemia'
  | 'hypotension'
  | 'dopamine'
  | 'seizure'
  | 'stomach-ph'
  | 'food-absorption'
  | 'gastric-emptying'
  | 'hepatotoxicity'
  | 'hormone-cv-thrombosis'
  | 'unapproved-peptide'
  | 'substance-toxicology';

export interface PharmacodynamicAlert {
  id: string;
  kind: PdAlertKind;
  level: AttentionLevel;
  clinicalRelevance: ClinicalRelevance;
  drugs: Drug[];
  title: string;
  mechanismShort: string;
  shortEffect: string;
  explanation: string;
  whatToWatch: string;
  source: string;
  sourceRefs: SourceRef[];
}

export type CompoundStatus =
  | 'stable'
  | 'increase-strong'
  | 'increase-moderate'
  | 'increase-mild'
  | 'decrease-strong'
  | 'decrease-moderate'
  | 'decrease-mild'
  | 'conflict'
  | 'prodrug-impaired';

export interface DrugExposureSummary {
  drug: Drug;
  doseTier: DoseTier;
  status: CompoundStatus;
  statusLabel: string;
  netScore: number;
  hasConflict: boolean;
  dualPathwayHit: boolean;
  affectingInteractions: PairInteraction[];
  geneticAlerts: GeneticAlert[];
  plainSummary: string;
  doseSummaryNote: string;
  enzymesImpacted: Array<PathwayId | GeneticEnzymeId>;
}

export interface EnzymeMapEntry {
  info: EnzymeInfo;
  substrates: Array<{ drug: Drug; weight: SubstrateWeight; prodrugActivation: boolean }>;
  inhibitors: Array<{ drug: Drug; strength: ModulatorStrength }>;
  inducers: Array<{ drug: Drug; strength: ModulatorStrength }>;
  interactions: PairInteraction[];
  state: 'idle' | 'substrates-only' | 'inhibited' | 'induced' | 'conflict';
}

export interface TherapyAnalysis {
  drugs: Drug[];
  doses: Record<string, DoseTier>;
  genetics: GeneticProfile;
  interactions: PairInteraction[];
  geneticAlerts: GeneticAlert[];
  phenoconversions: PhenoconversionNotice[];
  pdAlerts: PharmacodynamicAlert[];
  drugSummaries: DrugExposureSummary[];
  enzymeMap: EnzymeMapEntry[];
  counts: {
    high: number;
    moderate: number;
    low: number;
    multiPathwayAlerts: number;
    conflicts: number;
    geneticAlerts: number;
    pdHigh: number;
    pdTotal: number;
  };
}
