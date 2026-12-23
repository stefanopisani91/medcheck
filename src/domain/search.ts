import { categoryLabel } from '../data/enzymes';
import type { Drug, DrugCategory, Lang } from '../types';

export function normalizeSearchText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/['’\-/_.,()+]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function compactText(value: string): string {
  return normalizeSearchText(value).replace(/\s+/g, '');
}

/**
 * Sinonimi di uso comune (italiano e inglese) per aiutare pazienti e clinici
 * a trovare subito farmaci, integratori o categorie cercando per sintomo o nome comune.
 */
const SYNONYM_MAP: Array<{
  triggers: string[];
  categories?: DrugCategory[];
  drugIds?: string[];
}> = [
  {
    triggers: ['sonno', 'insonnia', 'dormire', 'sonnifero', 'sleep', 'insomnia'],
    categories: ['benzodiazepine'],
    drugIds: ['melatonina', 'valeriana', 'trazodone', 'mirtazapina', 'privazione-sonno'],
  },
  {
    triggers: ['ansia', 'panico', 'tranquillante', 'calmante', 'anxiety'],
    categories: ['benzodiazepine', 'antidepressivi'],
    drugIds: ['pregabalin', 'ashwagandha', 'l-teanina', 'valeriana', 'kava'],
  },
  {
    triggers: ['depressione', 'umore', 'depression', 'mood'],
    categories: ['antidepressivi'],
    drugIds: ['litio', '5-htp', 'iperico', 'sam-e'],
  },
  {
    triggers: ['pressione', 'ipertensione', 'antipertensivo', 'blood pressure', 'hypertension'],
    categories: ['cuore'],
  },
  {
    triggers: ['anticoagulante', 'fluidificante', 'sangue', 'trombosi', 'blood thinner', 'coumadin'],
    drugIds: ['warfarin', 'acenocumarolo', 'apixaban', 'rivaroxaban', 'dabigatran', 'edoxaban', 'enoxaparina', 'aspirina', 'clopidogrel'],
  },
  {
    triggers: ['colesterolo', 'statina', 'statine', 'cholesterol', 'statin'],
    drugIds: ['atorvastatina', 'simvastatina', 'rosuvastatina', 'pravastatina', 'fluvastatina', 'ezetimibe', 'riso-rosso', 'omega-3', 'berberina'],
  },
  {
    triggers: ['tiroide', 'ipotiroidismo', 'ipertiroidismo', 'thyroid', 't4', 't3'],
    drugIds: ['levotiroxina', 'liotironina', 'metimazolo', 'ashwagandha'],
  },
  {
    triggers: ['stomaco', 'reflusso', 'acidita', 'gastrite', 'gastroprotettore', 'ipp', 'ppi', 'stomach', 'reflux'],
    categories: ['stomaco'],
  },
  {
    triggers: ['dolore', 'mal di testa', 'emicrania', 'febbre', 'infiammazione', 'antinfiammatorio', 'fans', 'nsaid', 'pain', 'headache', 'fever'],
    categories: ['dolore'],
    drugIds: ['paracetamolo', 'ibuprofene', 'diclofenac', 'naproxene', 'ketoprofene', 'aspirina', 'sumatriptan', 'eletriptan'],
  },
  {
    triggers: ['diabete', 'glicemia', 'zucchero', 'dimagrire', 'dimagrante', 'peso', 'glp1', 'glp 1', 'weight loss', 'diabetes'],
    categories: ['endocrino'],
    drugIds: ['semaglutide', 'tirzepatide', 'liraglutide', 'dulaglutide', 'retatrutide', 'insulina', 'metformina', 'berberina'],
  },
  {
    triggers: ['pillola', 'anticoncezionale', 'contraccettivo', 'birth control', 'contraceptive'],
    drugIds: ['etinilestradiolo', 'estradiolo-tos', 'progesterone'],
  },
  {
    triggers: ['cortisone', 'cortisonico', 'steroidi antinfiammatori', 'corticosteroid'],
    drugIds: ['prednisone', 'desametasone', 'betametasone', 'idrocortisone'],
  },
  {
    triggers: ['trt', 'palestra', 'doping', 'anabolizzante', 'anabolizzanti', 'steroidi', 'peptidi', 'gym', 'steroids', 'peptides'],
    categories: ['ormoni_peptidi'],
  },
  {
    triggers: ['integratore', 'integratori', 'nootropi', 'nootropo', 'erbe', 'fitoterapico', 'droghe', 'sostanze', 'supplements', 'nootropics'],
    categories: ['sostanze_nootropi', 'quotidiano'],
  },
  {
    triggers: ['caffe', 'espresso', 'cappuccino', 'coffee', 'redbull'],
    drugIds: ['caffeina', 'energy-drink'],
  },
  {
    triggers: ['alcol', 'alcool', 'vino', 'birra', 'spritz', 'superalcolici', 'alcohol', 'wine', 'beer'],
    drugIds: ['alcol-acuto', 'alcol-cronico'],
  },
  {
    triggers: ['sigaretta', 'sigarette', 'tabacco', 'svapo', 'smoking', 'cigarette', 'vape'],
    drugIds: ['fumo', 'stop-fumo', 'nicotina-non-combusta'],
  },
  {
    triggers: ['antibiotico', 'antibiotici', 'infezione', 'antibiotic'],
    categories: ['antibiotici'],
  },
  {
    triggers: ['asma', 'allergia', 'allergie', 'antistaminico', 'raffreddore', 'allergy', 'asthma'],
    categories: ['pneumo'],
  },
];

/**
 * Distanza di Levenshtein limitata a maxDist (esce subito se superata: velocissima).
 */
function boundedLevenshtein(a: string, b: string, maxDist: number): number {
  if (Math.abs(a.length - b.length) > maxDist) return maxDist + 1;
  if (a === b) return 0;

  let prev = new Array<number>(b.length + 1);
  let curr = new Array<number>(b.length + 1);
  for (let j = 0; j <= b.length; j++) prev[j] = j;

  for (let i = 1; i <= a.length; i++) {
    curr[0] = i;
    let rowMin = curr[0];
    const ca = a.charCodeAt(i - 1);
    for (let j = 1; j <= b.length; j++) {
      const cost = ca === b.charCodeAt(j - 1) ? 0 : 1;
      const val = Math.min(
        prev[j] + 1,
        curr[j - 1] + 1,
        prev[j - 1] + cost,
      );
      curr[j] = val;
      if (val < rowMin) rowMin = val;
    }
    if (rowMin > maxDist) return maxDist + 1;
    [prev, curr] = [curr, prev];
  }
  return prev[b.length];
}

function getFuzzyTargets(drug: Drug, lang: Lang): string[] {
  const raw = [
    drug.name,
    drug.enName ?? '',
    ...drug.brands,
    categoryLabel(drug.category, lang),
    ...drug.roles.map((r) => r.enzyme),
  ];
  const tokens: string[] = [];
  for (const r of raw) {
    const norm = normalizeSearchText(r);
    if (!norm) continue;
    tokens.push(norm);
    for (const word of norm.split(' ')) {
      if (word.length >= 3) tokens.push(word);
    }
  }
  return tokens;
}

/**
 * Ricerca intelligente su tutto il catalogo:
 * - insensibile ad accenti, maiuscole e trattini (es. "caffe", "5htp", "ti tre")
 * - riconosce sinonimi d'uso comune (es. "tiroide", "sonno", "pillola", "colesterolo")
 * - tollera piccoli errori di battitura (es. "escitalopran", "ozempik", "ashwaganda")
 * - ordina i risultati per pertinenza (prefisso > sottostringa > sinonimo > refuso)
 */
export function searchDrugs(
  drugs: Drug[],
  query: string,
  category: 'all' | DrugCategory,
  lang: Lang,
): Drug[] {
  const pool =
    category === 'all' ? drugs : drugs.filter((d) => d.category === category);

  const qNorm = normalizeSearchText(query);
  if (!qNorm) return pool;
  const qCompact = compactText(query);

  // Raccoglie eventuali categorie o ID suggeriti dai sinonimi
  const synCategories = new Set<DrugCategory>();
  const synDrugIds = new Set<string>();
  for (const entry of SYNONYM_MAP) {
    if (
      entry.triggers.some((t) => {
        const tn = normalizeSearchText(t);
        return (
          qNorm === tn ||
          (qNorm.length >= 4 && tn.startsWith(qNorm)) ||
          (tn.length >= 4 && qNorm.includes(tn))
        );
      })
    ) {
      entry.categories?.forEach((c) => synCategories.add(c));
      entry.drugIds?.forEach((id) => synDrugIds.add(id));
    }
  }

  const maxFuzzy = qCompact.length >= 7 ? 2 : qCompact.length >= 4 ? 1 : 0;
  const scored: Array<{ drug: Drug; score: number }> = [];

  for (const drug of pool) {
    const nameNorm = normalizeSearchText(drug.name);
    const enNorm = normalizeSearchText(drug.enName ?? '');
    const brandsNorm = drug.brands.map((b) => normalizeSearchText(b));
    const catNorm = normalizeSearchText(categoryLabel(drug.category, lang));
    const enzymesNorm = drug.roles.map((r) => normalizeSearchText(r.enzyme));

    // 1. Corrispondenza esatta o prefisso su nome / marca
    if (
      nameNorm.startsWith(qNorm) ||
      enNorm.startsWith(qNorm) ||
      compactText(drug.name).startsWith(qCompact) ||
      brandsNorm.some((b) => b.startsWith(qNorm) || compactText(b).startsWith(qCompact))
    ) {
      scored.push({ drug, score: 100 });
      continue;
    }

    // 2. Sottostringa su nome, marca, enzima o categoria
    if (
      nameNorm.includes(qNorm) ||
      enNorm.includes(qNorm) ||
      compactText(drug.name).includes(qCompact) ||
      brandsNorm.some((b) => b.includes(qNorm) || compactText(b).includes(qCompact)) ||
      enzymesNorm.some((e) => e.includes(qNorm) || compactText(e).includes(qCompact)) ||
      catNorm.includes(qNorm)
    ) {
      scored.push({ drug, score: 75 });
      continue;
    }

    // 3. Sinonimo clinico o d'uso comune
    if (synDrugIds.has(drug.id)) {
      scored.push({ drug, score: 60 });
      continue;
    }
    if (synCategories.has(drug.category)) {
      scored.push({ drug, score: 50 });
      continue;
    }

    // 4. Tolleranza piccoli errori di battitura (Levenshtein limitato)
    if (maxFuzzy > 0) {
      const targets = getFuzzyTargets(drug, lang);
      let bestDist = maxFuzzy + 1;
      for (const tok of targets) {
        const tokCompact = tok.replace(/\s+/g, '');
        if (tokCompact.length < 4) continue;
        // Confronta sia l'intero token sia il prefisso lungo quanto la query
        const dFull = boundedLevenshtein(qCompact, tokCompact, maxFuzzy);
        if (dFull < bestDist) bestDist = dFull;
        if (tokCompact.length > qCompact.length + 1 && qCompact.length >= 5) {
          const dPref = boundedLevenshtein(
            qCompact,
            tokCompact.slice(0, qCompact.length),
            1,
          );
          if (dPref < bestDist) bestDist = dPref;
        }
        if (bestDist === 1) break;
      }
      if (bestDist <= maxFuzzy) {
        scored.push({ drug, score: bestDist === 1 ? 35 : 20 });
      }
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.map((s) => s.drug);
}
