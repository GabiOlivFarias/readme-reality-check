declare const process: { env: Record<string, string | undefined> };

export const config = {
  runtime: 'edge',
};

interface AnalyzeRequest {
  repoFullName: string;
  readmeText: string;
  fileNames: string[];
  pkgJson: unknown;
  deterministicIssues: unknown[];
}

interface GeminiResponse {
  candidates?: Array<{
    content?: {
      parts?: Array<{ text?: string }>;
    };
  }>;
}

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405 });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return new Response(
      JSON.stringify({ error: 'GEMINI_API_KEY não configurada no servidor.' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }

  try {
    const body: AnalyzeRequest = await req.json();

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
      return new Response(
        JSON.stringify({ error: `Erro na API do Gemini: ${errText}` }),
        { status: 502, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const geminiData = (await geminiRes.json()) as GeminiResponse;
    const rawText = geminiData.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!rawText) {
      throw new Error('Resposta vazia da IA.');
    }

    return new Response(rawText, {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : 'Erro interno ao processar IA.' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
