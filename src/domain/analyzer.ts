import { ENZYMES } from '../data/enzymes';
import { DEFAULT_GENETIC_PROFILE } from '../data/pharmacogenomics';
import type {
  AttentionLevel,
  CompoundStatus,
  DoseTier,
  Drug,
  DrugExposureSummary,
  EnzymeId,
  EnzymeMapEntry,
  EnzymeRole,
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
    headline,
    plainExplanation,
    doseCausalNote,
    mechanism,
    source: `${modulator.source} · ${substrate.source}`,
  };
}

function buildSpecialNonCypInteractions(
  drugs: Drug[],
  doses: Record<string, DoseTier>,
  lang: Lang,
): PairInteraction[] {
  const en = lang === 'en';
  const byId = new Map(drugs.map((d) => [d.id, d]));
  const extras: PairInteraction[] = [];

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
    for (const indId of ['carbamazepina', 'fenitoina', 'fenobarbital'] as const) {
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
    for (const indId of ['carbamazepina', 'fenitoina', 'fenobarbital', 'rifampicina'] as const) {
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
      'celecoxib',
      'ketoprofene',
      'ketorolac',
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
    for (const indId of ['carbamazepina', 'fenitoina', 'fenobarbital', 'rifampicina', 'iperico'] as const) {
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
  }

  return extras;
}

/**
 * Motore Farmacogenetico CPIC + Fenoconversione (Drug-Gene-Drug Interaction).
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

    // Controlla fenoconversione da inibitori/induttori forti presenti in terapia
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
            : genotype === 'RM'
              ? 'NM'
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

    // Genera avvisi genetici quando il GENOTIPO impostato è diverso da NM,
    // valutando severità e direzione sul fenotipo EFFETTIVO (dopo fenoconversione!).
    if (genotype === 'NM') continue;

    for (const drug of drugs) {
      const subRole = drug.roles.find(
        (r) => r.enzyme === gene && r.role === 'substrate',
      );
      if (!subRole) continue;
      const isPrimary = (subRole.weight ?? 'secondary') === 'primary';
      const isProdrugAct = Boolean(subRole.prodrugActivation);
      const dName = drugDisplayName(drug, lang);

      // Se un RM/UM viene fenoconvertito a NM da un inibitore moderato, nessun allarme di eccesso/difetto genetico
      if (effective === 'NM') continue;

      // PM o IM effettivo -> rallentamento (genetico puro o aggravato da fenoconversione)
      if (effective === 'PM' || effective === 'IM') {
        const isPM = effective === 'PM';
        const phenoTag = phenoconverted
          ? en
            ? `${pLabels[genotype]} → ${pLabels[effective]} (phenoconverted)`
            : `${pLabels[genotype]} → ${pLabels[effective]} (fenoconvertito)`
          : pLabels[effective];

        if (isProdrugAct) {
          alerts.push({
            id: `pgx:${gene}:${genotype}->${effective}:${drug.id}`,
            enzyme: gene,
            drug,
            genotypePhenotype: genotype,
            effectivePhenotype: effective,
            phenoconverted,
            direction: 'prodrug-reduced',
            level: isPM || isPrimary ? 'high' : 'moderate',
            headline: en
              ? `${gene} ${phenoTag}: reduced activation of prodrug ${dName}`
              : `${gene} ${phenoTag}: attivazione ridotta del profarmaco ${dName}`,
            plainExplanation: phenoconverted
              ? en
                ? `Although baseline DNA is ${pLabels[genotype]}, concurrent enzyme inhibition shifts ${gene} functionally to ${pLabels[effective]}, blocking conversion of ${dName} into its active form (CPIC).`
                : `Anche se il DNA di base è ${pLabels[genotype]}, l’inibitore presente in terapia sposta funzionalmente ${gene} a ${pLabels[effective]}, frenando l’attivazione di ${dName} nella sua forma attiva (CPIC).`
              : en
                ? `With a genetically ${pLabels[effective]} ${gene}, the body cannot efficiently convert ${dName} into its active form, risking poor clinical efficacy (CPIC guideline).`
                : `Con un profilo genetico ${gene} ${pLabels[effective]}, l’organismo fatica a trasformare ${dName} nella sua forma attiva, con rischio concreto di efficacia ridotta o assente (linee guida CPIC).`,
            source: 'CPIC® · PharmGKB / FDA PGx Table',
          });
        } else if (isPrimary || isPM || drug.narrowTherapeuticIndex) {
          // CPIC 2023: Fluoxetina in CYP2D6 PM non ha raccomandazione ad alto rischio (norfluoxetina compensa)
          const isFluoxetine2D6 = gene === 'CYP2D6' && drug.id === 'fluoxetina';
          const isCitalopram2C19PM =
            gene === 'CYP2C19' &&
            isPM &&
            (drug.id === 'citalopram' || drug.id === 'escitalopram');

          const level: AttentionLevel = isFluoxetine2D6
            ? 'moderate'
            : (isPM && isPrimary) || Boolean(drug.narrowTherapeuticIndex)
              ? 'high'
              : 'moderate';

          let extraNote = '';
          if (isCitalopram2C19PM) {
            extraNote =
              drug.id === 'citalopram'
                ? en
                  ? ' FDA/CPIC 2023 sets a strict 20 mg/day maximum dose for citalopram in CYP2C19 PM due to QT prolongation risk.'
                  : ' FDA/CPIC 2023 fissano un tetto massimo di 20 mg/die per citalopram nei PM CYP2C19 per il rischio di allungamento QT.'
                : en
                  ? ' CPIC 2023 recommends a 50% dose reduction or an alternative SSRI in CYP2C19 PM.'
                  : ' CPIC 2023 consiglia di ridurre la dose del 50% o valutare un’alternativa nei PM CYP2C19.';
          } else if (isFluoxetine2D6) {
            extraNote = en
              ? ' Note: CPIC 2023 notes active norfluoxetine compensates partially, so no mandatory dose cut is required, though monitoring tolerability is reasonable.'
              : ' Nota: per CPIC 2023 il metabolita attivo norfluoxetina compensa in parte; non è richiesto un taglio rigido ma conviene monitorare la tollerabilità.';
          }

          alerts.push({
            id: `pgx:${gene}:${genotype}->${effective}:${drug.id}`,
            enzyme: gene,
            drug,
            genotypePhenotype: genotype,
            effectivePhenotype: effective,
            phenoconverted,
            direction: 'increase',
            level,
            headline: en
              ? `${gene} ${phenoTag}: higher expected exposure to ${dName}`
              : `${gene} ${phenoTag}: esposizione più alta attesa per ${dName}`,
            plainExplanation:
              (en
                ? `Because functional ${gene} activity is ${isPM ? 'absent/very low' : 'reduced'}, ${dName} is cleared more slowly than average — increasing side-effect sensitivity even at standard doses.`
                : `Poiché l’attività effettiva di ${gene} è ${isPM ? 'assente o quasi nulla' : 'ridotta'}, ${dName} viene smaltito più lentamente della media: possono comparire effetti collaterali anche a dosi standard.`) +
              extraNote,
            source: 'CPIC® 2023 · PharmGKB / FDA PGx Table',
          });
        }
      }

      // RM o UM effettivo -> metabolismo accelerato
      if (effective === 'RM' || effective === 'UM') {
        const isUM = effective === 'UM';
        if (isProdrugAct && (drug.id === 'codeina' || drug.id === 'tramadolo')) {
          alerts.push({
            id: `pgx:${gene}:${genotype}->${effective}:${drug.id}`,
            enzyme: gene,
            drug,
            genotypePhenotype: genotype,
            effectivePhenotype: effective,
            phenoconverted,
            direction: 'prodrug-increased',
            level: 'high',
            headline: en
              ? `CRITICAL CPIC ALERT · ${gene} ${pLabels[effective]}: rapid toxic conversion of ${dName}`
              : `ALLERTA CPIC ALTA · ${gene} ${pLabels[effective]}: conversione ultrarapida di ${dName}`,
            plainExplanation: en
              ? `In ${gene} Ultrarapid Metabolizers, ${dName} converts too rapidly into active opioid (morphine / O-desmethyltramadol), causing dangerous sedation or respiratory toxicity. CPIC advises avoiding ${dName}.`
              : `Nei metabolizzatori ultrarapidi ${gene}, ${dName} viene convertito troppo rapidamente in oppioide attivo (morfina / O-desmetiltramadolo), con rischio grave di tossicità e depressione respiratoria. Le linee guida CPIC raccomandano di evitarlo.`,
            source: 'CPIC® Opioid Guideline · FDA Warning',
          });
        } else if (isProdrugAct) {
          // Clopidogrel (CYP2C19 RM/UM) o Tamoxifene (CYP2D6 UM): attivazione normale/aumentata, NON "minor effetto"!
          // Per linee guida CPIC 2018/2022, in RM/UM questi profarmaci mantengono piena attivazione (dose standard).
          continue;
        } else if (isPrimary) {
          alerts.push({
            id: `pgx:${gene}:${genotype}->${effective}:${drug.id}`,
            enzyme: gene,
            drug,
            genotypePhenotype: genotype,
            effectivePhenotype: effective,
            phenoconverted,
            direction: 'decrease',
            level: isUM ? 'high' : 'moderate',
            headline: en
              ? `${gene} ${pLabels[effective]}: faster clearance of ${dName} (risk of lower response)`
              : `${gene} ${pLabels[effective]}: smaltimento accelerato di ${dName} (rischio minor effetto)`,
            plainExplanation: en
              ? `With ${pLabels[effective]} ${gene} activity, ${dName} is cleared faster than usual, which may lead to inadequate response at standard doses (CPIC).`
              : `Con un profilo ${gene} ${pLabels[effective]}, ${dName} viene eliminato più in fretta del normale e può risultare meno efficace alle dosi standard (CPIC).`,
            source: 'CPIC® · PharmGKB',
          });
        }
      }
    }
  }

  // SLCO1B1 (CPIC 2022 Statins)
  const slco = genetics.SLCO1B1 ?? 'NM';
  if (slco === 'PM' || slco === 'IM') {
    const statinIds = new Set([
      'simvastatina',
      'atorvastatina',
      'rosuvastatina',
      'pravastatina',
      'fluvastatina',
    ]);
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
        phenoconverted: false,
        direction: 'increase',
        level: isHigh ? 'high' : 'moderate',
        headline: en
          ? `SLCO1B1 ${slco === 'PM' ? 'Poor' : 'Decreased'} Function: higher ${dName} myopathy risk`
          : `SLCO1B1 funzione ${slco === 'PM' ? 'scarsa' : 'ridotta'}: rischio miopatia più alto con ${dName}`,
        plainExplanation: en
          ? `Impaired SLCO1B1 hepatic uptake raises systemic ${dName} levels and muscle toxicity risk.${
              isSimva
                ? ' CPIC 2022 recommends avoiding simvastatin and choosing an alternative statin.'
                : ' CPIC 2022 suggests lower starting dose or monitoring for muscle aches/CK.'
            }`
          : `Il ridotto ingresso epatico via SLCO1B1 fa restare più ${dName} nel sangue, aumentando il rischio di dolori muscolari e miopatia.${
              isSimva
                ? ' CPIC 2022 raccomanda di evitare simvastatina e scegliere un’altra statina.'
                : ' CPIC 2022 suggerisce dosi prudenti e controllo di eventuali dolori muscolari/CPK.'
            }`,
        source: 'CPIC® Statin Guideline 2022',
      });
    }
  }

  // VKORC1 (CPIC Warfarin / Acenocoumarol)
  const vkorc1 = genetics.VKORC1 ?? 'NM';
  if (vkorc1 === 'PM' || vkorc1 === 'IM') {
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
        phenoconverted: false,
        direction: 'increase',
        level: isHighSens ? 'high' : 'moderate',
        headline: en
          ? `VKORC1 ${isHighSens ? 'High Sensitivity (A/A)' : 'Increased Sensitivity (G/A)'}: lower ${dName} dose needed`
          : `VKORC1 ${isHighSens ? 'Alta sensibilità (A/A)' : 'Sensibilità aumentata (G/A)'}: ${dName} più potente del previsto`,
        plainExplanation: en
          ? `This VKORC1 variant makes clotting factors far more sensitive to ${dName}, markedly raising the risk of supratherapeutic INR and bleeding at standard starting doses (CPIC).`
          : `Questa variante di VKORC1 rende la coagulazione molto più sensibile a ${dName}: a dosi standard l’INR sale rapidamente con alto rischio di sanguinamento (CPIC).`,
        source: 'CPIC® Warfarin Guideline · PharmGKB',
      });
    }
  }

  // CYP3A5 (CPIC Tacrolimus)
  const cyp3a5 = genetics.CYP3A5 ?? 'NM';
  if (cyp3a5 === 'RM' || cyp3a5 === 'UM') {
    const tacrolimus = drugs.find((d) => d.id === 'tacrolimus');
    if (tacrolimus) {
      alerts.push({
        id: `pgx:CYP3A5:${cyp3a5}:tacrolimus`,
        enzyme: 'CYP3A5',
        drug: tacrolimus,
        genotypePhenotype: cyp3a5,
        effectivePhenotype: cyp3a5,
        phenoconverted: false,
        direction: 'decrease',
        level: 'high',
        headline: en
          ? `CYP3A5 Expressor (${cyp3a5 === 'UM' ? '*1/*1' : '*1/*3'}): rapid Tacrolimus clearance (low trough risk)`
          : `CYP3A5 Espressore (${cyp3a5 === 'UM' ? '*1/*1' : '*1/*3'}): smaltimento rapido del Tacrolimus`,
        plainExplanation: en
          ? 'CYP3A5 expressors clear tacrolimus significantly faster than European non-expressors (*3/*3), risking subtherapeutic blood levels and transplant rejection without CPIC-guided higher starting doses (1.5–2×) and TDM.'
          : 'Gli espressori CYP3A5 eliminano il tacrolimus molto più velocemente rispetto allo standard europeo (*3/*3), rischiando livelli insufficienti nel sangue: CPIC raccomanda una dose iniziale più alta (1,5–2×) guidata dal dosaggio plasmatico.',
        source: 'CPIC® Tacrolimus Guideline',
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
