import type { AuditIssue, RepoContext } from '../types/audit';

export function checkDefaultPort(ctx: RepoContext): { issue: AuditIssue | null; usesVite: boolean } {
  const usesVite = Boolean(ctx.pkgJson?.devDependencies?.vite || ctx.pkgJson?.dependencies?.vite);

  if (usesVite && /localhost:3000/i.test(ctx.readmeText) && !/localhost:5173/i.test(ctx.readmeText)) {
    return {
      usesVite,
      issue: {
        id: 'port-mismatch',
        category: 'Porta / URL',
        severity: 'warning',
        title: 'Conflito de porta padrão (Vite vs README)',
        readmeSays: 'Documentação aponta para localhost:3000',
        repoReality: 'Projeto usa Vite (porta padrão localhost:5173)',
      },
    };
  }

  return { usesVite, issue: null };
}
