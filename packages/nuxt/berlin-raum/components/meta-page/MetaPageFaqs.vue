<template>
  <BerlinMetaPageSectionLayout :section="section" hide-divider>
    <BerlinEditorialPageLabel v-if="section.label" class="mb-3">
      {{ section.label }}
    </BerlinEditorialPageLabel>

    <BerlinMetaPageSectionHeadline v-if="section.headline">
      {{ section.headline }}
    </BerlinMetaPageSectionHeadline>

    <UAccordion
      v-if="items.length > 0"
      :items="items"
      :ui="{
        root: 'mt-5',
        item: 'border-b border-gray-200 last:border-b-0',
        trigger: 'py-4 text-base font-semibold leading-snug cursor-pointer',
        trailingIcon: 'size-5 text-black',
        body: 'pb-5',
      }"
    >
      <template #body="{ item }">
        <div class="meta-page-richtext" v-html="item.content" />
      </template>
    </UAccordion>
  </BerlinMetaPageSectionLayout>
</template>

<script setup lang="ts">
import type { EditorialPageFaqsSection } from '@depot/shared';
import type { AccordionItem } from '@nuxt/ui';
import { marked } from 'marked';

const props = defineProps<{
  section: EditorialPageFaqsSection;
}>();

const items = computed<AccordionItem[]>(
  () =>
    props.section.faqs?.map((faq) => ({
      label: faq.question,
      value: faq.documentId,
      content: marked(faq.answer ?? '') as string,
    })) ?? []
);
</script>
