import { useState } from 'react';
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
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
  CompoundStatus,
  DrugExposureSummary,
  EnzymeId,
  Lang,
  PairInteraction,
  TherapyAnalysis,
} from '../types';
import { RelevanceBadge, SourcePills } from './ClinicalBadges';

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
      <div className="mt-2 flex items-center gap-2 rounded-lg bg-high-wash/70 px-2.5 py-1.5 text-[11px] font-semibold text-high">
        <GitCompare className="h-3.5 w-3.5 shrink-0" />
        {en
          ? 'Opposing forces active: net balance depends on clinical evaluation'
          : 'Spinte opposte in corso: bilancio netto da valutare clinicamente'}
      </div>
    );
  }
  if (summary.status === 'prodrug-impaired') {
    return (
      <div className="mt-2 flex items-center gap-2 rounded-lg bg-prodrug-wash/70 px-2.5 py-1.5 text-[11px] font-semibold text-prodrug">
        <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
        {en
          ? 'Prodrug: conversion into active form may be reduced'
          : 'Profarmaco: la trasformazione nella forma attiva può ridursi'}
      </div>
    );
  }

  const normalized = Math.max(-3, Math.min(3, summary.netScore));
  const percent = ((normalized + 3) / 6) * 100;

  return (
    <div className="mt-2">
      <div className="flex justify-between text-[10px] font-semibold uppercase tracking-wide text-ink-3 mb-1">
        <span>{en ? 'Lower' : 'Calo'}</span>
        <span>{en ? 'Stable' : 'Stabile'}</span>
        <span>{en ? 'Higher' : 'Aumento'}</span>
      </div>
      <div className="relative h-1.5 w-full rounded-full bg-wash border border-line overflow-hidden">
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
  const [expanded, setExpanded] = useState(false);
  const en = lang === 'en';
  const isUp =
    item.direction === 'increase' || item.direction === 'prodrug-increased';
  const isProdrugDown = item.direction === 'prodrug-reduced';
  const isClickableEnzyme = CYP_SET.has(item.enzyme);
  const modName = drugDisplayName(item.modulator, lang);
  const subName = drugDisplayName(item.substrate, lang);

  return (
    <article className="print-break-avoid rounded-2xl border border-line bg-paper p-3.5 print:p-3 print:shadow-none shadow-sm">
      {/* Riga 1: Classificazione clinica + Coppia + Via */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <RelevanceBadge relevance={item.clinicalRelevance} lang={lang} />
          <span className="text-xs sm:text-sm font-bold text-ink">
            {modName} ↔ {subName}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {isClickableEnzyme ? (
            <button
              type="button"
              onClick={() => onInspectEnzyme(item.enzyme as EnzymeId)}
              className="mono rounded-full bg-accent-wash px-2 py-0.5 text-[11px] font-semibold text-accent hover:bg-accent hover:text-white transition-colors"
              title={en ? 'Open in CYP map' : 'Apri nella mappa citocromi'}
            >
              {item.enzyme}
            </button>
          ) : (
            <span className="mono rounded-full bg-mod-wash px-2 py-0.5 text-[11px] font-semibold text-mod">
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
                ? 'Activation ↓'
                : 'Attivazione ↓'
              : isUp
                ? en
                  ? 'Levels ↑'
                  : 'Livelli ↑'
                : en
                  ? 'Levels ↓'
                  : 'Livelli ↓'}
          </span>
        </div>
      </div>

      {/* Vista sintetica clinica (2 righe secche) */}
      <div className="space-y-1 text-xs text-ink-2">
        <p className="m-0">
          <strong className="text-ink">{en ? 'Effect: ' : 'Effetto: '}</strong>
          {item.shortEffect}
        </p>
        <p className="m-0">
          <strong className="text-ink">
            {en ? 'Management: ' : 'Gestione possibile: '}
          </strong>
          {item.managementStrategy}
        </p>
      </div>

      {/* Dettagli a comparsa */}
      {expanded && (
        <div className="mt-2.5 space-y-2 border-t border-line pt-2.5 text-xs text-ink-2">
          <p className="m-0 leading-relaxed">{item.plainExplanation}</p>
          {item.doseCausalNote && (
            <div className="flex items-start gap-2 rounded-xl bg-wash px-3 py-2">
              <Scale className="h-3.5 w-3.5 shrink-0 text-accent mt-0.5" />
              <div>
                <strong className="text-ink">
                  {en ? 'Dosage context: ' : 'Ruolo del dosaggio: '}
                </strong>
                {item.doseCausalNote}
              </div>
            </div>
          )}
          <div className="mono text-[11px] text-ink-3">
            {en ? 'Mechanism: ' : 'Meccanismo: '}
            <span className="text-ink-2">{item.mechanism}</span>
          </div>
        </div>
      )}

      {/* Footer: Fonti consultabili + Pulsante dettagli */}
      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-2">
        <SourcePills refs={item.sourceRefs} lang={lang} />
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="no-print inline-flex items-center gap-1 rounded-lg border border-line bg-wash/70 px-2.5 py-1 text-[11px] font-semibold text-ink-2 hover:bg-wash hover:text-ink transition-colors"
        >
          {expanded ? (
            <>
              <ChevronUp className="h-3.5 w-3.5" />
              {en ? 'Hide details' : 'Chiudi dettagli'}
            </>
          ) : (
            <>
              <ChevronDown className="h-3.5 w-3.5" />
              {en ? 'Show details' : 'Dettagli'}
            </>
          )}
        </button>
      </div>
    </article>
  );
}

function DrugSummaryCard({
  summary,
  lang,
}: {
  summary: DrugExposureSummary;
  lang: Lang;
}) {
  const [expanded, setExpanded] = useState(false);
  const en = lang === 'en';

  return (
    <div className="print-break-avoid rounded-2xl border border-line bg-paper p-3.5 print:p-3 print:shadow-none shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <h3 className="text-sm font-bold text-ink">
              {drugDisplayName(summary.drug, lang)}
            </h3>
            <span className="mono rounded bg-wash px-1.5 py-0.5 text-[10px] font-semibold text-ink-2 border border-line">
              {doseLabel(summary.doseTier, lang)}
            </span>
            {summary.drug.narrowTherapeuticIndex && (
              <span className="rounded bg-high-wash px-1.5 py-0.5 text-[10px] font-bold text-high">
                {en ? 'Narrow TI' : 'Margine stretto'}
              </span>
            )}
          </div>
          {summary.enzymesImpacted.length > 0 && (
            <div className="mono text-[10px] text-ink-3 mt-0.5">
              {summary.enzymesImpacted.join(' · ')}
            </div>
          )}
        </div>
        <span
          className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-bold ${statusBadgeClasses(
            summary.status,
          )}`}
        >
          {summary.statusLabel}
        </span>
      </div>

      {summary.dualPathwayHit && (
        <div className="mt-1.5 inline-flex items-center gap-1 rounded-md bg-mod-wash px-2 py-0.5 text-[11px] font-semibold text-mod">
          <Layers className="h-3 w-3" />
          {en ? 'Multiple pathways hit' : 'Più vie coinvolte insieme'}
        </div>
      )}

      <ExposureMeter summary={summary} lang={lang} />

      {expanded && (
        <div className="mt-2.5 space-y-1.5 border-t border-line pt-2 text-xs text-ink-2">
          <p className="m-0 leading-relaxed">{summary.plainSummary}</p>
          <p className="m-0 rounded-lg bg-wash/75 px-2.5 py-1.5 text-[11px] leading-relaxed">
            <strong className="text-ink">
              {en ? 'Dosage context: ' : 'Dosaggio: '}
            </strong>
            {summary.doseSummaryNote}
          </p>
        </div>
      )}

      <div className="no-print mt-2 flex justify-end">
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="inline-flex items-center gap-1 text-[11px] font-semibold text-accent hover:underline"
        >
          {expanded ? (
            <>
              <ChevronUp className="h-3 w-3" />
              {en ? 'Hide details' : 'Chiudi'}
            </>
          ) : (
            <>
              <ChevronDown className="h-3 w-3" />
              {en ? 'Details' : 'Dettagli'}
            </>
          )}
        </button>
      </div>
    </div>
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
        : 'ECG (QTc e frequenza) + K+/Mg2+',
    );
  }
  if (kinds.has('hyperkalemia') || kinds.has('triple-whammy')) {
    items.add(
      en
        ? 'Creatinine/eGFR & Potassium (K+)'
        : 'Creatinina/eGFR e Potassiemia (K+)',
    );
  }
  if (kinds.has('hyponatremia')) {
    items.add(en ? 'Serum Sodium (Na+)' : 'Sodiemia (Na+)');
  }
  if (kinds.has('hypoglycemia')) {
    items.add(en ? 'Blood glucose monitoring' : 'Monitoraggio glicemia');
  }
  if (kinds.has('hypotension')) {
    items.add(
      en
        ? 'Seated & standing blood pressure'
        : 'Pressione arteriosa seduto/in piedi',
    );
  }
  if (drugIds.has('warfarin') || drugIds.has('acenocumarolo')) {
    items.add(en ? 'Coagulation INR' : 'Controllo INR');
  }
  if (
    drugIds.has('litio') &&
    analysis.interactions.some((i) => i.substrate.id === 'litio')
  ) {
    items.add(en ? 'Serum Lithium & renal function' : 'Litiemia e funzione renale');
  }
  if (
    analysis.interactions.some((i) => i.enzyme === 'OATP1B1 / BCRP') ||
    analysis.geneticAlerts.some((g) => g.enzyme === 'SLCO1B1')
  ) {
    items.add(en ? 'Muscle symptoms / CK (statins)' : 'Sintomi muscolari / CPK');
  }
  if (
    drugIds.has('azatioprina') ||
    (drugIds.has('metotrexato') &&
      analysis.pdAlerts.some((a) => a.id.includes('mtx')))
  ) {
    items.add(
      en ? 'CBC & liver enzymes' : 'Emocromo e transaminasi',
    );
  }
  if (
    drugIds.has('levotiroxina') &&
    (analysis.interactions.some((i) => i.substrate.id === 'levotiroxina') ||
      analysis.pdAlerts.some((a) =>
        a.drugs.some((d) => d.id === 'levotiroxina'),
      ))
  ) {
    items.add(en ? 'TSH (in 4–8 weeks)' : 'TSH tiroideo (4–8 settimane)');
  }
  if (
    kinds.has('stomach-ph') &&
    (drugIds.has('metformina') || drugIds.has('vitamina-b12'))
  ) {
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
  const [showStableDrugs, setShowStableDrugs] = useState(false);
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
            ? 'Search any active ingredient across 12 medical specialties, adjust Low / Standard / High dose tiers, and optionally configure 6 CPIC® pharmacogenetic genes in the Genetics tab.'
            : 'Cerca qualsiasi principio attivo su 12 specialità mediche, imposta la fascia di dosaggio (Basso / Medio / Alto) e — se disponibile — configura i 6 geni CPIC® nella scheda Genetica.'}
        </p>
      </div>
    );
  }

  const {
    counts,
    drugSummaries,
    interactions,
    pdAlerts,
    geneticAlerts,
    phenoconversions,
  } = analysis;
  const monitoringItems = buildMonitoringChecklist(analysis, lang);
  const hasNonCypRisk =
    pdAlerts.length > 0 ||
    geneticAlerts.length > 0 ||
    phenoconversions.length > 0;

  // Sintesi clinica prioritaria trasversale (raccoglie in 1 colpo d'occhio tutte le priorità alte!)
  const priorityItems: Array<{
    id: string;
    pair: string;
    effect: string;
    sourceArea: 'pk' | 'pd' | 'pgx';
    isContra?: boolean;
  }> = [];

  for (const pd of pdAlerts) {
    if (pd.level === 'high') {
      priorityItems.push({
        id: pd.id,
        pair: pd.drugs.map((d) => drugDisplayName(d, lang)).join(' ↔ '),
        effect: pd.title,
        sourceArea: 'pd',
        isContra: pd.clinicalRelevance === 'contraindicated',
      });
    }
  }
  for (const pk of interactions) {
    if (pk.level === 'high') {
      priorityItems.push({
        id: pk.id,
        pair: `${drugDisplayName(pk.modulator, lang)} ↔ ${drugDisplayName(pk.substrate, lang)}`,
        effect: pk.shortEffect,
        sourceArea: 'pk',
        isContra: pk.clinicalRelevance === 'contraindicated',
      });
    }
  }
  for (const ga of geneticAlerts) {
    if (ga.level === 'high') {
      priorityItems.push({
        id: ga.id,
        pair: `${ga.enzyme} (${ga.phenotypeLabel}) ↔ ${drugDisplayName(ga.drug, lang)}`,
        effect: ga.shortEffect,
        sourceArea: 'pgx',
      });
    }
  }

  const shiftedSummaries = drugSummaries.filter((s) => s.status !== 'stable');
  const stableSummaries = drugSummaries.filter((s) => s.status === 'stable');
  const visibleSummaries =
    shiftedSummaries.length > 0 && !showStableDrugs
      ? shiftedSummaries
      : drugSummaries;

  return (
    <div className="space-y-4">
      {/* KPI strip compatto */}
      <div className="print-break-avoid grid grid-cols-2 sm:grid-cols-4 print:grid-cols-4 gap-2">
        <div className="rounded-xl border border-line bg-paper p-2.5">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-ink-3">
            {en ? 'Metabolic (PK)' : 'Metaboliche (PK)'}
          </div>
          <div className="mono text-lg font-bold text-ink">
            {interactions.length}
          </div>
          <div className="text-[11px] text-ink-2">
            {counts.high} {en ? 'major/contra' : 'maggiori'}
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenPdTab}
          className={`rounded-xl border p-2.5 text-left transition-colors ${
            counts.pdHigh > 0
              ? 'border-high/35 bg-high-wash/60 hover:bg-high-wash'
              : counts.pdTotal > 0
                ? 'border-mod/35 bg-mod-wash/60 hover:bg-mod-wash'
                : 'border-line bg-paper hover:bg-wash'
          }`}
        >
          <div className="text-[10px] font-semibold uppercase tracking-wide text-ink-3">
            {en ? 'Non-metabolic (PD)' : 'Non metaboliche'}
          </div>
          <div
            className={`mono text-lg font-bold ${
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
            {counts.pdHigh} {en ? 'major/contra' : 'maggiori'}
          </div>
        </button>
        <button
          type="button"
          onClick={onOpenGeneticsTab}
          className={`rounded-xl border p-2.5 text-left transition-colors ${
            counts.geneticAlerts > 0 || phenoconversions.length > 0
              ? 'border-mod/35 bg-mod-wash/60 hover:bg-mod-wash'
              : 'border-line bg-paper hover:bg-wash'
          }`}
        >
          <div className="text-[10px] font-semibold uppercase tracking-wide text-ink-3">
            {en ? 'Genetics / Phenoconv.' : 'Genetica / Fenoconv.'}
          </div>
          <div className="mono text-lg font-bold text-ink">
            {counts.geneticAlerts + phenoconversions.length}
          </div>
          <div className="text-[11px] text-ink-2">
            {en ? '6 CPIC® genes' : '6 geni CPIC®'}
          </div>
        </button>
        <div
          className={`rounded-xl border p-2.5 ${
            counts.multiPathwayAlerts > 0 || counts.conflicts > 0
              ? 'border-high/30 bg-high-wash/50'
              : 'border-line bg-paper'
          }`}
        >
          <div className="text-[10px] font-semibold uppercase tracking-wide text-ink-3">
            {en ? 'Multi-pathway / Conflicts' : 'Doppie vie / Conflitti'}
          </div>
          <div className="mono text-lg font-bold text-ink">
            {counts.multiPathwayAlerts + counts.conflicts}
          </div>
          <div className="text-[11px] text-ink-2">
            {en ? 'cumulative effect' : 'effetto cumulativo'}
          </div>
        </div>
      </div>

      {/* SINTESI CLINICA PRIORITARIA (vista immediata in 3 secondi) */}
      {priorityItems.length > 0 && (
        <section className="print-break-avoid rounded-2xl border border-high/30 bg-high-wash/45 p-3.5 shadow-sm print:shadow-none">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-high">
              <ShieldAlert className="h-4 w-4 shrink-0" />
              {en
                ? `Clinical priority summary (${priorityItems.length})`
                : `Sintesi clinica prioritaria (${priorityItems.length})`}
            </div>
            <span className="text-[11px] text-ink-2">
              {en
                ? 'Evaluate in light of the individual patient’s clinical picture'
                : 'Da valutare in base al quadro clinico del singolo paziente'}
            </span>
          </div>
          <ul className="m-0 p-0 list-none divide-y divide-high/15">
            {priorityItems.map((p) => (
              <li
                key={p.id}
                className="flex flex-wrap items-center justify-between gap-2 py-1.5 text-xs"
              >
                <div className="min-w-0">
                  <span
                    className={`mr-1.5 inline-block rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                      p.isContra
                        ? 'bg-high text-white'
                        : 'bg-paper text-high border border-high/25'
                    }`}
                  >
                    {p.isContra
                      ? en
                        ? 'Contra (Label)'
                        : 'Controind. (RCP)'
                      : p.sourceArea === 'pd'
                        ? en
                          ? 'Non-CYP'
                          : 'Non CYP'
                        : p.sourceArea === 'pgx'
                          ? 'PGx'
                          : 'PK'}
                  </span>
                  <strong className="text-ink">{p.pair}:</strong>{' '}
                  <span className="text-ink-2">{p.effect}</span>
                </div>
                {p.sourceArea === 'pd' && (
                  <button
                    type="button"
                    onClick={onOpenPdTab}
                    className="no-print shrink-0 text-[11px] font-bold text-high hover:underline"
                  >
                    {en ? 'Open PD →' : 'Apri Non metaboliche →'}
                  </button>
                )}
                {p.sourceArea === 'pgx' && (
                  <button
                    type="button"
                    onClick={onOpenGeneticsTab}
                    className="no-print shrink-0 text-[11px] font-bold text-high hover:underline"
                  >
                    {en ? 'Open PGx →' : 'Apri Genetica →'}
                  </button>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Link rapidi cross-tab se presenti solo avvisi moderati in altre schede */}
      {priorityItems.length === 0 && hasNonCypRisk && (
        <div className="no-print flex flex-wrap gap-2">
          {pdAlerts.length > 0 && (
            <button
              type="button"
              onClick={onOpenPdTab}
              className="inline-flex items-center gap-1.5 rounded-xl border border-mod/35 bg-mod-wash/60 px-3 py-2 text-xs font-semibold text-mod hover:bg-mod-wash"
            >
              <HeartPulse className="h-3.5 w-3.5" />
              {pdAlerts.length}{' '}
              {en ? 'non-metabolic alert(s) →' : 'avvisi non metabolici →'}
            </button>
          )}
          {(geneticAlerts.length > 0 || phenoconversions.length > 0) && (
            <button
              type="button"
              onClick={onOpenGeneticsTab}
              className="inline-flex items-center gap-1.5 rounded-xl border border-mod/35 bg-mod-wash/60 px-3 py-2 text-xs font-semibold text-mod hover:bg-mod-wash"
            >
              <Dna className="h-3.5 w-3.5" />
              {en ? 'Open Genetics / Phenoconversion →' : 'Apri Genetica / Fenoconversione →'}
            </button>
          )}
        </div>
      )}

      {/* Controlli / parametri suggeriti */}
      {monitoringItems.length > 0 && (
        <div className="print-break-avoid rounded-xl border border-accent/25 bg-paper px-3.5 py-2.5 text-xs shadow-sm print:shadow-none">
          <div className="flex items-center gap-1.5 font-bold text-accent mb-1.5">
            <ClipboardList className="h-3.5 w-3.5" />
            {en
              ? 'Suggested clinical monitoring options'
              : 'Possibili controlli/parametri da valutare col medico'}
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

      {/* Elenco interazioni metaboliche (prima del bilancio per farmaco: più diretto per il medico!) */}
      <section>
        <h2 className="print-keep-with-next mb-2 text-xs font-bold uppercase tracking-wider text-ink-2">
          {en
            ? 'Metabolic & transporter interactions (CYP450, P-gp, OATP, UGT, renal)'
            : 'Interazioni metaboliche e di trasporto (CYP450, P-gp, OATP, UGT, rene)'}
        </h2>
        {interactions.length === 0 ? (
          hasNonCypRisk ? (
            <div className="flex items-start gap-3 rounded-2xl border border-mod/35 bg-mod-wash/60 p-3.5">
              <AlertTriangle className="h-4 w-4 shrink-0 text-mod mt-0.5" />
              <div className="text-xs">
                <div className="font-bold text-mod">
                  {en
                    ? 'No direct CYP450/PK clash — active non-metabolic or genetic alerts exist'
                    : 'Nessuna interazione CYP450 diretta — presenti allerte non metaboliche o genetiche'}
                </div>
                <p className="text-ink-2 mt-0.5 m-0">
                  {en
                    ? 'Inspect the Non-Metabolic (PD) and Genetics sections to review organ-level or genetic alerts.'
                    : 'Controlla le schede «Non metaboliche» e «Genetica» per valutare gli effetti d’organo o genetici.'}
                </p>
              </div>
            </div>
          ) : (
            <div className="flex items-start gap-3 rounded-2xl border border-accent/25 bg-accent-wash/50 p-3.5">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-accent mt-0.5" />
              <div className="text-xs">
                <div className="font-bold text-accent">
                  {en
                    ? 'No direct metabolic (CYP450/transporter) interaction flagged'
                    : 'Nessuna interazione metabolica diretta rilevata'}
                </div>
                <p className="text-ink-2 mt-0.5 m-0">
                  {en
                    ? 'Always integrate kidney/liver function, age, and exact clinical dosing.'
                    : 'Integrare sempre con funzione renale/epatica, età e quadro clinico del paziente.'}
                </p>
              </div>
            </div>
          )
        ) : (
          <div className="space-y-2.5">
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

      {/* Bilancio sintetico per farmaco */}
      <section>
        <div className="print-keep-with-next mb-2 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xs font-bold uppercase tracking-wider text-ink-2">
            {en
              ? 'Net metabolic exposure per drug'
              : 'Bilancio metabolico sintetico per farmaco'}
          </h2>
          {shiftedSummaries.length > 0 && stableSummaries.length > 0 && (
            <button
              type="button"
              onClick={() => setShowStableDrugs((v) => !v)}
              className="no-print text-[11px] font-semibold text-accent hover:underline"
            >
              {showStableDrugs
                ? en
                  ? `Hide ${stableSummaries.length} unchanged`
                  : `Nascondi ${stableSummaries.length} senza variazioni`
                : en
                  ? `Show ${stableSummaries.length} unchanged drug(s)`
                  : `Mostra anche ${stableSummaries.length} senza variazioni`}
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 print:block print:space-y-2">
          {visibleSummaries.map((summary) => (
            <DrugSummaryCard
              key={summary.drug.id}
              summary={summary}
              lang={lang}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
