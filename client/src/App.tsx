import { useState } from 'react';
import type { AuditReport } from './types/audit';
import { parseGitHubUrl, fetchRepoContext } from './services/githubApi';
import { runAllChecks } from './checks';
import { Header } from './components/Header';
import { RepoSearchForm } from './components/RepoSearchForm';
import { ScoreCard } from './components/ScoreCard';
import { IssueList } from './components/IssueList';
import { SuggestedPatch } from './components/SuggestedPatch';

export function App() {
  const [repoInput, setRepoInput] = useState('vitejs/vite');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<AuditReport | null>(null);

  async function handleAudit(targetRepo = repoInput) {
    setError(null);
    setReport(null);

    const parsed = parseGitHubUrl(targetRepo);
    if (!parsed) {
      setError('Cole uma URL válida do GitHub (ex: https://github.com/usuario/projeto ou usuario/projeto).');
      return;
    }

    setLoading(true);
    try {
      const context = await fetchRepoContext(parsed.owner, parsed.repo);
      setReport(runAllChecks(context));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro inesperado ao analisar repositório.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 selection:bg-emerald-500/30">
      <Header />

      <main className="max-w-4xl mx-auto px-6 pt-14 pb-24">
        <RepoSearchForm
          value={repoInput}
          onChange={setRepoInput}
          onSubmit={() => handleAudit()}
          onSelectExample={(repo) => {
            setRepoInput(repo);
            handleAudit(repo);
          }}
          loading={loading}
          error={error}
        />

        {report && (
          <div className="space-y-6">
            <ScoreCard report={report} />
            <IssueList issues={report.issues} />
            <SuggestedPatch patch={report.suggestedPatch} />
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
