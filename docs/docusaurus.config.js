// @ts-check
const { themes } = require('prism-react-renderer')

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: 'Lumina',
  tagline: 'Real-time on-chain analytics for Stellar',
  url: 'https://docs.lumina-vision.dev',
  baseUrl: '/',
  onBrokenLinks: 'warn',
  onBrokenMarkdownLinks: 'warn',
  i18n: { defaultLocale: 'en', locales: ['en', 'pt'] },
  presets: [
    ['classic', {
      docs: { sidebarPath: require.resolve('./sidebars.js'), routeBasePath: '/' },
      blog: false,
      theme: { customCss: require.resolve('./src/css/custom.css') },
    }],
  ],
  themeConfig: {
    navbar: {
      title: 'Lumina',
      items: [
        { to: '/api/overview', label: 'API Reference', position: 'left' },
        { to: '/guides/quickstart', label: 'Guides', position: 'left' },
        { href: 'https://github.com/lumina-vision', label: 'GitHub', position: 'right' },
      ],
    },
    prism: { theme: themes.github, darkTheme: themes.dracula },
  },
}

module.exports = config
