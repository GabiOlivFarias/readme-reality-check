import type { RepoContext } from '../types/audit';

const COMMON_SUBDIRS = ['client', 'frontend', 'web', 'app'];

export function parseGitHubUrl(input: string): { owner: string; repo: string } | null {
  const cleaned = input.trim().replace(/\.git$/, '').replace(/\/$/, '');

  const urlMatch = cleaned.match(/(?:https?:\/\/)?github\.com\/([a-zA-Z0-9_.-]+)\/([a-zA-Z0-9_.-]+)/i);
  if (urlMatch) {
    return { owner: urlMatch[1], repo: urlMatch[2] };
  }

  const shortMatch = cleaned.match(/^([a-zA-Z0-9_.-]+)\/([a-zA-Z0-9_.-]+)$/);
  if (shortMatch) {
    return { owner: shortMatch[1], repo: shortMatch[2] };
  }

  return null;
}

export async function fetchRepoContext(owner: string, repo: string): Promise<RepoContext> {
  const baseApi = `https://api.github.com/repos/${owner}/${repo}`;

  const [contentsRes, readmeRes] = await Promise.all([
    fetch(`${baseApi}/contents`),
    fetch(`${baseApi}/readme`, { headers: { Accept: 'application/vnd.github.raw+json' } }),
  ]);

  if (!contentsRes.ok) {
    if (contentsRes.status === 404) {
      throw new Error('Repositório não encontrado, privado ou ainda está vazio (sem commits).');
    }
    throw new Error('Limite da API do GitHub atingido ou erro de conexão. Tente novamente em instantes.');
  }

  const rootItems = await contentsRes.json();
  if (!Array.isArray(rootItems)) {
    throw new Error('Não foi possível listar os arquivos da raiz deste repositório.');
  }

  if (!readmeRes.ok) {
    throw new Error('Este repositório não possui um arquivo README.md na raiz.');
  }

  const readmeText = await readmeRes.text();
  let fileNames: string[] = rootItems.map((f: { name: string }) => f.name);
  let targetPath = '';

  if (!fileNames.includes('package.json')) {
    const matchedSubdir = rootItems.find(
      (item: { name: string; type: string }) =>
        item.type === 'dir' && COMMON_SUBDIRS.includes(item.name.toLowerCase())
    );

    if (matchedSubdir) {
      const subRes = await fetch(`${baseApi}/contents/${matchedSubdir.name}`);
      if (subRes.ok) {
        const subItems = await subRes.json();
        if (Array.isArray(subItems)) {
          fileNames = [...fileNames, ...subItems.map((f: { name: string }) => f.name)];
          targetPath = `${matchedSubdir.name}/`;
        }
      }
    }
  }

  const pkgRes = await fetch(`${baseApi}/contents/${targetPath}package.json`, {
    headers: { Accept: 'application/vnd.github.raw+json' },
  });
  const pkgJson = pkgRes.ok ? JSON.parse(await pkgRes.text()) : null;

  return {
    owner,
    repo,
    fileNames,
    readmeText,
    pkgJson,
  };
}
