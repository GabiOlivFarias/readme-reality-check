export type IssueCategory = 'Package Manager' | 'Scripts' | 'Environment' | 'Porta / URL';
export type IssueSeverity = 'error' | 'warning' | 'ok';

export interface AuditIssue {
  id: string;
  category: IssueCategory;
  severity: IssueSeverity;
  title: string;
  readmeSays: string;
  repoReality: string;
}

export interface RepoContext {
  owner: string;
  repo: string;
  fileNames: string[];
  readmeText: string;
  pkgJson: {
    scripts?: Record<string, string>;
    dependencies?: Record<string, string>;
    devDependencies?: Record<string, string>;
  } | null;
}

export interface AuditReport {
  repoFullName: string;
  score: number;
  issues: AuditIssue[];
  suggestedPatch: string;
}

export interface AiSemanticIssue {
  title: string;
  explanation: string;
}

export interface AiAuditResult {
  aiSummary: string;
  isGeneric: boolean;
  semanticIssues: AiSemanticIssue[];
  rewrittenReadme: string;
}
