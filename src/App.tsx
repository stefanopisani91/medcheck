import { useEffect, useMemo, useState } from 'react';
import { Printer } from 'lucide-react';
import { ClearView } from './components/ClearView';
import {
  buildMonitoringChecklist,
  buildPriorityItems,
  ClinicalSidebar,
} from './components/ClinicalSidebar';
import { EnzymeMapView } from './components/EnzymeMapView';
import { GeneticsView } from './components/GeneticsView';
import { NonMetabolicView } from './components/NonMetabolicView';
import { PatientView } from './components/PatientView';
import { TherapyPicker } from './components/TherapyPicker';
import { DRUGS, findDrug } from './data/drugs';
import { DEFAULT_GENETIC_PROFILE } from './data/pharmacogenomics';
import { SOURCES_LAST_REVIEWED } from './data/sources';
import { analyzeTherapy } from './domain/analyzer';
import {
  buildShareableTherapyUrl,
  loadInitialTherapyState,
  saveTherapyState,
} from './state/therapyPersistence';
import type {
  DoseTier,
  Drug,
  EnzymeId,
  GeneticEnzymeId,
  GeneticProfile,
  Lang,
  MetabolizerPhenotype,
  ViewMode,
} from './types';

type ViewTab = 'clear' | 'pd' | 'genetics' | 'map';

export default function App() {
  const [initial] = useState(() => loadInitialTherapyState());
  const [lang, setLang] = useState<Lang>(initial.lang);
  const [viewMode, setViewMode] = useState<ViewMode>(initial.viewMode);
  const [selectedIds, setSelectedIds] = useState<string[]>(initial.selectedIds);
  const [doses, setDoses] = useState<Record<string, DoseTier>>(initial.doses);
  const [genetics, setGenetics] = useState<GeneticProfile>(initial.genetics);
  const [tab, setTab] = useState<ViewTab>('clear');
  const [focusedEnzyme, setFocusedEnzyme] = useState<EnzymeId>('CYP3A4');
  const [linkCopied, setLinkCopied] = useState(false);

  const en = lang === 'en';

  // Salvataggio automatico locale (solo sul dispositivo dell'utente, nessun server)
  useEffect(() => {
    saveTherapyState({ selectedIds, doses, genetics, lang, viewMode });
  }, [selectedIds, doses, genetics, lang, viewMode]);

  function handleCopyShareLink() {
    const url = buildShareableTherapyUrl({
      selectedIds,
      doses,
      genetics,
      lang,
      viewMode,
    });
    if (!url) return;

    const markCopied = () => {
      setLinkCopied(true);
      window.setTimeout(() => setLinkCopied(false), 2600);
    };

    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(url).then(markCopied).catch(() => {
        window.prompt(
          en ? 'Copy this therapy link:' : 'Copia questo link della terapia:',
          url,
        );
      });
    } else {
      window.prompt(
        en ? 'Copy this therapy link:' : 'Copia questo link della terapia:',
        url,
      );
    }
  }

  const selectedDrugs = useMemo(
    () =>
      selectedIds
        .map((id) => findDrug(id))
        .filter((d): d is Drug => Boolean(d)),
    [selectedIds],
  );

  const analysis = useMemo(
    () => analyzeTherapy(selectedDrugs, doses, genetics, lang),
    [selectedDrugs, doses, genetics, lang],
  );

  function toggleDrug(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }

  function handleChangeDose(id: string, tier: DoseTier) {
    setDoses((prev) => ({ ...prev, [id]: tier }));
  }

  function handleChangeGene(
    gene: GeneticEnzymeId,
    phenotype: MetabolizerPhenotype,
  ) {
    setGenetics((prev) => ({ ...prev, [gene]: phenotype }));
  }

  function handleInspectEnzyme(enzyme: EnzymeId) {
    setFocusedEnzyme(enzyme);
    setTab('map');
  }

  const geneticBadgeCount =
    analysis.counts.geneticAlerts + analysis.phenoconversions.length;
  const printPriorityItems = buildPriorityItems(analysis, lang);
  const printMonitoringItems = buildMonitoringChecklist(analysis, lang);

  return (
    <div className="min-h-screen bg-wash text-ink pb-10">
      {/* Compact single-row clinical top bar */}
      <header className="border-b border-line bg-paper">
        <div className="mx-auto flex max-w-[1180px] flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-2.5 print:py-2">
          <div className="flex items-center gap-2.5">
            <div
              className="flex h-9 w-9 items-center justify-center rounded-[9px] bg-accent text-white p-[2.5px]"
              aria-hidden="true"
            >
              <svg
                className="h-full w-full"
                viewBox="0 0 48 48"
                fill="none"
              >
                <defs>
                  <mask id="mc-b-m1">
                    <rect width="48" height="48" fill="white" />
                    <circle cx="35.59" cy="17.81" r="2.99" fill="black" />
                    <circle cx="30.3" cy="28.14" r="2.91" fill="black" />
                  </mask>
                  <mask id="mc-b-m2">
                    <rect width="48" height="48" fill="white" />
                    <circle cx="12.41" cy="17.81" r="2.99" fill="black" />
                    <circle cx="24" cy="17.22" r="2.91" fill="black" />
                  </mask>
                  <mask id="mc-b-m3">
                    <rect width="48" height="48" fill="white" />
                    <circle cx="24" cy="37.88" r="2.99" fill="black" />
                    <circle cx="17.7" cy="28.14" r="2.91" fill="black" />
                  </mask>
                  <clipPath id="mc-b-k1">
                    <circle cx="24" cy="18.4" r="9.1" />
                  </clipPath>
                  <clipPath id="mc-b-k2">
                    <circle cx="18.72" cy="27.55" r="9.1" />
                  </clipPath>
                </defs>
                <circle
                  cx="24"
                  cy="18.4"
                  r="11.6"
                  stroke="currentColor"
                  strokeWidth="2.6"
                  mask="url(#mc-b-m1)"
                />
                <circle
                  cx="18.72"
                  cy="27.55"
                  r="11.6"
                  stroke="currentColor"
                  strokeWidth="2.6"
                  mask="url(#mc-b-m2)"
                />
                <circle
                  cx="29.28"
                  cy="27.55"
                  r="11.6"
                  stroke="currentColor"
                  strokeWidth="2.6"
                  mask="url(#mc-b-m3)"
                />
                <g clipPath="url(#mc-b-k1)">
                  <g clipPath="url(#mc-b-k2)">
                    <circle cx="29.28" cy="27.55" r="9.1" fill="currentColor" />
                  </g>
                </g>
              </svg>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="m-0 text-base font-bold tracking-tight text-ink">
                MedCheck
              </h1>
              <span className="mono hidden sm:inline border-l border-line pl-2.5 text-[11px] text-ink-3">
                v0.05 · {DRUGS.length} {en ? 'entries' : 'voci'} ·{' '}
                {en ? 'Reviewed ' : 'Fonti '}
                {SOURCES_LAST_REVIEWED[lang]}
              </span>
            </div>
          </div>

          <div className="no-print flex flex-wrap items-center gap-2">
            <div
              className="inline-flex items-center rounded-[7px] border border-line bg-wash p-0.5"
              role="group"
              aria-label={en ? 'View mode' : 'Modalità vista'}
            >
              <button
                type="button"
                onClick={() => setViewMode('pro')}
                className={`rounded-[5px] px-2.5 py-1 text-[11px] font-bold transition-colors ${
                  viewMode === 'pro'
                    ? 'bg-paper text-accent'
                    : 'text-ink-2 hover:text-ink'
                }`}
              >
                {en ? 'Clinician' : 'Professionista'}
              </button>
              <button
                type="button"
                onClick={() => setViewMode('patient')}
                className={`rounded-[5px] px-2.5 py-1 text-[11px] font-bold transition-colors ${
                  viewMode === 'patient'
                    ? 'bg-paper text-accent'
                    : 'text-ink-2 hover:text-ink'
                }`}
              >
                {en ? 'Patient' : 'Paziente'}
              </button>
            </div>

            <div
              className="inline-flex items-center rounded-[7px] border border-line bg-wash p-0.5"
              role="group"
              aria-label="Language"
            >
              <button
                type="button"
                onClick={() => setLang('it')}
                className={`rounded-[5px] px-2.5 py-1 text-[11px] font-bold transition-colors ${
                  lang === 'it'
                    ? 'bg-paper text-accent'
                    : 'text-ink-2 hover:text-ink'
                }`}
              >
                IT
              </button>
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`rounded-[5px] px-2.5 py-1 text-[11px] font-bold transition-colors ${
                  lang === 'en'
                    ? 'bg-paper text-accent'
                    : 'text-ink-2 hover:text-ink'
                }`}
              >
                EN
              </button>
            </div>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex h-8 items-center gap-1.5 rounded-[7px] border border-accent bg-accent px-3 text-xs font-semibold text-white hover:opacity-95 transition-opacity"
            >
              <Printer className="h-3.5 w-3.5" />
              {viewMode === 'patient'
                ? en
                  ? 'Print for doctor'
                  : 'Stampa per il medico'
                : en
                  ? 'Print clinical sheet'
                  : 'Stampa scheda medico'}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1180px] space-y-4 px-4 sm:px-6 pt-4">
        {/* Avviso non prescrittivo visibile in cima solo nella stampa A4 */}
        <p className="hidden print:block m-0 rounded-lg border border-line px-3 py-1.5 text-[10px] text-ink-2">
          <strong className="text-ink">
            {en
              ? 'Clinical exploration tool (non-prescriptive):'
              : 'Strumento informativo (non prescrittivo):'}
          </strong>{' '}
          {en
            ? 'highlights potential risks and management options to evaluate in light of each patient’s clinical picture. Never replaces a physician.'
            : 'evidenzia potenziali rischi e possibili strategie di gestione da valutare sempre alla luce del quadro clinico del singolo paziente. Non sostituisce il medico.'}
        </p>

        {/* Fascia compatta composizione terapia */}
        <TherapyPicker
          selectedIds={selectedIds}
          doses={doses}
          lang={lang}
          viewMode={viewMode}
          linkCopied={linkCopied}
          onToggleDrug={toggleDrug}
          onChangeDose={handleChangeDose}
          onCopyShareLink={handleCopyShareLink}
          onClear={() => {
            setSelectedIds([]);
            setDoses({});
            if (typeof window !== 'undefined' && window.location.hash) {
              window.history.replaceState(
                null,
                '',
                `${window.location.pathname}${window.location.search}`,
              );
            }
          }}
        />

        {viewMode === 'patient' ? (
          <PatientView
            analysis={analysis}
            lang={lang}
            onSwitchToPro={() => setViewMode('pro')}
          />
        ) : (
          <>
        {/* Corpo asimmetrico schermo: analisi principale a sinistra + pannello priorità/controlli a destra */}
        <div className="print:hidden grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_326px] gap-5 items-start">
          <div className="rounded-[10px] border border-line bg-paper px-4 sm:px-5 pb-5">
            {/* Barra schede piana con sottolineatura */}
            <nav
              aria-label={en ? 'Analysis sections' : 'Sezioni analisi'}
              className="mb-4 flex flex-wrap gap-x-6 gap-y-1 border-b border-line"
            >
              <button
                type="button"
                onClick={() => setTab('clear')}
                className={`-mb-px inline-flex items-center gap-1.5 border-b-2 py-3 text-[13px] transition-colors ${
                  tab === 'clear'
                    ? 'border-accent font-bold text-accent'
                    : 'border-transparent font-semibold text-ink-2 hover:text-ink'
                }`}
              >
                <span>{en ? 'Metabolic (CYP)' : 'Metaboliche (CYP)'}</span>
                {analysis.interactions.length > 0 && (
                  <span
                    className={`mono rounded-full px-1.5 py-0.5 text-[10.5px] font-bold ${
                      tab === 'clear'
                        ? 'bg-accent-wash text-accent'
                        : 'bg-wash text-ink-2'
                    }`}
                  >
                    {analysis.interactions.length}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setTab('pd')}
                className={`-mb-px inline-flex items-center gap-1.5 border-b-2 py-3 text-[13px] transition-colors ${
                  tab === 'pd'
                    ? 'border-accent font-bold text-accent'
                    : 'border-transparent font-semibold text-ink-2 hover:text-ink'
                }`}
              >
                <span>{en ? 'Non-Metabolic (PD)' : 'Non metaboliche'}</span>
                {analysis.counts.pdTotal > 0 && (
                  <span
                    className={`mono rounded-full px-1.5 py-0.5 text-[10.5px] font-bold ${
                      analysis.counts.pdHigh > 0
                        ? 'bg-high-wash text-high'
                        : 'bg-mod-wash text-mod'
                    }`}
                  >
                    {analysis.counts.pdTotal}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setTab('genetics')}
                className={`-mb-px inline-flex items-center gap-1.5 border-b-2 py-3 text-[13px] transition-colors ${
                  tab === 'genetics'
                    ? 'border-accent font-bold text-accent'
                    : 'border-transparent font-semibold text-ink-2 hover:text-ink'
                }`}
              >
                <span>{en ? 'Genetics (CPIC)' : 'Genetica (CPIC)'}</span>
                {geneticBadgeCount > 0 && (
                  <span className="mono rounded-full bg-mod-wash px-1.5 py-0.5 text-[10.5px] font-bold text-mod">
                    {geneticBadgeCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setTab('map')}
                className={`-mb-px inline-flex items-center gap-1.5 border-b-2 py-3 text-[13px] transition-colors ${
                  tab === 'map'
                    ? 'border-accent font-bold text-accent'
                    : 'border-transparent font-semibold text-ink-2 hover:text-ink'
                }`}
              >
                <span>{en ? 'CYP Map' : 'Mappa citocromi'}</span>
              </button>
            </nav>

            {tab === 'clear' && (
              <ClearView
                analysis={analysis}
                lang={lang}
                onInspectEnzyme={handleInspectEnzyme}
                onOpenPdTab={() => setTab('pd')}
                onOpenGeneticsTab={() => setTab('genetics')}
              />
            )}
            {tab === 'pd' && (
              <NonMetabolicView analysis={analysis} lang={lang} />
            )}
            {tab === 'genetics' && (
              <GeneticsView
                analysis={analysis}
                genetics={genetics}
                lang={lang}
                onChangeGene={handleChangeGene}
                onResetGenetics={() =>
                  setGenetics({ ...DEFAULT_GENETIC_PROFILE })
                }
              />
            )}
            {tab === 'map' && (
              <EnzymeMapView
                analysis={analysis}
                focusedEnzyme={focusedEnzyme}
                lang={lang}
                onSelectEnzyme={setFocusedEnzyme}
                onToggleDrug={toggleDrug}
              />
            )}
          </div>

          <ClinicalSidebar
            analysis={analysis}
            activeTab={tab}
            lang={lang}
            onOpenTab={setTab}
          />
        </div>

        {/* Scheda medico completa in stampa A4 (colonna singola anti-taglio) */}
        <div className="hidden print:block space-y-4">
          {printPriorityItems.length > 0 && (
            <section className="print-break-avoid rounded-lg border border-line border-l-[3px] border-l-high bg-paper p-3">
              <h2 className="m-0 mb-1.5 text-xs font-bold uppercase tracking-wider text-high">
                {en
                  ? `Clinical priority summary (${printPriorityItems.length})`
                  : `Sintesi clinica prioritaria (${printPriorityItems.length})`}
              </h2>
              <ul className="m-0 list-none space-y-1 p-0 text-xs">
                {printPriorityItems.map((p) => (
                  <li key={p.id}>
                    <strong className="text-ink">{p.pair}:</strong>{' '}
                    <span className="text-ink-2">{p.effect}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {printMonitoringItems.length > 0 && (
            <div className="print-break-avoid rounded-lg border border-line bg-paper px-3 py-2 text-xs">
              <strong className="text-ink">
                {en ? 'Monitoring to consider: ' : 'Controlli da valutare: '}
              </strong>
              <span className="text-ink-2">
                {printMonitoringItems.join(' · ')}
              </span>
            </div>
          )}

          <ClearView
            analysis={analysis}
            lang={lang}
            onInspectEnzyme={handleInspectEnzyme}
            onOpenPdTab={() => setTab('pd')}
            onOpenGeneticsTab={() => setTab('genetics')}
          />

          {analysis.pdAlerts.length > 0 && (
            <NonMetabolicView analysis={analysis} lang={lang} />
          )}

          {(analysis.geneticAlerts.length > 0 ||
            analysis.phenoconversions.length > 0) && (
            <section className="space-y-2.5">
              <h2 className="print-keep-with-next text-xs font-bold uppercase tracking-wider text-ink-2">
                {en
                  ? 'Pharmacogenetics & Phenoconversion (CPIC®)'
                  : 'Farmacogenetica e Fenoconversione (CPIC®)'}
              </h2>
              {analysis.phenoconversions.map((pc) => (
                <div
                  key={pc.enzyme}
                  className="print-break-avoid rounded-lg border border-line border-l-[3px] border-l-mod bg-paper p-3 text-xs text-ink-2"
                >
                  <div className="mono mb-0.5 font-bold text-mod">
                    {en ? 'Phenoconversion: ' : 'Fenoconversione: '}
                    {pc.enzyme} ({pc.genotype} → {pc.effective})
                  </div>
                  <p className="m-0 leading-relaxed">{pc.explanation}</p>
                </div>
              ))}
              {analysis.geneticAlerts.map((alert) => (
                <article
                  key={alert.id}
                  className="print-break-avoid rounded-lg border border-line bg-paper p-3 text-xs"
                >
                  <div className="mb-1 flex flex-wrap items-center gap-1.5">
                    <span className="mono rounded bg-accent-wash px-1.5 py-0.5 text-[10px] font-bold text-accent">
                      {alert.enzyme} · {alert.phenotypeLabel}
                    </span>
                    <strong className="text-ink">{alert.headline}</strong>
                  </div>
                  <p className="m-0 text-ink-2 leading-relaxed">
                    {alert.managementStrategy}
                  </p>
                </article>
              ))}
            </section>
          )}
        </div>
          </>
        )}
      </main>
    </div>
  );
}
