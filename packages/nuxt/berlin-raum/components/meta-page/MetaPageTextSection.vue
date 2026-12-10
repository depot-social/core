<template>
  <BerlinMetaPageSectionLayout :section="section">
    <!-- Sidebar layout: intro and call to action in the aside -->
    <template
      v-if="!fullWidth && (section.intro || section.callToAction)"
      #aside
    >
      <p
        v-if="section.intro"
        class="lg:max-w-[400px] font-normal! leading-relaxed! whitespace-pre-line"
      >
        {{ section.intro }}
      </p>

      <BerlinEditorialPageCallToAction
        v-if="section.callToAction"
        :call-to-action="section.callToAction"
        size="lg"
      />
    </template>

    <BerlinEditorialPageLabel v-if="section.label" class="mb-3">
      {{ section.label }}
    </BerlinEditorialPageLabel>

    <BerlinMetaPageSectionHeadline v-if="section.headline">
      {{ section.headline }}
    </BerlinMetaPageSectionHeadline>

    <!-- Full width layout: intro and call to action inline -->
    <p
      v-if="fullWidth && section.intro"
      class="mt-5 max-w-3xl font-normal! leading-relaxed! whitespace-pre-line"
    >
      {{ section.intro }}
    </p>

    <div
      v-if="contentHtml"
      class="meta-page-richtext mt-5 first:mt-0 first:pt-5 space-y-5 [&>h2]:text-2lg! [&>h2]:font-bold! [&>hr]:text-gray-300"
      v-html="contentHtml"
    />

    <BerlinEditorialPageCallToAction
      v-if="fullWidth && section.callToAction"
      :call-to-action="section.callToAction"
      size="lg"
    />
  </BerlinMetaPageSectionLayout>
</template>

<script setup lang="ts">
import type { EditorialPageTextSection } from '@depot/shared';
import { marked } from 'marked';

const props = defineProps<{
  section: EditorialPageTextSection;
}>();

const fullWidth = computed(() => props.section.layout === 'fullWidth');

const contentHtml = computed(() =>
  props.section.content ? marked(props.section.content) : ''
);
</script>
