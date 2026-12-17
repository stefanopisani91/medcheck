import { ArrowDown, ArrowUp, GitCompare, Info } from 'lucide-react';
import { DRUGS } from '../data/drugs';
import { drugDisplayName } from '../domain/analyzer';
import type {
  EnzymeId,
  EnzymeMapEntry,
  Lang,
  ModulatorStrength,
  TherapyAnalysis,
} from '../types';

interface Props {
  analysis: TherapyAnalysis;
  focusedEnzyme: EnzymeId;
  lang: Lang;
  onSelectEnzyme: (id: EnzymeId) => void;
  onToggleDrug: (id: string) => void;
}

const STRENGTH_SHORT: Record<ModulatorStrength, { it: string; en: string }> = {
  strong: { it: 'forte', en: 'strong' },
  moderate: { it: 'mod.', en: 'mod.' },
  weak: { it: 'debole', en: 'weak' },
};

function stateMeta(
  state: EnzymeMapEntry['state'],
  lang: Lang,
): {
  label: string;
  cardCls: string;
  badgeCls: string;
} {
  const en = lang === 'en';
  switch (state) {
    case 'conflict':
      return {
        label: en ? 'Opposing forces' : 'Spinte opposte',
        cardCls: 'border-high/40 bg-high-wash/40',
        badgeCls: 'bg-high text-white',
      };
    case 'inhibited':
      return {
        label: en ? 'Inhibited (slowed)' : 'Rallentato (inibito)',
        cardCls: 'border-mod/40 bg-mod-wash/45',
        badgeCls: 'bg-mod text-white',
      };
    case 'induced':
      return {
        label: en ? 'Induced (faster)' : 'Accelerato (indotto)',
        cardCls: 'border-drop/40 bg-drop-wash/45',
        badgeCls: 'bg-drop text-white',
      };
    case 'substrates-only':
      return {
        label: en ? 'Active · unblocked' : 'Attivo senza blocchi',
        cardCls: 'border-accent/35 bg-accent-wash/45',
        badgeCls: 'bg-accent text-white',
      };
    default:
      return {
        label: en ? 'Not involved' : 'Non coinvolto',
        cardCls: 'border-line bg-paper opacity-75 hover:opacity-100',
        badgeCls: 'bg-wash text-ink-3',
      };
  }
}

export function EnzymeMapView({
  analysis,
  focusedEnzyme,
  lang,
  onSelectEnzyme,
  onToggleDrug,
}: Props) {
  const en = lang === 'en';
  const activeEntry =
    analysis.enzymeMap.find((e) => e.info.id === focusedEnzyme) ??
    analysis.enzymeMap[0];

  const selectedIds = new Set(analysis.drugs.map((d) => d.id));

  const strongReferenceModulators = DRUGS.filter(
    (d) =>
      !selectedIds.has(d.id) &&
      d.roles.some(
        (r) =>
          r.enzyme === activeEntry.info.id &&
          (r.role === 'inhibitor' || r.role === 'inducer') &&
          r.strength === 'strong',
      ),
  );

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-sm font-bold uppercase tracking-wider text-ink-2">
          {en
            ? 'Human Cytochrome P450 (CYP450) & P-gp Map'
            : 'Mappa dei principali citocromi umani (CYP450) e P-gp'}
        </h2>
        <p className="text-xs text-ink-3">
          {en
            ? 'Click any enzyme to inspect which drugs use, inhibit, or induce it.'
            : 'Tocca un citocromo per vedere nel dettaglio quali farmaci lo usano, lo frenano o lo accelerano.'}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {analysis.enzymeMap.map((entry) => {
          const meta = stateMeta(entry.state, lang);
          const isFocused = entry.info.id === activeEntry.info.id;

          return (
            <button
              key={entry.info.id}
              type="button"
              onClick={() => onSelectEnzyme(entry.info.id)}
              className={`rounded-2xl border p-3.5 text-left transition-all ${
                meta.cardCls
              } ${
                isFocused
                  ? 'ring-2 ring-accent ring-offset-2 ring-offset-wash'
                  : ''
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="mono text-base font-bold text-ink">
                  {entry.info.id}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${meta.badgeCls}`}
                >
                  {meta.label}
                </span>
              </div>
              <div className="text-[11px] text-ink-3 mb-2.5">
                {en ? entry.info.enShareLabel : entry.info.shareLabel} ·{' '}
                {en ? entry.info.enLocation : entry.info.location}
              </div>

              <div className="space-y-1.5 text-[11px]">
                {entry.inhibitors.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1">
                    <span className="inline-flex items-center gap-0.5 font-bold text-high">
                      <ArrowDown className="h-3 w-3" />{' '}
                      {en ? 'Inhibits:' : 'Frena:'}
                    </span>
                    {entry.inhibitors.map((x) => (
                      <span
                        key={x.drug.id}
                        className="rounded bg-paper/90 border border-high/25 px-1.5 py-0.5 text-ink font-medium"
                      >
                        {drugDisplayName(x.drug, lang)} (
                        {STRENGTH_SHORT[x.strength][lang]})
                      </span>
                    ))}
                  </div>
                )}

                {entry.inducers.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1">
                    <span className="inline-flex items-center gap-0.5 font-bold text-drop">
                      <ArrowUp className="h-3 w-3" />{' '}
                      {en ? 'Induces:' : 'Accelera:'}
                    </span>
                    {entry.inducers.map((x) => (
                      <span
                        key={x.drug.id}
                        className="rounded bg-paper/90 border border-drop/25 px-1.5 py-0.5 text-ink font-medium"
                      >
                        {drugDisplayName(x.drug, lang)} (
                        {STRENGTH_SHORT[x.strength][lang]})
                      </span>
                    ))}
                  </div>
                )}

                {entry.substrates.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1">
                    <span className="font-bold text-ink-2">
                      {en ? 'Substrates:' : 'Substrati:'}
                    </span>
                    {entry.substrates.map((x) => (
                      <span
                        key={x.drug.id}
                        className="rounded bg-paper/90 border border-line px-1.5 py-0.5 text-ink"
                      >
                        {drugDisplayName(x.drug, lang)}
                        {x.prodrugActivation
                          ? en
                            ? ' · prodrug'
                            : ' · profarmaco'
                          : ''}
                      </span>
                    ))}
                  </div>
                )}

                {entry.state === 'idle' && (
                  <span className="text-ink-3 italic">
                    {en
                      ? 'No drug in current therapy uses this pathway.'
                      : 'Nessun farmaco della terapia passa da qui.'}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      <section className="rounded-2xl border border-line bg-paper p-4 sm:p-5 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-2 border-b border-line pb-3 mb-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="mono text-lg font-bold text-accent">
                {activeEntry.info.id}
              </span>
              <span className="text-sm font-semibold text-ink">
                {en ? activeEntry.info.enName : activeEntry.info.name}
              </span>
            </div>
            <p className="text-xs text-ink-2 mt-1">
              {en
                ? activeEntry.info.enDescription
                : activeEntry.info.description}
            </p>
          </div>
          {activeEntry.state === 'conflict' && (
            <span className="inline-flex items-center gap-1 rounded-full bg-high-wash px-2.5 py-1 text-xs font-bold text-high">
              <GitCompare className="h-3.5 w-3.5" />
              {en
                ? 'Inhibitor + Inducer together'
                : 'Inibitore e induttore insieme'}
            </span>
          )}
        </div>

        <div className="flex items-start gap-2 rounded-xl bg-wash p-3 text-xs text-ink-2 mb-4">
          <Info className="h-4 w-4 shrink-0 text-accent mt-0.5" />
          <span>
            {en
              ? activeEntry.info.enClinicalNote
              : activeEntry.info.clinicalNote}
          </span>
        </div>

        {activeEntry.interactions.length > 0 && (
          <div className="mb-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-ink-3 mb-2">
              {en
                ? `Active interactions on ${activeEntry.info.id}`
                : `Interazioni attive su ${activeEntry.info.id} nella tua terapia`}
            </h3>
            <ul className="space-y-2 list-none p-0 m-0">
              {activeEntry.interactions.map((inter) => (
                <li
                  key={inter.id}
                  className="rounded-xl border border-line bg-wash/50 p-3 text-xs"
                >
                  <div className="font-bold text-ink">{inter.headline}</div>
                  <div className="text-ink-2 mt-0.5">
                    {inter.plainExplanation}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}

        {strongReferenceModulators.length > 0 && (
          <div className="no-print">
            <h3 className="text-xs font-bold uppercase tracking-wider text-ink-3 mb-1.5">
              {en
                ? `Reference strong modulators of ${activeEntry.info.id} in catalog`
                : `Modulatori forti di ${activeEntry.info.id} in archivio`}
            </h3>
            <p className="text-[11px] text-ink-3 mb-2">
              {en
                ? 'Click to add one to the current therapy and inspect the resulting shift:'
                : 'Clicca su un farmaco o sostanza qui sotto per aggiungerlo alla terapia e verificare la variazione:'}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {strongReferenceModulators.map((d) => {
                const role = d.roles.find(
                  (r) =>
                    r.enzyme === activeEntry.info.id &&
                    (r.role === 'inhibitor' || r.role === 'inducer'),
                );
                const isInh = role?.role === 'inhibitor';
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => onToggleDrug(d.id)}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
                      isInh
                        ? 'border-high/30 bg-high-wash/60 text-high hover:bg-high hover:text-white'
                        : 'border-drop/30 bg-drop-wash/60 text-drop hover:bg-drop hover:text-white'
                    }`}
                  >
                    + {drugDisplayName(d, lang)} (
                    {isInh
                      ? en
                        ? 'strong inhibitor'
                        : 'inibitore forte'
                      : en
                        ? 'strong inducer'
                        : 'induttore forte'}
                    )
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
