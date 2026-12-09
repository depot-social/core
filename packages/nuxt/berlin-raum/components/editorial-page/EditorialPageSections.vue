<template>
  <div class="flex flex-col gap-0">
    <!-- A background color turns the section into a full-bleed band -->
    <div
      v-for="section in sections"
      :key="sectionKey(section)"
      :class="backgroundColor(section) && 'py-12'"
      :style="
        backgroundColor(section)
          ? { backgroundColor: backgroundColor(section) }
          : undefined
      "
      class="py-8"
    >
      <BerlinEditorialPageTextSection
        v-if="
          section.__component === EditorialPageSectionComponent.TEXT_SECTION
        "
        :section="section"
      />
      <BerlinEditorialPageFaqs
        v-else-if="section.__component === EditorialPageSectionComponent.FAQS"
        :section="section"
      />
      <BerlinEditorialPageCollapsibleSection
        v-else-if="
          section.__component ===
          EditorialPageSectionComponent.COLLAPSIBLE_SECTION
        "
        :section="section"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  EditorialPageSectionComponent,
  type EditorialPageSection,
} from '@depot/shared';

/**
 * Renders the "sections" dynamic zone of editorial pages. The "layout" field of
 * the sections is only used on meta pages and ignored here.
 */
defineProps<{
  sections: EditorialPageSection[];
}>();

const backgroundColor = (section: EditorialPageSection) =>
  section.backgroundColor?.hex;

const sectionKey = (section: EditorialPageSection) =>
  `${section.__component}-${section.id}`;
</script>
