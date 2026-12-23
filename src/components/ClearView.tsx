import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  GitCompare,
  Layers,
  Scale,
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
import { RelevanceBadge, relevanceMeta, SourcePills } from './ClinicalBadges';
import {
  SeverityFilterBar,
  type SeverityFilter,
} from './SeverityFilterBar';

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
      return 'bg-high-wash text-high';
    case 'increase-moderate':
    case 'increase-mild':
      return 'bg-mod-wash text-mod';
    case 'decrease-strong':
    case 'decrease-moderate':
    case 'decrease-mild':
      return 'bg-drop-wash text-drop';
    case 'prodrug-impaired':
      return 'bg-prodrug-wash text-prodrug';
    default:
      return 'bg-wash text-ink-2';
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
      <div className="mt-2 flex items-center gap-2 rounded-md bg-high-wash px-2.5 py-1.5 text-[11px] font-semibold text-high">
        <GitCompare className="h-3.5 w-3.5 shrink-0" />
        {en
          ? 'Opposing forces active: net balance depends on clinical evaluation'
          : 'Spinte opposte in corso: bilancio netto da valutare clinicamente'}
      </div>
    );
  }
  if (summary.status === 'prodrug-impaired') {
    return (
      <div className="mt-2 flex items-center gap-2 rounded-md bg-prodrug-wash px-2.5 py-1.5 text-[11px] font-semibold text-prodrug">
        <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
        {en
          ? 'Prodrug: conversion into active form may be reduced'
          : 'Profarmaco: la trasformazione nella forma attiva può ridursi'}
      </div>
    );
  }

  const normalized = Math.max(-3, Math.min(3, summary.netScore));
  const percent = ((normalized + 3) / 6) * 100;
  const fillColor =
    normalized >= 2
      ? 'bg-high'
      : normalized > 0
        ? 'bg-mod'
        : 'bg-drop';

  return (
    <div className="mt-2">
      <div className="mb-1 flex justify-between text-[9.5px] font-semibold uppercase tracking-wide text-ink-3">
        <span>{en ? 'Lower' : 'Calo'}</span>
        <span>{en ? 'Stable' : 'Stabile'}</span>
        <span>{en ? 'Higher' : 'Aumento'}</span>
      </div>
      <div className="relative h-1.5 w-full overflow-hidden rounded-full border border-line bg-wash">
        <div className="absolute left-1/2 top-0 h-full w-px bg-ink-3/60" />
        {normalized !== 0 && (
          <div
            className={`absolute top-0 h-full rounded-full ${fillColor}`}
            style={{
              left: normalized > 0 ? '50%' : `${percent}%`,
              width: `${Math.max(8, Math.abs(percent - 50))}%`,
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
  const relMeta = relevanceMeta(item.clinicalRelevance, lang);

  const dirColor = isProdrugDown
    ? 'text-prodrug'
    : item.clinicalRelevance === 'contraindicated' ||
        item.clinicalRelevance === 'major'
      ? isUp
        ? 'text-high'
        : 'text-drop'
      : item.clinicalRelevance === 'moderate'
        ? isUp
          ? 'text-mod'
          : 'text-drop'
        : 'text-ink-2';

  return (
    <article
      className={`print-break-avoid rounded-lg border border-line border-l-[3px] ${relMeta.borderCls} bg-paper p-3.5 print:p-3`}
    >
      {/* Riga 1: Coppia a sinistra, rilevanza + via + direzione a destra */}
      <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
        <span className="text-[13.5px] font-bold text-ink">
          {modName} ↔ {subName}
        </span>

        <div className="flex flex-wrap items-center gap-2">
          <RelevanceBadge relevance={item.clinicalRelevance} lang={lang} />
          {isClickableEnzyme ? (
            <button
              type="button"
              onClick={() => onInspectEnzyme(item.enzyme as EnzymeId)}
              className="mono rounded border border-line bg-wash px-1.5 py-0.5 text-[10.5px] font-semibold text-accent hover:border-accent/40 hover:bg-accent-wash transition-colors"
              title={en ? 'Open in CYP map' : 'Apri nella mappa citocromi'}
            >
              {item.enzyme}
            </button>
          ) : (
            <span className="mono rounded border border-line bg-wash px-1.5 py-0.5 text-[10.5px] font-semibold text-mod">
              {item.enzyme}
            </span>
          )}
          <span className={`text-[11px] font-bold ${dirColor}`}>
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

      {/* Corpo sintetico 2 righe */}
      <div className="space-y-1 text-[12.5px] text-ink-2">
        <p className="m-0">
          <strong className="font-semibold text-ink">
            {en ? 'Effect: ' : 'Effetto: '}
          </strong>
          {item.shortEffect}
        </p>
        <p className="m-0">
          <strong className="font-semibold text-ink">
            {en ? 'Management: ' : 'Gestione possibile: '}
          </strong>
          {item.managementStrategy}
        </p>
      </div>

      {/* Dettagli a comparsa */}
      {expanded && (
        <div className="mt-2.5 space-y-2 border-t border-wash pt-2.5 text-xs text-ink-2">
          <p className="m-0 leading-relaxed">{item.plainExplanation}</p>
          {item.doseCausalNote && (
            <div className="flex items-start gap-2 rounded-lg bg-wash px-3 py-2">
              <Scale className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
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

      {/* Footer: Fonti + pulsante Dettagli */}
      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-wash pt-2">
        <SourcePills refs={item.sourceRefs} lang={lang} />
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="no-print inline-flex items-center gap-1 text-[11px] font-semibold text-ink-2 hover:text-ink transition-colors"
        >
          {expanded ? (
            <>
              {en ? 'Hide details' : 'Chiudi dettagli'}
              <ChevronUp className="h-3.5 w-3.5" />
            </>
          ) : (
            <>
              {en ? 'Details' : 'Dettagli'}
              <ChevronDown className="h-3.5 w-3.5" />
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
    <div className="print-break-avoid flex flex-col justify-between rounded-lg border border-line bg-paper p-3">
      <div>
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <h3 className="m-0 text-[13px] font-bold text-ink">
                {drugDisplayName(summary.drug, lang)}
              </h3>
              {summary.drug.narrowTherapeuticIndex && (
                <span className="rounded bg-high-wash px-1.5 py-0.5 text-[10px] font-bold text-high">
                  {en ? 'Narrow TI' : 'Margine stretto'}
                </span>
              )}
            </div>
            <div className="mono mt-0.5 text-[10.5px] text-ink-3">
              {doseLabel(summary.doseTier, lang)}
              {summary.enzymesImpacted.length > 0
                ? ` · ${summary.enzymesImpacted.join(' · ')}`
                : ''}
            </div>
          </div>
          <span
            className={`shrink-0 rounded px-2 py-0.5 text-[10.5px] font-bold ${statusBadgeClasses(
              summary.status,
            )}`}
          >
            {summary.statusLabel}
          </span>
        </div>

        {summary.dualPathwayHit && (
          <div className="mt-1.5 inline-flex items-center gap-1 rounded bg-mod-wash px-1.5 py-0.5 text-[10.5px] font-semibold text-mod">
            <Layers className="h-3 w-3" />
            {en ? 'Multiple pathways hit' : 'Più vie coinvolte insieme'}
          </div>
        )}
      </div>

      <div>
        <ExposureMeter summary={summary} lang={lang} />

        {expanded && (
          <div className="mt-2.5 space-y-1.5 border-t border-wash pt-2 text-xs text-ink-2">
            <p className="m-0 leading-relaxed">{summary.plainSummary}</p>
            <p className="m-0 rounded-md bg-wash px-2.5 py-1.5 text-[11px] leading-relaxed">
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
            className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-accent hover:underline"
          >
            {expanded ? (
              <>
                {en ? 'Hide' : 'Chiudi'}
                <ChevronUp className="h-3 w-3" />
              </>
            ) : (
              <>
                {en ? 'Details' : 'Dettagli'}
                <ChevronDown className="h-3 w-3" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export function ClearView({
  analysis,
  lang,
  onInspectEnzyme,
  onOpenPdTab,
  onOpenGeneticsTab,
}: Props) {
  const [showStableDrugs, setShowStableDrugs] = useState(false);
  const [severityFilter, setSeverityFilter] = useState<SeverityFilter>('all');
  const en = lang === 'en';

  if (analysis.drugs.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-line bg-wash/40 p-8 text-center">
        <p className="mb-1 mt-0 text-sm font-semibold text-ink">
          {en
            ? 'Ready for analysis: enter medications or lifestyle factors above'
            : 'Pronto per l’analisi: inserisci i farmaci o le abitudini qui sopra'}
        </p>
        <p className="mx-auto m-0 max-w-lg text-xs text-ink-2">
          {en
            ? 'Search any active ingredient across 14 clinical, hormone/peptide & toxicology/supplement categories, adjust dose tiers, and optionally configure 6 CPIC® genes in the Genetics tab.'
            : 'Cerca qualsiasi principio attivo su 14 categorie (inclusi ormoni, peptidi, sostanze, nootropi e integratori), imposta la fascia di dosaggio e configura i 6 geni CPIC® nella scheda Genetica.'}
        </p>
      </div>
    );
  }

  const { drugSummaries, interactions, pdAlerts, geneticAlerts, phenoconversions } =
    analysis;
  const hasNonCypRisk =
    pdAlerts.length > 0 ||
    geneticAlerts.length > 0 ||
    phenoconversions.length > 0;

  const shiftedSummaries = drugSummaries.filter((s) => s.status !== 'stable');
  const stableSummaries = drugSummaries.filter((s) => s.status === 'stable');
  const visibleSummaries =
    shiftedSummaries.length > 0 && !showStableDrugs
      ? shiftedSummaries
      : drugSummaries;

  const pkHighCount = interactions.filter(
    (i) => i.level === 'high' || i.clinicalRelevance === 'contraindicated',
  ).length;
  const pkModCount = interactions.filter(
    (i) => i.level === 'moderate' && i.clinicalRelevance !== 'contraindicated',
  ).length;
  const activeFilter: SeverityFilter =
    (severityFilter === 'high' && pkHighCount === 0) ||
    (severityFilter === 'moderate' && pkModCount === 0)
      ? 'all'
      : severityFilter;
  const visibleInteractions =
    activeFilter === 'high'
      ? interactions.filter(
          (i) => i.level === 'high' || i.clinicalRelevance === 'contraindicated',
        )
      : activeFilter === 'moderate'
        ? interactions.filter(
            (i) => i.level === 'moderate' && i.clinicalRelevance !== 'contraindicated',
          )
        : interactions;

  return (
    <div className="space-y-5">
      {/* Elenco interazioni metaboliche subito in alto */}
      <section>
        <div className="print-keep-with-next mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <h2 className="m-0 text-[11px] font-bold uppercase tracking-wider text-ink-3">
            {en
              ? 'Metabolic & transporter interactions (CYP450, P-gp, OATP, UGT, renal)'
              : 'Interazioni metaboliche e di trasporto (CYP450, P-gp, OATP, UGT, rene)'}
          </h2>
          <SeverityFilterBar
            value={activeFilter}
            onChange={setSeverityFilter}
            totalCount={interactions.length}
            highCount={pkHighCount}
            moderateCount={pkModCount}
            lang={lang}
          />
        </div>
        {interactions.length === 0 ? (
          hasNonCypRisk ? (
            <div className="flex items-start justify-between gap-3 rounded-lg border border-line border-l-[3px] border-l-mod bg-paper p-3.5">
              <div className="flex items-start gap-2.5 text-xs">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-mod" />
                <div>
                  <div className="font-bold text-ink">
                    {en
                      ? 'No direct CYP450/PK clash — non-metabolic or genetic alerts are active'
                      : 'Nessuna interazione CYP450 diretta — presenti allerte non metaboliche o genetiche'}
                  </div>
                  <p className="m-0 mt-0.5 text-ink-2">
                    {en
                      ? 'Inspect the Non-Metabolic (PD) and Genetics tabs to review organ-level or genetic alerts.'
                      : 'Controlla le schede Non metaboliche e Genetica per valutare gli effetti d’organo o genetici.'}
                  </p>
                </div>
              </div>
              <div className="no-print flex shrink-0 gap-2">
                {pdAlerts.length > 0 && (
                  <button
                    type="button"
                    onClick={onOpenPdTab}
                    className="text-xs font-semibold text-accent hover:underline"
                  >
                    {en ? 'Open PD →' : 'Apri Non metaboliche →'}
                  </button>
                )}
                {(geneticAlerts.length > 0 || phenoconversions.length > 0) && (
                  <button
                    type="button"
                    onClick={onOpenGeneticsTab}
                    className="text-xs font-semibold text-accent hover:underline"
                  >
                    {en ? 'Open PGx →' : 'Apri Genetica →'}
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="flex items-start gap-2.5 rounded-lg border border-line border-l-[3px] border-l-accent bg-paper p-3.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
              <div className="text-xs">
                <div className="font-bold text-ink">
                  {en
                    ? 'No direct metabolic (CYP450/transporter) interaction flagged'
                    : 'Nessuna interazione metabolica diretta rilevata'}
                </div>
                <p className="m-0 mt-0.5 text-ink-2">
                  {en
                    ? 'Always integrate kidney/liver function, age, and exact clinical dosing.'
                    : 'Integrare sempre con funzione renale/epatica, età e quadro clinico del paziente.'}
                </p>
              </div>
            </div>
          )
        ) : (
          <div className="space-y-2.5">
            {visibleInteractions.map((item) => (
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
        <div className="print-keep-with-next mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <h2 className="m-0 text-[11px] font-bold uppercase tracking-wider text-ink-3">
            {en
              ? 'Net metabolic exposure per drug'
              : 'Bilancio metabolico per farmaco'}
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

        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 print:block print:space-y-2">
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
