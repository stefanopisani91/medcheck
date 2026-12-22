import { useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  HeartPulse,
} from 'lucide-react';
import { drugDisplayName } from '../domain/analyzer';
import type {
  Lang,
  PdAlertKind,
  PharmacodynamicAlert,
  TherapyAnalysis,
} from '../types';
import { RelevanceBadge, SourcePills } from './ClinicalBadges';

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

  return (
    <article className="print-break-avoid rounded-2xl border border-line bg-paper p-3.5 print:p-3 print:shadow-none shadow-sm">
      {/* Riga 1: Rilevanza clinica + Area + Farmaci coinvolti */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <RelevanceBadge relevance={alert.clinicalRelevance} lang={lang} />
          <span className="rounded-full bg-wash border border-line px-2 py-0.5 text-[11px] font-semibold text-ink-2">
            {kindLabel}
          </span>
        </div>
        <span className="text-xs font-bold text-ink">{pairLabel}</span>
      </div>

      {/* Titolo sintetico + 3 campi clinici fissi */}
      <h3 className="text-xs sm:text-sm font-bold text-ink mb-1.5">
        {alert.title}
      </h3>

      <div className="space-y-1 text-xs text-ink-2">
        <p className="m-0">
          <strong className="text-ink">
            {en ? 'Mechanism: ' : 'Meccanismo: '}
          </strong>
          {alert.mechanismShort}
        </p>
        <p className="m-0">
          <strong className="text-ink">
            {en ? 'Management options: ' : 'Gestione possibile: '}
          </strong>
          {alert.whatToWatch}
        </p>
      </div>

      {/* Dettaglio clinico a comparsa */}
      {expanded && (
        <div className="mt-2.5 border-t border-line pt-2.5 text-xs text-ink-2 leading-relaxed">
          <p className="m-0">{alert.explanation}</p>
        </div>
      )}

      {/* Footer: Fonti cliccabili + Pulsante dettagli */}
      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-2">
        <SourcePills refs={alert.sourceRefs} lang={lang} />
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

export function NonMetabolicView({ analysis, lang }: Props) {
  const en = lang === 'en';
  const { pdAlerts, drugs } = analysis;

  return (
    <div className="space-y-3.5">
      <div className="print-break-avoid print-keep-with-next rounded-2xl border border-line bg-paper p-3.5 print:p-3 print:shadow-none shadow-sm">
        <div className="flex items-center gap-2 mb-0.5">
          <HeartPulse className="h-4 w-4 text-accent" />
          <h2 className="text-sm font-bold text-ink">
            {en
              ? `Non-Metabolic Clinical Screening (${SCREENED_DOMAINS_COUNT} domains)`
              : `Interazioni Non Metaboliche (${SCREENED_DOMAINS_COUNT} aree cliniche)`}
          </h2>
        </div>
        <p className="no-print text-xs text-ink-2 m-0">
          {en
            ? 'Structured by clinical relevance, interacting drugs, mechanism, and management options. Click "Show details" on any alert for full rationale.'
            : 'Classificate per rilevanza clinica, farmaci coinvolti, meccanismo e possibili strategie di gestione. Clicca «Dettagli» per approfondire.'}
        </p>
      </div>

      {drugs.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-paper p-7 text-center">
          <p className="text-sm font-semibold text-ink mb-1">
            {en
              ? 'Add medications or lifestyle factors to screen non-metabolic risks'
              : 'Inserisci farmaci o abitudini per controllare le interazioni non metaboliche'}
          </p>
          <p className="text-xs text-ink-3 m-0">
            {en
              ? `Screens ${SCREENED_DOMAINS_COUNT} clinical domains automatically (including single high-ACB anticholinergics and Beers alerts).`
              : `Controlla in automatico ${SCREENED_DOMAINS_COUNT} aree cliniche (inclusi i farmaci ad alto carico anticolinergico ACB e gli avvisi geriatrici Beers).`}
          </p>
        </div>
      ) : pdAlerts.length === 0 ? (
        <div className="flex items-start gap-3 rounded-2xl border border-accent/25 bg-accent-wash/50 p-3.5">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-accent mt-0.5" />
          <div className="text-xs">
            <div className="font-bold text-accent">
              {en
                ? `No major non-metabolic interaction flagged across the ${SCREENED_DOMAINS_COUNT} screened domains`
                : `Nessuna interazione non metabolica rilevata sulle ${SCREENED_DOMAINS_COUNT} aree controllate`}
            </div>
            <p className="text-ink-2 mt-0.5 m-0">
              {en
                ? 'Always evaluate patient-specific factors (kidney function, electrolytes, ECG, age).'
                : 'Valutare sempre i fattori individuali del paziente (funzione renale, elettroliti, ECG, età).'}
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-2.5">
          {pdAlerts.map((alert) => (
            <PdAlertCard key={alert.id} alert={alert} lang={lang} />
          ))}
        </div>
      )}
    </div>
  );
}
