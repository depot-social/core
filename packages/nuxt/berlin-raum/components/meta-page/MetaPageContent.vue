<template>
  <div>
    <BerlinMetaPageHeader
      :header="metaPage.header"
      :fallback-headline="metaPage.title"
    />

    <BerlinMetaPageSections
      :sections="metaPage.sections ?? []"
      class="px-4 sm:px-6 lg:px-14 pt-12 space-y-12 md:pt-[70px] pb-16 md:pb-24"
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
