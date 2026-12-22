import {
  AlertTriangle,
  ExternalLink,
  Info,
  ShieldAlert,
} from 'lucide-react';
import type {
  ClinicalRelevance,
  EvidenceTier,
  Lang,
  SourceRef,
} from '../types';

export function relevanceMeta(
  rel: ClinicalRelevance,
  lang: Lang,
): { label: string; cls: string; icon: 'high' | 'mod' | 'low' } {
  const en = lang === 'en';
  switch (rel) {
    case 'contraindicated':
      return {
        label: en ? 'Contraindicated (Label)' : 'Controindicata (RCP)',
        cls: 'bg-high text-white border-high',
        icon: 'high',
      };
    case 'major':
      return {
        label: en ? 'Major · Manage' : 'Maggiore · Gestire',
        cls: 'bg-high-wash text-high border-high/30',
        icon: 'high',
      };
    case 'moderate':
      return {
        label: en ? 'Moderate · Monitor' : 'Moderata · Monitorare',
        cls: 'bg-mod-wash text-mod border-mod/30',
        icon: 'mod',
      };
    default:
      return {
        label: en ? 'Minor · Info' : 'Minore · Informativa',
        cls: 'bg-wash text-ink-2 border-line',
        icon: 'low',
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
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${meta.cls}`}
    >
      {meta.icon === 'high' ? (
        <ShieldAlert className="h-3 w-3" />
      ) : meta.icon === 'mod' ? (
        <AlertTriangle className="h-3 w-3" />
      ) : (
        <Info className="h-3 w-3" />
      )}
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
      <span className="rounded-full bg-accent-wash border border-accent/25 px-2 py-0.5 text-[10px] font-bold text-accent">
        {en ? 'CPIC® Guideline' : 'Linea guida CPIC®'}
      </span>
    );
  }
  if (tier === 'fda-pgx') {
    return (
      <span className="rounded-full bg-drop-wash border border-drop/25 px-2 py-0.5 text-[10px] font-bold text-drop">
        {en ? 'FDA PGx Table' : 'Tabella FDA PGx'}
      </span>
    );
  }
  return (
    <span className="rounded-full bg-wash border border-line px-2 py-0.5 text-[10px] font-semibold text-ink-2">
      {en
        ? 'Expected PK mechanism (no CPIC guideline)'
        : 'Meccanismo PK atteso (no linea guida CPIC)'}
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
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="text-[11px] text-ink-3 font-medium">
        {en ? 'Sources:' : 'Fonti:'}
      </span>
      {refs.map((ref) => (
        <a
          key={`${ref.label}-${ref.year ?? ''}`}
          href={ref.url}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 rounded-md border border-line bg-wash/70 px-1.5 py-0.5 text-[11px] font-medium text-accent hover:bg-accent-wash hover:border-accent/35 transition-colors"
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
