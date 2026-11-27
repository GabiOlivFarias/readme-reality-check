import type { AuditIssue, AuditReport, RepoContext } from '../types/audit';
import { checkSetupPresence } from './setupPresence';
import { checkPackageManager } from './packageManager';
import { checkScripts } from './scripts';
import { checkEnvVars } from './envVars';
import { checkDefaultPort } from './defaultPort';

export function runAllChecks(ctx: RepoContext): AuditReport {
  const issues: AuditIssue[] = [];

  const setupIssue = checkSetupPresence(ctx);
  if (setupIssue) issues.push(setupIssue);

  const { issue: pmIssue, detectedPm } = checkPackageManager(ctx);
  if (pmIssue) issues.push(pmIssue);

  const scriptIssue = checkScripts(ctx);
  if (scriptIssue) issues.push(scriptIssue);

  const { issue: envIssue, hasEnvExample } = checkEnvVars(ctx);
  if (envIssue) issues.push(envIssue);

  const { issue: portIssue, usesVite } = checkDefaultPort(ctx);
  if (portIssue) issues.push(portIssue);

  const errors = issues.filter((i) => i.severity === 'error').length;
  const warnings = issues.filter((i) => i.severity === 'warning').length;
  const score = Math.max(0, 100 - errors * 30 - warnings * 15);

  const pmToUse = detectedPm || 'npm';
  const devScript = ctx.pkgJson?.scripts?.dev ? 'dev' : ctx.pkgJson?.scripts?.start ? 'start' : 'dev';

  const suggestedPatch = `## Como rodar o projeto localmente

\`\`\`bash
# 1. Instale as dependências
${pmToUse} install
${hasEnvExample ? '\n# 2. Configure as variáveis de ambiente\ncp .env.example .env\n' : ''}
# ${hasEnvExample ? '3' : '2'}. Inicie o servidor de desenvolvimento
${pmToUse === 'npm' ? `npm run ${devScript}` : `${pmToUse} ${devScript}`}
\`\`\`
${usesVite ? '\nAcesse `http://localhost:5173` no navegador.' : ''}`;

  return {
    repoFullName: `${ctx.owner}/${ctx.repo}`,
    score,
    issues,
    suggestedPatch,
  };
}
