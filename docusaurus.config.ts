import 'dotenv/config';
import type { Config } from '@docusaurus/types';
import type * as OpenApiPlugin from 'docusaurus-plugin-openapi-docs';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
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
  customFields: {
    feedbackEndpoint:
      'https://script.google.com/macros/s/AKfycbwi3o7UCoUR7RdMFPK6MpjymyrifZY-EKPPvhbfKWpJgH_mHFYR7ckawPhrPVdyXw/exec',
  },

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
      name: 'portfolio-webpack-compatibility',
      configureWebpack(_config, isServer) {
        if (isServer) return {};
        return {
          optimization: { concatenateModules: false },
          module: {
            rules: [
              {
                test: /[\\/]node_modules[\\/](?:docusaurus-plugin-openapi-docs|docusaurus-theme-openapi-docs)[\\/]/,
                parser: { javascript: { exportsPresence: false } },
              },
            ],
          },
        };
      },
    }),
    () => ({
      name: 'portfolio-structured-data',
      async postBuild({outDir, baseUrl}: {outDir: string; baseUrl: string}) {
        const htmlFiles: string[] = [];
        async function collectHtml(dir: string) {
          for (const entry of await readdir(dir, {withFileTypes: true})) {
            const filePath = join(dir, entry.name);
            if (entry.isDirectory()) await collectHtml(filePath);
            else if (entry.isFile() && entry.name.endsWith('.html')) htmlFiles.push(filePath);
          }
        }

        await collectHtml(outDir);
        const siteUrl = 'https://' + GITHUB_USER + '.github.io' + (baseUrl.endsWith('/') ? baseUrl : baseUrl + '/');
        const personId = siteUrl + '#person';
        const websiteId = siteUrl + '#website';

        for (const filePath of htmlFiles) {
          let html = await readFile(filePath, 'utf8');
          if (!html.includes('</head>') || html.includes('portfolio-structured-data')) continue;

          const relativePath = filePath
            .slice(outDir.length)
            .replace(/^[\\/]+/, '')
            .replaceAll('\\', '/');
          const pagePath = relativePath.endsWith('index.html')
            ? relativePath.slice(0, -'index.html'.length)
            : relativePath;
          if (relativePath === '404.html' || relativePath.endsWith('/404.html')) continue;
          const titleMatch = html.match(/<title[^>]*>([^<]*)<\/title>/i);
          if (titleMatch?.[1]?.trim() === 'Page moved') continue;
          const canonicalHref = html.match(/<link\b(?=[^>]*\brel=["']canonical["'])(?=[^>]*\bhref=["']([^"']+)["'])[^>]*>/i)?.[1];
          const ogUrl = html.match(/<meta\b(?=[^>]*\bproperty=["']og:url["'])(?=[^>]*\bcontent=["']([^"']+)["'])[^>]*>/i)?.[1];
          const pageUrl = new URL(canonicalHref || ogUrl || siteUrl + pagePath, 'https://' + GITHUB_USER + '.github.io').href;
          const title = titleMatch?.[1]?.replace(/&amp;/g, '&').trim() || 'Asheet Jena';
          const descriptionTag = [...html.matchAll(/<meta\b[^>]*>/gi)]
            .map(([tag]) => tag)
            .find((tag) => /\bname=["']description["']/i.test(tag));
          const description = descriptionTag?.match(/\bcontent=["']([^"']*)["']/i)?.[1]
            ?.replace(/&amp;/g, '&')
            .replace(/&quot;/g, '"');
          const isDocumentationPage = relativePath.split('/').includes('docs');
          const breadcrumbMarkup =
            html.match(/<nav[^>]*aria-label=["']Breadcrumbs["'][^>]*>([\s\S]*?)<\/nav>/i)?.[1] || '';
          const breadcrumbItems = [...breadcrumbMarkup.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/gi)]
            .map(([, itemMarkup], index) => {
              const link = itemMarkup.match(/<a\b([^>]*)href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/i);
              const labelMarkup = link?.[3] || itemMarkup;
              const label =
                labelMarkup
                  .replace(/<svg[\s\S]*?<\/svg>/gi, '')
                  .replace(/<[^>]+>/g, ' ')
                  .replace(/&nbsp;/g, ' ')
                  .replace(/&amp;/g, '&')
                  .replace(/\s+/g, ' ')
                  .trim() ||
                link?.[1].match(/aria-label=["']([^"']+)["']/i)?.[1] ||
                (index === 0 ? 'Home' : '');
              if (!label) return null;
              const itemUrl = link
                ? new URL(link[2].replace(/&amp;/g, '&'), 'https://' + GITHUB_USER + '.github.io').href
                : pageUrl;
              return {'@type': 'ListItem', position: index + 1, name: label, item: itemUrl};
            })
            .filter((item): item is NonNullable<typeof item> => item !== null);
          const breadcrumbList = breadcrumbItems.length
            ? {'@type': 'BreadcrumbList', itemListElement: breadcrumbItems}
            : null;
          const pageEntity = {
            '@type': isDocumentationPage ? 'TechArticle' : 'WebPage',
            '@id': pageUrl + '#webpage',
            url: pageUrl,
            name: title,
            ...(description ? {description} : {}),
            inLanguage: 'en',
            isPartOf: {'@id': websiteId},
            ...(isDocumentationPage ? {author: {'@id': personId}} : {}),
          };
          const structuredData = {
            '@context': 'https://schema.org',
            '@graph': [
              {
                '@type': 'Person',
                '@id': personId,
                name: 'Asheet Jena',
                jobTitle: 'Technical Writer',
                url: siteUrl,
                sameAs: [
                  'https://in.linkedin.com/in/asheetjenaofficial',
                  'https://github.com/' + GITHUB_USER,
                ],
              },
              {
                '@type': 'WebSite',
                '@id': websiteId,
                url: siteUrl,
                name: 'Asheet Jena | Technical Writing Portfolio',
                description: 'Technical writing portfolio with developer documentation, API references, guides, and docs-as-code examples.',
                publisher: {'@id': personId},
              },
              ...(breadcrumbList ? [breadcrumbList] : []),
              pageEntity,
            ],
          };
          const script = '<script id="portfolio-structured-data" type="application/ld+json">' +
            JSON.stringify(structuredData).replace(/</g, '\\u003c') +
            '</script>';
          // Docusaurus adds its own BreadcrumbList; drop it so only the fuller one below remains.
          html = html.replace(
            /<script data-rh="true" type="application\/ld\+json">(?:(?!<\/script>)[\s\S])*?"@type":"BreadcrumbList"(?:(?!<\/script>)[\s\S])*?<\/script>/g,
            '',
          );
          html = html.replace('</head>', script + '</head>');
          await writeFile(filePath, html, 'utf8');
        }
      },
    }),
    [
      'docusaurus-plugin-openapi-docs',
      {
        id: 'api',
        docsPluginId: 'classic',
        config: {
          tripPlanner: {
            specPath: 'static/openapi/trip-planner.yaml',
            outputDir: 'docs/api-reference',
            hideSendButton: true,
            showSchemas: true,
            sidebarOptions: {
              groupPathsBy: 'tag',
              categoryLinkSource: 'auto',
            },
          } satisfies OpenApiPlugin.Options,
        },
      },
    ],
    [
      'docusaurus-plugin-llms',
      {
        generateLLMsTxt: true,
        generateLLMsFullTxt: true,
        generateMarkdownFiles: true,
        addMdExtension: true,
        excludeImports: true,
        removeDuplicateHeadings: true,
        // Generated API pages are JSX-only, so their Markdown has no readable content.
        ignoreFiles: ['api-reference/**', 'docs/api-reference/**'],
        title: 'Asheet Jena Documentation',
        description: 'Technical writing portfolio with developer documentation, API references, guides, and docs-as-code examples.',
      },
    ],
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

  themes: ['docusaurus-theme-openapi-docs'],
  clientModules: ['./src/clientModules/linkPreview.js', './src/clientModules/imageViewer.js'],

  presets: [
    [
      'classic',
      {
        docs: {
          routeBasePath: '/docs',
          sidebarPath: './sidebars.js',
          docItemComponent: '@theme/ApiItem',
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
    metadata: [
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'portfolio-base-url', content: `/${REPO}/` },
    ],
    prism: { additionalLanguages: ['bash', 'yaml', 'json'] },
    ...algolia,
  },
};

export default config;
