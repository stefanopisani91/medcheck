import { ENZYMES } from '../data/enzymes';
import {
  DEFAULT_GENETIC_PROFILE,
  officialPhenotypeLabel,
} from '../data/pharmacogenomics';
import { OFFICIAL_SOURCES, resolveSourceRefs } from '../data/sources';
import type {
  AttentionLevel,
  ClinicalRelevance,
  CompoundStatus,
  DoseTier,
  Drug,
  DrugExposureSummary,
  EnzymeId,
  EnzymeMapEntry,
  EnzymeRole,
  EvidenceTier,
  GeneticAlert,
  GeneticEnzymeId,
  GeneticProfile,
  InteractionDirection,
  Lang,
  MetabolizerPhenotype,
  ModulatorStrength,
  PairInteraction,
  PathwayId,
  PhenoconversionNotice,
  SourceRef,
  SubstrateWeight,
  TherapyAnalysis,
} from '../types';
import { analyzePharmacodynamics } from './pharmacodynamics';

export const DOSE_LABELS: Record<DoseTier, string> = {
  low: 'Basso',
  standard: 'Medio',
  high: 'Alto',
};

export const DOSE_LABELS_EN: Record<DoseTier, string> = {
  low: 'Low',
  standard: 'Standard',
  high: 'High',
};

export function doseLabel(tier: DoseTier, lang: Lang): string {
  return lang === 'en' ? DOSE_LABELS_EN[tier] : DOSE_LABELS[tier];
}

export function drugDisplayName(drug: Drug, lang: Lang): string {
  return lang === 'en' && drug.enName ? drug.enName : drug.name;
}

const STRENGTH_LABEL_IT: Record<ModulatorStrength, string> = {
  strong: 'forte',
  moderate: 'moderato',
  weak: 'debole',
};

const STRENGTH_LABEL_EN: Record<ModulatorStrength, string> = {
  strong: 'strong',
  moderate: 'moderate',
  weak: 'weak',
};

const PHENOTYPE_LABEL_IT: Record<MetabolizerPhenotype, string> = {
  PM: 'Lento (PM)',
  IM: 'Intermedio (IM)',
  NM: 'Normale (NM)',
  RM: 'Rapido (RM)',
  UM: 'Ultrarapido (UM)',
};

const PHENOTYPE_LABEL_EN: Record<MetabolizerPhenotype, string> = {
  PM: 'Poor (PM)',
  IM: 'Intermediate (IM)',
  NM: 'Normal (NM)',
  RM: 'Rapid (RM)',
  UM: 'Ultrarapid (UM)',
};

const LEVEL_RANK: Record<AttentionLevel, number> = {
  high: 3,
  moderate: 2,
  low: 1,
};

function effectiveStrength(
  role: EnzymeRole,
  modulatorDose: DoseTier,
): ModulatorStrength {
  const base = role.strength ?? 'weak';
  if (modulatorDose === 'high' && role.highDoseStrength) {
    return role.highDoseStrength;
  }
  if (modulatorDose === 'low' && role.lowDoseStrength) {
    return role.lowDoseStrength;
  }
  return base;
}

function buildDoseCausalNote(
  modulator: Drug,
  modulatorDose: DoseTier,
  substrate: Drug,
  substrateDose: DoseTier,
  direction: InteractionDirection,
  modulatorRole: 'inhibitor' | 'inducer',
  lang: Lang,
  roleDef?: EnzymeRole,
): string {
  const en = lang === 'en';
  const modName = drugDisplayName(modulator, lang);
  const subName = drugDisplayName(substrate, lang);
  const sLabels = en ? STRENGTH_LABEL_EN : STRENGTH_LABEL_IT;
  const parts: string[] = [];

  if (
    modulatorDose === 'high' &&
    roleDef?.highDoseStrength &&
    roleDef.highDoseStrength !== roleDef.strength
  ) {
    parts.push(
      en
        ? `High dose of ${modName}: its ${modulatorRole} effect is dose-dependent and rises to ${sLabels[roleDef.highDoseStrength]}.`
        : `Dosaggio alto di ${modName}: l’effetto ${
            modulatorRole === 'inhibitor' ? 'inibitore' : 'induttore'
          } è dose-dipendente e sale di intensità (${sLabels[roleDef.highDoseStrength]}).`,
    );
  } else if (
    modulatorDose === 'low' &&
    roleDef?.lowDoseStrength &&
    roleDef.lowDoseStrength !== roleDef.strength
  ) {
    parts.push(
      en
        ? `Low dose of ${modName}: enzyme pressure is milder than at full doses.`
        : `Dosaggio basso di ${modName}: la pressione sull’enzima è attenuata rispetto a dosi piene.`,
    );
  } else if (modulatorDose === 'high') {
    parts.push(
      en
        ? `High dose of ${modName}: greater pathway occupancy/induction produces a stronger interaction.`
        : `Dosaggio alto di ${modName}: maggiore occupazione/stimolo della via metabolica, quindi interazione più marcata.`,
    );
  } else if (modulatorDose === 'low') {
    parts.push(
      en
        ? `Low dose of ${modName}: generally milder impact than high doses, though the interaction remains active.`
        : `Dosaggio basso di ${modName}: impatto generalmente più contenuto rispetto a dosi alte, ma l’interazione resta attiva.`,
    );
  }

  if (direction === 'increase' || direction === 'prodrug-increased') {
    if (substrateDose === 'high') {
      parts.push(
        en
          ? `High dose of ${subName}: starting near the upper end narrows the safety margin and amplifies side-effect risk.`
          : `Dosaggio alto di ${subName}: partendo già in fascia alta, rallentare lo smaltimento riduce il margine di tollerabilità e amplifica il rischio di effetti collaterali.`,
      );
    } else if (substrateDose === 'low') {
      parts.push(
        en
          ? `Low dose of ${subName}: slower clearance pushes effective exposure higher than expected for the nominal dose.`
          : `Dosaggio basso di ${subName}: l’aumento dell’esposizione spinge i livelli più in alto di quanto atteso dalla dose assunta (può comportarsi come una dose superiore).`,
      );
    } else {
      parts.push(
        en
          ? `At a standard dose of ${subName}, slower clearance makes the drug behave like a higher effective dose.`
          : `A dosaggio medio di ${subName}, lo smaltimento rallentato tende a far comportare il farmaco come se la dose effettiva fosse più alta.`,
      );
    }
  } else if (direction === 'decrease') {
    if (substrateDose === 'low') {
      parts.push(
        en
          ? `Low dose of ${subName}: starting low while clearance is accelerated raises the risk of subtherapeutic efficacy.`
          : `Dosaggio basso di ${subName}: partendo già da una fascia bassa, l’eliminazione accelerata aumenta molto il rischio di scendere sotto la soglia di efficacia.`,
      );
    } else if (substrateDose === 'high') {
      parts.push(
        en
          ? `High dose of ${subName}: some coverage may remain, but enzyme induction still drives blood exposure downward.`
          : `Dosaggio alto di ${subName}: parte dell’effetto può rimanere coperta, ma la concentrazione resta comunque spinta verso il basso dall’induzione.`,
      );
    } else {
      parts.push(
        en
          ? `At a standard dose of ${subName}, accelerated clearance makes the drug behave like a lower effective dose.`
          : `A dosaggio medio di ${subName}, l’eliminazione accelerata tende a far comportare il farmaco come se la dose effettiva fosse più bassa.`,
      );
    }
  } else if (direction === 'prodrug-reduced') {
    parts.push(
      en
        ? `Because ${subName} is a prodrug, simply raising its dose often fails to overcome enzyme blockade.`
        : `Essendo un profarmaco, aumentare il dosaggio di ${subName} non compensa bene il blocco dell’enzima: se la conversione è frenata, la quota attiva resta bassa.`,
    );
  }

  return parts.join(' ');
}

function computeAttentionLevel(
  strength: ModulatorStrength,
  weight: SubstrateWeight,
  narrowIndex: boolean,
  prodrugActivation: boolean,
  direction: InteractionDirection,
  modulatorDose: DoseTier,
  substrateDose: DoseTier,
): AttentionLevel {
  let score = 0;
  if (strength === 'strong') score += 3;
  else if (strength === 'moderate') score += 2;
  else score += 1;

  if (weight === 'primary') score += 1;
  if (narrowIndex) score += 1;
  if (prodrugActivation) score += 1;

  if (
    (direction === 'increase' && substrateDose === 'high') ||
    (direction === 'decrease' && substrateDose === 'low')
  ) {
    score += 1;
  }
  if (modulatorDose === 'low' && strength !== 'strong' && !narrowIndex) {
    score -= 0.5;
  }

  if (score >= 4) return 'high';
  if (score >= 2.5) return 'moderate';
  return 'low';
}

function buildPairInteraction(
  enzyme: EnzymeId,
  modulator: Drug,
  modRoleDef: EnzymeRole,
  modulatorDose: DoseTier,
  substrate: Drug,
  substrateWeight: SubstrateWeight,
  substrateDose: DoseTier,
  prodrugActivation: boolean,
  lang: Lang,
): PairInteraction {
  const en = lang === 'en';
  const modulatorRole = modRoleDef.role as 'inhibitor' | 'inducer';
  const strength = effectiveStrength(modRoleDef, modulatorDose);
  const isInhibitor = modulatorRole === 'inhibitor';

  let direction: InteractionDirection;
  if (prodrugActivation) {
    direction = isInhibitor ? 'prodrug-reduced' : 'prodrug-increased';
  } else {
    direction = isInhibitor ? 'increase' : 'decrease';
  }

  const level = computeAttentionLevel(
    strength,
    substrateWeight,
    Boolean(substrate.narrowTherapeuticIndex),
    prodrugActivation,
    direction,
    modulatorDose,
    substrateDose,
  );

  const modName = drugDisplayName(modulator, lang);
  const subName = drugDisplayName(substrate, lang);
  const strengthText = (en ? STRENGTH_LABEL_EN : STRENGTH_LABEL_IT)[strength];
  const weightText = en
    ? substrateWeight === 'primary'
      ? 'primary pathway'
      : 'secondary pathway'
    : substrateWeight === 'primary'
      ? 'via principale'
      : 'via secondaria';
  const enzymeLabel = en
    ? enzyme === 'P-gp'
      ? 'the P-gp transporter'
      : `cytochrome ${enzyme}`
    : enzyme === 'P-gp'
      ? 'il trasportatore P-gp'
      : `il citocromo ${enzyme}`;

  let headline: string;
  let plainExplanation: string;

  if (direction === 'increase') {
    headline = en
      ? `${modName} tends to increase ${subName} exposure`
      : `${modName} tende ad alzare l’esposizione a ${subName}`;
    plainExplanation = en
      ? `${modName} slows ${enzymeLabel} (${strengthText} inhibitor), a ${weightText} clearing ${subName}. Consequently, ${subName} tends to remain longer and at higher levels in the body.`
      : `${modName} rallenta ${enzymeLabel} (inibitore ${strengthText}), che è una ${weightText} con cui il corpo smaltisce ${subName}. Di conseguenza ${subName} tende a restare più a lungo e in concentrazione maggiore nell’organismo.`;
  } else if (direction === 'decrease') {
    headline = en
      ? `${modName} tends to lower ${subName} exposure`
      : `${modName} tende ad abbassare l’esposizione a ${subName}`;
    plainExplanation = en
      ? `${modName} accelerates ${enzymeLabel} (${strengthText} inducer), which clears ${subName} (${weightText}). Faster elimination may reduce clinical effectiveness.`
      : `${modName} accelera ${enzymeLabel} (induttore ${strengthText}), che smaltisce ${subName} (${weightText}). Il corpo elimina ${subName} più in fretta e il farmaco rischia di fare meno effetto del previsto.`;
  } else if (direction === 'prodrug-reduced') {
    headline = en
      ? `${modName} may reduce activation of prodrug ${subName}`
      : `${modName} può ridurre l’attivazione di ${subName}`;
    plainExplanation = en
      ? `${subName} is a prodrug requiring ${enzymeLabel} to form its active metabolite. Because ${modName} inhibits that enzyme (${strengthText}), therapeutic efficacy may drop.`
      : `${subName} è un profarmaco: ha bisogno di ${enzymeLabel} per trasformarsi nella forma attiva. Poiché ${modName} rallenta quell’enzima (inibitore ${strengthText}), l’effetto terapeutico può ridursi.`;
  } else {
    headline = en
      ? `${modName} may alter activation of prodrug ${subName}`
      : `${modName} può alterare l’attivazione di ${subName}`;
    plainExplanation = en
      ? `${modName} accelerates ${enzymeLabel} (${strengthText} inducer), altering how quickly prodrug ${subName} converts into its active form.`
      : `${modName} accelera ${enzymeLabel} (induttore ${strengthText}), modificando la velocità con cui il profarmaco ${subName} diventa attivo.`;
  }

  if (substrate.id === 'paracetamolo' && enzyme === 'CYP2E1' && !isInhibitor) {
    headline = en
      ? `${modName} increases hepatic stress with Acetaminophen/Paracetamol`
      : `${modName} aumenta lo stress epatico del Paracetamolo`;
    plainExplanation = en
      ? `${modName} induces CYP2E1, shifting more acetaminophen toward the hepatotoxic NAPQI metabolite. High caution and medical guidance required.`
      : `${modName} accelera CYP2E1, la via secondaria che trasforma una parte del paracetamolo in un metabolita tossico per il fegato (NAPQI). In associazione serve molta cautela e confronto medico.`;
  } else if (substrate.narrowTherapeuticIndex) {
    plainExplanation += en
      ? ` Note: ${subName} has a narrow therapeutic index, so even moderate shifts require medical review.`
      : ` Nota: ${subName} ha un margine terapeutico stretto, quindi anche variazioni moderate vanno sempre valutate col medico.`;
  }

  const doseCausalNote = buildDoseCausalNote(
    modulator,
    modulatorDose,
    substrate,
    substrateDose,
    direction,
    modulatorRole,
    lang,
    modRoleDef,
  );

  const mechanism = en
    ? `${modName} [${doseLabel(modulatorDose, lang)}] (${strengthText} ${modulatorRole} ${enzyme}) → ${subName} [${doseLabel(substrateDose, lang)}] (${substrateWeight} substrate${prodrugActivation ? ', prodrug activation' : ''})`
    : `${modName} [${doseLabel(modulatorDose, lang)}] (${isInhibitor ? 'inibitore' : 'induttore'} ${strengthText} ${enzyme}) → ${subName} [${doseLabel(substrateDose, lang)}] (substrato ${substrateWeight === 'primary' ? 'principale' : 'secondario'}${prodrugActivation ? ', attivazione profarmaco' : ''})`;

  const isErgotContra =
    substrate.id === 'ergotamina' &&
    enzyme === 'CYP3A4' &&
    isInhibitor &&
    strength === 'strong';
  const isPimozideContra =
    substrate.id === 'pimozide' &&
    (enzyme === 'CYP3A4' || enzyme === 'CYP2D6') &&
    isInhibitor &&
    (strength === 'strong' || strength === 'moderate');

  const clinicalRelevance: ClinicalRelevance =
    isErgotContra || isPimozideContra
      ? 'contraindicated'
      : level === 'high'
        ? 'major'
        : level === 'moderate'
          ? 'moderate'
          : 'minor';

  let shortEffect: string;
  let managementStrategy: string;

  if (isErgotContra) {
    shortEffect = en
      ? 'High risk of acute ergotism and peripheral vasospasm/ischemia (CYP3A4 blockade)'
      : 'Rischio grave di ergotismo acuto e vasospasmo ischemico periferico (blocco CYP3A4)';
    managementStrategy = en
      ? 'Contraindicated in product labeling: avoid ergot alkaloids with strong CYP3A4 inhibitors.'
      : 'Controindicata in scheda tecnica: evitare alcaloidi dell’ergot con inibitori forti CYP3A4.';
  } else if (isPimozideContra) {
    shortEffect = en
      ? 'Markedly elevated Pimozide levels with high QT prolongation / arrhythmia risk'
      : 'Aumento marcato di Pimozide con alto rischio di allungamento QT e aritmie ventricolari';
    managementStrategy = en
      ? 'Contraindicated in product labeling: select an alternative antipsychotic or non-inhibiting agent.'
      : 'Controindicata in scheda tecnica: valutare un’alternativa priva di inibizione CYP3A4/CYP2D6.';
  } else if (substrate.id === 'paracetamolo' && enzyme === 'CYP2E1' && !isInhibitor) {
    shortEffect = en
      ? 'Increased formation of hepatotoxic metabolite (NAPQI)'
      : 'Maggiore formazione di metabolita epatotossico (NAPQI)';
    managementStrategy = en
      ? 'Limit daily dose, assess liver status, and review analgesic options with the clinician.'
      : 'Valutare limite dose giornaliera, stato epatico e alternative analgesiche col medico.';
  } else if (direction === 'increase') {
    shortEffect = en
      ? `Potential increase in ${subName} blood exposure (${enzyme} ${strengthText} inhibition)`
      : `Possibile aumento dei livelli di ${subName} (inibizione ${strengthText} ${enzyme})`;
    managementStrategy =
      level === 'high'
        ? en
          ? `Consider dose adjustment of ${subName}, a non-interacting alternative, or closer clinical/lab monitoring based on patient profile.`
          : `Valutare col medico riduzione prudenziale di ${subName}, alternativa su via diversa o monitoraggio clinico/laboratoristico mirato.`
        : en
          ? `Monitor tolerability and side effects of ${subName}, especially after starting or raising doses.`
          : `Monitorare tollerabilità ed eventuali effetti collaterali di ${subName}, specie all’avvio o al cambio dose.`;
  } else if (direction === 'decrease') {
    shortEffect = en
      ? `Potential drop in ${subName} exposure and clinical response (${enzyme} ${strengthText} induction)`
      : `Possibile riduzione dei livelli e dell’efficacia di ${subName} (induzione ${strengthText} ${enzyme})`;
    managementStrategy =
      level === 'high'
        ? en
          ? `Monitor therapeutic response closely; clinician may consider dose adjustment or an alternative unaffected by ${enzyme}.`
          : `Monitorare la risposta clinica; il medico può valutare adeguamento dose o alternativa non dipendente da ${enzyme}.`
        : en
          ? `Watch for reduced clinical effect of ${subName} over 1–3 weeks.`
          : `Osservare eventuale calo di efficacia di ${subName} nell’arco di 1–3 settimane.`;
  } else if (direction === 'prodrug-reduced') {
    shortEffect = en
      ? `Reduced conversion of prodrug ${subName} into active metabolite (${enzyme} inhibition)`
      : `Ridotta attivazione del profarmaco ${subName} nella forma attiva (inibizione ${enzyme})`;
    managementStrategy = en
      ? `Consider an alternative active drug or a modulator that does not inhibit ${enzyme}, depending on the clinical indication.`
      : `Valutare un farmaco alternativo già attivo o un modulatore che non freni ${enzyme}, in base al quadro clinico.`;
  } else {
    shortEffect = en
      ? `Altered activation rate of prodrug ${subName} (${enzyme} induction)`
      : `Velocità di attivazione del profarmaco ${subName} modificata (induzione ${enzyme})`;
    managementStrategy = en
      ? `Monitor clinical response and tolerability of ${subName} with the prescribing clinician.`
      : `Monitorare risposta clinica e tollerabilità di ${subName} insieme al medico curante.`;
  }

  const source = `${modulator.source} · ${substrate.source}`;

  return {
    id: `${enzyme}:${modulator.id}->${substrate.id}:${modulatorRole}`,
    enzyme,
    modulator,
    substrate,
    modulatorDose,
    substrateDose,
    modulatorRole,
    strength,
    substrateWeight,
    prodrugActivation,
    direction,
    level,
    clinicalRelevance,
    headline,
    shortEffect,
    managementStrategy,
    plainExplanation,
    doseCausalNote,
    mechanism,
    source,
    sourceRefs: resolveSourceRefs(source),
  };
}

type RawSpecialInteraction = Omit<
  PairInteraction,
  'clinicalRelevance' | 'shortEffect' | 'managementStrategy' | 'sourceRefs'
> & {
  clinicalRelevance?: ClinicalRelevance;
  shortEffect?: string;
  managementStrategy?: string;
};

const CONTRAINDICATED_SPECIAL_IDS = new Set([
  'oatp1b1:gemfibrozil->simvastatina',
  'oatp1b1:ciclosporina->simvastatina',
  'xo:febuxostat->azatioprina',
]);

function finalizeSpecialInteraction(
  raw: RawSpecialInteraction,
): PairInteraction {
  const clinicalRelevance: ClinicalRelevance =
    raw.clinicalRelevance ??
    (CONTRAINDICATED_SPECIAL_IDS.has(raw.id)
      ? 'contraindicated'
      : raw.level === 'high'
        ? 'major'
        : raw.level === 'moderate'
          ? 'moderate'
          : 'minor');

  return {
    ...raw,
    clinicalRelevance,
    shortEffect: raw.shortEffect ?? raw.headline,
    managementStrategy: raw.managementStrategy ?? raw.doseCausalNote,
    sourceRefs: resolveSourceRefs(raw.source),
  };
}

function buildSpecialNonCypInteractions(
  drugs: Drug[],
  doses: Record<string, DoseTier>,
  lang: Lang,
): PairInteraction[] {
  const en = lang === 'en';
  const byId = new Map(drugs.map((d) => [d.id, d]));
  const extras: RawSpecialInteraction[] = [];

  const topiramato = byId.get('topiramato');
  const anfetamina = byId.get('anfetamina');
  if (topiramato && anfetamina) {
    const topDose = doses[topiramato.id] ?? 'standard';
    const anfDose = doses[anfetamina.id] ?? 'standard';
    const strength: ModulatorStrength =
      topDose === 'high' ? 'strong' : topDose === 'standard' ? 'moderate' : 'weak';
    const level: AttentionLevel =
      topDose === 'high' || anfDose === 'high' ? 'high' : 'moderate';

    extras.push({
      id: 'renal-ph:topiramato->anfetamina',
      enzyme: 'Renale / pH',
      modulator: topiramato,
      substrate: anfetamina,
      modulatorDose: topDose,
      substrateDose: anfDose,
      modulatorRole: 'inhibitor',
      strength,
      substrateWeight: 'primary',
      prodrugActivation: false,
      direction: 'increase',
      level,
      headline: en
        ? 'Topiramate can raise and prolong Amphetamine levels (urinary pH)'
        : 'Topiramato può alzare e prolungare i livelli di Anfetamina (pH urinario)',
      plainExplanation: en
        ? 'Beyond CYP enzymes, topiramate inhibits carbonic anhydrase and alkalinizes urine. Amphetamine is a weak base cleared renally: more alkaline urine slows excretion, raising and prolonging systemic exposure.'
        : 'Oltre ai citocromi, il topiramato inibisce l’anidrasi carbonica e tende ad alcalinizzare le urine. L’anfetamina è una base debole eliminata in gran parte dai reni: con urine più alcaline viene eliminata più lentamente, aumentando e prolungando l’esposizione nel sangue.',
      doseCausalNote:
        topDose === 'high' || anfDose === 'high'
          ? en
            ? `With Topiramate (${doseLabel(topDose, lang)}) and Amphetamine (${doseLabel(anfDose, lang)}), stronger urinary alkalinization and higher dose compound stimulant side-effect risk.`
            : `Con Topiramato (${doseLabel(topDose, lang)}) e Anfetamina (${doseLabel(anfDose, lang)}), l’effetto alcalinizzante e la quota circolante si sommano: maggiore attenzione a tachicardia, agitazione o insonnia; parlarne sempre col medico.`
          : en
            ? 'Urinary alkalinization scales with topiramate dose and can still prolong amphetamine duration at standard doses.'
            : `Anche a dosi ${doseLabel(topDose, lang).toLowerCase()}/${doseLabel(anfDose, lang).toLowerCase()} il meccanismo sul pH urinario può prolungare la durata dell’anfetamina.`,
      mechanism: en
        ? `Topiramate [${doseLabel(topDose, lang)}] (urine alkalinization) → Amphetamine [${doseLabel(anfDose, lang)}] (reduced renal clearance)`
        : `Topiramato [${doseLabel(topDose, lang)}] (alcalinizzazione urine) → Anfetamina [${doseLabel(anfDose, lang)}] (ridotta escrezione renale)`,
      source: 'FDA Label Amphetamine · FDA Label Topamax',
    });
  }

  if (topiramato) {
    const topDose = doses[topiramato.id] ?? 'standard';
    for (const indId of ['carbamazepina', 'fenitoina', 'fenobarbital', 'primidone'] as const) {
      const inducer = byId.get(indId);
      if (!inducer) continue;
      const indDose = doses[inducer.id] ?? 'standard';
      const indName = drugDisplayName(inducer, lang);
      extras.push({
        id: `hepatic:${inducer.id}->topiramato`,
        enzyme: 'Epatico',
        modulator: inducer,
        substrate: topiramato,
        modulatorDose: indDose,
        substrateDose: topDose,
        modulatorRole: 'inducer',
        strength: 'strong',
        substrateWeight: 'primary',
        prodrugActivation: false,
        direction: 'decrease',
        level: 'high',
        headline: en
          ? `${indName} substantially lowers Topiramate levels (~40–48%)`
          : `${indName} riduce sensibilmente i livelli di Topiramato`,
        plainExplanation: en
          ? `Per FDA labeling, co-administration with ${indName} accelerates topiramate clearance, decreasing plasma concentrations by approximately 40–48%.`
          : `Secondo la scheda FDA del topiramato, l’associazione con ${indName} accelera l’eliminazione del topiramato riducendone le concentrazioni plasmatiche di circa il 40–48%.`,
        doseCausalNote:
          topDose === 'low'
            ? en
              ? 'At a low Topiramate dose, a 40–48% drop strongly increases risk of inadequate efficacy.'
              : 'Partendo da un dosaggio basso di Topiramato, un calo di circa il 40–48% espone a una perdita marcata di efficacia.'
            : en
              ? 'Marked exposure reduction requires specialist review.'
              : `Anche a dosaggio ${doseLabel(topDose, lang).toLowerCase()}, la riduzione dell’esposizione è marcata e va gestita solo dal medico.`,
        mechanism: `${indName} [${doseLabel(indDose, lang)}] → Topiramato [${doseLabel(topDose, lang)}] (-40–48%)`,
        source: 'FDA Label Topamax',
      });
    }

    const memantina = byId.get('memantina');
    if (memantina) {
      const memDose = doses[memantina.id] ?? 'standard';
      extras.push({
        id: 'renal-ph:topiramato->memantina',
        enzyme: 'Renale / pH',
        modulator: topiramato,
        substrate: memantina,
        modulatorDose: topDose,
        substrateDose: memDose,
        modulatorRole: 'inhibitor',
        strength: topDose === 'high' ? 'strong' : 'moderate',
        substrateWeight: 'primary',
        prodrugActivation: false,
        direction: 'increase',
        level: 'high',
        headline: en
          ? 'Topiramate sharply reduces Memantine renal clearance (alkaline urine)'
          : 'Topiramato riduce fortemente l’eliminazione renale di Memantina (pH urinario)',
        plainExplanation: en
          ? 'Carbonic anhydrase inhibition by topiramate alkalinizes urine, which can cut memantine renal clearance by up to ~80% and cause confusion, dizziness, or hallucinations.'
          : 'Il topiramato alcalinizza le urine inibendo l’anidrasi carbonica: in urine alcaline l’eliminazione renale della memantina può calare fino all’80%, aumentando il rischio di confusione, vertigini o allucinazioni.',
        doseCausalNote: en
          ? 'Avoid or monitor closely with the neurologist; risk rises further with higher topiramate doses or reduced kidney function.'
          : 'Rischio maggiore a dosi alte di topiramato o in presenza di funzione renale ridotta: da rivalutare col neurologo.',
        mechanism: `Topiramato [${doseLabel(topDose, lang)}] (urine alkalinization) → Memantina [${doseLabel(memDose, lang)}] (clearance ↓ up to 80%)`,
        source: 'FDA Label Namenda · EMA SmPC Ebixa',
      });
    }
  }

  const lamotrigina = byId.get('lamotrigina');
  const valproato = byId.get('valproato');
  if (lamotrigina && valproato) {
    const lamDose = doses[lamotrigina.id] ?? 'standard';
    const valDose = doses[valproato.id] ?? 'standard';
    extras.push({
      id: 'ugt:valproato->lamotrigina',
      enzyme: 'Epatico',
      modulator: valproato,
      substrate: lamotrigina,
      modulatorDose: valDose,
      substrateDose: lamDose,
      modulatorRole: 'inhibitor',
      strength: 'strong',
      substrateWeight: 'primary',
      prodrugActivation: false,
      direction: 'increase',
      level: 'high',
      headline: en
        ? 'Valproic acid doubles Lamotrigine exposure (UGT inhibition)'
        : 'Acido valproico raddoppia l’esposizione a Lamotrigina (inibizione UGT)',
      plainExplanation: en
        ? 'Valproate strongly inhibits UGT1A4 glucuronidation of lamotrigine, roughly doubling half-life and plasma levels (serious rash risk without dedicated slow titration).'
        : 'L’acido valproico inibisce fortemente la glucuronidazione (UGT1A4) con cui viene eliminata la lamotrigina, raddoppiandone emivita e concentrazioni plasmatiche (rischio aumentato di reazioni cutanee gravi senza titolazione dedicata).',
      doseCausalNote: en
        ? 'FDA labeling mandates dedicated lower titration schedules whenever valproate is co-administered.'
        : 'La scheda FDA prevede una titolazione specifica e più prudente quando associata a valproato.',
      mechanism: `Valproato [${doseLabel(valDose, lang)}] (UGT inhibitor) → Lamotrigina [${doseLabel(lamDose, lang)}] (~2×)`,
      source: 'FDA Boxed Warning Lamictal',
    });
  }

  if (lamotrigina) {
    const lamDose = doses[lamotrigina.id] ?? 'standard';
    for (const indId of ['carbamazepina', 'fenitoina', 'fenobarbital', 'primidone', 'rifampicina'] as const) {
      const inducer = byId.get(indId);
      if (!inducer) continue;
      const indDose = doses[inducer.id] ?? 'standard';
      const indName = drugDisplayName(inducer, lang);
      extras.push({
        id: `ugt:${inducer.id}->lamotrigina`,
        enzyme: 'Epatico',
        modulator: inducer,
        substrate: lamotrigina,
        modulatorDose: indDose,
        substrateDose: lamDose,
        modulatorRole: 'inducer',
        strength: 'strong',
        substrateWeight: 'primary',
        prodrugActivation: false,
        direction: 'decrease',
        level: 'high',
        headline: en
          ? `${indName} roughly halves Lamotrigine levels (UGT induction)`
          : `${indName} dimezza circa i livelli di Lamotrigina (induzione UGT)`,
        plainExplanation: en
          ? `${indName} strongly induces UGT glucuronidation of lamotrigine, reducing blood exposure by ~40–50%.`
          : `${indName} accelera fortemente la glucuronidazione (UGT) della lamotrigina, riducendone la permanenza nel sangue di circa il 40–50%.`,
        doseCausalNote: en
          ? 'Accelerated elimination requires specialist adjustment.'
          : 'L’eliminazione accelerata richiede valutazione specialistica del piano terapeutico.',
        mechanism: `${indName} [${doseLabel(indDose, lang)}] (UGT inducer) → Lamotrigina [${doseLabel(lamDose, lang)}] (-40–50%)`,
        source: 'FDA Label Lamictal',
      });
    }

    const etinil = byId.get('etinilestradiolo');
    if (etinil) {
      const etDose = doses[etinil.id] ?? 'standard';
      extras.push({
        id: 'ugt:etinilestradiolo->lamotrigina',
        enzyme: 'Epatico',
        modulator: etinil,
        substrate: lamotrigina,
        modulatorDose: etDose,
        substrateDose: lamDose,
        modulatorRole: 'inducer',
        strength: 'strong',
        substrateWeight: 'primary',
        prodrugActivation: false,
        direction: 'decrease',
        level: 'high',
        headline: en
          ? 'Estrogen contraceptive lowers Lamotrigine levels by ~45–60% (UGT1A4)'
          : 'Estrogeni (pillola) riducono i livelli di Lamotrigina del 45–60% (UGT1A4)',
        plainExplanation: en
          ? 'Ethinylestradiol induces UGT1A4 glucuronidation, cutting lamotrigine blood levels roughly in half (risk of breakthrough seizures or mood relapse; levels rebound sharply during the pill-free week!).'
          : 'L’etinilestradiolo stimola l’enzima UGT1A4 e dimezza circa i livelli di lamotrigina nel sangue (rischio di perdita di controllo su crisi o umore; inoltre durante la settimana di pausa della pillola i livelli risalgono bruscamente).',
        doseCausalNote: en
          ? 'Requires neurologist/psychiatrist review both when starting and when pausing combined hormonal contraceptives.'
          : 'Serve confronto specialistico sia all’inizio sia alla sospensione (o pausa mensile) della pillola estroprogestinica.',
        mechanism: `Etinilestradiolo [${doseLabel(etDose, lang)}] (UGT1A4 inducer) → Lamotrigina [${doseLabel(lamDose, lang)}] (-45–60%)`,
        source: 'FDA Label Lamictal · EMA SmPC',
      });
    }
  }

  // Valproato: interazioni epatiche critiche non-CYP (Meropenem, Carbamazepina, Topiramato, Lorazepam)
  if (valproato) {
    const valDose = doses[valproato.id] ?? 'standard';

    const meropenem = byId.get('meropenem');
    if (meropenem) {
      const meroDose = doses[meropenem.id] ?? 'standard';
      extras.push({
        id: 'hepatic:meropenem->valproato',
        enzyme: 'Epatico',
        modulator: meropenem,
        substrate: valproato,
        modulatorDose: meroDose,
        substrateDose: valDose,
        modulatorRole: 'inducer',
        strength: 'strong',
        substrateWeight: 'primary',
        prodrugActivation: false,
        direction: 'decrease',
        level: 'high',
        headline: en
          ? 'CRITICAL: Meropenem (carbapenem) slashes Valproate levels by 60–90%'
          : 'ALLERTA ALTA: Meropenem fa crollare i livelli di Valproato (-60–90%)',
        plainExplanation: en
          ? 'Carbapenem antibiotics inhibit acylpeptide hydrolase and rapidly collapse serum valproic acid within 24–48 hours, creating high risk of breakthrough seizures even with dose increases.'
          : 'I carbapenemici come il meropenem abbattono drasticamente le concentrazioni di acido valproico in 24–48 ore (fino al 60–90% in meno), esponendo a un alto rischio di crisi epilettiche anche aumentando la dose.',
        doseCausalNote: en
          ? 'Avoid co-administration whenever possible; hospital protocols recommend an alternative antibiotic or supplemental antiepileptic.'
          : 'Associazione da evitare se possibile: i protocolli ospedalieri raccomandano un antibiotico alternativo o copertura antiepilettica aggiuntiva.',
        mechanism: `Meropenem [${doseLabel(meroDose, lang)}] → Valproato [${doseLabel(valDose, lang)}] (-60–90%)`,
        source: 'FDA / EMA Carbapenem–Valproate Warning',
      });
    }

    const cbz = byId.get('carbamazepina');
    if (cbz) {
      const cbzDose = doses[cbz.id] ?? 'standard';
      extras.push({
        id: 'hepatic:valproato->carbamazepina-epoxide',
        enzyme: 'Epatico',
        modulator: valproato,
        substrate: cbz,
        modulatorDose: valDose,
        substrateDose: cbzDose,
        modulatorRole: 'inhibitor',
        strength: 'moderate',
        substrateWeight: 'primary',
        prodrugActivation: false,
        direction: 'increase',
        level: 'high',
        headline: en
          ? 'Valproate accumulates toxic Carbamazepine-10,11-epoxide metabolite'
          : 'Valproato fa accumulare il metabolita attivo (epossido) della Carbamazepina',
        plainExplanation: en
          ? 'Valproate inhibits epoxide hydrolase (EPHX1), raising active carbamazepine-epoxide levels (dizziness, diplopia, ataxia) even when standard total carbamazepine blood levels look normal.'
          : 'L’acido valproico rallenta l’enzima che smaltisce l’epossido attivo della carbamazepina: possono comparire vertigini, visione doppia o sonnolenza anche se il dosaggio ematico standard della carbamazepina sembra nella norma.',
        doseCausalNote: en
          ? 'Meanwhile carbamazepine also accelerates valproate clearance — specialist blood monitoring is essential.'
          : 'Allo stesso tempo la carbamazepina accelera lo smaltimento del valproato: serve monitoraggio specialistico.',
        mechanism: `Valproato [${doseLabel(valDose, lang)}] (EPHX1 ↓) → Carbamazepina-epossido [${doseLabel(cbzDose, lang)}] ↑`,
        source: 'FDA Label Depakote · Tegretol',
      });
    }

    if (topiramato) {
      const topDose = doses[topiramato.id] ?? 'standard';
      extras.push({
        id: 'hepatic:valproato+topiramato-ammonia',
        enzyme: 'Epatico',
        modulator: topiramato,
        substrate: valproato,
        modulatorDose: topDose,
        substrateDose: valDose,
        modulatorRole: 'inhibitor',
        strength: 'moderate',
        substrateWeight: 'primary',
        prodrugActivation: false,
        direction: 'increase',
        level: 'high',
        headline: en
          ? 'Hyperammonemia & encephalopathy risk (Valproate + Topiramate)'
          : 'Rischio iperammoniemia ed encefalopatia (Valproato + Topiramato)',
        plainExplanation: en
          ? 'Co-administering valproate and topiramate can impair the hepatic urea cycle and trigger elevated blood ammonia (lethargy, confusion, vomiting, hypothermia), even with normal liver enzymes.'
          : 'Associare valproato e topiramato può interferire con il ciclo dell’urea e provocare un rialzo dell’ammonio nel sangue (sonnolenza marcata, confusione, vomito), anche con transaminasi epatiche normali.',
        doseCausalNote: en
          ? 'FDA labeling recommends checking blood ammonia promptly if unexplained drowsiness or mental-status changes appear.'
          : 'In caso di sonnolenza insolita o confusione, la scheda FDA indica di controllare subito l’ammoniemia col medico.',
        mechanism: `Valproato + Topiramato (urea cycle / NH3 ↑)`,
        source: 'FDA Warning Topamax · Depakote',
      });
    }

    const lorazepam = byId.get('lorazepam');
    if (lorazepam) {
      const lorDose = doses[lorazepam.id] ?? 'standard';
      extras.push({
        id: 'ugt:valproato->lorazepam',
        enzyme: 'Epatico',
        modulator: valproato,
        substrate: lorazepam,
        modulatorDose: valDose,
        substrateDose: lorDose,
        modulatorRole: 'inhibitor',
        strength: 'moderate',
        substrateWeight: 'primary',
        prodrugActivation: false,
        direction: 'increase',
        level: lorDose === 'high' ? 'high' : 'moderate',
        headline: en
          ? 'Valproate slows Lorazepam glucuronidation (+20–40% levels)'
          : 'Valproato rallenta lo smaltimento UGT del Lorazepam (+20–40%)',
        plainExplanation: en
          ? 'Although lorazepam bypasses CYP450, valproate inhibits its UGT glucuronidation, increasing sedation and blood levels by roughly 20–40%.'
          : 'Anche se il lorazepam non usa i citocromi CYP450, il valproato rallenta la sua glucuronidazione (UGT), alzandone i livelli nel sangue del 20–40% e aumentando la sonnolenza.',
        doseCausalNote: en
          ? 'FDA labeling suggests reducing lorazepam dose by ~50% when combined with valproate.'
          : 'La scheda FDA raccomanda spesso una riduzione prudenziale della dose di lorazepam sotto controllo medico.',
        mechanism: `Valproato [${doseLabel(valDose, lang)}] (UGT ↓) → Lorazepam [${doseLabel(lorDose, lang)}] (+20–40%)`,
        source: 'FDA Label Ativan · Depakote',
      });
    }
  }

  // Litio: FANS (completi di ketorolac & nimesulide) + Diuretici tiazidici/ansa + ACE-i/Sartani
  const litio = byId.get('litio');
  if (litio) {
    const litDose = doses[litio.id] ?? 'standard';
    for (const nsaidId of [
      'ibuprofene',
      'diclofenac',
      'naproxene',
      'ketoprofene',
      'ketorolac',
      'indometacina',
      'celecoxib',
      'meloxicam',
      'piroxicam',
      'nimesulide',
      'etoricoxib',
    ] as const) {
      const nsaid = byId.get(nsaidId);
      if (!nsaid) continue;
      const nsaidDose = doses[nsaid.id] ?? 'standard';
      const nsaidName = drugDisplayName(nsaid, lang);
      extras.push({
        id: `renal:${nsaid.id}->litio`,
        enzyme: 'Renale / pH',
        modulator: nsaid,
        substrate: litio,
        modulatorDose: nsaidDose,
        substrateDose: litDose,
        modulatorRole: 'inhibitor',
        strength: nsaidDose === 'high' || nsaid.id === 'ketorolac' ? 'strong' : 'moderate',
        substrateWeight: 'primary',
        prodrugActivation: false,
        direction: 'increase',
        level: 'high',
        headline: en
          ? `${nsaidName} can raise Lithium levels (reduced renal clearance)`
          : `${nsaidName} può alzare la litiemia (ridotta eliminazione renale)`,
        plainExplanation: en
          ? `NSAIDs like ${nsaidName} decrease renal excretion of lithium, elevating blood levels of a narrow-therapeutic-index medication.`
          : `Gli antinfiammatori FANS come ${nsaidName} riducono la quota di litio eliminata dai reni, facendo salire i livelli nel sangue di un farmaco a margine terapeutico molto stretto.`,
        doseCausalNote: en
          ? 'Higher lithium levels or repeated NSAID dosing sharply elevate toxicity risk; check serum lithium with your physician.'
          : 'Con litiemia in fascia alta o uso ripetuto del FANS cresce il rischio di tossicità da litio: serve monitoraggio medico.',
        mechanism: `${nsaidName} [${doseLabel(nsaidDose, lang)}] (renal clearance ↓) → Litio [${doseLabel(litDose, lang)}]`,
        source: 'FDA Label Lithium · AIFA',
      });
    }

    for (const diurId of [
      'idroclorotiazide',
      'clortalidone',
      'indapamide',
      'furosemide',
      'torasemide',
    ] as const) {
      const diur = byId.get(diurId);
      if (!diur) continue;
      const diurDose = doses[diur.id] ?? 'standard';
      const diurName = drugDisplayName(diur, lang);
      const isThiazide = ['idroclorotiazide', 'clortalidone', 'indapamide'].includes(diur.id);
      extras.push({
        id: `renal:${diur.id}->litio`,
        enzyme: 'Renale / pH',
        modulator: diur,
        substrate: litio,
        modulatorDose: diurDose,
        substrateDose: litDose,
        modulatorRole: 'inhibitor',
        strength: isThiazide ? 'strong' : 'moderate',
        substrateWeight: 'primary',
        prodrugActivation: false,
        direction: 'increase',
        level: 'high',
        headline: en
          ? `${diurName} increases Lithium reabsorption & toxicity risk`
          : `${diurName} fa salire la litiemia (rischio tossicità da Litio)`,
        plainExplanation: en
          ? `${
              isThiazide
                ? 'Thiazide diuretics induce sodium depletion and markedly increase proximal tubular reabsorption of lithium (+25–40% or more).'
                : 'Loop diuretics can cause volume/sodium depletion and unpredictable spikes in serum lithium.'
            }`
          : `${
              isThiazide
                ? 'I diuretici tiazidici riducono il sodio e spingono i reni a riassorbire molto più litio, alzando rapidamente la litiemia (+25–40% o più).'
                : 'I diuretici dell’ansa possono favorire disidratazione e calo di sodio, facendo salire la litiemia verso livelli tossici.'
            }`,
        doseCausalNote: en
          ? 'Monitor serum lithium closely after starting or changing the diuretic dose (tremor, nausea, ataxia are warning signs).'
          : 'Controllare la litiemia entro pochi giorni dall’avvio o dal cambio dose del diuretico; segnalare tremori, nausea o confusione.',
        mechanism: `${diurName} [${doseLabel(diurDose, lang)}] (Na+ depletion / Li+ reabsorption ↑) → Litio [${doseLabel(litDose, lang)}]`,
        source: 'FDA Label Lithium · Beers Criteria',
      });
    }

    for (const raasId of [
      'ramipril',
      'enalapril',
      'perindopril',
      'lisinopril',
      'zofenopril',
      'losartan',
      'valsartan',
      'irbesartan',
      'olmesartan',
      'candesartan',
      'telmisartan',
      'sacubitril-valsartan',
    ] as const) {
      const raas = byId.get(raasId);
      if (!raas) continue;
      const raasDose = doses[raas.id] ?? 'standard';
      const raasName = drugDisplayName(raas, lang);
      extras.push({
        id: `renal:${raas.id}->litio`,
        enzyme: 'Renale / pH',
        modulator: raas,
        substrate: litio,
        modulatorDose: raasDose,
        substrateDose: litDose,
        modulatorRole: 'inhibitor',
        strength: 'moderate',
        substrateWeight: 'primary',
        prodrugActivation: false,
        direction: 'increase',
        level: 'high',
        headline: en
          ? `${raasName} can elevate serum Lithium (ACE-i/ARB renal effect)`
          : `${raasName} può far salire la litiemia (effetto renale ACE-i/Sartano)`,
        plainExplanation: en
          ? `ACE inhibitors and ARBs (${raasName}) reduce aldosterone-mediated sodium handling and glomerular pressure, gradually raising blood lithium levels (especially in older adults).`
          : `ACE-inibitori e sartani (${raasName}) riducono la filtrazione renale del litio e possono provocarne un accumulo progressivo fino alla tossicità, specie negli anziani.`,
        doseCausalNote: en
          ? 'Check serum lithium and creatinine after initiation or dose titration.'
          : 'Richiede controllo della litiemia e della funzione renale all’inizio o al cambio dosaggio.',
        mechanism: `${raasName} [${doseLabel(raasDose, lang)}] (renal Li+ clearance ↓) → Litio [${doseLabel(litDose, lang)}]`,
        source: 'FDA Label Lithium · EMA SmPC',
      });
    }

    const metildopa = byId.get('metildopa');
    if (metildopa) {
      const mdDose = doses[metildopa.id] ?? 'standard';
      extras.push({
        id: 'renal:metildopa->litio',
        enzyme: 'Renale / pH',
        modulator: metildopa,
        substrate: litio,
        modulatorDose: mdDose,
        substrateDose: litDose,
        modulatorRole: 'inhibitor',
        strength: 'moderate',
        substrateWeight: 'primary',
        prodrugActivation: false,
        direction: 'increase',
        level: 'high',
        headline: en
          ? 'Methyldopa can trigger Lithium neurotoxicity (even with normal serum lithium)'
          : 'Metildopa può favorire neurotossicità da Litio (anche con litiemia nella norma)',
        plainExplanation: en
          ? 'Classic pharmacology interaction: co-administering methyldopa and lithium can cause tremor, confusion, slurred speech, or ataxia even when blood lithium levels appear within target range.'
          : 'Interazione classica di farmacologia: associare metildopa e litio può scatenare tremori, confusione, atassia o disartria anche con litiemia apparentemente in range.',
        doseCausalNote: en
          ? 'Monitor neurologic symptoms closely and discuss alternative antihypertensives with the physician.'
          : 'Monitorare eventuali segni neurologici e valutare col medico un antipertensivo alternativo.',
        mechanism: `Metildopa → Litio (neurotoxicity / CNS sensitivity ↑)`,
        source: 'AIFA SmPC Aldomet · Goodman & Gilman',
      });
    }
  }

  // Probenecid: prototipo classico del blocco tubulare renale OAT1/OAT3
  const probenecid = byId.get('probenecid');
  if (probenecid) {
    const probDose = doses[probenecid.id] ?? 'standard';
    const oatTargets: Array<{
      id: string;
      level: AttentionLevel;
      effectIt: string;
      effectEn: string;
      mgmtIt: string;
      mgmtEn: string;
    }> = [
      {
        id: 'metotrexato',
        level: 'high',
        effectIt:
          'Blocco forte della secrezione tubulare renale (OAT3): livelli di metotrexato 2–4× più alti con rischio di grave tossicità midollare.',
        effectEn:
          'Strong OAT3 tubular blockade: 2–4× higher methotrexate levels with high risk of severe marrow toxicity.',
        mgmtIt:
          'Valutare un ipouricemizzante alternativo oppure stretto controllo specialistico ed emocromo.',
        mgmtEn:
          'Consider an alternative urate-lowering agent or close specialist/CBC monitoring.',
      },
      {
        id: 'ketorolac',
        level: 'high',
        effectIt:
          'Probenecid riduce nettamente la clearance del ketorolac (controindicata in scheda tecnica per rischio GI/renale).',
        effectEn:
          'Probenecid markedly cuts ketorolac clearance (contraindicated in labeling due to GI/renal toxicity).',
        mgmtIt:
          'Controindicata in scheda tecnica: valutare un analgesico alternativo.',
        mgmtEn:
          'Contraindicated in product labeling: choose an alternative analgesic.',
      },
      {
        id: 'indometacina',
        level: 'moderate',
        effectIt:
          'Probenecid rallenta l’eliminazione renale dell’indometacina, aumentandone effetti GI e sul sistema nervoso.',
        effectEn:
          'Probenecid slows renal elimination of indomethacin, increasing GI and CNS adverse effects.',
        mgmtIt:
          'Valutare riduzione prudenziale della dose di indometacina e monitorare la tollerabilità.',
        mgmtEn:
          'Consider lowering the indomethacin dose and monitoring tolerability.',
      },
      {
        id: 'amoxicillina',
        level: 'low',
        effectIt:
          'Storica interazione OAT1/OAT3: probenecid prolunga e alza i livelli di amoxicillina (talvolta sfruttata terapeuticamente).',
        effectEn:
          'Classic OAT1/OAT3 interaction: probenecid raises and prolongs amoxicillin levels (occasionally used intentionally).',
        mgmtIt:
          'Tenere presente l’esposizione più prolungata in caso di disturbi GI o reazioni avverse.',
        mgmtEn:
          'Keep higher/prolonged exposure in mind and monitor tolerability.',
      },
      {
        id: 'aciclovir',
        level: 'moderate',
        effectIt:
          'Probenecid frena l’escrezione tubulare di aciclovir (+40% esposizione), alzando il rischio di nefrotossicità/neurotossicità se i reni sono affaticati.',
        effectEn:
          'Probenecid slows tubular excretion of acyclovir (+40% exposure), raising renal/CNS risk if kidney function is reduced.',
        mgmtIt:
          'Mantenere buona idratazione e verificare funzione renale (eGFR) col medico.',
        mgmtEn:
          'Maintain good hydration and review kidney function (eGFR) with the clinician.',
      },
    ];

    for (const t of oatTargets) {
      const sub = byId.get(t.id);
      if (!sub) continue;
      const subDose = doses[sub.id] ?? 'standard';
      const subName = drugDisplayName(sub, lang);
      extras.push({
        id: `oat:probenecid->${sub.id}`,
        enzyme: 'Renale / pH',
        modulator: probenecid,
        substrate: sub,
        modulatorDose: probDose,
        substrateDose: subDose,
        modulatorRole: 'inhibitor',
        strength: t.level === 'high' ? 'strong' : 'moderate',
        substrateWeight: 'primary',
        prodrugActivation: false,
        direction: 'increase',
        level: t.level,
        clinicalRelevance:
          t.id === 'ketorolac'
            ? 'contraindicated'
            : t.level === 'high'
              ? 'major'
              : t.level === 'moderate'
                ? 'moderate'
                : 'minor',
        headline: en
          ? `Probenecid slows renal tubular clearance of ${subName} (OAT1/OAT3)`
          : `Probenecid rallenta l’eliminazione renale di ${subName} (blocco tubulare OAT)`,
        shortEffect: en ? t.effectEn : t.effectIt,
        managementStrategy: en ? t.mgmtEn : t.mgmtIt,
        plainExplanation: en ? t.effectEn : t.effectIt,
        doseCausalNote: en ? t.mgmtEn : t.mgmtIt,
        mechanism: `Probenecid (OAT1/OAT3 ↓) → ${subName} [${doseLabel(subDose, lang)}]`,
        source: 'FDA Label Probenecid · Goodman & Gilman',
      });
    }
  }

  // Statine: OATP1B1 / BCRP (Gemfibrozil, Ciclosporina) + limite FDA Simvastatina + Amlodipina
  const simvastatina = byId.get('simvastatina');
  const gemfibrozil = byId.get('gemfibrozil');
  if (simvastatina && gemfibrozil) {
    const simDose = doses[simvastatina.id] ?? 'standard';
    const gemDose = doses[gemfibrozil.id] ?? 'standard';
    extras.push({
      id: 'oatp1b1:gemfibrozil->simvastatina',
      enzyme: 'OATP1B1 / BCRP',
      modulator: gemfibrozil,
      substrate: simvastatina,
      modulatorDose: gemDose,
      substrateDose: simDose,
      modulatorRole: 'inhibitor',
      strength: 'strong',
      substrateWeight: 'primary',
      prodrugActivation: false,
      direction: 'increase',
      level: 'high',
      headline: en
        ? 'CONTRAINDICATED: Gemfibrozil strongly raises Simvastatin (rhabdomyolysis risk)'
        : 'CONTROINDICATA: Gemfibrozil alza moltissimo Simvastatina (rischio rabdomiolisi)',
      plainExplanation: en
        ? 'Gemfibrozil inhibits OATP1B1 hepatic uptake and glucuronidation of simvastatin acid, sharply increasing muscle toxicity and rhabdomyolysis risk (FDA contraindication; fenofibrate is safer if a fibrate is needed).'
        : 'Il gemfibrozil blocca il trasportatore epatico OATP1B1 e la glucuronidazione della simvastatina, moltiplicandone i livelli nel sangue e il rischio di grave danno muscolare (rabdomiolisi). Associazione controindicata da FDA/EMA.',
      doseCausalNote: en
        ? 'Contraindicated at any dose; physicians typically consider fenofibrate or a different statin.'
        : 'Controindicata a qualsiasi dosaggio: il medico valuta in genere fenofibrato o altra statina.',
      mechanism: `Gemfibrozil [${doseLabel(gemDose, lang)}] (OATP1B1 / UGT ↓) → Simvastatina [${doseLabel(simDose, lang)}]`,
      source: 'FDA Boxed Contraindication Zocor · EMA',
    });
  }

  const amlodipina = byId.get('amlodipina');
  if (simvastatina && amlodipina) {
    const simDose = doses[simvastatina.id] ?? 'standard';
    const amlDose = doses[amlodipina.id] ?? 'standard';
    extras.push({
      id: 'fda-cap:amlodipina->simvastatina',
      enzyme: 'CYP3A4',
      modulator: amlodipina,
      substrate: simvastatina,
      modulatorDose: amlDose,
      substrateDose: simDose,
      modulatorRole: 'inhibitor',
      strength: simDose === 'high' ? 'moderate' : 'weak',
      substrateWeight: 'primary',
      prodrugActivation: false,
      direction: 'increase',
      level: simDose === 'high' ? 'high' : 'moderate',
      headline: en
        ? 'FDA dose cap: Simvastatin must not exceed 20 mg/day with Amlodipine'
        : 'Limite FDA/EMA: con Amlodipina, Simvastatina non dovrebbe superare 20 mg/die',
      plainExplanation: en
        ? 'Amlodipine increases simvastatin exposure (~1.6–1.8×) via mild CYP3A4 competition, raising muscle-pain and myopathy risk at 40–80 mg/day.'
        : 'L’amlodipina aumenta moderatamente l’esposizione alla simvastatina (~1,6–1,8×), aumentando il rischio di dolori muscolari e miopatia se la simvastatina supera i 20 mg al giorno.',
      doseCausalNote:
        simDose === 'high'
          ? en
            ? 'High Simvastatin dose tier exceeds the FDA 20 mg/day cap with amlodipine — discuss lowering dose or switching statin (e.g. rosuvastatin/pravastatin).'
            : 'In fascia alta di Simvastatina si supera il tetto di sicurezza di 20 mg/die con amlodipina: da rivalutare col medico.'
          : en
            ? 'Verify exact mg dose does not exceed 20 mg/day and report any muscle weakness or dark urine.'
            : 'Verificare col medico che la dose di simvastatina non superi 20 mg/die e segnalare eventuali dolori muscolari.',
      mechanism: `Amlodipina [${doseLabel(amlDose, lang)}] → Simvastatina [${doseLabel(simDose, lang)}] (max 20 mg/die)`,
      source: 'FDA Drug Safety Communication Simvastatin',
    });
  }

  const ciclosporina = byId.get('ciclosporina');
  if (ciclosporina) {
    const cicDose = doses[ciclosporina.id] ?? 'standard';
    for (const statinId of ['rosuvastatina', 'pravastatina', 'atorvastatina', 'simvastatina'] as const) {
      const statin = byId.get(statinId);
      if (!statin) continue;
      const stDose = doses[statin.id] ?? 'standard';
      const stName = drugDisplayName(statin, lang);
      extras.push({
        id: `oatp1b1:ciclosporina->${statin.id}`,
        enzyme: 'OATP1B1 / BCRP',
        modulator: ciclosporina,
        substrate: statin,
        modulatorDose: cicDose,
        substrateDose: stDose,
        modulatorRole: 'inhibitor',
        strength: 'strong',
        substrateWeight: 'primary',
        prodrugActivation: false,
        direction: 'increase',
        level: 'high',
        headline: en
          ? `Cyclosporine multiplies ${stName} levels via OATP1B1/BCRP (myopathy risk)`
          : `Ciclosporina moltiplica i livelli di ${stName} via OATP1B1/BCRP (rischio muscolare)`,
        plainExplanation: en
          ? `Cyclosporine strongly blocks OATP1B1 and BCRP hepatic transporters, increasing ${stName} blood levels 5–10× even for non-CYP statins like rosuvastatin and pravastatin.`
          : `La ciclosporina blocca fortemente i trasportatori epatici OATP1B1 e BCRP, facendo salire di 5–10 volte i livelli di ${stName} (anche per statine non-CYP come rosuvastatina e pravastatina), con alto rischio di rabdomiolisi.`,
        doseCausalNote: en
          ? 'Simvastatin is contraindicated with cyclosporine; rosuvastatin is capped at 5 mg/day and other statins require strict specialist limits.'
          : 'Simvastatina è controindicata con ciclosporina; rosuvastatina ha un tetto rigido di 5 mg/die e serve stretto controllo specialistico.',
        mechanism: `Ciclosporina [${doseLabel(cicDose, lang)}] (OATP1B1/BCRP ↓) → ${stName} [${doseLabel(stDose, lang)}] (5–10×)`,
        source: 'FDA Statin Labels · AHA Scientific Statement',
      });
    }
  }

  // OATP1A2: Succo di pompelmo abbassa l'assorbimento di Fexofenadina e Bilastina
  const pompelmo = byId.get('pompelmo');
  if (pompelmo) {
    const pomDose = doses[pompelmo.id] ?? 'standard';
    for (const antiId of ['fexofenadina', 'bilastina'] as const) {
      const anti = byId.get(antiId);
      if (!anti) continue;
      const antiDose = doses[anti.id] ?? 'standard';
      const antiName = drugDisplayName(anti, lang);
      extras.push({
        id: `oatp1a2:pompelmo->${anti.id}`,
        enzyme: 'OATP1A2',
        modulator: pompelmo,
        substrate: anti,
        modulatorDose: pomDose,
        substrateDose: antiDose,
        modulatorRole: 'inducer',
        strength: 'moderate',
        substrateWeight: 'primary',
        prodrugActivation: false,
        direction: 'decrease',
        level: 'moderate',
        headline: en
          ? `Grapefruit juice lowers ${antiName} absorption (~30–50% via OATP1A2)`
          : `Il succo di pompelmo riduce l’assorbimento di ${antiName} (~30–50% via OATP1A2)`,
        plainExplanation: en
          ? `Unlike CYP3A4 drugs (which grapefruit raises), ${antiName} relies on the intestinal OATP1A2 uptake transporter: grapefruit, orange, or apple juice blocks uptake and cuts blood levels.`
          : `Al contrario di molti farmaci (che il pompelmo fa salire), ${antiName} usa il trasportatore intestinale OATP1A2 per entrare nel sangue: il succo di pompelmo (e altri succhi di frutta) ne blocca l’ingresso e ne riduce l’efficacia.`,
        doseCausalNote: en
          ? 'Take with plain water and separate fruit juices by at least 2–4 hours.'
          : 'Assumere con acqua naturale e distanziare i succhi di frutta di almeno 2–4 ore.',
        mechanism: `Pompelmo (OATP1A2 uptake ↓) → ${antiName} [${doseLabel(antiDose, lang)}] (-30–50%)`,
        source: 'FDA Drug Interaction Table · EMA SmPC',
      });
    }
  }

  // OCT2 / MATE1: Metformina + Cimetidina / Cotrimoxazolo
  const metformina = byId.get('metformina');
  if (metformina) {
    const metDose = doses[metformina.id] ?? 'standard';
    for (const octId of ['cimetidina', 'cotrimoxazolo'] as const) {
      const inh = byId.get(octId);
      if (!inh) continue;
      const inhDose = doses[inh.id] ?? 'standard';
      const inhName = drugDisplayName(inh, lang);
      extras.push({
        id: `oct2:${inh.id}->metformina`,
        enzyme: 'OCT2 / MATE1',
        modulator: inh,
        substrate: metformina,
        modulatorDose: inhDose,
        substrateDose: metDose,
        modulatorRole: 'inhibitor',
        strength: 'moderate',
        substrateWeight: 'primary',
        prodrugActivation: false,
        direction: 'increase',
        level: metDose === 'high' ? 'high' : 'moderate',
        headline: en
          ? `${inhName} raises Metformin levels (OCT2/MATE1 renal blockade)`
          : `${inhName} alza i livelli di Metformina (blocco renale OCT2/MATE1)`,
        plainExplanation: en
          ? `${inhName} inhibits renal OCT2/MATE1 tubular secretion of metformin, increasing blood concentrations (+30–50%) and raising lactic acidosis risk if kidney function is reduced.`
          : `${inhName} rallenta i trasportatori renali OCT2/MATE1 che eliminano la metformina, aumentandone i livelli nel sangue (+30–50%) e il rischio di disturbi GI o acidosi lattica se i reni sono affaticati.`,
        doseCausalNote: en
          ? 'Monitor blood glucose, GI symptoms, and renal function (eGFR) with your physician.'
          : 'Controllare tollerabilità, glicemia e funzione renale (creatinina/eGFR) col medico.',
        mechanism: `${inhName} [${doseLabel(inhDose, lang)}] (OCT2/MATE1 ↓) → Metformina [${doseLabel(metDose, lang)}]`,
        source: 'FDA Label Glucophage · Clinical Pharmacology',
      });
    }
  }

  // Xantina ossidasi: Azatioprina + Allopurinolo / Febuxostat (MIELOTOSSICITÀ FATALE!)
  const azatioprina = byId.get('azatioprina');
  if (azatioprina) {
    const azaDose = doses[azatioprina.id] ?? 'standard';
    for (const xoId of ['allopurinolo', 'febuxostat'] as const) {
      const xo = byId.get(xoId);
      if (!xo) continue;
      const xoDose = doses[xo.id] ?? 'standard';
      const xoName = drugDisplayName(xo, lang);
      extras.push({
        id: `xo:${xo.id}->azatioprina`,
        enzyme: 'Xantina ossidasi',
        modulator: xo,
        substrate: azatioprina,
        modulatorDose: xoDose,
        substrateDose: azaDose,
        modulatorRole: 'inhibitor',
        strength: 'strong',
        substrateWeight: 'primary',
        prodrugActivation: false,
        direction: 'increase',
        level: 'high',
        headline: en
          ? `CRITICAL: ${xoName} causes severe Azathioprine marrow toxicity`
          : `ALLERTA CRITICA: ${xoName} causa grave tossicità midollare con Azatioprina`,
        plainExplanation: en
          ? `${xoName} inhibits xanthine oxidase, blocking inactivation of azathioprine (6-mercaptopurine) and multiplying toxic levels 3–5× — risking life-threatening pancytopenia. Febuxostat is strictly contraindicated; allopurinol requires an immediate ~75% azathioprine dose cut under specialist blood-count monitoring.`
          : `${xoName} blocca la xantina ossidasi, impedendo lo smaltimento dell’azatioprina (6-mercaptopurina) e moltiplicandone la tossicità di 3–5 volte con rischio gravissimo di pancitopenia. Febuxostat è controindicato; con allopurinolo la dose di azatioprina va ridotta drasticamente (~75%) solo sotto stretto controllo specialistico ed emocromo.`,
        doseCausalNote: en
          ? 'Urgent specialist review required; never combine without an explicit reduced-dose protocol and frequent CBC monitoring.'
          : 'Richiede rivalutazione specialistica urgente e monitoraggio ravvicinato dell’emocromo.',
        mechanism: `${xoName} (xanthine oxidase ↓) → Azatioprina [${doseLabel(azaDose, lang)}] (3–5× toxic exposure)`,
        source: 'FDA Boxed Warning Imuran · EMA SmPC Adenuric/Zyloric',
      });
    }
  }

  // Paxlovid + Clopidogrel: riduzione metabolita attivo (40–69%)
  const paxlovid = byId.get('paxlovid');
  const clopidogrel = byId.get('clopidogrel');
  if (paxlovid && clopidogrel) {
    const paxDose = doses[paxlovid.id] ?? 'standard';
    const clopDose = doses[clopidogrel.id] ?? 'standard';
    extras.push({
      id: 'hepatic:paxlovid->clopidogrel',
      enzyme: 'Epatico',
      modulator: paxlovid,
      substrate: clopidogrel,
      modulatorDose: paxDose,
      substrateDose: clopDose,
      modulatorRole: 'inhibitor',
      strength: 'strong',
      substrateWeight: 'primary',
      prodrugActivation: true,
      direction: 'prodrug-reduced',
      level: 'high',
      headline: en
        ? 'Paxlovid (ritonavir) markedly impairs Clopidogrel activation (~40–69% drop)'
        : 'Paxlovid (ritonavir) riduce fortemente l’attivazione del Clopidogrel (-40–69%)',
      plainExplanation: en
        ? 'Ritonavir inhibits the CYP3A4/CYP2C19 bioactivation steps needed to convert clopidogrel into its active antiplatelet metabolite, raising stent-thrombosis or ischemic risk. NIH/FDA guidelines advise avoiding co-administration (prasugrel is often the preferred temporary alternative if no contraindication).'
        : 'Il ritonavir contenuto in Paxlovid frena la trasformazione del clopidogrel nella forma attiva (-40–69%), riducendo la protezione antiaggregante (rischio trombosi di stent). Le linee guida NIH/FDA sconsigliano l’associazione (il prasugrel è spesso l’alternativa preferita se non controindicato).',
      doseCausalNote: en
        ? 'Consult the cardiologist before starting Paxlovid in patients on clopidogrel.'
        : 'Consultare sempre il cardiologo prima di assumere Paxlovid durante terapia con clopidogrel.',
      mechanism: `Paxlovid (ritonavir) → Clopidogrel (active metabolite -40–69%)`,
      source: 'NIH COVID-19 Guidelines · FDA Label Paxlovid',
    });
  }

  // Levotiroxina + Induttori epatici (UGT / deiodinasi, non CYP3A4)
  const levotiroxina = byId.get('levotiroxina');
  if (levotiroxina) {
    const ltDose = doses[levotiroxina.id] ?? 'standard';
    for (const indId of ['carbamazepina', 'fenitoina', 'fenobarbital', 'primidone', 'rifampicina', 'iperico'] as const) {
      const inducer = byId.get(indId);
      if (!inducer) continue;
      const indDose = doses[inducer.id] ?? 'standard';
      const indName = drugDisplayName(inducer, lang);
      extras.push({
        id: `hepatic:${inducer.id}->levotiroxina`,
        enzyme: 'Epatico',
        modulator: inducer,
        substrate: levotiroxina,
        modulatorDose: indDose,
        substrateDose: ltDose,
        modulatorRole: 'inducer',
        strength: 'moderate',
        substrateWeight: 'primary',
        prodrugActivation: false,
        direction: 'decrease',
        level: ltDose === 'low' ? 'high' : 'moderate',
        headline: en
          ? `${indName} accelerates Levothyroxine clearance (may raise TSH)`
          : `${indName} accelera lo smaltimento della Levotiroxina (possibile rialzo TSH)`,
        plainExplanation: en
          ? `${indName} induces hepatic glucuronidation (UGT) and deiodination of levothyroxine, which can lower free T4 and push TSH upward over weeks.`
          : `${indName} accelera la glucuronidazione epatica (UGT) e il catabolismo della levotiroxina: nel giro di alcune settimane può ridurre la copertura tiroidea e far salire il TSH.`,
        doseCausalNote: en
          ? 'Recheck TSH 4–8 weeks after starting or stopping the hepatic inducer.'
          : 'Utile ricontrollare il TSH dopo 4–8 settimane dall’inizio o dalla sospensione dell’induttore.',
        mechanism: `${indName} (UGT / hepatic clearance ↑) → Levotiroxina [${doseLabel(ltDose, lang)}]`,
        source: 'EMA SmPC Eutirox · ATA Hypothyroidism Guidelines',
      });
    }

    // Estrogeni orali (TOS / pillola) + Levotiroxina -> rialzo TBG, fabbisogno T4 maggiore
    for (const estId of ['etinilestradiolo', 'estradiolo-tos'] as const) {
      const est = byId.get(estId);
      if (!est) continue;
      const estDose = doses[est.id] ?? 'standard';
      const estName = drugDisplayName(est, lang);
      extras.push({
        id: `hepatic:${est.id}->levotiroxina-tbg`,
        enzyme: 'Epatico',
        modulator: est,
        substrate: levotiroxina,
        modulatorDose: estDose,
        substrateDose: ltDose,
        modulatorRole: 'inducer',
        strength: 'moderate',
        substrateWeight: 'primary',
        prodrugActivation: false,
        direction: 'decrease',
        level: 'moderate',
        headline: en
          ? `${estName} raises TBG binding protein (may increase Levothyroxine requirement)`
          : `${estName} alza la proteina TBG (possibile rialzo del TSH con Levotiroxina)`,
        shortEffect: en
          ? 'Oral estrogens raise hepatic TBG, lowering free T4 fraction (transdermal estradiol has minimal effect)'
          : 'Gli estrogeni per bocca alzano la TBG epatica riducendo la quota libera di T4 (effetto minimo con cerotto/gel)',
        managementStrategy: en
          ? 'Recheck TSH and free T4 6–8 weeks after starting or stopping oral estrogens; transdermal HRT avoids this shift.'
          : 'Ricontrollare TSH e fT4 dopo 6–8 settimane dall’avvio o sospensione degli estrogeni orali; la via transdermica riduce questo effetto.',
        plainExplanation: en
          ? `Oral estrogens (${estName}) stimulate hepatic synthesis of thyroxine-binding globulin (TBG), binding more free T4 and potentially increasing Levothyroxine needs.`
          : `Gli estrogeni assunti per via orale (${estName}) stimolano la sintesi epatica della TBG, legando più quota libera di T4 e potendo far risalire il TSH.`,
        doseCausalNote: en
          ? 'Check TSH 6–8 weeks after initiating or modifying oral estrogen therapy.'
          : 'Utile controllo TSH/fT4 a 6–8 settimane dall’avvio o modifica della terapia estrogenica orale.',
        mechanism: `${estName} (TBG ↑) → Levotiroxina [${doseLabel(ltDose, lang)}] (free T4 ↓)`,
        source: 'EMA SmPC Eutirox · Endocrine Society Guidelines',
      });
    }
  }

  // Estradiolo (TOS) + Lamotrigina (UGT1A4)
  const estradioloTos = byId.get('estradiolo-tos');
  if (lamotrigina && estradioloTos) {
    const lamDose = doses[lamotrigina.id] ?? 'standard';
    const estDose = doses[estradioloTos.id] ?? 'standard';
    extras.push({
      id: 'ugt:estradiolo-tos->lamotrigina',
      enzyme: 'Epatico',
      modulator: estradioloTos,
      substrate: lamotrigina,
      modulatorDose: estDose,
      substrateDose: lamDose,
      modulatorRole: 'inducer',
      strength: estDose === 'low' ? 'weak' : 'moderate',
      substrateWeight: 'primary',
      prodrugActivation: false,
      direction: 'decrease',
      level: estDose === 'high' ? 'high' : 'moderate',
      headline: en
        ? 'Oral Estradiol (HRT) can lower Lamotrigine levels via UGT1A4 induction'
        : 'Estradiolo (TOS orale) può abbassare i livelli di Lamotrigina (UGT1A4)',
      shortEffect: en
        ? 'Oral estradiol induces UGT1A4 and lowers Lamotrigine exposure (transdermal gel/patch has much smaller effect)'
        : 'L’estradiolo orale stimola UGT1A4 e riduce i livelli di Lamotrigina (molto meno con gel/cerotto transdermico)',
      managementStrategy: en
        ? 'Prefer transdermal estradiol when feasible, or monitor lamotrigine levels and clinical stability with the specialist.'
        : 'Valutare col medico la via transdermica oppure monitorare risposta clinica e lamotriginemia.',
      plainExplanation: en
        ? 'Like combined oral contraceptives, oral estradiol induces hepatic UGT1A4 glucuronidation and accelerates lamotrigine elimination; transdermal estradiol avoids first-pass hepatic induction.'
        : 'Come la pillola, l’estradiolo per bocca stimola UGT1A4 nel fegato accelerando lo smaltimento della lamotrigina; gel e cerotti transdermici hanno un impatto molto più contenuto.',
      doseCausalNote: en
        ? 'Impact scales with oral dose; review with neurologist/psychiatrist when starting or stopping HRT.'
        : 'Effetto più marcato alle dosi orali alte: da condividere con neurologo/psichiatra all’avvio o sospensione della TOS.',
      mechanism: `Estradiolo (TOS) [${doseLabel(estDose, lang)}] (UGT1A4 ↑) → Lamotrigina [${doseLabel(lamDose, lang)}]`,
      source: 'FDA Label Lamictal · EMA SmPC · Endocrine Society',
    });
  }

  // Androgeni / Steroidi anabolizzanti & Liotironina (T3) + Anticoagulanti cumarinici (Warfarin / Acenocumarolo)
  const vkaList = ['warfarin', 'acenocumarolo']
    .map((id) => byId.get(id))
    .filter((d): d is Drug => Boolean(d));

  if (vkaList.length > 0) {
    const aasVkaIds = [
      'testosterone',
      'nandrolone',
      'oxandrolone',
      'stanozololo',
      'metandienone',
      'trenbolone',
      'boldenone',
      'drostanolone',
      'dhea',
    ] as const;

    for (const aasId of aasVkaIds) {
      const aas = byId.get(aasId);
      if (!aas) continue;
      const aasDose = doses[aas.id] ?? 'standard';
      const aasName = drugDisplayName(aas, lang);
      const is17Alpha = ['oxandrolone', 'stanozololo', 'metandienone'].includes(aas.id);
      for (const vka of vkaList) {
        const vkaDose = doses[vka.id] ?? 'standard';
        const vkaName = drugDisplayName(vka, lang);
        extras.push({
          id: `hepatic:${aas.id}->${vka.id}`,
          enzyme: 'Epatico',
          modulator: aas,
          substrate: vka,
          modulatorDose: aasDose,
          substrateDose: vkaDose,
          modulatorRole: 'inhibitor',
          strength: is17Alpha ? 'strong' : 'moderate',
          substrateWeight: 'primary',
          prodrugActivation: false,
          direction: 'increase',
          level: aas.id === 'dhea' && aasDose === 'low' ? 'moderate' : 'high',
          headline: en
            ? `${aasName} markedly potentiates ${vkaName} (high INR / bleeding risk)`
            : `${aasName} potenzia fortemente ${vkaName} (picchi di INR e rischio emorragico)`,
          shortEffect: is17Alpha
            ? en
              ? `17α-alkylated oral steroid sharply increases ${vkaName} effect (FDA warning: INR spikes & major bleeding)`
              : `Steroide orale 17α-alchilato amplifica moltissimo ${vkaName} (avvertenza FDA: picchi gravi di INR ed emorragie)`
            : en
              ? `Androgens increase clotting-factor catabolism and sensitivity to ${vkaName} (INR rise)`
              : `Gli androgeni accelerano il catabolismo dei fattori della coagulazione e alzano l’INR con ${vkaName}`,
          managementStrategy: en
            ? `Monitor INR closely (often within 3–7 days) whenever starting, changing, or stopping ${aasName}; clinician may need to cut ${vkaName} dose substantially.`
            : `Controllare l’INR in modo ravvicinato (entro pochi giorni) a ogni avvio, cambio dose o sospensione di ${aasName}; il medico può dover ridurre sensibilmente ${vkaName}.`,
          plainExplanation: en
            ? `Anabolic-androgenic steroids (${aasName}) inhibit S-warfarin metabolism (especially oral 17α-alkylated agents such as oxandrolone/stanozolol) and increase vitamin K-dependent clotting factor breakdown, causing steep INR spikes and bleeding.`
            : `Testosterone e steroidi anabolizzanti (${aasName}) aumentano il catabolismo dei fattori della coagulazione e, specie i 17α-alchilati orali come oxandrolone e stanozololo, frenano lo smaltimento del ${vkaName} provocando picchi pericolosi di INR.`,
          doseCausalNote: en
            ? 'Risk rises sharply at supraphysiologic/bodybuilding doses; monitor INR and signs of bruising or bleeding.'
            : 'Il rischio cresce molto alle dosi sovrafisiologiche da palestra: monitorare INR ed eventuali lividi o sanguinamenti.',
          mechanism: `${aasName} [${doseLabel(aasDose, lang)}] (clotting factor catabolism ↑ / CYP2C9 ↓) → ${vkaName} [${doseLabel(vkaDose, lang)}]`,
          source: 'FDA Label Oxandrin/Testosterone · Endocrine Society · AIFA',
        });
      }
    }

    const liotironina = byId.get('liotironina');
    if (liotironina) {
      const t3Dose = doses[liotironina.id] ?? 'standard';
      for (const vka of vkaList) {
        const vkaDose = doses[vka.id] ?? 'standard';
        const vkaName = drugDisplayName(vka, lang);
        extras.push({
          id: `hepatic:liotironina->${vka.id}`,
          enzyme: 'Epatico',
          modulator: liotironina,
          substrate: vka,
          modulatorDose: t3Dose,
          substrateDose: vkaDose,
          modulatorRole: 'inhibitor',
          strength: t3Dose === 'high' ? 'strong' : 'moderate',
          substrateWeight: 'primary',
          prodrugActivation: false,
          direction: 'increase',
          level: 'high',
          headline: en
            ? `Liothyronine (T3) potentiates ${vkaName} (accelerated clotting-factor breakdown)`
            : `Liotironina (T3) potenzia l’effetto di ${vkaName} (rialzo INR)`,
          shortEffect: en
            ? `Active T3 hormone accelerates breakdown of vitamin K clotting factors, raising INR and bleeding risk`
            : `L’ormone tiroideo attivo T3 accelera il consumo dei fattori della coagulazione, alzando INR e rischio emorragico`,
          managementStrategy: en
            ? `Check INR promptly after starting or adjusting T3; physician may reduce ${vkaName} dose.`
            : `Controllare l’INR in tempi brevi dopo l’avvio o ogni cambio dose di T3; il medico può ridurre ${vkaName}.`,
          plainExplanation: en
            ? `Thyroid hormones (especially fast-acting T3) accelerate catabolism of vitamin K-dependent clotting factors (II, VII, IX, X), markedly increasing sensitivity to ${vkaName}.`
            : `Gli ormoni tiroidei (soprattutto la liotironina T3, ad azione rapida) accelerano il ricambio dei fattori della coagulazione vitamina K-dipendenti, potenziando ${vkaName}.`,
          doseCausalNote: en
            ? 'Higher or supraphysiologic T3 doses sharply amplify bleeding risk.'
            : 'Le dosi medio-alte o usate fuori indicazione per dimagrire amplificano sensibilmente il rischio emorragico.',
          mechanism: `Liotironina (T3) [${doseLabel(t3Dose, lang)}] (clotting factor catabolism ↑) → ${vkaName} [${doseLabel(vkaDose, lang)}]`,
          source: 'AIFA SmPC Ti-Tre · FDA Label Cytomel',
        });
      }
    }
  }

  // Tamoxifene + Inibitori aromatasi (Anastrozolo / Letrozolo): calo esposizione AI
  const tamoxifene = byId.get('tamoxifene');
  if (tamoxifene) {
    const tamDose = doses[tamoxifene.id] ?? 'standard';
    for (const aiId of ['anastrozolo', 'letrozolo'] as const) {
      const ai = byId.get(aiId);
      if (!ai) continue;
      const aiDose = doses[ai.id] ?? 'standard';
      const aiName = drugDisplayName(ai, lang);
      const dropPct = ai.id === 'letrozolo' ? '~38%' : '~27%';
      extras.push({
        id: `hepatic:tamoxifene->${ai.id}`,
        enzyme: 'Epatico',
        modulator: tamoxifene,
        substrate: ai,
        modulatorDose: tamDose,
        substrateDose: aiDose,
        modulatorRole: 'inducer',
        strength: 'moderate',
        substrateWeight: 'primary',
        prodrugActivation: false,
        direction: 'decrease',
        level: 'moderate',
        headline: en
          ? `Tamoxifen lowers ${aiName} blood levels (${dropPct}) without added benefit`
          : `Tamoxifene riduce i livelli di ${aiName} (${dropPct}) senza beneficio aggiuntivo`,
        shortEffect: en
          ? `Co-administration cuts ${aiName} exposure by ${dropPct} (ATAC/BIG trials advise against combining)`
          : `L’associazione abbassa l’esposizione di ${aiName} del ${dropPct} (schede FDA/EMA ne sconsigliano l’uso congiunto)`,
        managementStrategy: en
          ? 'Avoid combining tamoxifen with non-steroidal aromatase inhibitors unless specifically directed by an oncologist.'
          : 'Evitare l’associazione tra tamoxifene e inibitori dell’aromatasi salvo diversa indicazione specialistica.',
        plainExplanation: en
          ? `Clinical trials showed tamoxifen reduces plasma concentrations of ${aiName} by roughly ${dropPct} and provides no efficacy advantage over monotherapy.`
          : `Gli studi clinici (ATAC/EMA) mostrano che il tamoxifene riduce le concentrazioni di ${aiName} di circa il ${dropPct} senza migliorare l’efficacia.`,
        doseCausalNote: en
          ? 'Review endocrine regimen with the prescribing specialist.'
          : 'Rivedere la combinazione anti-estrogenica con lo specialista.',
        mechanism: `Tamoxifene → ${aiName} (${dropPct} plasma levels)`,
        source: 'FDA Label Arimidex/Femara · EMA SmPC',
      });
    }
  }

  // Somatropina (GH) + Glucocorticoidi (11β-HSD1) & Levotiroxina (T4 -> T3)
  const somatropina = byId.get('somatropina');
  if (somatropina) {
    const ghDose = doses[somatropina.id] ?? 'standard';
    for (const cortId of ['idrocortisone', 'prednisone', 'desametasone', 'betametasone'] as const) {
      const cort = byId.get(cortId);
      if (!cort) continue;
      const cortDose = doses[cort.id] ?? 'standard';
      const cortName = drugDisplayName(cort, lang);
      extras.push({
        id: `hepatic:somatropina->${cort.id}`,
        enzyme: 'Epatico',
        modulator: somatropina,
        substrate: cort,
        modulatorDose: ghDose,
        substrateDose: cortDose,
        modulatorRole: 'inducer',
        strength: 'moderate',
        substrateWeight: 'primary',
        prodrugActivation: false,
        direction: 'decrease',
        level: cort.id === 'idrocortisone' ? 'high' : 'moderate',
        headline: en
          ? `Somatropin (GH) reduces active cortisol regeneration (11β-HSD1) with ${cortName}`
          : `Somatropina (GH) riduce la quota attiva di cortisolo con ${cortName} (11β-HSD1)`,
        shortEffect: en
          ? 'GH inhibits 11β-HSD1 and can unmask adrenal insufficiency or lower glucocorticoid coverage'
          : 'Il GH inibisce l’enzima 11β-HSD1 e può smascherare un’insufficienza surrenalica o richiedere più cortisonico',
        managementStrategy: en
          ? 'Endocrinologist should monitor morning cortisol and symptoms of fatigue/hypotension when starting or raising GH.'
          : 'Con l’endocrinologo conviene monitorare cortisolemia e sintomi di astenia/ipotensione all’avvio o aumento del GH.',
        plainExplanation: en
          ? `Growth hormone inhibits hepatic 11β-HSD1 conversion of inactive cortisone to active cortisol, which can precipitate adrenal insufficiency in patients on replacement therapy (${cortName}).`
          : `L’ormone della crescita inibisce la conversione epatica da cortisone in cortisolo attivo (11β-HSD1), potendo ridurre l’efficacia sostitutiva di ${cortName}.`,
        doseCausalNote: en
          ? 'Most clinically critical in hypopituitarism/Addison patients receiving replacement glucocorticoids.'
          : 'Particolarmente importante nei pazienti in terapia sostitutiva surrenalica.',
        mechanism: `Somatropina (11β-HSD1 ↓) → ${cortName} [${doseLabel(cortDose, lang)}]`,
        source: 'EMA SmPC Genotropin · Endocrine Society Guidelines',
      });
    }

    if (levotiroxina) {
      const ltDose = doses[levotiroxina.id] ?? 'standard';
      extras.push({
        id: 'hepatic:somatropina->levotiroxina',
        enzyme: 'Epatico',
        modulator: somatropina,
        substrate: levotiroxina,
        modulatorDose: ghDose,
        substrateDose: ltDose,
        modulatorRole: 'inducer',
        strength: 'moderate',
        substrateWeight: 'primary',
        prodrugActivation: false,
        direction: 'decrease',
        level: 'moderate',
        headline: en
          ? 'Somatropin (GH) shifts T4→T3 conversion (may unmask hypothyroidism on Levothyroxine)'
          : 'Somatropina (GH) modifica il ricambio T4→T3 (possibile calo di fT4 con Levotiroxina)',
        shortEffect: en
          ? 'GH accelerates peripheral conversion of T4 to T3 and can lower free T4 levels'
          : 'Il GH accelera la conversione periferica da T4 a T3 e può abbassare i livelli di fT4',
        managementStrategy: en
          ? 'Monitor TSH and free T4 after starting or adjusting GH therapy.'
          : 'Controllare TSH e fT4 dopo l’avvio o il cambio dose della somatropina.',
        plainExplanation: en
          ? 'Starting growth hormone increases peripheral deiodination of T4 to T3, occasionally revealing central hypothyroidism or requiring higher levothyroxine doses.'
          : 'L’avvio del GH aumenta la deiodinazione periferica di T4 in T3 e può rendere necessario un adeguamento della levotiroxina.',
        doseCausalNote: en
          ? 'Recheck thyroid panel (TSH, fT4) 4–8 weeks after GH dose changes.'
          : 'Utile controllo di TSH e fT4 a 4–8 settimane dai cambi di dosaggio del GH.',
        mechanism: `Somatropina (T4→T3 shift) → Levotiroxina [${doseLabel(ltDose, lang)}]`,
        source: 'EMA SmPC Genotropin · Endocrine Society Guidelines',
      });
    }
  }

  // Tirzepatide + Contraccettivo orale (avvertenza esplicita FDA/EMA su calo Cmax/AUC)
  const tirzepatide = byId.get('tirzepatide');
  const etinilForGip = byId.get('etinilestradiolo');
  if (tirzepatide && etinilForGip) {
    const tirzDose = doses[tirzepatide.id] ?? 'standard';
    const etDose = doses[etinilForGip.id] ?? 'standard';
    extras.push({
      id: 'gastric:tirzepatide->etinilestradiolo',
      enzyme: 'Epatico',
      modulator: tirzepatide,
      substrate: etinilForGip,
      modulatorDose: tirzDose,
      substrateDose: etDose,
      modulatorRole: 'inducer',
      strength: 'strong',
      substrateWeight: 'primary',
      prodrugActivation: false,
      direction: 'decrease',
      level: 'high',
      headline: en
        ? 'Tirzepatide reduces oral contraceptive absorption (FDA/EMA label warning)'
        : 'Tirzepatide riduce l’assorbimento della pillola anticoncezionale (avvertenza FDA/EMA)',
      shortEffect: en
        ? 'Delayed gastric emptying lowers oral contraceptive Cmax by ~55–66% and AUC by ~20%'
        : 'Lo svuotamento gastrico rallentato riduce picco (-55–66%) ed esposizione (-20%) della pillola orale',
      managementStrategy: en
        ? 'FDA/EMA labels advise switching to a non-oral contraceptive or adding a barrier method for 4 weeks after initiation and after each dose escalation.'
        : 'Le schede FDA/EMA indicano di valutare un metodo non orale o aggiungere un metodo barriera per 4 settimane all’avvio e dopo ogni aumento di dose.',
      plainExplanation: en
        ? 'Tirzepatide significantly slows gastric emptying during treatment initiation and dose escalations, measurably reducing exposure to oral hormonal contraceptives.'
        : 'Tirzepatide rallenta sensibilmente lo svuotamento gastrico soprattutto all’inizio e a ogni salita di dosaggio, riducendo l’efficacia dei contraccettivi orali.',
      doseCausalNote: en
        ? 'Highest risk during the first 4 weeks of starting tirzepatide and for 4 weeks following every upward dose titration.'
        : 'Rischio maggiore nelle 4 settimane dall’inizio e per 4 settimane dopo ogni incremento di dosaggio.',
      mechanism: `Tirzepatide [${doseLabel(tirzDose, lang)}] (gastric emptying ↓) → Etinilestradiolo (AUC -20%, Cmax -55–66%)`,
      source: 'FDA Label Mounjaro · EMA SmPC Tirzepatide',
    });
  }

  // Ginseng (Panax) + Warfarin / Acenocumarolo: riduzione documentata INR (RCT Yuan et al.)
  const ginseng = byId.get('ginseng');
  if (ginseng && vkaList.length > 0) {
    const gDose = doses[ginseng.id] ?? 'standard';
    for (const vka of vkaList) {
      const vkaDose = doses[vka.id] ?? 'standard';
      const vkaName = drugDisplayName(vka, lang);
      extras.push({
        id: `hepatic:ginseng->${vka.id}`,
        enzyme: 'Epatico',
        modulator: ginseng,
        substrate: vka,
        modulatorDose: gDose,
        substrateDose: vkaDose,
        modulatorRole: 'inducer',
        strength: 'moderate',
        substrateWeight: 'primary',
        prodrugActivation: false,
        direction: 'decrease',
        level: 'moderate',
        headline: en
          ? `Panax ginseng may lower ${vkaName} efficacy (INR drop)`
          : `Ginseng (Panax) può ridurre l’efficacia di ${vkaName} (calo INR)`,
        shortEffect: en
          ? `Randomized clinical trial showed modest INR reduction with Panax ginseng`
          : `Studi clinici randomizzati mostrano un calo dell’INR con estratti di Ginseng`,
        managementStrategy: en
          ? `Monitor INR when starting or stopping ginseng supplements; consider avoiding unstandardized herbal extracts during ${vkaName} therapy.`
          : `Controllare l’INR se si inizia o si sospende il ginseng; valutare col medico di evitare integratori non standardizzati durante terapia con ${vkaName}.`,
        plainExplanation: en
          ? `Panax ginseng has been shown in controlled human trials (Yuan et al., Ann Intern Med) to modestly accelerate ${vkaName} clearance and lower INR, potentially reducing clot protection.`
          : `Il ginseng coreano (Panax ginseng) ha mostrato in studi clinici controllati una riduzione dell’INR con ${vkaName}, riducendo la protezione anticoagulante.`,
        doseCausalNote: en
          ? 'Standardized concentrated extracts carry higher risk of INR fluctuation.'
          : 'Gli estratti concentrati ad alto dosaggio aumentano il rischio di oscillazioni dell’INR.',
        mechanism: `Ginseng [${doseLabel(gDose, lang)}] (clearance ↑) → ${vkaName} (INR ↓)`,
        source: 'NIH NCCIH · Yuan et al. Ann Intern Med · EMA HMPC',
      });
    }
  }

  // Metanfetamina + Topiramato (alcalinizzazione urinaria rallenta escrezione renale)
  const metanfetamina = byId.get('metanfetamina');
  const topiramatoForMeth = byId.get('topiramato');
  if (metanfetamina && topiramatoForMeth) {
    const topDose = doses[topiramatoForMeth.id] ?? 'standard';
    const methDose = doses[metanfetamina.id] ?? 'standard';
    extras.push({
      id: 'renal:topiramato->metanfetamina',
      enzyme: 'Renale / pH',
      modulator: topiramatoForMeth,
      substrate: metanfetamina,
      modulatorDose: topDose,
      substrateDose: methDose,
      modulatorRole: 'inhibitor',
      strength: topDose === 'high' ? 'strong' : 'moderate',
      substrateWeight: 'primary',
      prodrugActivation: false,
      direction: 'increase',
      level: 'high',
      headline: en
        ? 'Topiramate slows renal elimination of Methamphetamine (alkaline urine)'
        : 'Topiramato rallenta lo smaltimento renale della Metanfetamina (pH urinario)',
      shortEffect: en
        ? 'Carbonic anhydrase inhibition raises urine pH and markedly prolongs methamphetamine half-life and toxicity'
        : 'Le urine più alcaline prolungano molto la permanenza della metanfetamina nel sangue e la sua tossicità cardiaca/neurologica',
      managementStrategy: en
        ? 'High cardiovascular and neuropsychiatric toxicity risk; avoid combination and seek clinical support if palpitations, chest pain, or agitation occur.'
        : 'Alto rischio di tossicità cardiaca e neurologica prolungata: evitare l’associazione e rivolgersi a un medico in caso di agitazione, dolore toracico o tachicardia.',
      plainExplanation: en
        ? 'Like amphetamine, methamphetamine is a weak base whose kidney elimination slows sharply when topiramate alkalinizes the urine.'
        : 'Come l’anfetamina, la metanfetamina è una base debole: il topiramato rende le urine più alcaline e rallenta nettamente la sua eliminazione renale.',
      doseCausalNote: en
        ? 'Prolonged exposure increases arrhythmia, hypertension, and psychosis risks.'
        : 'L’accumulo prolungato amplifica i rischi di aritmie, picchi pressori e agitazione severa.',
      mechanism: `Topiramato (pH urinario ↑) → Metanfetamina (escrezione renale ↓)`,
      source: 'FDA Label Desoxyn / Topamax · Clinical Toxicology',
    });
  }

  return extras.map(finalizeSpecialInteraction);
}

/**
 * Tabella curata delle coppie farmaco-gene con evidenza ufficiale CPIC® o FDA PGx Table.
 * Evita di attribuire erroneamente la fonte «CPIC» a substrati privi di linea guida specifica.
 */
interface CuratedPgxEntry {
  tier: EvidenceTier;
  ref: SourceRef;
  sourceLabel: string;
  guidanceIt?: string;
  guidanceEn?: string;
  onlyPhenotypes?: MetabolizerPhenotype[];
}

const CURATED_PGX_RULES: Record<string, CuratedPgxEntry> = {
  // CYP2D6 — Linee guida CPIC® ufficiali
  'CYP2D6:codeina': {
    tier: 'cpic-guideline',
    ref: OFFICIAL_SOURCES.CPIC_OPIOIDS_2021,
    sourceLabel: 'CPIC® Opioid Guideline (2021) · FDA',
    guidanceIt:
      'In PM (scarsa analgesia) e UM (rischio tossicità da rapida conversione in morfina), CPIC suggerisce di valutare un analgesico non dipendente da CYP2D6.',
    guidanceEn:
      'In PM (poor pain relief) and UM (rapid morphine toxicity risk), CPIC suggests considering a non-CYP2D6 analgesic.',
  },
  'CYP2D6:tramadolo': {
    tier: 'cpic-guideline',
    ref: OFFICIAL_SOURCES.CPIC_OPIOIDS_2021,
    sourceLabel: 'CPIC® Opioid Guideline (2021) · FDA',
    guidanceIt:
      'In PM (efficacia ridotta) e UM (rischio tossicità oppioide), CPIC suggerisce di valutare un analgesico alternativo non CYP2D6.',
    guidanceEn:
      'In PM (reduced efficacy) and UM (opioid toxicity risk), CPIC suggests considering a non-CYP2D6 analgesic.',
  },
  'CYP2D6:tamoxifene': {
    tier: 'cpic-guideline',
    ref: OFFICIAL_SOURCES.CPIC_TAMOXIFEN_2018,
    sourceLabel: 'CPIC® Tamoxifen Guideline (2018)',
    guidanceIt:
      'In PM/IM la formazione di endoxifene può ridursi: valutare in oncologia alternative (es. inibitori dell’aromatasi in post-menopausa) o adeguamento guidato dallo specialista.',
    guidanceEn:
      'In PM/IM, endoxifen formation may decline: discuss oncology alternatives (e.g. aromatase inhibitor if postmenopausal) or specialist-guided dosing.',
    onlyPhenotypes: ['PM', 'IM'],
  },
  'CYP2D6:atomoxetina': {
    tier: 'cpic-guideline',
    ref: OFFICIAL_SOURCES.CPIC_ATOMOXETINE_2019,
    sourceLabel: 'CPIC® Atomoxetine Guideline (2019)',
    guidanceIt:
      'In PM l’esposizione aumenta nettamente: CPIC suggerisce avvio prudente e titolazione lenta monitorando frequenza cardiaca, pressione e tollerabilità.',
    guidanceEn:
      'In PM exposure increases markedly: CPIC suggests cautious initiation and slower titration while monitoring pulse, BP, and tolerability.',
  },
  'CYP2D6:paroxetina': {
    tier: 'cpic-guideline',
    ref: OFFICIAL_SOURCES.CPIC_SSRI_2023,
    sourceLabel: 'CPIC® SSRI Guideline (2023)',
    guidanceIt:
      'In PM valutare dose iniziale ridotta (~50%) o SSRI alternativo; in UM valutare SSRI non dipendente da CYP2D6 se risposta insufficiente.',
    guidanceEn:
      'In PM consider ~50% lower starting dose or alternative SSRI; in UM consider non-CYP2D6 SSRI if response is inadequate.',
  },
  'CYP2D6:fluvoxamina': {
    tier: 'cpic-guideline',
    ref: OFFICIAL_SOURCES.CPIC_SSRI_2023,
    sourceLabel: 'CPIC® SSRI Guideline (2023)',
    guidanceIt:
      'In PM valutare riduzione prudenziale della dose (25–50%) o alternativa in base alla tollerabilità clinica.',
    guidanceEn:
      'In PM consider a 25–50% dose reduction or alternative based on clinical tolerability.',
    onlyPhenotypes: ['PM', 'IM'],
  },
  'CYP2D6:venlafaxina': {
    tier: 'cpic-guideline',
    ref: OFFICIAL_SOURCES.CPIC_SSRI_2023,
    sourceLabel: 'CPIC® SSRI/SNRI Guideline (2023)',
    guidanceIt:
      'In PM cambia il rapporto venlafaxina/O-desmetilvenlafaxina con più effetti avversi: valutare alternativa (es. desvenlafaxina) o monitoraggio attento.',
    guidanceEn:
      'In PM the parent/metabolite ratio shifts with higher side-effect sensitivity: consider an alternative (e.g. desvenlafaxine) or closer monitoring.',
    onlyPhenotypes: ['PM', 'IM'],
  },
  'CYP2D6:vortioxetina': {
    tier: 'cpic-guideline',
    ref: OFFICIAL_SOURCES.CPIC_SSRI_2023,
    sourceLabel: 'CPIC® SSRI Guideline (2023) · FDA',
    guidanceIt:
      'In PM considerare una riduzione del ~50% della dose target (tetto tipico 10 mg/die per FDA/CPIC) o un antidepressivo alternativo.',
    guidanceEn:
      'In PM consider ~50% lower target dose (FDA/CPIC typical cap 10 mg/day) or an alternative antidepressant.',
    onlyPhenotypes: ['PM', 'IM'],
  },
  'CYP2D6:fluoxetina': {
    tier: 'cpic-guideline',
    ref: OFFICIAL_SOURCES.CPIC_SSRI_2023,
    sourceLabel: 'CPIC® SSRI Guideline (2023)',
    guidanceIt:
      'CPIC 2023 non prevede un taglio di dose obbligatorio (la norfluoxetina compensa in parte): monitorare tollerabilità e valutare il quadro clinico.',
    guidanceEn:
      'CPIC 2023 notes no mandatory dose change (active norfluoxetine compensates partially): monitor clinical tolerability.',
    onlyPhenotypes: ['PM'],
  },
  'CYP2D6:ondansetron': {
    tier: 'cpic-guideline',
    ref: OFFICIAL_SOURCES.CPIC_ONDANSETRON_2017,
    sourceLabel: 'CPIC® Antiemetics Guideline (2017)',
    guidanceIt:
      'In UM l’efficacia antiemetica può ridursi: valutare un antiemetico alternativo non CYP2D6 (es. granisetron). In PM/IM non servono modifiche.',
    guidanceEn:
      'In UM antiemetic efficacy may decline: consider an alternative not reliant on CYP2D6 (e.g. granisetron). No change needed in PM/IM.',
    onlyPhenotypes: ['UM'],
  },
  'CYP2D6:amitriptilina': {
    tier: 'cpic-guideline',
    ref: OFFICIAL_SOURCES.CPIC_TCA_2016,
    sourceLabel: 'CPIC® TCA Guideline (2016)',
    guidanceIt:
      'In PM/UM valutare alternativa non-TCA oppure aggiustamento dose guidato da monitoraggio plasmatico (TDM) e quadro clinico.',
    guidanceEn:
      'In PM/UM consider a non-TCA alternative or dose adjustment guided by therapeutic drug monitoring (TDM) and clinical response.',
  },
  'CYP2D6:nortriptilina': {
    tier: 'cpic-guideline',
    ref: OFFICIAL_SOURCES.CPIC_TCA_2016,
    sourceLabel: 'CPIC® TCA Guideline (2016)',
    guidanceIt:
      'In PM valutare riduzione dose (~50%) o alternativa con TDM; in UM valutare alternativa se risposta insufficiente.',
    guidanceEn:
      'In PM consider ~50% dose reduction or alternative with TDM; in UM consider alternative if response is poor.',
  },
  'CYP2D6:clomipramina': {
    tier: 'cpic-guideline',
    ref: OFFICIAL_SOURCES.CPIC_TCA_2016,
    sourceLabel: 'CPIC® TCA Guideline (2016)',
    guidanceIt:
      'Valutare riduzione prudenziale (~25–50% in PM/IM) o alternativa con supporto del TDM.',
    guidanceEn:
      'Consider prudent dose reduction (~25–50% in PM/IM) or alternative supported by TDM.',
  },
  'CYP2D6:imipramina': {
    tier: 'cpic-guideline',
    ref: OFFICIAL_SOURCES.CPIC_TCA_2016,
    sourceLabel: 'CPIC® TCA Guideline (2016)',
    guidanceIt:
      'In PM/UM valutare alternativa non-TCA oppure adeguamento dose con TDM.',
    guidanceEn:
      'In PM/UM consider a non-TCA alternative or dose adjustment with TDM.',
  },
  'CYP2D6:doxepina': {
    tier: 'cpic-guideline',
    ref: OFFICIAL_SOURCES.CPIC_TCA_2016,
    sourceLabel: 'CPIC® TCA Guideline (2016)',
    guidanceIt:
      'In PM/UM valutare riduzione prudenziale o alternativa con monitoraggio clinico.',
    guidanceEn:
      'In PM/UM consider prudent dose adjustment or alternative with clinical monitoring.',
  },
  'CYP2D6:trimipramina': {
    tier: 'cpic-guideline',
    ref: OFFICIAL_SOURCES.CPIC_TCA_2016,
    sourceLabel: 'CPIC® TCA Guideline (2016)',
    guidanceIt:
      'In PM/UM valutare riduzione prudenziale o alternativa con monitoraggio clinico.',
    guidanceEn:
      'In PM/UM consider prudent dose adjustment or alternative with clinical monitoring.',
  },
  // CYP2D6 — FDA Table of Pharmacogenetic Associations
  'CYP2D6:aripiprazolo': {
    tier: 'fda-pgx',
    ref: OFFICIAL_SOURCES.FDA_PGX,
    sourceLabel: 'FDA Table of PGx Associations (2024)',
    guidanceIt:
      'In PM la scheda FDA indica di valutare una riduzione al 50% della dose abituale, modulata in base alla risposta clinica.',
    guidanceEn:
      'In PM, FDA labeling advises considering 50% of usual dose, adjusted to clinical response.',
    onlyPhenotypes: ['PM', 'IM'],
  },
  'CYP2D6:brexpiprazolo': {
    tier: 'fda-pgx',
    ref: OFFICIAL_SOURCES.FDA_PGX,
    sourceLabel: 'FDA Table of PGx Associations (2024)',
    guidanceIt:
      'In PM valutare riduzione al 50% della dose target (scheda FDA) con monitoraggio della tollerabilità.',
    guidanceEn:
      'In PM consider 50% of target dose (FDA label) with tolerability monitoring.',
    onlyPhenotypes: ['PM', 'IM'],
  },
  'CYP2D6:risperidone': {
    tier: 'fda-pgx',
    ref: OFFICIAL_SOURCES.FDA_PGX,
    sourceLabel: 'FDA Table of PGx Associations (2024)',
    guidanceIt:
      'In PM/UM monitorare con attenzione sintomi extrapiramidali o risposta clinica e valutare adeguamento dose/TDM.',
    guidanceEn:
      'In PM/UM monitor closely for extrapyramidal effects or efficacy and consider dose adjustment/TDM.',
  },
  'CYP2D6:metoprololo': {
    tier: 'fda-pgx',
    ref: OFFICIAL_SOURCES.FDA_PGX,
    sourceLabel: 'FDA Table of PGx Associations (2024)',
    guidanceIt:
      'In PM maggiore rischio di bradicardia/ipotensione: iniziare con dosi basse e titolare su frequenza cardiaca e pressione.',
    guidanceEn:
      'In PM higher risk of bradycardia/hypotension: initiate low and titrate by heart rate and BP.',
    onlyPhenotypes: ['PM', 'IM'],
  },
  'CYP2D6:propafenone': {
    tier: 'fda-pgx',
    ref: OFFICIAL_SOURCES.FDA_PGX,
    sourceLabel: 'FDA Table of PGx Associations (2024)',
    guidanceIt:
      'In PM l’esposizione sale sensibilmente: valutare monitoraggio ECG e revisione cardiologica della dose.',
    guidanceEn:
      'In PM exposure rises markedly: consider ECG monitoring and cardiology dose review.',
    onlyPhenotypes: ['PM', 'IM'],
  },
  'CYP2D6:flecainide': {
    tier: 'fda-pgx',
    ref: OFFICIAL_SOURCES.FDA_PGX,
    sourceLabel: 'FDA Table of PGx Associations (2024)',
    guidanceIt:
      'In PM valutare riduzione prudenziale della dose e controllo ECG (QRS/QT) in ambito cardiologico.',
    guidanceEn:
      'In PM consider prudent dose reduction and cardiology ECG review (QRS/QT).',
    onlyPhenotypes: ['PM', 'IM'],
  },
  'CYP2D6:clozapina': {
    tier: 'fda-pgx',
    ref: OFFICIAL_SOURCES.FDA_PGX,
    sourceLabel: 'FDA Table of PGx Associations (2024)',
    guidanceIt:
      'In PM la scheda FDA segnala possibile esposizione maggiore: valutare monitoraggio plasmatico (TDM) e tollerabilità.',
    guidanceEn:
      'In PM, FDA notes potentially higher exposure: consider therapeutic drug monitoring and tolerability review.',
    onlyPhenotypes: ['PM'],
  },
  'CYP2D6:pimozide': {
    tier: 'fda-pgx',
    ref: OFFICIAL_SOURCES.FDA_PGX,
    sourceLabel: 'FDA Table of PGx Associations (2024) · FDA Label Orap',
    guidanceIt:
      'In PM la scheda FDA fissa un tetto massimo di 4 mg/die nell’adulto (rischio prolungamento QT) e richiede genotipizzazione prima di salire oltre tale soglia.',
    guidanceEn:
      'In PM, FDA labeling caps adult dose at 4 mg/day (QT prolongation risk) and requires CYP2D6 testing before exceeding that dose.',
    onlyPhenotypes: ['PM'],
  },

  // CYP2C19 — Linee guida CPIC® ufficiali
  'CYP2C19:clopidogrel': {
    tier: 'cpic-guideline',
    ref: OFFICIAL_SOURCES.CPIC_CLOPIDOGREL_2022,
    sourceLabel: 'CPIC® Clopidogrel Guideline (2022)',
    guidanceIt:
      'In PM/IM (specie dopo sindrome coronarica o stent), CPIC 2022 suggerisce di valutare un antiaggregante alternativo (prasugrel o ticagrelor) se non controindicato.',
    guidanceEn:
      'In PM/IM (especially ACS/PCI), CPIC 2022 suggests considering an alternative antiplatelet (prasugrel or ticagrelor) if not contraindicated.',
    onlyPhenotypes: ['PM', 'IM'],
  },
  'CYP2C19:citalopram': {
    tier: 'cpic-guideline',
    ref: OFFICIAL_SOURCES.CPIC_SSRI_2023,
    sourceLabel: 'CPIC® SSRI Guideline (2023) · FDA',
    guidanceIt:
      'In PM: tetto FDA/CPIC di 20 mg/die (rischio QT) o alternativa; in UM: valutare SSRI non-CYP2C19 se risposta insoddisfacente.',
    guidanceEn:
      'In PM: FDA/CPIC 20 mg/day cap (QT risk) or alternative; in UM: consider non-CYP2C19 SSRI if response is inadequate.',
  },
  'CYP2C19:escitalopram': {
    tier: 'cpic-guideline',
    ref: OFFICIAL_SOURCES.CPIC_SSRI_2023,
    sourceLabel: 'CPIC® SSRI Guideline (2023)',
    guidanceIt:
      'In PM: considerare riduzione del 50% della dose o alternativa; in UM: valutare alternativa se risposta insufficiente.',
    guidanceEn:
      'In PM: consider 50% dose reduction or alternative; in UM: consider alternative if clinical response is insufficient.',
  },
  'CYP2C19:sertralina': {
    tier: 'cpic-guideline',
    ref: OFFICIAL_SOURCES.CPIC_SSRI_2023,
    sourceLabel: 'CPIC® SSRI Guideline (2023)',
    guidanceIt:
      'In PM valutare dose iniziale più bassa e titolazione lenta (o alternativa); in UM monitorare la risposta clinica.',
    guidanceEn:
      'In PM consider lower starting dose and slower titration (or alternative); in UM monitor clinical response.',
    onlyPhenotypes: ['PM', 'IM'],
  },
  'CYP2C19:amitriptilina': {
    tier: 'cpic-guideline',
    ref: OFFICIAL_SOURCES.CPIC_TCA_2016,
    sourceLabel: 'CPIC® TCA Guideline (2016)',
    guidanceIt:
      'In PM considerare riduzione del 50% o alternativa; in RM/UM valutare alternativa non-TCA con supporto TDM.',
    guidanceEn:
      'In PM consider 50% dose reduction or alternative; in RM/UM consider non-TCA alternative with TDM.',
  },
  'CYP2C19:clomipramina': {
    tier: 'cpic-guideline',
    ref: OFFICIAL_SOURCES.CPIC_TCA_2016,
    sourceLabel: 'CPIC® TCA Guideline (2016)',
    guidanceIt:
      'In PM/UM valutare adeguamento dose guidato da TDM o alternativa terapeutica.',
    guidanceEn:
      'In PM/UM consider TDM-guided dose adjustment or an alternative.',
  },
  'CYP2C19:imipramina': {
    tier: 'cpic-guideline',
    ref: OFFICIAL_SOURCES.CPIC_TCA_2016,
    sourceLabel: 'CPIC® TCA Guideline (2016)',
    guidanceIt:
      'In PM/UM valutare adeguamento dose guidato da TDM o alternativa terapeutica.',
    guidanceEn:
      'In PM/UM consider TDM-guided dose adjustment or an alternative.',
  },
  'CYP2C19:doxepina': {
    tier: 'cpic-guideline',
    ref: OFFICIAL_SOURCES.CPIC_TCA_2016,
    sourceLabel: 'CPIC® TCA Guideline (2016)',
    guidanceIt:
      'In PM/UM valutare adeguamento prudenziale o alternativa.',
    guidanceEn:
      'In PM/UM consider prudent dose adjustment or an alternative.',
  },
  'CYP2C19:omeprazolo': {
    tier: 'cpic-guideline',
    ref: OFFICIAL_SOURCES.CPIC_PPI_2020,
    sourceLabel: 'CPIC® PPI Guideline (2020)',
    guidanceIt:
      'In UM/RM valutare dose maggiore se sintomi persistenti (es. H. pylori/esofagite); in PM valutare riduzione del 50% in terapia cronica prolungata.',
    guidanceEn:
      'In UM/RM consider higher dose for refractory acid disease; in PM consider 50% reduction during chronic maintenance.',
  },
  'CYP2C19:lansoprazolo': {
    tier: 'cpic-guideline',
    ref: OFFICIAL_SOURCES.CPIC_PPI_2020,
    sourceLabel: 'CPIC® PPI Guideline (2020)',
    guidanceIt:
      'In UM/RM valutare incremento dose se risposta scarsa; in PM valutare riduzione in terapia cronica.',
    guidanceEn:
      'In UM/RM consider dose increase if response is poor; in PM consider lower maintenance dose.',
  },
  'CYP2C19:pantoprazolo': {
    tier: 'cpic-guideline',
    ref: OFFICIAL_SOURCES.CPIC_PPI_2020,
    sourceLabel: 'CPIC® PPI Guideline (2020)',
    guidanceIt:
      'In UM/RM possibile risposta ridotta; in PM valutare riduzione in terapia cronica prolungata.',
    guidanceEn:
      'In UM/RM response may be lower; in PM consider lower chronic maintenance dose.',
  },
  'CYP2C19:voriconazolo': {
    tier: 'cpic-guideline',
    ref: OFFICIAL_SOURCES.CPIC_VORICONAZOLE_2016,
    sourceLabel: 'CPIC® Voriconazole Guideline (2016)',
    guidanceIt:
      'In PM, RM e UM CPIC 2016 suggerisce di valutare un antifungino alternativo o aggiustamento stretto con TDM.',
    guidanceEn:
      'In PM, RM, and UM, CPIC 2016 suggests considering an alternative antifungal or tight TDM-guided dosing.',
  },
  'CYP2C19:clobazam': {
    tier: 'fda-pgx',
    ref: OFFICIAL_SOURCES.FDA_PGX,
    sourceLabel: 'FDA Table of PGx Associations (2024)',
    guidanceIt:
      'In PM il metabolita attivo N-desmetilclobazam si accumula: iniziare con dosi basse e titolare lentamente.',
    guidanceEn:
      'In PM active N-desmethylclobazam accumulates: initiate low and titrate slowly.',
    onlyPhenotypes: ['PM', 'IM'],
  },
  'CYP2C19:diazepam': {
    tier: 'fda-pgx',
    ref: OFFICIAL_SOURCES.FDA_PGX,
    sourceLabel: 'FDA Table of PGx Associations (2024)',
    guidanceIt:
      'In PM sedazione più prolungata: valutare dosi più basse o benzodiazepina metabolizzata via UGT (es. lorazepam/oxazepam).',
    guidanceEn:
      'In PM sedation may be prolonged: consider lower doses or a UGT-cleared benzodiazepine (e.g. lorazepam/oxazepam).',
    onlyPhenotypes: ['PM'],
  },

  // CYP2C9 — Linee guida CPIC® ufficiali
  'CYP2C9:warfarin': {
    tier: 'cpic-guideline',
    ref: OFFICIAL_SOURCES.CPIC_WARFARIN_2017,
    sourceLabel: 'CPIC® Warfarin Guideline (2017)',
    guidanceIt:
      'In PM/IM utilizzare algoritmi farmacogenetici (integrando VKORC1 e fattori clinici) e monitorare l’INR in modo ravvicinato.',
    guidanceEn:
      'In PM/IM use validated pharmacogenetic dosing algorithms (integrating VKORC1 and clinical factors) with close INR monitoring.',
    onlyPhenotypes: ['PM', 'IM'],
  },
  'CYP2C9:acenocumarolo': {
    tier: 'cpic-guideline',
    ref: OFFICIAL_SOURCES.CPIC_WARFARIN_2017,
    sourceLabel: 'CPIC® / DPWG Coumarin Guidance',
    guidanceIt:
      'In PM/IM iniziare con dosi prudenti (integrando VKORC1 e quadro clinico) e controllare l’INR frequentemente.',
    guidanceEn:
      'In PM/IM initiate cautiously (integrating VKORC1 and clinical status) with close INR checks.',
    onlyPhenotypes: ['PM', 'IM'],
  },
  'CYP2C9:fenitoina': {
    tier: 'cpic-guideline',
    ref: OFFICIAL_SOURCES.CPIC_PHENYTOIN_2020,
    sourceLabel: 'CPIC® Phenytoin Guideline (2020)',
    guidanceIt:
      'In IM valutare riduzione dose di mantenimento (~25%); in PM riduzione ~50% o antiepilettico alternativo, guidati da TDM.',
    guidanceEn:
      'In IM consider ~25% lower maintenance dose; in PM ~50% reduction or alternative antiepileptic, guided by TDM.',
    onlyPhenotypes: ['PM', 'IM'],
  },
  'CYP2C9:ibuprofene': {
    tier: 'cpic-guideline',
    ref: OFFICIAL_SOURCES.CPIC_NSAID_2020,
    sourceLabel: 'CPIC® NSAID Guideline (2020)',
    guidanceIt:
      'In PM iniziare al 25–50% della dose minima efficace o valutare un FANS non-CYP2C9 per ridurre il rischio GI/renale.',
    guidanceEn:
      'In PM start at 25–50% of lowest effective dose or consider a non-CYP2C9 NSAID to reduce GI/renal risk.',
    onlyPhenotypes: ['PM', 'IM'],
  },
  'CYP2C9:celecoxib': {
    tier: 'cpic-guideline',
    ref: OFFICIAL_SOURCES.CPIC_NSAID_2020,
    sourceLabel: 'CPIC® NSAID Guideline (2020)',
    guidanceIt:
      'In PM iniziare al 25–50% della dose minima o valutare alternativa (FDA/CPIC 2020).',
    guidanceEn:
      'In PM start at 25–50% of lowest dose or consider an alternative (FDA/CPIC 2020).',
    onlyPhenotypes: ['PM', 'IM'],
  },
  'CYP2C9:meloxicam': {
    tier: 'cpic-guideline',
    ref: OFFICIAL_SOURCES.CPIC_NSAID_2020,
    sourceLabel: 'CPIC® NSAID Guideline (2020)',
    guidanceIt:
      'In PM valutare un FANS alternativo (emivita molto prolungata); in IM iniziare al 50% della dose minima.',
    guidanceEn:
      'In PM consider an alternative NSAID (markedly prolonged half-life); in IM start at 50% of lowest dose.',
    onlyPhenotypes: ['PM', 'IM'],
  },
  'CYP2C9:piroxicam': {
    tier: 'cpic-guideline',
    ref: OFFICIAL_SOURCES.CPIC_NSAID_2020,
    sourceLabel: 'CPIC® NSAID Guideline (2020)',
    guidanceIt:
      'In PM/IM CPIC 2020 suggerisce di valutare un FANS alternativo a emivita più breve.',
    guidanceEn:
      'In PM/IM, CPIC 2020 suggests considering an alternative shorter-half-life NSAID.',
    onlyPhenotypes: ['PM', 'IM'],
  },
  'CYP2C9:fluvastatina': {
    tier: 'cpic-guideline',
    ref: OFFICIAL_SOURCES.CPIC_STATINS_2022,
    sourceLabel: 'CPIC® Statin Guideline (2022)',
    guidanceIt:
      'In PM/IM limitare la dose (es. ≤20–40 mg/die) o valutare una statina alternativa monitorando i sintomi muscolari.',
    guidanceEn:
      'In PM/IM limit dose (e.g. ≤20–40 mg/day) or consider an alternative statin with muscle monitoring.',
    onlyPhenotypes: ['PM', 'IM'],
  },
};

/**
 * Motore Farmacogenetico CPIC® verificato + Fenoconversione (Drug-Gene-Drug Interaction).
 */
function analyzeGenetics(
  drugs: Drug[],
  doses: Record<string, DoseTier>,
  genetics: GeneticProfile,
  lang: Lang,
): { alerts: GeneticAlert[]; phenoconversions: PhenoconversionNotice[] } {
  const en = lang === 'en';
  const pLabels = en ? PHENOTYPE_LABEL_EN : PHENOTYPE_LABEL_IT;
  const alerts: GeneticAlert[] = [];
  const phenoconversions: PhenoconversionNotice[] = [];

  const cypGenes: Array<'CYP2D6' | 'CYP2C19' | 'CYP2C9'> = [
    'CYP2D6',
    'CYP2C19',
    'CYP2C9',
  ];

  for (const gene of cypGenes) {
    const genotype = genetics[gene] ?? 'NM';

    const strongInhibitors = drugs.filter((d) =>
      d.roles.some(
        (r) =>
          r.enzyme === gene &&
          r.role === 'inhibitor' &&
          effectiveStrength(r, doses[d.id] ?? 'standard') === 'strong',
      ),
    );
    const moderateInhibitors = drugs.filter((d) =>
      d.roles.some(
        (r) =>
          r.enzyme === gene &&
          r.role === 'inhibitor' &&
          effectiveStrength(r, doses[d.id] ?? 'standard') === 'moderate',
      ),
    );
    const strongInducers = drugs.filter((d) =>
      d.roles.some(
        (r) =>
          r.enzyme === gene &&
          r.role === 'inducer' &&
          effectiveStrength(r, doses[d.id] ?? 'standard') === 'strong',
      ),
    );

    let effective: MetabolizerPhenotype = genotype;
    let phenoconverted = false;

    if (strongInhibitors.length > 0 && genotype !== 'PM') {
      effective = 'PM';
      phenoconverted = true;
      phenoconversions.push({
        enzyme: gene,
        genotype,
        effective: 'PM',
        causedBy: strongInhibitors,
        explanation: en
          ? `Even with a genetic ${pLabels[genotype]} profile on ${gene}, taking ${strongInhibitors.map((d) => drugDisplayName(d, lang)).join(', ')} functionally shifts ${gene} into a Poor Metabolizer (PM) state (phenoconversion).`
          : `Anche partendo da un profilo genetico ${pLabels[genotype]} su ${gene}, assumere ${strongInhibitors.map((d) => drugDisplayName(d, lang)).join(', ')} converte funzionalmente ${gene} in un Metabolizzatore Lento (PM) (fenoconversione).`,
      });
    } else if (moderateInhibitors.length > 0 && genotype !== 'PM') {
      effective =
        genotype === 'IM'
          ? 'PM'
          : genotype === 'NM'
            ? 'IM'
            : 'NM';
      phenoconverted = true;
      phenoconversions.push({
        enzyme: gene,
        genotype,
        effective,
        causedBy: moderateInhibitors,
        explanation: en
          ? `A moderate ${gene} inhibitor (${moderateInhibitors.map((d) => drugDisplayName(d, lang)).join(', ')}) lowers functional ${gene} activity from ${pLabels[genotype]} toward ${pLabels[effective]}.`
          : `Un inibitore moderato di ${gene} (${moderateInhibitors.map((d) => drugDisplayName(d, lang)).join(', ')}) sposta l’attività effettiva di ${gene} da ${pLabels[genotype]} verso ${pLabels[effective]}.`,
      });
    } else if (
      strongInducers.length > 0 &&
      gene !== 'CYP2D6' &&
      (genotype === 'NM' || genotype === 'RM')
    ) {
      effective = 'UM';
      phenoconverted = true;
      phenoconversions.push({
        enzyme: gene,
        genotype,
        effective: 'UM',
        causedBy: strongInducers,
        explanation: en
          ? `Strong ${gene} induction by ${strongInducers.map((d) => drugDisplayName(d, lang)).join(', ')} accelerates clearance functionally toward Ultrarapid (UM).`
          : `L’induzione forte su ${gene} da parte di ${strongInducers.map((d) => drugDisplayName(d, lang)).join(', ')} accelera funzionalmente lo smaltimento come in un profilo Ultrarapido (UM).`,
      });
    }

    if (genotype === 'NM') continue;

    for (const drug of drugs) {
      const subRole = drug.roles.find(
        (r) => r.enzyme === gene && r.role === 'substrate',
      );
      if (!subRole) continue;
      if (effective === 'NM') continue;

      const isPrimary = (subRole.weight ?? 'secondary') === 'primary';
      const isProdrugAct = Boolean(subRole.prodrugActivation);
      const dName = drugDisplayName(drug, lang);
      const curated = CURATED_PGX_RULES[`${gene}:${drug.id}`];

      // Se la linea guida CPIC/FDA riguarda solo specifici fenotipi (es. ondansetron solo UM, tamoxifene solo PM/IM), rispettarla!
      if (
        curated?.onlyPhenotypes &&
        !curated.onlyPhenotypes.includes(effective)
      ) {
        continue;
      }

      const evidenceTier: EvidenceTier = curated?.tier ?? 'pk-extrapolated';
      const source =
        curated?.sourceLabel ??
        (en
          ? 'Expected PK mechanism (no specific CPIC dosing guideline) · FDA CYP / Flockhart'
          : 'Meccanismo farmacocinetico atteso (nessuna linea guida CPIC dedicata) · FDA CYP / Flockhart');
      const sourceRefs: SourceRef[] = curated
        ? [curated.ref, OFFICIAL_SOURCES.PHARMGKB]
        : [OFFICIAL_SOURCES.FDA_CYP, OFFICIAL_SOURCES.FLOCKHART];

      const phenoLabel = phenoconverted
        ? `${officialPhenotypeLabel(gene, genotype, lang)} → ${officialPhenotypeLabel(gene, effective, lang)}`
        : officialPhenotypeLabel(gene, effective, lang);

      // PM o IM effettivo
      if (effective === 'PM' || effective === 'IM') {
        const isPM = effective === 'PM';

        if (isProdrugAct) {
          const level: AttentionLevel =
            evidenceTier === 'pk-extrapolated'
              ? 'moderate'
              : isPM || isPrimary
                ? 'high'
                : 'moderate';
          alerts.push({
            id: `pgx:${gene}:${genotype}->${effective}:${drug.id}`,
            enzyme: gene,
            drug,
            genotypePhenotype: genotype,
            effectivePhenotype: effective,
            phenotypeLabel: phenoLabel,
            phenoconverted,
            evidenceTier,
            direction: 'prodrug-reduced',
            level,
            headline: en
              ? `${gene} (${phenoLabel}) ↔ ${dName}: reduced prodrug activation`
              : `${gene} (${phenoLabel}) ↔ ${dName}: attivazione del profarmaco ridotta`,
            shortEffect: en
              ? `Lower active metabolite formation from ${dName} (risk of reduced efficacy)`
              : `Minore formazione del metabolita attivo di ${dName} (rischio ridotta efficacia)`,
            managementStrategy:
              (en ? curated?.guidanceEn : curated?.guidanceIt) ??
              (en
                ? `Consider clinical response monitoring or an alternative not requiring ${gene} activation.`
                : `Valutare la risposta clinica o un’alternativa che non dipenda dall’attivazione via ${gene}.`),
            plainExplanation: phenoconverted
              ? en
                ? `Although baseline DNA is ${pLabels[genotype]}, concurrent inhibition shifts ${gene} functionally to ${pLabels[effective]}, reducing conversion of ${dName} into its active form.`
                : `Anche se il DNA di base è ${pLabels[genotype]}, l’inibitore presente in terapia sposta funzionalmente ${gene} a ${pLabels[effective]}, riducendo l’attivazione di ${dName}.`
              : en
                ? `With ${pLabels[effective]} ${gene} activity, conversion of ${dName} into its active metabolite is reduced; clinical impact depends on indication and patient profile.`
                : `Con attività ${gene} ${pLabels[effective]}, la trasformazione di ${dName} nella forma attiva è ridotta; la rilevanza clinica va valutata in base all’indicazione e al paziente.`,
            source,
            sourceRefs,
          });
        } else if (curated || isPrimary || isPM || drug.narrowTherapeuticIndex) {
          const isFluoxetine2D6 = gene === 'CYP2D6' && drug.id === 'fluoxetina';
          const level: AttentionLevel = isFluoxetine2D6
            ? 'low'
            : evidenceTier === 'pk-extrapolated'
              ? isPM && Boolean(drug.narrowTherapeuticIndex)
                ? 'moderate'
                : 'low'
              : (isPM && isPrimary) || Boolean(drug.narrowTherapeuticIndex)
                ? 'high'
                : 'moderate';

          alerts.push({
            id: `pgx:${gene}:${genotype}->${effective}:${drug.id}`,
            enzyme: gene,
            drug,
            genotypePhenotype: genotype,
            effectivePhenotype: effective,
            phenotypeLabel: phenoLabel,
            phenoconverted,
            evidenceTier,
            direction: 'increase',
            level,
            headline: en
              ? `${gene} (${phenoLabel}) ↔ ${dName}: potentially higher exposure`
              : `${gene} (${phenoLabel}) ↔ ${dName}: esposizione potenzialmente più alta`,
            shortEffect: isFluoxetine2D6
              ? en
                ? 'Higher parent drug / lower norfluoxetine; CPIC 2023 requires no routine dose cut'
                : 'Aumenta fluoxetina ma compensa norfluoxetina; CPIC 2023 non impone tagli rigidi'
              : en
                ? `Slower ${gene} clearance of ${dName} (higher sensitivity to side effects)`
                : `Smaltimento più lento via ${gene} per ${dName} (maggiore sensibilità a effetti avversi)`,
            managementStrategy:
              (en ? curated?.guidanceEn : curated?.guidanceIt) ??
              (en
                ? `No dedicated CPIC dosing guideline for ${dName}: monitor tolerability and adjust clinically if needed.`
                : `Nessuna linea guida CPIC dedicata per ${dName}: monitorare la tollerabilità e modulare secondo il quadro clinico.`),
            plainExplanation: en
              ? `Because functional ${gene} activity is ${isPM ? 'absent/very low' : 'reduced'}, ${dName} may clear more slowly than average. Management should be individualized based on clinical response and comorbidities.`
              : `Poiché l’attività effettiva di ${gene} è ${isPM ? 'assente o molto ridotta' : 'ridotta'}, ${dName} può accumularsi più della media. La gestione va sempre personalizzata sul singolo paziente.`,
            source,
            sourceRefs,
          });
        }
      }

      // RM o UM effettivo
      if (effective === 'RM' || effective === 'UM') {
        const isUM = effective === 'UM';
        if (isProdrugAct && (drug.id === 'codeina' || drug.id === 'tramadolo')) {
          alerts.push({
            id: `pgx:${gene}:${genotype}->${effective}:${drug.id}`,
            enzyme: gene,
            drug,
            genotypePhenotype: genotype,
            effectivePhenotype: effective,
            phenotypeLabel: phenoLabel,
            phenoconverted,
            evidenceTier: 'cpic-guideline',
            direction: 'prodrug-increased',
            level: 'high',
            headline: en
              ? `${gene} (${phenoLabel}) ↔ ${dName}: rapid toxic opioid conversion`
              : `${gene} (${phenoLabel}) ↔ ${dName}: conversione ultrarapida con rischio tossicità`,
            shortEffect: en
              ? `Rapid conversion of ${dName} to active opioid (sedation / respiratory depression risk)`
              : `Rapida trasformazione di ${dName} in oppioide attivo (rischio sedazione e depressione respiratoria)`,
            managementStrategy:
              (en ? curated?.guidanceEn : curated?.guidanceIt) ??
              (en
                ? 'CPIC 2021 suggests selecting a non-CYP2D6 analgesic.'
                : 'CPIC 2021 suggerisce di preferire un analgesico non dipendente da CYP2D6.'),
            plainExplanation: en
              ? `In ${gene} Ultrarapid Metabolizers, ${dName} converts rapidly into active opioid (morphine / O-desmethyltramadol), elevating risk of toxicity and respiratory depression (CPIC 2021).`
              : `Nei metabolizzatori ultrarapidi ${gene}, ${dName} si converte molto rapidamente nella forma oppioide attiva, aumentando il rischio di sedazione grave e depressione respiratoria (CPIC 2021).`,
            source: curated?.sourceLabel ?? 'CPIC® Opioid Guideline (2021) · FDA',
            sourceRefs: [OFFICIAL_SOURCES.CPIC_OPIOIDS_2021, OFFICIAL_SOURCES.FDA_PGX],
          });
        } else if (isProdrugAct) {
          continue;
        } else if (curated || isPrimary) {
          const level: AttentionLevel =
            evidenceTier === 'pk-extrapolated'
              ? 'low'
              : isUM
                ? 'high'
                : 'moderate';
          alerts.push({
            id: `pgx:${gene}:${genotype}->${effective}:${drug.id}`,
            enzyme: gene,
            drug,
            genotypePhenotype: genotype,
            effectivePhenotype: effective,
            phenotypeLabel: phenoLabel,
            phenoconverted,
            evidenceTier,
            direction: 'decrease',
            level,
            headline: en
              ? `${gene} (${phenoLabel}) ↔ ${dName}: accelerated clearance`
              : `${gene} (${phenoLabel}) ↔ ${dName}: smaltimento accelerato`,
            shortEffect: en
              ? `Faster ${gene} elimination of ${dName} (possible reduced clinical response)`
              : `Eliminazione più rapida via ${gene} di ${dName} (possibile risposta ridotta)`,
            managementStrategy:
              (en ? curated?.guidanceEn : curated?.guidanceIt) ??
              (en
                ? `No dedicated CPIC guideline for ${dName}: monitor clinical efficacy and review dosing if response is inadequate.`
                : `Nessuna linea guida CPIC dedicata per ${dName}: monitorare l’efficacia e rivalutare se la risposta è insufficiente.`),
            plainExplanation: en
              ? `With ${pLabels[effective]} ${gene} activity, ${dName} may clear faster than average, potentially lowering blood exposure at standard doses.`
              : `Con attività ${gene} ${pLabels[effective]}, ${dName} può essere eliminato più velocemente della media, riducendo l’esposizione alle dosi standard.`,
            source,
            sourceRefs,
          });
        }
      }
    }
  }

  // SLCO1B1 (CPIC 2022 Statins — nomenclatura ufficiale Normal / Decreased / Poor Function)
  const slco = genetics.SLCO1B1 ?? 'NM';
  if (slco === 'PM' || slco === 'IM') {
    const statinIds = new Set([
      'simvastatina',
      'atorvastatina',
      'rosuvastatina',
      'pravastatina',
      'fluvastatina',
    ]);
    const slcoLabel = officialPhenotypeLabel('SLCO1B1', slco, lang);
    for (const drug of drugs) {
      if (!statinIds.has(drug.id)) continue;
      const dName = drugDisplayName(drug, lang);
      const isSimva = drug.id === 'simvastatina';
      const isHigh = slco === 'PM' || isSimva;
      alerts.push({
        id: `pgx:SLCO1B1:${slco}:${drug.id}`,
        enzyme: 'SLCO1B1',
        drug,
        genotypePhenotype: slco,
        effectivePhenotype: slco,
        phenotypeLabel: slcoLabel,
        phenoconverted: false,
        evidenceTier: 'cpic-guideline',
        direction: 'increase',
        level: isHigh ? 'high' : 'moderate',
        headline: en
          ? `SLCO1B1 (${slcoLabel}) ↔ ${dName}: elevated myopathy risk`
          : `SLCO1B1 (${slcoLabel}) ↔ ${dName}: rischio miopatia aumentato`,
        shortEffect: en
          ? `Higher systemic ${dName} exposure due to reduced hepatic OATP1B1 uptake`
          : `Maggiore esposizione sistemica a ${dName} per ridotto ingresso epatico OATP1B1`,
        managementStrategy: isSimva
          ? en
            ? 'CPIC 2022 suggests selecting an alternative statin (e.g. pravastatin/rosuvastatin/fluvastatin) or limiting dose with CK/symptom monitoring.'
            : 'CPIC 2022 suggerisce di valutare una statina alternativa (es. pravastatina/rosuvastatina) o dosi ridotte monitorando dolori muscolari/CPK.'
          : en
            ? 'CPIC 2022 suggests prudent starting doses and clinical monitoring for muscle symptoms/CK.'
            : 'CPIC 2022 suggerisce dosi iniziali prudenti e monitoraggio di eventuali sintomi muscolari/CPK.',
        plainExplanation: en
          ? `Reduced SLCO1B1 (OATP1B1) transporter function limits hepatic uptake of ${dName}, raising circulating concentrations and statin-associated musculoskeletal symptom risk (CPIC 2022).`
          : `La funzione ridotta/scarsa del trasportatore epatico SLCO1B1 aumenta le concentrazioni circolanti di ${dName} e il rischio di sintomi muscolari (CPIC 2022).`,
        source: 'CPIC® Statin Guideline (2022)',
        sourceRefs: [OFFICIAL_SOURCES.CPIC_STATINS_2022, OFFICIAL_SOURCES.PHARMGKB],
      });
    }
  }

  // VKORC1 (-1639G>A — CPIC 2017 Warfarin, integrato con CYP2C9 se anch'esso alterato)
  const vkorc1 = genetics.VKORC1 ?? 'NM';
  const cyp2c9Altered = genetics.CYP2C9 === 'PM' || genetics.CYP2C9 === 'IM';
  if (vkorc1 === 'PM' || vkorc1 === 'IM') {
    const vkorLabel = officialPhenotypeLabel('VKORC1', vkorc1, lang);
    for (const drug of drugs) {
      if (drug.id !== 'warfarin' && drug.id !== 'acenocumarolo') continue;
      const dName = drugDisplayName(drug, lang);
      const isHighSens = vkorc1 === 'PM';
      alerts.push({
        id: `pgx:VKORC1:${vkorc1}:${drug.id}`,
        enzyme: 'VKORC1',
        drug,
        genotypePhenotype: vkorc1,
        effectivePhenotype: vkorc1,
        phenotypeLabel: vkorLabel,
        phenoconverted: false,
        evidenceTier: 'cpic-guideline',
        direction: 'increase',
        level: isHighSens || cyp2c9Altered ? 'high' : 'moderate',
        headline: en
          ? `VKORC1 (${vkorLabel}) ↔ ${dName}: higher anticoagulant sensitivity`
          : `VKORC1 (${vkorLabel}) ↔ ${dName}: maggiore sensibilità all’anticoagulante`,
        shortEffect: en
          ? `Lower starting dose requirement for ${dName} (elevated INR / bleeding risk at standard doses)`
          : `Fabbisogno iniziale più basso di ${dName} (rischio INR elevato a dosi standard)`,
        managementStrategy: cyp2c9Altered
          ? en
            ? 'Both CYP2C9 and VKORC1 are altered: use a validated CPIC pharmacogenetic dosing algorithm (with clinical factors) and close INR monitoring.'
            : 'Sia CYP2C9 sia VKORC1 risultano variati: utilizzare un algoritmo farmacogenetico validato CPIC (integrando i fattori clinici) e monitorare l’INR in modo ravvicinato.'
          : en
            ? 'Consider lower initial dosing guided by CPIC algorithms, patient factors, and frequent INR monitoring.'
            : 'Valutare dosaggio iniziale ridotto secondo gli algoritmi CPIC, il quadro clinico e controlli INR ravvicinati.',
        plainExplanation: en
          ? `The VKORC1 -1639G>A variant lowers vitamin K epoxide reductase expression, increasing sensitivity to ${dName}. Dosing should integrate CYP2C9 genotype, age, body size, and concomitant drugs (CPIC 2017).`
          : `La variante VKORC1 -1639G>A aumenta la sensibilità a ${dName}. La scelta della dose va sempre integrata con CYP2C9, età, peso e terapie concomitanti (CPIC 2017).`,
        source: 'CPIC® Warfarin Guideline (2017) · PharmGKB',
        sourceRefs: [OFFICIAL_SOURCES.CPIC_WARFARIN_2017, OFFICIAL_SOURCES.PHARMGKB],
      });
    }
  }

  // CYP3A5 (CPIC 2015 Tacrolimus — nomenclatura ufficiale: PM *3/*3 = standard EU, IM/NM = Espressori!)
  const cyp3a5 = genetics.CYP3A5 ?? 'PM';
  if (cyp3a5 === 'IM' || cyp3a5 === 'NM') {
    const tacrolimus = drugs.find((d) => d.id === 'tacrolimus');
    if (tacrolimus) {
      const cyp3a5Label = officialPhenotypeLabel('CYP3A5', cyp3a5, lang);
      alerts.push({
        id: `pgx:CYP3A5:${cyp3a5}:tacrolimus`,
        enzyme: 'CYP3A5',
        drug: tacrolimus,
        genotypePhenotype: cyp3a5,
        effectivePhenotype: cyp3a5,
        phenotypeLabel: cyp3a5Label,
        phenoconverted: false,
        evidenceTier: 'cpic-guideline',
        direction: 'decrease',
        level: 'high',
        headline: en
          ? `CYP3A5 (${cyp3a5Label}) ↔ Tacrolimus: accelerated clearance`
          : `CYP3A5 (${cyp3a5Label}) ↔ Tacrolimus: smaltimento accelerato`,
        shortEffect: en
          ? 'Lower tacrolimus trough levels at standard European starting doses'
          : 'Rischio di livelli ematici (trough) sub-terapeutici di tacrolimus alle dosi standard',
        managementStrategy: en
          ? 'CPIC 2015 suggests considering a 1.5–2× starting dose (max 0.3 mg/kg/day) guided by therapeutic drug monitoring (TDM) and transplant protocol.'
          : 'CPIC 2015 suggerisce di valutare una dose iniziale 1,5–2× (max 0,3 mg/kg/die), sempre guidata dal dosaggio plasmatico (TDM) e dal protocollo trapianti.',
        plainExplanation: en
          ? 'CYP3A5 expressors (*1/*3 Intermediate or *1/*1 Normal Metabolizers) clear tacrolimus faster than European non-expressors (*3/*3 Poor Metabolizers), delaying achievement of target trough concentrations (CPIC 2015).'
          : 'Gli espressori CYP3A5 (*1/*3 Intermedio o *1/*1 Normale) smaltiscono il tacrolimus più rapidamente rispetto ai non-espressori (*3/*3, profilo più comune in Europa), ritardando il raggiungimento del target ematico (CPIC 2015).',
        source: 'CPIC® Tacrolimus Guideline (2015)',
        sourceRefs: [OFFICIAL_SOURCES.CPIC_TACROLIMUS_2015, OFFICIAL_SOURCES.PHARMGKB],
      });
    }
  }

  alerts.sort((a, b) => LEVEL_RANK[b.level] - LEVEL_RANK[a.level]);
  return { alerts, phenoconversions };
}

function interactionScore(item: PairInteraction): number {
  const base =
    item.strength === 'strong' ? 2.0 : item.strength === 'moderate' ? 1.15 : 0.5;
  const weightFactor = item.substrateWeight === 'primary' ? 1.0 : 0.45;
  const modDoseFactor =
    item.modulatorDose === 'high'
      ? 1.2
      : item.modulatorDose === 'low'
        ? 0.8
        : 1.0;

  let value = base * weightFactor * modDoseFactor;
  if (item.direction === 'increase' && item.substrateDose === 'high') {
    value *= 1.18;
  } else if (item.direction === 'decrease' && item.substrateDose === 'low') {
    value *= 1.18;
  }

  if (item.direction === 'increase' || item.direction === 'prodrug-increased') {
    return value;
  }
  return -value;
}

function geneticScore(alert: GeneticAlert): number {
  const mag = alert.level === 'high' ? 1.85 : 1.0;
  if (alert.direction === 'increase' || alert.direction === 'prodrug-increased') {
    return mag;
  }
  return -mag;
}

function summarizeDrugExposure(
  drug: Drug,
  doseTier: DoseTier,
  allInteractions: PairInteraction[],
  allGeneticAlerts: GeneticAlert[],
  genetics: GeneticProfile,
  lang: Lang,
): DrugExposureSummary {
  const en = lang === 'en';
  const dName = drugDisplayName(drug, lang);
  const affecting = allInteractions.filter((i) => i.substrate.id === drug.id);
  const gAlerts = allGeneticAlerts.filter((g) => g.drug.id === drug.id);

  // Evita doppio conteggio/conflitto falso su un CYP geneticamente assente (PM)
  const pmAbsentGenes = new Set<string>(
    (['CYP2D6', 'CYP2C19', 'CYP2C9'] as const).filter(
      (g) => genetics[g] === 'PM',
    ),
  );
  const effectiveInteractions = affecting.filter(
    (i) => !pmAbsentGenes.has(i.enzyme),
  );

  const baseDoseHint = drug.doseHints
    ? en
      ? `Dose tier: ${doseLabel(doseTier, lang)} (${drug.doseHints[doseTier]}).`
      : `${doseLabel(doseTier, lang)} (${drug.doseHints[doseTier]}): ${drug.doseHints.causalNote}`
    : en
      ? `Selected dose tier: ${doseLabel(doseTier, lang)}.`
      : `Fascia impostata: ${doseLabel(doseTier, lang)}.`;

  if (affecting.length === 0 && gAlerts.length === 0) {
    return {
      drug,
      doseTier,
      status: 'stable',
      statusLabel: en
        ? 'No PK shift detected'
        : 'Nessuna variazione metabolica',
      netScore: 0,
      hasConflict: false,
      dualPathwayHit: false,
      affectingInteractions: [],
      geneticAlerts: [],
      plainSummary: en
        ? 'No metabolic enzyme modulator or genetic variant in this therapy pushes exposure up or down.'
        : 'Tra i farmaci e il profilo genetico inseriti non risultano spinte metaboliche su questo farmaco.',
      doseSummaryNote: baseDoseHint,
      enzymesImpacted: [],
    };
  }

  const enzymesImpacted: Array<PathwayId | GeneticEnzymeId> = Array.from(
    new Set([
      ...affecting.map((i) => i.enzyme),
      ...gAlerts.map((g) => g.enzyme),
    ]),
  );
  const primaryEnzymesOfDrug = drug.roles
    .filter((r) => r.role === 'substrate' && r.weight === 'primary')
    .map((r) => r.enzyme);

  const allDirs = [
    ...effectiveInteractions.map((i) => i.direction),
    ...gAlerts.map((g) => g.direction),
  ];
  const hasUp = allDirs.some(
    (d) => d === 'increase' || d === 'prodrug-increased',
  );
  const hasDown = allDirs.some(
    (d) => d === 'decrease' || d === 'prodrug-reduced',
  );
  const hasProdrugReduced = allDirs.includes('prodrug-reduced');
  const hasConflict = hasUp && hasDown;

  const primaryEnzymesHit = primaryEnzymesOfDrug.filter((e) =>
    enzymesImpacted.includes(e),
  );
  const dualPathwayHit =
    !hasConflict &&
    (primaryEnzymesHit.length >= 2 ||
      (drug.id === 'anfetamina' &&
        enzymesImpacted.includes('CYP2D6') &&
        enzymesImpacted.includes('Renale / pH')));

  const rawScore =
    effectiveInteractions.reduce((acc, i) => acc + interactionScore(i), 0) +
    gAlerts.reduce((acc, g) => acc + geneticScore(g), 0);
  const clampedScore = Math.max(-3, Math.min(3, rawScore));

  let status: CompoundStatus;
  let statusLabel: string;
  let plainSummary: string;

  if (hasConflict) {
    status = 'conflict';
    statusLabel = en
      ? 'Opposing forces (unpredictable)'
      : 'Spinte opposte (imprevedibile)';
    plainSummary = en
      ? `${dName} receives both upward and downward metabolic pressure (${enzymesImpacted.join(', ')}). Net exposure cannot be reliably guessed without clinical review.`
      : `Su ${dName} agiscono insieme spinte in aumento e spinte in calo (${enzymesImpacted.join(', ')}). Il risultato reale dipende dalla sensibilità individuale e va valutato col medico.`;
  } else if (hasProdrugReduced) {
    status = 'prodrug-impaired';
    statusLabel = en
      ? 'Reduced activation (prodrug)'
      : 'Attivazione ridotta (profarmaco)';
    plainSummary = en
      ? `The enzyme needed to activate ${dName} is impaired (${enzymesImpacted.join(', ')}): therapeutic effect may drop significantly.`
      : `L’enzima necessario ad attivare ${dName} è rallentato (${enzymesImpacted.join(', ')}): l’efficacia clinica può ridursi sensibilmente.`;
  } else if (clampedScore >= 1.8 || (dualPathwayHit && clampedScore > 0)) {
    status = 'increase-strong';
    statusLabel = dualPathwayHit
      ? en
        ? 'Strong increase · dual pathway hit'
        : 'Forte aumento · doppia via rallentata'
      : en
        ? 'Tends to increase strongly'
        : 'Tende ad aumentare sensibilmente';
    plainSummary = dualPathwayHit
      ? en
        ? `Multiple primary elimination pathways of ${dName} are slowed together (${enzymesImpacted.join(' + ')}). Cumulative exposure increase is substantially stronger than a single interaction.`
        : `Attenzione: sono rallentate contemporaneamente più vie principali di eliminazione di ${dName} (${enzymesImpacted.join(' + ')}). L’accumulo potenziale è molto più marcato rispetto a una singola interazione: da verificare col medico.`
      : en
        ? `Exposure to ${dName} tends to increase markedly via ${enzymesImpacted.join(', ')}. Discuss tolerability and monitoring with your clinician.`
        : `L’esposizione a ${dName} tende ad aumentare in modo marcato attraverso ${enzymesImpacted.join(', ')}. Vale la pena confrontarsi col medico per valutare tollerabilità e monitoraggio.`;
  } else if (clampedScore >= 0.85) {
    status = 'increase-moderate';
    statusLabel = en
      ? 'Tends to increase (moderate)'
      : 'Tende ad aumentare (moderato)';
    plainSummary = en
      ? `Clearance of ${dName} is slowed via ${enzymesImpacted.join(', ')}: potential increase in exposure and side effects.`
      : `Lo smaltimento di ${dName} risulta rallentato su ${enzymesImpacted.join(', ')}: possibile aumento dell’esposizione e degli effetti collaterali.`;
  } else if (clampedScore > 0) {
    status = 'increase-mild';
    statusLabel = en ? 'Mild upward push' : 'Lieve spinta in aumento';
    plainSummary = en
      ? `Possible mild slowdown in clearance via ${enzymesImpacted.join(', ')}.`
      : `Possibile leggero rallentamento dello smaltimento tramite ${enzymesImpacted.join(', ')}.`;
  } else if (clampedScore <= -1.8) {
    status = 'decrease-strong';
    statusLabel = en
      ? 'Tends to drop strongly'
      : 'Tende a calare sensibilmente';
    plainSummary = en
      ? `Elimination of ${dName} is strongly accelerated via ${enzymesImpacted.join(', ')}. Efficacy may drop below target: discuss with your clinician.`
      : `L’eliminazione di ${dName} è fortemente accelerata tramite ${enzymesImpacted.join(', ')}. Il farmaco potrebbe risultare meno efficace del previsto: da discutere col medico.`;
  } else if (clampedScore <= -0.85) {
    status = 'decrease-moderate';
    statusLabel = en
      ? 'Tends to drop (moderate)'
      : 'Tende a calare (moderato)';
    plainSummary = en
      ? `Clearance of ${dName} is accelerated via ${enzymesImpacted.join(', ')}: possible drop in effectiveness.`
      : `Lo smaltimento di ${dName} è accelerato su ${enzymesImpacted.join(', ')}: possibile calo dell’efficacia.`;
  } else {
    status = 'decrease-mild';
    statusLabel = en ? 'Mild downward push' : 'Lieve spinta in calo';
    plainSummary = en
      ? `Mild metabolic acceleration detected via ${enzymesImpacted.join(', ')}.`
      : `Lieve accelerazione metabolica rilevata su ${enzymesImpacted.join(', ')}.`;
  }

  let doseSummaryNote = baseDoseHint;
  if (!hasConflict && !hasProdrugReduced) {
    if (clampedScore > 0.8 && doseTier === 'high') {
      doseSummaryNote = en
        ? `High dose tier${drug.doseHints ? ` (${drug.doseHints.high})` : ''}: starting high while clearance is slowed narrows the safety margin.`
        : `Fascia dosaggio: Alto${drug.doseHints ? ` (${drug.doseHints.high})` : ''} — partendo già in fascia alta, la spinta in aumento riduce il margine verso gli effetti collaterali.${drug.doseHints ? ` ${drug.doseHints.causalNote}` : ''}`;
    } else if (clampedScore < -0.8 && doseTier === 'low') {
      doseSummaryNote = en
        ? `Low dose tier${drug.doseHints ? ` (${drug.doseHints.low})` : ''}: starting low while clearance is accelerated increases risk of loss of efficacy.`
        : `Fascia dosaggio: Basso${drug.doseHints ? ` (${drug.doseHints.low})` : ''} — partendo già in fascia bassa, la spinta in calo rende più probabile una perdita di efficacia.${drug.doseHints ? ` ${drug.doseHints.causalNote}` : ''}`;
    }
  }

  return {
    drug,
    doseTier,
    status,
    statusLabel,
    netScore: hasConflict ? 0 : Number(clampedScore.toFixed(2)),
    hasConflict,
    dualPathwayHit,
    affectingInteractions: affecting,
    geneticAlerts: gAlerts,
    plainSummary,
    doseSummaryNote,
    enzymesImpacted,
  };
}

/**
 * Motore completo MedCheck v2:
 * - Interazioni CYP450 / P-gp + effetto causale del dosaggio
 * - Interazioni farmacocinetiche speciali (pH urinario, UGT, clearance renale litio)
 * - Farmacogenomica CPIC (CYP2D6, CYP2C19, CYP2C9) + Fenoconversione
 * - Interazioni non metaboliche / farmacodinamiche (QT, serotonina, SNC, Triple Whammy, ACB, sanguinamento)
 */
export function analyzeTherapy(
  drugs: Drug[],
  doses: Record<string, DoseTier> = {},
  geneticsInput: Partial<GeneticProfile> = DEFAULT_GENETIC_PROFILE,
  lang: Lang = 'it',
): TherapyAnalysis {
  const genetics: GeneticProfile = {
    ...DEFAULT_GENETIC_PROFILE,
    ...geneticsInput,
  };
  const uniqueDrugs = Array.from(
    new Map(drugs.map((d) => [d.id, d])).values(),
  );

  const normalizedDoses: Record<string, DoseTier> = {};
  for (const d of uniqueDrugs) {
    normalizedDoses[d.id] = doses[d.id] ?? 'standard';
  }

  const interactions: PairInteraction[] = [];

  for (const modulator of uniqueDrugs) {
    const modDose = normalizedDoses[modulator.id];
    const modRoles = modulator.roles.filter(
      (r) => r.role === 'inhibitor' || r.role === 'inducer',
    );
    for (const modRole of modRoles) {
      if (!modRole.strength) continue;
      for (const substrate of uniqueDrugs) {
        if (substrate.id === modulator.id) continue;
        // Paxlovid + Clopidogrel è gestito dalla regola clinica NIH/FDA dedicata (calo netto -40–69% del metabolita attivo)
        if (modulator.id === 'paxlovid' && substrate.id === 'clopidogrel') continue;
        const subDose = normalizedDoses[substrate.id];
        const subRoles = substrate.roles.filter(
          (r) => r.role === 'substrate' && r.enzyme === modRole.enzyme,
        );
        for (const subRole of subRoles) {
          interactions.push(
            buildPairInteraction(
              modRole.enzyme,
              modulator,
              modRole,
              modDose,
              substrate,
              subRole.weight ?? 'secondary',
              subDose,
              Boolean(subRole.prodrugActivation),
              lang,
            ),
          );
        }
      }
    }
  }

  interactions.push(
    ...buildSpecialNonCypInteractions(uniqueDrugs, normalizedDoses, lang),
  );

  const strengthRank: Record<ModulatorStrength, number> = {
    strong: 3,
    moderate: 2,
    weak: 1,
  };
  interactions.sort((a, b) => {
    const lDiff = LEVEL_RANK[b.level] - LEVEL_RANK[a.level];
    if (lDiff !== 0) return lDiff;
    return strengthRank[b.strength] - strengthRank[a.strength];
  });

  const { alerts: geneticAlerts, phenoconversions } = analyzeGenetics(
    uniqueDrugs,
    normalizedDoses,
    genetics,
    lang,
  );

  const pdAlerts = analyzePharmacodynamics(uniqueDrugs, lang, normalizedDoses);

  const drugSummaries = uniqueDrugs
    .map((d) =>
      summarizeDrugExposure(
        d,
        normalizedDoses[d.id],
        interactions,
        geneticAlerts,
        genetics,
        lang,
      ),
    )
    .sort((a, b) => {
      const aScore = a.hasConflict
        ? 4
        : a.dualPathwayHit
          ? 3.5
          : Math.abs(a.netScore);
      const bScore = b.hasConflict
        ? 4
        : b.dualPathwayHit
          ? 3.5
          : Math.abs(b.netScore);
      return bScore - aScore;
    });

  const enzymeMap: EnzymeMapEntry[] = ENZYMES.map((info) => {
    const substrates: EnzymeMapEntry['substrates'] = [];
    const inhibitors: EnzymeMapEntry['inhibitors'] = [];
    const inducers: EnzymeMapEntry['inducers'] = [];

    for (const drug of uniqueDrugs) {
      const dose = normalizedDoses[drug.id];
      for (const r of drug.roles) {
        if (r.enzyme !== info.id) continue;
        if (r.role === 'substrate') {
          substrates.push({
            drug,
            weight: r.weight ?? 'secondary',
            prodrugActivation: Boolean(r.prodrugActivation),
          });
        } else if (r.role === 'inhibitor' && r.strength) {
          inhibitors.push({ drug, strength: effectiveStrength(r, dose) });
        } else if (r.role === 'inducer' && r.strength) {
          inducers.push({ drug, strength: effectiveStrength(r, dose) });
        }
      }
    }

    const enzymeInteractions = interactions.filter((i) => i.enzyme === info.id);
    let state: EnzymeMapEntry['state'] = 'idle';
    if (inhibitors.length > 0 && inducers.length > 0) {
      state = 'conflict';
    } else if (inhibitors.length > 0 && substrates.length > 0) {
      state = 'inhibited';
    } else if (inducers.length > 0 && substrates.length > 0) {
      state = 'induced';
    } else if (
      substrates.length > 0 ||
      inhibitors.length > 0 ||
      inducers.length > 0
    ) {
      state = 'substrates-only';
    }

    return {
      info,
      substrates,
      inhibitors,
      inducers,
      interactions: enzymeInteractions,
      state,
    };
  });

  return {
    drugs: uniqueDrugs,
    doses: normalizedDoses,
    genetics,
    interactions,
    geneticAlerts,
    phenoconversions,
    pdAlerts,
    drugSummaries,
    enzymeMap,
    counts: {
      high: interactions.filter((i) => i.level === 'high').length,
      moderate: interactions.filter((i) => i.level === 'moderate').length,
      low: interactions.filter((i) => i.level === 'low').length,
      multiPathwayAlerts: drugSummaries.filter((s) => s.dualPathwayHit).length,
      conflicts: drugSummaries.filter((s) => s.hasConflict).length,
      geneticAlerts: geneticAlerts.length,
      pdHigh: pdAlerts.filter((p) => p.level === 'high').length,
      pdTotal: pdAlerts.length,
    },
  };
}
