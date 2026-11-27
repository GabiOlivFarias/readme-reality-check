import { useState } from 'react';
import { Bot, Check, Copy, Sparkles, AlertCircle } from 'lucide-react';
import type { AiAuditResult } from '../types/audit';

interface AiAuditPanelProps {
  aiResult: AiAuditResult | null;
  aiLoading: boolean;
  aiError: string | null;
  onTriggerAi: () => void;
}

export function AiAuditPanel({ aiResult, aiLoading, aiError, onTriggerAi }: AiAuditPanelProps) {
  const [copied, setCopied] = useState(false);

  function handleCopyReadme() {
    if (!aiResult) return;
    navigator.clipboard.writeText(aiResult.rewrittenReadme);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="space-y-4">
      {!aiResult && (
        <div className="p-5 rounded-2xl bg-zinc-900/70 border border-zinc-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm font-medium text-zinc-100">
              <Bot className="w-4 h-4 text-emerald-400" />
              Análise Semântica com IA (Gemini)
            </div>
            <p className="text-xs text-zinc-400">
              Detecta textos genéricos, dependências/versões divergentes e reescreve o README.md completo.
            </p>
          </div>
          <button
            type="button"
            onClick={onTriggerAi}
            disabled={aiLoading}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50 shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5" />
            {aiLoading ? 'Analisando projeto com IA...' : 'Analisar e Reescrever README'}
          </button>
        </div>
      )}

      {aiError && (
        <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {aiError}
        </div>
      )}

      {aiResult && (
        <div className="space-y-4">
          <div className="p-5 rounded-2xl bg-zinc-900/80 border border-emerald-500/30 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400">
                <Bot className="w-4 h-4" />
                Diagnóstico da IA
              </div>
              {aiResult.isGeneric && (
                <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30">
                  README genérico / vago
                </span>
              )}
            </div>

            <p className="text-sm text-zinc-200 leading-relaxed">{aiResult.aiSummary}</p>

            {aiResult.semanticIssues.length > 0 && (
              <div className="grid gap-2 pt-2">
                {aiResult.semanticIssues.map((item, idx) => (
                  <div key={idx} className="p-3 rounded-xl bg-zinc-950/80 border border-zinc-800/80 space-y-1">
                    <span className="text-xs font-medium text-zinc-100 block">{item.title}</span>
                    <span className="text-xs text-zinc-400 block">{item.explanation}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl bg-zinc-900/80 border border-zinc-800 overflow-hidden">
            <div className="px-4 py-3 border-b border-zinc-800 flex items-center justify-between bg-zinc-950/60">
              <div className="flex items-center gap-2 text-xs font-medium text-emerald-400">
                <Sparkles className="w-3.5 h-3.5" />
                README.md completo reescrito pela IA
              </div>
              <button
                type="button"
                onClick={handleCopyReadme}
                className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 transition-colors cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copiado!' : 'Copiar README completo'}
              </button>
            </div>
            <pre className="p-4 text-xs font-mono text-zinc-300 overflow-x-auto leading-relaxed whitespace-pre-wrap">
              {aiResult.rewrittenReadme}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}
