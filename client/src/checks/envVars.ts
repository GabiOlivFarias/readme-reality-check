import type { AuditIssue, RepoContext } from '../types/audit';

export function checkEnvVars(ctx: RepoContext): { issue: AuditIssue | null; hasEnvExample: boolean } {
  const hasEnvExample = ctx.fileNames.some(
    (f) => f.startsWith('.env.example') || f.startsWith('.env.sample')
  );
  const mentionsEnv = /\.env|variáveis de ambiente|environment variables/i.test(ctx.readmeText);

  if (hasEnvExample && !mentionsEnv) {
    return {
      hasEnvExample,
      issue: {
        id: 'env-undocumented',
        category: 'Environment',
        severity: 'warning',
        title: 'Arquivo .env.example existe, mas não é citado no README',
        readmeSays: 'Nenhuma instrução de configuração de variáveis de ambiente',
        repoReality: 'O projeto exige cópia/configuração de .env.example para rodar',
      },
    };
  }

  if (hasEnvExample && mentionsEnv) {
    return {
      hasEnvExample,
      issue: {
        id: 'env-ok',
        category: 'Environment',
        severity: 'ok',
        title: 'Configuração de ambiente documentada',
        readmeSays: 'README orienta sobre variáveis .env',
        repoReality: 'Arquivo .env.example presente na raiz',
      },
    };
  }

  return { hasEnvExample, issue: null };
}
