import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

// Coletam conteúdo para TREINAR modelos. Busca e consulta a pedido do usuário
// (OAI-SearchBot, ChatGPT-User, Claude-SearchBot, Claude-User, PerplexityBot,
// Googlebot, Bingbot, Applebot, meta-webindexer) seguem a regra geral.
// Google-Extended também tira o site das respostas do app Gemini (não da Busca).
const TRAINING_BOTS = [
  "GPTBot",
  "ClaudeBot",
  "Google-Extended",
  "Applebot-Extended",
  "meta-externalagent",
  "CCBot",
];

// Páginas privadas NÃO são bloqueadas aqui: elas saem da busca com "noindex"
// (ver next.config.ts), e o robô precisa conseguir acessá-las para ler isso.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: ["/api/search", "/auth/"] },
      { userAgent: TRAINING_BOTS, disallow: "/" },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
