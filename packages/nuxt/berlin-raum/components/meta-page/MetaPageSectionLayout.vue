<template>
  <!--
    Row of a meta page section. Layout "sidebar" (default):
      | aside (optional) | content |
    Layout "fullWidth": the content spans both columns and can have a
    background color. The divider line spans the content cell on large screens.
  -->
  <section
    class="grid grid-cols-1 gap-y-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-x-24"
  >
    <aside v-if="!fullWidth && $slots.aside" class="space-y-6">
      <slot name="aside" />
    </aside>

    <div
      :class="[
        fullWidth ? 'lg:col-span-2' : 'lg:col-start-2',
        !fullWidth && !hideDivider && 'border-t border-gray-200',
      ]"
    >
      <div
        :class="backgroundColor && 'rounded-[20px] p-7 md:p-10'"
        :style="backgroundColor ? { backgroundColor } : undefined"
      >
        <slot />
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import type { EditorialPageSection } from '@depot/shared';

/**
 * Shared layout of all meta page sections. Each section component wraps its
 * content in it and decides itself what goes into the aside.
 */
const props = defineProps<{
  section: Pick<EditorialPageSection, 'layout' | 'backgroundColor'>;
  /** Drop the divider line above the content, e.g. for the FAQs */
  hideDivider?: boolean;
}>();

const fullWidth = computed(() => props.section.layout === 'fullWidth');

/** Background colors are only applied to full width sections */
const backgroundColor = computed(() =>
  fullWidth.value ? props.section.backgroundColor?.hex : undefined
);
</script>
