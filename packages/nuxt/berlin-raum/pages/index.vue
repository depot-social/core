<template>
  <div v-if="homepage">
    <BerlinHomeHeader v-if="homepage.header" :header="homepage.header" />

    <template
      v-for="section in homepage.sections ?? []"
      :key="`${section.__component}-${section.id}`"
    >
      <!-- id="raeume" is the anchor of the "Raum finden" button -->
      <div
        v-if="
          section.__component ===
          BerlinHomepageSectionComponent.RESOURCES_SECTION
        "
        id="raeume"
      >
        <BerlinResourcesSearchSection
          variant="home"
          :headline="section.headline"
        />
      </div>

      <BerlinHomePromotionSection
        v-else-if="
          section.__component ===
          BerlinHomepageSectionComponent.PROMOTION_SECTION
        "
        :section="section"
      />

      <BerlinHomeLinkListSection
        v-else-if="
          section.__component ===
          BerlinHomepageSectionComponent.LINK_LIST_SECTION
        "
        :section="section"
      />

      <BerlinFaqSection
        v-else-if="section.__component === BerlinHomepageSectionComponent.FAQS"
        name="home-faq"
        :headline="section.headline"
        :faqs="section.faqs"
        :call-to-action="section.callToAction"
        :background-color="section.backgroundColor"
      />
    </template>
  </div>
</template>

<script setup lang="ts">
import {
  BerlinHomepageSectionComponent,
  type SingleTypeBerlinHomepage,
} from '@depot/shared';

definePageMeta({
  // The homepage brings its own FAQ section, hide the layout FAQ
  layoutFaq: false,
});

const { find } = useStrapi();

const { data } = await useAsyncData('berlin-homepage', () =>
  find<SingleTypeBerlinHomepage>('berlin-homepage', {
    populate: {
      header: {
        populate: {
          image: true,
          backgroundColor: true,
          teaserOneCallToAction: true,
          teaserOneLink: true,
          teaserTwoCallToAction: true,
          teaserTwoLink: true,
        },
      },
      sections: {
        on: {
          'single-type-blocks.resources-section': true,
          'single-type-blocks.promotion-section': {
            populate: ['image', 'backgroundColor', 'callToAction'],
          },
          'single-type-blocks.link-list-section': {
            populate: ['links', 'callToAction'],
          },
          'single-type-blocks.faqs': {
            populate: ['faqs', 'callToAction', 'backgroundColor'],
          },
        },
      },
      seo: { populate: ['metaImage', 'openGraph.ogImage'] },
    },
  })
);

const homepage = computed(
  () =>
    (data.value?.data as unknown as SingleTypeBerlinHomepage | undefined) ??
    null
);

if (!homepage.value) {
  throw createError({
    statusCode: 500,
    statusMessage:
      'Single Type "Berlin Homepage" should exist at API, be readable and be published.',
  });
}

useSeo({
  seo: homepage.value.seo,
  headline: homepage.value.header?.headline,
});
</script>
