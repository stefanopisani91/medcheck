import { useState } from 'react';
import { ChevronDown, ChevronUp, ExternalLink } from 'lucide-react';
import {
  CORE_SOURCE_DIRECTORY,
  SOURCES_LAST_REVIEWED,
} from '../data/sources';
import { drugDisplayName } from '../domain/analyzer';
import type { Lang, TherapyAnalysis } from '../types';

export interface PrioritySummaryItem {
  id: string;
  pair: string;
  effect: string;
  sourceArea: 'pk' | 'pd' | 'pgx';
  isContra?: boolean;
}

export function buildPriorityItems(
  analysis: TherapyAnalysis,
  lang: Lang,
): PrioritySummaryItem[] {
  const items: PrioritySummaryItem[] = [];

  for (const pd of analysis.pdAlerts) {
    if (pd.level === 'high') {
      items.push({
        id: pd.id,
        pair: pd.drugs.map((d) => drugDisplayName(d, lang)).join(' ↔ '),
        effect: pd.title,
        sourceArea: 'pd',
        isContra: pd.clinicalRelevance === 'contraindicated',
      });
    }
  }
  for (const pk of analysis.interactions) {
    if (pk.level === 'high') {
      items.push({
        id: pk.id,
        pair: `${drugDisplayName(pk.modulator, lang)} ↔ ${drugDisplayName(pk.substrate, lang)}`,
        effect: pk.shortEffect,
        sourceArea: 'pk',
        isContra: pk.clinicalRelevance === 'contraindicated',
      });
    }
  }
  for (const ga of analysis.geneticAlerts) {
    if (ga.level === 'high') {
      items.push({
        id: ga.id,
        pair: `${ga.enzyme} (${ga.phenotypeLabel}) ↔ ${drugDisplayName(ga.drug, lang)}`,
        effect: ga.shortEffect,
        sourceArea: 'pgx',
      });
    }
  }

  return items;
}

export function buildMonitoringChecklist(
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
    items.add(
      en ? 'Serum Lithium & renal function' : 'Litiemia e funzione renale',
    );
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
    items.add(en ? 'CBC & liver enzymes' : 'Emocromo e transaminasi');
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
  if (kinds.has('hepatotoxicity')) {
    items.add(
      en
        ? 'Liver panel (AST/ALT, GGT, Bilirubin)'
        : 'Esami epatici (AST/ALT, GGT, Bilirubina)',
    );
  }
  if (
    [
      'testosterone',
      'nandrolone',
      'oxandrolone',
      'stanozololo',
      'metandienone',
      'trenbolone',
      'boldenone',
      'drostanolone',
    ].some((id) => drugIds.has(id))
  ) {
    items.add(
      en
        ? 'CBC / Hematocrit (Hct), Lipids & Blood Pressure'
        : 'Emocromo/Ematocrito (Hct), Lipidi e Pressione',
    );
  }
  if (drugIds.has('clenbuterolo')) {
    items.add(
      en ? 'ECG (QTc & HR) + Potassium (K+)' : 'ECG (QTc e battito) + Potassio (K+)',
    );
  }
  if (
    drugIds.has('liotironina') ||
    (drugIds.has('somatropina') && drugIds.has('levotiroxina'))
  ) {
    items.add(en ? 'Thyroid panel (TSH, fT4, fT3)' : 'Profilo tiroideo (TSH, fT4, fT3)');
  }
  if (
    (drugIds.has('somatropina') || drugIds.has('mk-677')) &&
    kinds.has('hormone-cv-thrombosis')
  ) {
    items.add(en ? 'Fasting blood glucose / HbA1c' : 'Glicemia a digiuno / HbA1c');
  }
  if (drugIds.has('protossido-azoto')) {
    items.add(
      en
        ? 'Vitamin B12, Homocysteine & Methylmalonic acid'
        : 'Vitamina B12, Omocisteina e Acido metilmalonico',
    );
  }
  if (
    drugIds.has('ashwagandha') &&
    (drugIds.has('levotiroxina') || drugIds.has('liotironina'))
  ) {
    items.add(en ? 'Thyroid panel (TSH, fT4, fT3)' : 'Profilo tiroideo (TSH, fT4, fT3)');
  }
  if (
    ['cocaina', 'mdma', 'metanfetamina', 'catinoni-sintetici', 'yohimbina'].some(
      (id) => drugIds.has(id),
    )
  ) {
    items.add(
      en
        ? 'Blood pressure, heart rate & ECG (if symptomatic)'
        : 'Pressione arteriosa, frequenza cardiaca ed ECG (se sintomi)',
    );
  }

  return Array.from(items);
}

const QUICK_SOURCES = [
  {
    label: 'FDA CYP',
    url: 'https://www.fda.gov/drugs/drug-interactions-labeling/healthcare-professionals-fdas-examples-drugs-interact-cyp-enzymes-and-transporter-systems',
  },
  {
    label: 'Flockhart',
    url: 'https://drug-interactions.medicine.iu.edu/MainTable.aspx',
  },
  {
    label: 'CPIC®',
    url: 'https://cpicpgx.org/guidelines/',
  },
  {
    label: 'CredibleMeds®',
    url: 'https://crediblemeds.org/',
  },
];

interface Props {
  analysis: TherapyAnalysis;
  activeTab: 'clear' | 'pd' | 'genetics' | 'map';
  lang: Lang;
  onOpenTab: (tab: 'clear' | 'pd' | 'genetics' | 'map') => void;
}

export function ClinicalSidebar({
  analysis,
  activeTab,
  lang,
  onOpenTab,
}: Props) {
  const [showAllSources, setShowAllSources] = useState(false);
  const en = lang === 'en';
  const priorityItems = buildPriorityItems(analysis, lang);
  const monitoringItems = buildMonitoringChecklist(analysis, lang);
  const hasDrugs = analysis.drugs.length > 0;
  const hasOtherAlerts =
    analysis.pdAlerts.length > 0 ||
    analysis.geneticAlerts.length > 0 ||
    analysis.phenoconversions.length > 0;

  return (
    <aside className="no-print space-y-3 lg:sticky lg:top-4">
      {/* Card 1: Sintesi prioritaria */}
      <section className="rounded-[10px] border border-line bg-paper p-3.5 sm:p-4">
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <h2
            className={`m-0 text-[11px] font-bold uppercase tracking-wider ${
              priorityItems.length > 0 ? 'text-high' : 'text-ink-2'
            }`}
          >
            {en ? 'Priority summary' : 'Sintesi prioritaria'}
          </h2>
          {hasDrugs && (
            <span
              className={`mono text-xs font-bold ${
                priorityItems.length > 0 ? 'text-high' : 'text-ink-3'
              }`}
            >
              {priorityItems.length}
            </span>
          )}
        </div>

        {!hasDrugs ? (
          <p className="m-0 text-xs text-ink-3 leading-relaxed">
            {en
              ? 'Select medications above to review priority risks and monitoring options.'
              : 'Seleziona i farmaci qui sopra per vedere priorità cliniche e controlli suggeriti.'}
          </p>
        ) : priorityItems.length === 0 ? (
          <div className="space-y-2">
            <p className="m-0 text-xs text-ink-2 leading-relaxed">
              {en
                ? 'No contraindicated or major alerts flagged on this therapy.'
                : 'Nessuna allerta maggiore o controindicata rilevata su questa terapia.'}
            </p>
            {hasOtherAlerts && (
              <div className="flex flex-wrap gap-2 pt-1">
                {analysis.pdAlerts.length > 0 && activeTab !== 'pd' && (
                  <button
                    type="button"
                    onClick={() => onOpenTab('pd')}
                    className="text-[11px] font-semibold text-accent hover:underline"
                  >
                    {en
                      ? `Open Non-Metabolic (${analysis.pdAlerts.length}) →`
                      : `Apri Non metaboliche (${analysis.pdAlerts.length}) →`}
                  </button>
                )}
                {(analysis.geneticAlerts.length > 0 ||
                  analysis.phenoconversions.length > 0) &&
                  activeTab !== 'genetics' && (
                    <button
                      type="button"
                      onClick={() => onOpenTab('genetics')}
                      className="text-[11px] font-semibold text-accent hover:underline"
                    >
                      {en ? 'Open Genetics →' : 'Apri Genetica →'}
                    </button>
                  )}
              </div>
            )}
          </div>
        ) : (
          <ul className="m-0 list-none divide-y divide-wash p-0">
            {priorityItems.map((p) => (
              <li key={p.id} className="py-2 first:pt-0 last:pb-0">
                <div className="mb-0.5 flex items-start justify-between gap-2">
                  <span className="text-xs font-bold text-ink leading-snug">
                    {p.pair}
                  </span>
                  <span
                    className={`mono shrink-0 rounded px-1.5 py-0.5 text-[9.5px] font-bold uppercase ${
                      p.isContra
                        ? 'bg-high text-white'
                        : 'bg-high-wash text-high'
                    }`}
                  >
                    {p.isContra
                      ? en
                        ? 'Contra'
                        : 'RCP'
                      : p.sourceArea === 'pd'
                        ? en
                          ? 'Non-CYP'
                          : 'Non CYP'
                        : p.sourceArea === 'pgx'
                          ? 'PGx'
                          : 'PK'}
                  </span>
                </div>
                <p className="m-0 text-[11.5px] text-ink-2 leading-snug">
                  {p.effect}
                </p>
                {p.sourceArea === 'pd' && activeTab !== 'pd' && (
                  <button
                    type="button"
                    onClick={() => onOpenTab('pd')}
                    className="mt-1 text-[11px] font-semibold text-accent hover:underline"
                  >
                    {en ? 'Open Non-Metabolic →' : 'Apri Non metaboliche →'}
                  </button>
                )}
                {p.sourceArea === 'pk' && activeTab !== 'clear' && (
                  <button
                    type="button"
                    onClick={() => onOpenTab('clear')}
                    className="mt-1 text-[11px] font-semibold text-accent hover:underline"
                  >
                    {en ? 'Open Metabolic →' : 'Apri Metaboliche →'}
                  </button>
                )}
                {p.sourceArea === 'pgx' && activeTab !== 'genetics' && (
                  <button
                    type="button"
                    onClick={() => onOpenTab('genetics')}
                    className="mt-1 text-[11px] font-semibold text-accent hover:underline"
                  >
                    {en ? 'Open Genetics →' : 'Apri Genetica →'}
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Card 2: Controlli da valutare */}
      {monitoringItems.length > 0 && (
        <section className="rounded-[10px] border border-line bg-paper p-3.5 sm:p-4">
          <div className="mb-2.5 flex items-center justify-between gap-2">
            <h2 className="m-0 text-[11px] font-bold uppercase tracking-wider text-ink-2">
              {en ? 'Monitoring to consider' : 'Controlli da valutare'}
            </h2>
            <span className="mono text-xs font-bold text-ink-3">
              {monitoringItems.length}
            </span>
          </div>
          <ul className="m-0 list-none space-y-1.5 p-0">
            {monitoringItems.map((item) => (
              <li
                key={item}
                className="flex items-center gap-2 rounded-lg border border-line bg-wash px-2.5 py-1.5 text-xs font-semibold text-ink"
              >
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Card 3: Fonti ufficiali + Avviso non prescrittivo */}
      <section className="rounded-[10px] border border-line bg-paper p-3.5 sm:p-4">
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <h2 className="m-0 text-[11px] font-bold uppercase tracking-wider text-ink-2">
            {en ? 'Official sources' : 'Fonti ufficiali'}
          </h2>
          <button
            type="button"
            onClick={() => setShowAllSources((v) => !v)}
            className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-accent hover:underline"
          >
            {showAllSources ? (
              <>
                {en ? 'Close' : 'Chiudi'}
                <ChevronUp className="h-3 w-3" />
              </>
            ) : (
              <>
                {en ? 'All sources' : 'Apri elenco'}
                <ChevronDown className="h-3 w-3" />
              </>
            )}
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {QUICK_SOURCES.map((src) => (
            <a
              key={src.label}
              href={src.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-md border border-line bg-wash px-2 py-1 text-[11px] font-medium text-accent hover:border-accent/40 hover:bg-accent-wash transition-colors"
            >
              <span>{src.label}</span>
              <ExternalLink className="h-2.5 w-2.5 shrink-0" />
            </a>
          ))}
        </div>

        {showAllSources && (
          <div className="mt-2.5 space-y-1.5 border-t border-wash pt-2.5">
            <div className="mono text-[10px] text-ink-3">
              {en ? 'Reviewed: ' : 'Revisione: '}
              {SOURCES_LAST_REVIEWED[lang]}
            </div>
            <div className="flex flex-col gap-1">
              {CORE_SOURCE_DIRECTORY.map((src) => (
                <a
                  key={src.label}
                  href={src.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-between gap-1 text-[11px] font-medium text-accent hover:underline"
                >
                  <span className="truncate">
                    {src.label}
                    {src.year ? ` (${src.year})` : ''}
                  </span>
                  <ExternalLink className="h-2.5 w-2.5 shrink-0" />
                </a>
              ))}
            </div>
          </div>
        )}

        <p className="mt-3 mb-0 border-t border-wash pt-2.5 text-[11px] text-ink-3 leading-relaxed">
          <strong className="text-ink-2">
            {en
              ? 'Clinical exploration tool (non-prescriptive):'
              : 'Strumento informativo (non prescrittivo):'}
          </strong>{' '}
          {en
            ? 'highlights potential risks and management options to evaluate in light of each patient’s clinical picture. Does not replace a physician.'
            : 'evidenzia potenziali rischi e strategie di gestione da valutare sempre alla luce del quadro clinico del singolo paziente. Non sostituisce il medico.'}
        </p>
      </section>
    </aside>
  );
}
