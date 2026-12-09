<template>
  <div>
    <!--
      Each section is a row. Layout "sidebar" (default):
        | aside (intro, call to action) | content |
      Layout "fullWidth": the content spans both columns, a text section then
      shows its intro and call to action inline.
      Full width sections can have a background color.
      The divider line spans the content cell on large screens.
    -->
    <section
      v-for="section in sections"
      :key="`${section.__component}-${section.id}`"
      class="group grid gap-y-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-x-24 pt-9 first:pt-14 lg:pt-0 lg:first:pt-0"
    >
      <aside v-if="hasAside(section)">
        <p
          v-if="section.intro"
          class="max-w-[400px] font-normal! leading-relaxed! whitespace-pre-line"
        >
          {{ section.intro }}
        </p>

        <div
          v-if="section.callToAction"
          :class="section.intro && 'mt-8 lg:mt-10'"
        >
          <BerlinEditorialPageCallToAction
            :call-to-action="section.callToAction"
            size="lg"
          />
        </div>
      </aside>

      <div
        :class="
          isFullWidth(section)
            ? 'lg:col-span-2'
            : 'lg:col-start-2 lg:border-t lg:border-gray-200'
        "
      >
        <div
          :class="backgroundColor(section) && 'rounded-[20px] p-7 md:p-10'"
          :style="
            backgroundColor(section)
              ? { backgroundColor: backgroundColor(section) }
              : undefined
          "
        >
          <BerlinMetaPageTextSection
            v-if="
              section.__component === EditorialPageSectionComponent.TEXT_SECTION
            "
            :section="section"
            :full-width="isFullWidth(section)"
          />
          <BerlinMetaPageFaqs
            v-else-if="
              section.__component === EditorialPageSectionComponent.FAQS
            "
            :section="section"
          />
          <BerlinMetaPageCollapsibleSection
            v-else-if="
              section.__component ===
              EditorialPageSectionComponent.COLLAPSIBLE_SECTION
            "
            :section="section"
          />
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import {
  EditorialPageSectionComponent,
  type EditorialPageSection,
  type EditorialPageTextSection,
} from '@depot/shared';

/**
 * Renders the "sections" dynamic zone of a meta page in a compact document
 * style. By default text sections show their intro and call to action in the
 * left column; sections with layout "fullWidth" span both columns.
 */
defineProps<{
  sections: EditorialPageSection[];
}>();

const isFullWidth = (section: EditorialPageSection) =>
  section.layout === 'fullWidth';

/** Background colors are only applied to full width sections */
const backgroundColor = (section: EditorialPageSection) =>
  isFullWidth(section) ? section.backgroundColor?.hex : undefined;

const hasAside = (
  section: EditorialPageSection
): section is EditorialPageTextSection =>
  !isFullWidth(section) &&
  section.__component === EditorialPageSectionComponent.TEXT_SECTION &&
  !!(section.intro || section.callToAction);
</script>
