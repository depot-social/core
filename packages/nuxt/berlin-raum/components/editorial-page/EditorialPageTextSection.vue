<template>
  <BerlinEditorialPageContainer>
    <!-- <USeparator :ui="{ border: 'border-black' }" class="mb-6 md:mb-8" /> -->

    <BerlinEditorialPageLabel v-if="section.label">
      {{ section.label }}
    </BerlinEditorialPageLabel>

    <h2
      v-if="section.headline"
      class="editorial-page-headline whitespace-pre-line"
    >
      {{ section.headline }}
    </h2>

    <p v-if="section.intro" class="editorial-page-lead whitespace-pre-line">
      {{ section.intro }}
    </p>

    <div
      v-if="contentHtml"
      class="editorial-page-richtext mt-6 md:mt-10"
      v-html="contentHtml"
    />

    <BerlinEditorialPageCallToAction
      v-if="section.callToAction"
      :call-to-action="section.callToAction"
      class="mt-8 md:mt-10"
    />
  </BerlinEditorialPageContainer>
</template>

<script setup lang="ts">
import type { EditorialPageTextSection } from '@depot/shared';
import { marked } from 'marked';

const props = defineProps<{
  section: EditorialPageTextSection;
}>();

const contentHtml = computed(() =>
  props.section.content ? marked(props.section.content) : ''
);
</script>
