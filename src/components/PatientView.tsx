import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  Info,
  ShieldAlert,
  Stethoscope,
} from 'lucide-react';
import { drugDisplayName } from '../domain/analyzer';
import type {
  AttentionLevel,
  ClinicalRelevance,
  Lang,
  SourceRef,
  TherapyAnalysis,
} from '../types';
import { SourcePills } from './ClinicalBadges';
import { buildMonitoringChecklist } from './ClinicalSidebar';
import {
  SeverityFilterBar,
  type SeverityFilter,
} from './SeverityFilterBar';

interface Props {
  analysis: TherapyAnalysis;
  lang: Lang;
  onSwitchToPro: () => void;
}

interface UnifiedPatientCard {
  id: string;
  pair: string;
  title: string;
  level: AttentionLevel;
  relevance: ClinicalRelevance;
  whatHappens: string;
  whatToDo: string;
  sourceRefs: SourceRef[];
  isNotice?: boolean;
}

const RELEVANCE_ORDER: Record<ClinicalRelevance, number> = {
  contraindicated: 4,
  major: 3,
  moderate: 2,
  minor: 1,
};

const LEVEL_ORDER: Record<AttentionLevel, number> = {
  high: 3,
  moderate: 2,
  low: 1,
};

function patientBadge(
  item: UnifiedPatientCard,
  lang: Lang,
): { label: string; borderCls: string; pillCls: string } {
  const en = lang === 'en';
  if (item.isNotice) {
    return {
      label: en ? 'Important notice' : 'Nota importante',
      borderCls: 'border-l-mod',
      pillCls: 'bg-mod-wash text-mod',
    };
  }
  if (item.relevance === 'contraindicated') {
    return {
      label: en ? 'Avoid · Urgent risk' : 'Da evitare · Rischio serio',
      borderCls: 'border-l-high',
      pillCls: 'bg-high text-white',
    };
  }
  if (item.level === 'high' || item.relevance === 'major') {
    return {
      label: en ? 'High attention' : 'Attenzione alta',
      borderCls: 'border-l-high',
      pillCls: 'bg-high-wash text-high',
    };
  }
  if (item.level === 'moderate' || item.relevance === 'moderate') {
    return {
      label: en ? 'Discuss with doctor' : 'Da valutare col medico',
      borderCls: 'border-l-mod',
      pillCls: 'bg-mod-wash text-mod',
    };
  }
  return {
    label: en ? 'Minor note' : 'Nota lieve',
    borderCls: 'border-l-line-strong',
    pillCls: 'bg-wash text-ink-2',
  };
}

function buildUnifiedCards(
  analysis: TherapyAnalysis,
  lang: Lang,
): UnifiedPatientCard[] {
  const cards: UnifiedPatientCard[] = [];

  for (const pd of analysis.pdAlerts) {
    const isNotice =
      pd.id === 'pd:tox-purity-adulteration-notice' ||
      pd.id === 'pd:tox-grey-market-unregulated' ||
      pd.kind === 'unapproved-peptide';
    cards.push({
      id: pd.id,
      pair: pd.drugs.map((d) => drugDisplayName(d, lang)).join(' + '),
      title: pd.title,
      level: pd.level,
      relevance: pd.clinicalRelevance,
      whatHappens: pd.explanation,
      whatToDo: pd.whatToWatch,
      sourceRefs: pd.sourceRefs,
      isNotice,
    });
  }

  for (const pk of analysis.interactions) {
    cards.push({
      id: pk.id,
      pair: `${drugDisplayName(pk.modulator, lang)} + ${drugDisplayName(pk.substrate, lang)}`,
      title: pk.headline,
      level: pk.level,
      relevance: pk.clinicalRelevance,
      whatHappens: pk.plainExplanation,
      whatToDo: pk.managementStrategy,
      sourceRefs: pk.sourceRefs,
    });
  }

  cards.sort((a, b) => {
    const rDiff = RELEVANCE_ORDER[b.relevance] - RELEVANCE_ORDER[a.relevance];
    if (rDiff !== 0) return rDiff;
    return LEVEL_ORDER[b.level] - LEVEL_ORDER[a.level];
  });

  return cards;
}

function PatientCardRow({
  item,
  lang,
}: {
  item: UnifiedPatientCard;
  lang: Lang;
}) {
  const [showSources, setShowSources] = useState(false);
  const en = lang === 'en';
  const badge = patientBadge(item, lang);

  return (
    <article
      className={`print-break-avoid rounded-xl border border-line border-l-[4px] ${badge.borderCls} bg-paper p-4 print:p-3`}
    >
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-bold text-ink">{item.pair}</span>
        <span
          className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${badge.pillCls}`}
        >
          {badge.label}
        </span>
      </div>

      <h3 className="m-0 mb-2 text-[13.5px] font-semibold text-ink leading-snug">
        {item.title}
      </h3>

      <div className="space-y-2 text-[13px] text-ink-2 leading-relaxed">
        <p className="m-0">
          <strong className="font-semibold text-ink">
            {en ? 'What can happen in practice: ' : 'Cosa può succedere in pratica: '}
          </strong>
          {item.whatHappens}
        </p>
        <div className="rounded-lg bg-wash px-3 py-2 text-[12.5px]">
          <strong className="font-semibold text-ink">
            {en ? 'What to do / ask your doctor: ' : 'Cosa fare / chiedere al medico: '}
          </strong>
          {item.whatToDo}
        </div>
      </div>

      {item.sourceRefs.length > 0 && (
        <div className="mt-2.5 border-t border-wash pt-2">
          <button
            type="button"
            onClick={() => setShowSources((v) => !v)}
            className="no-print inline-flex items-center gap-1 text-[11px] font-semibold text-ink-3 hover:text-ink transition-colors"
          >
            {showSources ? (
              <>
                {en ? 'Hide official sources' : 'Nascondi fonti ufficiali'}
                <ChevronUp className="h-3.5 w-3.5" />
              </>
            ) : (
              <>
                {en ? 'View official sources' : 'Vedi fonti ufficiali'}
                <ChevronDown className="h-3.5 w-3.5" />
              </>
            )}
          </button>
          {showSources && (
            <div className="mt-2">
              <SourcePills refs={item.sourceRefs} lang={lang} />
            </div>
          )}
        </div>
      )}
    </article>
  );
}

export function PatientView({ analysis, lang, onSwitchToPro }: Props) {
  const en = lang === 'en';
  const [severityFilter, setSeverityFilter] = useState<SeverityFilter>('all');
  const cards = buildUnifiedCards(analysis, lang);
  const monitoringItems = buildMonitoringChecklist(analysis, lang);

  const contraCards = cards.filter(
    (c) => !c.isNotice && c.relevance === 'contraindicated',
  );
  const contraCount = contraCards.length;
  const highCount = cards.filter(
    (c) =>
      !c.isNotice &&
      c.relevance !== 'contraindicated' &&
      (c.level === 'high' || c.relevance === 'major'),
  ).length;
  const modCount = cards.filter(
    (c) =>
      c.isNotice ||
      (c.level === 'moderate' &&
        c.relevance !== 'contraindicated' &&
        c.relevance !== 'major'),
  ).length;
  const lowCount = cards.filter((c) => !c.isNotice && c.level === 'low').length;
  const highOrContraCount = contraCount + highCount;
  const activeFilter: SeverityFilter =
    (severityFilter === 'high' && highOrContraCount === 0) ||
    (severityFilter === 'moderate' && modCount === 0)
      ? 'all'
      : severityFilter;
  const visibleCards =
    activeFilter === 'high'
      ? cards.filter(
          (c) =>
            !c.isNotice &&
            (c.relevance === 'contraindicated' ||
              c.level === 'high' ||
              c.relevance === 'major'),
        )
      : activeFilter === 'moderate'
        ? cards.filter(
            (c) =>
              c.isNotice ||
              (c.level === 'moderate' &&
                c.relevance !== 'contraindicated' &&
                c.relevance !== 'major'),
          )
        : cards;

  return (
    <div className="space-y-4">
      {/* Fascia calma di orientamento (non giudicante, non prescrittiva) */}
      <div className="print-break-avoid flex items-start gap-3 rounded-xl border border-line bg-paper px-4 py-3">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
        <div className="text-[12.5px] text-ink-2 leading-relaxed">
          <strong className="font-semibold text-ink">
            {en
              ? 'Plain-language orientation guide (not a medical prescription): '
              : 'Guida chiara di orientamento (non sostituisce il medico): '}
          </strong>
          {en
            ? 'enter everything you actually take — prescription drugs, supplements, habits, or substances — to spot risky combinations in plain language and print a clear sheet for your doctor or pharmacist. Never stop or change a prescribed medication on your own.'
            : 'inserisci tutto quello che prendi davvero — farmaci, integratori, abitudini o sostanze — per capire in parole semplici i rischi principali e stampare una scheda chiara da portare al medico o al farmacista. Non sospendere o modificare mai una cura da solo.'}
        </div>
      </div>

      {/* Stato vuoto guidato in 3 passi semplici */}
      {analysis.drugs.length === 0 ? (
        <section className="rounded-xl border border-line bg-paper p-5 sm:p-6">
          <h2 className="m-0 mb-1.5 text-base font-bold text-ink">
            {en
              ? 'Check what you are combining, step by step'
              : 'Controlla cosa stai combinando, in 3 passi semplici'}
          </h2>
          <p className="m-0 mb-4 text-[13px] text-ink-2">
            {en
              ? 'Useful both for everyday prescriptions and for sorting out complex stacks of supplements, hormones, or substances.'
              : 'Utile sia per controllare una terapia medica quotidiana sia per fare ordine se stai mescolando farmaci, integratori, ormoni o altre sostanze.'}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="rounded-lg border border-line bg-wash p-3.5">
              <div className="mono mb-1 text-[11px] font-bold text-accent">
                1
              </div>
              <div className="text-[13px] font-bold text-ink mb-1">
                {en ? 'Add everything you take' : 'Aggiungi tutto ciò che assumi'}
              </div>
              <p className="m-0 text-xs text-ink-2 leading-relaxed">
                {en
                  ? 'Search above by medication name, brand, supplement, food/habit (coffee, alcohol, smoking), or substance.'
                  : 'Cerca qui sopra per nome del farmaco, marca, integratore, abitudine (caffè, alcol, fumo) o sostanza.'}
              </p>
            </div>

            <div className="rounded-lg border border-line bg-wash p-3.5">
              <div className="mono mb-1 text-[11px] font-bold text-accent">
                2
              </div>
              <div className="text-[13px] font-bold text-ink mb-1">
                {en ? 'Read the risk summary' : 'Leggi il riepilogo chiaro'}
              </div>
              <p className="m-0 text-xs text-ink-2 leading-relaxed">
                {en
                  ? 'Risks appear ordered from most urgent to mildest, explaining what can happen in practice without medical jargon.'
                  : 'I rischi compaiono in ordine di importanza, spiegando in italiano semplice cosa può succedere e perché.'}
              </p>
            </div>

            <div className="rounded-lg border border-line bg-wash p-3.5">
              <div className="mono mb-1 text-[11px] font-bold text-accent">
                3
              </div>
              <div className="text-[13px] font-bold text-ink mb-1">
                {en ? 'Print for your doctor' : 'Stampa e parlane col medico'}
              </div>
              <p className="m-0 text-xs text-ink-2 leading-relaxed">
                {en
                  ? 'Use the print button at the top right to bring a clean one-page list and suggested lab checks to your visit.'
                  : 'Usa il pulsante di stampa in alto a destra per portare alla visita la lista completa e i controlli da valutare.'}
              </p>
            </div>
          </div>
        </section>
      ) : (
        <>
          {/* Riquadro sobrio di 4ª soglia: appare SOLO per vere controindicazioni gravi */}
          {contraCount > 0 && (
            <section
              role="alert"
              className="print-break-avoid rounded-xl border border-high/40 border-l-[4px] border-l-high bg-high-wash/60 p-4"
            >
              <div className="flex items-start gap-3">
                <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-high text-white">
                  <ShieldAlert className="h-3.5 w-3.5" />
                </span>
                <div className="space-y-1.5 text-[13px] leading-relaxed">
                  <h2 className="m-0 text-sm font-bold text-high">
                    {en
                      ? `Contraindicated combination — do not combine (${contraCount})`
                      : `Combinazione da evitare — controindicata (${contraCount})`}
                  </h2>
                  <p className="m-0 text-ink">
                    {en
                      ? 'This combination carries a serious, well-documented medical risk and should not be taken together: '
                      : 'Questa associazione comporta un rischio clinico grave e non va assunta insieme: '}
                    <strong>
                      {contraCards.map((c) => c.pair).join(' · ')}
                    </strong>
                    .
                  </p>
                  <p className="m-0 text-xs text-ink-2">
                    {en
                      ? 'If you are just checking beforehand, avoid combining these items. If you have already taken them and feel sudden symptoms (severe headache, high blood pressure, agitation, fever, fainting, or slow breathing), contact a doctor or emergency services right away. Never stop a prescribed medication abruptly without medical advice.'
                      : 'Se stai solo controllando prima di prenderli, evita questa combinazione. Se li hai già assunti e avverti sintomi improvvisi (forte mal di testa, pressione alta, agitazione, febbre, svenimento o respiro lento), contatta subito il medico o il 112/118. Non sospendere mai di colpo una cura prescritta senza sentire il medico.'}
                  </p>
                </div>
              </div>
            </section>
          )}

          {/* Semaforo riassuntivo immediato (4 soglie cliniche) */}
          <section className="print-break-avoid rounded-xl border border-line bg-paper p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="m-0 text-sm font-bold text-ink">
                  {en
                    ? `Summary for your ${analysis.drugs.length} selected item${analysis.drugs.length > 1 ? 's' : ''}`
                    : `Riepilogo per le ${analysis.drugs.length} voci selezionate`}
                </h2>
                <p className="m-0 mt-0.5 text-xs text-ink-2">
                  {contraCount > 0
                    ? en
                      ? 'Contraindicated combination flagged above: avoid combining and review urgently with a clinician.'
                      : 'È presente una combinazione controindicata (4ª soglia): evita l’associazione e confrontati subito col medico.'
                    : highCount > 0
                      ? en
                        ? 'Important risks found: review the red cards below and speak with a doctor or pharmacist.'
                        : 'Ci sono combinazioni ad alta attenzione: leggi le schede rosse qui sotto e parlane con un medico o farmacista.'
                      : modCount > 0
                        ? en
                          ? 'No urgent contraindications found, but there are points worth discussing with your doctor.'
                          : 'Nessun pericolo immediato rilevato, ma ci sono alcuni punti utili da verificare col medico.'
                        : en
                          ? 'No major interactions flagged among the selected items.'
                          : 'Nessuna interazione rilevante segnalata tra le voci inserite.'}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {contraCount > 0 && (
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-high px-2.5 py-1 text-xs font-bold text-white">
                    <ShieldAlert className="h-3.5 w-3.5" />
                    {contraCount}{' '}
                    {en
                      ? 'contraindicated'
                      : contraCount === 1
                        ? 'da evitare'
                        : 'da evitare'}
                  </span>
                )}
                {highCount > 0 && (
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-high-wash px-2.5 py-1 text-xs font-bold text-high">
                    <ShieldAlert className="h-3.5 w-3.5" />
                    {highCount}{' '}
                    {en ? 'high risk' : highCount === 1 ? 'rischio alto' : 'rischi alti'}
                  </span>
                )}
                {modCount > 0 && (
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-mod-wash px-2.5 py-1 text-xs font-bold text-mod">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    {modCount}{' '}
                    {en ? 'to review' : modCount === 1 ? 'da valutare' : 'da valutare'}
                  </span>
                )}
                {contraCount === 0 && highCount === 0 && modCount === 0 && (
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-accent-wash px-2.5 py-1 text-xs font-bold text-accent">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {lowCount > 0
                      ? en
                        ? `${lowCount} minor note${lowCount > 1 ? 's' : ''}`
                        : `${lowCount} ${lowCount === 1 ? 'nota lieve' : 'note lievi'}`
                      : en
                        ? 'No major alerts'
                        : 'Nessun avviso critico'}
                  </span>
                )}
              </div>
            </div>
          </section>

          {/* Schede unificate in linguaggio semplice */}
          {cards.length > 0 ? (
            <div className="space-y-3">
              <div className="no-print flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-ink-3">
                  {en ? 'Detailed findings' : 'Dettaglio delle combinazioni'}
                </span>
                <SeverityFilterBar
                  value={activeFilter}
                  onChange={setSeverityFilter}
                  totalCount={cards.length}
                  highCount={highOrContraCount}
                  moderateCount={modCount}
                  lang={lang}
                  patientTone
                />
              </div>
              {visibleCards.map((item) => (
                <PatientCardRow key={item.id} item={item} lang={lang} />
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-line bg-paper p-5 text-center">
              <CheckCircle2 className="mx-auto mb-2 h-6 w-6 text-accent" />
              <p className="m-0 text-sm font-bold text-ink">
                {analysis.drugs.length < 2
                  ? en
                    ? 'Add at least one more medication, supplement, or habit to check interactions.'
                    : 'Aggiungi almeno un altro farmaco, integratore o abitudine per controllare le interazioni.'
                  : en
                    ? 'No known interactions flagged between these items.'
                    : 'Nessuna interazione nota segnalata tra queste voci.'}
              </p>
              <p className="m-0 mt-1 text-xs text-ink-2">
                {en
                  ? 'Even when no alert appears, always confirm your full list with your doctor or pharmacist.'
                  : 'Anche quando non compaiono avvisi, conviene sempre confermare la lista completa col medico o farmacista.'}
              </p>
            </div>
          )}

          {/* Lista controlli da chiedere al medico */}
          {monitoringItems.length > 0 && (
            <section className="print-break-avoid rounded-xl border border-line bg-paper p-4">
              <div className="mb-2 flex items-center gap-2">
                <ClipboardList className="h-4 w-4 text-accent" />
                <h2 className="m-0 text-sm font-bold text-ink">
                  {en
                    ? 'Checks and lab tests to ask your doctor about'
                    : 'Esami e controlli di cui parlare col medico'}
                </h2>
              </div>
              <p className="m-0 mb-3 text-xs text-ink-2">
                {en
                  ? 'Based on the combination entered, these are the checks clinicians most often consider:'
                  : 'In base alle voci inserite, questi sono i controlli che i medici valutano più spesso:'}
              </p>
              <ul className="m-0 grid grid-cols-1 sm:grid-cols-2 gap-2 list-none p-0">
                {monitoringItems.map((item) => (
                  <li
                    key={item}
                    className="flex items-center gap-2 rounded-lg border border-line bg-wash px-3 py-2 text-xs font-semibold text-ink"
                  >
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}

      {/* Passaggio rapido per medico/farmacista che guarda lo schermo */}
      <div className="no-print flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-paper px-4 py-3 text-xs text-ink-2">
        <span className="inline-flex items-center gap-2">
          <Stethoscope className="h-4 w-4 text-accent" />
          {en
            ? 'Are you a clinician or pharmacist looking for CYP450 pathways, CPIC® genetics, and SmPC dosing?'
            : 'Sei un medico o farmacista e cerchi enzimi CYP450, genetica CPIC® e dosaggi da scheda tecnica?'}
        </span>
        <button
          type="button"
          onClick={onSwitchToPro}
          className="font-bold text-accent hover:underline"
        >
          {en ? 'Switch to Clinician view →' : 'Passa alla vista Professionista →'}
        </button>
      </div>
    </div>
  );
}
