// @ts-check
/** @type {import('@docusaurus/plugin-content-docs').SidebarsConfig} */
const sidebars = {
  mainSidebar: [
    'intro',
    'about',
    'work-samples',
    {
      type: 'category',
      label: 'High-Altitude Riding Guide',
      link: { type: 'doc', id: 'guides/high-altitude-riding/index' },
      items: [
        'guides/high-altitude-riding/plan-your-trip',
        'guides/high-altitude-riding/acclimatize',
        'guides/high-altitude-riding/prepare-your-motorcycle',
        'guides/high-altitude-riding/ride-at-altitude',
        'guides/high-altitude-riding/troubleshooting',
      ],
    },
    {
      type: 'category',
      label: 'Concepts',
      items: ['concepts/how-altitude-affects-your-body-and-engine'],
    },
    {
      type: 'category',
      label: 'Trip Planner API (sample)',
      link: { type: 'doc', id: 'api/index' },
      items: ['api/authentication', 'api/reference', 'api/release-notes', 'api/migrate-v1-to-v2'],
    },
    {
      type: 'category',
      label: 'Case studies',
      items: ['case-studies/consolidate-getting-started'],
    },
    'reference/glossary',
    'reference/tooling',
  ],
};

export default sidebars;
