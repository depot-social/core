import type {
  Resource,
  SingleTypePage,
  EditorialPage,
  MetaPage,
} from '@depot/shared';

const IS_PROD = process.env.NODE_ENV === 'production';

const resourceBasePath = '/ressourcen';

// @todo: add missing translated paths eg: user, bookings etc.

export default defineNuxtConfig({
  app: {
    head: {
      link: [
        {
          key: 'favicon',
          rel: 'icon',
          type: 'image/svg+xml',
          href: '/illustrations/ausleihe.svg',
        },
      ],
    },
  },
  css: ['~/berlin-raum/assets/css/main.css'],
  components: [{ path: './components', prefix: 'Berlin' }],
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
        de: '/ressource-hinzufuegen',
      },

      'bookings-add': {
        de: '/ressource-buchen',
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
      if (!process.env.PUBLIC_STRAPI_URL) {
        throw new Error('Missing PUBLIC_STRAPI_URL');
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
