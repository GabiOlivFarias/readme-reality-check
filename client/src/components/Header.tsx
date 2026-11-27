import { FileCode2, GitBranch } from 'lucide-react';

export function Header() {
  return (
    <header className="border-b border-zinc-800/80 bg-zinc-950/70 backdrop-blur-md sticky top-0 z-10">
      <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center">
            <FileCode2 className="w-4 h-4 text-emerald-400" />
          </div>
          <span className="font-semibold tracking-tight text-zinc-100">
            README <span className="text-emerald-400">Reality Check</span>
          </span>
          <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-zinc-900 text-zinc-400 border border-zinc-800">
            v0.1
          </span>
        </div>

        <a
          href="https://github.com/GabiOlivFarias/readme-reality-check?tab=readme-ov-file"
          target="_blank"
          rel="noreferrer"
          className="text-xs text-zinc-400 hover:text-emerald-400 flex items-center gap-1.5 transition-colors"
        >
          <GitBranch className="w-3.5 h-3.5" />
          Contribuir no GitHub
        </a>
      </div>
    </header>
  );
}
