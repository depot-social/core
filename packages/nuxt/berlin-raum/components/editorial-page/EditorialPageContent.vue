<template>
  <div :style="backgroundColor ? { backgroundColor } : undefined">
    <BerlinEditorialPageHeader
      v-if="editorialPage.header"
      :header="editorialPage.header"
    />

    <BerlinEditorialPageSections
      v-if="editorialPage.sections?.length"
      :sections="editorialPage.sections"
      class="mt-16 md:mt-28"
    />
  </div>
</template>

<script setup lang="ts">
import type { EditorialPage } from '@depot/shared';

const props = defineProps<{
  editorialPage: EditorialPage;
}>();

const backgroundColor = computed(
  () => props.editorialPage.header?.backgroundColor?.hex
);
</script>
