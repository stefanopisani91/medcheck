import { useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  ChevronUp,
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
  relevanceMeta,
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
  const relMeta = relevanceMeta(relevance, lang);

  return (
    <article
      className={`print-break-avoid rounded-lg border border-line border-l-[3px] ${relMeta.borderCls} bg-paper p-3.5 print:p-3`}
    >
      <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
        <span className="text-[13.5px] font-bold text-ink">
          {drugDisplayName(alert.drug, lang)}
        </span>
        <div className="flex flex-wrap items-center gap-2">
          <RelevanceBadge relevance={relevance} lang={lang} />
          <EvidenceTierBadge tier={alert.evidenceTier} lang={lang} />
          <span className="mono rounded border border-line bg-wash px-1.5 py-0.5 text-[10.5px] font-semibold text-accent">
            {alert.enzyme} · {alert.phenotypeLabel}
          </span>
        </div>
      </div>

      <div className="space-y-1 text-[12.5px] text-ink-2">
        <p className="m-0">
          <strong className="font-semibold text-ink">
            {en ? 'Effect: ' : 'Effetto: '}
          </strong>
          {alert.shortEffect}
        </p>
        <p className="m-0">
          <strong className="font-semibold text-ink">
            {en ? 'Management options: ' : 'Gestione possibile: '}
          </strong>
          {alert.managementStrategy}
        </p>
      </div>

      {expanded && (
        <div className="mt-2.5 border-t border-wash pt-2 text-xs leading-relaxed text-ink-2">
          <p className="m-0">{alert.plainExplanation}</p>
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
      {analysis.phenoconversions.length > 0 && (
        <section className="rounded-lg border border-line border-l-[3px] border-l-mod bg-paper p-3.5">
          <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-mod">
            <RefreshCw className="h-3.5 w-3.5" />
            {en
              ? 'Phenoconversion detected (Drug–Gene interaction)'
              : 'Fenoconversione rilevata (interazione Farmaco–Gene)'}
          </div>
          <ul className="m-0 list-none space-y-2 p-0">
            {analysis.phenoconversions.map((pc) => (
              <li
                key={pc.enzyme}
                className="rounded-md border border-line bg-wash px-3 py-2 text-xs text-ink-2"
              >
                <span className="mono mr-2 rounded bg-mod-wash px-1.5 py-0.5 text-[11px] font-bold text-mod">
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
          <h3 className="m-0 text-[11px] font-bold uppercase tracking-wider text-ink-3">
            {en
              ? `Pharmacogenetic alerts on selected therapy (${analysis.geneticAlerts.length})`
              : `Avvisi farmacogenetici sulla terapia selezionata (${analysis.geneticAlerts.length})`}
          </h3>
          {analysis.geneticAlerts.map((alert) => (
            <GeneticAlertCard key={alert.id} alert={alert} lang={lang} />
          ))}
        </section>
      )}

      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="m-0 text-[11px] font-bold uppercase tracking-wider text-ink-3">
              {en
                ? 'Pharmacogenetic Profile (6 CPIC® Genes)'
                : 'Profilo Farmacogenetico (6 Geni CPIC®)'}
            </h2>
            <p className="m-0 mt-1 text-xs text-ink-2">
              {en
                ? 'Official CPIC® nomenclature per gene (including SLCO1B1 function, VKORC1 genotypes, and CYP3A5 *3/*3 EU default).'
                : 'Nomenclatura ufficiale CPIC® per ogni gene (funzione SLCO1B1, genotipi VKORC1 e CYP3A5 *3/*3 come standard europeo).'}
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

        <div className="space-y-2.5">
          {GENETIC_GENES.map((gene) => {
            const current = genetics[gene.id];
            const selectedOpt =
              gene.options.find((o) => o.id === current) ?? gene.options[0];
            const isDefault = current === DEFAULT_GENETIC_PROFILE[gene.id];

            return (
              <div
                key={gene.id}
                className="rounded-lg border border-line bg-wash/50 p-3"
              >
                <div className="mb-1.5 flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="text-xs font-bold text-ink">
                      {en ? gene.titleEn : gene.titleIt}
                    </div>
                    <div className="mt-0.5 text-[11px] text-ink-3">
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
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-accent hover:underline"
                  >
                    <span>{en ? gene.guidelineRefEn : gene.guidelineRefIt}</span>
                    <ExternalLink className="h-2.5 w-2.5 shrink-0" />
                  </a>
                </div>

                <div className="mt-2 flex flex-wrap gap-1.5">
                  {gene.options.map((opt) => {
                    const active = current === opt.id;
                    const optIsDefault = Boolean(opt.isDefault);
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => onChangeGene(gene.id, opt.id)}
                        className={`rounded-lg border px-2.5 py-1.5 text-left text-xs transition-colors ${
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
                  <div className="mt-2 rounded-md border border-line bg-paper px-3 py-1.5 text-xs text-ink-2">
                    <span className="font-bold text-ink">
                      {en ? selectedOpt.labelEn : selectedOpt.labelIt}
                    </span>{' '}
                    <span className="mono text-[11px] text-ink-3">
                      ({selectedOpt.allelesExample})
                    </span>
                    <p className="m-0 mt-0.5">
                      {en ? selectedOpt.descEn : selectedOpt.descIt}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Guida rapida a comparsa */}
      <section className="no-print rounded-lg border border-line bg-paper p-3">
        <button
          type="button"
          onClick={() => setShowGuide((v) => !v)}
          className="flex w-full items-center justify-between gap-2 text-left"
        >
          <span className="flex items-center gap-2 text-xs font-bold text-ink">
            <HelpCircle className="h-3.5 w-3.5 text-accent" />
            {en
              ? 'Reference guide: DNA testing, HLA-B*15:02/B*58:01, washout & official PGx portals'
              : 'Guida rapida: test del DNA, HLA-B*15:02/B*58:01, tempi di washout e portali ufficiali'}
          </span>
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-accent">
            {showGuide ? (
              <>
                {en ? 'Hide' : 'Chiudi'}
                <ChevronUp className="h-3.5 w-3.5" />
              </>
            ) : (
              <>
                {en ? 'Open guide' : 'Apri guida'}
                <ChevronDown className="h-3.5 w-3.5" />
              </>
            )}
          </span>
        </button>

        {showGuide && (
          <div className="mt-3 grid grid-cols-1 gap-2.5 border-t border-wash pt-3 text-xs text-ink-2 md:grid-cols-2">
            <div className="rounded-lg border border-line bg-wash/60 p-3">
              <strong className="mb-1 block text-ink">
                {en
                  ? '1. Confirming metabolizer status'
                  : '1. Come si accerta il profilo genetico'}
              </strong>
              <p className="m-0 leading-relaxed">
                {en
                  ? 'Metabolizer status is measured via a pharmacogenetic DNA test (blood/saliva) ordered and interpreted by a physician or clinical geneticist.'
                  : 'Si accerta con un test farmacogenetico del DNA (sangue o saliva) prescritto e interpretato dal medico o dal genetista clinico.'}
              </p>
            </div>

            <div className="rounded-lg border border-line border-l-[3px] border-l-mod bg-paper p-3">
              <strong className="mb-1 block text-ink">
                {en
                  ? '2. Immune-genetics (HLA-B*15:02 & HLA-B*58:01)'
                  : '2. Sicurezza immunitaria (HLA-B*15:02 e HLA-B*58:01)'}
              </strong>
              <p className="m-0 leading-relaxed">
                {en
                  ? 'CPIC & FDA highlight HLA-B*15:02 screening before carbamazepine/oxcarbazepine and HLA-B*58:01 before allopurinol in higher-risk populations.'
                  : 'CPIC e FDA segnalano lo screening HLA-B*15:02 prima di carbamazepina/oxcarbazepina e HLA-B*58:01 prima di allopurinolo nei gruppi a rischio.'}
              </p>
            </div>

            <div className="rounded-lg border border-line bg-wash/60 p-3">
              <strong className="mb-1 block text-ink">
                {en
                  ? '3. Prolonged washout & phenoconversion'
                  : '3. Washout prolungato e fenoconversione'}
              </strong>
              <p className="m-0 leading-relaxed">
                {en
                  ? 'Fluoxetine (up to 5 weeks), amiodarone (weeks–months), cariprazine, and terbinafine keep inhibiting enzymes long after stopping.'
                  : 'Fluoxetina (fino a 5 settimane), amiodarone (settimane/mesi), cariprazina e terbinafina continuano a inibire gli enzimi a lungo dopo la sospensione.'}
              </p>
            </div>

            <div className="rounded-lg border border-line bg-wash/60 p-3">
              <strong className="mb-1 flex items-center gap-1.5 text-ink">
                <BookOpen className="h-3.5 w-3.5 text-accent" />
                {en ? '4. Official consultable portals' : '4. Portali ufficiali consultabili'}
              </strong>
              <ul className="m-0 space-y-1 pl-4">
                <li>
                  <a
                    href="https://cpicpgx.org/guidelines/"
                    target="_blank"
                    rel="noreferrer"
                    className="font-semibold text-accent hover:underline"
                  >
                    CPIC® Guidelines Portal
                  </a>{' '}
                  &amp;{' '}
                  <a
                    href="https://cpicpgx.org/genes-drugs/"
                    target="_blank"
                    rel="noreferrer"
                    className="font-semibold text-accent hover:underline"
                  >
                    Gene–Drug Pairs Table
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.fda.gov/medical-devices/precision-medicine/table-pharmacogenetic-associations"
                    target="_blank"
                    rel="noreferrer"
                    className="font-semibold text-accent hover:underline"
                  >
                    FDA Table of Pharmacogenetic Associations
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.pharmgkb.org/"
                    target="_blank"
                    rel="noreferrer"
                    className="font-semibold text-accent hover:underline"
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
