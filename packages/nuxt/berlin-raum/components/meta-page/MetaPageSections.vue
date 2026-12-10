<template>
  <div>
    <template
      v-for="section in sections"
      :key="`${section.__component}-${section.id}`"
    >
      <BerlinMetaPageTextSection
        v-if="
          section.__component === EditorialPageSectionComponent.TEXT_SECTION
        "
        :section="section"
      />
      <BerlinMetaPageFaqs
        v-else-if="section.__component === EditorialPageSectionComponent.FAQS"
        :section="section"
      />
      <BerlinMetaPageCollapsibleSection
        v-else-if="
          section.__component ===
          EditorialPageSectionComponent.COLLAPSIBLE_SECTION
        "
        :section="section"
      />
    </template>
  </div>
</template>

<script setup lang="ts">
import {
  EditorialPageSectionComponent,
  type EditorialPageSection,
} from '@depot/shared';

/**
 * Renders the "sections" dynamic zone of a meta page. Each section component
 * brings its own row layout (MetaPageSectionLayout).
 */
defineProps<{
  sections: EditorialPageSection[];
}>();
</script>
