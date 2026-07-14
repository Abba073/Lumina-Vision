/** @type {import('@docusaurus/plugin-content-docs').SidebarsConfig} */
const sidebars = {
  docs: [
    {
      type: 'category', label: 'Getting Started',
      items: ['guides/quickstart'],
    },
    {
      type: 'category', label: 'API Reference',
      items: ['api/rest-reference', 'api/graphql-cookbook'],
    },
    {
      type: 'category', label: 'Guides',
      items: ['guides/sentinel-integration'],
    },
  ],
}
module.exports = sidebars
