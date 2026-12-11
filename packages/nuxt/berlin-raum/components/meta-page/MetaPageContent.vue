<template>
  <div>
    <BerlinMetaPageHeader
      :header="metaPage.header"
      :fallback-headline="metaPage.title"
    />

    <BerlinMetaPageSections
      :sections="metaPage.sections ?? []"
      class="xl:container px-4 sm:px-6 pt-5 lg:pt-10 space-y-12 pb-16 md:pb-24"
    />

    <BerlinMetaPageTopics :current-slug="metaPage.slug" />
  </div>
</template>

<script setup lang="ts">
import type { MetaPage } from '@depot/shared';

defineProps<{
  metaPage: MetaPage;
}>();
</script>
