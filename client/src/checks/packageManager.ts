import type { AuditIssue, RepoContext } from '../types/audit';

const LOCK_MAP: Record<string, string> = {
  'pnpm-lock.yaml': 'pnpm',
  'yarn.lock': 'yarn',
  'bun.lockb': 'bun',
  'package-lock.json': 'npm',
};

export function checkPackageManager(ctx: RepoContext): { issue: AuditIssue | null; detectedPm: string | null } {
  const detectedLock = Object.keys(LOCK_MAP).find((file) => ctx.fileNames.includes(file));
  const actualPm = detectedLock ? LOCK_MAP[detectedLock] : null;

  if (!actualPm) return { issue: null, detectedPm: null };

  const readmePm = /\bpnpm\s+(install|i|dev|start)\b/i.test(ctx.readmeText)
    ? 'pnpm'
    : /\byarn(\s+install|\s+dev|\s+start)?\b/i.test(ctx.readmeText)
    ? 'yarn'
    : /\bbun\s+(install|i|run|dev)\b/i.test(ctx.readmeText)
    ? 'bun'
    : /\bnpm\s+(install|i|run|start)\b/i.test(ctx.readmeText)
    ? 'npm'
    : 'Não especificado';

  if (readmePm !== 'Não especificado' && readmePm !== actualPm) {
    return {
      detectedPm: actualPm,
      issue: {
        id: 'pm-mismatch',
        category: 'Package Manager',
        severity: 'error',
        title: 'Gerenciador de pacotes divergente',
        readmeSays: `Instruções usam "${readmePm}"`,
        repoReality: `Lockfile encontrado: ${detectedLock} (${actualPm})`,
      },
    };
  }

  return {
    detectedPm: actualPm,
    issue: {
      id: 'pm-ok',
      category: 'Package Manager',
      severity: 'ok',
      title: 'Gerenciador de pacotes consistente',
      readmeSays: `Menciona ${readmePm}`,
      repoReality: `Confirmado via ${detectedLock}`,
    },
  };
}
