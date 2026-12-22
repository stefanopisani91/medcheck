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
        cardCls: 'border-line border-l-[3px] border-l-high bg-paper',
        badgeCls: 'bg-high-wash text-high',
      };
    case 'inhibited':
      return {
        label: en ? 'Inhibited' : 'Rallentato',
        cardCls: 'border-line border-l-[3px] border-l-mod bg-paper',
        badgeCls: 'bg-mod-wash text-mod',
      };
    case 'induced':
      return {
        label: en ? 'Induced' : 'Accelerato',
        cardCls: 'border-line border-l-[3px] border-l-drop bg-paper',
        badgeCls: 'bg-drop-wash text-drop',
      };
    case 'substrates-only':
      return {
        label: en ? 'Active' : 'Attivo',
        cardCls: 'border-line border-l-[3px] border-l-accent bg-paper',
        badgeCls: 'bg-accent-wash text-accent',
      };
    default:
      return {
        label: en ? 'Not involved' : 'Non coinvolto',
        cardCls: 'border-line bg-wash/40 opacity-80 hover:opacity-100',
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
        <h2 className="m-0 text-[11px] font-bold uppercase tracking-wider text-ink-3">
          {en
            ? 'Human Cytochrome P450 (CYP450) & P-gp Map'
            : 'Mappa dei principali citocromi umani (CYP450) e P-gp'}
        </h2>
        <p className="m-0 mt-1 text-xs text-ink-2">
          {en
            ? 'Click any enzyme to inspect which drugs use, inhibit, or induce it.'
            : 'Seleziona un citocromo per vedere quali farmaci lo usano, lo frenano o lo accelerano.'}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {analysis.enzymeMap.map((entry) => {
          const meta = stateMeta(entry.state, lang);
          const isFocused = entry.info.id === activeEntry.info.id;

          return (
            <button
              key={entry.info.id}
              type="button"
              onClick={() => onSelectEnzyme(entry.info.id)}
              className={`rounded-lg border p-3 text-left transition-all ${
                meta.cardCls
              } ${isFocused ? 'ring-2 ring-accent/70' : ''}`}
            >
              <div className="mb-1 flex items-center justify-between gap-2">
                <span className="mono text-sm font-bold text-ink">
                  {entry.info.id}
                </span>
                <span
                  className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${meta.badgeCls}`}
                >
                  {meta.label}
                </span>
              </div>
              <div className="mb-2 text-[10.5px] text-ink-3">
                {en ? entry.info.enShareLabel : entry.info.shareLabel} ·{' '}
                {en ? entry.info.enLocation : entry.info.location}
              </div>

              <div className="space-y-1 text-[11px]">
                {entry.inhibitors.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1">
                    <span className="inline-flex items-center gap-0.5 font-bold text-high">
                      <ArrowDown className="h-3 w-3" />
                      {en ? 'Inhibits:' : 'Frena:'}
                    </span>
                    {entry.inhibitors.map((x) => (
                      <span
                        key={x.drug.id}
                        className="rounded border border-high/25 bg-high-wash/40 px-1.5 py-0.5 font-medium text-ink"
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
                      <ArrowUp className="h-3 w-3" />
                      {en ? 'Induces:' : 'Accelera:'}
                    </span>
                    {entry.inducers.map((x) => (
                      <span
                        key={x.drug.id}
                        className="rounded border border-drop/25 bg-drop-wash/40 px-1.5 py-0.5 font-medium text-ink"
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
                        className="rounded border border-line bg-wash px-1.5 py-0.5 text-ink"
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
                  <span className="text-ink-3">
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

      <section className="rounded-lg border border-line bg-paper p-4">
        <div className="mb-3 flex flex-wrap items-start justify-between gap-2 border-b border-wash pb-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="mono text-base font-bold text-accent">
                {activeEntry.info.id}
              </span>
              <span className="text-sm font-semibold text-ink">
                {en ? activeEntry.info.enName : activeEntry.info.name}
              </span>
            </div>
            <p className="m-0 mt-1 text-xs text-ink-2">
              {en
                ? activeEntry.info.enDescription
                : activeEntry.info.description}
            </p>
          </div>
          {activeEntry.state === 'conflict' && (
            <span className="inline-flex items-center gap-1 rounded bg-high-wash px-2 py-0.5 text-xs font-bold text-high">
              <GitCompare className="h-3.5 w-3.5" />
              {en
                ? 'Inhibitor + Inducer together'
                : 'Inibitore e induttore insieme'}
            </span>
          )}
        </div>

        <div className="mb-4 flex items-start gap-2 rounded-lg bg-wash p-3 text-xs text-ink-2">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
          <span>
            {en
              ? activeEntry.info.enClinicalNote
              : activeEntry.info.clinicalNote}
          </span>
        </div>

        {activeEntry.interactions.length > 0 && (
          <div className="mb-4">
            <h3 className="mb-2 mt-0 text-[11px] font-bold uppercase tracking-wider text-ink-3">
              {en
                ? `Active interactions on ${activeEntry.info.id}`
                : `Interazioni attive su ${activeEntry.info.id} nella tua terapia`}
            </h3>
            <ul className="m-0 list-none space-y-2 p-0">
              {activeEntry.interactions.map((inter) => (
                <li
                  key={inter.id}
                  className="rounded-lg border border-line bg-wash/50 p-3 text-xs"
                >
                  <div className="font-bold text-ink">{inter.headline}</div>
                  <div className="mt-0.5 text-ink-2">
                    {inter.plainExplanation}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}

        {strongReferenceModulators.length > 0 && (
          <div className="no-print">
            <h3 className="mb-1.5 mt-0 text-[11px] font-bold uppercase tracking-wider text-ink-3">
              {en
                ? `Reference strong modulators of ${activeEntry.info.id} in catalog`
                : `Modulatori forti di ${activeEntry.info.id} in archivio`}
            </h3>
            <p className="mb-2 mt-0 text-[11px] text-ink-3">
              {en
                ? 'Click to add one to the current therapy and inspect the resulting shift:'
                : 'Clicca su un farmaco o sostanza qui sotto per aggiungerlo alla terapia:'}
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
                    className={`rounded-md border px-2.5 py-1 text-xs font-semibold transition-colors ${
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
