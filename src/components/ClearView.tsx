import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  CheckCircle2,
  ClipboardList,
  Dna,
  GitCompare,
  HeartPulse,
  Layers,
  Scale,
  ShieldAlert,
} from 'lucide-react';
import { doseLabel, drugDisplayName } from '../domain/analyzer';
import type {
  AttentionLevel,
  CompoundStatus,
  DrugExposureSummary,
  EnzymeId,
  Lang,
  PairInteraction,
  TherapyAnalysis,
} from '../types';

interface Props {
  analysis: TherapyAnalysis;
  lang: Lang;
  onInspectEnzyme: (enzyme: EnzymeId) => void;
  onOpenPdTab: () => void;
  onOpenGeneticsTab: () => void;
}

const CYP_SET = new Set<string>([
  'CYP3A4',
  'CYP2D6',
  'CYP2C19',
  'CYP2C9',
  'CYP1A2',
  'CYP2B6',
  'CYP2C8',
  'CYP2E1',
  'P-gp',
]);

function statusBadgeClasses(status: CompoundStatus): string {
  switch (status) {
    case 'increase-strong':
    case 'conflict':
      return 'bg-high-wash text-high border-high/25';
    case 'increase-moderate':
    case 'increase-mild':
      return 'bg-mod-wash text-mod border-mod/25';
    case 'decrease-strong':
    case 'decrease-moderate':
    case 'decrease-mild':
      return 'bg-drop-wash text-drop border-drop/25';
    case 'prodrug-impaired':
      return 'bg-prodrug-wash text-prodrug border-prodrug/25';
    default:
      return 'bg-wash text-ink-2 border-line';
  }
}

function levelBadge(
  level: AttentionLevel,
  lang: Lang,
): { label: string; cls: string } {
  const en = lang === 'en';
  if (level === 'high') {
    return {
      label: en ? 'High attention' : 'Attenzione alta',
      cls: 'bg-high-wash text-high border-high/25',
    };
  }
  if (level === 'moderate') {
    return {
      label: en ? 'Moderate attention' : 'Attenzione moderata',
      cls: 'bg-mod-wash text-mod border-mod/25',
    };
  }
  return {
    label: en ? 'Mild / monitor' : 'Lieve / monitorare',
    cls: 'bg-wash text-ink-2 border-line',
  };
}

function ExposureMeter({
  summary,
  lang,
}: {
  summary: DrugExposureSummary;
  lang: Lang;
}) {
  const en = lang === 'en';
  if (summary.hasConflict) {
    return (
      <div className="mt-2.5 flex items-center gap-2 rounded-lg bg-high-wash/70 px-2.5 py-1.5 text-[11px] font-semibold text-high">
        <GitCompare className="h-3.5 w-3.5 shrink-0" />
        {en
          ? 'Opposing forces active: net balance unpredictable without medical review'
          : 'Spinte opposte in corso: bilancio imprevedibile senza valutazione medica'}
      </div>
    );
  }
  if (summary.status === 'prodrug-impaired') {
    return (
      <div className="mt-2.5 flex items-center gap-2 rounded-lg bg-prodrug-wash/70 px-2.5 py-1.5 text-[11px] font-semibold text-prodrug">
        <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
        {en
          ? 'Prodrug: conversion into active form tends to be reduced'
          : 'Profarmaco: la trasformazione nella forma attiva tende a ridursi'}
      </div>
    );
  }

  const normalized = Math.max(-3, Math.min(3, summary.netScore));
  const percent = ((normalized + 3) / 6) * 100;

  return (
    <div className="mt-2.5">
      <div className="flex justify-between text-[10px] font-semibold uppercase tracking-wide text-ink-3 mb-1">
        <span>{en ? 'Tends to drop' : 'Tende a calare'}</span>
        <span>{en ? 'Stable' : 'Stabile'}</span>
        <span>{en ? 'Tends to rise' : 'Tende ad aumentare'}</span>
      </div>
      <div className="relative h-2 w-full rounded-full bg-wash border border-line overflow-hidden">
        <div className="absolute left-1/2 top-0 h-full w-px bg-ink-3/40" />
        {normalized !== 0 && (
          <div
            className={`absolute top-0 h-full rounded-full ${
              normalized > 0 ? 'bg-high/80' : 'bg-drop/80'
            }`}
            style={{
              left: normalized > 0 ? '50%' : `${percent}%`,
              width: `${Math.abs(percent - 50)}%`,
            }}
          />
        )}
      </div>
    </div>
  );
}

function InteractionCard({
  item,
  lang,
  onInspectEnzyme,
}: {
  item: PairInteraction;
  lang: Lang;
  onInspectEnzyme: (enzyme: EnzymeId) => void;
}) {
  const en = lang === 'en';
  const badge = levelBadge(item.level, lang);
  const isUp =
    item.direction === 'increase' || item.direction === 'prodrug-increased';
  const isProdrugDown = item.direction === 'prodrug-reduced';
  const isClickableEnzyme = CYP_SET.has(item.enzyme);

  return (
    <article className="print-break-avoid rounded-2xl border border-line bg-paper p-4 print:p-3 print:shadow-none shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${badge.cls}`}
          >
            {item.level === 'high' && <ShieldAlert className="h-3 w-3" />}
            {badge.label}
          </span>
          {isClickableEnzyme ? (
            <button
              type="button"
              onClick={() => onInspectEnzyme(item.enzyme as EnzymeId)}
              className="mono rounded-full bg-accent-wash px-2.5 py-0.5 text-[11px] font-semibold text-accent hover:bg-accent hover:text-white transition-colors"
              title={en ? 'Open in CYP map' : 'Apri nella mappa citocromi'}
            >
              {item.enzyme}
            </button>
          ) : (
            <span className="mono rounded-full bg-mod-wash px-2.5 py-0.5 text-[11px] font-semibold text-mod">
              {item.enzyme}
            </span>
          )}
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
              isProdrugDown
                ? 'bg-prodrug-wash text-prodrug'
                : isUp
                  ? 'bg-high-wash text-high'
                  : 'bg-drop-wash text-drop'
            }`}
          >
            {isUp ? (
              <ArrowUpRight className="h-3 w-3" />
            ) : (
              <ArrowDownRight className="h-3 w-3" />
            )}
            {isProdrugDown
              ? en
                ? 'Prodrug reduced'
                : 'Profarmaco ridotto'
              : isUp
                ? en
                  ? 'Exposure rising'
                  : 'Esposizione in aumento'
                : en
                  ? 'Exposure dropping'
                  : 'Esposizione in calo'}
          </span>
        </div>
      </div>

      <h3 className="text-sm font-bold text-ink mb-1.5">{item.headline}</h3>
      <p className="text-xs sm:text-[13px] text-ink-2 leading-relaxed mb-2.5">
        {item.plainExplanation}
      </p>

      {item.doseCausalNote && (
        <div className="mb-2.5 flex items-start gap-2 rounded-xl bg-wash px-3 py-2 text-xs text-ink-2">
          <Scale className="h-3.5 w-3.5 shrink-0 text-accent mt-0.5" />
          <div>
            <strong className="text-ink">
              {en ? 'Dosage effect: ' : 'Effetto del dosaggio: '}
            </strong>
            {item.doseCausalNote}
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-2 text-[11px] text-ink-3">
        <span className="mono text-ink-2">{item.mechanism}</span>
        <span>
          {en ? 'Source: ' : 'Fonte: '}
          {item.source}
        </span>
      </div>
    </article>
  );
}

function buildMonitoringChecklist(
  analysis: TherapyAnalysis,
  lang: Lang,
): string[] {
  const en = lang === 'en';
  const items = new Set<string>();
  const kinds = new Set(analysis.pdAlerts.map((a) => a.kind));
  const drugIds = new Set(analysis.drugs.map((d) => d.id));
  const hasAnyAlert =
    analysis.interactions.length > 0 ||
    analysis.pdAlerts.length > 0 ||
    analysis.geneticAlerts.length > 0;

  if (!hasAnyAlert) return [];

  if (kinds.has('qt') || kinds.has('bradycardia')) {
    items.add(
      en
        ? 'ECG (QTc & heart rate) + K+/Mg2+'
        : 'ECG (intervallo QTc e frequenza) + Potassio/Magnesio',
    );
  }
  if (kinds.has('hyperkalemia') || kinds.has('triple-whammy')) {
    items.add(
      en
        ? 'Kidney function (creatinine/eGFR) & Potassium (K+)'
        : 'Creatinina/eGFR e Potassiemia (K+)',
    );
  }
  if (kinds.has('hyponatremia')) {
    items.add(en ? 'Serum Sodium (Na+)' : 'Sodiemia (Na+)');
  }
  if (kinds.has('hypoglycemia')) {
    items.add(
      en ? 'Frequent blood glucose checks' : 'Controllo più frequente della glicemia',
    );
  }
  if (kinds.has('hypotension')) {
    items.add(
      en
        ? 'Seated & standing blood pressure'
        : 'Pressione arteriosa da seduti e in piedi',
    );
  }
  if (
    drugIds.has('warfarin') ||
    drugIds.has('acenocumarolo')
  ) {
    items.add(en ? 'Coagulation INR' : 'Controllo INR');
  }
  if (
    drugIds.has('litio') &&
    analysis.interactions.some((i) => i.substrate.id === 'litio')
  ) {
    items.add(en ? 'Serum Lithium level' : 'Litiemia e funzione renale');
  }
  if (
    analysis.interactions.some((i) => i.enzyme === 'OATP1B1 / BCRP') ||
    analysis.geneticAlerts.some((g) => g.enzyme === 'SLCO1B1')
  ) {
    items.add(
      en ? 'Muscle symptoms / CPK (statins)' : 'Sintomi muscolari / CPK (statine)',
    );
  }
  if (
    drugIds.has('azatioprina') ||
    (drugIds.has('metotrexato') &&
      analysis.pdAlerts.some((a) => a.id.includes('mtx')))
  ) {
    items.add(
      en
        ? 'Complete Blood Count (CBC) & liver enzymes'
        : 'Emocromo completo e transaminasi epatiche',
    );
  }
  if (
    drugIds.has('levotiroxina') &&
    (analysis.interactions.some((i) => i.substrate.id === 'levotiroxina') ||
      analysis.pdAlerts.some((a) =>
        a.drugs.some((d) => d.id === 'levotiroxina'),
      ))
  ) {
    items.add(en ? 'Thyroid TSH (in 4–8 weeks)' : 'TSH tiroideo (a 4–8 settimane)');
  }
  if (kinds.has('stomach-ph') && (drugIds.has('metformina') || drugIds.has('vitamina-b12'))) {
    items.add(en ? 'Vitamin B12 & Magnesium' : 'Vitamina B12 e Magnesio');
  }

  return Array.from(items);
}

export function ClearView({
  analysis,
  lang,
  onInspectEnzyme,
  onOpenPdTab,
  onOpenGeneticsTab,
}: Props) {
  const en = lang === 'en';

  if (analysis.drugs.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-line bg-paper p-8 text-center">
        <p className="text-sm font-semibold text-ink mb-1">
          {en
            ? 'Ready for analysis: enter medications or lifestyle factors above'
            : 'Pronto per l’analisi: inserisci i farmaci o le abitudini qui sopra'}
        </p>
        <p className="text-xs text-ink-2 max-w-lg mx-auto">
          {en
            ? 'Search any active ingredient across 12 medical specialties, adjust Low / Standard / High dose tiers, and optionally configure CYP2D6 / CYP2C19 / CYP2C9 genetic status in the Genetics (CPIC) tab.'
            : 'Cerca qualsiasi principio attivo su 12 specialità mediche, imposta la fascia di dosaggio (Basso / Medio / Alto) e — se disponibile — configura il profilo genetico CYP2D6 / CYP2C19 / CYP2C9 nella scheda Genetica (CPIC).'}
        </p>
      </div>
    );
  }

  const { counts, drugSummaries, interactions, pdAlerts, geneticAlerts, phenoconversions } =
    analysis;
  const monitoringItems = buildMonitoringChecklist(analysis, lang);
  const hasNonCypRisk =
    pdAlerts.length > 0 || geneticAlerts.length > 0 || phenoconversions.length > 0;

  return (
    <div className="space-y-5">
      {/* KPI strip */}
      <div className="print-break-avoid grid grid-cols-2 sm:grid-cols-4 print:grid-cols-4 gap-2.5 print:gap-2">
        <div className="rounded-xl border border-line bg-paper p-3">
          <div className="text-[11px] font-semibold uppercase tracking-wide text-ink-3">
            {en ? 'Metabolic (PK)' : 'Metaboliche (CYP)'}
          </div>
          <div className="mono text-xl font-bold text-ink mt-0.5">
            {interactions.length}
          </div>
          <div className="text-[11px] text-ink-2">
            {counts.high} {en ? 'high attention' : 'attenzione alta'}
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenPdTab}
          className={`rounded-xl border p-3 text-left transition-colors ${
            counts.pdHigh > 0
              ? 'border-high/35 bg-high-wash/60 hover:bg-high-wash'
              : counts.pdTotal > 0
                ? 'border-mod/35 bg-mod-wash/60 hover:bg-mod-wash'
                : 'border-line bg-paper hover:bg-wash'
          }`}
        >
          <div className="text-[11px] font-semibold uppercase tracking-wide text-ink-3">
            {en ? 'Non-metabolic (PD)' : 'Non metaboliche'}
          </div>
          <div
            className={`mono text-xl font-bold mt-0.5 ${
              counts.pdHigh > 0
                ? 'text-high'
                : counts.pdTotal > 0
                  ? 'text-mod'
                  : 'text-ink'
            }`}
          >
            {counts.pdTotal}
          </div>
          <div className="text-[11px] text-ink-2">
            {en ? '19 clinical domains' : '19 aree cliniche'}
          </div>
        </button>
        <button
          type="button"
          onClick={onOpenGeneticsTab}
          className={`rounded-xl border p-3 text-left transition-colors ${
            counts.geneticAlerts > 0 || phenoconversions.length > 0
              ? 'border-mod/35 bg-mod-wash/60 hover:bg-mod-wash'
              : 'border-line bg-paper hover:bg-wash'
          }`}
        >
          <div className="text-[11px] font-semibold uppercase tracking-wide text-ink-3">
            {en ? 'Genetics / Phenoconv.' : 'Genetica / Fenoconv.'}
          </div>
          <div className="mono text-xl font-bold text-ink mt-0.5">
            {counts.geneticAlerts + phenoconversions.length}
          </div>
          <div className="text-[11px] text-ink-2">
            {en ? '6 CPIC® genes' : '6 geni CPIC®'}
          </div>
        </button>
        <div
          className={`rounded-xl border p-3 ${
            counts.multiPathwayAlerts > 0 || counts.conflicts > 0
              ? 'border-high/30 bg-high-wash/50'
              : 'border-line bg-paper'
          }`}
        >
          <div className="text-[11px] font-semibold uppercase tracking-wide text-ink-3">
            {en ? 'Multi-pathway / Conflicts' : 'Doppie vie / Conflitti'}
          </div>
          <div className="mono text-xl font-bold text-ink mt-0.5">
            {counts.multiPathwayAlerts + counts.conflicts}
          </div>
          <div className="text-[11px] text-ink-2">
            {en ? 'cumulative polypharmacy' : 'effetto cumulativo'}
          </div>
        </div>
      </div>

      {/* Cross-tab alert banners (solo schermo; in stampa le sezioni complete compaiono sotto) */}
      {(pdAlerts.length > 0 || geneticAlerts.length > 0 || phenoconversions.length > 0) && (
        <div className="no-print space-y-2">
          {pdAlerts.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-high/30 bg-high-wash/60 px-3.5 py-2.5 text-xs">
              <div className="flex items-center gap-2 text-ink">
                <HeartPulse className="h-4 w-4 text-high shrink-0" />
                <span>
                  <strong className="text-high">
                    {pdAlerts.length}{' '}
                    {en
                      ? 'non-metabolic alert(s) detected:'
                      : pdAlerts.length === 1
                        ? 'allerta non metabolica rilevata:'
                        : 'allerte non metaboliche rilevate:'}
                  </strong>{' '}
                  {pdAlerts.map((a) => a.title).join(' · ')}
                </span>
              </div>
              <button
                type="button"
                onClick={onOpenPdTab}
                className="no-print shrink-0 rounded-lg bg-high px-2.5 py-1 text-[11px] font-bold text-white hover:opacity-90"
              >
                {en ? 'Inspect details' : 'Apri dettagli'}
              </button>
            </div>
          )}

          {(geneticAlerts.length > 0 || phenoconversions.length > 0) && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-mod/35 bg-mod-wash/65 px-3.5 py-2.5 text-xs">
              <div className="flex items-center gap-2 text-ink">
                <Dna className="h-4 w-4 text-mod shrink-0" />
                <span>
                  <strong className="text-mod">
                    {en
                      ? 'Pharmacogenetics / Phenoconversion active:'
                      : 'Farmacogenetica / Fenoconversione attiva:'}
                  </strong>{' '}
                  {phenoconversions.length > 0
                    ? phenoconversions
                        .map((p) => `${p.enzyme} (${p.genotype} → ${p.effective})`)
                        .join(', ')
                    : geneticAlerts.map((g) => g.headline).slice(0, 2).join(' · ')}
                </span>
              </div>
              <button
                type="button"
                onClick={onOpenGeneticsTab}
                className="no-print shrink-0 rounded-lg bg-mod px-2.5 py-1 text-[11px] font-bold text-white hover:opacity-90"
              >
                {en ? 'Open Genetics' : 'Apri Genetica'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Esami / controlli suggeriti da discutere col medico */}
      {monitoringItems.length > 0 && (
        <div className="print-break-avoid rounded-xl border border-accent/25 bg-paper px-3.5 py-2.5 text-xs shadow-sm">
          <div className="flex items-center gap-1.5 font-bold text-accent mb-1.5">
            <ClipboardList className="h-3.5 w-3.5" />
            {en
              ? 'Suggested parameters to review with your physician'
              : 'Controlli ed esami da discutere col medico per questa terapia'}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {monitoringItems.map((item) => (
              <span
                key={item}
                className="rounded-full bg-accent-wash px-2.5 py-0.5 text-[11px] font-semibold text-accent"
              >
                {item}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Bilancio per farmaco */}
      <section>
        <div className="print-keep-with-next mb-2.5 flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wider text-ink-2">
            {en
              ? 'Expected metabolic exposure per drug'
              : 'Bilancio metabolico atteso per ogni farmaco'}
          </h2>
          <span className="text-[11px] text-ink-3">
            {en
              ? 'Combines CYP450, renal pH, UGT, genetics & dose tier'
              : 'Incrocia CYP450, pH renale, UGT, genetica e dosaggio'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 print:block print:space-y-2.5">
          {drugSummaries.map((summary) => (
            <div
              key={summary.drug.id}
              className="print-break-avoid rounded-2xl border border-line bg-paper p-4 print:p-3 print:shadow-none shadow-sm"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <h3 className="text-sm font-bold text-ink">
                      {drugDisplayName(summary.drug, lang)}
                    </h3>
                    <span className="mono rounded bg-wash px-1.5 py-0.5 text-[10px] font-semibold text-ink-2 border border-line">
                      {en ? 'Dose: ' : 'Dose: '}
                      {doseLabel(summary.doseTier, lang)}
                    </span>
                    {summary.drug.narrowTherapeuticIndex && (
                      <span className="rounded bg-high-wash px-1.5 py-0.5 text-[10px] font-bold text-high">
                        {en ? 'Narrow TI' : 'Margine stretto'}
                      </span>
                    )}
                  </div>
                  {summary.drug.brands.length > 0 && (
                    <div className="text-[11px] text-ink-3">
                      {summary.drug.brands.join(', ')}
                    </div>
                  )}
                </div>
                <span
                  className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${statusBadgeClasses(
                    summary.status,
                  )}`}
                >
                  {summary.statusLabel}
                </span>
              </div>

              {summary.dualPathwayHit && (
                <div className="mt-2 inline-flex items-center gap-1 rounded-md bg-mod-wash px-2 py-1 text-[11px] font-semibold text-mod">
                  <Layers className="h-3.5 w-3.5" />
                  {en
                    ? 'Multiple primary pathways hit:'
                    : 'Più vie principali coinvolte insieme:'}{' '}
                  <span className="mono">
                    {summary.enzymesImpacted.join(' + ')}
                  </span>
                </div>
              )}

              <p className="mt-2 text-xs text-ink-2 leading-relaxed">
                {summary.plainSummary}
              </p>

              <p className="mt-1.5 rounded-lg bg-wash/75 px-2.5 py-1.5 text-[11px] text-ink-2 leading-relaxed">
                <strong className="text-ink">
                  {en ? 'Dosage context: ' : 'Ruolo del dosaggio: '}
                </strong>
                {summary.doseSummaryNote}
              </p>

              <ExposureMeter summary={summary} lang={lang} />
            </div>
          ))}
        </div>
      </section>

      {/* Elenco interazioni metaboliche */}
      <section>
        <h2 className="print-keep-with-next mb-2.5 text-sm font-bold uppercase tracking-wider text-ink-2">
          {en
            ? 'Metabolic interaction details (CYP450, P-gp, UGT & renal clearance)'
            : 'Dettaglio delle interazioni metaboliche (citocromi, P-gp, UGT e rene)'}
        </h2>
        {interactions.length === 0 ? (
          hasNonCypRisk ? (
            <div className="flex items-start gap-3 rounded-2xl border border-mod/35 bg-mod-wash/60 p-4">
              <AlertTriangle className="h-5 w-5 shrink-0 text-mod mt-0.5" />
              <div>
                <div className="text-sm font-bold text-mod">
                  {en
                    ? 'No CYP450/metabolic clash — BUT active non-metabolic or genetic alerts exist'
                    : 'Nessuna interazione CYP450 diretta — MA sono presenti allerte non metaboliche o genetiche'}
                </div>
                <p className="text-xs text-ink-2 mt-0.5 m-0">
                  {en
                    ? 'A clean CYP450 profile does NOT mean zero risk: inspect the Non-Metabolic (PD) and Genetics (CPIC) sections highlighted above.'
                    : 'Avere i citocromi liberi NON significa assenza di rischi: controlla gli avvisi nelle schede «Non metaboliche» e «Genetica (CPIC)» segnalati qui sopra.'}
                </p>
              </div>
            </div>
          ) : (
            <div className="flex items-start gap-3 rounded-2xl border border-accent/25 bg-accent-wash/50 p-4">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-accent mt-0.5" />
              <div>
                <div className="text-sm font-bold text-accent">
                  {en
                    ? 'No direct metabolic (CYP450/P-gp) interaction detected'
                    : 'Nessuna interazione metabolica diretta rilevata'}
                </div>
                <p className="text-xs text-ink-2 mt-0.5 m-0">
                  {en
                    ? 'Always verify patient-specific factors (kidney/liver function, age, exact doses) with a physician or pharmacist.'
                    : 'Verifica sempre con medico o farmacista i fattori individuali (reni, fegato, età, dosi esatte).'}
                </p>
              </div>
            </div>
          )
        ) : (
          <div className="space-y-3">
            {interactions.map((item) => (
              <InteractionCard
                key={item.id}
                item={item}
                lang={lang}
                onInspectEnzyme={onInspectEnzyme}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
