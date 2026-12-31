import type { NextConfig } from "next";

// Ficam fora dos buscadores: áreas privadas, telas de conta e páginas sobre pessoas
const NOINDEX_PATHS = [
  "/library",
  "/settings/:path*",
  "/admin/:path*",
  "/onboarding/:path*",
  "/login",
  "/recuperar-senha",
  "/atualizar-senha",
  "/jogadores",
  "/profile/:path*",
  "/api/:path*",
  "/auth/:path*",
];

const nextConfig: NextConfig = {
  async headers() {
    return NOINDEX_PATHS.map((source) => ({
      source,
      headers: [{ key: "X-Robots-Tag", value: "noindex" }],
    }));
  },
  // Robôs que recebem título e descrição já no <head>. É a lista padrão do
  // Next (sem alterações) mais os robôs de busca e consulta de IA. Isto só muda
  // como a página é renderizada; quem pode rastrear é decidido no robots.ts.
  htmlLimitedBots:
    /[\w-]+-Google|Google-[\w-]+|Chrome-Lighthouse|Slurp|DuckDuckBot|baiduspider|yandex|sogou|bitlybot|tumblr|vkShare|quora link preview|redditbot|ia_archiver|Bingbot|BingPreview|applebot|facebookexternalhit|facebookcatalog|Twitterbot|LinkedInBot|Slackbot|Discordbot|WhatsApp|SkypeUriPreview|Yeti|googleweblight|OAI-SearchBot|ChatGPT-User|Claude-SearchBot|Claude-User|PerplexityBot|Perplexity-User/i,
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.igdb.com",
        pathname: "/igdb/image/upload/**",
      },
            {
        protocol: "https",
        hostname: "*.supabase.co",
        pathname: "/storage/v1/object/public/avatars/**",
      },
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
      },
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;