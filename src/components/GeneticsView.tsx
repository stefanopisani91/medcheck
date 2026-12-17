import {
  AlertTriangle,
  BookOpen,
  Dna,
  HelpCircle,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react';
import {
  DEFAULT_GENETIC_PROFILE,
  GENETIC_GENES,
} from '../data/pharmacogenomics';
import type {
  GeneticEnzymeId,
  GeneticProfile,
  Lang,
  MetabolizerPhenotype,
  TherapyAnalysis,
} from '../types';

interface Props {
  analysis: TherapyAnalysis;
  genetics: GeneticProfile;
  lang: Lang;
  onChangeGene: (gene: GeneticEnzymeId, phenotype: MetabolizerPhenotype) => void;
  onResetGenetics: () => void;
}

export function GeneticsView({
  analysis,
  genetics,
  lang,
  onChangeGene,
  onResetGenetics,
}: Props) {
  const en = lang === 'en';
  const isCustom = (Object.keys(DEFAULT_GENETIC_PROFILE) as GeneticEnzymeId[]).some(
    (k) => genetics[k] !== DEFAULT_GENETIC_PROFILE[k],
  );

  return (
    <div className="space-y-5">
      {/* Header + Reset */}
      <section className="rounded-2xl border border-line bg-paper p-4 sm:p-5 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
          <div>
            <div className="flex items-center gap-2">
              <Dna className="h-4 w-4 text-accent" />
              <h2 className="text-base font-bold text-ink">
                {en
                  ? 'Pharmacogenetic Profile (CPIC® / PharmGKB)'
                  : 'Profilo Farmacogenetico (CPIC® / PharmGKB)'}
              </h2>
            </div>
            <p className="text-xs text-ink-2 mt-1 max-w-2xl">
              {en
                ? 'Set known phenotypes for 6 core CPIC® genes (CYP2D6, CYP2C19, CYP2C9, SLCO1B1 for statins, VKORC1 for warfarin, CYP3A5 for tacrolimus). MedCheck automatically combines DNA with concurrent drugs and phenoconversion.'
                : 'Imposta un profilo noto sui 6 geni CPIC® principali (CYP2D6, CYP2C19, CYP2C9, SLCO1B1 per le statine, VKORC1 per warfarin/Sintrom, CYP3A5 per tacrolimus). MedCheck incrocia DNA, farmaci e fenoconversione in automatico.'}
            </p>
          </div>
          {isCustom && (
            <button
              type="button"
              onClick={onResetGenetics}
              className="no-print inline-flex items-center gap-1.5 rounded-lg border border-line px-2.5 py-1.5 text-xs font-semibold text-ink-2 hover:bg-wash hover:text-ink transition-colors"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {en ? 'Reset to Normal (NM)' : 'Ripristina Normale (NM)'}
            </button>
          )}
        </div>

        {/* 3 gene selectors */}
        <div className="space-y-4">
          {GENETIC_GENES.map((gene) => {
            const current = genetics[gene.id];
            const selectedOpt =
              gene.options.find((o) => o.id === current) ?? gene.options[0];

            return (
              <div
                key={gene.id}
                className="rounded-xl border border-line bg-wash/50 p-3.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <div>
                    <div className="text-xs font-bold text-ink">
                      {en ? gene.titleEn : gene.titleIt}
                    </div>
                    <div className="text-[11px] text-ink-3 mt-0.5">
                      <strong className="text-ink-2">
                        {en ? 'Key substrates: ' : 'Substrati chiave: '}
                      </strong>
                      {en ? gene.keyDrugsEn : gene.keyDrugsIt}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5 mt-2.5">
                  {gene.options.map((opt) => {
                    const active = current === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => onChangeGene(gene.id, opt.id)}
                        className={`rounded-xl border px-3 py-1.5 text-left text-xs transition-colors ${
                          active
                            ? opt.id === 'NM'
                              ? 'border-accent bg-accent text-white'
                              : opt.id === 'UM' || opt.id === 'PM'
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

                <div className="mt-2.5 rounded-lg bg-paper border border-line px-3 py-2 text-xs text-ink-2">
                  <span className="font-bold text-ink">
                    {en ? selectedOpt.labelEn : selectedOpt.labelIt}
                  </span>{' '}
                  <span className="mono text-[11px] text-ink-3">
                    ({selectedOpt.allelesExample} · {selectedOpt.euFrequency})
                  </span>
                  <p className="mt-0.5 m-0">
                    {en ? selectedOpt.descEn : selectedOpt.descIt}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Fenoconversione rilevata */}
      {analysis.phenoconversions.length > 0 && (
        <section className="rounded-2xl border border-mod/35 bg-mod-wash/60 p-4 shadow-sm">
          <div className="flex items-center gap-2 text-sm font-bold text-mod mb-2">
            <RefreshCw className="h-4 w-4" />
            {en
              ? 'Phenoconversion detected in current therapy (Drug–Gene interaction)'
              : 'Fenoconversione rilevata nella terapia attuale (interazione Farmaco–Gene)'}
          </div>
          <ul className="space-y-2 m-0 p-0 list-none">
            {analysis.phenoconversions.map((pc) => (
              <li
                key={pc.enzyme}
                className="rounded-xl bg-paper/90 border border-mod/25 p-3 text-xs text-ink-2"
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="mono rounded bg-mod-wash px-2 py-0.5 text-[11px] font-bold text-mod">
                    {pc.enzyme}: {pc.genotype} → {pc.effective}
                  </span>
                </div>
                <p className="m-0 leading-relaxed">{pc.explanation}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Avvisi genetici sulla terapia attuale */}
      {analysis.geneticAlerts.length > 0 && (
        <section className="space-y-2.5">
          <h3 className="text-sm font-bold uppercase tracking-wider text-ink-2">
            {en
              ? 'Genetic alerts on selected drugs'
              : 'Avvisi genetici sui farmaci selezionati'}
          </h3>
          {analysis.geneticAlerts.map((alert) => (
            <article
              key={alert.id}
              className="print-break-avoid rounded-2xl border border-line bg-paper p-4 shadow-sm"
            >
              <div className="flex flex-wrap items-center gap-1.5 mb-2">
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                    alert.level === 'high'
                      ? 'bg-high-wash text-high border-high/25'
                      : 'bg-mod-wash text-mod border-mod/25'
                  }`}
                >
                  {alert.level === 'high' ? (
                    <ShieldAlert className="h-3 w-3" />
                  ) : (
                    <AlertTriangle className="h-3 w-3" />
                  )}
                  {alert.level === 'high'
                    ? en
                      ? 'High attention (CPIC)'
                      : 'Attenzione alta (CPIC)'
                    : en
                      ? 'Moderate attention'
                      : 'Attenzione moderata'}
                </span>
                <span className="mono rounded-full bg-accent-wash px-2.5 py-0.5 text-[11px] font-semibold text-accent">
                  {alert.enzyme} ·{' '}
                  {alert.phenoconverted
                    ? `${alert.genotypePhenotype} → ${alert.effectivePhenotype}`
                    : alert.genotypePhenotype}
                </span>
              </div>
              <h4 className="text-sm font-bold text-ink mb-1">
                {alert.headline}
              </h4>
              <p className="text-xs text-ink-2 leading-relaxed mb-2">
                {alert.plainExplanation}
              </p>
              <div className="text-[11px] text-ink-3 border-t border-line pt-1.5">
                {en ? 'Source: ' : 'Fonte: '}
                {alert.source}
              </div>
            </article>
          ))}
        </section>
      )}

      {/* Guida chiara: come capire se si è lenti, normali o ultrarapidi */}
      <section className="rounded-2xl border border-line bg-paper p-4 sm:p-5 shadow-sm">
        <div className="flex items-center gap-2 mb-3">
          <HelpCircle className="h-4 w-4 text-accent" />
          <h3 className="text-sm font-bold text-ink">
            {en
              ? 'How can someone know if they are a Poor, Normal, Rapid, or Ultrarapid Metabolizer?'
              : 'Come si capisce se si è metabolizzatori lenti, normali, rapidi o ultrarapidi?'}
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-ink-2">
          <div className="rounded-xl bg-wash/70 border border-line p-3.5">
            <h4 className="text-xs font-bold text-ink mb-1.5">
              {en
                ? '1. The only way to confirm it: a pharmacogenetic DNA test'
                : '1. L’unico modo certo: il test farmacogenetico del DNA'}
            </h4>
            <p className="m-0 leading-relaxed">
              {en
                ? 'Metabolizer status cannot be guessed from symptoms alone. It is measured once in a lifetime via a simple blood or saliva DNA test (pharmacogenetic panel for CYP2D6, CYP2C19, CYP2C9, etc.) ordered or interpreted by a physician or clinical geneticist.'
                : 'Il profilo metabolico non si può indovinare a occhio. Si accerta una sola volta nella vita con un test del DNA su sangue o saliva (pannello farmacogenetico per CYP2D6, CYP2C19, CYP2C9, ecc.) prescritto o interpretato da un medico o da un genetista clinico.'}
            </p>
          </div>

          <div className="rounded-xl bg-wash/70 border border-line p-3.5">
            <h4 className="text-xs font-bold text-ink mb-1.5">
              {en
                ? '2. Clinical clues that prompt doctors to consider testing'
                : '2. I segnali clinici che spingono il medico a valutarlo'}
            </h4>
            <ul className="m-0 pl-4 space-y-1">
              <li>
                <strong>{en ? 'Possible Poor Metabolizer (PM):' : 'Sospetto Lento (PM):'}</strong>{' '}
                {en
                  ? 'unusually strong side effects even at very low doses of CYP2D6/2C19/2C9 drugs, or zero pain relief from codeine/tramadol.'
                  : 'effetti collaterali molto forti già a dosi minime di farmaci CYP2D6/2C19/2C9, oppure nessun effetto antidolorifico con codeina/tramadolo.'}
              </li>
              <li>
                <strong>{en ? 'Possible Rapid/Ultrarapid (RM/UM):' : 'Sospetto Rapido/Ultrarapido (RM/UM):'}</strong>{' '}
                {en
                  ? 'repeated lack of response to standard doses across multiple drugs cleared by the same enzyme.'
                  : 'risposta molto scarsa o breve alle dosi standard di più farmaci smaltiti dallo stesso enzima.'}
              </li>
            </ul>
          </div>

          <div className="rounded-xl bg-wash/70 border border-line p-3.5">
            <h4 className="text-xs font-bold text-ink mb-1.5">
              {en
                ? '3. Why phenoconversion matters even with "normal" DNA'
                : '3. Perché conta la fenoconversione anche col DNA «normale»'}
            </h4>
            <p className="m-0 leading-relaxed">
              {en
                ? 'Even if your DNA is 100% Normal (NM) on CYP2D6, taking a strong inhibitor (like fluoxetine, paroxetine, bupropion, or terbinafine) temporarily turns you into a functional Poor Metabolizer (PM) for every other CYP2D6 drug in the regimen.'
                : 'Anche se il DNA è 100% Normale (NM) su CYP2D6, assumere un inibitore forte (come fluoxetina, paroxetina, bupropione o terbinafina) ti trasforma temporaneamente in un Metabolizzatore Lento funzionale per tutti gli altri farmaci CYP2D6.'}
            </p>
          </div>

          <div className="rounded-xl bg-wash/70 border border-line p-3.5">
            <h4 className="text-xs font-bold text-ink mb-1.5 flex items-center gap-1.5">
              <BookOpen className="h-3.5 w-3.5 text-accent" />
              {en ? '4. Authoritative Scientific Sources' : '4. Fonti scientifiche ufficiali'}
            </h4>
            <ul className="m-0 pl-4 space-y-1">
              <li>
                <strong>CPIC®</strong> (Clinical Pharmacogenetics Implementation
                Consortium — cpicpgx.org)
              </li>
              <li>
                <strong>PharmGKB / ClinPGx</strong> (Stanford Pharmacogenomics
                Knowledgebase)
              </li>
              <li>
                <strong>FDA Table of Pharmacogenetic Associations</strong> &amp;{' '}
                <strong>IU Flockhart Table™</strong>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-ink-2">
          <div className="rounded-xl bg-mod-wash/45 border border-mod/25 p-3">
            <strong className="text-ink">
              {en
                ? 'Severe immune-genetics note (HLA-B*15:02 & HLA-B*58:01):'
                : 'Nota di sicurezza HLA (reazioni cutanee gravi):'}
            </strong>{' '}
            {en
              ? 'FDA & CPIC recommend HLA-B*15:02 screening before carbamazepine/oxcarbazepine (especially in East/South Asian ancestry) and HLA-B*58:01 before allopurinol in high-risk groups to prevent SJS/TEN.'
              : 'FDA e CPIC raccomandano test HLA-B*15:02 prima di carbamazepina/oxcarbazepina e HLA-B*58:01 prima di allopurinolo nei gruppi a rischio per prevenire gravi reazioni cutanee (SJS/TEN).'}
          </div>
          <div className="rounded-xl bg-wash/70 border border-line p-3">
            <strong className="text-ink">
              {en
                ? 'Long washout & delayed effects:'
                : 'Effetti prolungati anche dopo sospensione (washout):'}
            </strong>{' '}
            {en
              ? 'Fluoxetine (up to 5 weeks), amiodarone (weeks–months), cariprazine, and terbinafine keep inhibiting enzymes long after stopping; carbamazepine auto-induction takes 2–4 weeks to reach peak.'
              : 'Fluoxetina (fino a 5 settimane), amiodarone (settimane/mesi), cariprazina e terbinafina continuano a inibire gli enzimi a lungo dopo la sospensione; l’induzione da carbamazepina impiega 2–4 settimane a stabilizzarsi.'}
          </div>
        </div>
      </section>
    </div>
  );
}
