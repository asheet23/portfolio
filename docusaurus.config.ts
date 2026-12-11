import 'dotenv/config';
import type { Config } from '@docusaurus/types';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

const GITHUB_USER = 'asheet23';
const REPO = 'portfolio';

const legacyDocRedirects = [
  ['/work-samples', '/docs/work-samples'],
  ['/about', '/docs/about'],
  ['/guides/high-altitude-riding', '/docs/guides/high-altitude-riding'],
  ['/guides/high-altitude-riding/index', '/docs/guides/high-altitude-riding'],
  ['/guides/high-altitude-riding/plan-your-trip', '/docs/guides/high-altitude-riding/plan-your-trip'],
  ['/guides/high-altitude-riding/acclimatize', '/docs/guides/high-altitude-riding/acclimatize'],
  ['/guides/high-altitude-riding/prepare-your-motorcycle', '/docs/guides/high-altitude-riding/prepare-your-motorcycle'],
  ['/guides/high-altitude-riding/ride-at-altitude', '/docs/guides/high-altitude-riding/ride-at-altitude'],
  ['/guides/high-altitude-riding/troubleshooting', '/docs/guides/high-altitude-riding/troubleshooting'],
  ['/concepts/how-altitude-affects-your-body-and-engine', '/docs/concepts/how-altitude-affects-your-body-and-engine'],
  ['/api', '/docs/api'],
  ['/api/index', '/docs/api'],
  ['/api/authentication', '/docs/api/authentication'],
  ['/api/migrate-v1-to-v2', '/docs/api/migrate-v1-to-v2'],
  ['/api/reference', '/docs/api/reference'],
  ['/api/release-notes', '/docs/api/release-notes'],
  ['/case-studies/consolidate-getting-started', '/docs/case-studies/consolidate-getting-started'],
  ['/reference/glossary', '/docs/reference/glossary'],
  ['/reference/tooling', '/docs/reference/tooling'],
] as const;

// Search is enabled only when the Algolia app ID and a search-only key are set (see .env.example).
// Production builds use the _prod index. Local development (npm start) uses the _dev index.
const { ALGOLIA_APP_ID, ALGOLIA_SEARCH_KEY, ALGOLIA_INDEX_PREFIX = 'docs_portfolio' } = process.env;
const algolia =
  ALGOLIA_APP_ID && ALGOLIA_SEARCH_KEY
    ? {
        algolia: {
          appId: ALGOLIA_APP_ID,
          apiKey: ALGOLIA_SEARCH_KEY,
          indexName: `${ALGOLIA_INDEX_PREFIX}_${process.env.NODE_ENV === 'production' ? 'prod' : 'dev'}`,
          contextualSearch: false,
        },
      }
    : {};

const config: Config = {
  title: 'Asheet Jena',
  tagline: 'Technical writing for developer documentation, API references, and docs-as-code.',
  favicon: 'img/favicon.svg',

  url: `https://${GITHUB_USER}.github.io`,
  baseUrl: `/${REPO}/`,

  organizationName: GITHUB_USER,
  projectName: REPO,
  deploymentBranch: 'gh-pages',

  onBrokenLinks: 'throw',
  markdown: { hooks: { onBrokenMarkdownLinks: 'warn' } },
  i18n: { defaultLocale: 'en', locales: ['en'] },

  plugins: [
    () => ({
      name: 'portfolio-legacy-doc-redirects',
      async postBuild({ outDir, baseUrl }: { outDir: string; baseUrl: string }) {
        const base = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
        await Promise.all(
          legacyDocRedirects.map(async ([from, to]) => {
            const destination = `${base}${to.startsWith('/') ? to.slice(1) : to}`;
            const outputPath = join(outDir, from.startsWith('/') ? from.slice(1) : from, 'index.html');
            const htmlDestination = destination.replaceAll('&', '&amp;').replaceAll('"', '&quot;');
            await mkdir(dirname(outputPath), { recursive: true });
            await writeFile(
              outputPath,
              `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta http-equiv="refresh" content="0; url=${htmlDestination}">
<link rel="canonical" href="${htmlDestination}">
<title>Page moved</title>
<script>window.location.replace(${JSON.stringify(destination)} + window.location.search + window.location.hash);</script>
</head>
<body><p>This page moved. <a href="${htmlDestination}">Continue to the new documentation page</a>.</p></body>
</html>`,
              'utf8',
            );
          }),
        );
      },
    }),
  ],

  presets: [
    [
      'classic',
      {
        docs: {
          routeBasePath: '/docs',
          sidebarPath: './sidebars.js',
          // editUrl: `https://github.com/${GITHUB_USER}/${REPO}/edit/main/`,
        },
        blog: false,
        theme: { customCss: './src/css/custom.css' },
      },
    ],
  ],

  themeConfig: {
    image: 'img/social-card.png',
    navbar: {
      title: 'Asheet Jena',
      items: [
        { type: 'docSidebar', sidebarId: 'mainSidebar', position: 'left', label: 'Documentation' },
        { to: '/docs/case-studies', label: 'Case studies', position: 'left' },
        { to: '/docs/about', label: 'About', position: 'left' },
        { to: '/docs/work-samples', label: 'Work samples', position: 'left' },
        {
          href: 'https://in.linkedin.com/in/asheetjenaofficial',
          label: 'LinkedIn',
          position: 'right',
          className: 'portfolioSocialLink portfolioSocialLink--linkedin',
        },
        {
          href: `https://github.com/${GITHUB_USER}/${REPO}`,
          label: 'GitHub',
          position: 'right',
          className: 'portfolioSocialLink portfolioSocialLink--github',
        },
      ],
    },
    footer: {
      style: 'dark',
      copyright: `© ${new Date().getFullYear()} Asheet Jena. Original samples are for portfolio demonstration.`,
    },
    metadata: [{ name: 'twitter:card', content: 'summary_large_image' }],
    prism: { additionalLanguages: ['bash', 'yaml', 'json'] },
    ...algolia,
  },
};

export default config;
