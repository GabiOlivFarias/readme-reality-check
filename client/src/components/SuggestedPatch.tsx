import { useState } from 'react';
import { Check, Copy, Sparkles } from 'lucide-react';

interface SuggestedPatchProps {
  patch: string;
}

export function SuggestedPatch({ patch }: SuggestedPatchProps) {
  const [copied, setCopied] = useState(false);

  function handleCopy() {
    navigator.clipboard.writeText(patch);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="rounded-2xl bg-zinc-900/80 border border-zinc-800 overflow-hidden">
      <div className="px-4 py-3 border-b border-zinc-800 flex items-center justify-between bg-zinc-950/60">
        <div className="flex items-center gap-2 text-xs font-medium text-emerald-400">
          <Sparkles className="w-3.5 h-3.5" />
          Trecho sugerido para o seu README.md
        </div>
        <button
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 transition-colors cursor-pointer"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? 'Copiado!' : 'Copiar Markdown'}
        </button>
      </div>
      <pre className="p-4 text-xs font-mono text-zinc-300 overflow-x-auto leading-relaxed">
        {patch}
      </pre>
    </div>
  );
}
