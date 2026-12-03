<template>
  <header>
    <figure v-if="header.image">
      <NuxtImg
        :src="header.image.url"
        :alt="header.image.alternativeText || header.imageDescription || ''"
        width="1920"
        class="w-full h-[280px] md:h-[420px] xl:h-[560px] object-cover"
      />
      <figcaption
        v-if="header.imageDescription"
        class="editorial-page-caption px-6 md:px-12 mt-3"
      >
        {{ header.imageDescription }}
      </figcaption>
    </figure>

    <BerlinEditorialPageContainer
      v-if="header.label || header.headline || header.subline"
      class="pt-12 md:pt-20"
    >
      <BerlinEditorialPageLabel v-if="header.label">
        {{ header.label }}
      </BerlinEditorialPageLabel>

      <h1
        v-if="header.headline"
        class="editorial-page-title whitespace-pre-line"
      >
        {{ header.headline }}
      </h1>

      <div
        v-if="sublineHtml"
        class="editorial-page-lead"
        v-html="sublineHtml"
      />
    </BerlinEditorialPageContainer>
  </header>
</template>

<script setup lang="ts">
import type { EditorialPageHeader } from '@depot/shared';
import { marked } from 'marked';

const props = defineProps<{
  header: EditorialPageHeader;
}>();

const sublineHtml = computed(() =>
  props.header.subline?.trim()
    ? marked(props.header.subline, { async: false, breaks: true })
    : ''
);
</script>
