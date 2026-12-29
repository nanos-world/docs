const path = require('path');
const fs = require('fs');

const isDev = process.env.NODE_ENV === 'development';
const onlyEnglish = process.env.BUILD_EN_ONLY === 'true';

function crowdinEditUrl(locale) {
  return `https://crowdin.com/project/nanos-world-docs/${locale === 'zh' ? 'zh-CN' : locale}`;
}

// Points '@nanos-api' to the generated API of the locale being built (falling back to English) and keeps it in a single shared chunk
function nanosAPIPlugin(context) {
  return {
    name: 'nanos-api',
    configureWebpack(config, isServer) {
      const generated = path.resolve(__dirname, 'src/api/.generated');
      const localeDir = path.join(generated, context.i18n.currentLocale);
      const apiDir = fs.existsSync(localeDir) ? localeDir : path.join(generated, 'en');

      return {
        resolve: {
          alias: { '@nanos-api': apiDir },
        },
        optimization: isServer ? {} : {
          splitChunks: {
            cacheGroups: {
              nanosAPI: {
                test: /[\\/]src[\\/]api[\\/]\.generated[\\/]/,
                name: 'nanos-api',
                chunks: 'all',
                enforce: true,
                priority: 100,
              },
            },
          },
        },
      };
    },
  };
}

/** @type {import('@docusaurus/types').DocusaurusConfig} */
module.exports = {
  title: 'nanos world',
  tagline: 'nanos world',
  url: 'https://docs.nanos-world.com/',
  baseUrl: '/',
  onBrokenLinks: 'warn',
  favicon: 'img/favicon.ico',
  organizationName: 'nanos-world',
  projectName: 'docs',
  trailingSlash: false,
  i18n: {
    defaultLocale: 'en',

    // Adding or removing a locale also updates the languages of 'crowdin:sync' in package.json
    locales: (isDev || onlyEnglish) ? ['en'] : ['en', 'fr', 'pt-BR', 'de', 'zh'],
    localeConfigs: {
      en: {
        label: '🇬🇧 English'
      },
      'pt-BR': {
        label: '🇧🇷 Português (Brasil)'
      },
      de: {
        label: '🇩🇪 Deutsch'
      },
      fr: {
        label: '🇫🇷 Français'
      },
      zh: {
        label: '🇨🇳 简体中文'
      },
    }
  },
  // Hacky solution, dev uses external, which is not included in the build
  staticDirectories: isDev ? ['external', 'public', 'static'] : ['public', 'static'],
  themeConfig: {
    // announcementBar: {
    //   id: 'support_us', // Any value that will identify this message.
    //   content:
    //     'We are looking to revamp our docs, please fill <a target="_blank" rel="noopener noreferrer" href="#">this survey</a>',
    //   backgroundColor: '#fafbfc', // Defaults to `#fff`.
    //   textColor: '#091E42', // Defaults to `#000`.
    //   isCloseable: false, // Defaults to `true`.
    // },
    navbar: {
      title: 'nanos world',
      logo: {
        alt: 'nanos world',
        src: 'img/nanos-world.png',
        href: 'https://nanos-world.com/'
      },
      items: [
        {
          type: 'doc',
          docId: 'welcome',
          position: 'left',
          label: 'docs',
        },
        {
          to: '/blog/',
          label: 'news',
          position: 'left'
        },
        {
          href: 'https://discord.nanos-world.com',
          position: 'right',
          className: 'header-right-link header-discord-link',
          'aria-label': 'Discord',
        },
        {
          href: 'https://github.com/nanos-world',
          position: 'right',
          className: 'header-right-link header-github-link',
          'aria-label': 'GitHub repository',
        },
        {
          href: 'https://nanos-world.com/feedback/bugs',
          position: 'right',
          className: 'header-right-link header-bugs-link',
          'aria-label': 'Bugs',
        },
        {
          href: 'https://status.nanos-world.com',
          position: 'right',
          className: 'header-right-link header-status-link',
          'aria-label': 'Status',
        },
        {
          type: 'docsVersionDropdown',
          position: 'right',
          versions: {
            current: {},
            latest: {
              label: 'latest - a1.177.1 ⚖️',
            },
          },
        },
        {
          type: 'localeDropdown',
          position: 'right',
          dropdownItemsAfter: [
            {
              href: 'https://crowdin.com/project/nanos-world-docs/',
              label: 'Help Us Translate',
            },
            {
              type: 'html',
              className: 'crowdin-progress-item',
              value: '<a title="Help Us Translate" target="_blank" href="https://crowdin.com/project/nanos-world-docs/"><img src="https://badges.crowdin.net/nanos-world-docs/localized.svg"></a>'
            }
          ],
        },
        {
          type: 'search',
          position: 'right',
        },
      ],
    },
    footer: {
      copyright: `© ${new Date().getFullYear()} Go Horse Studios.`,
      style: 'light',
      links: [
        {
          label: 'Terms of Service',
          href: 'https://gohorsestudios.com/tos',
        },
        {
          label: 'Privacy',
          href: 'https://gohorsestudios.com/privacy',
        },
        {
          label: 'Imprint',
          href: 'https://gohorsestudios.com/imprint',
        }
      ]
    },
    prism: {
      theme: require('prism-react-renderer').themes.vsLight,
      darkTheme: require('prism-react-renderer').themes.vsDark,
      additionalLanguages: [
        'lua',
        'toml',
        'bash'
      ],
    },
    zoom: {
      selector: '.markdown :not(em) > img',
      background: {
        light: 'rgb(255, 255, 255)',
        dark: 'rgb(50, 50, 50)'
      },
      // options you can specify via https://github.com/francoischalifour/medium-zoom#usage
      config: {
        margin: 70,
      }
    },
    algolia: {
      appId: '2O07FIGQII',
      apiKey: 'b53f482139534494c9253752259660ed',
      indexName: 'nanos',
      contextualSearch: true,
      aggregateContent: true,
    },
  },
  presets: [
    [
      '@docusaurus/preset-classic',
      {
        docs: {
          sidebarPath: require.resolve('./sidebars.js'),
          editUrl: ({ locale, versionDocsDirPath, docPath }) => {
            if (locale !== 'en') {
              return crowdinEditUrl(locale);
            }
            // forces bleeding-edge version
            return `https://github.com/nanos-world/docs/edit/master/docs/${docPath}`;
          },
          showLastUpdateAuthor: true,
          showLastUpdateTime: true,
          versions: {
            current: {
              label: 'bleeding-edge 🩸',
              // Duplicates the stable docs, so search engines only index the latest version
              noIndex: true,
            },
            latest: {
              label: 'latest ⚖️',
            }
          },
        },
        blog: {
          feedOptions: {
            type: 'json',
            limit: 3,
            createFeedItems: async (params) => {
              const { blogPosts, defaultCreateFeedItems, siteConfig, ...rest } = params;
              const items = await defaultCreateFeedItems({ blogPosts, siteConfig, ...rest });

              return items.map((item, i) => {
                const image = blogPosts[i].metadata.frontMatter.image;
                if (!image) return item;

                const imageUrl = image.startsWith('http')
                  ? image
                  : `${siteConfig.url}${image}`;

                // Inject the image
                return { ...item, image: imageUrl };
              });
            },
          },
          showReadingTime: true,
          editUrl: ({ locale, blogDirPath, blogPath }) => {
            if (locale !== 'en') {
              return crowdinEditUrl(locale);
            }
            return `https://github.com/nanos-world/docs/edit/master/${blogDirPath}/${blogPath}`;
          },
          blogTitle: 'news',
          blogDescription: 'All official news from nanos world!',
          blogSidebarTitle: 'nanos world news',
          blogSidebarCount: 'ALL',
          postsPerPage: 5,
        },
        theme: {
          customCss: require.resolve('./src/css/custom.css'),
        },
        sitemap: {
          ignorePatterns: ['/docs/next/**', '/*/docs/next/**', '/search', '/*/search'],
        },
      },
    ],
  ],
  themes: [
    '@saucelabs/theme-github-codeblock',
    '@docusaurus/theme-mermaid',
  ],
  markdown: {
    mermaid: true,
    hooks: {
      onBrokenMarkdownLinks: 'warn',
    }
  },
  future: {
    v4: {
      removeLegacyPostBuildHeadAttribute: true,
    },
    faster: {
      swcJsLoader: true,
      swcJsMinimizer: true,
      swcHtmlMinimizer: true,
      lightningCssMinimizer: true,
      rspackBundler: true,
      rspackPersistentCache: true,
      mdxCrossCompilerCache: true,
      ssgWorkerThreads: true,
    },
  },
  plugins: [
    nanosAPIPlugin,
    require.resolve('docusaurus-plugin-image-zoom'),
    [
      '@docusaurus/plugin-client-redirects',
      {
        redirects: [
          { from: '/', to: '/docs' },
          { from: '/changelog', to: 'https://nanos-world.com/changelog' },
          { from: '/roadmap', to: 'https://nanos-world.com/roadmap' },
        ],
      },
    ],
  ],
  scripts: [
    {
      src: 'https://plausible.nanos-world.com/js/script.hash.outbound-links.pageview-props.tagged-events.js',
      defer: true,
      "data-domain": "docs.nanos-world.com"
    },
    {
      src: '/js/Plausible.js',
      defer: true,
    },
    {
      src: 'https://storage.ko-fi.com/cdn/scripts/overlay-widget.js',
      defer: true,
    },
    {
      src: '/js/Kofi.js',
      defer: true,
    },
    {
      src: '/js/img-comparison-slider.js',
      defer: false,
    }
  ]
};
