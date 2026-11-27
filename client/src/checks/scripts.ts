import type { AuditIssue, RepoContext } from '../types/audit';

export function checkScripts(ctx: RepoContext): AuditIssue | null {
  if (!ctx.pkgJson?.scripts) return null;

  const availableScripts = Object.keys(ctx.pkgJson.scripts);
  const scriptRegex = /\b(?:npm run|pnpm|yarn|bun run)\s+([a-zA-Z0-9:_-]+)/g;
  const mentionedScripts = new Set<string>();
  let match: RegExpExecArray | null;

  while ((match = scriptRegex.exec(ctx.readmeText)) !== null) {
    const cmd = match[1];
    if (!['install', 'i', 'add', 'remove', 'init', 'create', 'dlx', 'exec'].includes(cmd)) {
      mentionedScripts.add(cmd);
    }
  }

  const missingScripts = [...mentionedScripts].filter((s) => !availableScripts.includes(s));

  if (missingScripts.length > 0) {
    return {
      id: 'scripts-missing',
      category: 'Scripts',
      severity: 'error',
      title: 'Scripts documentados não existem no package.json',
      readmeSays: `Comandos citados: ${missingScripts.join(', ')}`,
      repoReality: `Scripts disponíveis: ${availableScripts.join(', ') || 'nenhum'}`,
    };
  }

  if (mentionedScripts.size > 0) {
    return {
      id: 'scripts-ok',
      category: 'Scripts',
      severity: 'ok',
      title: 'Scripts do README existem no package.json',
      readmeSays: `Comandos verificados: ${[...mentionedScripts].join(', ')}`,
      repoReality: 'Todos os scripts estão declarados em package.json',
    };
  }

  return null;
}
