import type {
  Resource,
  SingleTypePage,
  EditorialPage,
  MetaPage,
} from '@depot/shared';

const NUXT_LAYERS = process.env.NUXT_LAYERS ?? '';
const extendNuxtLayers = NUXT_LAYERS.split(',').map((layer) => layer.trim());

const IS_PROD = process.env.NODE_ENV === 'production';

const resourceBasePath = '/raeume';

export default defineNuxtConfig({
  app: {
    head: {
      link: [
        {
          key: 'favicon',
          rel: 'icon',
          type: 'image/svg+xml',
          href: '/favicon.svg',
        },
      ],
    },
  },
  css: ['~/berlin-raum/assets/css/main.css'],
  components: [{ path: './components', prefix: 'Berlin' }],
  runtimeConfig: {
    public: {
      // Feature flags; override per deployment via env,
      // e.g. NUXT_PUBLIC_FEATURES_LOGIN=true
      features: {
        login: false,
        resourceEditing: false,
      },
    },
  },
  i18n: {
    defaultLocale: 'de',
    locales: [{ code: 'de', name: 'de-DE', file: 'de.json' }],
    // i18n routes
    // @see https://i18n.nuxtjs.org/docs/guide/custom-paths
    customRoutes: 'config',
    pages: {
      resources: {
        de: resourceBasePath,
      },

      'resources-slug': {
        de: `${resourceBasePath}/[slug]`,
      },

      'resources-slug-edit': {
        de: `${resourceBasePath}/` + '[slug]/bearbeiten',
      },

      'resources-add': {
        de: '/raum-hinzufuegen',
      },

      'bookings-add': {
        de: '/raum-buchen',
      },

      raffle: {
        de: '/schluessel-tresor-vergabe',
      },

      'raffle-success': {
        de: '/schluessel-tresor-vergabe/danke',
      },
    },
  },
  nitro: {
    // Redirect the start page in production only, so the homepage can be
    // developed locally. @todo remove once the homepage goes live.
    routeRules: IS_PROD
      ? {
          '/': {
            redirect: resourceBasePath,
          },
        }
      : {},
  },

  hooks: {
    async 'prerender:routes'(ctx) {
      if (extendNuxtLayers.includes('./berlin-ausleihe')) {
        return;
      }

      // Add content pages
      const { data: pageData } = await fetch(
        `${process.env.PUBLIC_STRAPI_URL}/api/pages`
      ).then((res) => res.json());

      for (const page of pageData as SingleTypePage[]) {
        ctx.routes.add(`/${page.slug}`);
      }

      // Add editorial pages
      const { data: editorialPageData } = await fetch(
        `${process.env.PUBLIC_STRAPI_URL}/api/editorial-pages`
      ).then((res) => res.json());

      for (const editorialPage of (editorialPageData ??
        []) as EditorialPage[]) {
        ctx.routes.add(`/${editorialPage.slug}`);
      }

      // Add meta pages
      const { data: metaPageData } = await fetch(
        `${process.env.PUBLIC_STRAPI_URL}/api/meta-pages`
      ).then((res) => res.json());

      for (const metaPage of (metaPageData ?? []) as MetaPage[]) {
        ctx.routes.add(`/${metaPage.slug}`);
      }

      // Add resource pages
      const { data: resourceData } = await fetch(
        `${process.env.PUBLIC_STRAPI_URL}/api/resources`
      ).then((res) => res.json());

      for (const resource of resourceData as Resource[]) {
        ctx.routes.add(`${resourceBasePath}/${resource.slug}`);
      }
    },
  },
});
