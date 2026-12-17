import {
  AlertTriangle,
  CheckCircle2,
  HeartPulse,
  ShieldAlert,
} from 'lucide-react';
import { drugDisplayName } from '../domain/analyzer';
import type { Lang, PdAlertKind, TherapyAnalysis } from '../types';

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
  'cns-sedation': { it: 'Sedazione SNC / Respiro', en: 'CNS Sedation / Respiratory' },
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
  anticholinergic: { it: 'Carico Anticolinergico (ACB)', en: 'Anticholinergic Burden (ACB)' },
  hyperkalemia: { it: 'Potassio alto (Iperkaliemia)', en: 'High Potassium (Hyperkalemia)' },
  hyponatremia: { it: 'Sodio basso (Iponatriemia)', en: 'Low Sodium (Hyponatremia)' },
  hypoglycemia: { it: 'Glicemia / Ipoglicemia', en: 'Blood Sugar / Hypoglycemia' },
  hypotension: { it: 'Pressione / Ortostatismo', en: 'Hypotension / Orthostasis' },
  dopamine: { it: 'Dopamina / Parkinson / SNM', en: 'Dopamine / Parkinson / NMS' },
  seizure: { it: 'Soglia Convulsiva', en: 'Seizure Threshold' },
  'stomach-ph': { it: 'pH Gastrico & Micronutrienti', en: 'Gastric pH & Micronutrients' },
  'food-absorption': { it: 'Alimenti e Chelazione', en: 'Food & Chelation' },
};

const SCREENED_DOMAINS_COUNT = Object.keys(KIND_LABELS).length;

export function NonMetabolicView({ analysis, lang }: Props) {
  const en = lang === 'en';
  const { pdAlerts, drugs } = analysis;

  return (
    <div className="space-y-4">
      <div className="print-break-avoid print-keep-with-next rounded-2xl border border-line bg-paper p-4 print:p-3 print:shadow-none shadow-sm">
        <div className="flex items-center gap-2 mb-1">
          <HeartPulse className="h-4 w-4 text-accent" />
          <h2 className="text-sm font-bold text-ink">
            {en
              ? 'Non-Metabolic (Pharmacodynamic & Organ) Interactions'
              : 'Interazioni Non Metaboliche (Farmacodinamiche, Organi e Alimenti)'}
          </h2>
        </div>
        <p className="no-print text-xs text-ink-2 m-0">
          {en
            ? `Screens ${SCREENED_DOMAINS_COUNT} clinical domains beyond CYP450: therapeutic duplications & RAAS contraindications, bradycardia/AV block & digoxin, QT interval (CredibleMeds®), CNS/opioid-BZD/gabapentinoid safety, serotonin & MAOI hypertensive crisis, alertness/sleep conflicts, renal Triple Whammy & methotrexate, bleeding, potassium/sodium imbalances, hypoglycemia, orthostatic falls, weighted ACB score, dopamine/Parkinson antagonism, seizure threshold, gastric pH, and chelation.`
            : `Controlla ${SCREENED_DOMAINS_COUNT} aree cliniche oltre i citocromi CYP450: duplicazioni e controindicazioni RAAS, bradicardia/blocco AV e digossina, intervallo QT (CredibleMeds®), sedazione SNC (oppioidi + BZD/gabapentinoidi), serotonina e crisi IMAO, vigilanza/sonno, Triple Whammy renale e metotrexato, sanguinamento, potassio/sodio, ipoglicemia, ipotensione ortostatica, scala ACB pesata, antagonismo dopaminergico/Parkinson, soglia convulsiva, pH gastrico e chelazione.`}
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
        <div className="flex items-start gap-3 rounded-2xl border border-accent/25 bg-accent-wash/50 p-4">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-accent mt-0.5" />
          <div>
            <div className="text-sm font-bold text-accent">
              {en
                ? `No major non-metabolic interaction flagged across the ${SCREENED_DOMAINS_COUNT} screened domains`
                : `Nessuna interazione non metabolica rilevata sulle ${SCREENED_DOMAINS_COUNT} aree controllate`}
            </div>
            <p className="text-xs text-ink-2 mt-0.5 m-0">
              {en
                ? 'Always verify patient-specific factors (kidney function, electrolytes, ECG, age) with a physician or pharmacist.'
                : 'Verifica sempre con medico o farmacista i fattori individuali (funzione renale, elettroliti, ECG, età).'}
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {pdAlerts.map((alert) => {
            const kindLabel = KIND_LABELS[alert.kind][lang];
            const isHigh = alert.level === 'high';
            const isMod = alert.level === 'moderate';
            return (
              <article
                key={alert.id}
                className="print-break-avoid rounded-2xl border border-line bg-paper p-4 print:p-3 print:shadow-none shadow-sm"
              >
                <div className="flex flex-wrap items-center gap-1.5 mb-2">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                      isHigh
                        ? 'bg-high-wash text-high border-high/25'
                        : isMod
                          ? 'bg-mod-wash text-mod border-mod/25'
                          : 'bg-wash text-ink-2 border-line'
                    }`}
                  >
                    {isHigh ? (
                      <ShieldAlert className="h-3 w-3" />
                    ) : (
                      <AlertTriangle className="h-3 w-3" />
                    )}
                    {isHigh
                      ? en
                        ? 'High clinical attention'
                        : 'Attenzione clinica alta'
                      : isMod
                        ? en
                          ? 'Moderate attention'
                          : 'Attenzione moderata'
                        : en
                          ? 'Mild / monitor'
                          : 'Lieve / monitorare'}
                  </span>
                  <span className="rounded-full bg-wash border border-line px-2.5 py-0.5 text-[11px] font-semibold text-ink-2">
                    {kindLabel}
                  </span>
                </div>

                <h3 className="text-sm font-bold text-ink mb-1.5">
                  {alert.title}
                </h3>
                <p className="text-xs sm:text-[13px] text-ink-2 leading-relaxed mb-2.5">
                  {alert.explanation}
                </p>

                <div className="mb-2.5 rounded-xl bg-wash px-3 py-2 text-xs text-ink-2">
                  <strong className="text-ink">
                    {en ? 'Clinical takeaway: ' : 'Cosa controllare col medico: '}
                  </strong>
                  {alert.whatToWatch}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-2 text-[11px] text-ink-3">
                  <div className="flex flex-wrap gap-1">
                    {alert.drugs.map((d) => (
                      <span
                        key={d.id}
                        className="rounded bg-wash px-1.5 py-0.5 text-ink-2 font-medium"
                      >
                        {drugDisplayName(d, lang)}
                      </span>
                    ))}
                  </div>
                  <span>
                    {en ? 'Source: ' : 'Fonte: '}
                    {alert.source}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
