import { useMemo, useState } from 'react';
import { Check, Link2, Plus, Search, X } from 'lucide-react';
import { DRUGS } from '../data/drugs';
import { categoryLabel } from '../data/enzymes';
import { doseLabel, drugDisplayName } from '../domain/analyzer';
import { searchDrugs } from '../domain/search';
import type { DoseTier, Drug, DrugCategory, Lang, ViewMode } from '../types';

interface Props {
  selectedIds: string[];
  doses: Record<string, DoseTier>;
  lang: Lang;
  viewMode?: ViewMode;
  linkCopied?: boolean;
  onToggleDrug: (id: string) => void;
  onChangeDose: (id: string, tier: DoseTier) => void;
  onCopyShareLink?: () => void;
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
  'ormoni_peptidi',
  'pneumo',
  'dolore',
  'immuno',
  'sostanze_nootropi',
  'quotidiano',
];

const DOSE_TIERS: DoseTier[] = ['low', 'standard', 'high'];

function doseShort(tier: DoseTier, lang: Lang): string {
  if (lang === 'en') {
    return tier === 'low' ? 'L' : tier === 'high' ? 'H' : 'M';
  }
  return tier === 'low' ? 'B' : tier === 'high' ? 'A' : 'M';
}

export function TherapyPicker({
  selectedIds,
  doses,
  lang,
  viewMode = 'pro',
  linkCopied = false,
  onToggleDrug,
  onChangeDose,
  onCopyShareLink,
  onClear,
}: Props) {
  const en = lang === 'en';
  const isPatient = viewMode === 'patient';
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

  const filteredDrugs = useMemo(
    () => searchDrugs(DRUGS, query, category, lang),
    [query, category, lang],
  );

  const showDropdown = query.trim().length > 0 || showCatalog;

  return (
    <section className="print-break-avoid rounded-[10px] border border-line bg-paper p-3.5 sm:p-4 print:p-3">
      {/* Intestazione visibile solo in stampa A4 */}
      <h2 className="hidden print:block mb-2 text-xs font-bold uppercase tracking-wider text-ink">
        {en
          ? 'Analyzed therapy & dose tiers'
          : 'Terapia analizzata e fasce di dosaggio'}
      </h2>

      {/* Riga ricerca + sfoglia specialità + svuota */}
      <div className="no-print flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-3" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              isPatient
                ? en
                  ? 'Search any medication, supplement, habit, or substance you take (e.g. Ibuprofen, 5-HTP, Coffee)...'
                  : 'Cerca un farmaco, integratore, abitudine o sostanza che prendi (es. Tachipirina, Ashwagandha, Caffè)...'
                : en
                  ? 'Search active ingredient, brand, supplement, substance, or CYP enzyme (e.g. Escitalopram, Warfarin, Grapefruit)...'
                  : 'Cerca principio attivo, marca, integratore, sostanza o citocromo (es. Escitalopram, Warfarin, Pompelmo)...'
            }
            className="h-10 w-full rounded-lg border border-line bg-wash pl-9 pr-9 text-sm text-ink placeholder:text-ink-3 focus:border-accent focus:bg-paper focus:outline-none"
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

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowCatalog((v) => !v)}
            className="h-10 flex-1 sm:flex-none rounded-lg border border-line bg-paper px-3.5 text-xs font-semibold text-ink hover:bg-wash transition-colors whitespace-nowrap"
          >
            {showCatalog ? (
              en ? (
                'Close catalog'
              ) : (
                'Chiudi archivio'
              )
            ) : (
              <>
                {isPatient
                  ? en
                    ? 'Browse categories'
                    : 'Sfoglia per categoria'
                  : en
                    ? 'Browse by specialty'
                    : 'Sfoglia per specialità'}{' '}
                <span className="mono text-ink-3">({DRUGS.length})</span>
              </>
            )}
          </button>

          {selectedDrugs.length > 0 && onCopyShareLink && (
            <button
              type="button"
              onClick={onCopyShareLink}
              title={
                en
                  ? 'Copies a link containing only your selected list (stays in your browser, never sent to a server)'
                  : 'Copia un link con la sola lista selezionata (resta nel browser, non invia dati a nessun server)'
              }
              className={`inline-flex h-10 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors whitespace-nowrap ${
                linkCopied
                  ? 'border-accent bg-accent-wash text-accent'
                  : 'border-line bg-paper text-ink hover:bg-wash'
              }`}
            >
              {linkCopied ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  {en ? 'Link copied' : 'Link copiato'}
                </>
              ) : (
                <>
                  <Link2 className="h-3.5 w-3.5 text-accent" />
                  {en ? 'Copy link' : 'Copia link'}
                </>
              )}
            </button>
          )}

          {selectedDrugs.length > 0 && (
            <button
              type="button"
              onClick={onClear}
              className="h-10 rounded-lg px-2.5 text-xs font-semibold text-ink-3 hover:bg-wash hover:text-ink transition-colors whitespace-nowrap"
            >
              {en ? 'Clear' : 'Svuota'}
            </button>
          )}
        </div>
      </div>

      {/* Farmaci selezionati: fascia orizzontale compatta */}
      {selectedDrugs.length > 0 && (
        <div className="mt-3 print:mt-0 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 print:flex print:flex-wrap print:gap-1.5">
          {selectedDrugs.map((drug) => {
            const currentDose = doses[drug.id] ?? 'standard';
            const hint = drug.doseHints?.[currentDose];
            const subParts = [drug.brands[0], hint].filter(Boolean).join(' · ');

            return (
              <div
                key={drug.id}
                className="print-break-avoid flex items-center justify-between gap-2 rounded-lg border border-line bg-wash px-3 py-2 print:bg-paper print:px-2.5 print:py-1"
              >
                <div className="min-w-0">
                  <div className="text-[13px] font-bold text-ink truncate">
                    {drugDisplayName(drug, lang)}
                    <span className="hidden print:inline mono font-semibold text-accent ml-1.5">
                      [{doseLabel(currentDose, lang)}
                      {hint ? ` · ${hint}` : ''}]
                    </span>
                  </div>
                  {subParts && (
                    <div
                      title={subParts}
                      className="no-print mono text-[10.5px] text-ink-3 truncate"
                    >
                      {subParts}
                    </div>
                  )}
                </div>

                <div className="no-print flex items-center gap-1.5 shrink-0">
                  <div
                    className="inline-flex rounded-md border border-line bg-paper p-0.5"
                    role="group"
                    aria-label={
                      en
                        ? `Dose tier for ${drugDisplayName(drug, lang)}`
                        : `Fascia dosaggio per ${drugDisplayName(drug, lang)}`
                    }
                  >
                    {DOSE_TIERS.map((tier) => {
                      const full = doseLabel(tier, lang);
                      return (
                        <button
                          key={tier}
                          type="button"
                          title={
                            en ? `Dose: ${full}` : `Dosaggio: ${full}`
                          }
                          aria-label={`${full} (${drugDisplayName(drug, lang)})`}
                          onClick={() => onChangeDose(drug.id, tier)}
                          className={`rounded px-1.5 py-0.5 text-[10px] font-bold transition-colors ${
                            currentDose === tier
                              ? 'bg-accent text-white'
                              : 'text-ink-2 hover:text-ink'
                          }`}
                        >
                          {doseShort(tier, lang)}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    aria-label={
                      en ? `Remove ${drug.name}` : `Rimuovi ${drug.name}`
                    }
                    onClick={() => onToggleDrug(drug.id)}
                    className="rounded p-1 text-ink-3 hover:bg-paper hover:text-ink transition-colors"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Risultati ricerca / archivio specialità */}
      {showDropdown && (
        <div className="no-print mt-3 rounded-lg border border-line bg-wash/60 p-3">
          <div className="mb-2.5 flex flex-wrap gap-1.5">
            {CATEGORY_IDS.map((catId) => (
              <button
                key={catId}
                type="button"
                onClick={() => setCategory(catId)}
                className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                  category === catId
                    ? 'bg-accent text-white'
                    : 'border border-line bg-paper text-ink-2 hover:text-ink'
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
            <div className="grid max-h-80 grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-3">
              {filteredDrugs.map((drug) => {
                const isSelected = selectedIds.includes(drug.id);
                return (
                  <button
                    key={drug.id}
                    type="button"
                    onClick={() => onToggleDrug(drug.id)}
                    className={`flex items-start justify-between gap-2 rounded-lg border p-2.5 text-left transition-colors ${
                      isSelected
                        ? 'border-accent bg-accent-wash/70'
                        : 'border-line bg-paper hover:border-accent/40'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="truncate text-xs font-bold text-ink">
                        {drugDisplayName(drug, lang)}
                      </div>
                      {drug.brands.length > 0 && (
                        <div className="truncate text-[11px] text-ink-3">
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
                      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border ${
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
