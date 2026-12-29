<template>
  <BerlinEditorialPageContent
    v-if="editorialPage"
    :editorial-page="editorialPage"
  />

  <BerlinMetaPageContent v-else-if="metaPage" :meta-page="metaPage" />

  <div v-else-if="page" class="container mx-auto px-4 py-10">
    <h1 class="text-3xl font-bold mb-6">{{ page.headline }}</h1>
    <div class="prose max-w-none" v-html="pageContentHtml" />
  </div>
</template>

<script setup lang="ts">
import type { EditorialPage, MetaPage, SingleTypePage } from '@depot/shared';
import { marked } from 'marked';
import { PAGE_NOT_FOUND } from '~/base/utils/errors';

/**
 * Root level slug: renders an EditorialPage or a MetaPage from Strapi,
 * falls back to a plain Page.
 */
definePageMeta({
  // Editorial and meta pages bring their own FAQ section, hide the layout FAQ
  layoutFaq: false,
});

const route = useRoute();
const slug = route.params.slug as string;

if (!slug) {
  throw createError({ statusCode: 404, statusMessage: PAGE_NOT_FOUND });
}

const { find } = useStrapi();

/** Populate for the "sections" dynamic zone, shared by editorial and meta pages */
const sectionsPopulate = {
  on: {
    'single-type-blocks.text-section': {
      populate: ['callToAction', 'backgroundColor'],
    },
    'single-type-blocks.faqs': { populate: ['faqs', 'backgroundColor'] },
    'single-type-blocks.collapsible-section': { populate: '*' },
  },
};

const seoPopulate = { populate: ['metaImage', 'openGraph.ogImage'] };

const { data } = await useAsyncData(`slug-${slug}`, async () => {
  const [editorialPageResponse, metaPageResponse] = await Promise.all([
    find<EditorialPage>('editorial-pages', {
      filters: { slug: { $eq: slug } },
      populate: {
        header: { populate: ['image', 'backgroundColor'] },
        sections: sectionsPopulate,
        seo: seoPopulate,
      },
    }).catch(() => null),
    find<MetaPage>('meta-pages', {
      filters: { slug: { $eq: slug } },
      populate: {
        header: { populate: ['backgroundColor', 'callToAction'] },
        sections: sectionsPopulate,
        seo: seoPopulate,
      },
    }).catch(() => null),
  ]);

  const editorialPage =
    (editorialPageResponse?.data as EditorialPage[] | undefined)?.[0] ?? null;
  const metaPage =
    (metaPageResponse?.data as MetaPage[] | undefined)?.[0] ?? null;

  if (editorialPage || metaPage) return { editorialPage, metaPage, page: null };

  const pageResponse = await find<SingleTypePage>('pages', {
    filters: { slug: { $eq: slug } },
    populate: ['seo.openGraph.ogImage', 'seo.metaImage'],
  });

  const page = (pageResponse.data as SingleTypePage[])[0] ?? null;
  return { editorialPage: null, metaPage: null, page };
});

const editorialPage = computed(() => data.value?.editorialPage ?? null);
const metaPage = computed(() => data.value?.metaPage ?? null);
const page = computed(() => data.value?.page ?? null);

if (!editorialPage.value && !metaPage.value && !page.value) {
  throw createError({ statusCode: 404, statusMessage: PAGE_NOT_FOUND });
}

if (editorialPage.value) {
  useSeo({
    seo: editorialPage.value.seo,
    headline: editorialPage.value.header?.headline ?? editorialPage.value.title,
  });
} else if (metaPage.value) {
  useSeo({
    seo: metaPage.value.seo,
    headline: metaPage.value.header?.headline ?? metaPage.value.title,
  });
} else if (page.value) {
  useSeo(page.value);
}

const pageContentHtml = computed(() => marked(page.value?.content ?? ''));
</script>
