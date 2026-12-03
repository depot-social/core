<template>
  <div
    class="pb-16 md:pb-24"
    :style="backgroundColor ? { backgroundColor } : undefined"
  >
    <BerlinEditorialPageHeader
      v-if="editorialPage.header"
      :header="editorialPage.header"
    />

    <div class="flex flex-col gap-16 md:gap-28 mt-16 md:mt-28">
      <template
        v-for="section in editorialPage.sections ?? []"
        :key="sectionKey(section)"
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
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  EditorialPageSectionComponent,
  type EditorialPage,
  type EditorialPageSection,
} from '@depot/shared';

const props = defineProps<{
  editorialPage: EditorialPage;
}>();

const backgroundColor = computed(
  () => props.editorialPage.header?.backgroundColor?.hex
);

const sectionKey = (section: EditorialPageSection) =>
  `${section.__component}-${section.id}`;
</script>
