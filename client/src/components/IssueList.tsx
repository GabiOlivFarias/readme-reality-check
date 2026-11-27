import { AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';
import type { AuditIssue } from '../types/audit';

interface IssueListProps {
  issues: AuditIssue[];
}

export function IssueList({ issues }: IssueListProps) {
  if (issues.length === 0) {
    return (
      <div className="p-5 rounded-xl bg-zinc-900/50 border border-zinc-800 text-sm text-zinc-400">
        Nenhum conflito óbvio detectado na raiz do projeto.
      </div>
    );
  }

  return (
    <div className="grid gap-3">
      {issues.map((item) => (
        <div
          key={item.id}
          className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-800/90 flex items-start gap-3.5"
        >
          {item.severity === 'error' && <XCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />}
          {item.severity === 'warning' && <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />}
          {item.severity === 'ok' && <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />}

          <div className="flex-1 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-medium text-sm text-zinc-100">{item.title}</span>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-zinc-800 text-zinc-400 shrink-0">
                {item.category}
              </span>
            </div>

            <div className="grid sm:grid-cols-2 gap-2 pt-1 text-xs">
              <div className="p-2.5 rounded-lg bg-zinc-950/80 border border-zinc-800/70 text-zinc-400">
                <span className="text-zinc-500 block mb-0.5">README diz:</span>
                {item.readmeSays}
              </div>
              <div className="p-2.5 rounded-lg bg-zinc-950/80 border border-zinc-800/70 text-zinc-200">
                <span className="text-zinc-500 block mb-0.5">Realidade do código:</span>
                {item.repoReality}
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
