import type { Lang } from '../types';

export type SeverityFilter = 'all' | 'high' | 'moderate';

interface Props {
  value: SeverityFilter;
  onChange: (next: SeverityFilter) => void;
  totalCount: number;
  highCount: number;
  moderateCount: number;
  lang: Lang;
  patientTone?: boolean;
}

export function SeverityFilterBar({
  value,
  onChange,
  totalCount,
  highCount,
  moderateCount,
  lang,
  patientTone = false,
}: Props) {
  const en = lang === 'en';
  if (totalCount < 2) return null;

  const options: Array<{ id: SeverityFilter; label: string; count: number }> = [
    {
      id: 'all',
      label: en ? 'All' : 'Tutte',
      count: totalCount,
    },
    {
      id: 'high',
      label: patientTone
        ? en
          ? 'Avoid & high'
          : 'Da evitare e alte'
        : en
          ? 'Contraindicated & high'
          : 'Alte e controindicate',
      count: highCount,
    },
    {
      id: 'moderate',
      label: patientTone
        ? en
          ? 'To review'
          : 'Da valutare'
        : en
          ? 'Moderate'
          : 'Moderate',
      count: moderateCount,
    },
  ];

  return (
    <div
      className="no-print flex flex-wrap items-center gap-1.5"
      role="group"
      aria-label={en ? 'Filter by severity' : 'Filtra per gravità'}
    >
      {options.map((opt) => {
        const active = value === opt.id;
        const disabled = opt.id !== 'all' && opt.count === 0;
        return (
          <button
            key={opt.id}
            type="button"
            disabled={disabled}
            onClick={() => onChange(opt.id)}
            className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
              active
                ? opt.id === 'high'
                  ? 'border-high bg-high-wash text-high'
                  : opt.id === 'moderate'
                    ? 'border-mod bg-mod-wash text-mod'
                    : 'border-accent bg-accent-wash text-accent'
                : disabled
                  ? 'border-line bg-wash/50 text-ink-3/50 cursor-not-allowed'
                  : 'border-line bg-paper text-ink-2 hover:bg-wash hover:text-ink'
            }`}
          >
            <span>{opt.label}</span>
            <span className="mono text-[10px] opacity-80">({opt.count})</span>
          </button>
        );
      })}
    </div>
  );
}
