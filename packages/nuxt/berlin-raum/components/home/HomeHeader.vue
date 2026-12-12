<template>
  <section
    class="bg-violet-100 py-8"
    :style="backgroundColor ? { backgroundColor } : undefined"
  >
    <BerlinHomeContainer>
      <div class="space-y-6">
        <div class="grid sm:grid-cols-[2fr_1fr] gap-10">
          <div>
            <BerlinEditorialPageLabel v-if="header.label">
              {{ header.label }}
            </BerlinEditorialPageLabel>

            <h1 class="home-title">{{ header.headline }}</h1>

            <p v-if="header.subline" class="home-lead">
              {{ header.subline }}
            </p>
          </div>

          <figure
            v-if="header.image"
            class="order-first sm:order-none justify-self-center sm:justify-self-end lg:mr-10 w-[160px] sm:w-[240px] xl:w-[370px]"
          >
            <img
              v-if="isSvg"
              :src="useStrapiMedia(header.image.url)"
              :alt="imageAlt"
              class="w-full h-auto"
            />
            <NuxtImg
              v-else
              :src="header.image.url"
              :alt="imageAlt"
              width="760"
              class="w-full h-auto"
            />
          </figure>
        </div>

        <div v-if="teasers.length" class="grid md:grid-cols-2 gap-x-6 gap-y-10">
          <div
            v-for="teaser in teasers"
            :key="teaser.key"
            class="border-t border-black/30 pt-6"
          >
            <h2 v-if="teaser.headline" class="home-teaser-title">
              {{ teaser.headline }}
            </h2>

            <p
              v-if="teaser.text"
              class="text-base! font-normal! leading-relaxed mt-3 text-balance max-w-[42ch]"
            >
              {{ teaser.text }}
            </p>

            <div
              v-if="teaser.callToAction || teaser.link"
              class="flex flex-wrap items-center gap-x-8 gap-y-4 mt-6"
            >
              <BerlinCallToAction
                v-if="teaser.callToAction"
                :call-to-action="teaser.callToAction"
              />
              <BerlinCallToAction
                v-if="teaser.link"
                :call-to-action="teaser.link"
                variant="link"
              />
            </div>
          </div>
        </div>
      </div>
    </BerlinHomeContainer>
  </section>
</template>

<script setup lang="ts">
import type { BerlinHomepageHeader } from '@depot/shared';

const props = defineProps<{
  header: BerlinHomepageHeader;
}>();

const backgroundColor = computed(() => props.header.backgroundColor?.hex);

// Same alt text fallback as the editorial and meta page headers
const imageAlt = computed(
  () =>
    props.header.image?.alternativeText || props.header.imageDescription || ''
);

// The two teaser columns are flat fields on the header (no extra component)
const teasers = computed(() =>
  [
    {
      key: 'one',
      headline: props.header.teaserOneHeadline,
      text: props.header.teaserOneText,
      callToAction: props.header.teaserOneCallToAction,
      link: props.header.teaserOneLink,
    },
    {
      key: 'two',
      headline: props.header.teaserTwoHeadline,
      text: props.header.teaserTwoText,
      callToAction: props.header.teaserTwoCallToAction,
      link: props.header.teaserTwoLink,
    },
  ].filter(
    (teaser) =>
      teaser.headline || teaser.text || teaser.callToAction || teaser.link
  )
);

const isSvg = computed(() => props.header.image?.mime === 'image/svg+xml');
</script>
