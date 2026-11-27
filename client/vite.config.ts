import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

interface GeminiResponse {
  candidates?: Array<{
    content?: {
      parts?: Array<{ text?: string }>;
    };
  }>;
}

function localAiApiPlugin(apiKey: string): Plugin {
  return {
    name: 'local-ai-api',
    configureServer(server) {
      server.middlewares.use('/api/analyze', async (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.end(JSON.stringify({ error: 'Method not allowed' }));
          return;
        }

        if (!apiKey) {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: 'GEMINI_API_KEY não encontrada no arquivo client/.env' }));
          return;
        }

        let rawBody = '';
        req.on('data', (chunk) => {
          rawBody += chunk;
        });

        req.on('end', async () => {
          try {
            const body = JSON.parse(rawBody);

            const prompt = `Você é um engenheiro de software sênior especializado em Developer Experience (DevEx) e documentação técnica.
Analise a coerência entre o README.md e os arquivos reais do repositório "${body.repoFullName}".

DADOS REAIS DO REPOSITÓRIO:
- Arquivos encontrados: ${JSON.stringify(body.fileNames)}
- package.json: ${JSON.stringify(body.pkgJson)}
- Inconsistências técnicas já detectadas pelo parser: ${JSON.stringify(body.deterministicIssues)}

CONTEÚDO ATUAL DO README.md:
"""
${body.readmeText}
"""

REGRAS ESTRITAS:
1. Baseie-se APENAS nos arquivos, scripts e dependências reais fornecidos acima. Nunca invente scripts ou tecnologias que não estejam no package.json ou na lista de arquivos.
2. Avalie se o README está genérico/vago demais (ex: texto placeholder sem instruções), se cita tecnologias ou versões erradas, ou se faltam passos críticos de setup.
3. Compare explicitamente as versões das bibliotecas no package.json (dependencies e devDependencies) com qualquer versão citada no README.md.
4. Gere um README.md completo, limpo, direto e profissional em português (ou mantendo o idioma original do README se estiver em inglês), corrigindo todos os problemas encontrados.

Responda EXCLUSIVAMENTE com um JSON válido neste formato exato:
{
  "aiSummary": "Resumo direto de 2 frases sobre a qualidade atual do README",
  "isGeneric": true ou false,
  "semanticIssues": [
    {
      "title": "Título curto do problema encontrado",
      "explanation": "Explicação objetiva comparando o que o README diz com o código real"
    }
  ],
  "rewrittenReadme": "Conteúdo completo do novo README.md em Markdown"
}`;

            const geminiRes = await fetch(
              `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent?key=${apiKey}`,
              {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  contents: [{ parts: [{ text: prompt }] }],
                  generationConfig: {
                    temperature: 0.2,
                    responseMimeType: 'application/json',
                  },
                }),
              }
            );

            if (!geminiRes.ok) {
              const errText = await geminiRes.text();
              res.statusCode = 502;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ error: `Erro na API do Gemini: ${errText}` }));
              return;
            }

            const geminiData = (await geminiRes.json()) as GeminiResponse;
            const text = geminiData.candidates?.[0]?.content?.parts?.[0]?.text || '{}';

            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/json');
            res.end(text);
          } catch (err) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(
              JSON.stringify({
                error: err instanceof Error ? err.message : 'Erro interno ao processar IA localmente.',
              })
            );
          }
        });
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    plugins: [react(), tailwindcss(), localAiApiPlugin(env.GEMINI_API_KEY || '')],
  };
});
