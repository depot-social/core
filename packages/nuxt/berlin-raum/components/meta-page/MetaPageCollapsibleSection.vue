<template>
  <BerlinMetaPageSectionLayout :section="section">
    <UCollapsible :default-open="section.defaultOpen ?? false">
      <template #default="{ open }">
        <button
          type="button"
          class="flex w-full items-center justify-between gap-4 text-left cursor-pointer"
        >
          <BerlinMetaPageSectionHeadline>
            {{ section.title }}
          </BerlinMetaPageSectionHeadline>

          <UIcon
            name="i-ph-caret-down"
            class="mt-5 size-6 shrink-0 transition-transform duration-200"
            :class="open && 'rotate-180'"
          />
        </button>
      </template>

      <template #content>
        <div
          v-if="contentHtml"
          class="meta-page-richtext mt-5"
          :class="
            section.columns === 'two' &&
            'md:columns-2 md:gap-12 [&>*]:break-inside-avoid'
          "
          v-html="contentHtml"
        />
      </template>
    </UCollapsible>
  </BerlinMetaPageSectionLayout>
</template>

<script setup lang="ts">
import type { EditorialPageCollapsibleSection } from '@depot/shared';
import { marked } from 'marked';

const props = defineProps<{
  section: EditorialPageCollapsibleSection;
}>();

const contentHtml = computed(() =>
  props.section.content ? marked(props.section.content) : ''
);
</script>
