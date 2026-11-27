import type { RepoContext } from '../types/audit';

export function parseGitHubUrl(input: string): { owner: string; repo: string } | null {
  const cleaned = input.trim().replace(/\.git$/, '').replace(/\/$/, '');
  const match = cleaned.match(/github\.com\/([^/]+)\/([^/]+)/i);
  if (match) return { owner: match[1], repo: match[2] };

  const shortMatch = cleaned.match(/^([^/\s]+)\/([^/\s]+)$/);
  if (shortMatch) return { owner: shortMatch[1], repo: shortMatch[2] };

  return null;
}

export async function fetchRepoContext(owner: string, repo: string): Promise<RepoContext> {
  const baseApi = `https://api.github.com/repos/${owner}/${repo}`;

  const [contentsRes, readmeRes, pkgRes] = await Promise.all([
    fetch(`${baseApi}/contents`),
    fetch(`${baseApi}/readme`, { headers: { Accept: 'application/vnd.github.raw+json' } }),
    fetch(`${baseApi}/contents/package.json`, { headers: { Accept: 'application/vnd.github.raw+json' } }),
  ]);

  if (!contentsRes.ok) {
    throw new Error('Repositório não encontrado, privado ou limite da API do GitHub atingido.');
  }

  if (!readmeRes.ok) {
    throw new Error('Este repositório não possui um arquivo README.md na raiz.');
  }

  const rootFiles: Array<{ name: string }> = await contentsRes.json();
  const readmeText = await readmeRes.text();
  const pkgJson = pkgRes.ok ? JSON.parse(await pkgRes.text()) : null;

  return {
    owner,
    repo,
    fileNames: rootFiles.map((f) => f.name),
    readmeText,
    pkgJson,
  };
}
