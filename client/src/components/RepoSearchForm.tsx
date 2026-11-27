import type { FormEvent } from 'react';
import { Search, Terminal, X, XCircle } from 'lucide-react';

interface RepoSearchFormProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  onSelectExample: (repo: string) => void;
  loading: boolean;
  error: string | null;
}

const QUICK_EXAMPLES = ['vitejs/vite', 'shadcn-ui/ui', 'facebook/react'];

export function RepoSearchForm({
  value,
  onChange,
  onSubmit,
  onSelectExample,
  loading,
  error,
}: RepoSearchFormProps) {
  function handleFormSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    onSubmit();
  }

  return (
    <section className="mb-12">
      <div className="text-center space-y-4 mb-9">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-mono">
          <Terminal className="w-3.5 h-3.5" />
          docs-audit --strict
        </div>
        <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-zinc-100">
          Seu README condiz com o código real?
        </h1>
        <p className="text-zinc-400 max-w-xl mx-auto text-sm sm:text-base leading-relaxed">
          Cruze instruções de setup com <code className="text-zinc-200">package.json</code>, lockfiles e{' '}
          <code className="text-zinc-200">.env.example</code> em segundos — sem login e sem cadastro.
        </p>
      </div>

      <form onSubmit={handleFormSubmit} className="max-w-2xl mx-auto">
        <div className="flex flex-col sm:flex-row gap-2 p-2 rounded-2xl bg-zinc-900 border border-zinc-800 focus-within:border-emerald-500/50 transition-colors shadow-xl">
          <div className="flex items-center gap-2.5 px-3 flex-1">
            <Search className="w-4 h-4 text-zinc-500 shrink-0" />
            <input
              type="text"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder="https://github.com/usuario/repositorio ou usuario/repo"
              className="w-full bg-transparent text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none py-2 font-mono"
            />
            {value && (
              <button
                type="button"
                onClick={() => onChange('')}
                aria-label="Limpar campo"
                className="p-1 rounded-md text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800 transition-colors cursor-pointer shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-sm font-semibold text-zinc-950 transition-colors cursor-pointer shrink-0"
          >
            {loading ? 'Auditando...' : 'Auditar README'}
          </button>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-xs text-zinc-500">
          <span>Testar agora:</span>
          {QUICK_EXAMPLES.map((repo) => (
            <button
              key={repo}
              type="button"
              onClick={() => onSelectExample(repo)}
              className="px-2.5 py-1 rounded-md bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 font-mono transition-colors cursor-pointer"
            >
              {repo}
            </button>
          ))}
        </div>

        {error && (
          <div className="mt-4 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm flex items-center gap-2.5">
            <XCircle className="w-4 h-4 shrink-0" />
            {error}
          </div>
        )}
      </form>
    </section>
  );
}
