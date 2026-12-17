import { useMemo, useState } from 'react';
import { Plus, Search, Trash2, X } from 'lucide-react';
import { DRUGS } from '../data/drugs';
import { categoryLabel } from '../data/enzymes';
import { doseLabel, drugDisplayName } from '../domain/analyzer';
import type { DoseTier, Drug, DrugCategory, Lang } from '../types';

interface Props {
  selectedIds: string[];
  doses: Record<string, DoseTier>;
  lang: Lang;
  onToggleDrug: (id: string) => void;
  onChangeDose: (id: string, tier: DoseTier) => void;
  onClear: () => void;
}

const CATEGORY_IDS: Array<'all' | DrugCategory> = [
  'all',
  'antidepressivi',
  'benzodiazepine',
  'psichiatria',
  'neurologia',
  'cuore',
  'stomaco',
  'antibiotici',
  'endocrino',
  'pneumo',
  'dolore',
  'immuno',
  'quotidiano',
];

const DOSE_TIERS: DoseTier[] = ['low', 'standard', 'high'];

export function TherapyPicker({
  selectedIds,
  doses,
  lang,
  onToggleDrug,
  onChangeDose,
  onClear,
}: Props) {
  const en = lang === 'en';
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'all' | DrugCategory>('all');
  const [showCatalog, setShowCatalog] = useState(false);

  const selectedDrugs = useMemo(
    () =>
      selectedIds
        .map((id) => DRUGS.find((d) => d.id === id))
        .filter((d): d is Drug => Boolean(d)),
    [selectedIds],
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: DRUGS.length };
    for (const d of DRUGS) {
      counts[d.category] = (counts[d.category] ?? 0) + 1;
    }
    return counts;
  }, []);

  const filteredDrugs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return DRUGS.filter((d) => {
      if (category !== 'all' && d.category !== category) return false;
      if (!q) return true;
      const inName = d.name.toLowerCase().includes(q);
      const inEnName = d.enName?.toLowerCase().includes(q) ?? false;
      const inBrands = d.brands.some((b) => b.toLowerCase().includes(q));
      const inEnzymes = d.roles.some((r) =>
        r.enzyme.toLowerCase().includes(q),
      );
      const inCategory = categoryLabel(d.category, lang)
        .toLowerCase()
        .includes(q);
      return inName || inEnName || inBrands || inEnzymes || inCategory;
    });
  }, [query, category, lang]);

  const showDropdown = query.trim().length > 0 || showCatalog;

  return (
    <section className="print-break-avoid rounded-2xl border border-line bg-paper p-4 sm:p-5 print:p-3 print:shadow-none shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3 print:mb-2">
        <div>
          <h2 className="text-base print:text-xs print:uppercase print:tracking-wider font-bold text-ink">
            <span className="print:hidden">
              {en
                ? 'Enter medications & lifestyle factors to analyze'
                : 'Inserisci farmaci e abitudini della terapia da analizzare'}
            </span>
            <span className="hidden print:inline">
              {en ? 'Analyzed therapy & dose tiers' : 'Terapia analizzata e fasce di dosaggio'}
            </span>
          </h2>
          <p className="no-print text-xs text-ink-2">
            {en
              ? 'Search by active ingredient, brand name, specialty, or enzyme (e.g. CYP2D6), then set dose tier (Low / Standard / High).'
              : 'Cerca per principio attivo, nome commerciale, specialità o citocromo, poi imposta la fascia di dosaggio (Basso / Medio / Alto).'}
          </p>
        </div>
        {selectedDrugs.length > 0 && (
          <button
            type="button"
            onClick={onClear}
            className="no-print inline-flex items-center gap-1.5 rounded-lg border border-line px-2.5 py-1.5 text-xs font-medium text-ink-2 hover:bg-wash hover:text-ink transition-colors"
          >
            <Trash2 className="h-3.5 w-3.5" />
            {en ? 'Clear therapy' : 'Svuota terapia'}
          </button>
        )}
      </div>

      {selectedDrugs.length > 0 && (
        <div className="mb-3.5 print:mb-0 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 print:flex print:flex-wrap print:gap-1.5">
          {selectedDrugs.map((drug) => {
            const currentDose = doses[drug.id] ?? 'standard';
            const hint = drug.doseHints?.[currentDose];

            return (
              <div
                key={drug.id}
                className="print-break-avoid rounded-xl border border-accent/25 bg-accent-wash/45 p-2.5 print:px-2.5 print:py-1.5 print:rounded-lg"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-ink truncate">
                      {drugDisplayName(drug, lang)}
                      <span className="hidden print:inline mono font-semibold text-accent ml-1.5">
                        [{doseLabel(currentDose, lang)}
                        {hint ? ` · ${hint}` : ''}]
                      </span>
                    </div>
                    {drug.brands[0] && (
                      <div className="no-print text-[11px] text-ink-3 truncate">
                        {drug.brands[0]}
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    aria-label={
                      en ? `Remove ${drug.name}` : `Rimuovi ${drug.name}`
                    }
                    onClick={() => onToggleDrug(drug.id)}
                    className="no-print rounded-full p-1 text-ink-3 hover:bg-accent/15 hover:text-ink transition-colors"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="no-print mt-2 flex items-center justify-between gap-1.5">
                  <span className="text-[10px] font-semibold uppercase tracking-wide text-ink-3">
                    {en ? 'Dose' : 'Dosaggio'}
                  </span>
                  <div className="inline-flex rounded-lg border border-line bg-paper p-0.5">
                    {DOSE_TIERS.map((tier) => (
                      <button
                        key={tier}
                        type="button"
                        onClick={() => onChangeDose(drug.id, tier)}
                        className={`rounded-md px-2 py-0.5 text-[10px] font-bold transition-colors ${
                          currentDose === tier
                            ? 'bg-accent text-white'
                            : 'text-ink-2 hover:text-ink'
                        }`}
                      >
                        {doseLabel(tier, lang)}
                      </button>
                    ))}
                  </div>
                </div>

                {hint && (
                  <div className="no-print mt-1 mono text-[10px] text-accent font-medium">
                    {en ? 'Range: ' : 'Fascia: '}
                    {hint}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <div className="no-print flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-3" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              en
                ? 'Type active ingredient, brand, lifestyle factor, or CYP enzyme (e.g. Escitalopram, Warfarin, Grapefruit)...'
                : 'Digita un principio attivo, nome commerciale, abitudine o citocromo (es. Escitalopram, Warfarin, Pompelmo)...'
            }
            className="w-full rounded-xl border border-line bg-wash/60 py-2.5 pl-9 pr-9 text-sm text-ink placeholder:text-ink-3 focus:border-accent focus:bg-paper focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label={en ? 'Clear search' : 'Cancella ricerca'}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-ink-3 hover:text-ink"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={() => setShowCatalog((v) => !v)}
          className="rounded-xl border border-line bg-paper px-3.5 py-2.5 text-xs font-semibold text-ink hover:bg-wash transition-colors whitespace-nowrap"
        >
          {showCatalog
            ? en
              ? 'Close catalog'
              : 'Chiudi archivio'
            : en
              ? `Browse by specialty (${DRUGS.length})`
              : `Sfoglia per specialità (${DRUGS.length})`}
        </button>
      </div>

      {showDropdown && (
        <div className="no-print mt-3.5 rounded-xl border border-line bg-wash/50 p-3">
          <div className="flex flex-wrap gap-1.5 mb-2.5">
            {CATEGORY_IDS.map((catId) => (
              <button
                key={catId}
                type="button"
                onClick={() => setCategory(catId)}
                className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                  category === catId
                    ? 'bg-accent text-white'
                    : 'bg-paper text-ink-2 border border-line hover:text-ink'
                }`}
              >
                {catId === 'all'
                  ? en
                    ? 'All specialties'
                    : 'Tutte le specialità'
                  : categoryLabel(catId, lang)}{' '}
                ({categoryCounts[catId] ?? 0})
              </button>
            ))}
          </div>

          {filteredDrugs.length === 0 ? (
            <p className="py-4 text-center text-xs text-ink-3">
              {en
                ? `No match for "${query}". Try an active ingredient or switch to "All specialties".`
                : `Nessun farmaco trovato per «${query}». Prova con il principio attivo o seleziona «Tutte le specialità».`}
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-80 overflow-y-auto pr-1">
              {filteredDrugs.map((drug) => {
                const isSelected = selectedIds.includes(drug.id);
                return (
                  <button
                    key={drug.id}
                    type="button"
                    onClick={() => onToggleDrug(drug.id)}
                    className={`flex items-start justify-between gap-2 rounded-xl border p-2.5 text-left transition-colors ${
                      isSelected
                        ? 'border-accent bg-accent-wash/80'
                        : 'border-line bg-paper hover:border-accent/40'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-ink truncate">
                        {drugDisplayName(drug, lang)}
                      </div>
                      {drug.brands.length > 0 && (
                        <div className="text-[11px] text-ink-3 truncate">
                          {drug.brands.join(', ')}
                        </div>
                      )}
                      <div className="mt-1 flex flex-wrap gap-1">
                        {drug.roles.length === 0 ? (
                          <span className="mono rounded bg-wash px-1.5 py-0.5 text-[10px] font-medium text-ink-3">
                            {en ? 'Non-CYP' : 'Non CYP'}
                          </span>
                        ) : (
                          Array.from(new Set(drug.roles.map((r) => r.enzyme)))
                            .slice(0, 4)
                            .map((enz) => (
                              <span
                                key={enz}
                                className="mono rounded bg-wash px-1.5 py-0.5 text-[10px] font-medium text-ink-2"
                              >
                                {enz}
                              </span>
                            ))
                        )}
                        {drug.narrowTherapeuticIndex && (
                          <span className="rounded bg-high-wash px-1.5 py-0.5 text-[10px] font-bold text-high">
                            {en ? 'Narrow TI' : 'Margine stretto'}
                          </span>
                        )}
                      </div>
                    </div>
                    <span
                      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                        isSelected
                          ? 'border-accent bg-accent text-white'
                          : 'border-line text-ink-2'
                      }`}
                    >
                      {isSelected ? (
                        <X className="h-3.5 w-3.5" />
                      ) : (
                        <Plus className="h-3.5 w-3.5" />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
