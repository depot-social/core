<template>
  <!-- id="faq" is the target of the "FAQ" link in the header -->
  <section
    id="faq"
    :class="isLayer('berlin-raum') ? 'bg-violet-100' : 'bg-secondary'"
    :style="
      backgroundColor?.hex
        ? { backgroundColor: backgroundColor.hex }
        : undefined
    "
  >
    <BerlinHomeContainer>
      <div
        class="xl:container flex flex-wrap gap-8 md:gap-0 pt-12 md:pt-16 pb-18 md:pb-20"
      >
        <div class="basis-full md:basis-1/2 md:pr-6">
          <h2
            v-if="headline"
            class="tracking-tight text-[32px] md:text-[36px] 2xl:text-[42px] font-bold mt-0"
          >
            {{ headline }}
          </h2>

          <BerlinCallToAction
            v-if="callToAction"
            :call-to-action="callToAction"
            variant="outline"
            class="mt-6"
          />
        </div>

        <div class="basis-full md:basis-1/2">
          <UAccordion
            v-if="items.length > 0"
            :items="items"
            :default-value="items[0]?.value"
            :ui="{
              item: 'border-b border-black/15',
              trigger:
                'py-4 pr-0 gap-6 text-2lg font-bold leading-tight text-left cursor-pointer',
              body: 'px-6 pb-4',
            }"
          >
            <template #trailing="{ open }">
              <span
                aria-hidden="true"
                class="ms-auto w-6 shrink-0 text-center text-4xl leading-[0.5] font-light"
              >
                {{ open ? '−' : '+' }}
              </span>
            </template>

            <template #body="{ item }">
              <div class="faq-richtext" v-html="item.content" />
            </template>
          </UAccordion>
        </div>
      </div>
    </BerlinHomeContainer>
  </section>
</template>

<script setup lang="ts">
import type { Color, EditorialPageCallToAction, FAQ } from '@depot/shared';
import type { AccordionItem } from '@nuxt/ui';
import { marked } from 'marked';

const props = withDefaults(
  defineProps<{
    headline?: string | null;
    faqs?: FAQ[];
    callToAction?: Pick<
      EditorialPageCallToAction,
      'text' | 'url' | 'icon'
    > | null;
    /** From the Strapi color collection, falls back to the layer color */
    backgroundColor?: Pick<Color, 'hex'> | null;
  }>(),
  {
    headline: null,
    faqs: () => [],
    callToAction: null,
    backgroundColor: null,
  }
);

const { isLayer } = useActiveLayer();

const items = computed<AccordionItem[]>(() =>
  props.faqs.map((faq) => ({
    label: faq.question,
    value: faq.documentId,
    content: marked(faq.answer ?? '') as string,
  }))
);
</script>
