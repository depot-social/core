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
    <BerlinHomeContainer class="pt-12 md:pt-16 pb-18 md:pb-20">
      <div class="flex flex-wrap gap-8 md:gap-0">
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
          <BaseCollapse
            :name="name"
            :items="collapseItems"
            :default-active-item="activeCollapseItem"
            is-stacked
            @change="onChangeActiveCollapseItem"
          />
        </div>
      </div>
    </BerlinHomeContainer>
  </section>
</template>

<script setup lang="ts">
import type { Color, EditorialPageCallToAction, FAQ } from '@depot/shared';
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
    name?: string;
  }>(),
  {
    headline: null,
    faqs: () => [],
    callToAction: null,
    backgroundColor: null,
    name: 'faq',
  }
);

const { isLayer } = useActiveLayer();

const activeCollapseItem = ref<number>(0);

const onChangeActiveCollapseItem = (i: number) => {
  activeCollapseItem.value = i;
};

const collapseItems = computed(() =>
  props.faqs.map((faq) => ({
    title: faq.question,
    content: (marked(faq.answer ?? '') as string) || '',
  }))
);
</script>
