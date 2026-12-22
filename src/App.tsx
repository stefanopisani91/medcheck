import { useMemo, useState } from 'react';
import {
  Activity,
  AlertCircle,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Dna,
  ExternalLink,
  FileText,
  Globe,
  HeartPulse,
  Network,
  Printer,
} from 'lucide-react';
import { ClearView } from './components/ClearView';
import { EnzymeMapView } from './components/EnzymeMapView';
import { GeneticsView } from './components/GeneticsView';
import { NonMetabolicView } from './components/NonMetabolicView';
import { TherapyPicker } from './components/TherapyPicker';
import { DRUGS, findDrug } from './data/drugs';
import { DEFAULT_GENETIC_PROFILE } from './data/pharmacogenomics';
import {
  CORE_SOURCE_DIRECTORY,
  SOURCES_LAST_REVIEWED,
} from './data/sources';
import { analyzeTherapy } from './domain/analyzer';
import type {
  DoseTier,
  Drug,
  EnzymeId,
  GeneticEnzymeId,
  GeneticProfile,
  Lang,
  MetabolizerPhenotype,
} from './types';

type ViewTab = 'clear' | 'pd' | 'genetics' | 'map';

export default function App() {
  const [lang, setLang] = useState<Lang>('it');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [doses, setDoses] = useState<Record<string, DoseTier>>({});
  const [genetics, setGenetics] = useState<GeneticProfile>({
    ...DEFAULT_GENETIC_PROFILE,
  });
  const [tab, setTab] = useState<ViewTab>('clear');
  const [focusedEnzyme, setFocusedEnzyme] = useState<EnzymeId>('CYP3A4');
  const [showSources, setShowSources] = useState(false);

  const en = lang === 'en';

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

  return (
    <div className="min-h-screen bg-wash text-ink pb-12">
      {/* Header */}
      <header className="border-b border-line bg-paper">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-4 print:py-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent text-white shadow-sm">
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-lg font-bold tracking-tight text-ink">
                  MedCheck
                </h1>
                <span className="mono rounded-full bg-accent-wash px-2 py-0.5 text-[10px] font-semibold text-accent">
                  v0.03 · {DRUGS.length} {en ? 'entries' : 'voci'} ·{' '}
                  {en ? 'Reviewed ' : 'Fonti '}
                  {SOURCES_LAST_REVIEWED[lang]}
                </span>
              </div>
              <p className="text-xs text-ink-2">
                {en
                  ? 'Open-source polypharmacy interaction explorer: CYP450, pharmacodynamics, lifestyle & CPIC genetics'
                  : 'Esploratore scientifico per politerapie: citocromi CYP450, interazioni non metaboliche, abitudini e genetica CPIC'}
              </p>
            </div>
          </div>

          <div className="no-print flex items-center gap-2">
            {/* Switch lingua IT / EN */}
            <div
              className="inline-flex items-center rounded-xl border border-line bg-wash p-0.5"
              role="group"
              aria-label="Language"
            >
              <button
                type="button"
                onClick={() => setLang('it')}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold transition-colors ${
                  lang === 'it'
                    ? 'bg-paper text-accent shadow-sm'
                    : 'text-ink-2 hover:text-ink'
                }`}
              >
                <Globe className="h-3 w-3" />
                IT
              </button>
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-bold transition-colors ${
                  lang === 'en'
                    ? 'bg-paper text-accent shadow-sm'
                    : 'text-ink-2 hover:text-ink'
                }`}
              >
                EN
              </button>
            </div>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-paper px-3 py-2 text-xs font-semibold text-ink hover:bg-wash transition-colors"
            >
              <Printer className="h-3.5 w-3.5 text-accent" />
              {en ? 'Print clinical sheet' : 'Stampa scheda medico'}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-5 px-4 pt-5">
        {/* Avviso scientifico trasparente + Pannello fonti ufficiali consultabili */}
        <div className="print-break-avoid rounded-xl border border-accent/25 bg-accent-wash/60 px-3.5 py-2.5 print:py-1.5 text-xs print:text-[10px] text-ink-2">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="flex items-start gap-2 flex-1 min-w-[240px]">
              <AlertCircle className="h-4 w-4 shrink-0 text-accent mt-0.5" />
              <p className="m-0 leading-relaxed">
                <strong className="text-ink">
                  {en
                    ? 'Clinical-pharmacology exploration tool (non-prescriptive):'
                    : 'Strumento informativo di supporto (non prescrittivo):'}
                </strong>{' '}
                {en
                  ? 'highlights potential risks and management options to evaluate in light of each patient’s clinical picture. Never alters medical judgment or prescriptions independently.'
                  : 'evidenzia potenziali rischi e possibili strategie di gestione da valutare sempre alla luce del quadro clinico del singolo paziente. Non sostituisce il medico.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowSources((v) => !v)}
              className="no-print inline-flex items-center gap-1 rounded-lg border border-accent/25 bg-paper px-2.5 py-1 text-[11px] font-semibold text-accent hover:bg-accent-wash transition-colors shrink-0"
            >
              <BookOpen className="h-3.5 w-3.5" />
              {en ? 'Verified sources' : 'Fonti consultabili'}
              {showSources ? (
                <ChevronUp className="h-3 w-3" />
              ) : (
                <ChevronDown className="h-3 w-3" />
              )}
            </button>
          </div>

          {showSources && (
            <div className="no-print mt-2.5 border-t border-accent/20 pt-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5 text-[11px]">
                <strong className="text-ink">
                  {en
                    ? 'Official guidelines & regulatory tables referenced in MedCheck:'
                    : 'Linee guida ufficiali e tabelle regolatorie consultabili usate in MedCheck:'}
                </strong>
                <span className="mono text-ink-3">
                  {en ? 'Last review: ' : 'Ultima revisione: '}
                  {SOURCES_LAST_REVIEWED[lang]}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {CORE_SOURCE_DIRECTORY.map((src) => (
                  <a
                    key={src.label}
                    href={src.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-md border border-line bg-paper px-2 py-1 text-[11px] font-medium text-accent hover:border-accent/40 hover:bg-wash transition-colors"
                  >
                    <span>
                      {src.label}
                      {src.year ? ` (${src.year})` : ''}
                    </span>
                    <ExternalLink className="h-2.5 w-2.5 shrink-0" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Composizione terapia */}
        <TherapyPicker
          selectedIds={selectedIds}
          doses={doses}
          lang={lang}
          onToggleDrug={toggleDrug}
          onChangeDose={handleChangeDose}
          onClear={() => {
            setSelectedIds([]);
            setDoses({});
          }}
        />

        {/* Barra navigazione a 4 schede */}
        <div className="no-print flex flex-wrap items-center justify-between gap-3 border-b border-line pb-2">
          <div className="flex flex-wrap rounded-xl border border-line bg-paper p-1 shadow-sm gap-1">
            <button
              type="button"
              onClick={() => setTab('clear')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition-colors ${
                tab === 'clear'
                  ? 'bg-accent text-white'
                  : 'text-ink-2 hover:text-ink'
              }`}
            >
              <FileText className="h-3.5 w-3.5" />
              {en ? 'Metabolic (CYP)' : 'Metaboliche (CYP)'}
              {analysis.interactions.length > 0 && (
                <span
                  className={`mono rounded-full px-1.5 text-[10px] ${
                    tab === 'clear'
                      ? 'bg-white/20 text-white'
                      : 'bg-wash text-ink'
                  }`}
                >
                  {analysis.interactions.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setTab('pd')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition-colors ${
                tab === 'pd'
                  ? 'bg-accent text-white'
                  : 'text-ink-2 hover:text-ink'
              }`}
            >
              <HeartPulse className="h-3.5 w-3.5" />
              {en ? 'Non-Metabolic (PD)' : 'Non metaboliche'}
              {analysis.counts.pdTotal > 0 && (
                <span
                  className={`mono rounded-full px-1.5 text-[10px] ${
                    tab === 'pd'
                      ? 'bg-white/20 text-white'
                      : analysis.counts.pdHigh > 0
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
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition-colors ${
                tab === 'genetics'
                  ? 'bg-accent text-white'
                  : 'text-ink-2 hover:text-ink'
              }`}
            >
              <Dna className="h-3.5 w-3.5" />
              {en ? 'Genetics (CPIC)' : 'Genetica (CPIC)'}
              {geneticBadgeCount > 0 && (
                <span
                  className={`mono rounded-full px-1.5 text-[10px] ${
                    tab === 'genetics'
                      ? 'bg-white/20 text-white'
                      : 'bg-mod-wash text-mod'
                  }`}
                >
                  {geneticBadgeCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setTab('map')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition-colors ${
                tab === 'map'
                  ? 'bg-accent text-white'
                  : 'text-ink-2 hover:text-ink'
              }`}
            >
              <Network className="h-3.5 w-3.5" />
              {en ? 'CYP Map' : 'Mappa citocromi'}
            </button>
          </div>

          <div className="hidden lg:flex items-center gap-1.5 text-[11px] text-ink-3">
            <BookOpen className="h-3.5 w-3.5" />
            FDA · Flockhart · CPIC® · CredibleMeds®
          </div>
        </div>

        {/* Contenuto vista attiva (solo schermo) */}
        <div className="print:hidden">
          {tab === 'clear' && (
            <ClearView
              analysis={analysis}
              lang={lang}
              onInspectEnzyme={handleInspectEnzyme}
              onOpenPdTab={() => setTab('pd')}
              onOpenGeneticsTab={() => setTab('genetics')}
            />
          )}
          {tab === 'pd' && <NonMetabolicView analysis={analysis} lang={lang} />}
          {tab === 'genetics' && (
            <GeneticsView
              analysis={analysis}
              genetics={genetics}
              lang={lang}
              onChangeGene={handleChangeGene}
              onResetGenetics={() => setGenetics({ ...DEFAULT_GENETIC_PROFILE })}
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

        {/* Scheda medico completa in stampa (compatta, anti-taglio A4: Metaboliche + Non metaboliche + Genetica) */}
        <div className="hidden print:block space-y-5">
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
              <h2 className="print-keep-with-next text-sm font-bold uppercase tracking-wider text-ink-2">
                {en
                  ? 'Pharmacogenetics & Phenoconversion (CPIC®)'
                  : 'Farmacogenetica e Fenoconversione (CPIC®)'}
              </h2>
              {analysis.phenoconversions.map((pc) => (
                <div
                  key={pc.enzyme}
                  className="print-break-avoid rounded-xl border border-mod/35 bg-mod-wash/50 p-3 text-xs text-ink-2"
                >
                  <div className="mono font-bold text-mod mb-0.5">
                    {en ? 'Phenoconversion: ' : 'Fenoconversione: '}
                    {pc.enzyme} ({pc.genotype} → {pc.effective})
                  </div>
                  <p className="m-0 leading-relaxed">{pc.explanation}</p>
                </div>
              ))}
              {analysis.geneticAlerts.map((alert) => (
                <article
                  key={alert.id}
                  className="print-break-avoid rounded-xl border border-line bg-paper p-3 text-xs"
                >
                  <div className="flex flex-wrap items-center gap-1.5 mb-1">
                    <span className="mono rounded-full bg-accent-wash px-2 py-0.5 text-[10px] font-bold text-accent">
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
      </main>
    </div>
  );
}
