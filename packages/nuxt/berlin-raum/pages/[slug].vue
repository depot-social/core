<template>
  <BerlinEditorialPageContent
    v-if="editorialPage"
    :editorial-page="editorialPage"
  />

  <div v-else-if="page" class="container mx-auto px-4 py-10">
    <h1 class="text-3xl font-bold mb-6">{{ page.headline }}</h1>
    <div class="prose max-w-none" v-html="pageContentHtml" />
  </div>
</template>

<script setup lang="ts">
import type { SingleTypePage, EditorialPage } from '@depot/shared';
import { marked } from 'marked';
import { PAGE_NOT_FOUND } from '~/base/utils/errors';

/**
 * Root level slug: renders an EditorialPage from Strapi, falls back to a plain Page.
 */
definePageMeta({
  // Editorial pages bring their own FAQ section, hide the layout FAQ
  layoutFaq: false,
});

const route = useRoute();
const slug = route.params.slug as string;

if (!slug) {
  throw createError({ statusCode: 404, statusMessage: PAGE_NOT_FOUND });
}

const { find } = useStrapi();

const { data } = await useAsyncData(`slug-${slug}`, async () => {
  const editorialPageResponse = await find<EditorialPage>('editorial-pages', {
    filters: { slug: { $eq: slug } },
    populate: {
      header: { populate: ['image', 'backgroundColor'] },
      sections: {
        on: {
          'single-type-blocks.text-section': { populate: ['callToAction'] },
          'single-type-blocks.faqs': { populate: ['faqs'] },
        },
      },
      seo: { populate: ['metaImage', 'openGraph.ogImage'] },
    },
  }).catch(() => null);

  const editorialPage = (
    editorialPageResponse?.data as EditorialPage[] | undefined
  )?.[0];
  if (editorialPage) return { editorialPage, page: null };

  const pageResponse = await find<SingleTypePage>('pages', {
    filters: { slug: { $eq: slug } },
    populate: ['seo.openGraph.ogImage', 'seo.metaImage'],
  });

  const page = (pageResponse.data as SingleTypePage[])[0] ?? null;
  return { editorialPage: null, page };
});

const editorialPage = computed(() => data.value?.editorialPage ?? null);
const page = computed(() => data.value?.page ?? null);

if (!editorialPage.value && !page.value) {
  throw createError({ statusCode: 404, statusMessage: PAGE_NOT_FOUND });
}

if (editorialPage.value) {
  useSeo({
    seo: editorialPage.value.seo,
    headline: editorialPage.value.header?.headline ?? editorialPage.value.title,
  });
} else if (page.value) {
  useSeo(page.value);
}

const pageContentHtml = computed(() => marked(page.value?.content ?? ''));
</script>
