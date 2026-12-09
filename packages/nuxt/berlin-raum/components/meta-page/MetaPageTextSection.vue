<template>
  <div>
    <BerlinEditorialPageLabel v-if="section.label" class="mb-3">
      {{ section.label }}
    </BerlinEditorialPageLabel>

    <BerlinMetaPageSectionHeadline v-if="section.headline">
      {{ section.headline }}
    </BerlinMetaPageSectionHeadline>

    <p
      v-if="fullWidth && section.intro"
      class="mt-5 max-w-3xl font-normal! leading-relaxed! whitespace-pre-line"
    >
      {{ section.intro }}
    </p>

    <div
      v-if="contentHtml"
      class="meta-page-richtext mt-5 space-y-6 [&>h2]:text-2lg! [&>h2]:font-bold! [&>hr]:text-gray-300"
      v-html="contentHtml"
    />

    <div v-if="fullWidth && section.callToAction" class="mt-8 lg:mt-10">
      <BerlinEditorialPageCallToAction
        :call-to-action="section.callToAction"
        size="lg"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * In the default "sidebar" layout, MetaPageSections renders intro and call to
 * action in the aside. Full width sections render them inline.
 */
import type { EditorialPageTextSection } from '@depot/shared';
import { marked } from 'marked';

const props = defineProps<{
  section: EditorialPageTextSection;
  fullWidth?: boolean;
}>();

const contentHtml = computed(() =>
  props.section.content ? marked(props.section.content) : ''
);
</script>
