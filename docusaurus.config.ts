import type { Config } from '@docusaurus/types';

const GITHUB_USER = 'asheet23';
const REPO = 'portfolio';

const config: Config = {
  title: 'Asheet Jena | Documentation Portfolio',
  tagline: 'Developer documentation, API references, and docs-as-code tooling',
  favicon: 'img/favicon.svg',

  url: `https://${GITHUB_USER}.github.io`,
  baseUrl: `/${REPO}/`,

  organizationName: GITHUB_USER,
  projectName: REPO,
  deploymentBranch: 'gh-pages',

  onBrokenLinks: 'throw',
  markdown: { hooks: { onBrokenMarkdownLinks: 'warn' } },
  i18n: { defaultLocale: 'en', locales: ['en'] },

  presets: [
    [
      'classic',
      {
        docs: {
          routeBasePath: '/',
          sidebarPath: './sidebars.js',
          // editUrl: `https://github.com/${GITHUB_USER}/${REPO}/edit/main/`,
        },
        blog: false,
        theme: { customCss: './src/css/custom.css' },
      },
    ],
  ],

  themeConfig: {
    navbar: {
      title: 'Documentation Portfolio',
      items: [
        { type: 'docSidebar', sidebarId: 'mainSidebar', position: 'left', label: 'Docs' },
        { to: '/work-samples', label: 'Work samples', position: 'left' },
        { href: 'https://in.linkedin.com/in/asheetjenaofficial', label: 'LinkedIn', position: 'right' },
        { href: `https://github.com/${GITHUB_USER}/${REPO}`, label: 'GitHub', position: 'right' },
      ],
    },
    footer: {
      style: 'dark',
      copyright: 'Sample documentation by Asheet Jena. Content is for portfolio demonstration only.',
    },
    prism: { additionalLanguages: ['bash', 'yaml', 'json'] },
  },
};

export default config;
