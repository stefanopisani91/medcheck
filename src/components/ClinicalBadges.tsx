import { ExternalLink } from 'lucide-react';
import type {
  ClinicalRelevance,
  EvidenceTier,
  Lang,
  SourceRef,
} from '../types';

export function relevanceMeta(
  rel: ClinicalRelevance,
  lang: Lang,
): { label: string; textCls: string; borderCls: string; solid?: boolean } {
  const en = lang === 'en';
  switch (rel) {
    case 'contraindicated':
      return {
        label: en ? 'Contraindicated (Label)' : 'Controindicata (RCP)',
        textCls: 'rounded bg-high px-1.5 py-0.5 text-white',
        borderCls: 'border-l-high',
        solid: true,
      };
    case 'major':
      return {
        label: en ? 'Major · Manage' : 'Maggiore · Gestire',
        textCls: 'text-high',
        borderCls: 'border-l-high',
      };
    case 'moderate':
      return {
        label: en ? 'Moderate · Monitor' : 'Moderata · Monitorare',
        textCls: 'text-mod',
        borderCls: 'border-l-mod',
      };
    default:
      return {
        label: en ? 'Minor · Info' : 'Minore · Informativa',
        textCls: 'text-ink-2',
        borderCls: 'border-l-ink-3',
      };
  }
}

export function RelevanceBadge({
  relevance,
  lang,
}: {
  relevance: ClinicalRelevance;
  lang: Lang;
}) {
  const meta = relevanceMeta(relevance, lang);
  return (
    <span className={`inline-flex items-center text-[11px] font-bold ${meta.textCls}`}>
      {meta.label}
    </span>
  );
}

export function EvidenceTierBadge({
  tier,
  lang,
}: {
  tier: EvidenceTier;
  lang: Lang;
}) {
  const en = lang === 'en';
  if (tier === 'cpic-guideline') {
    return (
      <span className="rounded bg-accent-wash px-1.5 py-0.5 text-[10px] font-bold text-accent">
        {en ? 'CPIC® Guideline' : 'Linea guida CPIC®'}
      </span>
    );
  }
  if (tier === 'fda-pgx') {
    return (
      <span className="rounded bg-drop-wash px-1.5 py-0.5 text-[10px] font-bold text-drop">
        {en ? 'FDA PGx Table' : 'Tabella FDA PGx'}
      </span>
    );
  }
  return (
    <span className="rounded bg-wash border border-line px-1.5 py-0.5 text-[10px] font-semibold text-ink-2">
      {en
        ? 'Expected PK mechanism'
        : 'Meccanismo PK atteso'}
    </span>
  );
}

export function SourcePills({
  refs,
  lang,
}: {
  refs: SourceRef[];
  lang: Lang;
}) {
  const en = lang === 'en';
  if (refs.length === 0) return null;
  return (
    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px]">
      <span className="text-ink-3 font-medium">
        {en ? 'Sources:' : 'Fonti:'}
      </span>
      {refs.map((ref) => (
        <a
          key={`${ref.label}-${ref.year ?? ''}`}
          href={ref.url}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-0.5 font-medium text-accent hover:underline"
        >
          <span>
            {ref.label}
            {ref.year ? ` (${ref.year})` : ''}
          </span>
          <ExternalLink className="h-2.5 w-2.5 shrink-0 no-print" />
        </a>
      ))}
    </div>
  );
}
