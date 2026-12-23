import { useState } from 'react';
import { CheckCircle2, ChevronDown, ChevronUp } from 'lucide-react';
import { drugDisplayName } from '../domain/analyzer';
import type {
  Lang,
  PdAlertKind,
  PharmacodynamicAlert,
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
}

const KIND_LABELS: Record<PdAlertKind, { it: string; en: string }> = {
  duplication: {
    it: 'Duplicazione / Controindicazione',
    en: 'Duplication / Contraindication',
  },
  bradycardia: {
    it: 'Cuore · Bradicardia / Digossina',
    en: 'Cardiac · Bradycardia / Digoxin',
  },
  serotonin: { it: 'Serotonina / IMAO', en: 'Serotonin / MAOI' },
  qt: { it: 'Cuore · Intervallo QT', en: 'Cardiac · QT Interval' },
  'cns-sedation': {
    it: 'Sedazione SNC / Respiro',
    en: 'CNS Sedation / Respiratory',
  },
  'stimulant-overload': {
    it: 'Vigilanza, Veglia & Attenzione',
    en: 'Alertness, Wakefulness & Attention',
  },
  'sleep-wake-conflict': {
    it: 'Conflitto Sonno–Veglia',
    en: 'Sleep–Wake Conflict',
  },
  'sleep-architecture': {
    it: 'Qualità del Sonno & Vigilanza',
    en: 'Sleep Architecture & Vigilance',
  },
  'triple-whammy': { it: 'Rene / Metotrexato', en: 'Kidney / Methotrexate' },
  bleeding: { it: 'Sanguinamento / Stomaco', en: 'Bleeding / GI Risk' },
  anticholinergic: {
    it: 'Carico Anticolinergico (ACB)',
    en: 'Anticholinergic Burden (ACB)',
  },
  hyperkalemia: {
    it: 'Potassio alto (Iperkaliemia)',
    en: 'High Potassium (Hyperkalemia)',
  },
  hyponatremia: {
    it: 'Sodio basso (Iponatriemia)',
    en: 'Low Sodium (Hyponatremia)',
  },
  hypoglycemia: {
    it: 'Glicemia / Ipoglicemia',
    en: 'Blood Sugar / Hypoglycemia',
  },
  hypotension: {
    it: 'Pressione / Ortostatismo',
    en: 'Hypotension / Orthostasis',
  },
  dopamine: { it: 'Dopamina / Parkinson / SNM', en: 'Dopamine / Parkinson / NMS' },
  seizure: { it: 'Soglia Convulsiva', en: 'Seizure Threshold' },
  'stomach-ph': {
    it: 'pH Gastrico & Micronutrienti',
    en: 'Gastric pH & Micronutrients',
  },
  'food-absorption': { it: 'Alimenti e Chelazione', en: 'Food & Chelation' },
  'gastric-emptying': {
    it: 'Svuotamento Gastrico (GLP-1 / GIP)',
    en: 'Gastric Emptying (GLP-1 / GIP)',
  },
  hepatotoxicity: {
    it: 'Fegato · Epatotossicità Cumulativa',
    en: 'Liver · Cumulative Hepatotoxicity',
  },
  'hormone-cv-thrombosis': {
    it: 'Cuore, Pressione & Trombosi (Ormoni)',
    en: 'Heart, BP & Thrombosis (Hormones)',
  },
  'unapproved-peptide': {
    it: 'Sostanza Sperimentale / Non Approvata',
    en: 'Investigational / Unapproved Compound',
  },
  'substance-toxicology': {
    it: 'Tossicologia, Nootropi & Integratori',
    en: 'Toxicology, Nootropics & Supplements',
  },
};

const SCREENED_DOMAINS_COUNT = Object.keys(KIND_LABELS).length;

function PdAlertCard({
  alert,
  lang,
}: {
  alert: PharmacodynamicAlert;
  lang: Lang;
}) {
  const [expanded, setExpanded] = useState(false);
  const en = lang === 'en';
  const kindLabel = KIND_LABELS[alert.kind][lang];
  const pairLabel = alert.drugs.map((d) => drugDisplayName(d, lang)).join(' ↔ ');
  const relMeta = relevanceMeta(alert.clinicalRelevance, lang);

  return (
    <article
      className={`print-break-avoid rounded-lg border border-line border-l-[3px] ${relMeta.borderCls} bg-paper p-3.5 print:p-3`}
    >
      <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
        <span className="text-[13.5px] font-bold text-ink">{pairLabel}</span>
        <div className="flex flex-wrap items-center gap-2">
          <RelevanceBadge relevance={alert.clinicalRelevance} lang={lang} />
          <span className="rounded border border-line bg-wash px-1.5 py-0.5 text-[10.5px] font-semibold text-ink-2">
            {kindLabel}
          </span>
        </div>
      </div>

      <h3 className="m-0 mb-1.5 text-[13px] font-bold text-ink">
        {alert.title}
      </h3>

      <div className="space-y-1 text-[12.5px] text-ink-2">
        <p className="m-0">
          <strong className="font-semibold text-ink">
            {en ? 'Mechanism: ' : 'Meccanismo: '}
          </strong>
          {alert.mechanismShort}
        </p>
        <p className="m-0">
          <strong className="font-semibold text-ink">
            {en ? 'Management options: ' : 'Gestione possibile: '}
          </strong>
          {alert.whatToWatch}
        </p>
      </div>

      {expanded && (
        <div className="mt-2.5 border-t border-wash pt-2.5 text-xs leading-relaxed text-ink-2">
          <p className="m-0">{alert.explanation}</p>
        </div>
      )}

      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-wash pt-2">
        <SourcePills refs={alert.sourceRefs} lang={lang} />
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

export function NonMetabolicView({ analysis, lang }: Props) {
  const en = lang === 'en';
  const { pdAlerts, drugs } = analysis;
  const [severityFilter, setSeverityFilter] = useState<SeverityFilter>('all');

  const pdHighCount = pdAlerts.filter(
    (a) => a.level === 'high' || a.clinicalRelevance === 'contraindicated',
  ).length;
  const pdModCount = pdAlerts.filter(
    (a) => a.level === 'moderate' && a.clinicalRelevance !== 'contraindicated',
  ).length;
  const activeFilter: SeverityFilter =
    (severityFilter === 'high' && pdHighCount === 0) ||
    (severityFilter === 'moderate' && pdModCount === 0)
      ? 'all'
      : severityFilter;
  const visibleAlerts =
    activeFilter === 'high'
      ? pdAlerts.filter(
          (a) => a.level === 'high' || a.clinicalRelevance === 'contraindicated',
        )
      : activeFilter === 'moderate'
        ? pdAlerts.filter(
            (a) => a.level === 'moderate' && a.clinicalRelevance !== 'contraindicated',
          )
        : pdAlerts;

  return (
    <div className="space-y-3">
      <div className="print-keep-with-next flex flex-wrap items-center justify-between gap-2">
        <h2 className="m-0 text-[11px] font-bold uppercase tracking-wider text-ink-3">
          {en
            ? `Non-metabolic clinical screening (${SCREENED_DOMAINS_COUNT} domains)`
            : `Interazioni non metaboliche (${SCREENED_DOMAINS_COUNT} aree cliniche)`}
        </h2>
        <SeverityFilterBar
          value={activeFilter}
          onChange={setSeverityFilter}
          totalCount={pdAlerts.length}
          highCount={pdHighCount}
          moderateCount={pdModCount}
          lang={lang}
        />
      </div>

      {drugs.length === 0 ? (
        <div className="rounded-lg border border-dashed border-line bg-wash/40 p-7 text-center">
          <p className="mb-1 mt-0 text-sm font-semibold text-ink">
            {en
              ? 'Add medications or lifestyle factors to screen non-metabolic risks'
              : 'Inserisci farmaci o abitudini per controllare le interazioni non metaboliche'}
          </p>
          <p className="m-0 text-xs text-ink-3">
            {en
              ? `Screens ${SCREENED_DOMAINS_COUNT} clinical domains automatically (including high-ACB anticholinergics and Beers alerts).`
              : `Controlla in automatico ${SCREENED_DOMAINS_COUNT} aree cliniche (inclusi i farmaci ad alto carico anticolinergico ACB e gli avvisi geriatrici Beers).`}
          </p>
        </div>
      ) : pdAlerts.length === 0 ? (
        <div className="flex items-start gap-2.5 rounded-lg border border-line border-l-[3px] border-l-accent bg-paper p-3.5">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
          <div className="text-xs">
            <div className="font-bold text-ink">
              {en
                ? `No major non-metabolic interaction flagged across the ${SCREENED_DOMAINS_COUNT} screened domains`
                : `Nessuna interazione non metabolica rilevata sulle ${SCREENED_DOMAINS_COUNT} aree controllate`}
            </div>
            <p className="m-0 mt-0.5 text-ink-2">
              {en
                ? 'Always evaluate patient-specific factors (kidney function, electrolytes, ECG, age).'
                : 'Valutare sempre i fattori individuali del paziente (funzione renale, elettroliti, ECG, età).'}
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-2.5">
          {visibleAlerts.map((alert) => (
            <PdAlertCard key={alert.id} alert={alert} lang={lang} />
          ))}
        </div>
      )}
    </div>
  );
}
