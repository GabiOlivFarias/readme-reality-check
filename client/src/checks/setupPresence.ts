import type { AuditIssue, RepoContext } from '../types/audit';

export function checkSetupPresence(ctx: RepoContext): AuditIssue | null {
  const hasInstallStep = /\b(npm|pnpm|yarn|bun)\s+(install|i|add)\b/i.test(ctx.readmeText);
  const hasRunStep = /\b(npm|pnpm|yarn|bun)\s+(run\s+)?(dev|start|build|preview)\b/i.test(ctx.readmeText);

  if (ctx.pkgJson && !hasInstallStep && !hasRunStep) {
    return {
      id: 'missing-setup-instructions',
      category: 'Scripts',
      severity: 'error',
      title: 'README não explica como instalar ou rodar o projeto',
      readmeSays: 'Nenhuma instrução de instalação ou execução encontrada',
      repoReality: 'Projeto Node/JS detectado com package.json e scripts executáveis',
    };
  }

  if (ctx.pkgJson && (!hasInstallStep || !hasRunStep)) {
    return {
      id: 'incomplete-setup-instructions',
      category: 'Scripts',
      severity: 'warning',
      title: 'Instruções de setup incompletas no README',
      readmeSays: hasInstallStep ? 'Explica instalação, mas não como iniciar' : 'Explica como iniciar, mas omite instalação',
      repoReality: 'Devs precisam instalar dependências e rodar o script do package.json',
    };
  }

  return null;
}
