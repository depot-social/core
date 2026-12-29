<template>
  <BerlinEditorialPageContainer>
    <UCollapsible
      :default-open="section.defaultOpen ?? false"
      :ui="{ root: 'border-y border-black' }"
    >
      <template #default="{ open }">
        <button
          type="button"
          class="flex w-full items-center justify-between gap-4 py-4 md:py-5 text-left text-base md:text-[20px] font-semibold leading-snug cursor-pointer"
        >
          {{ section.title }}

          <UIcon
            name="i-lucide-chevron-down"
            class="size-6 shrink-0 transition-transform duration-200"
            :class="open && 'rotate-180'"
          />
        </button>
      </template>

      <template #content>
        <div
          v-if="contentHtml"
          class="editorial-page-richtext pb-6"
          :class="
            section.columns === 'two' &&
            'md:columns-2 md:gap-12 [&>*]:break-inside-avoid'
          "
          v-html="contentHtml"
        />
      </template>
    </UCollapsible>
  </BerlinEditorialPageContainer>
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
