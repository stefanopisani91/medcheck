import { useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  ChevronUp,
  Dna,
  ExternalLink,
  HelpCircle,
  RefreshCw,
  RotateCcw,
} from 'lucide-react';
import {
  DEFAULT_GENETIC_PROFILE,
  GENETIC_GENES,
} from '../data/pharmacogenomics';
import { drugDisplayName } from '../domain/analyzer';
import type {
  ClinicalRelevance,
  GeneticAlert,
  GeneticEnzymeId,
  GeneticProfile,
  Lang,
  MetabolizerPhenotype,
  TherapyAnalysis,
} from '../types';
import {
  EvidenceTierBadge,
  RelevanceBadge,
  SourcePills,
} from './ClinicalBadges';

interface Props {
  analysis: TherapyAnalysis;
  genetics: GeneticProfile;
  lang: Lang;
  onChangeGene: (gene: GeneticEnzymeId, phenotype: MetabolizerPhenotype) => void;
  onResetGenetics: () => void;
}

function GeneticAlertCard({
  alert,
  lang,
}: {
  alert: GeneticAlert;
  lang: Lang;
}) {
  const [expanded, setExpanded] = useState(false);
  const en = lang === 'en';
  const relevance: ClinicalRelevance =
    alert.level === 'high'
      ? 'major'
      : alert.level === 'moderate'
        ? 'moderate'
        : 'minor';

  return (
    <article className="print-break-avoid rounded-2xl border border-line bg-paper p-3.5 print:p-3 print:shadow-none shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <RelevanceBadge relevance={relevance} lang={lang} />
          <EvidenceTierBadge tier={alert.evidenceTier} lang={lang} />
        </div>
        <span className="mono rounded-full bg-accent-wash px-2 py-0.5 text-[11px] font-semibold text-accent">
          {alert.enzyme} · {alert.phenotypeLabel}
        </span>
      </div>

      <h4 className="text-xs sm:text-sm font-bold text-ink mb-1.5">
        {drugDisplayName(alert.drug, lang)} — {alert.shortEffect}
      </h4>

      <p className="m-0 text-xs text-ink-2">
        <strong className="text-ink">
          {en ? 'Management options: ' : 'Gestione possibile: '}
        </strong>
        {alert.managementStrategy}
      </p>

      {expanded && (
        <div className="mt-2.5 border-t border-line pt-2 text-xs text-ink-2 leading-relaxed">
          <p className="m-0">{alert.plainExplanation}</p>
        </div>
      )}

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

export function GeneticsView({
  analysis,
  genetics,
  lang,
  onChangeGene,
  onResetGenetics,
}: Props) {
  const [showGuide, setShowGuide] = useState(false);
  const en = lang === 'en';
  const isCustom = (Object.keys(DEFAULT_GENETIC_PROFILE) as GeneticEnzymeId[]).some(
    (k) => genetics[k] !== DEFAULT_GENETIC_PROFILE[k],
  );

  return (
    <div className="space-y-4">
      {/* Avvisi genetici e fenoconversione IN CIMA se attivi */}
      {analysis.phenoconversions.length > 0 && (
        <section className="rounded-2xl border border-mod/35 bg-mod-wash/60 p-3.5 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-mod mb-2">
            <RefreshCw className="h-3.5 w-3.5" />
            {en
              ? 'Phenoconversion detected (Drug–Gene interaction)'
              : 'Fenoconversione rilevata (interazione Farmaco–Gene)'}
          </div>
          <ul className="space-y-2 m-0 p-0 list-none">
            {analysis.phenoconversions.map((pc) => (
              <li
                key={pc.enzyme}
                className="rounded-xl bg-paper/90 border border-mod/25 p-2.5 text-xs text-ink-2"
              >
                <span className="mono rounded bg-mod-wash px-1.5 py-0.5 text-[11px] font-bold text-mod mr-2">
                  {pc.enzyme}: {pc.genotype} → {pc.effective}
                </span>
                <span>{pc.explanation}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {analysis.geneticAlerts.length > 0 && (
        <section className="space-y-2.5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-ink-2">
            {en
              ? `Pharmacogenetic alerts on selected therapy (${analysis.geneticAlerts.length})`
              : `Avvisi farmacogenetici sulla terapia selezionata (${analysis.geneticAlerts.length})`}
          </h3>
          {analysis.geneticAlerts.map((alert) => (
            <GeneticAlertCard key={alert.id} alert={alert} lang={lang} />
          ))}
        </section>
      )}

      {/* Selettore 6 geni CPIC */}
      <section className="rounded-2xl border border-line bg-paper p-4 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3 mb-3.5">
          <div>
            <div className="flex items-center gap-2">
              <Dna className="h-4 w-4 text-accent" />
              <h2 className="text-sm sm:text-base font-bold text-ink">
                {en
                  ? 'Pharmacogenetic Profile (6 CPIC® Genes)'
                  : 'Profilo Farmacogenetico (6 Geni CPIC®)'}
              </h2>
            </div>
            <p className="text-xs text-ink-2 mt-1 max-w-2xl">
              {en
                ? 'Uses official CPIC® nomenclature per gene (including SLCO1B1 function, VKORC1 genotypes, and CYP3A5 Poor Metabolizer *3/*3 as EU default). Official CPIC guidelines are clearly distinguished from expected PK mechanisms.'
                : 'Usa la nomenclatura ufficiale CPIC® per ogni gene (funzione SLCO1B1, genotipi VKORC1 e CYP3A5 *3/*3 Non-espressore come standard europeo). Le vere linee guida CPIC sono sempre distinte dai semplici meccanismi farmacocinetici attesi.'}
            </p>
          </div>
          {isCustom && (
            <button
              type="button"
              onClick={onResetGenetics}
              className="no-print inline-flex items-center gap-1.5 rounded-lg border border-line px-2.5 py-1.5 text-xs font-semibold text-ink-2 hover:bg-wash hover:text-ink transition-colors"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {en ? 'Reset to EU standard' : 'Ripristina standard EU'}
            </button>
          )}
        </div>

        <div className="space-y-3">
          {GENETIC_GENES.map((gene) => {
            const current = genetics[gene.id];
            const selectedOpt =
              gene.options.find((o) => o.id === current) ?? gene.options[0];
            const isDefault = current === DEFAULT_GENETIC_PROFILE[gene.id];

            return (
              <div
                key={gene.id}
                className="rounded-xl border border-line bg-wash/50 p-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-2 mb-1.5">
                  <div>
                    <div className="text-xs font-bold text-ink">
                      {en ? gene.titleEn : gene.titleIt}
                    </div>
                    <div className="text-[11px] text-ink-3 mt-0.5">
                      <strong className="text-ink-2">
                        {en ? 'CPIC drugs: ' : 'Farmaci CPIC: '}
                      </strong>
                      {en ? gene.keyDrugsEn : gene.keyDrugsIt}
                    </div>
                  </div>
                  <a
                    href={gene.guidelineUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-md border border-line bg-paper px-2 py-0.5 text-[10px] font-semibold text-accent hover:bg-accent-wash"
                  >
                    <span>{en ? gene.guidelineRefEn : gene.guidelineRefIt}</span>
                    <ExternalLink className="h-2.5 w-2.5 shrink-0" />
                  </a>
                </div>

                <div className="flex flex-wrap gap-1.5 mt-2">
                  {gene.options.map((opt) => {
                    const active = current === opt.id;
                    const optIsDefault = Boolean(opt.isDefault);
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => onChangeGene(gene.id, opt.id)}
                        className={`rounded-xl border px-2.5 py-1.5 text-left text-xs transition-colors ${
                          active
                            ? optIsDefault
                              ? 'border-accent bg-accent text-white'
                              : opt.id === 'UM' ||
                                  opt.id === 'PM' ||
                                  (gene.id === 'CYP3A5' && opt.id === 'NM')
                                ? 'border-high bg-high text-white'
                                : 'border-mod bg-mod text-white'
                            : 'border-line bg-paper text-ink hover:border-accent/40'
                        }`}
                      >
                        <div className="font-bold">
                          {en ? opt.shortEn : opt.shortIt}
                        </div>
                        <div
                          className={`mono text-[10px] ${
                            active ? 'text-white/85' : 'text-ink-3'
                          }`}
                        >
                          {opt.euFrequency}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {!isDefault && (
                  <div className="mt-2 rounded-lg bg-paper border border-line px-3 py-1.5 text-xs text-ink-2">
                    <span className="font-bold text-ink">
                      {en ? selectedOpt.labelEn : selectedOpt.labelIt}
                    </span>{' '}
                    <span className="mono text-[11px] text-ink-3">
                      ({selectedOpt.allelesExample})
                    </span>
                    <p className="mt-0.5 m-0">
                      {en ? selectedOpt.descEn : selectedOpt.descIt}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Guida didattica & note HLA / Washout (a comparsa, per non appesantire!) */}
      <section className="no-print rounded-2xl border border-line bg-paper p-3.5 shadow-sm">
        <button
          type="button"
          onClick={() => setShowGuide((v) => !v)}
          className="flex w-full items-center justify-between gap-2 text-left"
        >
          <span className="flex items-center gap-2 text-xs font-bold text-ink">
            <HelpCircle className="h-4 w-4 text-accent" />
            {en
              ? 'Reference guide: DNA testing, HLA-B*15:02/B*58:01, washout & official PGx portals'
              : 'Guida rapida: test del DNA, HLA-B*15:02/B*58:01, tempi di washout e portali ufficiali'}
          </span>
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-accent">
            {showGuide ? (
              <>
                <ChevronUp className="h-3.5 w-3.5" />
                {en ? 'Hide' : 'Chiudi'}
              </>
            ) : (
              <>
                <ChevronDown className="h-3.5 w-3.5" />
                {en ? 'Open guide' : 'Apri guida'}
              </>
            )}
          </span>
        </button>

        {showGuide && (
          <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-ink-2 border-t border-line pt-3">
            <div className="rounded-xl bg-wash/70 border border-line p-3">
              <strong className="text-ink block mb-1">
                {en
                  ? '1. Confirming metabolizer status'
                  : '1. Come si accerta il profilo genetico'}
              </strong>
              <p className="m-0 leading-relaxed">
                {en
                  ? 'Metabolizer status is measured via a pharmacogenetic DNA test (blood/saliva) ordered and interpreted by a physician or clinical geneticist, always alongside clinical factors.'
                  : 'Si accerta con un test farmacogenetico del DNA (sangue o saliva) prescritto e interpretato dal medico o dal genetista clinico, integrato con il quadro clinico.'}
              </p>
            </div>

            <div className="rounded-xl bg-mod-wash/45 border border-mod/25 p-3">
              <strong className="text-ink block mb-1">
                {en
                  ? '2. Immune-genetics (HLA-B*15:02 & HLA-B*58:01)'
                  : '2. Sicurezza immunitaria (HLA-B*15:02 e HLA-B*58:01)'}
              </strong>
              <p className="m-0 leading-relaxed">
                {en
                  ? 'CPIC & FDA highlight HLA-B*15:02 screening before carbamazepine/oxcarbazepine and HLA-B*58:01 before allopurinol in higher-risk populations to prevent severe skin reactions (SJS/TEN).'
                  : 'CPIC e FDA segnalano lo screening HLA-B*15:02 prima di carbamazepina/oxcarbazepina e HLA-B*58:01 prima di allopurinolo nei gruppi a rischio per prevenire reazioni cutanee gravi (SJS/TEN).'}
              </p>
            </div>

            <div className="rounded-xl bg-wash/70 border border-line p-3">
              <strong className="text-ink block mb-1">
                {en
                  ? '3. Prolonged washout & phenoconversion'
                  : '3. Washout prolungato e fenoconversione'}
              </strong>
              <p className="m-0 leading-relaxed">
                {en
                  ? 'Fluoxetine (up to 5 weeks), amiodarone (weeks–months), cariprazine, and terbinafine keep inhibiting enzymes long after stopping; carbamazepine auto-induction peaks over 2–4 weeks.'
                  : 'Fluoxetina (fino a 5 settimane), amiodarone (settimane/mesi), cariprazina e terbinafina continuano a inibire gli enzimi a lungo dopo la sospensione; l’induzione da carbamazepina impiega 2–4 settimane.'}
              </p>
            </div>

            <div className="rounded-xl bg-wash/70 border border-line p-3">
              <strong className="text-ink flex items-center gap-1.5 mb-1">
                <BookOpen className="h-3.5 w-3.5 text-accent" />
                {en ? '4. Official consultable portals' : '4. Portali ufficiali consultabili'}
              </strong>
              <ul className="m-0 pl-4 space-y-1">
                <li>
                  <a
                    href="https://cpicpgx.org/guidelines/"
                    target="_blank"
                    rel="noreferrer"
                    className="text-accent font-semibold hover:underline"
                  >
                    CPIC® Guidelines Portal
                  </a>{' '}
                  &amp;{' '}
                  <a
                    href="https://cpicpgx.org/genes-drugs/"
                    target="_blank"
                    rel="noreferrer"
                    className="text-accent font-semibold hover:underline"
                  >
                    Gene–Drug Pairs Table
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.fda.gov/medical-devices/precision-medicine/table-pharmacogenetic-associations"
                    target="_blank"
                    rel="noreferrer"
                    className="text-accent font-semibold hover:underline"
                  >
                    FDA Table of Pharmacogenetic Associations
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.pharmgkb.org/"
                    target="_blank"
                    rel="noreferrer"
                    className="text-accent font-semibold hover:underline"
                  >
                    PharmGKB / ClinPGx
                  </a>
                </li>
              </ul>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
