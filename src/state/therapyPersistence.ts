import { findDrug } from '../data/drugs';
import { DEFAULT_GENETIC_PROFILE } from '../data/pharmacogenomics';
import type {
  DoseTier,
  GeneticEnzymeId,
  GeneticProfile,
  Lang,
  MetabolizerPhenotype,
  ViewMode,
} from '../types';

export interface PersistedTherapyState {
  selectedIds: string[];
  doses: Record<string, DoseTier>;
  genetics: GeneticProfile;
  lang: Lang;
  viewMode: ViewMode;
}

const STORAGE_KEY = 'medcheck_therapy_v1';

const VALID_DOSES = new Set<DoseTier>(['low', 'standard', 'high']);
const VALID_PHENOTYPES = new Set<MetabolizerPhenotype>([
  'PM',
  'IM',
  'NM',
  'RM',
  'UM',
]);
const GENETIC_KEYS = Object.keys(
  DEFAULT_GENETIC_PROFILE,
) as GeneticEnzymeId[];

function sanitizeState(raw: Partial<PersistedTherapyState>): PersistedTherapyState {
  const seen = new Set<string>();
  const selectedIds: string[] = [];

  for (const id of raw.selectedIds ?? []) {
    if (typeof id !== 'string' || seen.has(id)) continue;
    if (!findDrug(id)) continue;
    seen.add(id);
    selectedIds.push(id);
  }

  const doses: Record<string, DoseTier> = {};
  if (raw.doses && typeof raw.doses === 'object') {
    for (const id of selectedIds) {
      const tier = raw.doses[id];
      if (tier && VALID_DOSES.has(tier) && tier !== 'standard') {
        doses[id] = tier;
      }
    }
  }

  const genetics: GeneticProfile = { ...DEFAULT_GENETIC_PROFILE };
  if (raw.genetics && typeof raw.genetics === 'object') {
    for (const gene of GENETIC_KEYS) {
      const p = raw.genetics[gene];
      if (p && VALID_PHENOTYPES.has(p)) {
        genetics[gene] = p;
      }
    }
  }

  const lang: Lang = raw.lang === 'en' ? 'en' : 'it';
  const viewMode: ViewMode = raw.viewMode === 'patient' ? 'patient' : 'pro';

  return { selectedIds, doses, genetics, lang, viewMode };
}

/**
 * Codifica lo stato della terapia nel solo frammento URL (#...)
 * così i farmaci selezionati NON transitano mai nei log del server HTTP.
 */
export function encodeTherapyHash(state: PersistedTherapyState): string {
  const clean = sanitizeState(state);
  if (clean.selectedIds.length === 0) return '';

  const params = new URLSearchParams();
  const drugTokens = clean.selectedIds.map((id) => {
    const tier = clean.doses[id];
    if (tier === 'low') return `${id}:l`;
    if (tier === 'high') return `${id}:h`;
    return id;
  });
  params.set('d', drugTokens.join(','));

  const nonDefaultGenes = GENETIC_KEYS.filter(
    (g) => clean.genetics[g] !== DEFAULT_GENETIC_PROFILE[g],
  ).map((g) => `${g}:${clean.genetics[g]}`);
  if (nonDefaultGenes.length > 0) {
    params.set('g', nonDefaultGenes.join(','));
  }

  if (clean.viewMode === 'patient') params.set('v', 'p');
  if (clean.lang === 'en') params.set('l', 'en');

  return `#${params.toString()}`;
}

export function decodeTherapyHash(hash: string): PersistedTherapyState | null {
  const trimmed = hash.replace(/^#/, '').trim();
  if (!trimmed) return null;

  const params = new URLSearchParams(trimmed);
  const rawDrugs = params.get('d');
  if (!rawDrugs) return null;

  const selectedIds: string[] = [];
  const doses: Record<string, DoseTier> = {};

  for (const token of rawDrugs.split(',')) {
    const part = token.trim();
    if (!part) continue;
    const [id, doseCode] = part.split(':');
    if (!id || !findDrug(id)) continue;
    selectedIds.push(id);
    if (doseCode === 'l' || doseCode === 'low') doses[id] = 'low';
    else if (doseCode === 'h' || doseCode === 'high') doses[id] = 'high';
  }

  if (selectedIds.length === 0) return null;

  const genetics: GeneticProfile = { ...DEFAULT_GENETIC_PROFILE };
  const rawGenes = params.get('g');
  if (rawGenes) {
    for (const token of rawGenes.split(',')) {
      const [gene, pheno] = token.split(':');
      if (
        GENETIC_KEYS.includes(gene as GeneticEnzymeId) &&
        VALID_PHENOTYPES.has(pheno as MetabolizerPhenotype)
      ) {
        genetics[gene as GeneticEnzymeId] = pheno as MetabolizerPhenotype;
      }
    }
  }

  const v = params.get('v');
  const viewMode: ViewMode = v === 'p' || v === 'patient' ? 'patient' : 'pro';
  const lang: Lang = params.get('l') === 'en' ? 'en' : 'it';

  return sanitizeState({ selectedIds, doses, genetics, lang, viewMode });
}

export function loadInitialTherapyState(): PersistedTherapyState {
  const empty: PersistedTherapyState = {
    selectedIds: [],
    doses: {},
    genetics: { ...DEFAULT_GENETIC_PROFILE },
    lang: 'it',
    viewMode: 'pro',
  };

  if (typeof window === 'undefined') return empty;

  const fromHash = decodeTherapyHash(window.location.hash);
  if (fromHash) return fromHash;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return empty;
    const parsed = JSON.parse(raw) as Partial<PersistedTherapyState>;
    return sanitizeState(parsed);
  } catch {
    return empty;
  }
}

export function saveTherapyState(state: PersistedTherapyState): void {
  if (typeof window === 'undefined') return;
  const clean = sanitizeState(state);
  try {
    if (
      clean.selectedIds.length === 0 &&
      clean.lang === 'it' &&
      clean.viewMode === 'pro'
    ) {
      window.localStorage.removeItem(STORAGE_KEY);
    } else {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
    }
  } catch {
    // Ignora errori storage (es. navigazione privata restrittiva)
  }
}

export function buildShareableTherapyUrl(state: PersistedTherapyState): string {
  if (typeof window === 'undefined') return '';
  const base = `${window.location.origin}${window.location.pathname}`;
  const hash = encodeTherapyHash(state);
  return hash ? `${base}${hash}` : base;
}
