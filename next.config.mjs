import { createMDX } from 'fumadocs-mdx/next';

/** @type {import('next').NextConfig} */
const config = {
  output: 'standalone',
  reactStrictMode: true,
  poweredByHeader: false,
  // O site todo fica atrás do login e nenhuma tela o abre em iframe (galaxie-sports#2292)
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'Strict-Transport-Security', value: 'max-age=31536000' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Content-Security-Policy', value: "frame-ancestors 'none'" },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        ],
      },
      // O passe do login vem na URL de /auth/callback: a regra geral acima venceria o `no-referrer` da própria rota
      {
        source: '/auth/:path*',
        headers: [{ key: 'Referrer-Policy', value: 'no-referrer' }],
      },
      // Páginas, dados de navegação (.rsc) e busca: a página pré-renderizada sairia com `s-maxage` de um ano, e um cache
      // no caminho a serviria sem passar pelo login (galaxie-sports#2293). Fora: os arquivos do build em /_next
      {
        source: '/:path((?!_next/).*)',
        headers: [
          { key: 'Cache-Control', value: 'private, no-cache, no-store, max-age=0, must-revalidate' },
        ],
      },
    ];
  },
};

export default createMDX()(config);
