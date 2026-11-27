import { ExternalLink } from 'lucide-react';
import type { AuditReport } from '../types/audit';

interface ScoreCardProps {
  report: AuditReport;
}

export function ScoreCard({ report }: ScoreCardProps) {
  const statusTitle =
    report.score >= 85
      ? 'Documentação alinhada com a realidade'
      : report.score >= 60
      ? 'Algumas armadilhas encontradas no setup'
      : 'Alerta: README desatualizado pode travar novos devs';

  const scoreColor =
    report.score >= 85
      ? 'text-emerald-400'
      : report.score >= 60
      ? 'text-amber-400'
      : 'text-rose-400';

  return (
    <div className="p-6 rounded-2xl bg-zinc-900/80 border border-zinc-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
      <div>
        <div className="flex items-center gap-2 text-xs text-zinc-400 mb-1">
          <span>Repositório analisado</span>
          <a
            href={`https://github.com/${report.repoFullName}`}
            target="_blank"
            rel="noreferrer"
            className="text-emerald-400 hover:underline inline-flex items-center gap-1 font-mono"
          >
            {report.repoFullName} <ExternalLink className="w-3 h-3" />
          </a>
        </div>
        <h2 className="text-lg sm:text-xl font-semibold text-zinc-100">{statusTitle}</h2>
      </div>

      <div className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800">
        <span className="text-xs uppercase tracking-wider text-zinc-500">Reality Score</span>
        <span className={`text-2xl font-bold font-mono ${scoreColor}`}>{report.score}%</span>
      </div>
    </div>
  );
}
