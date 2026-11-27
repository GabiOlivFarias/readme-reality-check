import { useState } from 'react';
import type { AiAuditResult, AuditReport, RepoContext } from './types/audit';
import { parseGitHubUrl, fetchRepoContext } from './services/githubApi';
import { runAllChecks } from './checks';
import { Header } from './components/Header';
import { RepoSearchForm } from './components/RepoSearchForm';
import { ScoreCard } from './components/ScoreCard';
import { IssueList } from './components/IssueList';
import { SuggestedPatch } from './components/SuggestedPatch';
import { AiAuditPanel } from './components/AiAuditPanel';

export function App() {
  const [repoInput, setRepoInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [context, setContext] = useState<RepoContext | null>(null);
  const [report, setReport] = useState<AuditReport | null>(null);
  const [aiResult, setAiResult] = useState<AiAuditResult | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  async function handleAudit(targetRepo = repoInput) {
    setError(null);
    setReport(null);
    setContext(null);
    setAiResult(null);
    setAiError(null);

    const parsed = parseGitHubUrl(targetRepo);
    if (!parsed) {
      setError('Cole uma URL válida do GitHub (ex: https://github.com/usuario/projeto ou usuario/projeto).');
      return;
    }

    setLoading(true);
    try {
      const repoCtx = await fetchRepoContext(parsed.owner, parsed.repo);
      setContext(repoCtx);
      setReport(runAllChecks(repoCtx));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro inesperado ao analisar repositório.');
    } finally {
      setLoading(false);
    }
  }

  async function handleRunAi() {
    if (!context || !report) return;
    setAiLoading(true);
    setAiError(null);

    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          repoFullName: report.repoFullName,
          readmeText: context.readmeText,
          fileNames: context.fileNames,
          pkgJson: context.pkgJson,
          deterministicIssues: report.issues,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Falha ao executar análise com IA.');
      }

      setAiResult(data);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Erro ao conectar com a IA.');
    } finally {
      setAiLoading(false);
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
            <AiAuditPanel
              aiResult={aiResult}
              aiLoading={aiLoading}
              aiError={aiError}
              onTriggerAi={handleRunAi}
            />
            <SuggestedPatch patch={report.suggestedPatch} />
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
